// Pengatur layar GERILYA NUSANTARA: menu, sentuh/mouse, panel pratinjau,
// giliran AI beranimasi, dan penataan khusus untuk tangkapan layar resmi.

import { MEDAN, MODE, PETA } from './data.js';
import {
  buatPerang, petakTerjangkau, bisaSerang, pratinjauSerang, lakukanSerang,
  lakukanSembuh, lakukanGerak, mulaiFase, keputusanAI, jalankanLangkah,
  unitById, unitDi, medanDi, jarakKotak,
} from './engine.js';
import { gambarPapan, petakDariTitik, LEBAR_KANVAS, TINGGI_KANVAS } from './render.js';

const kanvas = document.getElementById('kanvas');
const ctx = kanvas.getContext('2d');
kanvas.width = LEBAR_KANVAS;
kanvas.height = TINGGI_KANVAS;

const el = (id) => document.getElementById(id);
const panelUnit = el('panelUnit');
const panelPratinjau = el('panelPratinjau');
const daftarUrutan = el('daftarUrutan');
const daftarCatatan = el('daftarCatatan');
const labelStatus = el('labelStatus');
const menuEl = el('menu');
const akhirEl = el('akhir');

let keadaan = null;
let terpilihId = null;
let terjangkau = new Map();
let sasaranId = null;
let pratinjau = null; // {jenis:'serang'|'sembuh', penyerangId, sasaranId}
let aiBerjalan = false;
let petaDipilih = 'lembah';
let modeDipilih = 'sedang';

function unitTerpilih() {
  return terpilihId ? unitById(keadaan, terpilihId) : null;
}

function segarkanPilihan() {
  const unit = unitTerpilih();
  terjangkau = unit && !unit.sudahGerak && keadaan.fase === 'pemain' ? petakTerjangkau(keadaan, unit) : new Map();
}

function gambar() {
  if (!keadaan) return;
  gambarPapan(ctx, keadaan, { terpilihId, sasaranId, terjangkau }, performance.now());
  requestAnimationFrame(gambar);
}

