// Twin Postcards — spot-the-difference entry point (Node, stdlib only).
//
// The game is the game/ folder beside this file: plain static files a
// desktop browser loads offline (game/index.html plus its ES modules, no
// library, no network request, every picture drawn in code on a canvas).
// Two near-identical postcard pictures sit side by side; click a
// difference on either picture to ring it on both. Three scenes (harbor
// at dawn 8 differences, café terrace 9, moon garden 10), timed and
// relaxed modes, hints, combo scoring, keyboard aiming, WebAudio sound.
//
// This program hands the entry in: it copies game/ and screenshots/ to
// the output directory and writes dossier.json with the vendored
// make.fun library (vendor/makefun-game.ts, copied byte for byte from
// the kit starter), so the dossier matches what the scorer rebuilds.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally:
//   node serve.ts        then open http://localhost:8123
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps, as in the kit starter's main.ts.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("dossier.json written by buildDossier");
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
