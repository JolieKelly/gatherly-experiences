"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The Holiday Showdown stage, as designed in spec 02 ("One night at the Showdown Hall"):
 * a marquee frame of warm bulbs around a room that changes with each round.
 * Rooms: entrance (the marquee outside, at dusk), ice (Round 1), workshop
 * (Round 2), rooftop (Round 6), and morning (the light recap).
 */
export type Room = "entrance" | "ice" | "workshop" | "rooftop" | "morning";

const ROOMS: Record<Room, { frame: string; bg: string; bulb: string; glow: string; unlit: string }> = {
  entrance: {
    frame: "#2A1638",
    bg: "radial-gradient(90% 60% at 50% 105%, rgba(244,125,96,.42), transparent 70%), linear-gradient(180deg,#1B1030 0%,#3A1C47 100%)",
    bulb: "#FFE3A3",
    glow: "rgba(255,199,119,.85)",
    unlit: "#4A3B52",
  },
  ice: {
    frame: "#12304C",
    bg: "radial-gradient(70% 45% at 50% 0%, rgba(207,239,255,.16), transparent 70%), radial-gradient(30% 30% at 0% 100%, rgba(207,239,255,.12), transparent 70%), radial-gradient(30% 30% at 100% 100%, rgba(207,239,255,.12), transparent 70%), linear-gradient(180deg,#0A1A2F 0%,#123A5C 100%)",
    bulb: "#E8F6FF",
    glow: "rgba(207,239,255,.9)",
    unlit: "#2C4A66",
  },
  workshop: {
    frame: "#123A2E",
    bg: "radial-gradient(60% 50% at 0% 0%, rgba(255,199,119,.16), transparent 70%), linear-gradient(180deg,#0E2A22 0%,#1F4D3C 100%)",
    bulb: "#FFE3A3",
    glow: "rgba(255,199,119,.85)",
    unlit: "#2E4A3E",
  },
  rooftop: {
    frame: "#1E1647",
    bg: "radial-gradient(60% 50% at 50% 0%, rgba(185,164,255,.18), transparent 70%), linear-gradient(180deg,#0B0A24 0%,#2B1A5E 100%)",
    bulb: "#FFE3A3",
    glow: "rgba(255,199,119,.85)",
    unlit: "#2A2450",
  },
  morning: {
    frame: "#F6D9CD",
    bg: "radial-gradient(40% 40% at 82% 8%, rgba(255,199,119,.38), transparent 70%), linear-gradient(180deg,#FFF8F0 0%,#FFEDE4 100%)",
    bulb: "#FFFFFF",
    glow: "rgba(244,125,96,.0)",
    unlit: "#F5B5A0",
  },
};

/** Bulbs evenly spaced along a rounded rectangle, sized to the element (spec 02 §2.4; flash-safe idle drift). */
function Bulbs({ room, lit }: { room: Room; lit: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const t = ROOMS[room];
  let dash = "0 24";
  let offset = 12;
  if (size && size.w > 0) {
    const r = Math.min(20, size.h / 2);
    const perimeter = 2 * (size.w + size.h) - 8 * r + 2 * Math.PI * r;
    const target = size.w < 520 ? 19 : 26;
    const count = Math.max(8, Math.round(perimeter / target / 2) * 2);
    const gap = perimeter / count;
    dash = `0 ${(gap * 2).toFixed(3)}`;
    offset = gap;
  }
  const bulbSize = size && size.w < 520 ? 6.5 : 8;

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-[7px] sm:inset-[10px]">
      {size && (
        <svg width={size.w} height={size.h} className="absolute inset-0 overflow-visible">
          <rect
            width={size.w}
            height={size.h}
            rx={Math.min(20, size.h / 2)}
            fill="none"
            stroke={lit ? t.bulb : t.unlit}
            strokeWidth={bulbSize}
            strokeLinecap="round"
            strokeDasharray={dash}
            style={{ filter: lit ? `drop-shadow(0 0 4px ${t.glow})` : undefined }}
          />
          <rect
            width={size.w}
            height={size.h}
            rx={Math.min(20, size.h / 2)}
            fill="none"
            stroke={lit ? t.bulb : t.unlit}
            strokeWidth={bulbSize}
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={-offset}
            className={lit ? "sr-bulbs-drift" : undefined}
            style={{ filter: lit ? `drop-shadow(0 0 4px ${t.glow})` : undefined }}
          />
        </svg>
      )}
    </div>
  );
}

