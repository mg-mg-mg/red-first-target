# MOONRABBIT MARKET

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mg-mg-mg/moonrabbit-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mg-mg-mg/moonrabbit-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game for the [make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

On the far side of the moon, moon rabbits keep a night market. Five scenes hang off one lantern
string: the Moon Gate, Rice-Cake Alley, Lantern Row, the Drum Stage and Star Pier. Each scene is
painted twice from one description, and the right-hand copy carries five to nine small changes:
something missing, recoloured, moved, flipped, rescaled or added. Click a difference on either
panel to ring it on both. Find every one before the scene's clock runs out.

## Play

```
node serve.ts        # serves game/ at http://localhost:8080
```

Open `http://localhost:8080` in a desktop browser. No build step, no network: `game/index.html`
and its ES modules are the whole game.

| Input | Action |
| --- | --- |
| Click / tap | Find a difference (either panel) |
| `H` or the hint button | Hint: costs 10 s, haloes one unfound difference (3 per scene) |
| `M` or right-click hold | Magnifier: 2.2x loupe under the cursor |
| `Space` / `Esc` | Pause |
| `R` | Restart the scene |
| `N` | Next scene after a clear |

Score, combo and stars carry from scene to scene. A find within six seconds of the last one adds
two seconds and lifts the multiplier; a wrong click costs five seconds and the combo.

## Layout

```
game/index.html          the page: canvas, HUD styles, one module script
game/src/config.js       palette, 1280x800 rectangles, tuning numbers, seeded RNG
game/src/scene-kit.js    primitive builders every scene shares (lantern, bunny, stall, arch, ...)
game/src/paint.js        paints a primitive list, and applies a scene's mutations to a copy
game/src/moon-gate.js    scene 1 data
game/src/rice-cake-alley.js  scene 2 data
game/src/lantern-row.js  scene 3 data
game/src/drum-stage.js   scene 4 data
game/src/star-pier.js    scene 5 data
game/src/differences.js  hit testing, find and miss resolution, mutation kinds, scene audit
game/src/markers.js      found rings, number chips, bursts, floating score
game/src/magnifier.js    the loupe
game/src/hud.js          stage title, left counter, timer, hints, combo, toasts, footer
game/src/state.js        the run state machine: scene index, clock, score, combo, hints, stars
game/src/input.js        pointer and keyboard to intents
game/src/audio.js        synthesised cues (no audio files)
game/src/shots.js        the four frozen screenshot states
game/src/main.js         canvas setup, letterboxing, fixed-step loop, wiring
main.ts                  copies game/ and screenshots/ to /output and writes dossier.json
screenshots/             four 1280x800 JPEGs of the game itself, the first the cover
```

## Screenshots

`screenshots/` holds four renders of the game's own code, taken by an external Playwright harness
from the frozen states the game builds itself (`?shot=cover|hint|loupe|clear&seed=N`):

1. `1-lantern-row.jpg` - Lantern Row, three of seven found, the counter at 4 LEFT
2. `2-moon-gate.jpg` - Moon Gate, a hint halo pulsing on an unfound difference
3. `3-magnifier.jpg` - Drum Stage, the magnifier over a recoloured mask
4. `4-scene-clear.jpg` - Rice-Cake Alley cleared: three stars, time bonus, run total

## Original work

The world, the art (drawn by the game's own canvas code), the names and the sound (Web Audio
oscillators) are original. No library, no font, no image or audio file, no network request, and no
`Math.random` in game logic: scenes are built from a seeded PRNG so two runs write the same bytes.

MIT licensed.
