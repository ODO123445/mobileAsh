// mAsh 0.30.25 — realms open by crafting; Wizardry gifts become passive magic bonuses; the old Wizardry spells become
// "classic spells" in the Spellbook, each needing the realm ranks of its Triquetra build (GDD, 31 Dec 2026), until the
// Triquetra itself is built in mAsh.
(function(){const SC=globalThis.SC;const G=()=>SC.G,UI=()=>SC.UI;const RI=n=>SC.ELEMENTS.indexOf(n);
const M=SC.Magic31={};
// ---------- realms open when you first craft with them ----------
M.open=function(m){const R=SC.realmRanks(m);if(!Array.isArray(R.o)){R.o=R.r.map((r,i)=>(r|0)>1||(R.x[i]|0)>0?1:0)}return R.o};
M.isOpen=(m,i)=>!!M.open(m)[i];
M.unlock=function(m,i,why){if(i==null||i<0||i>8)return;const o=M.open(m);if(o[i])return;o[i]=1;if(G())G().dirty=true;
 try{UI().log(`The ${SC.ELEMENTS[i]} realm opens to you${why?' ('+why+')':''}. See it in the Spellbook (Y).`,'xp');SC.sfx&&SC.sfx('levelup',{vol:.35,gap:400})}catch(e){}
 try{const W=UI()._WINS&&UI()._WINS.realms22;if(W&&UI().isOpen('realms22'))W.render()}catch(e){}};
M.fromItem=function(m,it,why){try{const x=it&&it.x;if(!x)return;for(const e of (x.el||[]))M.unlock(m,Array.isArray(e)?e[0]:e,why);if(x.rg&&Array.isArray(x.rg.p))for(const p of x.rg.p){const i=RI(p);if(i>=0)M.unlock(m,i,why)}}catch(e){}};
{const RC=SC.RingCraft;if(RC){const oS=RC.seal;RC.seal=function(o){const r=oS.apply(this,arguments);try{if(r&&r.ok){const m=G().me,P=o.picks||{};
  for(const n of [P.element,P.second])if(n&&n!=='None')M.unlock(m,RI(n),'you crafted with it');
  if(m.job)M.fromItem(m,m.job.it,'you crafted with it');const sp=m.spells[m.spells.length-1];if(o.dom==='magic'&&sp&&sp.el)sp.el.forEach(i=>M.unlock(m,i,'you crafted with it'))}}catch(e){}return r}}}
// the classic Crafting window and Quick-craft: watch the job as it finishes
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!g.me)return;const m=g.me;if(m.job&&m.job.it&&!m.job._rm){m.job._rm=1;M.fromItem(m,m.job.it,'you crafted with it')}}catch(e){}},700);
if(SC.QCore&&SC.QCore.make){const oM=SC.QCore.make;SC.QCore.make=function(){const r=oM.apply(this,arguments);try{const it=r&&(r.it||r);if(it&&it.x)M.fromItem(G().me,it,'you crafted with it')}catch(e){}return r}}
// casting a locked realm's spell doesn't raise its rank
{const oU=SC.realmUse;SC.realmUse=function(m,el){if(el>=0&&el<9&&!M.isOpen(m,el))return;let r=oU.apply(this,arguments);
 if(SC.hasAb(m.sk,'attune')&&el>=0&&el<9){const R=SC.realmRanks(m);R._at=(R._at|0)+1;if(R._at%4===0)oU.call(this,m,el)}return r}}

// ---------- Wizardry gifts: passive bonuses ----------
const A=(lv,k,n,d)=>({sk:'wizardry',lv,k,n,act:false,mp:0,cd:0,d,pas31:1});
const PAS=[A(2,'manaflow','Mana Flow',L=>'Your Mana refills 0.5 per second faster.'),
 A(4,'thrift','Spell Thrift',L=>'Spells and magic abilities cost 10% less Mana.'),
 A(4,'attune','Attunement',L=>'Realm ranks rise 25% faster: every fourth cast counts twice.'),
 A(10,'deepwell','Deep Well',L=>`+${10+Math.floor(L/2)} maximum Mana.`),
 A(15,'spellforce','Spell Force',L=>'Your spells hit 10% harder.'),
 A(20,'quickcast','Quick Casting',L=>'Spell cooldowns are 15% shorter.'),
 A(25,'bloodthrift','Blood Thrift',L=>'Spells paid in Health (Blood rites) cost 20% less.'),
 A(30,'warding','Inner Ward',L=>'+5 resistance to every realm.'),
 A(35,'echo','Echo',L=>'One spell in ten costs nothing.')];
