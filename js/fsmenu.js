// mAsh — full-screen tabbed menu (0.12), after the In-game UI map's "Full-screen menu" (decided 20 Nov 2026):
// tab headings across the top, Q and E step between them, each tab keeps its own key, the world runs on behind it, dimmed.
// Name and level top left, silver and Close top right, key hints along the bottom. The tabs hold mAsh's existing windows,
// so everything in them works as before. Settings → HUD can switch back to separate windows.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const TABS=[
 {k:'char',n:'Character',key:'C',wins:[['char22','char22Win'],['pets','petWin'],['conds','condWin']],hint:'P jumps to Companions'},
 {k:'inv',n:'Inventory',key:'I',wins:[['inv','invWin'],['comp','compWin']]},   /* 0.30.16: the Compendium is the Inventory's right column (asked 26 Dec 2026) */
   /* 0.30.8: Character first, then Inventory (asked 26 Dec 2026) */
 {k:'craft',n:'Crafting',key:'K',wins:[['rings','ringsWin']]},   /* 0.23.2: the crafting rings are the Crafting tab; the classic window opens from them */
 {k:'skills',n:'Skills',key:'U',wins:[['gifts','giftWin']]},
 {k:'book',n:'Spellbook',key:'Y',wins:[['realms22','realms22Win'],['book','bookWin']]},
 {k:'music',n:'Music',key:'',wins:[['music22','music22Win']]},   /* 0.30.8: B opens the Quick bag; Music has no key of its own */
 {k:'journal',n:'Journal',key:'J',wins:[['quests30','quest30Win'],['diary','diaryWin'],['names','namesWin']]},   /* 0.30.16: Quests left, Diary / Traditions / Record middle, Names and clues right */
   /* 0.24.2: three sections (12 Dec 2026) */
 {k:'map',n:'World map',key:'M',wins:[['map','mapWin']]}];
