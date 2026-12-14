# BUILD SPEC — "ASHWATER: a crater lake fishing day"

You are building a complete, polished browser fishing game. Work autonomously, do not ask questions,
do not stop early. When you are done the repository must be a finished, playable entry.

## Hard rules (a wrong file fails intake)
- Everything ships inside this repository. No network requests at runtime, no CDN, no npm packages,
  no external images/audio. All art is drawn procedurally on a canvas; all sound is synthesised with
  WebAudio.
- The game lives in `game/`: `game/index.html` opens in desktop Chrome and plays. Use a CLASSIC script
  (`<script src="game.js">`), never ES modules, never `fetch()` — it must work opened from disk too.
- Keep `main.ts`, `serve.ts`, `vendor/makefun-game.ts` and `LICENSE` as they are.
- Screenshots go in `screenshots/` (I take them separately; you must provide the deterministic hooks
  below so they render correctly).
- Delete `game/src/*` files from the starter and build your own `game/index.html` + `game/game.js`.

## The game
Title: **ASHWATER — A Crater Lake Fishing Day**. Setting: a black volcanic crater lake at dawn.
Art direction: charcoal cliffs, ember-orange horizon, deep teal water with glowing magma streaks,
drifting ash motes, thin steam wisps over hot vents. Warm rim-light on everything. This palette must
be unmistakable and consistent: near-black #14100f, ember #ff7a2f, gold #ffc24b, teal #17494d,
pale teal #6fd6c8, mist #d9cbb8.

Layout: 960x600 logical canvas, letterboxed and scaled to the window, image-rendering crisp. Draw at
device pixel ratio for sharpness.

Screens/state machine: TITLE -> PLAYING -> FIGHT -> (catch card) -> PLAYING ... -> DUSK SUMMARY.
Pause overlay with Esc.

### Core loop (must be satisfying within 5 seconds)
1. Aim: mouse position sets cast direction/power, shown as a dotted arc with a landing target ring on
   the water. Click to cast. Space also casts (keyboard fallback).
2. Cast: line flies with a visible arc, bobber lands with a splash, expanding ripple rings, sound.
3. Bite: after a random wait that depends on bait/spot, the bobber dips sharply, a "!" pops above it,
   a blip sound plays, and you have ~0.9 s to strike. Click in time to hook; clicking too early scares
   the fish away (small "spooked" message), missing it loses the bait.
4. Fight (the heart of the game): a big horizontal tension bar appears. HOLD left mouse (or Space) to
   reel: tension rises, line shortens, fish darts. RELEASE to let it run: tension falls.
   Keep the needle inside the moving green band. Above red too long -> line snaps, fish lost (loud
   snap sound, red flash). Fish stamina (a thin bar) drains while you reel inside the band; when it is
   empty the fish is landed. Fish also perform scripted "runs" (surges) that raise tension fast — you
   must release. The line from rod tip to fish must be drawn taut and curving, with the fish visibly
   thrashing and pulling at the end of it (silhouette under the water, splashes at the surface).
5. Landed fish: catch card slides in — species name, weight in kg, rarity colour, value in coins, and
   a short flavour line. A counter increments. Sound chime.

### Content
- 12 species across 3 spots, each with its own procedural silhouette (body shape, fin shape, tail,
  pattern), colour, weight range, value and rarity (common/uncommon/rare/legendary):
  Shore (free): Cinder Roach, Ashfin Darter, Slagback Perch, Ember Koi (rare).
  Vent Shelf (40 coins): Sulphur Moth Ray, Basalt Trout, Glowgill Eel, Obsidian Pike (rare).
  Deep Vent (120 coins): Magma Sturgeon, Pale Lanternfish, Furnace Marlin, The Caldeira (legendary).
- Bait: 3 kinds bought in the shop (Worm 0 coins default, Ember Grub, Vent Shrimp) that shift rarity
  odds; one bait is consumed per cast.
- Shop "The Charcoal Shack": 4 rods (starter, Longcaster, Braided, Volcanic) changing cast distance,
  tension tolerance and reel speed; 3 baits; 1 lantern (unlocks the last hour of the day). Buy with
  coins, show owned/equipped states.
- Catch log panel (toggle with L, also shown on the summary): every species with caught count,
  undiscovered ones as black silhouettes with "???" — a real journal, not a list of numbers.
- Clock: the day runs 05:00 to 19:00 in about 6 real minutes of fishing; light, sky, reflection and
  ember glow change across the day. At 19:00 the DUSK SUMMARY shows: coins earned, fish landed,
  biggest fish, species discovered out of 12, and a "Fish another day" button that keeps your save.
- Save progress in localStorage (coins, rod, log); never fail if localStorage is unavailable.

### Feel (this is what wins)
- Juice: screen shake on a snap, subtle bob of the rod, water caustics, sparkles on the water where
  the sun/embers hit, splash particles on landing, feathered ripples, drifting ash, a foreground
  silhouette (reeds / basalt rocks) for depth, vignette. Everything at 60 fps.
- Sound: gentle wind bed, water lapping, plop, splash, bite blip, reel clicks while winding, snap,
  catch chime. Volume sane, muted until first user gesture, M toggles mute.
- Type: one clean serif for the title, a small caps sans for HUD. No emoji anywhere.

### Screenshot hooks (required)
`?shot=<name>&seed=<n>` must put the game into a deterministic, fully-populated state with no user
input and no timers that leave the state before ~10 s:
- `start` — title screen over the lake.
- `play` — mid-day, line cast out with the bobber on the water, a bite ripple, HUD showing coins and a
  catches counter of at least 5, plus 3 recent catches in the log.
- `fight` — the tension fight in progress: bent rod, taut curved line, a big fish visibly on the end,
  needle inside the green band, tension bar and stamina bar visible.
- `log` — the catch log open, several species discovered, totals visible.
- `shop` — the Charcoal Shack open with rods/baits, coins shown.
- `end` — the dusk summary with a full day's worth.
With `seed`, randomness must be seeded (mulberry32 or similar) so the same seed always renders the
same frame. Keep `shots.json` in step (it may list 4 entries: start, play, fight, log).

## Code quality
- One file `game/game.js` is fine, but keep it organised in clear sections with short comments
  (constants, rng, audio, world drawing, fish, fight, shop, log, screens, main loop). Aim for
  readable, complete code — no TODOs, no placeholders, no dead code.
- Write a short `README.md` explaining the game, how to run it (`node serve.ts` or open
  `game/index.html`), the controls, and the species table.

## Definition of done
- `node --version` is fine; run `node -e "1"` sanity is not needed.
- `game/index.html` opens and plays; every screen reachable; no console errors.
- All 6 shot hooks render a good-looking, populated frame.
- Report at the end: file list, line count, what each shot hook shows, and any known limitation.
