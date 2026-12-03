# makefun-word-cascade

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/FOX0740/makefun-word-cascade/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/FOX0740/makefun-word-cascade/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Word Cascade: letters rain into a well — catch them in order and spell words before the well overflows. Open game/index.html in a browser to play.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ssmsv9wf&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

Letters rain into a well. Catch them in order, spell words, and don't let the well overflow.

## How to play

Open `game/index.html` in a desktop browser — no install, no network, no build step. (Or run `node serve.ts` and open http://localhost:8080.)

- **Click letters** in the well to build a word in the tray, then press **Spell it!** (or `Enter`). Words need 3+ letters.
- **Click a picked letter** to unpick it; `Backspace` clears the tray; `R` restarts.
- **Rain never stops** — a new letter drops about once a second. If any column reaches the red line at the top, the well overflows and the round ends.
- **Words score length² × 10.** Spell words quickly in a row to raise your **combo (×2, ×3, … ×5)**.
- **Golden letters** are worth double. Each round has a **bonus word** worth **+150**.
- **90 seconds** a round. When vowels pile up, the rain sends consonants instead, so the well stays spellable.

## The wordplay

Most word games hand you letters and ask for words. Word Cascade hands you weather: the letters keep falling whether you're ready or not, so every word is a race against the well filling up. You aren't solving a puzzle — you're catching rain. The tension is deciding whether to grab the quick 3-letter word now or hold out for the longer word while the columns climb.

## Files

- `game/index.html` — the page and all styling
- `game/src/config.js` — tuning numbers and colours
- `game/src/random.js` — seeded random generator
- `game/src/words.js` — the accepted word list
- `game/src/dictionary.js` — word lookup and spell checks
- `game/src/world.js` — the rules: rain, tray, scoring, combos, levels
- `game/src/render.js` — draws the world into the page
- `game/src/input.js` — keyboard controls
- `game/src/shots.js` — the screenshot scenes (`?shot=start|play|end&seed=1`)
- `game/src/main.js` — boot and the game loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 1-play (cover), 2-start, 3-end, real renders of the game in a browser

## License

MIT — see `LICENSE`.
