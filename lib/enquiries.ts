/**
 * Enquiries and waitlist sign-ups: shared types, options and validation.
 *
 * This file is imported by the enquiry form (client) AND the API route
 * (server), so it must stay free of server-only imports (fs, path, crypto…).
 * Storage lives in `lib/enquiries-store.ts`.
 */
import { booking } from "@/content/booking";
import { categories, getCategory } from "@/content/categories";
import { holidayShowdown } from "@/content/holiday-showdown";
import type { BookingRecordData } from "./booking-record";

/** "booking" = the Holiday Showdown quote flow (lib/booking.ts); the other two are this file's form. */
export type SubmissionType = "enquiry" | "waitlist" | "booking";

/** Select value for "Not sure yet". */
export const NOT_SURE = "not-sure";
/** Select values for in-development categories look like `interest:team-building`. */
export const INTEREST_PREFIX = "interest:";

export const LIMITS = {
  name: 100,
  email: 254,
  company: 120,
  message: 2000,
  teamSizeMin: 1,
  teamSizeMax: 10000,
} as const;

/* ------------------------------------------------------------------ */
/* Experience options (built from /content, never hard-coded)          */
/* ------------------------------------------------------------------ */

export type ExperienceOption = {
  value: string;
  label: string;
  group: "available" | "in-development" | "other";
  /** Listed in the select only while it's the chosen value (an occasion page's own interest, e.g. onboarding). */
  onlyWhenChosen?: boolean;
};

const inDevelopment = categories.filter((cat) => cat.status === "in-development");

/**
 * Interest in an occasion that isn't a category of its own: registered from
 * its occasion page under its own name (review fix, 2026-11-21: the
 * onboarding page used to register "Team Building"). `category` supplies the
 * picture and the in-development status.
 */
export const occasionInterests = [
  {
    slug: "onboarding",
    title: "Onboarding socials",
    category: "team-building",
    pitch: "Hosted icebreaker games for new hires and their team, built for a slot in their first week or two.",
  },
] as const;

export const experienceOptions: ExperienceOption[] = [
  { value: holidayShowdown.slug, label: holidayShowdown.name, group: "available" },
  ...inDevelopment.map((cat) => ({
    value: `${INTEREST_PREFIX}${cat.slug}`,
    label: `Register interest: ${cat.title}`,
    group: "in-development" as const,
  })),
  ...occasionInterests.map((o) => ({
    value: `${INTEREST_PREFIX}${o.slug}`,
    label: `Register interest: ${o.title}`,
    group: "in-development" as const,
    onlyWhenChosen: true,
  })),
  { value: NOT_SURE, label: "Not sure yet", group: "other" },
];

export const isExperienceValue = (value: string) => experienceOptions.some((o) => o.value === value);

/**
 * The in-development category behind an `interest:<slug>` value, if any. For
 * an occasion interest (onboarding) it's that occasion, wearing its own title
 * and pitch over its category's picture.
 */
export function interestCategory(value: string) {
  if (!value.startsWith(INTEREST_PREFIX)) return undefined;
  const slug = value.slice(INTEREST_PREFIX.length);
  const occasion = occasionInterests.find((o) => o.slug === slug);
  const cat = getCategory(occasion ? occasion.category : slug);
  if (cat?.status !== "in-development") return undefined;
  return occasion ? { ...cat, title: occasion.title, pitch: occasion.pitch } : cat;
}

export function experienceLabel(value: string) {
  if (value === holidayShowdown.slug) return holidayShowdown.name;
  const cat = interestCategory(value);
  if (cat) return `${cat.title} (registering interest)`;
  return "Not sure yet";
}

/* ------------------------------------------------------------------ */
/* Query-string presets                                                 */
/* ------------------------------------------------------------------ */

export type ContactPreset = {
  type: "enquiry" | "waitlist";
  /**
   * What /contact shows: the Holiday Showdown quote flow ("booking"), the
   * general enquiry form ("enquiry") or the self-hosted waitlist.
   */
  mode: "booking" | "enquiry" | "waitlist";
  /** Initial value of the experience select. */
  experience: string;
  /** Which query param set this up (for framing the form). */
  source: "default" | "experience" | "interest" | "waitlist";
  /** Prefilled team size, e.g. from the Holiday Showdown price calculator (?teamSize=20). "" if none. */
  teamSize: string;
};

