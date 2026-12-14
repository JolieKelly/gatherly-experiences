import Image from "next/image";
import type { ReactNode } from "react";
import { holidayShowdown } from "@/content/holiday-showdown";
import { Chip } from "@/components/ui/brand";
import { Fact } from "@/components/ui/Todo";
import { interestCategory } from "@/lib/enquiries";

/**
 * A small card under the experience select confirming what the person is
 * enquiring about. Updates as the select changes.
 */
export function ExperienceContext({
  value,
  waitlist = false,
  onBook,
}: {
  value: string;
  waitlist?: boolean;
  /** When given, the Holiday Showdown card offers the instant quote instead. */
  onBook?: () => void;
}) {
  if (waitlist) {
    return (
      <Card
        thumb={<GradientThumb label="DIY" />}
        chip={<Chip>Coming soon</Chip>}
        title="Self-hosted experiences"
        body="We're creating flexible experiences you'll be able to run yourself, anytime and anywhere. Join the waitlist and we'll let you know when they launch."
      />
    );
  }

  if (value === holidayShowdown.slug) {
    return (
      <Card
        thumb={
          <Image
            src={holidayShowdown.image.src}
            alt=""
            width={144}
            height={144}
            sizes="72px"
            className="size-full object-cover"
          />
        }
        chip={<Chip tone="live">Booking now</Chip>}
        title={holidayShowdown.name}
        body={
          <>
            {holidayShowdown.price.display}. <Fact fact={holidayShowdown.bookingWindow} />.
            {onBook && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={onBook}
                  className="font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red"
                >
                  Get an instant quote instead
                </button>
              </>
            )}
          </>
        }
      />
    );
  }

  const category = interestCategory(value);
  if (category) {
    return (
      <Card
        thumb={
          category.image ? (
            <Image src={category.image.src} alt="" width={144} height={144} sizes="72px" className="size-full object-cover" />
          ) : (
            <GradientThumb label={category.number} />
          )
        }
        chip={<Chip>In development</Chip>}
        title={category.title}
        body={`${category.pitch} Register your interest and we'll let you know when it's ready to book.`}
      />
    );
  }

  return null;
}

function Card({
  thumb,
  chip,
  title,
  body,
}: {
  thumb: ReactNode;
  chip: ReactNode;
  title: string;
  body: ReactNode;
}) {
  return (
    <div className="mt-3 flex items-start gap-4 rounded-[20px] bg-sand/70 p-3.5 ring-1 ring-blush sm:items-center">
      <div className="size-[72px] shrink-0 overflow-hidden rounded-2xl bg-blush">{thumb}</div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="font-display text-[17px] font-bold tracking-[-0.02em] text-ink">{title}</p>
          {chip}
        </div>
        <p className="mt-1 text-[15px] leading-snug text-muted">{body}</p>
      </div>
    </div>
  );
}

function GradientThumb({ label }: { label: string }) {
  return (
    <div className="grid size-full place-items-center bg-linear-to-br from-blush to-peach font-display text-lg font-extrabold tracking-[-0.03em] text-red">
      {label}
    </div>
  );
}