/** Room decorations that sit behind the content (never behind text in a busy way). */
function RoomDecor({ room }: { room: Room }) {
  if (room === "ice") {
    return (
      <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-7 w-full sm:h-9" viewBox="0 0 400 36" preserveAspectRatio="none">
        <path
          d="M0 0h400v6l-8 14-6-14-10 22-8-22-7 12-6-12-12 26-9-26-6 10-7-10-11 18-8-18-6 9-8-9-10 24-9-24-7 13-6-13-10 20-9-20-8 11-6-11-12 26-8-26-7 12-7-12-10 18-9-18-6 8-8-8-11 23-9-23-6 12-7-12-10 20-8-20-7 10-7-10-11 25-9-25-6 11-8-11-10 18-8-18-7 9V0Z"
          fill="#CFEFFF"
          opacity=".5"
        />
      </svg>
    );
  }
  if (room === "workshop") {
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[.045]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #FFF8F0 2px, transparent 2.6px), linear-gradient(45deg, transparent 46%, #FFF8F0 46%, #FFF8F0 54%, transparent 54%)",
            backgroundSize: "34px 34px, 68px 68px",
          }}
        />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full sm:h-14" viewBox="0 0 400 50" preserveAspectRatio="none">
          <path d="M0 8 Q100 26 200 12 T400 10" fill="none" stroke="#B08A64" strokeWidth="1.6" />
        </svg>
      </>
    );
  }
  if (room === "rooftop") {
    return (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,241,201,.9) 1px, transparent 1.6px), radial-gradient(circle, rgba(185,164,255,.8) 1.2px, transparent 1.8px)",
            backgroundSize: "61px 53px, 97px 83px",
            backgroundPosition: "0 0, 31px 22px",
            maskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
          }}
        />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" viewBox="0 0 400 60" preserveAspectRatio="none">
          <path
            d="M0 60V38h18V26h14v12h10V30h12v-8h10v16h16V20h8v-6h6v6h8v40ZM100 60V34h20V24h16v14h14V28h10v32ZM160 60V40h14V18h18v10h10v-6h12v18h20V30h14v30ZM248 60V32h16V22h12v16h16V12h6V6h4v6h6v48ZM308 60V36h14V26h18v12h12V20h16v14h32v26Z"
            fill="#120D2E"
          />
          <g fill="#FFC777" opacity=".8">
            <rect x="24" y="44" width="4" height="5" />
            <rect x="72" y="28" width="4" height="5" />
            <rect x="128" y="40" width="4" height="5" />
            <rect x="180" y="30" width="4" height="5" />
            <rect x="268" y="40" width="4" height="5" />
            <rect x="330" y="44" width="4" height="5" />
            <rect x="360" y="34" width="4" height="5" />
          </g>
        </svg>
      </>
    );
  }
  if (room === "entrance") {
    return (
      <>
        <div
          aria-hidden="true"
          className="sr-snow pointer-events-none absolute inset-0 opacity-45"
          style={{
            maskImage: "radial-gradient(ellipse 60% 55% at 50% 45%, transparent 35%, #000 80%)",
            WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 50% 45%, transparent 35%, #000 80%)",
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,.75) 1.3px, transparent 2px), radial-gradient(circle, rgba(255,240,224,.55) 2px, transparent 2.8px)",
            backgroundSize: "57px 57px, 103px 103px",
            backgroundPosition: "0 0, 27px 41px",
          }}
        />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full sm:h-28" viewBox="0 0 400 70" preserveAspectRatio="none">
          <path
            d="M0 70V44l22-16 22 16v-6l8-22 8 22 8-30 8 30 8-18 8 18v6l26-18 26 18V40h20V30l18-12 18 12v12l10-24 10 24 10-34 10 34 10-20 10 20v8l24-18 24 18V36l14-10 14 10v8l8-20 8 20 8-26 8 26v26Z"
            fill="#120B1F"
          />
          <g fill="#FFC777" opacity=".8">
            <rect x="16" y="48" width="5" height="6" />
            <rect x="110" y="50" width="5" height="6" />
            <rect x="200" y="42" width="5" height="6" />
            <rect x="290" y="52" width="5" height="6" />
            <rect x="352" y="46" width="5" height="6" />
          </g>
          <rect y="66" width="400" height="4" fill="#E9E1D8" opacity=".85" />
        </svg>
      </>
    );
  }
  // morning
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" viewBox="0 0 400 60" preserveAspectRatio="none">
      <path
        d="M0 60V40l22-16 22 16v-4l8-20 8 20 8-26 8 26v4l26-18 26 18V36h20v-8l18-12 18 12v10l10-22 10 22 10-30 10 30v6l24-18 24 18V34l14-10 14 10v6l8-20 8 20v-4l20-14 20 14v-6l10-18 10 18 10-24 10 24v26Z"
        fill="#F6D9CD"
      />
      <path d="M0 58h400v2H0Z" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * The framed stage. `lit` turns the bulbs on (they're unlit only on the intro
 * card before the show starts, and come on at "Start the show").
 */
