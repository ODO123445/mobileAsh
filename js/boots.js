// mAsh — boots, structured like League of Legends' boots (0.11.5; Barkwarden Treads, the Mercury's Treads analogue, 0.11.6).
// Tier 1: any boots give a flat +8% speed. Tier 2: drop one material onto plain boots (Crafting 3) to make one
// upgraded pair: more speed plus one specialty. Only one pair is worn, so bonuses never stack. Upgrades are final.
(function(){
'use strict';
const SC=globalThis.SC;
const now=()=>Date.now();
SC.BOOT_BASE=.08;
// k: id, n: name, spd: speed bonus, mat(it,B): the upgrade material, d: what the specialty does, img: painted icon
SC.BOOTS={
 ironshod:{n:'Ironshod Boots',spd:.12,img:'a_plate_boots_e',mat:(it,B)=>B.cat==='ingot',d:'+3 armour, +1 per metal tier · creature hits deal 10% less',arm:t=>3+(t|0)},
 greaves:{n:'Berserker\'s Greaves',spd:.12,img:'a_leather_boots_e',mat:it=>it.b==='liq.blood',d:'Attacks 12% faster',atkSpd:.12},
 seidr:{n:'Seidr Shoes',spd:.12,img:'a_cloth_boots_e',mat:(it,B)=>B.cat==='potion',d:'+5 magic',magic:5},
 runic:{n:'Runic Boots',spd:.12,img:'a_cloth_boots',mat:(it,B)=>B.cat==='mineral',d:'Ability and spell cooldowns 15% shorter',cdr:.15},
 fleet:{n:'Fleet Boots',spd:.18,img:'a_leather_boots',mat:it=>it.b==='mat.leather',d:'Thickets and water slow you half as much',slowRes:.5},
 treads:{n:'Barkwarden Treads',spd:.12,img:'a_leather_boots_e',mat:it=>it.b==='mat.bark',d:'Burning, poison, chill and bleeding last half as long',ailRes:.5},
 wayfarer:{n:'Wayfarer\'s Boots',spd:.08,img:'a_plate_boots',mat:it=>it.b==='mat.heartsap',d:'+30% speed instead when no wild creature is within 7 tiles and nothing has hurt you for 6 seconds',calm:.30}};
SC.BOOT_NEED=()=>(SC.SKEFF?SC.SKEFF[3]:4);   // Crafting level 3

const feet=m=>m&&m.eq&&m.eq.feet;
SC.bootOf=m=>{const f=feet(m);return f&&f.bt&&SC.BOOTS[f.bt]?SC.BOOTS[f.bt]:null};
const isBoots=it=>{const B=it&&SC.ITEMS[it.b];return !!(B&&B.cat==='armor'&&B.slot==='feet')};
SC.bootUp=function(a,b){if(!isBoots(b)||b.bt)return null;const A=SC.ITEMS[a.b];if(!A)return null;for(const k in SC.BOOTS)if(SC.BOOTS[k].mat(a,A))return k;return null};

// combine: a material dropped onto plain boots (in the bag or worn)
const baseCombine=SC.combine;
SC.combine=function(a,b,sk,who){if(a&&b){const k=SC.bootUp(a,b);if(k){const U=SC.BOOTS[k];const need=SC.BOOT_NEED();
  if(((sk&&sk[SC.SKI.crafting])|0)<need)return {kind:'anvil',err:`Needs Crafting ${SC.lvReq(need)} to make ${U.n}.`};
  return {kind:'anvil',useB:true,skill:'crafting',xp:8,make:()=>{const r=SC.clone(b);r.k=1;r.bt=k;if(!r.c){r.c=who||'';r.cl=false}return r}}}}
 return baseCombine(a,b,sk,who)};

// stats: every pair of boots shows its speed; upgraded pairs their name and specialty
const baseStats=SC.stats;
SC.stats=function(it){const s=baseStats(it);if(!isBoots(it))return s;const U=it.bt&&SC.BOOTS[it.bt];
 s.spd=U?U.spd:SC.BOOT_BASE;
 if(U){if(U.arm)s.arm=(s.arm|0)+U.arm(it.m||1);if(U.magic){s.magic=(s.magic|0)+U.magic;s.mc=Math.ceil(s.magic/3)}
  s.boot=U;s.val=Math.round((s.val|0)*1.6+20);
  if(!it.n){s.sub=s.name;s.name=U.n}}
 return s};

// speed: the boots' flat bonus joins the other bonuses (P.speed); Wayfarer's extra is applied while moving
SC.bootSpeed=m=>{const f=feet(m);if(!f)return 0;{const g=SC.G;if(g&&g.world&&!g.inside&&g.world.tile(m.x,m.y)===SC.TK.PATH)return 0}const U=SC.bootOf(m);return U?U.spd:SC.BOOT_BASE};
SC.bootCalm=function(G){const U=SC.bootOf(G.me);if(!U||!U.calm||G.inside)return false;const m=G.me;if(now()-(m.lastHurt||0)<6000)return false;
 for(const mo of G.mons.values()){if(mo.owner||mo.tame||mo.hp<=0)continue;if(Math.max(Math.abs(mo.tx-m.x),Math.abs(mo.ty-m.y))<=7)return false}return true};
SC.bootMoveK=function(G){return G.bootCalm?(1+SC.bootSpeed(G.me)+SC.BOOTS.wayfarer.calm)/(1+SC.bootSpeed(G.me)):1};
SC.bootSlowRes=m=>{const U=SC.bootOf(m);return U&&U.slowRes||0};
SC.bootAilRes=m=>{const U=SC.bootOf(m);return U&&U.ailRes||0};
SC.bootCdr=m=>{const U=SC.bootOf(m);return U&&U.cdr||0};
SC.bootHurt=function(n,o,m){const U=SC.bootOf(m);if(U===SC.BOOTS.ironshod&&!(o&&o.nobleed))return Math.max(1,Math.round(n*.9));return n};
SC.bootDerive=function(D,m){const U=SC.bootOf(m);if(U&&U.atkSpd)D.cd=Math.round(D.cd*(1-U.atkSpd))};

// P.speed lives in powers.js, loaded just before this file
if(SC.P&&SC.P.speed){const ps=SC.P.speed;SC.P.speed=function(m){return ps(m)+SC.bootSpeed(m)}}
})();
