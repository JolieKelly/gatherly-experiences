import type { ReactNode } from "react";

/**
 * A photo or tile for the coral PageHero `aside`: white bezel (echoes the
 * ScreenFrame), soft shadow, and an optional white pill overlapping the
 * bottom-left edge. Used by /experiences, every category page and /self-hosted.
 */
export function HeroFrame({ children, badge, className = "" }: { children: ReactNode; badge?: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="rounded-[32px] bg-white p-2 shadow-[0_40px_80px_-36px_rgba(120,24,36,.55)]">{children}</div>
      {badge && (
        <p className="absolute -bottom-6 left-5 flex max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-[15px] font-semibold leading-snug text-ink shadow-[0_18px_40px_-20px_rgba(39,36,33,.45)] ring-1 ring-line/70 sm:left-7">
          {badge}
        </p>
      )}
    </div>
  );
}

/** Round red counter at the start of a HeroFrame badge. */
export function BadgeCount({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-red font-display text-[15px] font-bold text-white">
      {children}
    </span>
  );
}

/** Soft pulsing dot at the start of a HeroFrame badge (for "live" or "coming soon"). */
export function BadgeDot() {
  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-blush">
      <i className="block size-2.5 rounded-full bg-red motion-safe:animate-pulse" />
    </span>
  );
}
