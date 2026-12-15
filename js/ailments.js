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
 soaked:{n:'Soaked',s:6,soak:.25,img:'s_ice_nova',g:'💧',col:'#5ab0d0'},
 // 0.21.8 (decided 5 Dec 2026): Spirit's Charmed, Iron's Rusted, Chthonic's Diseased
 charm:{n:'Charmed',s:3,img:'s_curse',g:'♥',col:'#ff9ad0'},
 rust:{n:'Rusted',s:8,armK:.25,img:'s_melee_aoe',g:'⛓',col:'#b8784a'},
 disease:{n:'Diseased',s:60,mhpK:.15,img:'s_curse',g:'☣',col:'#a0b060'}};
// which creatures charm (spirits and fey) and which carry disease (undead and rot)
SC.isCharmer=D=>!!D&&(D.s==='wisp'||/Charm|Alf|Nisse|Huldr|Fey/i.test(D.n||''));
SC.isRotter=D=>!!D&&(D.s==='blob'||/V\u00e6ttr|Vaettr|Draug|Wight|Spore|Slime|Mould|Ghoul|Lurker|Barrow/i.test(D.n||''));
// realm (index in SC.ELEMENTS) → the ailment its hits can leave: Spirit, Light, Storm, Fire, Earth, Frost, Water, Iron, Chthonic
SC.AIL_BY_EL={0:'afraid',1:'blind',2:'stun',3:'burning',4:'slow',5:'chill',6:'soaked',7:'bleed',8:'poison'};
SC.AIL_CHANCE=.11;   // the most it can be: the chance scales with how much health you've lost (0.11.7)
const now=()=>Date.now();
SC.ailResist=m=>(SC.bootAilRes?SC.bootAilRes(m):0);
SC.ailAdd=function(m,k,sec,src){if(k==='slow'&&SC.ailHas(m,'slow'))k='petrify';   // Earth: a second hit while Slowed petrifies
 const A=SC.AILMENTS[k];if(!A||!m)return;m.ails=m.ails||[];const dur=(sec||A.s)*1000*(1-SC.ailResist(m));const t=now();
 const cur=m.ails.find(a=>a.k===k);if(cur){cur.until=Math.max(cur.until,t+dur);if(src!=null)cur.src=src;return}
 m.ails.push({k,until:t+dur,next:t+1000,src:src==null?null:src});if((A.armK||A.mhpK)&&SC.game&&SC.game.recompute)SC.game.recompute();if(SC.UI&&SC.UI.log)SC.UI.log(`You are ${A.n.toLowerCase()}${SC.ailResist(m)?' (your treads shorten it)':''}.`,'bad')};
// called when a creature hits you: roll an ailment from the biome's realm; armed folk (humanoids) cut, so theirs is Iron's Bleeding
SC.ailOnHit=function(G,def,mo){const m=G.me;const ch=SC.AIL_CHANCE*SC.clamp(1-m.hp/m.mhp,0,1);if(!G.world||G.inside||Math.random()>=ch)return;const b=SC.BIOMES[G.world.biome(m.x,m.y)];if(!b)return;
 const D=def!=null&&SC.monDef?SC.monDef(def):null;if(D&&D.s==='hum'&&!D.dragon){SC.ailAdd(m,'bleed');return}
 const el=SC.realmAt?SC.realmAt(G,m.x,m.y):b.el;if(el<0)return;let k=SC.AIL_BY_EL[el];
 if(el===0&&SC.isCharmer(D))k='charm';else if(el===7)k='rust';else if(el===8&&SC.isRotter(D))k='disease';
 if(k)SC.ailAdd(m,k,null,k==='charm'&&mo?mo.id:null)};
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
// 0.23.1: a spot's realm in a two-realm biome. The main realm leads toward the cell's middle, the minor toward its edges, and the main
// one wins more often overall (about 85% at the middle, 40% at the edge). Seeded by tile, so everyone gets the same answer.
SC.realmAt=(G,x,y)=>{const W=G.world;const b=W&&SC.BIOMES[W.biome(x,y)];if(!b)return -1;if(b.el2==null)return b.el;
 let c=.5;try{const ci=W.gen&&W.gen.cellAt?W.gen.cellAt(x,y):null;if(ci)c=SC.clamp(ci.dist/.6,0,1)}catch(e){}
 return SC.h2(x,y,977)<.85-.45*c?b.el:b.el2};
