import { SectionIntro } from "@/components/ui/brand";
import { ShowdownCard } from "@/components/ui/cards";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

/** V3 home, section 1: this season's bookable product, straight after the intro. */
export function HomeShowdown() {
  return (
    <Section tone="ivory" labelledBy="home-showdown-title">
      <Reveal className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <SectionIntro
          eyebrow="This season’s team party"
          title={
            <span id="home-showdown-title">
              December&rsquo;s team party, <em>sorted.</em>
            </span>
          }
        />
        <p className="max-w-md text-lg leading-relaxed text-muted lg:justify-self-end lg:pb-1.5">
          A live game show for remote and hybrid teams, run by a Gatherly host. You pick the date. We bring the
          party.
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-12 md:mt-16">
        <ShowdownCard />
      </Reveal>
    </Section>
  );
}
