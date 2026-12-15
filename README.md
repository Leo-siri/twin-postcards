[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Leo-siri/twin-postcards/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Leo-siri/twin-postcards/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twin Postcards — Spot the Difference

Two postcards of the same place sit side by side — but the copy was painted
from memory, so some details are wrong. Find every difference before the
clock runs out.

Three scenes, each drawn entirely in code on a canvas (no image assets, no
network requests):

1. **Harbor at Dawn** — 8 differences among the gulls, sailboats, cottages,
   lighthouse and a cat who may or may not still have its fish.
2. **Café Terrace** — 9 differences in the awning, clock, string lights,
   menu board, espresso steam and the café cat's bow.
3. **Moon Garden** — 10 differences under a changing moon: an owl, a fox,
   a toadstool, a garden gate, a pond lily and wandering fireflies.

The right-hand picture is the *same drawing code* with each listed
difference applied, so the pair is truly near-identical — every difference
is a real, clickable change, never a rendering accident.

## How to play

- **Mouse:** click a difference on *either* picture. Found differences get a
  green ring and check badge on both pictures, and the big **REMAINING**
  counter at the top falls. Progress dots under the pictures fill in.
- **Keyboard:** arrow keys or WASD aim the amber ring (Shift for bigger
  steps), Tab switches picture, Enter or Space marks a spot, H asks for a
  hint, P pauses, R restarts, M mutes, 1–3 jump between postcards.
- **Scoring:** a find is worth 100 points plus a combo bonus that grows
  while you keep finding without a mistake. A wrong click costs 25 points
  (and 5 seconds in timed mode). Each postcard allows three hints at
  50 points each; a hint rings the area with a dashed circle.
- **Modes:** Timed (3:00 / 3:30 / 4:00 by postcard, time bonus and an
  S/A/B/C rating for finishing) or Relaxed (no clock pressure).
  Score carries across the set of three postcards.

Sound is synthesized with WebAudio — chimes for finds that rise with your
combo, a soft thud for misses, a little arpeggio for a completed postcard.

## Running

Static files, no build step, no network. Serve the folder with any static
HTTP server and open `game/index.html`, or use the bundled server:

```sh
node serve.ts            # then visit http://localhost:8123
# or: python3 -m http.server 8000  →  http://localhost:8000/game/
```

Add `?shot=start|play|deep|win` to stage the screenshot scenes; staging
plays the real rules through `world.js` rather than faking a state.

## Structure

```
game/index.html        page shell (canvas + live status line)
game/src/config.js     the three postcards and every difference hotspot
game/src/world.js      pure game rules: clicking, counter, hints, scoring,
                       timer, win/lose, progression (no DOM)
game/src/render.js     all canvas drawing: three scenes, HUD, markers,
                       remaining counter, overlays, buttons
game/src/main.js       input (mouse + keyboard), scaling, animation loop,
                       screenshot staging
game/src/audio.js      WebAudio-synthesised sound effects
tests/logic.test.mjs   headless rules test (node tests/logic.test.mjs)
screenshots/           1-start / 2-play / 3-deep / 4-win (1280×800)
main.ts                hands in game/ + screenshots/ and writes dossier.json
serve.ts               tiny static server for local play
```

`world.js` has no DOM dependencies, so the exact rules that run in the
browser are verified headlessly:

```sh
node tests/logic.test.mjs
for f in game/src/*.js; do node --check "$f"; done
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
