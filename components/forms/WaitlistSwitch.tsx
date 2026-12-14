"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { presetFromQuery } from "@/lib/enquiries";

/**
 * Shows the content for what /contact is showing: the Holiday Showdown quote
 * (`booking`), the general enquiry form (`enquiry`) or the self-hosted
 * waitlist (`waitlist`). All versions are rendered on the server and passed
 * in, so only the choice happens here. Without `booking`, the booking mode
 * shows `enquiry`. Wrap in <Suspense> (useSearchParams + Cache Components).
 */
export function WaitlistSwitch({ booking, enquiry, waitlist }: { booking?: ReactNode; enquiry: ReactNode; waitlist: ReactNode }) {
  const { mode } = presetFromQuery(useSearchParams());
  return <>{mode === "waitlist" ? waitlist : mode === "booking" && booking !== undefined ? booking : enquiry}</>;
}
