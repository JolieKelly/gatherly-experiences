/**
 * POST /api/enquiries
 *
 * Receives, as JSON:
 *  - the enquiry form and the self-hosted waitlist form (`type: "enquiry" | "waitlist"`)
 *  - the Holiday Showdown booking request (`type: "booking"`, from the quote flow)
 *
 * LOCAL STAND-IN FOR THE FUTURE BACKEND: valid submissions are appended to
 * `data/enquiries.json`, and each booking request also gets a readable note
 * in `data/booking-requests/` (see lib/enquiries-store.ts). Swap the store out
 * when the real backend lands; the request/response shape can stay the same.
 *
 *   201 { ok: true, id }                             saved (or a honeypot hit, see below)
 *   201 { ok: true, id, reference, earlierReference? } booking request saved
 *   200 { ok: true, id, reference, duplicate: true }   booking request already saved (double submit / retry)
 *   400 { ok: false, errors }                        validation failed / unreadable body
 *   500 { ok: false, errors }                        couldn't save
 *
 * Booking requests are priced here, from content/booking.ts, never from
 * numbers the browser sends.
 */
import { referenceFor, validateBooking } from "@/lib/booking";
import { buildBookingRecord } from "@/lib/booking-record";
import { isHoneypotTripped, validateSubmission, type ApiResponse } from "@/lib/enquiries";
import { saveBookingRequest, saveSubmission, writeBookingNote } from "@/lib/enquiries-store";

const MAX_BODY_CHARS = 20_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const reply = (body: ApiResponse, status: number) => Response.json(body, { status });
const serverError = () =>
  reply({ ok: false, errors: { form: "Something went wrong on our side. Please try again in a moment." } }, 500);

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
