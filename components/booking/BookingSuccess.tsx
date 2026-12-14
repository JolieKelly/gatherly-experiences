"use client";

import { useState, type ReactNode, type RefObject } from "react";
import { booking } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/brand";
import { Fact, Todo } from "@/components/ui/Todo";
import {
  cad,
  dayStatus,
  deadlinesFor,
  formatDateLong,
  formatDateShort,
  forwardableNote,
  holdCalendarFile,
  platformLabel,
  quoteFor,
  showTimes,
  teamsLabel,
  type BookingValues,
} from "@/lib/booking";
import { copyText, downloadFile } from "./client";

export type SentRequest = {
  values: BookingValues;
  reference: string;
  duplicate: boolean;
  earlierReference?: string;
  /** "Today" when it was sent, in the show's time zone. */
  sentOn: string;
  sentAtMs: number;
};

/**
 * The confirmation: what we received, what happens next (with real dates
 * worked out from the show date), and three useful things to do now:
 * copy a note for a manager, pencil it into a calendar, or start over.
 */
export function BookingSuccess({
  sent,
  focusRef,
  onReset,
  level = 3,
}: {
  sent: SentRequest;
  focusRef: RefObject<HTMLHeadingElement | null>;
  onReset: () => void;
  /** Heading level of "Thanks…", the same as the form's title it replaces. */
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  const H2 = level === 2 ? "h3" : "h4";
  const { values, reference } = sent;
  const [copy, setCopy] = useState<{ state: "idle" | "copied" | "manual"; text?: string }>({ state: "idle" });
  const name = values.name.trim().split(/\s+/)[0] ?? "";
  const quote = quoteFor(values.headcount);
  const status = dayStatus(values.date, sent.sentOn);
  const times = showTimes(values.date, values.startTime, values.timeZone);
  const d = deadlinesFor(values.date, sent.sentOn);
  const platform = platformLabel(values.platform);

  const details: [string, ReactNode][] = [
    ["Reference", <span key="r" className="font-mono tracking-wide">{reference}</span>],
    ["Date", formatDateLong(values.date)],
    [
      "Time",
      <span key="t" className="flex flex-col items-end">
        <span>{times.local}</span>
        {times.others.map((o) => (
          <span key={o} className="font-medium text-muted">
            {o}
          </span>
        ))}
      </span>,
    ],
    ["Players", quote.kind === "standard" ? `${quote.players} (about ${teamsLabel(quote.teams)})` : values.headcount],
    [
      "Estimate",
      quote.kind === "standard" ? (
        <span key="e">
          {cad(quote.total)},{" "}
          {hs.price.taxNote.confirmed ? (
            hs.price.taxNote.text.toLowerCase()
          ) : (
            <Todo note={hs.price.taxNote.note ?? ""}>{hs.price.taxNote.text.toLowerCase()}</Todo>
          )}
        </span>
      ) : quote.kind === "custom" ? (
        `About ${cad(quote.subtotal)}, as ${quote.shows} shows`
      ) : (
        "To follow"
      ),
    ],
    ...(platform ? ([["Video call", platform]] as [string, ReactNode][]) : []),
  ];

  const steps: { when: ReactNode; title: string; body: ReactNode }[] = [
    {
      when: `By ${formatDateShort(d.replyBy)}`,
      title: "Your quote arrives",
      body: (
        <>
          We email <strong className="font-semibold text-ink">{values.email}</strong> with your quote.{" "}
          <Fact fact={booking.facts.hold} />
        </>
      ),
    },
    {
      when: d.techCheckFrom ? `${formatDateShort(d.techCheckFrom)} to ${formatDateShort(d.techCheckTo)}` : `By ${formatDateShort(d.techCheckTo)}`,
      title: "A 15-minute tech check",
      body: (
        <Todo note="hs.facts.techCheck; spec 07 E2 (2–5 business days before).">
          On your own meeting link, so we know the game, the sound and your screen share all work.
        </Todo>
      ),
    },
    {
      when: d.headcountDue ? `By ${formatDateShort(d.headcountDue)}` : "When you confirm",
      title: "Your final headcount, then the invoice",
      body: (
        <Todo note={hs.facts.payment.note ?? ""}>
          Tell us your final number and we invoice that number
          {d.invoiceDue ? <>, due {formatDateShort(d.invoiceDue)}</> : <>, due on receipt since your show is close</>}. Anyone extra on
          the day is added afterwards at {cad(hs.price.amount)} each. {hs.facts.payLater.text} {hs.facts.paymentMethods.text}
        </Todo>
      ),
    },
    {
      when: formatDateShort(values.date),
      title: "Showtime",
      body: (
        <>
          <Fact fact={booking.facts.openEarly} /> Your host runs every round. <Fact fact={hs.facts.recap} />.
        </>
      ),
    },
  ];

  const onCopy = async () => {
    const text = forwardableNote(values, reference);
    setCopy((await copyText(text)) ? { state: "copied" } : { state: "manual", text });
  };

  const onCalendar = () => {
    downloadFile(`holiday-showdown-${reference.toLowerCase()}.ics`, "text/calendar", holdCalendarFile(values, reference, sent.sentAtMs));
  };

  return (
    <div>
      <div className="grid size-16 place-items-center rounded-full bg-red text-white shadow-[8px_9px_0_var(--color-peach)]">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </div>

      <Eyebrow className="mt-8">{sent.duplicate ? "Already received" : "Request sent"}</Eyebrow>
      <H
        ref={focusRef}
        tabIndex={-1}
        className="mt-3 font-display text-[clamp(32px,3.6vw,42px)] font-bold leading-[1.04] tracking-[-0.045em] text-ink focus-visible:outline-none"
      >
        Thanks{name ? `, ${name}` : ""}.
        <br />
        <em className="font-semibold not-italic text-red">We&apos;ve got your request.</em>
      </H>

      <p className="mt-5 text-[17px] leading-relaxed text-muted">
        <Todo note="hs.facts.booking: a reply within one business day.">
          We&apos;ll email your quote to <strong className="font-semibold text-ink">{values.email}</strong> by{" "}
          {formatDateLong(d.replyBy).replace(/, \d{4}$/, "")}.
        </Todo>{" "}
        Your date isn&apos;t booked until you confirm it, and there&apos;s nothing to pay yet.
      </p>

      {(sent.duplicate || sent.earlierReference || status.shortNotice || status.byRequest || quote.kind === "custom") && (
        <ul className="mt-5 space-y-2.5">
          {sent.duplicate && <Callout>We&apos;d already received this request, so we didn&apos;t save it twice.</Callout>}
          {sent.earlierReference && (
            <Callout>
              You sent a request for this date earlier ({sent.earlierReference}). We&apos;ve kept both and will reply to this one.
            </Callout>
          )}
          {status.shortNotice && (
            <Callout>
              Your show is close, so we&apos;ll tell you straight away whether we can still fit in the tech check.
            </Callout>
          )}
          {status.byRequest === "weekend" && (
            <Callout>
              <Fact fact={booking.facts.weekend} />
            </Callout>
          )}
          {status.byRequest === "holiday" && (
            <Callout>
              {status.holiday}: <Fact fact={booking.facts.holiday} />
            </Callout>
          )}
          {status.byRequest === "holiday-break" && (
            <Callout>
              <Fact fact={booking.facts.holidayBreak} />
            </Callout>
          )}
          {status.byRequest === "late-season" && (
            <Callout>
              <Fact fact={booking.facts.lateSeason} />
            </Callout>
          )}
          {quote.kind === "custom" && (
            <Callout>
              With {quote.players.toLocaleString("en-CA")} players, we&apos;ll suggest {quote.shows} shows back to back and send a plan
              with the quote.
            </Callout>
          )}
        </ul>
      )}

      <dl className="mt-7 divide-y divide-line rounded-[20px] bg-cream px-5 ring-1 ring-line/70">
        {details.map(([term, detail]) => (
          <div key={term} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3.5 text-[15px]">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right font-semibold text-ink">{detail}</dd>
          </div>
        ))}
      </dl>

      <H2 className="mt-9 font-display text-[22px] font-bold tracking-[-0.03em] text-ink">What happens next</H2>
      <ol className="mt-4 space-y-0">
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
            <span aria-hidden="true" className="relative flex flex-col items-center">
              <span className="grid size-8 place-items-center rounded-full bg-white font-display text-[13px] font-extrabold text-red ring-1 ring-blush">
                {i + 1}
              </span>
              {i < steps.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-red">{step.when}</p>
              <p className="mt-1 font-display text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink">{step.title}</p>
              <p className="mt-1 text-[16px] leading-relaxed text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="button" variant="coral" size="lg" onClick={onCopy} className="h-auto min-h-14 py-3 max-sm:whitespace-normal">
          Copy a summary for your manager
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onCalendar} className="h-auto min-h-14 py-3 max-sm:whitespace-normal">
          Pencil it into your calendar
        </Button>
      </div>
      <div aria-live="polite" className="mt-3 min-h-[24px] text-[15px] font-semibold text-ink">
        {copy.state === "copied" && "Copied. Paste it into an email or chat."}
        {copy.state === "manual" && copy.text && (
          <label className="block">
            <span className="font-normal text-muted">Copy this summary:</span>
            <textarea
              readOnly
              value={copy.text}
              rows={6}
              onFocus={(e) => e.currentTarget.select()}
              className="mt-1.5 w-full rounded-2xl bg-white p-4 text-[15px] font-normal leading-relaxed ring-1 ring-line"
            />
          </label>
        )}
      </div>

      <p className="mt-6 border-t border-line pt-6 text-[15px] leading-relaxed text-muted">
        No email by {formatDateShort(d.replyBy)}? Check your spam folder, or write to{" "}
        <a href={`mailto:${site.email}?subject=${encodeURIComponent(`${hs.name} request ${reference}`)}`} className="whitespace-nowrap font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red">
          {site.email}
        </a>{" "}
        and mention {reference}.{" "}
        <button type="button" onClick={onReset} className="font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red">
          Send another request
        </button>
      </p>
    </div>
  );
}

function Callout({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-sand px-4 py-3 text-[15px] leading-snug text-ink ring-1 ring-blush">
      <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red" fill="currentColor">
        <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-.8 3.6h1.6v1.6H9.2V5.6Zm0 3.2h1.6v5.6H9.2V8.8Z" />
      </svg>
      <span>{children}</span>
    </li>
  );
}
