import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  // Shared preview links (GATHERLY_PREVIEW=1) must never be indexed: placeholder facts, and not the live site.
  if (process.env.GATHERLY_PREVIEW === "1") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
