// mAsh 0.21.11 — performance display (F3, or Settings → Features → Performance display, or the console: perf).
// Times each part of the game frame, the host simulation and every timer by the file that set it, and shows
// FPS, frame time, quads and lights drawn, chunks held, JS memory and page elements. "Try off" switches let you
// turn a costly effect off for a moment to see what it was costing. Costs nothing while hidden.
(function(){
'use strict';
const SC=globalThis.SC;const P=SC.Perf={on:false};const pnow=()=>performance.now();
// ---------- collecting ----------
const sec=new Map();   // name -> {sum,max,n} for the current second
let last=null,f0=0,fStart=0;const frames=[];let fpsN=0,fpsT=0,fps=0,longT=0,longN=0;
function add(name,ms){let s=sec.get(name);if(!s){s={sum:0,max:0,n:0};sec.set(name,s)}s.sum+=ms;s.n++;if(ms>s.max)s.max=ms}
P.add=(name,ms)=>{if(P.on)add(name,ms)};
P.f0=function(t){if(!P.on)return;const n=pnow();if(fStart){frames.push(n-fStart);if(frames.length>180)frames.shift()}fStart=n;last=n;fpsN++};
P.m=function(name){if(!P.on||last===null)return;const n=pnow();add(name,n-last);last=n};
P.fend=function(){if(!P.on||last===null)return;add('· frame total (game code)',pnow()-fStart);last=null};
P.time=function(name,fn,self,args){if(!P.on)return fn.apply(self,args);const t=pnow();try{return fn.apply(self,args)}finally{add(name,pnow()-t)}};
// every setInterval callback is timed under the file that set it
const oSI=window.setInterval;
window.setInterval=function(fn,ms,...a){if(typeof fn!=='function')return oSI(fn,ms,...a);let src='timer';try{const L=(new Error().stack||'').split('\n');for(const l of L.slice(2)){const m=/\/js\/([a-z0-9_]+)\.js/i.exec(l);if(m&&m[1]!=='perf'){src=m[1]+'.js';break}}}catch(e){}
 const label='timers: '+src;return oSI(function(){if(!P.on)return fn.apply(this,arguments);const t=pnow();try{return fn.apply(this,arguments)}finally{add(label,pnow()-t)}},ms,...a)};
// work the browser couldn't split (over 50 ms)
try{new PerformanceObserver(l=>{for(const e of l.getEntries()){longN++;longT+=e.duration}}).observe({entryTypes:['longtask']})}catch(e){}
// the host simulation (only on the host's machine)
function hookHost(){const H=SC.Host;if(!H||H.prototype._perf)return;H.prototype._perf=1;const oStep=H.prototype.step;H.prototype.step=function(dt){return P.time('host simulation',oStep,this,[dt])}}
// ---------- the panel ----------
let el=null,cv=null,lastShow=0;
const TRY=[['canopy','Canopy sunlight'],['vignette','Vignette'],['edgeblur','Edge blur'],['mist','Biome mist'],['fungi','Fungal glow'],['lights','Lights'],['tethers','Hotbar tethers']];
const offNow=new Set();
function tryOff(k,on){const S=SC.UI.S;if(k==='tethers'){document.body.classList.toggle('perf-noteth',!on);return}if(!S.feat)return;S.feat[k]=on}
function build(){el=document.createElement('div');el.id='perfPanel';el.innerHTML='<div class="ph"><b>Performance</b><span class="pk">F3 to hide</span></div><canvas width="260" height="46"></canvas><div class="pg"></div><div class="pt"></div><div class="po"></div><div class="pn"></div>';
 document.body.appendChild(el);cv=el.querySelector('canvas');
 const po=el.querySelector('.po');po.innerHTML='<div class="pl">Try off (until you switch back):</div>';
 for(const [k,l] of TRY){const b=document.createElement('button');b.className='btn sm';b.textContent=l;b.onclick=()=>{const off=!offNow.has(k);if(off)offNow.add(k);else offNow.delete(k);tryOff(k,!off);b.classList.toggle('accept',off);b.title=off?'Off now: click to switch back on':''};po.appendChild(b)}}
function esc(s){return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}
function show(){const n=pnow();if(n-lastShow<500)return;const span=(n-lastShow)/1000;lastShow=n;if(!el)build();
 fps=Math.round(fpsN/span);fpsN=0;const g=SC.G||{};const R=g.R||SC.R;
 const fr=frames.slice(-60);const avg=fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0;const worst=fr.length?Math.max(...fr):0;
 const mem=performance.memory?`${(performance.memory.usedJSHeapSize/1048576).toFixed(0)} MB of ${(performance.memory.jsHeapSizeLimit/1048576).toFixed(0)} MB`:'not shown in this browser';
 const chunks=g.world&&g.world.chunks?g.world.chunks.size:0;const quads=R?R.n|0:0,lights=R&&R.lights?R.lights.length:0;const mons=g.mons?g.mons.size:0;
 const dom=document.getElementsByTagName('*').length;
 el.querySelector('.pg').innerHTML=`<span class="big ${fps<30?'bad':fps<50?'mid':'ok'}">${fps} fps</span> frame ${avg.toFixed(1)} ms (worst ${worst.toFixed(0)}) · long tasks ${longN} (${longT.toFixed(0)} ms)`;
 // per-section cost: average ms per frame and the worst single run, over the last half second
 const rows=[...sec.entries()].map(([k,s])=>[k,s.sum/Math.max(1,fpsN0()),s.max,s.sum/span]).sort((a,b)=>b[3]-a[3]);sec.clear();
 const tot=rows.find(r=>r[0].startsWith('·'));
 el.querySelector('.pt').innerHTML='<table><tr><th>Part</th><th>ms/s</th><th>worst</th></tr>'+rows.map(r=>{const share=r[3]/10;return `<tr class="${r[0].startsWith('·')?'tot':''}"><td>${esc(r[0])}</td><td><i style="width:${Math.min(100,share).toFixed(0)}%"></i>${r[3].toFixed(1)}</td><td>${r[2].toFixed(1)}</td></tr>`}).join('')+'</table>'+
  `<div class="pl">ms/s: milliseconds of work per second (1000 = the whole second). ${tot?`Game code uses ${(tot[3]/10).toFixed(0)}% of the time.`:''} If fps is low but this is small, the cost is in drawing the page (effects, blur, the GPU): try switching effects off below.</div>`;
 const Cn=R&&R.cnt||{};el.querySelector('.pn').innerHTML=`Quads ${quads}: tiles ${Cn.tiles|0} · creatures ${Cn.cre|0} · objects and players ${Cn.obj|0} · effects ${Cn.fx|0}<br>Lights ${lights} · creatures loaded ${mons} · chunks ${chunks}<br>Memory ${mem} · page elements ${dom}<br>Screen ${innerWidth}×${innerHeight} ×${devicePixelRatio} · zoom ${g.zoomMul?g.zoomMul.toFixed(2):'-'}`;
 // frame-time graph: green under 16.7 ms, yellow under 33, red above
 const c=cv.getContext('2d');c.clearRect(0,0,260,46);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,46-16.7,260,1);c.fillRect(0,46-33.3,260,1);
 frames.slice(-130).forEach((ms,i)=>{c.fillStyle=ms<17.5?'#6fd47a':ms<34?'#e6c24a':'#e0604a';const hh=Math.min(46,ms);c.fillRect(i*2,46-hh,2,hh)})}
let fN=0;const fpsN0=()=>Math.max(1,fN);
// ---------- switching ----------
P.toggle=function(v){P.on=v==null?!P.on:!!v;hookHost();if(!P.on){if(el)el.remove();el=null;for(const k of offNow)tryOff(k,true);offNow.clear();document.body.classList.remove('perf-noteth')}else{lastShow=pnow();sec.clear();fpsN=0;frames.length=0}
 if(SC.UI&&SC.UI.S&&SC.UI.S.feat){SC.UI.S.feat.perf=P.on;try{SC.UI.saveSettings()}catch(e){}}};
addEventListener('keydown',e=>{if(e.key==='F3'){e.preventDefault();P.toggle()}},true);
(function loop(){requestAnimationFrame(loop);const F=SC.UI&&SC.UI.S&&SC.UI.S.feat;if(F&&F.perf!=null&&!!F.perf!==P.on)P.toggle(!!F.perf);if(P.on)show()})();
// restore after a reload if it was left on
addEventListener('load',()=>{setTimeout(()=>{if(SC.UI&&SC.UI.S&&SC.UI.S.feat&&SC.UI.S.feat.perf)P.toggle(true)},500)});
})();
