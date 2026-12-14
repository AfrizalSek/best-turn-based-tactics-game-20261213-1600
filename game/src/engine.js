// Mesin perang GERILYA NUSANTARA: keadaan, gerak, serang, sembuh, dan AI.
// Berkas ini murni logika — tidak menyentuh layar — supaya bisa diuji bot.

import { LEBAR_PAPAN, TINGGI_PAPAN, MEDAN, UNIT, medanDariSandi, petaById, modeById } from './data.js';
import { buatAcak } from './rng.js';

export const PELUANG_DASAR = 85;

const kunci = (x, y) => `${x},${y}`;
export const jarakKotak = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function buatPerang(petaId, modeId, benih = 12345) {
  const peta = petaById(petaId);
  const mode = modeById(modeId);
  const petak = [];
  for (let y = 0; y < TINGGI_PAPAN; y++) {
    const barisPetak = [];
    for (let x = 0; x < LEBAR_PAPAN; x++) barisPetak.push(medanDariSandi(peta.baris[y][x]));
    petak.push(barisPetak);
  }
  const unit = UNIT.map((u, i) => {
    const tempat = u.pihak === 'pemain' ? peta.mulaiPemain[i] : peta.mulaiMusuh[i - 4];
    const nyawa = u.pihak === 'musuh' ? Math.round(u.nyawa * mode.kaliNyawaMusuh) : u.nyawa;
    const rusak = u.pihak === 'musuh' ? Math.max(1, Math.round(u.rusak * mode.kaliRusakMusuh)) : u.rusak;
    return {
      ...u,
      rusak,
      x: tempat[0],
      y: tempat[1],
      nyawa,
      nyawaPenuh: nyawa,
      sudahGerak: false,
      sudahAksi: false,
      hidup: true,
    };
  });
  return {
    peta,
    mode,
    petak,
    unit,
    giliran: 1,
    fase: 'pemain',
    pemenang: null,
    catatan: [`Perang dimulai di ${peta.nama} (${mode.nama}). Giliran 1 — pihakmu bergerak.`],
    acak: buatAcak(benih),
  };
}

export function medanDi(keadaan, x, y) {
  return keadaan.petak[y][x];
}

export function unitDi(keadaan, x, y) {
  return keadaan.unit.find((u) => u.hidup && u.x === x && u.y === y) || null;
}

export function unitById(keadaan, id) {
  return keadaan.unit.find((u) => u.id === id) || null;
}

// Petak yang bisa dicapai satu unit: Dijkstra dengan ongkos medan.
// Sungai tidak bisa dilewati; petak berisi unit lain tertutup.
export function petakTerjangkau(keadaan, unit) {
  const hasil = new Map();
  if (!unit.hidup) return hasil;
  const antre = [{ x: unit.x, y: unit.y, ongkos: 0 }];
  const terbaik = new Map([[kunci(unit.x, unit.y), 0]]);
  while (antre.length) {
    antre.sort((a, b) => a.ongkos - b.ongkos);
    const kini = antre.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = kini.x + dx;
      const y = kini.y + dy;
      if (x < 0 || y < 0 || x >= LEBAR_PAPAN || y >= TINGGI_PAPAN) continue;
      const ongkosMasuk = MEDAN[medanDi(keadaan, x, y)].biaya;
      if (!Number.isFinite(ongkosMasuk)) continue;
      const penghuni = unitDi(keadaan, x, y);
      if (penghuni && penghuni.id !== unit.id) continue;
      const total = kini.ongkos + ongkosMasuk;
      if (total > unit.gerak) continue;
      const k = kunci(x, y);
      if (terbaik.has(k) && terbaik.get(k) <= total) continue;
      terbaik.set(k, total);
      hasil.set(k, total);
      antre.push({ x, y, ongkos: total });
    }
  }
  hasil.delete(kunci(unit.x, unit.y));
  return hasil;
}

export function bisaSerang(penyerang, sasaran) {
  if (!penyerang.hidup || !sasaran.hidup) return false;
  if (penyerang.pihak === sasaran.pihak) return false;
  const d = jarakKotak(penyerang, sasaran);
  return d >= 1 && d <= penyerang.jangkau;
}

