// mAsh 0.30.18 — Ash v0.29.0's combat and control rules that mAsh still lacked (GDD, 24–26 Dec 2026):
//  • wind-up markers: the host winds every creature blow up (combat.windup ms) and marks the tile it will land on;
//    here each marker is drawn on the ground, filling as the blow comes; step off the tile and the blow misses
//  • hard control (Stunned, Petrified) lasts about 1 s, then 5 s of immunity to all hard control; slows never stack
//    (only the strongest counts, as before); a dodge breaks hard control
//  • a hold-position key (H): while it is held, clicks turn and strike in place instead of walking
//  • hold or toggle (Settings → Gameplay → Accessibility): held keys (Shift to compare, H to hold position) can be toggles
(function(){
'use strict';
const SC=globalThis.SC;const C=SC.C29={};const G=()=>SC.G;const now=()=>Date.now();
// ---------- markers ----------
C.draw=function(R,ents,g){const t=performance.now();
 const ring=R.atlas.get('wu30r',x=>{const c=SC.CELL;x.strokeStyle='rgba(255,70,40,.95)';x.lineWidth=c*.09;x.beginPath();x.arc(c/2,c/2,c*.42,0,7);x.stroke();x.fillStyle='rgba(255,60,30,.18)';x.fill()});
 const disc=R.atlas.get('wu30d',x=>{const c=SC.CELL;const gr=x.createRadialGradient(c/2,c/2,0,c/2,c/2,c*.45);gr.addColorStop(0,'rgba(255,120,60,.75)');gr.addColorStop(1,'rgba(255,40,20,.35)');x.fillStyle=gr;x.beginPath();x.arc(c/2,c/2,c*.45,0,7);x.fill()});
 for(const w of g.wu){const left=w.end-t;if(left<-120)continue;const k=Math.max(0,Math.min(1,1-left/Math.max(1,w.len)));const px=w.x*16,py=w.y*16;
  ents.push({y:w.y-.6,f:()=>{R.quad(ring,px,py,16,16,1,1,1,0);const s=16*(.25+.75*k);R.quad(disc,px+8-s/2,py+8-s/2,s,s,1,1,1,0)}})}};
// ---------- hard control ----------
const HC=new Set(['stun','petrify']);
{const o=SC.ailAdd;SC.ailAdd=function(m,k,sec,src){if(!m)return o.apply(this,arguments);let kk=k;if(kk==='slow'&&SC.ailHas(m,'slow'))kk='petrify';
 if(HC.has(kk)){const t=now();if((m._hcImm||0)>t){if(SC.UI&&SC.UI.log&&m===(G()&&G().me))SC.UI.log('You shrug off the hold (still steady from the last one).');return}
  m._hcImm=t+SC.T('combat.hard')*1000+SC.T('combat.hardImm')*1000;return o.call(this,m,kk,SC.T('combat.hard'),src)}
 return o.apply(this,arguments)}}
C.breakHard=function(m){if(!m||!m.ails)return false;const t=now();let b=false;for(const a of m.ails)if(HC.has(a.k)&&a.until>t){a.until=t;b=true}if(b&&SC.UI)SC.UI.log('You twist free.');return b};
// a dodge (the dodge action, if this build has one, or a double-tap of a direction) breaks hard control
{let lastK='',lastT=0;addEventListener('keydown',e=>{const g=G();if(!g||!g.inGame||e.repeat)return;const k=e.key.toLowerCase();
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){const t=now();if(k===lastK&&t-lastT<280&&SC.ailRooted&&SC.ailRooted(g.me))C.breakHard(g.me);lastK=k;lastT=t}},true)}
// ---------- hold position and hold-or-toggle ----------
const S=()=>(SC.UI&&SC.UI.S)||{};C.hold=false;
const toggleMode=()=>!!S().holdToggle;
addEventListener('keydown',e=>{const g=G();if(!g||!g.inGame||e.repeat||document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
 if(e.key==='h'||e.key==='H'){if(toggleMode()){C.hold=!C.hold;SC.UI.log(C.hold?'Holding position (H again to move).':'Moving freely.')}else C.hold=true;g.path=null;g.pathGoal=null;C.badge()}
 if(e.key==='Shift'&&toggleMode()&&SC.HUD14){C.sh=!C.sh;SC.HUD14.shift=C.sh;e.stopImmediatePropagation()}},true);
addEventListener('keyup',e=>{if((e.key==='h'||e.key==='H')&&!toggleMode()){C.hold=false;C.badge()}if(e.key==='Shift'&&toggleMode()&&SC.HUD14){SC.HUD14.shift=!!C.sh;e.stopImmediatePropagation()}},true);
addEventListener('blur',()=>{if(!toggleMode()){C.hold=false;C.badge()}});
C.badge=function(){let b=document.getElementById('hold29');if(!b){b=document.createElement('div');b.id='hold29';b.textContent='Holding position';document.body.appendChild(b)}b.classList.toggle('on',!!C.hold)};
// ---------- companions out at once (GDD 25 Dec 2026): two animals and one humanoid follower; Nisse have no cap (hunger limits them) ----------
const hookP=()=>{const P=SC.P;if(!P||!P.setPet||P._c29)return false;P._c29=1;P.MAXNISSE=Infinity;
 const ekey=()=>'mash.extra30.'+(G()&&G().name||'');const ex=()=>{const m=G().me;if(!m._ex){try{m._ex=JSON.parse(localStorage.getItem(ekey())||'[]')}catch(e){m._ex=[]}}m._ex=m._ex.filter(i=>m.pets[i]&&!SC.isNisse(m.pets[i].def)&&i!==m.pet);return m._ex};
 const save=()=>{try{localStorage.setItem(ekey(),JSON.stringify(G().me._ex||[]))}catch(e){}};
 const isFol=pt=>!!(pt&&pt.fol);
 const oOut=P.out;P.out=function(){const L=oOut.apply(this,arguments);const m=G().me;for(const i of ex())if(m.pets[i]&&!L.includes(m.pets[i]))L.push(m.pets[i]);return L};
 const oIs=P.isOut;P.isOut=i=>oIs(i)||ex().includes(i);
 const oSet=P.setPet;P.setPet=function(i){const m=G().me;const pt=m.pets[i];if(!pt||SC.isNisse(pt.def))return oSet.apply(this,arguments);
  const E=ex();const k=E.indexOf(i);if(k>=0){E.splice(k,1);save();P.summon();SC.UI.refresh&&SC.UI.refresh();return}
  if(i===m.pet||m.pet<0)return oSet.apply(this,arguments);
  const outs=[m.pet,...E].map(j=>m.pets[j]).filter(Boolean);const nA=outs.filter(o=>!isFol(o)).length,nF=outs.filter(isFol).length;
  if(isFol(pt)?nF<1:nA<2){if(SC.Comp15&&SC.Comp15.atCamp&&!SC.Comp15.atCamp()&&!isFol(pt)){SC.UI.log(`${pt.pn||pt.n} can only join you at camp.`,'bad');return}E.push(i);save();P.summon();SC.UI.refresh&&SC.UI.refresh();SC.UI.log(`${pt.pn||pt.n} comes along too.`);return}
  SC.UI.log(isFol(pt)?'One humanoid follower at a time: send the other home first.':'Two animals are out already: send one home first.','bad')};
 const oRel=P.release;P.release=function(i){const m=G().me;const E=ex();m._ex=E.filter(j=>j!==i).map(j=>j>i?j-1:j);save();return oRel.apply(this,arguments)};
 return true};
if(!hookP()){const t=setInterval(()=>{if(hookP())clearInterval(t)},300)}
// ---------- while dead you walk as your Haming's spirit animal, translucent (GDD Death, 24–26 Dec 2026) ----------
const spCache={};const spiritDef=a=>{if(spCache[a]!==undefined)return spCache[a];let d=null;const M=SC.MONSTERS||[];const re=new RegExp('\\b'+a+'\\b','i');
 for(const D of M)if(D&&re.test(D.n)){d=D;break}
 if(!d){const alt={lynx:'wolf',owl:'raven',eagle:'raven',swan:'raven',squirrel:'hare',bee:'raven'}[a];if(alt)d=spiritDef(alt)}return spCache[a]=d};
C.spirit=function(R,ents,me,px,py,flip,ry){const st=SC.S26&&SC.S26.state&&SC.S26.state();if(!st||st.kind!=='dead')return false;const h=me&&me.ham;if(!h||!SC.Art22)return false;const D=spiritDef(h.animal);if(!D)return false;
 const bob=Math.sin(performance.now()/420)*1.2;ents.push({y:ry+.01,f:()=>{R.alpha=.5;const ok=SC.Art22.draw(R,D,px,py-2+bob,flip,.75,.95,1.25,0);R.alpha=1;return ok}});return true};
})();
