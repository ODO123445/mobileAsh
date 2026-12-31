// mAsh 0.25.1 — the Character tab and the Inventory's Equipped column rebuilt from the Ash boards (Menu-Character,
// Menu-Inventory), with live data. Left: vitals, name and Haming, the gear figure. Middle: at a glance, attributes,
// companion. Right: conditions (recent, with how long), skills. Equipped: sets, what you wear and carry, the figure
// between its two slot columns. Only on the full-screen menu with the Ash interface on; elsewhere the old windows stay.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const live=W=>W&&W.root&&W.root.classList.contains('infs')&&SC.UI25&&SC.UI25.on();
const winEl=id=>document.getElementById(id);
const bar=(lab,v,mx,col,note)=>`<div class="c25v"><div class="c25vl"><span>${lab}</span><b>${Math.round(v)} / ${mx}${note?` · <i>${note}</i>`:''}</b></div><div class="c25vb"><i style="width:${Math.max(0,Math.min(100,v/Math.max(1,mx)*100))}%;background:${col}"></i></div></div>`;
const lbl=(t,r)=>`<div class="c25h"><span>${t}</span>${r?`<small>${r}</small>`:''}</div>`;
const SLOTL={head:'Head',body:'Chest',hands:'Hands',legs:'Legs',feet:'Feet',cloak:'Back',bag:'Bag',trinket:'Ring',shield:'Off hand',weapon:'Main hand'};
const LEFT=['head','body','hands','legs','feet'],RIGHT=['cloak','bag','trinket','shield','weapon'];
const lastHp={v:null,t:0,trend:''};
function trend(m){const t=Date.now();if(lastHp.v!=null&&t-lastHp.t>1500){lastHp.trend=m.hp<lastHp.v-.5?'falling':m.hp>lastHp.v+.5?'rising':'';lastHp.v=m.hp;lastHp.t=t}else if(lastHp.v==null){lastHp.v=m.hp;lastHp.t=t}return lastHp.trend}
function figHTML(px){return '<div class="c25fig"></div>'}
function putFig(root,px){const f=root.querySelector('.c25fig');if(!f)return;const c=SC.UI24&&SC.UI24.figure(px);f.innerHTML='';if(c)f.appendChild(c)}
// slots around the figure; live slot elements are moved in so drag and drop keep working
function gearGrid(m,slotEls){const g=document.createElement('div');g.className='c25gear';
 const col=(list,side)=>{const c=document.createElement('div');c.className='c25col '+side;for(const sl of list){const w=document.createElement('div');w.className='c25slot';const el=slotEls?slotEls[sl]:null;
   if(el)w.appendChild(el);else{const d=document.createElement('div');d.className='slot c25ro';const it=m.eq[sl];if(it){const im=document.createElement('img');im.src=SC.iconURL(it,40);d.appendChild(im);d.onmousemove=e=>UI.tip(it,e.clientX,e.clientY);d.onmouseleave=()=>UI.tipHide()}   /* 0.30.21: the item's full tooltip */w.appendChild(d)}
   const s=document.createElement('span');s.textContent=SLOTL[sl];w.appendChild(s);c.appendChild(w)}return c};
 g.appendChild(col(LEFT,'l'));const mid=document.createElement('div');mid.className='c25mid';mid.innerHTML=figHTML();g.appendChild(mid);g.appendChild(col(RIGHT,'r'));return g}
const bodyName=b=>['most masculine','masculine','between','feminine','most feminine'][b|0]||'';

