import { toConfirm, type Fact } from "./fact";

/**
 * The playable Holiday Showdown sample round on /holiday-showdown (#sample-round).
 *
 * Four real, fact-checked items from the Holiday Showdown design, one per format:
 *  - two Round 1 multiple-choice questions;
 *  - one Round 2 picture puzzle (typed);
 *  - one Round 6 zoom-out countdown (picture + typed).
 *
 * They're deliberately items the December 60-minute show doesn't play, so the
 * sample never spoils a booked show. R1-08 and R2-07 are December spares, and
 * R1-10 and R6-Z05 play only in the 90-minute edition.
 *
 * Wording, answers, aliases and facts come from
 * `gatherly-context/02-product/games/holiday-showdown/specs/03-content-rounds-1-3.md`
 * and `04-content-rounds-4-6.md` (sources are listed there). Pictures:
 * - the rings and the snowy branch come from Kareem's draft
 *   (`holiday-showdown/source/images/image22.png` and `image5.png`);
 * - the envelope and the puzzle pictures are drawn in-house as SVG
 *   (`components/showdown/sample-round/art.tsx`).
 */

export type RoundInfo = {
  number: number;
  name: string;
  /** One line: what you do. */
  format: string;
  /** One line: the points. */
  points: string;
  /** One rule (spec 01: every round intro has one). */
  rule: string;
  /** Visual theme from spec 02 §3.2. */
  room: "ice" | "workshop" | "rooftop";
};

export const sampleRounds = {
  1: {
    number: 1,
    name: "Holiday Brain Freeze",
    format: "Multiple choice. Pick A, B, C or D.",
    points: "10 points a question",
    rule: "The picture appears with the answer.",
    room: "ice",
  },
  2: {
    number: 2,
    name: "Decode the Decor",
    format: "Two pictures make one holiday phrase. Say what you see, then add it up.",
    points: "10 points",
    rule: "Spelling doesn’t count. With 20 seconds left, the first letters drop in.",
    room: "workshop",
  },
  6: {
    number: 6,
    name: "The Final Countdown",
    format: "The picture pulls back in three steps: 3, 2, 1.",
    points: "Lock in at 3 for 30 points, at 2 for 20, at 1 for 10",
    rule: "One lock, no changes. Wait for a clearer look, or go early for more.",
    room: "rooftop",
  },
} satisfies Record<number, RoundInfo>;

type Base = {
  id: string;
  round: keyof typeof sampleRounds;
  /** "Question 1 of 2" style label inside its round (spec 01: labels are per round). */
  label: string;
  prompt: string;
  /** The reveal line, 20 words or fewer. */
  fact: string;
  /** Optional spoken line from the host at the reveal. */
  hostLine?: string;
  /** Answer time in seconds (the show's real timers). */
  seconds: number;
};

