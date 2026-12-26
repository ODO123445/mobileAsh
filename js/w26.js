// mAsh 0.26.3 — Living world: time as an input (GDD 24 Dec 2026). The world is a function of seed, position and the
// clock; nothing here is saved, so every client works out the same world for the same moment.
// - Seasons follow the real calendar (northern hemisphere, from UTC). The swing grows with distance from the Trunk:
//   in winter the frost line moves inward (outer rings count as Frost places, all day beyond ring 20, at night from
//   ring 12), and deep winter is mildest near the Trunk.
// - Vegetation grows each month: each third of the roster by height scales within its own range (smallest third
//   0.5–1.3×, middle 0.5–1.5×, tallest 0.8–1.8×), from the bottom in January to the top in December; Ragnarök resets it.
//   In mAsh: flowers and grass are the smallest third, bushes the middle, trees the tallest (Settings → Tuning → World);
//   each range is divided by its midpoint, so mAsh's painted sizes are the mid-year size (December trees ≈1.38×).
// - Eras change each quarter: each tradition's settlement has a condition for the era; most vendors add up to +50% to
//   prices as it worsens. Altruistic traditions (guest-right or the commons weighted 2 or more) charge nothing extra:
//   wanderers aid them instead, so their condition recovers faster.
// - Ragnarök once a real year: it builds from 10 Dec, peaks at the turn of the year and has eased by 15 Jan. In mAsh:
//   cold comes on up to 50% faster and settlements strain (worse condition) as it peaks.
// Not in mAsh yet: liquids freezing, flowering and shedding, herd migration, day length, Void creep, settlements
// growing or shrinking, chronology events, members ageing, population cycles.
(function(){
'use strict';
const SC=globalThis.SC;const W=SC.W26={};
const DAY=864e5;
W.now=()=>new Date(SC.Console&&SC.Console.dateK?Date.now()+SC.Console.dateK:Date.now());
W.doy=d=>{d=d||W.now();return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,1))/DAY)};
W.season=function(){const d=W.now(),m=d.getUTCMonth();return ['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'][m]};
// winterness: 1 in mid-January, 0 in mid-July
W.winter=()=>(Math.cos(2*Math.PI*(W.doy()-15)/365)+1)/2;
W.ragnarok=function(){const d=W.now();const y=d.getUTCFullYear(),t=d.getTime();
 const peak=d.getUTCMonth()===0?Date.UTC(y,0,1):Date.UTC(y+1,0,1);const st=peak-22*DAY,en=peak+14*DAY;
 if(t<st||t>en)return 0;return t<=peak?(t-st)/(peak-st):1-(t-peak)/(en-peak)};
W.wintry=function(x,y){const w=W.winter()+W.ragnarok()*.2;if(w<.75)return false;const ring=SC.ringAt(x,y);const B=SC.BIOMES[SC.G.world.biome(x,y)]||{};if(B.el===3)return false;
 const night=SC.game&&SC.game.dayK?SC.game.dayK()<.35:false;return ring>=20||(night&&ring>=12)};
// monthly flora scale: k is 't' (trees, tallest third), 'b' (bushes, middle third), 'f' (flowers and grass, smallest third)
const RANGE={t:[.8,1.8],b:[.5,1.5],f:[.5,1.3]};
W.florK=function(k){if(SC.T&&!SC.T('season.grow'))return 1;const R=RANGE[k];if(!R)return 1;const mo=W.now().getUTCMonth();return (R[0]+(R[1]-R[0])*mo/11)/((R[0]+R[1])/2)};
// eras
W.era=()=>{const d=W.now();return d.getUTCFullYear()*4+Math.floor(d.getUTCMonth()/3)};
W.altruist=function(t){const tr=SC.T26&&SC.T26.trad(t);if(!tr)return false;return tr.communal.some(([v,w])=>(v==='guest-right'||v==='commons'||v==='the commons')&&w>=2)};
W.condition=function(t){const g=SC.G;if(!g||!g.world)return 1;const r=SC.rng(SC.hseed(g.world.seed,'era',t,W.era()));let c=.35+r()*.65;if(W.altruist(t))c=Math.min(1,c+.25);return Math.max(0,c-W.ragnarok()*.25)};
W.markup=t=>W.altruist(t)?0:Math.round((1-W.condition(t))*.5*100)/100;
W.condName=c=>c>=.85?'thriving':c>=.65?'steady':c>=.45?'strained':c>=.25?'struggling':'desperate';
// vendors: the settlement's condition on top of reputation pricing
{const R=SC.R26;if(R&&R.buy){const ob=R.buy;R.buy=function(it,po){const v=ob.apply(this,arguments);return po&&po.tm?Math.round(v*(1+W.markup(po.tm.t))):v}}}
// HUD: season (and Ragnarök) beside the weather line
setInterval(()=>{try{const e=document.getElementById('hud25wx');if(!e)return;const r=W.ragnarok();const s=W.season()+(r>0?` · Ragnarök${r>.6?' (Fimbulwinter)':''}`:'');
 if(!e.textContent.includes(W.season()))e.textContent+=' · '+s}catch(e){}},1000);
let told=0;setInterval(()=>{try{const g=SC.G;if(!g||!g.inGame||told)return;told=1;const r=W.ragnarok();
 SC.UI.log(`It is ${W.season().toLowerCase()} in the world, as outside it.${r>0?' Ragnarök is near: the cold bites harder, creatures grow bold and settlements strain, until the world mends after mid-January.':''}`,r>0?'bad':'')}catch(e){}},2000);
})();
