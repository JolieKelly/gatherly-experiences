"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from "react";
import { holidayShowdown } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/brand";
import { ConfettiBurst } from "@/components/ui/ConfettiBurst";
import { Todo } from "@/components/ui/Todo";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import {
  FIELD_ORDER,
  LIMITS,
  experienceLabel,
  experienceOptions,
  firstName,
  interestCategory,
  validateSubmission,
  type ApiResponse,
  type ContactPreset,
  type FieldErrors,
  type FieldName,
  type SubmissionValues,
} from "@/lib/enquiries";
import { ExperienceContext } from "./ExperienceContext";
import { Field, Select, Spinner, StepLegend, TextArea, TextInput, describedBy } from "./fields";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; values: SubmissionValues }
  | { state: "error"; message: string };

const WAITLIST_FIELDS: FieldName[] = ["name", "email", "company"];
const TEAM_SIZE_HINT = "A best guess is fine.";

const id = (field: FieldName | "website") => `enquiry-${field}`;

/** Today's date in the visitor's own time zone, as YYYY-MM-DD. Client only. */
function localToday() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function initialValues(preset: ContactPreset, source?: string): SubmissionValues {
  return {
    source,
    type: preset.type,
    name: "",
    email: "",
    company: "",
    teamSize: preset.teamSize,
    preferredDate: "",
    experience: preset.experience,
    message: "",
    website: "",
  };
}

const HEADINGS: Record<ContactPreset["source"], { title: string; lede: string }> = {
  default: { title: "Tell us about your team", lede: "A few quick details and we'll take it from there." },
  experience: { title: `Plan your ${holidayShowdown.name}`, lede: "A few quick details and we'll take it from there." },
  interest: {
    title: "Register your interest",
    lede: "Tell us what you have in mind and we'll let you know when it's ready.",
  },
  waitlist: { title: "Join the waitlist", lede: "Be the first to know when self-hosted experiences launch." },
};