export type ChoiceQuestion = Base & {
  kind: "choice";
  options: readonly [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  /** The reveal picture: a file in /public, or in-house art drawn in code. */
  picture: { kind: "photo"; src: string; alt: string; fit: "cover" | "contain"; credit?: string } | { kind: "art"; art: "envelope"; alt: string };
  /** Shown only while the reveal is still on screen before a given date. */
  datedHostLine?: { line: string; until: string };
};

export type PuzzleQuestion = Base & {
  kind: "puzzle";
  /** The two pictures, in order. */
  pictures: readonly [{ art: "shooting-star" | "memo"; alt: string; label: string }, { art: "shooting-star" | "memo"; alt: string; label: string }];
  /** Letters per word, for the blanks. */
  blanks: readonly number[];
  /** Seconds left when the first letters drop in. */
  hintAt: number;
  /** Seconds in when the host nudges (spec 01: silent for the first 15 s). */
  nudgeAt: number;
  nudge: string;
  answer: string;
  aliases: readonly string[];
  reject: readonly string[];
  /** Kind words for a listed near miss. Keys are cleaned texts. */
  nearMiss: Readonly<Record<string, string>>;
};

export type CountdownQuestion = Base & {
  kind: "countdown";
  /** Seconds per step (3 steps). */
  stepSeconds: number;
  points: readonly [number, number, number];
  picture: {
    /** Small and large files of the same picture. */
    srcSmall: string;
    srcLarge: string;
    width: number;
    height: number;
    /** Where the zoom centres (percent of the picture). */
    focus: { x: number; y: number };
    /** Zoom for steps 3, 2 and 1. The reveal shows the whole picture. */
    zoom: readonly [number, number, number];
    /** Alt text per step (never names the answer), then the reveal. */
    altSteps: readonly [string, string, string];
    altReveal: string;
  };
  answer: string;
  aliases: readonly string[];
  reject: readonly string[];
  nearMiss: Readonly<Record<string, string>>;
  hostNote: string;
};

export type SampleQuestion = ChoiceQuestion | PuzzleQuestion | CountdownQuestion;

const snowMiss = "That’s the snow! We were after what’s under it.";

export const sampleQuestions: readonly SampleQuestion[] = [
  {
    // R1-10 · 90-minute show only
    id: "R1-10",
    kind: "choice",
    round: 1,
    label: "Question 1 of 2",
    prompt: "Letters to Santa sent through Canada Post use which postal code?",
    options: ["H0H 0H0", "K2P 5E7", "N0P 1A0", "T4X 1B8"],
    answer: 0,
    fact: "H0H 0H0 reads “ho ho ho”. Canada Post has answered Santa’s mail for 40+ years. No stamp needed in Canada.",
    datedHostLine: {
      line: "Canada Post’s deadline for letters to Santa this year is December 9, so there’s still time.",
      until: "2026-12-09",
    },
    picture: { kind: "art", art: "envelope", alt: "An envelope addressed to Santa Claus, North Pole, H0H 0H0." },
    seconds: 30,
  },
  {
    // R1-08 · December spare
    id: "R1-08",
    kind: "choice",
    round: 1,
    label: "Question 2 of 2",
    prompt: "In the song The Twelve Days of Christmas, what gift is given on the fifth day?",
    options: ["Five silver bells", "Five calling birds", "Five golden rings", "Five gold coins"],
    answer: 2,
    fact: "Five golden rings! The calling birds belong to day four. The words were first printed around 1780.",
    hostLine: "Gold or golden? Same gift. The classic 1909 tune sings “five gold rings”.",
    picture: { kind: "photo", src: "/images/sample-round/q2-reveal.jpg", alt: "Five gold rings in a row.", fit: "contain" },
    seconds: 30,
  },
  {
    // R2-07 · December spare
    id: "R2-07",
    kind: "puzzle",
    round: 2,
    label: "Puzzle 1 of 1",
    prompt: "What holiday phrase do these two pictures make?",
    pictures: [
      { art: "shooting-star", alt: "Picture 1: a shooting star.", label: "Wish" },
      { art: "memo", alt: "Picture 2: a notepad with a pencil.", label: "List" },
    ],
    blanks: [4, 4],
    hintAt: 20,
    nudgeAt: 15,
    nudge: "What do you make when you see a shooting star?",
    answer: "Wish list",
    aliases: ["wish list", "wishlist", "wish lists", "christmas wish list", "holiday wish list"],
    reject: ["star list", "star note", "wish note", "shooting star", "to do list", "naughty list", "nice list"],
    nearMiss: {
      "christmas list": "So close! The star is the clue: what do you make on a shooting star?",
      "letter to santa": "Right idea! The pictures spell it out: a wish, then a list.",
      "shooting star": "That’s picture 1! Now add the notepad.",
      "naughty list": "Not this time! The star is the clue: what do you make on one?",
      "nice list": "Not this time! The star is the clue: what do you make on one?",
    },
    fact: "A shooting star is for making a wish. Add a list, and you’ve got a wish list.",
    seconds: 45,
  },
  {
    // R6-Z05 · total (90-minute show), with Kareem's own snowy close-up
    id: "R6-Z05",
    kind: "countdown",
    round: 6,
    label: "Countdown 1 of 1",
    prompt: "What’s under all that snow?",
    stepSeconds: 10,
    points: [30, 20, 10],
    picture: {
      srcSmall: "/images/sample-round/q4-1200.jpg",
      srcLarge: "/images/sample-round/q4-2000.jpg",
      width: 1999,
      height: 1336,
      focus: { x: 47, y: 30 },
      zoom: [3.2, 1.9, 1.3],
      altSteps: [
        "A very close view of white, feathery ice crystals.",
        "Ice crystals clumped over a few thin green spikes.",
        "Snow resting on short green spikes against a deep blue background.",
      ],
      altReveal: "Fresh snow on the needles of an evergreen branch.",
    },
    answer: "An evergreen branch",
    aliases: [
      "evergreen", "evergreen tree", "evergreen branch", "evergreen needles", "christmas tree", "christmas tree branch",
      "tree", "tree branch", "branch", "bough", "pine bough", "needles", "pine needles", "fir needles", "spruce needles",
      "conifer", "conifer branch", "conifer needles", "fir", "fir tree", "fir branch", "pine", "pine tree", "pine branch",
      "spruce", "spruce tree", "spruce branch", "balsam fir", "douglas fir", "fraser fir", "noble fir", "hemlock",
      "cedar", "yew", "sapin", "branche de sapin", "sapin de noel",
    ],
    reject: [
      "snow", "snowflake", "snowflakes", "frost", "ice", "ice crystals", "crystals", "hoarfrost", "icicle", "icicles",
      "grass", "rosemary", "cactus", "succulent", "aloe", "leaf", "leaves", "plant", "hedge", "moss", "fern",
      "seaweed", "hair", "brush", "broom", "broccoli", "lavender", "feather",
    ],
    nearMiss: {
      snow: snowMiss,
      snowflake: snowMiss,
      frost: snowMiss,
      ice: snowMiss,
      "ice crystal": snowMiss,
      crystal: snowMiss,
      rosemary: "Smells close! It’s an evergreen branch.",
      plant: "Right idea! We needed the kind: an evergreen.",
      leaf: "Close! These are needles, from an evergreen branch.",
    },
    hostNote: "Any tree or conifer name counts. The challenge is seeing it’s a tree, not naming the species.",
    fact: "A typical Christmas tree takes about 7 years to grow, and some take up to 15.",
    seconds: 30,
  },
];

export const sampleMaxScore = sampleQuestions.reduce(
  (sum, q) => sum + (q.kind === "countdown" ? q.points[0] : 10),
  0,
);

/** What the full show is, for the sample's closing screen (unconfirmed: the design's proposals). */
export const fullShow: { line: Fact } = {
  line: toConfirm(
    "The full show is six rounds and about 30 questions in 60 minutes, with a live host and your whole team playing on their phones.",
    "Design proposal (spec 01): 60 minutes, about 30 questions (49 in the 90-minute edition), one phone per player in teams of about 5.",
  ),
};

/** Score bands for the closing screen. Kind at every level (spec 02: never make anyone feel stupid). */
export function scoreBand(score: number, max: number) {
  const share = max ? score / max : 0;
  if (share >= 1) return { title: "Perfect score!", line: "You’d be the one everyone wants on their team." };
  if (share >= 0.6) return { title: "Top of the tree.", line: "Now picture this with your whole team cheering along." };
  if (share >= 0.3) return { title: "Nicely done.", line: "In the real show, your teammates fill in the gaps." };
  return { title: "Brain freeze!", line: "That’s what teammates are for. Nobody plays alone in the real show." };
}
