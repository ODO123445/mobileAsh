// mAsh 0.30.20 — Quick-craft (GDD, decided 31 Dec 2026): a small pop-up like the Quick bag for disposable things.
// Four kinds (Bag, Ammo, Snack, Tool) and four rows, top to bottom: Type (a limited Form), Material (the primary
// material), Binding (thread for a bag, the fletching binding on an arrow, the rope round a torch…) and Element.
// No Process step: Quick-craft never heats, folds or quenches. Shift+K opens it. Defaults for the GDD's open points:
// Quick-craft items take the usual Level from their materials, carry the maker's name, and are never imbued.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G,game=()=>SC.game;const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
// ---------- new item bases: ammunition and snacks ----------
const add=o=>{SC.ITEMS[o.id]=Object.assign({cat:'misc',stack:true,val:2,qc:1},o)};
add({id:'qc.arrow',name:'Arrows',icon:'feather',col:['#7a5a3a','#d8c8a0'],desc:'Quick-crafted arrows. Bows do not spend ammunition in mAsh yet.'});
add({id:'qc.dart',name:'Throwing Darts',icon:'spear',col:['#6b6b6b','#c8c0b0'],desc:'Quick-crafted darts. Thrown weapons are not in mAsh yet.'});
add({id:'qc.shot',name:'Sling Stones',icon:'stone',col:['#7a7a72','#b8b0a0'],desc:'Quick-crafted sling stones. Slings are not in mAsh yet.'});
add({id:'qc.cake',name:'Trail Cake',icon:'bread',col:['#b07a3a','#f0c070'],val:4,desc:'Double-click to eat.'});
add({id:'qc.jerky',name:'Jerky',icon:'pelt',col:['#7a2e1e','#c06040'],val:4,desc:'Double-click to eat. Keeps a long time.'});
add({id:'qc.wrap',name:'Herb Wrap',icon:'herb',col:['#4a7a32','#a8d47e'],val:4,desc:'Double-click to eat.'});
for(const id of ['qc.arrow','qc.dart','qc.shot','qc.cake','qc.jerky','qc.wrap'])SC.ITEMS[id].wtKg={'qc.arrow':.03,'qc.dart':.05,'qc.shot':.05}[id]||.2;
// ---------- what each row takes ----------
const cat=it=>{try{return SC.QCore.partCat(it)}catch(e){return null}};
const B=it=>SC.ITEMS[it.b]||{};
const isMeat=it=>it.b==='misc.meat'||/meat|flesh|haunch|fish/i.test(B(it).name||'');
const isPlant=it=>B(it).cat==='flora'&&!/cap|mushroom|fung|spore|mould|bolete|puffball|agaric|morel|chanterelle|bracket/i.test(B(it).name||'');
const isSticky=it=>it.b==='misc.mead'||/honey|resin|sap|fat|tallow|wax/i.test(B(it).name||'')||it.b==='mat.heartsap';
const isSalt=it=>/salt|herb|thyme|juniper|pepper|spice/i.test(B(it).name||'')||(B(it).cat==='flora'&&/herb/i.test(B(it).icon||''));
const isWood=it=>it.b==='mat.wood'||it.b==='mat.twig';
const C=k=>it=>{const c=cat(it);return Array.isArray(k)?k.includes(c):c===k};
const KINDS={
 bag:{n:'Bag',types:[['pouch','Pouch',.05,1],['satchel','Satchel',.4,2],['pack','Pack',.8,3]],
  mat:{n:'Material',hint:'leather, linen, hide or other cloth',ok:C(['hide','fibre'])},bind:{n:'Binding',hint:'thread: linen, fibre or sinew',ok:C(['fibre','hide'])}},
 ammo:{n:'Ammo',types:[['arrow','Arrows',10,1],['dart','Throwing darts',6,1],['shot','Sling stones',12,1]],
  mat:{n:'Material',hint:'the head: flint, bone or metal',ok:C(['stone','bone','metal','gem'])},bind:{n:'Binding',hint:'the fletching binding: fibre or sinew',ok:C(['fibre','hide']),none:'shot'}},
 snack:{n:'Snack',types:[['cake','Trail cake',3,1],['jerky','Jerky',3,1],['wrap','Herb wrap',3,1]],
  mat:{n:'Material',hint:{cake:'fruit, grain or herbs',jerky:'meat',wrap:'greens or herbs'},ok:t=>t==='jerky'?isMeat:isPlant},bind:{n:'Binding',hint:{cake:'honey, mead, fat or resin',jerky:'salt or a drying herb',wrap:'a leaf or fibre string'},ok:t=>t==='cake'?isSticky:t==='jerky'?isSalt:(it=>isPlant(it)||it.b==='mat.fibre')}},
 tool:{n:'Tool',types:[['torch','Torches',3,1],['hatchet','Hatchet',1,2],['pick','Pick',1,2]],
  mat:{n:'Material',hint:{torch:'the stick: wood, twigs or bone',hatchet:'the head: stone or metal',pick:'the head: stone or metal'},ok:t=>t==='torch'?C(['wood','bone']):C(['stone','metal'])},bind:{n:'Binding',hint:{torch:'the rope: fibre, linen or hide strip',hatchet:'the lashing: fibre or hide',pick:'the lashing: fibre or hide'},ok:C(['fibre','hide'])}}};
