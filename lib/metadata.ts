import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Per-page metadata: title, description and a canonical URL.
 *
 * Deliberately no `openGraph` here. Next.js merges metadata shallowly, and a
 * page-level `openGraph` object would replace the layout's AND drop the
 * share image from app/opengraph-image.tsx. Left out, Next.js fills in
 * og:title and og:description from this page and keeps the site-wide
 * og:image, site name and locale.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** Page title. The layout template adds " | Gatherly". */
  title: string;
  description: string;
  /** Route path, e.g. "/about". */
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
  };
}

/**
 * Metadata for a page that has its OWN share image (an `opengraph-image.tsx`
 * in its route folder, e.g. the occasion pages). Such a page can safely set
 * `openGraph` (for og:url), because the route's own image file still applies.
 * og:title and og:description are filled in from `title` and `description`.
 */
export function pageMetadataWithShareImage(args: { title: string; description: string; path: string }): Metadata {
  return {
    ...pageMetadata(args),
    openGraph: { type: "website", siteName: site.name, locale: "en_CA", url: args.path },
  };
}
