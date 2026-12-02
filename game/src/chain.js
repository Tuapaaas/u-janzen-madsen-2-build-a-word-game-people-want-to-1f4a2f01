// Compound Chain — the rules engine: chain validation and scoring.
//
// One job: given the current chain and a typed guess, say whether the guess is
// legal and why not, and work out the points a legal guess earns. Nothing here
// touches the DOM; the game loop in main.js owns state, render.js owns pixels.
//
// The chain rule, in one sentence: the guess must be a real compound word from
// the dictionary whose FIRST half is the SECOND half of the last word played.

import { BY_FIRST, BY_WORD } from "./words.js";

export const REASON = {
  OK: "ok",
  EMPTY: "empty",
  NOT_COMPOUND: "not-compound",
  NO_LINK: "no-link",
  ALREADY_USED: "already-used",
  DEAD_END: "dead-end",
};

/** Human-readable reason text for a rejected guess, shown under the input. */
export function reasonText(reason, need, guess) {
  switch (reason) {
    case REASON.EMPTY:
      return "Type a word first.";
    case REASON.NOT_COMPOUND:
      return `"${guess}" is not a compound word in the book.`;
    case REASON.NO_LINK:
      return `"${guess}" does not start with “${need}”.`;
    case REASON.ALREADY_USED:
      return `"${guess}" is already in your chain.`;
    case REASON.DEAD_END:
      return `"${guess}" links, but nothing follows it — a dead end.`;
    default:
      return "";
  }
}

/**
 * Check a guess against the chain.
 * `chain` is the list of words already played, lowercased, in order.
 * Returns { ok, reason, need, word, first, second } where `need` is the half
 * the guess had to start with and first/second are the guess's own halves.
 */
export function checkGuess(rawGuess, chain) {
  const word = rawGuess.trim().toLowerCase();
  if (word === "") return { ok: false, reason: REASON.EMPTY, word, need: "" };
  const halves = BY_WORD.get(word);
  if (!halves) return { ok: false, reason: REASON.NOT_COMPOUND, word, need: "" };
  const last = chain[chain.length - 1];
  const need = BY_WORD.get(last)[1];
  if (halves[0] !== need) {
    return { ok: false, reason: REASON.NO_LINK, word, need, first: halves[0], second: halves[1] };
  }
  if (chain.includes(word)) {
    return { ok: false, reason: REASON.ALREADY_USED, word, need, first: halves[0], second: halves[1] };
  }
  return { ok: true, reason: REASON.OK, word, need, first: halves[0], second: halves[1] };
}

/**
 * Points for a legal guess.
 * Base 10, +1 for every letter past 6 (long words pay more), +3 per step of the
 * current streak (a hot streak pays more). A dead-end word still scores — the
 * player earned the link — but the run ends right after it.
 */
export function pointsFor(word, streak) {
  const lengthBonus = Math.max(0, word.length - 6);
  const streakBonus = streak * 3;
  return 10 + lengthBonus + streakBonus;
}

/** Is this word a dead end — does anything in the dictionary start with its second half? */
export function isDeadEnd(word) {
  const halves = BY_WORD.get(word);
  if (!halves) return true;
  return (BY_FIRST.get(halves[1]) ?? []).length === 0;
}

/** One valid next word after the chain's last word, or null when there is none. */
export function aHint(chain) {
  const last = chain[chain.length - 1];
  const halves = BY_WORD.get(last);
  if (!halves) return null;
  const options = (BY_FIRST.get(halves[1]) ?? []).filter((w) => !chain.includes(w));
  if (options.length === 0) return null;
  return options[Math.floor(Math.random() * options.length)];
}

/** How many unused words could legally follow the chain right now. */
export function optionsLeft(chain) {
  const last = chain[chain.length - 1];
  const halves = BY_WORD.get(last);
  if (!halves) return 0;
  return (BY_FIRST.get(halves[1]) ?? []).filter((w) => !chain.includes(w)).length;
}