export function Stage({
  room,
  lit = true,
  decor = true,
  className = "",
  children,
}: {
  room: Room;
  lit?: boolean;
  /** Room decorations (icicles, skyline…). Off for small mock-ups, where their fixed sizes would crowd the content. */
  decor?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const t = ROOMS[room];
  return (
    <div
      className={`relative flex flex-col rounded-[28px] p-[14px] shadow-[0_50px_100px_-50px_rgba(39,12,40,.75)] transition-[background-color] duration-500 sm:rounded-[34px] sm:p-[20px] ${className}`}
      style={{ backgroundColor: t.frame }}
    >
      <Bulbs room={room} lit={lit} />
      <div
        className="relative isolate flex flex-1 flex-col overflow-hidden rounded-[18px] sm:rounded-[22px]"
        style={{ background: t.bg }}
      >
        {decor && <RoomDecor room={room} />}
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const fmtSeconds = (ms: number) => String(Math.max(0, Math.ceil(ms / 1000)));

/**
 * Countdown ring (spec 02 §6.5): gold, turning coral for the last 10 seconds,
 * then "Time's up!". Visual only: the stage announces the important moments.
 */
export function TimerRing({
  remainingMs,
  totalMs,
  closedLabel,
  size = 72,
  tone = "dark",
}: {
  remainingMs: number;
  totalMs: number;
  /** Shown in place of the numerals once answering has closed ("Time's up!", "Locked"). */
  closedLabel?: string;
  size?: number;
  tone?: "dark" | "light";
}) {
  const stroke = size >= 72 ? 7 : 5.5;
  const r = (size - stroke * 2) / 2;
  const c = 2 * Math.PI * r;
  const p = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const urgent = remainingMs <= 10_000 && remainingMs > 0;
  const color = urgent ? "#F47D60" : "#FFC777";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill={tone === "dark" ? "rgba(13,11,20,.35)" : "#FFF8F0"} stroke={tone === "dark" ? "rgba(255,248,240,.18)" : "#EDE4DA"} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={urgent ? stroke + 1.5 : stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          style={{ transition: "stroke .3s, stroke-width .3s" }}
        />
      </svg>
      <span
        className={`absolute inset-0 grid place-items-center text-center font-display font-extrabold tabular-nums leading-none ${
          closedLabel ? "text-[11px] sm:text-[13px]" : size >= 72 ? "text-[26px]" : "text-[19px]"
        } ${urgent && !closedLabel ? "sr-timer-pulse text-coral" : tone === "dark" ? "text-cream" : "text-ink"}`}
      >
        {closedLabel === "Locked" ? (
          <StateIcon kind="lock" className="size-6" />
        ) : closedLabel ? (
          <span className="px-1.5 leading-tight">{closedLabel}</span>
        ) : (
          fmtSeconds(remainingMs)
        )}
      </span>
    </div>
  );
}

/** Round 6's hero: a coral disc with the step number, "for 30" under it, and a gold step timer around it (spec 02 §6.7.6). */
export function CountdownDisc({ step, points, stepProgress }: { step: 3 | 2 | 1; points: number; stepProgress: number }) {
  const size = 78;
  const r = 35;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex shrink-0 flex-col items-center" aria-hidden="true">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="absolute inset-0 -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,199,119,.25)" strokeWidth="5" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#FFC777"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * stepProgress}
          />
        </svg>
        <span key={step} className="sr-flip absolute inset-[7px] grid place-items-center rounded-full bg-coral font-display text-[40px] font-extrabold leading-none text-ink">
          {step}
        </span>
      </div>
      <span className="mt-1 font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">
        for <span className="text-[16px]">{points}</span>
      </span>
    </div>
  );
}

/** A small round icon badge used in answer states (never colour alone, spec 02 §5.2). */
export function StateIcon({ kind, className = "" }: { kind: "check" | "cross" | "lock" | "clock"; className?: string }) {
  const paths = {
    check: <path d="M5 10.5l3.2 3.2L15 7" />,
    cross: <path d="M6.5 6.5l7 7m0-7l-7 7" />,
    lock: (
      <>
        <rect x="5.5" y="9" width="9" height="7" rx="1.5" />
        <path d="M7.5 9V7a2.5 2.5 0 0 1 5 0v2" />
      </>
    ),
    clock: (
      <>
        <circle cx="10" cy="10" r="6.5" />
        <path d="M10 6.5V10l2.5 1.5" />
      </>
    ),
  } as const;
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {paths[kind]}
    </svg>
  );
}
