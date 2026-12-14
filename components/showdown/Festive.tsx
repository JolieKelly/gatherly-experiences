import type { ReactNode } from "react";

/**
 * A light dusting of snow dots for coral surfaces: two offset dot grids read
 * as a random scatter, fading out towards the bottom. Purely decorative.
 * Put it inside a `relative overflow-hidden` element (it fills it).
 */
export function SnowDots({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-70 ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(255,255,255,.6) 1.1px, transparent 1.7px), radial-gradient(circle, rgba(255,240,224,.45) 1.6px, transparent 2.3px)",
        backgroundSize: "47px 47px, 89px 89px",
        backgroundPosition: "0 0, 23px 37px",
        maskImage: "linear-gradient(to bottom, #000 0%, rgba(0,0,0,.55) 55%, transparent 95%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, rgba(0,0,0,.55) 55%, transparent 95%)",
      }}
    />
  );
}

/**
 * A light game-show marquee: a frosted white frame ringed with warm "bulbs",
 * echoing the stages in the Gatherly game app. For use on coral surfaces.
 */
export function MarqueeFrame({
  children,
  className = "",
  innerClassName = "",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div
      className={`relative rounded-[34px] bg-white/20 p-4 shadow-[0_40px_80px_-40px_rgba(140,20,40,.55)] ring-1 ring-white/40 sm:p-[18px] ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-[7px] sm:inset-2">
        <svg className="h-full w-full overflow-visible [filter:drop-shadow(0_0_3px_rgba(255,236,200,.95))]">
          <rect
            width="100%"
            height="100%"
            rx="27"
            fill="none"
            stroke="#fff7e6"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="0 20"
          />
        </svg>
      </div>
      <div className={`relative overflow-hidden rounded-[22px] ${innerClassName}`}>{children}</div>
    </div>
  );
}
