// State pertempuran, urutan giliran (kecepatan), gerak BFS berbiaya medan.
// ---------- State ----------
let S=null;
function newGame(mapIdx, mode, seed){
  rng=mulberry32(seed);
  const map=MAPS[mapIdx];
  const grid=map.rows.map(r=>[...r].map(c=>TCODE[c]||'grass'));
  const mk=(cls,x,y)=>{const c=CLASSES[cls];return{cls,x,y,hp:c.hp,maxhp:c.hp,side:c.side,
    moved:false,acted:false,alive:true,flash:0,shake:0};}
  let units;
  if(mode==='skirmish'){
    const spots=[[1,1],[1,3],[1,5],[2,3]]; const espots=[[8,1],[8,3],[8,5],[7,3]];
    units=[mk('pejuang',...spots[0]),mk('kurir',...spots[1]),mk('tabib',...spots[2]),mk('penembak',...spots[3]),
           mk('patroli',...espots[0]),mk('penjaga',...espots[1]),mk('pengintai',...espots[2]),mk('komandan',...espots[3])];
    units.forEach(u=>{u.hp=Math.max(8,u.hp-Math.floor(rng()*6));});
  }else{
    units=[mk('pejuang',1,2),mk('kurir',1,4),mk('tabib',0,3),mk('penembak',1,5),
           mk('patroli',8,2),mk('penjaga',8,3),mk('pengintai',9,1),mk('komandan',8,5)];
  }
  S={mapIdx,mode,grid,units,round:1,phase:'player',order:[],activeIdx:0,
     sel:null,hover:null,preview:null,moveSet:new Map(),atkSet:new Set(),
     floaters:[],log:[],over:null,stats:{dmg:0,kills:0,lost:0},busy:false,animT:0,
     healMode:false,suratUsed:false};
  startRound();
  log('Ronde 1 — '+map.name+'. Giliran: '+CLASSES[S.order[0].cls].name+'.');
}
function log(t){S.log.unshift(t); if(S.log.length>4)S.log.pop();}
function unitAt(x,y){return S.units.find(u=>u.alive&&u.x===x&&u.y===y);}
function alive(side){return S.units.filter(u=>u.alive&&u.side===side);}
function active(){return S.order[S.activeIdx];}
function startRound(){
  S.order=S.units.filter(u=>u.alive).sort((a,b)=>CLASSES[b.cls].speed-CLASSES[a.cls].speed);
  S.activeIdx=0;
  S.units.forEach(u=>{u.moved=false;u.acted=false;});
  S.suratUsed=false;
  computeIntents();
  beginActivation();
}
function beginActivation(){
  const u=active(); if(!u){endRound();return;}
  S.sel=null;S.preview=null;S.healMode=false;
  if(u.side==='P'){ selectUnit(u); }
  else { S.busy=true; setTimeout(()=>enemyAct(u), COVER?99999:650); }
}
function endActivation(){
  S.sel=null;S.preview=null;S.moveSet.clear();S.atkSet.clear();
  S.activeIdx++;
  if(checkOver())return;
  if(S.activeIdx>=S.order.length){ S.round++; log('— Ronde '+S.round+' —'); startRound(); return; }
  beginActivation();
}
function endRound(){ S.round++; startRound(); }

// ---------- Gerak: BFS dengan biaya medan ----------
function computeMove(u){
  const c=CLASSES[u.cls]; const dist=new Map(); const q=[[u.x,u.y,0]];
  dist.set(u.x+','+u.y,0);
  while(q.length){ const [x,y,d]=q.shift();
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx,ny=y+dy; if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
      const t=TERRAIN[S.grid[ny][nx]]; if(t.cost>=99)continue;
      const occ=unitAt(nx,ny); if(occ&&occ!==u)continue;
      const nd=d+t.cost; if(nd>c.move)continue;
      const k=nx+','+ny; if(dist.has(k)&&dist.get(k)<=nd)continue;
      dist.set(k,nd); q.push([nx,ny,nd]);
    } }
  dist.delete(u.x+','+u.y); return dist;
}
function computeAtk(u){
  const c=CLASSES[u.cls]; const set=new Set();
  for(const e of S.units){ if(!e.alive||e.side===u.side)continue;
    const d=Math.abs(e.x-u.x)+Math.abs(e.y-u.y); if(d<=c.range)set.add(e); }
  return set;
}
function selectUnit(u){
  S.sel=u; S.preview=null; S.healMode=false;
  S.moveSet=u.moved?new Map():computeMove(u);
  S.atkSet=u.acted?new Set():computeAtk(u);
}
