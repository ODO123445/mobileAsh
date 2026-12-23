// mAsh 0.26.1 — more landmarks (GDD 18 Dec 2026; detail in Terrain and Landmarks): statues, natural forges and
// outposts of at most two buildings, seeded on their own spacings (points of interest every ~180 tiles, forges ~420,
// outposts ~900), from ring 6 outward, never on Branches, water, Void or Mist. Seats, wayposts, villages and dungeon
// entrances (the delves' stand-in) are placed elsewhere.
// - A statue bears an inscription about the tradition whose land it stands in (Inspect XP).
// - A natural forge smelts: 2 ore and 1 wood make 1 ingot of that metal.
// - An outpost's keeper trades like a tradition trader and sells its token of passage.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI,T=SC.T26;const G=()=>SC.G;
const L=SC.L26={};const KINDS=new Set(['statue','forge']);L.has=k=>KINDS.has(k);
const h=(...a)=>SC.hseed(...a);
const TIERS=[['statue',180,.12],['forge',420,.18],['outpost',900,.35]];
L.at=function(W,kind,gx,gy){const t=TIERS.find(x=>x[0]===kind);const c=t[1];const r=SC.rng(h(W.seed,'lm-'+kind,gx,gy));if(r()>t[2])return null;
 const x=Math.round((gx+.15+.7*r())*c),y=Math.round((gy+.15+.7*r())*c);const ring=SC.ringAt(x,y);if(ring<6||ring>26)return null;return {kind,x,y,ring,gx,gy,r:r()}};
L.inRect=function(W,x0,y0,x1,y1){const out=[];if(SC.D26&&SC.D26.depth(x0)>0)return out;for(const [kind,c] of TIERS)for(let gy=Math.floor(y0/c);gy<=Math.floor(y1/c);gy++)for(let gx=Math.floor(x0/c);gx<=Math.floor(x1/c);gx++){const p=L.at(W,kind,gx,gy);if(p&&p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1)out.push(p)}return out};
const STATUES=['scarecrow','lamp_post','signpost'];
const BLD=[['barn'],['cottage_thatch'],['cottage_slate','stall'],['barn','stall'],['cottage_clay']];
L.buildings=p=>{const b=BLD[Math.floor(p.r*BLD.length)];return b.map((k,i)=>({k,x:p.x-3+i*5,y:p.y-4}))};
// into the world
{const Wp=SC.World.prototype;const og=Wp.genPois;Wp.genPois=function(c){const r=og.apply(this,arguments);try{inject(this,c)}catch(e){console.error(e)}return r}}
function inject(W,c){const CH=SC.CH,x0=c.cx*CH,y0=c.cy*CH,TK=SC.TK;if(SC.D26&&SC.D26.depth(x0)>0)return;
 const ok=(x,y)=>{const i=x-x0,j=y-y0;if(i<0||j<0||i>=CH||j>=CH)return false;const t=c.t[j*CH+i];if(t===TK.PATH||t===TK.WATER||t===TK.DEEP||t===TK.VOID||t===TK.MIST||t===TK.TRUNK||W.solidKind(t,c.b[j*CH+i]))return false;return !c.pm.has(j*CH+i)};
 const put=p=>{p.key=p.x+','+p.y;c.pois.push(p);c.pm.set((p.y-y0)*CH+(p.x-x0),p)};
 for(const p of L.inRect(W,x0,y0,x0+CH-1,y0+CH-1)){if(!ok(p.x,p.y))continue;
  if(p.kind==='statue')put({k:'statue',k26:1,x:p.x,y:p.y,solid:1,spr:STATUES[Math.floor(p.r*STATUES.length)],seed:p.gx*7919+p.gy});
  else if(p.kind==='forge')put({k:'forge',k26:1,x:p.x,y:p.y,solid:1});
  else{const t=T&&T.at(p.x,p.y);const names=['Hrafn','Sigrun','Ketil','Ragna','Ulf','Asa','Bjorn','Thora'];put({k:'npc',x:p.x,y:p.y,kind:3,t:'hum',name:names[Math.floor(p.r*8)]+' the Keeper',title:`${names[Math.floor(p.r*8)]} the Keeper, outpost trader${t?' of '+t.name:''}`,desc:[0,0],disp:'friendly',lvl:SC.levelAt(p.x,p.y),solid:1,tm:{t:t?t.i:-1,i:300+(p.gx&63)*64+(p.gy&63),role:'trader',prof:-1,cpl:''}})}}}
