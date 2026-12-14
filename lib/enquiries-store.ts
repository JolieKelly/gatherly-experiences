/**
 * SERVER ONLY. Stores enquiries, waitlist sign-ups and booking requests.
 *
 * ───────────────────────────────────────────────────────────────────────
 *  LOCAL STAND-IN FOR THE FUTURE BACKEND.
 *  Submissions are appended to `data/enquiries.json` in the project root
 *  (gitignored). Booking requests are also written as a readable note to
 *  `data/booking-requests/<date, ET>-<reference>.md`, with a reply ready to
 *  edit. When the real backend arrives (database, CRM, email
 *  notifications), replace these functions and keep their signatures so
 *  the API route and the forms don't need to change.
 * ───────────────────────────────────────────────────────────────────────
 *
 * Never import this file from a client component: it uses the file system.
 */
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { bookingNoteFileName, bookingNoteMarkdown, type BookingRecordData } from "./booking-record";
import type { SubmissionData } from "./enquiries";

export type StoredSubmission = { id: string; receivedAt: string } & SubmissionData;
export type StoredBooking = { id: string; receivedAt: string } & BookingRecordData;

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "enquiries.json");
const NOTES_DIR = path.join(DATA_DIR, "booking-requests");

async function readAll(): Promise<StoredSubmission[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    if (!raw.trim()) return [];
    const parsed: unknown = JSON.parse(raw);
    // Refuse to overwrite a file we don't understand, so nothing is ever lost.
    if (!Array.isArray(parsed)) throw new Error(`${DATA_FILE} must contain a JSON array.`);
    return parsed as StoredSubmission[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

// Writes run one at a time so two quick submissions can't overwrite each other,
// and a duplicate check inside a write can't race another write.
let queue: Promise<unknown> = Promise.resolve();

function serialized<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.catch(() => undefined);
  return result;
}

async function append(all: StoredSubmission[], record: StoredSubmission) {
  await mkdir(DATA_DIR, { recursive: true });
  all.push(record);
  // Write to a temp file, then rename, so a crash can't leave half a file.
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tmp, `${JSON.stringify(all, null, 2)}\n`, "utf8");
  await rename(tmp, DATA_FILE);
}

export function saveSubmission(data: SubmissionData): Promise<StoredSubmission> {
  return serialized(async () => {
    const all = await readAll();
    const record: StoredSubmission = { id: crypto.randomUUID(), receivedAt: new Date().toISOString(), ...data };
    await append(all, record);
    return record;
  });
}

/**
 * Saves a booking request once.
 * - Same `clientRequestId` as a stored request (a double click, or a retry
 *   after the reply got lost): nothing new is saved; the stored one is returned.
 * - Same email and date as a request in the last 24 hours: saved, and
 *   `build` is told the earlier reference so the record can say so.
 */
export function saveBookingRequest(
  clientRequestId: string | null,
  match: { email: string; date: string },
  build: (ctx: { id: string; receivedAt: string; earlierReference: string | null }) => BookingRecordData,
): Promise<{ record: StoredBooking; duplicate: boolean }> {
  return serialized(async () => {
    const all = await readAll();
    const bookings = all.filter((s): s is StoredBooking => s.type === "booking");

    if (clientRequestId) {
      const same = bookings.find((b) => b.clientRequestId === clientRequestId);
      if (same) return { record: same, duplicate: true };
    }

    const now = Date.now();
    const earlier = bookings
      .filter(
        (b) =>
          b.email.toLowerCase() === match.email.toLowerCase() &&
          b.date === match.date &&
          now - Date.parse(b.receivedAt) < 24 * 60 * 60 * 1000,
      )
      .at(-1);

    const id = crypto.randomUUID();
    const receivedAt = new Date(now).toISOString();
    const record: StoredBooking = { id, receivedAt, ...build({ id, receivedAt, earlierReference: earlier?.reference ?? null }) };
    await append(all, record);
    return { record, duplicate: false };
  });
}

/** Best effort: the JSON record is the one that counts, so a failure here is logged, not thrown. */
export async function writeBookingNote(record: StoredBooking) {
  try {
    await mkdir(NOTES_DIR, { recursive: true });
    const file = path.join(NOTES_DIR, bookingNoteFileName(record));
    await writeFile(file, bookingNoteMarkdown(record), "utf8");
    return file;
  } catch (error) {
    console.error("[enquiries] Could not write the booking note:", error);
    return null;
  }
}
