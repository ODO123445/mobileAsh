// mAsh 0.26.3 — Ore below, holes above (GDD 25 Dec 2026, "Sound as a wayfinder"). Every minable node moves into the
// underground spaces (the dungeon strata already hold ore). Where a node stood, the surface keeps a small hole ringed
// by fungi found nowhere else, of a species matching the ore. Small ore-eating creatures go in and out of each hole
// and make their own sound, which you can follow. Send a Nisse down a hole (Space beside it) and it brings the ore
// back, as Warcraft's peons work a gold mine. Placeholders: the creatures are drawn as a glint at the hole's mouth and
// heard as soft gnawing, louder as you near; a hole can be worked once every 10 minutes; the fungi aren't pickable yet.
(function(){
'use strict';
const SC=globalThis.SC;const O=SC.O26={};const G=()=>SC.G;
O.fungus=t=>(SC.METALS[t]||{n:'Stone'}).n+'-ring cap';
O.critter=t=>(SC.METALS[t]||{n:'Stone'}).n+' gnawer';
{const Wp=SC.World.prototype;const og=Wp.genPois;Wp.genPois=function(c){const r=og.apply(this,arguments);try{const CH=SC.CH;if(!(SC.D26&&SC.D26.depth(c.cx*CH+CH/2)>0))for(const p of c.pois)if(p.k==='ore'){p.k='hole';p.solid=0}}catch(e){console.error(e)}return r}}
O.use=function(po){const g=G(),m=g.me;const nis=(m.pets||[]).some(p=>p&&SC.isNisse(p.def))&&(m.nisse||[]).length;
 if(!nis){UI().log(`A small hole, ringed by ${O.fungus(po.tier)}s. Something gnaws far below: ${O.critter(po.tier)}s, feeding on ${(SC.METALS[po.tier]||{}).n||'ore'}. The ore lies in the dark beneath; a Nisse could fetch it.`);return}
 SC.game.pushReq(['hole',po.x,po.y])};
const UI=()=>SC.UI;
// host: a Nisse goes down and comes back with ore after 15 s
{const H=SC.Host.prototype;const o=H.req;H.req=function(p,a){if(a[1]!=='hole')return o.call(this,p,a);const x=a[2]|0,y=a[3]|0;const po=this.w.poi(x,y);if(!po||po.k!=='hole'||!this.near(p,x,y,2))return;
 this._holes=this._holes||new Map();const k=po.key;const t=this.time;if((this._holes.get(k)||0)>t){this.msg(p.id,'Your Nisse peers down the hole and shakes its head: it was worked lately. (Again in a few minutes.)');return}
 this._holes.set(k,t+600000);this.msg(p.id,'Your Nisse squeezes down the hole, between the fungi.');const self=this;
 setTimeout(()=>{try{const R=self.R;const n=1+Math.floor(R()*3);self.send(p.id,{it:[SC.pack(SC.mkItem('ore.'+po.tier,{k:n,q:Math.floor(R()*100)}))],msg:`Your Nisse climbs out, dusty, with ${n} ${(SC.METALS[po.tier]||{}).n||''} ore.`})}catch(e){}},15000)}}
// sound: the nearest hole's creatures gnaw, louder as you near
setInterval(()=>{try{const g=G();if(!g||!g.inGame||g.inside||(SC.D26&&SC.D26.under()))return;const m=g.me;let best=null,bd=17;
 for(const po of g.world.nearbyPois(m.x,m.y,16))if(po.k==='hole'){const d=Math.hypot(po.x-m.x,po.y-m.y);if(d<bd){bd=d;best=po}}
 if(!best)return;SC.sfx&&SC.sfx('mine',{vol:Math.max(.04,.35*(1-bd/17)),gap:900});
 if(!O._told||O._told!==best.key){O._told=best.key;if(bd>3){const a=Math.atan2(best.y-m.y,best.x-m.x);const dir=['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(a/(Math.PI/4))%8)+8)%8];UI().log(`You hear gnawing to the ${dir}: ${O.critter(best.tier)}s at a hole.`)}}}catch(e){}},1500);
})();
