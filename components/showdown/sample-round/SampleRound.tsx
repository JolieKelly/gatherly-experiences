"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Arrow } from "@/components/ui/Arrow";
import { buttonClasses } from "@/components/ui/Button";
import { Fact } from "@/components/ui/Todo";
import { holidayShowdown as hs } from "@/content/holiday-showdown";
import {
  fullShow,
  sampleMaxScore,
  sampleQuestions,
  sampleRounds,
  scoreBand,
  type ChoiceQuestion,
  type CountdownQuestion,
  type PuzzleQuestion,
  type SampleQuestion,
} from "@/content/sample-round";
import { AnswerMatcher, answerKey, type MatchResult } from "@/lib/answer-match";
import { markVia } from "@/components/booking/client";
import { BallArt, EnvelopeArt, MemoArt, ShootingStarArt, SnowflakeArt, envelopeBackdrop } from "./art";
import { CountdownDisc, Stage, StateIcon, TimerRing, type Room } from "./stage";

/*
 * The Holiday Showdown sample round: a solo, in-browser slice of the show.
 * One player's phone and the shared stage in one: the question, a countdown,
 * lock in, then the reveal with its picture and a running score. Ends on the
 * score, a share, a replay and the booking request (#book, below the round).
 *
 * States: intro → round card → open → closing ("Locked in" / "Time's up!")
 *         → reveal (answer marked, then the picture and the card) → … → final.
 * The clock only runs while the stage is on screen and the tab is visible.
 */

/** The instant quote and booking request, further down the same page. */
const BOOK_HREF = "#book";
const LETTERS = ["A", "B", "C", "D"] as const;
const BEST_KEY = "gatherly:sample-round:best";
const TOTAL = sampleQuestions.length;
const HEADER_OFFSET = 88;

/* ------------------------------------------------------------------ */
/* Game logic (pure)                                                   */
/* ------------------------------------------------------------------ */

type Graded = {
  correct: boolean;
  points: number;
  timedOut: boolean;
  skipped?: boolean;
  choice?: number;
  text?: string;
  step?: 3 | 2 | 1;
  match?: MatchResult;
  nearMiss?: string;
};

type Phase =
  | { kind: "intro" }
  | { kind: "round"; q: number }
  | { kind: "open"; q: number }
  | { kind: "closing"; q: number; why: "locked" | "timeout" }
  | { kind: "reveal"; q: number }
  | { kind: "final" };

type State = {
  phase: Phase;
  results: (Graded | null)[];
  relaxed: boolean;
  choice: number | null;
  text: string;
  /** Active milliseconds spent on the open question. */
  elapsed: number;
  /** Inline message under the lock button ("Pick an answer first."). */
  hint: string | null;
  /** Reveal: the answer card (and picture) are showing. */
  showCard: boolean;
  /** Increments on every replay. */
  run: number;
};

type Action =
  | { type: "start" }
  | { type: "go" }
  | { type: "tick"; dt: number }
  | { type: "choose"; i: number }
  | { type: "type"; text: string }
  | { type: "lock" }
  | { type: "closed" }
  | { type: "card" }
  | { type: "next" }
  | { type: "skip" }
  | { type: "replay" }
  | { type: "relaxed"; on: boolean };

const matchers = new Map<string, AnswerMatcher>();
function matcherFor(q: PuzzleQuestion | CountdownQuestion) {
  let m = matchers.get(q.id);
  if (!m) {
    m = new AnswerMatcher(q);
    matchers.set(q.id, m);
  }
  return m;
}

export function totalMs(q: SampleQuestion, relaxed: boolean) {
  const seconds = q.kind === "countdown" ? q.stepSeconds * 3 : q.seconds;
  return seconds * 1000 * (relaxed ? 1.5 : 1);
}

function stepAt(q: CountdownQuestion, elapsed: number, relaxed: boolean): 3 | 2 | 1 {
  const per = totalMs(q, relaxed) / 3;
  return elapsed < per ? 3 : elapsed < per * 2 ? 2 : 1;
}

function nearMissFor(q: PuzzleQuestion | CountdownQuestion, text: string) {
  const key = answerKey(text);
  return Object.entries(q.nearMiss).find(([k]) => answerKey(k) === key)?.[1];
}

function grade(q: SampleQuestion, s: State, why: "locked" | "timeout"): Graded {
  const timedOut = why === "timeout";
  if (q.kind === "choice") {
    if (s.choice === null) return { correct: false, points: 0, timedOut };
    const correct = s.choice === q.answer;
    return { correct, points: correct ? 10 : 0, timedOut, choice: s.choice };
  }
  const text = s.text.trim();
  if (!text) return { correct: false, points: 0, timedOut };
  const match = matcherFor(q).match(text);
  // Round 6: a time-out locks the current answer at step 1 (spec 01).
  const step = q.kind === "countdown" ? (timedOut ? 1 : stepAt(q, s.elapsed, s.relaxed)) : undefined;
  const worth = q.kind === "countdown" && step ? q.points[3 - step] : 10;
  return {
    correct: match.correct,
    points: match.correct ? worth : 0,
    timedOut,
    text,
    step,
    match,
    nearMiss: match.correct ? undefined : nearMissFor(q, text),
  };
}

const freshQuestion = { choice: null, text: "", elapsed: 0, hint: null, showCard: false } as const;

function initialState(): State {
  return { phase: { kind: "intro" }, results: sampleQuestions.map(() => null), relaxed: false, run: 0, ...freshQuestion };
}

function close(s: State, q: number, why: "locked" | "timeout"): State {
  const results = [...s.results];
  results[q] = grade(sampleQuestions[q], s, why);
  return { ...s, results, hint: null, phase: { kind: "closing", q, why } };
}

function reducer(s: State, a: Action): State {
  const p = s.phase;
  switch (a.type) {
    case "relaxed":
      return { ...s, relaxed: a.on };
    case "start":
    case "replay":
      return {
        ...s,
        ...freshQuestion,
        results: sampleQuestions.map(() => null),
        phase: { kind: "round", q: 0 },
        run: a.type === "replay" ? s.run + 1 : s.run,
      };
    case "go":
      return p.kind === "round" ? { ...s, ...freshQuestion, phase: { kind: "open", q: p.q } } : s;
    case "choose":
      return p.kind === "open" && sampleQuestions[p.q].kind === "choice" ? { ...s, choice: a.i, hint: null } : s;
    case "type":
      return p.kind === "open" ? { ...s, text: a.text.slice(0, 40), hint: null } : s;
    case "tick": {
      if (p.kind !== "open") return s;
      const limit = totalMs(sampleQuestions[p.q], s.relaxed);
      const elapsed = s.elapsed + a.dt;
      return elapsed >= limit ? close({ ...s, elapsed: limit }, p.q, "timeout") : { ...s, elapsed };
    }
    case "lock": {
      if (p.kind !== "open") return s;
      const q = sampleQuestions[p.q];
      const empty = q.kind === "choice" ? s.choice === null : !s.text.trim();
      if (empty) return { ...s, hint: q.kind === "choice" ? "Pick an answer first." : "Type an answer first." };
      return close(s, p.q, "locked");
    }
    case "closed":
      return p.kind === "closing" ? { ...s, showCard: false, phase: { kind: "reveal", q: p.q } } : s;
    case "card":
      return p.kind === "reveal" ? { ...s, showCard: true } : s;
    case "next": {
      if (p.kind !== "reveal") return s;
      const n = p.q + 1;
      if (n >= TOTAL) return { ...s, phase: { kind: "final" } };
      const newRound = sampleQuestions[n].round !== sampleQuestions[p.q].round;
      return { ...s, ...freshQuestion, phase: newRound ? { kind: "round", q: n } : { kind: "open", q: n } };
    }
    case "skip": {
      // Only offered when a picture can't load: the item scores nothing and leaves the maximum.
      if (p.kind !== "round") return s;
      const results = [...s.results];
      for (let i = p.q; i < TOTAL; i++) results[i] = { correct: false, points: 0, timedOut: false, skipped: true };
      return { ...s, ...freshQuestion, results, phase: { kind: "final" } };
    }
  }
}

