import { booking } from "@/content/booking";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import { site } from "@/content/site";
import { Todo, Fact } from "@/components/ui/Todo";
import { cad, money, teamsLabel, type Quote } from "@/lib/booking";

/**
 * The live price: $25 CAD × people, updated as the headcount changes, with the
 * notes that matter at each size. It's a visual summary; the sentence screen
 * readers hear is announced separately by the form (debounced), so typing
 * "25" doesn't read out "$50", then "$625".
 */
export function QuotePanel({
  quote,
  when,
  headcountError = false,
}: {
  quote: Quote;
  when: string | null;
  /** The headcount field is already showing its own error ("needs at least 4 players"), so don't say it twice. */
  headcountError?: boolean;
}) {
  const big = "font-display text-[clamp(44px,7vw,60px)] font-bold leading-none tracking-[-0.05em] tabular-nums text-ink";
  const unit = "text-[0.38em] font-bold tracking-[-0.02em] text-muted";

  return (
    <section aria-label="Your quote" className="rounded-[24px] bg-cream p-5 ring-1 ring-line/70 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="eyebrow text-red">Your quote</p>
        {quote.kind === "standard" && <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-muted">Estimate</p>}
      </div>

      {quote.kind === "empty" || quote.kind === "invalid" ? (
        <>
          <p className={`mt-3 ${big}`}>
            {money(hs.price.amount)} <span className={unit}>{hs.price.currency} per person</span>
          </p>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">
            {quote.kind === "empty" ? "Add your headcount to see your total." : "Enter a whole number of people to see your total."}
          </p>
        </>
      ) : quote.kind === "too-few" ? (
        <>
          {headcountError ? (
            <p className={`mt-3 ${big}`}>
              {money(hs.price.amount)} <span className={unit}>{hs.price.currency} per person</span>
            </p>
          ) : (
            <p className="mt-3 font-display text-[26px] font-bold leading-tight tracking-[-0.03em] text-ink">
              <Fact fact={booking.facts.tooFew} />
            </p>
          )}
          <p className="mt-2 text-[16px] leading-relaxed text-muted">
            Got a smaller group? Email us at{" "}
            <a href={`mailto:${site.email}`} className="whitespace-nowrap font-semibold text-ink underline decoration-red/50 underline-offset-4 hover:text-red">
              {site.email}
            </a>{" "}
            and we&apos;ll see what we can do.
          </p>
        </>
      ) : quote.kind === "custom" ? (
        <>
          <p className={`mt-3 ${big}`}>Let&apos;s talk.</p>
          <p className="mt-3 text-[16px] leading-relaxed text-ink">
            <Fact fact={booking.facts.overMax} />
          </p>
          <p className="mt-2 text-[16px] leading-relaxed text-muted">
            <Todo note="Kit 02: 'It's per person at every size.' Two shows: kit F20.">
              At {cad(quote.perPerson)} per person, {quote.players.toLocaleString("en-CA")} players is about {cad(quote.subtotal)}
              {quote.shows > 1 ? `, across ${quote.shows} shows` : ""}.
            </Todo>{" "}
            Send your request and we&apos;ll put together a plan and a quote.
          </p>
        </>
      ) : (
        <>
          <p className={`mt-3 ${big}`}>
            {money(quote.total)} <span className={unit}>{hs.price.currency}</span>
          </p>
          <p className="mt-3 text-[16px] font-semibold text-ink">
            <span className="tabular-nums">{quote.players.toLocaleString("en-CA")}</span> {quote.players === 1 ? "person" : "people"} &times;{" "}
            {cad(quote.perPerson)} &middot; <Fact fact={hs.facts.duration} />, hosted
          </p>
          {quote.minimumApplied && (
            <p className="mt-1 text-[15px] text-muted">
              <Todo note="Minimum charge (kit F12, spec 07 Q1).">Includes the {cad(booking.minimumCharge ?? 0)} minimum.</Todo>
            </p>
          )}
          {when && <p className="mt-1 text-[16px] text-ink">{when}</p>}
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            That&apos;s {teamsLabel(quote.teams)}, <Fact fact={booking.facts.teams} />.
            {quote.size === "small" && (
              <>
                {" "}
                <Fact fact={booking.facts.smallGroup} />
              </>
            )}
            {quote.size === "big" && (
              <>
                {" "}
                <Fact fact={booking.facts.bigGroup} />
              </>
            )}
          </p>
        </>
      )}

      {(quote.kind === "standard" || quote.kind === "custom" || quote.kind === "empty") && (
        <p className="mt-4 border-t border-line/70 pt-4 text-[15px] leading-relaxed text-muted">
          <Fact fact={hs.price.taxNote} />. <Fact fact={hs.facts.payment} /> <Fact fact={hs.facts.payLater} />
        </p>
      )}
    </section>
  );
}
