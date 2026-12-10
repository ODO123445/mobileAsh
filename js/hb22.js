// mAsh v0.21.16 — the bottom bar and hotbar from the Ash In-game UI canvas (decided 10 Dec 2026):
// a wavy dark-wood bar across the screen, the Health crescent on the left with slot Z inside it and the Mana crescent on the
// right with slot X. The hotbar runs 1 top left, 2 under it, then 3, 4, 5 to the right; on the other side 0 top right,
// 9 under it, then 8, 7, 6 to the left. Any slot takes anything (abilities, spells, potions, food, gear, tools), and an item
// on the hotbar stays in the bag, marked with its slot. Drag a slot onto another (or right-click one, then click another)
// to swap them; the hotbar tethers regrow over 2 s: a red-veined vine from Health, a blue-veined mould strand from Mana.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const esc=s=>UI.esc(s);
const HB=SC.HB={};
HB.KEYS=['z','x','1','2','3','4','5','6','7','8','9','0'];
const LABEL=k=>k.toUpperCase();
// grid places inside the hotbar (row, column): left 1 / 2 3 4 5, right 0 / 9 8 7 6, stamina between 1 and 0
const PLACE={'1':[1,1],'2':[2,1],'3':[2,2],'4':[2,3],'5':[2,4],'6':[2,6],'7':[2,7],'8':[2,8],'9':[2,9],'0':[1,9]};
const sigOf=it=>it.b+(it.e?':'+JSON.stringify(it.e):'');
HB.sigOf=sigOf;

// ---------- the model: m.hb maps each key to a reference ----------
// a:<action> dig, blink, bamf, potion · ab:<ability> · sp:<spell index> · it:<item signature>
HB.migrate=function(m){if(m.hb&&typeof m.hb==='object')return m.hb;const q=m.quick||[],qi=m.qi||[];const r=x=>!x?'':String(x).startsWith('sp:')?x:'ab:'+x;
 m.hb={z:'a:potion',x:'',1:'a:dig',2:'a:blink',3:'a:bamf',4:r(q[0]),5:r(q[1]),6:r(q[2]),7:qi[0]?'it:'+qi[0]:'',8:qi[1]?'it:'+qi[1]:'',9:qi[2]?'it:'+qi[2]:'',0:r(q[3])};
 if(!m.hb.x){const mead=(m.inv||[]).find(it=>it&&it.b==='misc.mead');m.hb.x=mead?'it:'+sigOf(mead):''}
 return m.hb};
HB.get=k=>{const m=G()&&G().me;if(!m)return '';return HB.migrate(m)[k]||''};
HB.keyOf=ref=>{const m=G()&&G().me;if(!m)return null;const hb=HB.migrate(m);for(const k of HB.KEYS)if(hb[k]===ref)return k;return null};
HB.badgeFor=it=>{if(!it||!G()||!G().me)return '';const hb=HB.migrate(G().me);const s='it:'+sigOf(it),b='it:'+it.b;for(const k of HB.KEYS){const r=hb[k];if(r&&(r===s||r===b||(r.startsWith(b+':')&&s===r)))return LABEL(k)}return ''};
const ORDER=['1','2','3','4','5','6','7','8','9','0','z','x'];
HB.put=function(ref,k){const m=G().me;const hb=HB.migrate(m);if(!ref)return;const was=HB.keyOf(ref);
 if(k==null){if(was){UI.log(`That's already on the hotbar (${LABEL(was)}).`);return was}k=ORDER.find(x=>!hb[x]);if(!k){UI.log('The hotbar is full: drag onto a slot to replace it, or right-click a slot and clear it first.','bad');return null}}
 if(was&&was!==k){hb[was]=hb[k]||''}hb[k]=ref;G().dirty=true;HB.regrow();UI.updateHot();UI.log(`${HB.name(ref)} is on hotbar ${LABEL(k)}.`);refreshBag();return k};
