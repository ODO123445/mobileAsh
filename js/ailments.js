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
 bleed:{n:'Bleeding',s:5,dps:.02,img:'s_life_drain',g:'🩸',col:'#e04848'}};
SC.AIL_BY_EL={5:'burning',6:'poison',4:'chill',7:'bleed'};   // Ember, Rot, Frost, Blood
SC.AIL_CHANCE=.11;   // the most it can be: the chance scales with how much health you've lost (0.11.7)
const now=()=>Date.now();
SC.ailResist=m=>(SC.bootAilRes?SC.bootAilRes(m):0);
SC.ailAdd=function(m,k,sec){const A=SC.AILMENTS[k];if(!A||!m)return;m.ails=m.ails||[];const dur=(sec||A.s)*1000*(1-SC.ailResist(m));const t=now();
 const cur=m.ails.find(a=>a.k===k);if(cur){cur.until=Math.max(cur.until,t+dur);return}
 m.ails.push({k,until:t+dur,next:t+1000});if(SC.UI&&SC.UI.log)SC.UI.log(`You are ${A.n.toLowerCase()}${SC.ailResist(m)?' (your treads shorten it)':''}.`,'bad')};
// called when a creature hits you: roll an ailment from the biome's element
SC.ailOnHit=function(G){const m=G.me;const ch=SC.AIL_CHANCE*SC.clamp(1-m.hp/m.mhp,0,1);if(!G.world||G.inside||Math.random()>=ch)return;const b=SC.BIOMES[G.world.biome(m.x,m.y)];if(!b)return;
 const k=SC.AIL_BY_EL[b.el]||(b.hybrid?SC.AIL_BY_EL[b.el2]:null);if(k)SC.ailAdd(m,k)};
// once a frame: damage ticks and expiry. hurt(n,{nobleed}) is main.js's
SC.ailTick=function(G,hurt){const m=G.me;if(!m.ails||!m.ails.length)return;const t=now();
 for(const a of m.ails){const A=SC.AILMENTS[a.k];while(A.dps&&t>=a.next&&a.next<=a.until){a.next+=1000;if(m.hp>0&&!G.inside)hurt(Math.max(1,Math.round(m.mhp*A.dps)),{nobleed:true,col:A.col,ail:1})}}
 m.ails=m.ails.filter(a=>a.until>t)};
SC.ailSlowK=m=>{let k=1;for(const a of m.ails||[]){const A=SC.AILMENTS[a.k];if(A.slow&&a.until>now())k=Math.min(k,1-A.slow)}return k};
})();
