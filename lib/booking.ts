/**
 * Holiday Showdown instant quote and booking request: dates, time zones,
 * the quote, deadlines and validation.
 *
 * Shared by the quote flow (client) and the API route (server), so it must
 * stay free of server-only imports, and it never reads the clock: callers
 * pass `now`. All rules come from `content/booking.ts`.
 *
 * Dates are plain "YYYY-MM-DD" strings: the show's date in the organizer's
 * own time zone. Times are "HH:MM", 24-hour, in that same zone.
 */
import { booking, bookingTimeZones, platformOptions, referenceTimeZone, stripTimeZones, type PlatformValue } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { LIMITS, isEmailAddress, type FieldErrors } from "./enquiries";

const DAY_MS = 86_400_000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/* ------------------------------------------------------------------ */
/* Calendar dates                                                       */
/* ------------------------------------------------------------------ */

const toMs = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isRealDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export const addDays = (date: string, days: number) => fromMs(toMs(date) + days * DAY_MS);
/** 0 = Sunday … 6 = Saturday */
export const weekday = (date: string) => new Date(toMs(date)).getUTCDay();
export const isWeekend = (date: string) => weekday(date) === 0 || weekday(date) === 6;
export const holidayName = (date: string) => booking.holidays.find((h) => h.date === date)?.name;
export const isBusinessDay = (date: string) => !isWeekend(date) && !holidayName(date);

/** Business days from `from` (counted if it is one) up to, not including, `to`. */
export function businessDaysBetween(from: string, to: string) {
  let count = 0;
  for (let d = from; d < to; d = addDays(d, 1)) if (isBusinessDay(d)) count++;
  return count;
}

/** The nth business day after `date`. */
export function addBusinessDays(date: string, n: number) {
  let d = date;
  for (let k = 0; k < n; ) {
    d = addDays(d, 1);
    if (isBusinessDay(d)) k++;
  }
  return d;
}

/** The nth business day before `date`. */
export function subtractBusinessDays(date: string, n: number) {
  let d = date;
  for (let k = 0; k < n; ) {
    d = addDays(d, -1);
    if (isBusinessDay(d)) k++;
  }
  return d;
}

export const monthOf = (date: string) => date.slice(0, 7);
export function addMonths(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}
export const daysInMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

/* ------------------------------------------------------------------ */
/* Day status (what the calendar shows and the API enforces)            */
/* ------------------------------------------------------------------ */

export type ByRequest = "weekend" | "holiday" | "holiday-break" | "late-season";

export type DayStatus = {
  date: string;
  /** Only "open" days can be requested. */
  kind: "past" | "too-soon" | "after-season" | "open";
  /** Business days of notice (today counted if it's one, the show day not). */
  noticeDays: number;
  /** Open, but under the standard notice. */
  shortNotice: boolean;
  /** Open, but only by request (D3: the holiday break is Dec 21–Jan 4; January after it is "late-season"). */
  byRequest: null | ByRequest;
  holiday?: string;
  peak: boolean;
};

export function dayStatus(date: string, today: string): DayStatus {
  const noticeDays = date > today ? businessDaysBetween(today, date) : 0;
  const holiday = holidayName(date);
  const base = { date, noticeDays, holiday, peak: date >= booking.season.peakFrom && date <= booking.season.peakTo };
  if (date < today) return { ...base, kind: "past", shortNotice: false, byRequest: null };
  if (date > booking.season.lastDate) return { ...base, kind: "after-season", shortNotice: false, byRequest: null };
  if (noticeDays < booking.notice.minimumBusinessDays) return { ...base, kind: "too-soon", shortNotice: false, byRequest: null };
  return {
    ...base,
    kind: "open",
    shortNotice: noticeDays < booking.notice.standardBusinessDays,
    byRequest: holiday
      ? "holiday"
      : isWeekend(date)
        ? "weekend"
        : date > booking.season.breakEnd
          ? "late-season"
          : date > booking.season.standardEnd
            ? "holiday-break"
            : null,
  };
}

