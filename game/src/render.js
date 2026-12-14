// Penggambar papan isometrik GERILYA NUSANTARA di canvas.
// Semua gambar prosedural: petak berlapis, pohon, rumah, sawah, sungai,
// jembatan bambu, dan delapan siluet unit yang berbeda.

import { LEBAR_PAPAN, TINGGI_PAPAN, MEDAN } from './data.js';
import { medanDi } from './engine.js';

export const LEBAR_KANVAS = 1280;
export const TINGGI_KANVAS = 720;

const PETAK_W = 118;
const PETAK_H = 59;
const ASAL_X = 453;
const ASAL_Y = 112;
const TEBAL = 14;

export function titikPetak(x, y) {
  return {
    px: ASAL_X + (x - y) * (PETAK_W / 2),
    py: ASAL_Y + (x + y) * (PETAK_H / 2),
  };
}

// Petak terdekat dari titik layar — untuk sentuh dan mouse.
export function petakDariTitik(px, py) {
  let terbaik = null;
  let jarakTerbaik = Infinity;
  for (let y = 0; y < TINGGI_PAPAN; y++) {
    for (let x = 0; x < LEBAR_PAPAN; x++) {
      const t = titikPetak(x, y);
      const d = Math.abs(px - t.px) / (PETAK_W / 2) + Math.abs(py - (t.py + PETAK_H / 2)) / (PETAK_H / 2);
      if (d < jarakTerbaik) {
        jarakTerbaik = d;
        terbaik = { x, y };
      }
    }
  }
  return jarakTerbaik <= 1.15 ? terbaik : null;
}

function belahKetupat(ctx, cx, cy, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w / 2, cy + h / 2);
  ctx.closePath();
}

