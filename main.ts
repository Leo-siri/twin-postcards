// Twin Postcards — spot-the-difference entry point (Node, stdlib only).
//
// The game is the game/ folder beside this file: plain static files a
// desktop browser loads offline (game/index.html plus its ES modules, no
// library, no network request, every picture drawn in code on a canvas).
// This program hands the entry in: it copies game/ and screenshots/ to the
// output directory and writes dossier.json, the summary a judge reads —
// what the game is, how it plays, its screenshots, and an outline of its
// source files with their sizes.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally:
//   node serve.ts        then open http://localhost:8123
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

function outline(dir: string): { path: string; bytes: number }[] {
  const rows: { path: string; bytes: number }[] = [];
  const walk = (d: string) => {
    for (const entry of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) rows.push({ path: relative(here, full), bytes: statSync(full).size });
    }
  };
  walk(dir);
  return rows;
}

const screenshots = readdirSync(join(out, "screenshots"))
  .filter((name) => /\.(png|jpe?g)$/i.test(name))
  .sort();

const dossier = {
  title: "Twin Postcards — Spot the Difference",
  genre: "spot-the-difference puzzle",
  summary:
    "Two near-identical postcard pictures sit side by side; the copy was painted from memory, " +
    "so 8, 9 or 10 details differ. Click a difference on either picture to ring it in green on " +
    "both, watch the big REMAINING counter fall, and finish the postcard before the clock runs " +
    "out. Three hand-drawn-in-code scenes (a harbor at dawn, a café terrace, a moon garden), " +
    "timed and relaxed modes, three hints per postcard, combo scoring, mistake penalties, " +
    "keyboard aiming, and synthesized WebAudio sound. No image assets and no network requests: " +
    "every scene is drawn with canvas code, and the right picture is the same drawing code with " +
    "each listed difference applied.",
  how_to_play: [
    "Mouse: click a difference on either picture; buttons for hint, pause, restart, mode, sound and postcard select.",
    "Keyboard: arrow keys or WASD aim the ring, Tab switches picture, Enter or Space marks, H hint, P pause, R restart, M mute, 1-3 choose a postcard.",
    "A found difference scores 100 points plus a growing combo bonus; a wrong click costs 25 points and, in timed mode, 5 seconds; a hint costs 50 points and rings the area.",
    "Clear a postcard for a time bonus and an S/A/B/C rating, then move to the next, harder postcard. Score carries across the set.",
  ],
  levels: [
    { title: "Harbor at Dawn", differences: 8, time_limit_seconds: 180 },
    { title: "Café Terrace", differences: 9, time_limit_seconds: 210 },
    { title: "Moon Garden", differences: 10, time_limit_seconds: 240 },
  ],
  screenshots,
  source_outline: [
    ...outline(join(here, "game")),
    { path: "main.ts", bytes: statSync(join(here, "main.ts")).size },
    { path: "serve.ts", bytes: statSync(join(here, "serve.ts")).size },
    { path: "tests/logic.test.mjs", bytes: statSync(join(here, "tests", "logic.test.mjs")).size },
    { path: "README.md", bytes: statSync(join(here, "README.md")).size },
  ],
  verification: "node tests/logic.test.mjs — headless rules test over the same world.js the browser runs.",
};

writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log(`dossier.json written: ${screenshots.length} screenshots, ${dossier.source_outline.length} source files`);
