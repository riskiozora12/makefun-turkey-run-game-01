# Gravy Run — A Turkey's Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/riskiozora12/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/riskiozora12/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A top-down escape game. Thanksgiving is coming, and you are the turkey.
Outrun the farmer through the farmyard, the barn and the kitchen, dodge the
lit oven and the flying carving knives, eat the corn, and reach the exit —
before you become dinner.

## How to play

- **Move:** WASD or arrow keys
- **Dash:** Space — a short burst of speed, but the farmer hears it from far away
- **Hide:** hold **H** next to a haystack — the farmer cannot see you, but you cannot move
- **Mute:** M
- **Start / restart:** Enter, R, or click

You have 3 lives. The farmer catches you, the oven burns you, or a knife
hits you, and you lose one. Clear all three stages to escape and win.

## The stages

1. **Farmyard** — learn the ropes: patrol, chase, hide, dash.
2. **Barn** — more crates to hide behind, and the first flying knives.
3. **Kitchen** — the oven is lit, knives fly twice as often, the farmer is faster.

Score: corn +10, clearing a stage +100, escaping +500, plus distance run.

## Structure

- `game/index.html` — the page and the canvas
- `game/src/main.js` — bootstrap, game loop, state machine
- `game/src/config.js` — tuning numbers and the three stage maps
- `game/src/world.js` — stage parsing, collision, line of sight
- `game/src/turkey.js` — the player: move, dash, hide, eat corn
- `game/src/farmer.js` — the farmer AI: patrol, chase, search
- `game/src/hazards.js` — telegraphed flying knives
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files)
- `game/src/render.js` — all canvas drawing: turkey, farmer, scenery, HUD
- `game/src/input.js` — keyboard and mouse
- `game/src/random.js` — seeded random numbers
- `game/src/shots.js` — fixed scenes for the screenshots
- `main.ts` — packages the game, screenshots and dossier for make.fun
- `serve.ts` — a tiny local server for play-testing (`deno run --allow-net --allow-read serve.ts`)

Everything is drawn on a canvas and every sound is synthesized — the game
loads no network resources and no assets, so it plays fully offline.

## Play it

Open `game/index.html` through any static server (for example `deno run
--allow-net --allow-read serve.ts`, then http://localhost:8000/), or open the
file directly in a browser.