/** Pre-filled email for when the form can't be sent, so nothing has to be retyped. */
function mailtoHref(values: SubmissionValues) {
  const waitlist = values.type === "waitlist";
  const subject = waitlist ? "Self-hosted waitlist" : `Enquiry: ${experienceLabel(values.experience)}`;
  const lines = waitlist
    ? [`Name: ${values.name}`, `Email: ${values.email}`, values.company && `Company: ${values.company}`]
    : [
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        `Company: ${values.company}`,
        `Team size: ${values.teamSize}`,
        values.preferredDate && `Preferred date: ${values.preferredDate}`,
        `Experience: ${experienceLabel(values.experience)}`,
        values.message && `\n${values.message}`,
      ];
  const body = lines.filter(Boolean).join("\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function EnquiryForm({
  preset,
  onBook,
  source,
}: {
  preset: ContactPreset;
  /** Switches /contact to the Holiday Showdown instant quote (offered when Holiday Showdown is picked here). */
  onBook?: () => void;
  /** The page this form is on; saved with the enquiry so Kareem sees where it came from. */
  source?: string;
}) {
  const waitlist = preset.type === "waitlist";
  const fields = waitlist ? WAITLIST_FIELDS : FIELD_ORDER;

  const [values, setValues] = useState<SubmissionValues>(() => initialValues(preset, source));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [summary, setSummary] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const submitting = status.state === "submitting";

  // On desktop, keep the hero and confirmation visible together after submission.
  useEffect(() => {
    if (status.state !== "success") return;
    const heading = successRef.current;
    if (!heading) return;

    if (source === "/contact" && window.matchMedia("(min-width: 1024px)").matches) {
      heading.focus({ preventScroll: true });
      heading.closest("section")?.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }

    heading.focus();
    heading.scrollIntoView({ block: "nearest" });
  }, [status.state, source]);

  const errorFor = (field: FieldName, next: SubmissionValues) => {
    const result = validateSubmission(next, { earliestDate: localToday() });
    return result.ok ? undefined : result.errors[field];
  };

  const update = (field: FieldName | "website") => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    // Once a field has been visited, re-check it as the person types so errors clear straight away.
    if (field !== "website" && (touched[field] || errors[field] || field === "experience")) {
      setErrors((prev) => ({ ...prev, [field]: errorFor(field, next) }));
    }
  };

  const blur = (field: FieldName) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: errorFor(field, values) }));
  };

  const focusFirstInvalid = (found: FieldErrors) => {
    const first = fields.find((f) => found[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const result = validateSubmission(values, { earliestDate: localToday() });
    if (!result.ok) {
      const count = fields.filter((f) => result.errors[f]).length;
      setErrors(result.errors);
      setTouched(Object.fromEntries(fields.map((f) => [f, true])));
      setSummary(`Please check the ${count === 1 ? "highlighted field" : `${count} highlighted fields`}.`);
      setStatus({ state: "idle" });
      focusFirstInvalid(result.errors);
      return;
    }

    setSummary("");
    setStatus({ state: "submitting" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => null)) as ApiResponse | null;

      if (res.ok && json?.ok) {
        setStatus({ state: "success", values });
        return;
      }
      if (res.status === 400 && json && !json.ok) {
        const { form, ...fieldErrors } = json.errors;
        setErrors(fieldErrors);
        if (form) {
          setStatus({ state: "error", message: form });
        } else {
          setSummary("Please check the highlighted fields.");
          setStatus({ state: "idle" });
          focusFirstInvalid(fieldErrors);
        }
        return;
      }
      setStatus({
        state: "error",
        message: (json && !json.ok && json.errors.form) || "Something went wrong on our side.",
      });
    } catch {
      setStatus({ state: "error", message: "We couldn't reach our server. Check your connection and try again." });
    }
  };

  const reset = () => {
    setValues(initialValues(preset, source));
    setErrors({});
    setTouched({});
    setSummary("");
    setStatus({ state: "idle" });
  };

  if (status.state === "success") {
    return <Success values={status.values} onReset={reset} focusRef={successRef} />;
  }

  const heading = HEADINGS[preset.source];
  const interest = interestCategory(values.experience);
  const submitLabel = waitlist ? "Join the waitlist" : interest ? "Register interest" : "Send enquiry";

  // Props shared by every visible control.
  const control = (field: FieldName, hint?: string) => ({
    id: id(field),
    name: field,
    value: values[field],
    onChange: update(field),
    onBlur: blur(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(id(field), { hint, error: errors[field] }),
  });

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-busy={submitting} className="relative">
      <header className="mb-8">
        <h2 className="font-display text-[clamp(28px,3vw,34px)] font-bold leading-[1.08] tracking-[-0.04em] text-ink">
          {heading.title}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">{heading.lede}</p>
      </header>

      <fieldset disabled={submitting} className="min-w-0 space-y-9">
        {waitlist ? (
          <div className="space-y-5">
            <ExperienceContext value={values.experience} waitlist />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("name")} label="Your name" error={errors.name}>
                <TextInput {...control("name")} autoComplete="name" maxLength={LIMITS.name} aria-required="true" />
              </Field>
              <Field id={id("email")} label="Email" error={errors.email}>
                <TextInput
                  {...control("email")}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  maxLength={LIMITS.email}
                  aria-required="true"
                />
              </Field>
            </div>
            <Field id={id("company")} label="Company" optional error={errors.company}>
              <TextInput {...control("company")} autoComplete="organization" maxLength={LIMITS.company} />
            </Field>
          </div>
        ) : (
          <>
            <fieldset className="min-w-0 space-y-5">
              <StepLegend number={1}>Your event</StepLegend>

              <Field id={id("experience")} label="What are you interested in?" error={errors.experience}>
                <Select {...control("experience")} aria-required="true">
                  {experienceOptions
                    .filter((o) => o.group === "available")
                    .map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  <optgroup label="In development">
                    {experienceOptions
                      .filter((o) => o.group === "in-development" && (!o.onlyWhenChosen || o.value === values.experience))
                      .map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                  </optgroup>
                  {experienceOptions
                    .filter((o) => o.group === "other")
                    .map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                </Select>
                <ExperienceContext value={values.experience} onBook={onBook} />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id={id("teamSize")} label="Team size" hint={TEAM_SIZE_HINT} error={errors.teamSize}>
                  <TextInput
                    {...control("teamSize", TEAM_SIZE_HINT)}
                    type="number"
                    inputMode="numeric"
                    min={LIMITS.teamSizeMin}
                    max={LIMITS.teamSizeMax}
                    step={1}
                    placeholder="e.g. 25"
                    aria-required="true"
                  />
                </Field>
                <Field id={id("preferredDate")} label="Preferred date" optional error={errors.preferredDate}>
                  <TextInput
                    {...control("preferredDate")}
                    type="date"
                    // Set on the client only: reading the clock while rendering breaks prerendering.
                    ref={(el) => {
                      if (el) el.min = localToday();
                    }}
                  />
                </Field>
              </div>
            </fieldset>

            <fieldset className="min-w-0 space-y-5">
              <StepLegend number={2}>About you</StepLegend>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id={id("name")} label="Your name" error={errors.name}>
                  <TextInput {...control("name")} autoComplete="name" maxLength={LIMITS.name} aria-required="true" />
                </Field>
                <Field id={id("company")} label="Company" error={errors.company}>
                  <TextInput
                    {...control("company")}
                    autoComplete="organization"
                    maxLength={LIMITS.company}
                    aria-required="true"
                  />
                </Field>
              </div>
              <Field id={id("email")} label="Email" error={errors.email}>
                <TextInput
                  {...control("email")}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  maxLength={LIMITS.email}
                  placeholder="you@company.com"
                  aria-required="true"
                />
              </Field>
              <Field id={id("message")} label="Anything else we should know?" optional error={errors.message}>
                <TextArea
                  {...control("message")}
                  rows={3}
                  maxLength={LIMITS.message}
                  placeholder="The occasion, time zones, how many teams… anything that helps us plan."
                />
              </Field>
            </fieldset>
          </>
        )}

        {/* Honeypot: hidden from people and screen readers. Bots fill it in; the API then quietly drops the submission. */}
        <div aria-hidden="true" className="absolute -left-[10000px] top-0 size-px overflow-hidden">
          <label htmlFor={id("website")}>Website (leave this empty)</label>
          <input
            id={id("website")}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={update("website")}
          />
        </div>

        <div>
          {status.state === "error" && (
            <div role="alert" className="mb-5 rounded-[20px] bg-sand p-5 ring-1 ring-red/25 sm:p-6">
              <p className="font-display text-[18px] font-bold tracking-[-0.02em] text-ink">
                Sorry, that didn&apos;t go through.
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                {status.message} You can try again, or email us your details instead at{" "}
                <a href={`mailto:${site.email}`} className="font-semibold text-ink underline underline-offset-4">
                  {site.email}
                </a>
                .
              </p>
              <ButtonLink href={mailtoHref(values)} variant="outline" className="mt-4">
                Email your {waitlist ? "details" : "enquiry"} instead
              </ButtonLink>
            </div>
          )}

          <p aria-live="polite" className={summary ? "mb-4 text-[15px] font-semibold text-red" : "sr-only"}>
            {summary}
          </p>

          <Button type="submit" variant="coral" size="lg" arrow={!submitting} className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner />
                Sending…
              </>
            ) : (
              submitLabel
            )}
          </Button>

          <p className="mt-4 flex items-center justify-center gap-2 text-center text-[14px] leading-relaxed text-muted">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0 text-red/80" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="7" width="10" height="7" rx="2" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            <Todo note="Confirm this privacy wording, and add a privacy policy page if needed.">
              We&apos;ll only use your details to reply to you.
            </Todo>
          </p>
        </div>
      </fieldset>

      {waitlist && (
        <p className="mt-7 border-t border-line pt-6 text-center text-[15px] text-muted">
          Looking for a hosted event instead?{" "}
          <Link href="/contact" className="font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red">
            Send an enquiry
          </Link>
        </p>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ */

function formatDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function Success({
  values,
  onReset,
  focusRef,
}: {
  values: SubmissionValues;
  onReset: () => void;
  focusRef: RefObject<HTMLHeadingElement | null>;
}) {
  const name = firstName(values.name);
  const waitlist = values.type === "waitlist";
  const category = interestCategory(values.experience);
  const isShowdown = values.experience === holidayShowdown.slug;

  const eyebrow = waitlist ? "You're on the waitlist" : category ? "Interest registered" : "Enquiry sent";
  const line = waitlist
    ? "We'll keep you posted."
    : category
      ? "You're on the list."
      : "We've got it.";

  const details: [string, string][] = waitlist
    ? []
    : [
        ["Experience", experienceLabel(values.experience)],
        ["Team size", `${Number(values.teamSize).toLocaleString("en-CA")} ${Number(values.teamSize) === 1 ? "person" : "people"}`],
        ...(values.preferredDate ? ([["Preferred date", formatDate(values.preferredDate)]] as [string, string][]) : []),
        ["Company", values.company],
      ];

  return (
    <div data-contact-success>
      <ConfettiBurst />
      <div className="grid size-16 place-items-center rounded-full bg-red text-white shadow-[8px_9px_0_var(--color-peach)]">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </div>

      <Eyebrow className="mt-8">{eyebrow}</Eyebrow>
      <h2
        ref={focusRef}
        id="enquiry-success"
        tabIndex={-1}
        className="mt-3 font-display text-[clamp(32px,3.6vw,42px)] font-bold leading-[1.04] tracking-[-0.045em] text-ink focus-visible:outline-none"
      >
        Thanks{name ? `, ${name}` : ""}.
        <br />
        <em className="font-semibold not-italic text-red">{line}</em>
      </h2>

      <p className="mt-5 text-[17px] leading-relaxed text-muted">
        {waitlist ? (
          <>
            We&apos;ll email <strong className="font-semibold text-ink">{values.email}</strong> as soon as self-hosted
            experiences launch.
          </>
        ) : category ? (
          <>
            We&apos;ll email <strong className="font-semibold text-ink">{values.email}</strong> when {category.title} is
            ready to book.
          </>
        ) : (
          <>
            We&apos;ll be in touch at <strong className="font-semibold text-ink">{values.email}</strong> to talk through
            dates and details.{" "}
            <Todo note="What reply time can we promise? Delete this sentence if we can't commit to one.">
              We aim to reply within one business day.
            </Todo>
          </>
        )}
      </p>

      {details.length > 0 && (
        <dl className="mt-7 divide-y divide-line rounded-[20px] bg-cream px-5 ring-1 ring-line/70">
          {details.map(([term, detail]) => (
            <div key={term} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3.5 text-[15px]">
              <dt className="text-muted">{term}</dt>
              <dd className="font-semibold text-ink">{detail}</dd>
            </div>
          ))}
        </dl>
      )}

      {(waitlist || category) && (
        <p className="mt-7 rounded-[20px] bg-sand p-5 text-[15px] leading-relaxed text-muted ring-1 ring-blush">
          <strong className="font-semibold text-ink">Planning something sooner?</strong> {holidayShowdown.name} is
          booking now at {holidayShowdown.price.display}.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {isShowdown || waitlist || category ? (
          <ButtonLink href={SHOWDOWN_HREF} variant="coral">
            {isShowdown ? `See how ${holidayShowdown.name} works` : `See ${holidayShowdown.name}`}
          </ButtonLink>
        ) : (
          <ButtonLink href="/experiences" variant="coral">
            Explore our experiences
          </ButtonLink>
        )}
        <Button type="button" variant="outline" onClick={onReset}>
          {waitlist ? "Add someone else" : "Send another enquiry"}
        </Button>
      </div>
    </div>
  );
}
