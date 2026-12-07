// mAsh 0.21.9 — Ash Giants: their shade on the ground and the seeded creak of wind in them.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;

// ---------- shade: each Giant's crown, far overhead, casts a soft shadow that leans away from the sun ----------
const C=SC.Canopy;const oDraw=C.draw;
C.draw=function(t){oDraw(t);const g=G();if(!g||!g.inGame||!g.view||g.view.inside||g.inside||!g.world||!g.world.gen||SC.UI.S.feat.canopy===false)return;
 const cv=document.getElementById('canopy');if(!cv||cv.style.display==='none')return;const ctx=cv.getContext('2d');const V=g.view,z=V.zoom;
 const hw=V.w/z/2,hh=V.h/z/2;const x0=Math.floor((V.cx-hw)/16)-14,x1=Math.ceil((V.cx+hw)/16)+14,y0=Math.floor((V.cy-hh)/16)-14,y1=Math.ceil((V.cy+hh)/16)+14;
 let list;try{list=g.world.gen.giantsNear(x0,y0,x1,y1)}catch(e){return}if(!list.length)return;
 const ph=SC.game.dayPhase?SC.game.dayPhase():.5,day=SC.game.dayK?SC.game.dayK():1;const sunX=(ph>=.25&&ph<.75)?((ph-.25)/.5)*2-1:0;   // -1 at sunrise … +1 at sundown
 const a=.16+.18*Math.min(1,day);ctx.save();ctx.setTransform(1,0,0,1,0,0);
 for(const gt of list){const R=(gt.r*3.2)*16*z;const cx=((gt.x+.5)*16-V.cx)*z+V.w/2-sunX*gt.r*2.2*16*z,cy=((gt.y+.5)*16-V.cy)*z+V.h/2+gt.r*.8*16*z;
  const gr=ctx.createRadialGradient(cx,cy,R*.15,cx,cy,R);gr.addColorStop(0,`rgba(8,12,6,${a})`);gr.addColorStop(.6,`rgba(8,12,6,${a*.55})`);gr.addColorStop(1,'rgba(8,12,6,0)');
  ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(cx,cy,R,R*.8,0,0,Math.PI*2);ctx.fill()}
 ctx.restore()};

// ---------- the creak: seeded by Giant and time slot, so everyone near the same Giant hears it at the same moment ----------
const heard=new Map();
function creak(x,y,seed){const A=SC.Audio;if(!A||!A.on||!A.ctx)return;const v=A.vol();if(v.mute)return;const m=G().me;const d=Math.hypot(x-m.x,y-m.y);if(d>22)return;
 const c=A.ctx,t=c.currentTime,R=SC.rng(seed);const vol=.22*Math.max(0,1-d/22),dur=.7+R()*.9,f0=55+R()*45;
 const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);for(let i=1;i<=6;i++)o.frequency.linearRampToValueAtTime(f0*(.85+R()*.4),t+dur*i/6);
 const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380+R()*260;bp.Q.value=6;
 const am=c.createOscillator();am.frequency.value=14+R()*16;const amg=c.createGain();amg.gain.value=.5;am.connect(amg);   // the stick-slip judder of wood on wood
 const gn=c.createGain();gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(vol,t+.08);gn.gain.setValueAtTime(vol,t+dur*.7);gn.gain.linearRampToValueAtTime(0,t+dur);amg.connect(gn.gain);
 let last=gn;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=SC.clamp((x-m.x)/12,-1,1);gn.connect(p);last=p}
 o.connect(bp);bp.connect(gn);last.connect(A.sfxG);o.start(t);am.start(t);o.stop(t+dur+.05);am.stop(t+dur+.05)}
setInterval(()=>{const g=G();if(!g||!g.inGame||g.inside||!g.world||!g.world.gen||!g.me)return;const m=g.me;let list;try{list=g.world.gen.giantsNear(m.x-22,m.y-22,m.x+22,m.y+22)}catch(e){return}
 const slot=Math.floor(Date.now()/9000);for(const gt of list){const h=SC.hseed(g.world.seed|0,'creak',gt.id,slot);if((h>>>0)/4294967296>.4)continue;const key=gt.id+'@'+slot;if(heard.has(key))continue;
  // within the slot, a seeded moment
  const at=slot*9000+((h>>>8)%8000);if(Date.now()<at)continue;heard.set(key,1);if(heard.size>200)heard.clear();creak(gt.x,gt.y,h)}},250);
})();
