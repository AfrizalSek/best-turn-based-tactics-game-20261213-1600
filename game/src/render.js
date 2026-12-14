// Render isometrik berlapis (canvas 2D): medan, unit, panel, HUD — landscape & portrait.
// ---------- Layout: landscape 1280x720 / portrait 720x1280 ----------
let W=1280,H=720,PORTRAIT=false;
function resize(){
  const aw=innerWidth,ah=innerHeight;
  PORTRAIT=ah>aw;
  const dw=PORTRAIT?720:1280, dh=PORTRAIT?1280:720;
  const s=Math.min(aw/dw,ah/dh);
  cv.width=dw; cv.height=dh; cv.style.width=(dw*s)+'px'; cv.style.height=(dh*s)+'px';
  W=dw; H=dh;
}
addEventListener('resize',resize); resize();

// ---------- Proyeksi isometrik ----------
const TW=100, TH=50;
function boardOrigin(){
  if(PORTRAIT)return{x:W/2, y:230, s:0.8};
  return{x:420, y:188, s:1.0};
}
function iso(x,y){ const o=boardOrigin();
  return {px:o.x+(x-y)*TW/2*o.s, py:o.y+(x+y)*TH/2*o.s, s:o.s}; }
function screenToTile(mx,my){
  const o=boardOrigin();
  const dx=(mx-o.x)/(TW/2*o.s), dy=(my-o.y)/(TH/2*o.s);
  const x=Math.round((dx+dy)/2), y=Math.round((dy-dx)/2);
  return (x>=0&&x<GW&&y>=0&&y<GH)?{x,y}:null;
}
function diamond(px,py,s,fill,stroke){
  ctx.beginPath();
  ctx.moveTo(px,py-TH/2*s); ctx.lineTo(px+TW/2*s,py); ctx.lineTo(px,py+TH/2*s); ctx.lineTo(px-TW/2*s,py);
  ctx.closePath(); if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}
function txt(t,x,y,size,col,align,bold,outline){
  ctx.font=(bold?'700 ':'')+size+'px system-ui,Segoe UI,Arial,sans-serif';
  ctx.textAlign=align||'left'; ctx.textBaseline='middle';
  if(outline){ctx.lineWidth=4;ctx.strokeStyle='rgba(10,14,8,.85)';ctx.strokeText(t,x,y);}
  ctx.fillStyle=col; ctx.fillText(t,x,y);
}
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}

// ---------- Gambar medan berlapis ----------
function drawTerrain(x,y){
  const t=S.grid[y][x], T=TERRAIN[t]; const {px,py,s}=iso(x,y);
  diamond(px,py,s,(x+y)%2?T.col:T.col2,'rgba(0,0,0,.18)');
  if(t==='river'){
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(px-26*s,py-4*s);ctx.quadraticCurveTo(px,py+4*s,px+26*s,py-4*s);ctx.stroke();
    ctx.beginPath();ctx.moveTo(px-20*s,py+8*s);ctx.quadraticCurveTo(px,py+14*s,px+20*s,py+8*s);ctx.stroke();
  }
  if(t==='bridge'){
    ctx.fillStyle='#7c5c33';
    for(let i=-2;i<=2;i++){ctx.fillRect(px-30*s,py+i*7*s-2.5*s,60*s,4*s);}
    ctx.fillStyle='#5d4423';ctx.fillRect(px-32*s,py-16*s,5*s,32*s);ctx.fillRect(px+27*s,py-16*s,5*s,32*s);
  }
  if(t==='rice'){
    ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;
    for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(px-30*s,py+i*9*s);ctx.lineTo(px+30*s,py+i*9*s);ctx.stroke();}
    ctx.strokeStyle='#a8d08d';for(let i=0;i<5;i++){const gx=px+(-24+i*12)*s;
      ctx.beginPath();ctx.moveTo(gx,py+6*s);ctx.lineTo(gx-2*s,py-6*s);ctx.stroke();}
  }
  if(t==='road'){ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(px-3*s,py-14*s,6*s,28*s);}
  if(t==='forest'){
    const tree=(tx,ty,sc)=>{ctx.fillStyle='#4a3520';ctx.fillRect(tx-2*s*sc,ty-6*s*sc,4*s*sc,8*s*sc);
      ctx.fillStyle='#2c5a22';ctx.beginPath();ctx.moveTo(tx,ty-30*s*sc);ctx.lineTo(tx+11*s*sc,ty-6*s*sc);ctx.lineTo(tx-11*s*sc,ty-6*s*sc);ctx.fill();
      ctx.fillStyle='#38702c';ctx.beginPath();ctx.moveTo(tx,ty-22*s*sc);ctx.lineTo(tx+8*s*sc,ty-8*s*sc);ctx.lineTo(tx-8*s*sc,ty-8*s*sc);ctx.fill();};
    tree(px-18*s,py+4*s,1.3); tree(px+17*s,py+6*s,1.05); tree(px+1*s,py-3*s,0.9);
  }
  if(t==='village'){
    const house=(hx,hy,sc)=>{ctx.fillStyle='#cbb489';ctx.fillRect(hx-12*s*sc,hy-12*s*sc,24*s*sc,13*s*sc);
      ctx.fillStyle='#8a4b2a';ctx.beginPath();ctx.moveTo(hx-16*s*sc,hy-12*s*sc);ctx.lineTo(hx,hy-24*s*sc);ctx.lineTo(hx+16*s*sc,hy-12*s*sc);ctx.fill();
      ctx.fillStyle='#5d4423';ctx.fillRect(hx-3*s*sc,hy-7*s*sc,6*s*sc,8*s*sc);};
    house(px-9*s,py+5*s,1.3); house(px+19*s,py+7*s,0.9);
  }
}

