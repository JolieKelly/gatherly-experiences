import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { ButtonLink } from "@/components/ui/Button";
import { Chip, SectionIntro } from "@/components/ui/brand";
import { BOOK_SHOWDOWN_HREF, DEMO_HREF } from "@/components/ui/cards";
import { CategoryVisual } from "@/components/ui/CategoryVisual";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Rings } from "@/components/ui/Rings";
import { Section } from "@/components/ui/Section";
import { Fact } from "@/components/ui/Todo";
import { CategoryLink } from "@/components/experiences/CategoryLink";
import { ConceptCard } from "@/components/experiences/ConceptCard";
import { OccasionGuideLinks } from "@/components/occasions/OccasionCards";
import { BadgeCount, HeroFrame } from "@/components/experiences/HeroFrame";
import { SHOWDOWN_HREF, interestHref } from "@/components/experiences/links";
import { categories, experienceCategories, getCategory, type Category } from "@/content/categories";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata(props: PageProps<"/experiences/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const category = getCategory(slug);
  if (!category) return {};
  const available = category.products.includes(hs.slug);
  return {
    title: category.title,
    description: available
      ? `${category.pitch} Book ${hs.name}: ${hs.price.display}.`
      : `${category.pitch} Coming to Gatherly for remote teams. Register your interest.`,
    alternates: { canonical: `/experiences/${category.slug}` },
  };
}

/**
 * The slug is URL data, so it's read inside <Suspense>: the shared App Shell
 * (the fallback) stays instant on navigation, and every listed category is
 * still fully prerendered by generateStaticParams.
 */
