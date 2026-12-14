import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookingRequest } from "@/components/booking/BookingRequest";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { FactsStrip } from "@/components/showdown/FactsStrip";
import { SnowDots } from "@/components/showdown/Festive";
import { ShowScene } from "@/components/showdown/ShowViews";
import { JsonLd } from "@/components/site/JsonLd";
import { Arrow } from "@/components/ui/Arrow";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { Section } from "@/components/ui/Section";
import { Fact } from "@/components/ui/Todo";
import type { booking } from "@/content/booking";
import { newGames } from "@/content/new-games";
import type { Occasion, OccasionDetail, OccasionVisual } from "@/content/occasions";
import { site } from "@/content/site";
import { INTEREST_PREFIX } from "@/lib/enquiries";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/structured-data";
import { CopyText } from "./CopyText";
import { Icon, Tick, type IconName } from "./icons";
import { OccasionCards } from "./OccasionCards";

/**
 * One occasion landing page (content/occasions.ts), top to bottom.
 *
 * Bookable pages (Holiday Showdown, review fixes 2026-11-21): hero → the
 * facts strip + ideas → the instant quote (#book), high on the page → on the
 * day → FAQ + other occasions → closing band. Length, size and the call are
 * stated once, in the strip; the booking rules once, in the quote.
 *
 * Interest pages: hero → at a glance + ideas → on the day → which game fits →
 * planning details → register interest (#register) → FAQ + other occasions →
 * closing band.
 */
export function OccasionPage({ occasion }: { occasion: Occasion }) {
  const bookable = occasion.status === "bookable";
  return (
    <>
      <JsonLd data={faqJsonLd(occasion.faq)} />
      <JsonLd data={breadcrumbJsonLd(occasion.name, `/${occasion.slug}`)} />
      <Hero occasion={occasion} />
      <GlanceAndIdeas occasion={occasion} />
      {bookable ? (
        <>
          <Action occasion={occasion} />
          <OnTheDay occasion={occasion} />
        </>
      ) : (
        <>
          <OnTheDay occasion={occasion} />
          <GamesFit occasion={occasion} />
          <Details occasion={occasion} />
          <Action occasion={occasion} />
        </>
      )}
      <Questions occasion={occasion} />
      {/* Bookable pages: the quote is high on the page and the FAQ ends with its button, so no closing band repeats it. */}
      {!bookable && (
      <CtaBand
        eyebrow={<CopyText copy={occasion.closing.eyebrow} />}
        title={<TwoLine title={occasion.closing.title} />}
        lede={<CopyText copy={occasion.closing.lede} />}
        primary={occasion.closing.primary}
        secondary={occasion.closing.secondary}
      />
      )}
    </>
  );
}

/** Landing pages run a little tighter than the rest of the site (sections md:py-24 instead of md:py-32). */
const TIGHT = "py-14! md:py-24!";
const TIGHT_BOTTOM = "pb-14! md:pb-24!";

/* ------------------------------------------------------------------ */

/** Brand headline: first line, a break, then the accent line in <em>. */
function TwoLine({ title, breakClassName = "" }: { title: [string, string]; breakClassName?: string }) {
  return (
    <>
      <KeepHyphens text={title[0]} />
      <br className={breakClassName} />{" "}
      <em>
        <KeepHyphens text={title[1]} />
      </em>
    </>
  );
}

