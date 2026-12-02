// Compound Chain — the screenshot scenes behind ?shot=start|play|end.
//
// One job: put the shared state object into a fixed, deterministic scene so a
// screenshot of the same URL always shows the same frame. Each scene is built
// from real game data — the play scene is a genuine seven-word chain with its
// real score, the end scene a genuine ten-word chain that hit a dead end —
// so the frame is what a short game really looks like, not a mock-up.

import { BY_WORD } from "./words.js";
import { optionsLeft, pointsFor } from "./chain.js";
import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY } from "./render.js";

/** The mid-play chain: every link is legal (each word starts with the last word's second half). */
const PLAY_CHAIN = ["waterfall", "fallout", "outcome", "comeback", "backfire", "firework", "workshop"];
/** The finished chain: ten legal links, ending on UPSTAIRS, a dead end. */
const END_CHAIN = ["waterfall", "fallout", "outcome", "comeback", "backfire", "firework", "workout", "outline", "lineup", "upstairs"];

/** The real score of a chain played with no mistakes, step by step. */
function chainScore(chain) {
  let score = 0;
  let streak = 0;
  for (const word of chain.slice(1)) {
    score += pointsFor(word, streak);
    streak += 1;
  }
  return score;
}

function fillPlay(state, chain, timeLeft, feedbackText) {
  state.chain = [...chain];
  state.starter = chain[0];
  state.score = chainScore(chain);
  state.streak = chain.length - 1;
  state.lives = 3;
  state.timeLeft = timeLeft;
  const last = chain[chain.length - 1];
  state.needHalf = BY_WORD.get(last)[1];
  state.optionsLeft = optionsLeft(chain);
  return {
    screen: SCREEN_PLAY,
    feedback: { kind: "good", text: feedbackText },
  };
}

/**
 * Put `state` into the named scene (start, play or end; any other name is start)
 * and return what the boot code needs to draw: the screen, plus the play
 * scene's feedback line or the end scene's final stats.
 */
export function stageShot(name, state) {
  if (name === "play") {
    return fillPlay(
      state,
      PLAY_CHAIN,
      47,
      "+27 — WORKSHOP links! Next: a word starting with “SHOP”.",
    );
  }
  if (name === "end") {
    state.chain = [...END_CHAIN];
    state.starter = END_CHAIN[0];
    state.score = chainScore(END_CHAIN);
    state.streak = END_CHAIN.length - 1;
    state.lives = 3;
    state.timeLeft = 0;
    state.needHalf = "";
    state.optionsLeft = 0;
    return {
      screen: SCREEN_END,
      stats: {
        score: state.score,
        chain: [...END_CHAIN],
        bestChain: END_CHAIN.length,
        reason: "dead-end",
      },
    };
  }
  state.starter = "sunflower";
  state.chain = ["sunflower"];
  state.score = 0;
  state.lives = 3;
  state.streak = 0;
  state.timeLeft = 90;
  state.needHalf = "flower";
  state.optionsLeft = optionsLeft(["sunflower"]);
  return { screen: SCREEN_HOWTO };
}
