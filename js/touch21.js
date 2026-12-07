// mAsh — touch parity (v0.21.8): pinch to zoom the world and the World map, and long-press for tooltips.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);

// ---------- pinch ----------
// attach(el, get, set, onStart): two fingers on el scale get() by how far they spread
const P=SC.Pinch={};
P.attach=function(el,get,set,onStart){if(!el||el._pinch)return;el._pinch=true;el.style.touchAction='none';const pts=new Map();let st=null;
 const dist=()=>{const a=[...pts.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1};
 el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){st={d:dist(),z:get()};P.active=true;if(onStart)onStart()}},true);
 el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(st&&pts.size>=2){e.preventDefault();e.stopImmediatePropagation();set(st.z*dist()/st.d)}},true);
 const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size<2&&st){st=null;setTimeout(()=>{P.active=false},250)}};
 el.addEventListener('pointerup',up,true);el.addEventListener('pointercancel',up,true);el.addEventListener('pointerleave',up,true)};
P.active=false;
function hookWorld(){const gl=$('gl');if(!gl||!SC.G)return;
 P.attach(gl,()=>SC.G.zoomMul||1,v=>{SC.G.zoomMul=SC.clamp(v,SC.T('zoom.min'),SC.T('zoom.max'))},()=>{SC.G.lhold=null})}
hookWorld();
// the joystick zones cover the bottom corners; a pinch that starts on the world still works anywhere

// ---------- long-press tooltips ----------
// hold a finger still on a slot, hotbar button or anything with a title for half a second
const LP_MS=()=>SC.T('touch.lp');let lp=null,shown=false,lastShown=0,lastTouch=0;
function tipText(x,y,text){const t=$('tip');if(!t)return;t.innerHTML='<div style="max-width:240px;font-size:13px">'+UI.esc(text)+'</div>';t.classList.remove('hidden');
 const w=t.offsetWidth,hh=t.offsetHeight;t.style.left=Math.max(4,Math.min(innerWidth-w-4,x-w/2))+'px';t.style.top=Math.max(4,y-hh-28)+'px'}
function show(e,el){shown=true;lastShown=performance.now();
 const slot=el.closest('.slot');if(slot&&slot._it){UI.tip(slot._it,e.x,Math.max(10,e.y-140));return}
 const tEl=el.closest('[title],[data-tip],[aria-label]');if(!tEl)return;const text=tEl.getAttribute('title')||tEl.dataset.tip||tEl.getAttribute('aria-label');if(text)tipText(e.x,e.y,text)}
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;lastTouch=performance.now();if(shown){UI.tipHide&&UI.tipHide();shown=false}
 const el=e.target;if(!el||!el.closest||el.closest('#joy .jzone')||el.closest('input,textarea,select'))return;
 if(!(el.closest('.slot')||el.closest('[title],[data-tip],[aria-label]')))return;
 const p={x:e.clientX,y:e.clientY,id:e.pointerId};clearTimeout(lp&&lp.t);lp={p,t:setTimeout(()=>{if(!SC.UI.drag&&!P.active)show(p,el);lp=null},LP_MS())}},true);
addEventListener('pointermove',e=>{if(lp&&e.pointerId===lp.p.id&&Math.hypot(e.clientX-lp.p.x,e.clientY-lp.p.y)>10){clearTimeout(lp.t);lp=null}},true);
const end=e=>{if(lp&&e.pointerId===lp.p.id){clearTimeout(lp.t);lp=null}if(shown)setTimeout(()=>{if(performance.now()-lastShown>1400){UI.tipHide&&UI.tipHide();shown=false}},1500)};
addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
// a long-press shows the tip instead of pressing the button
addEventListener('click',e=>{if(performance.now()-lastShown<700){e.preventDefault();e.stopImmediatePropagation()}},true);
// the browser's own long-press menu would use the item; on touch, a long-press only shows its tip
addEventListener('contextmenu',e=>{if(performance.now()-lastTouch<1500&&!(SC.UI&&SC.UI.drag)){e.preventDefault();e.stopImmediatePropagation()}},true);
})();
