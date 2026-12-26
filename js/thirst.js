// mAsh v0.21.15 — Thirsty (GDD Survival; decided 22 Nov 2026, causes and fainting confirmed 9 Dec 2026).
// Thirst is a condition, not a meter. You become Thirsty after a long stretch in a hot or dry (Fire) biome without
// drinking, or from a fever (the Diseased ailment). While Thirsty you lose 5 Health every 5 seconds until you drink:
// F beside water, a potion or mead. If Thirsty takes your last Health you faint instead of dying: the body falls
// and you rise as a Shadow, keeping everything you carry. Salted food and encounter causes wait for those to exist.
(function(){
'use strict';
const SC=globalThis.SC;
SC.CONDITIONS.thirsty={n:'Thirsty',look:'Cracked lips',react:'People offer you water',at:'Vigour',v:0,days:0,good:0,g:'💧',lift:'a drink (F beside water, a potion or mead)'};
const T=SC.Thirst={};
const G=()=>SC.G,game=()=>SC.game;
const HOT=3; /* the Fire realm: hot or dry biomes */
T.has=m=>!!(m&&m.conds&&m.conds.thirsty);
T.give=function(m,why){if(!m||T.has(m)||(SC.Comp15&&SC.Comp15.shadow()))return;m.conds=m.conds||{};m.conds.thirsty={at:Date.now(),until:0};
 SC.UI.log(`You're Thirsty${why?' ('+why+')':''}. You'll lose Health until you drink: press F beside water, or drink a potion or mead.`,'bad');G().dirty=true;SC.UI.refresh&&SC.UI.refresh()};
T.lift=function(m,how){m.dry=0;if(!T.has(m))return false;delete m.conds.thirsty;SC.UI.log(`Your thirst is gone${how?' ('+how+')':''}.`,'good');G().dirty=true;SC.UI.refresh&&SC.UI.refresh();return true};
T.nearWater=function(){const g=G(),m=g.me,TK=SC.TK;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const t=g.world.tile(m.x+dx,m.y+dy);if(t===TK.WATER||t===TK.DEEP)return true}return false};
T.drinkWater=function(){const g=G(),m=g.me;if(!T.nearWater()){SC.UI.log('Stand in or beside water to drink.','bad');return false}SC.sfx('drink');
 const parts=[];if(T.lift(m))parts.push('thirst');m.dry=0;if(!parts.length)SC.UI.log('You drink. The water is cold and clear.');return true};
T.hotHere=function(){const g=G(),m=g.me;return !g.inside&&SC.realmOf(g,m.x,m.y)===HOT};
let last=Date.now(),tick=0;
T.step=function(){const g=G();if(!g||!g.inGame||!g.me)return;const m=g.me;const t=Date.now(),dt=Math.min(2000,t-last);last=t;
 if(SC.Comp15&&SC.Comp15.shadow())return;
 if(!T.has(m)){
  if(T.hotHere()){m.dry=(m.dry||0)+dt/1000;if(m.dry>=SC.T('thirst.hot'))T.give(m,'the heat and dry air')}else m.dry=Math.max(0,(m.dry||0)-dt/1000*.5);
  if(SC.ailHas&&SC.ailHas(m,'disease'))T.give(m,'a fever');
  return}
 tick+=dt;const every=SC.T('thirst.every')*1000;while(tick>=every){tick-=every;
  if(g.inside)continue;const n=Math.max(1,Math.round(m.mhp*SC.T('thirst.hp')/100));
  if(m.hp-n<=0){T.faint(m);return}game().hurt(n,{nobleed:true,col:'#7ab8ff'})}};
T.faint=function(m){m.hp=Math.max(1,Math.round(m.mhp*.5));m.mp=Math.round(m.mmp*.5);delete m.conds.thirsty;m.dry=0;m.ails=[];m.thirstFaints=(m.thirstFaints|0)+1;
 SC.sfx('die');SC.UI.log('You faint from thirst. Your body falls still and you rise as a Shadow. Take a body to go on; you keep everything you carry.','bad');
 m.body=null;G().closeEnc=true;G().dirty=true;game().recompute&&game().recompute();if(SC.UI.open)SC.UI.open('awake')};
setInterval(T.step,250);
})();
