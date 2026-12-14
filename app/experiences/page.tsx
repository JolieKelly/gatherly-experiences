import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { ButtonLink } from "@/components/ui/Button";
import { Chip, SectionIntro } from "@/components/ui/brand";
import { BOOK_SHOWDOWN_HREF, CategoryCard } from "@/components/ui/cards";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CategoryLink } from "@/components/experiences/CategoryLink";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { experienceCategories } from "@/content/categories";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

export const metadata: Metadata = {
  title: "Virtual team experiences",
  description: `Hosted virtual game shows for remote and hybrid teams. ${hs.name} is booking now at ${hs.price.display}, with more experiences in development.`,
  alternates: { canonical: "/experiences" },
};

export default function ExperiencesPage() {
  return (
    <>
      <PageHero
        eyebrow="Experiences for remote and hybrid teams"
        title={
          <>
            Choose your
            <br />
            <em>kind of together.</em>
          </>
        }
        lede={
          <>
            <p>
              Hosted game shows and team experiences that turn another video call into something people look
              forward to. {hs.name} is booking now, with more on the way.
            </p>
            <p className="mt-4 text-[17px] text-white/80">Planning for friends or family instead? You&apos;re very welcome too.</p>
          </>
        }
        actions={
          <>
            <ButtonLink href={SHOWDOWN_HREF} variant="light" size="lg">
              See {hs.name}
            </ButtonLink>
            <ButtonLink href="#categories" variant="outline-light" size="lg">
              Browse categories
            </ButtonLink>
          </>
        }
      />

      <TwoWays />

      <Categories />

      <CtaBand
        eyebrow="Not sure where to start?"
        title={
          <>
            Tell us about
            <br />
            <em>your team.</em>
          </>
        }
        lede="Share your date, your group and what you're celebrating. We'll suggest what fits, or let you know when it's ready."
        primary={{ href: "/contact", label: "Plan your event" }}
        secondary={{ href: BOOK_SHOWDOWN_HREF, label: `Book ${hs.name}` }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */

const ways = [
  {
    key: "hosted",
    title: "Virtual hosted",
    chip: <Chip tone="live">Available now</Chip>,
    body: "One of our expert hosts leads your group so everyone can relax, join in and connect.",
    image: {
      src: "/images/photos/hosted.jpg",
      alt: "A team cheering from beanbag chairs while a presenter leads them over a video call",
    },
    links: [{ href: "#categories", label: "Choose a category" }],
  },
  {
    key: "self-hosted",
    title: "Virtual self-hosted",
    chip: <Chip>Coming soon</Chip>,
    body: "Everything you need to run the fun yourself, whenever it works for your group.",
    image: {
      src: "/images/photos/self-hosted.jpg",
      alt: "Coworkers high-fiving and cheering around a laptop",
    },
    links: [],
  },
];

function TwoWays() {
  return (
    <Section tone="ivory">
      <Reveal>
        <SectionIntro
          eyebrow="Two ways to gather"
          title={
            <>
              Hosted now.
              <br />
              <em>Self-hosted soon.</em>
            </>
          }
          className="mb-12 md:mb-14"
        />
      </Reveal>
      <div className="grid gap-6 lg:grid-cols-2">
        {ways.map((way, i) => (
          <Reveal key={way.key} delay={i * 90} className="h-full">
            <article className="flex h-full flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-line/70">
              <div className="relative aspect-[3/2] w-full shrink-0">
                <Image src={way.image.src} alt={way.image.alt} fill sizes="(min-width: 1024px) 46vw, (min-width: 640px) 45vw, 92vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <div>{way.chip}</div>
                <h3 className="mt-5 font-display text-[28px] font-bold leading-tight tracking-tight text-ink">{way.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-muted">{way.body}</p>
                {way.links.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-7">
                    {way.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="group inline-flex items-center gap-2 text-[15px] font-bold text-red hover:text-ink"
                      >
                        {link.label}
                        <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Categories() {
  return (
    <Section tone="cream" id="categories">
      <Reveal>
        <SectionIntro
          eyebrow="Hosted experiences"
          title={
            <>
              {experienceCategories.length} ways to bring
              <br />
              <em>your team together.</em>
            </>
          }
          lede={`Holiday Celebrations is live with ${hs.name}. The rest are in development: explore the ideas and register interest in the ones your team would love.`}
          className="mb-12 md:mb-14"
        />
      </Reveal>
      {/* Phones: a compact list (six full cards would be ~4,000px of scrolling). */}
      <ul aria-label="Experience categories" className="grid gap-3 sm:hidden">
        {experienceCategories.map((category) => (
          <li key={category.slug}>
            <CategoryLink category={category} />
          </li>
        ))}
        <li>
          <SomethingElse />
        </li>
      </ul>
      <ul aria-label="Experience categories" className="grid gap-5 max-sm:hidden sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {experienceCategories.map((category, i) => (
          <li key={category.slug}>
            <Reveal delay={(i % 4) * 80} className="h-full">
              <CategoryCard category={category} sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" />
            </Reveal>
          </li>
        ))}
        <li className="lg:col-span-2 xl:col-span-1">
          <Reveal delay={240} className="h-full">
            <SomethingElse />
          </Reveal>
        </li>
      </ul>
    </Section>
  );
}

/** Light "not listed?" tile that closes the category grid. */
function SomethingElse() {
  return (
    <Link
      href="/contact?type=enquiry"
      className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[28px] bg-sand p-7 sm:min-h-[300px] ring-1 ring-peach/50 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(241,61,85,.45)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -right-16 -top-20 size-64 rounded-full border border-peach/70" />
        <span className="absolute -right-4 -top-6 size-36 rounded-full border border-peach/60" />
      </span>
      <span className="relative">
        <span className="block font-display text-[26px] font-bold leading-tight tracking-tight text-ink">Something else in mind?</span>
        <span className="mt-3 block max-w-sm text-[16px] leading-relaxed text-muted">
          Tell us what you&apos;re planning and we&apos;ll let you know what&apos;s possible.
        </span>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-red">
          Tell us about it
          <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