/** The first date that can be requested at all (may be short notice). */
export function earliestOpenDate(today: string) {
  for (let d = today, i = 0; i < 30; d = addDays(d, 1), i++) if (dayStatus(d, today).kind === "open") return d;
  return today;
}

/** The first weekday with the standard notice. */
export function earliestStandardDate(today: string) {
  for (let d = today, i = 0; i < 40; d = addDays(d, 1), i++) {
    const s = dayStatus(d, today);
    if (s.kind === "open" && !s.shortNotice && !s.byRequest) return d;
  }
  return earliestOpenDate(today);
}

/** The month the calendar opens on: the first standard date's month, or the next one if that month is nearly over. */
export function initialMonth(today: string) {
  const first = earliestStandardDate(today);
  const month = monthOf(first);
  let weekdaysLeft = 0;
  for (let d = first; monthOf(d) === month; d = addDays(d, 1)) if (!isWeekend(d)) weekdaysLeft++;
  const next = addMonths(month, 1);
  return weekdaysLeft < 5 && `${next}-01` <= booking.season.lastDate ? next : month;
}

/* ------------------------------------------------------------------ */
/* Time zones and times                                                 */
/* ------------------------------------------------------------------ */

const partsCache = new Map<string, Intl.DateTimeFormat>();
function zoneParts(ms: number, timeZone: string) {
  let f = partsCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    partsCache.set(timeZone, f);
  }
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), h: Number(p.hour) % 24, mi: Number(p.minute) };
}

const ZONE_RE = /^[A-Za-z]+(?:[/_+-][A-Za-z0-9]+)*$/;

