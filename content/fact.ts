/**
 * Every piece of content that isn't confirmed yet is a `Fact` with
 * `confirmed: false`. Render it with <Fact> (components/ui/Todo.tsx) so it
 * shows up highlighted in review mode (?review). NEVER present an unconfirmed
 * value as a plain string.
 */
export type Fact = {
  text: string;
  confirmed: boolean;
  /** Why it needs confirming / what to ask Kareem. Shown as a tooltip in review mode. */
  note?: string;
};

export const confirmed = (text: string): Fact => ({ text, confirmed: true });

export const toConfirm = (text: string, note: string): Fact => ({
  text,
  confirmed: false,
  note,
});