/** Keeps hyphenated words whole ("end-of-year" never breaks as "end- / of-year" in a big headline). */
function KeepHyphens({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\S+-\S+)/).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Section header: intro on the left, lede on the right on wide screens (as on /holiday-showdown). */
function SplitIntro({ eyebrow, title, lede }: { eyebrow: string; title: [string, string]; lede: ReactNode }) {
  return (
    <Reveal className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
      <SectionIntro size="md" eyebrow={eyebrow} title={<TwoLine title={title} />} />
      <p className="max-w-xl text-lg leading-relaxed text-muted lg:pb-2">{lede}</p>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

function Hero({ occasion }: { occasion: Occasion }) {
  const { hero } = occasion;
  const bookable = occasion.status === "bookable";
  return (
    <PageHero
      size="md"
      eyebrow={hero.eyebrow}
      title={<TwoLine title={hero.title} breakClassName="max-sm:hidden" />}
      lede={
        <p>
          <CopyText copy={hero.lede} />
        </p>
      }
      actions={
        <>
          <ButtonLink href={hero.primary.href} variant="light" size="lg">
            {hero.primary.label}
          </ButtonLink>
          <ButtonLink href={hero.secondary.href} variant="outline-light" size="lg">
            {hero.secondary.label}
          </ButtonLink>
          {hero.note && (
            <p className="basis-full text-[15px] font-medium leading-snug text-white/85 sm:mt-2">
              <CopyText copy={hero.note} />
            </p>
          )}
        </>
      }
      aside={<HeroVisual visual={hero.visual} />}
    >
      {bookable && <SnowDots />}
      {/* Room under the hero for the strip that overlaps its bottom edge. */}
      <div aria-hidden="true" className="h-10 lg:h-12" />
    </PageHero>
  );
}

function HeroVisual({ visual }: { visual: OccasionVisual }) {
  if (visual.kind === "showdown") {
    // On a phone the scene would sit below the fold, and the strip and quote matter more there.
    return <ShowScene scene={visual.scene} className="mx-auto hidden w-full max-w-[600px] pb-4 sm:block lg:mr-0 lg:pb-0" />;
  }

  const overlay = newGames[visual.overlay];
  return (
    <div className="relative mx-auto w-full max-w-[580px] pb-12 lg:mr-0 lg:pb-6">
      {visual.main.type === "game" ? (
        <ScreenFrame screen={newGames[visual.main.id].screen} sizes="(min-width: 1024px) 560px, 92vw" priority />
      ) : (
        <div className="rounded-[28px] bg-white p-2 shadow-[0_40px_80px_-36px_rgba(120,24,36,.55)]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
            <Image
              src={visual.main.src}
              alt={visual.main.alt}
              fill
              sizes="(min-width: 1024px) 540px, 92vw"
              className="object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      )}
      <ScreenFrame
        screen={overlay.screen}
        sizes="(min-width: 1024px) 290px, 50vw"
        className="absolute -bottom-2 -left-2 w-[56%] -rotate-[4deg] sm:-left-6 sm:w-[48%] lg:-bottom-8 lg:-left-12"
      />
      <p className="absolute -top-4 right-4 flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-[14px] font-bold leading-none text-ink shadow-[0_18px_40px_-20px_rgba(39,36,33,.45)] ring-1 ring-line/70">
        <i aria-hidden="true" className="block size-2 rounded-full bg-red motion-safe:animate-pulse" />
        {visual.badge}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** The strip overlapping the hero, then the ideas (the search intent, answered). */
function GlanceAndIdeas({ occasion }: { occasion: Occasion }) {
  const { ideas } = occasion;
  return (
    // Pulled up under the hero's rounded corners so the glow fills them (as on /holiday-showdown).
    <Section tone="glow" className={`-mt-9 flow-root pt-0! ${TIGHT_BOTTOM}`}>
      {occasion.status === "bookable" || !occasion.glance ? (
        <FactsStrip className="relative z-10 -mt-8 lg:-mt-10" />
      ) : (
        <GlanceStrip items={occasion.glance} title={`${occasion.name} at a glance`} className="relative z-10 -mt-8 lg:-mt-10" />
      )}

      <div id={ideas.id} className="mt-12 md:mt-24">
        <SplitIntro eyebrow={ideas.eyebrow} title={ideas.title} lede={<CopyText copy={ideas.lede} />} />
        <div
          role="region"
          aria-label={ideas.eyebrow}
          tabIndex={0}
          className="-mx-5 mt-8 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:overflow-visible sm:px-0 sm:pb-0 md:mt-14 [&::-webkit-scrollbar]:hidden"
        >
        <ol className="flex gap-3 sm:grid sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {ideas.items.map((item, i) => (
            <li key={item.title} className="w-[80%] shrink-0 snap-start sm:w-auto">
              <Reveal delay={i * 80} className="h-full">
                <article
                  className={`flex h-full flex-col rounded-[28px] p-6 sm:p-7 ${
                    item.highlight ? "bg-white shadow-[0_36px_80px_-46px_rgba(241,61,85,.6)] ring-2 ring-red/70" : "bg-white/75 ring-1 ring-line/70"
                  }`}
                >
                  <h3 className="flex items-baseline gap-3 font-display text-[21px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[22px]">
                    <span className="font-display text-sm font-extrabold text-red">{String(i + 1).padStart(2, "0")}</span>
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[16px] leading-relaxed text-muted sm:mt-3">
                    <CopyText copy={item.body} />
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
        </div>
        <p aria-hidden="true" className="mt-2 text-[15px] font-semibold text-muted sm:hidden">
          Swipe to compare &rarr;
        </p>
        {ideas.footnote && (
          <Reveal className="mt-6">
            <p className="text-[16px] font-medium text-ink/80">
              <CopyText copy={ideas.footnote} />
            </p>
          </Reveal>
        )}
      </div>
    </Section>
  );
}

/** A white strip of the facts a buyer checks first (the interest pages' version of FactsStrip). */
function GlanceStrip({ items, title, className = "" }: { items: OccasionDetail[]; title: string; className?: string }) {
  const cols = items.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  return (
    <div
      className={`rounded-[28px] bg-white p-2 shadow-[0_40px_80px_-46px_rgba(140,30,40,.45),0_2px_8px_rgba(39,36,33,.05)] ring-1 ring-line/70 ${className}`}
    >
      <h2 className="sr-only">{title}</h2>
      <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line/60 ${cols}`}>
        {items.map((item, i) => (
          <div
            key={item.label}
            className={`flex flex-col bg-white px-5 py-5 lg:px-6 ${items.length % 2 === 1 && i === items.length - 1 ? "max-lg:col-span-2" : ""}`}
          >
            <dt className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
              <Icon name={item.icon} className="size-[18px] shrink-0 text-red" />
              {item.label}
            </dt>
            <dd className="mt-2.5 font-display text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink">
              <CopyText copy={item.value} />
            </dd>
            {item.detail && (
              <dd className="mt-0.5 text-[15px] leading-snug text-muted">
                <CopyText copy={item.detail} />
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const roleIcons: IconName[] = ["host", "phone", "video"];

function OnTheDay({ occasion }: { occasion: Occasion }) {
  const { day } = occasion;
  return (
    <Section tone="ivory" id="on-the-day" className={TIGHT}>
      <SplitIntro eyebrow={day.eyebrow} title={day.title} lede={<CopyText copy={day.lede} />} />
      <div className={`mt-10 grid gap-10 md:mt-14 lg:gap-14 ${day.roles ? "lg:grid-cols-[1.2fr_.8fr]" : ""}`}>
        <Reveal>
          <ol
            className={`relative space-y-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-line sm:space-y-7 ${
              day.roles ? "" : "lg:columns-2 lg:gap-14 lg:space-y-0 lg:before:hidden [&>li]:lg:mb-8 [&>li]:lg:break-inside-avoid"
            }`}
          >
            {day.steps.map((step) => (
              <li key={step.title} className="relative pl-12">
                <span aria-hidden="true" className="absolute left-0 top-1 grid size-[23px] place-items-center rounded-full bg-white ring-1 ring-line">
                  <i className="block size-2.5 rounded-full bg-red" />
                </span>
                <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-red">{step.when}</p>
                <h3 className="mt-1.5 font-display text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">{step.title}</h3>
                <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-muted">
                  <CopyText copy={step.body} />
                </p>
              </li>
            ))}
          </ol>
        </Reveal>
        {day.roles && (
        <div className="grid content-start gap-4">
          {day.roles.map((role, i) => (
            <Reveal key={role.title} delay={i * 90}>
              <article className="flex gap-5 rounded-[28px] bg-white p-6 ring-1 ring-line/70 sm:p-7">
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-red">
                  <Icon name={roleIcons[i] ?? "spark"} />
                </span>
                <div>
                  <h3 className="font-display text-[19px] font-bold leading-snug tracking-[-0.02em] text-ink">{role.title}</h3>
                  <p className="mt-1.5 text-[16px] leading-relaxed text-muted">
                    <CopyText copy={role.body} />
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        )}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */

/** Interest pages: the two new games (in development), and what's bookable meanwhile. */
function GamesFit({ occasion }: { occasion: Occasion }) {
  const { fit } = occasion;
  if (!fit) return null;
  return (
    <Section tone="white" className={TIGHT}>
      <SplitIntro eyebrow={fit.eyebrow} title={fit.title} lede={<CopyText copy={fit.lede} />} />
      <ul className="mt-12 grid gap-6 md:mt-14 lg:grid-cols-2">
        {fit.games?.map((entry, i) => {
          const game = newGames[entry.id];
          return (
            <li key={entry.id}>
              <Reveal delay={i * 100} className="h-full">
                <article className="flex h-full flex-col rounded-[36px] bg-cream p-3 ring-1 ring-line/70 sm:p-4">
                  <ScreenFrame screen={game.screen} sizes="(min-width: 1024px) 560px, 92vw" />
                  <div className="flex flex-1 flex-col px-3 pb-4 pt-6 sm:px-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-muted ring-1 ring-line">
                        In development
                      </span>
                      <span className="text-[14px] font-semibold text-muted">{game.kind}</span>
                    </div>
                    <h3 className="mt-4 font-display text-[clamp(28px,2.6vw,36px)] font-bold leading-[1.05] tracking-[-0.035em] text-ink">
                      <Fact fact={game.name} />
                    </h3>
                    <p className="mt-3 text-[16px] leading-relaxed text-muted">{game.pitch}</p>
                    <p className="mt-5 flex gap-3 border-t border-line pt-5 text-[16px] font-medium leading-relaxed text-ink">
                      <Tick />
                      <span>
                        <CopyText copy={entry.fit} />
                      </span>
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
      {fit.meanwhile && (
        <Reveal className="mt-6">
          <div className="flex flex-col gap-6 rounded-[28px] bg-sand p-7 ring-1 ring-peach/60 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-display text-[22px] font-bold leading-snug tracking-[-0.02em] text-ink">{fit.meanwhile.title}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-muted">
                <CopyText copy={fit.meanwhile.body} />
              </p>
            </div>
            <ButtonLink href={fit.meanwhile.cta.href} variant="outline" size="lg" className="w-fit shrink-0">
              {fit.meanwhile.cta.label}
            </ButtonLink>
          </div>
        </Reveal>
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */

function Details({ occasion }: { occasion: Occasion }) {
  const { details } = occasion;
  if (!details) return null;
  return (
    <Section tone="cream" id="details" className={TIGHT}>
      <SplitIntro eyebrow={details.eyebrow} title={details.title} lede={<CopyText copy={details.lede} />} />
      <ul className="mt-12 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
        {details.items.map((item, i) => (
          <li key={item.label}>
            <Reveal delay={(i % 3) * 80} className="h-full">
              <article className="flex h-full flex-col rounded-[28px] bg-white p-7 ring-1 ring-line/70">
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-sand text-red">
                  <Icon name={item.icon} />
                </span>
                <h3 className="mt-6 text-[13px] font-bold uppercase tracking-[0.12em] text-muted">{item.label}</h3>
                <p className="mt-2 font-display text-[24px] font-bold leading-[1.12] tracking-[-0.03em] text-ink">
                  <CopyText copy={item.value} />
                </p>
                {item.detail && (
                  <p className="mt-3 text-[16px] leading-relaxed text-muted">
                    <CopyText copy={item.detail} />
                  </p>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ------------------------------------------------------------------ */

/** The one action: the instant quote (#book) on bookable pages, register interest (#register) on the rest. */
function Action({ occasion }: { occasion: Occasion }) {
  const { action } = occasion;
  const bookable = occasion.status === "bookable";
  return (
    <Section tone="sand" className={TIGHT}>
      <div className="grid gap-9 lg:grid-cols-[.82fr_1.18fr] lg:gap-14 xl:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionIntro
              size="md"
              eyebrow={action.eyebrow}
              title={<TwoLine title={action.title} />}
              lede={bookable ? undefined : <CopyText copy={action.lede} />}
            />
            {bookable && <h3 className="mt-7 font-display text-[20px] font-bold tracking-[-0.02em] text-ink sm:mt-9">What&apos;s included</h3>}
            <ul className={`${bookable ? "mt-4 space-y-2.5 sm:space-y-3.5" : "mt-9 space-y-3.5"}`}>
              {action.points.map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-[16px] font-medium leading-snug text-ink">
                  <Tick />
                  <span>
                    <CopyText copy={point} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[16px] leading-relaxed text-muted">
              Rather talk it through first? Email{" "}
              <a
                href={`mailto:${site.email}`}
                className="whitespace-nowrap font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red"
              >
                {site.email}
              </a>
              .
            </p>
          </Reveal>
        </div>
        <div
          id={bookable ? "book" : "register"}
          // The quote moves focus itself on "#book" links; the enquiry form needs to be focusable to take it.
          tabIndex={bookable ? undefined : -1}
          className="min-w-0 scroll-mt-20 rounded-[28px] bg-white p-5 focus-visible:outline-none shadow-[0_44px_100px_-54px_rgba(140,30,40,.55)] ring-1 ring-line/70 sm:p-9 lg:rounded-[36px] lg:p-10"
        >
          {bookable ? (
            <BookingRequest source={`/${occasion.slug}` as (typeof booking.sources)[number]} />
          ) : (
            <EnquiryForm
              preset={{
                type: "enquiry",
                mode: "enquiry",
                experience: `${INTEREST_PREFIX}${occasion.interest ?? occasion.category}`,
                source: "interest",
                teamSize: "",
              }}
              source={`/${occasion.slug}`}
            />
          )}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */

/** Under the FAQ: the quote (bookable pages, as their closing call to action) and the full FAQ. */
function FaqActions({ occasion }: { occasion: Occasion }) {
  return (
    <>
      {occasion.status === "bookable" && (
        <ButtonLink href={occasion.closing.primary.href} variant="coral">
          {occasion.closing.primary.label}
        </ButtonLink>
      )}
      <ButtonLink href="/faq" variant="outline">
        All FAQs
      </ButtonLink>
    </>
  );
}

function Questions({ occasion }: { occasion: Occasion }) {
  return (
    <Section tone="ivory" className={TIGHT}>
      <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <SectionIntro size="md" eyebrow="Good to know" title={<TwoLine title={occasion.faqTitle} />} />
          <div className="mt-8 hidden flex-wrap gap-3 lg:flex">
            <FaqActions occasion={occasion} />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <FaqAccordion items={occasion.faq} />
          <div className="mt-6 flex flex-wrap gap-3 lg:hidden">
            <FaqActions occasion={occasion} />
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-12 hidden sm:block md:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="display text-[clamp(30px,3.2vw,44px)] text-ink">Planning something else?</h2>
          <Link href="/experiences" className="group inline-flex items-center gap-2 text-[15px] font-bold text-red hover:text-ink">
            All experiences
            <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-8">
          <OccasionCards exclude={occasion.slug} className="sm:grid-cols-2 xl:grid-cols-4" compactOnPhones />
        </div>
      </Reveal>
    </Section>
  );
}