function perbaruiPanel() {
  if (!keadaan) return;
  labelStatus.textContent = keadaan.pemenang
    ? keadaan.pemenang === 'pemain' ? '🏆 MENANG!' : '💀 Kalah…'
    : `${keadaan.peta.nama} · Mode ${keadaan.mode.nama} · Giliran ${keadaan.giliran} · ${keadaan.fase === 'pemain' ? 'Giliranmu' : 'Musuh bergerak'}`;

  const unit = unitTerpilih();
  if (unit) {
    const medan = MEDAN[medanDi(keadaan, unit.x, unit.y)];
    panelUnit.innerHTML =
      `<div class="namaUnit" style="color:${unit.warna}">${unit.nama}</div>` +
      `<div>HP ${unit.nyawa}/${unit.nyawaPenuh} · Gerak ${unit.gerak} · Jangkau ${unit.jangkau} · Damage ${unit.rusak}${unit.sembuh ? ` · Sembuh +${unit.sembuh}` : ''}</div>` +
      `<div>Berdiri di <b>${medan.nama}</b>${medan.lindung ? ` (lindung -${medan.lindung}% kena)` : ''}</div>` +
      `<div class="petunjuk">${unit.sudahGerak && unit.sudahAksi ? 'Sudah selesai giliran ini.' : unit.sudahGerak ? 'Ketuk musuh dalam jangkauan untuk menyerang.' : 'Ketuk petak kuning untuk bergerak, atau musuh untuk menyerang.'}</div>`;
  } else {
    panelUnit.innerHTML = '<div class="petunjuk">Ketuk unitmu (cincin hijau) untuk memilihnya.</div>';
  }

  if (pratinjau && pratinjau.jenis === 'serang') {
    const penyerang = unitById(keadaan, pratinjau.penyerangId);
    const sasaran = unitById(keadaan, pratinjau.sasaranId);
    const pra = pratinjauSerang(keadaan, penyerang, sasaran);
    panelPratinjau.className = 'panel pratinjauTampil';
    panelPratinjau.innerHTML =
      `<div class="judulPratinjau">⚔️ ${penyerang.nama} → ${sasaran.nama}</div>` +
      `<div class="angkaPratinjau">Damage ${pra.rusak} · Kena ${pra.peluang}%</div>` +
      `<div class="alasan">${pra.alasan.join(' · ')}</div>` +
      `<div>HP sasaran: ${sasaran.nyawa}/${sasaran.nyawaPenuh}${sasaran.nyawa - pra.rusak <= 0 ? ' — <b>sekali pukul tumbang!</b>' : ''}</div>` +
      `<div class="barisTombol"><button id="tombolSerang" class="tombol utama">Serang!</button>` +
      `<button id="tombolBatal" class="tombol">Batal</button></div>`;
    el('tombolSerang').addEventListener('click', () => {
      lakukanSerang(keadaan, penyerang, sasaran);
      pratinjau = null;
      sasaranId = null;
      segarkanPilihan();
      perbaruiPanel();
      periksaSelesai();
    });
    el('tombolBatal').addEventListener('click', () => {
      pratinjau = null;
      sasaranId = null;
      perbaruiPanel();
    });
  } else if (pratinjau && pratinjau.jenis === 'sembuh') {
    const tabib = unitById(keadaan, pratinjau.penyerangId);
    const kawan = unitById(keadaan, pratinjau.sasaranId);
    panelPratinjau.className = 'panel pratinjauTampil';
    panelPratinjau.innerHTML =
      `<div class="judulPratinjau">🌿 ${tabib.nama} → ${kawan.nama}</div>` +
      `<div class="angkaPratinjau">Sembuh +${Math.min(tabib.sembuh, kawan.nyawaPenuh - kawan.nyawa)} HP</div>` +
      `<div>HP kawan: ${kawan.nyawa}/${kawan.nyawaPenuh}</div>` +
      `<div class="barisTombol"><button id="tombolSembuh" class="tombol utama">Sembuhkan</button>` +
      `<button id="tombolBatal" class="tombol">Batal</button></div>`;
    el('tombolSembuh').addEventListener('click', () => {
      lakukanSembuh(keadaan, tabib, kawan);
      pratinjau = null;
      sasaranId = null;
      segarkanPilihan();
      perbaruiPanel();
    });
    el('tombolBatal').addEventListener('click', () => {
      pratinjau = null;
      sasaranId = null;
      perbaruiPanel();
    });
  } else {
    panelPratinjau.className = 'panel';
    panelPratinjau.innerHTML = '<div class="petunjuk">Pratinjau serangan muncul di sini sebelum kamu memukul — lengkap dengan alasan peluangnya.</div>';
  }

  const barisUrutan = keadaan.unit.map((u) => {
    const tanda = !u.hidup ? '✝' : u.pihak === 'pemain' ? (u.sudahGerak && u.sudahAksi ? '✓' : '●') : '●';
    const kelas = !u.hidup ? 'mati' : u.id === terpilihId ? 'terpilih' : '';
    return `<div class="barisUnit ${kelas}"><span style="color:${u.warna}">■</span> ${tanda} ${u.nama} <span class="hpKecil">${u.hidup ? `${u.nyawa}/${u.nyawaPenuh}` : 'tumbang'}</span></div>`;
  });
  daftarUrutan.innerHTML = barisUrutan.join('');
  daftarCatatan.innerHTML = keadaan.catatan.slice(0, 6).map((c) => `<div>${c}</div>`).join('');
  el('tombolAkhiri').disabled = aiBerjalan || keadaan.fase !== 'pemain' || !!keadaan.pemenang;
}

function periksaSelesai() {
  if (!keadaan.pemenang) return;
  const menang = keadaan.pemenang === 'pemain';
  el('judulAkhir').textContent = menang ? '🏆 MENANG!' : '💀 KALAH';
  el('isiAkhir').textContent = menang
    ? `Semua musuh tumbang di ${keadaan.peta.nama} dalam ${keadaan.giliran} giliran. Tanah ini tetap merdeka!`
    : `Para pejuang gugur di ${keadaan.peta.nama}. Coba lagi — hutan dan desa adalah sahabatmu.`;
  akhirEl.classList.add('tampil');
}

