import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Chip, SectionIntro } from "@/components/ui/brand";
import { CategoryCard } from "@/components/ui/cards";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { experienceCategories } from "@/content/categories";

// Bookable categories first, then the rest in catalogue order.
const ordered = [
  ...experienceCategories.filter((cat) => cat.status === "available"),
  ...experienceCategories.filter((cat) => cat.status !== "available"),
];

type Way = {
  title: string;
  chip: { label: string; tone: "live" | "neutral" };
  body: string;
  action?: { label: string; href: string };
  image: { src: string; alt: string };
};

const ways: Way[] = [
  {
    title: "Hosted",
    chip: { label: "Live now", tone: "live" },
    body: "A Gatherly host runs the whole game live over video.",
    action: { label: "Plan a hosted event", href: "/contact" },
    image: {
      src: "/images/photos/hosted.jpg",
      alt: "Coworkers on beanbags cheering at a video call with a game host on screen",
    },
  },
  {
    title: "Self-hosted",
    chip: { label: "Coming soon", tone: "neutral" },
    body: "Gatherly games your team runs on its own.",
    image: {
      src: "/images/photos/self-hosted.jpg",
      alt: "Coworkers high-fiving around a laptop in a bright office",
    },
  },
];

/** Hosted vs self-hosted, as a compact panel. Page-specific: the kit has no equivalent. */
function WayPanel({ way }: { way: Way }) {
  const content = (
    <>
      <div className="relative w-24 shrink-0 self-stretch overflow-hidden rounded-[20px] sm:w-36">
        <Image
          src={way.image.src}
          alt={way.image.alt}
          fill
          sizes="144px"
          className={
            way.action ? "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" : "object-cover"
          }
        />
      </div>
      <div className="min-w-0 py-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h3 className="font-display text-[22px] font-bold leading-tight tracking-tight text-ink">{way.title}</h3>
          <Chip tone={way.chip.tone}>{way.chip.label}</Chip>
        </div>
        <p className="mt-1.5 text-[16px] leading-relaxed text-muted">{way.body}</p>
        {way.action && (
          <span className="mt-2.5 inline-flex h-6 items-center gap-2 text-[15px] font-bold text-red">
            {way.action.label}
            <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        )}
      </div>
    </>
  );
  const className = "flex h-full items-center gap-5 rounded-[28px] bg-white p-3.5 pr-6 ring-1 ring-line/70 sm:gap-6";

  return way.action ? (
    <Link
      href={way.action.href}
      className={`group ${className} transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(241,61,85,.45)]`}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

/** The last grid slot: a light "tell us what you're planning" tile (no dark tiles in V3). */
function PlanningTile() {
  return (
    <Link
      href="/contact?type=enquiry"
      className="group relative flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-[28px] bg-sand p-7 ring-1 ring-line/70 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(241,61,85,.45)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border border-coral/30" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 size-44 rounded-full border border-coral/25" />
      <h3 className="relative font-display text-2xl font-bold leading-tight tracking-tight text-ink">
        Planning something else?
      </h3>
      <p className="relative mt-3 text-[16px] leading-relaxed text-muted">
        Tell us about your team and the occasion. We&rsquo;ll let you know what&rsquo;s possible.
      </p>
      <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-bold text-red">
        Tell us what you&rsquo;re planning
        <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

/** V3 home, section 3: hosted vs self-hosted, then every category. */
export function HomeExperiences() {
  return (
    <Section tone="ivory" labelledBy="home-experiences-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <Reveal>
          <SectionIntro
            title={
              <span id="home-experiences-title">
                Choose your <em>kind of together.</em>
              </span>
            }
            lede="Book a hosted game show today, with more categories on the way. Self-hosted games are coming soon."
          />
          <Link
            href="/experiences"
            className="group mt-7 inline-flex items-center gap-2 text-[16px] font-bold text-red transition-colors hover:text-ink"
          >
            Explore all experiences
            <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
        <ul className="grid auto-rows-fr gap-3 sm:gap-4">
          {ways.map((way, i) => (
            <li key={way.title}>
              <Reveal delay={80 + i * 90} className="h-full">
                <WayPanel way={way} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {/* Phones: a swipeable row (keeps the page short). Tablet and up: a grid. */}
      <ul className="-mx-[max(20px,5vw)] mt-12 flex snap-x snap-mandatory scroll-px-[max(20px,5vw)] gap-4 overflow-x-auto px-[max(20px,5vw)] pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-16 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {ordered.map((category, i) => (
          <li key={category.slug} className="w-[82%] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none">
            <Reveal delay={(i % 4) * 80} className="h-full">
              <CategoryCard
                category={category}
                sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 80vw"
              />
            </Reveal>
          </li>
        ))}
        <li className="w-[82%] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none">
          <Reveal delay={240} className="h-full">
            <PlanningTile />
          </Reveal>
        </li>
      </ul>
    </Section>
  );
}
