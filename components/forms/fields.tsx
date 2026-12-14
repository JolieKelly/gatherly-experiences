import type { ComponentProps, ReactNode } from "react";

/**
 * Form building blocks (labels, inputs, errors) in the Gatherly style.
 * Presentational only: state lives in the form that uses them.
 *
 * Inputs use 16px text: anything smaller makes iOS Safari zoom in on focus.
 */

const control =
  "block w-full rounded-2xl border border-line bg-cream px-4 text-[16px] text-ink shadow-[inset_0_1px_2px_rgba(39,36,33,.04)] " +
  "placeholder:text-muted/70 transition-[border-color,box-shadow,background-color] duration-150 " +
  "hover:border-ink/30 focus:border-red/70 focus:bg-white focus:ring-4 focus:ring-red/15 focus-visible:outline-none " +
  "aria-[invalid=true]:border-red aria-[invalid=true]:bg-red/[0.04] aria-[invalid=true]:focus:ring-red/20 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

/**
 * id for aria-describedby. Mirrors <Field>, which shows the error instead of
 * the hint when there is one, so it never points at a missing element.
 */
export function describedBy(id: string, { hint, error }: { hint?: ReactNode; error?: string }) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function Field({
  id,
  label,
  optional = false,
  hint,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-[15px] font-semibold text-ink">
        {label}
        {optional && <span className="text-[14px] font-normal text-muted">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-[15px] font-medium leading-snug text-red">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-[3px] size-3.5 shrink-0" fill="currentColor">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v5h-1.5v-5Zm0 6.25h1.5v1.5h-1.5v-1.5Z" />
          </svg>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-[15px] leading-snug text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${control} h-[54px] ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${control} min-h-[112px] resize-y py-3.5 leading-relaxed ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={`${control} h-[54px] cursor-pointer appearance-none pr-12 font-medium ${className}`} {...props}>
        {children}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-sand text-red"
      >
        <svg
          viewBox="0 0 20 20"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5.5 8 4.5 4.5L14.5 8" />
        </svg>
      </span>
    </div>
  );
}

/** Numbered group heading inside a form ("1 Your event"). Use as a <legend>'s content. */
export function StepLegend({ number, children }: { number: number; children: ReactNode }) {
  return (
    <legend className="mb-5 flex w-full items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-red font-display text-[13px] font-extrabold text-white"
      >
        {number}
      </span>
      <span className="font-display text-[18px] font-bold tracking-[-0.02em] text-ink">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </legend>
  );
}

/** Small spinner for the "Sending…" state. */
export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`animate-spin ${className}`} fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