/* v0.21.18 (Ash In-game UI, 10 Dec 2026): eight tabs, Skills on U and Spellbook on Y; the old Skills window still opens on its own */
const TABOF={};for(const t of TABS)for(const [w] of t.wins)TABOF[w]=t;
const FS=UI.FS={cur:null,el:null};
FS.chestOver=function(){setTimeout(()=>{const c=$('chestWin'),col=document.querySelector('#invWin .invwrap>*:nth-child(3)');if(!c||!col||c.classList.contains('hidden'))return;const r=col.getBoundingClientRect();
 c.classList.add('c30over');if(FS.el&&c.parentElement!==FS.el)FS.el.appendChild(c);Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',transform:'none',zIndex:'9000'})},60)};
FS.chestOff=function(){const c=$('chestWin');if(c&&c.classList.contains('c30over')){c.classList.remove('c30over');if($('wins'))$('wins').appendChild(c);Object.assign(c.style,{position:'',left:'calc(50% + 330px)',top:'50%',width:'',height:'',transform:'translate(-50%,-50%)',zIndex:''})}};
// 0.30.8: Traditions is a column of the Journal, in the middle, swapped with the Diary (asked 26 Dec 2026)
{const JT=TABS.find(t=>t.k==='journal');TABOF.trads=JT;FS.jMid='diary';
 const MIDS={diary:['diary','diaryWin'],trads:['trads','tradWin'],rec30:['rec30','rec30Win']};TABOF.rec30=JT;
 FS.journalMid=function(k){k=MIDS[k]?k:'diary';if(FS.jMid===k&&JT.wins[1][0]===k)return;const old=JT.wins[1];FS.jMid=k;JT.wins[1]=MIDS[k];
  if(FS.cur==='journal'){park(old[0],old[1]);FS.show('journal')}};
 // 0.30.16: three buttons at the top of the middle column: Diary, Traditions, Record
 FS.swapBtn=function(W){if(!W||!W.body||W.body.querySelector('.j30swap'))return;const d=document.createElement('div');d.className='seg j30swap';
  for(const [k,n,t] of [['diary','Diary','Your diary'],['trads','Traditions','The traditions and your standing with them'],['rec30','Record','Every event, one line each, with filters']]){const b=document.createElement('button');b.textContent=n;b.title=t;if(FS.jMid===k)b.className='on';b.onclick=()=>FS.journalMid(k);d.appendChild(b)}
  W.body.prepend(d)}}
setInterval(()=>{document.body.classList.toggle('fs30craft',FS.cur==='craft'&&!!FS.el&&!FS.el.classList.contains('hidden'))},150);
setInterval(()=>{if(FS.cur!=='journal'||!UI._WINS)return;const W=UI._WINS[FS.jMid];FS.swapBtn(W)},400);
// Conditions (Character tab, right column in Ash): what encounters have left on you
function buildConds(){const W=UI._makeWin('condWin','Conditions',{key:'conds',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(420px,94vw)'}});UI._WINS.conds=W;
 W.render=function(){const G=SC.G,m=G&&G.me;const b=W.body;if(!m)return;const act=SC.condActive(m);const a=SC.condAttrs(m);
  b.innerHTML=`<div class="info">Encounters can leave a mark on you. Each shows in how people speak to you and nudges one attribute while it lasts (in mAsh: Might → attack, Grace → speed, Vigour → health, Wits → magic). A day is one 26-minute cycle.</div>
  <div class="cattrs">${['Might','Grace','Vigour','Wits'].map(k=>`<span class="${a[k]>0?'up':a[k]<0?'down':''}"><b>${k}</b> ${a[k]>0?'+':''}${a[k]}</span>`).join('')}</div>
  ${act.length?act.map(([k,C,v])=>`<div class="card cond-row ${C.good?'good':'bad'}"><div class="cg">${C.g}</div><div><h4>${C.n}</h4><p>${C.look}. <i>${C.react}.</i></p><p class="muted">${C.at} ${C.v>0?'+':''}${C.v} · ${SC.condLeft(v)}${C.lift?' · lifted by '+C.lift:''}</p></div></div>`).join(''):'<p class="muted">No conditions yet. Encounters give them: listening, oaths kept or broken, fleeing, kindness.</p>'}`};
 setInterval(()=>{if(UI.isOpen('conds'))W.render()},5000)}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{buildConds()}catch(e){console.error(e)}return r}}
const on=()=>!UI.S||UI.S.fsMenu!==false;
const oOpen=UI.open,oClose=UI.close;
let busy=false;   // our own open/close calls skip the wrappers

function build(){if(FS.el)return FS.el;const d=document.createElement('div');d.id='fsMenu';d.className='hidden';
 d.innerHTML=`<div class="fsdim"></div><div class="fsframe frame">
  <div class="fshead"><div class="fsme"><b id="fsName"></b><span id="fsLvl"></span></div>
   <div class="fstabs"><svg class="fswood" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 940 64"><path d="M0 0 H940 V40 C 860 50 760 46 640 52 C 520 58 420 50 300 54 C 180 58 80 48 0 56 Z"/><path class="lip" d="M0 56 C 80 48 180 58 300 54 C 420 50 520 58 640 52 C 760 46 860 50 940 40" fill="none"/></svg><kbd class="fsq">Q</kbd>${TABS.map(t=>`<button class="fstab" data-t="${t.k}">${t.n}<i>${t.key}</i></button>`).join('')}<kbd class="fsq">E</kbd></div>
   <div class="fsright"><span id="fsSilver"></span><button class="btn" data-a="x">Close <i>Esc</i></button></div></div>
  <div class="fsbody" id="fsBody"></div>
  <div class="fsfoot" id="fsFoot"></div></div>`;
 document.body.appendChild(d);FS.el=d;
 d.querySelectorAll('.fstab').forEach(b=>b.onclick=()=>FS.show(b.dataset.t));
 d.querySelector('[data-a=x]').onclick=()=>FS.close();
 d.querySelector('.fsdim').onclick=()=>FS.close();
 return d}
function park(k,id){const r=$(id);if(!r)return;if(r.classList.contains('infs')){r.classList.remove('infs');$('wins').appendChild(r)}busy=true;try{oClose(k)}finally{busy=false}}
FS.header=function(){if(!FS.el||!FS.cur)return;const G=SC.G,m=G&&G.me;if(!m)return;
 $('fsName').innerHTML=G.nick?`${G.nick.replace(/[<>&]/g,'')}<sub>${(G.name||'').replace(/[<>&]/g,'')}</sub>`:(G.name||'Traveler').replace(/[<>&]/g,'');$('fsLvl').textContent='Level '+m.sk.reduce((a,b)=>a+b,0)+(m.ham?' · '+m.ham.side+' · '+m.ham.animal:'');$('fsSilver').textContent=SC.silver?SC.silver(m.gold|0):((m.gold|0)+' silver');
 const T=TABS.find(t=>t.k===FS.cur);$('fsFoot').innerHTML=`<span><kbd>Q</kbd> <kbd>E</kbd> change tab</span>${TABS.map(t=>`<span><kbd>${t.key}</kbd> ${t.n}</span>`).join('')}<span><kbd>Esc</kbd> close</span>${T&&T.hint?`<span class="muted">${T.hint}</span>`:''}`};
FS.show=function(tk,focus){const T=TABS.find(t=>t.k===tk);if(!T)return;build();
 for(const t of TABS)if(t!==T)for(const [k,id] of t.wins)if(UI.isOpen(k)||($(id)&&$(id).classList.contains('infs')))park(k,id);
 const was=FS.cur;FS.cur=tk;const body=$('fsBody');body.dataset.n=T.wins.length;
 for(const [k,id] of T.wins){busy=true;try{oOpen(k)}finally{busy=false}const r=$(id);if(!r)continue;r.classList.add('infs');if(r.parentElement!==body)body.appendChild(r);r.style.zIndex=''}
 if(focus){const r=$(T.wins.find(w=>w[0]===focus)?.[1]);if(r)r.scrollIntoView({block:'nearest'})}
 if(!was)SC.sfx&&SC.sfx('ui_open',{vol:.45,gap:120});FS.el.classList.remove('hidden');document.body.classList.add('fsopen');
 FS.el.querySelectorAll('.fstab').forEach(b=>b.classList.toggle('on',b.dataset.t===tk));FS.header();
 // the map canvas sizes itself from its box: let it settle, then redraw
 if(tk==='map')setTimeout(()=>{try{UI.isOpen('map')&&busy===false&&oOpen('map')}catch(e){}},30)};
FS.close=function(){if(!FS.cur)return;if(SC.G&&SC.G.chest&&UI.isOpen('chest')){FS.chestOff();oClose('chest')}for(const t of TABS)for(const [k,id] of t.wins)if(UI.isOpen(k)||($(id)&&$(id).classList.contains('infs')))park(k,id);
{const oc=FS.close;FS.close=function(){const r=oc.apply(this,arguments);try{SC.UI25&&SC.UI25.unplace&&SC.UI25.unplace()}catch(e){}return r}}   // 0.30.20: windows get their own placement back
 FS.cur=null;if(FS.el)FS.el.classList.add('hidden');document.body.classList.remove('fsopen');SC.sfx&&SC.sfx('ui_close',{vol:.35,gap:120});UI.tipHide&&UI.tipHide()};
FS.step=function(d){const i=TABS.findIndex(t=>t.k===FS.cur);FS.show(TABS[(i+d+TABS.length)%TABS.length].k)};

// a container (chest, storage, a tent's shelf) opens beside a small bag window rather than the full-screen menu (0.12.3)
const bagMode=on=>{const el=$('invWin');if(!el)return;if(on&&!el.classList.contains('cbag')){/* 0.30.8: the board leaves inline sizes and offsets on the window and its columns; the small bag window must not inherit them */for(const n of [el,...el.querySelectorAll('.wbody,.invwrap,.invwrap>*,.invwrap>*>*')]){if(n.style.cssText){n.dataset.b30=n.style.cssText;n.style.cssText=''}}}
 if(!on&&el.classList.contains('cbag')){for(const n of el.querySelectorAll('[data-b30]')){n.style.cssText=n.dataset.b30;delete n.dataset.b30}if(el.dataset.b30){el.style.cssText=el.dataset.b30;delete el.dataset.b30}}el.classList.toggle('cbag',on);const t=el.querySelector('.wtitle h2');if(t)t.textContent=on?'Bag':'Inventory'};
UI.open=function(k){if((k==='trads'||k==='diary'||k==='rec30')&&FS.journalMid){FS.journalMid(k)}
 /* 0.30.8: a container opens with the full Inventory, the container laid over the Inspect column (the small bag window broke after the board had laid out the Inventory) */
 if(!busy&&k==='inv'&&SC.G&&SC.G.chest&&on()){bagMode(false);FS.show('inv');FS.chestOver();return}
 if(!busy&&k==='chest'&&FS.cur==='inv'){const r=oOpen('chest');FS.chestOver();return r}
 if(!busy&&k==='inv'&&SC.G&&SC.G.chest){if(FS.cur)FS.close();bagMode(true);busy=true;try{return oOpen('inv')}finally{busy=false}}
 if(!busy&&on()&&TABOF[k]){bagMode(false);FS.show(TABOF[k].k,k);return}return oOpen(k)};
UI.close=function(k){if(k==='chest')FS.chestOff();if(k==='chest'){const r=oClose(k);const el=$('invWin');if(el&&el.classList.contains('cbag')){busy=true;try{oClose('inv')}finally{busy=false}bagMode(false)}return r}
 if(k==='inv'&&$('invWin')&&$('invWin').classList.contains('cbag')){const r=oClose(k);bagMode(false);return r}if(!busy&&FS.cur&&TABOF[k]&&TABOF[k].k===FS.cur){FS.close();return}if(!busy&&FS.cur&&TABOF[k]){const r=$(TABOF[k].wins.find(w=>w[0]===k)[1]);if(r&&r.classList.contains('infs'))return}return oClose(k)};
// switching the setting off mid-game puts everything back as windows
FS.setOn=function(v){UI.S.fsMenu=!!v;UI.saveSettings&&UI.saveSettings();if(!v)FS.close()};

// Q / E step tabs, Esc closes; nothing reaches the game while typing in a field
addEventListener('keydown',e=>{if(!FS.cur)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
 const k=e.key.toLowerCase();if(k==='q'||k==='e'){e.preventDefault();e.stopImmediatePropagation();FS.step(k==='e'?1:-1)}
 else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();FS.close()}},true);
setInterval(()=>{if(FS.cur)FS.header()},500);
})();
