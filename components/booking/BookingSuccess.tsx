"use client";

import type { ReactNode, RefObject } from "react";
import { booking } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { Eyebrow } from "@/components/ui/brand";
import { ConfettiBurst } from "@/components/ui/ConfettiBurst";
import { Fact, Todo } from "@/components/ui/Todo";
import {
  cad,
  dayStatus,
  deadlinesFor,
  formatDateLong,
  platformLabel,
  quoteFor,
  showTimes,
  teamsLabel,
  type BookingValues,
} from "@/lib/booking";

export type SentRequest = {
  values: BookingValues;
  reference: string;
  duplicate: boolean;
  earlierReference?: string;
  /** "Today" when it was sent, in the show's time zone. */
  sentOn: string;
};

export function BookingSuccess({
  sent,
  focusRef,
  level = 3,
}: {
  sent: SentRequest;
  focusRef: RefObject<HTMLHeadingElement | null>;
  /** Heading level of "Thanks…", the same as the form's title it replaces. */
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  const { values, reference } = sent;
  const name = values.name.trim().split(/\s+/)[0] ?? "";
  const quote = quoteFor(values.headcount);
  const status = dayStatus(values.date, sent.sentOn);
  const d = deadlinesFor(values.date, sent.sentOn);
  const times = showTimes(values.date, values.startTime, values.timeZone);
  const platform = platformLabel(values.platform);

  const details: [string, ReactNode][] = [
    ["Reference", <span key="r" className="font-mono tracking-wide">{reference}</span>],
    ["Date", formatDateLong(values.date)],
    [
      "Time",
      <span key="t" className="flex flex-col items-end">
        <span>{times.local}</span>
        {times.others.map((other) => (
          <span key={other} className="font-medium text-muted">
            {other}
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

  return (
    <div>
      {!sent.duplicate && <ConfettiBurst />}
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

      {(sent.duplicate || sent.earlierReference || status.shortNotice || Boolean(status.byRequest) || quote.kind === "custom") && (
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
