import type { MetadataRoute } from "next";
import { categories } from "@/content/categories";
import { occasions } from "@/content/occasions";
import { site } from "@/content/site";

/**
 * Fixed date rather than `new Date()`, so the sitemap stays prerenderable
 * (Cache Components). Update it when the site content changes.
 */
const LAST_UPDATED = "2026-12-14";

type Entry = { path: string; priority: number; changeFrequency: "weekly" | "monthly" };

const pages: Entry[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/holiday-showdown", priority: 0.9, changeFrequency: "weekly" },
  { path: "/holiday-showdown-demo", priority: 0.7, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  // Occasion landing pages (content/occasions.ts): the bookable ones rank with the product page.
  ...occasions.map((o) => ({
    path: `/${o.slug}`,
    priority: o.status === "bookable" ? 0.8 : 0.6,
    changeFrequency: (o.status === "bookable" ? "weekly" : "monthly") as Entry["changeFrequency"],
  })),
  { path: "/experiences", priority: 0.7, changeFrequency: "monthly" },
  { path: "/solutions", priority: 0.7, changeFrequency: "monthly" },
  ...categories.map((cat) => ({
    path: `/experiences/${cat.slug}`,
    priority: cat.status === "available" ? 0.7 : 0.5,
    changeFrequency: "monthly" as const,
  })),
  { path: "/self-hosted", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({
    url: page.path === "/" ? site.url : `${site.url}${page.path}`,
    lastModified: LAST_UPDATED,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