// ---------- Character: left ----------
// 0.30.2: the vitals and name cards are shared by the Character tab and the Inventory's left column
function vitalsHTML(m){const st=SC.HUD14?SC.HUD14.maxSta(m):0;const tr=trend(m);return `${lbl('Vitals')}<div class="well c25w">${bar('Health',m.hp,m.mhp,'linear-gradient(90deg,#7a160e,#e0502c)',tr)}${bar('Stamina',m.st==null?st:m.st,st,'linear-gradient(90deg,#7a5a18,#e0b84c)')}${bar('Mana',m.mp,m.mmp,'linear-gradient(90deg,#1a3278,#5b8fe0)')}</div>`}
function nameHTML(g,m){const lv=m.sk.reduce((a,b)=>a+b,0);return `<div class="well c25w c25name"><div><h3>${esc(g.nick||g.name)}${SC.R26&&SC.R26.epithet()?' <small class="c25ep">'+esc(SC.R26.epithet())+'</small>':''}</h3><p class="dim">Level ${lv}${m.body!=null&&m.body!==''?' · body '+((m.body|0)+1)+' ('+bodyName(m.body)+')':''}</p></div><div class="c25lv"><b>${lv}</b><small>level</small></div>${SC.T26&&SC.T26.titles().length?`<div class="c25ham"><b>${esc(SC.T26.titles().join(' · '))}</b></div>`:''}
 ${m.ham?`<div class="c25ham"><b>Haming · ${esc(m.ham.side)} · ${esc(m.ham.animal)}</b> <span class="dim">${m.ham.side==='Ny'?'growing and creating':'protection and hunting'} · fortune ${m.ham.str|0}</span></div>`:''}<button class="btn sm" data-a="look">Body and look… L</button></div>`}
function charLeft(W){const g=G(),m=g&&g.me;if(!m)return;const D=g.derived||{};const sets=SC.HUD14?SC.HUD14.sets(m):[];
 W.body.innerHTML=`${vitalsHTML(m)}${nameHTML(g,m)}
 ${lbl('Gear',`Set ${(sets.findIndex(s=>s)+1)||'—'} · armour ${D.arm|0}`)}<div class="c25gearhost"></div>`;
 W.body.querySelector('.c25gearhost').appendChild(gearGrid(m,null));putFig(W.body,150);
 W.body.querySelector('[data-a=look]').onclick=()=>UI.toggle('look')}

// ---------- Character: middle ----------
function summary(m,D){const sk=SC.SKILLS.map((S,i)=>[S.n,SC.skLv(m.sk[i])]).sort((a,b)=>b[1]-a[1]);const res=(D.res||[]).map((v,i)=>[SC.ELEMENTS[i],v|0]);
 const best=res.filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,2);const worst=res.filter(r=>!r[1]);const a=SC.condAttrs?SC.condAttrs(m):{};
 const lines=[];const hpk=m.hp/m.mhp;lines.push(D.magic>D.atk/2?'A caster at heart':'A fighter at heart');lines.push(hpk<.35?'badly hurt: rest or drink a potion':hpk<.7?'bruised':'hale');
 if(SC.Thirst&&SC.Thirst.has&&SC.Thirst.has(m))lines.push('thirsty right now: drink soon');
 return {say:lines.join(', ')+'.',top:sk.slice(0,3).map(s=>s[0]+' '+s[1]).join(' · '),best:best.length?best.map(r=>r[0]).join(' and ')+' resistance':'no resistance yet',worst:worst.length?worst[0][0]+': no resistance yet':'none'}}