type QueryLike = { get(name: string): string | null };

/**
 * Turns the /contact query string into form presets:
 *   ?experience=holiday-showdown   Holiday Showdown: the instant quote and booking request
 *   ?interest=<category-slug>      general enquiry, "Register interest: <category>" preselected
 *   ?type=enquiry                  general enquiry, "Not sure yet"
 *   ?type=waitlist                 short self-hosted waitlist form
 *   &teamSize=<n>                  prefill team size / headcount
 * With no query, /contact opens on `booking.contactDefault` (the quote flow
 * while Holiday Showdown is the one bookable product). Unknown values fall
 * back to that default too.
 */
export function presetFromQuery(query: QueryLike): ContactPreset {
  const sizeRaw = query.get("teamSize") ?? "";
  const size = Number(sizeRaw);
  const teamSize =
    /^\d+$/.test(sizeRaw) && size >= LIMITS.teamSizeMin && size <= LIMITS.teamSizeMax ? String(size) : "";

  const bookingPreset: ContactPreset = { type: "enquiry", mode: "booking", experience: holidayShowdown.slug, source: "experience", teamSize };

  if (query.get("type") === "waitlist") {
    return { type: "waitlist", mode: "waitlist", experience: NOT_SURE, source: "waitlist", teamSize: "" };
  }

  if (query.get("experience") === holidayShowdown.slug) return bookingPreset;

  const slug = query.get("interest");
  const category = slug ? getCategory(slug) : undefined;
  if (category?.status === "in-development") {
    return { type: "enquiry", mode: "enquiry", experience: `${INTEREST_PREFIX}${category.slug}`, source: "interest", teamSize };
  }
  // An available category (Holiday Celebrations) maps to its bookable product.
  if (category?.products.includes(holidayShowdown.slug)) return bookingPreset;

  if (query.get("type") === "enquiry" || booking.contactDefault === "enquiry") {
    return { type: "enquiry", mode: "enquiry", experience: NOT_SURE, source: "default", teamSize };
  }
  return { ...bookingPreset, source: "default" };
}

/** The /contact address for each mode (used by the switch at the top of the form). */
export const contactHref = (mode: "booking" | "enquiry") =>
  mode === "booking" ? `/contact?experience=${holidayShowdown.slug}` : "/contact?type=enquiry";

/* ------------------------------------------------------------------ */
/* Values, payloads and validation                                      */
/* ------------------------------------------------------------------ */

/** Raw form values, exactly as the form holds them (all strings). */
export type SubmissionValues = {
  type: "enquiry" | "waitlist";
  name: string;
  email: string;
  company: string;
  teamSize: string;
  preferredDate: string;
  experience: string;
  message: string;
  /** Honeypot: hidden from people, so any value means a bot filled it in. */
  website: string;
  /** The page the form was sent from ("/virtual-onboarding-social", "/contact"…). */
  source?: string;
};

export type FieldName = "name" | "email" | "company" | "teamSize" | "preferredDate" | "experience" | "message";

/** Field errors, plus `form` for problems that aren't tied to one field. */
export type FieldErrors = Partial<Record<FieldName | "form", string>>;

/** Order used to focus the first invalid field. */
export const FIELD_ORDER: FieldName[] = [
  "experience",
  "teamSize",
  "preferredDate",
  "name",
  "company",
  "email",
  "message",
];

/** Clean data, ready to store. */
export type EnquiryData = {
  type: "enquiry";
  name: string;
  email: string;
  company: string;
  teamSize: number;
  preferredDate: string | null;
  experience: string;
  message: string | null;
  /** The page it was sent from, or null if the browser didn't say. */
  source: string | null;
};

export type WaitlistData = {
  type: "waitlist";
  name: string;
  email: string;
  company: string | null;
  source: string | null;
};

