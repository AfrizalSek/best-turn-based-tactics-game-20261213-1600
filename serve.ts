// Server pratinjau lokal sederhana untuk GERILYA NUSANTARA.
// Jalankan: node serve.ts [port] — lalu buka http://localhost:8321/

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = join(dirname(fileURLToPath(import.meta.url)), 'game');
const port = Number(process.argv[2] || 8321);
const jenis: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
};

createServer((req, res) => {
  const bersih = (req.url || '/').split('?')[0];
  const rel = bersih === '/' ? 'index.html' : bersih.replace(/^\/+/, '');
  const jalur = join(akar, rel);
  if (!jalur.startsWith(akar) || !existsSync(jalur) || !statSync(jalur).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('tidak ditemukan');
    return;
  }
  res.writeHead(200, {
    'content-type': jenis[extname(jalur)] || 'application/octet-stream',
    'cache-control': 'no-store',
  });
  res.end(readFileSync(jalur));
}).listen(port, () => console.log(`GERILYA NUSANTARA preview: http://localhost:${port}/`));
