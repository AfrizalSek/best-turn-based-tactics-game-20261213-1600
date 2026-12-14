// Medan (7 entri: 6 jenis utama + jembatan, biaya gerak + cover) dan 3 peta kampanye.
// ---------- Medan: 6 jenis, mengubah rencana ----------
const TERRAIN={
  grass:{name:'Padang', cost:1, cover:0,  col:'#5d8a3c', col2:'#527c35'},
  road: {name:'Jalan',  cost:1, cover:0,  col:'#b39a6b', col2:'#a78d5f'},
  rice: {name:'Sawah',  cost:2, cover:0,  col:'#7fb069', col2:'#6f9d5c'},
  forest:{name:'Hutan', cost:2, cover:25, col:'#3d6b2f', col2:'#35602a'},
  village:{name:'Desa', cost:1, cover:15, col:'#8a7a52', col2:'#7d6e49'},
  river:{name:'Sungai', cost:99,cover:0,  col:'#2e6f9e', col2:'#27638c'},
  bridge:{name:'Jembatan',cost:1,cover:0, col:'#9a7b4f', col2:'#8a6d44'},
};

// ---------- Peta: 3 peta kampanye tamat (menang/kalah jelas) ----------
const MAPS=[
 {name:'Desa Tepi Sungai', rows:[
   "..ff....r.",
   ".f..vv..r.",
   "....vv..b.",
   "...f.f..r.",
   "....ff..r.",
   "..v....fr.",
   "....ff..r."]},
 {name:'Jembatan Bambu', rows:[
   ".f...r..f.",
   "..v..r....",
   "....fr..v.",
   ".==..b..f.",
   "..f..r....",
   ".v...r.f..",
   "....fr...."]},
 {name:'Hutan Jati', rows:[
   "ff..f...f.",
   ".f..v.f...",
   "..f...r.f.",
   ".v.f..b...",
   "..f..fr.f.",
   ".f...r..v.",
   "ff..f...f."]},
];
const TCODE={'.':'grass','f':'forest','v':'village','r':'river','b':'bridge','=':'road','s':'rice'};
// ubah sebagian padang jadi sawah di peta 1 (baris bawah)
MAPS[0].rows[5]="..v..ssfr."; MAPS[0].rows[6]="....ffs.r.";

const GW=10, GH=7;
