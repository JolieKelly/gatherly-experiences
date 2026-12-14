import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { featuredFaq } from "@/content/faq";

/** V3 home, section 5: the featured questions, with a link to the full FAQ. */
export function HomeFaq() {
  return (
    <Section tone="cream" labelledBy="home-faq-title">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <Reveal>
          <SectionIntro
            title={
              <span id="home-faq-title">
                Questions, <em>answered.</em>
              </span>
            }
            lede="The details a busy organizer needs before booking the team party."
          />
          <div className="mt-9 flex flex-col items-start gap-5">
            <ButtonLink href="/contact" variant="dark" size="lg">
              Ask us a question
            </ButtonLink>
            <Link
              href="/faq"
              className="group inline-flex items-center gap-2 text-[16px] font-bold text-red transition-colors hover:text-ink"
            >
              Read all FAQs
              <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <FaqAccordion items={featuredFaq} />
        </Reveal>
      </div>
    </Section>
  );
}
