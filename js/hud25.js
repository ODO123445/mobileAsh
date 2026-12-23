// mAsh 0.25.4 — HUD and Quick bag brought to the Ash boards (HUD, QuickBag), with placeholders where mAsh has no system:
// biome banner with ring, band and layer; moon and weather under the clock (placeholder weather, seeded per biome and
// 10-minute slot); Quick bag header with weight and silver, food buffs (up to three, timed; no effect yet), hotbar
// consumables with their state, sets with "worn" and V to cycle them.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));

// ---------- biome banner: ring · band · layer ----------
{const o=UI.setBiome;UI.setBiome=function(b,lvl){const r=o.apply(this,arguments);try{const m=G().me;if(!m)return r;const ring=SC.ringAt(m.x,m.y);const band=SC.bandOfRing?SC.bandOfRing(ring):null;
 const tw=SC.TIERS[SC.Craft.tierForRing(ring)];const e=$('hbSub');if(e)e.textContent=`Ring ${ring}${band!=null?' · band '+band:''} · ${SC.D26&&SC.D26.depth(m.x)>0?'Stratum '+SC.D26.depth(m.x):'Surface'} · ${tw}${lvl?' · Danger '+lvl:''}`}catch(e){}return r}}

// ---------- moon and weather (placeholder) ----------
const COLD=/frost|glacier|tundra|rime|snow|ice|taiga/i,DRY=/badland|ember|ash ?waste|dune|cinder|scorch/i;
function weather(name){const slot=Math.floor(Date.now()/600000);let h=0;for(const c of name+slot)h=(h*31+c.charCodeAt(0))>>>0;h=(h%100)/100;
 if(COLD.test(name))return h<.4?'clear':h<.7?'overcast':h<.9?'light snow':'snow';if(DRY.test(name))return h<.6?'clear':h<.85?'haze':'dust';
 return h<.4?'clear':h<.65?'overcast':h<.85?'light rain':h<.95?'fog':'rain'}
function moon(){const d=new Date().getDate();return d<15?['◐','Ny']:['◑','Ne']}
function wx(){let e=$('hud25wx');const dial=$('hudDial');if(!dial)return;if(!e){e=document.createElement('div');e.id='hud25wx';e.title='Moon and weather. Weather is a placeholder: no rain or snow falls yet.';dial.after(e)}
 const n=($('hbName')||{}).textContent||'';const [g,s]=moon();e.textContent=SC.D26&&SC.D26.under()?`${g} ${s} · underground`:`${g} ${s} · ${weather(n)}`;
 const r=dial.getBoundingClientRect();e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.bottom+4)+'px'}
setInterval(()=>{try{wx()}catch(e){}},2000);

// ---------- food buffs (placeholder: timed, no effect yet) ----------
const FB_MS=15*60000;
const kindOf=B=>{const f=String(B.food||'')+' '+(B.name||'');return /meat|fish|trout|stew|egg/i.test(f)?'Health':/berr|cake|bread|fruit|nut|plant|herb/i.test(f)?'Stamina':'Mana'};
function wrapUse(){if(!SC.game||!SC.game.use||SC.game._fb25)return false;const o=SC.game.use;SC.game._fb25=1;SC.game.use=function(s){const m=G().me;const it=SC.game.itemAt(s);const B=it&&SC.ITEMS[it.b];const before=it?(it.k||1):0;const r=o.apply(this,arguments);
 try{if(B&&(B.food||B.cat==='food')&&B.cat!=='potion'){const now2=SC.game.itemAt(s);const gone=!now2||now2!==it||(now2.k||1)<before;if(gone){m.fb=(m.fb||[]).filter(f=>f.until>Date.now());
  const n=SC.dispName({b:it.b,q:it.q,r:it.r},m.sk);const k=kindOf(B);const ex=m.fb.find(f=>f.n===n);if(ex)ex.until=Date.now()+FB_MS;else{if(m.fb.length>=3)m.fb.sort((a,b)=>a.until-b.until).shift();m.fb.push({n,k,until:Date.now()+FB_MS})}}}}catch(e){}return r};return true}
if(!wrapUse()){const iv=setInterval(()=>{if(wrapUse())clearInterval(iv)},200)}

// ---------- V cycles equipment sets ----------
addEventListener('keydown',e=>{if(e.key!=='v'&&e.key!=='V')return;if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
 const g=G();if(!g||!g.me||!SC.HUD14)return;const S=SC.HUD14.sets(g.me);const have=S.map((s,i)=>s?i:-1).filter(i=>i>=0);if(!have.length){UI.log('No saved sets yet: save what you wear from the Quick bag (I).','bad');return}
 const cur=g.me._set25==null?-1:g.me._set25;const nx=have.find(i=>i>cur);const n=nx==null?have[0]:nx;g.me._set25=n;SC.HUD14.wearSet(n);e.preventDefault()},true);
{const H=SC.HUD14;if(H&&H.wearSet){const o=H.wearSet;H.wearSet=function(n){const r=o.apply(this,arguments);try{G().me._set25=n}catch(e){}return r}}}
const worn=(m,S)=>{if(!S||!S.eq)return false;for(const k in S.eq){const it=m.eq[k];if(!it)return false;try{if(JSON.stringify(SC.pack(it))!==S.eq[k])return false}catch(e){return false}}return true};