export function isValidTimeZone(value: string) {
  if (!value || value.length > 64 || !ZONE_RE.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** Minutes the zone is ahead of UTC at that instant (e.g. −300 for Toronto in winter). */
function offsetMinutes(ms: number, timeZone: string) {
  const p = zoneParts(ms, timeZone);
  return (Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Math.floor(ms / 60_000) * 60_000) / 60_000;
}

/** The instant a wall-clock date and time in `timeZone` happens. */
export function zonedToUtc(date: string, time: string, timeZone: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let ms = guess - offsetMinutes(guess, timeZone) * 60_000;
  const second = offsetMinutes(ms, timeZone);
  if (guess - second * 60_000 !== ms) ms = guess - second * 60_000;
  return ms;
}

/** Today's date in `timeZone`. */
export function todayIn(timeZone: string, now: Date | number) {
  const p = zoneParts(typeof now === "number" ? now : now.getTime(), timeZone);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

export type ZoneOption = (typeof bookingTimeZones)[number];

export function knownZone(value: string): ZoneOption | undefined {
  return bookingTimeZones.find((z) => z.value === value);
}

/** Minutes ahead of UTC (e.g. -420 for UTC−7), by the clock rules of whoever runs this code. */
export function utcOffsetAt(ms: number, timeZone: string) {
  return offsetMinutes(ms, timeZone);
}

/** Canadian and US zones outside the list, which may map to a listed one (Detroit → Ontario and Quebec). */
const NORTH_AMERICA_RE =
  /^America\/(Adak|Anchorage|Boise|Cambridge_Bay|Chicago|Creston|Dawson|Dawson_Creek|Denver|Detroit|Edmonton|Fort_Nelson|Glace_Bay|Goose_Bay|Halifax|Indiana\/.+|Inuvik|Iqaluit|Juneau|Kentucky\/.+|Los_Angeles|Menominee|Metlakatla|Moncton|New_York|Nome|North_Dakota\/.+|Phoenix|Rankin_Inlet|Regina|Resolute|Sitka|St_Johns|Swift_Current|Toronto|Vancouver|Whitehorse|Winnipeg|Yakutat|Atikokan|Blanc-Sablon)$/;

/**
 * Maps a browser's zone to an offered one that keeps the same clock through
 * the booking window (America/Detroit → America/Toronto, Europe/Dublin →
 * Europe/London). Compared on the window's own dates, because some provinces
 * changed their rules in 2026. Only within the same part of the world, so
 * Bogotá is never labelled "Ontario and Quebec": anything unmatched stays as
 * its own zone, under "Other time zone…".
 */
export function matchZone(detected: string): string | null {
  if (!isValidTimeZone(detected)) return null;
  if (knownZone(detected)) return detected;
  const region = detected.split("/")[0];
  if (region === "America" && !NORTH_AMERICA_RE.test(detected)) return null;
  const checks = [booking.season.peakFrom, booking.season.lastDate].map((d) => toMs(d) + 17 * 3_600_000);
  const want = checks.map((ms) => offsetMinutes(ms, detected));
  const hit = bookingTimeZones.find(
    (z) =>
      z.value.split("/")[0] === region &&
      (region !== "America" || z.group !== "world") &&
      checks.every((ms, i) => offsetMinutes(ms, z.value) === want[i]),
  );
  return hit?.value ?? null;
}

/** "Lisbon (Europe)", "Indiana/Knox (America)": a readable name for any IANA zone outside the list. */
export function placeName(timeZone: string) {
  const parts = timeZone.split("/");
  if (parts.length < 2) return timeZone.replace(/_/g, " ");
  return `${parts.slice(1).join(" / ").replace(/_/g, " ")} (${parts[0].replace(/_/g, " ")})`;
}

/** "ET", "BC time" … for the offered zones; the browser's short name ("GMT+1") for any other. */
export function zoneAbbr(timeZone: string, ms: number) {
  const known = knownZone(timeZone);
  if (known) return known.short;
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
      .formatToParts(new Date(ms))
      .find((p) => p.type === "timeZoneName");
    return part?.value ?? timeZone;
  } catch {
    return timeZone;
  }
}

/** A readable name for any zone: "Ontario and Quebec (Toronto, Ottawa, Montréal)" or "Lisbon (Europe)". */
export function zoneName(timeZone: string) {
  const known = knownZone(timeZone);
  return known ? `${known.option.replace(/ \(.*\)$/, "")} (${known.cities})` : placeName(timeZone);
}

const clock = (h: number, mi: number) => `${h % 12 || 12}:${String(mi).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;

/** "13:30" → "1:30 pm" */
export const timeLabel = (time: string) => {
  const [h, mi] = time.split(":").map(Number);
  return clock(h, mi);
};

export function formatClock(ms: number, timeZone: string) {
  const p = zoneParts(ms, timeZone);
  return clock(p.h, p.mi);
}

/** "1:00–2:00 pm" or "11:30 am–12:30 pm", in `timeZone`. */
export function formatTimeRange(startMs: number, endMs: number, timeZone: string) {
  const a = zoneParts(startMs, timeZone);
  const b = zoneParts(endMs, timeZone);
  const sameHalf = a.h < 12 === b.h < 12;
  const start = sameHalf ? `${a.h % 12 || 12}:${String(a.mi).padStart(2, "0")}` : clock(a.h, a.mi);
  return `${start}–${clock(b.h, b.mi)}`;
}

/** The start times offered, in the organizer's own zone. */
export function startTimeOptions() {
  const [fh, fm] = booking.startTimes.first.split(":").map(Number);
  const [lh, lm] = booking.startTimes.last.split(":").map(Number);
  const out: { value: string; label: string }[] = [];
  for (let t = fh * 60 + fm; t <= lh * 60 + lm; t += booking.startTimes.stepMinutes) {
    const value = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    out.push({ value, label: timeLabel(value) });
  }
  return out;
}

export const isOfferedStartTime = (value: string) => TIME_RE.test(value) && startTimeOptions().some((o) => o.value === value);

/** "13:00" + 60 minutes → "1:00–2:00 pm", on the organizer's own clock (no time zone maths). */
export function wallRange(startTime: string, minutes: number) {
  const [h, mi] = startTime.split(":").map(Number);
  const end = h * 60 + mi + minutes;
  const eh = Math.floor(end / 60) % 24;
  const em = end % 60;
  const sameHalf = h < 12 === eh < 12;
  return `${sameHalf ? `${h % 12 || 12}:${String(mi).padStart(2, "0")}` : clock(h, mi)}–${clock(eh, em)}`;
}

/**
 * The show's start and end, written for people: the organizer's own clock
 * first, then Eastern time (where Gatherly works from) if that's different.
 * `startMs` overrides the instant (the browser's, which knows the organizer's
 * own clock rules best: see `content/booking.ts`).
 */
export function showTimes(date: string, startTime: string, timeZone: string, startMs?: number) {
  const start = startMs ?? zonedToUtc(date, startTime, timeZone);
  const endMs = start + booking.lengthMinutes * 60_000;
  const localRange = wallRange(startTime, booking.lengthMinutes);
  const local = `${localRange} ${zoneAbbr(timeZone, start)}`;
  const refRange = formatTimeRange(start, endMs, referenceTimeZone);
  const others = refRange === localRange ? [] : [`${refRange} ${zoneAbbr(referenceTimeZone, start)}`];
  return { startMs: start, endMs, local, others, line: [local, ...others].join(" · ") };
}

/**
 * The same hour across Canada and the US, by city, with whether it sits
 * inside a 9-to-5 workday there. The organizer's own zone is marked (and
 * added first if it isn't one of the cities).
 */
export function acrossZones(date: string, startTime: string, timeZone: string, startMs?: number) {
  const start = startMs ?? zonedToUtc(date, startTime, timeZone);
  const end = start + booking.lengthMinutes * 60_000;
  const row = (tz: string) => {
    const a = zoneParts(start, tz);
    const b = zoneParts(end, tz);
    return {
      zone: tz,
      city: knownZone(tz)?.city ?? tz.split("/").pop()!.replace(/_/g, " "),
      time: formatClock(start, tz),
      workday: a.d === b.d && a.h * 60 + a.mi >= 9 * 60 && b.h * 60 + b.mi <= 17 * 60,
      mine: tz === timeZone,
    };
  };
  const listed = [...stripTimeZones.canada, ...stripTimeZones.us] as string[];
  return {
    own: listed.includes(timeZone) ? null : row(timeZone),
    canada: stripTimeZones.canada.map(row),
    us: stripTimeZones.us.map(row),
  };
}

/* ------------------------------------------------------------------ */
/* Human dates                                                           */
/* ------------------------------------------------------------------ */

const dateFmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
const longFmt = dateFmt({ weekday: "long", month: "long", day: "numeric", year: "numeric" });
const shortFmt = dateFmt({ weekday: "short", month: "short", day: "numeric" });
const monthFmt = dateFmt({ month: "long", year: "numeric" });

/** "Thursday, December 17, 2026" */
export const formatDateLong = (date: string) => longFmt.format(new Date(toMs(date)));
/** "Thu, Dec 17" */
export const formatDateShort = (date: string) => shortFmt.format(new Date(toMs(date)));
/** "December 2026" */
export const formatMonth = (month: string) => monthFmt.format(new Date(toMs(`${month}-01`)));

/* ------------------------------------------------------------------ */
/* The quote                                                             */
/* ------------------------------------------------------------------ */

export type Teams = { count: number; min: number; max: number };

/** Spec 01 §2.3: teams = max(2, round(players / 5)); add a team while any would pass 6. */
export function teamsFor(players: number): Teams {
  let count = Math.max(2, Math.round(players / 5));
  while (Math.ceil(players / count) > 6) count++;
  return { count, min: Math.floor(players / count), max: Math.ceil(players / count) };
}

export const teamsLabel = (t: Teams) => `${t.count} teams of ${t.min === t.max ? t.min : `${t.min}–${t.max}`}`;

/** "2 teams of 2" for 4 players, "5 teams of 5" for 25: the split the game makes for that headcount (design.md §5.1). */
export const teamsLine = (players: number) => `${players} players make ${teamsLabel(teamsFor(players))}`;

export type Quote =
  | { kind: "empty" }
  | { kind: "invalid" }
  | { kind: "too-few"; players: number }
  | {
      kind: "standard";
      players: number;
      perPerson: number;
      subtotal: number;
      total: number;
      minimumApplied: boolean;
      size: "small" | "best" | "big";
      teams: Teams;
    }
  | { kind: "custom"; players: number; perPerson: number; subtotal: number; shows: number };

/** "25", " 1,200 " → number; "" → null; anything else → NaN. */
export function parseHeadcount(raw: string | number): number | null {
  if (typeof raw === "number") return Number.isInteger(raw) ? raw : Number.NaN;
  const clean = raw.replace(/[\s,]/g, "");
  if (!clean) return null;
  return /^\d+$/.test(clean) ? Number(clean) : Number.NaN;
}

export function quoteFor(raw: string | number): Quote {
  const players = parseHeadcount(raw);
  if (players === null) return { kind: "empty" };
  if (Number.isNaN(players) || players < 1 || players > booking.players.hardMax) return { kind: "invalid" };
  if (players < booking.players.min) return { kind: "too-few", players };
  const perPerson = hs.price.amount;
  const subtotal = players * perPerson;
  if (players > booking.players.max) {
    return { kind: "custom", players, perPerson, subtotal, shows: Math.ceil(players / booking.players.max) };
  }
  const minimum = booking.minimumCharge ?? 0;
  return {
    kind: "standard",
    players,
    perPerson,
    subtotal,
    total: Math.max(subtotal, minimum),
    minimumApplied: minimum > subtotal,
    size: players < booking.players.bestMin ? "small" : players > booking.players.bestMax ? "big" : "best",
    teams: teamsFor(players),
  };
}

const moneyFmt = new Intl.NumberFormat("en-CA", { style: "currency", currency: hs.price.currency, maximumFractionDigits: 0 });
/** 1000 → "$1,000" (add the currency yourself). */
export const money = (amount: number) => moneyFmt.format(amount);
export const cad = (amount: number) => `${money(amount)} ${hs.price.currency}`;

/* ------------------------------------------------------------------ */
/* Deadlines once the request is in                                     */
/* ------------------------------------------------------------------ */

export type Deadlines = {
  /** We reply with a quote by this date. */
  replyBy: string;
  /** If we reply on `replyBy`, the date is held until this date. */
  holdUntil: string;
  /** D2: final headcount due, and the invoice for that number goes out (null: as soon as they confirm). */
  headcountDue: string | null;
  /** D2: invoice due (null: already inside the window, so due on receipt). */
  invoiceDue: string | null;
  /** Tech-check window (from null: as soon as possible). */
  techCheckFrom: string | null;
  techCheckTo: string;
};

export function deadlinesFor(showDate: string, received: string): Deadlines {
  const replyBy = addBusinessDays(received, booking.replyBusinessDays);
  const notPast = (d: string) => (d > replyBy ? d : null);
  const lastCheck = subtractBusinessDays(showDate, booking.techCheck.latestBusinessDays);
  const techCheckTo = lastCheck > received ? lastCheck : addDays(showDate, -1);
  // A hold can't outlast the last day the tech check still fits (short notice: decide on the day we reply).
  const hold = addBusinessDays(replyBy, booking.holdBusinessDays);
  const latestHold = techCheckTo > replyBy ? techCheckTo : replyBy;
  return {
    replyBy,
    holdUntil: hold < latestHold ? hold : latestHold,
    invoiceDue: notPast(subtractBusinessDays(showDate, booking.invoiceDueBusinessDays)),
    headcountDue: notPast(subtractBusinessDays(showDate, booking.headcountDueBusinessDays)),
    techCheckFrom: notPast(subtractBusinessDays(showDate, booking.techCheck.earliestBusinessDays)),
    techCheckTo,
  };
}

/* ------------------------------------------------------------------ */
/* Values and validation                                                */
/* ------------------------------------------------------------------ */

/** The form's values, exactly as it holds them. */
export type BookingValues = {
  type: "booking";
  date: string;
  startTime: string;
  timeZone: string;
  headcount: string;
  flexible: boolean;
  name: string;
  email: string;
  company: string;
  platform: string;
  notes: string;
  /** Honeypot. */
  website: string;
  /** Same id on every retry of one request, so a double submit saves it once. */
  clientRequestId: string;
  /** The page it was sent from. */
  source: string;
  /** "sample-round" when the person came from the sample round's "Book" button. */
  via: string;
  /** The start as the browser worked it out (ISO, UTC): what the organizer saw on screen. */
  startsAt: string;
};

export type BookingField = "date" | "startTime" | "timeZone" | "headcount" | "name" | "email" | "company" | "platform" | "notes";
export type BookingErrors = FieldErrors & Partial<Record<BookingField, string>>;

/** Order used to focus the first invalid field. */
export const BOOKING_FIELD_ORDER: BookingField[] = ["date", "startTime", "timeZone", "headcount", "name", "company", "email", "platform", "notes"];

/** Clean request, ready for the API to price and store. */
export type BookingInput = {
  type: "booking";
  product: typeof hs.slug;
  date: string;
  startTime: string;
  timeZone: string;
  headcount: number;
  flexible: boolean;
  name: string;
  email: string;
  company: string;
  platform: PlatformValue | null;
  notes: string | null;
  clientRequestId: string | null;
  source: string | null;
  via: "sample-round" | null;
  /** The browser's start instant (ms), when it's within reach of this server's own sum; else null. */
  browserStartMs: number | null;
};

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const REQUEST_ID_RE = /^[A-Za-z0-9-]{8,64}$/;

export function validateBooking(
  input: unknown,
  { now }: { now: Date | number },
): { ok: true; data: BookingInput } | { ok: false; errors: BookingErrors } {
  if (typeof input !== "object" || input === null) {
    return { ok: false, errors: { form: "We couldn't read that request. Please try again." } };
  }
  const raw = input as Record<string, unknown>;
  const errors: BookingErrors = {};

  const timeZone = str(raw.timeZone);
  if (!timeZone) errors.timeZone = "Choose your time zone.";
  else if (!isValidTimeZone(timeZone)) errors.timeZone = "Please choose a time zone from the list.";
  const zone = errors.timeZone ? "America/Toronto" : timeZone;
  const today = todayIn(zone, now);

  const date = str(raw.date);
  if (!date) errors.date = "Pick a date for your show.";
  else if (!isRealDate(date)) errors.date = "Please pick a valid date.";
  else {
    const status = dayStatus(date, today);
    if (status.kind === "past") errors.date = "That date has passed. Please pick another one.";
    else if (status.kind === "too-soon")
      errors.date = `That's too soon for us to prepare. The earliest date we can do is ${formatDateLong(earliestOpenDate(today))}.`;
    else if (status.kind === "after-season")
      errors.date = `We're taking ${hs.name} requests up to ${formatDateLong(booking.season.lastDate)}. For a later date, send us a general enquiry.`;
  }

  const startTime = str(raw.startTime);
  if (!startTime) errors.startTime = "Choose a start time.";
  else if (!isOfferedStartTime(startTime)) errors.startTime = "Please choose a start time from the list.";

  const headcountRaw = typeof raw.headcount === "number" ? raw.headcount : str(raw.headcount);
  const quote = quoteFor(headcountRaw);
  const headcount = parseHeadcount(headcountRaw);
  if (quote.kind === "empty") errors.headcount = "How many people? A best guess is fine.";
  else if (quote.kind === "invalid")
    errors.headcount =
      headcount !== null && !Number.isNaN(headcount) && headcount > booking.players.hardMax
        ? `Please enter a number up to ${booking.players.hardMax.toLocaleString("en-CA")}.`
        : "Please enter a whole number of people.";
  else if (quote.kind === "too-few") errors.headcount = `${hs.name} needs at least ${booking.players.min} players.`;

  const name = str(raw.name);
  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > LIMITS.name) errors.name = `Please keep this under ${LIMITS.name} characters.`;

  const email = str(raw.email);
  if (!email) errors.email = "We need your email to send your quote.";
  else if (email.length > LIMITS.email || !isEmailAddress(email)) errors.email = "That email address doesn't look quite right.";

  const company = str(raw.company);
  if (!company) errors.company = "Which company or team is this for?";
  else if (company.length > LIMITS.company) errors.company = `Please keep this under ${LIMITS.company} characters.`;

  const platformRaw = str(raw.platform);
  const platform = platformOptions.find((p) => p.value === platformRaw)?.value ?? null;
  if (platformRaw && !platform) errors.platform = "Please choose one of the options.";

  const notes = str(raw.notes);
  if (notes.length > LIMITS.message) errors.notes = `Please keep this under ${LIMITS.message.toLocaleString("en-CA")} characters.`;

  if (Object.keys(errors).length) return { ok: false, errors };

  const requestId = str(raw.clientRequestId);
  const source = str(raw.source);
  // Keep the browser's instant if it's a plausible reading of the same wall-clock time
  // (time zone rules differ between machines: BC, Alberta and Manitoba changed theirs in 2026).
  const serverStart = zonedToUtc(date, startTime, timeZone);
  const browserStart = Date.parse(str(raw.startsAt));
  const gap = browserStart - serverStart;
  const browserStartMs =
    Number.isFinite(browserStart) && Math.abs(gap) <= 3 * 3_600_000 && gap % (15 * 60_000) === 0 ? browserStart : null;
  return {
    ok: true,
    data: {
      type: "booking",
      product: hs.slug,
      date,
      startTime,
      timeZone,
      headcount: headcount as number,
      flexible: raw.flexible === true || raw.flexible === "true",
      name,
      email,
      company,
      platform,
      notes: notes || null,
      clientRequestId: REQUEST_ID_RE.test(requestId) ? requestId : null,
      source: (booking.sources as readonly string[]).includes(source) ? source : null,
      via: raw.via === "sample-round" ? "sample-round" : null,
      browserStartMs,
    },
  };
}

