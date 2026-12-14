# ASHWATER - A Crater Lake Fishing Day

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/k271515770-glitch/ashwater/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/k271515770-glitch/ashwater/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An entry to the [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200) bounty
"Make the best fishing game".

A complete single-file browser fishing game set on a black volcanic crater lake at dawn. Charcoal
cliffs, an ember-orange horizon, deep teal water with glowing magma streaks, drifting ash, thin steam
over hot vents, and warm rim-light on everything. All art is drawn procedurally on a canvas; every
sound is synthesised with WebAudio. Nothing is fetched at runtime and there are no dependencies.

## Run it

- Recommended: `node serve.ts`, then open `http://localhost:8080`. Add `--port 3000` to choose another port.
- Or open `game/index.html` directly in desktop Chrome. The classic script and relative paths are
  designed to work from `file://` as well.

## Controls

| Input | Action |
| --- | --- |
| Mouse move | Aim the cast; the dotted arc and landing ring follow the pointer |
| Left click / Space | Cast, strike a bite, continue a catch card, or start a new day |
| Hold left mouse / Space (fight) | Reel in. Tension rises and the fish loses stamina while the needle is in the green band |
| Release | Let the line run. Tension falls; release immediately when the fish surges |
| L | Open or close the Angler's Ledger |
| S | Open the Charcoal Shack (only while aiming) |
| B | Cycle bait (owned bait only) |
| 1 / 2 / 3 | Choose Shore, Vent Shelf, or Deep Vent (if unlocked) |
| M | Toggle sound |
| Esc | Pause, resume, or close a panel |

The line snaps if tension stays in the red. A fish is landed when its stamina bar empties while you
reel inside the moving green band.

## The day

The clock runs from 05:00 to 18:00 in roughly 5.5 real minutes (about 6 minutes of fishing when the
Vent Lantern unlocks 19:00). Sky, water, reflection, ember glow, and rim-light all shift continuously
across the day. At dusk the summary shows coins earned, fish landed, biggest catch, species discovered
out of 12, and a "Fish another day" button that starts the next day with progress kept.

## Species

Twelve species across three waters (Shore, Vent Shelf, Deep Vent), each Common, Uncommon, Rare or
Legendary, each with its own procedural body, fins, tail, pattern, eye, palette and a flavour line on
the catch card. Values scale with landed weight; undiscovered species stay as black silhouettes marked
"???" in the ledger. Legendary trophy: The Caldeira, 28.0 - 66.0 kg.

## The Charcoal Shack

Four rods (Driftwood, Longcaster, Braided, Volcanic), three baits (Worm free, Ember Grub, Vent Shrimp),
a Vent Lantern that unlocks the 18:00-19:00 hour, and paid unlocks for Vent Shelf and Deep Vent.
Purchases, coins and the catch log persist in `localStorage` under `ashwater.save.v2`.

## Screenshot hooks

`game/index.html?shot=<name>&seed=<n>` stages a deterministic, fully populated frame with no input and
no state timers: `start`, `play`, `fight`, `log`, `shop`, `end`. `shots.json` lists the four shipped
captures: `1-start.jpg`, `2-play.jpg`, `3-fight.jpg`, `4-log.jpg`.

## Project layout

- `main.ts` - the entrypoint: serves `game/` and stages the screenshots.
- `game/index.html` - page shell, canvas, classic script tag.
- `game/game.js` - the whole game: constants and content tables, seeded RNG, save data, WebAudio,
  input and screens, casting and the bite, the tension fight, procedural fish and world art, HUD and
  overlays, shop, ledger, summary, shot staging, scaling, and the main loop.
- `screenshots/` - four 960x600 captures.
- `serve.ts` - an optional local static server for `game/`.
