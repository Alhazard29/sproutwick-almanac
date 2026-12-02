// Builds the Sproutwick Almanac entry: copies the static game and its screenshots to the output
// directory and writes the dossier the judge reads. Node standard library only; the same input
// always gives the same bytes, and nothing outside the output directory is touched.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const SHIPPED_FOLDERS = ['game', 'screenshots'];

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

for (const folder of SHIPPED_FOLDERS) {
  if (!existsSync(join(entryDir, folder))) throw new Error('missing entry folder: ' + folder);
}
if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
for (const folder of SHIPPED_FOLDERS) {
  cpSync(join(entryDir, folder), join(outputDir, folder), { recursive: true });
}
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(entryDir, DOSSIER_CAPS));
