import Link from "next/link";
import { ShowScene } from "@/components/showdown/ShowViews";
import type { Category } from "@/content/categories";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { Arrow } from "./Arrow";
import { ButtonLink } from "./Button";
import { Chip } from "./brand";
import { CategoryVisual } from "./CategoryVisual";
import { StatusChip } from "./StatusChip";
import { Fact } from "./Todo";

export const BOOK_SHOWDOWN_HREF = `/contact?experience=${hs.slug}`;
/** The playable sample round on the Holiday Showdown page. */
export const SAMPLE_ROUND_HREF = `/${hs.slug}#sample-round`;

/** A category as a white card; only available categories are links. */
export function CategoryCard({ category, sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" }: { category: Category; sizes?: string }) {
  const available = category.status === "available";
  const className = `flex h-full flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-line/70 ${
    available ? "group transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(241,61,85,.45)]" : ""
  }`;
  const content = (
    <>
      <CategoryVisual category={category} sizes={sizes} className="aspect-[4/3]" zoomOnHover={available} />
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-sm font-extrabold text-red">{category.number}</span>
          <StatusChip status={category.status} />
        </div>
        <h3 className="mt-5 font-display text-2xl font-bold leading-tight tracking-tight text-ink">{category.title}</h3>
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-muted">{category.pitch}</p>
        {available && (
          <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-red">
            See what&apos;s bookable
            <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        )}
      </div>
    </>
  );

  return available ? (
    <Link href={`/experiences/${category.slug}`} className={className}>
      {content}
    </Link>
  ) : (
    <article className={className}>{content}</article>
  );
}

/**
 * The Holiday Showdown product card (the only bookable product). Light: white
 * card, with the new show's stage and a player's phone on the coral gradient.
 * `layout="feature"` = wide two-column; `"compact"` = stacked, for grids/sidebars.
 */
export function ShowdownCard({ layout = "feature" }: { layout?: "feature" | "compact" }) {
  const feature = layout === "feature";
  return (
    <article
      className={`overflow-hidden rounded-[36px] bg-white ring-1 ring-line/70 shadow-[0_40px_90px_-50px_rgba(241,61,85,.45)] ${
        feature ? "grid lg:grid-cols-[1fr_1.05fr]" : ""
      }`}
    >
      <div className={`bg-hero relative grid place-items-center overflow-hidden ${feature ? "px-6 py-10 sm:px-10 lg:px-10 lg:py-14" : "px-5 py-8"}`}>
        <ShowScene scene="answer" className="relative w-full max-w-[560px]" />
      </div>
      <div className={`flex flex-col ${feature ? "p-8 sm:p-12 lg:pl-16" : "p-7"}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone="live">Live</Chip>
          <span className="text-sm font-semibold text-ink">
            <Fact fact={hs.bookingWindow} />
          </span>
        </div>
        <h3 className={`mt-6 font-display font-bold leading-[0.98] tracking-[-0.04em] text-ink ${feature ? "text-[clamp(40px,4.4vw,60px)]" : "text-3xl"}`}>
          {hs.name}
        </h3>
        <p className="mt-4 text-lg font-semibold leading-snug text-ink">{hs.tagline}</p>
        {feature && <p className="mt-3 text-[17px] leading-relaxed text-muted">{hs.pitch}</p>}

        <dl className={`mt-8 grid gap-5 border-t border-line pt-7 ${feature ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Price</dt>
            <dd className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink">
              ${hs.price.amount} <span className="whitespace-nowrap text-sm font-semibold text-muted">CAD / person</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Format</dt>
            <dd className="mt-1.5 text-[16px] font-semibold text-ink">
              {hs.rounds.length} rounds · <Fact fact={hs.questionCount} />
            </dd>
          </div>
          {feature && (
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Length</dt>
              <dd className="mt-1.5 text-[16px] font-semibold text-ink">
                <Fact fact={hs.facts.duration} />
              </dd>
            </div>
          )}
        </dl>

        <div className={`mt-9 flex flex-col gap-3 ${feature ? "sm:flex-row" : ""}`}>
          <ButtonLink href={BOOK_SHOWDOWN_HREF} variant="coral" size="lg">
            Book {hs.name}
          </ButtonLink>
          <ButtonLink href={SAMPLE_ROUND_HREF} variant="outline" size="lg">
            Play a sample round
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
