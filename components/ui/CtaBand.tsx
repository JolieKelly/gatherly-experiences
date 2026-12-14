import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { Eyebrow } from "./brand";
import { Rings } from "./Rings";

type Cta = { href: string; label: string };

/** The closing call to action: coral gradient panel with orbit rings. One per page, near the end. */
export function CtaBand({
  eyebrow,
  title,
  lede,
  primary,
  secondary,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  primary: Cta;
  secondary?: Cta;
}) {
  return (
    <section className="py-14 md:py-28">
      <div className="wrap">
        <div className="bg-hero relative overflow-hidden rounded-[36px] px-7 py-[3.5rem] text-white sm:px-12 sm:py-[4.5rem] md:px-16 md:py-[5.5rem]">
          <Rings />
          <div className="relative z-10 grid gap-8 sm:gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              {eyebrow && (
                <Eyebrow tone="white" className="mb-5">
                  {eyebrow}
                </Eyebrow>
              )}
              <h2 className="display text-[clamp(40px,5vw,72px)] [&_em]:not-italic [&_em]:text-blush">{title}</h2>
              {lede && <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:mt-6">{lede}</p>}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:w-fit lg:flex-col lg:items-stretch lg:justify-self-end">
              <ButtonLink href={primary.href} variant="light" size="lg">
                {primary.label}
              </ButtonLink>
              {secondary && (
                <ButtonLink href={secondary.href} variant="outline-light" size="lg">
                  {secondary.label}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