// ---------- Quick bag to the board ----------
const left=ms=>{const s=Math.max(0,ms/1000);return s<60?Math.round(s)+' s left':Math.round(s/60)+' min left'};
function qbag(W){const g=G(),m=g&&g.me;if(!m)return;const b=W.body;const H=SC.HUD14;
 // header: weight and silver, full inventory
 const c=H.carry(m);const hd=document.createElement('div');hd.className='qb25h';
 hd.innerHTML=`<b class="${c.k<1?'over':''}">${H.fmtKg(c.w)} / ${H.fmtKg(c.lim)}</b> · ${esc(SC.silver?SC.silver(m.gold):m.gold+' silver')}<button class="btn sm" title="Full inventory (Shift+I)">⤢</button>`;
 hd.querySelector('button').onclick=()=>{UI.close&&UI.close('qbag');UI.FS&&UI.FS.show?UI.FS.show('inv'):UI.open('inv')};b.prepend(hd);
 // drop the old recent list and carrying note (the bag grid and header replace them)
 const hs=[...b.querySelectorAll('.qbh')];const rh=hs.find(x=>/Recent items/.test(x.textContent));if(rh){const l=rh.nextElementSibling;if(l&&l.classList.contains('qbl'))l.remove();rh.remove()}
 for(const n of b.querySelectorAll(':scope>.note'))if(/Carrying/.test(n.textContent))n.remove();
 // sets: worn tag and the V hint
 const sh=[...b.querySelectorAll('.qbh')].find(x=>/Equipment sets/.test(x.textContent));if(sh){sh.innerHTML='Equipment sets <small class="muted">· V cycles them</small>';const sets=H.sets(m);const rows=sh.nextElementSibling?[...sh.nextElementSibling.querySelectorAll('.qbset')]:[];
  rows.forEach((r,i)=>{if(worn(m,sets[i])){const t=document.createElement('span');t.className='qb25worn';t.textContent='worn';r.querySelector('.nm')&&r.querySelector('.nm').after(t)}})}
 // food buffs
 m.fb=(m.fb||[]).filter(f=>f.until>Date.now());const fd=document.createElement('div');fd.className='qb25f';
 fd.innerHTML=`<div class="qbh">Food <small class="muted">· up to three; no effect yet (placeholder)</small></div>`+[0,1,2].map(i=>{const f=m.fb[i];return f?`<div class="qbr"><span class="nm">${esc(f.n)} · ${f.k}</span><span class="muted">${left(f.until-Date.now())}</span></div>`:(i===m.fb.length?`<div class="qbr"><span class="nm muted">${i?'Free slot':'No food buff'}</span><button class="btn sm" data-eat>Eat…</button></div>`:'')}).join('');
 const eb=fd.querySelector('[data-eat]');if(eb)eb.onclick=()=>{const i=m.inv.findIndex(it=>{const B=it&&SC.ITEMS[it.b];return B&&(B.food||B.cat==='food')&&B.cat!=='potion'});if(i<0){UI.log('Nothing to eat in your bag.','bad');return}SC.game.use({c:'inv',i});W.render()};
 // hotbar consumables
 const hb=document.createElement('div');hb.className='qb25hb';const rows=[];if(SC.HB&&m.hb)for(const k of SC.HB.KEYS){const ref=m.hb[k];if(!ref||!String(ref).startsWith('it:'))continue;const sig=String(ref).slice(3);const n=SC.HB.count(sig);const i=SC.HB.findItem(sig);const it=i>=0?m.inv[i]:null;
  rows.push(`<div class="qbr"><span class="k">${k.toUpperCase()}</span><span class="nm">${esc(it?SC.dispName(it,m.sk):sig.split(':')[0])} ×${n}</span><span class="${n?'ok':'muted'}">${n?'ready':'none left'}</span></div>`)}
 hb.innerHTML=`<div class="qbh">Hotbar items</div>`+(rows.join('')||'<div class="muted">No items on the hotbar.</div>');
 const setsH=sh||null;if(setsH)setsH.before(fd,hb);else b.append(fd,hb);
 const ft=document.createElement('div');ft.className='qb25ft muted';ft.textContent='I · close · Shift+I or ⤢ · full inventory · the world keeps moving';b.appendChild(ft)}
function hook(){const QW=UI._WINS&&UI._WINS.qbag;if(QW&&!QW._h25){const o=QW.render;QW.render=function(){const r=o.apply(this,arguments);try{qbag(QW)}catch(e){console.error(e)}return r};QW._h25=1}}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{hook()}catch(e){console.error(e)}return r}}
// keep timers moving while it's open
setInterval(()=>{try{if(UI.isOpen&&UI.isOpen('qbag')&&!document.querySelector('#qbagWin :hover'))UI._WINS.qbag.render()}catch(e){}},5000);
})();
