/**
 * Typed-answer matching for the Holiday Showdown sample round.
 *
 * A self-contained port of the games platform's matcher
 * (`gatherly-games/engine/match.ts`, read-only, 2026-11-21) plus the Holiday
 * Showdown additions from the design (`02-product/games/holiday-showdown/specs/
 * 01-show-and-rules.md` §6.1, and spec 03's M1–M5):
 *  - clean: fold accents, lowercase, strip punctuation, & / + → "and",
 *    number words → digits, drop a leading a/an/the/my/some/your/our,
 *    map Canadian/US spellings;
 *  - holiday words: xmas → christmas, st → saint, u → you, …;
 *  - filler: "i think", "maybe", "the song", "called", …;
 *  - exact or alias, then plurals, then spacing ("wishlist" = "wish list");
 *  - typos by word length (0 edits up to 4 letters, 1 for 5–8, 2 for 9+),
 *    word by word in any order, plus a whole-phrase check without spaces
 *    (1 edit for 8–15 letters, 2 for 16+) so "wishlsit" still counts;
 *  - each item's reject list always wins;
 *  - two answers in one box ("x or y", "x / y") never count.
 *
 * The live show sends uncertain answers to the host. On the website there's no
 * host, so the sample applies the host's rule from spec 01 §6.3 ("would a fair
 * person say they knew it?"): extra words around a right answer count, and a
 * missing part of the answer doesn't.
 */

const ARTICLES = new Set(["a", "an", "the", "my", "some", "your", "our"]);

const NUMBER_WORDS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7",
  eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12",
};

/** Spelling variants and holiday words, mapped to one form (spec 01 step 2, spec 03 M1). */
const WORD_MAP: Record<string, string> = {
  colour: "color", colours: "colors", favourite: "favorite", centre: "center", theatre: "theater",
  grey: "gray", doughnut: "donut", doughnuts: "donuts", toque: "tuque", toques: "tuques",
  xmas: "christmas", st: "saint", u: "you", n: "and",
  chanukah: "hanukkah", chanukkah: "hanukkah", hanukah: "hanukkah", hannukah: "hanukkah", hanuka: "hanukkah",
  rocking: "rockin", rokin: "rockin",
};

const IRREGULAR: Record<string, string> = {
  mice: "mouse", geese: "goose", children: "child", people: "person", men: "man", women: "woman",
  leaves: "leaf", wolves: "wolf", scarves: "scarf", cookies: "cookie", pies: "pie",
};

/** Filler phrases removed anywhere in the text (spec 01 step 3). Longest first. */
const FILLER = [
  "i think its", "i think it is", "i think", "is it", "its", "it is", "maybe", "probably", "perhaps",
  "the song", "song", "the movie", "movie", "film", "called", "lol",
];

const NEGATION = /^(not|no|never|anything but|everything but|except|nothing but)\b/;

