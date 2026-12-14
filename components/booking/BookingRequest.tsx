"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { booking, bookingTimeZones, platformOptions, timeZoneGroups } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Fact, Todo } from "@/components/ui/Todo";
import { Field, Select, Spinner, StepLegend, TextArea, TextInput, describedBy } from "@/components/forms/fields";
import {
  BOOKING_FIELD_ORDER,
  acrossZones,
  cad,
  initialMonth,
  isRealDate,
  isValidTimeZone,
  knownZone,
  mailtoFor,
  matchZone,
  placeName,
  quoteFor,
  requestSummaryLines,
  showTimes,
  startTimeOptions,
  todayIn,
  validateBooking,
  zonedToUtc,
  type BookingErrors,
  type BookingField,
  type BookingValues,
} from "@/lib/booking";
import { LIMITS, type ApiResponse } from "@/lib/enquiries";
import { BookingSuccess, type SentRequest } from "./BookingSuccess";
import { DatePicker } from "./DatePicker";
import { QuotePanel } from "./QuotePanel";
import { allTimeZones, clockNow, copyText, newRequestId, readVia, useBrowserZone, useNow } from "./client";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; sent: SentRequest }
  | { state: "error"; kind: "server" | "network" | "timeout"; message: string };

const TIMEOUT_MS = 15_000;
/** The "Other time zone…" choice in the time-zone select. */
const OTHER_ZONE = "__other";
const START_TIMES = startTimeOptions();

const emptyValues = (source: string, headcount: string): BookingValues => ({
  type: "booking",
  date: "",
  startTime: "",
  timeZone: "",
  headcount,
  flexible: false,
  name: "",
  email: "",
  company: "",
  platform: "",
  notes: "",
  website: "",
  clientRequestId: "",
  source,
  via: "",
  startsAt: "",
});

/**
 * Holiday Showdown's instant quote and booking request, in one card:
 *   1 When (calendar, start time, time zone) → 2 How many → the price, live
 *   → 3 Send your request (name, work email, company, optional extras)
 *   → the confirmation, with what happens next.
 * Saved through POST /api/enquiries (type "booking"). If saving fails, the
 * person can retry safely (same request id), email it or copy it.
 *
 * Used on /holiday-showdown (#book) and on /contact.
 */