SC.realmDmg=function(G,dmg,el,mo){if(el==null||el<0||!mo)return {dmg};const cr=SC.realmOf(G,mo.tx,mo.ty);if(cr===el)return {dmg:0,immune:true};
 if(el===1){const day=SC.game&&SC.game.dayK?SC.game.dayK():1;const cover=SC.Canopy?SC.Canopy.layersAt(G.me.x,G.me.y):0;let k=(.5+.5*day)*(1-cover*.06);if(cr===8)k*=1.5;return {dmg:dmg*k}}
 return {dmg}};
// once a frame: damage ticks and expiry. hurt(n,{nobleed}) is main.js's
SC.ailTick=function(G,hurt){const m=G.me;if(!m.ails||!m.ails.length)return;const t=now();
 for(const a of m.ails){const A=SC.AILMENTS[a.k];while(A.dps&&t>=a.next&&a.next<=a.until){a.next+=1000;if(m.hp>0&&!G.inside)hurt(Math.max(1,Math.round(m.mhp*A.dps)),{nobleed:true,col:A.col,ail:1})}}
 const had=m.ails.some(a=>(SC.AILMENTS[a.k].armK||SC.AILMENTS[a.k].mhpK)&&a.until<=t);m.ails=m.ails.filter(a=>a.until>t);if(had&&SC.game&&SC.game.recompute)SC.game.recompute()};
SC.ailSlowK=m=>{let k=1;for(const a of m.ails||[]){const A=SC.AILMENTS[a.k];if(A.slow&&a.until>now())k=Math.min(k,1-A.slow)}return k};
// ---------- 0.21.8: Charmed, Rusted, Diseased hooks ----------
SC.ailCharmBlocks=(m,id)=>!!(m&&m.ails&&m.ails.some(a=>a.k==='charm'&&a.src===id&&a.until>now()));
SC.ailDerive=function(D,m){if(SC.ailHas(m,'rust'))D.arm=Math.floor((D.arm|0)*(1-SC.AILMENTS.rust.armK))};
SC.ailMhpK=m=>SC.ailHas(m,'disease')?1-SC.AILMENTS.disease.mhpK:1;
SC.ailCure=function(m,k){if(!m||!m.ails)return false;const n=m.ails.length;m.ails=m.ails.filter(a=>a.k!==k);if(m.ails.length!==n){if(SC.game&&SC.game.recompute)SC.game.recompute();return true}return false};
// Diseased spreads: a party member within 3 m who is Diseased has a 10% chance a second to pass it on
let lastSpread=0;SC.ailSpread=function(G){const t=now();if(t-lastSpread<1000)return;lastSpread=t;const m=G.me;if(!m||G.inside||SC.ailHas(m,'disease'))return;
 for(const [,p] of G.peers||[]){const pr=p.presence||{};if(!pr.dz||pr.in)continue;if(Math.hypot((pr.x|0)-m.x,(pr.y|0)-m.y)<=SC.T('dis.range')&&Math.random()<SC.T('dis.spread')){SC.ailAdd(m,'disease');if(SC.UI)SC.UI.log(`You caught ${pr.n||'someone'}'s sickness.`,'bad');return}}};

// ---------- resistances (GDD Magic: Might and Magic-style rolls) ----------
// gear first (decided 5 Dec 2026): worn armour, shields, cloaks and trinkets add resistance from their
// set gem (10 to its realm; a diamond 4 to every realm), their metal (Iron resistance 2 per metal tier)
// and a crafted piece's elements (their strength, as crafted)
SC.GEMREALM={ruby:3,sapphire:6,emerald:4,amethyst:0,topaz:2,onyx:8,garnet:7,opal:0,jade:4,moonstone:5,sunstone:1,bloodstone:7,aquamarine:6,obsidian:3,pearl:6};
const RESSLOTS=['head','body','legs','hands','feet','shield','cloak','trinket'];
SC.itemRes=function(it){const r=new Array(9).fill(0);if(!it)return r;const B=SC.ITEMS[it.b]||{};
 for(const gg of [it.g,it.g2]){if(!gg)continue;const k=String(gg).replace(/^gem\./,'');if(k==='diamond')for(let i=0;i<9;i++)r[i]+=4;else if(SC.GEMREALM[k]!=null)r[SC.GEMREALM[k]]+=10}
 if(B.cat==='armor'&&it.m&&!it.x)r[7]+=2*it.m;
 if(it.x&&Array.isArray(it.x.el))for(const [e,v] of it.x.el)if(e>=0&&e<9)r[e]+=Math.max(0,Math.round(+v||0));
 return r};
