// mAsh 0.21.9 — Ash Giants: their shade on the ground and the seeded creak of wind in them.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;

// (0.21.12: the Giants' crown shade went with the old canopy shadow layers; the canopy is now sunlight through its gaps)

// ---------- the creak: seeded by Giant and time slot, so everyone near the same Giant hears it at the same moment ----------
const heard=new Map();
function creak(x,y,seed){const A=SC.Audio;if(!A||!A.on||!A.ctx)return;const v=A.vol();if(v.mute)return;const m=G().me;const RG=SC.T('creak.range');const d=Math.hypot(x-m.x,y-m.y);if(d>RG)return;
 const c=A.ctx,t=c.currentTime,R=SC.rng(seed);const vol=.22*Math.max(0,1-d/RG),dur=.7+R()*.9,f0=55+R()*45;
 const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);for(let i=1;i<=6;i++)o.frequency.linearRampToValueAtTime(f0*(.85+R()*.4),t+dur*i/6);
 const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380+R()*260;bp.Q.value=6;
 const am=c.createOscillator();am.frequency.value=14+R()*16;const amg=c.createGain();amg.gain.value=.5;am.connect(amg);   // the stick-slip judder of wood on wood
 const gn=c.createGain();gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(vol,t+.08);gn.gain.setValueAtTime(vol,t+dur*.7);gn.gain.linearRampToValueAtTime(0,t+dur);amg.connect(gn.gain);
 let last=gn;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=SC.clamp((x-m.x)/12,-1,1);gn.connect(p);last=p}
 o.connect(bp);bp.connect(gn);last.connect(A.sfxG);o.start(t);am.start(t);o.stop(t+dur+.05);am.stop(t+dur+.05)}
setInterval(()=>{const g=G();if(!g||!g.inGame||g.inside||!g.world||!g.world.gen||!g.me)return;const m=g.me;let list;try{const RG=SC.T('creak.range');list=g.world.gen.giantsNear(m.x-RG,m.y-RG,m.x+RG,m.y+RG)}catch(e){return}
 const slot=Math.floor(Date.now()/9000);for(const gt of list){const h=SC.hseed(g.world.seed|0,'creak',gt.id,slot);if((h>>>0)/4294967296>SC.T('creak.chance'))continue;const key=gt.id+'@'+slot;if(heard.has(key))continue;
  // within the slot, a seeded moment
  const at=slot*9000+((h>>>8)%8000);if(Date.now()<at)continue;heard.set(key,1);if(heard.size>200)heard.clear();creak(gt.x,gt.y,h)}},250);
})();
// tuned Giant sizes and spacing apply to areas generated after the change
(function(SC){if(SC.Tune)SC.Tune.onChange(k=>{if(k&&/^giant\./.test(k)&&SC.G&&SC.G.world&&SC.G.world.gen)SC.G.world.gen.gC=null})})(globalThis.SC);
