import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Fact, Todo } from "@/components/ui/Todo";
import { FactsStrip } from "@/components/showdown/FactsStrip";
import { SnowDots } from "@/components/showdown/Festive";
import { ShowScene, type SceneId } from "@/components/showdown/ShowViews";
import { BookingRequest } from "@/components/booking/BookingRequest";
import { OccasionGuideLinks } from "@/components/occasions/OccasionCards";
import { SampleRound } from "@/components/showdown/sample-round/SampleRound";
import { faqById, showdownClaims } from "@/content/faq";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";

/** Every "Book" button on this page goes to the quote and booking request below (#book). */
const BOOK_HERE = "#book";

/*
 * One story, top to bottom (review fixes, 2026-11-21):
 *   hero (the new show: stage + phone) → facts strip (length, size, call: said once)
 *   → the sample round → what your team sees (the same look, five moments, six rounds)
 *   → the questions buyers still have → what's included and the instant quote (#book).
 * The quote is the closing call to action, so this page has no separate
 * CtaBand (it would repeat the quote's own lede right under it).
 * Every number is stated once on the page. Claims that depend on the new show
 * are `toConfirm` (D1), so ?review highlights them.
 */

export const metadata: Metadata = {
  // 54 characters with the layout's " | Gatherly"; the description is 147. Confirmed facts only (meta can't be highlighted).
  title: `${hs.name}: virtual holiday game show`,
  description: `A live-hosted holiday game show for remote and hybrid teams, on your video call. Six rounds, one winning team. ${hs.price.display}.`,
  alternates: { canonical: `/${hs.slug}` },
};

/** The buyer questions this page doesn't already answer above (length, size, price and booking are in the strip and the quote). */
const pageFaq = [
  faqById("who-hosts"),
  { ...faqById("quiet"), answer: [showdownClaims.quiet] },
  faqById("not-christmas"),
  faqById("hybrid"),
  faqById("own-moment"),
];

