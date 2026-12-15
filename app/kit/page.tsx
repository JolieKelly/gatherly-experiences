import type { Metadata } from "next";
import { appScreens } from "@/content/app-screens";
import { categories } from "@/content/categories";
import { featuredFaq } from "@/content/faq";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { CategoryCard, ShowdownCard } from "@/components/ui/cards";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { PageHero } from "@/components/ui/PageHero";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { Section } from "@/components/ui/Section";
import { Steps } from "@/components/ui/Steps";
import { SHOWDOWN_HREF } from "@/components/experiences/links";

/** V3 design-system reference page (not linked, not indexed). */
export const metadata: Metadata = {
  title: "V3 kit",
  robots: { index: false, follow: false },
};

export default function KitPage() {
  return (
    <>
      <PageHero
        eyebrow="PageHero"
        title={
          <>
            One hero for <em>every page.</em>
          </>
        }
        lede="Coral gradient, rounded bottom, orbit rings. Optional aside on the right."
        actions={
          <>
            <ButtonLink href="/contact" variant="light" size="lg">
              Primary action
            </ButtonLink>
            <ButtonLink href="/faq" variant="outline-light" size="lg">
              Secondary
            </ButtonLink>
          </>
        }
        aside={<ScreenFrame screen={appScreens.round1} sizes="(min-width:1024px) 40vw, 92vw" priority />}
      />

      <Section tone="ivory">
        <SectionIntro eyebrow="ShowdownCard" title={<>The product, <em>front and centre.</em></>} className="mb-12" />
        <ShowdownCard />
      </Section>

      <Section tone="glow">
        <SectionIntro eyebrow="Section tone=glow + ScreenFrame" title={<>A real game show, <em>on light.</em></>} className="mb-12" />
        <div className="grid gap-6 md:grid-cols-3">
          <ScreenFrame screen={appScreens.lobby} sizes="30vw" caption />
          <ScreenFrame screen={appScreens.festiveFeud} sizes="30vw" caption />
          <ScreenFrame screen={appScreens.finalCountdown} sizes="30vw" caption />
        </div>
      </Section>

      <Section tone="white">
        <SectionIntro eyebrow="Steps" title="How it works." className="mb-12" />
        <Steps
          steps={[
            { title: "Tell us about your team", body: "A few details through the enquiry form." },
            { title: "We confirm the details", body: "Date, team size and the plan." },
            { title: "Everyone joins with a code", body: "Teams open the game and pick a name." },
            { title: "Your host runs the show", body: "Six rounds, points on the board, winners crowned." },
          ]}
        />
      </Section>

      <Section tone="ivory">
        <SectionIntro eyebrow="CategoryCard" title="Categories." className="mb-12" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((c) => (
            <CategoryCard key={c.slug} category={c} />
          ))}
        </div>
      </Section>

      <Section tone="cream">
        <SectionIntro eyebrow="FaqAccordion" title="Questions." className="mb-12" />
        <FaqAccordion items={featuredFaq} defaultOpen={featuredFaq[0]?.id} />
      </Section>

      <CtaBand
        eyebrow="CtaBand"
        title={
          <>
            Let&rsquo;s make something <em>fun happen.</em>
          </>
        }
        lede="The closing call to action on every page."
        primary={{ href: "/contact", label: "Plan your team's event" }}
        secondary={{ href: SHOWDOWN_HREF, label: "See Holiday Showdown" }}
      />
    </>
  );
}
