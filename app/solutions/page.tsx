import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SolutionIllustration } from "@/components/solutions/SolutionIllustration";
import { solutionAreas, solutionBenefits, solutionsPage } from "@/content/solutions";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Solutions for your team",
  description: solutionsPage.heroDescription,
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Solutions for your workplace"
        size="md"
        title={
          <>
            Bringing Teams Together,
            <br />
            <em>Wherever They Work.</em>
          </>
        }
        lede={solutionsPage.heroDescription}
        actions={
          <ButtonLink href="/experiences" variant="light" size="lg">
            Explore Our Experiences
          </ButtonLink>
        }
      />

      <Section tone="ivory" id="solutions">
        <Reveal>
          <SectionIntro
            title={solutionsPage.experiencesTitle}
            lede={solutionsPage.experiencesIntroduction}
            className="mb-12 md:mb-14"
          />
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutionAreas.map((solution, index) => (
            <li key={solution.title}>
              <Reveal delay={(index % 3) * 70} className="h-full">
                <article className="grid h-full grid-cols-[72px_minmax(0,1fr)] items-center gap-4 rounded-[28px] bg-white p-5 ring-1 ring-line/70 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-5 sm:p-6">
                  <SolutionIllustration kind={solution.illustration} className="size-[72px] sm:size-[84px]" />
                  <div>
                    <h3 className="font-display text-[20px] font-bold leading-tight tracking-[-0.035em] text-ink sm:text-[22px]">
                      {solution.title}
                    </h3>
                    <p className="mt-2.5 text-[16px] leading-relaxed text-muted">{solution.body}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white" id="why-gatherly">
        <Reveal>
          <SectionIntro
            eyebrow="Why Choose Gatherly?"
            title={solutionsPage.whyTitle}
            lede={solutionsPage.whyIntroduction}
            className="mb-12 md:mb-14"
          />
        </Reveal>
        <ul className="grid gap-x-10 gap-y-9 md:grid-cols-2 lg:gap-x-16 lg:gap-y-12">
          {solutionBenefits.map((benefit, index) => (
            <li key={benefit.title}>
              <Reveal delay={(index % 2) * 80}>
                <div className="grid h-full grid-cols-[56px_minmax(0,1fr)] items-center gap-4 rounded-[24px] bg-ivory p-5 ring-1 ring-line/60 sm:gap-5 sm:p-6">
                  <SolutionIllustration kind={benefit.illustration} className="size-14 rounded-[16px]" />
                  <div>
                    <h3 className="font-display text-[20px] font-bold leading-tight tracking-[-0.035em] text-ink sm:text-[22px]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-muted">{benefit.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand
        title={solutionsPage.closingTitle}
        lede={solutionsPage.closingDescription}
        primary={{ href: "/contact", label: "Let's Gather." }}
        secondary={{ href: "/experiences", label: "Explore Our Experiences" }}
      />
    </>
  );
}
