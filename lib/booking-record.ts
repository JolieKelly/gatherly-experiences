/**
 * Turns a validated booking request into the record Kareem works from:
 * the quote (priced on the server, never trusted from the browser), the
 * show's times in several zones, the deadlines that follow from the date,
 * what needs checking, and a ready-to-edit quote email (spec 07 EM1).
 *
 * Pure (no file system, no clock): the API route passes `now` and the id.
 * Used by app/api/enquiries/route.ts and lib/enquiries-store.ts.
 */
import { booking } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import {
  cad,
  dayStatus,
  formatClock,
  deadlinesFor,
  formatDateLong,
  formatDateShort,
  platformLabel,
  quoteFor,
  referenceFor,
  showTimes,
  teamsLabel,
  todayIn,
  utcOffsetAt,
  zoneName,
  zonedToUtc,
  teamsFor,
  type BookingInput,
  type ByRequest,
  type Deadlines,
  type Teams,
} from "./booking";

/** Kareem's own zone for "received" times (inferred: the sales kit writes every time in ET). */
const OFFICE_ZONE = "America/Toronto";

export type BookingRecordData = BookingInput & {
  reference: string;
  show: {
    lengthMinutes: number;
    startsAt: string;
    endsAt: string;
    /** "Thursday, December 17, 2026" */
    dateLabel: string;
    /** "1:00–2:00 pm ET · 10:00–11:00 am PT" */
    timeLabel: string;
    timeZoneName: string;
    /** Their UTC offset on that date, as their browser had it ("UTC−7"). */
    utcOffset: string;
    /** Minutes this server's clock rules differ from the browser's (0 = they agree). */
    clockRulesGapMinutes: number;
  };
  quote: {
    kind: "standard" | "custom";
    players: number;
    perPerson: number;
    currency: string;
    subtotal: number;
    /** Pre-tax total. null for "let's talk" (over the one-show cap). */
    total: number | null;
    minimumCharge: number | null;
    minimumApplied: boolean;
    taxNote: string;
    teams: Teams | null;
    /** Shows needed (over the cap). */
    shows: number;
  };
  checks: {
    noticeBusinessDays: number;
    shortNotice: boolean;
    byRequest: null | ByRequest;
    holiday: string | null;
    peakSeason: boolean;
    /** Reference of an earlier request from the same email for the same date, if any (both are kept). */
    earlierRequest: string | null;
    /** Things to look at before replying, in plain words. */
    flags: string[];
  };
  deadlines: Deadlines;
  replyDraft: { subject: string; body: string };
};

/** -420 → "−7", 210 → "+3:30" */
const utcLabel = (minutes: number) => {
  const sign = minutes < 0 ? "−" : "+";
  const m = Math.abs(minutes);
  return `${sign}${Math.floor(m / 60)}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""}`;
};

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