/** "3F9A2C" from a stored id: short enough to read out on a call. */
export const referenceFor = (id: string) => `GX-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

export const platformLabel = (value: string | null | undefined) =>
  platformOptions.find((p) => p.value === value)?.label ?? null;

/* ------------------------------------------------------------------ */
/* Plain-text summary (copy, mailto fallback)                           */
/* ------------------------------------------------------------------ */

/** Every detail of a request as plain lines: for the email fallback and "Copy the details". */
export function requestSummaryLines(values: BookingValues, reference?: string) {
  const quote = quoteFor(values.headcount);
  const lines: string[] = [`${hs.name} booking request${reference ? ` (${reference})` : ""}`, ""];
  if (values.date && isRealDate(values.date)) lines.push(`Date: ${formatDateLong(values.date)}`);
  if (values.date && values.startTime && isValidTimeZone(values.timeZone) && isRealDate(values.date)) {
    lines.push(`Time: ${showTimes(values.date, values.startTime, values.timeZone).line} (${booking.lengthMinutes} minutes)`);
    lines.push(`Start (UTC): ${new Date(zonedToUtc(values.date, values.startTime, values.timeZone)).toISOString().slice(0, 16).replace("T", " ")}`);
    lines.push(`Time zone: ${zoneName(values.timeZone)}`);
  }
  if (values.flexible) lines.push("Flexible on date and time: yes");
  if (quote.kind === "standard" || quote.kind === "custom") {
    lines.push(`Players: ${quote.players.toLocaleString("en-CA")}`);
    lines.push(
      quote.kind === "standard"
        ? `Estimate: ${cad(quote.total)} (${quote.players} × ${cad(quote.perPerson)}), ${hs.price.taxNote.text.toLowerCase()}`
        : `Estimate: about ${cad(quote.subtotal)} at ${cad(quote.perPerson)} per person, across ${quote.shows} shows`,
    );
  } else if (values.headcount) lines.push(`Players: ${values.headcount}`);
  lines.push("");
  if (values.name) lines.push(`Name: ${values.name}`);
  if (values.company) lines.push(`Company: ${values.company}`);
  if (values.email) lines.push(`Email: ${values.email}`);
  const platform = platformLabel(values.platform);
  if (platform) lines.push(`Video call: ${platform}`);
  if (values.notes.trim()) lines.push("", "Notes:", values.notes.trim());
  return lines;
}

/** A pre-filled email to info@, for when the request can't be saved. */
export function mailtoFor(values: BookingValues) {
  const subject = `${hs.name} booking request${values.company ? `: ${values.company}` : ""}${
    values.date && isRealDate(values.date) ? `, ${formatDateShort(values.date)}` : ""
  }`;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestSummaryLines(values).join("\n"))}`;
}

