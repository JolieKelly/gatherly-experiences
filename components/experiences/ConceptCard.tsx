import { Fact } from "@/components/ui/Todo";
import type { GameConcept } from "@/content/categories";

/**
 * A game idea from the catalog that isn't bookable yet, as a light card.
 * The name goes through <Fact> because some were renamed away from
 * trademarked TV/game brands and still need confirming.
 */
export function ConceptCard({ concept, index }: { concept: GameConcept; index: number }) {
  return (
    <article className="flex h-full gap-5 rounded-[28px] bg-white p-6 ring-1 ring-line/70 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-38px_rgba(241,61,85,.4)] sm:gap-6 sm:p-7">
      <span aria-hidden="true" className="pt-1 font-display text-sm font-extrabold text-red">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-[22px] font-bold leading-tight tracking-tight text-ink">
          <Fact fact={concept.name} />
        </h3>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">{concept.description}</p>
      </div>
    </article>
  );
}
