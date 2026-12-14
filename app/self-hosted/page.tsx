import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Chip, SectionIntro } from "@/components/ui/brand";
import { ShowdownCard } from "@/components/ui/cards";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { BadgeDot, HeroFrame } from "@/components/experiences/HeroFrame";
import { WAITLIST_HREF } from "@/components/experiences/links";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

export const metadata: Metadata = {
  title: "Self-hosted experiences (coming soon)",
  description:
    "Run Gatherly games yourself, whenever it suits your group. Self-hosted experiences are coming soon: join the waitlist to hear first.",
  alternates: { canonical: "/self-hosted" },
};

type Row = { label: string; value: ReactNode };

/**
 * Hosted vs self-hosted. Keep this honest: the self-hosted format and price
 * aren't set yet, so the column only repeats what the v1 site promised.
 */
const models: {
  key: string;
  title: string;
  chip: ReactNode;
  body: string;
  rows: Row[];
  highlight?: boolean;
}[] = [
  {
    key: "hosted",
    title: "Virtual hosted",
    chip: <Chip tone="live">Available now</Chip>,
    body: "One of our expert hosts leads your group so everyone can relax, join in and connect.",
    rows: [
      { label: "Who runs it", value: "A Gatherly host runs every round" },
      { label: "When", value: "On a date you book with us" },
      { label: "Price", value: `${hs.name}: ${hs.price.display}` },
    ],
  },
  {
    key: "self-hosted",
    title: "Virtual self-hosted",
    chip: <Chip>Coming soon</Chip>,
    body: "Everything you need to run the fun yourself, whenever it works for your group.",
    rows: [
      { label: "Who runs it", value: "You do" },
      { label: "When", value: "Anytime, anywhere" },
      { label: "Price", value: "To be announced" },
    ],
    highlight: true,
  },
];

export default function SelfHostedPage() {
  return (
    <>
      <PageHero
        eyebrow="Virtual self-hosted"
        title={
          <>
            Something fun
            <br />
            <em>is coming soon.</em>
          </>
        }
        lede="We're creating flexible experiences you'll be able to run yourself, anytime and anywhere. Join the waitlist and we'll tell you as soon as they're ready."
        actions={
          <>
            <ButtonLink href={WAITLIST_HREF} variant="light" size="lg">
              Join the waitlist
            </ButtonLink>
            <ButtonLink href="#now" variant="outline-light" size="lg">
              Book something now
            </ButtonLink>
          </>
        }
        aside={
          <HeroFrame
            className="lg:ml-4"
            badge={
              <>
                <BadgeDot />
                <span>Launch date to be announced</span>
              </>
            }
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Image
                src="/images/photos/self-hosted.jpg"
                alt="Coworkers high-fiving and cheering around a laptop"
                fill
                sizes="(min-width: 1024px) 560px, 92vw"
                className="object-cover"
                loading="eager"
                fetchPriority="high"
              />
            </div>
          </HeroFrame>
        }
      />

      <Section tone="ivory">
        <Reveal>
          <SectionIntro
            eyebrow="Hosted or self-hosted"
            title={
              <>
                Same fun,
                <br />
                <em>you run the show.</em>
              </>
            }
            lede="Today, every Gatherly experience comes with a host. Self-hosted will put you in charge, so your group can play on its own schedule. We're still shaping the format and price, and we'll share them with the waitlist first."
            className="mb-12 md:mb-14"
          />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2">
          {models.map((model, i) => (
            <Reveal key={model.key} delay={i * 90} className="h-full">
              <article
                className={`flex h-full flex-col rounded-[28px] p-7 sm:p-9 ${
                  model.highlight ? "bg-sand ring-1 ring-peach/60" : "bg-white ring-1 ring-line/70"
                }`}
              >
                <div>{model.chip}</div>
                <h3 className="mt-5 font-display text-[28px] font-bold leading-tight tracking-tight text-ink">{model.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-muted">{model.body}</p>
                <dl className={`mt-8 divide-y border-t ${model.highlight ? "divide-peach/50 border-peach/50" : "divide-line border-line"}`}>
                  {model.rows.map((row) => (
                    <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[130px_1fr] sm:gap-4">
                      <dt className="text-[15px] font-semibold text-muted">{row.label}</dt>
                      <dd className="text-[16px] font-semibold text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="white" id="now">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-20">
          <Reveal>
            <SectionIntro
              eyebrow="Want something now?"
              title={
                <>
                  Don&apos;t wait
                  <br />
                  <em>for the fun.</em>
                </>
              }
              lede={`${hs.name} is booking now for December. We bring the host, the questions and the game app. Your team brings the competitive spirit.`}
            />
          </Reveal>
          <Reveal delay={90}>
            <ShowdownCard layout="compact" />
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Self-hosted waitlist"
        title={
          <>
            Be the first
            <br />
            <em>to know.</em>
          </>
        }
        lede="Join the waitlist and we'll let you know as soon as self-hosted experiences launch."
        primary={{ href: WAITLIST_HREF, label: "Join the waitlist" }}
        secondary={{ href: "/experiences", label: "See all experiences" }}
      />
    </>
  );
}
