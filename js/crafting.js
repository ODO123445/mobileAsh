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
 pick:['weapon','hammer','hammer'],hatchet:['weapon','axe','axe'],shield:['armor','shield',null,'shield'],helm:['armor','helm',null,'head'],armour:['armor','body',null,'body'],legs:['armor','legs',null,'legs'],gloves:['armor','gloves',null,'hands'],boots:['armor','boots',null,'feet'],
 cloak:['armor','cloak',null,'cloak'],ring:['armor','ring',null,'trinket'],bag:['bag','bag',null,'bag'],qbag:['bag','bag',null,'bag']};
for(const f in BASE){const [cat,icon,wt,slot]=BASE[f];const F=Craft.FORMS[f];
 SC.ITEMS['cr.'+f]={id:'cr.'+f,name:F.n,cat,icon,wt:wt||undefined,slot:slot||'weapon',stack:false,val:10,crafted:1,desc:`Crafted without a recipe: its stats come from its materials and how they were worked.`}}
const MASS={weapon:3,shield:4,head:3,body:5,legs:4,hands:1,feet:2,cloak:3,trinket:1,bag:3};
const CATNAME={metal:'Iron',wood:'Wood',hide:'Leather',fibre:'Linen',bone:'Bone',stone:'Stone',gem:'Crystal'};
const isMetal0=i=>{const it=SC.G.me.inv[i];return !!it&&partCat(it)==='metal'};
const partCat=it=>{const k=SC.craftKind(it);if(!k)return null;return k==='ore'?'metal':Craft.KINDS[k].cat};

