// mAsh 0.25.2 — the Inventory's Bag and Inspect columns rebuilt from the Ash board (Menu-Inventory), and the Quick bag
// gains a scrolling bag grid. Bag: search and sort on one line, filter chips, the grid, the squeeze panel when full, the
// materials ledger, the weight bar with its breakdown, Quick-stack and Sort at the foot. Inspect: name and kind, a
// preview well, a comparison with what you wear, weight, provenance, when it came to you, fingerprint, lore, and the
// actions along the bottom. The old controls are reused (moved, not rebuilt), so dragging, crafting and squeezing still work.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const live=W=>W&&W.root&&W.root.classList.contains('infs')&&SC.UI25&&SC.UI25.on();
const el=(t,c,html)=>{const e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;return e};
const lbl=(t,r)=>el('div','c25h',`<span>${t}</span>${r?`<small>${r}</small>`:''}`);
const SORTS=[['','unsorted'],['type','type'],['rarity','rarity'],['value','value'],['realm','biome'],['name','name'],['date','newest'],['craft','craft']];
const CHIPS=[['','All'],['gear','Gear'],['use','Food and potions'],['mat','Materials'],['col','Collectables'],['misc','Other']];
const isMat=it=>{const c=(SC.ITEMS[it.b]||{}).cat;return c==='material'||c==='ore'||c==='ingot'};
const ago=ms=>{const s=ms/1000;return s<90?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'};


// ---------- Bag ----------
function bag(W,mid){const g=G(),m=g&&g.me;if(!m||!mid)return;const H=SC.HUD14;
 const sb=mid.querySelector('.bar2:not(.invfilter)'),fb=mid.querySelector('.invfilter'),note=mid.querySelector('.bagnote'),gr=mid.querySelector('.sgrid'),wt=mid.querySelector('.note.weight');
 const notes=[...mid.querySelectorAll(':scope>.note:not(.weight):not(.bagnote)')];const help=notes.pop(),ov=notes.find(n=>/Overflow/.test(n.textContent));
 const fi=fb&&fb.querySelector('input'),fc=fb&&fb.querySelector('select');
 const btns=sb?[...sb.querySelectorAll('button')]:[];const byText=t=>btns.find(b=>b.textContent.trim().startsWith(t));
 const out=document.createDocumentFragment();
 const bagN=note?esc(note.textContent):'';
 // search and sort
 const top=el('div','c25bagtop');if(fi){fi.className='c25in';top.appendChild(fi)}
 // 0.30.21: Show/Hide is a dropdown to the left of Sort
 const fsel=el('select','c25in c31show');{const cur=fc?fc.value:'';for(const [k,l] of CHIPS){const o=el('option','','Show: '+l);o.value=k;if(cur===k)o.selected=true;fsel.appendChild(o)}}fsel.onchange=()=>{if(!fc)return;fc.value=fsel.value;fc.dispatchEvent(new Event('change'))};top.appendChild(fsel);
 const ss=el('select','c25in');for(const [k,l] of SORTS){const o=el('option','','Sort: '+l);o.value=k;if((m.sortMode||'')===k)o.selected=true;ss.appendChild(o)}
 ss.onchange=()=>{if(ss.value)SC.game.sortInv(ss.value)};top.appendChild(ss);
 const s2=el('select','c25in');{const o=el('option','','then by —');o.value='';s2.appendChild(o)}for(const [k,l] of SORTS.slice(1)){const o=el('option','','then by '+l);o.value=k;if(m.sort2===k)o.selected=true;if(k===m.sortMode)o.disabled=true;s2.appendChild(o)}
 s2.disabled=!m.sortMode;s2.title='Split each row (or column) of the sort into groups';s2.onchange=()=>SC.game.sortInv(m.sortMode,s2.value||null);top.appendChild(s2);out.appendChild(top);
 // filter chips drive the old category picker
 if(gr){if(help)gr.title=help.textContent;out.appendChild(gr)}
 // squeeze
 const cap=SC.invDims(m,m.sk).reduce((a,b)=>a*b,1);const full=SC.Grid.used(m)>=cap;
 if(full||ov){const sq=el('div','well c25w c25sq');sq.innerHTML=`<div class="c25sqh"><b>Squeeze</b> <span class="dim">${full?'the bag is full':'things are waiting in overflow'}</span></div><p class="dim">${esc(SC.game.squeezeRule?SC.game.squeezeRule():'')}</p>`;
  if(ov){const row=el('div','c25row');row.append(...ov.querySelectorAll('button'));const lst=el('div','c25chips');for(const it of m.over.slice(0,6))lst.appendChild(el('span','chip',esc(SC.dispName(it,m.sk))+(it.k>1?' ×'+it.k:'')));sq.append(lst,row)}var sqBox=sq}
 // weight bar
 let wbox=null;if(H){const c=H.carry(m),P=c.parts,f=H.fmtKg,tot=Math.max(c.lim,c.w);const seg=(v,col)=>`<i style="width:${v/tot*100}%;background:${col}"></i>`;
  const wb=el('div','well c25w c25wt'+(c.k<1?' over':''));wb.innerHTML=`<div class="c25vl"><b>Weight ${f(c.w)} of ${f(c.lim)}</b>${c.k<1?`<b class="slow">Over by ${f(c.w-c.lim)} · ${Math.round((1-c.k)*100)}% slower</b>`:''}</div>
  <div class="c25wbar">${seg(P.worn,'#c8661f')}${seg(P.items,'#e8a24a')}${seg(P.mats,'#f0c890')}${seg(P.money,'#e6dccb')}<u style="left:${c.lim/tot*100}%"></u></div>
  <div class="c25key"><span><i style="background:#c8661f"></i>Worn ${f(P.worn)}</span><span><i style="background:#e8a24a"></i>Items ${f(P.items)}</span><span><i style="background:#f0c890"></i>Materials ${f(P.mats)}</span><span><i style="background:#e6dccb"></i>Silver ${P.money<1?Math.round(P.money*1000)+" g":f(P.money)}</span></div>${bagN?`<div class="c30cur"><b>Current Bag:</b> ${bagN}</div>`:''}`;wb.title=`Limit: (${SC.T('carry.base')} kg + Might ${c.might} × ${SC.T('carry.might')} + bag ${c.fromBag}) × ${SC.T('carry.mul')}`;wbox=wb}
 // foot: Quick-stack, Sort and the rest of the old bar
 const ft=el('div','c25row c25foot2');const chest=!!(g.chest&&UI.isOpen('chest'));
 const qs=el('button','btn'+(chest?' hlG':''),'Quick-stack');qs.title=chest?'Put everything that stacks with something in the open container onto those stacks':'Open a chest, Rootchest or spare bag to quick-stack into it';qs.disabled=!chest;qs.onclick=()=>SC.game.placeStacks();ft.appendChild(qs);
 const so=el('button','btn','Sort');so.title='Sort again by '+((SORTS.find(s=>s[0]===m.sortMode)||SORTS[1])[1]);so.onclick=()=>SC.game.sortInv(m.sortMode||'type',m.sort2||null);ft.appendChild(so);
 for(const t of ['Rows','Columns','Arrange','Take all','+10','→ Compendium']){const b=byText(t);if(b&&!ft.contains(b)){b.classList.remove('sm');if(t==='Place stacks')continue;ft.appendChild(b)}}
 // 0.30.16: the buttons at the top, the weight box under them, then search, filters and the grid (asked 26 Dec 2026)
 // 0.30.21: weight on top, the buttons at the foot; squeeze and the materials ledger live in a side column that the ▸ arrow opens (asked 31 Dec 2026)
 if(wbox)out.insertBefore(wbox,out.firstChild);out.appendChild(ft);
 const main=el('div','c31main');main.appendChild(out);const side=el('div','c31side');if(typeof sqBox!=='undefined'&&sqBox)side.appendChild(sqBox);else{const n=el('div','well c25w c25sq');n.innerHTML='<div class="c25sqh"><b>Squeeze</b> <span class="dim">the bag has room</span></div><p class="dim">'+esc(SC.game.squeezeRule?SC.game.squeezeRule():'')+'</p>';side.appendChild(n)}side.appendChild(matsBox());
 const wide=SC.UI25&&SC.UI25.invMode==='bag';const ar=el('button','c31x'+(wide?' on':''),wide?'◂':'▸');ar.title=wide?'Close the side column and show Inspect again':'Open squeeze and the materials ledger (covers Inspect)';ar.onclick=()=>SC.UI25&&SC.UI25.setInvMode(wide?null:'bag');
 mid.innerHTML='';mid.append(main,side,ar);mid.classList.add('c25bag');mid.classList.toggle('c31wide',wide)}

// ---------- Materials: your bag plus containers near you (0.30.16, asked 26 Dec 2026) ----------
const NEAR_R=6;
function nearItems(){const g=G(),m=g&&g.me;const out=[];if(!m)return out;const seen=new Set();
 if(g.host&&g.host.chests)for(const [k,c] of g.host.chests){if(!c||!c.items)continue;let x,y;const mm=/^(-?\d+),(-?\d+)$/.exec(k);if(mm){x=+mm[1];y=+mm[2]}else if(k.startsWith('pet:')&&g.host.mons){const mo=g.host.mons.get(+k.slice(4));if(!mo)continue;x=mo.x;y=mo.y}else continue;
  if(Math.max(Math.abs(x-m.x),Math.abs(y-m.y))>NEAR_R)continue;seen.add(k);for(const it of c.items)if(it)out.push(it)}
 if(g.chest&&g.chest.items&&!seen.has(g.chest.key))for(const it of g.chest.items)if(it)out.push(it);
 return out}
function matsBox(){const g=G(),m=g&&g.me;const H=SC.HUD14;const f=document.createDocumentFragment();if(!m)return f;
 const mats=new Map();const add=(it,near)=>{if(!it||!isMat(it))return;const n=SC.dispName(it,m.sk);const B=SC.ITEMS[it.b]||{};const e=mats.get(n)||{n,k:0,kn:0,w:0,bi:B.bi,it};if(near)e.kn+=it.k||1;else{e.k+=it.k||1;e.w+=H?H.weightOf(it):0}mats.set(n,e)};
 for(const it of m.inv)add(it,0);const NI=nearItems();for(const it of NI)add(it,1);
 const ML=[...mats.values()].sort((a,b)=>(b.w-a.w)||(b.kn-a.kn));const u=(e,k)=>H&&H.unitOf(e.it)?esc(H.unitText(Object.assign({},e.it,{k}))):'×'+k;
 f.appendChild(lbl('Materials','units · bag'+(NI.length?' + nearby containers':'')));const ml=el('div','well c25w c25ml');
 ml.innerHTML=ML.length?ML.map(e=>`<div class="line"><span>${esc(e.n)}${e.bi!=null&&SC.BIOMES[e.bi]?' · '+esc(SC.BIOMES[e.bi].name):''}</span><b>${e.k?u(e,e.k)+(H?' · '+H.fmtKg(e.w):''):''}${e.kn?`<i class="c30near" title="In containers within ${NEAR_R} tiles">${e.k?' + ':''}${u(e,e.kn)} nearby</i>`:''}</b></div>`).join(''):'<p class="dim">No materials. Gather, or press +10 materials.</p>';f.appendChild(ml);
 const w=el('div','c30mats');w.appendChild(f);return w}
// ---------- Inspect ----------
const CMP=[['atk','Damage'],['magic','Magic'],['arm','Armour'],['mp','Mana'],['hp','Health'],['find','Fortune'],['light','Light'],['val','Value']];
function inspect(W){const d=W.det;if(!d)return;const g=G(),m=g&&g.me;if(!m)return;d.classList.add('c25ins');const it=UI.sel&&SC.game.itemAt?SC.game.itemAt(UI.sel):null;
 if(!it){d.innerHTML='';d.append(el('p','dim','Select an item to see its details. Click once to inspect, double-click to use or equip.'));return}
 const B=SC.ITEMS[it.b]||{},s=SC.stats(it),H=SC.HUD14;
 const img=d.querySelector(':scope>img.big'),h3=d.querySelector(':scope>h3'),sub=d.querySelector(':scope>.sub'),desc=d.querySelector(':scope>.desc'),acts=d.querySelector(':scope>.bar2:last-of-type');
 const rest=[...d.childNodes].filter(n=>n!==img&&n!==h3&&n!==sub&&n!==desc&&n!==acts&&!(n.classList&&n.classList.contains('note')&&/Weight/.test(n.textContent)));
 const nd=document.createDocumentFragment();if(h3)nd.appendChild(h3);if(sub)nd.appendChild(sub);
 const pv=el('div','well c25pv');if(img)pv.appendChild(img);nd.appendChild(pv);
 // comparison with what you wear in that slot
 if(B.slot&&UI.sel.c!=='eq'){const cur=m.eq[B.slot];const cs=cur?SC.stats(cur):null;const rows=CMP.filter(([k])=>(s[k]||0)||(cs&&cs[k]));
  const cw=el('div','well c25w');cw.innerHTML=`<div class="dim c25sm">${cur?'Compared with '+esc(SC.dispName(cur,m.sk)):'Nothing worn there: compared with bare'}</div>`+rows.map(([k,l])=>{const a=cs?cs[k]||0:0,b=s[k]||0;const up=b>a,dn=b<a;return `<div class="line"><span>${l}</span><b class="${up?'up':dn?'down':''}">${up?'▲ ':dn?'▼ ':''}${a} → ${b}</b></div>`}).join('');nd.appendChild(cw)}
 // facts
 const fw=el('div','well c25w');const L=[];
 if(H)L.push(['Weight',H.fmtKg(H.weightOf(it))+(it.k>1?' · ×'+it.k:'')]);
 const prov=[];if(it.m&&SC.METALS[it.m])prov.push(SC.METALS[it.m].n);if(B.bi!=null&&SC.BIOMES[B.bi])prov.push(SC.BIOMES[B.bi].name);L.push(['Provenance',prov.join(' · ')||'unknown']);
 L.push(['Made',it.x&&it.x.L?'crafted'+(it.c?' by '+esc(it.c):''):it.c?'inscribed by '+esc(it.c):'found']);
 if(it.at)L.push(['Came to you',ago(Date.now()-it.at)]);
 L.push(['Fingerprint',it.x&&it.x.f?'<span class="dim">'+esc(String(it.x.f).slice(0,12))+'</span>':'<span class="dim">sealed when imbued</span>']);
 fw.innerHTML=L.map(([a,b])=>`<div class="line"><span>${a}</span><b>${b}</b></div>`).join('');nd.appendChild(fw);
 const lore=el('p','c25lore',desc&&desc.textContent.trim()?esc(desc.textContent):'No lore yet.');nd.appendChild(lore);
 const more=el('div','c25more');more.append(...rest);if(more.childNodes.length)nd.appendChild(more);
 if(acts){acts.className='c25acts';acts.querySelectorAll('button').forEach(b=>b.classList.remove('sm'))}
 d.innerHTML='';d.appendChild(nd);if(acts)d.appendChild(acts)}

// ---------- Quick bag: the whole bag in a scrolling grid ----------
let qsel=-1;const confirm25=it=>{const B=SC.ITEMS[it.b]||{};return ((B.val||0)*(it.k||1)<50&&(it.r|0)<2)||confirm('Drop '+SC.dispName(it,G().me.sk)+'? mAsh has no items on the ground yet, so it will be gone.')};
function qbag(W){const g=G(),m=g&&g.me;if(!m)return;const b=W.body;const anchor=b.querySelector('.qbl');if(!anchor)return;
 const idx=[];m.inv.forEach((it,i)=>{if(it)idx.push(i)});idx.sort((a,c)=>(m.inv[c].at||0)-(m.inv[a].at||0));
 const box=el('div','qb25');box.appendChild(el('div','qbh',`Bag · ${idx.length} thing${idx.length===1?'':'s'}, newest first${idx.length>21?' · scroll for more':''}`));
 const gr=el('div','qb25g');for(const i of idx){const it=m.inv[i];const c=el('div','qb25c'+(i===qsel?' on':''),`<img src="${SC.iconURL(it,40)}">${it.k>1?`<b>${it.k}</b>`:''}`);c.title=SC.dispName(it,m.sk);c.onclick=()=>{qsel=i;W.render()};c.ondblclick=()=>{SC.game.use({c:'inv',i});W.render()};gr.appendChild(c)}
 gr.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});box.appendChild(gr);
 const it=qsel>=0?m.inv[qsel]:null;if(it){const r=el('div','qb25a');r.appendChild(el('span','nm',esc(SC.dispName(it,m.sk))+(it.k>1?' ×'+it.k:'')));
  const add=(l,f,t)=>{const bt=el('button','btn sm',l);bt.title=t||'';bt.onclick=e=>{e.stopPropagation();f();W.render()};r.appendChild(bt)};
  if(SC.STORE[it.b])add('Place',()=>SC.game.startPlace({c:'inv',i:qsel}),'Click a spot within 4 tiles to set it down');else add('Use',()=>SC.game.use({c:'inv',i:qsel}),'Use, equip, eat or drink');if(SC.HB)add('To hotbar',()=>SC.HB.put('it:'+SC.HB.sigOf(it)),'Put it on the first free hotbar slot');
  add('Drop',()=>{const it2=m.inv[qsel];if(!it2)return;if(SC.game.dropHeap)SC.game.dropHeap({c:'inv',i:qsel});qsel=-1},'Drop it on a pile on the ground in front of you; open the pile to pick it up again');add('Inspect',()=>{UI.sel={c:'inv',i:qsel};UI.toggle&&UI.close('qbag');UI.FS&&UI.FS.show?UI.FS.show('inv'):UI.open('inv')},'Open it in the full inventory');box.appendChild(r)}else qsel=-1;
 const qr=el('div','qb25a');const chest=!!(g.chest&&UI.isOpen('chest'));const qs=el('button','btn sm','Quick-stack');qs.disabled=!chest;qs.title=chest?'Put everything that stacks with the open container onto its stacks':'Open a chest, Rootchest or spare bag first';qs.onclick=()=>{SC.game.placeStacks();W.render()};qr.appendChild(qs);box.appendChild(qr);
 anchor.after(box);slide(W,it)}
