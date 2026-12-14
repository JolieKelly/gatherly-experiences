"use client";

import { useSearchParams } from "next/navigation";
import { BookingRequest } from "@/components/booking/BookingRequest";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { contactHref, presetFromQuery } from "@/lib/enquiries";
import { EnquiryForm } from "./EnquiryForm";

/**
 * Reads the /contact query string and renders the right form:
 *   ?experience=holiday-showdown (and no query): the Holiday Showdown instant quote and booking request
 *   ?type=enquiry · ?interest=<category-slug>: the general enquiry form
 *   ?type=waitlist: the self-hosted waitlist
 * A switch at the top moves between the quote and the general form.
 * Must be wrapped in <Suspense> (useSearchParams + Cache Components).
 */
export function ContactForm() {
  const preset = presetFromQuery(useSearchParams());
  // A new preset (e.g. clicking another CTA while on /contact) starts a fresh form.
  const key = `${preset.mode}:${preset.experience}:${preset.teamSize}`;

  if (preset.mode === "waitlist") return <EnquiryForm key={key} preset={preset} source="/contact" />;

  const switchTo = (mode: "booking" | "enquiry") => {
    // Next.js keeps useSearchParams in step with the History API, so this re-renders without a page load.
    window.history.replaceState(null, "", contactHref(mode));
  };

  return (
    <div className="group">
      <ModeSwitch mode={preset.mode} onChange={switchTo} />
      {preset.mode === "booking" ? (
        <BookingRequest
          key={key}
          source="/contact"
          level={2}
          initialHeadcount={preset.teamSize}
          title={<>Book {hs.name}</>}
          lede={<>Pick a date and your headcount for an instant quote. The request takes about a minute.</>}
        />
      ) : (
        <EnquiryForm key={key} preset={preset} onBook={() => switchTo("booking")} source="/contact" />
      )}
    </div>
  );
}

function ModeSwitch({ mode, onChange }: { mode: "booking" | "enquiry"; onChange: (mode: "booking" | "enquiry") => void }) {
  const options = [
    { value: "booking", label: hs.name, sub: "Instant quote" },
    { value: "enquiry", label: "Something else", sub: "Questions and ideas" },
  ] as const;
  return (
    // Hidden once a booking request is sent: the confirmation stands alone.
    <fieldset className="mb-8 group-has-[[data-booking-success]]:hidden">
      <legend className="sr-only">What are you planning?</legend>
      <div className="grid grid-cols-2 gap-1 rounded-[22px] bg-cream p-1.5 ring-1 ring-line">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input
              type="radio"
              name="contact-mode"
              value={o.value}
              checked={mode === o.value}
              onChange={() => onChange(o.value)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="flex min-h-[58px] flex-col items-center justify-center rounded-[18px] px-2 py-2 text-center transition-colors peer-checked:bg-white peer-checked:shadow-[0_6px_18px_-10px_rgba(39,36,33,.35)] peer-checked:ring-1 peer-checked:ring-line peer-hover:bg-white/60 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red">
              <span className="font-display text-[16px] font-bold leading-tight tracking-[-0.02em] text-ink">{o.label}</span>
              <span className="mt-0.5 text-[13px] font-semibold text-muted">{o.sub}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
