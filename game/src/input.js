// Compound Chain — input: the physical keyboard and the on-screen letter keys.
//
// One job: turn key presses and button taps into calls on a small handler
// object { submit(word), hint(), restart() }. It never decides whether a word
// is legal and never renders anything; main.js owns that.

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

/** Build the on-screen keyboard into #keyboard and wire every key. */
export function buildKeyboard(handlers) {
  const board = document.getElementById("keyboard");
  board.innerHTML = "";
  for (const row of ROWS) {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";
    for (const letter of row) {
      const key = document.createElement("button");
      key.type = "button";
      key.className = "key";
      key.textContent = letter;
      key.setAttribute("aria-label", `letter ${letter}`);
      key.addEventListener("click", () => {
        const input = document.getElementById("guess");
        if (input.value.length < 20) input.value += letter.toLowerCase();
        input.focus();
      });
      rowEl.append(key);
    }
    if (row === "ZXCVBNM") {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "key key-wide";
      back.textContent = "⌫";
      back.setAttribute("aria-label", "backspace");
      back.addEventListener("click", () => {
        const input = document.getElementById("guess");
        input.value = input.value.slice(0, -1);
        input.focus();
      });
      rowEl.append(back);
      const enter = document.createElement("button");
      enter.type = "button";
      enter.className = "key key-wide key-enter";
      enter.textContent = "ENTER ⏎";
      enter.addEventListener("click", () => handlers.submit(readGuess()));
      rowEl.append(enter);
    }
    board.append(rowEl);
  }
}

/** The current typed guess, lowercased and trimmed. */
export function readGuess() {
  return document.getElementById("guess").value.trim().toLowerCase();
}

/** Clear the guess box after a submit. */
export function clearGuess() {
  document.getElementById("guess").value = "";
}

/**
 * Wire the physical keyboard and the action buttons.
 * Enter submits, Escape clears, H asks for a hint, R restarts from the end screen.
 */
export function bindInput(handlers) {
  const input = document.getElementById("guess");
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handlers.submit(readGuess());
    } else if (event.key === "Escape") {
      input.value = "";
    }
  });
  document.getElementById("submit-btn").addEventListener("click", () => handlers.submit(readGuess()));
  document.getElementById("hint-btn").addEventListener("click", () => handlers.hint());
  document.getElementById("start-btn").addEventListener("click", () => handlers.start());
  document.getElementById("again-btn").addEventListener("click", () => handlers.start());
  document.addEventListener("keydown", (event) => {
    if (event.key === "h" || event.key === "H") handlers.hint();
    if ((event.key === "r" || event.key === "R") && document.getElementById("screen-end").classList.contains("hidden") === false) {
      handlers.start();
    }
  });
}
