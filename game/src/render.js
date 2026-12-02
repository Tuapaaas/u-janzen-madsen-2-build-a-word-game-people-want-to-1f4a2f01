// Compound Chain — everything the player sees.
//
// One job: turn a plain state object into DOM. It never reads the keyboard and
// never decides rules; main.js owns state, chain.js owns rules, input.js owns
// keys. Every screen (how-to, play, end) is one render function, and each one
// is built to read at a glance when shrunk to a screenshot.

import { BY_WORD } from "./words.js";

export const SCREEN_HOWTO = "howto";
export const SCREEN_PLAY = "play";
export const SCREEN_END = "end";

const $ = (id) => document.getElementById(id);

/** Split a word into its two halves for the chain tiles. */
function splitWord(word) {
  return BY_WORD.get(word) ?? [word, ""];
}

/** One chain tile: FIRST half dim, SECOND half bold (the half the next word must match). */
function chainTile(word, isLast) {
  const [first, second] = splitWord(word);
  const tile = document.createElement("span");
  tile.className = "tile" + (isLast ? " tile-last" : "");
  const a = document.createElement("b");
  a.className = "half-first";
  a.textContent = first.toUpperCase();
  const b = document.createElement("b");
  b.className = "half-second";
  b.textContent = second.toUpperCase();
  tile.append(a, b);
  return tile;
}

/** The running chain, newest last, with a link arrow between words. */
export function renderChain(chain) {
  const box = $("chain");
  box.innerHTML = "";
  chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement("span");
      arrow.className = "link-arrow";
      arrow.textContent = "→";
      box.append(arrow);
    }
    box.append(chainTile(word, i === chain.length - 1));
  });
}

/** Score, timer, lives, streak — the top bar. */
export function renderHud(state) {
  $("score").textContent = String(state.score);
  const seconds = Math.max(0, Math.ceil(state.timeLeft));
  $("timer").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  $("timer").classList.toggle("low", seconds <= 10);
  $("lives").textContent = "♥".repeat(state.lives) + "♡".repeat(Math.max(0, 3 - state.lives));
  $("streak").textContent = state.streak > 1 ? `🔥 ×${state.streak}` : "";
  const need = state.needHalf;
  $("need").textContent = need ? `Next word must start with “${need.toUpperCase()}”` : "";
  $("options").textContent = state.optionsLeft > 0 ? `${state.optionsLeft} word${state.optionsLeft === 1 ? "" : "s"} can follow` : "";
}

/** The feedback line under the input: green for a good link, red + shake for a miss. */
export function renderFeedback(feedback) {
  const el = $("feedback");
  el.classList.remove("good", "bad", "shake");
  if (!feedback) {
    el.textContent = "Type a compound word and press Enter.";
    return;
  }
  el.textContent = feedback.text;
  el.classList.add(feedback.kind);
  if (feedback.kind === "bad") {
    // Restart the shake animation by forcing a reflow between class changes.
    void el.offsetWidth;
    el.classList.add("shake");
  }
}

/** Show exactly one screen; hide the others. */
export function showScreen(name) {
  for (const screen of [SCREEN_HOWTO, SCREEN_PLAY, SCREEN_END]) {
    $(`screen-${screen}`).classList.toggle("hidden", screen !== name);
  }
}

/** The how-to screen: rules, controls, and what makes the wordplay unusual. */
export function renderHowto(starter) {
  $("howto-starter").textContent = starter.toUpperCase();
  showScreen(SCREEN_HOWTO);
}

/** The end screen: chain length, best chain, score, words found, play again. */
export function renderEnd(stats) {
  $("end-title").textContent =
    stats.reason === "time" ? "TIME'S UP!" : stats.reason === "lives" ? "OUT OF LIVES!" : "DEAD END!";
  $("end-score").textContent = String(stats.score);
  $("end-length").textContent = String(stats.chain.length);
  $("end-best").textContent = String(stats.bestChain);
  $("end-words").innerHTML = "";
  stats.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement("span");
      arrow.className = "link-arrow";
      arrow.textContent = "→";
      $("end-words").append(arrow);
    }
    $("end-words").append(chainTile(word, false));
  });
  $("end-note").textContent =
    stats.reason === "time"
      ? "Time ran out — the chain held as long as it did."
      : stats.reason === "lives"
        ? "Three wrong links broke the chain."
        : "Dead end! Nothing in the book follows that word.";
  showScreen(SCREEN_END);
}

/** The play screen: HUD, chain, feedback, and a fresh empty input. */
export function renderPlay(state, feedback) {
  renderHud(state);
  renderChain(state.chain);
  renderFeedback(feedback ?? null);
  const input = $("guess");
  input.value = "";
  input.focus();
  showScreen(SCREEN_PLAY);
}
