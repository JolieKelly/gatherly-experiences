import type { Metadata } from "next";
import { Suspense } from "react";
import { ByContactType } from "@/components/company/ByContactType";
import { CheckList } from "@/components/company/CheckList";
import { ContactForm } from "@/components/forms/ContactForm";
import { FormSkeleton } from "@/components/forms/FormSkeleton";
import { PageHero } from "@/components/ui/PageHero";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Plan your team event",
  description:
    "Get an instant Holiday Showdown quote: pick a date and your headcount, see your price and send one short request. Or ask us about anything else.",
  path: "/contact",
});

const bookingLede = (
  <p>
    Pick a date and your headcount for an instant {hs.name} quote, then send one short request. It takes about a
    minute, and there&apos;s nothing to pay today.
  </p>
);

const enquiryLede = (
  <p>Tell us a little about your team and what you have in mind. It takes about a minute, and we&apos;ll take it from there.</p>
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
      <div className="group lg:[&_div:has(>h1)]:self-start lg:[&_div:has(>h1)]:pt-8">
        <PageHero
          eyebrow={
            <>
              <span className="group-has-[[data-contact-success]]:hidden">
                <ByContactType booking="Plan your event" enquiry="Get in touch" waitlist="Self-hosted waitlist" />
              </span>
              <span className="hidden group-has-[[data-contact-success]]:block">Request received</span>
            </>
          }
          title={
            <>
              <span className="group-has-[[data-contact-success]]:hidden">
                Let&apos;s plan something <em>your team will love.</em>
              </span>
              <span className="hidden group-has-[[data-contact-success]]:block">
                Thank you for sending in your request.
              </span>
            </>
          }
          lede={
            <>
              <div className="group-has-[[data-contact-success]]:hidden">
                <ByContactType booking={bookingLede} enquiry={enquiryLede} waitlist={waitlistLede} />
              </div>
              <p className="hidden group-has-[[data-contact-success]]:block">
                We&apos;ve received your details and will be in touch soon.
              </p>
            </>
          }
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
