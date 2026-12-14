import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { occasions, occasionsForCategory, type Occasion } from "@/content/occasions";

/**
 * Links to the occasion landing pages ("Plan by occasion"), as compact white
 * cards. Used on every occasion page (the others), /experiences, /faq and
 * /holiday-showdown, so search engines and buyers can find them.
 */
export function OccasionCards({
  exclude,
  className = "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
  headingLevel = "h3",
  compactOnPhones = false,
}: {
  /** Leave this occasion out (the page you're on). */
  exclude?: string;
  /** Grid columns. */
  className?: string;
  headingLevel?: "h3" | "h4";
  /** On phones, just the status and the name (the footer lists the same pages). */
  compactOnPhones?: boolean;
}) {
  const list = occasions.filter((o) => o.slug !== exclude);
  return (
    <ul className={`grid ${compactOnPhones ? "gap-2.5 sm:gap-4" : "gap-4"} ${className}`}>
      {list.map((occasion) => (
        <li key={occasion.slug}>
          <OccasionCard occasion={occasion} headingLevel={headingLevel} compact={compactOnPhones} />
        </li>
      ))}
    </ul>
  );
}

function OccasionCard({ occasion, headingLevel: Heading, compact }: { occasion: Occasion; headingLevel: "h3" | "h4"; compact: boolean }) {
  const live = occasion.status === "bookable";
  return (
    <Link
      href={`/${occasion.slug}`}
      className={`group flex h-full rounded-[24px] bg-white ring-1 ring-line/70 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-30px_rgba(241,61,85,.4)] ${
        compact ? "items-center gap-3 px-5 py-4 sm:flex-col sm:items-start sm:gap-0 sm:p-6" : "flex-col p-6"
      }`}
    >
      <span
        className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
          live ? "bg-red text-white" : "bg-sand text-muted ring-1 ring-line"
        } ${compact ? "max-sm:order-last" : ""}`}
      >
        {live ? "Bookable now" : "In development"}
      </span>
      <Heading
        className={`font-display text-[20px] font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-red ${
          compact ? "max-sm:flex-1 max-sm:text-[18px] sm:mt-4" : "mt-4"
        }`}
      >
        {occasion.name}
      </Heading>
      <span className={`mt-2 flex-1 text-[15px] leading-relaxed text-muted ${compact ? "max-sm:hidden" : ""}`}>{occasion.cardLine}</span>
      <span className={`mt-5 items-center gap-2 text-sm font-bold text-red ${compact ? "hidden sm:inline-flex" : "inline-flex"}`}>
        {live ? "Plan it" : "See the plan"}
        <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

/** "Planning guides" links to the occasion pages that belong with a category (product and category pages). */
export function OccasionGuideLinks({ category, className = "" }: { category: string; className?: string }) {
  const list = occasionsForCategory(category);
  if (!list.length) return null;
  return (
    <div className={className}>
      <p className="eyebrow text-muted">Planning guides</p>
      <ul className="mt-4 space-y-3">
        {list.map((occasion) => (
          <li key={occasion.slug}>
            <Link
              href={`/${occasion.slug}`}
              className="group inline-flex items-center gap-2 text-[15px] font-bold text-red transition-colors hover:text-ink"
            >
              {occasion.name} guide
              <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
