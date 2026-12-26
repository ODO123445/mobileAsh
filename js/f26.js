// mAsh 0.26.3 — Fungi, prepared and spoiling food, fungal hover-crafting (GDD 24 Dec 2026).
// - About a third of fungi harm (Poisoned and Sick), a third heal, and a third are food; about two thirds of the food
//   fungi are condition foods: eaten like food, they give a condition and never change Health, Stamina or Mana.
// - Some fungi are safe only once prepared: use them beside a fire (within 2 tiles) to boil them twice, then eat.
// - Some spoil: they melt within a game day of being picked (the Shaggy ink cap's way). Bread left for three game days
//   grows Blue mould.
// - Hover-crafting: hold a fungus over bread or mead. A harmful fungus spoils it into a poisonous version; any other
//   makes a fungal culture (wild yeast ferments the mead, a starter sours the bread), which gives a condition.
// Placeholders: which species does what is seeded from its id until the Ash fungi proposals sheet has verdicts (that
// sheet's names aren't in mAsh); Botanist identification shows the role; prepared, spoiled and cultured states reset
// when the game reloads (the save format doesn't carry them yet).
(function(){
'use strict';
const SC=globalThis.SC;const F=SC.F26={};const G=()=>SC.G;const UI=()=>SC.UI;
const h=s=>{let x=2166136261;for(const c of String(s))x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return x};
F.isFungus=it=>{const B=it&&SC.ITEMS[it.b];return !!(B&&B.cat==='flora'&&B.icon==='mushroom')};
F.role=b=>{const v=h(b);const r=v%3;return r===0?'harm':r===1?'heal':((v>>>4)%3<2?'cond':'food')};
F.needsPrep=b=>{const v=h(b+'p');return F.role(b)!=='harm'&&v%5===0};
F.spoils=b=>h(b+'s')%4===1;
Object.assign(SC.CONDITIONS,{
 sick:{n:'Sick',look:'Grey and sweating',react:'People keep their distance',at:'Vigour',v:-2,days:.2,good:0,g:'🤢'},
 sporesight:{n:'Spore-sight',look:'Wide, dark pupils',react:'Seers nod knowingly',at:'Wits',v:1,days:.25,good:1,g:'🍄'},
 rootfoot:{n:'Root-footed',look:'Earth under your nails',react:'Farmers take you for one of theirs',at:'Vigour',v:1,days:.25,good:1,g:'🍄'},
 capdance:{n:'Cap-dancer',look:'A loose, easy stride',react:'Children copy your walk',at:'Grace',v:1,days:.25,good:1,g:'🍄'},
 mycelial:{n:'Mycelial strength',look:'Fine white threads at your wrists',react:'Smiths eye your grip',at:'Might',v:1,days:.25,good:1,g:'🍄'},
 fermented:{n:'Warmed by mead',look:'Rosy cheeks',react:'Skalds raise a cup to you',at:'Grace',v:1,days:.3,good:1,g:'🍯'}});
const CONDF=['sporesight','rootfoot','capdance','mycelial'];
const nearFire=m=>{for(const po of G().world.nearbyPois(m.x,m.y,2))if(po.k==='fire')return true;return false};
// names and stacking
{const o=SC.dispName;SC.dispName=function(it,sk){const n=o.apply(this,arguments);if(!it)return n;
 if(it.sp)return (it.b==='misc.bread'?'Mouldy ':'Spoiled ')+n;if(it.fu==='poison')return 'Spoiled '+n;if(it.fu==='cult')return it.b==='misc.mead'?'Wild-yeast mead':it.b==='misc.bread'?'Sourdough':'Cultured '+n;if(it.pr)return 'Boiled '+n;return n}}
{const o=SC.canStack;if(o)SC.canStack=function(a,b){return o.apply(this,arguments)&&!!a.sp===!!b.sp&&(a.fu||'')===(b.fu||'')&&!!a.pr===!!b.pr}}
// spoiling: checked every few seconds against when the stack came into the bag
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!g.me)return;const day=SC.GAMEDAY||864e5;const t=Date.now();
 for(const it of g.me.inv){if(!it||it.sp||!it.at)continue;if(F.isFungus(it)&&F.spoils(it.b)&&t-it.at>day){it.sp=1;UI().log(`Your ${SC.dispName(it,g.me.sk).replace('Spoiled ','')} has melted into black ink. It is spoiled.`,'bad')}
  else if(it.b==='misc.bread'&&!it.fu&&t-it.at>3*day){it.sp=1;UI().log('Blue mould has grown on your bread.','bad')}}}catch(e){}},5000);