HB.clear=function(k){const m=G().me;HB.migrate(m)[k]='';G().dirty=true;HB.regrow();UI.updateHot();refreshBag()};
HB.swap=function(a,b){if(a===b)return;const hb=HB.migrate(G().me);const t=hb[a]||'';hb[a]=hb[b]||'';hb[b]=t;G().dirty=true;HB.regrow();UI.updateHot();refreshBag();SC.sfx&&SC.sfx('ui_click',{vol:.3,gap:80})};
function refreshBag(){try{if(UI.isOpen('inv')&&UI._WINS.inv)UI._WINS.inv.render()}catch(e){}}
// spells are referred to by index: keep the hotbar right when one is forgotten
HB.spellForgotten=function(i){const hb=HB.migrate(G().me);for(const k of HB.KEYS){const r=hb[k]||'';if(!r.startsWith('sp:'))continue;const n=+r.slice(3);if(n===i)hb[k]='';else if(n>i)hb[k]='sp:'+(n-1)}UI.updateHot()};

// ---------- what a reference is ----------
const act=k=>SC.ACTIONS.find(x=>x.k===k);
HB.findItem=function(sig){const inv=G().me.inv;for(let i=0;i<inv.length;i++){const it=inv[i];if(it&&sigOf(it)===sig)return i}const b=sig.split(':')[0];for(let i=0;i<inv.length;i++){const it=inv[i];if(it&&it.b===b)return i}return -1};
HB.count=function(sig){const b=sig.split(':')[0];let n=0;for(const it of G().me.inv)if(it&&(sigOf(it)===sig||it.b===b))n+=it.k||1;return n};
HB.info=function(ref){const g=G(),m=g.me;const o={ic:'',nm:'',cost:'',lock:false,n:'',hp:false,mp:false,cd:0};if(!ref)return o;
 const [t,...rest]=ref.split(':');const v=rest.join(':');
 if(t==='a'){const A=act(v);const HI={dig:'c_mining',blink:'s_blink',bamf:'s_lightning_strike',potion:'r_potion'}[v];const hu=HI&&SC.paintedIcons!==false?SC.imgURL(HI):null;
  o.ic=UI.icoHTML(hu,{dig:'⛏',blink:'✧',bamf:'✺',potion:'⚗'}[v]||'•');o.nm=A?A.n:v;if(A&&A.mp){o.cost=A.mp+' MP';o.mp=true}if(A&&A.sk&&m.sk[SC.SKI[A.sk]]<A.lv)o.lock=true;if(v==='potion')o.hp=true;o.tip=A?A.n+': '+A.d:v;return o}
 if(t==='ab'){const A=SC.ABI[v];if(!A){o.nm='?';return o}o.ic=UI.icoHTML(SC.abImg(v),UI.abIcon(v));o.nm=A.n;if(A.mp){o.cost=A.mp+' MP';o.mp=true}o.lock=!SC.hasAb(m.sk,v);o.cd=SC.P.cdLeft(v)/((A.cd||2.5)*1000);
  let d='';try{d=typeof A.d==='function'?A.d(1):String(A.d||'')}catch(e){}if(/\bheal|regenerat|mend/i.test(d))o.hp=true;o.tip=A.n;return o}
 if(t==='sp'){const sp=m.spells[+v];if(!sp){o.nm='?';return o}o.ic=UI.icoHTML(SC.spellImg(sp),'✶');o.nm=sp.n;o.cost=SC.P.spellCost(sp)+' MP';o.mp=true;o.cd=SC.P.cdLeft('sp'+v)/2500;o.tip=sp.n;return o}
 if(t==='it'){const i=HB.findItem(v);const b=v.split(':')[0];const B=SC.ITEMS[b];const it=i>=0?m.inv[i]:null;const n=HB.count(v);
  o.ic=it?`<img class="pimg" src="${SC.iconURL(it,40)}" alt="">`:(B?`<span class="muted">${esc((B.n||b)[0])}</span>`:'');o.nm=it?SC.stats(it).name:(B?B.n:b);o.n=B&&B.stack?String(n):'';o.lock=!it;
  if(B&&(B.cat==='potion'||b==='misc.bread'))o.hp=true;if(b==='misc.mead')o.mp=true;o.tip=o.nm+(B&&B.stack?` (${n} left)`:'')+(it?'':' · none in your bag');return o}
 return o};
