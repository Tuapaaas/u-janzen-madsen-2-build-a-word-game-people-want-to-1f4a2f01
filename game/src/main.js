// Compound Chain — the game loop and state machine.
//
// One job: own the run's state (screen, chain, score, lives, timer, streak) and
// move it forward: start a run, accept a guess, tick the clock, end the run.
// It asks chain.js whether a guess is legal, asks render.js to show the result,
// and asks input.js for the keys. The timer is a plain interval; the game needs
// no animation frame.

import { BY_WORD, pickStarter } from "./words.js";
import { aHint, checkGuess, isDeadEnd, optionsLeft, pointsFor, reasonText, REASON } from "./chain.js";
import { buildKeyboard, bindInput, clearGuess, readGuess } from "./input.js";
import { renderChain, renderEnd, renderFeedback, renderHowto, renderHud, renderPlay, SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, showScreen } from "./render.js";
import { stageShot } from "./shots.js";

export const RUN_SECONDS = 90;
export const START_LIVES = 3;
export const HINT_COST = 5;

const state = {
  screen: SCREEN_HOWTO,
  chain: [],
  starter: "",
  score: 0,
  lives: START_LIVES,
  streak: 0,
  bestChain: 0,
  timeLeft: RUN_SECONDS,
  needHalf: "",
  optionsLeft: 0,
  timerId: null,
  endReason: "",
};

function refreshDerived() {
  const last = state.chain[state.chain.length - 1];
  state.needHalf = last ? BY_WORD.get(last)[1] : "";
  state.optionsLeft = optionsLeft(state.chain);
}

function hudState() {
  return {
    score: state.score,
    timeLeft: state.timeLeft,
    lives: state.lives,
    streak: state.streak,
    needHalf: state.needHalf,
    optionsLeft: state.optionsLeft,
    chain: state.chain,
  };
}

function stopClock() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function startClock() {
  stopClock();
  state.timeLeft = RUN_SECONDS;
  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endRun("time");
      return;
    }
    renderHud(hudState());
  }, 1000);
}

function endRun(reason) {
  stopClock();
  state.endReason = reason;
  state.screen = SCREEN_END;
  state.bestChain = Math.max(state.bestChain, state.chain.length);
  // A fresh starter for the next run, so Play Again is never the same chain.
  state.starter = pickStarter();
  renderEnd({
    score: state.score,
    chain: [...state.chain],
    bestChain: state.bestChain,
    reason,
  });
}

function startRun() {
  // The run starts with the word the how-to screen promised, not a fresh pick.
  if (!state.starter) state.starter = pickStarter();
  state.chain = [state.starter];
  state.starter = state.chain[0];
  state.score = 0;
  state.lives = START_LIVES;
  state.streak = 0;
  state.timeLeft = RUN_SECONDS;
  state.screen = SCREEN_PLAY;
  refreshDerived();
  renderPlay(hudState(), { kind: "good", text: `Your chain starts with ${state.starter.toUpperCase()} — link a word that starts with “${state.needHalf.toUpperCase()}”.` });
  startClock();
}

function submitGuess(word) {
  if (state.screen !== SCREEN_PLAY) return;
  const result = checkGuess(word, state.chain);
  if (!result.ok) {
    state.lives -= 1;
    state.streak = 0;
    clearGuess();
    refreshDerived();
    renderHud(hudState());
    if (state.lives <= 0) {
      endRun("lives");
      return;
    }
    renderFeedback({ kind: "bad", text: `${reasonText(result.reason, result.need, result.word)} ${state.lives} ${state.lives === 1 ? "life" : "lives"} left.` });
    return;
  }
  const points = pointsFor(result.word, state.streak);
  state.score += points;
  state.streak += 1;
  state.chain.push(result.word);
  clearGuess();
  refreshDerived();
  renderHud(hudState());
  renderChain(state.chain);
  const dead = isDeadEnd(result.word);
  renderFeedback({
    kind: "good",
    text: dead
      ? `+${points} — ${result.word.toUpperCase()} links! But nothing follows “${result.second.toUpperCase()}”… dead end!`
      : `+${points} — ${result.word.toUpperCase()} links! Next: a word starting with “${result.second.toUpperCase()}”.`,
  });
  if (dead) {
    // Let the player read the dead-end message, then close the run.
    setTimeout(() => endRun("dead-end"), 1400);
  }
}

function giveHint() {
  if (state.screen !== SCREEN_PLAY) return;
  const hint = aHint(state.chain);
  if (hint === null) {
    renderFeedback({ kind: "bad", text: "No hint — nothing in the book follows this word." });
    return;
  }
  state.score = Math.max(0, state.score - HINT_COST);
  renderHud(hudState());
  renderFeedback({ kind: "good", text: `Hint (−${HINT_COST} pts): try “${hint.toUpperCase()}”.` });
  const input = document.getElementById("guess");
  input.value = hint;
  input.focus();
}

/** Boot: deterministic screenshot scenes, or the live how-to screen. */
function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  buildKeyboard({ submit: submitGuess, hint: giveHint, start: startRun });
  bindInput({ submit: submitGuess, hint: giveHint, start: startRun });
  if (shot) {
    const staged = stageShot(shot, state);
    if (staged.screen === SCREEN_PLAY) {
      renderPlay(hudState(), staged.feedback);
    } else if (staged.screen === SCREEN_END) {
      renderEnd(staged.stats);
    } else {
      renderHowto(state.starter);
    }
    return;
  }
  state.starter = pickStarter();
  renderHowto(state.starter);
  showScreen(SCREEN_HOWTO);
}

boot();
