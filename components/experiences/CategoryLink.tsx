import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { CategoryVisual } from "@/components/ui/CategoryVisual";
import { statusLabel } from "@/components/ui/StatusChip";
import type { Category } from "@/content/categories";

/** Compact category tile; only available categories link to a detail page. */
export function CategoryLink({ category }: { category: Category }) {
  const live = category.status === "available";
  const className = `flex h-full items-center gap-4 rounded-[24px] bg-white p-3 pr-5 ring-1 ring-line/70 ${
    live ? "group transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-30px_rgba(241,61,85,.4)]" : ""
  }`;
  const content = (
    <>
      <CategoryVisual category={category} sizes="80px" className="aspect-square w-[76px] shrink-0 rounded-[18px]" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[15px]">
          <span className="font-display font-extrabold text-red">{category.number}</span>
          <span aria-hidden="true" className="text-line">
            ·
          </span>
          <span className={live ? "font-semibold text-red" : "font-medium text-muted"}>{statusLabel[category.status]}</span>
        </span>
        <span className="mt-1 block font-display text-[18px] font-bold leading-snug tracking-tight text-ink">
          {category.title}
        </span>
      </span>
      {live && <Arrow className="size-4 shrink-0 text-ink transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-red" />}
    </>
  );

  return live ? (
    <Link href={`/experiences/${category.slug}`} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
