// mAsh — lingering ailments (0.11.6). A creature's hit sometimes leaves one (up to 11%, more likely the lower your health), by the element of the biome
// you're fighting in; lava leaves Burning. They tick once a second and show as red-bordered conditions.
// Barkwarden Treads (boots.js) halve how long they last.
(function(){
'use strict';
const SC=globalThis.SC;
// k → name, seconds, damage per second as a share of max health, slow (share of speed lost), painted icon, glyph, colour
SC.AILMENTS={
 burning:{n:'Burning',s:4,dps:.02,img:'s_fire',g:'🔥',col:'#ff8a30'},
 poison:{n:'Poisoned',s:6,dps:.015,img:'s_curse',g:'☠',col:'#8ad050'},
 chill:{n:'Chilled',s:4,slow:.3,img:'s_ice_shards',g:'❄',col:'#8ac8ff'},
 bleed:{n:'Bleeding',s:5,dps:.02,img:'s_life_drain',g:'🩸',col:'#e04848'},
 // 0.21.5: one per realm (GDD defaults): Spirit Afraid, Light Blinded, Storm Stunned, Earth Slowed then Petrified, Water Soaked
 afraid:{n:'Afraid',s:4,weak:.3,img:'s_curse',g:'😨',col:'#b48cff'},
 blind:{n:'Blinded',s:4,miss:.25,img:'c_mage',g:'✷',col:'#ffe58a'},
 stun:{n:'Stunned',s:1,root:1,img:'s_lightning_strike',g:'⚡',col:'#d8ccff'},
 slow:{n:'Slowed',s:4,slow:.2,img:'s_melee_aoe',g:'⛰',col:'#a89a88'},
 petrify:{n:'Petrified',s:1.5,root:1,img:'s_melee_aoe',g:'🗿',col:'#8a8478'},
 soaked:{n:'Soaked',s:6,soak:.25,img:'s_ice_nova',g:'💧',col:'#5ab0d0'}};
// realm (index in SC.ELEMENTS) → the ailment its hits can leave: Spirit, Light, Storm, Fire, Earth, Frost, Water, Iron, Chthonic
SC.AIL_BY_EL={0:'afraid',1:'blind',2:'stun',3:'burning',4:'slow',5:'chill',6:'soaked',7:'bleed',8:'poison'};
SC.AIL_CHANCE=.11;   // the most it can be: the chance scales with how much health you've lost (0.11.7)
const now=()=>Date.now();
SC.ailResist=m=>(SC.bootAilRes?SC.bootAilRes(m):0);
SC.ailAdd=function(m,k,sec){if(k==='slow'&&SC.ailHas(m,'slow'))k='petrify';   // Earth: a second hit while Slowed petrifies
 const A=SC.AILMENTS[k];if(!A||!m)return;m.ails=m.ails||[];const dur=(sec||A.s)*1000*(1-SC.ailResist(m));const t=now();
 const cur=m.ails.find(a=>a.k===k);if(cur){cur.until=Math.max(cur.until,t+dur);return}
 m.ails.push({k,until:t+dur,next:t+1000});if(SC.UI&&SC.UI.log)SC.UI.log(`You are ${A.n.toLowerCase()}${SC.ailResist(m)?' (your treads shorten it)':''}.`,'bad')};
// called when a creature hits you: roll an ailment from the biome's realm; armed folk (humanoids) cut, so theirs is Iron's Bleeding
SC.ailOnHit=function(G,def){const m=G.me;const ch=SC.AIL_CHANCE*SC.clamp(1-m.hp/m.mhp,0,1);if(!G.world||G.inside||Math.random()>=ch)return;const b=SC.BIOMES[G.world.biome(m.x,m.y)];if(!b)return;
 const D=def!=null&&SC.monDef?SC.monDef(def):null;if(D&&D.s==='hum'&&!D.dragon){SC.ailAdd(m,'bleed');return}
 const el=(b.hybrid&&Math.random()<.5)?b.el2:b.el;const k=SC.AIL_BY_EL[el];if(k)SC.ailAdd(m,k)};
SC.ailHas=(m,k)=>!!(m&&m.ails&&m.ails.some(a=>a.k===k&&a.until>now()));
const ailMax=(m,f)=>{let v=0;for(const a of (m&&m.ails)||[]){const A=SC.AILMENTS[a.k];if(A[f]&&a.until>now())v=Math.max(v,A[f])}return v};
SC.ailRooted=m=>ailMax(m,'root')>0;        // Stunned or Petrified: can't move
SC.ailAtkK=m=>1-ailMax(m,'weak');          // Afraid: your blows land softer
SC.ailMiss=m=>ailMax(m,'miss');            // Blinded: a chance to miss
// Water's Soaked: Storm and Frost hit harder (the biome's realm stands in for the creature's)
SC.ailTakenK=(m,G)=>{const s=ailMax(m,'soak');if(!s||!G.world)return 1;const b=SC.BIOMES[G.world.biome(m.x,m.y)];return b&&(b.el===2||b.el===5||b.el2===2||b.el2===5)?1+s:1};
// ---------- saves from before the nine realms (0.21.5) ----------
// element indices on items and spells move to the realm of the biome that carried them (SC.EL_OLD2NEW)
const o2n=i=>i>=0&&i<SC.EL_OLD2NEW.length?SC.EL_OLD2NEW[i]:i;
SC.migrateItem=function(it){if(!it)return it;if(Array.isArray(it.e))it.e=it.e.map(o2n);const x=it.x;if(x&&typeof x==='object'){
 if(Array.isArray(x.el)){const acc={};for(const [e,v] of x.el){const n=o2n(e);acc[n]=(acc[n]||0)+v}x.el=Object.keys(acc).map(k=>[+k,acc[k]])}
 if(Array.isArray(x.en))for(const e of x.en)if(e&&e.el!=null&&e.el>=0)e.el=o2n(e.el);
 if(Array.isArray(x.c))x.c=x.c.map(a=>{const n=a?SC.unpack(a):null;if(!n)return a;SC.migrateItem(n);return SC.pack(n)})}return it};
SC.migrateRealms=function(m){for(const it of m.inv||[])SC.migrateItem(it);for(const k in m.eq||{})SC.migrateItem(m.eq[k]);for(const it of m.over||[])SC.migrateItem(it);for(const k in m.comp||{})SC.migrateItem(m.comp[k]);
 for(const sp of m.spells||[])if(Array.isArray(sp.el))sp.el=sp.el.map(v=>v>=0?o2n(v):v)};
// ---------- realms in spells (GDD Magic and damage) ----------
// a creature of a realm shrugs that realm off; Light is full under open sky by day, weaker under canopy and at night, and bites Chthonic creatures harder
SC.realmOf=(G,x,y)=>{const b=G.world&&SC.BIOMES[G.world.biome(x,y)];return b?b.el:-1};
SC.realmDmg=function(G,dmg,el,mo){if(el==null||el<0||!mo)return {dmg};const cr=SC.realmOf(G,mo.tx,mo.ty);if(cr===el)return {dmg:0,immune:true};
 if(el===1){const day=SC.game&&SC.game.dayK?SC.game.dayK():1;const cover=SC.Canopy?SC.Canopy.layersAt(G.me.x,G.me.y):0;let k=(.5+.5*day)*(1-cover*.06);if(cr===8)k*=1.5;return {dmg:dmg*k}}
 return {dmg}};
// once a frame: damage ticks and expiry. hurt(n,{nobleed}) is main.js's
SC.ailTick=function(G,hurt){const m=G.me;if(!m.ails||!m.ails.length)return;const t=now();
 for(const a of m.ails){const A=SC.AILMENTS[a.k];while(A.dps&&t>=a.next&&a.next<=a.until){a.next+=1000;if(m.hp>0&&!G.inside)hurt(Math.max(1,Math.round(m.mhp*A.dps)),{nobleed:true,col:A.col,ail:1})}}
 m.ails=m.ails.filter(a=>a.until>t)};
SC.ailSlowK=m=>{let k=1;for(const a of m.ails||[]){const A=SC.AILMENTS[a.k];if(A.slow&&a.until>now())k=Math.min(k,1-A.slow)}return k};
})();