// the old active spells leave the gift tree and become classic spells (realm requirements from the GDD's Triquetra builds)
const REQ={blink:[['Spirit',2]],bamf:[['Spirit',3],['Storm',2]],heal:[['Spirit',2],['Chthonic',1]],mending:[['Iron',3]],bolt:[['Light',2],['Spirit',1]],
 ward:[['any',3]],chain:[['Storm',4],['Water',1]],timeslip:[['Frost',2],['Storm',2]],starfall:[['Fire',3],['Earth',4]]};
const BUILD={blink:'Spirit 2 → self',bamf:'Spirit 3 → Storm, then Storm 2',heal:'Spirit 2 → Chthonic 1',mending:'Iron 3 → Iron 1',bolt:'Light 2 → Spirit 1',
 ward:'[any realm] 3 → self',chain:'Storm 4 → Water 1',timeslip:'Frost 2 → all in motion, Storm 2 → self',starfall:'Fire 3 → Earth 4'};
M.CLASSIC=Object.keys(REQ);
for(const k of M.CLASSIC){const a=SC.ABI[k];if(!a)continue;a.classic=1;a.lv0=a.lv;a.lv=0;a.req=REQ[k];a.build=BUILD[k]}
{const L=SC.ABILITIES;for(let i=L.length-1;i>=0;i--)if(L[i].classic)L.splice(i,1);for(const p of PAS){L.push(p);SC.ABI[p.k]=p}}
M.reqOk=function(m,k){const a=SC.ABI[k];if(!a||!a.req)return true;const R=SC.realmRanks(m);return a.req.every(([n,r])=>{if(n==='any')return R.r.some((v,i)=>M.isOpen(m,i)&&(v|0)>=r);const i=RI(n);return M.isOpen(m,i)&&(R.r[i]|0||1)>=r})};
M.reqText=function(m,k){const a=SC.ABI[k];const R=SC.realmRanks(m);return a.req.map(([n,r])=>{let ok;if(n==='any')ok=R.r.some((v,i)=>M.isOpen(m,i)&&(v|0)>=r);else{const i=RI(n);ok=M.isOpen(m,i)&&(R.r[i]|0||1)>=r}
 return `<span class="m31r ${ok?'ok':''}">${n==='any'?'any realm':n} ${r}</span>`}).join(' ')};
{const oH=SC.hasAb;SC.hasAb=function(sk,k){const a=SC.ABI[k];const g=G();if(a&&a.classic){if(!g||!g.me||sk!==g.me.sk)return true;return M.reqOk(g.me,k)}return oH.apply(this,arguments)}}
// casting a classic spell: check the realms, then the old effect; passives trim costs and cooldowns
const P=SC.P;let casting=false;
{const oC=P.cast;P.cast=function(k){const m=G().me,a=SC.ABI[k];if(a&&a.classic&&!M.reqOk(m,k)){UI().log(`${a.n} needs ${a.req.map(([n,r])=>(n==='any'?'any realm':n)+' '+r).join(' and ')} (open realms, at those ranks).`,'bad');return}
  const mp0=m.mp,cdk=k;casting=true;try{oC.apply(this,arguments)}finally{casting=false}
  const spent=mp0-m.mp;if(spent>0){let back=0;if(SC.hasAb(m.sk,'thrift'))back+=spent*.1;if(SC.hasAb(m.sk,'echo')&&Math.random()<.1){back=spent;UI().log('Echo: the spell costs nothing.','xp')}m.mp=Math.min(m.mmp,m.mp+back)}
  if(SC.hasAb(m.sk,'quickcast')&&P.cd[cdk]>Date.now())P.cd[cdk]=Date.now()+(P.cd[cdk]-Date.now())*.85}}
{const oCS=P.castSpell;P.castSpell=function(i){const m=G().me,sp=m.spells[i];const mp0=m.mp,hp0=m.hp,key='sp'+i,cd0=P.cd[key]||0;casting=true;try{oCS.apply(this,arguments)}finally{casting=false}
  if(!sp||(P.cd[key]||0)===cd0)return;const sm=mp0-m.mp,sh=hp0-m.hp;
  if(SC.hasAb(m.sk,'echo')&&Math.random()<.1){if(sp.blood&&sh>0)m.hp=Math.min(m.mhp,m.hp+sh);else if(sm>0)m.mp=Math.min(m.mmp,m.mp+sm);UI().log('Echo: the spell costs nothing.','xp')}
  if(SC.hasAb(m.sk,'quickcast'))P.cd[key]=Date.now()+(P.cd[key]-Date.now())*.85}}
{const oSC=P.spellCost;P.spellCost=function(sp){let c=oSC.apply(this,arguments);const m=G().me;if(sp&&sp.blood){if(SC.hasAb(m.sk,'bloodthrift'))c*=.8}else if(SC.hasAb(m.sk,'thrift'))c*=.9;return Math.max(1,Math.round(c))}}
if(SC.realmDmg){const oD=SC.realmDmg;SC.realmDmg=function(g,dmg){if(casting&&g&&g.me&&SC.hasAb(g.me.sk,'spellforce'))arguments[1]=dmg*1.1;return oD.apply(this,arguments)}}
{const oM=SC.condMP;SC.condMP=function(m){let v=oM.apply(this,arguments);if(m&&m.sk&&SC.hasAb(m.sk,'deepwell'))v+=10+Math.floor(SC.skLv(m.sk[SC.SKI.wizardry]|0)/2);return v}}
if(SC.gearRes){const oR=SC.gearRes;SC.gearRes=function(m){const r=oR.apply(this,arguments);if(r&&m&&SC.hasAb(m.sk,'warding'))for(let i=0;i<r.length;i++)r[i]=(r[i]|0)+5;return r}}
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!g.me||g.me.hp<=0)return;const m=g.me;if(SC.hasAb(m.sk,'manaflow')&&m.mp<m.mmp)m.mp=Math.min(m.mmp,m.mp+.5)}catch(e){}},1000);