function gambarPetak(ctx, keadaan, x, y, pilihan) {
  const medan = MEDAN[medanDi(keadaan, x, y)];
  const { px, py } = titikPetak(x, y);
  // Sisi tebal di bawah petak memberi kesan berlapis.
  ctx.fillStyle = medan.warnaGelap;
  ctx.beginPath();
  ctx.moveTo(px - PETAK_W / 2, py + PETAK_H / 2);
  ctx.lineTo(px, py + PETAK_H);
  ctx.lineTo(px + PETAK_W / 2, py + PETAK_H / 2);
  ctx.lineTo(px + PETAK_W / 2, py + PETAK_H / 2 + TEBAL);
  ctx.lineTo(px, py + PETAK_H + TEBAL);
  ctx.lineTo(px - PETAK_W / 2, py + PETAK_H / 2 + TEBAL);
  ctx.closePath();
  ctx.fill();
  belahKetupat(ctx, px, py, PETAK_W, PETAK_H);
  ctx.fillStyle = medan.warna;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,15,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const tengahY = py + PETAK_H / 2;
  const jenis = medanDi(keadaan, x, y);
  if (jenis === 'hutan') {
    for (const [ox, oy, s] of [[-22, -5, 1], [13, -12, 1.3], [3, 8, 0.9]]) {
      ctx.fillStyle = '#5a3d22';
      ctx.fillRect(px + ox - 2.5, tengahY + oy, 5, 10);
      ctx.fillStyle = '#24512a';
      ctx.beginPath();
      ctx.moveTo(px + ox, tengahY + oy - 34 * s);
      ctx.lineTo(px + ox + 14 * s, tengahY + oy + 2);
      ctx.lineTo(px + ox - 14 * s, tengahY + oy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2f6b35';
      ctx.beginPath();
      ctx.moveTo(px + ox, tengahY + oy - 26 * s);
      ctx.lineTo(px + ox + 10 * s, tengahY + oy);
      ctx.lineTo(px + ox - 10 * s, tengahY + oy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (jenis === 'desa') {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(px - 18, tengahY - 15, 36, 20);
    ctx.fillStyle = '#6e4525';
    ctx.beginPath();
    ctx.moveTo(px - 24, tengahY - 15);
    ctx.lineTo(px, tengahY - 33);
    ctx.lineTo(px + 24, tengahY - 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd977';
    ctx.fillRect(px - 5, tengahY - 10, 10, 11);
  } else if (jenis === 'sawah') {
    ctx.strokeStyle = 'rgba(90,130,50,0.8)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(px + i * 9 - 6, tengahY + 6);
      ctx.lineTo(px + i * 9 + 6, tengahY - 6);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(190,225,255,0.35)';
    belahKetupat(ctx, px, py + 8, PETAK_W - 22, PETAK_H - 16);
    ctx.fill();
  } else if (jenis === 'sungai') {
    ctx.strokeStyle = 'rgba(220,240,255,0.75)';
    ctx.lineWidth = 2;
    for (const oy of [-6, 2, 10]) {
      ctx.beginPath();
      ctx.moveTo(px - 22, tengahY + oy);
      ctx.quadraticCurveTo(px - 8, tengahY + oy - 4, px + 4, tengahY + oy);
      ctx.quadraticCurveTo(px + 14, tengahY + oy + 3, px + 24, tengahY + oy - 1);
      ctx.stroke();
    }
  } else if (jenis === 'jembatan') {
    ctx.fillStyle = '#6db3e8';
    belahKetupat(ctx, px, py + 4, PETAK_W - 8, PETAK_H - 8);
    ctx.fill();
    ctx.fillStyle = '#c49a5e';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(px + i * 9 - 3, tengahY - 12, 6, 24);
    }
    ctx.strokeStyle = '#8a6134';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 32, tengahY - 10);
    ctx.lineTo(px + 32, tengahY - 10);
    ctx.moveTo(px - 32, tengahY + 12);
    ctx.lineTo(px + 32, tengahY + 12);
    ctx.stroke();
  }

  const kunciPetak = `${x},${y}`;
  if (pilihan.terjangkau && pilihan.terjangkau.has(kunciPetak)) {
    belahKetupat(ctx, px, py + 3, PETAK_W - 10, PETAK_H - 6);
    ctx.fillStyle = 'rgba(255,240,160,0.5)';
    ctx.fill();
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function gambarUnit(ctx, unit, pilihan, waktu) {
  const { px, py } = titikPetak(unit.x, unit.y);
  const kakiY = py + PETAK_H / 2 + 10;
  const terpilih = pilihan.terpilihId === unit.id;
  const sasaran = pilihan.sasaranId === unit.id;
  const denyut = 1 + Math.sin(waktu / 220) * 0.06;

  // Bayangan dan cincin pihak.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(px, kakiY + 2, 25, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = unit.pihak === 'pemain' ? '#57e389' : '#ff6b5e';
  ctx.lineWidth = terpilih || sasaran ? 5 : 3;
  ctx.beginPath();
  ctx.ellipse(px, kakiY + 2, (terpilih || sasaran ? 30 * denyut : 26), 10.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (sasaran) {
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, kakiY + 2, 36 * denyut, 13.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const badanY = kakiY - 42;
  const goyang = Math.sin(waktu / 480 + unit.x * 2 + unit.y) * 1.4;
  // Kaki dan badan.
  ctx.strokeStyle = '#26303a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px - 6, kakiY);
  ctx.lineTo(px - 5, kakiY - 15);
  ctx.moveTo(px + 6, kakiY);
  ctx.lineTo(px + 5, kakiY - 15);
  ctx.stroke();
  ctx.fillStyle = unit.warna;
  ctx.beginPath();
  ctx.roundRect(px - 14, badanY + goyang, 28, 30, 8);
  ctx.fill();
  // Kepala.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(px, badanY - 8 + goyang, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#26303a';
  ctx.fillStyle = '#26303a';
  const hy = badanY - 8 + goyang;
  if (unit.siluet === 'parang') {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + 12, badanY + 10 + goyang);
    ctx.quadraticCurveTo(px + 30, badanY - 5 + goyang, px + 25, badanY - 20 + goyang);
    ctx.stroke();
    ctx.fillStyle = '#d7dee6';
    ctx.beginPath();
    ctx.moveTo(px + 22, badanY - 20 + goyang);
    ctx.lineTo(px + 32, badanY - 25 + goyang);
    ctx.lineTo(px + 27, badanY - 12 + goyang);
    ctx.closePath();
    ctx.fill();
  } else if (unit.siluet === 'tas') {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(px + 10, badanY + 8 + goyang, 14, 16);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(px + 14, badanY + 12 + goyang, 6, 5);
    ctx.fillStyle = '#26303a';
    ctx.fillRect(px - 11, hy - 12, 22, 6);
  } else if (unit.siluet === 'daun') {
    ctx.fillStyle = '#2e9e6b';
    ctx.beginPath();
    ctx.ellipse(px, hy - 11, 14, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 2.5, badanY + 8 + goyang, 5, 15);
    ctx.fillRect(px - 7.5, badanY + 13 + goyang, 15, 5);
  } else if (unit.siluet === 'senapan') {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px + 7, badanY + 15 + goyang);
    ctx.lineTo(px + 38, badanY - 8 + goyang);
    ctx.stroke();
    ctx.fillStyle = '#3f612e';
    ctx.fillRect(px - 12, hy - 13, 24, 6);
  } else if (unit.siluet === 'topi') {
    ctx.beginPath();
    ctx.arc(px, hy - 2, 12.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 15, hy - 4, 30, 4);
  } else if (unit.siluet === 'perisai') {
    ctx.fillStyle = '#93a5ba';
    ctx.beginPath();
    ctx.roundRect(px + 10, badanY + 3 + goyang, 16, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#5e7189';
    ctx.fillRect(px + 16.5, badanY + 8 + goyang, 4, 15);
  } else if (unit.siluet === 'teropong') {
    ctx.fillRect(px - 11, hy - 4, 9, 7.5);
    ctx.fillRect(px + 2, hy - 4, 9, 7.5);
    ctx.fillStyle = '#9fd8ff';
    ctx.fillRect(px - 10, hy - 3, 6, 2.5);
    ctx.fillRect(px + 3, hy - 3, 6, 2.5);
  } else if (unit.siluet === 'bintang') {
    ctx.fillRect(px - 12, hy - 15, 24, 6);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const sudut = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const sudutDalam = sudut + Math.PI / 5;
      const ox = px + Math.cos(sudut) * 7.5;
      const oy = badanY + 14 + goyang + Math.sin(sudut) * 7.5;
      const ix = px + Math.cos(sudutDalam) * 3.2;
      const iy = badanY + 14 + goyang + Math.sin(sudutDalam) * 3.2;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Nama dan bilah nyawa — besar supaya terbaca sekilas.
  const namaY = hy - 26;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(10,18,10,0.85)';
  ctx.strokeText(unit.nama, px, namaY);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(unit.nama, px, namaY);
  const lebarBar = 54;
  const fraksi = Math.max(0, unit.nyawa / unit.nyawaPenuh);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(px - lebarBar / 2 - 1, namaY + 5, lebarBar + 2, 9);
  ctx.fillStyle = fraksi > 0.5 ? '#57e389' : fraksi > 0.25 ? '#ffd23e' : '#ff6b5e';
  ctx.fillRect(px - lebarBar / 2, namaY + 6, lebarBar * fraksi, 7);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${unit.nyawa}/${unit.nyawaPenuh}`, px, namaY + 26);

  if (unit.pihak === 'pemain' && unit.sudahGerak && unit.sudahAksi) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('✓ selesai', px, kakiY + 22);
  }
}

export function gambarPapan(ctx, keadaan, pilihan, waktu) {
  // Langit senja dan tanah jauh.
  const gradien = ctx.createLinearGradient(0, 0, 0, TINGGI_KANVAS);
  gradien.addColorStop(0, '#2c4a6b');
  gradien.addColorStop(0.45, '#7a6a4a');
  gradien.addColorStop(1, '#3c5a2e');
  ctx.fillStyle = gradien;
  ctx.fillRect(0, 0, LEBAR_KANVAS, TINGGI_KANVAS);
  ctx.fillStyle = 'rgba(255,205,120,0.9)';
  ctx.beginPath();
  ctx.arc(1180, 78, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,50,30,0.55)';
  for (const [mx, mw, mh] of [[60, 300, 90], [330, 260, 70], [980, 340, 96]]) {
    ctx.beginPath();
    ctx.moveTo(mx, 150);
    ctx.lineTo(mx + mw / 2, 150 - mh);
    ctx.lineTo(mx + mw, 150);
    ctx.closePath();
    ctx.fill();
  }

  const urut = [];
  for (let y = 0; y < TINGGI_PAPAN; y++) for (let x = 0; x < LEBAR_PAPAN; x++) urut.push({ x, y });
  urut.sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const p of urut) gambarPetak(ctx, keadaan, p.x, p.y, pilihan);

  const unitUrut = keadaan.unit.filter((u) => u.hidup).sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const unit of unitUrut) gambarUnit(ctx, unit, pilihan, waktu);

  // Vignette lembut supaya tepi layar tidak mengganggu papan.
  const vignette = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LEBAR_KANVAS, TINGGI_KANVAS);
}
