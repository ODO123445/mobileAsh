// mAsh 0.30.16 — the Journal's Record and Quests panels (asked 26 Dec 2026).
// Record: every event the game reports (each line that reaches the Updates and Events box: picking things up, crafting,
// fights, travel, the Nisse...) kept one line each per character, newest first, with category filters and a search.
// Quests: the Journal's left column, the leads and jobs from the HUD's Quests box plus the quest lines you have finished.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const J=SC.J30={};
// ---------- categories ----------
const CATS=[
 ['combat','Combat',/\b(hit|hits|damage|slain|slay|kill|attack|dodge|miss|crit|defeat|strike|block|hostile|ambush|fight|flee|wound|hurt)/i],
 ['nisse','Nisse and companions',/Nisse|companion|affinity|brings you|delivers|♥/i],
 ['craft','Crafting and building',/craft|made|forg|brew|smelt|cook|boil|built|build|placed|place |pitch/i],
 ['gather','Gathering and items',/pick|gather|chop|dig|found|you get|loot|harvest|mined|ore\b|took|take|drop|stack|sort|^\s*\+|wood|bark|stone/i],
 ['health','Health and conditions',/health|faint|thirst|hunger|hungry|cold|heat|poison|bleed|burn|warm|cool|eat|drink|rest|sleep|renew/i],
 ['travel','Travel and discovery',/Entered|discover|waypost|start point|fare|travel|ring \d|arriv|bridge|teleport|cave|ruin/i],
 ['skills','Skills and levels',/rose to|level|Expert|gift|learn/i],
 ['quests','Quests and deeds',/quest|job|Calgacus|Felix|Elder|title|epithet|tradition|freed|honour/i]];
const catOf=msg=>{for(const [k,,re] of CATS)if(re.test(msg))return k;return 'other'};
J.CATS=CATS;J.catOf=catOf;
// ---------- the store ----------
let REC=[],key='',dirty=0;
const keyNow=()=>{const g=G();return g&&g.name?'mash.rec30.'+g.name+'.'+(g.world?g.world.seed:''):''};
function load(){const k=keyNow();if(k===key)return;key=k;REC=[];if(!k)return;try{REC=JSON.parse(localStorage.getItem(k)||'[]')||[]}catch(e){REC=[]}}
function save(){if(!dirty||!key)return;dirty=0;try{localStorage.setItem(key,JSON.stringify(REC.slice(-3000)))}catch(e){REC=REC.slice(-1500)}}
setInterval(save,5000);addEventListener('beforeunload',save);
J.add=function(msg,cls){load();if(!key)return;msg=String(msg||'').trim();if(!msg)return;let d='';try{d=SC.W26&&SC.W26.dateText?SC.W26.dateText():''}catch(e){}
 REC.push({t:Date.now(),d,m:msg,c:catOf(msg),b:cls==='bad'?1:0});if(REC.length>3200)REC.splice(0,REC.length-3000);dirty=1;if(UI.isOpen&&UI.isOpen('rec30')&&W)W.render()};
