// mAsh 0.24.0 — the handpan (Ash's primary instrument until Beta), from the Handpan prototype, with the GDD's seven
// recommendations (accepted 9 Dec 2026) where mAsh has the systems for them:
//  1 the pan's scale sets the blessing (Ionian Hearth, Celtic minor Saga, Hijaz Wolf-howl, Aegean Bifrost,
//    D Kurd, Integral and Equinox Shieldwall; Pygmy none);
//  2 the blessing starts once 8 notes have sounded and pulses while any note (struck, queued or looped) sounded in the last 2 s;
//  3 you count as playing while any of your loops runs; playing slows you to 80%, and attacking or casting stops your loops;
//  4 while the pan has focus it takes the keyboard (letters play notes, Space the ding, 1–9 and 0 the phrases);
//  5 phrases are the song format, kept in this browser;
//  6 a starter pan with die 4 until pans are crafted;
//  7 the compact pan sits in the HUD's top-left third (decided 10 Dec 2026).
// One frame holds the pan for the whole session and is only moved, never reloaded, so loops keep playing when you close the tab.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;const UI=()=>SC.UI;
const SCALE_BLESS={'Ionian':'hearth','Celtic minor':'saga','Hijaz':'wolf','Aegean':'bifrost','D Kurd 9':'shield','Integral':'shield','Equinox':'shield','Pygmy':null};
const BLESS={hearth:{n:'Hearth',e:'Rest: while you stand still, +die Health a minute'},saga:{n:'Saga',e:'Inspiration: +die% success on encounter responses (waits on mAsh encounters)'},
 wolf:{n:'Wolf-howl',e:'Dread: hostile creatures deal die% less damage'},bifrost:{n:'Bifrost',e:'Countercharm against Mares and the Shadow tether (mAsh has neither yet)'},
 shield:{n:'Shieldwall',e:'Ward: die×2 temporary Health, renewed while you play'}};
const P=SC.Handpan={die:4,notes:0,last:0,scale:'D Kurd 9',frame:null,box:null,mode:'hidden',out:false,BLESS,SCALE_BLESS};
const now=()=>performance.now();
P.blessKey=()=>SCALE_BLESS[P.scale]||null;
P.active=()=>P.notes>=8&&now()-P.last<2000;
P.loops=()=>{try{const s=P.frame&&P.frame.contentWindow.panState&&P.frame.contentWindow.panState();return s?s.loops:0}catch(e){return 0}};
P.playing=()=>P.active()||P.loops()>0;
// ---------- the frame's calls ----------
P.ready=function(){};
P.note=function(o){P.scale=o.scale||P.scale;if(now()-P.last>2000)P.notes=0;P.notes++;P.last=now()};
P.close=function(){if(UI().FS&&UI().FS.cur)UI().FS.close();else if(UI().isOpen('music22'))UI().close('music22');try{window.focus()}catch(e){}};
P.stop=function(){try{P.frame&&P.frame.contentWindow.panStop&&P.frame.contentWindow.panStop()}catch(e){}};
// ---------- one frame, moved between the Music tab and the HUD ----------
function ensure(){if(P.box)return P.box;const b=document.createElement('div');b.id='pan24';b.className='hidden';
 b.innerHTML='<div class="p24bar"><span>Handpan</span><button class="btn sm" data-a="full" title="Open the Music tab (B)">⤢</button><button class="btn sm" data-a="away" title="Put the pan away (Shift+B)">✕</button></div>';
 const f=document.createElement('iframe');f.title='Handpan';f.src='music/handpan.html?v=0.24.3';f.setAttribute('allow','autoplay');b.appendChild(f);document.body.appendChild(b);P.box=b;P.frame=f;
 b.querySelector('[data-a=full]').onclick=()=>UI().open('music22');b.querySelector('[data-a=away]').onclick=()=>P.toggleOut(false);
 f.addEventListener('load',()=>apply());return b}
function apply(){const b=P.box;if(!b)return;b.classList.toggle('hidden',P.mode==='hidden');b.classList.toggle('full',P.mode==='full');b.classList.toggle('compact',P.mode==='compact');
 try{P.frame.contentWindow.panMode&&P.frame.contentWindow.panMode(P.mode==='compact'?'compact':'full')}catch(e){}}
P.dock=function(mode,el){ensure();P.mode=mode;if(mode==='full'&&el){const r=el.getBoundingClientRect();Object.assign(P.box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
 else{P.box.style.left=P.box.style.top=P.box.style.width=P.box.style.height=''}apply();if(mode!=='hidden')setTimeout(()=>{try{P.frame.contentWindow.focus()}catch(e){}},40)};
P.undock=function(){P.dock(P.out?'compact':'hidden')};
P.toggleOut=function(v){P.out=v==null?!P.out:!!v;if(!(UI().isOpen&&UI().isOpen('music22')))P.dock(P.out?'compact':'hidden');UI().log&&UI().log(P.out?'You take out the handpan (Shift+B puts it away).':'You put the handpan away.','')};
addEventListener('keydown',e=>{if(e.shiftKey&&(e.key==='B'||e.key==='b')&&SC.G&&SC.G.inGame){const ae=document.activeElement;if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))return;e.preventDefault();e.stopImmediatePropagation();ensure();P.toggleOut()}},true);
// ---------- the blessing ----------
let lastAtk=0,lastPulse=0,stillAt=0,sx=null,sy=null;
setInterval(()=>{const g=G();if(!g||!g.inGame||!g.me)return;const m=g.me;
 // attacking or casting stops your loops (recommendation 3)
 if(m.lastAtk&&m.lastAtk!==lastAtk){if(lastAtk&&P.loops()>0){P.stop();UI().log('You stop playing to fight.','')}lastAtk=m.lastAtk}
 if(m.x!==sx||m.y!==sy){sx=m.x;sy=m.y;stillAt=now()}
 if(!P.active()){P.cur=null;return}
 const k=P.blessKey();P.cur=k;if(!k||now()-lastPulse<2000)return;lastPulse=now();const d=P.die;
 if(k==='hearth'&&now()-stillAt>1500&&m.hp<m.mhp)m.hp=Math.min(m.mhp,m.hp+d/30);
 if(k==='shield')m.ward=Math.max(m.ward||0,d*2);
 if(SC.FX23&&Math.random()<.35)SC.FX23.shine(m.x,m.y-.6)},500);
// Wolf-howl: hostile blows land die% softer while it pulses
P.hurtK=()=>P.cur==='wolf'?1-P.die/100:1;
// playing slows you to 80% (the GDD's playing rule), and casting stops your loops
{const wrapM=()=>{const o=SC.bootMoveK;if(!o||o._pan)return;SC.bootMoveK=function(g){return o.apply(this,arguments)*(P.playing()?.8:1)};SC.bootMoveK._pan=1};wrapM();setTimeout(wrapM,0)}
{const wrap=()=>{const C=SC.P&&SC.P.castSpell;if(!C||C._pan)return;SC.P.castSpell=function(){if(P.loops()>0)P.stop();return C.apply(this,arguments)};SC.P.castSpell._pan=1};wrap();setTimeout(wrap,0)}
})();
