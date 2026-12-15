import type { Metadata } from "next";
import { Eyebrow, SectionIntro } from "@/components/ui/brand";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { MissionGlobe } from "@/components/about/MissionGlobe";
import { StandForIllustration } from "@/components/about/StandForIllustration";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { aboutMission, aboutPageDescription, standForValues, whatGatherlyStandsFor } from "@/content/about";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description: aboutPageDescription,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Gatherly"
        title={
          <>
            Good things happen <em>when we gather.</em>
          </>
        }
        lede="We believe connection shouldn't depend on being in the same room. Gatherly brings remote and hybrid teams together with hosted virtual game shows that turn screen time into quality time."
      />

      {/* Story */}
      <Section tone="ivory">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal>
            <SectionIntro
              eyebrow="Our story"
              className="[&_.eyebrow]:text-sm [&_.eyebrow]:md:text-base"
              title={
                <>
                  Connection is what <em>brings us together.</em>
                </>
              }
            />
          </Reveal>
          <Reveal delay={120}>
            <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-muted lg:pt-12">
              <p className="font-display text-[22px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                Gatherly was created around a simple idea: some of the best moments happen when people come together.
              </p>
              <p>
                Work has moved online, and so have a lot of the moments that hold a team together: the holiday party,
                the farewell, the end-of-quarter celebration. Too often they end up feeling like another video call.
              </p>
              <p>
                We wanted to change that. Gatherly runs interactive games and hosted experiences that make connecting
                online easy, engaging and fun, so your team&apos;s next get-together is something people genuinely look
                forward to.
              </p>
              <p>
                They&apos;re made for remote and hybrid teams first, and they work just as well for friends celebrating
                a milestone or families staying close across the distance.
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="white" id="about-mission" labelledBy="about-mission-title">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:gap-16">
          <Reveal>
            <Eyebrow className="text-sm md:text-base">Our mission</Eyebrow>
            <h2
              id="about-mission-title"
              className="display mt-5 text-[clamp(38px,4.7vw,64px)] text-ink [&_em]:font-semibold [&_em]:italic [&_em]:text-red"
            >
              {aboutMission.headline}
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{aboutMission.body}</p>
          </Reveal>
          <Reveal delay={120}>
            <MissionGlobe />
          </Reveal>
        </div>
      </Section>

      <Section
        tone="ivory"
        id="what-gatherly-stands-for"
        labelledBy="what-gatherly-stands-for-title"
        className="pb-12 md:pb-16"
      >
        <Reveal>
          <SectionIntro title={<span id="what-gatherly-stands-for-title">{whatGatherlyStandsFor.heading}</span>} />
        </Reveal>

        <div className="mt-6 max-w-3xl">
          <p className="font-display text-[22px] font-semibold leading-snug tracking-[-0.02em] text-ink">
            {whatGatherlyStandsFor.belief}
          </p>
          <p className="mt-3 text-lg leading-relaxed text-muted">{whatGatherlyStandsFor.introduction}</p>
        </div>

        <ul className="mt-10 grid gap-3">
          {standForValues.map((value, index) => (
            <li key={value.title}>
              <Reveal delay={index * 50} className="h-full">
                <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-4 rounded-[24px] bg-white p-3 ring-1 ring-line/70 sm:grid-cols-[104px_minmax(0,1fr)] sm:gap-5 sm:p-4">
                  <StandForIllustration kind={value.illustration} />
                  <div>
                    <h3 className="font-display text-[18px] font-bold leading-tight tracking-[-0.035em] text-ink sm:text-[20px]">
                      {value.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-base">{value.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand
        eyebrow="Ready when you are"
        title={
          <>
            Let&apos;s get your <em>team together.</em>
          </>
        }
        lede="Tell us about your team and the date you have in mind. We'll take it from there."
        primary={{ href: "/contact", label: "Plan your event" }}
        secondary={{ href: SHOWDOWN_HREF, label: `See ${hs.name}` }}
      />
    </>
  );
}
