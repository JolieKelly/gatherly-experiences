import Image from "next/image";
import type { Category } from "@/content/categories";

/**
 * A category's photo, or a branded gradient tile when it has no suitable
 * photo yet (`image: null`). Size it with className (e.g. aspect + radius).
 */
export function CategoryVisual({
  category,
  sizes,
  className = "",
  eager = false,
  zoomOnHover = false,
}: {
  category: Category;
  sizes: string;
  className?: string;
  eager?: boolean;
  /** Scale the image slightly when a parent `.group` is hovered. */
  zoomOnHover?: boolean;
}) {
  const zoom = zoomOnHover ? "transition-transform duration-700 ease-out group-hover:scale-[1.04]" : "";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {category.image ? (
        <Image
          src={category.image.src}
          alt={category.image.alt}
          fill
          sizes={sizes}
          className={`object-cover ${zoom}`}
          loading={eager ? "eager" : undefined}
          fetchPriority={eager ? "high" : undefined}
        />
      ) : (
        <GradientTile number={category.number} className={zoom} />
      )}
    </div>
  );
}

/** Blush→peach→coral tile with orbit rings and the category number. */
function GradientTile({ number, className = "" }: { number: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`@container absolute inset-0 overflow-hidden bg-linear-to-br from-blush via-peach to-coral ${className}`}
    >
      <span className="absolute -right-[18%] -top-[30%] aspect-square w-[85%] rounded-full border border-white/50" />
      <span className="absolute -right-[4%] -top-[12%] aspect-square w-[55%] rounded-full border border-white/40" />
      <span className="absolute -bottom-[40%] -left-[20%] aspect-square w-[80%] rounded-full bg-white/20" />
      <span className="absolute left-[8%] top-[10%] hidden gap-2 @[200px]:flex">
        <i className="block size-3 rounded-full bg-ivory/90" />
        <i className="block size-3 rounded-full bg-blush ring-1 ring-white/60" />
        <i className="block size-3 rounded-full bg-coral ring-1 ring-white/60" />
        <i className="block size-3 rounded-full bg-red ring-1 ring-white/60" />
      </span>
      <span className="absolute bottom-[6%] right-[7%] font-display text-[34cqw] font-extrabold leading-none tracking-[-0.06em] text-white/90">
        {number}
      </span>
    </div>
  );
}
