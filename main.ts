// Tidekeep Kitchen — the hand-in program (Node 22, standard library only).
//
// The playable game is the game/ folder beside this file: plain static files (game/index.html and its ES
// modules, all art drawn in code) that a desktop browser loads offline, with no library, no build step and no
// network request. This program copies game/ and screenshots/ to the output directory and writes the
// dossier.json the judge reads, with the vendored make.fun library.
//
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The two runs of the grader write the same bytes: the copy is a plain recursive copy of files that never
// change between runs, and buildDossier is deterministic.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// The game itself: a directory of static files, copied whole.
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

// The screenshots the maker took of the game, the first by name the cover.
const shots = join(here, 'screenshots');
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shots)) cpSync(shots, join(out, 'screenshots'), { recursive: true });

// The dossier: what buildDossier writes from the output directory, with the caps the bounty's scorer uses
// (reference/gate.json). Only text_max_bytes shapes the bytes; the rest refuse an entry the scorer would
// refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game files,
// in all, or a path under game/ over 1000 bytes).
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
