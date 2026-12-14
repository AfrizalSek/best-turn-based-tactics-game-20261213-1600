// Pratinjau serangan: damage, peluang kena, alasan meleset (cover/jarak); serangan & sembuh.
// ---------- Pratinjau serangan: damage + % kena + alasan meleset ----------
function previewAtk(att,def){
  const c=CLASSES[att.cls]; const d=Math.abs(att.x-def.x)+Math.abs(att.y-def.y);
  let hit=95; const reasons=[];
  const cov=TERRAIN[S.grid[def.y][def.x]].cover;
  if(cov>0){hit-=cov; reasons.push('cover '+TERRAIN[S.grid[def.y][def.x]].name.toLowerCase()+' −'+cov+'%');}
  if(c.range>1&&d>1){const p=(d-1)*5; hit-=p; reasons.push('jarak '+d+' petak −'+p+'%');}
  if(att.cls==='penembak'&&!att.moved){hit+=10; reasons.push('Bidik Sabar +10%');}
  hit=Math.max(25,Math.min(100,hit));
  let dmg=c.dmg;
  if(att.cls==='pejuang'&&att.hp<=att.maxhp/2)dmg+=3;
  if(att.side==='E'&&S.units.some(u=>u.alive&&u.cls==='komandan'&&u!==att&&Math.abs(u.x-att.x)+Math.abs(u.y-att.y)<=2))dmg+=2;
  if(def.cls==='penjaga')dmg=Math.max(1,dmg-2);
  return {att,def,dmg,hit,reasons,dist:d};
}
function doAttack(p){
  const {att,def}=p; att.acted=true;
  const roll=rng()*100;
  if(roll<p.hit){
    def.hp-=p.dmg; def.flash=14; def.shake=8;
    addFloater(def,'−'+p.dmg,'#ffd166');
    log(CLASSES[att.cls].name+' mengenai '+CLASSES[def.cls].name+' (−'+p.dmg+' HP).');
    if(att.side==='P')S.stats.dmg+=p.dmg;
    if(def.hp<=0){def.alive=false;def.hp=0;addFloater(def,'TUMBANG!','#ff6b6b');
      if(att.side==='P')S.stats.kills++; else S.stats.lost++;
      log(CLASSES[def.cls].name+' tumbang!');}
  }else{
    const why=p.reasons.length?p.reasons[0].split(' −')[0]:'gerakan target';
    addFloater(def,'MELESET!','#cfd8dc');
    log(CLASSES[att.cls].name+' meleset — '+why+'.');
  }
  S.preview=null; computeIntents();
  if(checkOver())return;
  selectUnit(att);
}
function doHeal(tabib,target){
  tabib.acted=true; const amt=Math.min(CLASSES.tabib.heal,target.maxhp-target.hp);
  target.hp+=amt; addFloater(target,'+'+amt,'#7bed9f');
  log('Tabib menyembuhkan '+CLASSES[target.cls].name+' (+'+amt+' HP).');
  S.healMode=false; selectUnit(tabib);
}
function addFloater(u,text,col){S.floaters.push({x:u.x,y:u.y,text,col,t:0});}
