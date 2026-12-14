import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, SectionIntro, Swatches } from "@/components/ui/brand";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Todo } from "@/components/ui/Todo";
import { ShowScene, type SceneId } from "@/components/showdown/ShowViews";
import { getCategory } from "@/content/categories";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { mission, values } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description:
    "Gatherly makes virtual get-togethers something people look forward to. We run hosted game shows for remote and hybrid teams on our own game app.",
  path: "/about",
});

/** A remote team celebrating on a video call: the hero photo. */
const heroPhoto = getCategory("competition-challenges")?.image ?? hs.image;

/** Two moments of Holiday Showdown as it's designed now (drawn, not screenshots: the build isn't finished). */
const builtScenes: { scene: SceneId; caption: string }[] = [
  { scene: "answer", caption: "Round 1: pick on your phone, then back your team" },
  { scene: "finale", caption: "Round 6: the picture pulls back 3, 2, 1" },
];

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
        actions={
          <>
            <ButtonLink href="/contact" variant="light" size="lg">
              Plan your event
            </ButtonLink>
            <ButtonLink href={`/${hs.slug}`} variant="outline-light" size="lg">
              See {hs.name}
            </ButtonLink>
          </>
        }
        aside={
          <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px] overflow-hidden rounded-[28px] bg-blush shadow-[0_44px_90px_-44px_rgba(120,20,30,.6)] ring-1 ring-white/40 lg:rounded-[36px]">
            <Image
              src={heroPhoto.src}
              alt={heroPhoto.alt}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 92vw"
              className="object-cover"
            />
          </div>
        }
      />

      {/* Story */}
      <Section tone="ivory">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal>
            <SectionIntro
              eyebrow="Our story"
              title={
                <>
                  Connection is what <em>brings us together.</em>
                </>
              }
            />
            <Swatches className="mt-10" />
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

      {/* Mission + values */}
      <Section tone="white">
        <Reveal>
          <figure className="relative overflow-hidden rounded-[36px] bg-sand px-7 py-12 sm:px-12 sm:py-16 lg:px-20 lg:py-20">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-28 size-[340px] rounded-full border border-peach/60 sm:size-[420px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-10 size-[200px] rounded-full border border-peach/40 sm:size-[260px]"
            />
            <figcaption className="relative">
              <Eyebrow>Our mission</Eyebrow>
            </figcaption>
            <blockquote className="relative mt-6 max-w-4xl font-display text-[clamp(30px,3.8vw,54px)] font-bold leading-[1.08] tracking-[-0.045em] text-ink">
              {mission}
            </blockquote>
          </figure>
        </Reveal>

        <div className="mt-20 md:mt-24">
          <Reveal>
            <SectionIntro
              eyebrow="What we care about"
              title={
                <>
                  What every gathering <em>should feel like.</em>
                </>
              }
              className="mb-12"
            />
          </Reveal>
          <ul className="grid gap-4 md:grid-cols-3">
            {values.map((value, i) => (
              <li key={value.number}>
                <Reveal delay={i * 90} className="h-full">
                  <div className="h-full rounded-[28px] bg-ivory p-8 ring-1 ring-line/70 transition-transform duration-300 hover:-translate-y-1 lg:p-9">
                    <span className="font-display text-sm font-extrabold text-red">{value.number}</span>
                    <h3 className="mt-6 font-display text-[26px] font-bold leading-tight tracking-[-0.035em] text-ink md:mt-12 lg:mt-16">
                      {value.title}
                    </h3>
                    <p className="mt-3 text-[17px] leading-relaxed text-muted">{value.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* What we've built */}
      <Section tone="glow">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <Reveal>
            <SectionIntro
              eyebrow="What we've built"
              title={
                <>
                  We built our own <em>game-show app.</em>
                </>
              }
            />
          </Reveal>
          <Reveal delay={120}>
            <p className="text-lg leading-relaxed text-muted">
              {hs.name} runs on our own game app, which we designed and built ourselves. Every round gets its own stage,
              and your host controls every reveal.{" "}
              <Todo note="D1 (new show): design.md §2 and §3 #1 (scan the code, one phone per player, team answer by backing). Depends on F1 (which app runs December).">
                Everyone joins from their phone with the code on screen, and each team&apos;s answer is the one most of
                its players back.
              </Todo>{" "}
              It feels like a real game show, not another video call.
            </p>
            <ButtonLink href={`/${hs.slug}`} variant="coral" size="lg" className="mt-8">
              See how {hs.name} works
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:mt-16 lg:gap-12">
          {builtScenes.map((item, i) => (
            <Reveal key={item.scene} delay={i * 120}>
              <figure>
                <ShowScene scene={item.scene} />
                <figcaption className="mt-4 px-1 text-sm font-medium text-muted">
                  {i === 0 ? (
                    <Todo note="D1 (new show): design.md §5.2. Depends on F1.">{item.caption}</Todo>
                  ) : (
                    <Todo note={hs.rounds[5].pending ?? "D1 (new show)."}>{item.caption}</Todo>
                  )}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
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
        secondary={{ href: `/${hs.slug}`, label: `See ${hs.name}` }}
      />
    </>
  );
}
