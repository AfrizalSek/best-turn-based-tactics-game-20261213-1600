# GERILYA NUSANTARA

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/AfrizalSek/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/AfrizalSek/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Game tactics turn-based di papan isometrik Nusantara. Pimpin empat pejuang — Pejuang, Kurir Pos, Tabib, dan Penembak Runduk — melawan Patroli, Penjaga, Pengintai, dan Komandan penjajah.

**8 UNIT · 6 MEDAN · 3 MODE · 3 PETA**

- **Medan berpengaruh:** hutan memberi lindung (-25% peluang kena), desa -10%, sawah -5% tapi memperlambat langkah, sungai hanya bisa diseberangi lewat jembatan bambu.
- **Pratinjau serangan:** sebelum memukul, panel menunjukkan `Damage X · Kena Y%` lengkap dengan alasan tiap potongan peluang — tidak ada pukulan buta.
- **Giliran bergantian:** gerak lalu serang/sembuh per unit, urutan giliran tampil terus, AI musuh mendekat dan menyerang sasaran terlemah.
- **Tiga mode** (Mudah/Sedang/Sulit) mengubah nyawa dan damage musuh; **tiga peta**: Lembah Desa, Sungai Bambu, Sawah Terakhir.
- Menang bila semua musuh tumbang; kalah bila semua pejuang gugur. Kontrol sentuh dan mouse, portrait maupun landscape, tanpa aset eksternal — semua gambar prosedural canvas.

Entri untuk bounty make.fun: https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

## Catatan desain

Tema gerilya dipilih karena medan Nusantara memang senjata: hutan lebat menyembunyikan pejuang, sawah memperlambat patroli, dan satu jembatan bambu bisa menentukan hidup-mati satu regu. Karena itu pratinjau serangan selalu menjelaskan *mengapa* peluang kena berubah — pemain belajar membaca medan, bukan menebak angka. Mesin perang (`engine.js`) sengaja dipisah dari penggambar supaya perang bot di `test.mjs` bisa membuktikan keseimbangan tanpa membuka peramban.

## Menjalankan

- Pratinjau lokal: `node serve.ts` lalu buka http://localhost:8321/
- Uji logika bot: `node test.mjs`
- Tangkapan layar resmi: `node take-shots.mjs`
- Staging penilai: `MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts`

## Struktur

- `game/index.html` — halaman permainan dan gaya
- `game/src/data.js` — medan, unit, peta, mode
- `game/src/engine.js` — mesin perang murni (gerak, serang, sembuh, AI)
- `game/src/render.js` — penggambar isometrik prosedural
- `game/src/main.js` — menu, masukan sentuh/mouse, panel pratinjau
- `game/src/rng.js` — penjana acak deterministik
- `main.ts` — staging dossier untuk penilai