export function buildBookingRecord(
  input: BookingInput,
  { id, now, earlierRequest }: { id: string; now: Date; earlierRequest: string | null },
): BookingRecordData {
  const reference = referenceFor(id);
  const received = todayIn(input.timeZone, now);
  const status = dayStatus(input.date, received);
  const serverStartMs = zonedToUtc(input.date, input.startTime, input.timeZone);
  const startMs = input.browserStartMs ?? serverStartMs;
  const times = showTimes(input.date, input.startTime, input.timeZone, startMs);
  const clockGapMinutes = Math.round((serverStartMs - startMs) / 60_000);
  const quote = quoteFor(input.headcount);
  if (quote.kind !== "standard" && quote.kind !== "custom") throw new Error("buildBookingRecord: headcount was not validated");

  const deadlines = deadlinesFor(input.date, received);
  const flags: string[] = [];
  if (clockGapMinutes !== 0)
    flags.push(
      `Time zone rules: their browser and this computer disagree by ${Math.abs(clockGapMinutes)} minutes for ${zoneName(input.timeZone)} on that date. The times here use their browser's (UTC${utcLabel(utcOffsetAt(startMs, input.timeZone) + clockGapMinutes)}), which is what they saw. BC, Alberta and Manitoba changed their clocks in November 2026, so check the time in ET before you reply.`,
    );
  else if (["America/Vancouver", "America/Edmonton", "America/Winnipeg"].includes(input.timeZone))
    flags.push(
      `${zoneName(input.timeZone)} changed its clock rules in November 2026 (this Mac's time zone database, 2026f). Confirm the time in ET with them before you hold the slot.`,
    );
  if (status.shortNotice)
    flags.push(
      `Short notice: ${status.noticeDays} business day${status.noticeDays === 1 ? "" : "s"} away. Check you can fit a tech check in by ${formatDateShort(deadlines.techCheckTo)} before you say yes.`,
    );
  if (status.byRequest === "weekend") flags.push("Weekend date (by request). Confirm you can host it.");
  if (status.byRequest === "holiday") flags.push(`${status.holiday} (by request). Confirm you can host it.`);
  if (status.byRequest === "holiday-break")
    flags.push(
      `Holiday break (by request): December 21 to January 4 isn't a standard date (D3). Decide whether you can host it before you reply.`,
    );
  if (status.byRequest === "late-season") flags.push("January date (by request). Decide whether you're running Holiday Showdown in January.");
  if (quote.kind === "custom")
    flags.push(`${quote.players} players is over the ${booking.players.max}-player cap: quote it as ${quote.shows} shows back to back (kit F20).`);
  if (quote.kind === "standard" && quote.size === "small")
    flags.push(`Small group (${quote.players}). It works from ${booking.players.min}; best from ${booking.players.bestMin}.`);
  if (quote.kind === "standard" && quote.size === "big")
    flags.push(`Big group (${quote.players}): over ${booking.players.bestMax} needs a co-host in the design (spec 07 §1.1).`);
  if (status.peak)
    flags.push(
      `December peak: check your diary, then hold the slot in your calendar when you send the quote. Standard dates run to ${formatDateShort(booking.season.standardEnd)}; the book-by date for standard prep is ${formatDateShort(booking.season.bookBy)} (D3).`,
    );
  if (input.flexible) flags.push("They're flexible on date and time: if this slot is taken, offer the nearest open one.");
  if (earlierRequest) flags.push(`Same email and date as ${earlierRequest}: probably an update. Reply to the latest one.`);

  // The instant is kept as show.startsAt (with the gap noted), so the raw input field isn't stored twice.
  const fields: BookingInput = { ...input };
  delete (fields as Partial<BookingInput>).browserStartMs;
  const record: Omit<BookingRecordData, "replyDraft"> = {
    ...fields,
    reference,
    show: {
      lengthMinutes: booking.lengthMinutes,
      startsAt: new Date(times.startMs).toISOString(),
      endsAt: new Date(times.endMs).toISOString(),
      dateLabel: formatDateLong(input.date),
      timeLabel: times.line,
      timeZoneName: zoneName(input.timeZone),
      utcOffset: `UTC${utcLabel(utcOffsetAt(startMs, input.timeZone) + clockGapMinutes)}`,
      clockRulesGapMinutes: clockGapMinutes,
    },
    quote: {
      kind: quote.kind,
      players: quote.players,
      perPerson: quote.perPerson,
      currency: hs.price.currency,
      subtotal: quote.subtotal,
      total: quote.kind === "standard" ? quote.total : null,
      minimumCharge: booking.minimumCharge,
      minimumApplied: quote.kind === "standard" && quote.minimumApplied,
      taxNote: hs.price.taxNote.text,
      teams: quote.kind === "standard" ? quote.teams : null,
      shows: quote.kind === "custom" ? quote.shows : 1,
    },
    checks: {
      noticeBusinessDays: status.noticeDays,
      shortNotice: status.shortNotice,
      byRequest: status.byRequest,
      holiday: status.holiday ?? null,
      peakSeason: status.peak,
      earlierRequest,
      flags,
    },
    deadlines,
  };
  return { ...record, replyDraft: replyDraft(record) };
}

