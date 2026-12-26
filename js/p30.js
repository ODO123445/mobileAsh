// mAsh 0.30.0 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// The handpan, completing the GDD's seven recommendations (Ash v0.30.0; mAsh had five since 0.24.0):
// - Recommendation 1 in full: the pan is tuned to one scale, and its blessing follows that tuning. The scale can no
//   longer be switched freely in the pan: retune it at a station (beside a fire or a natural forge, 5 s), from
//   Retune… on the pan bar.
// - Shell and tone-field stats: the shell (Nitrided, Stainless, Ember-tempered) and its die. The tone fields are the
//   scale's notes plus the ding. The die sets the blessing's strength as before. Pans aren't crafted yet: everyone
//   has the starter pan (Nitrided, die 4).
// Recommendations 2–5 and 7 were built in 0.24.0 (8-note start, pulses, loops count as playing, the pan takes the
// keyboard, phrases as songs, the compact pan in the HUD's top-left third).
(function(){
'use strict';
const SC=globalThis.SC;const P=SC.Handpan;if(!P)return;const G=()=>SC.G;const UI=()=>SC.UI;
const SHELLS={nitrided:{n:'Nitrided steel',d:'warm, long sustain'},stainless:{n:'Stainless steel',d:'bright, very long sustain'},ember:{n:'Ember-tempered steel',d:'dark, short and punchy'}};
const SCALES=Object.keys(P.SCALE_BLESS);
const ext=()=>SC.T26?SC.T26.ext():null;
P.pan=()=>{const e=ext();if(!e)return {scale:'D Kurd 9',shell:'nitrided',die:4};return e.pan=e.pan||{scale:'D Kurd 9',shell:'nitrided',die:4}};
P.fields=s=>({'D Kurd 9':9,'Celtic minor':9,'Integral':8,'Hijaz':9,'Pygmy':8,'Aegean':9,'Ionian':9,'Equinox':9})[s]||9;
// the blessing follows the tuning, not whatever the frame shows
P.blessKey=()=>P.SCALE_BLESS[P.pan().scale]||null;
{const on=P.note;P.note=function(o){on.call(this,Object.assign({},o||{},{scale:P.pan().scale}));P.scale=P.pan().scale}}
P.die=4;setInterval(()=>{try{P.die=P.pan().die|0||4;const f=P.frame&&P.frame.contentWindow;if(f&&f.panSetScale&&!P._sync){f.panSetScale(P.pan().scale);f.panLock&&f.panLock(true);P._sync=1}}catch(e){}},1000);
const station=()=>{const g=G();if(!g||!g.world)return null;const m=g.me;for(const po of g.world.nearbyPois(m.x,m.y,3)){if(po.k==='fire')return 'the fire';if(po.k==='forge'||po.k26==='forge'||po.nforge)return 'the natural forge'}
 return null};
P.retune=function(){let d=document.getElementById('p30');if(d){d.remove();return}const pan=P.pan();const at=station();
 d=document.createElement('div');d.id='p30';d.className='hpanel';
 d.innerHTML=`<h5>Handpan</h5><div class="p30s"><b>${SHELLS[pan.shell].n}</b> shell · ${SHELLS[pan.shell].d}<br>Die ${pan.die} · ${P.fields(pan.scale)} tone fields · tuned to <b>${pan.scale}</b> (${P.BLESS[P.blessKey()]?P.BLESS[P.blessKey()].n:'no blessing'})</div>
  <div class="p30h">${at?`Retune at ${at} (5 s):`:'Retune beside a fire or a natural forge.'}</div>
  <div class="p30l">${SCALES.map(s=>`<button class="btn sm" data-s="${s}" ${!at||s===pan.scale?'disabled':''}>${s}<small>${P.BLESS[P.SCALE_BLESS[s]]?P.BLESS[P.SCALE_BLESS[s]].n:'none'}</small></button>`).join('')}</div>
  <button class="btn sm" data-x>Close</button>`;document.body.appendChild(d);
 d.querySelector('[data-x]').onclick=()=>d.remove();
 d.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=b.dataset.s;d.remove();UI().log(`You loosen the tone fields and hammer them toward ${s}…`);const g=G(),x=g.me.x,y=g.me.y;
  setTimeout(()=>{if(g.me.x!==x||g.me.y!==y){UI().log('You moved: the retuning is spoiled. Stand still while you work.','bad');return}if(!station()){UI().log('You need to stay at the station to retune.','bad');return}
   P.pan().scale=s;P._sync=0;P.stop();UI().log(`Your pan rings true in ${s}. ${P.BLESS[P.SCALE_BLESS[s]]?'Its blessing is now '+P.BLESS[P.SCALE_BLESS[s]].n+'.':'This scale carries no blessing.'}`,'good');g.dirty=true},5000)})};
// a Retune… button on the pan bar
setInterval(()=>{const bar=document.querySelector('#pan24 .p24bar');if(bar&&!bar.querySelector('[data-a=tune]')){const b=document.createElement('button');b.className='btn sm';b.dataset.a='tune';b.title='Pan stats, and retuning at a station';b.textContent='Retune…';b.onclick=()=>P.retune();bar.insertBefore(b,bar.querySelector('[data-a=full]'))}},800);
})();
