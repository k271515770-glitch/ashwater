# ASHWATER - A Crater Lake Fishing Day

A complete single-file browser fishing game set on a black volcanic crater lake at dawn. Charcoal
cliffs, an ember-orange horizon, deep teal water with glowing magma streaks, drifting ash, thin steam
over hot vents, and warm rim-light on everything. All art is drawn procedurally on a canvas; every
sound is synthesised with WebAudio. Nothing is fetched at runtime and there are no dependencies.

## Run it

- Recommended: `node serve.ts`, then open `http://localhost:8080`.
  Add `--port 3000` to choose another port.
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

Values are coins at minimum and maximum weight (value scales with the landed weight). Weight rolls
favour smaller fish, so the largest values are rare trophies.

| Species | Water | Rarity | Weight (kg) | Value (coins) |
| --- | --- | --- | --- | --- |
| Cinder Roach | Shore | Common | 0.22 - 0.95 | 4 - 12 |
| Ashfin Darter | Shore | Uncommon | 0.18 - 0.62 | 5 - 12 |
| Slagback Perch | Shore | Uncommon | 0.45 - 1.90 | 8 - 27 |
| Ember Koi | Shore | Rare | 1.10 - 4.40 | 35 - 127 |
| Sulphur Moth Ray | Vent Shelf | Common | 1.60 - 6.20 | 17 - 59 |
| Basalt Trout | Vent Shelf | Common | 0.70 - 3.20 | 14 - 51 |
| Glowgill Eel | Vent Shelf | Uncommon | 1.20 - 5.40 | 27 - 107 |
| Obsidian Pike | Vent Shelf | Rare | 2.20 - 8.80 | 74 - 286 |
| Magma Sturgeon | Deep Vent | Common | 6.0 - 20.0 | 78 - 246 |
| Pale Lanternfish | Deep Vent | Uncommon | 0.30 - 1.40 | 18 - 60 |
| Furnace Marlin | Deep Vent | Rare | 12.0 - 36.0 | 276 - 804 |
| The Caldeira | Deep Vent | Legendary | 28.0 - 66.0 | 1,114 - 2,558 |

Each species has its own procedural body, fins, tail, pattern, eye, palette, and a flavour line on
the catch card. Undiscovered species stay as black silhouettes marked "???" in the ledger.

## The Charcoal Shack

| Rod | Cost | Cast reach | Tension tolerance | Reel speed |
| --- | --- | --- | --- | --- |
| Driftwood Rod | Free (starter) | 430 | 17.5% | 1.00x |
| Longcaster | 80 | 520 | 19.5% | 1.08x |
| Braided Rod | 220 | 610 | 21.5% | 1.16x |
| Volcanic Rod | 520 | 700 | 24.5% | 1.26x |

| Bait | Cost | Pack | Wait | Rare + legendary odds |
| --- | --- | --- | --- | --- |
| Worm | Free, endless | - | 3.2 - 6.2 s | 6.0% |
| Ember Grub | 24 | 6 | 2.7 - 5.2 s | 20.0% |
| Vent Shrimp | 65 | 6 | 2.1 - 4.2 s | 39.0% |

- Vent Lantern: 260 coins, unlocks the 18:00-19:00 hour.
- Vent Shelf: 40 coins to unlock.
- Deep Vent: 120 coins to unlock.
- One non-worm bait is consumed per cast. Running out automatically falls back to Worm.
- Purchased rods, bait stock, the lantern, unlocked water, coins, and the catch log persist in
  `localStorage` under `ashwater.save.v2`. If storage is blocked (private window, some file URLs),
  the game still plays and simply forgets progress after the tab closes.

## Screenshot hooks

`game/index.html?shot=<name>&seed=<n>` stages a deterministic, fully populated frame with no input
and no state timers. `seed` drives the same mulberry32 generator used by normal play.

| Hook | Frame |
| --- | --- |
| `start` | Title screen at 05:20 over the dawn lake, with the title, begin button, player stats, and a jumping fish silhouette |
| `play` | 11:42 on the Vent Shelf: bobber on the water, bite ripples, 7 catches today, 3 recent catches, 214 coins |
| `fight` | 16:12 on the Deep Vent: bent rod, taut curved line, 19.4 kg Furnace Marlin thrashing, needle inside the green band, stamina bar at 64% |
| `log` | The Angler's Ledger at 13:18: 9 of 12 species discovered, known entries with counts and best weights, unknowns as "???" silhouettes, totals visible |
| `shop` | The Charcoal Shack at 09:35: 4 rods, 3 baits, the lantern, and 3 waters with 318 coins and owned/equipped states |
| `end` | Dusk summary for day 4: 13 fish, 486 coins earned, 712 in the bank, 14.22 kg biggest Furnace Marlin, 9/12 discovered, full ledger row |

`shots.json` lists the four shipped captures: `1-start.jpg`, `2-play.jpg`, `3-fight.jpg`, and
`4-log.jpg`.

## Project layout

- `game/index.html` - page shell, canvas, classic script tag.
- `game/game.js` - the whole game in ordered sections: constants and content tables, seeded RNG,
  save data, WebAudio, input and screens, casting and the bite, the tension fight, procedural fish
  and world art, HUD and overlays, shop, ledger, summary, shot staging, scaling, and the main loop.
- `screenshots/` - four 960x600 captures.
- `shots.json` - the matching shot hook list.
- `serve.ts` - an optional local static server for `game/`.