let st={k:'bag',t:'pouch',mat:null,bind:null,el:-1};
const typeOf=()=>KINDS[st.k].types.find(x=>x[0]===st.t)||KINDS[st.k].types[0];
const hint=(row)=>typeof row.hint==='string'?row.hint:row.hint[st.t];
const test=(row)=>{const f=row.ok;let r=null;try{r=f(st.t)}catch(e){}return typeof r==='function'?r:f};   // a row either takes the type and gives a test, or is the test itself
const options=(row,skip)=>{const inv=G().me.inv,out=[];const g=test(row);inv.forEach((it,i)=>{if(it&&i!==skip&&g(it))out.push(i)});return out};
// ---------- planning the craft ----------
function plan(){const m=G().me,inv=m.inv;const K=KINDS[st.k],T=typeOf();const mi=st.mat,bi=st.bind;
 const noBind=K.bind.none===st.t;
 if(mi==null||!inv[mi])return {err:`Choose a ${K.mat.n.toLowerCase()} (${hint(K.mat)}).`};
 if(!noBind&&(bi==null||!inv[bi]))return {err:`Choose a binding (${hint(K.bind)}).`};
 const used=[{i:mi,n:T[3]}];if(!noBind)used.push({i:bi,n:1});
 for(const u of used){const tot=used.filter(v=>v.i===u.i).reduce((a,v)=>a+v.n,0);if((inv[u.i].k||1)<tot)return {err:`Not enough ${SC.dispName(inv[u.i],m.sk)}: needs ${tot}.`}}
 let haft=-1;if((st.k==='tool'&&st.t!=='torch')||(st.k==='ammo'&&st.t!=='shot')){inv.forEach((it,i)=>{if(haft<0&&it&&isWood(it)&&!used.some(u=>u.i===i&&(it.k||1)<=u.n))haft=i});if(haft<0)return {err:st.k==='tool'?'A haft needs 1 Wood or Twigs in your bag.':'Shafts need 1 Wood or Twigs in your bag.'};used.push({i:haft,n:1})}
 let ess=-1;if(st.el>=0){inv.forEach((it,i)=>{if(ess<0&&it&&it.b==='mat.heartsap'&&!used.some(u=>u.i===i&&(it.k||1)<=u.n))ess=i});if(ess<0)return {err:'An element needs 1 Heartsap in your bag.'};used.push({i:ess,n:1})}
 const tier=it=>SC.itemTier(it);const tm=tier(inv[mi]),tb=noBind?tm:tier(inv[bi]);const q=((inv[mi].q|0)*.7+(noBind?inv[mi].q|0:inv[bi].q|0)*.3)/99;
 let it,wait,level;
 if(st.k==='bag'){try{const r=SC.QCore.make('qbag',{body:{i:mi,n:T[3]},binding:{i:bi,n:1}},{size:T[2]},['quick-craft']);it=r.it;wait=r.wait;level=r.level;it.n=(B(inv[mi]).name||'Cloth')+' '+T[1]}catch(e){return {err:e.message}}}
 else if(st.k==='tool'&&st.t!=='torch'){try{const r=SC.QCore.make(st.t,{head:{i:mi,n:T[3]},haft:{i:haft,n:1}},{length:st.t==='pick'?.8:.6},['quick-craft','lashed']);it=r.it;wait=r.wait;level=r.level;
   if(it.x){it.x.du=Math.round(it.x.du*(1.05+.1*q));it.x.L=Math.min(800,Math.round(r.level*(1+.03*q)));level=it.x.L}}catch(e){return {err:e.message}}}
 else{level=Craft.level(Math.round(tm*.8+tb*.2),q);wait=1500+Math.round(level*4);
  const id=st.k==='tool'?'misc.torch':'qc.'+st.t;const n=T[2];it=SC.mkItem(id,{k:n,q:Math.round(q*99)});it.c=G().name;it.L=level;
  if(st.k==='snack'){it.hp=Math.round(5+level/40+(st.t==='jerky'?2:0));it.at=Date.now()}
  if(st.k==='ammo')it.dm=Math.round(1+level/60)}
 if(st.el>=0){const el=st.el;if(it.x){it.x.el=(it.x.el||[]).concat([[el,.35]])}else it.el=el;it.n=SC.ELEMENTS[el]+' '+(it.n||SC.ITEMS[it.b].name)}
 return {it,used,wait,level}}