function eatOne(it){const m=G().me;it.k--;if(it.k<=0){const i=m.inv.indexOf(it);if(i>=0)m.inv[i]=null}UI().refresh&&UI().refresh()}
function sick(m,why){SC.condGive(m,'sick');SC.ailAdd(m,'poison',8,'food');UI().log(why+' You are Sick and Poisoned.','bad')}
const wrapUse=()=>{const g=SC.game;if(!g||!g.use){setTimeout(wrapUse,200);return}if(g.use._f26)return;const o=g.use;g.use=function(s){const it=g.itemAt(s);if(!it||s.c==='eq'||s.c==='chest')return o.apply(this,arguments);const m=G().me;
 if(it.sp){eatOne(it);sick(m,'You eat it anyway. It tastes of rot.');return}
 if(it.fu==='poison'){eatOne(it);sick(m,'The fungus has turned it.');return}
 if(it.fu==='cult'){eatOne(it);if(it.b==='misc.mead'){m.mp=Math.min(m.mmp,m.mp+14);SC.Thirst&&SC.Thirst.lift(m,'mead')}else m.hp=Math.min(m.mhp,m.hp+10);SC.condGive(m,'fermented');UI().log(it.b==='misc.mead'?'The wild-yeast mead is strong and warming. +14 magic':'The sourdough is sharp and filling. +10 health','good');return}
 if(!F.isFungus(it))return o.apply(this,arguments);
 const role=F.role(it.b);const nm=SC.dispName(it,m.sk);
 if(F.needsPrep(it.b)&&!it.pr){if(nearFire(m)){it.pr=1;UI().log(`You boil the ${nm} twice over the fire, pouring off the water. Now it is safe.`,'good');return}
  eatOne(it);sick(m,`The ${nm} needed cooking: raw, it turns your stomach.`);return}
 eatOne(it);
 if(role==='harm'){sick(m,`The ${nm} was poisonous.`);return}
 if(role==='heal'){const n=Math.max(1,Math.round(m.mhp*.15));m.hp=Math.min(m.mhp,m.hp+n);UI().log(`The ${nm} soothes you. +${n} health`,'good');return}
 if(role==='food'){m.hp=Math.min(m.mhp,m.hp+3);if(m.st!=null)m.st=Math.min(m.mst||m.st+20,m.st+20);UI().log(`You eat the ${nm}. Plain, earthy food.`,'good');return}
 const c=CONDF[h(it.b+'c')%CONDF.length];SC.condGive(m,c);UI().log(`You eat the ${nm}: ${SC.CONDITIONS[c].n}.`,'good')};g.use._f26=1};wrapUse();
// hover-crafting: a fungus over bread or mead
{const o=SC.combine;SC.combine=function(a,b,sk,who){const r=o.apply(this,arguments);if(r)return r;if(!a||!b)return r;
 const [fu,fd]=F.isFungus(a)&&(b.b==='misc.bread'||b.b==='misc.mead')?[a,b]:F.isFungus(b)&&(a.b==='misc.bread'||a.b==='misc.mead')?[b,a]:[null,null];if(!fu||fd.fu||fd.sp)return r;
 const bad=F.role(fu.b)==='harm'||fu.sp;return {kind:'cauldron',useB:true,skill:'botanist',xp:3,make:()=>{const x=SC.clone(fd);x.k=1;x.fu=bad?'poison':'cult';return x}}}}
// what Botanist identification adds to a fungus's tooltip
{const o=UI().statsHTML;if(o)UI().statsHTML=function(it,full){let s=o.apply(this,arguments);try{if(F.isFungus(it)&&SC.known(it,G().me.sk)>0){const r=F.role(it.b);
 s+=`<div class="dim">${{harm:'Harmful: poisons whoever eats it',heal:'Healing',food:'Food',cond:'Condition food: gives a condition, never Health'}[r]}${F.needsPrep(it.b)?' · safe only boiled (use it by a fire)':''}${F.spoils(it.b)?' · spoils within a day':''}</div>`}}catch(e){}return s}}
})();
