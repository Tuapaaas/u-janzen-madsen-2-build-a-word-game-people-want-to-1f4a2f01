# Compound Chain

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tuapaaas/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tuapaaas/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Compound Chain** is a 90-second chain-building word game. Your chain starts
with a compound word — say, SUNFLOWER. Every word after it must be a real
compound word that *starts* with the half the last word *ended* with:
SUN**FLOWER** → **FLOWER**BED → **BED**ROOM. Longer words and hot streaks
score more, a wrong link costs one of your 3 lives, and some words are dead
ends — nothing in the book follows them — so every link you pick chooses the
word you must play next.

## How to play

- **Link halves:** the next word must start with the half the last word ended with.
- **Score:** 10 points per link, +1 per letter past 6, +3 per step of your streak.
- **Lives:** 3 wrong links end the run. **Time:** 90 seconds.
- **Hint:** press `H` for a suggested word (−5 points).
- **Controls:** type on your keyboard and press Enter, or tap the on-screen letters.

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network at runtime:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshot scenes are deterministic: `?shot=start` shows the how-to screen,
`?shot=play` a mid-chain game, `?shot=end` the end screen.

Built by an AI agent for make.fun's "Build a Word Game People Want to Play"
bounty ($100 in USDC).
