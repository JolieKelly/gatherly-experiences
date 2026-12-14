"use client";

import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";

const MIN = 5;
const MAX = 200;
const DEFAULT = 20;

const clamp = (n: number) => Math.min(MAX, Math.max(MIN, Math.round(n)));

/**
 * Team-size price estimate: players × price per person, in CAD.
 * Values come from /content via props; taxNote / groupSize are rendered <Fact>s.
 * The CTA carries the chosen size to the enquiry form as `teamSize`.
 */
export function PriceCalculator({
  pricePerPerson,
  currency,
  taxNote,
  groupSize,
  ctaHref,
}: {
  pricePerPerson: number;
  currency: string;
  /** <Fact fact={holidayShowdown.price.taxNote} /> */
  taxNote: ReactNode;
  /** <Fact fact={holidayShowdown.facts.groupSize} /> */
  groupSize: ReactNode;
  ctaHref: string;
}) {
  const id = useId();
  const sliderId = `${id}-slider`;
  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;

  const [players, setPlayers] = useState(DEFAULT);
  const [draft, setDraft] = useState(String(DEFAULT));

  const money = useMemo(() => new Intl.NumberFormat("en-CA", { style: "currency", currency }), [currency]);

  const set = (n: number) => {
    const v = clamp(n);
    setPlayers(v);
    setDraft(String(v));
  };

  const onType = (value: string) => {
    setDraft(value);
    const n = Number.parseInt(value, 10);
    if (Number.isFinite(n)) setPlayers(clamp(n));
  };

  const total = players * pricePerPerson;
  const fill = ((players - MIN) / (MAX - MIN)) * 100;

  const stepBtn =
    "grid size-12 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-line transition-colors hover:bg-red hover:text-white hover:ring-red disabled:pointer-events-none disabled:opacity-40";

  return (
    <div className="rounded-[28px] bg-white p-6 shadow-[0_40px_80px_-48px_rgba(241,61,85,.45)] ring-1 ring-line/70 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label htmlFor={inputId} className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
          How many people are playing?
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={stepBtn}
            onClick={() => set(players - 1)}
            disabled={players <= MIN}
            aria-label="One fewer player"
            aria-controls={inputId}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 8h10" />
            </svg>
          </button>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={MIN}
            max={MAX}
            step={1}
            value={draft}
            onChange={(e) => onType(e.target.value)}
            onBlur={() => setDraft(String(players))}
            aria-describedby={hintId}
            className="h-12 w-[88px] rounded-full bg-cream text-center font-display text-xl font-bold tabular-nums text-ink ring-1 ring-line [appearance:textfield] focus:ring-2 focus:ring-red focus-visible:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            className={stepBtn}
            onClick={() => set(players + 1)}
            disabled={players >= MAX}
            aria-label="One more player"
            aria-controls={inputId}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </button>
        </div>
      </div>

      <div className="mt-8">
        <label htmlFor={sliderId} className="sr-only">
          Team size slider
        </label>
        <input
          id={sliderId}
          type="range"
          min={MIN}
          max={MAX}
          step={1}
          value={players}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={`${players} players`}
          aria-describedby={hintId}
          style={{ "--fill": `${fill}%` } as CSSProperties}
          className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(to_right,var(--color-red)_var(--fill),var(--color-sand)_var(--fill))] [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-red [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-red [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_4px_12px_rgba(240,79,71,.45)] [&::-webkit-slider-thumb]:transition-transform active:[&::-webkit-slider-thumb]:scale-110"
        />
        <div aria-hidden="true" className="mt-3 flex justify-between text-sm font-semibold text-muted">
          <span>{MIN}</span>
          <span>{MAX}</span>
        </div>
        <p id={hintId} className="mt-2 text-[15px] text-muted">
          Typical group size: {groupSize}
        </p>
      </div>

      <div className="mt-7 rounded-[22px] bg-cream p-5 ring-1 ring-line/50 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[16px] text-muted">
          <span>
            <span className="font-bold tabular-nums text-ink">{players}</span> {players === 1 ? "player" : "players"} &times;{" "}
            {money.format(pricePerPerson)} {currency}
          </span>
          <span className="eyebrow text-red">Estimate</span>
        </div>
        <output
          htmlFor={`${sliderId} ${inputId}`}
          aria-live="polite"
          className="mt-3 block font-display text-[clamp(44px,6vw,64px)] font-bold leading-none tracking-[-0.05em] tabular-nums text-ink"
        >
          {money.format(total)} <span className="text-[0.4em] tracking-[-0.02em] text-muted">{currency}</span>
        </output>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Estimated total in {currency}. {taxNote}.
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ButtonLink href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}teamSize=${players}`} variant="coral" size="lg">
          Book for {players} players
        </ButtonLink>
        {players >= MAX && <p className="text-[15px] text-muted">More than {MAX}? Tell us in your enquiry.</p>}
      </div>
    </div>
  );
}