// ---------- Spellbook: locked realms and the classic spells ----------
function decorate(W){const m=G()&&G().me;if(!m)return;const o=M.open(m);const cards=W.body.querySelectorAll('.r22');
 cards.forEach((c,i)=>{if(!o[i]){c.classList.add('m31lock');const s=c.querySelector('.r22r small');if(s)s.textContent='Locked: craft anything with '+SC.ELEMENTS[i]+' to open it'}});
}
function classic(W){const m=G()&&G().me;if(!m)return;
 const esc=UI().esc;let h=`<div class="m31cl"><h4>Classic spells</h4><p class="muted">The old Wizardry spells, rebuilt from the realms. Each needs its realms open and at the ranks shown. Drag one to the hotbar. Casting your realms' own spells raises their ranks.</p>`;
 for(const k of M.CLASSIC){const a=SC.ABI[k];if(!a)continue;const ok=M.reqOk(m,k);const L=SC.skLv(m.sk[SC.SKI.wizardry]|0);
  h+=`<div class="m31s card ${ok?'':'lock'}" ${ok?`draggable="true" data-k="${k}"`:''}><div class="m31h">${UI().icoHTML(SC.abImg(k),UI().abIcon(k))}<b>${esc(a.n)}</b><span class="muted">${a.mp} MP</span></div>
   <div class="muted">${esc(a.build)}</div><div>${esc(a.d(Math.max(L,2)))}</div><div class="m31q">${M.reqText(m,k)}</div>${ok?`<div class="bar2"><button class="btn sm" data-c="${k}">Cast</button><button class="btn sm" data-h="${k}">To hotbar</button></div>`:''}</div>`}
 h+='</div>';W.body.insertAdjacentHTML('afterbegin',h);
 W.body.querySelectorAll('.m31s[draggable]').forEach(d=>d.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/x-hbref','ab:'+d.dataset.k);e.dataTransfer.effectAllowed='copy'}));
 W.body.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>SC.P.cast(b.dataset.c));
 W.body.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{SC.HB.put('ab:'+b.dataset.h);W.render()})}
