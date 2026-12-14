// Logic tests for GERILYA NUSANTARA (node test.mjs): seeded battles must finish cleanly,
// terrain must change movement and hit chance, intents must be visible.
// Run: node test.mjs
import { readFileSync } from 'node:fs';

const files = ['rng.js','maps.js','units.js','state.js','preview.js','ai.js'];
let code = 'const COVER=false;\n';
for (const f of files) code += readFileSync(new URL('./game/src/'+f, import.meta.url), 'utf8') + '\n';
code += `
globalThis.__api = { newGame, computeMove, computeAtk, previewAtk, doAttack, selectUnit, active, alive, checkOver, computeIntents, CLASSES, MAPS, TERRAIN, get S(){return S;} };
`;
eval(code);
const A = globalThis.__api;
let failures = 0;
function check(name, ok){ console.log((ok?'PASS':'FAIL')+'  '+name); if(!ok) failures++; }

check('3 peta kampanye', A.MAPS.length===3);
check('8 kelas unit (4 vs 4)', Object.keys(A.CLASSES).length===8);
check('6+ medan dengan cover hutan 25', A.TERRAIN.forest.cover===25 && A.TERRAIN.river.cost>=99);

A.newGame(0,'kampanye',1945);
check('8 unit hidup di awal', A.S.units.length===8 && A.alive('P').length===4 && A.alive('E').length===4);
check('urutan giliran terurut kecepatan', A.S.order.every((u,i,a)=>i===0||A.CLASSES[a[i-1].cls].speed>=A.CLASSES[u.cls].speed));
check('intent musuh terisi', A.alive('E').every(e=>e.intent && e.intent.target));

const kurir = A.S.units.find(u=>u.cls==='kurir');
const mv = A.computeMove(kurir);
check('gerak tidak menembus sungai', [...mv.keys()].every(k=>{const [x,y]=k.split(',').map(Number); return A.S.grid[y][x]!=='river';}));
check('gerak Kurir (5) lebih jauh dari Tabib (2)', mv.size > A.computeMove(A.S.units.find(u=>u.cls==='tabib')).size);

const penembak = A.S.units.find(u=>u.cls==='penembak');
const pengintai = A.S.units.find(u=>u.cls==='pengintai');
// pindahkan pengintai ke hutan (5,3) lalu bandingkan dengan petak terbuka (5,2)
pengintai.x=5; pengintai.y=3; penembak.x=3; penembak.y=5;
const pForest = A.previewAtk(penembak, pengintai);
pengintai.x=5; pengintai.y=2;
const pOpen = A.previewAtk(penembak, pengintai);
check('cover hutan menurunkan peluang kena + alasan tampil', pForest.hit < pOpen.hit && pForest.reasons.length>0);
check('pratinjau damage positif', pOpen.dmg>0 && pOpen.hit>0 && pOpen.hit<=100);

// Bot: kedua pihak menyerang target terlemah dalam jangkauan, bergerak mendekat bila tidak.
function botBattle(mapIdx, seed){
  A.newGame(mapIdx,'kampanye',seed);
  let steps=0;
  while(!A.S.over && steps<3000){
    steps++;
    const u = A.active();
    if(!u){ A.S.activeIdx++; continue; }
    if(!u.alive){ A.S.activeIdx++; if(A.S.activeIdx>=A.S.order.length){A.S.round++; A.S.order=A.S.units.filter(x=>x.alive).sort((a,b)=>A.CLASSES[b.cls].speed-A.CLASSES[a.cls].speed); A.S.activeIdx=0;} continue; }
    A.selectUnit(u);
    const foes=[...A.S.atkSet].sort((a,b)=>a.hp-b.hp);
    if(foes.length && !u.acted){ A.doAttack(A.previewAtk(u, foes[0])); }
    else if(!u.moved){
      const targets=A.alive(u.side==='P'?'E':'P');
      if(!targets.length) break;
      const t=targets.sort((a,b)=>(Math.abs(a.x-u.x)+Math.abs(a.y-u.y))-(Math.abs(b.x-u.x)+Math.abs(b.y-u.y)))[0];
      let best=null,bd=1e9;
      for(const k of A.S.moveSet.keys()){ const [x,y]=k.split(',').map(Number); const d=Math.abs(x-t.x)+Math.abs(y-t.y); if(d<bd){bd=d;best=[x,y];} }
      if(best){ u.x=best[0]; u.y=best[1]; u.moved=true; A.selectUnit(u);
        const f2=[...A.S.atkSet].sort((a,b)=>a.hp-b.hp);
        if(f2.length && !u.acted) A.doAttack(A.previewAtk(u,f2[0])); }
    }
    if(A.checkOver()) break;
    A.S.activeIdx++;
    if(A.S.activeIdx>=A.S.order.length){ A.S.round++; A.S.order=A.S.units.filter(x=>x.alive).sort((a,b)=>A.CLASSES[b.cls].speed-A.CLASSES[a.cls].speed); A.S.units.forEach(x=>{x.moved=false;x.acted=false;}); A.S.activeIdx=0; A.computeIntents(); }
  }
  return {over:A.S.over, round:A.S.round, steps, kills:A.S.stats.kills};
}
for(const [m,s] of [[0,1945],[1,2022],[2,77],[0,42]]){
  const r=botBattle(m,s);
  console.log('  battle peta',m,'seed',s,'->',r);
  check('pertempuran peta '+m+' seed '+s+' selesai (menang/kalah)', r.over==='win'||r.over==='lose');
}
console.log(failures? failures+' FAILURES' : 'ALL PASS');
process.exit(failures?1:0);
