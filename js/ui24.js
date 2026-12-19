// mAsh 0.24.2 — the 12–13 Dec interface, with the Slate art (GUI Fantasy Kit) as mAsh's permanent window art:
//  · every colour theme is now a hue variant of Slate (the slate keeps its grain; its hue and a little saturation follow the theme);
//  · the player's own painted body stands in the Equipped panel and on the Character tab;
//  · the Journal is three sections: Names and clues · Diary and Story threads · Compendium, linked by highlight;
//  · the Conditions window logs conditions and ailments as they come and go;
//  · the events window is see-through with a pulsing mould rim, and the menu backdrop darkens to 40%.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const U=SC.UI24={};

// ---------- the player's figure: the same painted body the world draws ----------
U.figure=function(px){const g=G();if(!g||!g.me||!SC.Army22||!SC.Army22.on()||!SC.lookFromEq)return null;
 const look=g.look||SC.lookFromEq(g.me.eq,g.col);let src;try{src=SC.Army22.canvas(look,0)}catch(e){return null}
 // crop to the figure's own pixels, then scale by whole steps so the pixel art stays crisp
 const d=src.getContext('2d').getImageData(0,0,32,32).data;let x0=32,y0=32,x1=-1,y1=-1;for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(d[(y*32+x)*4+3]>10){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1,k=Math.max(1,Math.floor(px/Math.max(w,h)));
 const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,x0,y0,w,h,0,0,w*k,h*k);c.className='pfig';return c};

// ---------- Slate, hue-shifted per theme ----------
const SLATE=['frame','bg','btn','btn_on','btn_wide','slot','slot_bg','name_bar','bar','divider'];
const imgs={};let pending=0;const cache=new Map();
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return [0,0,l];const d=mx-mn;const s=l>.5?d/(2-mx-mn):d/(mx+mn);
 const h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;return [h/6,s,l]};
const rgbOf=(h,s,l)=>{if(!s)return [l,l,l].map(v=>v*255);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;const f=t=>{t=(t%1+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]};
const hex=c=>{const n=parseInt(String(c).slice(1),16);return [n>>16&255,n>>8&255,n&255]};
// 0.24.3 (15 Dec 2026): the default Slate carries Ash's colours: stone warmed toward dark walnut, orange headings, green and blue glows
function tintOf(t){if(!t)return null;if(t.n==='Slate')return [25/360,.3];const a=hsl(...hex(t.line)),b=hsl(...hex(t.gold));const pick=a[1]>.18?a:b;return [pick[0],Math.min(.75,Math.max(.25,pick[1]))]}
function recolour(im,tn){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
 const D=x.getImageData(0,0,c.width,c.height),d=D.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const [,s,l]=hsl(d[i],d[i+1],d[i+2]);const o=rgbOf(tn[0],Math.min(1,s*.5+tn[1]*.55),l);d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}
 x.putImageData(D,0,0);return new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b)),'image/webp',.9))}
async function applySlate(t){const root=document.documentElement.style;const tn=tintOf(t);const key=t?t.n:'';
 if(!tn){for(const k of SLATE)root.removeProperty('--sl-'+k);return}
 let set=cache.get(key);if(!set){set={};for(const k of SLATE){const im=imgs[k];if(!im||!im.complete||!im.naturalWidth)continue;set[k]=await recolour(im,tn)}cache.set(key,set)}
 if(U._want!==key)return;for(const k of SLATE)if(set[k])root.setProperty('--sl-'+k,`url(${set[k]})`)}
if(typeof Image!=='undefined')for(const k of SLATE){const im=new Image();pending++;im.onload=im.onerror=()=>{if(--pending===0&&U._t)applySlate(U._t)};im.src='img/gui2/'+k+'.webp?v=0.25.0';imgs[k]=im}
{const ls=UI.loadSettings;UI.loadSettings=function(){const r=ls.apply(this,arguments);try{if(!localStorage.getItem('mash.slate0243')){if(!UI.S.theme||UI.S.theme==='Ash Wood')UI.S.theme='Slate';localStorage.setItem('mash.slate0243','1');UI.saveSettings&&UI.saveSettings()}}catch(e){}return r}}
{const o=UI.applyTheme;UI.applyTheme=function(name){const r=o.apply(this,arguments);const t=UI.THEMES.find(x=>x.n===name)||UI.THEMES[0];
  document.body.classList.remove('th-stone');/* 0.25.0: Slate only when the Ash interface is off */document.body.classList.toggle('th-slate',false&&!!(UI.S&&UI.S.feat&&UI.S.feat.a25===false));U._t=t;U._want=t.n;if(!pending)applySlate(t);return r}}

// ---------- the Character tab and Equipped panel figures ----------
function putFig(host,px){if(!host)return;const c=U.figure(px);host.innerHTML='';if(c)host.appendChild(c)}
U.refreshFigs=function(){putFig(document.querySelector('#char22Win .c22fig'),128)};

