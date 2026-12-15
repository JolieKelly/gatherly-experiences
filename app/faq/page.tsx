import type { Metadata } from "next";
import { FaqTopic } from "@/components/company/FaqTopic";
import { JsonLd } from "@/components/site/JsonLd";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SHOWDOWN_HREF } from "@/components/experiences/links";
import { faqPage, type FaqPageTopic } from "@/content/faq";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description: "Everything you need to know about Gatherly, from experiences and bookings to planning your gathering.",
  path: "/faq",
});

// FAQ JSON-LD carries only questions whose answers are fully confirmed
// (lib/structured-data.ts), so unconfirmed facts never reach search results.

const topics: {
  id: FaqPageTopic;
  title: string;
  blurb: string;
}[] = [
  {
    id: "getting-to-know",
    title: "Getting to Know Gatherly",
    blurb: "What Gatherly is, who it's for, and the experiences you can enjoy together.",
  },
  {
    id: "experiences",
    title: "Experiences & How They Work",
    blurb: "What to expect from hosted and self-hosted Gatherly experiences.",
  },
  {
    id: "bookings",
    title: "Bookings & Pricing",
    blurb: "How to book and what to consider about timing, group size, and changes.",
  },
  {
    id: "planning",
    title: "Planning Your Gathering",
    blurb: "Ideas and practical details for planning a virtual gathering for your team.",
  },
];

const anchor = (topic: string) => `topic-${topic}`;

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faqPage)} />
      <PageHero
        eyebrow="Frequently Asked Questions"
        title={
          <>
            Everything You Need to Know
            <br />
            <em>About Gatherly.</em>
          </>
        }
        size="md"
        lede="Have questions? We've got answers. Whether you're planning a team-building activity, a virtual celebration, or simply looking for a fun way to bring people together, here's everything you need to know about Gatherly."
      />

      {/* Same tone as the CtaBand below, so trim the bottom padding to avoid a double gap. */}
      <Section tone="ivory" className="pb-4! md:pb-8!" innerClassName="space-y-20 md:space-y-28">
        {topics.map((topic, i) => {
          const items = faqPage.filter((item) => item.topic === topic.id);
          if (!items.length) return null;
          return (
            <FaqTopic
              key={topic.id}
              id={anchor(topic.id)}
              number={i + 1}
              title={topic.title}
              blurb={topic.blurb}
              items={items}
            />
          );
        })}

      </Section>

      <CtaBand
        eyebrow="Still curious?"
        title={
          <>
            Ask us <em>anything.</em>
          </>
        }
        lede="Tell us about your team and what you're planning, and we'll answer whatever's on your mind."
        primary={{ href: "/contact?type=enquiry", label: "Ask a question" }}
        secondary={{ href: SHOWDOWN_HREF, label: `See ${hs.name}` }}
      />
    </>
  );
}
