import { Todo } from "@/components/ui/Todo";

/** A round from `content/holiday-showdown.ts`. `pending`: confirmed name, but its format still needs confirming. */
export type Round = {
  number: number;
  name: string;
  format: string;
  description: string;
  example: string | null;
  confirmed: boolean;
  note?: string;
  pending?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One Holiday Showdown round as a white card: number, format, name,
 * description and an example question. An unconfirmed round renders as a
 * quieter dashed card with every detail wrapped in <Todo>.
 */
export function RoundCard({ round }: { round: Round }) {
  if (!round.confirmed) {
    const note = round.note || "This round's details need confirming.";
    return (
      <article className="flex h-full flex-col rounded-[28px] border-2 border-dashed border-line bg-white/45 p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-[36px] font-extrabold sm:text-[44px] leading-none tracking-[-0.06em] text-ink/20">
            {pad(round.number)}
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-muted ring-1 ring-line">
            <Todo note={note}>{round.format}</Todo>
          </span>
        </div>
        <h3 className="mt-5 font-display sm:mt-6 text-2xl font-bold leading-tight tracking-[-0.03em] text-ink/70">
          <Todo note={note}>{round.name}</Todo>
        </h3>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          <Todo note={note}>{round.description}</Todo>
        </p>
      </article>
    );
  }

  const pending = round.pending ?? null;
  const maybeTodo = (text: string) => (pending ? <Todo note={pending}>{text}</Todo> : text);

  return (
    <article className="flex h-full flex-col rounded-[28px] bg-white p-6 ring-1 ring-line/70 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(241,61,85,.45)] sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <span className="font-display text-[36px] font-extrabold sm:text-[44px] leading-none tracking-[-0.06em] text-red">
          {pad(round.number)}
        </span>
        <span className="rounded-full bg-sand px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
          {maybeTodo(round.format)}
        </span>
      </div>
      <h3 className="mt-5 font-display sm:mt-6 text-2xl font-bold leading-tight tracking-[-0.03em] text-ink">
        <span className="sr-only">Round {round.number}: </span>
        {round.name}
      </h3>
      <p className="mt-2 text-[16px] leading-relaxed text-muted">{maybeTodo(round.description)}</p>
      {round.example && (
        <div className="mt-auto pt-5 sm:pt-6">
          <div className="rounded-[20px] bg-ivory px-5 py-4">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-red">Example question</p>
            <p className="mt-1.5 text-[16px] font-semibold leading-snug text-ink">&ldquo;{maybeTodo(round.example)}&rdquo;</p>
          </div>
        </div>
      )}
    </article>
  );
}
