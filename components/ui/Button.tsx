import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Arrow } from "./Arrow";

export type ButtonVariant = "dark" | "coral" | "light" | "outline" | "outline-light";
export type ButtonSize = "md" | "lg";

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-sans font-bold whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  /** Default primary on light backgrounds (v1 header CTA). */
  dark: "bg-ink text-white hover:bg-red shadow-[0_10px_24px_-12px_rgba(39,36,33,.6)]",
  /** Primary in content areas when you want brand colour. */
  coral: "bg-red text-white hover:bg-ink shadow-[0_12px_28px_-12px_rgba(240,79,71,.8)]",
  /** Primary on the coral hero / coral bands (v1 hero CTA). */
  light: "bg-white text-red hover:bg-ink hover:text-white",
  /** Secondary on light backgrounds. */
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white",
  /** Secondary on coral / dark backgrounds. */
  "outline-light": "border border-white/50 text-white hover:bg-white hover:text-red",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-[13px]",
  lg: "h-14 px-7 text-[15px]",
};

export function buttonClasses(variant: ButtonVariant = "dark", size: ButtonSize = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Show the Gatherly arrow after the label (default true). */
  arrow?: boolean;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "children">;

/** A link styled as a Gatherly pill button. Use for all CTAs. */
export function ButtonLink({
  href,
  variant = "dark",
  size = "md",
  arrow = true,
  className = "",
  children,
  ...rest
}: ButtonLinkProps) {
  const isExternal = href.startsWith("mailto:") || href.startsWith("http");
  const content = (
    <>
      {children}
      {arrow && <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />}
    </>
  );
  if (isExternal) {
    return (
      <a href={href} className={buttonClasses(variant, size, className)}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {content}
    </Link>
  );
}

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
} & ComponentPropsWithoutRef<"button">;

/** A real <button> (forms) with the same look. */
export function Button({ variant = "dark", size = "md", arrow = false, className = "", children, ...rest }: ButtonProps) {
  return (
    <button className={buttonClasses(variant, size, className)} {...rest}>
      {children}
      {arrow && <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />}
    </button>
  );
}