/** Spec 07 §2.2 (EM1), filled in. Square brackets are for Kareem to check or fill before sending. */
function replyDraft(r: Omit<BookingRecordData, "replyDraft">) {
  const platform = r.platform && r.platform !== "other" && r.platform !== "unsure" ? platformLabel(r.platform) : null;
  const when = `${formatDateLong(r.date).replace(/, \d{4}$/, "")}, ${r.show.timeLabel}`;
  const tax = ", plus applicable taxes [check the tax line: kit F7]";
  const payment = `- Paying: nothing now. Confirm your final headcount by ${r.deadlines.headcountDue ? formatDateLong(r.deadlines.headcountDue) : "[date]"} (${booking.headcountDueBusinessDays} business days before). I invoice that number, due ${r.deadlines.invoiceDue ? formatDateLong(r.deadlines.invoiceDue) : "on receipt"} (${booking.invoiceDueBusinessDays} business days before). Anyone extra on the day is added afterwards at ${cad(hs.price.amount)} each. [D2: check before sending: kit F8]`;
  const what = `- What: a ${r.show.lengthMinutes}-minute live game show. Six rounds of holiday trivia, picture puzzles, music and a countdown finale, played in teams on your phones while I host on your video call. [F1: describes the new show; change it if December runs on the old app]`;
  const q = r.quote;

  const lines: string[] = [`Hi ${firstName(r.name)},`, "", `Thanks for your request. Here's what a ${hs.name} for ${r.company} looks like.`, ""];

  if (q.kind === "custom") {
    lines.push(
      `- When: ${when}. I'm holding this time for you until ${formatDateLong(r.deadlines.holdUntil)}.`,
      `- Players: about ${q.players}. That's more than one show takes, so I'd run ${q.shows} shows back to back, each about ${Math.ceil(q.players / q.shows)} players [check the second slot is free].`,
      what,
      `- Price: ${cad(q.perPerson)} per person, so about ${cad(q.subtotal)} in total for ${q.players} players${tax}.`,
      payment,
    );
  } else {
    lines.push(
      `- When: ${when}. I'm holding this time for you until ${formatDateLong(r.deadlines.holdUntil)}.`,
      what,
      `- Players: about ${q.players}, so ${teamsLabel(q.teams ?? teamsFor(q.players))}. The game makes the teams on the day.`,
      q.minimumApplied
        ? `- Price: ${cad(q.perPerson)} per person, with a minimum of ${cad(q.minimumCharge ?? 0)}, so ${cad(q.total ?? 0)}${tax}.`
        : `- Price: ${cad(q.perPerson)} per person, so about ${cad(q.total ?? 0)} for ${q.players} players${tax}.`,
      payment,
    );
  }
  lines.push(`- Works with: your own ${platform ?? "Zoom, Microsoft Teams or Google Meet"} call. Nothing to install.`);
  if (r.checks.shortNotice) {
    lines.push(
      "",
      `Your date is close, so we'd need to do the 15-minute tech check by ${formatDateLong(r.deadlines.techCheckTo)}. [Only send this if you can fit it in.]`,
    );
  }
  lines.push("", "To book, reply with:");
  const asks = [
    ...(platform ? [] : ["Your video platform"]),
    "Your headcount, if it's changed",
    "Who gets the invoice (name, email, and a PO number if you use them)",
  ];
  asks.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
  lines.push(
    "",
    "I'll send a confirmation with your game link, a 5-minute event sheet and times for a quick tech check.",
    "",
    "[Your first name]",
    `${site.legalName} · ${site.url.replace(/^https?:\/\//, "")}`,
  );

  return {
    subject: `${hs.name} for ${r.company}: your quote and date`,
    body: lines.join("\n"),
  };
}

/* ------------------------------------------------------------------ */
/* The readable copy Kareem opens (data/booking-requests/*.md)          */
/* ------------------------------------------------------------------ */

/** "Saturday, November 21, 2026, 9:27 pm ET" */
const officeTime = (iso: string) => {
  const ms = Date.parse(iso);
  return `${formatDateLong(todayIn(OFFICE_ZONE, ms))}, ${formatClock(ms, OFFICE_ZONE)} ET`;
};

/** data/booking-requests/<received date, ET>-<reference>.md */
export const bookingNoteFileName = (r: { receivedAt: string; reference: string }) =>
  `${todayIn(OFFICE_ZONE, Date.parse(r.receivedAt))}-${r.reference}.md`;

const cell = (value: string) => value.replace(/\|/g, "\\|").replace(/\n+/g, " ");