export default function HolidayShowdownPage() {
  return (
    <>
      <Hero />
      <SampleRoundSection />
      <WhatYourTeamSees />
      <Questions />
      <Pricing />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Hero() {
  const [first, ...rest] = hs.name.split(" ");

  return (
    <PageHero
      eyebrow={
        <span className="inline-flex items-center gap-2.5">
          <i aria-hidden="true" className="block size-2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,.7)]" />
          <Fact fact={hs.bookingWindow} />
        </span>
      }
      title={
        <>
          {first} <em>{rest.join(" ")}</em>
        </>
      }
      lede={
        <>
          <p className="font-display text-[clamp(22px,2vw,27px)] font-semibold leading-snug tracking-[-0.025em] text-white">
            {hs.tagline}
          </p>
          <p className="mt-3 hidden text-lg leading-relaxed text-white/85 sm:block">{hs.pitch}</p>
          <p className="mt-6 flex items-end gap-3 text-white sm:mt-7">
            <span className="font-display text-[60px] font-extrabold leading-[0.8] tracking-[-0.06em]">${hs.price.amount}</span>
            <span className="pb-0.5 text-[15px] font-semibold leading-tight text-white/90">
              {hs.price.currency}
              <br />
              {hs.price.unit}
            </span>
          </p>
        </>
      }
      actions={
        <>
          <ButtonLink href={BOOK_HERE} variant="light" size="lg">
            Book {hs.name}
          </ButtonLink>
          <ButtonLink href="#sample-round" variant="outline-light" size="lg">
            Play a sample round
          </ButtonLink>
        </>
      }
      aside={<ShowScene scene="answer" className="mx-auto hidden w-full max-w-[620px] pb-4 sm:block lg:mr-0 lg:pb-0" />}
    >
      <SnowDots />
      {/* Room under the hero content for the facts strip that overlaps its bottom edge. */}
      <div aria-hidden="true" className="h-10 lg:h-12" />
    </PageHero>
  );
}

/* ------------------------------------------------------------------ */

function SampleRoundSection() {
  return (
    // Pulled up under the hero's rounded corners so the glow fills them; the
    // facts strip then overlaps the hero's bottom edge.
    <Section tone="glow" className="-mt-9 flow-root pt-0! pb-16! md:pb-24!">
      <FactsStrip className="relative z-10 -mt-8 lg:-mt-10" omit={["price"]} />

      {/* The anchor sits on the intro; on a phone the intro is short, so "Start the show" is in view on arrival. */}
      <div id="sample-round" className="mt-12 scroll-mt-20 md:mt-24">
        <SplitIntro
          eyebrow="Try before you book"
          title={
            <>
              Play a sample round. <em>Right here.</em>
            </>
          }
          lede="Real questions from the show, with the countdown and the big reveal. About two minutes."
        />
        <div className="mt-6 md:mt-12">
          <SampleRound />
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */

/** Section header: intro on the left, lede on the right on wide screens. */
function SplitIntro({ eyebrow, title, lede }: { eyebrow: string; title: ReactNode; lede: ReactNode }) {
  return (
    <Reveal className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
      <SectionIntro eyebrow={eyebrow} title={title} />
      <p className="max-w-xl text-[17px] leading-relaxed text-muted sm:text-lg lg:pb-2">{lede}</p>
    </Reveal>
  );
}

const D1_PICKS =
  "D1 (new show): design.md §2 and §5.2, a private pick first, then the team's picks as counts, never names. Depends on F1 (which app runs December).";
const D1_PRIVATE = "D1 (new show): design.md §9, misses stay private on phones; the stage never shows a 'wrong' state. Depends on F1.";
const D1_COUNT =
  "D1 (new show): design.md §3 #19, scores go dark for the finale, then the Countdown Count adds it up one team at a time. Depends on F1.";

/** The five moments of the show, in order: the same story the sample round tells, with the whole team. */
const moments: { scene: SceneId; title: string; body: ReactNode }[] = [
  { scene: "join", title: "Scan the code. You're in.", body: <Fact fact={hs.facts.devices} /> },
  {
    scene: "answer",
    title: "Pick alone, then back your team.",
    body: (
      <>
        <Todo note={D1_PICKS}>Everyone picks on their own phone first, then sees the team&apos;s picks as counts, never names.</Todo>{" "}
        <Fact fact={hs.facts.teamAnswer} />
      </>
    ),
  },
  {
    scene: "reveal",
    title: "Eyes on the big screen.",
    body: (
      <>
        Your host reveals every answer on the shared screen, and the points add up as you go.{" "}
        <Todo note={D1_PRIVATE}>Misses stay private on each phone.</Todo>
      </>
    ),
  },
  {
    scene: "finale",
    title: "The Final Countdown.",
    body: <Todo note={D1_COUNT}>Scores go dark for the finale, then the final standings add it up one team at a time, so nothing&apos;s settled until the end.</Todo>,
  },
  { scene: "champions", title: "Champions, crowned.", body: <Fact fact={hs.facts.names} /> },
];

function WhatYourTeamSees() {
  return (
    <Section tone="white" id="how-it-works" className="py-14! md:py-24!">
      <SplitIntro
        eyebrow="What your team sees"
        title={
          <>
            One stage. <em>Everyone playing.</em>
          </>
        }
        lede="Your host shares the stage on your call and runs every round. Here's the hour from your team's side."
      />

      {/* Phones: a swipeable row. lg and up: a grid. */}
      <Reveal className="mt-10 md:mt-12">
        <div
          role="region"
          aria-label="Moments from the show"
          tabIndex={0}
          className="-mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          <ol className="flex gap-4 lg:grid lg:grid-cols-6 lg:gap-x-6 lg:gap-y-12">
            {moments.map((m, i) => (
              <li
                key={m.scene}
                className={`w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}
              >
                <ShowScene scene={m.scene} className={i < 3 ? "" : "lg:mx-auto lg:max-w-[460px]"} />
                <div className={`mt-4 px-1 ${i < 3 ? "" : "lg:mx-auto lg:max-w-[460px]"}`}>
                  <h3 className="flex items-baseline gap-3 font-display text-[20px] font-bold leading-tight tracking-[-0.03em] text-ink">
                    <span className="text-sm font-extrabold text-red">{String(i + 1).padStart(2, "0")}</span>
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-[16px] leading-relaxed text-muted">{m.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p aria-hidden="true" className="mt-3 text-[15px] font-semibold text-muted lg:hidden">
          Swipe for the whole hour &rarr;
        </p>
      </Reveal>

      <Reveal className="mt-10 md:mt-16">
        <h3 className="font-display text-[clamp(24px,2.4vw,30px)] font-bold tracking-[-0.03em] text-ink">
          {hs.rounds.length} rounds, <em className="font-semibold text-red">one winning team.</em>
        </h3>
        <ol className="mt-5 grid gap-x-8 gap-y-3 border-t border-line pt-5 sm:mt-6 sm:grid-cols-2 sm:gap-y-5 sm:pt-6 lg:grid-cols-3">
          {hs.rounds.map((round) => {
            const pending = "pending" in round ? round.pending : null;
            const newFormat = "newFormat" in round ? round.newFormat : null;
            return (
              <li key={round.number} className="flex gap-4">
                <span className="w-7 shrink-0 font-display text-[15px] font-extrabold text-red">{String(round.number).padStart(2, "0")}</span>
                <div>
                  <p className="font-display text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink">
                    <span className="sr-only">Round {round.number}: </span>
                    {round.name}
                    <span className="ml-2 text-[13px] font-bold uppercase tracking-[0.1em] text-muted">
                      {pending ? <Todo note={pending}>{round.format}</Todo> : round.format}
                    </span>
                  </p>
                  <p className="mt-1 hidden text-[15px] leading-relaxed text-muted sm:block">
                    {pending ? (
                      <Todo note={pending}>{round.description}</Todo>
                    ) : newFormat ? (
                      <Todo note="D1 (new show): design.md §1 and K2, five quick pictures, then Spot the Difference on each phone. Depends on F1.">
                        {newFormat}
                      </Todo>
                    ) : (
                      round.description
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </Section>
  );
}

/* ------------------------------------------------------------------ */

/**
 * What's included and the instant quote and booking request (#book). The
 * quote card is the one place for the booking rules: the reply and hold under
 * its button, D2's payment rule under the price, D3's December window over
 * the calendar, and the dated steps on its confirmation.
 */
function Pricing() {
  return (
    <Section tone="sand" id="pricing" className="py-14! md:py-24!" labelledBy="pricing-title">
      <div className="grid gap-9 lg:grid-cols-[.82fr_1.18fr] lg:gap-14 xl:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionIntro
              eyebrow={hs.bookingWindow.text}
              title={
                <span id="pricing-title">
                  See your price. <em>Request your date.</em>
                </span>
              }
            />
            <h3 className="mt-7 font-display text-[20px] font-bold tracking-[-0.02em] text-ink lg:mt-9">What&apos;s included</h3>
            <ul className="mt-4 space-y-3">
              {hs.included.map((line) => (
                <li key={line.text} className="flex items-start gap-3 text-[16px] font-medium leading-snug text-ink">
                  <Check />
                  <span>
                    <Fact fact={line} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-[16px] leading-relaxed text-muted lg:mt-8">
              Rather talk it through first? Email{" "}
              <a href={`mailto:${site.email}`} className="whitespace-nowrap font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red">
                {site.email}
              </a>
              .
            </p>
          </Reveal>
        </div>
        <div
          id="book"
          className="min-w-0 scroll-mt-20 rounded-[28px] bg-white p-5 shadow-[0_44px_100px_-54px_rgba(140,30,40,.55)] ring-1 ring-line/70 sm:p-9 lg:rounded-[36px] lg:p-10"
        >
          <BookingRequest source="/holiday-showdown" />
        </div>
      </div>
    </Section>
  );
}

function Check() {
  return (
    <span aria-hidden="true" className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-red text-white">
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */

function Questions() {
  return (
    <Section tone="ivory" className="py-14! md:py-24!">
      <div className="grid gap-7 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <SectionIntro
            eyebrow="Good to know"
            title={
              <>
                Questions, <em>answered.</em>
              </>
            }
          />
          <div className="mt-6 hidden lg:block">
            <ButtonLink href="/faq" variant="outline">
              All FAQs
            </ButtonLink>
          </div>
          <OccasionGuideLinks category="holiday-celebrations" className="mt-10 hidden border-t border-line pt-7 lg:block" />
        </Reveal>
        <Reveal delay={120}>
          <FaqAccordion items={pageFaq} />
          <div className="mt-6 lg:hidden">
            <ButtonLink href="/faq" variant="outline">
              All FAQs
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
