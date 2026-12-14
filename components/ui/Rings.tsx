/**
 * Thin orbit rings + soft glow dots: the decorative motif for coral surfaces,
 * echoing the globe intro (and V1's hero rings). Purely decorative.
 * Place inside a `relative overflow-hidden` coral element.
 */
export function Rings({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className="absolute -right-[12%] -top-[55%] aspect-square w-[62%] min-w-[420px] rounded-full border border-white/25" />
      <span className="absolute -right-[2%] -top-[30%] aspect-square w-[40%] min-w-[280px] rounded-full border border-white/15" />
      <span className="absolute -bottom-[60%] -left-[10%] aspect-square w-[45%] min-w-[320px] rounded-full border border-white/15" />
      <span className="absolute right-[18%] top-[22%] size-1.5 rounded-full bg-white/70 shadow-[0_0_16px_4px_rgba(255,255,255,.6)]" />
      <span className="absolute bottom-[18%] right-[34%] size-1 rounded-full bg-white/60 shadow-[0_0_12px_3px_rgba(255,255,255,.5)]" />
      <span className="absolute left-[46%] top-[12%] size-1 rounded-full bg-white/50 shadow-[0_0_10px_3px_rgba(255,255,255,.45)]" />
    </span>
  );
}
