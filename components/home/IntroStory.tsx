"use client";

import { useEffect, useRef } from "react";
import type { GlobeInstance } from "@/vendor/globe-scroll/globe-scroll.esm.js";
import { Eyebrow } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/content/site";

/* ------------------------------------------------------------------
   Full-screen scroll intro that opens the homepage (see docs/intro-concepts.md).
   A tall section pins a full-screen stage; the globe kit renders inside it and
   is driven by our own scroll progress, so text and animation stay in sync.

   Scroll (s, 0–1 across the pinned range):
     0 ──────────── STORY_END ──── 1
     story plays     hold: the final hero rests ("extra tick"), then un-pins
   Story progress (p, 0–1) = the globe kit's timeline: globe → beams → people → network.
   Words: a hook, Gatherly's answer, then the brand hero. The animation tells the rest.
   ------------------------------------------------------------------ */

/*
   Length: the section is 250svh, so 1.5 screens of pinned scrolling (one screen felt too short once
   the second line was added). The story uses the first 78%; the rest holds the final hero (the "extra tick").
   Words: "Your team is everywhere." → "Let's gather." (as the beams reach the people and they
   link up) → the brand hero ("Creating moments that matter.").
   As the hero arrives the scene slides right and clears from behind the words, so the headline sits on
   plain coral with the animation beside it, not under it.
*/
/** The globe opens on North America (longitude facing the viewer; it then drifts slowly west). */
const START_LONGITUDE = -90;
/** Under the final hero the scene is pushed right by enlarging it from its left edge, so the globe and
    people move right while the particles and grid still fill the whole width (no empty strip). */
const HERO_ZOOM = 1.2;
/** How much of the scene still shows behind the hero's words (0 = plain coral, 1 = full): a light veil,
    so the particles stay visible without competing with the text (Kareem: "a little transparent"). */
const HERO_MIN = 0.35;
/** Wide screens: from HERO_MIN behind the words the scene fades up to full between HERO_FADE_FROM and
    HERO_FADE_TO (% of the stage width), eased so there's no visible edge. */
const HERO_FADE_FROM = 22;
const HERO_FADE_TO = 84;
/** "Let's gather." and the final hero sit close to the left edge at every width (Kareem, 2026-11-21),
    not in the site's centred `wrap`: 20px on phones, 4vw on tablets, 3.5vw on desktop (50px at 1440). */
const STORY_FRAME = "w-full px-5 sm:px-[4vw] lg:px-[3.5vw]";
/** Phones and tablets (text spans the width): the scene is enlarged the same way, shows at HERO_MIN up to
    HERO_FADE_FROM_NARROW (%) and rises to full at the right edge, and the whole layer fades to HERO_OPACITY_NARROW. */
const HERO_ZOOM_NARROW = 1.25;
const HERO_FADE_FROM_NARROW = 35;
const HERO_OPACITY_NARROW = 0.4;
/** Share of the pinned scroll used by the story; the rest is the hold on the final hero. */
const STORY_END = 0.78;
/** When the opening hook fades out (story progress). */
const HOOK_OUT: [number, number] = [0.18, 0.28];
/** When the second line ("Let's gather.") fades in and out (story progress). */
const GATHER_IN: [number, number] = [0.36, 0.44];
const GATHER_OUT: [number, number] = [0.62, 0.7];
/** When the final hero fades in (story progress). */
const FINAL_IN: [number, number] = [0.72, 0.9];
/** When the scroll cue / skip button fades out (story progress). */
const CUE_OUT: [number, number] = [0.5, 0.62];
/** How far (in story progress) the text may trail the scroll while easing. */
const MAX_LAG = 0.1;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const storyFromScroll = (s: number) => clamp01(s / STORY_END);

/** Fade a text layer: opacity, a small slide, and hide it fully when invisible. */
function show(el: HTMLElement | null, o: number, slide: number) {
  if (!el) return;
  el.style.opacity = String(o);
  el.style.transform = `translate3d(0, ${slide * (1 - o) * 28}px, 0)`;
  el.style.visibility = o < 0.01 ? "hidden" : "visible";
}

