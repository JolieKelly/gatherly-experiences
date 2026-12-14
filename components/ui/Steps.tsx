import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export type Step = { title: string; body: ReactNode };

/** Numbered steps as white cards (01, 02, …), revealed one after another. */
export function Steps({ steps, className = "" }: { steps: Step[]; className?: string }) {
  return (
    <ol className={`grid gap-4 sm:grid-cols-2 ${steps.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} ${className}`}>
      {steps.map((step, i) => (
        <li key={step.title}>
          <Reveal delay={i * 90} className="h-full">
            <div className="flex h-full flex-col rounded-[28px] bg-white p-7 ring-1 ring-line/70 transition-transform duration-300 hover:-translate-y-1">
              <span className="font-display text-sm font-extrabold text-red">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 font-display text-[22px] font-bold leading-tight tracking-tight text-ink">{step.title}</h3>
              <div className="mt-3 text-[16px] leading-relaxed text-muted">{step.body}</div>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