/** Lowercase, accent-free, punctuation-free, single-spaced, filler and leading articles dropped. */
export function clean(input: string): string {
  let s = input.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  s = s.replace(/&/g, " and ").replace(/\+/g, " and ");
  s = s.replace(/['’`]/g, "");
  s = s.replace(/[^a-z0-9]+/g, " ").trim();
  if (!s) return "";
  let words = s.split(" ").map((w) => NUMBER_WORDS[w] ?? WORD_MAP[w] ?? w);
  let joined = ` ${words.join(" ")} `;
  for (const f of FILLER) joined = joined.split(` ${f} `).join(" ");
  words = joined.trim().split(/\s+/).filter(Boolean);
  while (words.length > 1 && ARTICLES.has(words[0])) words = words.slice(1);
  return words.join(" ");
}

/** Plural-insensitive key for one word (same rule for guesses and answers). */
function wordKey(w: string): string {
  if (IRREGULAR[w]) return IRREGULAR[w];
  if (w.length <= 3) return w;
  if (/(ss|us|is|mas)$/.test(w)) return w; // glass, octopus, christmas
  if (/ies$/.test(w)) return w.slice(0, -3) + "y";
  if (/(sses|ches|shes|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
}

const phraseKey = (cleaned: string) => cleaned.split(" ").filter(Boolean).map(wordKey).join(" ");
const sortedKey = (key: string) => key.split(" ").sort().join(" ");

/** Cleaned, plural-insensitive key for looking up near-miss lines. */
export const answerKey = (text: string) => phraseKey(clean(text));

/** Optimal-string-alignment Damerau–Levenshtein distance (a swap of two letters is one edit), capped. */
export function editDistance(a: string, b: string, cap = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev2: number[] = new Array(b.length + 1).fill(0);
  let prev: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur: number[] = new Array(b.length + 1).fill(0);
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > cap) return cap + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** Edits allowed inside one word. */
const wordAllowance = (len: number) => (len <= 4 ? 0 : len <= 8 ? 1 : 2);
/** Edits allowed across a whole phrase with its spaces removed (spec 03 M4). */
const phraseAllowance = (len: number) => (len < 8 ? 0 : len <= 15 ? 1 : 2);

function tokensClose(guess: string[], target: string[]): boolean {
  if (guess.length !== target.length) return false;
  const used = new Set<number>();
  for (const g of guess) {
    let found = target.findIndex((t, j) => !used.has(j) && t === g);
    if (found === -1) {
      found = target.findIndex((t, j) => {
        if (used.has(j)) return false;
        const allow = wordAllowance(Math.max(g.length, t.length));
        return allow > 0 && editDistance(g, t, allow) <= allow;
      });
    }
    if (found === -1) return false;
    used.add(found);
  }
  return true;
}

/** True when every word of `inner` is a whole word of `outer`, and `outer` has more words. */
function containsWords(outer: string[], inner: string[]): boolean {
  if (outer.length <= inner.length) return false;
  const pool = [...outer];
  for (const w of inner) {
    const k = pool.indexOf(w);
    if (k === -1) return false;
    pool.splice(k, 1);
  }
  return true;
}

export type TypedAnswer = {
  /** The official answer, as shown at the reveal. */
  answer: string;
  /** Accepted forms (short titles, regional names). */
  aliases: readonly string[];
  /** Near misses that must never count. They win over every other rule. */
  reject?: readonly string[];
  /** Texts a host would accept even though no rule matches ("Queue ✓"). */
  hostAccepts?: readonly string[];
};

export type MatchMethod = "exact" | "alias" | "plural" | "spacing" | "typo" | "extra-words" | "host";

export type MatchResult =
  | { correct: true; method: MatchMethod }
  | { correct: false; reason: "empty" | "reject" | "hedge" | "negation" | "missing-words" | "no-match"; matched?: string };

/** Pre-computed matcher for one typed item. */
export class AnswerMatcher {
  private forms: Set<string>;
  private keys: Set<string>;
  private nospace: Set<string>;
  private tokenLists: string[][];
  private official: string;
  private reject: Map<string, string>;
  private hostAccepts: Set<string>;

  constructor(item: TypedAnswer) {
    const all = [item.answer, ...item.aliases].map(clean).filter(Boolean);
    this.official = clean(item.answer);
    this.forms = new Set(all);
    const keys = all.map(phraseKey);
    this.keys = new Set(keys);
    this.nospace = new Set(keys.map((k) => k.replace(/ /g, "")));
    this.tokenLists = keys.map((k) => k.split(" "));
    this.reject = new Map();
    for (const r of item.reject ?? []) {
      const k = phraseKey(clean(r));
      this.reject.set(k, r);
      this.reject.set(sortedKey(k), r);
    }
    this.hostAccepts = new Set((item.hostAccepts ?? []).map((h) => phraseKey(clean(h))));
  }

  match(guess: string): MatchResult {
    const raw = guess.trim().toLowerCase();
    if (!raw) return { correct: false, reason: "empty" };

    // Two answers in one box never count (spec 01 step 10).
    const parts = raw.split(/\s+or\s+|\/|,|;/).map(clean).filter(Boolean);
    if (parts.length > 1) return { correct: false, reason: "hedge" };

    const g = clean(raw);
    if (!g) return { correct: false, reason: "empty" };
    if (NEGATION.test(g)) return { correct: false, reason: "negation" };

    const key = phraseKey(g);
    const rejected = this.reject.get(key) ?? this.reject.get(sortedKey(key));
    if (rejected) return { correct: false, reason: "reject", matched: rejected };
    if (this.hostAccepts.has(key)) return { correct: true, method: "host" };

    if (this.forms.has(g)) return { correct: true, method: g === this.official ? "exact" : "alias" };
    if (this.keys.has(key)) return { correct: true, method: "plural" };
    const ns = key.replace(/ /g, "");
    if (this.nospace.has(ns)) return { correct: true, method: "spacing" };

    const tokens = key.split(" ");
    if (this.tokenLists.some((t) => tokensClose(tokens, t))) return { correct: true, method: "typo" };
    for (const form of this.nospace) {
      const allow = phraseAllowance(Math.max(ns.length, form.length));
      if (allow > 0 && editDistance(ns, form, allow) <= allow) return { correct: true, method: "typo" };
    }

    // Extra words around a right answer ("snowy pine branch"): a fair host accepts.
    if (this.tokenLists.some((t) => containsWords(tokens, t))) return { correct: true, method: "extra-words" };
    // Only part of the answer ("list" for "wish list"): the missing part is the puzzle.
    if (this.tokenLists.some((t) => containsWords(t, tokens))) return { correct: false, reason: "missing-words" };

    return { correct: false, reason: "no-match" };
  }
}
