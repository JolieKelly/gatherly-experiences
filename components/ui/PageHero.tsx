import type { ReactNode } from "react";
import { Eyebrow } from "./brand";
import { Rings } from "./Rings";

/**
 * The one hero for every inner page: coral gradient, rounded bottom corners,
 * orbit rings, white text. Optional `aside` (image, card, form) on the right.
 * Put an <em> in `title` for an accent line (rendered in blush, not italic-heavy).
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  aside,
  children,
  id,
  size = "lg",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** Buttons / chips under the lede. */
  actions?: ReactNode;
  /** Right-hand column on desktop (stacks below on mobile). */
  aside?: ReactNode;
  /** Extra content under the hero grid (e.g. a facts strip overlapping the edge). */
  children?: ReactNode;
  id?: string;
  /** "md" for long, two-line headlines (the occasion pages' search-phrased H1s). */
  size?: "lg" | "md";
}) {
  return (
    <section id={id} className="bg-hero relative overflow-hidden rounded-b-[36px] text-white">
      <Rings />
      <div
        className={`wrap relative z-10 grid gap-12 pb-20 pt-16 sm:pt-20 lg:items-center lg:pb-24 lg:pt-24 ${
          aside ? "lg:grid-cols-[1.05fr_.95fr]" : ""
        }`}
      >
        <div className={aside ? "" : "max-w-3xl"}>
          {eyebrow && (
            <Eyebrow tone="white" className="mb-5">
              {eyebrow}
            </Eyebrow>
          )}
          <h1
            className={`display [&_em]:not-italic [&_em]:text-blush ${
              size === "md" ? "text-[clamp(40px,4.6vw,66px)]" : "text-[clamp(46px,6vw,88px)]"
            }`}
          >
            {title}
          </h1>
          {lede && <div className="mt-6 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">{lede}</div>}
          {actions && <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{actions}</div>}
        </div>
        {aside && <div className="relative">{aside}</div>}
      </div>
      {children}
    </section>
  );
}
