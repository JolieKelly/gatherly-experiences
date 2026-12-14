"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import type { GlobeInstance, GlobeOptions } from "@/vendor/globe-scroll/globe-scroll.esm.js";

type GlobeSectionProps = {
  /** Options passed to the globe kit's mount(). Defaults: banner mode, light palette. */
  globe?: GlobeOptions;
} & ComponentPropsWithoutRef<"section">;

/**
 * A <section> with the Gatherly 3D globe animation rendered behind its content
 * and in front of its background (the kit sets `isolation: isolate` and puts a
 * canvas layer at z-index -1). Give the section its own background (e.g. bg-hero),
 * `relative overflow-hidden`, and keep content in normal flow or z-10.
 *
 * The animation code is a vendored copy (vendor/globe-scroll); it is loaded
 * lazily in the browser, pauses off-screen, respects reduced motion, and skips
 * itself when WebGL isn't available, so the section still looks complete without it.
 */
export function GlobeSection({ globe, children, ...rest }: GlobeSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const optionsKey = JSON.stringify(globe ?? {});

  useEffect(() => {
    let instance: GlobeInstance | undefined;
    let cancelled = false;
    const options = JSON.parse(optionsKey) as GlobeOptions;

    import("@/vendor/globe-scroll/globe-scroll.esm.js")
      .then(({ mount }) => {
        if (cancelled || !ref.current) return;
        instance = mount(ref.current, { mode: "banner", palette: "light", ...options });
      })
      .catch(() => {
        /* Animation is decorative: fail silently. */
      });

    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [optionsKey]);

  return (
    <section ref={ref} {...rest}>
      {children}
    </section>
  );
}
