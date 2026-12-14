import type { ReactNode } from "react";
import type { Fact as FactType } from "@/content/fact";

/**
 * Marks content that still needs Kareem's confirmation. Looks normal on the
 * site; highlighted with a dashed yellow outline in review mode (?review).
 */
export function Todo({ note, children }: { note: string; children: ReactNode }) {
  return (
    <span data-todo="" title={`To confirm: ${note}`}>
      {children}
    </span>
  );
}

/** Renders a Fact from /content. Unconfirmed facts are wrapped in <Todo>. */
export function Fact({ fact }: { fact: FactType }) {
  if (fact.confirmed) return <>{fact.text}</>;
  return <Todo note={fact.note ?? "Needs confirming"}>{fact.text}</Todo>;
}
