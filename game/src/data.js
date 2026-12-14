// Data permainan GERILYA NUSANTARA: medan, unit, peta, dan tingkat kesulitan.
// Semua angka keseimbangan tinggal di berkas ini supaya gampang diubah.

export const LEBAR_PAPAN = 9;
export const TINGGI_PAPAN = 7;

// Enam jenis medan. biaya = ongkos langkah masuk petak; lindung = potongan
// peluang kena bagi unit yang berdiri di petak itu.
export const MEDAN = {
  rumput: { nama: 'Rumput', biaya: 1, lindung: 0, warna: '#7fae56', warnaGelap: '#6b9847' },
  hutan: { nama: 'Hutan', biaya: 2, lindung: 25, warna: '#3e7a3c', warnaGelap: '#2f612e' },
  desa: { nama: 'Desa', biaya: 1, lindung: 10, warna: '#c9a35f', warnaGelap: '#b08b48' },
  sawah: { nama: 'Sawah', biaya: 3, lindung: 5, warna: '#a8c46a', warnaGelap: '#8fae54' },
  sungai: { nama: 'Sungai', biaya: Infinity, lindung: 0, warna: '#4d8fc9', warnaGelap: '#3b74ab' },
  jembatan: { nama: 'Jembatan Bambu', biaya: 1, lindung: 0, warna: '#b98a52', warnaGelap: '#9c713e' },
};

const SANDI_MEDAN = {
  '.': 'rumput',
  H: 'hutan',
  D: 'desa',
  S: 'sawah',
  '~': 'sungai',
  '=': 'jembatan',
};

// Delapan unit bernama, empat per pihak. siluet menentukan gambar proseduralnya.
export const UNIT = [
  { id: 'pejuang', nama: 'Pejuang', pihak: 'pemain', nyawa: 30, gerak: 4, jangkau: 1, rusak: 9, siluet: 'parang', warna: '#c93b2e' },
  { id: 'kurir', nama: 'Kurir Pos', pihak: 'pemain', nyawa: 22, gerak: 6, jangkau: 1, rusak: 6, siluet: 'tas', warna: '#e08a1e' },
  { id: 'tabib', nama: 'Tabib', pihak: 'pemain', nyawa: 20, gerak: 4, jangkau: 2, rusak: 5, sembuh: 8, siluet: 'daun', warna: '#2e9e6b' },
  { id: 'runduk', nama: 'Penembak Runduk', pihak: 'pemain', nyawa: 18, gerak: 3, jangkau: 4, rusak: 8, siluet: 'senapan', warna: '#7a4fa3' },
  { id: 'patroli', nama: 'Patroli', pihak: 'musuh', nyawa: 26, gerak: 4, jangkau: 1, rusak: 7, siluet: 'topi', warna: '#54677f' },
  { id: 'penjaga', nama: 'Penjaga', pihak: 'musuh', nyawa: 34, gerak: 3, jangkau: 1, rusak: 8, siluet: 'perisai', warna: '#3f4c5e' },
  { id: 'pengintai', nama: 'Pengintai', pihak: 'musuh', nyawa: 20, gerak: 5, jangkau: 3, rusak: 6, siluet: 'teropong', warna: '#6b7f4f' },
  { id: 'komandan', nama: 'Komandan', pihak: 'musuh', nyawa: 38, gerak: 4, jangkau: 2, rusak: 10, siluet: 'bintang', warna: '#2b2f38' },
];

export const MODE = [
  { id: 'mudah', nama: 'Mudah', kaliNyawaMusuh: 0.8, kaliRusakMusuh: 0.8, keterangan: 'Musuh lebih lemah — cocok belajar medan.' },
  { id: 'sedang', nama: 'Sedang', kaliNyawaMusuh: 1, kaliRusakMusuh: 1, keterangan: 'Pertarungan seimbang di tanah sendiri.' },
  { id: 'sulit', nama: 'Sulit', kaliNyawaMusuh: 1.25, kaliRusakMusuh: 1.2, keterangan: 'Musuh tebal dan sakit — manfaatkan hutan.' },
];

// Tiga peta. Baris adalah y (0 di atas), aksara adalah x (0 di kiri).
export const PETA = [
  {
    id: 'lembah',
    nama: 'Lembah Desa',
    baris: [
      '.HH..DD..',
      '.H...D...',
      '..SS..HH.',
      '.SS....H.',
      '...DD....',
      '.H..SS.H.',
      '..H......',
    ],
    mulaiPemain: [[0, 1], [0, 3], [1, 5], [0, 5]],
    mulaiMusuh: [[8, 1], [8, 3], [7, 5], [8, 5]],
  },
  {
    id: 'sungai',
    nama: 'Sungai Bambu',
    baris: [
      '..H.~..H.',
      '.D..~....',
      '....~.HH.',
      '..S.=.S..',
      '....~....',
      '.HH.~.D..',
      '....~..H.',
    ],
    mulaiPemain: [[0, 1], [0, 3], [1, 5], [0, 5]],
    mulaiMusuh: [[8, 1], [8, 3], [7, 5], [8, 5]],
  },
  {
    id: 'sawah',
    nama: 'Sawah Terakhir',
    baris: [
      '.SS..SS..',
      'SS.HH.SS.',
      '.S....S..',
      '..D..D...',
      '.S....S..',
      'SS.HH.SS.',
      '.SS..SS..',
    ],
    mulaiPemain: [[0, 1], [0, 3], [1, 5], [0, 5]],
    mulaiMusuh: [[8, 1], [8, 3], [7, 5], [8, 5]],
  },
];

export function medanDariSandi(aksara) {
  return SANDI_MEDAN[aksara] || 'rumput';
}

export function petaById(id) {
  return PETA.find((p) => p.id === id) || PETA[0];
}

export function modeById(id) {
  return MODE.find((m) => m.id === id) || MODE[1];
}
