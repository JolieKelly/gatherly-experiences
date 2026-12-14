import type { ReactNode } from "react";
import { Fact } from "@/components/ui/Todo";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

type Icon = "price" | "rounds" | "host" | "clock" | "people" | "video";

const paths: Record<Icon, ReactNode> = {
  price: (
    <>
      <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0Z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  rounds: (
    <>
      <path d="M7 4h10v4a5 5 0 0 1-10 0Z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 13v4M8.5 20h7" />
    </>
  ),
  host: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5v-.8A4.7 4.7 0 0 1 7.7 14h2.6a4.7 4.7 0 0 1 4.7 4.7v.8" />
      <path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M18 14.2a4.7 4.7 0 0 1 3 4.5v.8" />
    </>
  ),
  video: (
    <>
      <rect x="2.5" y="6" width="13" height="12" rx="2.5" />
      <path d="m15.5 10.5 5-3v9l-5-3" />
    </>
  ),
};

/** `wide`: spans both columns on phones (long values). */
const items: { icon: Icon; label: string; value: ReactNode; detail?: ReactNode; wide?: boolean }[] = [
  { icon: "price", label: "Price", value: `$${hs.price.amount} ${hs.price.currency}`, detail: hs.price.unit },
  { icon: "rounds", label: "Format", value: `${hs.rounds.length} rounds`, detail: <Fact fact={hs.questionCount} /> },
  { icon: "host", label: "Host", value: hs.label, wide: true },
  { icon: "clock", label: "Length", value: <Fact fact={hs.facts.duration} />, detail: <Fact fact={hs.facts.durationDetail} /> },
  { icon: "people", label: "Group size", value: <Fact fact={hs.facts.groupSize} />, detail: <Fact fact={hs.facts.groupSizeDetail} /> },
  { icon: "video", label: "Video call", value: <Fact fact={hs.facts.platforms} />, detail: <Fact fact={hs.facts.platformsDetail} />, wide: true },
];

/**
 * Holiday Showdown at a glance: a white strip of the facts a buyer checks
 * first. It's the ONE place on a page that states length, group size and
 * video call (with their details), so sections below don't repeat them.
 * Unconfirmed values render through <Fact>.
 */
export function FactsStrip({ className = "", omit = [] }: { className?: string; omit?: Icon[] }) {
  const shown = items.filter((item) => !omit.includes(item.icon));
  return (
    <div
      className={`rounded-[28px] bg-white p-2 shadow-[0_40px_80px_-46px_rgba(140,30,40,.45),0_2px_8px_rgba(39,36,33,.05)] ring-1 ring-line/70 ${className}`}
    >
      <h2 className="sr-only">{hs.name} at a glance</h2>
      <dl
        className={`grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line/60 sm:grid-cols-3 ${
          shown.length === 6 ? "xl:grid-cols-[repeat(5,minmax(0,1fr))_minmax(0,2.1fr)]" : "xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.6fr)]"
        }`}
      >
        {shown.map((item) => (
          <div
            key={item.label}
            className={`flex flex-col bg-white px-5 py-5 lg:px-6 xl:px-5 ${
              // On phones a long value spans both columns; with the price left out, the host cell pairs up instead.
              item.wide && !(item.icon === "host" && shown.length % 2 === 1) ? "max-sm:col-span-2" : ""
            }`}
          >
            <dt className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-[18px] shrink-0 text-red"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {paths[item.icon]}
              </svg>
              {item.label}
            </dt>
            <dd className="mt-2.5 font-display text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink">
              {item.value}
            </dd>
            {item.detail && <dd className="mt-0.5 text-[15px] leading-snug text-muted">{item.detail}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}
