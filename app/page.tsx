import type { Metadata } from "next";
import { HomeExperiences } from "@/components/home/HomeExperiences";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HomeHowItWorks } from "@/components/home/HomeHowItWorks";
import { HomeShowdown } from "@/components/home/HomeShowdown";
import { HomeWhy } from "@/components/home/HomeWhy";
import { IntroStory } from "@/components/home/IntroStory";
import { BOOK_SHOWDOWN_HREF } from "@/components/ui/cards";
import { CtaBand } from "@/components/ui/CtaBand";
import { holidayShowdown } from "@/content/holiday-showdown";
import { site } from "@/content/site";

export const metadata: Metadata = {
  // The layout's "%s | Gatherly" template doesn't apply to a page in the layout's own segment, so the
  // homepage names the brand itself.
  // 53 characters: inside a search result's title width.
  title: `${site.name} | Hosted virtual game shows for remote teams`,
  description: `Bring your remote or hybrid team together with a live, hosted virtual game show. Book ${holidayShowdown.name} for your December team party: ${holidayShowdown.price.display}.`,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <IntroStory />
      <HomeShowdown />
      <HomeHowItWorks />
      <HomeExperiences />
      <HomeWhy />
      <HomeFaq />
      <CtaBand
        title={
          <>
            Let&rsquo;s make something <em>fun happen.</em>
          </>
        }
        lede="Tell us about your team and the date you have in mind. We’ll take it from there."
        primary={{ href: "/contact", label: "Plan your team’s event" }}
        secondary={{ href: BOOK_SHOWDOWN_HREF, label: `Book ${holidayShowdown.name}` }}
      />
    </>
  );
}
