import type { Fact } from "@/content/fact";
import { site } from "@/content/site";

/**
 * JSON-LD for search engines (https://schema.org), rendered by
 * components/site/JsonLd.tsx.
 *
 * The rule (it was "no FAQ JSON-LD" while answers were unconfirmed): structured
 * data only ever carries CONFIRMED facts. A question goes in only if every
 * paragraph of its answer is confirmed, so unconfirmed numbers never reach a
 * search result. As Kareem confirms facts in /content, more questions qualify
 * automatically. Returns null when nothing qualifies.
 */
export function faqJsonLd(items: { question: string; answer: Fact[]; answerList?: Fact[] }[]) {
  const confirmedItems = items.filter((item) => {
    const facts = [...item.answer, ...(item.answerList ?? [])];
    return facts.length > 0 && facts.every((fact) => fact.confirmed);
  });
  if (!confirmedItems.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: confirmedItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: [...item.answer, ...(item.answerList ?? [])].map((fact) => fact.text).join(" "),
      },
    })),
  };
}

/** "Home › Page" trail for a top-level page. */
export function breadcrumbJsonLd(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.name, item: site.url },
      { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
    ],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no string can close the tag (Next.js JSON-LD guide). */
export const serializeJsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
