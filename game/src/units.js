// Kelas unit: 8 kelas, siluet & warna beda, kemampuan berkombinasi.
// ---------- Kelas unit: siluet & warna beda, kemampuan berkombinasi ----------
const CLASSES={
 pejuang:{name:'Pejuang', side:'P', hp:26, move:3, dmg:9, range:1, speed:5, col:'#c0392b', dark:'#7b241c',
   skill:'Keris Berani: +3 damage bila HP di bawah separuh.'},
 kurir:{name:'Kurir Pos', side:'P', hp:18, move:5, dmg:5, range:1, speed:9, col:'#148f77', dark:'#0b5345',
   skill:'Surat Kilat: sekutu terdekat boleh bergerak lagi.'},
 tabib:{name:'Tabib', side:'P', hp:20, move:3, dmg:3, range:2, speed:4, col:'#27ae60', dark:'#145a32', heal:9,
   skill:'Ramuan: sembuhkan sekutu +9 HP (jangkauan 2).'},
 penembak:{name:'Penembak', side:'P', hp:19, move:3, dmg:8, range:4, speed:6, col:'#7d6608', dark:'#4d3f05',
   skill:'Bidik Sabar: +10% kena bila tidak bergerak.'},
 patroli:{name:'Patroli', side:'E', hp:22, move:3, dmg:7, range:1, speed:5, col:'#5d6d7e', dark:'#2e4053',
   skill:'Serangan jarak dekat.'},
 penjaga:{name:'Penjaga', side:'E', hp:32, move:2, dmg:6, range:1, speed:3, col:'#616a6b', dark:'#2c3e50',
   skill:'Perisai: −2 damage diterima.'},
 pengintai:{name:'Pengintai', side:'E', hp:17, move:3, dmg:7, range:4, speed:7, col:'#4a6076', dark:'#1b2a3a',
   skill:'Tembakan jarak jauh.'},
 komandan:{name:'Komandan', side:'E', hp:26, move:3, dmg:8, range:1, speed:6, col:'#7e5109', dark:'#3d2c02',
   skill:'Perintah: musuh di dekatnya +2 damage.'},
};
