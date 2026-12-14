const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** 6 -> "six" (falls back to digits above ten). */
export function numberWord(n: number, capitalize = false) {
  const word = WORDS[n] ?? String(n);
  return capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

/** 1 -> "01" */
export function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Adds a full stop when a sentence from /content doesn't end with one. */
export function stop(text: string) {
  return /[.!?]$/.test(text.trim()) ? "" : ".";
}