// ---------- conditions and ailments, logged as they come and go ----------
const LOGMAX=40;function logC(k,n,g,lifted){const g0=G();if(!g0||!g0.me)return;const m=g0.me;m.condLog=m.condLog||[];m.condLog.push({t:Date.now(),k,n,g:g||'',l:lifted?1:0});if(m.condLog.length>LOGMAX)m.condLog.splice(0,m.condLog.length-LOGMAX);
 if(UI.isOpen&&UI.isOpen('conds')&&UI._WINS.conds)UI._WINS.conds.render()}
{const og=SC.condGive;if(og)SC.condGive=function(m,k){const r=og.apply(this,arguments);const C=SC.CONDITIONS[k];if(C&&G()&&m===G().me)logC(k,C.n,C.g,0);return r}}
{const ol=SC.condLift;if(ol)SC.condLift=function(m,k){const had=m&&m.conds&&m.conds[k];const r=ol.apply(this,arguments);const C=SC.CONDITIONS[k];if(had&&C&&G()&&m===G().me)logC(k,C.n,C.g,1);return r}}
const wrapAil=()=>{const oa=SC.ailAdd;if(!oa||oa._log)return;SC.ailAdd=function(m,k){const A=SC.AILMENTS&&SC.AILMENTS[k];const had=SC.ailHas&&SC.ailHas(m,k);const r=oa.apply(this,arguments);if(A&&!had&&G()&&m===G().me)logC(k,A.n,A.g,0);return r};SC.ailAdd._log=1};
wrapAil();setTimeout(wrapAil,0);
const ago=t=>{const s=(Date.now()-t)/1000;return s<60?Math.round(s)+' s ago':s<3600?Math.round(s/60)+' min ago':Math.round(s/3600)+' h ago'};
U.condLogHTML=function(m){const L=(m.condLog||[]).slice().reverse();return `<div class="card c24log"><h4>Log</h4>${L.length?L.map(e=>`<div class="c24l ${e.l?'lift':'gain'}"><span class="g">${esc(e.g)}</span><b>${esc(e.n)}</b> ${e.l?'lifted':'came on'} <span class="muted">${ago(e.t)}</span></div>`).join(''):'<p class="muted">Nothing yet. Conditions and ailments are written here as they come and go.</p>'}</div>`};

// ---------- Journal, left: Names and clues ----------
let nFilter='all',nSel=null;
U.names=function(m){const out=new Map();const add=(key,name,kind,id,sub)=>{let e=out.get(key);if(!e){e={name,kind,sub:sub||'',ids:[]};out.set(key,e)}if(!e.ids.includes(id))e.ids.push(id)};
 for(const d of m.diary||[]){const who0=String(d.title||'').replace(/^(An?|The)\s+/,'');const who=who0.charAt(0).toUpperCase()+who0.slice(1);if(who)add('b:'+who,who,'being',d.id);const B=SC.BIOMES[d.bi];if(B)add('p:'+B.name,B.name,'place',d.id,'ring '+(d.ring|0))}
 return [...out.values()]};
function buildNames(){const W=UI._makeWin('namesWin','Names and clues',{key:'names',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(380px,94vw)'}});UI._WINS.names=W;
 W.render=function(){const g=G(),m=g&&g.me;if(!m)return;const L=U.names(m).filter(e=>nFilter==='all'||e.kind===nFilter.slice(0,-1)||(nFilter==='kennings'&&e.kind==='kenning'));
  W.body.innerHTML=`<div class="info">Every being and place your diary has met, with the entries it turned up in. Kennings and the names behind them gather here as the story finds them.</div>
  <div class="dy-bar"><div class="seg">${['all','beings','places','kennings'].map(f=>`<button class="${nFilter===f?'on':''}" data-f="${f}">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div></div>
  <div class="n24list">${L.length?L.map(e=>`<div class="n24 ${nSel&&e.ids.includes(nSel)?'lit':''}" data-ids="${e.ids.join(',')}"><b>${esc(e.name)}</b> <span class="muted">${e.kind}${e.sub?' · '+esc(e.sub):''}</span><span class="n24ids">${e.ids.map(i=>'#'+i).join(' ')}</span></div>`).join(''):`<p class="muted">${nFilter==='kennings'?'No kennings yet.':'Nothing yet. Names gather here as your diary fills.'}</p>`}</div>`;
  W.body.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{nFilter=b.dataset.f;W.render()});
  W.body.querySelectorAll('.n24').forEach(r=>r.onclick=()=>{const ids=r.dataset.ids.split(',').map(Number);U.lightDiary(ids);W.body.querySelectorAll('.n24').forEach(x=>x.classList.toggle('lit',x===r))})}}
// highlight links: names → diary entries, diary entry → names
U.lightDiary=function(ids){const w=$('diaryWin');if(!w)return;let first=null;w.querySelectorAll('.dy-e').forEach(e=>{const on=ids.includes(+e.dataset.id);e.classList.toggle('lit24',on);if(on&&!first)first=e});if(first)first.scrollIntoView({block:'nearest',behavior:'smooth'})};
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('#diaryWin .dy-e');if(!d)return;nSel=+d.dataset.id;const W=UI._WINS&&UI._WINS.names;if(W&&UI.isOpen('names'))W.render();
 document.querySelectorAll('#diaryWin .dy-e').forEach(x=>x.classList.toggle('lit24',x===d))},true);

// ---------- build hooks ----------
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{buildNames();
  const CW=UI._WINS.conds;if(CW&&!CW._log){const or=CW.render;CW.render=function(){or.apply(this,arguments);const m=G()&&G().me;if(m)CW.body.insertAdjacentHTML('beforeend',U.condLogHTML(m))};CW._log=1}
  const CH=UI._WINS.char22;if(CH&&!CH._fig){const or=CH.render;CH.render=function(){or.apply(this,arguments);const n=CH.body.querySelector('.c22name');if(n&&!n.querySelector('.c22fig')){const f=document.createElement('div');f.className='c22fig';n.prepend(f)}U.refreshFigs()};CH._fig=1}
 }catch(e){console.error(e)}return r}}
})();
