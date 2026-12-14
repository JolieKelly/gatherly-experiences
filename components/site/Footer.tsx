import Link from "next/link";
import { footerNav, site, type NavItem } from "@/content/site";
import { Wordmark } from "@/components/ui/brand";

/** V3: a light, warm footer (no black blocks anywhere on the site). */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-line/70 bg-sand text-ink">
      <div className="wrap grid grid-cols-1 gap-x-6 gap-y-10 py-12 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-12 sm:py-16 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Wordmark className="text-[32px]" />
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted sm:mt-4">{site.tagline}</p>
        </div>

        {footerNav.map((col) => (
          <nav key={col.heading} aria-label={col.heading} className="md:pl-6">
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

        <div className="min-w-0 md:pl-6">
          <p className="eyebrow mb-4 text-red">Get in touch</p>
          <ul className="space-y-2.5 sm:space-y-3">
            <li>
              <Link
                href="/contact?type=enquiry"
                className="text-[15px] text-ink/80 transition-colors hover:text-red"
              >
                Contact
              </Link>
            </li>
          </ul>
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
