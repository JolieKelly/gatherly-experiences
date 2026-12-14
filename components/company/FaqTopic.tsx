import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import type { FaqItem } from "@/content/faq";

export type FaqLink = { label: string; href: string };

/**
 * One FAQ topic on /faq: number, heading, blurb and helpful links on the left
 * (sticky on desktop), the shared FaqAccordion on the right.
 */
export function FaqTopic({
  id,
  number,
  title,
  blurb,
  items,
  links = [],
  defaultOpen,
}: {
  id: string;
  number: number;
  title: string;
  blurb: string;
  items: FaqItem[];
  links?: FaqLink[];
  defaultOpen?: string;
}) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
      <Reveal className="lg:sticky lg:top-28 lg:self-start">
        <span className="font-display text-sm font-extrabold text-red">{String(number).padStart(2, "0")}</span>
        <h2 id={headingId} className="display mt-4 text-[clamp(36px,4vw,54px)] text-ink">
          {title}
        </h2>
        <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-muted">{blurb}</p>
        {links.length > 0 && (
          <ul className="mt-7 space-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group inline-flex items-center gap-2 text-[15px] font-bold text-red transition-colors hover:text-ink"
                >
                  {link.label}
                  <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
      <Reveal delay={100}>
        <FaqAccordion items={items} defaultOpen={defaultOpen} />
      </Reveal>
    </section>
  );
}