const numberWord = (n: number) => ["Zero", "One", "Two", "Three", "Four", "Five", "Six"][n] ?? String(n);

const maxFor = (q: SampleQuestion) => (q.kind === "countdown" ? q.points[0] : 10);

/* ------------------------------------------------------------------ */
/* Pictures: preloaded once the stage is first on screen               */
/* ------------------------------------------------------------------ */

type PicStatus = "loading" | "ready" | "error";

const COUNTDOWN_SIZES = "(min-width: 1180px) 1080px, 100vw";
const countdownSrcSet = (q: CountdownQuestion) => `${q.picture.srcSmall} 1200w, ${q.picture.srcLarge} 2000w`;

const PICTURES: { key: string; src: string; srcSet?: string; sizes?: string }[] = sampleQuestions.flatMap((q) => {
  if (q.kind === "choice" && q.picture.kind === "photo") return [{ key: q.id, src: q.picture.src }];
  if (q.kind === "countdown") return [{ key: q.id, src: q.picture.srcSmall, srcSet: countdownSrcSet(q), sizes: COUNTDOWN_SIZES }];
  return [];
});

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function SampleRound() {
  const [s, dispatch] = useReducer(reducer, undefined, initialState);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(true);
  const preloaded = useRef(false);
  const [paused, setPaused] = useState(false);
  const [pics, setPics] = useState<Record<string, PicStatus>>({});
  const [best, setBest] = useState<{ previous: number | null; now: number } | null>(null);
  const [share, setShare] = useState<{ state: "idle" | "copied" | "manual" | "shared"; text?: string }>({ state: "idle" });
  const uid = useId();

  const phase = s.phase;
  const qIndex = "q" in phase ? phase.q : -1;
  const q = qIndex >= 0 ? sampleQuestions[qIndex] : null;
  const phaseKey = `${s.run}:${phase.kind}:${qIndex}`;

  const loadPicture = useCallback((p: (typeof PICTURES)[number]) => {
    setPics((prev) => ({ ...prev, [p.key]: "loading" }));
    const img = new Image();
    img.onload = () => setPics((prev) => ({ ...prev, [p.key]: "ready" }));
    img.onerror = () => setPics((prev) => ({ ...prev, [p.key]: "error" }));
    if (p.srcSet && p.sizes) {
      img.sizes = p.sizes;
      img.srcset = p.srcSet;
    }
    img.src = p.src;
  }, []);

  const preload = useCallback(() => {
    if (preloaded.current) return;
    preloaded.current = true;
    PICTURES.forEach(loadPicture);
  }, [loadPicture]);

  // The clock runs only while the stage is on screen and the tab is visible.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let inView = false;
    const update = () => {
      const active = inView && !document.hidden;
      activeRef.current = active;
      setPaused(!active);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        if (entry.isIntersecting) preload();
        update();
      },
      { threshold: [0, 0.25, 0.5] },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [preload]);

  // Answer clock.
  const isOpen = phase.kind === "open";
  useEffect(() => {
    if (!isOpen) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(250, now - last);
      last = now;
      if (activeRef.current) dispatch({ type: "tick", dt });
    }, 100);
    return () => window.clearInterval(id);
  }, [isOpen, phaseKey]);

  // "Locked in" / "Time's up!" beat, then the reveal.
  const closingWhy = phase.kind === "closing" ? phase.why : null;
  useEffect(() => {
    if (!closingWhy) return;
    const t = window.setTimeout(() => dispatch({ type: "closed" }), closingWhy === "timeout" ? 1300 : 900);
    return () => window.clearTimeout(t);
  }, [closingWhy, phaseKey]);

  // Reveal: mark the answer first, then bring in the picture and the card.
  const revealKind = phase.kind === "reveal" && q ? q.kind : null;
  useEffect(() => {
    if (!revealKind) return;
    const t = window.setTimeout(() => dispatch({ type: "card" }), revealKind === "choice" ? 1300 : 1100);
    return () => window.clearTimeout(t);
  }, [revealKind, phaseKey]);

  // Focus: the main heading (or the input) of each new screen, for keyboards and screen readers.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || (phase.kind === "intro" && s.run === 0)) return;
    if (phase.kind === "closing" || (phase.kind === "reveal" && !s.showCard)) return;
    const target = root.querySelector<HTMLElement>("[data-autofocus]");
    target?.focus({ preventScroll: true });
    // On small screens the answer card can land below the fold: bring it up, without pushing its top under the header.
    const card = phase.kind === "reveal" ? target?.closest<HTMLElement>("[data-reveal-card]") : null;
    if (card) {
      const r = card.getBoundingClientRect();
      const delta = Math.min(r.bottom - window.innerHeight + 16, r.top - HEADER_OFFSET - 8);
      if (delta > 0) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
      }
    }
  }, [phaseKey, s.showCard, phase.kind, s.run]);

  // Keep the stage in view when a new screen starts.
  useEffect(() => {
    if (phase.kind !== "round" && phase.kind !== "open" && phase.kind !== "final") return;
    const el = rootRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const room = window.innerHeight - HEADER_OFFSET;
    const offScreen = r.top < HEADER_OFFSET - 8 || (r.height <= room ? r.bottom > window.innerHeight + 4 : r.top > window.innerHeight * 0.35);
    if (offScreen) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + r.top - HEADER_OFFSET, behavior: reduce ? "auto" : "smooth" });
    }
  }, [phaseKey, phase.kind]);

  /* ---------------- derived ---------------- */

  const revealedUpTo = phase.kind === "final" ? TOTAL : phase.kind === "reveal" ? phase.q + 1 : Math.max(0, qIndex);
  const score = s.results.slice(0, revealedUpTo).reduce((t, r) => t + (r?.points ?? 0), 0);
  const skippedMax = s.results.reduce((t, r, i) => t + (r?.skipped ? maxFor(sampleQuestions[i]) : 0), 0);
  const maxScore = sampleMaxScore - skippedMax;
  const limit = q ? totalMs(q, s.relaxed) : 0;
  const remaining = Math.max(0, limit - s.elapsed);

  let room: Room = "entrance";
  if (phase.kind === "final") room = "morning";
  else if (q) room = sampleRounds[q.round].room;

  /* ---------------- handlers ---------------- */

  const start = () => {
    preload();
    setShare({ state: "idle" });
    dispatch({ type: "start" });
  };

  const next = () => {
    if (phase.kind === "reveal" && phase.q === TOTAL - 1) {
      // Entering the final screen: remember the best score on this device.
      const finalScore = s.results.reduce((t, r) => t + (r?.points ?? 0), 0);
      let previous: number | null = null;
      try {
        const stored = window.localStorage.getItem(BEST_KEY);
        previous = stored === null ? null : Number(stored);
        if (previous === null || !Number.isFinite(previous) || finalScore > previous) window.localStorage.setItem(BEST_KEY, String(finalScore));
      } catch {
        // Private browsing or storage disabled: no best score, nothing breaks.
      }
      setBest({ previous: previous !== null && Number.isFinite(previous) ? previous : null, now: finalScore });
    }
    dispatch({ type: "next" });
  };

  const replay = () => {
    setShare({ state: "idle" });
    dispatch({ type: "replay" });
  };

  const onShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#sample-round`;
    const text = `I scored ${score} out of ${maxScore} in the ${hs.name} sample round. Think your team can beat it?`;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${hs.name} sample round`, text, url });
        setShare({ state: "shared" });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShare({ state: "copied" });
    } catch {
      setShare({ state: "manual", text: `${text} ${url}` });
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (phase.kind !== "open" || q?.kind !== "choice" || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    if (target instanceof HTMLInputElement && target.type === "text") return;
    if (e.key === "Enter" && !(target instanceof HTMLButtonElement) && !(target instanceof HTMLInputElement)) {
      // Enter from the question heading locks in (radios and buttons handle Enter themselves).
      e.preventDefault();
      dispatch({ type: "lock" });
      return;
    }
    const key = e.key.toLowerCase();
    if (key.length !== 1) return;
    const i = "abcd".includes(key) ? "abcd".indexOf(key) : "1234".indexOf(key);
    if (i >= 0) {
      e.preventDefault();
      dispatch({ type: "choose", i });
      // Move focus to the chosen option so screen readers say it and Enter submits natively.
      rootRef.current?.querySelector<HTMLInputElement>(`input[type="radio"][value="${i}"]`)?.focus({ preventScroll: true });
    }
  };

  const onLock = (e: FormEvent) => {
    e.preventDefault();
    dispatch({ type: "lock" });
  };

  /* ---------------- live region text ---------------- */

  const live = liveText(s, q, remaining, pics);

  /* ---------------- screens ---------------- */

  let screen: ReactNode;
  if (phase.kind === "intro") {
    screen = (
      <IntroScreen
        relaxed={s.relaxed}
        onRelaxed={(on) => dispatch({ type: "relaxed", on })}
        onStart={start}
        best={best?.now ?? null}
        replay={s.run > 0 || best !== null}
        uid={uid}
      />
    );
  } else if (phase.kind === "round" && q) {
    const status = q.kind === "countdown" ? (pics[q.id] ?? "loading") : "ready";
    screen = (
      <RoundScreen
        q={q}
        relaxed={s.relaxed}
        pictureStatus={status}
        onGo={() => dispatch({ type: "go" })}
        onRetry={() => {
          const p = PICTURES.find((x) => x.key === q.id);
          if (p) loadPicture(p);
        }}
        onSkip={() => dispatch({ type: "skip" })}
      />
    );
  } else if (phase.kind === "final") {
    screen = (
      <FinalScreen
        results={s.results}
        score={score}
        max={maxScore}
        best={best}
        share={share}
        onShare={onShare}
        onReplay={replay}
      />
    );
  } else if (q) {
    const common = {
      phase: phase.kind as "open" | "closing" | "reveal",
      result: s.results[qIndex],
      showCard: s.showCard,
      hint: s.hint,
      onLock,
      onNext: next,
      isLast: qIndex === TOTAL - 1,
      uid,
      header: (
        <QuestionHeader
          q={q}
          qIndex={qIndex}
          score={score}
          paused={paused && phase.kind === "open"}
          timer={
            q.kind === "countdown" ? null : (
              <TimerRing
                remainingMs={remaining}
                totalMs={limit}
                closedLabel={phase.kind === "open" ? undefined : s.results[qIndex]?.timedOut ? "Time’s up!" : "Locked"}
                size={64}
              />
            )
          }
          overlay={q.kind === "countdown" || (phase.kind === "reveal" && s.showCard && q.kind === "choice")}
        />
      ),
    };
    if (q.kind === "choice") {
      screen = (
        <ChoiceScreen
          {...common}
          q={q}
          choice={s.choice}
          onChoose={(i) => dispatch({ type: "choose", i })}
          pictureStatus={q.picture.kind === "photo" ? (pics[q.id] ?? "loading") : "ready"}
          onPictureLoaded={() => setPics((prev) => ({ ...prev, [q.id]: "ready" }))}
        />
      );
    } else if (q.kind === "puzzle") {
      screen = <PuzzleScreen {...common} q={q} text={s.text} onType={(t) => dispatch({ type: "type", text: t })} remaining={remaining} elapsed={s.elapsed} />;
    } else {
      screen = (
        <CountdownScreen
          {...common}
          q={q}
          text={s.text}
          onType={(t) => dispatch({ type: "type", text: t })}
          step={stepAt(q, s.elapsed, s.relaxed)}
          stepProgress={((s.elapsed % (limit / 3)) / (limit / 3)) || 0}
          remaining={remaining}
        />
      );
    }
  }

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className="mx-auto w-full max-w-[1120px]">
      <Stage room={room} className="min-h-[640px] sm:min-h-[600px] lg:min-h-[640px]">
        <div key={phaseKey.startsWith(`${s.run}:intro`) ? "intro" : `${s.run}:${qIndex}:${phase.kind === "round" ? "round" : phase.kind === "final" ? "final" : "q"}`} className="sr-fade flex flex-1 flex-col">
          {screen}
        </div>
      </Stage>
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {live}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Screen-reader announcements (derived, so no effects are needed)     */
/* ------------------------------------------------------------------ */

function liveText(s: State, q: SampleQuestion | null, remaining: number, pics: Record<string, PicStatus>): string {
  const p = s.phase;
  if (p.kind === "intro" || !q) {
    if (p.kind === "final") return "Sample round complete.";
    return "";
  }
  if (p.kind === "round") {
    if (q.kind === "countdown" && pics[q.id] === "error") return "The picture for this round didn't load.";
    return "";
  }
  if (p.kind === "open") {
    if (q.kind === "countdown") {
      const step = stepAt(q, s.elapsed, s.relaxed);
      return `Step ${step}, for ${q.points[3 - step]} points. ${q.picture.altSteps[3 - step]}`;
    }
    if (q.kind === "puzzle") {
      const left = remaining / 1000;
      if (left <= q.hintAt) return `First letters are up: ${q.answer.split(" ").map((w) => w[0].toUpperCase()).join(", ")}.`;
      if (s.elapsed / 1000 >= q.nudgeAt) return `Your host says: ${q.nudge}`;
    }
    if (remaining <= 10_000) return "10 seconds left.";
    return "";
  }
  if (p.kind === "closing") return p.why === "timeout" ? "Time's up!" : "Locked in.";
  if (p.kind === "reveal") {
    const r = s.results[p.q];
    if (!r) return "";
    const answer = q.kind === "choice" ? `${LETTERS[q.answer]}, ${q.options[q.answer]}` : q.answer;
    const verdict = r.correct ? `Correct! Plus ${r.points}.` : r.timedOut && r.choice === undefined && !r.text ? "Time's up." : "Not this time.";
    return `${verdict} The answer is ${answer}.`;
  }
  return "";
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const lockBtn =
  "inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-coral px-7 font-sans text-[17px] font-bold text-ink shadow-[0_10px_24px_-12px_rgba(244,125,96,.9)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#ff9479] active:translate-y-0 disabled:pointer-events-none";

function QuestionHeader({
  q,
  qIndex,
  score,
  paused,
  timer,
  overlay,
}: {
  q: SampleQuestion;
  qIndex: number;
  score: number;
  paused: boolean;
  timer: ReactNode;
  overlay: boolean;
}) {
  const round = sampleRounds[q.round];
  return (
    <div
      className={`relative flex items-start justify-between gap-3 px-4 pt-4 sm:px-7 sm:pt-6 ${
        overlay
          ? "pb-3 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:z-20 lg:bg-gradient-to-b lg:from-[#0B0A24]/85 lg:via-[#0B0A24]/45 lg:to-transparent lg:pb-10 lg:[&_*]:pointer-events-auto"
          : ""
      }`}
    >
      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-bold uppercase leading-snug tracking-[0.16em] text-cream/85 sm:text-[12px]">
          Round {round.number} · {round.name}
        </p>
        <p className="mt-1 font-display text-[15px] font-bold text-cream sm:text-[17px]">{q.label}</p>
        <ol aria-label={`Sample progress: question ${qIndex + 1} of ${TOTAL}`} className="mt-2 flex gap-1.5">
          {sampleQuestions.map((x, i) => (
            <li
              key={x.id}
              aria-hidden="true"
              className={`h-1.5 rounded-full transition-all ${i === qIndex ? "w-6 bg-[#FFC777]" : i < qIndex ? "w-3 bg-cream/80" : "w-3 bg-cream/25"}`}
            />
          ))}
        </ol>
      </div>
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        {paused && (
          <span className="rounded-full bg-cream/15 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.1em] text-cream ring-1 ring-cream/30">
            Paused
          </span>
        )}
        <p className="rounded-full bg-cream px-3.5 py-2 font-display text-[15px] font-extrabold tabular-nums text-ink shadow-sm" aria-label={`Score: ${score} points`}>
          {score} <span className="text-[12px] font-bold text-muted">pts</span>
        </p>
        {timer}
      </div>
    </div>
  );
}

function HostBubble({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  return (
    <div className="sr-rise flex items-start gap-3">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-[#FFC777] text-ink shadow-[0_0_0_3px_rgba(255,199,119,.25)]"
      >
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
        </svg>
      </span>
      <p
        className={`rounded-[18px] rounded-tl-[6px] px-4 py-2.5 text-[15px] leading-snug sm:text-[16px] ${
          tone === "dark" ? "bg-cream/12 text-cream ring-1 ring-cream/20" : "bg-white text-ink ring-1 ring-line"
        }`}
      >
        <span className="mr-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-75">Your host</span> {children}
      </p>
    </div>
  );
}

/** Result + answer + fact + host line + next button. */
function RevealCard({
  q,
  result,
  answerLine,
  onNext,
  isLast,
  stack = false,
}: {
  q: SampleQuestion;
  result: Graded;
  answerLine: string;
  onNext: () => void;
  isLast: boolean;
  /** Keep one column even on large screens (when the card sits in a narrow column). */
  stack?: boolean;
}) {
  const [hostLine] = useState(() => {
    if (q.kind === "choice" && q.datedHostLine && new Date() <= new Date(`${q.datedHostLine.until}T23:59:59`)) return q.datedHostLine.line;
    return q.hostLine ?? null;
  });
  const empty = result.choice === undefined && !result.text;

  let badge: ReactNode;
  if (result.correct) {
    const label = q.kind === "countdown" && result.step ? `Right at ${result.step}!` : "Got it!";
    badge = (
      <span className="sr-pop inline-flex items-center gap-2 rounded-full bg-[#FFC777] px-4 py-2 font-display text-[18px] font-extrabold text-ink ring-[3px] ring-ink">
        <StateIcon kind="check" className="size-5" /> {label} <span className="tabular-nums">+{result.points}</span>
      </span>
    );
  } else if (empty) {
    badge = (
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-[17px] font-extrabold text-ink ring-1 ring-line">
        <StateIcon kind="clock" className="size-5" /> Time&rsquo;s up
      </span>
    );
  } else {
    badge = (
      <span className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-ink bg-white px-4 py-1.5 font-display text-[17px] font-extrabold text-ink">
        <StateIcon kind="cross" className="size-5" /> Not this time
      </span>
    );
  }

  let note: ReactNode = null;
  if (q.kind === "choice" && result.choice !== undefined && !result.correct) {
    note = (
      <>
        You picked {LETTERS[result.choice]} · {q.options[result.choice]}.
      </>
    );
  } else if (result.text) {
    const said = <q className="font-semibold text-ink">{result.text}</q>;
    const lockedAt =
      q.kind === "countdown" && result.step ? (result.timedOut ? <> Time ran out, so it locked at 1.</> : <> You locked in at {result.step}.</>) : null;
    if (result.correct) {
      const forgiving = result.match?.correct && result.match.method !== "exact" && result.match.method !== "alias";
      note = (
        <>
          You said {said}.{lockedAt}
          {forgiving && <> We took it: spelling doesn&rsquo;t count, meaning does.</>}
        </>
      );
    } else {
      const reason = result.match && !result.match.correct ? result.match.reason : null;
      note = (
        <>
          You said {said}.{lockedAt}{" "}
          {result.nearMiss ??
            (reason === "hedge"
              ? "One answer per box, please. Two answers never count."
              : reason === "missing-words"
                ? "Nearly! We needed the whole phrase."
                : null)}
        </>
      );
    }
  }

  return (
    <div
      data-reveal-card=""
      className={`sr-rise grid gap-x-8 rounded-[22px] bg-cream p-5 text-ink shadow-[0_24px_60px_-30px_rgba(0,0,0,.6)] sm:p-6 ${stack ? "" : "lg:grid-cols-[1fr_1.15fr]"}`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">{badge}</div>
        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#C2452B]">Answer</p>
        <h3 data-autofocus tabIndex={-1} className="mt-1 font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] outline-none sm:text-[32px]">
          {answerLine}
        </h3>
        {note && <p className="mt-2 text-[16px] leading-snug text-ink/80">{note}</p>}
      </div>
      <div className={stack ? "" : "lg:border-l lg:border-line lg:pl-8"}>
        <p className={`mt-3 text-[16px] leading-relaxed text-ink sm:text-[17px] ${stack ? "" : "lg:mt-0"}`}>{q.fact}</p>
        {q.kind === "countdown" && <p className="mt-2 text-[15px] leading-snug text-muted">{q.hostNote}</p>}
        {hostLine && (
          <div className="mt-4">
            <HostBubble tone="light">{hostLine}</HostBubble>
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onNext} className={buttonClasses("dark", "lg")}>
            {isLast ? "See your score" : "Next question"}
            <Arrow className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function PictureLoading({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="sr-shimmer absolute inset-0 opacity-60" aria-hidden="true" />
      <p className="relative rounded-full bg-black/30 px-3 py-1.5 text-[13px] font-semibold text-cream">{label}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Intro                                                               */
/* ------------------------------------------------------------------ */

function IntroScreen({
  relaxed,
  onRelaxed,
  onStart,
  best,
  replay,
  uid,
}: {
  relaxed: boolean;
  onRelaxed: (on: boolean) => void;
  onStart: () => void;
  best: number | null;
  replay: boolean;
  uid: string;
}) {
  const rules = [
    "Pick or type your answer before the clock runs out.",
    "Spelling doesn’t count. Meaning does.",
    "No searching. It’s more fun to be wrong together.",
  ];
  return (
    // On a phone the Start button comes straight after the welcome (the rules follow it), so it's in view
    // when "Play a round" lands here; from sm up the rules come first, as before.
    <div className="flex flex-1 flex-col items-center justify-start px-5 pb-10 pt-7 text-center sm:justify-center sm:px-10 sm:pb-28 sm:pt-12">
      <div className="rounded-[14px] border-[3px] border-dotted border-[#FFC777] px-4 py-1.5 shadow-[0_0_26px_rgba(255,199,119,.35)] sm:px-6 sm:py-2">
        <p className="font-display text-[15px] font-extrabold tracking-[0.18em] text-[#FFE3A3] [text-shadow:0_0_12px_rgba(255,199,119,.75)] sm:text-[19px]">
          HOLIDAY SHOWDOWN
        </p>
      </div>
      <h3 data-autofocus tabIndex={-1} className="mt-5 font-display text-[32px] font-bold leading-[1] tracking-[-0.045em] text-cream outline-none sm:mt-6 sm:text-[50px]">
        Welcome to the <em className="font-semibold italic text-[#FFC777]">Showdown.</em>
      </h3>
      <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed text-cream/85 sm:max-w-[44ch] sm:text-[18px]">
        {numberWord(sampleQuestions.length)} real questions from the show, in its own rounds. About two minutes, no sign-up.
      </p>
      <ul className="order-last mt-6 grid max-w-md gap-2 text-left sm:order-none">
        {rules.map((r) => (
          <li key={r} className="flex items-start gap-2.5 text-[15px] leading-snug text-cream/90 sm:text-[16px]">
            <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-[#FFC777] shadow-[0_0_8px_rgba(255,199,119,.9)]" />
            {r}
          </li>
        ))}
      </ul>
      <button type="button" onClick={onStart} className={`${lockBtn} mt-6 px-9 sm:mt-8`}>
        {replay ? "Play again" : "Start the show"}
        <Arrow className="size-4" />
      </button>
      <label htmlFor={`${uid}-relaxed`} className="mt-5 inline-flex cursor-pointer items-center gap-3 text-[15px] font-semibold text-cream/90">
        <input
          id={`${uid}-relaxed`}
          type="checkbox"
          checked={relaxed}
          onChange={(e) => onRelaxed(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="relative h-7 w-12 shrink-0 rounded-full bg-cream/20 ring-1 ring-cream/35 transition-colors peer-checked:bg-[#FFC777] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFC777] after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-cream after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-ink"
        />
        Relaxed timers (50% more time)
      </label>
      {best !== null && (
        <p className="mt-4 text-[14px] font-semibold text-cream/75">
          Last score: {best} of {sampleMaxScore}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Round card                                                          */
/* ------------------------------------------------------------------ */

function RoundScreen({
  q,
  relaxed,
  pictureStatus,
  onGo,
  onRetry,
  onSkip,
}: {
  q: SampleQuestion;
  relaxed: boolean;
  pictureStatus: PicStatus;
  onGo: () => void;
  onRetry: () => void;
  onSkip: () => void;
}) {
  const round = sampleRounds[q.round];
  const seconds = Math.round(totalMs(q, relaxed) / 1000);
  const timing = q.kind === "countdown" ? `${seconds / 3} seconds a step` : `${seconds} seconds`;
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (pictureStatus !== "loading") return;
    const t = window.setTimeout(() => setSlow(true), 6000);
    return () => window.clearTimeout(t);
  }, [pictureStatus]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-12 text-center sm:px-10 sm:pb-24">
      <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFC777] sm:text-[13px]">
        Round {round.number} of 6{round.number === 6 ? " · The finale" : ""}
      </p>
      <h3 data-autofocus tabIndex={-1} className="mt-3 font-display text-[38px] font-bold leading-[0.98] tracking-[-0.045em] text-cream outline-none sm:text-[60px]">
        {round.name}
      </h3>
      <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-cream/90 sm:text-[19px]">{round.format}</p>

      {round.number === 2 && (
        <div role="img" className="mt-6 flex items-center gap-2 rounded-[20px] bg-cream/10 px-3.5 py-3 ring-1 ring-cream/20 sm:gap-4 sm:px-5" aria-label="Example: snow plus ball makes snowball.">
          <SnowflakeArt className="size-8 sm:size-12" />
          <span aria-hidden="true" className="font-display text-[22px] font-extrabold text-coral sm:text-[26px]">+</span>
          <BallArt className="size-8 sm:size-12" />
          <span aria-hidden="true" className="font-display text-[22px] font-extrabold text-cream/70 sm:text-[26px]">=</span>
          <span aria-hidden="true" className="font-display text-[17px] font-extrabold tracking-[0.06em] text-cream sm:text-[24px]">
            SNOWBALL
          </span>
        </div>
      )}

      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {[round.points, timing].map((t) => (
          <li key={t} className="rounded-full bg-cream/12 px-3.5 py-1.5 text-[14px] font-semibold text-cream ring-1 ring-cream/25">
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-cream/75 sm:text-[16px]">{round.rule}</p>

      {pictureStatus === "error" ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-[15px] font-semibold text-cream">This round&rsquo;s picture didn&rsquo;t load. Check your connection and try again.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onRetry} className={lockBtn}>
              Try again
            </button>
            <button type="button" onClick={onSkip} className="h-14 rounded-full px-6 text-[16px] font-bold text-cream ring-1 ring-cream/40 hover:bg-cream/10">
              Skip to my score
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button type="button" onClick={onGo} disabled={pictureStatus === "loading"} aria-busy={pictureStatus === "loading"} className={`${lockBtn} px-9 disabled:opacity-60`}>
            {pictureStatus === "loading" ? "Loading the picture…" : round.number === 6 ? "Start the countdown" : `Start round ${round.number}`}
            {pictureStatus !== "loading" && <Arrow className="size-4" />}
          </button>
          {pictureStatus === "loading" && slow && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-[14px] text-cream/80">Still loading. A slow connection?</p>
              <button type="button" onClick={onSkip} className="text-[14px] font-bold text-cream underline underline-offset-4">
                Skip to my score
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Round 1: multiple choice                                            */
/* ------------------------------------------------------------------ */

type ScreenProps = {
  phase: "open" | "closing" | "reveal";
  result: Graded | null;
  showCard: boolean;
  hint: string | null;
  onLock: (e: FormEvent) => void;
  onNext: () => void;
  isLast: boolean;
  uid: string;
  header: ReactNode;
};

function LockRow({ phase, result, hint, label = "Lock in", children }: { phase: ScreenProps["phase"]; result: Graded | null; hint: string | null; label?: string; children?: ReactNode }) {
  const open = phase === "open";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {children}
        {open ? (
          <button type="submit" className={lockBtn}>
            <StateIcon kind="lock" className="size-5" />
            {label}
          </button>
        ) : (
          <p className="sr-pop inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink px-7 text-[17px] font-bold text-cream">
            <StateIcon kind={result?.timedOut ? "clock" : "lock"} className="size-5" />
            {result?.timedOut ? "Time’s up!" : "Locked in"}
          </p>
        )}
      </div>
      <p role={hint ? "alert" : undefined} className={`min-h-[22px] text-[15px] font-semibold text-[#FFC777] ${hint ? "" : "sr-only"}`}>
        {hint ?? ""}
      </p>
    </div>
  );
}