export function BookingRequest({
  source,
  initialHeadcount = "",
  level = 3,
  title,
  lede,
}: {
  source: (typeof booking.sources)[number];
  initialHeadcount?: string;
  /** Heading level of the card's title (2 on /contact under the page h1, 3 inside a page section). */
  level?: 2 | 3;
  title?: ReactNode;
  lede?: ReactNode;
}) {
  const [values, setValues] = useState<BookingValues>(() => emptyValues(source, initialHeadcount));
  const [month, setMonth] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const [touched, setTouched] = useState<Partial<Record<BookingField, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  /** Set by a failed submit; the summary under the form then counts the fields still wrong. */
  const [showSummary, setShowSummary] = useState(false);
  const [priceSaid, setPriceSaid] = useState("");
  const [copied, setCopied] = useState<{ state: "idle" | "copied" | "manual"; text?: string }>({ state: "idle" });
  /** The time-zone select is showing (it starts as one line, "Time zone: Ontario and Quebec (ET) · Change", when the browser's zone is known). */
  const [zoneOpen, setZoneOpen] = useState(false);
  /** "Other time zone…" picked: a searchable box of every zone the browser knows. */
  const [otherPicked, setOtherPicked] = useState(false);
  const [otherText, setOtherText] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  /** One id per request: a retry after an error reuses it, so the API saves it once. */
  const [requestId, setRequestId] = useState("");

  const nowMs = useNow();
  const detected = useBrowserZone();
  const detectedMatch = detected ? matchZone(detected) : null;
  /** The zone in use: the person's pick, else their browser's (mapped to one we list), else Eastern. */
  const zone = values.timeZone || (otherPicked ? "" : detectedMatch || (detected && isValidTimeZone(detected) ? detected : "")) || "";
  const zoneOrEastern = zone || "America/Toronto";
  const today = nowMs ? todayIn(zoneOrEastern, nowMs) : "";
  const shownMonth = month || (today ? initialMonth(today) : "");
  const quote = quoteFor(values.headcount);
  const submitting = status.state === "submitting";

  const withZone = (v: BookingValues): BookingValues => ({ ...v, timeZone: v.timeZone || zone });
  /** A detected zone that isn't in the list (Bogotá, Lisbon…) shows under "Other", already filled in. */
  const otherOpen = otherPicked || Boolean(zone && !knownZone(zone));

  const onZoneSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === OTHER_ZONE) {
      setOtherPicked(true);
      setOtherText(zone && !knownZone(zone) ? zone : "");
      return;
    }
    setOtherPicked(false);
    setOtherText("");
    set("timeZone", e.target.value);
  };

  const onOtherZone = (text: string) => {
    setOtherPicked(true);
    setOtherText(text);
    const exact = text.trim();
    // Only a real zone (picked from the list or typed exactly) becomes the time zone.
    const match = allTimeZones().find((z) => z.toLowerCase() === exact.toLowerCase());
    set("timeZone", match ?? (isValidTimeZone(exact) ? exact : ""));
  };

  // Screen readers hear the new price once typing pauses, not on every keystroke.
  const priceSentence = useMemo(() => {
    if (quote.kind === "standard") return `Estimated total ${cad(quote.total)} for ${quote.players} people.`;
    if (quote.kind === "custom") return `More than ${booking.players.max} players: let's talk.`;
    if (quote.kind === "too-few") return `${hs.name} needs at least ${booking.players.min} players.`;
    return "";
  }, [quote]);
  useEffect(() => {
    const id = window.setTimeout(() => setPriceSaid(priceSentence), 700);
    return () => window.clearTimeout(id);
  }, [priceSentence]);

  // Same-page "Book" links (#book) scroll here; move keyboard focus here too.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href="#book"]');
      if (!link || link.closest("#book")) return;
      window.requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (status.state !== "success") return;
    successRef.current?.focus({ preventScroll: true });
    successRef.current?.closest("[data-booking-card]")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [status.state]);

  useEffect(() => {
    if (status.state === "error") alertRef.current?.focus({ preventScroll: false });
  }, [status]);

  /* ---------------------------------------------------------------- */

  const errorFor = (field: BookingField, next: BookingValues) => {
    const result = validateBooking(withZone(next), { now: clockNow() });
    return result.ok ? undefined : result.errors[field];
  };

  const set = (field: keyof BookingValues, value: string | boolean) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (status.state === "error") {
      // Changed details make it a different request, so it gets a new id (a retry without changes keeps the old one).
      setRequestId("");
      setStatus({ state: "idle" });
    }
    const f = field as BookingField;
    if (BOOKING_FIELD_ORDER.includes(f) && (touched[f] || errors[f])) {
      setErrors((prev) => ({ ...prev, [f]: errorFor(f, next) }));
    }
  };

  const onInput = (field: BookingField | "website") => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    set(field, e.target.value);

  const blur = (field: BookingField) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: errorFor(field, values) }));
  };

  const stepHeadcount = (delta: number) => {
    const n = Number(String(values.headcount).replace(/[\s,]/g, ""));
    const base = Number.isFinite(n) && values.headcount !== "" ? n : delta > 0 ? booking.players.min - 1 : booking.players.min;
    const next = Math.min(booking.players.hardMax, Math.max(booking.players.min, Math.round(base) + delta));
    setTouched((prev) => ({ ...prev, headcount: true }));
    const v = { ...values, headcount: String(next) };
    setValues(v);
    setErrors((prev) => ({ ...prev, headcount: errorFor("headcount", v) }));
  };

  const focusField = (field: BookingField) => {
    const form = formRef.current;
    if (!form) return;
    if (field === "date") {
      form.querySelector<HTMLElement>('[role="grid"] button[tabindex="0"]')?.focus();
      return;
    }
    if (field === "platform") {
      form.querySelector<HTMLElement>('input[name="platform"]')?.focus();
      return;
    }
    form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return; // a double click or a second Enter: the first one is already on its way

    const now = clockNow();
    const payload: BookingValues = { ...withZone(values), via: readVia() };
    // Send the instant this browser showed, so Kareem's note matches the organizer's screen.
    if (payload.date && isRealDate(payload.date) && payload.startTime && isValidTimeZone(payload.timeZone)) {
      payload.startsAt = new Date(zonedToUtc(payload.date, payload.startTime, payload.timeZone)).toISOString();
    }
    const result = validateBooking(payload, { now });
    if (!result.ok) {
      const invalid = BOOKING_FIELD_ORDER.filter((f) => result.errors[f]);
      setErrors(result.errors);
      setTouched(Object.fromEntries(BOOKING_FIELD_ORDER.map((f) => [f, true])));
      setShowSummary(true);
      setStatus({ state: "idle" });
      if (invalid[0]) focusField(invalid[0]);
      return;
    }

    const rid = requestId || newRequestId();
    setRequestId(rid);
    payload.clientRequestId = rid;

    inFlight.current = true;
    setShowSummary(false);
    setStatus({ state: "submitting" });
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const json = (await res.json().catch(() => null)) as ApiResponse | null;

      if (res.ok && json?.ok) {
        setValues(payload);
        setStatus({
          state: "success",
          sent: {
            values: payload,
            reference: json.reference ?? "",
            duplicate: Boolean(json.duplicate),
            earlierReference: json.earlierReference,
            sentOn: todayIn(payload.timeZone, now),
            sentAtMs: now,
          },
        });
        return;
      }
      if (res.status === 400 && json && !json.ok) {
        const { form, ...fieldErrors } = json.errors;
        setErrors(fieldErrors);
        if (form) {
          setStatus({ state: "error", kind: "server", message: form });
        } else {
          const invalid = BOOKING_FIELD_ORDER.filter((f) => (fieldErrors as BookingErrors)[f]);
          setShowSummary(true);
          setStatus({ state: "idle" });
          if (invalid[0]) focusField(invalid[0]);
        }
        return;
      }
      setStatus({
        state: "error",
        kind: "server",
        message: (json && !json.ok && json.errors.form) || "Something went wrong on our side.",
      });
    } catch (error) {
      const timeout = (error as Error)?.name === "AbortError";
      setStatus({
        state: "error",
        kind: timeout ? "timeout" : "network",
        message: timeout
          ? "Our server is taking too long to answer."
          : "We couldn't reach our server. Check your connection and try again.",
      });
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
    }
  };

  const reset = () => {
    setRequestId("");
    setValues(emptyValues(source, ""));
    setMonth("");
    setErrors({});
    setTouched({});
    setShowSummary(false);
    setCopied({ state: "idle" });
    setZoneOpen(false);
    setOtherPicked(false);
    setOtherText("");
    setStatus({ state: "idle" });
    window.requestAnimationFrame(() => titleRef.current?.focus());
  };

  const onCopyDetails = async () => {
    const text = requestSummaryLines(withZone(values)).join("\n");
    setCopied((await copyText(text)) ? { state: "copied" } : { state: "manual", text });
  };

  /* ---------------------------------------------------------------- */

  const H = level === 2 ? "h2" : "h3";
  const stillWrong = BOOKING_FIELD_ORDER.filter((f) => errors[f]).length;
  const summary =
    showSummary && stillWrong ? `Please check the ${stillWrong === 1 ? "highlighted field" : `${stillWrong} highlighted fields`}.` : "";

  if (status.state === "success") {
    return (
      <div data-booking-card data-booking-success>
        <BookingSuccess sent={status.sent} focusRef={successRef} onReset={reset} level={level} />
      </div>
    );
  }

  const id = (field: string) => `booking-${field}`;
  const control = (field: BookingField, hint?: ReactNode) => ({
    id: id(field),
    name: field,
    onBlur: blur(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy(id(field), { hint, error: errors[field] }),
  });

  const timesReady = Boolean(values.date && isRealDate(values.date) && values.startTime && zone);
  const strip = timesReady ? acrossZones(values.date, values.startTime, zone) : null;
  const whenLine = timesReady ? showTimes(values.date, values.startTime, zone).line : null;
  const zoneHint = zone ? (knownZone(zone)?.cities ?? placeName(zone)) : undefined;
  const otherZones = otherOpen ? allTimeZones().filter((z) => !knownZone(z)) : [];
  const zoneLabel = zone ? (knownZone(zone)?.option ?? placeName(zone)) : "";
  /** The full picker shows once the person asks for it, when nothing was detected, or when the zone has an error. */
  const showZonePicker = zoneOpen || otherOpen || !zone || Boolean(errors.timeZone);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      aria-busy={submitting}
      aria-labelledby={id("title")}
      data-booking-card
      className="relative"
    >
      <header className="mb-8">
        <H
          ref={titleRef}
          id={id("title")}
          tabIndex={-1}
          className="font-display text-[clamp(28px,3vw,34px)] font-bold leading-[1.08] tracking-[-0.04em] text-ink focus-visible:outline-none"
        >
          {title ?? <>Get your quote</>}
        </H>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          {lede ?? <>Pick a date and your headcount. Your price updates as you go; the request takes about a minute.</>}
        </p>
      </header>

      <fieldset disabled={submitting} className="min-w-0 space-y-10">
        {/* 1. When */}
        <fieldset className="min-w-0 space-y-5" aria-describedby={errors.date ? id("date-error") : undefined}>
          <StepLegend number={1}>
            <span id={id("when")}>When</span>
          </StepLegend>

          <div>
            <DatePicker
              id={id("date")}
              today={today}
              value={values.date}
              month={shownMonth}
              onMonthChange={setMonth}
              onSelect={(date) => {
                setTouched((prev) => ({ ...prev, date: true }));
                set("date", date);
                setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              invalid={Boolean(errors.date)}
              labelledBy={id("when")}
              describedBy={errors.date ? id("date-error") : undefined}
              showSeasonNote={source !== "/contact"}
            />
            {errors.date && <ErrorText id={id("date-error")}>{errors.date}</ErrorText>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={id("startTime")} label="Start time" error={errors.startTime}>
              <Select {...control("startTime")} value={values.startTime} onChange={onInput("startTime")} aria-required="true">
                <option value="" disabled>
                  Choose a time
                </option>
                {START_TIMES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            {showZonePicker ? (
              <div>
                <Field id={id("timeZone")} label="Time zone" hint={otherOpen ? undefined : zoneHint} error={otherOpen ? undefined : errors.timeZone}>
                  <Select
                    {...control("timeZone", otherOpen ? undefined : zoneHint)}
                    value={otherOpen ? OTHER_ZONE : zone}
                    onChange={onZoneSelect}
                    aria-required="true"
                    className="text-[15px]"
                  >
                    {!zone && !otherOpen && (
                      <option value="" disabled>
                        Choose your time zone
                      </option>
                    )}
                    {timeZoneGroups.map((group) => (
                      <optgroup key={group.id} label={group.label}>
                        {bookingTimeZones
                          .filter((z) => z.group === group.id)
                          .map((z) => (
                            <option key={z.value} value={z.value}>
                              {z.option}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                    <option value={OTHER_ZONE}>Other time zone…</option>
                  </Select>
                </Field>
                {otherOpen && (
                  <div className="mt-3">
                    <label htmlFor={id("timeZoneOther")} className="mb-2 block text-[15px] font-semibold text-ink">
                      Search for your city or region
                    </label>
                    <TextInput
                      id={id("timeZoneOther")}
                      name="timeZoneOther"
                      list={id("timeZoneList")}
                      value={otherPicked ? otherText : zone}
                      onChange={(e) => onOtherZone(e.target.value)}
                      onBlur={blur("timeZone")}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="e.g. Lisbon or Bogota"
                      aria-invalid={errors.timeZone ? true : undefined}
                      aria-describedby={describedBy(id("timeZoneOther"), { hint: "hint", error: errors.timeZone })}
                      className="text-[15px]"
                    />
                    <datalist id={id("timeZoneList")}>
                      {otherZones.map((z) => (
                        <option key={z} value={z} label={placeName(z)} />
                      ))}
                    </datalist>
                    <p id={`${id("timeZoneOther")}-hint`} className="mt-2 text-[14px] leading-relaxed text-muted">
                      {zone && !knownZone(zone) ? <>Using {placeName(zone)}.</> : <>Start typing, then pick from the list.</>}
                    </p>
                    {errors.timeZone && <ErrorText id={id("timeZoneOther-error")}>{errors.timeZone}</ErrorText>}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[15px] leading-relaxed text-ink sm:self-end sm:pb-3.5">
                <span className="text-muted">Time zone:</span> <span className="font-semibold">{zoneLabel}</span>{" "}
                <button
                  type="button"
                  onClick={() => setZoneOpen(true)}
                  className="font-semibold text-red underline decoration-red/40 underline-offset-4 hover:text-ink"
                  aria-label={`Change the time zone (now ${zoneLabel})`}
                >
                  Change
                </button>
              </p>
            )}
          </div>

          {/* Once a date and time are picked: the same hour across Canada and the US (with the national window if it's outside a workday). */}
          {strip && <ZoneStrip strip={strip} />}

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl px-1 py-1 text-[16px] leading-snug text-ink">
            <input
              type="checkbox"
              name="flexible"
              checked={values.flexible}
              onChange={(e) => set("flexible", e.target.checked)}
              className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[var(--color-red)]"
            />
            <span>
              We&apos;re flexible. <span className="text-muted">If this time is taken, suggest the nearest one.</span>
            </span>
          </label>
        </fieldset>

        {/* 2. How many */}
        <fieldset className="min-w-0 space-y-5">
          <StepLegend number={2}>How many people</StepLegend>
          <Field
            id={id("headcount")}
            label="How many people are playing?"
            hint="A best guess is fine."
            error={errors.headcount}
          >
            <div className="flex items-center gap-2">
              <StepButton label="One fewer person" onClick={() => stepHeadcount(-1)} disabled={submitting} controls={id("headcount")}>
                <path d="M3 8h10" />
              </StepButton>
              <TextInput
                {...control("headcount", "A best guess is fine.")}
                value={values.headcount}
                onChange={onInput("headcount")}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="e.g. 25"
                maxLength={6}
                aria-required="true"
                className="w-[120px] text-center font-display text-[20px] font-bold tabular-nums"
              />
              <StepButton label="One more person" onClick={() => stepHeadcount(1)} disabled={submitting} controls={id("headcount")}>
                <path d="M8 3v10M3 8h10" />
              </StepButton>
            </div>
          </Field>
        </fieldset>

        <QuotePanel quote={quote} when={whenLine} headcountError={Boolean(errors.headcount)} />
        <p aria-live="polite" className="sr-only">
          {priceSaid}
        </p>

        {/* 3. Send your request */}
        <fieldset className="min-w-0 space-y-5">
          <StepLegend number={3}>Send your request</StepLegend>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Field id={id("name")} label="Your name" error={errors.name}>
              <TextInput
                {...control("name")}
                value={values.name}
                onChange={onInput("name")}
                autoComplete="name"
                maxLength={LIMITS.name}
                aria-required="true"
              />
            </Field>
            <Field id={id("company")} label="Company or team" error={errors.company}>
              <TextInput
                {...control("company")}
                value={values.company}
                onChange={onInput("company")}
                autoComplete="organization"
                maxLength={LIMITS.company}
                aria-required="true"
              />
            </Field>
          </div>
          <Field id={id("email")} label="Email" error={errors.email}>
            <TextInput
              {...control("email")}
              value={values.email}
              onChange={onInput("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              maxLength={LIMITS.email}
              placeholder="you@company.com"
              aria-required="true"
            />
          </Field>

          {source !== "/contact" && (
            <details
              className="group/extras rounded-[20px] bg-cream px-4 py-1 ring-1 ring-line/70 open:pb-4"
              open={Boolean(values.platform || values.notes || errors.platform || errors.notes) || undefined}
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>
                  Add your video call or a note <span className="font-normal text-muted">(optional)</span>
                </span>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 text-red transition-transform group-open/extras:rotate-180" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </summary>
              <div className="mt-3 space-y-5">
                <fieldset aria-describedby={errors.platform ? id("platform-error") : undefined}>
                  <legend className="mb-2 flex w-full items-baseline justify-between gap-3 text-[15px] font-semibold text-ink">
                    Which video call do you use?
                    <span className="text-[14px] font-normal text-muted">Optional</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {platformOptions.map((p) => (
                      <label key={p.value} className="relative cursor-pointer">
                        <input
                          type="radio"
                          name="platform"
                          value={p.value}
                          checked={values.platform === p.value}
                          onChange={() => set("platform", p.value)}
                          className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                        />
                        <span className="inline-flex h-11 items-center rounded-full bg-cream px-4 text-[15px] font-semibold text-ink ring-1 ring-line transition-colors peer-hover:ring-ink/40 peer-checked:bg-ink peer-checked:text-white peer-checked:ring-ink peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red">
                          {p.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.platform && <ErrorText id={id("platform-error")}>{errors.platform}</ErrorText>}
                </fieldset>

                <Field id={id("notes")} label="Anything else we should know?" optional error={errors.notes}>
                  <TextArea
                    {...control("notes")}
                    value={values.notes}
                    onChange={onInput("notes")}
                    rows={3}
                    maxLength={LIMITS.message}
                    placeholder="People in a meeting room, a hard stop, a topic to avoid, a 45- or 90-minute show… anything that helps."
                  />
                </Field>
              </div>
            </details>
          )}
        </fieldset>

        {/* Honeypot: hidden from people and screen readers. Bots fill it in; the API then quietly drops the request. */}
        <div aria-hidden="true" className="absolute -left-[10000px] top-0 size-px overflow-hidden">
          <label htmlFor={id("website")}>Website (leave this empty)</label>
          <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={onInput("website")} />
        </div>

        <div>
          {status.state === "error" && (
            <div ref={alertRef} role="alert" tabIndex={-1} className="mb-5 rounded-[20px] bg-sand p-5 ring-1 ring-red/30 focus-visible:outline-none sm:p-6">
              <p className="font-display text-[19px] font-bold tracking-[-0.02em] text-ink">
                {status.kind === "server" ? <>Sorry, we couldn&apos;t save your request.</> : <>We couldn&apos;t confirm your request went through.</>}
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                {status.message}{" "}
                {status.kind !== "server" && <>Trying again is safe: we&apos;ll never save the same request twice. </>}
                Your details are still here. Try again, or email them to us at{" "}
                <a href={`mailto:${site.email}`} className="whitespace-nowrap font-semibold text-ink underline underline-offset-4">
                  {site.email}
                </a>{" "}
                and we&apos;ll reply just the same.
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Button type="submit" variant="coral" arrow>
                  Try again
                </Button>
                <ButtonLink href={mailtoFor(withZone(values))} variant="outline">
                  Email it instead
                </ButtonLink>
                <Button type="button" variant="outline" onClick={onCopyDetails}>
                  Copy the details
                </Button>
              </div>
              <div aria-live="polite" className="mt-2 text-[15px] font-semibold text-ink">
                {copied.state === "copied" && <p className="mt-1">Copied. Paste it into an email to {site.email}.</p>}
                {copied.state === "manual" && copied.text && (
                  <label className="mt-2 block">
                    <span className="font-normal text-muted">Copy this and email it to {site.email}:</span>
                    <textarea
                      readOnly
                      value={copied.text}
                      rows={8}
                      onFocus={(e) => e.currentTarget.select()}
                      className="mt-1.5 w-full rounded-2xl bg-white p-4 text-[15px] font-normal leading-relaxed ring-1 ring-line"
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          <p aria-live="polite" className={summary ? "mb-4 text-[15px] font-semibold text-red" : "sr-only"}>
            {summary}
          </p>

          {status.state !== "error" && (
            <Button type="submit" variant="coral" size="lg" arrow={!submitting} className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner />
                  Sending your request…
                </>
              ) : (
                "Send booking request"
              )}
            </Button>
          )}

          <p className="mt-4 text-center text-[15px] leading-relaxed text-ink">
            <Fact fact={booking.facts.nothingToPay} />{" "}
            <span className="text-muted">
              <Fact fact={hs.facts.booking} />
            </span>
          </p>
          <p className="mt-2 flex items-center justify-center gap-2 text-center text-[14px] leading-relaxed text-muted">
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
    </form>
  );
}

type StripRow = ReturnType<typeof acrossZones>["canada"][number];

/** The chosen hour in cities across Canada and the US; anything outside 9 to 5 is marked. */
function ZoneStrip({ strip }: { strip: ReturnType<typeof acrossZones> }) {
  const canadaOutside = strip.canada.some((r) => !r.workday);
  const row = (label: string, rows: StripRow[]) => (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-3">
      <p className="w-16 shrink-0 text-[12px] font-bold uppercase tracking-[0.12em] text-muted">{label}</p>
      <ul className="flex flex-wrap gap-1.5">
        {rows.map((r) => (
          <li
            key={r.zone}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold tabular-nums ${
              r.mine ? "bg-ink text-white" : r.workday ? "bg-white text-ink ring-1 ring-line" : "bg-transparent text-muted ring-1 ring-line/80"
            }`}
          >
            <span className={r.mine ? "text-white/75" : "font-medium text-muted"}>{r.city}</span> {r.time}
            {!r.workday && (
              <>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3" fill="currentColor">
                  <path d="M10.8 1.6a6.5 6.5 0 1 0 3.6 10.2A5.6 5.6 0 0 1 10.8 1.6Z" />
                </svg>
                <span className="sr-only">(outside a 9-to-5 workday)</span>
              </>
            )}
            {r.mine && <span className="sr-only">(your time zone)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="space-y-2.5 rounded-[20px] bg-cream px-4 py-4 ring-1 ring-line/60 sm:px-5">
      <p className="text-[14px] font-semibold text-ink">The same hour across Canada and the US</p>
      {strip.own && row("You", [strip.own])}
      {row("Canada", strip.canada)}
      {row("US", strip.us)}
      <p className="pt-1 text-[14px] leading-relaxed text-muted">
        {canadaOutside ? (
          <Fact fact={booking.facts.nationalWindow} />
        ) : (
          <>That&apos;s inside the workday everywhere from Vancouver to St. John&apos;s.</>
        )}
      </p>
    </div>
  );
}

function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-[15px] font-medium leading-snug text-red">
      <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-[3px] size-3.5 shrink-0" fill="currentColor">
        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v5h-1.5v-5Zm0 6.25h1.5v1.5h-1.5v-1.5Z" />
      </svg>
      {children}
    </p>
  );
}

function StepButton({
  label,
  onClick,
  disabled,
  controls,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  controls: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-controls={controls}
      className="grid size-[54px] shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition-colors hover:bg-red hover:text-white hover:ring-red disabled:pointer-events-none disabled:opacity-40"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {children}
      </svg>
    </button>
  );
}
