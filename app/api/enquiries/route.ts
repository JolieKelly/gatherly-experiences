/**
 * POST /api/enquiries
 *
 * Receives, as JSON:
 *  - the enquiry form and the self-hosted waitlist form (`type: "enquiry" | "waitlist"`)
 *  - the Holiday Showdown booking request (`type: "booking"`, from the quote flow)
 *
 * In development, valid submissions are saved to `data/enquiries.json`, and
 * booking requests also get a readable note in `data/booking-requests/`.
 * In production, validated submissions are forwarded to Formspree.
 *
 *   201 { ok: true, id }                               accepted (or a honeypot hit, see below)
 *   201 { ok: true, id, reference, earlierReference? } booking request accepted
 *   200 { ok: true, id, reference, duplicate: true }   local duplicate booking request
 *   400 { ok: false, errors }                          validation failed / unreadable body
 *   500 { ok: false, errors }                          local save failed
 *   502 { ok: false, errors }                          Formspree rejected or could not receive the submission
 *
 * Booking requests are priced here, from content/booking.ts, never from
 * numbers the browser sends.
 */
import { cad, platformLabel, referenceFor, validateBooking } from "@/lib/booking";
import { buildBookingRecord } from "@/lib/booking-record";
import {
  experienceLabel,
  isHoneypotTripped,
  validateSubmission,
  type ApiResponse,
  type EnquiryData,
  type WaitlistData,
} from "@/lib/enquiries";
import { saveBookingRequest, saveSubmission, writeBookingNote } from "@/lib/enquiries-store";

const MAX_BODY_CHARS = 20_000;
const DAY_MS = 24 * 60 * 60 * 1000;
const FORMSPREE_ENDPOINT = process.env.FORMSPREE_ENDPOINT ?? "https://formspree.io/f/xzegrjrg";

const reply = (body: ApiResponse, status: number) => Response.json(body, { status });
const serverError = (status = 500) =>
  reply({ ok: false, errors: { form: "Something went wrong on our side. Please try again in a moment." } }, status);

async function submitToFormspree(fields: Record<string, string>) {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
  if (!response.ok) throw new Error(`Formspree returned ${response.status}`);
}

function enquiryFields(data: EnquiryData | WaitlistData): Record<string, string> {
  const common = {
    _subject: data.type === "waitlist" ? "New self-hosted waitlist signup" : `New enquiry: ${experienceLabel(data.experience)}`,
    _replyto: data.email,
    type: data.type,
    name: data.name,
    email: data.email,
    company: data.company ?? "",
    source: data.source ?? "",
  };
  if (data.type === "waitlist") return common;
  return {
    ...common,
    experience: experienceLabel(data.experience),
    teamSize: String(data.teamSize),
    preferredDate: data.preferredDate ?? "",
    message: data.message ?? "",
  };
}

function bookingFields(record: Awaited<ReturnType<typeof buildBookingRecord>>): Record<string, string> {
  const quote =
    record.quote.total === null
      ? `Custom quote: ${record.quote.shows} shows, ${cad(record.quote.subtotal)} subtotal`
      : `${cad(record.quote.total)} before taxes`;

  return {
    _subject: `New booking request ${record.reference} — ${record.company}`,
    _replyto: record.email,
    type: record.type,
    reference: record.reference,
    name: record.name,
    email: record.email,
    company: record.company,
    date: record.show.dateLabel,
    time: record.show.timeLabel,
    timeZone: `${record.show.timeZoneName} (${record.show.utcOffset})`,
    headcount: String(record.headcount),
    flexible: record.flexible ? "Yes" : "No",
    platform: platformLabel(record.platform) ?? "Not specified",
    quote,
    notes: record.notes ?? "",
    source: record.source ?? "",
    via: record.via ?? "",
    checks: record.checks.flags.join("\n") || "None",
    replyDraft: `${record.replyDraft.subject}\n\n${record.replyDraft.body}`,
    bookingRecord: JSON.stringify(record, null, 2),
  };
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) {
      return reply({ ok: false, errors: { form: "That submission is too long. Please shorten your message." } }, 400);
    }
    input = JSON.parse(text);
  } catch {
    return reply({ ok: false, errors: { form: "We couldn't read that submission. Please try again." } }, 400);
  }

  const isBooking = typeof input === "object" && input !== null && (input as Record<string, unknown>).type === "booking";

  // Spam trap: bots fill the hidden "website" field. Pretend it worked, store nothing.
  if (isHoneypotTripped(input)) {
    const id = crypto.randomUUID();
    return reply(isBooking ? { ok: true, id, reference: referenceFor(id) } : { ok: true, id }, 201);
  }

  if (isBooking) return saveBooking(input);

  // People pick dates in their own time zone. Allowing "yesterday" in UTC means
  // nobody behind UTC gets told their "today" is in the past.
  const earliestDate = new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
  const result = validateSubmission(input, { earliestDate });
  if (!result.ok) return reply({ ok: false, errors: result.errors }, 400);

  if (process.env.NODE_ENV === "production") {
    try {
      await submitToFormspree(enquiryFields(result.data));
      return reply({ ok: true, id: crypto.randomUUID() }, 201);
    } catch (error) {
      console.error("[enquiries] Could not forward submission to Formspree:", error);
      return serverError(502);
    }
  }

  try {
    const saved = await saveSubmission(result.data);
    return reply({ ok: true, id: saved.id }, 201);
  } catch (error) {
    console.error("[enquiries] Could not save submission:", error);
    return serverError();
  }
}

async function saveBooking(input: unknown) {
  const now = new Date();
  // Dates are checked against "today" in the booking's own time zone, the same rule the calendar uses.
  const result = validateBooking(input, { now });
  if (!result.ok) return reply({ ok: false, errors: result.errors }, 400);
  const data = result.data;

  if (process.env.NODE_ENV === "production") {
    try {
      const id = data.clientRequestId ?? crypto.randomUUID();
      const record = buildBookingRecord(data, { id, now, earlierRequest: null });
      await submitToFormspree(bookingFields(record));
      return reply({ ok: true, id, reference: record.reference }, 201);
    } catch (error) {
      console.error("[enquiries] Could not forward booking request to Formspree:", error);
      return serverError(502);
    }
  }

  try {
    const { record, duplicate } = await saveBookingRequest(data.clientRequestId, { email: data.email, date: data.date }, (ctx) =>
      buildBookingRecord(data, { id: ctx.id, now, earlierRequest: ctx.earlierReference }),
    );
    if (duplicate) return reply({ ok: true, id: record.id, reference: record.reference, duplicate: true }, 200);
    await writeBookingNote(record);
    return reply(
      {
        ok: true,
        id: record.id,
        reference: record.reference,
        ...(record.checks.earlierRequest ? { earlierReference: record.checks.earlierRequest } : {}),
      },
      201,
    );
  } catch (error) {
    console.error("[enquiries] Could not save booking request:", error);
    return serverError();
  }
}
