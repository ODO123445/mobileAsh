// mAsh 0.25.6 — the Ash in-game UI as mAsh's interface (see css/ash25.css). The full-screen menu is the canvas's
// 1440×900 stage, scaled to fit. Every panel has its own carved plate (wood frame, stone well, green rim) drawn from
// the boards' filters, and each window sits centred in its plate's well. Plate tuning moves and sizes the plates
// (positions spread from the stage centre); panel tuning sizes each window inside its own plate and nudges it.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const U=SC.UI25={};
U.on=()=>true;
// [left, top, width, height] on the 1440×900 stage, from the boards' panels; k: g = green rim, b = blue rim
const W3=[[21,89,375,671],[417,89,606,671],[1044,89,375,671]],FULL=[21,89,1398,671];
const TABS={
 inv:{wins:{invWin:{cols:[null,[21,89,606,671],[648,89,375,671]]},compWin:{box:[1044,89,375,671]}}},   // 0.30.16: no Equipped column; Bag, Inspect, Compendium
 char:{wins:{char22Win:{box:W3[0]},petWin:{box:W3[1]},condWin:{box:W3[2]}}},
 craft:{wins:{ringsWin:{box:[21,89,1398,800]}}},   // 0.30.16: the shack reaches down to the screen's foot; the hotbar steps aside while it is open
 skills:{wins:{giftWin:{box:FULL,k:'g'}}},
 book:{wins:{realms22Win:{box:W3[0],k:'b'},bookWin:{box:[417,89,1002,671],k:'g'}}},
 music:{wins:{music22Win:{box:FULL}}},
 journal:{wins:{quest30Win:{box:W3[0]},diaryWin:{box:W3[1]},tradWin:{box:W3[1]},rec30Win:{box:W3[1]},namesWin:{box:W3[2]}}},
 map:{wins:{mapWin:{box:FULL}}}};
U.TABS=TABS;
const DEFS=`<defs> <filter id="plRough" x="-3%" y="-3%" width="106%" height="106%"> <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="t"></feTurbulence> <feDisplacementMap in="SourceGraphic" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G"></feDisplacementMap> </filter> <filter id="plWood" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB"> <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="t"></feTurbulence> <feDisplacementMap in="SourceAlpha" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G" result="a"></feDisplacementMap> <feTurbulence type="fractalNoise" baseFrequency="0.004 0.16" numOctaves="4" seed="11" result="g"></feTurbulence> <feColorMatrix in="g" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="gg"></feColorMatrix> <feComponentTransfer in="gg" result="w"> <feFuncR type="table" tableValues="0.06 0.13 0.22 0.30 0.16"></feFuncR> <feFuncG type="table" tableValues="0.035 0.08 0.14 0.19 0.10"></feFuncG> <feFuncB type="table" tableValues="0.02 0.045 0.08 0.11 0.055"></feFuncB> </feComponentTransfer> <feComposite in="w" in2="a" operator="in" result="wa"></feComposite> <feGaussianBlur in="a" stdDeviation="2.5" result="b"></feGaussianBlur> <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="38"></feDistantLight></feDiffuseLighting> <feBlend in="wa" in2="d" mode="multiply" result="lit"></feBlend> <feSpecularLighting in="b" surfaceScale="5" specularConstant="0.85" specularExponent="16" lighting-color="#ffd7a6" result="s"><feDistantLight azimuth="235" elevation="38"></feDistantLight></feSpecularLighting> <feComposite in="s" in2="a" operator="in" result="sa"></feComposite> <feComposite in="lit" in2="sa" operator="arithmetic" k2="1" k3="0.55"></feComposite> <feComposite in2="a" operator="in"></feComposite> </filter> <filter id="plStone" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"> <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="t"></feTurbulence> <feDisplacementMap in="SourceAlpha" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G" result="a"></feDisplacementMap> <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="5" seed="23" result="n"></feTurbulence> <feColorMatrix in="n" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="ng"></feColorMatrix> <feComponentTransfer in="ng" result="st"> <feFuncR type="table" tableValues="0.045 0.085 0.12 0.17"></feFuncR> <feFuncG type="table" tableValues="0.042 0.08 0.112 0.155"></feFuncG> <feFuncB type="table" tableValues="0.04 0.074 0.1 0.14"></feFuncB> </feComponentTransfer> <feComposite in="st" in2="a" operator="in" result="sa"></feComposite> <feGaussianBlur in="a" stdDeviation="3" result="b"></feGaussianBlur> <feDiffuseLighting in="b" surfaceScale="-4" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="42"></feDistantLight></feDiffuseLighting> <feBlend in="sa" in2="d" mode="multiply"></feBlend> <feComposite in2="a" operator="in"></feComposite> </filter> <filter id="plDark" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"> <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="t"></feTurbulence> <feDisplacementMap in="SourceAlpha" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G" result="a"></feDisplacementMap> <feTurbulence type="fractalNoise" baseFrequency="0.003 0.12" numOctaves="4" seed="5" result="g"></feTurbulence> <feColorMatrix in="g" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="gg"></feColorMatrix> <feComponentTransfer in="gg" result="w"> <feFuncR type="table" tableValues="0.05 0.085 0.12 0.075"></feFuncR> <feFuncG type="table" tableValues="0.03 0.052 0.075 0.045"></feFuncG> <feFuncB type="table" tableValues="0.018 0.03 0.045 0.026"></feFuncB> </feComponentTransfer> <feComposite in="w" in2="a" operator="in" result="wa"></feComposite> <feGaussianBlur in="a" stdDeviation="3" result="b"></feGaussianBlur> <feDiffuseLighting in="b" surfaceScale="-3" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="44"></feDistantLight></feDiffuseLighting> <feBlend in="wa" in2="d" mode="multiply"></feBlend> <feComposite in2="a" operator="in"></feComposite> </filter> <filter id="plShadow" x="-10%" y="-10%" width="120%" height="125%"><feGaussianBlur stdDeviation="9"></feGaussianBlur></filter> <filter id="plGlow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"></feGaussianBlur></filter> </defs>`;
const INSET=12,M=24; // stone well inset inside the wood frame; margin around a plate's svg for its shadow and glow
const tv=(q,d)=>{const v=SC.T&&SC.T(q);return v==null?d:v};
// 0.30.11: the stage fills the browser's width: it scales to fit as before, then widens, and every plate spreads and widens with it (asked 26 Dec 2026)
let KX=1;
function scale(){const s=Math.min(innerWidth/1440,innerHeight/900)*tv('ui.scale',1);const sw=Math.max(1440,innerWidth/s);const nk=tv('ui.stretch',1)?sw/1440:1;document.body.style.setProperty('--a25s',String(s));document.body.style.setProperty('--a25w',(1440*nk)+'px');
 if(Math.abs(nk-KX)>.001){KX=nk;try{const fs=$('fsMenu');if(fs&&!fs.classList.contains('hidden')&&U.place)U.place(fs.dataset.tab)}catch(e){}}}