function jalankanAI() {
  aiBerjalan = true;
  terpilihId = null;
  sasaranId = null;
  pratinjau = null;
  terjangkau = new Map();
  mulaiFase(keadaan, 'musuh');
  perbaruiPanel();
  const antreUnit = keadaan.unit.filter((u) => u.pihak === 'musuh' && u.hidup).map((u) => u.id);
  function langkahBerikut() {
    if (keadaan.pemenang) {
      aiBerjalan = false;
      perbaruiPanel();
      periksaSelesai();
      return;
    }
    const id = antreUnit.shift();
    if (!id) {
      aiBerjalan = false;
      mulaiFase(keadaan, 'pemain');
      perbaruiPanel();
      return;
    }
    const unit = unitById(keadaan, id);
    const langkah = keputusanAI(keadaan, unit);
    let i = 0;
    function satuLangkah() {
      if (i >= langkah.length || keadaan.pemenang) {
        setTimeout(langkahBerikut, 260);
        return;
      }
      jalankanLangkah(keadaan, langkah[i]);
      i += 1;
      perbaruiPanel();
      setTimeout(satuLangkah, 420);
    }
    satuLangkah();
  }
  setTimeout(langkahBerikut, 400);
}

function tanganiKetuk(px, py) {
  if (!keadaan || aiBerjalan || keadaan.fase !== 'pemain' || keadaan.pemenang) return;
  const petak = petakDariTitik(px, py);
  if (!petak) return;
  const penghuni = unitDi(keadaan, petak.x, petak.y);
  const unit = unitTerpilih();

  if (penghuni && penghuni.pihak === 'musuh' && unit && !unit.sudahAksi && bisaSerang(unit, penghuni)) {
    sasaranId = penghuni.id;
    pratinjau = { jenis: 'serang', penyerangId: unit.id, sasaranId: penghuni.id };
    perbaruiPanel();
    return;
  }
  if (penghuni && penghuni.pihak === 'pemain' && unit && unit.sembuh && penghuni.id !== unit.id
      && !unit.sudahAksi && penghuni.nyawa < penghuni.nyawaPenuh && jarakKotak(unit, penghuni) <= unit.jangkau) {
    sasaranId = penghuni.id;
    pratinjau = { jenis: 'sembuh', penyerangId: unit.id, sasaranId: penghuni.id };
    perbaruiPanel();
    return;
  }
  if (penghuni && penghuni.pihak === 'pemain') {
    terpilihId = penghuni.id === terpilihId ? null : penghuni.id;
    sasaranId = null;
    pratinjau = null;
    segarkanPilihan();
    perbaruiPanel();
    return;
  }
  if (unit && !unit.sudahGerak && terjangkau.has(`${petak.x},${petak.y}`)) {
    lakukanGerak(keadaan, unit, petak.x, petak.y);
    sasaranId = null;
    pratinjau = null;
    segarkanPilihan();
    perbaruiPanel();
  }
}

kanvas.addEventListener('pointerdown', (e) => {
  const kotak = kanvas.getBoundingClientRect();
  const px = ((e.clientX - kotak.left) / kotak.width) * LEBAR_KANVAS;
  const py = ((e.clientY - kotak.top) / kotak.height) * TINGGI_KANVAS;
  tanganiKetuk(px, py);
});

el('tombolAkhiri').addEventListener('click', () => {
  if (!keadaan || aiBerjalan || keadaan.fase !== 'pemain' || keadaan.pemenang) return;
  jalankanAI();
});

// Pintasan papan ketik: Enter/Space mengakhiri giliran, Esc membatalkan pratinjau.
document.addEventListener('keydown', (e) => {
  if (!keadaan || aiBerjalan || keadaan.fase !== 'pemain' || keadaan.pemenang) return;
  if (e.key === 'Escape' && pratinjau) {
    pratinjau = null;
    sasaranId = null;
    perbaruiPanel();
  } else if ((e.key === 'Enter' || e.key === ' ') && !pratinjau) {
    e.preventDefault();
    jalankanAI();
  }
});

function buatTombolPilih(wadahId, daftar, kunciTerpilih, saatPilih) {
  const wadah = el(wadahId);
  wadah.innerHTML = '';
  for (const item of daftar) {
    const tombol = document.createElement('button');
    tombol.className = `tombolPilih${item.id === kunciTerpilih ? ' aktif' : ''}`;
    tombol.textContent = item.nama;
    tombol.addEventListener('click', () => saatPilih(item.id));
    wadah.appendChild(tombol);
  }
}

function segarkanMenu() {
  buatTombolPilih('pilihPeta', PETA, petaDipilih, (id) => { petaDipilih = id; segarkanMenu(); });
  buatTombolPilih('pilihMode', MODE, modeDipilih, (id) => { modeDipilih = id; segarkanMenu(); });
  const mode = MODE.find((m) => m.id === modeDipilih);
  el('keteranganMode').textContent = mode.keterangan;
}