// ---------- stats of a crafted item ----------
const ENFX={onhit:['atk',10,'Realm on hit'],aura:['magic',8,'Aura'],ward:['arm',8,'Ward'],regen:['hp',15,'Vigour'],swift:['mp',10,'Swiftness'],gather:['find',6,'Gathering boon']};
SC.craftedStats=function(it,B){const x=it.x,im=x.im?1.05:1;const s={name:'',cat:B.cat,atk:0,arm:0,mc:0,val:1,mp:0,hp:0,magic:0,find:0,light:0,r:it.r|0,crafted:1,L:x.L};
 const F=Craft.FORMS[x.f]||{n:B.name};
 if(B.cat==='weapon'){s.atk=Math.round((x.d||0)/10*im);s.magic=Math.round((x.pw||0)/6*im)}
 else if(B.cat==='armor'){s.arm=Math.round((x.ar||0)/6*im);if(x.f==='gloves')s.gath=6+Math.floor((x.L||1)/80);if(x.pw){s.mp=Math.round(x.pw/5*im);s.magic=Math.round(x.pw/12*im)}}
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
function fresh(form){if(form==='fossil')return {form:'fossil',slots:{},target:null,hp:10};const F=Craft.FORMS[form];const o={form,parts:{},heat:true,folds:0,quench:'water',infuse:false,dims:{}};
 for(const [dn,,,def] of F.dims)o.dims[dn]=def;return o}
function inv(){return G().me.inv}
function fitting(part){const F=Craft.FORMS[cs.form];const P=F.parts.find(p=>p[0]===part);const out=[];inv().forEach((it,i)=>{if(!it)return;const c=partCat(it);if(c&&P[1].includes(c))out.push(i)});return out}
function defaultUnits(part){const F=Craft.FORMS[cs.form];const P=F.parts.find(p=>p[0]===part);return Math.max(1,Math.round(P[2]*(MASS[F.slot]||3)))}
function fuelIndex(skip){let best=-1;inv().forEach((it,i)=>{if(best<0&&it&&(it.b==='mat.twig'||it.b==='mat.wood')&&!skip.includes(i))best=i});return best}
function findItem(b,skip){let r=-1;inv().forEach((it,i)=>{if(r<0&&it&&it.b===b&&!skip.includes(i))r=i});return r}
function ctx(){const m=G().me;const B=SC.BIOMES[G().world.biome(m.x,m.y)];return {skill:SC.skLv(m.sk[0]),tile:[m.x,m.y],field:{fire:B&&B.el===3?.5:0}}}
const isMetal=s=>s&&(s.cat==='metal');
// work out the item from the current choices: {item, uses:[{i,n}], quenchI, err}
function plan(){const F=Craft.FORMS[cs.form];const c=ctx();const used=[],parts={};
 for(const [pn] of F.parts){const sel=cs.parts[pn];if(!sel||sel.i==null)return {err:`Choose a material for the ${pn}.`};const it=inv()[sel.i];if(!it)return {err:`The ${pn} material is gone.`};
  const have=it.k|0||1;const already=used.filter(u=>u.i===sel.i).reduce((a,u)=>a+u.n,0);const n=Math.min(sel.u||1,have-already);if(n<1)return {err:`Not enough left for the ${pn}.`};used.push({i:sel.i,n});
  const mat=SC.craftMaterial(it);let s=Craft.stock(mat,n);if(mat.kind==='ore')s=Craft.refine(s,c);if(sel.free)s=Object.assign({},s,{free:1});parts[pn]=s}
 if(Array.isArray(cs.extra)&&cs.extra.length){parts._x=[];for(const e of cs.extra){const it=inv()[e.i];if(!it)return {err:'A compartment material is gone.'};const already=used.filter(u=>u.i===e.i).reduce((a,u)=>a+u.n,0);const n=Math.min(e.u||1,(it.k|0||1)-already);if(n<1)return {err:'Not enough left for the extra part.'};used.push({i:e.i,n});const mat=SC.craftMaterial(it);let s=Craft.stock(mat,n);if(mat.kind==='ore')s=Craft.refine(s,c);parts._x.push(s)}}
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
 return {item,used,quenchI,steps,wait,mainSel:cs.parts[main],dims:Object.assign({},cs.dims)}}

// 0.30.20: Quick-craft reuses the core: parts by bag index → an assembled, finished item
SC.QCore={partCat,inv,
 make(form,sel,dims,steps){const c=ctx();const parts={};for(const pn in sel){const it=inv()[sel[pn].i];const mat=SC.craftMaterial(it);let st=Craft.stock(mat,sel[pn].n);if(mat.kind==='ore')st=Craft.refine(st,c);parts[pn]=st}
  const item=Craft.assemble(form,parts,dims,c);const F=Craft.FORMS[form];const p={item,mainSel:{i:sel[F.parts[0][0]].i},steps:steps||['quick-craft'],dims};return {it:toItem(p),level:item.level,wait:SC.clamp(Math.round(Craft.totalWait(item.graph)/10),1500,8000)}}};
// the crafting core's result → a mAsh item
function toItem(p){const R=p.item,st=R.stats,F=Craft.FORMS[R.form];const m=G().me;const mainIt=inv()[p.mainSel.i];const mc=partCat(mainIt);
 const x={f:R.form,L:R.level,t:R.tier,du:st.durability,gh:R.graphHash,mk:G().name,mn:SC.TIERS[SC.itemTier(mainIt)]+' '+(CATNAME[mc]||'Wood'),st:p.steps,
  p:{c:R.v.p.cond,u:R.v.p.pure,h:R.v.p.charge},en:[]};
 if(p.dims&&p.dims.length!=null)x.ln=Math.round(p.dims.length*100)/100;{const sd=p.dims?(p.dims.size!=null?p.dims.size:p.dims.cover):null;if(sd!=null)x.sz=Math.round(sd*100)/100}   /* v0.21.7: shape size sets the bag footprint */
 if(st.damage!=null){x.d=st.damage;x.sp=st.speed;x.rc=st.reach}if(st.armour!=null)x.ar=st.armour;if(st.power)x.pw=st.power;if(st.cols){x.co=st.cols;x.ro=st.rows}
 x.el=(st.elements||[]).map(e=>[SC.CRAFT2EL[Craft.ELEMENTS.indexOf(e.el)],e.v]);
 const it=SC.mkItem('cr.'+R.form,{q:Math.round(R.quality*99),r:SC.clamp(Math.floor(R.level/140),0,5),m:SC.metalOfTier(R.tier),c:G().name,cl:true,x});
 if(mc!=='metal'){const hue={wood:28,hide:24,fibre:45,bone:40,stone:30,gem:R.hue}[mc];it.h=hue==null?30:hue;it.hs=mc==='gem'?.6:mc==='bone'||mc==='stone'?.12:.45}
 return it}

// ---------- Fossils: the left two-thirds are the twelve bones, the right third the creature they make ----------
function renderFossils(b,W){const m=G().me,FS=SC.Fossil;const sk=m.sk,L=FS.know(sk);
 b.appendChild(h('div','info','Put a fossil in each bone the creature needs. Bones from similar creatures fit too (a wolf\'s femur can finish a hound), and the result takes the bones\' average tier. Size sets its speed, condition its hit points. Then spend 1 Heartsap and some of your own health: 10 raises it as skeletal undead, 40 brings it back as it lived. Study tells you more about each bone.'));
 // drop slots whose item has gone
 for(const k in cs.slots){const it=inv()[cs.slots[k]];if(!it||SC.ITEMS[it.b].bone!==k)delete cs.slots[k]}
 const slotIt=Object.fromEntries(Object.entries(cs.slots).map(([k,i])=>[k,inv()[i]]));
 const cands=[...new Set(Object.values(slotIt).map(it=>it.x.c))];if(cs.target==null||!cands.includes(cs.target))cs.target=FS.guess(slotIt);
 const plan=cs.target!=null?FS.plan(cs.target)||[]:[];
 const cols=h('div','fcols');b.appendChild(cols);const left=h('div','fleft'),right=h('div','fright card');cols.append(left,right);
 const grid=h('div','fosgrid');left.appendChild(grid);
 for(const [bone,bn] of FS.BONES){const card=h('div','foscard');const need=cs.target!=null&&plan.includes(bone),cur=slotIt[bone],fits=cur&&cs.target!=null&&FS.fits(cur,cs.target);
  card.classList.toggle('need',need);card.classList.toggle('ok',!!fits);card.classList.toggle('bad',!!cur&&cs.target!=null&&!fits);
  const top=h('div','fostop');if(cur){const img=h('img');img.src=SC.iconURL(cur,40);top.appendChild(img)}else top.appendChild(h('div','fosnone','🦴'));
  top.appendChild(h('div','',`<b>${esc(bn)}</b><br><span class="muted">${cs.target==null?'':need?(fits?'✓ in place':cur?'✗ doesn\'t fit':'needed'):'not part of this skeleton'}</span>`));card.appendChild(top);
  const sel=h('select');const o0=h('option','','— none —');o0.value='';sel.appendChild(o0);
  inv().forEach((it,i)=>{if(it&&SC.ITEMS[it.b].bone===bone&&it.x){const o=h('option','',FS.name(it,sk));o.value=i;sel.appendChild(o)}});
  if(cs.slots[bone]!=null)sel.value=cs.slots[bone];if(sel.options.length===1){sel.disabled=true;o0.textContent='— none in your bag —'}
  sel.onchange=()=>{if(sel.value==='')delete cs.slots[bone];else cs.slots[bone]=+sel.value;W.render()};card.appendChild(sel);grid.appendChild(card)}
 // result
 right.appendChild(h('h4','sech','Result'));
 if(cs.target==null){right.appendChild(h('div','muted','Choose some bones to see what they make.'));return}
 const D=SC.monDef(cs.target);const nm=t=>L>=5?SC.monDef(t).n:'an unknown creature';
 if(cands.length>1){const r=h('div','cpart');r.appendChild(h('span','','Skeleton of '));const ts=h('select');cands.forEach(t=>{const o=h('option','',nm(t));o.value=t;ts.appendChild(o)});ts.value=cs.target;ts.onchange=()=>{cs.target=+ts.value;W.render()};r.appendChild(ts);right.appendChild(r)}
 const A=FS.assess(slotIt,cs.target);const img=h('img');img.src=SC.portraitURL(D.s,cs.hp>=40?D.c[0]:FS.BONECOL[0],cs.hp>=40?D.c[1]:FS.BONECOL[1],96);img.className='fosport';right.appendChild(img);
 right.appendChild(h('div','',`<b>${cs.hp>=40?'':'Skeletal '}${esc(nm(cs.target))}</b>`));
 const rows=[['Bones',`${plan.length-A.missing.length} of ${plan.length}`+(A.missing.length?` · missing: ${A.missing.map(k=>FS.BN[k]).join(', ')}`:' ✓')]];
 if(A.tier!=null)rows.push(['Tier',L>=5?SC.TIERS[A.tier]:'?'],['Level',A.lvl],['Hit points',`${Math.round(A.hp*100)}% (${A.cond})`],['Speed',`${A.size} bones: ${A.spd<1?'quick':A.spd>1?'slow':'steady'}`]);
 right.appendChild(h('div','',rows.map(([a,v])=>`<div class="st"><b>${a}</b><span>${esc(String(v))}</span></div>`).join('')));
 const hs=findItem('mat.heartsap',[]);
 const r2=h('div','cpart');r2.appendChild(h('span','','Health to give: '));const sl=h('input');sl.type='range';sl.min=10;sl.max=40;sl.step=1;sl.value=cs.hp;const sv=h('b','',String(cs.hp));
 sl.oninput=()=>{cs.hp=+sl.value;sv.textContent=sl.value};sl.onchange=()=>W.render();r2.append(sl,sv);right.appendChild(r2);
 right.appendChild(h('div','note',cs.hp>=40?'40 or more: it comes back as it lived.':'Under 40: it rises as skeletal undead. Give 40 to bring it back as it lived.'));
 const why=!A.ok?'The skeleton isn\'t complete.':hs<0?'You need 1 Heartsap.':m.hp<=cs.hp?`You need more than ${cs.hp} health.`:m.pets.length>=12?'You have 12 companions already.':'';
 const go=h('button','btn accept hlG','Bring to life');go.disabled=!!why;right.appendChild(go);if(why)right.appendChild(h('div','note',why));
 go.onclick=()=>{if(why)return;const skel=cs.hp<40;const name=(skel?'Skeletal ':'')+D.n;
  const idx=Object.values(cs.slots).filter((i,k,a)=>a.indexOf(i)===k).sort((a,b)=>b-a);for(const i of idx)game().consume(i,1);game().consume(findItem('mat.heartsap',[]),1);
  m.hp=Math.max(1,m.hp-cs.hp);const pt={def:cs.target,lvl:A.lvl,n:D.n,pn:name.slice(0,20),cu:'',fx:{hp:A.hp,spd:A.spd,skel:skel?1:0},custom:skel?{n:name,s:D.s,c:FS.BONECOL.slice()}:null};
  m.pets.push(pt);if(m.pet<0){m.pet=m.pets.length-1}SC.P.summon();game().addXP('study',12);game().addXP('wizardry',6);SC.sfx('tame');
  UI.log(`${name} rises${skel?' from its bones':', alive again'}. It follows you now (Companions, P).`,'loot');cs={form:'fossil',slots:{},target:null,hp:cs.hp};game().done();W.render()}}

// ---------- the window ----------
function buildCraft(){h=UI._h;makeWin=UI._makeWin;WINS=UI._WINS;
 const W=makeWin('craftWin','Crafting',{key:'craft',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(900px,97vw)'}});WINS.craft=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';if(!cs)cs=fresh('blade');const F=Craft.FORMS[cs.form];
  b.appendChild(h('div','info','No recipes. Pick a form (a shape, not a recipe), put any suitable material in each part, choose how to work it, and watch the result change. Better materials and careful work give a higher Level (1–800). Hover an item in your bag to see what it combines with.'));
  // 1 form
  const fr=h('div','cfstep');fr.appendChild(h('h4','sech','1 · Form'));const fb=h('div','cforms');
  for(const f in Craft.FORMS){if(Craft.FORMS[f].quick)continue;const bt=h('button','btn sm'+(f===cs.form?' accept':''),Craft.FORMS[f].n);bt.onclick=()=>{cs=fresh(f);W.render()};fb.appendChild(bt)}
  {const bt=h('button','btn sm'+(cs.form==='fossil'?' accept':''),'🦴 Fossils');bt.title='Assemble a skeleton from fossil bones and bring it back to life';bt.onclick=()=>{cs={form:'fossil',slots:{},target:null,hp:10};W.render()};fb.appendChild(bt)}
  fr.appendChild(fb);b.appendChild(fr);if(cs.form==='fossil'){renderFossils(b,W);return}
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
  pr.appendChild(chk('Heat and forge (uses 1 Wood or Twigs)','heat',!metal,'Temperature × time. A forge in a Fire biome runs hotter.'));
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
  const bar=h('div','bar2');const go=h('button','btn accept hlG','Craft');bar.appendChild(go);rr.appendChild(bar);const prog=h('div','cprog');rr.appendChild(prog);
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
 if(Date.now()<m.job.at)return;const it=m.job.it,xp=m.job.xp;m.job=null;const k0=it.k;game().addItem(it);game().addXP('crafting',xp);SC.sfx('craft');try{craftedPop(it,m)}catch(e){console.error(e)}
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
 const eb=h('button','btn sm accept hlG','Enchant');eb.onclick=()=>enchant(it,es.value,+els.value);row.append(es,els,eb);ec.appendChild(row);d.appendChild(ec);
 // imbue
 if(!x.im){const ic=h('div','card');ic.innerHTML='<h4 class="sech" style="margin:0 0 4px">Imbue with your Haming</h4>';
  ic.appendChild(h('div','note','Name it and give it its lore. Imbuing seals the item with a fingerprint and lends it 5% more; it can be done once.'));
  const nm=h('input');nm.maxLength=30;nm.placeholder='Name';nm.style.width='100%';const lo=h('textarea');lo.maxLength=400;lo.rows=2;lo.placeholder='Lore (optional)';lo.style.width='100%';
  const ib=h('button','btn sm accept hlG','Imbue');ib.onclick=()=>imbue(it,nm.value,lo.value);ic.append(nm,lo,ib);d.appendChild(ic)}};
function enchant(it,effect,el){const m=G().me;const hi=findItem('mat.heartsap',[]);if(hi<0)return UI.log('Enchanting needs Heartsap.','bad');const x=it.x;
 const ess=SC.craftMaterial(inv()[hi]);const pot=ess.p.charge*ess.p.pure;const mag=Math.round(pot*Math.max(.1,x.p.c)*1000)/1000;
 const cap=Craft.capacity({v:{p:{pure:x.p.u,charge:x.p.h}}});const load=(x.en||[]).reduce((a,e)=>a+e.m,0)+mag;
 game().consume(hi,1);x.en=(x.en||[]).concat([{e:effect,el,m:mag}]);x.gh=Craft.hash(x.gh+'|en|'+effect+'|'+el+'|'+mag);
 const over=load-cap,cut=1-.06*(SC.skLv(m.sk[5])-1);
 if(over>0&&!x.side&&Craft.unit(x.gh+':unstable')<Math.min(.95,over*1.5*cut)){x.side=Craft.SIDE[Math.floor(Craft.unit(x.gh+':side')*Craft.SIDE.length)];if(x.side.startsWith('brittle'))x.du=Math.round(x.du*.75);UI.log(`The enchantment takes, but the item turns unstable: ${x.side}.`,'bad')}
 else UI.log(`${SC.stats(it).name} is enchanted: ${ENFX[effect][2]} (${SC.ELEMENTS[el]}).`,'good');
 game().addXP('wizardry',4);SC.sfx('cast');game().recompute();game().done();UI.refresh()}
function imbue(it,name,lore){name=String(name||'').replace(/[^\w \-'.]/g,'').trim().slice(0,30);if(!name)return UI.log('An imbued item needs a name.','bad');const x=it.x;if(x.im)return;
 lore=String(lore||'').slice(0,400);const t=Date.now();x.im={lo:lore,t,fp:Craft.hash(x.gh+'|'+G().name+'|'+t+'|'+lore)};it.n=name;it.c=G().name;it.cl=true;
 UI.log(`Imbued: ${name}. Its fingerprint is sealed.`,'loot');game().addXP('crafting',8);SC.sfx('cast');game().recompute();game().done();UI.refresh()}

// 0.30.8: a pop-up when a craft is finished: what was made, and where it was put (asked 26 Dec 2026)
function craftedPop(it,m){let where='Put in your bag.';if(m.over&&m.over.includes(it))where='Your bag was full: it is carried over the top of your bag until you make room.';
 else if(!m.inv.includes(it)){const st=m.inv.find(s=>s&&s.b===it.b&&s!==it);if(st)where='Stacked with the same in your bag.';else if(m.comp&&m.comp[it.b])where='Filed in your Compendium.'}
 let d=document.getElementById('craft30');if(d)d.remove();d=document.createElement('div');d.id='craft30';d.className='hpanel';const S=UI.statsHTML(it,true);
 d.innerHTML=`<div class="a30h" style="font:600 12px 'Cinzel',serif;letter-spacing:.12em;color:#e8a24a;margin-bottom:6px">CRAFTED</div><div class="c30top"><img src="${SC.iconURL(it,56)}" alt=""><div><h4 style="color:${SC.RARCOL[it.r|0]}">${UI.esc(S.name)}</h4><div class="muted" style="font-size:12.5px">${UI.esc(S.cat||'')}${it.x&&it.x.L?' · Level '+it.x.L:''}</div></div></div><div>${S.rows}</div><div class="c30where">${where}</div><div style="display:flex;gap:6px;justify-content:flex-end"><button class="btn sm" data-a="inv">Show in inventory</button><button class="btn sm accept" data-a="ok">OK</button></div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));const close=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),220)};
 d.querySelector('[data-a=ok]').onclick=close;d.querySelector('[data-a=inv]').onclick=()=>{close();UI.open('inv')};setTimeout(()=>{if(d.isConnected&&!d.matches(':hover'))close()},12000)}
// ---------- hook into the UI ----------
// ---------- 0.23.2: the crafting rings as the Crafting tab (K) ----------
// The dial (crafting/rings.html, from the mAsh Crafting Rings test) runs in a frame and asks this for your pools,
// your bag's materials and the forms the crafting core knows; sealing comes back here and becomes a crafting job or a spell.
const DOMS=['metal','wood','hide','fibre','stone'];
const domOf=it=>{const c=partCat(it);return c==='bone'||c==='gem'?'stone':DOMS.includes(c)?c:null};
const FORMDOM=d=>Object.keys(Craft.FORMS).filter(f=>Craft.FORMS[f].parts[0][1].some(c=>(d==='stone'?['stone','bone','gem']:[d]).includes(c)));
const rgb=hx=>{const n=parseInt(String(hx||'#888').slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const RC=SC.RingCraft={
 partName(formN,j){const f=Object.keys(Craft.FORMS).find(k=>Craft.FORMS[k].n===formN);const F=f&&Craft.FORMS[f];if(!F)return '';if(j===1)return F.parts[1]?F.parts[1][0]:'';if(j===2)return F.parts[2]?F.parts[2][0]:'binding';return ''},
 forms(){const o={magic:SC.ASPECTS.map(a=>a.n)};for(const d of DOMS)o[d]=FORMDOM(d).map(f=>Craft.FORMS[f].n);return o},
 state(){const m=G().me;const by=new Map();m.inv.forEach((it,i)=>{if(!it)return;const d=domOf(it);if(!d)return;let e=by.get(it.b);
   if(!e){const col=SC.itemColors(it);const nm=SC.dispName(it,m.sk).replace(/\s*\([^)]*\)$/,'');e={id:it.b,n:nm,dom:d,cat:partCat(it),adj:nm.toLowerCase(),stock:0,c:rgb(col[0]),rar:SC.TIERS[SC.itemTier(it)]||'Common',icon:SC.iconURL?(u=>{try{return u&&!/^data:/.test(u)?new URL(u,location.href).href:u}catch(e){return u}})(SC.iconURL(it,48)):''};by.set(it.b,e)}e.stock+=it.k|0||1});
  return {hp:Math.floor(m.hp),mhp:m.mhp,mp:Math.floor(m.mp),mmp:m.mmp,mats:[...by.values()]}},
 seal(o){const m=G().me,P=o.picks||{};
  const RI=n=>SC.ELEMENTS.indexOf(n);
  if(o.dom==='magic'){if(m.spells.length>=8)return {ok:false,msg:'Your spell book is full (8 spells). Forget one in the Spellbook (Y).'};
   const A=SC.ASPECTS.find(a=>a.n===P.form);if(!A)return {ok:false,msg:'Turn the outer ring to a spell form.'};
   const a=[A.k],el=[RI(P.element)];const A2=P.third&&SC.ASPECTS.find(x=>x.n===P.third);if(A2&&A2.k!==A.k){a.push(A2.k);el.push(P.second&&P.second!=='None'?RI(P.second):RI(P.element))}
   const sp={n:`${P.element||''} ${A.n}`.trim().slice(0,20),a,el:el.concat([-1,-1]).slice(0,3)};if(o.k==='blood')sp.blood=1;
   const cost=Math.round(o.amt||0);if(o.k==='blood')m.hp=Math.max(1,m.hp-cost);else m.mp=Math.max(0,m.mp-cost);
   m.spells.push(sp);m.xp[5]+=5;game().done();SC.sfx&&SC.sfx('cast');UI.log(`${sp.n} is written into your book${sp.blood?', paid in blood':''}.`,'xp');
   return {ok:true,msg:`Sealed: ${sp.n} is written into your spell book (Y)${sp.blood?'. It is cast with Health instead of Mana':''}.`}}
  if(m.job)return {ok:false,msg:'You are already making something. Wait until it is done.'};
  const form=Object.keys(Craft.FORMS).find(f=>Craft.FORMS[f].n===P.form);if(!form)return {ok:false,msg:'Turn the outer ring to a form.'};
  const F=Craft.FORMS[form];const main=F.parts[0][0];const save=cs;cs=fresh(form);
  try{const mi=m.inv.findIndex(it=>it&&it.b===o.k&&F.parts[0][1].includes(partCat(it)));if(mi<0)return {ok:false,msg:`${P.form} can't be made from what is in the bowl.`};
   cs.parts[main]={i:mi,u:Math.max(1,Math.round(o.amt||1))};
   // 0.30.25: the bowl's compartments. Ring 2 (the second part) off Blank takes its compartment's material; on Blank the part is
   // made of the main material (an all-iron sword has an iron grip). Rings 3 and 4 add their compartment's material as extra parts.
   const C=o.cmp||{};const idxOf=c=>c?m.inv.findIndex(it=>it&&it.b===c.k):-1;
   const p2=F.parts[1];if(p2){const c=C.third;if(c){const j=idxOf(c);if(j<0)return {ok:false,msg:'The second compartment\'s material is no longer in your bag.'};cs.parts[p2[0]]={i:j,u:Math.max(1,Math.round(c.amt)),free:1}}
    else{const have=m.inv[mi].k|0||1,mu=cs.parts[main].u;let gu=Math.min(defaultUnits(p2[0]),have-mu);if(gu<1){if(have<2)return {ok:false,msg:`Put at least 2 ${SC.dispName(m.inv[mi],m.sk)} in the bowl: one for the ${main}, one for the ${p2[0]}.`};cs.parts[main].u=have-1;gu=1}cs.parts[p2[0]]={i:mi,u:gu,free:1}}}
   cs.extra=[];for(const id of ['element','release']){const c=C[id];if(!c)continue;const j=idxOf(c);if(j<0)return {ok:false,msg:'A compartment\'s material is no longer in your bag.'};cs.extra.push({i:j,u:Math.max(1,Math.round(c.amt))})}
   const ms=P.measure||'';if(/Folded/.test(ms)){cs.heat=true;cs.folds=2}else if(/Quenched/.test(ms)){cs.heat=true;cs.quench='water'}else if(/Infused/.test(ms))cs.infuse=true;
   if(!isMetal0(mi)){cs.heat=false;cs.folds=0;cs.quench='none'}
   for(const [dn,lo,hi] of F.dims){if(/Reach|Weight|Endurance/.test(ms))cs.dims[dn]=lo+(hi-lo)*.85;else if(/Haste|Edge|Focus/.test(ms))cs.dims[dn]=lo+(hi-lo)*.2}
   const p=plan();if(p.err)return {ok:false,msg:p.err};const it=toItem(p);
   const r2=P.second&&P.second!=='None'?RI(P.second):-1;const x=it.x;x.el=x.el||[];
   if(r2>=0)x.el.push([r2,1]);x.rg={fp:o.fp,p:Object.values(P).slice(0,7)};
   for(const u of p.used)game().consume(u.i,u.n);
   try{const f=document.querySelector('iframe.rings23');const nm=f&&f.contentDocument&&f.contentDocument.getElementById('nm30');const v=nm&&nm.value.replace(/[^\w \-'.]/g,'').trim().slice(0,30);if(v){it.n=v;nm.value=''}}catch(e){}
   m.job={it,at:Date.now()+p.wait,dur:p.wait,xp:6+Math.round(it.x.L/25)};SC.sfx('craft');UI.log(`Working on ${SC.stats(it).name}…`);game().done();
   return {ok:true,msg:`Sealed: ${SC.stats(it).name}. It will be ready in ${Math.round(p.wait/1000)} s.`}}
  finally{cs=save}},
 // 0.30.8: the shack screen's professions and workshop (GDD 15 Dec 2026: five Making professions; Alchemist and Botanist need initiation)
 profs(){const e=SC.T26&&SC.T26.ext?SC.T26.ext():null;const has=k=>!!(e&&e.prof&&(e.prof[k]||e.prof[k.toLowerCase()]));const sm=[{k:'forge',g:'🔥',n:'Forge',d:'Heats, forges and folds.'},{k:'quench',g:'💧',n:'Quench trough',d:'Water or oil to set the temper.'},{k:'anvil',g:'⚒',n:'Anvil',d:'Shapes hot metal under the hammer.'},{k:'barrel',g:'🛢',n:'Barrel',d:'Holds water, oil or brine.'},{k:'grind',g:'◎',n:'Grindstone',d:'Puts an edge on blades and tools.'}];
  return [{n:'Weapon Smith',g:'⚔',ok:true,st:sm},{n:'Armour Smith',g:'🛡',ok:true,st:sm},{n:'Tool Smith',g:'⛏',ok:true,st:sm},
   {n:'Alchemist',g:'⚗',ok:has('Alchemist'),st:[{k:'fire',g:'🔥',n:'Hearth',d:'Gentle heat for the still.'},{k:'still',g:'⚗',n:'Still',d:'Draws essences from what is boiled.'},{k:'barrel',g:'🛢',n:'Barrel',d:'Ferments and steeps.'}]},
   {n:'Botanist',g:'❦',ok:has('Botanist'),st:[{k:'bench',g:'🌿',n:'Drying rack',d:'Dries herbs and fungi.'},{k:'barrel',g:'🛢',n:'Barrel',d:'Steeps and soaks.'},{k:'mortar',g:'◍',n:'Mortar',d:'Grinds roots, seeds and caps.'}]}]},
 workshop(){const g=G(),m=g.me;let place='';try{const B=SC.BIOMES[g.world.biome(m.x,m.y)];place=B?B.name:''}catch(e){}let fire=false;try{for(const po of g.world.nearbyPois(m.x,m.y,3))if(po.k==='fire'||po.k==='forge')fire=true}catch(e){}
  return {place,near:{forge:fire,fire}}},
 close(){if(UI.FS&&UI.FS.cur)UI.FS.close();else UI.close('rings')},
 classic(){if(UI.FS&&UI.FS.cur)UI.FS.close();setTimeout(()=>UI.open('craft'),20)}};
function buildRings(){const W=UI._makeWin('ringsWin','Crafting',{key:'rings',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(1400px,96vw)',height:'min(860px,90vh)'}});UI._WINS.rings=W;
 W.render=function(){const b=W.body;let f=b.querySelector('iframe');if(!f){b.innerHTML='';f=document.createElement('iframe');f.className='rings23';f.title='Crafting rings';f.src=SC.BETA_RINGS||'crafting/rings.html?v=0.30.25';b.appendChild(f)}
  else{try{f.contentWindow.ringsSync&&f.contentWindow.ringsSync()}catch(e){}}
  clearInterval(W._iv);W._iv=setInterval(()=>{if(!UI.isOpen('rings')){clearInterval(W._iv);return}try{f.contentWindow.ringsSync&&f.contentWindow.ringsSync()}catch(e){}},2500);setTimeout(()=>{try{f.contentWindow.focus()}catch(e){}},60)}}
const oldBuild=UI.build;UI.build=function(){oldBuild();buildCraft();buildRings()};
const oldRef=UI.refresh;UI.refresh=function(){oldRef();if(UI.isOpen('craft')&&WINS&&WINS.craft&&!document.activeElement.closest('#craftWin'))WINS.craft.render()};
})();
// ---------- 0.10 world and map hover tooltip ----------
(function(){const SC=globalThis.SC,UI=SC.UI;let el=null;
UI.wtip=function(info,x,y){if(!el){el=document.createElement('div');el.id='wtip';document.body.appendChild(el)}const b=info.biome,e=UI.esc;
 el.innerHTML=`${info.title?`<h4>${e(info.title)}</h4>`:''}${info.lines.map(l=>`<div>${e(l)}</div>`).join('')}<div class="wtb"><b>${e(b.name)}</b> · Ring ${b.ring} (${e(b.tier)})${b.el?` · <span class="elchip" style="background:${SC.ELCOL[SC.ELEMENTS.indexOf(b.el)]}">${e(b.el)}</span>`:''}<br><span class="muted">${e(b.sub)} · Danger ${b.danger}</span></div>`;
 el.style.display='block';const r=el.getBoundingClientRect();el.style.left=Math.min(innerWidth-r.width-8,x+16)+'px';el.style.top=Math.min(innerHeight-r.height-8,y+16)+'px'};
UI.wtipHide=function(){if(el)el.style.display='none'};
// in the world: only tiles you can gather from
addEventListener('mousemove',e=>{const g=SC.G;if(!g||!g.inGame||g.inside||g.lhold||e.target.id!=='gl'){if(el&&e.target.id!=='mapCv')UI.wtipHide();return}
 const c=g.cursor;if(!c){UI.wtipHide();return}const info=SC.tileInfo(c[0],c[1],false);if(info)UI.wtip(info,e.clientX,e.clientY);else UI.wtipHide()});
})();