// 0.30.3: a bar slides out beside the Quick bag with the selected item's details; it slides away when nothing is selected
function slide(W,it){const win=W.body.closest('.win')||W.body.parentElement;if(!win)return;let s=win.querySelector(':scope>.qb25x');
 if(!s){s=el('div','qb25x');win.appendChild(s);s.addEventListener('wheel',e=>e.stopPropagation(),{passive:true})}
 if(!it){s.classList.remove('on');return}const r=win.getBoundingClientRect();s.classList.toggle('left',r.right+330>innerWidth);
 s.innerHTML=`<div class="qb25xh"><span>Item</span><button class="btn sm" title="Close">✕</button></div><div class="qb25xb"></div>`;{const S=UI.statsHTML(it,true);const box=s.querySelector('.qb25xb');box.innerHTML=`<h4 style="color:${SC.RARCOL[it.r|0]};margin:0 0 2px">${esc(S.name)}${it.k>1?' ×'+it.k:''}</h4><div class="muted" style="font-size:12px;margin-bottom:6px">${esc(S.cat||'')}</div><div class="qb25xr">${S.rows}</div>${S.desc?`<p class="dim" style="margin:6px 0 0">${esc(S.desc)}</p>`:''}`}
 s.querySelector('button').onclick=()=>{qsel=-1;W.render()};requestAnimationFrame(()=>s.classList.add('on'))}

// ---------- hooks ----------
function hook(){const IW=UI._WINS&&UI._WINS.inv;if(IW&&!IW._i25){const or=IW.render,od=IW.renderDetails;
  IW.render=function(){const r=or.apply(this,arguments);if(live(IW))try{bag(IW,IW.body.querySelector('.invwrap>*:nth-child(2)'))}catch(e){console.error(e)}return r};
  IW.renderDetails=function(){const r=od.apply(this,arguments);if(live(IW))try{inspect(IW)}catch(e){console.error(e)}return r};IW._i25=1}
 const QW=UI._WINS&&UI._WINS.qbag;if(QW&&!QW._i25){const oq=QW.render;QW.render=function(){const r=oq.apply(this,arguments);try{qbag(QW)}catch(e){console.error(e)}return r};QW._i25=1}}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{hook()}catch(e){console.error(e)}return r}}
})();
