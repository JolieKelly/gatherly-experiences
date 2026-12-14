import { getOccasion } from "@/content/occasions";
import { pageShareImage, shareImageSize } from "@/lib/share-image";

/** This page's own share image: its eyebrow and headline on the coral gradient. */
const occasion = getOccasion("virtual-onboarding-social");

export const alt = `gatherly. ${occasion.seo.shareTitle}`;
export const size = shareImageSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return pageShareImage({ eyebrow: occasion.name, title: occasion.seo.shareTitle, path: `/${occasion.slug}` });
}
