// mAsh — the Crafting window (K), after Ash's "craft without recipes": pick a form, put suitable materials in its parts,
// choose the processes, and the crafting core (craft.js) works out the item. Also: crafted items' stats and tooltips,
// enchanting with Heartsap, and Haming imbuing (name + lore + fingerprint).
(function(){
'use strict';
const SC=globalThis.SC,Craft=SC.Craft,UI=SC.UI;const G=()=>SC.G,game=()=>SC.game;const $=id=>document.getElementById(id);
const esc=s=>UI.esc(String(s));
let h,makeWin,WINS;

// ---------- crafted item bases ----------
const BASE={blade:['weapon','sword','sword'],axe:['weapon','axe','axe'],hammer:['weapon','hammer','hammer'],spear:['weapon','spear','spear'],bow:['weapon','bow','bow'],staff:['weapon','staff','staff'],
 pick:['weapon','hammer','hammer'],hatchet:['weapon','axe','axe'],shield:['armor','shield',null,'shield'],helm:['armor','helm',null,'head'],armour:['armor','body',null,'body'],legs:['armor','legs',null,'legs'],
 cloak:['armor','cloak',null,'cloak'],ring:['armor','ring',null,'trinket'],bag:['bag','bag',null,'bag']};
for(const f in BASE){const [cat,icon,wt,slot]=BASE[f];const F=Craft.FORMS[f];
 SC.ITEMS['cr.'+f]={id:'cr.'+f,name:F.n,cat,icon,wt:wt||undefined,slot:slot||'weapon',stack:false,val:10,crafted:1,desc:`Crafted without a recipe: its stats come from its materials and how they were worked.`}}
const MASS={weapon:3,shield:4,head:3,body:5,legs:4,cloak:3,trinket:1,bag:3};
const CATNAME={metal:'Iron',wood:'Wood',hide:'Leather',fibre:'Linen',bone:'Bone',stone:'Stone',gem:'Crystal'};
const partCat=it=>{const k=SC.craftKind(it);if(!k)return null;return k==='ore'?'metal':Craft.KINDS[k].cat};

// ---------- stats of a crafted item ----------
const ENFX={onhit:['atk',10,'Element on hit'],aura:['magic',8,'Aura'],ward:['arm',8,'Ward'],regen:['hp',15,'Vigour'],swift:['mp',10,'Swiftness'],gather:['find',6,'Gathering boon']};
SC.craftedStats=function(it,B){const x=it.x,im=x.im?1.05:1;const s={name:'',cat:B.cat,atk:0,arm:0,mc:0,val:1,mp:0,hp:0,magic:0,find:0,light:0,r:it.r|0,crafted:1,L:x.L};
 const F=Craft.FORMS[x.f]||{n:B.name};
 if(B.cat==='weapon'){s.atk=Math.round((x.d||0)/10*im);s.magic=Math.round((x.pw||0)/6*im)}
 else if(B.cat==='armor'){s.arm=Math.round((x.ar||0)/6*im);if(x.pw){s.mp=Math.round(x.pw/5*im);s.magic=Math.round(x.pw/12*im)}}
 for(const e of x.en||[]){const E=ENFX[e.e];if(E)s[E[0]]+=Math.max(1,Math.round(e.m*E[1]))}
 s.mc=s.magic?Math.ceil(s.magic/3):0;
 s.val=Math.round((6+(x.L||1)*.8)*(1+(x.en||[]).length*.3)*(x.im?1.5:1));
 const base=`${x.mn?x.mn+' ':''}${F.n}`;s.name=it.n||base;s.sub=it.n?base:'';s.metal=it.m||1;s.gem=null;
 return s};
// tooltip / details rows
SC.craftRows=function(it,R,sk){const x=it.x;R('Level',`${x.L} <span class="muted">of 800</span>`);if(x.mn)R('Made of',esc(x.mn));
 if(x.d)R('Damage',`${x.d} <span class="muted">· speed ${(+x.sp).toFixed(2)} · reach ${x.rc}</span>`);if(x.ar)R('Armour rating',x.ar);if(x.pw)R('Power',x.pw);if(x.co)R('Bag',`${x.co} × ${x.ro} slots`);
 R('Durability',x.du);
 if(x.el&&x.el.length)R('Leanings',x.el.map(([e,v])=>`<span class="elchip" style="background:${SC.ELCOL[e]}">${SC.ELEMENTS[e]} ${v}</span>`).join(''));
 if(x.en&&x.en.length)R('Enchanted',x.en.map(e=>`${ENFX[e.e]?ENFX[e.e][2]:e.e}${e.el!=null?' ('+SC.ELEMENTS[e.el]+')':''}`).join(', ')+(x.side?` · <span style="color:#ff9a7a">${esc(x.side)}</span>`:''));
 if(x.im){R('Imbued',`🜂 ${esc(it.n||'')}`);if(x.im.lo)R('Lore',`<i>${esc(x.im.lo)}</i>`)}
 if(SC.hasAb(sk,'keeneye')){R('Made by',esc(x.mk||'?'));R('Making',esc((x.st||[]).join(' → ')));R('Fingerprint',`<code>${esc((x.im&&x.im.fp)||x.gh||'')}</code>`)}};

// ---------- drag two parts together → the form they suit ----------
const PAIRFORMS=['blade','axe','hammer','spear','bow','staff','shield','helm','armour','legs','ring','pick','hatchet'];
SC.formFor=function(a,b){const ca=partCat(a),cb=partCat(b);if(!ca||!cb)return null;
 for(const f of PAIRFORMS){const P=Craft.FORMS[f].parts;if(P.length!==2)continue;if(P[0][1].includes(ca)&&P[1][1].includes(cb))return {form:f,order:[0,1]};if(P[0][1].includes(cb)&&P[1][1].includes(ca))return {form:f,order:[1,0]}}return null};

// ---------- the crafting state ----------
let cs=null;
function fresh(form){const F=Craft.FORMS[form];const o={form,parts:{},heat:true,folds:0,quench:'water',infuse:false,dims:{}};
 for(const [dn,,,def] of F.dims)o.dims[dn]=def;return o}
function inv(){return G().me.inv}
function fitting(part){const F=Craft.FORMS[cs.form];const P=F.parts.find(p=>p[0]===part);const out=[];inv().forEach((it,i)=>{if(!it)return;const c=partCat(it);if(c&&P[1].includes(c))out.push(i)});return out}
function defaultUnits(part){const F=Craft.FORMS[cs.form];const P=F.parts.find(p=>p[0]===part);return Math.max(1,Math.round(P[2]*(MASS[F.slot]||3)))}
function fuelIndex(skip){let best=-1;inv().forEach((it,i)=>{if(best<0&&it&&(it.b==='mat.twig'||it.b==='mat.wood')&&!skip.includes(i))best=i});return best}
function findItem(b,skip){let r=-1;inv().forEach((it,i)=>{if(r<0&&it&&it.b===b&&!skip.includes(i))r=i});return r}
function ctx(){const m=G().me;const B=SC.BIOMES[G().world.biome(m.x,m.y)];return {skill:SC.skLv(m.sk[0]),tile:[m.x,m.y],field:{ember:B&&B.el===5?.5:0}}}
const isMetal=s=>s&&(s.cat==='metal');
// work out the item from the current choices: {item, uses:[{i,n}], quenchI, err}
function plan(){const F=Craft.FORMS[cs.form];const c=ctx();const used=[],parts={};
 for(const [pn] of F.parts){const sel=cs.parts[pn];if(!sel||sel.i==null)return {err:`Choose a material for the ${pn}.`};const it=inv()[sel.i];if(!it)return {err:`The ${pn} material is gone.`};
  const have=it.k|0||1;const already=used.filter(u=>u.i===sel.i).reduce((a,u)=>a+u.n,0);const n=Math.min(sel.u||1,have-already);if(n<1)return {err:`Not enough left for the ${pn}.`};used.push({i:sel.i,n});
  const mat=SC.craftMaterial(it);let s=Craft.stock(mat,n);if(mat.kind==='ore')s=Craft.refine(s,c);parts[pn]=s}
 const main=F.parts[0][0];let s=parts[main];const steps=[];if(s.graph.steps.some(x=>x.op==='refine'))steps.push('smelt');
 let quenchI=-1,uses=0;
 if(isMetal(s)&&cs.heat){const fu=fuelIndex(used.map(u=>u.i));if(fu<0)return {err:'Heating needs fuel: Wood or Twigs in your bag.'};used.push({i:fu,n:1});
  s=Craft.heat(s,.9,30,c);s=Craft.forge(s,20,c);steps.push('heat','forge');
  for(let k=0;k<cs.folds;k++){s=Craft.shape(s,'fold',c)}if(cs.folds)steps.push('fold ×'+cs.folds);
  if(cs.quench!=='none'){if(cs.quench!=='water'){const b=cs.quench==='blood'?'liq.blood':'mat.heartsap';quenchI=findItem(b,used.map(u=>u.i));if(quenchI<0)return {err:`You have no ${cs.quench==='blood'?'Blood Flask':'Heartsap'} to quench in.`};uses=(inv()[quenchI].x&&inv()[quenchI].x.w)|0}
   s=Craft.heat(s,.9,10,c);s=Craft.quench(s,cs.quench==='heartsap'?'heartsap':cs.quench,uses,c);steps.push('quench in '+cs.quench+(uses?` (worn ×${uses})`:''))}}
 if(cs.infuse){const hi=findItem('mat.heartsap',used.map(u=>u.i).concat(quenchI>=0?[quenchI]:[]));if(hi<0)return {err:'Infusing needs Heartsap in your bag.'};used.push({i:hi,n:1});
  const ess=Craft.stock(SC.craftMaterial(inv()[hi]),1);s=Craft.infuse(s,ess,9,c);steps.push('infuse Spirit')}
 parts[main]=s;
 let item;try{item=Craft.assemble(cs.form,parts,cs.dims,c)}catch(e){return {err:e.message}}
 steps.push('assemble');
 const wait=SC.clamp(Math.round(Craft.totalWait(item.graph)/5),2000,20000);
 return {item,used,quenchI,steps,wait,mainSel:cs.parts[main]}}

// the crafting core's result → a mAsh item
function toItem(p){const R=p.item,st=R.stats,F=Craft.FORMS[R.form];const m=G().me;const mainIt=inv()[p.mainSel.i];const mc=partCat(mainIt);
 const x={f:R.form,L:R.level,t:R.tier,du:st.durability,gh:R.graphHash,mk:G().name,mn:SC.TIERS[SC.itemTier(mainIt)]+' '+(CATNAME[mc]||'Wood'),st:p.steps,
  p:{c:R.v.p.cond,u:R.v.p.pure,h:R.v.p.charge},en:[]};
 if(st.damage!=null){x.d=st.damage;x.sp=st.speed;x.rc=st.reach}if(st.armour!=null)x.ar=st.armour;if(st.power)x.pw=st.power;if(st.cols){x.co=st.cols;x.ro=st.rows}
 x.el=(st.elements||[]).map(e=>[SC.CRAFT2EL[Craft.ELEMENTS.indexOf(e.el)],e.v]);
 const it=SC.mkItem('cr.'+R.form,{q:Math.round(R.quality*99),r:SC.clamp(Math.floor(R.level/140),0,5),m:SC.metalOfTier(R.tier),c:G().name,cl:true,x});
 if(mc!=='metal'){const hue={wood:28,hide:24,fibre:45,bone:40,stone:30,gem:R.hue}[mc];it.h=hue==null?30:hue;it.hs=mc==='gem'?.6:mc==='bone'||mc==='stone'?.12:.45}
 return it}

// ---------- the window ----------
function buildCraft(){h=UI._h;makeWin=UI._makeWin;WINS=UI._WINS;
 const W=makeWin('craftWin','Crafting',{key:'craft',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(900px,97vw)'}});WINS.craft=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';if(!cs)cs=fresh('blade');const F=Craft.FORMS[cs.form];
  b.appendChild(h('div','info','No recipes. Pick a form (a shape, not a recipe), put any suitable material in each part, choose how to work it, and watch the result change. Better materials and careful work give a higher Level (1–800). Hover an item in your bag to see what it combines with.'));
  // 1 form
  const fr=h('div','cfstep');fr.appendChild(h('h4','sech','1 · Form'));const fb=h('div','cforms');
  for(const f in Craft.FORMS){const bt=h('button','btn sm'+(f===cs.form?' accept':''),Craft.FORMS[f].n);bt.onclick=()=>{cs=fresh(f);W.render()};fb.appendChild(bt)}fr.appendChild(fb);b.appendChild(fr);
  const cols=h('div','ccols');b.appendChild(cols);const left=h('div','ccol'),right=h('div','ccol');cols.append(left,right);
  // 2 materials
  const mr=h('div','cfstep');mr.appendChild(h('h4','sech','2 · Materials'));
  for(const [pn,cats] of F.parts){const row=h('div','cpart');row.appendChild(h('span','cpn',SC.cap(pn)));const sel=h('select');const opts=fitting(pn);
   const o0=h('option','','— '+cats.map(c=>c==='metal'?'metal or ore':c).join(', ')+' —');o0.value='';sel.appendChild(o0);
   for(const i of opts){const it=inv()[i];const o=h('option','',`${SC.dispName(it,m.sk)}${it.k>1?' ×'+it.k:''}`);o.value=i;sel.appendChild(o)}
   const cur=cs.parts[pn];if(cur&&opts.includes(cur.i))sel.value=cur.i;else if(cur)delete cs.parts[pn];
   const un=h('input');un.type='number';un.min=1;un.max=9;un.value=(cs.parts[pn]&&cs.parts[pn].u)||defaultUnits(pn);un.title='Units used (1 Unit = 1 kg, 1 litre, 1 metre or 1 log)';
   sel.onchange=()=>{if(sel.value==='')delete cs.parts[pn];else cs.parts[pn]={i:+sel.value,u:+un.value||1};W.render()};
   un.onchange=()=>{if(cs.parts[pn])cs.parts[pn].u=SC.clamp(+un.value|0,1,9);W.render()};
   row.append(sel,un,h('span','muted',' units'));mr.appendChild(row);if(!opts.length)mr.appendChild(h('div','note',`Nothing in your bag suits the ${pn} yet.`))}
  left.appendChild(mr);
  // 3 process
  const pr=h('div','cfstep');pr.appendChild(h('h4','sech','3 · Process'));const mainSel=cs.parts[F.parts[0][0]];const mainIt=mainSel&&inv()[mainSel.i];const metal=mainIt&&partCat(mainIt)==='metal';
  if(!metal)pr.appendChild(h('div','note','Heat, forge, fold and quench apply when the first part is metal or ore. Ore is smelted on the way.'));
  const chk=(label,key,dis,title)=>{const l=h('label','cchk');const c=h('input');c.type='checkbox';c.checked=!!cs[key];c.disabled=!!dis;c.onchange=()=>{cs[key]=c.checked;W.render()};l.append(c,document.createTextNode(' '+label));if(title)l.title=title;return l};
  pr.appendChild(chk('Heat and forge (uses 1 Wood or Twigs)','heat',!metal,'Temperature × time. A forge in an Ember biome runs hotter.'));
  const fo=h('div','cpart');fo.appendChild(h('span','cpn','Folds'));const fs=h('select');for(let k=0;k<=3;k++){const o=h('option','',String(k));o.value=k;fs.appendChild(o)}fs.value=cs.folds;fs.disabled=!metal||!cs.heat;fs.onchange=()=>{cs.folds=+fs.value;W.render()};fo.append(fs,h('span','muted',' tougher and purer, a little lost each fold'));pr.appendChild(fo);
  const qu=h('div','cpart');qu.appendChild(h('span','cpn','Quench'));const qs=h('select');for(const [v,l] of [['none','none (stays softer)'],['water','water'],['blood','Blood Flask'],['heartsap','Heartsap']]){const o=h('option','',l);o.value=v;qs.appendChild(o)}qs.value=cs.quench;qs.disabled=!metal||!cs.heat;qs.onchange=()=>{cs.quench=qs.value;W.render()};
  qu.append(qs,h('span','muted',' harder but more brittle; the liquid lends its element. A flask isn\'t used up, but each use weakens it.'));pr.appendChild(qu);
  pr.appendChild(chk('Infuse with Heartsap (uses 1): a Spirit leaning and more charge','infuse'));
  left.appendChild(pr);
  // 4 shape
  if(F.dims.length){const sr=h('div','cfstep');sr.appendChild(h('h4','sech','Shape'));for(const [dn,lo,hi] of F.dims){const r=h('div','cpart');r.appendChild(h('span','cpn',SC.cap(dn)));const s=h('input');s.type='range';s.min=lo;s.max=hi;s.step=(hi-lo)/20;s.value=cs.dims[dn];
    const v=h('span','muted',(+cs.dims[dn]).toFixed(2));s.oninput=()=>{cs.dims[dn]=+s.value;v.textContent=(+s.value).toFixed(2);preview()};s.onchange=()=>W.render();r.append(s,v);sr.appendChild(r)}left.appendChild(sr)}
  // result
  const rr=h('div','cfstep cresult');rr.appendChild(h('h4','sech','4 · Result'));const pv=h('div','cprev');rr.appendChild(pv);right.appendChild(rr);
  const bar=h('div','bar2');const go=h('button','btn accept','Craft');bar.appendChild(go);rr.appendChild(bar);const prog=h('div','cprog');rr.appendChild(prog);
  function preview(){const p=plan();pv.innerHTML='';go.disabled=!!p.err||!!m.job;
   if(p.err){pv.appendChild(h('div','muted',esc(p.err)));return p}
   const it=toItem(p);const S=UI.statsHTML(it);const img=h('img');img.src=SC.iconURL(it,64);img.className='cimg';
   const hd=h('div','');hd.innerHTML=`<h4 style="margin:0">${esc(S.name)}</h4><div class="muted">${esc(S.cat)} · ${Math.round(p.wait/1000)} s to make</div>`;const top=h('div','ctop');top.append(img,hd);pv.appendChild(top);
   const rows=h('div','');rows.innerHTML=S.rows;pv.appendChild(rows);pv.appendChild(h('div','note','Uses: '+p.used.map(u=>`${SC.dispName(inv()[u.i],m.sk)} ×${u.n}`).join(', ')+(p.quenchI>=0?` · quench in ${SC.dispName(inv()[p.quenchI],m.sk)} (kept)`:'')));return p}
  preview();
  go.onclick=()=>{const p=preview();if(p.err||m.job)return;const it=toItem(p);
   // spend the materials (largest index first is not needed: consume by index, counts are per stack)
   for(const u of p.used)game().consume(u.i,u.n);
   if(p.quenchI>=0){const fl=inv()[p.quenchI];if(fl){const one=SC.clone(fl);one.k=1;one.x={w:((fl.x&&fl.x.w)|0)+1};game().consume(p.quenchI,1);game().addItem(one)}}
   m.job={it,at:Date.now()+p.wait,dur:p.wait,xp:6+Math.round(it.x.L/25)};SC.sfx('craft');UI.log(`Working on ${SC.stats(it).name}…`);game().done();W.render()};
  showJob(prog)};
 W.onclose=null}
function showJob(el){const m=G().me;if(!el)return;if(!m.job){el.innerHTML='';return}const left=Math.max(0,m.job.at-Date.now());
 el.innerHTML=`<div class="note">Making ${esc(SC.stats(m.job.it).name)}… ${Math.ceil(left/1000)} s (the work can't be hurried)</div><div class="xpb"><i style="width:${100-left/m.job.dur*100}%"></i></div>`}
// finish the job, even with the window closed
setInterval(()=>{const g=G();if(!g||!g.inGame||!g.me||!g.me.job)return;const m=g.me;if(UI.isOpen&&UI.isOpen('craft'))showJob(document.querySelector('#craftWin .cprog'));
 if(Date.now()<m.job.at)return;const it=m.job.it,xp=m.job.xp;m.job=null;game().addItem(it);game().addXP('crafting',xp);SC.sfx('craft');
 UI.log(`Crafted ${SC.stats(it).name} · Level ${it.x.L}!`,'loot');game().done();if(UI.isOpen('craft'))WINS.craft.render()},250);

UI.openCraft=function(o,slots){cs=fresh(o.form);const F=Craft.FORMS[o.form];const idx=slots.map(s=>s&&s.c==='inv'?s.i:null);
 F.parts.forEach(([pn],k)=>{const i=idx[o.order[k]];if(i!=null)cs.parts[pn]={i,u:defaultUnits(pn)}});UI.open('craft');WINS.craft.render()};

// ---------- item details: enchant and imbue crafted items ----------
SC.craftDetails=function(d,it,sel){if(!it||!it.x||!it.x.L||(sel.c!=='inv'&&sel.c!=='eq'))return;const x=it.x,m=G().me;
 // enchant
 const ec=h('div','card');ec.innerHTML='<h4 class="sech" style="margin:0 0 4px">Enchant</h4>';
 const cap=Craft.capacity({v:{p:{pure:x.p.u,charge:x.p.h}}}),load=(x.en||[]).reduce((a,e)=>a+e.m,0);
 ec.appendChild(h('div','note',`Capacity ${cap.toFixed(2)} · used ${load.toFixed(2)}. Overloading risks a side effect, decided by the item's own making. Each enchantment uses 1 Heartsap.`));
 const row=h('div','bar2');const es=h('select');for(const k in ENFX){const o=h('option','',ENFX[k][2]);o.value=k;es.appendChild(o)}const els=h('select');SC.ELEMENTS.forEach((n,i)=>{const o=h('option','',n);o.value=i;els.appendChild(o)});els.value=9;
 const eb=h('button','btn sm accept','Enchant');eb.onclick=()=>enchant(it,es.value,+els.value);row.append(es,els,eb);ec.appendChild(row);d.appendChild(ec);
 // imbue
 if(!x.im){const ic=h('div','card');ic.innerHTML='<h4 class="sech" style="margin:0 0 4px">Imbue with your Haming</h4>';
  ic.appendChild(h('div','note','Name it and give it its lore. Imbuing seals the item with a fingerprint and lends it 5% more; it can be done once.'));
  const nm=h('input');nm.maxLength=30;nm.placeholder='Name';nm.style.width='100%';const lo=h('textarea');lo.maxLength=400;lo.rows=2;lo.placeholder='Lore (optional)';lo.style.width='100%';
  const ib=h('button','btn sm accept','Imbue');ib.onclick=()=>imbue(it,nm.value,lo.value);ic.append(nm,lo,ib);d.appendChild(ic)}};
function enchant(it,effect,el){const m=G().me;const hi=findItem('mat.heartsap',[]);if(hi<0)return UI.log('Enchanting needs Heartsap.','bad');const x=it.x;
 const ess=SC.craftMaterial(inv()[hi]);const pot=ess.p.charge*ess.p.pure;const mag=Math.round(pot*Math.max(.1,x.p.c)*1000)/1000;
 const cap=Craft.capacity({v:{p:{pure:x.p.u,charge:x.p.h}}});const load=(x.en||[]).reduce((a,e)=>a+e.m,0)+mag;
 game().consume(hi,1);x.en=(x.en||[]).concat([{e:effect,el,m:mag}]);x.gh=Craft.hash(x.gh+'|en|'+effect+'|'+el+'|'+mag);
 const over=load-cap,cut=1-.12*(SC.skLv(m.sk[5])-1);
 if(over>0&&!x.side&&Craft.unit(x.gh+':unstable')<Math.min(.95,over*1.5*cut)){x.side=Craft.SIDE[Math.floor(Craft.unit(x.gh+':side')*Craft.SIDE.length)];if(x.side.startsWith('brittle'))x.du=Math.round(x.du*.75);UI.log(`The enchantment takes, but the item turns unstable: ${x.side}.`,'bad')}
 else UI.log(`${SC.stats(it).name} is enchanted: ${ENFX[effect][2]} (${SC.ELEMENTS[el]}).`,'good');
 game().addXP('wizardry',4);SC.sfx('cast');game().recompute();game().done();UI.refresh()}
function imbue(it,name,lore){name=String(name||'').replace(/[^\w \-'.]/g,'').trim().slice(0,30);if(!name)return UI.log('An imbued item needs a name.','bad');const x=it.x;if(x.im)return;
 lore=String(lore||'').slice(0,400);const t=Date.now();x.im={lo:lore,t,fp:Craft.hash(x.gh+'|'+G().name+'|'+t+'|'+lore)};it.n=name;it.c=G().name;it.cl=true;
 UI.log(`Imbued: ${name}. Its fingerprint is sealed.`,'loot');game().addXP('crafting',8);SC.sfx('cast');game().recompute();game().done();UI.refresh()}

// ---------- hook into the UI ----------
const oldBuild=UI.build;UI.build=function(){oldBuild();buildCraft()};
const oldRef=UI.refresh;UI.refresh=function(){oldRef();if(UI.isOpen('craft')&&WINS&&WINS.craft&&!document.activeElement.closest('#craftWin'))WINS.craft.render()};
})();
// ---------- 0.10 world and map hover tooltip ----------
(function(){const SC=globalThis.SC,UI=SC.UI;let el=null;
UI.wtip=function(info,x,y){if(!el){el=document.createElement('div');el.id='wtip';document.body.appendChild(el)}const b=info.biome,e=UI.esc;
 el.innerHTML=`${info.title?`<h4>${e(info.title)}</h4>`:''}${info.lines.map(l=>`<div>${e(l)}</div>`).join('')}<div class="wtb"><b>${e(b.name)}</b> · Ring ${b.ring} (${e(b.tier)})${b.el?` · <span class="elchip" style="background:${SC.ELCOL[SC.ELEMENTS.indexOf(b.el)]}">${e(b.el)}</span>`:''}<br><span class="muted">${e(b.sub)} · Danger ${b.danger}</span></div>`;
 el.style.display='block';const r=el.getBoundingClientRect();el.style.left=Math.min(innerWidth-r.width-8,x+16)+'px';el.style.top=Math.min(innerHeight-r.height-8,y+16)+'px'};
UI.wtipHide=function(){if(el)el.style.display='none'};
// in the world: only tiles you can gather from
addEventListener('mousemove',e=>{const g=SC.G;if(!g||!g.inGame||g.inside||g.rdraw||e.target.id!=='gl'){if(el&&e.target.id!=='mapCv')UI.wtipHide();return}
 const c=g.cursor;if(!c){UI.wtipHide();return}const info=SC.tileInfo(c[0],c[1],false);if(info)UI.wtip(info,e.clientX,e.clientY);else UI.wtipHide()});
})();
