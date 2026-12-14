import type { Metadata } from "next";
import { FaqTopic, type FaqLink } from "@/components/company/FaqTopic";
import { OccasionCards } from "@/components/occasions/OccasionCards";
import { JsonLd } from "@/components/site/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { faq, type FaqItem } from "@/content/faq";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description:
    "Answers to common questions about Gatherly and Holiday Showdown: how the hosted game show works, what it costs and how to book it for your team.",
  path: "/faq",
});

// FAQ JSON-LD carries only questions whose answers are fully confirmed
// (lib/structured-data.ts), so unconfirmed facts never reach search results.

const topics: {
  id: FaqItem["topic"];
  title: string;
  blurb: string;
  links: FaqLink[];
  defaultOpen?: string;
}[] = [
  {
    id: "general",
    title: "General",
    blurb: "What Gatherly is and what we offer.",
    links: [
      { label: "More about Gatherly", href: "/about" },
      { label: "Browse all experiences", href: "/experiences" },
      { label: "Join the self-hosted waitlist", href: "/contact?type=waitlist" },
    ],
  },
  {
    id: "holiday-showdown",
    title: hs.name,
    blurb: "How our hosted holiday game show works, from joining to the final round.",
    links: [{ label: `See how ${hs.name} works`, href: `/${hs.slug}` }],
    defaultOpen: "how-does-it-work",
  },
  {
    id: "booking",
    title: "Booking",
    blurb: "What it costs and how to book your event.",
    links: [
      { label: `Plan your ${hs.name}`, href: `/contact?experience=${hs.slug}` },
      { label: "Send an enquiry", href: "/contact" },
    ],
  },
];

const anchor = (topic: string) => `topic-${topic}`;

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />
      <PageHero
        eyebrow="FAQ"
        title={
          <>
            Questions, <em>answered.</em>
          </>
        }
        lede={`The essentials for planning a Gatherly event, from how ${hs.name} works to how booking happens. Can't find what you need? Just ask.`}
        actions={
          <nav aria-label="FAQ topics">
            <ul className="flex flex-wrap gap-2.5">
              {topics.map((topic) => {
                const count = faq.filter((item) => item.topic === topic.id).length;
                return (
                  <li key={topic.id}>
                    <a
                      href={`#${anchor(topic.id)}`}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-[15px] font-bold text-white ring-1 ring-white/45 transition-[background-color,color] duration-200 hover:bg-white hover:text-red sm:h-12 sm:gap-2.5 sm:px-5"
                    >
                      {topic.title}
                      <span aria-hidden="true" className="rounded-full bg-white/25 px-2 py-0.5 text-[13px] font-bold">
                        {count}
                      </span>
                      <span className="sr-only">({count} questions)</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        }
      />

      {/* Same tone as the CtaBand below, so trim the bottom padding to avoid a double gap. */}
      <Section tone="ivory" className="pb-4! md:pb-8!" innerClassName="space-y-20 md:space-y-28">
        {topics.map((topic, i) => {
          const items = faq.filter((item) => item.topic === topic.id);
          if (!items.length) return null;
          return (
            <FaqTopic
              key={topic.id}
              id={anchor(topic.id)}
              number={i + 1}
              title={topic.title}
              blurb={topic.blurb}
              items={items}
              links={topic.links}
              defaultOpen={topic.defaultOpen}
            />
          );
        })}

        {/* The occasion landing pages, for planners who start from the event. */}
        <section aria-labelledby="faq-occasions-heading">
          <Reveal>
            <h2 id="faq-occasions-heading" className="display text-[clamp(36px,4vw,54px)] text-ink">
              Planning guides by occasion
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">
              What fits, how the day runs and what you can book today, for the events teams plan most.
            </p>
            <div className="mt-10">
              <OccasionCards />
            </div>
          </Reveal>
        </section>
      </Section>

      <CtaBand
        eyebrow="Still curious?"
        title={
          <>
            Ask us <em>anything.</em>
          </>
        }
        lede={
          <>
            Tell us about your team and what you&apos;re planning, and we&apos;ll answer whatever&apos;s on your mind.
            Or email us at{" "}
            <a
              href={`mailto:${site.email}`}
              className="font-semibold text-white underline decoration-white/50 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-white"
            >
              {site.email}
            </a>
            .
          </>
        }
        primary={{ href: "/contact", label: "Ask a question" }}
        secondary={{ href: `/${hs.slug}`, label: `See ${hs.name}` }}
      />
    </>
  );
}