/** A site path, as sent by the form ("/virtual-onboarding-social"); anything else is dropped. */
const SOURCE_RE = /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/;
const cleanSource = (value: unknown) => {
  const v = typeof value === "string" ? value.trim() : "";
  return v === "/" || SOURCE_RE.test(v) ? v : null;
};

export type SubmissionData = EnquiryData | WaitlistData | BookingRecordData;

export type ValidationResult = { ok: true; data: EnquiryData | WaitlistData } | { ok: false; errors: FieldErrors };

export type ApiResponse =
  | {
      ok: true;
      id: string;
      /** Booking requests: a short reference ("GX-3F9A2C") to quote in emails. */
      reference?: string;
      /** Booking requests: this exact request was already saved (a double submit or a retry), so it wasn't saved again. */
      duplicate?: boolean;
      /** Booking requests: an earlier request from the same email for the same date (both are kept). */
      earlierReference?: string;
    }
  | { ok: false; errors: FieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

export const isEmailAddress = (value: string) => EMAIL_RE.test(value);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function isRealDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function isHoneypotTripped(input: unknown) {
  return typeof input === "object" && input !== null && str((input as Record<string, unknown>).website) !== "";
}

/**
 * Validates a submission (form values on the client, parsed JSON on the
 * server). `earliestDate` (YYYY-MM-DD) rejects preferred dates before it.
 * The caller supplies it, so this file never reads the clock.
 */
export function validateSubmission(input: unknown, options: { earliestDate?: string } = {}): ValidationResult {
  if (typeof input !== "object" || input === null) {
    return { ok: false, errors: { form: "We couldn't read that submission. Please try again." } };
  }
  const raw = input as Record<string, unknown>;
  const type: "enquiry" | "waitlist" = raw.type === "waitlist" ? "waitlist" : "enquiry";
  const errors: FieldErrors = {};

  const name = str(raw.name);
  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > LIMITS.name) errors.name = `Please keep this under ${LIMITS.name} characters.`;

  const email = str(raw.email);
  if (!email) errors.email = "We need an email address to reply to you.";
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = "That email address doesn't look quite right.";

  const company = str(raw.company);
  if (company.length > LIMITS.company) errors.company = `Please keep this under ${LIMITS.company} characters.`;

  if (type === "waitlist") {
    if (Object.keys(errors).length) return { ok: false, errors };
    return { ok: true, data: { type, name, email, company: company || null, source: cleanSource(raw.source) } };
  }

  if (!company && !errors.company) errors.company = "Which company or team is this for?";

  const teamSizeRaw = typeof raw.teamSize === "number" ? String(raw.teamSize) : str(raw.teamSize);
  const teamSize = Number(teamSizeRaw);
  if (!teamSizeRaw) errors.teamSize = "Roughly how many people? A best guess is fine.";
  else if (!/^\d+$/.test(teamSizeRaw) || !Number.isInteger(teamSize)) errors.teamSize = "Please enter a whole number.";
  else if (teamSize < LIMITS.teamSizeMin || teamSize > LIMITS.teamSizeMax)
    errors.teamSize = `Please enter a number from ${LIMITS.teamSizeMin} to ${LIMITS.teamSizeMax.toLocaleString("en-CA")}.`;

  const preferredDate = str(raw.preferredDate);
  if (preferredDate) {
    if (!isRealDate(preferredDate)) errors.preferredDate = "Please pick a valid date.";
    else if (options.earliestDate && preferredDate < options.earliestDate)
      errors.preferredDate = "Please choose a date from today onwards.";
  }

  const experience = str(raw.experience);
  if (!isExperienceValue(experience)) errors.experience = "Please choose an option, or pick “Not sure yet”.";

  const message = str(raw.message);
  if (message.length > LIMITS.message) errors.message = `Please keep this under ${LIMITS.message.toLocaleString("en-CA")} characters.`;

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      type,
      name,
      email,
      company,
      teamSize,
      preferredDate: preferredDate || null,
      experience,
      message: message || null,
      source: cleanSource(raw.source),
    },
  };
}

/** "Sam Lee" → "Sam" (for friendly confirmations). */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
