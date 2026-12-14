// Penjana acak kecil yang bisa diulang persis: benih sama, urutan angka sama.
// Dipakai mesin perang supaya uji bot dan tangkapan layar selalu deterministik.

export function buatAcak(benih) {
  let keadaan = (benih >>> 0) || 2463534242;
  function berikut() {
    keadaan ^= keadaan << 13;
    keadaan ^= keadaan >>> 17;
    keadaan ^= keadaan << 5;
    keadaan >>>= 0;
    return keadaan / 4294967296;
  }
  return {
    // Angka pecahan 0..1
    pecahan() {
      return berikut();
    },
    // Bilangan bulat dari rendah sampai tinggi, keduanya termasuk
    bulat(rendah, tinggi) {
      return rendah + Math.floor(berikut() * (tinggi - rendah + 1));
    },
    // True dengan peluang persen (0..100)
    peluang(persen) {
      return berikut() * 100 < persen;
    },
    // Pilih satu isi larik secara acak
    pilih(larik) {
      return larik[Math.floor(berikut() * larik.length)];
    },
    // Kocok salinan larik tanpa mengubah aslinya
    kocok(larik) {
      const hasil = [...larik];
      for (let i = hasil.length - 1; i > 0; i--) {
        const j = Math.floor(berikut() * (i + 1));
        [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
      }
      return hasil;
    },
  };
}