SC.gearRes=function(m){const r=new Array(9).fill(0);for(const sl of RESSLOTS){const it=m&&m.eq&&m.eq[sl];if(!it)continue;const a=SC.itemRes(it);for(let i=0;i<9;i++)r[i]+=a[i]}return r};
// realm damage is halved up to four times; each halving succeeds at 1 − 30/(30 + resistance + fortune)
SC.resistRoll=function(dmg,res,fortune){const K=SC.T('res.k');const p=1-K/(K+Math.max(0,res)+Math.max(0,fortune|0));let n=0;for(let i=0;i<SC.T('res.halve');i++){if(Math.random()<p){dmg/=2;n++}else break}return {dmg,halved:n,p}};
// a creature's hit on you: until creatures carry their own damage split, half of a beast's blow is its realm (its biome's),
// armed folk hit with plain steel, and dragons are all realm. A hit you halved at least once leaves no ailment.
SC.resistHit=function(G,dmg,def){const m=G.me;const D=def!=null&&SC.monDef?SC.monDef(def):null;if(!G.world||G.inside)return {dmg,halved:0};
 if(D&&D.s==='hum'&&!D.dragon)return {dmg,halved:0};const el=SC.realmOf(G,m.x,m.y);if(el<0)return {dmg,halved:0};
 const share=D&&D.dragon?1:SC.T('res.share');const res=(G.derived&&G.derived.res?G.derived.res[el]:0)|0;const r=SC.resistRoll(dmg*share,res,G.derived?G.derived.find:0);
 if(r.halved&&SC.game&&SC.game.float)SC.game.float(m.x,m.y,r.halved>1?'resisted ×'+r.halved:'resisted',SC.ELCOL[el]);
 return {dmg:dmg*(1-share)+r.dmg,halved:r.halved,el}};

// ---------- realm ranks (GDD Magic: Wizardry is the ceiling) ----------
// each realm ranks 1–5 by casting spells of that realm; a rank can be at most half your Wizardry level, rounded up
SC.RANKXP=[0,0,10,30,70,150];
SC.realmRanks=m=>{if(!m.rr||!Array.isArray(m.rr.r)){m.rr={r:new Array(9).fill(1),x:new Array(9).fill(0)}}return m.rr};
SC.realmCap=m=>Math.max(1,Math.ceil(SC.skLv(m.sk[SC.SKI.wizardry]|0)/2));
SC.realmRank=(m,el)=>el>=0&&el<9?Math.min(SC.realmRanks(m).r[el]|0||1,5):1;
SC.realmUse=function(m,el){if(el==null||el<0||el>8)return;const R=SC.realmRanks(m);R.x[el]=(R.x[el]|0)+1;const cap=Math.min(5,SC.realmCap(m));
 while(R.r[el]<5&&R.x[el]>=SC.RANKXP[R.r[el]+1]){if(R.r[el]>=cap){if(!R.capNote||R.capNote[el]!==R.r[el]){R.capNote=R.capNote||{};R.capNote[el]=R.r[el];if(SC.UI)SC.UI.log(`${SC.ELEMENTS[el]} is ready for rank ${R.r[el]+1}, but your Wizardry holds it at ${R.r[el]}.`,'bad')}break}
  R.r[el]++;if(SC.UI)SC.UI.log(`${SC.ELEMENTS[el]} rises to rank ${R.r[el]}.`,'xp')}};
// a realm's spell power and its chance to leave the realm's ailment on a creature
SC.realmPowK=(m,el)=>1+SC.T('rank.pow')*(SC.realmRank(m,el)-1);
SC.realmAilChance=(m,el)=>SC.T('ail.base')+SC.T('ail.rank')*(SC.realmRank(m,el)-1);
// tuned durations and strengths (Settings → Tuning → Combat and realms)
if(SC.Tune)SC.Tune.onChange(()=>{const A=SC.AILMENTS;A.charm.s=SC.T('charm.s');A.rust.s=SC.T('rust.s');A.rust.armK=SC.T('rust.arm');A.disease.s=SC.T('dis.s');A.disease.mhpK=SC.T('dis.mhp')});
// what a realm's Bolt or Nova can leave on a creature (Iron cuts, Chthonic poisons)
SC.MON_AIL_BY_EL={0:'afraid',1:'blind',2:'stun',3:'burning',4:'slow',5:'chill',6:'soaked',7:'bleed',8:'poison'};
})();