export function bookingNoteMarkdown(r: BookingRecordData & { id: string; receivedAt: string }) {
  const q = r.quote;
  const d = r.deadlines;
  const price =
    q.kind === "custom"
      ? `Let's talk: about ${cad(q.subtotal)} at ${cad(q.perPerson)} per person, as ${q.shows} shows`
      : `${cad(q.total ?? 0)} (${q.players} × ${cad(q.perPerson)}${q.minimumApplied ? `, minimum ${cad(q.minimumCharge ?? 0)} applied` : ""}), ${q.taxNote.toLowerCase()}`;

  const rows: [string, string][] = [
    ["Name", r.name],
    ["Email", r.email],
    ["Company", r.company],
    ["Date", r.show.dateLabel],
    ["Time", `${r.show.timeLabel} (${r.show.lengthMinutes} minutes)`],
    ["Their time zone", `${r.show.timeZoneName}, ${r.show.utcOffset} that day`],
    ["Flexible on date and time", r.flexible ? "Yes" : "No"],
    ["Players", `${q.players.toLocaleString("en-CA")}${q.teams ? ` (about ${teamsLabel(q.teams)})` : ""}`],
    ["Video call", platformLabel(r.platform) ?? "Not given"],
    ["Price", price],
    ["Sent from", `${r.source ?? "unknown page"}${r.via === "sample-round" ? ", after playing the sample round" : ""}`],
  ];

  const keyDates = [
    `- **Reply by:** ${formatDateLong(d.replyBy)} (the site promises a reply within one business day)`,
    `- **Hold the date until:** ${formatDateLong(d.holdUntil)}, if you reply by ${formatDateShort(d.replyBy)} (${booking.holdBusinessDays} business days after you send the quote)`,
    `- **Tech check:** ${d.techCheckFrom ? `between ${formatDateShort(d.techCheckFrom)} and ${formatDateShort(d.techCheckTo)}` : `as soon as possible, by ${formatDateShort(d.techCheckTo)}`}`,
    `- **Final headcount:** ${d.headcountDue ? `by ${formatDateLong(d.headcountDue)} (${booking.headcountDueBusinessDays} business days before)` : "as soon as they confirm"}. Send the invoice for that number then.`,
    `- **Invoice due:** ${d.invoiceDue ? `${formatDateLong(d.invoiceDue)} (${booking.invoiceDueBusinessDays} business days before)` : `on receipt (the show is less than ${booking.invoiceDueBusinessDays} business days away)`}. Plus applicable taxes. Anyone extra on the day: invoice afterwards at ${cad(hs.price.amount)} each. Nobody pays before the number is final (D2).`,
    `- **Show day:** they open the meeting ${booking.openMeetingMinutesEarly} minutes early; the recap goes out the next business day`,
  ];

  return [
    `# ${r.reference}: ${r.company}, ${formatDateShort(r.date)}, ${q.players} players`,
    "",
    `Holiday Showdown booking request, received ${officeTime(r.receivedAt)}. Nothing has been paid or confirmed: it's a request for a quote.`,
    "",
    ...(r.checks.flags.length ? ["## Check before you reply", "", ...r.checks.flags.map((f) => `- ${f}`), ""] : []),
    "## The request",
    "",
    "| | |",
    "|---|---|",
    ...rows.map(([k, v]) => `| ${k} | ${cell(v)} |`),
    "",
    ...(r.notes ? ["**Their notes:**", "", ...r.notes.split(/\r?\n/).map((l) => `> ${l}`), ""] : []),
    "## Key dates if they book",
    "",
    ...keyDates,
    "",
    "## Your reply, ready to edit",
    "",
    "Based on spec 07's quote email (EM1). Fill in or delete everything in [square brackets], and check the kit's Part A facts (F1–F11) first.",
    "",
    `**To:** ${r.email}  `,
    `**Subject:** ${r.replyDraft.subject}`,
    "",
    "```text",
    r.replyDraft.body,
    "```",
    "",
    `---`,
    `Stored in data/enquiries.json as id ${r.id}${r.clientRequestId ? ` (browser request ${r.clientRequestId})` : ""}.`,
    "",
  ].join("\n");
}