J.all=()=>{load();return REC};
{const o=UI.log;UI.log=function(msg,cls){const r=o.apply(this,arguments);try{J.add(msg,cls)}catch(e){}return r}}
// ---------- Record window ----------
let W=null,QW=null;const off=new Set(JSON.parse(localStorage.getItem('mash.rec30.off')||'[]'));let q='';
const t2=ms=>{const d=new Date(ms);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})};
function build(){if(W||!UI._makeWin)return;W=UI._makeWin('rec30Win','Record',{key:'rec30',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(620px,94vw)'}});UI._WINS.rec30=W;
 W.render=function(){load();const all=REC;const cnt={};for(const e of all)cnt[e.c]=(cnt[e.c]||0)+1;
  const L=[];for(let i=all.length-1;i>=0&&L.length<500;i--){const e=all[i];if(off.has(e.c))continue;if(q&&e.m.toLowerCase().indexOf(q)<0)continue;L.push(e)}
  const chips=[...CATS.map(c=>[c[0],c[1]]),['other','Other']].map(([k,n])=>`<button class="chip${off.has(k)?'':' on'}" data-c="${k}" title="${off.has(k)?'Show':'Hide'} ${esc(n.toLowerCase())}">${esc(n)} <small>${cnt[k]||0}</small></button>`).join('');
  W.body.innerHTML=`<div class="info">Every event, one line each, newest first. Turn a kind off to hide it.</div>
  <div class="r30bar"><input class="c25in r30q" placeholder="Search the record" value="${esc(q)}"><button class="btn sm r30all">Show all</button><button class="btn sm r30cb" title="Hide every combat line">Hide combat</button></div>
  <div class="c25chips r30chips">${chips}</div>
  <div class="r30list">${L.length?L.map(e=>`<div class="r30e r30-${e.c}${e.b?' bad':''}"><span class="r30t">${esc(t2(e.t))}${e.d?' · '+esc(e.d):''}</span><span class="r30m">${esc(e.m)}</span></div>`).join(''):'<p class="dim">Nothing to show'+(all.length?' with these filters.':' yet. Events are kept from now on.')+'</p>'}</div>
  <div class="dim r30n">${L.length} shown of ${all.length}${all.length>=3000?' (the oldest are let go after 3,000)':''}</div>`;
  W.body.querySelectorAll('.r30chips .chip').forEach(b=>b.onclick=()=>{const k=b.dataset.c;off.has(k)?off.delete(k):off.add(k);localStorage.setItem('mash.rec30.off',JSON.stringify([...off]));W.render()});
  W.body.querySelector('.r30all').onclick=()=>{off.clear();q='';localStorage.setItem('mash.rec30.off','[]');W.render()};
  W.body.querySelector('.r30cb').onclick=()=>{off.add('combat');localStorage.setItem('mash.rec30.off',JSON.stringify([...off]));W.render()};
  const qi=W.body.querySelector('.r30q');qi.oninput=()=>{q=qi.value.toLowerCase();clearTimeout(qi._t);qi._t=setTimeout(()=>{W.render();const n=W.body.querySelector('.r30q');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)};
  if(UI.FS&&UI.FS.swapBtn&&UI.FS.cur==='journal')UI.FS.swapBtn(W)};
}
// ---------- Quests window ----------
function buildQ(){if(QW||!UI._makeWin)return;QW=UI._makeWin('quest30Win','Quests',{key:'quests30',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(380px,94vw)'}});UI._WINS.quests30=QW;
 QW.render=function(){const lines=sel=>[...document.querySelectorAll(sel)].filter(d=>!d.querySelector('div')).map(d=>d.textContent.trim()).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
  const qs=lines('#q22q div'),js=lines('#q22j div');load();const done=REC.filter(e=>e.c==='quests').slice(-12).reverse();
  const h=QW.body.innerHTML=`<div class="info">Leads to follow, never orders. The same list as the Quests box on your screen, with what you have done.</div>
  <div class="c25h"><span>Leads</span></div><div class="well c25w q30l">${qs.length?qs.map(s=>`<div class="line"><span>◇ ${esc(s)}</span></div>`).join(''):'<p class="dim">No leads right now.</p>'}</div>
  <div class="c25h"><span>Jobs</span><small>materials asked of you</small></div><div class="well c25w q30l">${js.length?js.map(s=>`<div class="line"><span>${esc(s)}</span></div>`).join(''):'<p class="dim">No jobs taken.</p>'}</div>
  <div class="c25h"><span>Done</span><small>from your Record</small></div><div class="well c25w q30l">${done.length?done.map(e=>`<div class="line"><span>${esc(e.m)}</span><b class="dim">${esc(e.d||'')}</b></div>`).join(''):'<p class="dim">Nothing finished yet.</p>'}</div>`;
  QW._h=h}}
setInterval(()=>{try{if(QW&&UI.isOpen&&UI.isOpen('quests30')){const o=QW._h;QW.render();if(QW._h===o)return}}catch(e){}},2000);
// ---------- the Record button on the Updates and Events box ----------
setInterval(()=>{const eh=document.querySelector('#hudEvents .eh');if(!eh||eh.querySelector('.r30go'))return;const b=document.createElement('button');b.className='btn sm r30go';b.textContent='Record';b.title='Open the Record in the Journal: every event, with filters';
 b.onclick=e=>{e.stopPropagation();try{UI.FS.journalMid('rec30');UI.FS.show('journal')}catch(err){UI.open('rec30')}};eh.appendChild(b)},700);
const tryBuild=()=>{if(UI._makeWin&&UI._WINS){build();buildQ();return true}return false};
if(!tryBuild()){const t=setInterval(()=>{if(tryBuild())clearInterval(t)},200)}
})();
