import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { PageHero } from "@/components/ui/PageHero";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

export const metadata: Metadata = {
  title: "Page not found",
  description: "We couldn't find that page. Head back home, see Holiday Showdown or tell us what you're planning.",
};

const links = [
  { href: "/", label: "Home", body: "Start again from the beginning." },
  { href: SHOWDOWN_HREF, label: hs.name, body: `Our hosted holiday game show, ${hs.price.display}.` },
  { href: "/contact", label: "Contact", body: "Tell us what you're planning." },
];

export default function NotFound() {
  return (
    <div className="pb-16 md:pb-24">
      <PageHero
        eyebrow="Error 404"
        title={
          <>
            This page <em>left the party.</em>
          </>
        }
        lede="The link might be old or mistyped. Here are a few good places to pick things back up."
        aside={
          <nav
            aria-label="Helpful links"
            className="rounded-[28px] bg-white p-3 text-ink shadow-[0_44px_100px_-44px_rgba(120,20,30,.55)] sm:p-4 lg:rounded-[36px]"
          >
            <ul className="divide-y divide-line/70">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between gap-6 rounded-[20px] px-4 py-5 transition-colors duration-200 hover:bg-ivory sm:px-5 sm:py-6"
                  >
                    <span>
                      <span className="block font-display text-[21px] font-bold tracking-[-0.03em] text-ink">{link.label}</span>
                      <span className="mt-1 block text-[16px] leading-snug text-muted">{link.body}</span>
                    </span>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-red transition-colors duration-200 group-hover:bg-red group-hover:text-white">
                      <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        }
      />
    </div>
  );
}
