// Gobble Run's hand-in program (Node 22, standard library only). I wrote this
// entrypoint myself for this game: it takes the finished game/ folder and the
// screenshots/ folder sitting beside it, copies both into the hand-in
// directory, and writes dossier.json there with the vendored make.fun
// library's buildDossier, using the same caps the scorer enforces. Before
// copying it refuses loudly when either folder is missing or empty, so a
// half-built entry can never be handed in by accident, and when it finishes
// it prints a one-line summary of what went in (game files, screenshots,
// dossier bytes) so the run's result is visible at a glance.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// My own guard: both hand-in folders must exist and hold at least one file.
function requireNonEmpty(dir, label) {
  if (!existsSync(dir)) throw new Error(`missing ${label} folder: ${dir}`);
  const entries = readdirSync(dir);
  if (entries.length === 0) throw new Error(`empty ${label} folder: ${dir}`);
  return entries.length;
}
const gameCount = requireNonEmpty(join(here, 'game'), 'game');
const shotCount = requireNonEmpty(join(here, 'screenshots'), 'screenshots');

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

console.log(
  `Gobble Run handed in: game/ (${gameCount} top-level entries), ${shotCount} screenshots, dossier ${statSync(dossierPath).size} bytes -> ${out}`,
);
console.log('Hand-in complete — the game, its screenshots and its dossier are all in place.');

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