export default function CategoryPage(props: PageProps<"/experiences/[slug]">) {
  return (
    <Suspense fallback={<CategoryFallback />}>
      <CategoryContent params={props.params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Pick<PageProps<"/experiences/[slug]">, "params">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const hasShowdown = category.products.includes(hs.slug);
  const others = experienceCategories.filter((c) => c.slug !== category.slug);

  return (
    <>
      <Hero category={category} hasShowdown={hasShowdown} />

      {hasShowdown && (
        <Section tone="ivory">
          <Reveal>
            <SectionIntro
              eyebrow="Bookable today"
              title={
                <>
                  One game show.
                  <br />
                  <em>All the cheer.</em>
                </>
              }
              className="mb-12 md:mb-14"
            />
          </Reveal>
          <Reveal>
            <HolidayShowdownCard />
          </Reveal>
        </Section>
      )}

      {!hasShowdown && <Ideas category={category} />}

      <Section tone="cream">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <h2 className="display text-[clamp(32px,3.6vw,48px)] text-ink">Other categories</h2>
            <Link href="/experiences" className="group inline-flex items-center gap-2 text-[15px] font-bold text-red hover:text-ink">
              All experiences
              <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((c, i) => (
            <li key={c.slug}>
              <Reveal delay={(i % 3) * 70} className="h-full">
                <CategoryLink category={c} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {hasShowdown ? (
        <CtaBand
          eyebrow="Booking now"
          title={
            <>
              Ready to plan
              <br />
              <em>the team party?</em>
            </>
          }
          lede={`Book ${hs.name} for your team, or tell us about another holiday you'd like to celebrate.`}
          primary={{ href: BOOK_SHOWDOWN_HREF, label: `Book ${hs.name}` }}
          secondary={{ href: interestHref(category.slug), label: "Ask about other holidays" }}
        />
      ) : (
        <CtaBand
          eyebrow="Register interest"
          title={
            <>
              Want this for
              <br />
              <em>your team?</em>
            </>
          }
          lede="Tell us which ideas your team would love. We'll let you know as soon as they're ready to book."
          primary={{ href: interestHref(category.slug), label: "Register interest" }}
          secondary={{ href: SHOWDOWN_HREF, label: `See ${hs.name}` }}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function Hero({ category, hasShowdown }: { category: Category; hasShowdown: boolean }) {
  const bannerCategory =
    category.slug === "holiday-celebrations"
      ? {
          ...category,
          image: {
            src: "/images/photos/holiday-celebrations.jpeg",
            alt: "Coworkers in Santa hats celebrating around a table during a virtual holiday showdown",
          },
        }
      : category;

  return (
    <PageHero
      eyebrow={
        category.slug === "holiday-celebrations" ? undefined : (
          <>
            <Link href="/experiences" className="underline-offset-4 hover:text-white hover:underline">
              Experiences
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            Category {category.number}
          </>
        )
      }
      title={category.title}
      lede={
        <>
          <p>{category.pitch}</p>
          <p className="mt-4 text-[17px] text-white/80">{category.description}</p>
        </>
      }
      actions={
        hasShowdown ? (
          <ButtonLink href={BOOK_SHOWDOWN_HREF} variant="light" size="lg">
            Book {hs.name}
          </ButtonLink>
        ) : (
          <>
            <ButtonLink href={interestHref(category.slug)} variant="light" size="lg">
              Register interest
            </ButtonLink>
            <ButtonLink href="#ideas" variant="outline-light" size="lg">
              See the ideas
            </ButtonLink>
          </>
        )
      }
      aside={
        category.slug === "holiday-celebrations" ? (
          <CategoryVisual
            category={bannerCategory}
            sizes="(min-width: 1024px) 560px, 92vw"
            className="aspect-[4/3] rounded-[24px]"
            eager
          />
        ) : (
          <HeroFrame
            className="lg:ml-4"
            badge={
              <>
                <BadgeCount>{category.concepts.length}</BadgeCount>
                <span>ideas in development</span>
              </>
            }
          >
            <CategoryVisual
              category={category}
              sizes="(min-width: 1024px) 560px, 92vw"
              className="aspect-[4/3] rounded-[24px]"
              eager
            />
          </HeroFrame>
        )
      }
    />
  );
}

/* ------------------------------------------------------------------ */

function Ideas({ category }: { category: Category }) {
  return (
    <Section tone="ivory" id="ideas">
      <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-32">
            <SectionIntro
              eyebrow="In development"
              title={
                <>
                  Ideas we&apos;re
                  <br />
                  <em>working on.</em>
                </>
              }
              lede="None of these are bookable yet. Tell us which ones your team would love and we'll let you know when they're ready."
            />
            <ButtonLink
              href={interestHref(category.slug)}
              variant="coral"
              size="lg"
              className="mt-9"
            >
              Register interest
            </ButtonLink>
            <OccasionGuideLinks category={category.slug} className="mt-10 border-t border-line pt-7" />
          </div>
        </Reveal>

        <ol aria-label={`${category.title} ideas`} className="grid gap-4">
          {category.concepts.map((concept, i) => (
            <li key={concept.name.text}>
              <Reveal delay={i * 60} className="h-full">
                <ConceptCard concept={concept} index={i} />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

function HolidayShowdownCard() {
  return (
    <article className="overflow-hidden rounded-[36px] bg-white ring-1 ring-line/70 shadow-[0_40px_90px_-50px_rgba(241,61,85,.45)] lg:grid lg:grid-cols-[1fr_1.05fr]">
      <div className="relative flex items-center justify-center bg-cream px-5 py-10 sm:px-8 lg:px-10">
        <div className="relative w-full max-w-[620px] pb-12 pr-8 sm:pb-14 sm:pr-10">
          <div className="overflow-hidden rounded-[22px] border-[7px] border-ink bg-ink shadow-[0_30px_70px_-38px_rgba(39,36,33,.6)]">
            <Image
              src="/images/photos/holiday-showdown-game-screen.png"
              alt="Holiday Showdown's festive Guess That Tune game screen"
              width={1379}
              height={768}
              sizes="(min-width: 1024px) 48vw, 92vw"
              className="block h-auto w-full"
            />
          </div>
          <div className="absolute bottom-0 right-0 w-[29%] min-w-[104px] max-w-[180px] overflow-hidden rounded-[30px] border-[5px] border-ink bg-ink p-1 shadow-[0_20px_40px_-16px_rgba(39,36,33,.55)]">
            <Image
              src="/images/photos/holiday-showdown-phone-screen.jpeg"
              alt="A player’s phone showing a correct answer in Holiday Showdown"
              width={768}
              height={1363}
              sizes="(min-width: 1024px) 180px, 29vw"
              className="block h-auto w-full rounded-[24px]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col p-8 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone="live">Live</Chip>
          <span className="text-sm font-semibold text-ink">
            <Fact fact={hs.bookingWindow} />
          </span>
        </div>
        <h3 className="mt-6 font-display text-[clamp(38px,4.2vw,56px)] font-bold leading-[0.98] tracking-[-0.04em] text-ink">
          {hs.name}
        </h3>
        <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-muted sm:text-[17px]">
          <p>
            Get ready for the ultimate holiday game showdown! Compete through <strong>6 exciting rounds</strong> featuring
            trivia, music, festive challenges, and more. From Holiday Brain Freeze to Decode the Decor, Guess That Tune,
            Picture Perfect, Festive Feud, and the Final Countdown (featuring 3 final challenges), there&apos;s something for
            everyone!
          </p>
          <p>
            Keep the competition alive with live leaderboards throughout the event, and find out who takes home the win
            when the final winners are announced!
          </p>
          <p>
            <strong>No downloads needed!</strong> Simply scan the QR code and submit your answers right from your phone.
            Let the games begin!
          </p>
        </div>

        <dl className="mt-8 grid gap-5 border-t border-line pt-7 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Price</dt>
            <dd className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink">
              ${hs.price.amount} <span className="whitespace-nowrap text-sm font-semibold text-muted">CAD / person</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Format</dt>
            <dd className="mt-1.5 text-[16px] font-semibold text-ink">{hs.rounds.length} rounds</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Length</dt>
            <dd className="mt-1.5 text-[16px] font-semibold text-ink">
              <Fact fact={hs.facts.duration} />
            </dd>
          </div>
        </dl>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={BOOK_SHOWDOWN_HREF} variant="coral" size="lg">
            Book {hs.name}
          </ButtonLink>
          <ButtonLink href={DEMO_HREF} variant="outline" size="lg">
            Watch a demo
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */

/** App Shell shown while a category streams in: the same coral hero, with placeholder blocks. */
function CategoryFallback() {
  const block = "rounded-full bg-white/25 motion-safe:animate-pulse";
  return (
    <section aria-busy="true" className="bg-hero relative overflow-hidden rounded-b-[36px] text-white">
      <Rings />
      <div className="wrap relative z-10 grid gap-12 pb-20 pt-16 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pb-24 lg:pt-24">
        <div>
          <span className="sr-only">Loading category</span>
          <div className={`h-3 w-44 ${block}`} />
          <div className={`mt-8 h-16 w-4/5 ${block}`} />
          <div className={`mt-4 h-16 w-3/5 ${block}`} />
          <div className={`mt-8 h-5 w-full max-w-md ${block}`} />
          <div className={`mt-3 h-5 w-2/3 max-w-sm ${block}`} />
          <div className={`mt-10 h-14 w-52 ${block}`} />
        </div>
        <div className="aspect-[4/3] rounded-[32px] bg-white/20 motion-safe:animate-pulse lg:ml-4" />
      </div>
    </section>
  );
}
