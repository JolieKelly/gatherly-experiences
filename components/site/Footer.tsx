import Link from "next/link";
import { occasions } from "@/content/occasions";
import { footerNav, site, type NavItem } from "@/content/site";
import { Swatches, Wordmark } from "@/components/ui/brand";

/**
 * The occasion landing pages, linked from every page. Built here (a server
 * component) rather than in content/site.ts, which the client-side Header
 * imports: that would ship every occasion's copy to the browser.
 */
const occasionColumn: { heading: string; links: NavItem[] } = {
  heading: "Plan by occasion",
  links: occasions.map((o) => ({ label: o.name, href: `/${o.slug}` })),
};

/** Footer columns: Experiences, Plan by occasion, Company. */
const columns = [footerNav[0], occasionColumn, ...footerNav.slice(1)];

/** V3: a light, warm footer (no black blocks anywhere on the site). */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-line/70 bg-sand text-ink">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:gap-x-8 sm:gap-y-12 sm:py-16 lg:grid-cols-[1.3fr_1fr_1.15fr_.75fr_1.1fr]">
        <div className="col-span-2 sm:col-span-1">
          <Wordmark className="text-[32px]" />
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted sm:mt-4">{site.tagline}</p>
          <Swatches className="mt-5 sm:mt-6" />
        </div>

        {columns.map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <p className="eyebrow mb-4 text-red">{col.heading}</p>
            <ul className="space-y-2.5 sm:space-y-3">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[15px] text-ink/80 transition-colors hover:text-red">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="min-w-0">
          <p className="eyebrow mb-4 text-red">Get in touch</p>
          <a href={`mailto:${site.email}`} className="break-all text-[15px] text-ink/80 underline-offset-4 hover:text-red hover:underline sm:break-normal">
            {site.email}
          </a>
          <Link
            href="/contact"
            className="mt-5 flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-red ring-1 ring-line transition-colors hover:bg-red hover:text-white"
          >
            Plan your event →
          </Link>
        </div>
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-line/70 py-6 text-xs text-muted sm:flex-row sm:justify-between">
        {/* Static on purpose: reading the clock during prerender breaks Cache Components. */}
        <span>&copy; 2026 {site.name}</span>
        <span>Virtual games and hosted experiences for remote and hybrid teams.</span>
      </div>
    </footer>
  );
}
