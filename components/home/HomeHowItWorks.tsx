import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { SectionIntro } from "@/components/ui/brand";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Steps, type Step } from "@/components/ui/Steps";
import { Fact, Todo } from "@/components/ui/Todo";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { ShowScene, type SceneId } from "@/components/showdown/ShowViews";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { numberWord } from "./format";

const steps: Step[] = [
  {
    title: "Tell us about your team",
    body: "Share your team size, your preferred date and the experience you’re interested in.",
  },
  {
    title: "We confirm the details",
    body: <Fact fact={hs.facts.booking} />,
  },
  {
    title: "Everyone joins with a code",
    body: (
      <>
        On the day, your team meets its Gatherly host on your video call,{" "}
        <Todo note="D1 (new show): design.md §2 and §3 #1 (one phone per player). Depends on F1 (which app runs December).">
          and everyone joins the game in their phone’s browser.
        </Todo>
      </>
    ),
  },
  {
    title: "Your host runs the show",
    body: `${numberWord(hs.rounds.length, true)} themed rounds, answers revealed live and points on the board until one team takes the crown.`,
  },
];

/** Three moments of the new show (drawn, not screenshots: the build isn't finished). The full story lives on /holiday-showdown. */
const shots: { scene: SceneId; caption: string; main?: boolean }[] = [
  { scene: "join", caption: "Scan the code on the shared screen" },
  { scene: "answer", caption: "Round 1: Holiday Brain Freeze", main: true },
  { scene: "finale", caption: "Round 6: The Final Countdown" },
];

const notes = [hs.facts.platforms, hs.facts.devices];

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="mt-0.5 size-5 shrink-0 text-red"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

/** V3 home, section 2: how a hosted event works, then the real game app on a warm glow (no dark stage). */
export function HomeHowItWorks() {
  return (
    <Section tone="glow" id="how-it-works" labelledBy="how-it-works-title">
      <Reveal className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <SectionIntro
          eyebrow="How it works"
          title={
            <span id="how-it-works-title">
              A real game show, <em>not a slideshow.</em>
            </span>
          }
        />
        <p className="max-w-md text-lg leading-relaxed text-muted lg:justify-self-end lg:pb-1.5">
          We built our own game-show app, so your team plays along instead of watching a shared screen. Here&rsquo;s
          how a hosted event comes together.
        </p>
      </Reveal>

      <Steps steps={steps} className="mt-12 md:mt-16" />

      <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[1fr_1.22fr_1fr] sm:items-center sm:gap-6 md:mt-16 lg:gap-8">
        {shots.map(({ scene, caption, main }, i) => (
          <li key={scene} className={main ? "order-first col-span-2 sm:order-none sm:col-span-1" : ""}>
            <Reveal delay={main ? 0 : 120 + i * 60}>
              <ShowScene scene={scene} phone={main} />
              <p className="mt-4 px-1 text-[15px] font-medium leading-snug text-muted sm:text-center">{caption}</p>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="mt-10 flex flex-col gap-6 border-t border-ink/10 pt-8 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
          {notes.map((fact) => (
            <li key={fact.text} className="flex items-start gap-2.5 text-[16px] font-semibold leading-snug text-ink">
              <Check />
              <span>
                <Fact fact={fact} />
              </span>
            </li>
          ))}
        </ul>
        <Link
          href={SHOWDOWN_HREF}
          className="group inline-flex shrink-0 items-center gap-2 text-[16px] font-bold text-red transition-colors hover:text-ink"
        >
          See {hs.name}
          <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
    </Section>
  );
}
