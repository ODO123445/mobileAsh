// mAsh 0.26.1 — Greet and followers (GDD 7 Dec 2026; parked for Ash until after alpha, tested here).
// R near a humanoid (the Feed key in mAsh) greets it instead: an unharmed humanoid turns indifferent for 45 s. While it
// is indifferent, R again asks it to follow. A follower takes your companion slot and keeps a share of everything you
// collect: 5–75%, set by its level against yours. Below that default it grows unsatisfied and in time leaves.
// Bosses, Mares, Lost Shadows and Vættir never follow. Hiring again at a tavern waits for taverns.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;
const X=SC.G26={};
const defOf=mo=>mo.custom||SC.monDef(mo.def)||{};
X.can=mo=>{if(!mo||mo.owner)return false;const D=defOf(mo);return SC.isHumanoidShape(D.s)&&!SC.untameable(D,mo.def)};
X.act=function(mo){const g=G();const gr=X._greet&&X._greet[mo.id];if(gr&&gr>Date.now()&&(g.me.pets||[]).some(p=>p&&p.fol)){UI.log('You already have a follower. Only one humanoid follower travels with you at a time (two animals and one follower; GDD 25 Dec 2026).','bad');return}if(gr&&gr>Date.now())SC.game.pushReq(['follow',mo.id]);else SC.game.pushReq(['greet',mo.id])};
X.defShare=(lvl,mine)=>SC.clamp(Math.round(25+(lvl-mine)*4),5,75);
X.fol=()=>{const m=G().me;const pt=m.pet>=0?m.pets[m.pet]:null;return pt&&pt.fol?pt:null};
// a follower's cut of what you collect
X.take=function(it,p){const f=X.fol();if(!f||!it||p.nis)return;const k=it.k||1;if(k<2&&Math.random()*100>=f.fol.share)return;const cut=k<2?1:Math.floor(k*f.fol.share/100);if(cut<=0)return;it.k=k-cut;f.fol.kept=(f.fol.kept|0)+cut;
 if(f.fol.share<f.fol.def){f.fol.sat=Math.max(0,(f.fol.sat??100)-(f.fol.def-f.fol.share)/5);if(f.fol.sat<=0)leave(f)}else f.fol.sat=Math.min(100,(f.fol.sat??100)+1)};
function leave(f){const m=G().me;const i=m.pets.indexOf(f);if(i<0)return;UI.log(`${f.pn||f.n} has had enough of your terms and leaves. (Taverns, where followers can be hired again, aren't built yet.)`,'bad');m.pets.splice(i,1);
 if(m.pet===i)m.pet=-1;else if(m.pet>i)m.pet--;m.nisse=(m.nisse||[]).map(n=>n>i?n-1:n).filter(n=>n!==i);SC.P.summon();UI.refresh&&UI.refresh()}
X.setShare=function(v){const f=X.fol();if(!f)return;f.fol.share=SC.clamp(v|0,5,75);G().dirty=true};
// ---------- host ----------
const H=SC.Host.prototype;
{const o=H.req;H.req=function(p,a){const t=a[1];
 if(t==='greet'||t==='follow'){const m=this.mons.get(a[2]|0);if(!m||m.owner)return;if(Math.max(Math.abs(m.x-p.x),Math.abs(m.y-p.y))>2){this.msg(p.id,'Stand within two tiles to greet someone.');return}const D=m.custom||SC.monDef(m.def)||{};
  if(!SC.isHumanoidShape(D.s)||SC.untameable(D,m.def)){this.msg(p.id,`${D.n} won't answer a greeting.`);return}
  if(m.hit&&this.time-m.hit<20000){this.msg(p.id,`${D.n} was hurt too recently to trust you.`);return}
  if(t==='greet'){m.calm=m.calm||{};m.calm[p.id]=this.time+45000;m.greet={by:p.id,until:this.time+45000};m.acd=Math.max(m.acd||0,1500);this.fx(m.x,m.y,'…',3);
   this.send(p.id,{g26:{id:m.id,until:45000},msg:`${D.n} lowers its guard and watches you. It is indifferent for 45 s: R again to ask it to follow.`});return}
  if(!m.greet||m.greet.by!==p.id||m.greet.until<this.time){this.msg(p.id,`Greet ${D.n} first.`);return}
  this.mons.delete(m.id);if(m.spawn)this.killed.set(m.spawn,this.time);this.fx(m.x,m.y,'Follower!',2);
  this.send(p.id,{pet:{def:m.def,lvl:m.lvl,n:D.n,custom:m.custom?{n:m.custom.n,s:m.custom.s,c:m.custom.c}:null,fol:1},msg:`${D.n} falls in beside you. It will keep a share of what you collect.`});return}
 return o.call(this,p,a)}}
// client: the host's greeting note, and followers' shares when they join
X.onMsg=function(p){if(p.g26){X._greet=X._greet||{};X._greet[p.g26.id]=Date.now()+p.g26.until}
 if(p.pet&&p.pet.fol){const m=G().me;const f=m.pets[m.pets.length-1];if(f&&f.def===p.pet.def){const mine=m.sk.reduce((a,b)=>a+b,0);const d=X.defShare(f.lvl|0,mine);f.fol={share:d,def:d,sat:100,kept:0}}}};
})();