export function IntroStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hookRef = useRef<HTMLDivElement>(null);
  const gatherRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const params = new URLSearchParams(window.location.search);
    // Review aid: ?intro=0.5 freezes the story at that point (0 = start, 1 = final hero).
    const jump = params.get("intro");
    const frozen = jump !== null ? clamp01(parseFloat(jump) || 0) : null;
    const instant = frozen !== null;

    /** Scroll progress across the pinned range (0–1). */
    const scrollProgress = () => {
      if (frozen !== null) return frozen * STORY_END;
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      return range > 0 ? clamp01(-rect.top / range) : 1;
    };

    let globe: GlobeInstance | undefined;
    let layer: HTMLElement | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let cancelled = false;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    /**
     * Keep the words readable: soften the globe behind centred text, fade it under left-hand text, and
     * under the final hero (f) push the scene right and leave only a light veil of it behind the words.
     * The mask sits on the layer (fixed to the screen); the push enlarges the canvas inside it.
     */
    const pushScene = (zoom: number, f: number) => {
      if (!canvas) return;
      canvas.style.transformOrigin = "0 50%";
      canvas.style.transform = f > 0 ? `scale(${1 + (zoom - 1) * f})` : "";
    };

    const fadeGlobeBehindText = (hook: number, left: number, f: number) => {
      if (!layer) return;
      if (desktop.matches) {
        // Blend the left-hand line's mask (softened up to 28%, full by 62%) into the hero's long, eased fade.
        const soft = 1 - 0.75 * left;
        const stops: string[] = [];
        for (let x = 0; x <= 100; x += 4) {
          const before = lerp(soft, 1, clamp01((x - 28) / 34));
          const hero = lerp(HERO_MIN, 1, smoothstep(HERO_FADE_FROM, HERO_FADE_TO, x));
          stops.push(`rgba(0,0,0,${lerp(before, hero, f).toFixed(3)}) ${x}%`);
        }
        layer.style.opacity = "1";
        layer.style.maskImage = `linear-gradient(90deg, ${stops.join(", ")})`;
        pushScene(HERO_ZOOM, f);
      } else {
        const a = 1 - (1 - HERO_MIN) * f;
        layer.style.maskImage = f > 0 ? `linear-gradient(90deg, rgba(0,0,0,${a}) ${HERO_FADE_FROM_NARROW * f}%, #000 100%)` : "";
        layer.style.opacity = String(1 - Math.max(0.3 * hook, 0.35 * left, (1 - HERO_OPACITY_NARROW) * f));
        pushScene(HERO_ZOOM_NARROW, f);
      }
    };

    import("@/vendor/globe-scroll/globe-scroll.esm.js")
      .then(({ mount }) => {
        if (cancelled) return;
        globe = mount(stage, {
          mode: "banner",
          // Kareem's pick: the "people" build with white glow and white chat bubbles, on the coral hero
          // gradient, one background for the whole story.
          palette: "light",
          iconColors: { chat: "#ffffff" },
          shiftX: 0.1,
          globe: { startLongitude: START_LONGITUDE },
          skipIntro: instant,
          progress: reduced ? 1 : storyFromScroll(scrollProgress()),
        });
        layer = stage.querySelector<HTMLElement>(".globe-scroll");
        canvas = layer?.querySelector("canvas") ?? null;
        // Reduced motion shows only the final hero, so fade the globe behind its text once.
        if (reduced) fadeGlobeBehindText(0, 0, 1);
      })
      .catch(() => {
        /* Decorative: the stage still works without the animation. */
      });

    let smooth = reduced ? 1 : storyFromScroll(scrollProgress());
    let last = performance.now();
    let raf = 0;
    let running = false;

    const setHeader = (on: boolean) => {
      if (on) root.dataset.intro = "";
      else delete root.dataset.intro;
    };

    const apply = (p: number, s: number) => {
      const hook = 1 - smoothstep(HOOK_OUT[0], HOOK_OUT[1], p);
      show(hookRef.current, hook, -1);

      const gather = Math.min(smoothstep(GATHER_IN[0], GATHER_IN[1], p), 1 - smoothstep(GATHER_OUT[0], GATHER_OUT[1], p));
      show(gatherRef.current, gather, p < (GATHER_IN[0] + GATHER_OUT[1]) / 2 ? 1 : -1);

      const f = smoothstep(FINAL_IN[0], FINAL_IN[1], p);
      show(finalRef.current, f, 1);
      if (finalRef.current) finalRef.current.style.pointerEvents = f > 0.6 ? "auto" : "none";

      if (cueRef.current) {
        const c = 1 - smoothstep(CUE_OUT[0], CUE_OUT[1], p);
        cueRef.current.style.opacity = String(c);
        cueRef.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
      }

      // Round the bottom corners only as the stage starts to leave.
      const r = 36 * smoothstep(0.95, 1, s);
      stage.style.borderBottomLeftRadius = `${r}px`;
      stage.style.borderBottomRightRadius = `${r}px`;

      fadeGlobeBehindText(hook, gather, f);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 20);
      last = now;
      const s = scrollProgress();
      const target = storyFromScroll(s);
      // Same easing as the globe kit, so the text and the animation move together.
      smooth = instant ? target : smooth + (target - smooth) * (1 - Math.exp(-dt * 3.5));
      // Fast scrolls / slow devices: never trail far behind, and land exactly on the start or
      // the final hero once the stage starts to move away.
      smooth = Math.min(Math.max(smooth, target - MAX_LAG), target + MAX_LAG);
      if (s >= 1 || s <= 0) smooth = target;
      if (!reduced) {
        globe?.setProgress(target);
        apply(smooth, s);
      }
      const rect = section.getBoundingClientRect();
      // See-through header only while the intro is pinned; solid again as soon as it starts to leave.
      setHeader(rect.top <= 1 && rect.bottom >= window.innerHeight - 2);
      if (running) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (running && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
        if (!running) setHeader(false);
      },
      { rootMargin: "50px" },
    );
    io.observe(section);
    if (!reduced) apply(smooth, scrollProgress());

    return () => {
      cancelled = true;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      globe?.destroy();
      setHeader(false);
    };
  }, []);

  /** "Skip intro" lands on the final hero, at the start of its hold. */
  const skipToHero = () => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: top + STORY_END * (section.offsetHeight - window.innerHeight),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-hero-title"
      className="relative -mt-[76px] h-[250svh] motion-reduce:h-auto"
    >
      <div
        ref={stageRef}
        className="bg-hero sticky top-0 h-[100svh] overflow-hidden text-white motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-[100svh] motion-reduce:rounded-b-[36px]"
      >
        {/* Opening hook */}
        <div
          ref={hookRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pt-[76px] text-center motion-reduce:hidden"
        >
          <div className="wrap flex justify-center">
            <div className="relative max-w-4xl [text-shadow:0_2px_32px_rgba(120,14,36,.45)] before:pointer-events-none before:absolute before:-inset-x-20 before:-inset-y-14 before:-z-10 before:bg-[radial-gradient(closest-side,rgba(150,20,45,.5),transparent)]">
              <p className="display text-[clamp(44px,7vw,104px)]">Your team is everywhere.</p>
            </div>
          </div>
        </div>

        {/* Second line: Gatherly's answer, as the people link up */}
        <div
          ref={gatherRef}
          className="pointer-events-none invisible absolute inset-0 z-10 flex items-center pt-[76px] opacity-0 motion-reduce:hidden"
        >
          <div className={STORY_FRAME}>
            <div className="relative max-w-2xl [text-shadow:0_2px_32px_rgba(120,14,36,.45)] before:pointer-events-none before:absolute before:-inset-x-20 before:-inset-y-14 before:-z-10 before:bg-[radial-gradient(closest-side,rgba(150,20,45,.36),transparent)]">
              <p className="display text-[clamp(44px,7vw,104px)]">Let&rsquo;s gather.</p>
            </div>
          </div>
        </div>

        {/* Final frame: the brand hero */}
        <div
          ref={finalRef}
          className="invisible absolute inset-0 z-20 flex items-center pt-[76px] opacity-0 motion-reduce:visible motion-reduce:relative motion-reduce:min-h-[100svh] motion-reduce:opacity-100"
        >
          <div className={STORY_FRAME}>
            <div className="max-w-[680px] lg:max-w-[58%]">
              <Eyebrow tone="white" className="mb-6">
                Welcome to {site.name}
              </Eyebrow>

              <h1 id="home-hero-title" className="display text-[40px] sm:text-[clamp(40px,6.2vw,52px)] lg:text-[clamp(44px,5.4vw,78px)]">
                Creating moments that matter.
              </h1>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/90">
                Interactive virtual team-building experiences for teams everywhere to connect, celebrate, and have fun.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ButtonLink href="/experiences" variant="light" size="lg">
                  Plan your team&rsquo;s event
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue + skip */}
        <div
          ref={cueRef}
          className="absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-3 motion-reduce:hidden sm:bottom-8"
        >
          <span aria-hidden="true" className="flex flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-white/70">
            Scroll
            <span className="relative block h-10 w-px overflow-hidden bg-white/25">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-white motion-safe:animate-[intro-cue_1.8s_ease-in-out_infinite]" />
            </span>
          </span>
          <button
            type="button"
            onClick={skipToHero}
            className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/85 ring-1 ring-white/30 backdrop-blur-sm transition-colors hover:bg-white hover:text-ink"
          >
            Skip intro
          </button>
        </div>
      </div>
    </section>
  );
}
