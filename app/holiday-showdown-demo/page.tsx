import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { BOOK_SHOWDOWN_HREF } from "@/components/ui/cards";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { holidayShowdown as hs } from "@/content/holiday-showdown";

export const metadata: Metadata = {
  title: "Watch the Holiday Showdown demo",
  description: "See Holiday Showdown in action in this short game demo.",
  alternates: { canonical: "/holiday-showdown-demo" },
};

export default function HolidayShowdownDemoPage() {
  return (
    <>
      <PageHero
        eyebrow={hs.name}
        title={
          <>
            Watch a <em>demo.</em>
          </>
        }
        lede="See the festive game-show experience in action before you book."
        actions={
          <ButtonLink href={BOOK_SHOWDOWN_HREF} variant="light" size="lg">
            Book {hs.name}
          </ButtonLink>
        }
      />

      <Section tone="ivory">
        <Reveal>
          <div className="overflow-hidden rounded-[28px] bg-ink shadow-[0_40px_90px_-50px_rgba(140,30,40,.45)] ring-1 ring-line/70">
            <video
              aria-label={`${hs.name} demo video`}
              controls
              playsInline
              preload="none"
              poster="/images/photos/holiday-showdown-game-screen.png"
              className="block aspect-video w-full bg-ink object-contain"
            >
              <source src="/videos/holiday-showdown-demo.mp4" type="video/mp4" />
              Your browser does not support the video element.
            </video>
          </div>
        </Reveal>
      </Section>

      <CtaBand
        eyebrow="Ready when you are"
        title={
          <>
            Bring the game
            <br />
            <em>to your team.</em>
          </>
        }
        lede={`Get a quote for ${hs.name} and choose a date for your team.`}
        primary={{ href: BOOK_SHOWDOWN_HREF, label: `Book ${hs.name}` }}
        secondary={{ href: SHOWDOWN_HREF, label: "Explore Holiday Showdown" }}
      />
    </>
  );
}