// Pratinjau serangan: rusak dasar, peluang kena, dan alasan tiap potongan.
export function pratinjauSerang(keadaan, penyerang, sasaran) {
  let peluang = PELUANG_DASAR;
  const alasan = [`Dasar ${PELUANG_DASAR}%`];
  const medanSasaran = MEDAN[medanDi(keadaan, sasaran.x, sasaran.y)];
  if (medanSasaran.lindung > 0) {
    peluang -= medanSasaran.lindung;
    alasan.push(`${medanSasaran.nama}: -${medanSasaran.lindung}% kena`);
  }
  const d = jarakKotak(penyerang, sasaran);
  if (penyerang.jangkau > 1 && d === penyerang.jangkau) {
    peluang -= 5;
    alasan.push('Jarak jauh: -5% kena');
  }
  peluang = Math.max(5, Math.min(98, peluang));
  return { rusak: penyerang.rusak, peluang, alasan, jarak: d };
}

export function lakukanSerang(keadaan, penyerang, sasaran) {
  const pra = pratinjauSerang(keadaan, penyerang, sasaran);
  const kena = keadaan.acak.peluang(pra.peluang);
  let rusakNyata = 0;
  if (kena) {
    rusakNyata = Math.max(1, penyerang.rusak + keadaan.acak.bulat(-1, 1));
    sasaran.nyawa = Math.max(0, sasaran.nyawa - rusakNyata);
    if (sasaran.nyawa === 0) sasaran.hidup = false;
  }
  penyerang.sudahAksi = true;
  keadaan.catatan.unshift(
    kena
      ? `${penyerang.nama} memukul ${sasaran.nama}: -${rusakNyata} HP${sasaran.hidup ? '' : ' — tumbang!'}`
      : `${penyerang.nama} menyerang ${sasaran.nama} tapi meleset (${pra.peluang}%).`,
  );
  periksaAkhir(keadaan);
  return { kena, rusakNyata, pra };
}

export function lakukanSembuh(keadaan, tabib, kawan) {
  const jumlah = Math.min(tabib.sembuh || 0, kawan.nyawaPenuh - kawan.nyawa);
  kawan.nyawa += jumlah;
  tabib.sudahAksi = true;
  keadaan.catatan.unshift(`${tabib.nama} menyembuhkan ${kawan.nama}: +${jumlah} HP.`);
  return jumlah;
}

export function lakukanGerak(keadaan, unit, x, y) {
  const terjangkau = petakTerjangkau(keadaan, unit);
  if (!terjangkau.has(kunci(x, y))) return false;
  unit.x = x;
  unit.y = y;
  unit.sudahGerak = true;
  return true;
}

export function jumlahHidup(keadaan, pihak) {
  return keadaan.unit.filter((u) => u.pihak === pihak && u.hidup).length;
}

export function periksaAkhir(keadaan) {
  const pemainHidup = jumlahHidup(keadaan, 'pemain') > 0;
  const musuhHidup = jumlahHidup(keadaan, 'musuh') > 0;
  if (!musuhHidup) {
    keadaan.pemenang = 'pemain';
    keadaan.fase = 'selesai';
    keadaan.catatan.unshift('Semua musuh tumbang. Nusantara merdeka!');
  } else if (!pemainHidup) {
    keadaan.pemenang = 'musuh';
    keadaan.fase = 'selesai';
    keadaan.catatan.unshift('Semua pejuang gugur. Perang berakhir pahit.');
  }
  return keadaan.pemenang;
}

export function mulaiFase(keadaan, pihak) {
  keadaan.fase = pihak;
  for (const u of keadaan.unit) {
    if (u.pihak === pihak) {
      u.sudahGerak = false;
      u.sudahAksi = false;
    }
  }
  if (pihak === 'pemain') keadaan.giliran += 1;
  keadaan.catatan.unshift(
    pihak === 'pemain' ? `Giliran ${keadaan.giliran} — pihakmu bergerak.` : 'Musuh bergerak…',
  );
}

