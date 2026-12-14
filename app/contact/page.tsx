import type { Metadata } from "next";
import { Suspense } from "react";
import { ByContactType } from "@/components/company/ByContactType";
import { CheckList } from "@/components/company/CheckList";
import { ContactForm } from "@/components/forms/ContactForm";
import { FormSkeleton } from "@/components/forms/FormSkeleton";
import { PageHero } from "@/components/ui/PageHero";
import { Fact } from "@/components/ui/Todo";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Plan your team event",
  description:
    "Get an instant Holiday Showdown quote: pick a date and your headcount, see your price and send one short request. Or ask us about anything else.",
  path: "/contact",
});

const bookingLede = (
  <>
    <p>
      Pick a date and your headcount for an instant {hs.name} quote, then send one short request. It takes about a
      minute, and there&apos;s nothing to pay today.
    </p>
    <CheckList
      tone="coral"
      className="mt-10 hidden lg:block"
      items={[
        <>
          <strong className="font-semibold">{hs.name}</strong> is {hs.price.display}, with a live host.{" "}
          <Fact fact={hs.bookingWindow} />.
        </>,
        <>
          <Fact fact={hs.facts.duration} /> on your own <Fact fact={hs.facts.platforms} /> call.
        </>,
        <>
          <Fact fact={hs.facts.booking} />
        </>,
        <>Planning something else? Choose &ldquo;Something else&rdquo; at the top of the form.</>,
      ]}
    />
  </>
);

const enquiryLede = (
  <>
    <p>Tell us a little about your team and what you have in mind. It takes about a minute, and we&apos;ll take it from there.</p>
    <CheckList
      tone="coral"
      className="mt-10 hidden lg:block"
      items={[
        <>
          <strong className="font-semibold">{hs.name}</strong> is {hs.price.display}.{" "}
          <Fact fact={hs.bookingWindow} />.
        </>,
        <>{hs.label}, on a game-show app we built ourselves.</>,
        <>Not sure what you need yet? Pick &ldquo;Not sure yet&rdquo; and tell us what you&apos;re planning.</>,
      ]}
    />
  </>
);

const waitlistLede = (
  <>
    <p>Self-hosted experiences are coming soon. Leave your details and we&apos;ll let you know as soon as they launch.</p>
    <CheckList
      tone="coral"
      className="mt-10 hidden lg:block"
      items={[
        <>Just your name and email. Company is optional.</>,
        <>One email when self-hosted experiences launch.</>,
        <>
          Want something sooner? <strong className="font-semibold">{hs.name}</strong> is booking now.
        </>,
      ]}
    />
  </>
);

export default function ContactPage() {
  return (
    <>
      {/* The form is taller than the copy: pin the copy to the top on desktop instead of centring it. */}
      <div className="lg:[&_div:has(>h1)]:self-start lg:[&_div:has(>h1)]:pt-8">
        <PageHero
          eyebrow={<ByContactType booking={<Fact fact={hs.bookingWindow} />} enquiry="Plan your event" waitlist="Self-hosted waitlist" />}
          title={
            <>
              Let&apos;s plan something <em>your team will love.</em>
            </>
          }
          lede={<ByContactType booking={bookingLede} enquiry={enquiryLede} waitlist={waitlistLede} />}
          aside={
            <div
              id="enquiry-form"
              className="rounded-[28px] bg-white p-6 text-ink shadow-[0_44px_100px_-44px_rgba(120,20,30,.55)] sm:p-9 lg:rounded-[36px] lg:p-10"
            >
              <Suspense fallback={<FormSkeleton />}>
                <ContactForm />
              </Suspense>
            </div>
          }
        />
      </div>
    </>
  );
}