const Craft=globalThis.SC.Craft||globalThis.Craft;
// ---------- the window ----------
let W=null;
function build(){if(W||!UI._makeWin)return;W=UI._makeWin('qcraftWin','Quick-craft',{key:'qcraft',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(420px,94vw)'}});UI._WINS.qcraft=W;
 W.render=function(){const g=G(),m=g&&g.me;if(!m)return;const K=KINDS[st.k],T=typeOf();const inv=m.inv;
  const kinds=Object.entries(KINDS).map(([k,v])=>`<button class="${k===st.k?'on':''}" data-k="${k}">${v.n}</button>`).join('');
  const sel=(row,cur,skip,key)=>{const o=options(row,skip);if(cur!=null&&!o.includes(cur))cur=null;st[key]=cur;return `<select data-r="${key}"><option value="">— ${esc(hint(row))} —</option>${o.map(i=>`<option value="${i}"${i===cur?' selected':''}>${esc(SC.dispName(inv[i],m.sk))}${inv[i].k>1?' ×'+inv[i].k:''}</option>`).join('')}</select>${o.length?'':`<div class="note">Nothing in your bag suits this yet.</div>`}`};
  const noBind=K.bind.none===st.t;
  const els=`<select data-r="el"><option value="-1">None</option>${SC.ELEMENTS.map((n,i)=>`<option value="${i}"${i===st.el?' selected':''}>${n} (1 Heartsap)</option>`).join('')}</select>`;
  W.body.innerHTML=`<div class="seg qc30k">${kinds}</div>
  <div class="qc30r"><span>Type</span><div class="seg qc30t">${K.types.map(t=>`<button class="${t[0]===st.t?'on':''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div></div>
  <div class="qc30r"><span>${K.mat.n}</span><div>${sel(K.mat,st.mat,-1,'mat')}</div></div>
  <div class="qc30r"><span>${K.bind.n}</span><div>${noBind?'<div class="note">None needed.</div>':sel(K.bind,st.bind,-1,'bind')}</div></div>
  <div class="qc30r"><span>Element</span><div>${els}</div></div>
  <div class="qc30res"></div>`;
  W.body.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;st.t=KINDS[st.k].types[0][0];st.mat=st.bind=null;W.render()});
  W.body.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{st.t=b.dataset.t;W.render()});
  W.body.querySelectorAll('select[data-r]').forEach(s=>s.onchange=()=>{const k=s.dataset.r;st[k]=k==='el'?+s.value:(s.value===''?null:+s.value);W.render()});
  const p=plan();const res=W.body.querySelector('.qc30res');
  if(p.err){res.innerHTML=`<div class="dim">${esc(p.err)}</div>`;return}
  const S=UI.statsHTML?UI.statsHTML(p.it):{name:SC.ITEMS[p.it.b].name,rows:''};const n=p.it.k>1?` ×${p.it.k}`:'';
  res.innerHTML=`<div class="qc30top"><img src="${SC.iconURL(p.it,48)}" alt=""><div><b>${esc(p.it.n||S.name)}${n}</b><div class="dim">Level ${p.level} · ${Math.round(p.wait/1000)} s</div></div></div>
   ${p.it.hp?`<div class="dim">Restores ${p.it.hp} Health.</div>`:''}<div class="note">Uses: ${p.used.map(u=>esc(SC.dispName(inv[u.i],m.sk))+' ×'+u.n).join(', ')}</div>
   <button class="btn accept hlG qc30go"${m.job?' disabled title="Already making something"':''}>Make</button>`;
  res.querySelector('.qc30go').onclick=()=>{const q=plan();if(q.err||m.job)return;const idx=[...new Set(q.used.map(u=>u.i))].sort((a,b)=>b-a);
   // spend the highest bag index first so the lower ones stay put
   const sum={};for(const u of q.used)sum[u.i]=(sum[u.i]||0)+u.n;for(const i of idx)game().consume(i,sum[i]);
   m.job={it:q.it,at:Date.now()+q.wait,dur:q.wait,xp:3+Math.round(q.level/40)};SC.sfx&&SC.sfx('craft');UI.log(`Quick-crafting ${q.it.n||SC.ITEMS[q.it.b].name}…`);game().done&&game().done();st.mat=st.bind=null;W.render()}};
}
const tryB=()=>{if(UI._makeWin&&UI._WINS&&SC.QCore){build();return true}return false};if(!tryB()){const t=setInterval(()=>{if(tryB())clearInterval(t)},200)}
// Shift+K
addEventListener('keydown',e=>{if(e.key!=='K'||!e.shiftKey||e.repeat)return;const g=G();if(!g||!g.inGame||document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;e.preventDefault();e.stopImmediatePropagation();UI.toggle('qcraft')},true);
// eating a snack
const hookUse=()=>{const g=SC.game;if(!g||!g.use||g.use._qc)return!!(g&&g.use&&g.use._qc);const o=g.use;g.use=function(s){const m=G().me;const it=g.itemAt(s);if(it&&/^qc\.(cake|jerky|wrap)$/.test(it.b)){const hp=it.hp||8;m.hp=Math.min(m.mhp,m.hp+hp);const i=m.inv.indexOf(it);if(i>=0)g.consume(i,1);UI.log(`You eat the ${SC.ITEMS[it.b].name.toLowerCase()}. +${hp} health`,'good');g.done&&g.done();return}return o.apply(this,arguments)};g.use._qc=1;return true};
if(!hookUse()){const t=setInterval(()=>{if(hookUse())clearInterval(t)},300)}
})();
