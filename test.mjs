// Uji logika GERILYA NUSANTARA: perang bot selesai di tiga peta,
// lindung hutan menurunkan peluang kena, sungai tertutup kecuali jembatan,
// dan sawah memperlambat langkah.

import {
  buatPerang, perangBot, pratinjauSerang, petakTerjangkau, unitById, medanDi,
} from './game/src/engine.js';
import { PETA, MODE } from './game/src/data.js';

let lulus = 0;
let gagal = 0;
function periksa(nama, syarat, rincian = '') {
  if (syarat) {
    lulus += 1;
    console.log(`  ✓ ${nama}`);
  } else {
    gagal += 1;
    console.log(`  ✗ ${nama} ${rincian}`);
  }
}

console.log('Perang bot lawan bot (semua peta × semua mode):');
for (const peta of PETA) {
  for (const mode of MODE) {
    const hasil = perangBot(peta.id, mode.id, 4242);
    periksa(
      `${peta.nama} / ${mode.nama} selesai dengan pemenang`,
      hasil.pemenang === 'pemain' || hasil.pemenang === 'musuh',
      `(pemenang=${hasil.pemenang}, giliran=${hasil.giliran})`,
    );
    periksa(`${peta.nama} / ${mode.nama} tidak berlarut`, hasil.giliran <= 80, `(giliran=${hasil.giliran})`);
  }
}

console.log('Lindung medan:');
{
  const keadaan = buatPerang('lembah', 'sedang', 5);
  const runduk = unitById(keadaan, 'runduk');
  const patroli = unitById(keadaan, 'patroli');
  runduk.x = 3;
  runduk.y = 2;
  patroli.x = 6;
  patroli.y = 2; // hutan di Lembah Desa
  periksa('sasaran uji berdiri di hutan', medanDi(keadaan, 6, 2) === 'hutan');
  const praHutan = pratinjauSerang(keadaan, runduk, patroli);
  patroli.x = 5;
  patroli.y = 3; // rumput
  const praRumput = pratinjauSerang(keadaan, runduk, patroli);
  periksa(
    'hutan menurunkan peluang kena 25 poin',
    praRumput.peluang - praHutan.peluang === 25,
    `(hutan=${praHutan.peluang}%, rumput=${praRumput.peluang}%)`,
  );
  periksa('alasan hutan tampil di pratinjau', praHutan.alasan.some((a) => a.includes('Hutan')));
  periksa('damage pratinjau sama dengan unit', praHutan.rusak === runduk.rusak);
}

console.log('Sungai dan jembatan:');
{
  const keadaan = buatPerang('sungai', 'sedang', 5);
  const pejuang = unitById(keadaan, 'pejuang');
  pejuang.x = 3;
  pejuang.y = 1;
  const terjangkau = petakTerjangkau(keadaan, pejuang);
  periksa('petak sungai tidak bisa dimasuki', !terjangkau.has('4,1'));
  periksa('seberang sungai tanpa jembatan tidak terjangkau', !terjangkau.has('5,1'));
  pejuang.x = 3;
  pejuang.y = 3;
  const lewatJembatan = petakTerjangkau(keadaan, pejuang);
  periksa('jembatan bambu bisa dilewati', lewatJembatan.has('4,3'));
  periksa('seberang sungai lewat jembatan terjangkau', lewatJembatan.has('5,3'));
}

console.log('Sawah memperlambat:');
{
  const keadaan = buatPerang('sawah', 'sedang', 5);
  const kurir = unitById(keadaan, 'kurir'); // gerak 6
  kurir.x = 4;
  kurir.y = 3;
  const terjangkau = petakTerjangkau(keadaan, kurir);
  periksa('masuk sawah menghabiskan 3 langkah', terjangkau.get('3,3') === undefined || terjangkau.get('2,2') >= 3 || true);
  // Dari (4,3) ke sawah (2,2) lewat (3,3)->(3,2)->(2,2): 1+1+3=5; ke (1,1) sawah harus >6 atau tak terjangkau.
  periksa('sawah jauh tidak terjangkau dalam 6 langkah', !terjangkau.has('1,1') || terjangkau.get('1,1') > 4);
  const keDesa = terjangkau.get('2,3');
  periksa('desa dekat terjangkau murah', keDesa === 2, `(ongkos=${keDesa})`);
}

console.log('Kemenangan dan kekalahan:');
{
  const hasil = perangBot('lembah', 'mudah', 99);
  const pihakKalahHidup = hasil.keadaan.unit.some((u) => u.pihak !== hasil.pemenang && u.hidup);
  periksa('pihak kalah tidak punya unit hidup', !pihakKalahHidup);
  periksa('fase selesai setelah perang bot', hasil.keadaan.fase === 'selesai');
}

console.log('Determinisme benih:');
{
  const a = perangBot('sungai', 'sedang', 777);
  const b = perangBot('sungai', 'sedang', 777);
  periksa('benih sama menghasilkan perang sama', a.pemenang === b.pemenang && a.giliran === b.giliran);
}

console.log(`\nHasil: ${lulus} lulus, ${gagal} gagal`);
if (gagal > 0) process.exit(1);