function ChoiceScreen({
  q,
  phase,
  result,
  showCard,
  hint,
  choice,
  onChoose,
  onLock,
  onNext,
  isLast,
  uid,
  header,
  pictureStatus,
  onPictureLoaded,
}: ScreenProps & {
  q: ChoiceQuestion;
  choice: number | null;
  onChoose: (i: number) => void;
  pictureStatus: PicStatus;
  onPictureLoaded: () => void;
}) {
  const open = phase === "open";
  const revealed = phase === "reveal";
  const promptId = `${uid}-prompt`;
  const picked = open ? choice : (result?.choice ?? null);

  return (
    <div className="relative flex flex-1 flex-col">
      {header}
      <form
        onSubmit={onLock}
        inert={revealed && showCard}
        aria-hidden={revealed && showCard ? true : undefined}
        className={`flex flex-1 flex-col gap-4 px-4 pb-4 pt-4 sm:px-7 sm:pb-6 ${revealed && showCard ? "max-lg:hidden" : ""}`}
      >
        <div className="rounded-[22px] bg-cream px-5 py-4 shadow-[0_16px_40px_-24px_rgba(0,0,0,.6)] sm:px-7 sm:py-6 lg:py-8">
          <h3
            id={promptId}
            data-autofocus={open ? "" : undefined}
            tabIndex={-1}
            className="font-display text-[20px] font-bold leading-[1.25] tracking-[-0.02em] text-ink outline-none sm:text-[26px] lg:text-[34px]"
          >
            {q.prompt}
          </h3>
        </div>
        <fieldset aria-labelledby={promptId} className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
          {q.options.map((opt, i) => {
            const selected = picked === i;
            const isAnswer = revealed && i === q.answer;
            const wrongPick = revealed && selected && i !== q.answer;
            const faded = revealed && !isAnswer && !wrongPick;
            let look = "bg-white text-ink ring-1 ring-line hover:ring-2 hover:ring-[#FFC777]";
            if (selected && !revealed) look = "bg-ink text-cream ring-2 ring-[#FFC777]";
            if (isAnswer) look = "bg-[#FFC777] text-ink ring-[3px] ring-ink sr-pop";
            if (wrongPick) look = "bg-white text-ink outline-dashed outline-2 outline-ink -outline-offset-2";
            if (faded) look = "bg-white/45 text-ink/70";
            return (
              <label
                key={opt}
                className={`relative flex min-h-[62px] cursor-pointer items-center gap-3 rounded-[18px] px-3 py-2.5 transition-[background-color,box-shadow,opacity] sm:min-h-[74px] sm:px-4 lg:min-h-[96px] lg:gap-4 lg:px-5 ${look} ${!open ? "cursor-default" : ""}`}
              >
                <input
                  type="radio"
                  name={`${uid}-choice`}
                  value={i}
                  checked={selected}
                  disabled={!open}
                  onChange={() => onChoose(i)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`grid size-10 shrink-0 place-items-center rounded-full font-display text-[17px] font-extrabold lg:size-12 lg:text-[20px] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFC777] ${
                    selected && !revealed ? "bg-cream text-ink" : "bg-coral text-ink"
                  }`}
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1 text-[17px] font-semibold leading-snug sm:text-[19px] lg:text-[22px]">{opt}</span>
                {isAnswer && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-cream">
                    <StateIcon kind="check" className="size-3.5" /> Answer
                  </span>
                )}
                {wrongPick && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink ring-1 ring-ink">
                    <StateIcon kind="cross" className="size-3.5" /> Your pick
                  </span>
                )}
                {selected && !revealed && <StateIcon kind={open ? "check" : "lock"} className="size-5 shrink-0 text-[#FFC777]" />}
              </label>
            );
          })}
        </fieldset>
        <div className="mt-auto">
          {open || phase === "closing" ? (
            <LockRow phase={phase} result={result} hint={hint} />
          ) : (
            <p className="text-[15px] font-semibold text-cream/80">Here comes the answer…</p>
          )}
          {open && (
            <p className="hidden text-[13px] text-cream/60 lg:block">
              Tip: press A, B, C or D, then Enter.
            </p>
          )}
        </div>
      </form>

      {revealed && showCard && result && (
        <div className="relative flex flex-1 flex-col lg:absolute lg:inset-0 lg:z-10">
          <div className="sr-fade relative h-[240px] shrink-0 overflow-hidden sm:h-[320px] lg:absolute lg:inset-0 lg:h-auto">
            <ChoicePicture q={q} status={pictureStatus} onLoaded={onPictureLoaded} />
          </div>
          <div className="relative z-10 -mt-6 px-3 pb-3 sm:px-6 sm:pb-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
            <RevealCard q={q} result={result} answerLine={`${LETTERS[q.answer]} · ${q.options[q.answer]}`} onNext={onNext} isLast={isLast} />
          </div>
        </div>
      )}
    </div>
  );
}