addEventListener('resize',scale);scale();
// a board box → its plate on the stage (plate tuning spreads positions from the stage centre and scales sizes)
function plateBox(b){const pw=tv('ui.plate.w',1),ph=tv('ui.plate.h',1);return [(720+(b[0]-720)*pw+tv('ui.plate.x',0))*KX,424.5+(b[1]-424.5)*ph+tv('ui.plate.y',0),b[2]*pw*KX,b[3]*ph]}
// a plate → the window inside it: its well, scaled about the plate's centre by panel tuning, then nudged
function winBox(p){const sw=tv('ui.pan.w',1),sh=tv('ui.pan.h',1);const w=(p[2]-2*INSET)*sw,h=(p[3]-2*INSET)*sh;return [p[0]+p[2]/2-w/2+tv('ui.pan.x',0),p[1]+p[3]/2-h/2+tv('ui.pan.y',0),w,h]}
// outer frame: concave ears at the top corners, rounded bottom; inner well: rounded
function outer(w,h){const a=12,r=Math.min(34,w/4,h/4);return `M${a} 0H${w-a}A${a} ${a} 0 0 0 ${w} ${a}V${h-r}A${r} ${r} 0 0 1 ${w-r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h-r}V${a}A${a} ${a} 0 0 0 ${a} 0Z`}
function rrect(x,y,w,h,r){r=Math.min(r,w/2,h/2);return `M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`}
function plateSVG(p,k){const w=Math.max(40,p[2]),h=Math.max(40,p[3]);const o=outer(w,h),i=rrect(INSET,INSET,w-2*INSET,h-2*INSET,22);const rim=k==='b'?'#5b8fc4':'#3fae6a';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="a25p" width="${w+2*M}" height="${h+2*M}" viewBox="${-M} ${-M} ${w+2*M} ${h+2*M}" style="left:${p[0]-M}px;top:${p[1]-M}px"><path d="${o}" fill="#000" opacity=".6" transform="translate(0 8)" filter="url(#plShadow)"/><path d="${o}" fill="none" stroke="${rim}" stroke-width="4" opacity=".9" filter="url(#plGlow)" class="pl-glow"/><path d="${o}" fill="#000" filter="url(#plWood)"/><path d="${i}" fill="#000" filter="url(#plStone)"/></svg>`}
function defs(){if($('a25defs'))return;const d=document.createElement('div');d.id='a25defs';d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.innerHTML=`<svg width="0" height="0">${DEFS}</svg>`;document.body.appendChild(d)}
// 0.30.20: remember a window's own placement before the board takes it over, and give it back when it leaves (separate-windows mode opened them off-screen)
// 0.30.21: the Inventory's expanders: 'bag' widens the Bag over Inspect (side column), 'comp' widens the Compendium over Inspect
U.invMode=null;const INVD={cols:[null,[21,89,606,671],[648,89,375,671]],comp:[1044,89,375,671]};
U.setInvMode=function(k){U.invMode=k;const w=TABS.inv.wins;if(k==='bag'){w.invWin.cols=[null,[21,89,1002,671],null];w.compWin.box=INVD.comp}else if(k==='comp'){w.invWin.cols=[null,INVD.cols[1],null];w.compWin.box=[648,89,771,671]}else{w.invWin.cols=INVD.cols.slice();w.compWin.box=INVD.comp}
 try{const fs=$('fsMenu');if(fs&&!fs.classList.contains('hidden')&&fs.dataset.tab==='inv')U.place('inv')}catch(e){}try{SC.UI.refresh()}catch(e){}};
U.unplace=function(){for(const t in TABS)for(const id in TABS[t].wins){const el=$(id);if(!el)continue;if(el._a25o!==undefined){const z=el.style.zIndex;el.setAttribute('style',el._a25o);if(z)el.style.zIndex=z;delete el._a25o}el.classList.remove('a25pl','hlg','hlb','a25cols');const w=el.querySelector(':scope .invwrap');if(w)for(const c of w.children)c.removeAttribute('style')}};
const setBox=(el,b)=>{if(el._a25o===undefined)el._a25o=el.getAttribute('style')||'';el.style.setProperty('left',b[0]+'px','important');el.style.setProperty('top',b[1]+'px','important');el.style.setProperty('width',b[2]+'px','important');el.style.setProperty('height',b[3]+'px','important')};
function apply(){document.body.classList.add('a25')}
U.place=function(tab){const fs=$('fsMenu');if(!fs)return;defs();fs.dataset.tab=tab||'';const T=TABS[tab];const fr=fs.querySelector('.fsframe');if(!fr)return;
 let host=fr.querySelector('.a25plates');if(!host){host=document.createElement('div');host.className='a25plates';fr.prepend(host)}
 const old=fr.querySelector('img.a25plate');if(old)old.remove();
 let svg='';
 for(const t in TABS)for(const id in TABS[t].wins){const el=$(id);if(!el)continue;if(t!==tab){if(el._a25o!==undefined){const z=el.style.zIndex,d=el.style.display;el.setAttribute('style',el._a25o);if(z)el.style.zIndex=z;if(d)el.style.display=d;delete el._a25o}el.classList.remove('a25pl','hlg','hlb','a25cols');{const w=el.querySelector(':scope .invwrap');if(w)for(const c of w.children)c.style.removeProperty('display')}continue}
  const S=TABS[t].wins[id];el.classList.add('a25pl');el.classList.remove('hlg','hlb');
  if(S.cols){// one window, several columns: a plate per column, the window spans their wells, each column sits in its well
   const P=S.cols.filter(Boolean).map(plateBox),B0=P.map(winBox);for(const p of P)svg+=plateSVG(p,S.k);let bi=0;const B=S.cols.map(c=>c?B0[bi++]:null);
   const x0=Math.min(...B0.map(b=>b[0])),y0=Math.min(...B0.map(b=>b[1])),x1=Math.max(...B0.map(b=>b[0]+b[2])),y1=Math.max(...B0.map(b=>b[1]+b[3]));setBox(el,[x0,y0,x1-x0,y1-y0]);el.classList.add('a25cols');
   el._a25cols=B.map(b=>b?[b[0]-x0,b[1]-y0,b[2],b[3]]:null);U.cols(el)}
  else{const p=plateBox(S.box);svg+=plateSVG(p,S.k);setBox(el,winBox(p))}}
 host.innerHTML=svg;
 setTimeout(()=>{try{dispatchEvent(new Event('resize'))}catch(e){}},40)};
// lay a multi-column window's columns into their wells (called again after each render)
U.cols=function(el){const C=el&&el._a25cols;if(!C||!el.classList.contains('a25cols'))return;const wrap=el.querySelector('.invwrap');if(!wrap)return;
 [...wrap.children].slice(0,C.length).forEach((c,i)=>{const b=C[i];const st=c.style;if(!b){st.setProperty('display','none','important');return}st.removeProperty('display');st.setProperty('position','absolute','important');st.setProperty('left',b[0]+'px','important');st.setProperty('top',b[1]+'px','important');st.setProperty('width',b[2]+'px','important');st.setProperty('height',b[3]+'px','important')})};
const hook=()=>{const FS=UI.FS;if(!FS||FS._a25)return false;const o=FS.show;FS.show=function(tk){const r=o.apply(this,arguments);try{apply();U.place(tk)}catch(e){console.error(e)}return r};FS._a25=1;return true};
if(!hook())setTimeout(hook,0);
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);apply();hook();
 const IW=UI._WINS&&UI._WINS.inv;if(IW&&!IW._a25c){const or=IW.render;IW.render=function(){const r2=or.apply(this,arguments);try{U.cols(IW.root)}catch(e){}return r2};IW._a25c=1}return r}}
{const ol=UI.loadSettings;UI.loadSettings=function(){const r=ol.apply(this,arguments);apply();return r}}
})();
