"use client";

import Link from "next/link";
import { useState } from "react";
import { mainNav, primaryCta } from "@/content/site";
import { ButtonLink } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/brand";

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/[0.07] bg-white/90 backdrop-blur-md transition-[background-color,border-color] duration-300 [html[data-intro]_&]:border-transparent [html[data-intro]_&]:bg-transparent [html[data-intro]_&]:backdrop-blur-none">
      <div className="wrap flex h-[76px] items-center gap-6">
        <Wordmark className="text-[26px] transition-colors duration-300 [html[data-intro]_&]:text-white" />

        <nav aria-label="Main" className="ml-auto hidden items-center gap-5 lg:flex xl:gap-7">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative whitespace-nowrap text-[15px] font-semibold text-ink transition-colors hover:text-red [html[data-intro]_&]:text-white [html[data-intro]_&]:hover:text-white/70"
            >
              {item.highlight && (
                <span
                  aria-hidden="true"
                  className="absolute -left-3 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-red animate-pulse [html[data-intro]_&]:bg-white"
                />
              )}
              {item.label}
            </Link>
          ))}
        </nav>

        <ButtonLink
          href={primaryCta.href}
          className="ml-2 max-lg:hidden [html[data-intro]_&]:bg-white [html[data-intro]_&]:text-ink [html[data-intro]_&]:hover:bg-red [html[data-intro]_&]:hover:text-white"
        >
          {primaryCta.label}
        </ButtonLink>

        <button
          type="button"
          className="ml-auto inline-flex size-11 flex-col items-center justify-center gap-[5px] rounded-full border border-line bg-white lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`block h-0.5 w-5 bg-ink transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
          <span className={`block h-0.5 w-5 bg-ink transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
        </button>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-line bg-white lg:hidden"
      >
        <nav aria-label="Mobile" className="wrap flex flex-col py-4">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="flex items-center justify-between border-b border-line/70 py-4 font-display text-xl font-bold tracking-tight text-ink"
            >
              {item.label}
              {item.highlight && (
                <span className="rounded-full bg-red px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                  Booking now
                </span>
              )}
            </Link>
          ))}
          <ButtonLink href={primaryCta.href} size="lg" className="mt-6" onClick={close}>
            {primaryCta.label}
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