/** The subject sits above the answer card on large screens; the backdrop always fills the stage (no borders). */
const SUBJECT_BOX = "absolute inset-x-4 bottom-8 top-4 lg:inset-x-10 lg:bottom-[268px] lg:top-[92px]";

function ChoicePicture({ q, status, onLoaded }: { q: ChoiceQuestion; status: PicStatus; onLoaded: () => void }) {
  if (q.picture.kind === "art") {
    return (
      <div role="img" aria-label={q.picture.alt} className="absolute inset-0" style={{ background: envelopeBackdrop }}>
        <div className={SUBJECT_BOX}>
          <EnvelopeArt className="size-full" />
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_40%,#ffffff_0%,#fff8f0_55%,#f6d9cd_100%)]">
      {status === "loading" && <PictureLoading label="Loading the picture…" />}
      {status !== "error" && (
        <>
          {/* A plain img: the picture is preloaded with new Image() when the stage first scrolls into view. */}
          <div className={SUBJECT_BOX}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={q.picture.src}
              alt={q.picture.alt}
              onLoad={onLoaded}
              className={`size-full mix-blend-multiply transition-opacity duration-500 ${
                q.picture.fit === "contain" ? "object-contain" : "object-cover"
              } ${status === "ready" ? "opacity-100" : "opacity-0"}`}
            />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Round 2: picture puzzle (typed)                                     */
/* ------------------------------------------------------------------ */

const ART = { "shooting-star": ShootingStarArt, memo: MemoArt } as const;

function Blanks({ words, hint, answer }: { words: readonly number[]; hint: string[] | null; answer: string[] | null }) {
  const desc = `${words.length === 1 ? "One word" : `${words.length} words`}: ${words.map((n) => `${n} letters`).join(", then ")}.`;
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-3 sm:mt-6 sm:gap-x-10">
      <p className="sr-only">{desc}</p>
      {words.map((len, w) => (
        <div key={w} aria-hidden="true" className="flex gap-1 sm:gap-2.5">
          {Array.from({ length: len }, (_, i) => {
            const letter = answer ? answer[w]?.[i] : i === 0 && hint ? hint[w] : "";
            return (
              <span
                key={i}
                className="grid h-9 w-6 place-items-end justify-center border-b-[5px] border-[#E8A33A] pb-0.5 font-display text-[22px] font-extrabold leading-none text-ink sm:h-12 sm:w-10 sm:text-[32px]"
              >
                {letter ? (
                  <span className={answer ? "sr-pop" : "sr-pop rounded-md bg-white px-1 shadow-sm"} style={answer ? { animationDelay: `${(w * len + i) * 40}ms` } : undefined}>
                    {letter.toUpperCase()}
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function PuzzleScreen({
  q,
  phase,
  result,
  showCard,
  hint,
  onLock,
  onNext,
  isLast,
  uid,
  header,
  text,
  onType,
  remaining,
  elapsed,
}: ScreenProps & { q: PuzzleQuestion; text: string; onType: (t: string) => void; remaining: number; elapsed: number }) {
  const open = phase === "open";
  const revealed = phase === "reveal";
  const promptId = `${uid}-prompt`;
  const inputId = `${uid}-answer`;
  const words = q.answer.split(" ");
  const hintOn = !revealed && remaining / 1000 <= q.hintAt;
  const nudgeOn = open && elapsed / 1000 >= q.nudgeAt;
  const finePointer = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

  return (
    <div className="relative flex flex-1 flex-col">
      {header}
      <form
        onSubmit={onLock}
        className="flex flex-1 flex-col items-center gap-4 px-4 pb-5 pt-3 sm:px-8 sm:pb-7 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:content-center lg:items-start lg:gap-x-10 lg:gap-y-5 lg:px-10 lg:pb-10"
      >
        <h3
          id={promptId}
          data-autofocus={open && !finePointer ? "" : undefined}
          tabIndex={-1}
          className="text-center font-display text-[19px] font-bold leading-snug tracking-[-0.02em] text-cream outline-none sm:text-[24px] lg:col-start-2 lg:row-start-1 lg:self-end lg:text-left lg:text-[30px] lg:leading-tight"
        >
          {q.prompt}
        </h3>

        {/* The gift tag (spec 02 §3.2, the Wrapping Workshop). */}
        <div className="relative w-full max-w-[660px] rounded-[26px] bg-cream px-5 pb-6 pt-5 shadow-[0_24px_50px_-28px_rgba(0,0,0,.7)] sm:px-10 sm:pb-8 sm:pt-7 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
          <span aria-hidden="true" className="absolute left-1/2 top-3 size-3.5 -translate-x-1/2 rounded-full bg-[#1F4D3C] ring-[3px] ring-[#D9B48F]" />
          <div role="img" aria-label={q.pictures.map((p) => p.alt).join(" ")} className="mt-3 flex items-center justify-center gap-3 sm:gap-8">
            {q.pictures.map((p, i) => {
              const Art = ART[p.art];
              return (
                <div key={p.art} className="flex items-center gap-3 sm:gap-8">
                  {i > 0 && (
                    <span aria-hidden="true" className="font-display text-[40px] font-extrabold leading-none text-coral sm:text-[60px]">
                      +
                    </span>
                  )}
                  <div className="flex flex-col items-center gap-2">
                    <div className="grid size-[104px] place-items-center rounded-[22px] bg-white ring-1 ring-line sm:size-[150px] sm:rounded-[24px]">
                      <Art className="size-[82px] sm:size-[118px]" />
                    </div>
                    <span
                      aria-hidden={!revealed}
                      className={`rounded-full bg-white px-3 py-1 font-display text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#C2452B] ring-1 ring-line ${
                        revealed ? "sr-pop" : "invisible"
                      }`}
                      style={revealed ? { animationDelay: `${i * 300}ms` } : undefined}
                    >
                      {p.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <Blanks words={q.blanks} hint={hintOn ? words.map((w) => w[0]) : null} answer={revealed ? words : null} />
          {hintOn && !revealed && <p className="mt-3 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-[#C2452B]">First letters are up!</p>}
        </div>

        {!revealed && (
          <div className="w-full max-w-[660px] lg:col-start-2 lg:row-start-2 lg:max-w-none">
            {nudgeOn && (
              <div className="mb-3">
                <HostBubble>{q.nudge}</HostBubble>
              </div>
            )}
            <LockRow phase={phase} result={result} hint={hint}>
              <label htmlFor={inputId} className="sr-only">
                Your answer
              </label>
              <input
                id={inputId}
                data-autofocus={open && finePointer ? "" : undefined}
                value={open ? text : (result?.text ?? text)}
                onChange={(e) => onType(e.target.value)}
                readOnly={!open}
                maxLength={40}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                placeholder="Type your answer"
                aria-describedby={promptId}
                className="h-14 w-full min-w-0 rounded-full bg-white px-6 text-[18px] font-medium text-ink outline-none ring-2 ring-transparent placeholder:text-muted focus:ring-[#FFC777] read-only:bg-white/85 sm:w-auto sm:flex-1"
              />
            </LockRow>
          </div>
        )}

        {revealed && showCard && result && (
          <div className="w-full max-w-[660px] lg:col-start-2 lg:row-start-2 lg:max-w-none">
            <RevealCard q={q} result={result} answerLine={q.answer} onNext={onNext} isLast={isLast} stack />
          </div>
        )}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Round 6: the countdown (picture zooms out 3 → 2 → 1, typed)         */
/* ------------------------------------------------------------------ */

function CountdownScreen({
  q,
  phase,
  result,
  showCard,
  hint,
  onLock,
  onNext,
  isLast,
  uid,
  header,
  text,
  onType,
  step,
  stepProgress,
}: ScreenProps & { q: CountdownQuestion; text: string; onType: (t: string) => void; step: 3 | 2 | 1; stepProgress: number; remaining: number }) {
  const open = phase === "open";
  const revealed = phase === "reveal";
  const promptId = `${uid}-prompt`;
  const inputId = `${uid}-answer`;
  const points = q.points[3 - step];
  const zoom = revealed ? 1 : q.picture.zoom[3 - step];
  const alt = revealed ? q.picture.altReveal : q.picture.altSteps[3 - step];
  const finePointer = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
  const lockedStep = result?.step;
  const tipByStep = {
    3: "Lock in now for 30, or wait for a wider look.",
    2: "Pulling back… lock in now for 20.",
    1: "Last chance! Lock in for 10.",
  } as const;

  return (
    <div className="relative flex flex-1 flex-col">
      {header}
      <div className="relative h-[300px] shrink-0 overflow-hidden sm:h-[360px] lg:absolute lg:inset-0 lg:h-auto">
        {/* A plain img so the same file the stage preloaded is reused (one picture, zoomed by step). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={q.picture.srcSmall}
          srcSet={countdownSrcSet(q)}
          sizes={COUNTDOWN_SIZES}
          alt={alt}
          draggable={false}
          className="absolute inset-0 size-full select-none object-cover transition-transform duration-700 ease-in-out"
          style={{ transformOrigin: `${q.picture.focus.x}% ${q.picture.focus.y}%`, transform: `scale(${zoom})` }}
        />
        {!revealed && (
          <span
            key={step}
            aria-hidden="true"
            className="sr-pop pointer-events-none absolute right-3 top-3 grid size-14 place-items-center rounded-full bg-coral font-display text-[30px] font-extrabold text-ink shadow-lg lg:hidden"
          >
            {step}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-auto p-3 sm:p-6">
        {revealed && showCard && result ? (
          <div>
            <RevealCard q={q} result={result} answerLine={q.answer} onNext={onNext} isLast={isLast} />
          </div>
        ) : (
          <form onSubmit={onLock} className="rounded-[22px] bg-cream p-4 text-ink shadow-[0_24px_60px_-30px_rgba(0,0,0,.7)] sm:p-5 lg:ml-auto lg:w-[62%]">
            <div className="flex items-center gap-4">
              {revealed ? (
                <span aria-hidden="true" className="grid size-[78px] shrink-0 place-items-center rounded-full bg-[#FFC777] font-display text-[13px] font-extrabold uppercase tracking-[0.06em]">
                  Reveal
                </span>
              ) : (
                <CountdownDisc step={open ? step : (lockedStep ?? step)} points={open ? points : q.points[3 - (lockedStep ?? step)]} stepProgress={open ? stepProgress : 0} />
              )}
              <div className="min-w-0 flex-1">
                <h3
                  id={promptId}
                  data-autofocus={open && !finePointer ? "" : undefined}
                  tabIndex={-1}
                  className="font-display text-[21px] font-bold leading-tight tracking-[-0.02em] outline-none sm:text-[25px]"
                >
                  {q.prompt}
                </h3>
                <p className="mt-1 text-[15px] leading-snug text-muted">
                  {open ? tipByStep[step] : revealed ? "Here's the whole picture…" : result?.text ? `Locked at ${lockedStep}: “${result.text}”` : "Time’s up!"}
                </p>
              </div>
            </div>
            {!revealed && (
              <div className="mt-3">
                <LockRow phase={phase} result={result} hint={hint} label={`Lock in for ${points}`}>
                  <label htmlFor={inputId} className="sr-only">
                    Your answer
                  </label>
                  <input
                    id={inputId}
                    data-autofocus={open && finePointer ? "" : undefined}
                    value={open ? text : (result?.text ?? text)}
                    onChange={(e) => onType(e.target.value)}
                    readOnly={!open}
                    maxLength={40}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    placeholder="Type your answer"
                    aria-describedby={promptId}
                    className="h-14 w-full min-w-0 rounded-full bg-white px-6 text-[18px] font-medium text-ink outline-none ring-2 ring-line placeholder:text-muted focus:ring-coral read-only:bg-white/85 sm:w-auto sm:flex-1"
                  />
                </LockRow>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Final screen ("The Morning After": light, like the real recap)      */
/* ------------------------------------------------------------------ */

function FinalScreen({
  results,
  score,
  max,
  best,
  share,
  onShare,
  onReplay,
}: {
  results: (Graded | null)[];
  score: number;
  max: number;
  best: { previous: number | null; now: number } | null;
  share: { state: "idle" | "copied" | "manual" | "shared"; text?: string };
  onShare: () => void;
  onReplay: () => void;
}) {
  const band = scoreBand(score, max);
  const newBest = best && best.previous !== null && best.now > best.previous;
  const behindBest = best && best.previous !== null && best.now < best.previous;

  return (
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-8 px-4 pb-20 pt-8 text-ink sm:px-10 sm:pb-28 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#C2452B]">Sample round complete</p>
        <div className="mt-3 flex items-end gap-3">
          <span className="font-display text-[88px] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums sm:text-[112px]">{score}</span>
          <span className="pb-1 text-[17px] font-semibold leading-tight text-muted">
            of {max}
            <br />
            points
          </span>
        </div>
        <h3 data-autofocus tabIndex={-1} className="mt-5 font-display text-[30px] font-bold leading-tight tracking-[-0.035em] outline-none sm:text-[36px]">
          {band.title}
        </h3>
        <p className="mt-1.5 text-[17px] leading-relaxed text-muted">{band.line}</p>
        {newBest && <p className="mt-2 text-[15px] font-bold text-[#C2452B]">A new best on this device!</p>}
        {behindBest && <p className="mt-2 text-[15px] font-semibold text-muted">Your best on this device: {best.previous}</p>}

        <ol className="mt-6 divide-y divide-line/80 overflow-hidden rounded-[22px] bg-white ring-1 ring-line/80">
          {sampleQuestions.map((q, i) => {
            const r = results[i];
            const round = sampleRounds[q.round];
            const answer = q.kind === "choice" ? q.options[q.answer] : q.answer;
            return (
              <li key={q.id} className="flex items-center gap-3 px-4 py-3">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full ${r?.correct ? "bg-[#FFC777] text-ink ring-2 ring-ink" : "bg-white text-ink ring-1 ring-ink/40"}`}
                >
                  <StateIcon kind={r?.correct ? "check" : r?.skipped || (r && r.choice === undefined && !r.text) ? "clock" : "cross"} className="size-4" />
                  <span className="sr-only">
                    {r?.correct ? "Correct" : r?.skipped ? "Skipped" : r && r.choice === undefined && !r.text ? "No answer" : "Not this time"}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.12em] text-muted">{round.name}</span>
                  <span className="block truncate text-[16px] font-semibold">{answer}</span>
                </span>
                <span className="font-display text-[17px] font-extrabold tabular-nums">{r?.skipped ? "–" : `+${r?.points ?? 0}`}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-col justify-center border-t border-line pt-7 sm:rounded-[28px] sm:border-t-0 sm:bg-white/70 sm:p-8 sm:ring-1 sm:ring-line/80">
        <p className="font-display text-[28px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[36px]">
          Now picture your whole team <em className="font-semibold italic text-red">on the call.</em>
        </p>
        <p className="mt-3 text-[17px] leading-relaxed text-muted">
          <Fact fact={fullShow.line} />
        </p>
        <p className="mt-3 text-[16px] font-semibold text-ink">
          {hs.price.display}.{" "}
          <Link href="#pricing" className="font-bold text-red underline underline-offset-4 hover:text-ink">
            See pricing
          </Link>
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={BOOK_HREF}
            onClick={() => markVia("sample-round")}
            className={buttonClasses("coral", "lg", "h-auto min-h-14 py-3 text-center max-sm:whitespace-normal")}
          >
            Book {hs.name}
            <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <button type="button" onClick={onShare} className={buttonClasses("outline", "lg", "h-auto min-h-14 py-3 text-center max-sm:whitespace-normal")}>
            Share your score
          </button>
          <button type="button" onClick={onReplay} className={buttonClasses("outline", "lg", "h-auto min-h-14 py-3 text-center max-sm:whitespace-normal")}>
            Play again
          </button>
        </div>
        <div aria-live="polite" className="mt-3 min-h-[24px] text-[15px] font-semibold text-ink">
          {share.state === "copied" && "Copied! Paste it into your team chat."}
          {share.state === "shared" && "Thanks for sharing!"}
          {share.state === "manual" && share.text && (
            <label className="block">
              <span className="text-muted">Copy this to share:</span>
              <input
                readOnly
                value={share.text}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-1.5 h-12 w-full rounded-xl bg-white px-4 text-[16px] ring-1 ring-line"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