function mulaiPerangBaru() {
  keadaan = buatPerang(petaDipilih, modeDipilih, Math.floor(Math.random() * 1e9));
  terpilihId = null;
  sasaranId = null;
  pratinjau = null;
  terjangkau = new Map();
  menuEl.classList.remove('tampil');
  akhirEl.classList.remove('tampil');
  perbaruiPanel();
}

el('tombolMulai').addEventListener('click', mulaiPerangBaru);
el('tombolMainLagi').addEventListener('click', () => {
  akhirEl.classList.remove('tampil');
  menuEl.classList.add('tampil');
  segarkanMenu();
});

// Legenda medan dibangun dari data yang sama dengan mesin.
el('legenda').innerHTML = Object.values(MEDAN)
  .map((m) => `<span class="chip"><span class="kotakWarna" style="background:${m.warna}"></span>${m.nama}${Number.isFinite(m.biaya) ? ` · langkah ${m.biaya}` : ' · tak bisa dilewati'}${m.lindung ? ` · -${m.lindung}% kena` : ''}</span>`)
  .join('');

// Penataan tangkapan layar resmi: ?shot=cover|preview|bridge|victory
function tataUntukFoto(jenis) {
  const letak = (id, x, y, nyawa) => {
    const u = unitById(keadaan, id);
    u.x = x;
    u.y = y;
    if (nyawa !== undefined) u.nyawa = nyawa;
  };
  if (jenis === 'cover') {
    keadaan = buatPerang('lembah', 'sedang', 7);
    letak('pejuang', 3, 4, 24);
    letak('kurir', 2, 5);
    letak('tabib', 2, 1);
    letak('runduk', 3, 2);
    letak('patroli', 6, 2, 19);
    letak('penjaga', 5, 5);
    letak('pengintai', 7, 4);
    letak('komandan', 8, 2);
    terpilihId = 'runduk';
    sasaranId = 'patroli';
    pratinjau = { jenis: 'serang', penyerangId: 'runduk', sasaranId: 'patroli' };
  } else if (jenis === 'preview') {
    keadaan = buatPerang('lembah', 'sulit', 11);
    letak('pejuang', 4, 1, 26);
    letak('kurir', 3, 3);
    letak('tabib', 2, 2);
    letak('runduk', 2, 4);
    letak('patroli', 6, 2, 14);
    letak('penjaga', 5, 1, 30);
    letak('pengintai', 7, 3);
    letak('komandan', 7, 1);
    terpilihId = 'pejuang';
    sasaranId = 'penjaga';
    pratinjau = { jenis: 'serang', penyerangId: 'pejuang', sasaranId: 'penjaga' };
  } else if (jenis === 'bridge') {
    keadaan = buatPerang('sungai', 'sedang', 13);
    letak('pejuang', 4, 3, 27);
    letak('kurir', 3, 2);
    letak('tabib', 2, 4);
    letak('runduk', 2, 2);
    letak('patroli', 5, 3, 21);
    letak('penjaga', 6, 4);
    letak('pengintai', 6, 2);
    letak('komandan', 7, 3);
    terpilihId = 'pejuang';
    sasaranId = 'patroli';
    pratinjau = { jenis: 'serang', penyerangId: 'pejuang', sasaranId: 'patroli' };
  } else if (jenis === 'victory') {
    keadaan = buatPerang('sawah', 'sedang', 17);
    letak('pejuang', 4, 3, 18);
    letak('kurir', 3, 2, 12);
    letak('tabib', 4, 4, 15);
    letak('runduk', 3, 4, 9);
    for (const id of ['patroli', 'penjaga', 'pengintai', 'komandan']) {
      const u = unitById(keadaan, id);
      u.nyawa = 0;
      u.hidup = false;
    }
    keadaan.giliran = 6;
    keadaan.pemenang = 'pemain';
    keadaan.fase = 'selesai';
    keadaan.catatan.unshift('Semua musuh tumbang. Nusantara merdeka!');
    terpilihId = 'pejuang';
    periksaSelesai();
  }
  menuEl.classList.remove('tampil');
  segarkanPilihan();
  perbaruiPanel();
}

const foto = new URLSearchParams(location.search).get('shot');
if (foto) {
  tataUntukFoto(foto);
} else {
  keadaan = buatPerang(petaDipilih, modeDipilih, 99);
  menuEl.classList.add('tampil');
  segarkanMenu();
  perbaruiPanel();
}
requestAnimationFrame(gambar);
window.__siap = true;
