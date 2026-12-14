import { holidayShowdown as hs } from "@/content/holiday-showdown";

/** Where the experiences pages send people. Every CTA goes to the enquiry form with context. */
export const SHOWDOWN_HREF = `/${hs.slug}`;
export const WAITLIST_HREF = "/contact?type=waitlist";
export const interestHref = (slug: string) => `/contact?interest=${slug}`;