// Satu keputusan AI untuk satu unit: sembuh kawan sekarat, serang yang
// terlemah dalam jangkauan, atau mendekat ke lawan terdekat sambil
// memilih petak berlindung bila ongkosnya sama.
export function keputusanAI(keadaan, unit) {
  const langkah = [];
  if (!unit.hidup || keadaan.fase === 'selesai') return langkah;
  const lawan = keadaan.unit.filter((u) => u.hidup && u.pihak !== unit.pihak);
  if (!lawan.length) return langkah;

  if (unit.sembuh) {
    const kawanSakit = keadaan.unit
      .filter((u) => u.hidup && u.pihak === unit.pihak && u.id !== unit.id && u.nyawa < u.nyawaPenuh)
      .sort((a, b) => a.nyawa / a.nyawaPenuh - b.nyawa / b.nyawaPenuh)[0];
    if (kawanSakit && jarakKotak(unit, kawanSakit) <= unit.jangkau) {
      langkah.push({ jenis: 'sembuh', unit: unit.id, sasaran: kawanSakit.id });
      return langkah;
    }
  }

  const dalamJangkau = lawan.filter((u) => bisaSerang(unit, u)).sort((a, b) => a.nyawa - b.nyawa);
  if (dalamJangkau.length) {
    langkah.push({ jenis: 'serang', unit: unit.id, sasaran: dalamJangkau[0].id });
    return langkah;
  }

  const sasaran = [...lawan].sort((a, b) => jarakKotak(unit, a) - jarakKotak(unit, b) || a.nyawa - b.nyawa)[0];
  const terjangkau = petakTerjangkau(keadaan, unit);
  let petakPilihan = null;
  let nilaiTerbaik = Infinity;
  for (const k of terjangkau.keys()) {
    const [x, y] = k.split(',').map(Number);
    const nilai = jarakKotak({ x, y }, sasaran) * 10 - MEDAN[medanDi(keadaan, x, y)].lindung / 10;
    if (nilai < nilaiTerbaik) {
      nilaiTerbaik = nilai;
      petakPilihan = { x, y };
    }
  }
  if (petakPilihan) {
    langkah.push({ jenis: 'gerak', unit: unit.id, x: petakPilihan.x, y: petakPilihan.y });
    const bayangan = { ...unit, x: petakPilihan.x, y: petakPilihan.y };
    const sesudahGerak = lawan.filter((u) => bisaSerang(bayangan, u)).sort((a, b) => a.nyawa - b.nyawa);
    if (sesudahGerak.length) langkah.push({ jenis: 'serang', unit: unit.id, sasaran: sesudahGerak[0].id });
  }
  return langkah;
}

export function jalankanLangkah(keadaan, langkah) {
  const unit = unitById(keadaan, langkah.unit);
  if (!unit || !unit.hidup) return null;
  if (langkah.jenis === 'gerak') {
    return lakukanGerak(keadaan, unit, langkah.x, langkah.y) ? langkah : null;
  }
  const sasaran = unitById(keadaan, langkah.sasaran);
  if (!sasaran) return null;
  if (langkah.jenis === 'serang') return { ...langkah, hasil: lakukanSerang(keadaan, unit, sasaran) };
  if (langkah.jenis === 'sembuh') return { ...langkah, hasil: lakukanSembuh(keadaan, unit, sasaran) };
  return null;
}

// Perang bot lawan bot untuk uji: kedua pihak memakai keputusan AI yang sama.
export function perangBot(petaId, modeId, benih, batasGiliran = 80) {
  const keadaan = buatPerang(petaId, modeId, benih);
  let giliran = 0;
  while (!keadaan.pemenang && giliran < batasGiliran) {
    giliran += 1;
    for (const pihak of ['pemain', 'musuh']) {
      mulaiFase(keadaan, pihak);
      for (const unit of keadaan.unit.filter((u) => u.pihak === pihak)) {
        for (const langkah of keputusanAI(keadaan, unit)) {
          jalankanLangkah(keadaan, langkah);
          if (keadaan.pemenang) break;
        }
        if (keadaan.pemenang) break;
      }
      if (keadaan.pemenang) break;
    }
  }
  return { pemenang: keadaan.pemenang, giliran, keadaan };
}