HB.name=ref=>HB.info(ref).nm||'Empty';
let icd=0;
HB.use=function(k){const g=G();if(!g||!g.inGame)return;const ref=HB.get(k);if(!ref){UI.log(`Hotbar ${LABEL(k)} is empty: drag anything onto it from your bag, Skills or Spellbook.`,'bad');return}
 const [t,...rest]=ref.split(':');const v=rest.join(':');HB.flash(k);
 if(t==='a')return game().action(v);
 if(t==='ab'){SC.sfx('cast',{vol:.45,gap:200});return SC.P.cast(v)}
 if(t==='sp'){SC.sfx('cast',{vol:.45,gap:200});return SC.P.castSpell(+v)}
 if(t==='it'){if(performance.now()<icd)return;const i=HB.findItem(v);if(i<0){UI.log('You have none of that left.','bad');return}icd=performance.now()+600;return game().use({c:'inv',i})}};
HB.flash=k=>{const e=document.querySelector(`#hudHot .hs[data-k="${k}"]`);if(e){e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl')}};
// for the tethers (hud14): does this slot draw on or restore Health or Mana?
HB.slotUse=k=>{const o=HB.info(HB.get(k));return {hp:!!o.hp,mp:!!o.mp}};
HB.regrow=()=>{if(SC.HUD14&&SC.HUD14.growTethers)SC.HUD14.growTethers()};

// ---------- build ----------
let picked=null;
function slotEl(k){const h=UI._h;const b=h('div','hs');b.dataset.k=k;b.dataset.a='h:'+k;b.innerHTML=`<span class="k">${LABEL(k)}</span><span class="g"></span><span class="c"></span><span class="n"></span><i class="cdv"></i>`;
 b.addEventListener('click',e=>{if(picked&&picked!==k){const p=picked;picked=null;markPick();HB.swap(p,k);return}if(picked===k){picked=null;markPick();return}HB.use(k)});
 b.addEventListener('contextmenu',e=>{e.preventDefault();if(e.shiftKey){HB.clear(k);return}picked=picked===k?null:k;markPick();if(picked)UI.log(`Moving hotbar ${LABEL(k)}: click another slot to swap. Shift + right-click clears a slot.`)});
 b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/x-hb',k);e.dataTransfer.effectAllowed='move'});
 b.addEventListener('dragover',e=>{e.preventDefault();b.classList.add('dropok')});b.addEventListener('dragleave',()=>b.classList.remove('dropok'));
 b.addEventListener('drop',e=>{e.preventDefault();b.classList.remove('dropok');const from=e.dataTransfer.getData('text/x-hb');if(from){HB.swap(from,k);return}const ref=e.dataTransfer.getData('text/x-hbref');if(ref)HB.put(ref,k)});
 return b}
function markPick(){document.querySelectorAll('#hudHot .hs').forEach(e=>e.classList.toggle('picked',e.dataset.k===picked))}
HB.build=function(){const bot=$('hudBottom');if(!bot||bot.dataset.v==='22')return;bot.dataset.v='22';document.body.classList.add('ui22');
 const hp=$('orbHp'),mp=$('orbMp'),hot=$('hudHot');
 // the wood: an SVG strip redrawn to the window's width so it rises under each crescent
 const wood=document.createElementNS('http://www.w3.org/2000/svg','svg');wood.id='bbWood';wood.setAttribute('aria-hidden','true');bot.insertBefore(wood,bot.firstChild);
 // crescents: the fill is masked to a crescent; Z and X sit in the dark bite
 for(const [o,k] of [[hp,'z'],[mp,'x']]){o.classList.add('cres');const s=slotEl(k);s.classList.add('cslot');o.appendChild(s)}
 let sta=$('hudSta');if(!sta){sta=UI._h('div','stabar');sta.id='hudSta';sta.innerHTML='<i></i>';sta.title='Stamina: hold Shift to sprint'}hot.innerHTML='';
 for(const k of ['1','2','3','4','5','6','7','8','9','0']){const s=slotEl(k);const P=PLACE[k];s.style.gridRow=P[0];s.style.gridColumn=P[1];hot.appendChild(s)}
 if(sta){sta.style.gridRow='1';sta.style.gridColumn='2 / 9';hot.appendChild(sta)}
 HB.layout();addEventListener('resize',HB.layout)};
HB.layout=function(){const sv=$('bbWood');if(!sv)return;const W=innerWidth,c=W/2,Hh=118;const L=c-270,R=c+270;sv.setAttribute('viewBox',`0 0 ${W} ${Hh}`);sv.setAttribute('width',W);sv.setAttribute('height',Hh);
 const y0=Hh-24,yp=Hh-64;const d=`M0 ${y0} C ${L*.4} ${y0-8} ${L*.75} ${y0+4} ${L-70} ${y0-4} C ${L-40} ${y0-8} ${L-28} ${yp} ${L} ${yp-4} C ${L+50} ${yp-10} ${c-150} ${y0-14} ${c} ${y0-12} C ${c+150} ${y0-14} ${R-50} ${yp-10} ${R} ${yp-4} C ${R+28} ${yp} ${R+40} ${y0-8} ${R+70} ${y0-4} C ${R+(W-R)*.25} ${y0+4} ${R+(W-R)*.6} ${y0-8} ${W} ${y0} L ${W} ${Hh} L 0 ${Hh} Z`;
 const top=d.split(' L ')[0];
 sv.innerHTML=`<defs><linearGradient id="bbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1d11"/><stop offset=".38" stop-color="#170f08"/><stop offset="1" stop-color="#090503"/></linearGradient>
  <pattern id="bbgr" width="13" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-.6)"><rect width="13" height="6" fill="none"/><rect y="0" width="13" height="1.2" fill="rgba(0,0,0,.35)"/><rect y="3" width="7" height=".6" fill="rgba(255,220,170,.05)"/></pattern></defs>
  <path d="${d}" fill="url(#bbg)"/><path d="${d}" fill="url(#bbgr)"/><path d="${top}" fill="none" stroke="#8a6438" stroke-width="1.5"/><path d="${top}" transform="translate(0 3)" fill="none" stroke="rgba(255,220,170,.12)" stroke-width="1"/>`;
 HB.regrow()};

// ---------- drawing the slots ----------
HB.update=function(){const g=G();if(!g||!g.me)return;HB.migrate(g.me);
 for(const b of document.querySelectorAll('.hs[data-k]')){const k=b.dataset.k;const ref=HB.get(k);const o=HB.info(ref);const gg=b.querySelector('.g');if(gg._ic!==o.ic){gg.innerHTML=o.ic;gg._ic=o.ic}
  b.querySelector('.c').textContent=o.cost||'';b.querySelector('.n').textContent=o.n||'';b.classList.toggle('empty',!ref);b.classList.toggle('locked',!!ref&&o.lock);
  b.title=ref?`${o.tip||o.nm} · ${LABEL(k)} to use · drag or right-click to move`:`Hotbar ${LABEL(k)}: drag anything here from your bag, Skills or Spellbook`;
  const cv=b.querySelector('.cdv');cv.style.height=o.cd>0?Math.min(100,o.cd*100)+'%':'0'}};
const oUpd=UI.updateHot;UI.updateHot=function(){if(document.body.classList.contains('ui22')){HB.update();return}return oUpd.apply(this,arguments)};
UI.hotGradient=function(){};

// ---------- keys ----------
HB.key=function(e,k){if(!HB.KEYS.includes(k))return false;HB.use(k);return true};

// hook into the HUD build
const oInit=UI.initHud;UI.initHud=function(){const r=oInit.apply(this,arguments);try{HB.build();HB.update()}catch(e){console.error(e)}return r};
// saved HUD positions from the old two-box hotbar no longer fit: clear them once
try{if(!localStorage.getItem('mash.ui22')){const o=JSON.parse(localStorage.getItem('mash.ui')||'null');if(o&&o.els){for(const id of ['hudHot','orbHp','orbMp'])delete o.els[id];localStorage.setItem('mash.ui',JSON.stringify(o))}localStorage.setItem('mash.ui22','1')}}catch(e){}
})();