function charMid(W){const g=G(),m=g&&g.me;if(!m)return;const D=g.derived||{};const S=summary(m,D);const a=SC.condAttrs?SC.condAttrs(m):{Might:0,Grace:0,Vigour:0,Wits:0};
 const AT=[['Might','melee damage · carry limit',D.atk|0,'Attack'],['Grace','ranged · attack speed · dodge',Math.round((D.speed||1)*100),'Speed %'],['Vigour','Health · Stamina',m.mhp,'Health'],['Wits','Mana · spell power',m.mmp,'Mana']];
 const C=SC.Comp15,pt=C&&C.active?C.active():null;const pen=(m.pets||[]).length-(pt?1:0);
 W.body.innerHTML=`${lbl('At a glance')}<div class="well c25w"><p class="c25say">${esc(S.say)}</p><div class="line"><span>Strongest skills</span><b>${esc(S.top)}</b></div><div class="line"><span>Best defence</span><b>${esc(S.best)}</b></div><div class="line"><span>Weakest spot</span><b>${esc(S.worst)}</b></div><div class="line"><span>Sight · Fortune</span><b>${D.sight|0} · ${D.find|0}</b></div></div>
 ${lbl('Attributes','in mAsh, conditions nudge them')}<div class="well c25w">${AT.map(([k,d,v,u])=>`<div class="c25at"><div><b>${k}</b><small>${d}${a[k]?` · <i class="${a[k]>0?'up':'down'}">${a[k]>0?'+':''}${a[k]} from conditions</i>`:''}</small></div><div class="c25atv">${v}<small>${u}</small></div></div>`).join('')}</div>
 ${lbl('Companion',`${pen>0?pen+' waiting at the pen · ':''}P`)}<div class="well c25w">${pt?`<div class="c25pet"><img src="${(SC.Art22&&SC.Art22.spriteURL&&SC.Art22.spriteURL(SC.monDef(pt.def)||{},64))||SC.portraitURL((SC.monDef(pt.def)||{}).s||'blob',((SC.monDef(pt.def)||{}).c||['#888'])[0],((SC.monDef(pt.def)||{}).c||['#888','#444'])[1],64)}"><div><b>${esc(pt.pn||pt.n)}</b><p class="dim">${esc((SC.monDef(pt.def)||{}).n||'')} · level ${pt.lvl|0} · within 30 m: sharing food, blessings and XP</p></div></div>
  ${pt.fol?`<div class="c25fol"><span>Keeps <b>${pt.fol.share}%</b> of what you collect <span class="dim">(asks ${pt.fol.def}%, satisfied ${Math.round(pt.fol.sat??100)}%, kept ${pt.fol.kept|0})</span></span><input type="range" min="5" max="75" value="${pt.fol.share}" data-share></div>`:''}<div class="c25row">${['follow','stay','guard'].map(k=>`<button class="btn${(pt.cmd||'follow')===k?' hlG':''}" data-c="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`:`<p class="dim">No companion is following you. Feed a calm creature (E) to befriend it, or call one from the pen at the Trunk camp.</p>`}<div class="c25row"><button class="btn sm" data-a="pets">Companions… P</button></div></div>`;
  {const sh=W.body.querySelector('[data-share]');if(sh){sh.oninput=()=>{SC.G26.setShare(+sh.value);sh.previousElementSibling.querySelector('b').textContent=sh.value+'%'};sh.onchange=()=>W.render()}}
 W.body.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{C.setCmd(b.dataset.c);W.render()});
 const pb=W.body.querySelector('[data-a=pets]');if(pb)pb.onclick=()=>{W._c25full=1;W.render()}}

// ---------- Character: right ----------
const ago=ms=>{const s=ms/1000;return s<60?Math.round(s)+' s':s<3600?Math.round(s/60)+' min':s<86400?Math.round(s/3600)+' h':Math.round(s/86400)+' days'};
function charRight(W){const g=G(),m=g&&g.me;if(!m)return;const act=SC.condActive?SC.condActive(m):[];const actK=new Set(act.map(x=>x[0]));
 const rows=[];for(const [k,C] of act)rows.push([C.g||'',C.n,'—','active',1]);
 if(m.ails)for(const a of m.ails){const A=SC.AILMENTS&&SC.AILMENTS[a.k];if(A&&a.until>performance.now())rows.push([A.g,A.n,'—','active',1])}
 const L=(m.condLog||[]).slice().reverse();for(const e of L){if(rows.length>=10)break;if(e.l||!actK.has(e.k))rows.push([e.g,e.n,ago(Date.now()-e.t)+' ago',e.l?'lifted':'ended',0])}
 const SK=SC.SKILLS.map((S,i)=>[S.n,SC.skLv(m.sk[i]),m.xp?m.xp[i]|0:0]);
 W.body.innerHTML=`${lbl('Conditions','10 most recent')}<div class="well c25w c25ct"><div class="c25tr th"><span>Condition</span><span>When</span><span>Now</span></div>${rows.length?rows.slice(0,10).map(r=>`<div class="c25tr ${r[4]?'on':''}"><span>${esc(r[0])} ${esc(r[1])}</span><span>${esc(r[2])}</span><span>${r[3]}</span></div>`).join(''):'<p class="dim">None yet. Encounters, thirst and creatures leave conditions; they are listed here as they come and go.</p>'}</div>
 ${lbl('Skills','gifts in the Skills tab · U')}<div class="well c25w">${SK.map(([n,l])=>`<div class="c25sk"><span>${esc(n)}</span><i>${'<b></b>'.repeat(Math.min(10,l))}${'<u></u>'.repeat(Math.max(0,10-l))}</i><em>${l}</em></div>`).join('')}<p class="dim c25foot">Each level gives one point to claim that skill's gifts.</p></div>
 ${(()=>{const L=SC.Nisse25?SC.Nisse25.all():[];if(!L.length)return '';return lbl('Nisse','they stack what they gather in piles')+`<div class="well c25w c25nis">${L.map(([pt,i,on])=>`<div class="c25nr"><b>${esc(pt.pn||pt.n)}</b><span class="dim">level ${pt.lvl|0} · ${on?({work:'gathering',forage:'foraging, feeding the others',follow:'following you',stay:'staying put'})[pt.ncmd||'work']:'resting'}</span><div class="c25row">${on?[['work','Gather'],['forage','Forage'],['follow','Follow'],['stay','Stay']].map(([k,l])=>`<button class="btn sm${(pt.ncmd||'work')===k?' hlG':''}" data-n="${i}" data-nc="${k}">${l}</button>`).join('')+`<button class="btn sm" data-nr="${i}" title="Send it back to rest">Rest</button>`:`<button class="btn sm" data-nr="${i}">Call to work</button>`}</div>${on?`<div class="c25row c25spot"><span class="dim">Gathers ${pt.spot?'around '+pt.spot[0]+', '+pt.spot[1]:'around you'}</span><button class="btn sm" data-ns="${i}" title="Gather around where you stand now (or right-click the World map)">Gather here</button>${pt.spot?`<button class="btn sm" data-nsx="${i}">Around me</button>`:''}</div>`:''}</div>`).join('')}<p class="dim c25foot">Piles go to your fullest pile of that thing, else by your tent, else into your Rootchest, else beside you.</p></div>`})()}`;
 W.body.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>{SC.Nisse25.set(+b.dataset.n,b.dataset.nc);W.render()});W.body.querySelectorAll('[data-ns]').forEach(b=>b.onclick=()=>{const m=G().me;SC.Nisse25.spot(+b.dataset.ns,[SC.D26?m.x:m.x,m.y]);W.render()});W.body.querySelectorAll('[data-nsx]').forEach(b=>b.onclick=()=>{SC.Nisse25.spot(+b.dataset.nsx,null);W.render()});W.body.querySelectorAll('[data-nr]').forEach(b=>b.onclick=()=>{SC.P.setPet(+b.dataset.nr);setTimeout(()=>W.render(),300)})}

// ---------- Inventory: the Equipped column ----------
function equipped(col){const g=G(),m=g&&g.me;if(!m||!col)return;const D=g.derived||{};const eg=col.querySelector('.eqgrid');if(!eg)return;
 const slotEls={};const els=[...eg.querySelectorAll('.slot')];SC.EQSLOTS.forEach((sl,i)=>{if(els[i])slotEls[sl]=els[i]});
 const sets=SC.HUD14?SC.HUD14.sets(m):[null,null,null];const nm=it=>it?SC.dispName(it,m.sk):'—';
 let low=null;for(const sl of SC.EQSLOTS){const it=m.eq[sl];if(!it)continue;const s=SC.stats(it);const du=it.x&&it.x.du?it.du!=null?it.du/it.x.du:null:null;if(du!=null&&(!low||du<low[1]))low=[SLOTL[sl],du]}
 const top=document.createElement('div');top.className='c25eq';
 top.innerHTML=`${lbl('Gear',`Set ${(sets.findIndex(x=>x)+1)||'—'} · armour ${D.arm|0}`)}<div class="c25row">${[0,1,2].map(i=>`<button class="btn sm${sets[i]?'':' c25empty'}" data-set="${i}" title="${sets[i]?'Wear set '+(i+1)+' (Shift+'+(i+1)+')':'Empty: save what you wear into it from the Quick bag'}">Set ${i+1}</button>`).join('')}</div>`;
 const grid=document.createElement('div');grid.className='c25gearhost';grid.appendChild(gearGrid(m,slotEls));
 const below=document.createElement('div');below.className='c25eq c25below';
 below.innerHTML=`${vitalsHTML(m)}${nameHTML(g,m)}<div class="well c25w"><div class="line"><span>Weapon</span><b>${esc(nm(m.eq.weapon))}</b></div><div class="line"><span>Bags</span><b>${esc(nm(m.eq.bag))}</b></div>
 <div class="line"><span>Lowest durability</span><b>${low?esc(low[0])+' · '+Math.round(low[1]*100)+'%':'—'}</b></div></div>`;
 col.innerHTML='';col.append(top,grid,below);putFig(col,150);
 top.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>SC.HUD14&&SC.HUD14.wearSet(+b.dataset.set));below.querySelector('[data-a=look]').onclick=e=>{e.preventDefault();UI.toggle('look')}}

// ---------- hooks ----------
function wrap(key,fn){const W=UI._WINS&&UI._WINS[key];if(!W||W['_c25'])return;const or=W.render;W.render=function(){if(live(W)&&!W._c25full)try{return fn(W)}catch(e){console.error(e)}
 const r=or.apply(this,arguments);if(live(W)&&W._c25full){const b=document.createElement('button');b.className='btn sm c25back';b.textContent='← Back to the character sheet';b.onclick=()=>{W._c25full=0;W.render()};W.body.prepend(b)}return r};W['_c25']=1}
function hookAll(){wrap('char22',charLeft);wrap('pets',charMid);wrap('conds',charRight);
 const IW=UI._WINS&&UI._WINS.inv;if(IW&&!IW._c25){const or=IW.render;IW.render=function(){const r=or.apply(this,arguments);if(live(IW))try{equipped(IW.body.querySelector('.invwrap>*:first-child'))}catch(e){console.error(e)}return r};IW._c25=1}}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{hookAll()}catch(e){console.error(e)}return r}}
// windows are rendered before they move onto the stage; draw them again once they are there
{const hk=()=>{const FS=UI.FS;if(!FS||!FS._a25||FS._c25)return false;const o=FS.show;FS.show=function(tk){const r=o.apply(this,arguments);try{const K={inv:['inv'],char:['char22','pets','conds']}[tk]||[];for(const k of K){const W=UI._WINS[k];if(W&&UI.isOpen(k))W.render()}}catch(e){console.error(e)}return r};FS._c25=1;return true};if(!hk()){const iv=setInterval(()=>{if(hk())clearInterval(iv)},300)}}
// the Character tab's titles follow the board
setInterval(()=>{if(!(UI.FS&&UI.FS.cur==='char')||!(SC.UI25&&SC.UI25.on()))return;for(const k of ['char22','pets','conds']){const W=UI._WINS[k];if(W&&UI.isOpen(k))W.render()}},2000);
})();