// outpost buildings stand solid
{const wrap=()=>{const Wp=SC.World.prototype;if(Wp.solid._l26)return;const o=Wp.solid;Wp.solid=function(x,y){if(o.call(this,x,y))return true;try{for(const p of L.inRect(this,x-8,y-8,x+8,y+8))if(p.kind==='outpost')for(const b of L.buildings(p)){const fp=b.k==='stall'?[2,1]:b.k==='barn'?[3,3]:[4,3];if(x>=b.x&&x<b.x+fp[0]&&y>=b.y&&y<b.y+fp[1])return true}}catch(e){}return false};Wp.solid._l26=1};wrap()}
// drawing the outpost buildings
{const V=SC.Village;if(V&&V.begin){const ob=V.begin;V.begin=function(R,x0,y0,x1,y1){const r=ob.apply(this,arguments);try{const M=V.M;const W=G().world;for(const p of L.inRect(W,x0-8,y0-8,x1+8,y1+8)){if(p.kind!=='outpost')continue;
  for(const b of L.buildings(p)){const o=M[b.k];if(!o)continue;const fp=b.k==='stall'?[2,1]:b.k==='barn'?[3,3]:[4,3];const s=Math.max(fp[0]*16/o.w,.9);V.q.push([o,(b.x+fp[0]/2)*16-o.w*s/2,(b.y+fp[1])*16-o.h*s+2,o.w*s,o.h*s,b.y+fp[1]-.01])}}}catch(e){}return r}}}
// ---------- use ----------
L.prompt=function(po){if(po.k==='statue')return '<kbd>Space</kbd> Read the statue\'s inscription';if(po.k==='forge')return '<kbd>Space</kbd> Natural forge: smelt ore';return ''};
const LINES=['raised it when {e}','swore an oath here after {e}','mark their border with it since {e}','remember {e} by this stone'];
L.use=function(po){const m=G().me;
 if(po.k==='statue'){const t=T&&T.at(po.x,po.y);const r=SC.rng(h(7,'statue',po.seed|0));const ev=t?t.events[Math.floor(r()*t.events.length)]:null;
  const txt=t?`"${t.name} ${LINES[Math.floor(r()*LINES.length)].replace('{e}',ev.e)}." The runes are ${t.years-ev.y} years old.`:'The inscription has worn away.';if(t){const e=T.ext();e.known[t.i]=1}
  UI.log('The statue reads: '+txt,'good');if(SC.game.addXP&&!L._read?.[po.key]){L._read=L._read||{};L._read[po.key]=1;SC.game.addXP('inspect',3)}return}
 if(po.k==='forge'){let made=0;for(const it0 of m.inv.slice()){if(!it0||!/^ore\.\d+$/.test(it0.b))continue;const n=it0.b.split('.')[1];const ing='ing.'+n;if(!SC.ITEMS[ing])continue;
   while(T.countOf(it0.b)>=2&&T.countOf('mat.wood')>=1&&made<20){T.takeN(it0.b,2);T.takeN('mat.wood',1);SC.game.addItem(SC.mkItem(ing,{q:50}));made++}}
  UI.log(made?`The forge's heat takes the ore: ${made} ingot${made>1?'s':''} made.`:'You need 2 ore of one metal and 1 wood for each ingot.',made?'good':'bad');UI.refresh&&UI.refresh()}};
})();
