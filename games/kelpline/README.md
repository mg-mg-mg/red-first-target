# KELPLINE — a day on Hookwater Bay

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/mg-mg-mg/kelpline/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/mg-mg-mg/kelpline/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

KELPLINE is a fishing game for one day on Hookwater Bay. The clock runs from 05:00 to 21:00 and the
sky, the water and the fish move with it. Choose one of three marks, bait the hook, hold to charge a
cast and let go. Read the float: two nibbles, then the take, then strike inside the window. Play the
fish on a tension line where every run is telegraphed — give line when it turns, reel when it rests —
and weigh what comes out of the water. Coins from the day buy better rods and better bait at the
dock, and at 21:00 the ledger says what the day was worth.

Everything is the game's own: canvas-drawn water, sky and fish, synthesised sound, no library, no
network request.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the entry's output and dossier.json
```

`game/index.html` is the whole game: static files, no build step, played with mouse and keyboard
(`1`–`3` marks, `Tab` shop, `L` ledger, `Space` cast and reel, `Enter` strike, `Esc` close).
`?seed=<int>` fixes the day's random draws; `?shot=fight|cast|catch|ledger` stages a scene for a
screenshot.

## Layout

| Path | What it is |
|---|---|
| `game/src/main.js` | boot, resize, the frame loop |
| `game/src/state.js` | the phase machine and the clock |
| `game/src/water.js`, `scene.js` | sky, water, jetty, reeds, buoy |
| `game/src/fish.js` | the nine species and how each is drawn |
| `game/src/cast.js`, `fight.js`, `landing.js` | cast, bite, tension fight, catch card |
| `game/src/gear.js`, `ledger.js`, `ui.js` | rods and bait, the day's ledger, the panels |
| `game/src/shots.js` | the four screenshot scenes |
| `main.ts` | hands `game/` and `screenshots/` in and writes the dossier |

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
