import type { Metadata } from "next";
import { Suspense } from "react";
import { ByContactType } from "@/components/company/ByContactType";
import { CheckList } from "@/components/company/CheckList";
import { ContactForm } from "@/components/forms/ContactForm";
import { FormSkeleton } from "@/components/forms/FormSkeleton";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/brand";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { Steps, type Step } from "@/components/ui/Steps";
import { Fact, Todo } from "@/components/ui/Todo";
import { featuredFaq } from "@/content/faq";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Plan your team event",
  description:
    "Get an instant Holiday Showdown quote: pick a date and your headcount, see your price and send one short request. Or ask us about anything else.",
  path: "/contact",
});

const bookingSteps: Step[] = [
  {
    title: "Get your quote",
    body: <>Pick a date and your headcount, see your price, and send one short request. It takes about a minute.</>,
  },
  { title: "We reply by email", body: <Fact fact={hs.facts.booking} /> },
  {
    title: "Final headcount, then the invoice",
    body: (
      <>
        <Fact fact={hs.facts.payLater} /> <Fact fact={hs.facts.paymentMethods} />
      </>
    ),
  },
  {
    title: "Tech check, then showtime",
    body: (
      <>
        <Fact fact={hs.facts.techCheck} />. On the day, your host runs every round. <Fact fact={hs.facts.recap} />.
      </>
    ),
  },
];

const enquirySteps: Step[] = [
  {
    title: "Tell us about your team",
    body: <>Your team size, a date if you have one, and what you&apos;re interested in. It takes about a minute.</>,
  },
  {
    title: "We confirm the details",
    body: (
      <Todo note="How does booking and payment work today (invoice, e-transfer, Stripe)? Adjust this step to match.">
        We reply by email to confirm your date, your team size and the plan.
      </Todo>
    ),
  },
  {
    title: "Your host runs the show",
    body: <>On the day, your Gatherly host joins your call and runs every round.</>,
  },
];

const waitlistSteps: Step[] = [
  { title: "Join the waitlist", body: <>Leave your name and email. It takes a few seconds.</> },
  { title: "We let you know", body: <>We&apos;ll email you as soon as self-hosted experiences launch.</> },
  { title: "Run it your way", body: <>Play a Gatherly experience with your team, anytime and anywhere.</> },
];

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
            <>
              <div
                id="enquiry-form"
                className="rounded-[28px] bg-white p-6 text-ink shadow-[0_44px_100px_-44px_rgba(120,20,30,.55)] sm:p-9 lg:rounded-[36px] lg:p-10"
              >
                <Suspense fallback={<FormSkeleton />}>
                  <ContactForm />
                </Suspense>
              </div>
              <p className="mt-6 text-center text-[16px] leading-relaxed text-white/90">
                Prefer email?{" "}
                <a
                  href={`mailto:${site.email}`}
                  className="break-all font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
                >
                  {site.email}
                </a>
              </p>
            </>
          }
        />
      </div>

      <Section tone="ivory">
        <Reveal>
          <SectionIntro
            eyebrow="What happens next"
            title={
              <>
                A few easy steps, <em>then game on.</em>
              </>
            }
            className="mb-12 md:mb-14"
          />
        </Reveal>
        <ByContactType
          booking={<Steps steps={bookingSteps} />}
          enquiry={<Steps steps={enquirySteps} />}
          waitlist={<Steps steps={waitlistSteps} />}
        />
      </Section>

      <Section tone="cream">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <SectionIntro
              title={
                <>
                  Good <em>to know.</em>
                </>
              }
              lede="Quick answers before you hit send. The full list is on our FAQ page."
            />
            <ButtonLink href="/faq" variant="outline" size="lg" className="mt-8">
              Read all FAQs
            </ButtonLink>
          </Reveal>
          <Reveal delay={120}>
            <FaqAccordion items={featuredFaq} />
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Want a closer look?"
        title={
          <>
            See the show <em>before you book.</em>
          </>
        }
        lede="Watch the demo, see every round and work out the price for your team."
        primary={{ href: `/${hs.slug}`, label: `See ${hs.name}` }}
        secondary={{ href: "/experiences", label: "Explore experiences" }}
      />
    </>
  );
}
