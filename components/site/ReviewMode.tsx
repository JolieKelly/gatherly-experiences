"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "gatherly-review";

/**
 * Review mode: add ?review to any URL to highlight unconfirmed content
 * (<Todo>/<Fact>), ?review=off to turn it off. Remembered in localStorage.
 */
export function ReviewMode() {
  const pathname = usePathname();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("review");
    if (param === "off") localStorage.removeItem(KEY);
    else if (param !== null) localStorage.setItem(KEY, "1");

    const on = localStorage.getItem(KEY) === "1";
    if (on) document.documentElement.dataset.review = "";
    else delete document.documentElement.dataset.review;

    // Count after the page has painted.
    const id = window.setTimeout(() => {
      setCount(on ? document.querySelectorAll("[data-todo]").length : null);
    }, 300);
    return () => window.clearTimeout(id);
  }, [pathname]);

  if (count === null) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex items-center gap-3 rounded-full bg-ink py-2 pl-4 pr-2 text-xs font-semibold text-white shadow-xl">
      <span className="inline-block size-2 rounded-full bg-[#ffd84d]" aria-hidden="true" />
      Review mode: {count} {count === 1 ? "item" : "items"} to confirm on this page
      <a href="?review=off" className="rounded-full bg-white/15 px-3 py-1 hover:bg-white/25">
        Turn off
      </a>
    </div>
  );
}
