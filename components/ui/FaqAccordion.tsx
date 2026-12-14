import type { FaqItem } from "@/content/faq";
import { Fact } from "./Todo";

/**
 * The one FAQ list for V3 (home teaser, product page, /faq). Native <details>,
 * no JS. Answers render through <Fact> so unconfirmed ones show in review mode.
 */
export function FaqAccordion({
  items,
  defaultOpen,
}: {
  /** Any question with an id and Fact answers (content/faq.ts, or an occasion page's own FAQs). */
  items: Pick<FaqItem, "id" | "question" | "answer" | "answerList">[];
  defaultOpen?: string;
}) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-[28px] bg-white ring-1 ring-line/70">
      {items.map((item) => (
        <details key={item.id} id={`faq-${item.id}`} className="group" open={item.id === defaultOpen}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-6 text-left font-display text-lg font-bold tracking-tight text-ink transition-colors hover:text-red sm:px-8 [&::-webkit-details-marker]:hidden">
            {item.question}
            <span
              aria-hidden="true"
              className="relative grid size-9 shrink-0 place-items-center rounded-full bg-sand text-red transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-red group-open:text-white"
            >
              <span className="absolute h-0.5 w-3.5 rounded bg-current" />
              <span className="absolute h-3.5 w-0.5 rounded bg-current" />
            </span>
          </summary>
          <div className="space-y-3 px-6 pb-7 text-[17px] leading-relaxed text-muted sm:px-8">
            {item.answer.map((fact, i) => (
              <p key={i}>
                <Fact fact={fact} />
              </p>
            ))}
            {item.answerList && (
              <ul className="list-disc space-y-1 pl-6">
                {item.answerList.map((fact, i) => (
                  <li key={i}>
                    <Fact fact={fact} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
