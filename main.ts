// Titik masuk GERILYA NUSANTARA untuk penilai make.fun.
// Menyalin game/ dan screenshots/ ke direktori keluaran lalu menulis
// dossier.json memakai pustaka kit yang sama persis dengan penilai.

import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const akar = dirname(fileURLToPath(import.meta.url));
const keluaran = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function rapikanMode(dir: string): void {
  chmodSync(dir, 0o755);
  for (const nama of readdirSync(dir)) {
    const jalur = join(dir, nama);
    if (statSync(jalur).isDirectory()) rapikanMode(jalur);
    else chmodSync(jalur, 0o644);
  }
}

mkdirSync(keluaran, { recursive: true });
cpSync(join(akar, 'game'), join(keluaran, 'game'), { recursive: true });
cpSync(join(akar, 'screenshots'), join(keluaran, 'screenshots'), { recursive: true });
rapikanMode(join(keluaran, 'game'));
rapikanMode(join(keluaran, 'screenshots'));

let dossier: Uint8Array;
try {
  dossier = buildDossier(keluaran, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
} catch (galat) {
  console.error(`dossier gagal dibangun: ${(galat as Error).message}`);
  process.exit(1);
}
writeFileSync(join(keluaran, 'dossier.json'), dossier);
chmodSync(join(keluaran, 'dossier.json'), 0o644);
console.log(`GERILYA NUSANTARA staged to ${keluaran}: game/, screenshots/, dossier.json (${dossier.length} bytes)`);
