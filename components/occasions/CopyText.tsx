import { Fragment } from "react";
import { Fact } from "@/components/ui/Todo";
import type { Copy } from "@/content/occasions";

/** Renders occasion copy: text, a Fact (highlighted in review mode when unconfirmed), or a run of both. */
export function CopyText({ copy }: { copy: Copy }) {
  if (typeof copy === "string") return <>{copy}</>;
  if (Array.isArray(copy)) {
    return (
      <>
        {copy.map((part, i) => (
          <Fragment key={i}>
            <CopyText copy={part} />
          </Fragment>
        ))}
      </>
    );
  }
  return <Fact fact={copy} />;
}
