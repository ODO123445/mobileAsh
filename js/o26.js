// mAsh 0.26.3 — Ore below, holes above (GDD 25 Dec 2026, "Sound as a wayfinder"). Every minable node moves into the
// underground spaces (the dungeon strata already hold ore). Where a node stood, the surface keeps a small hole ringed
// by fungi found nowhere else, of a species matching the ore. Small ore-eating creatures go in and out of each hole
// and make their own sound, which you can follow. Send a Nisse down a hole (Space beside it) and it brings the ore
// back, as Warcraft's peons work a gold mine. Placeholders: the creatures are drawn as a glint at the hole's mouth and
// heard as the hole sound (Itens_15, 26 Dec 2026), louder as you near; a hole can be worked once every 10 minutes; the fungi aren't pickable yet.
(function(){
'use strict';
const SC=globalThis.SC;const O=SC.O26={};const G=()=>SC.G;
// 0.30.6: a worked hole rests 30 s (was 10 minutes) and shrinks to half its size while it rests. The rest times live on
// the world, so the host and its own player share them (other players see holes at full size: placeholder).
O.CD=30000;O.cd=W=>W._holeCD||(W._holeCD=new Map());O.resting=(W,po)=>((W._holeCD&&W._holeCD.get(po.key))||0)>Date.now();
O.fungus=t=>(SC.METALS[t]||{n:'Stone'}).n+'-ring cap';
O.critter=t=>(SC.METALS[t]||{n:'Stone'}).n+' gnawer';
{const Wp=SC.World.prototype;const og=Wp.genPois;Wp.genPois=function(c){const r=og.apply(this,arguments);try{const CH=SC.CH;if(!(SC.D26&&SC.D26.depth(c.cx*CH+CH/2)>0))for(const p of c.pois)if(p.k==='ore'){p.k='hole';p.solid=0}}catch(e){console.error(e)}return r}}
O.use=function(po){const g=G(),m=g.me;const nis=(m.pets||[]).some(p=>p&&SC.isNisse(p.def))&&(m.nisse||[]).length;
 if(!nis){UI().log(`A small hole, ringed by ${O.fungus(po.tier)}s. Something gnaws far below: ${O.critter(po.tier)}s, feeding on ${(SC.METALS[po.tier]||{}).n||'ore'}. The ore lies in the dark beneath; a Nisse could fetch it.`);return}
 SC.sfx&&SC.sfx('hole',{vol:.3,gap:300});SC.game.pushReq(['hole',po.x,po.y])};
const UI=()=>SC.UI;
// host: a Nisse goes down and comes back with ore after 15 s
{const H=SC.Host.prototype;const o=H.req;H.req=function(p,a){if(a[1]!=='hole')return o.call(this,p,a);const x=a[2]|0,y=a[3]|0;const po=this.w.poi(x,y);if(!po||po.k!=='hole'||!this.near(p,x,y,2))return;
 const CD=O.cd(this.w);const k=po.key;const t=Date.now();if((CD.get(k)||0)>t){this.msg(p.id,`Your Nisse peers down the hole and shakes its head: it was worked lately. (Ready in ${Math.ceil(((CD.get(k)||0)-t)/1000)} s.)`);return}
 // 0.30.24: send your nearest Nisse to this hole: it walks over, goes down (out of sight, the hole glowing) and comes back with ore for its pile
 let nz=null,bd=1e9;for(const e of this.mons.values()){if(e.owner!==p.id||!SC.isNisse(e.def)||!e.ns)continue;const d=Math.abs(e.x-x)+Math.abs(e.y-y);if(d<bd){bd=d;nz=e}}
 if(!nz){this.msg(p.id,'None of your Nisse is with you to send down.');return}
 const N=nz.ns;if(N.tgt&&N.tgt.k==='hole'&&N.tgt.key===k&&(N.st==='seek'||N.st==='work')){this.msg(p.id,`${nz.pn||nz.pname||'Your Nisse'} is already on its way down.`);return}
 N.tgt={k:'hole',x:po.x,y:po.y,key:k,tier:po.tier};N.st='seek';N.since=this.time;N.skip&&N.skip.delete&&N.skip.delete(k);this.fx(nz.x,nz.y,'!',2);
 this.msg(p.id,`${nz.pn||nz.pname||'Your Nisse'} heads for the hole.`)}}
// 0.30.3: Nisse at work go down holes by themselves, as peons work a gold mine: a hole off cooldown in range is
// preferred to a tree; the Nisse walks onto the hole, disappears inside for its usual gathering time, and climbs out
// with ore, which it hauls to a pile like any other load. Each hole rests for 30 seconds after.
{const H=SC.Host.prototype;
 const oF=H.nisseFind;H.nisseFind=function(m,o,claimed){const best=oF.apply(this,arguments);try{const r=SC.NISSE_RANGE,t=this.time,CD=O.cd(this.w),tn=Date.now();let h=null,hd=1e9;
  for(const po of this.w.nearbyPois(o.x,o.y,r)){if(po.k!=='hole'||(CD.get(po.key)||0)>tn||claimed(po.key)||(m.ns.skip.get(po.key)>t))continue;const d=Math.abs(po.x-m.x)+Math.abs(po.y-m.y);if(d<hd){hd=d;h=po}}
  if(h)return {k:'hole',x:h.x,y:h.y,key:h.key,tier:h.tier}}catch(e){}return best};
 const oS=H.nisseStep;H.nisseStep=function(m,o){const N=m.ns;const t=N&&N.tgt;const was=N&&N.st;const r=oS.apply(this,arguments);
  try{if(t&&t.k==='hole'&&was==='seek'&&N.st==='work'){m.x=t.x;m.y=t.y;m.inHole=1;this.fx(t.x,t.y,'⛏',2);this.send(m.owner,{msg:`${m.pn||m.pname||'Your Nisse'} squeezes down the hole, between the fungi.`})}
   if(m.inHole&&N.st!=='work'){m.inHole=0;this.fx(m.x,m.y,'♦',3)}}catch(e){}return r};
 const oH=H.nisseHarvest;H.nisseHarvest=function(t,m){if(t.k!=='hole')return oH.apply(this,arguments);O.cd(this.w).set(t.key,Date.now()+O.CD);const R=this.R;const n=1+Math.floor(R()*3);
  return [SC.mkItem('ore.'+t.tier,{k:n,q:Math.floor(R()*100)})]}}
// a Nisse down a hole isn't drawn; the hole glints while it's below
// the hole sound when one of your Nisse goes down or climbs out
{const inH=new Map();setInterval(()=>{try{const g=SC.G;if(!g||!g.inGame)return;for(const e of g.mons.values()){if(!e.owner||!SC.isNisse(e.def))continue;const p=g.world.poi(e.tx,e.ty);const h=!!(p&&p.k==='hole');
 if(inH.has(e.id)&&inH.get(e.id)!==h){const d=Math.hypot(e.tx-g.me.x,e.ty-g.me.y);if(d<20)SC.sfx&&SC.sfx('hole',{vol:Math.max(.06,.3*(1-d/20)),gap:400})}inH.set(e.id,h)}}catch(err){}},300)}
// sound: the nearest hole's creatures gnaw, louder as you near
setInterval(()=>{try{const g=G();if(!g||!g.inGame||g.inside||(SC.D26&&SC.D26.under()))return;const m=g.me;let best=null,bd=17;
 for(const po of g.world.nearbyPois(m.x,m.y,16))if(po.k==='hole'){const d=Math.hypot(po.x-m.x,po.y-m.y);if(d<bd){bd=d;best=po}}
 if(!best)return;SC.sfx&&SC.sfx('hole',{vol:Math.max(.02,.15*(1-bd/17)),gap:4000});
 if(!O._told||O._told!==best.key){O._told=best.key;if(bd>3){const a=Math.atan2(best.y-m.y,best.x-m.x);const dir=['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(a/(Math.PI/4))%8)+8)%8];UI().log(`You hear gnawing to the ${dir}: ${O.critter(best.tier)}s at a hole.`)}}}catch(e){}},1500);
})();
