// Input sentuh + mouse, adegan screenshot (?cover=1 / ?scene=...), dan mulai permainan.
const cv=document.getElementById('cv'), ctx=cv.getContext('2d');
const qs=new URLSearchParams(location.search);
const COVER=qs.get('cover')==='1';
const SCENE=qs.get('scene')||'';
// ---------- Input sentuh + mouse ----------
function canvasPos(e){
  const r=cv.getBoundingClientRect();
  const cx=(e.touches?e.touches[0].clientX:e.clientX), cy=(e.touches?e.touches[0].clientY:e.clientY);
  return {x:(cx-r.left)*W/r.width, y:(cy-r.top)*H/r.height};
}
function onTap(e){
  e.preventDefault();
  const {x,y}=canvasPos(e);
  for(const b of buttons){ if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.fn();return;} }
  if(S.over||S.busy)return;
  const t=screenToTile(x,y); if(!t)return;
  const u=active(); if(!u||u.side!=='P')return;
  if(!S.sel)selectUnit(u);
  const clicked=unitAt(t.x,t.y);
  if(S.healMode&&clicked&&clicked.side==='P'&&clicked!==u){
    if(Math.abs(clicked.x-u.x)+Math.abs(clicked.y-u.y)<=CLASSES.tabib.range)doHeal(u,clicked);
    return;
  }
  if(clicked&&clicked.side==='E'&&S.atkSet.has(clicked)){
    S.preview=previewAtk(u,clicked); return;
  }
  if(S.moveSet.has(t.x+','+t.y)&&!clicked){
    u.x=t.x;u.y=t.y;u.moved=true; S.preview=null;
    log(CLASSES[u.cls].name+' bergerak ke '+TERRAIN[S.grid[t.y][t.x]].name.toLowerCase()+'.');
    computeIntents(); selectUnit(u); return;
  }
  if(clicked===u)selectUnit(u);
}
cv.addEventListener('mousedown',onTap);
cv.addEventListener('touchstart',onTap,{passive:false});
cv.addEventListener('mousemove',e=>{const p=canvasPos(e);S&&(S.hover=screenToTile(p.x,p.y));});


// ---------- Mulai ----------
newGame(0,'kampanye',1945);
if(SCENE==='map2'){ newGame(1,'kampanye',2022); S.busy=true; }
if(SCENE==='win'){
  S.round=4; S.stats={dmg:87,kills:4,lost:1};
  for(const e of S.units) if(e.side==='E'){e.alive=false;e.hp=0;}
  S.units.find(u=>u.cls==='pejuang').hp=12;
  S.log=['SEMUA MUSUH TUMBANG — MENANG!','Jembatan Bambu aman untuk kurir pos.'];
  checkOver(); S.busy=true;
}
if(COVER){
  S.round=2;
  const byCls=c=>S.units.find(u=>u.cls===c);
  byCls('pejuang').x=4; byCls('pejuang').y=4; byCls('pejuang').hp=17;
  byCls('kurir').x=1; byCls('kurir').y=6;
  byCls('tabib').x=0; byCls('tabib').y=4;
  byCls('penembak').x=3; byCls('penembak').y=5;
  byCls('patroli').x=6; byCls('patroli').y=2; byCls('patroli').hp=14;
  byCls('penjaga').x=8; byCls('penjaga').y=2;
  byCls('pengintai').x=5; byCls('pengintai').y=3;
  byCls('komandan').x=7; byCls('komandan').y=4; byCls('komandan').hp=21;
  S.order=S.units.filter(u=>u.alive).sort((a,b)=>CLASSES[b.cls].speed-CLASSES[a.cls].speed);
  S.activeIdx=S.order.indexOf(byCls('penembak'));
  byCls('kurir').moved=true; byCls('kurir').acted=true;
  byCls('pengintai').acted=true;
  computeIntents();
  selectUnit(byCls('penembak'));
  S.preview=previewAtk(byCls('penembak'),byCls('pengintai'));
  S.log=['Ronde 2 — Penembak membidik Pengintai di hutan.','Penjaga musuh menahan jembatan sungai.'];
  S.busy=true;
}

if(SCENE==='attack'){
  const byCls=c=>S.units.find(u=>u.cls===c);
  S.round=3;
  byCls('pejuang').x=5; byCls('pejuang').y=4; byCls('pejuang').hp=9;
  byCls('kurir').x=3; byCls('kurir').y=6;
  byCls('tabib').x=4; byCls('tabib').y=5;
  byCls('penembak').x=2; byCls('penembak').y=5; byCls('penembak').hp=11;
  byCls('patroli').x=6; byCls('patroli').y=3; byCls('patroli').hp=8;
  byCls('penjaga').x=8; byCls('penjaga').y=2;
  byCls('pengintai').x=7; byCls('pengintai').y=1;
  byCls('komandan').x=6; byCls('komandan').y=4; byCls('komandan').hp=15;
  S.order=S.units.filter(u=>u.alive).sort((a,b)=>CLASSES[b.cls].speed-CLASSES[a.cls].speed);
  S.activeIdx=S.order.indexOf(byCls('tabib'));
  computeIntents();
  selectUnit(byCls('tabib'));
  S.healMode=true;
  S.log=['Ronde 3 — Tabib siap menyembuhkan Pejuang.','Komandan musuh memberi +2 damage ke patroli dekatnya.'];
  S.busy=true;
}
draw();
