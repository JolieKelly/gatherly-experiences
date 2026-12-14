import type { Metadata } from "next";
import { OccasionPage } from "@/components/occasions/OccasionPage";
import { getOccasion } from "@/content/occasions";
import { pageMetadataWithShareImage } from "@/lib/metadata";

/** Occasion landing page. All of its copy and facts are in content/occasions.ts. */
const occasion = getOccasion("virtual-onboarding-social");

export const metadata: Metadata = pageMetadataWithShareImage({
  title: occasion.seo.title,
  description: occasion.seo.description,
  path: `/${occasion.slug}`,
});

export default function Page() {
  return <OccasionPage occasion={occasion} />;
}