/* ------------------------------------------------------------------ */
/* After sending: a calendar hold and a note for the organizer's boss   */
/* ------------------------------------------------------------------ */

const icsStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** A tentative calendar entry (.ics) the organizer can save. Built in the browser; nothing is sent. */
export function holdCalendarFile(values: BookingValues, reference: string, nowMs: number) {
  const { startMs, endMs, line } = showTimes(values.date, values.startTime, values.timeZone);
  const description = [
    `Requested with ${site.legalName} (${reference}). Not booked yet: it's confirmed once you accept the quote.`,
    `${line}, ${booking.lengthMinutes} minutes.`,
    `Questions: ${site.email}`,
  ].join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gatherly Experiences//Booking request//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reference.toLowerCase()}@gatherlyexperiences.com`,
    `DTSTAMP:${icsStamp(nowMs)}`,
    `DTSTART:${icsStamp(startMs)}`,
    `DTEND:${icsStamp(endMs)}`,
    `SUMMARY:${icsText(`HOLD: ${hs.name} (not confirmed yet)`)}`,
    `DESCRIPTION:${icsText(description)}`,
    `URL:${site.url}/${hs.slug}`,
    "STATUS:TENTATIVE",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** A short note the organizer can paste to a manager or finance (kit 02 "I need to check with my boss"). */
export function forwardableNote(values: BookingValues, reference: string) {
  const quote = quoteFor(values.headcount);
  const { line } = showTimes(values.date, values.startTime, values.timeZone);
  const platform = platformLabel(values.platform);
  const price =
    quote.kind === "standard"
      ? `${cad(quote.total)} (${cad(quote.perPerson)} per person), ${hs.price.taxNote.text.toLowerCase()}`
      : quote.kind === "custom"
        ? `about ${cad(quote.subtotal)} (${cad(quote.perPerson)} per person), across ${quote.shows} shows`
        : `${cad(hs.price.amount)} per person`;
  return [
    `${hs.name}: a live-hosted holiday game show for our team, run by ${site.legalName}.`,
    `When: ${formatDateLong(values.date)}, ${line} (${booking.lengthMinutes} minutes)${platform && values.platform !== "other" && values.platform !== "unsure" ? `, on our own ${platform} call` : ""}.`,
    `Players: about ${values.headcount}.`,
    `Estimated cost: ${price}. Nothing is paid upfront: we confirm the final headcount ${booking.headcountDueBusinessDays} business days before, the invoice for that number is due ${booking.invoiceDueBusinessDays} business days before, and anyone extra on the day is added afterwards at ${cad(hs.price.amount)} each.`,
    `Request ${reference}. Details: ${site.url.replace(/^https?:\/\//, "")}/${hs.slug}`,
  ].join("\n");
}
