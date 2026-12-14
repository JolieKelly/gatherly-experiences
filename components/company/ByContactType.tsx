import { Suspense, type ReactNode } from "react";
import { WaitlistSwitch } from "@/components/forms/WaitlistSwitch";
import { booking as bookingRules } from "@/content/booking";

/**
 * Shows `booking` (the Holiday Showdown quote, /contact's default), `enquiry`
 * (?type=enquiry or ?interest=…) or `waitlist` (?type=waitlist).
 * All versions render on the server; the default one is the Suspense fallback,
 * so the static shell is never empty (useSearchParams + Cache Components).
 */
export function ByContactType({ booking, enquiry, waitlist }: { booking?: ReactNode; enquiry: ReactNode; waitlist: ReactNode }) {
  return (
    <Suspense fallback={bookingRules.contactDefault === "booking" && booking !== undefined ? booking : enquiry}>
      <WaitlistSwitch booking={booking} enquiry={enquiry} waitlist={waitlist} />
    </Suspense>
  );
}
