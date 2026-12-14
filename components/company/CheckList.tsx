import type { ReactNode } from "react";

/** Short reassurance list with tick marks. `tone="coral"` for use on the coral hero. */
export function CheckList({
  items,
  tone = "light",
  className = "",
}: {
  items: ReactNode[];
  tone?: "light" | "coral";
  className?: string;
}) {
  const coral = tone === "coral";
  return (
    <ul className={`space-y-3.5 ${className}`}>
      {items.map((item, i) => (
        <li key={i} className={`flex items-start gap-3.5 text-[17px] leading-snug ${coral ? "text-white" : "text-ink"}`}>
          <span
            aria-hidden="true"
            className={`mt-px grid size-6 shrink-0 place-items-center rounded-full ${coral ? "bg-white text-red" : "bg-red text-white"}`}
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
