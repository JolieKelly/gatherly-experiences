import type { ReactNode } from "react";

/**
 * Page section with V3's light surfaces only. There are deliberately NO dark tones:
 * near-black "stage" sections were removed in V3 (Kareem: "the black section doesn't fit").
 *  - ivory: default page background
 *  - white: crisp contrast band
 *  - cream / sand: warm alternates
 *  - glow: cream with soft peach/blush glows (use for showcases, e.g. the game app)
 */
const tones = {
  ivory: "bg-ivory",
  white: "bg-white",
  cream: "bg-cream",
  sand: "bg-sand",
  glow: "bg-glow",
} as const;

export function Section({
  tone = "ivory",
  id,
  className = "",
  innerClassName = "",
  labelledBy,
  children,
}: {
  tone?: keyof typeof tones;
  id?: string;
  className?: string;
  innerClassName?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-24 md:py-32 ${className}`}>
      <div className={`wrap ${innerClassName}`}>{children}</div>
    </section>
  );
}
