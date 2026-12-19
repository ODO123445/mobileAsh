// mAsh 0.25.0 — the Ash in-game UI as mAsh's interface (see css/ash25.css). The full-screen menu becomes the canvas's
// 1440×900 stage, scaled to fit; each tab shows its board's carved plates (img/ash/plates-*.svg, cut from the boards)
// and mAsh's live windows sit on the plates' panels. Settings → Graphics → Ash interface switches back.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const U=SC.UI25={};
U.on=()=>true;  // 0.25.4: the only interface
// [left, top, width, height] on the 1440×900 stage, from the boards' panels; pl = the plate behind it carries the art
const W3=[[21,89,375,671],[417,89,606,671],[1044,89,375,671]];
const TABS={
 inv:{plate:'inventory',wins:{invWin:[21,89,1398,671,'pl']}},
 char:{plate:'character',wins:{char22Win:[...W3[0],'pl'],petWin:[...W3[1],'pl'],condWin:[...W3[2],'pl']}},
 craft:{wins:{ringsWin:[21,89,1398,671]}},
 skills:{wins:{giftWin:[21,89,1398,671,'g']}},
 book:{wins:{realms22Win:[21,89,375,671,'b'],bookWin:[417,89,1002,671,'g']}},
 music:{wins:{music22Win:[21,89,1398,671]}},
 journal:{plate:'journal',wins:{namesWin:[...W3[0],'pl'],diaryWin:[...W3[1],'pl'],compWin:[...W3[2],'pl']}},
 map:{wins:{mapWin:[21,89,1398,671]}}};
function scale(){const s=Math.min(innerWidth/1440,innerHeight/900)*((SC.T&&SC.T('ui.scale'))||1);document.body.style.setProperty('--a25s',String(s))}
addEventListener('resize',scale);scale();
function apply(){document.body.classList.toggle('a25',U.on())}
U.place=function(tab){const fs=$('fsMenu');if(!fs)return;fs.dataset.tab=tab||'';const T=TABS[tab];const fr=fs.querySelector('.fsframe');
 let pl=fr.querySelector('.a25plate');if(!pl){pl=document.createElement('img');pl.className='a25plate';pl.alt='';fr.prepend(pl)}
 const on=U.on();pl.style.display=on&&T&&T.plate?'block':'none';if(on&&T&&T.plate)pl.src='img/ash/plates-'+T.plate+'.svg?v=0.25.0';
 for(const t in TABS)for(const id in TABS[t].wins){const el=$(id);if(!el)continue;if(!on||t!==tab){for(const p of ['left','top','width','height'])el.style.removeProperty(p);el.classList.remove('a25pl','hlg','hlb');continue}
  const [x0,y0,w0,h0,k]=TABS[t].wins[id];const tv=(q,d)=>{const v=SC.T&&SC.T(q);return v==null?d:v};const sw=tv('ui.pan.w',1),sh=tv('ui.pan.h',1);const x=720+(x0-720)*sw+tv('ui.pan.x',0),w=w0*sw,y=424.5+(y0-424.5)*sh+tv('ui.pan.y',0),h=h0*sh;el.style.setProperty('left',x+'px','important');el.style.setProperty('top',y+'px','important');el.style.setProperty('width',w+'px','important');el.style.setProperty('height',h+'px','important');
  el.classList.toggle('a25pl',k==='pl');el.classList.toggle('hlg',k==='g');el.classList.toggle('hlb',k==='b')}
 // the map and the dial size themselves from their boxes: let them settle
 setTimeout(()=>{try{dispatchEvent(new Event('resize'))}catch(e){}},40)};
const hook=()=>{const FS=UI.FS;if(!FS||FS._a25)return false;const o=FS.show;FS.show=function(tk){const r=o.apply(this,arguments);try{apply();U.place(tk)}catch(e){console.error(e)}return r};FS._a25=1;return true};
if(!hook())setTimeout(hook,0);
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);apply();hook();return r}}
{const ol=UI.loadSettings;UI.loadSettings=function(){const r=ol.apply(this,arguments);apply();return r}}
})();
