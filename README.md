# The Tidepool Post Office — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/renprayoga/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/renprayoga/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**The Tidepool Post Office** is an original spot-the-difference game that
runs offline in a desktop browser from static files — no network requests,
no libraries, no build step, no image or audio files. Every scene is
painted procedurally on canvas and every sound is synthesized with
WebAudio.

Two near-identical pictures stand side by side. Click every difference on
either picture before the clock runs out; each find earns a glowing
numbered ring on **both** pictures, and a big counter in the middle shows
how many differences remain.

## Three scenes, rising difficulty

1. **The Tidepool Post Office** — 8 differences, 2:30. A turtle postman,
   a shell hut, a jellyfish that cannot decide its colour.
2. **The Alpine Observatory Café** — 10 differences, 3:00. Cocoa,
   constellations, a snowman with a scarf problem.
3. **The Desert Night Train** — 12 differences, 3:30. The last mail to
   Dusk Halt, watched by a coyote.

## How it plays

- **Mouse:** click a difference on either panel.
- **Keyboard:** arrow keys / WASD move a crosshair, Enter or Space clicks
  it, **H** spends a hint (a pulsing ring, −50 points), **hold B** for
  blink-compare (the copy flashes back to the original so changes
  flicker), **P** pauses, **M** mutes, **R** restarts, **1–3** pick a
  scene from the menu.
- Combos pay extra for consecutive finds; a miss costs 5 seconds and the
  combo. Time bonus and a perfect-round bonus feed the total score, with
  up to three stars per scene and a saved best total.
- The last 10 seconds tick audibly and the timer bar pulses red.

## Layout

- `game/index.html` + `game/style.css` — the page shell.
- `game/src/main.js` — game state, HUD, input, markers, overlays.
- `game/src/scenes.js` — the three scene painters and their differences.
  Each difference is one branch on an `alt` set, so the two panels can
  never drift apart anywhere else.
- `game/src/art.js` — canvas painting primitives and the seeded scatter.
- `game/src/audio.js` — synthesized chimes, thuds and fanfares.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (mid-hunt cover first).
- `serve.ts` — `node serve.ts`, then open http://localhost:8080.

Entered in the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
MIT licensed; see `LICENSE`.
