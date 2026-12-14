import Link from "next/link";
import type { ReactNode } from "react";

/** Lowercase "gatherly." wordmark (Manrope 800), as on v1. */
export function Wordmark({
  tone = "red",
  className = "text-[26px]",
  href = "/",
}: {
  tone?: "red" | "white" | "ink";
  className?: string;
  href?: string | null;
}) {
  const color = tone === "white" ? "text-white" : tone === "ink" ? "text-ink" : "text-red";
  const mark = (
    <span className={`font-display font-extrabold tracking-[-0.04em] leading-none ${color} ${className}`}>
      gatherly.
    </span>
  );
  if (!href) return mark;
  return (
    <Link href={href} aria-label="Gatherly home" className="inline-flex">
      {mark}
    </Link>
  );
}

/** The four brand colour dots (ivory, blush, coral, red), as in the v1 header. */
export function Swatches({ className = "" }: { className?: string }) {
  const dots = ["bg-ivory", "bg-blush", "bg-coral", "bg-red"];
  return (
    <span aria-hidden="true" className={`inline-flex gap-2.5 ${className}`}>
      {dots.map((d) => (
        <i key={d} className={`block size-[15px] rounded-full ${d} shadow-[0_2px_7px_rgba(39,36,33,.15)]`} />
      ))}
    </span>
  );
}

/** Eyebrow label. tone="red" on light backgrounds, "white" on coral/dark. */
export function Eyebrow({
  children,
  tone = "red",
  className = "",
}: {
  children: ReactNode;
  tone?: "red" | "white" | "muted";
  className?: string;
}) {
  const color = tone === "white" ? "text-white/85" : tone === "muted" ? "text-muted" : "text-red";
  return <p className={`eyebrow ${color} ${className}`}>{children}</p>;
}

/**
 * Standard section intro: eyebrow + big Manrope headline + optional lede.
 * Put an <em> inside title for the brand's italic second line.
 */
export function SectionIntro({
  eyebrow,
  title,
  lede,
  tone = "light",
  align = "left",
  as: Heading = "h2",
  size = "lg",
  className = "",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  as?: "h1" | "h2";
  /** "md" for long, search-phrased headlines (the occasion pages). */
  size?: "lg" | "md";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <Eyebrow tone={dark ? "white" : "red"} className="mb-5">
          {eyebrow}
        </Eyebrow>
      )}
      <Heading
        className={`display ${size === "md" ? "text-[clamp(34px,3.6vw,52px)]" : "text-[clamp(40px,5.2vw,72px)]"} [&_em]:font-display [&_em]:italic [&_em]:font-semibold ${
          dark ? "text-white [&_em]:text-peach" : "text-ink [&_em]:text-red"
        }`}
      >
        {title}
      </Heading>
      {lede && (
        <p className={`mt-6 text-lg leading-relaxed ${dark ? "text-white/80" : "text-muted"} ${align === "center" ? "mx-auto" : ""} max-w-2xl`}>
          {lede}
        </p>
      )}
    </div>
  );
}

/** Small rounded status chip, e.g. "Available now" / "In development". */
export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "live" | "neutral" | "light";
}) {
  const styles =
    tone === "live"
      ? "bg-red text-white"
      : tone === "light"
        ? "bg-white/20 text-white ring-1 ring-white/40"
        : "bg-white text-muted ring-1 ring-line";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${styles}`}>
      {tone === "live" && <i aria-hidden="true" className="block size-1.5 rounded-full bg-white animate-pulse" />}
      {children}
    </span>
  );
}
