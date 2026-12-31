// mAsh v0.21.19 — the Escape menu redrawn after the Ash In-game UI canvas (10 Dec 2026), after Valheim, Enshrouded and Diablo:
// the world stays visible, darkened toward the left; on the left the title ASH with an ember glow, "Paused · the world keeps
// running", the version and seed, and a column of choices (Resume, Settings, Save journal, Co-op session, Tuning, About) with
// Quit to title at the bottom; on the right, from the golden line (1/φ of the width), one window shows the open page.
// Settings carries its tabs across the top. Only while playing; on the title screen Settings opens as before.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const esc=s=>UI.esc(s);
const E22=SC.ESC22={};
const SET=[['character','Character'],['general','General'],['hud','HUD'],['keys','Controls'],['graphics','Graphics'],['audio','Audio'],['tune','Tuning']];   // 0.30.21: Character first, Overview+Gameplay merged, Tuning last
const RAIL=[['settings','Settings',''],['mp','Co-op session',''],['about','About','']];
const TITLE={saves:'Save journal',mp:'Co-op session',tune:'Tuning',about:'About'};
const on=()=>document.body.classList.contains('ui22')&&G()&&G().inGame;
function pane(){return UI._setPane?UI._setPane():null}
function build(){let d=$('esc22');if(d)return d;d=document.createElement('div');d.id='esc22';d.className='hidden';
 d.innerHTML=`<div class="e22shade"></div><svg class="e22ash" width="550" height="900" viewBox="0 0 550 900" aria-hidden="true"><g fill="#e88a3a"><circle cx="120" cy="250" r="1.6" opacity=".8"/><circle cx="300" cy="190" r="1.2" opacity=".6"/><circle cx="210" cy="120" r="2" opacity=".5"/><circle cx="380" cy="300" r="1.3" opacity=".7"/><circle cx="90" cy="420" r="1.1" opacity=".5"/></g><g fill="#b3a288"><circle cx="160" cy="330" r="1.4" opacity=".4"/><circle cx="340" cy="90" r="1.8" opacity=".35"/><circle cx="260" cy="600" r="1.2" opacity=".3"/><circle cx="420" cy="520" r="1.6" opacity=".3"/></g></svg>
  <div class="e22title"><div class="e22ash1">Ash</div><div class="e22sub"><i></i><b></b><span>Paused · the world keeps running</span></div><div class="e22ver" id="e22ver"></div></div>
  <nav class="e22rail" aria-label="Menu"><button class="btn e22resume">Resume</button><div id="e22rail"></div></nav>
  <nav class="e22leave"><button class="btn" data-a="title">Quit to title</button></nav>`;
 document.body.appendChild(d);d.querySelector('.e22resume').onclick=()=>UI.close('settings');d.querySelector('.e22shade').onclick=()=>UI.close('settings');
 d.querySelector('[data-a=title]').onclick=()=>{UI.close('settings');game().leave()};return d}
E22.render=function(){const d=build();const g=G();const p=pane();const inSet=SET.some(s=>s[0]===p);
 const ver=(document.getElementById('verTag')||{}).textContent||'';$('e22ver').textContent=`mAsh ${ver.replace(/^[^v]*v/,'v')} · Seed ${g.world?g.world.seedStr:''} · ${game().clockText?game().clockText():''}`.replace(/ · $/,'');
 const n=g.peerList?g.peerList.length:1;const notes={mp:(g.isHost?'host':'guest')+` · ${n} of 8`};
 $('e22rail').innerHTML=RAIL.map(([k,l,nt])=>{const onk=k==='settings'?inSet:p===k;return `<button class="e22r${onk?' on':''}" data-k="${k}"><span class="mk"></span>${esc(l)}<em>${esc(notes[k]||nt)}</em></button>`}).join('');
 $('e22rail').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;UI._setPane&&UI._setPane(k==='settings'?(inSet?p:'character'):k)});
 // the window: its title is the page, and Settings shows its tabs across the top
 const W=$('setWin');if(!W)return;const t=W.querySelector('.wtitle h2');if(t)t.textContent=inSet?'Settings':(TITLE[p]||'Settings');
 let row=W.querySelector('.e22tabs');if(!row){row=document.createElement('div');row.className='e22tabs';W.querySelector('.wtitle').appendChild(row)}
 row.innerHTML=inSet?SET.map(([k,l])=>`<button class="${k===p?'on':''}" data-k="${k}">${esc(l)}</button>`).join(''):'';row.querySelectorAll('button').forEach(b=>b.onclick=()=>UI._setPane(b.dataset.k))};
E22.show=function(v){const d=build();d.classList.toggle('hidden',!v);document.body.classList.toggle('esc22',!!v);if(v)E22.render()};
const oOpen=UI.open,oClose=UI.close;
UI.open=function(k){const r=oOpen.apply(this,arguments);if(k==='settings'&&on())E22.show(true);return r};
UI.close=function(k){const r=oClose.apply(this,arguments);if(k==='settings')E22.show(false);return r};
// re-render alongside the settings window
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{const W=UI._WINS.settings;if(W&&!W._e22){W._e22=1;const orr=W.render;W.render=function(){const x=orr.apply(this,arguments);if(document.body.classList.contains('esc22'))E22.render();return x}}}catch(e){console.error(e)}return r}}
})();
