// Ambil empat tangkapan layar resmi GERILYA NUSANTARA (1280×720, JPEG ≤256 KiB).
// Menjalankan server statis kecil lalu memotret halaman dengan Chromium headless.

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const akar = dirname(fileURLToPath(import.meta.url));
const dirGame = join(akar, 'game');
const dirFoto = join(akar, 'screenshots');

const require = createRequire(import.meta.url);
let chromium = null;
for (const calon of [
  join(akar, 'node_modules/playwright-core'),
  '/home/hatch/workspace/point-and-click-dev/node_modules/playwright-core',
  '/home/hatch/workspace/best-flight-game/tools/node_modules/playwright-core',
]) {
  try {
    ({ chromium } = require(calon));
    break;
  } catch { /* coba berikutnya */ }
}
if (!chromium) throw new Error('playwright-core tidak ditemukan');

const jenis = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((req, res) => {
  const bersih = (req.url || '/').split('?')[0];
  const rel = bersih === '/' ? 'index.html' : bersih.replace(/^\/+/, '');
  const jalur = join(dirGame, rel);
  if (!jalur.startsWith(dirGame) || !existsSync(jalur) || !statSync(jalur).isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'content-type': jenis[extname(jalur)] || 'application/octet-stream' });
  res.end(readFileSync(jalur));
});
await new Promise((selesai) => server.listen(0, '127.0.0.1', selesai));
const port = server.address().port;

const browser = await chromium.launch({
  args: ['--no-sandbox'],
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
});
const halaman = await browser.newPage({ viewport: { width: 1280, height: 720 } });

const daftar = [
  ['cover', '1-cover.jpg'],
  ['preview', '2-attack-preview.jpg'],
  ['bridge', '3-bridge-map.jpg'],
  ['victory', '4-victory.jpg'],
];

for (const [jenisFoto, namaBerkas] of daftar) {
  await halaman.goto(`http://127.0.0.1:${port}/?shot=${jenisFoto}`, { waitUntil: 'load' });
  await halaman.waitForFunction(() => window.__siap === true, null, { timeout: 10000 });
  await halaman.waitForTimeout(650);
  const ukuranLayar = await halaman.evaluate(() => `${window.innerWidth}x${window.innerHeight}`);
  if (ukuranLayar !== '1280x720') throw new Error(`ukuran layar ${ukuranLayar}, harus 1280x720`);
  let mutu = 88;
  let gambar = await halaman.screenshot({ type: 'jpeg', quality: mutu });
  while (gambar.length > 256 * 1024 && mutu > 40) {
    mutu -= 10;
    gambar = await halaman.screenshot({ type: 'jpeg', quality: mutu });
  }
  writeFileSync(join(dirFoto, namaBerkas), gambar);
  console.log(`${namaBerkas}: ${gambar.length} bytes (mutu ${mutu})`);
  if (gambar.length > 256 * 1024) throw new Error(`${namaBerkas} melebihi 256 KiB`);
}

await browser.close();
server.close();
console.log('Empat tangkapan layar selesai.');