// ---------- Gambar unit: siluet beda per kelas ----------
function drawUnit(u){
  const c=CLASSES[u.cls]; const {px,py,s:bs}=iso(u.x,u.y); const s=bs*1.2;
  const shx=u.shake>0?(rng()-0.5)*6:0; if(u.shake>0)u.shake--;
  const X=px+shx, Y=py;
  // bayangan + cincin tim
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(X,Y+4*s,17*s,7*s,0,0,7);ctx.fill();
  const isActive=active()===u&&!S.over;
  const isSel=S.sel===u;
  ctx.lineWidth=isSel?4:2.5;
  ctx.strokeStyle=isSel?'#ffd700':(u.side==='P'?'#4fc3f7':'#ff5252');
  ctx.beginPath();ctx.ellipse(X,Y+3*s,19*s,8.5*s,0,0,7);ctx.stroke();
  if(isActive&&!isSel){ctx.strokeStyle='rgba(255,215,0,.7)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(X,Y+3*s,24*s,11*s,0,0,7);ctx.stroke();}
  const bob=Math.sin((S.animT+u.x*3+u.y*5)*0.06)*1.2*s;
  const by=Y-2*s+bob;
  const body=(col)=>{ctx.fillStyle=col;ctx.beginPath();
    ctx.moveTo(X-8*s,by);ctx.lineTo(X-6*s,by-18*s);ctx.lineTo(X+6*s,by-18*s);ctx.lineTo(X+8*s,by);ctx.closePath();ctx.fill();};
  const head=(skin)=>{ctx.fillStyle=skin;ctx.beginPath();ctx.arc(X,by-24*s,6.5*s,0,7);ctx.fill();};
  body(u.flash>0?'#ffffff':c.col); if(u.flash>0)u.flash--;
  head('#e8b98a');
  ctx.lineWidth=2.2*s; ctx.strokeStyle='#20242a'; ctx.lineCap='round';
  if(u.cls==='pejuang'){ // ikat kepala merah + keris
    ctx.fillStyle='#e74c3c';ctx.fillRect(X-7*s,by-29*s,14*s,4*s);
    ctx.beginPath();ctx.moveTo(X+8*s,by-14*s);ctx.lineTo(X+16*s,by-22*s);ctx.stroke();
    ctx.strokeStyle='#dfe6ea';ctx.beginPath();ctx.moveTo(X+16*s,by-22*s);ctx.lineTo(X+20*s,by-27*s);ctx.stroke();
  }else if(u.cls==='kurir'){ // topi + tas surat
    ctx.fillStyle='#0e6655';ctx.fillRect(X-7*s,by-30*s,14*s,4*s);ctx.fillRect(X+2*s,by-27*s,9*s,2.5*s);
    ctx.fillStyle='#f5c542';ctx.fillRect(X-13*s,by-13*s,7*s,8*s);
    ctx.strokeStyle='#8a6d1f';ctx.strokeRect(X-13*s,by-13*s,7*s,8*s);
  }else if(u.cls==='tabib'){ // salib putih + tas obat
    ctx.fillStyle='#fff';ctx.fillRect(X-1.6*s,by-16*s,3.2*s,9*s);ctx.fillRect(X-4.5*s,by-13.5*s,9*s,3.2*s);
    ctx.fillStyle='#e74c3c';ctx.fillRect(X+8*s,by-11*s,6*s,6*s);
  }else if(u.cls==='penembak'){ // senapan panjang diagonal + topi lebar
    ctx.fillStyle='#4d3f05';ctx.beginPath();ctx.ellipse(X,by-28*s,9*s,2.6*s,0,0,7);ctx.fill();
    ctx.strokeStyle='#2b2b2b';ctx.lineWidth=3*s;
    ctx.beginPath();ctx.moveTo(X-4*s,by-8*s);ctx.lineTo(X+17*s,by-24*s);ctx.stroke();
    ctx.lineWidth=1.6*s;ctx.beginPath();ctx.moveTo(X+17*s,by-24*s);ctx.lineTo(X+20*s,by-27*s);ctx.stroke();
  }else if(u.cls==='patroli'){ // helm
    ctx.fillStyle='#34495e';ctx.beginPath();ctx.arc(X,by-25*s,7.5*s,Math.PI,0);ctx.fill();
    ctx.fillRect(X-8*s,by-25.5*s,16*s,2.5*s);
  }else if(u.cls==='penjaga'){ // perisai besar
    ctx.fillStyle='#95a5a6';ctx.beginPath();
    ctx.moveTo(X+4*s,by-20*s);ctx.lineTo(X+15*s,by-18*s);ctx.lineTo(X+14*s,by-2*s);ctx.lineTo(X+5*s,by+1*s);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#2c3e50';ctx.stroke();
    ctx.fillStyle='#34495e';ctx.beginPath();ctx.arc(X,by-25*s,7.5*s,Math.PI,0);ctx.fill();
  }else if(u.cls==='pengintai'){ // senapan bidik
    ctx.fillStyle='#1b2a3a';ctx.beginPath();ctx.arc(X,by-25*s,7*s,Math.PI,0);ctx.fill();
    ctx.strokeStyle='#111';ctx.lineWidth=3*s;
    ctx.beginPath();ctx.moveTo(X-3*s,by-16*s);ctx.lineTo(X-18*s,by-20*s);ctx.stroke();
    ctx.fillStyle='#f5c542';ctx.beginPath();ctx.arc(X-11*s,by-19.5*s,2*s,0,7);ctx.fill();
  }else if(u.cls==='komandan'){ // topi perwira + pedang
    ctx.fillStyle='#7e5109';ctx.fillRect(X-7*s,by-31*s,14*s,5*s);
    ctx.fillStyle='#f5c542';ctx.fillRect(X-7*s,by-27*s,14*s,1.8*s);
    ctx.fillStyle='#f5c542';ctx.fillRect(X-9*s,by-18*s,4*s,3*s);ctx.fillRect(X+5*s,by-18*s,4*s,3*s);
    ctx.strokeStyle='#dfe6ea';ctx.lineWidth=2*s;
    ctx.beginPath();ctx.moveTo(X+8*s,by-12*s);ctx.lineTo(X+16*s,by-4*s);ctx.stroke();
  }
  // label nama + HP bar
  const ly=by-42*s;
  txt(c.name,X,ly,14*s,'#fff','center',true,true);
  const bw=44*s; rr(X-bw/2,ly+8*s,bw,6*s,3,'rgba(0,0,0,.6)');
  const frac=Math.max(0,u.hp/u.maxhp);
  rr(X-bw/2,ly+8*s,bw*frac,6*s,3,frac>0.5?'#58d68d':frac>0.25?'#f5c542':'#e74c3c');
  txt(u.hp+'',X+bw/2+4*s,ly+11*s,11*s,'#fff','left',true,true);
  // intent musuh: gelembung merah di atas kepala
  if(u.side==='E'&&u.intent&&!S.over){
    const iy=ly-20*s;
    const label=u.intent.type==='attack'
      ? '⚔ '+CLASSES[u.intent.target.cls].name+' −'+u.intent.dmg
      : '➜ mendekat';
    ctx.font='700 '+12.5*s+'px system-ui,Arial'; const w=ctx.measureText(label).width+14*s;
    rr(X-w/2,iy-9*s,w,18*s,9,'rgba(160,25,25,.92)','rgba(255,255,255,.5)');
    txt(label,X,iy,12.5*s,'#fff','center',true,false);
  }
  // penanda target pratinjau
  if(S.preview&&S.preview.def===u){
    ctx.strokeStyle='#ff1744';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(X,Y+3*s,26*s,12*s,0,0,7);ctx.stroke();
    txt('TARGET',X,ly-38*s,13*s,'#ff8a80','center',true,true);
  }
  if(S.atkSet.has(u)&&!S.preview){
    ctx.strokeStyle='rgba(255,82,82,.9)';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.ellipse(X,Y+3*s,25*s,11.5*s,0,0,7);ctx.stroke();
  }
}

// ---------- Panel & HUD ----------
let buttons=[];
function btn(x,y,w,h,label,fn,style){
  buttons.push({x,y,w,h,fn});
  const st=style||{};
  rr(x,y,w,h,9,st.bg||'#2e4a22',st.bd||'#7fb069');
  txt(label,x+w/2,y+h/2,st.fs||16,st.fg||'#eaffea','center',true,false);
}
function panelRect(){ return PORTRAIT?{x:16,y:745,w:W-32,h:475}:{x:872,y:104,w:392,h:520}; }
function drawTopBar(){
  rr(0,0,W,PORTRAIT?96:92,0,'rgba(13,20,11,.94)');
  txt('GERILYA NUSANTARA',PORTRAIT?W/2:22,PORTRAIT?26:30,PORTRAIT?27:30,'#ffd166',PORTRAIT?'center':'left',true,false);
  txt(MAPS[S.mapIdx].name+' · Ronde '+S.round,PORTRAIT?W/2:22,PORTRAIT?56:60,15,'#cfe8c0',PORTRAIT?'center':'left',false,false);
  // urutan giliran
  const oy=PORTRAIT?78:46; let ox=PORTRAIT?16:430;
  if(!PORTRAIT)txt('URUTAN GILIRAN',ox,15,11,'#9fc48a','left',true,false);
  const cw=PORTRAIT?62:76;
  S.order.forEach((u,i)=>{
    const c=CLASSES[u.cls]; const isA=i===S.activeIdx&&!S.over;
    rr(ox,oy-14,cw-6,PORTRAIT?26:44,7,isA?'#ffd700':(u.alive?c.dark:'#222'),isA?'#fff':'rgba(255,255,255,.25)');
    txt(c.name.split(' ')[0],ox+(cw-6)/2,oy-3,12.5,isA?'#1a1a1a':'#fff','center',true,false);
    if(!PORTRAIT)txt(u.alive?u.hp+' HP':'✕',ox+(cw-6)/2,oy+15,11,isA?'#1a1a1a':'#d5dbdb','center',false,false);
    ox+=cw;
  });
}
function drawPanel(){
  const P=panelRect(); const u=S.sel;
  rr(P.x,P.y,P.w,P.h,12,'rgba(16,24,14,.96)','#4a6b3a');
  let y=P.y+16;
  if(S.over){
    txt(S.over==='win'?'★ MENANG! ★':'KALAH',P.x+P.w/2,y+24,34,S.over==='win'?'#ffd166':'#ff8a80','center',true,false);
    y+=64;
    txt('Ronde: '+S.round+' · Damage: '+S.stats.dmg,P.x+20,y,17,'#eaffea','left',false,false); y+=26;
    txt('Musuh tumbang: '+S.stats.kills+' · Unit hilang: '+S.stats.lost,P.x+20,y,17,'#eaffea','left',false,false); y+=44;
    if(S.over==='win'&&S.mapIdx<MAPS.length-1)
      btn(P.x+20,y,P.w-40,48,'PETA BERIKUTNYA ▸',()=>newGame(S.mapIdx+1,S.mode,1945+S.mapIdx*77),{bg:'#7d6608',bd:'#ffd166',fs:18});
    else btn(P.x+20,y,P.w-40,48,'MAIN LAGI',()=>newGame(0,S.mode,1945),{bg:'#7d6608',bd:'#ffd166',fs:18});
    return;
  }
  if(u){
    const c=CLASSES[u.cls];
    txt(c.name.toUpperCase(),P.x+18,y+12,24,'#ffd166','left',true,false);
    txt('HP '+u.hp+'/'+u.maxhp,P.x+P.w-18,y+12,18,'#fff','right',true,false); y+=38;
    txt('Gerak '+c.move+' · Damage '+c.dmg+' · Jangkauan '+c.range,P.x+18,y,15.5,'#cfe8c0','left',false,false); y+=22;
    txt(c.skill,P.x+18,y,13.5,'#a9c79b','left',false,false); y+=26;
    txt(u.moved?'✓ sudah bergerak':'◉ klik petak biru untuk bergerak',P.x+18,y,13.5,'#e8f5d8','left',false,false); y+=19;
    txt(u.acted?'✓ sudah menyerang':'◉ klik musuh berlingkar merah untuk menyerang',P.x+18,y,13.5,'#e8f5d8','left',false,false); y+=28;
  }else{
    txt(S.busy?'Musuh bergerak…':'Pilih unit',P.x+18,y+12,20,'#ffd166','left',true,false); y+=42;
  }
  // pratinjau serangan
  if(S.preview){
    const p=S.preview;
    rr(P.x+14,y,P.w-28,PORTRAIT?158:166,10,'rgba(90,20,20,.55)','#ff5252');
    txt('PRATINJAU SERANGAN',P.x+26,y+18,14,'#ff8a80','left',true,false);
    txt(CLASSES[p.att.cls].name+' → '+CLASSES[p.def.cls].name,P.x+26,y+42,20,'#fff','left',true,false);
    txt('Damage '+p.dmg+'   ·   Kena '+p.hit+'%',P.x+26,y+68,19,'#ffd166','left',true,false);
    if(p.reasons.length){
      txt('Meleset karena:',P.x+26,y+92,13.5,'#f0d8d8','left',true,false);
      p.reasons.forEach((r,i)=>txt('• '+r,P.x+26,y+111+i*17,13.5,'#f0d8d8','left',false,false));
    }else txt('Tidak ada pengurang — tembakan bersih.',P.x+26,y+92,13.5,'#f0d8d8','left',false,false);
    if(p.dmg>=p.def.hp)txt('☠ Serangan ini menumbangkan target!',P.x+26,y+146,13.5,'#ff8a80','left',true,false);
    const by=y+(PORTRAIT?158:166)+10;
    btn(P.x+14,by,(P.w-40)/2,46,'⚔ SERANG!',()=>{doAttack(S.preview);},{bg:'#a01919',bd:'#ff8a80',fs:18});
    btn(P.x+26+(P.w-40)/2,by,(P.w-40)/2,46,'BATAL',()=>{S.preview=null;},{bg:'#37474f',bd:'#90a4ae',fs:16});
    y=by+58;
  }else{
    // intent musuh daftar
    txt('INTENT MUSUH (giliran berikut)',P.x+18,y,13,'#ff8a80','left',true,false); y+=20;
    for(const e of alive('E')){
      const it=e.intent; if(!it)continue;
      const s=it.type==='attack'
        ? '⚔ '+CLASSES[e.cls].name+' → '+CLASSES[it.target.cls].name+' (−'+it.dmg+', kena '+it.hit+'%)'
        : '➜ '+CLASSES[e.cls].name+' mendekat ke '+CLASSES[it.target.cls].name;
      txt(s,P.x+18,y,13.5,'#f3e2e2','left',false,false); y+=19;
    }
    y+=8;
    // kemampuan khusus
    if(u&&u.cls==='tabib'&&!u.acted){
      btn(P.x+14,y,P.w-28,42,S.healMode?'Klik sekutu untuk menyembuhkan…':'✚ SEMBUHKAN SEKUTU (+9)',
        ()=>{S.healMode=true;},{bg:'#145a32',bd:'#58d68d',fs:15}); y+=52;
    }
    if(u&&u.cls==='kurir'&&!S.suratUsed){
      btn(P.x+14,y,P.w-28,42,'✉ SURAT KILAT: sekutu gerak lagi',
        ()=>{const al=alive('P').filter(a=>a!==u&&a.moved);
          al.sort((a,b)=>(Math.abs(a.x-u.x)+Math.abs(a.y-u.y))-(Math.abs(b.x-u.x)+Math.abs(b.y-u.y)));
          if(al[0]){al[0].moved=false;S.suratUsed=true;log('Surat Kilat: '+CLASSES[al[0].cls].name+' boleh gerak lagi!');}
          else log('Belum ada sekutu yang sudah bergerak.');},{bg:'#0b5345',bd:'#48c9b0',fs:15}); y+=52;
    }
    if(u)btn(P.x+14,y,P.w-28,48,'SELESAI GILIRAN ▸',()=>{if(!S.busy)endActivation();},{bg:'#7d6608',bd:'#ffd166',fs:18});
    y+=60;
  }
  // mode + log
  const my=P.y+P.h-(PORTRAIT?96:104);
  const modes=[['kampanye','KAMPANYE'],['skirmish','SKIRMISH'],['harian','HARIAN']];
  modes.forEach((m,i)=>{
    const bw=(P.w-48)/3;
    btn(P.x+14+i*(bw+10),my,bw,36,m[1],()=>{
      const seed=m[0]==='harian'?parseInt(new Date().toISOString().slice(0,10).replace(/-/g,'')):1945;
      newGame(0,m[0]==='kampanye'?'kampanye':m[0],seed);
    },{bg:S.mode===m[0]||(m[0]==='kampanye'&&S.mode==='kampanye')?'#4a6b3a':'#22301c',fs:13.5});
  });
  S.log.slice(0,2).forEach((l,i)=>txt('• '+l,P.x+18,my+54+i*17,12.5,'#b8d0a8','left',false,false));
}
function drawBanner(){
  const bh=PORTRAIT?52:56, y=H-bh;
  rr(0,y,W,bh,0,'rgba(13,20,11,.95)');
  txt('8 UNIT · 6 MEDAN · 3 MODE · 3 PETA',W/2,y+bh/2-9,PORTRAIT?21:26,'#ffd166','center',true,false);
  txt('Intent musuh terlihat · pratinjau damage · medan mengubah rencana',W/2,y+bh/2+15,PORTRAIT?12:13.5,'#cfe8c0','center',false,false);
}
function drawBoard(){
  // latar papan: panel tanah miring
  const o=boardOrigin();
  ctx.fillStyle='#2c4423';
  ctx.beginPath();
  const c1=iso(-1,-1),c2=iso(GW,-1),c3=iso(GW,GH),c4=iso(-1,GH);
  ctx.moveTo(c1.px,c1.py);ctx.lineTo(c2.px,c2.py);ctx.lineTo(c3.px,c3.py);ctx.lineTo(c4.px,c4.py);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#16240f';ctx.lineWidth=3;ctx.stroke();
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)drawTerrain(x,y);
  // overlay gerak biru
  if(S.sel&&!S.over){
    for(const k of S.moveSet.keys()){const [x,y]=k.split(',').map(Number);const {px,py,s}=iso(x,y);
      diamond(px,py,s,'rgba(66,165,245,.45)','rgba(144,202,249,.9)');
      ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(px,py,3.2*s,0,7);ctx.fill();}
    // jangkauan serang merah samar
    if(!S.sel.acted){const c=CLASSES[S.sel.cls];
      for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
        if(Math.abs(x-S.sel.x)+Math.abs(y-S.sel.y)<=c.range&&!(x===S.sel.x&&y===S.sel.y)){
          const {px,py,s}=iso(x,y); diamond(px,py,s,'rgba(255,82,82,.13)',null);}}}
  }
  if(S.hover&&S.sel&&S.moveSet.has(S.hover.x+','+S.hover.y)){
    const {px,py,s}=iso(S.hover.x,S.hover.y); diamond(px,py,s,'rgba(255,255,255,.25)','#fff');}
  // unit urut kedalaman
  const sorted=[...S.units].filter(u=>u.alive).sort((a,b)=>(a.x+a.y)-(b.x+b.y));
  for(const u of sorted)drawUnit(u);
  // floaters
  for(const f of S.floaters){const {px,py,s}=iso(f.x,f.y);
    txt(f.text,px,py-70*s-f.t*1.4,19*s,f.col,'center',true,true); f.t++;}
  S.floaters=S.floaters.filter(f=>f.t<45);
}
function draw(){
  S.animT++;
  buttons=[];
  ctx.fillStyle='#141f10';ctx.fillRect(0,0,W,H);
  drawTopBar(); drawBoard(); drawPanel(); drawBanner();
  requestAnimationFrame(draw);
}