function wrap(W,f){if(!W||W._m31)return!!W;W._m31=1;const oR=W.render;W.render=function(){const r=oR.apply(this,arguments);try{f(W)}catch(e){console.error(e)}return r};return true}
function hook(){const Ws=UI()._WINS||{};const a=wrap(Ws.realms22,decorate),b=wrap(Ws.book,classic);return a&&b}
{const ob=UI().build;UI().build=function(){const r=ob.apply(this,arguments);try{hook()}catch(e){}return r}}
const iv=setInterval(()=>{if(hook())clearInterval(iv)},500);
})();
// ---------- console: realm [name|all] [rank | +n | open | lock] (0.30.27, for testing) ----------
(function(){const SC=globalThis.SC;const M=SC.Magic31;
const reg=()=>{const C=SC.Console;if(!C||!C.cmds||!C.help)return false;const P=(t,c)=>C.print(t,c);
 C.help.realm='realm [name | all] [1–5 | +n | open | lock] · list realm ranks, or open a realm and set or raise its rank (ignores the Wizardry ceiling)';
 C.cmds.realm=a=>{const g=SC.G,m=g&&g.me;if(!m||!g.inGame)return P('Load into a world first.','c-err');const R=SC.realmRanks(m),o=M.open(m),E=SC.ELEMENTS;
  const show=()=>{P(`Realms (Wizardry ceiling: rank ${Math.min(5,SC.realmCap(m))}):`,'c-info');E.forEach((n,i)=>P(`  ${n.padEnd(9)} ${o[i]?'open  ':'locked'} rank ${R.r[i]|0||1}  ${R.x[i]|0} casts`))};
  if(!a||!a.length)return show();
  const w=String(a[0]).toLowerCase(),idx=w==='all'?E.map((_,i)=>i):E.map((n,i)=>n.toLowerCase().startsWith(w)?i:-1).filter(i=>i>=0);
  if(!idx.length)return P(`No realm called "${a[0]}". Realms: ${E.join(', ')}, or all.`,'c-err');
  const v=String(a[1]||'open').toLowerCase();
  for(const i of idx){if(v==='lock'){o[i]=0;continue}if(!o[i])M.unlock(m,i,'console');
   let r=R.r[i]|0||1;if(/^\+\d+$/.test(v))r+=+v.slice(1);else if(/^\d+$/.test(v))r=+v;else if(v!=='open')return P(`Use a rank 1–5, +n, open or lock (not "${a[1]}").`,'c-err');
   r=Math.max(1,Math.min(5,r));R.r[i]=r;R.x[i]=Math.max(R.x[i]|0,SC.RANKXP[r]||0)}
  g.dirty=true;try{SC.game.recompute&&SC.game.recompute()}catch(e){}try{const W=SC.UI._WINS;for(const k of ['realms22','book'])if(W[k]&&SC.UI.isOpen(k))W[k].render()}catch(e){}
  P(`${idx.map(i=>E[i]).join(', ')}: ${v==='lock'?'locked':'open, rank '+idx.map(i=>R.r[i]).join('/')}.`,'c-good');
  if(v!=='lock'&&idx.some(i=>R.r[i]>SC.realmCap(m)))P(`Above your Wizardry ceiling (rank ${Math.min(5,SC.realmCap(m))}); casting won't raise it further until Wizardry does (raiseskill wizardry <levels>).`,'c-dim')};
 if(C.complete)C.complete.realm=q=>SC.ELEMENTS.concat(['all']).filter(n=>n.toLowerCase().startsWith(String(q||'').toLowerCase()));
 return true};
if(!reg()){const t=setInterval(()=>{if(reg())clearInterval(t)},500)}
})();
