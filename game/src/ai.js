// Intent musuh yang terlihat pemain sebelum bergerak, aksi musuh, syarat menang/kalah.
// ---------- Intent musuh: terlihat sebelum musuh bergerak ----------
function computeIntents(){
  for(const e of alive('E')){
    e.intent=null;
    const mv=computeMove(e);
    let best=null;
    for(const p of alive('P')){
      // bisa menyerang dari posisi sekarang atau sesudah gerak?
      let canNow=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<=CLASSES[e.cls].range;
      let canMove=false;
      if(!canNow){ for(const k of mv.keys()){const [x,y]=k.split(',').map(Number);
        if(Math.abs(x-p.x)+Math.abs(y-p.y)<=CLASSES[e.cls].range){canMove=true;break;}} }
      if(canNow||canMove){ const pv=previewAtk(e,p);
        if(!best||pv.dmg>best.pv.dmg)best={target:p,pv,canNow}; }
    }
    if(best)e.intent={type:'attack',target:best.target,dmg:best.pv.dmg,hit:best.pv.hit};
    else{ // bergerak mendekat ke pemain terdekat
      let tgt=null,td=1e9; for(const p of alive('P')){const d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y); if(d<td){td=d;tgt=p;}}
      e.intent={type:'move',target:tgt};
    }
  }
}
function enemyAct(e){
  if(!e.alive||S.over){S.busy=false;endActivation();return;}
  const mv=computeMove(e);
  // pilih petak gerak terbaik: bisa menyerang target intent, cover tinggi, dekat target
  let bestTile=null,bestScore=-1e9;
  const cands=[[e.x,e.y],...[...mv.keys()].map(k=>k.split(',').map(Number))];
  for(const [x,y] of cands){
    let score=TERRAIN[S.grid[y][x]].cover*0.4;
    for(const p of alive('P')){ const d=Math.abs(x-p.x)+Math.abs(y-p.y);
      if(d<=CLASSES[e.cls].range)score+=50+previewAtk(e,p).dmg;
      score-=d*0.6; }
    if(score>bestScore){bestScore=score;bestTile=[x,y];}
  }
  if(bestTile&&(bestTile[0]!==e.x||bestTile[1]!==e.y)){e.x=bestTile[0];e.y=bestTile[1];e.moved=true;}
  const atk=computeAtk(e);
  if(atk.size){ let tgt=null,bd=-1; for(const p of atk){const pv=previewAtk(e,p); if(pv.dmg>bd){bd=pv.dmg;tgt=p;}}
    setTimeout(()=>{ doAttack(previewAtk(e,tgt)); S.busy=false;
      setTimeout(()=>{ if(!S.over)endActivation(); }, COVER?99999:520); }, COVER?99999:420);
  }else{ S.busy=false; setTimeout(()=>{ if(!S.over)endActivation(); }, COVER?99999:300); }
}
function checkOver(){
  if(S.over)return true;
  if(alive('E').length===0){S.over='win'; log('SEMUA MUSUH TUMBANG — MENANG!'); return true;}
  if(alive('P').length===0){S.over='lose'; log('Semua pejuang tumbang…'); return true;}
  return false;
}
