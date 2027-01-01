// mAsh — crafting core, after the Ash GDD's "Crafting and enchanting" (first JS version, 30 Nov 2026).
// No recipes: materials carry property vectors, processes transform them, forms + public formulas give stats.
// Pure logic, no DOM: the host runs it, the UI calls it, and Node can test it.
// Everything that ends up in an item's identity is rounded (q) before hashing, so every browser agrees.
(function(root){
'use strict';
const SC=root.SC=root.SC||{};
const C={version:'0.1.0'};
const PHI=(1+Math.sqrt(5))/2;
const q=x=>Math.round(x*1e6)/1e6;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;

// ---------- the fixed sets (append-only: adding to these changes every hash) ----------
C.ELEMENTS=['spirit','light','storm','fire','earth','frost','water','iron','chthonic'];   // the nine realms (GDD, 3 Dec 2026)
C.ELNAMES=['Spirit','Light','Storm','Fire','Earth','Frost','Water','Iron','Chthonic'];
C.TIERS=['Faint','Slight','Minute','Tiny','Small','Minor','Lesser','Low','Generic','Common','Fine','Notable','Greater','Major','Grand','Epic','Legendary','Mythic','Supreme','Divine','Primordial','Transcendent'];
C.COMMON=9;                       // Common: the Trunk and rings 1–7
C.PROPS=['hard','tough','dense','flex','cond','pure','charge'];   // + aff[10] + hue
// elements that weaken each other when blended (a soft guard rail, not a recipe)
C.OPPOSE=[[5,3],[0,8],[2,4]];      // Frost–Fire, Spirit–Chthonic, Storm–Earth

// ---------- deterministic hashing ----------
function fnv(str,seed){let h=(seed>>>0)||0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h>>>0}
C.hash=s=>{s=String(s);return fnv(s).toString(16).padStart(8,'0')+fnv(s,0x9e3779b9).toString(16).padStart(8,'0')};
C.unit=s=>fnv(String(s),0x2545f491)/4294967296;       // 0..1 from a string
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':typeof v==='number'?String(q(v)):JSON.stringify(v);
C.canon=canon;

// ---------- rings → tier ----------
// Surface base tier is Common up to ring 7, then rises one per biome band (2 rings); a rare roll can go one higher.
C.tierForRing=function(ring,rare){/* 0.23.1: ring 26, the final tier, is Divine (one above Supreme) */const base=ring>=26?19:ring<=7?C.COMMON:Math.min(18,C.COMMON+Math.ceil((ring-7)/2));return Math.min(21,base+(rare?1:0))};
C.tierName=t=>C.TIERS[clamp(t|0,0,21)];

// ---------- material kinds: base vectors (0..1) and what each kind is good for ----------
// cat: what forms and processes it suits. el: the kind's own element leanings.
C.KINDS={
 wood:  {n:'Wood',cat:'wood',  v:[.35,.55,.35,.65,.25,.20,.15],el:{spirit:.10},unit:'log'},
 bark:  {n:'Bark',cat:'fibre', v:[.25,.45,.20,.70,.15,.15,.20],el:{spirit:.15},unit:'kg'},
 twig:  {n:'Twigs',cat:'fuel', v:[.15,.25,.15,.55,.10,.10,.10],el:{fire:.05},unit:'kg'},
 hide:  {n:'Hide',cat:'hide',  v:[.20,.70,.30,.75,.10,.20,.10],el:{chthonic:.10},unit:'kg'},
 fibre: {n:'Flax Fibre',cat:'fibre',v:[.10,.50,.10,.85,.10,.25,.10],el:{},unit:'m'},
 leather:{n:'Leather',cat:'hide',v:[.25,.82,.35,.72,.10,.35,.10],el:{chthonic:.05},unit:'kg'},
 linen: {n:'Linen',cat:'fibre',v:[.12,.62,.12,.92,.10,.40,.10],el:{},unit:'m'},
 bone:  {n:'Bone',cat:'bone',  v:[.55,.35,.45,.20,.20,.25,.25],el:{chthonic:.35},unit:'kg'},
 stone: {n:'Stone',cat:'stone',v:[.70,.25,.75,.05,.10,.20,.05],el:{earth:.30},unit:'kg'},
 ore:   {n:'Ore',cat:'ore',    v:[.55,.30,.80,.10,.45,.15,.10],el:{earth:.10,iron:.20},unit:'kg'},
 ingot: {n:'Ingot',cat:'metal',v:[.62,.50,.80,.20,.65,.55,.10],el:{iron:.30},unit:'kg'},
 crystal:{n:'Crystal',cat:'gem',v:[.85,.15,.55,.05,.80,.60,.55],el:{light:.25},unit:'kg'},
 fungus:{n:'Fungus',cat:'herb',v:[.05,.20,.10,.60,.30,.20,.45],el:{chthonic:.30,spirit:.10},unit:'kg'},
 herb:  {n:'Herb',cat:'herb',  v:[.05,.15,.10,.70,.20,.25,.35],el:{spirit:.20},unit:'kg'},
 liquid:{n:'Liquid',cat:'liquid',v:[0,0,.30,.90,.40,.40,.30],el:{water:.30},unit:'l'},
 essence:{n:'Essence',cat:'essence',v:[0,0,.05,.50,.85,.70,.85],el:{},unit:'l'},
 pigment:{n:'Pigment',cat:'pigment',v:[0,0,.10,.50,.10,.40,.05],el:{},unit:'kg'}
};
// what a kind becomes when refined, smelted or rendered
C.REFINES={ore:'ingot',herb:'essence',fungus:'essence',crystal:'essence',bark:'pigment'};

// ---------- a material: its MaterialKey (kind + biome + ring band + stage + tier + wear) and its vector ----------
// biomeEl: the biome's element leanings, e.g. {frost:.6} — passed in by the world, so this file needs no biome table.
C.material=function(kind,o){o=o||{};const K=C.KINDS[kind];if(!K)throw new Error('unknown kind '+kind);
 const ring=o.ring||1,band=Math.floor((ring-1)/2),tier=o.tier!=null?o.tier:C.tierForRing(ring,o.rare);
 const m={kind,biome:o.biome||'meadow',band,stage:o.stage||0,tier,wear:o.wear||0,units:o.units!=null?o.units:1,wood:o.wood||''};
 m.key=C.matKey(m);
 const t=(tier-C.COMMON)/12;                       // tier lifts every property a little, purity and charge most
 const v=K.v.map((x,i)=>{const n=C.unit(m.key+':'+i)-.5;const lift=i>=5?.22:.12;return q(clamp(x+n*.12+t*lift,0,1.5))});
 const aff=C.ELEMENTS.map((e,i)=>{let a=(K.el[e]||0)+((o.biomeEl&&o.biomeEl[e])||0)*.6;a+=Math.max(0,t)*a*.5;return q(clamp(a,0,2))});
 m.p=Object.fromEntries(C.PROPS.map((k,i)=>[k,v[i]]));m.aff=aff;m.hue=o.hue!=null?o.hue:Math.round(C.unit(m.key+':hue')*360);
 return m};
C.matKey=m=>[m.kind,m.biome,m.band,m.stage,C.TIERS[m.tier],m.wear,m.wood].join('|');
C.matName=m=>{const K=C.KINDS[m.kind];return `${m.wood?m.wood+' ':''}${K.n} (${C.TIERS[m.tier]})`};

// ---------- stock: a lump of material moving through processes, carrying its partial process graph ----------
const copyV=s=>({p:Object.assign({},s.p),aff:s.aff.slice(),hue:s.hue});
C.stock=function(mat,units){const s=copyV(mat);s.units=q(units!=null?units:mat.units);s.tier=mat.tier;s.cat=C.KINDS[mat.kind].cat;s.kind=mat.kind;
 s.graph={in:[{key:mat.key,u:s.units}],steps:[]};s.heat=0;return s};
function step(s,op,args,ctx){const st={op,args:args||{}};if(ctx&&ctx.tile)st.at=ctx.tile;if(ctx&&ctx.t!=null){st.t0=ctx.t;st.t1=ctx.t+(args&&args.wait||0)}s.graph.steps.push(st);return s}

// ---------- processes ----------
// Each takes stock (+ inputs) and a ctx {skill 1–10, tile:[x,y], field:{ember,ley…}, t: game-clock ms}.
// Skills only reduce waste and instability; they never touch the property formulas.
const waste=(base,ctx)=>q(base*(1-.06*((ctx&&ctx.skill||1)-1)));     // level 10 cuts waste by 54%
C.WAIT_CAP={heat:30000,forge:20000,quench:8000,refine:6000,brew:10000,enchant:12000};

C.refine=function(s,ctx){const out=Object.assign(copyV(s),{units:q(s.units*(1-waste(.25,ctx))),tier:s.tier,cat:s.cat,kind:s.kind,heat:s.heat,graph:JSON.parse(JSON.stringify(s.graph))});
 out.p.pure=q(s.p.pure+(1-s.p.pure)*.35);out.p.charge=q(s.p.charge*1.05);
 const to=C.REFINES[s.kind];if(to){out.kind=to;out.cat=C.KINDS[to].cat;const B=C.KINDS[to].v;C.PROPS.forEach((k,i)=>{if(k!=='pure')out.p[k]=q(out.p[k]*.5+B[i]*.5)})}
 return step(out,'refine',{wait:C.WAIT_CAP.refine},ctx)};

// alloy / blend: weighted mix with nonlinear synergy (conductive + charged) and conflict (opposed elements)
C.alloy=function(list,ctx){const tot=list.reduce((a,s)=>a+s.units,0);if(!tot)throw new Error('nothing to blend');
 const out={p:{},aff:C.ELEMENTS.map(()=>0),hue:0,units:0,tier:0,cat:list[0].cat,kind:list[0].kind,heat:0,graph:{in:[],steps:[]}};
 for(const k of C.PROPS)out.p[k]=q(list.reduce((a,s)=>a+s.p[k]*s.units,0)/tot);
 out.aff=out.aff.map((_,i)=>q(list.reduce((a,s)=>a+s.aff[i]*s.units,0)/tot));
 out.hue=Math.round(list.reduce((a,s)=>a+s.hue*s.units,0)/tot);
 out.tier=Math.round(list.reduce((a,s)=>a+s.tier*s.units,0)/tot);
 if(list.length>1){const syn=q(Math.min(.25,out.p.cond*out.p.charge*.6));out.p.tough=q(out.p.tough+syn);out.p.hard=q(out.p.hard+syn*.5);
  for(const [a,b] of C.OPPOSE){const c=Math.min(out.aff[a],out.aff[b]);if(c>0){out.aff[a]=q(out.aff[a]-c*.8);out.aff[b]=q(out.aff[b]-c*.8);out.p.pure=q(out.p.pure*(1-c*.3))}}}
 out.units=q(tot*(1-waste(.05,ctx)));
 for(const s of list)out.graph.in.push({sub:s.graph,u:s.units});
 return step(out,'alloy',{n:list.length},ctx)};

// heat and forge: temperature × time × local field. temp 0..1 (fuel), seconds are capped.
C.heat=function(s,temp,secs,ctx){const out=dup(s);const field=1+((ctx&&ctx.field&&ctx.field.fire)||0)*.5;
 const ms=Math.min(C.WAIT_CAP.heat,Math.max(0,secs*1000));const e=q(clamp(temp,0,1)*field*(ms/C.WAIT_CAP.heat));
 out.heat=q(Math.min(1.5,s.heat+e));out.p.flex=q(out.p.flex+e*.25);out.p.pure=q(out.p.pure+e*.05);
 return step(out,'heat',{temp:q(temp),wait:ms},ctx)};
C.forge=function(s,secs,ctx){const out=dup(s);if(s.heat<.3)throw new Error('too cold to forge: heat it first');
 const ms=Math.min(C.WAIT_CAP.forge,Math.max(0,secs*1000));const w=q(ms/C.WAIT_CAP.forge*s.heat);
 out.p.dense=q(out.p.dense+w*.1);out.p.tough=q(out.p.tough+w*.15);out.p.hard=q(out.p.hard+w*.05);out.heat=q(s.heat*.7);
 return step(out,'forge',{wait:ms},ctx)};

// quench: hardness against brittleness. The liquid isn't consumed, but each earlier use weakens it by 1/φ, floor ~9%.
C.LIQUIDS={water:{el:'water',k:1},oil:{el:'fire',k:.7,tough:.08},heartsap:{el:'spirit',k:.9,charge:.15},blood:{el:'chthonic',k:1.1},holy:{el:'light',k:.8,pure:.08},brine:{el:'water',k:1.2}};
C.quenchEff=uses=>uses>=5?.09:q(Math.pow(1/PHI,uses));
C.quench=function(s,liquid,uses,ctx){const L=C.LIQUIDS[liquid];if(!L)throw new Error('unknown liquid '+liquid);if(s.heat<.3)throw new Error('quench needs hot stock');
 const out=dup(s);const eff=C.quenchEff(uses|0);const k=q(s.heat*L.k*eff);
 out.p.hard=q(out.p.hard+k*.35);out.p.tough=q(out.p.tough-k*.2+(L.tough||0)*eff);out.p.pure=q(out.p.pure+(L.pure||0)*eff);out.p.charge=q(out.p.charge+(L.charge||0)*eff);
 const ei=C.ELEMENTS.indexOf(L.el);out.aff[ei]=q(out.aff[ei]+.3*eff);out.heat=0;
 out.litres=q(Math.max(1,s.units*.5));                        // litres needed scale with the stock's mass
 return step(out,'quench',{liquid,uses:uses|0,wait:C.WAIT_CAP.quench},ctx)};

C.shape=function(s,how,ctx){const out=dup(s);if(how==='fold'){out.p.tough=q(out.p.tough+.06);out.p.pure=q(out.p.pure+.03);out.units=q(out.units*.95)}
 else if(how==='etch'){out.p.cond=q(out.p.cond+.05)}else if(how==='thin'){out.p.flex=q(out.p.flex+.08);out.p.dense=q(out.p.dense-.04)}
 return step(out,'shape',{how},ctx)};
C.dye=function(s,pigment,ctx){const out=dup(s);out.hue=pigment.hue|0;return step(out,'dye',{hue:out.hue},ctx)};
C.infuse=function(s,essence,elIdx,ctx){const out=dup(s);const pot=q(essence.p.charge*essence.p.pure);out.aff[elIdx]=q(out.aff[elIdx]+pot*.5);out.p.charge=q(out.p.charge+pot*.1);
 return step(out,'infuse',{el:C.ELEMENTS[elIdx],pot},ctx)};
function dup(s){const o=copyV(s);o.units=s.units;o.tier=s.tier;o.cat=s.cat;o.kind=s.kind;o.heat=s.heat;o.graph=JSON.parse(JSON.stringify(s.graph));return o}

// brew (alchemist): herbs and fungi in a liquid → a draught whose effects come from its element leanings
C.brew=function(list,liquid,ctx){const s=C.alloy(list,ctx);const L=C.LIQUIDS[liquid]||C.LIQUIDS.water;const ei=C.ELEMENTS.indexOf(L.el);s.aff[ei]=q(s.aff[ei]+.1);
 const pot=q(s.p.charge*.6+s.p.pure*.4);const order=s.aff.map((a,i)=>[a,i]).sort((x,y)=>y[0]-x[0]);
 const effects=order.slice(0,2).filter(x=>x[0]>.08).map(([a,i])=>({el:C.ELEMENTS[i],mag:q(a*pot*100)}));
 step(s,'brew',{liquid,wait:C.WAIT_CAP.brew},ctx);s.draught={pot,effects};return s};
C.DRAUGHT={spirit:'heals and wards',light:'sharpens sight',storm:'quickens',fire:'warms and resists cold',earth:'steadies',frost:'cools and resists heat',water:'quenches thirst',iron:'hardens skin',chthonic:'resists sickness'};

// ---------- forms: shapes, not recipes. Any material that suits a part works. ----------
// parts: [name, accepted cats, share of mass]; dims: parametric sliders [name,min,max,default]
C.FORMS={
 blade:{n:'Blade',slot:'weapon',parts:[['blade',['metal','bone','stone','gem'],.7],['grip',['wood','hide','fibre','bone'],.3]],dims:[['length',.4,1.2,.8],['curve',0,1,.2]],dmg:'slash'},
 axe:  {n:'Axe',slot:'weapon',parts:[['head',['metal','stone','bone'],.6],['haft',['wood','bone'],.4]],dims:[['length',.5,1.3,.8],['head',0,1,.5]],dmg:'slash'},
 hammer:{n:'Hammer',slot:'weapon',parts:[['head',['metal','stone'],.7],['haft',['wood','bone'],.3]],dims:[['length',.4,1.3,.7],['head',0,1,.6]],dmg:'crush'},
 spear:{n:'Spear',slot:'weapon',parts:[['point',['metal','bone','stone','gem'],.3],['shaft',['wood','bone'],.7]],dims:[['length',1.4,2.6,2]],dmg:'pierce'},
 bow:  {n:'Bow',slot:'weapon',parts:[['limb',['wood','bone'],.8],['string',['fibre','hide'],.2]],dims:[['length',.9,1.8,1.4],['curve',0,1,.5]],dmg:'pierce'},
 staff:{n:'Staff',slot:'weapon',parts:[['shaft',['wood','bone'],.75],['focus',['gem','metal','bone'],.25]],dims:[['length',1.2,2,1.6]],dmg:'magic'},
 shield:{n:'Shield',slot:'shield',parts:[['face',['wood','metal','hide','bone'],.8],['rim',['metal','hide','fibre'],.2]],dims:[['size',.4,1,.6]]},
 helm: {n:'Helm',slot:'head',parts:[['shell',['metal','hide','bone'],.8],['lining',['fibre','hide'],.2]],dims:[['cover',.3,1,.6]]},
 armour:{n:'Armour',slot:'body',parts:[['shell',['metal','hide','fibre','bone'],.8],['lining',['fibre','hide'],.2]],dims:[['cover',.3,1,.6]]},
 legs: {n:'Leggings',slot:'legs',parts:[['shell',['metal','hide','fibre'],.8],['lining',['fibre','hide'],.2]],dims:[['cover',.3,1,.6]]},
 gloves:{n:'Gloves',slot:'hands',parts:[['shell',['hide','fibre','metal'],.8],['lining',['fibre','hide'],.2]],dims:[['cover',.3,1,.5]]},
 boots:{n:'Boots',slot:'feet',parts:[['shell',['hide','metal','fibre'],.8],['sole',['hide','wood','bone'],.2]],dims:[['cover',.3,1,.6]]},
 cloak:{n:'Cloak',slot:'cloak',parts:[['cloth',['fibre','hide'],1]],dims:[['length',.5,1.2,.9]]},
 ring: {n:'Ring',slot:'trinket',parts:[['band',['metal','bone','wood'],.6],['setting',['gem','metal'],.4]],dims:[]},
 pick: {n:'Pick',slot:'weapon',parts:[['head',['metal','stone'],.6],['haft',['wood','bone'],.4]],dims:[['length',.6,1.2,.8]],dmg:'pierce',tool:'mine'},
 hatchet:{n:'Hatchet',slot:'weapon',parts:[['head',['metal','stone'],.6],['haft',['wood','bone'],.4]],dims:[['length',.4,.9,.6]],dmg:'slash',tool:'chop'},
 bag:  {n:'Bag',slot:'bag',parts:[['body',['hide','fibre'],.8],['frame',['wood','bone','fibre'],.2]],dims:[['size',0,1,.3]]},
 qbag: {n:'Bag',slot:'bag',quick:1,parts:[['body',['hide','fibre'],.85],['binding',['fibre','hide'],.15]],dims:[['size',0,1,.3]]}
};
C.fits=(form,part,cat)=>{const F=C.FORMS[form];const P=F&&F.parts.find(p=>p[0]===part);return !!(P&&P[1].includes(cat))};

// ---------- item Level 1–800 and stats ----------
// Level: mostly from the inputs' tiers, partly from process quality (purity, balance of hardness and toughness, steps done well).
C.quality=v=>q(clamp(v.p.pure*.45+(1-Math.abs(v.p.hard-v.p.tough))*.35+Math.min(1,v.p.charge)*.2,0,1));
C.level=function(tier,quality){const tn=clamp(tier/21,0,1);return clamp(Math.round(1+799*(.78*Math.pow(tn,1.6)+.22*quality*Math.pow(tn,.7))),1,800)};

// assemble: form + {part: stock} + dims → an unnamed item with stats from public formulas
C.assemble=function(form,parts,dims,ctx){const F=C.FORMS[form];if(!F)throw new Error('unknown form '+form);
 const used={};let mass=0,tierSum=0;
 for(const [pn,cats,share] of F.parts){const s=parts[pn];if(!s)throw new Error(`${F.n} needs a ${pn}`);if(!cats.includes(s.cat)&&!s.free)throw new Error(`${s.cat} doesn't suit a ${pn}`);used[pn]=s;mass+=s.units;tierSum+=s.tier*share}
 // 0.30.25: extra parts from the bowl's third and fourth compartments, each weighing 12% of the whole
 const X=Array.isArray(parts._x)?parts._x:[];const k0=1-.12*X.length;if(X.length){tierSum=tierSum*k0+X.reduce((a,s)=>a+s.tier*.12,0);for(const s of X)mass+=s.units}
 const D={};for(const [dn,lo,hi,def] of F.dims)D[dn]=q(clamp(dims&&dims[dn]!=null?dims[dn]:def,lo,hi));
 const mix=k=>k0*F.parts.reduce((a,[pn,,sh])=>a+used[pn].p[k]*sh,0)+X.reduce((a,s)=>a+s.p[k]*.12,0);
 const v={p:Object.fromEntries(C.PROPS.map(k=>[k,q(mix(k))])),aff:C.ELEMENTS.map((_,i)=>q(k0*F.parts.reduce((a,[pn,,sh])=>a+used[pn].aff[i]*sh,0)+X.reduce((a,s)=>a+s.aff[i]*.12,0)))};
 const tier=Math.round(tierSum),quality=C.quality(v),level=C.level(tier,quality);
 const st=C.stats(F,v,D,mass,level);
 const graph={form,dims:D,parts:Object.fromEntries(Object.entries(used).map(([k,s])=>[k,s.graph])),steps:[{op:'assemble',at:ctx&&ctx.tile||null}]};if(X.length)graph.parts._x=X.map(s=>s.graph);
 const gh=C.hash(canon(graph));
 return {form,name:F.n,slot:F.slot,tool:F.tool||null,dims:D,v,mass:q(mass),tier,quality,level,stats:st,graph,graphHash:gh,ench:[],hue:used[F.parts[0][0]].hue,imbued:null}};

C.stats=function(F,v,D,mass,level){const p=v.p,lv=1+level/160;const len=D.length||D.size||D.cover||.6;const s={};
 const bal=1-Math.abs(p.hard-p.tough);
 if(F.slot==='weapon'){
  const head=D.head!=null?.6+D.head*.8:1;
  s.damage=Math.round((p.hard*.55+p.dense*.3+p.tough*.15)*(.6+Math.min(3,mass)*.25)*head*(F.dmg==='crush'?1.25:1)*40*lv);
  s.speed=q(clamp(1.6-p.dense*.5-len*.35-(head-1)*.3+p.flex*.2,.4,2));
  s.reach=Math.max(1,Math.round(len*(F.dmg==='pierce'&&F.n==='Spear'?1.6:1.2)));
  if(F.n==='Bow'){s.damage=Math.round((p.flex*.6+p.tough*.4)*(.8+(D.curve||0)*.6)*45*lv);s.reach=6+Math.round(len*2)}
  if(F.dmg==='magic'){s.power=Math.round((p.cond*.5+p.charge*.5)*50*lv);s.damage=Math.round(s.damage*.4)}
  s.dmgType=F.dmg;if(F.tool)s.gather=q(1+p.hard*.8+level/400);
 } else if(F.slot==='bag'){const size=D.size*Math.min(1,.5+level/500);s.cols=Math.min(9,5+Math.round(size*4*(.6+p.tough*.5)));s.rows=Math.min(10,4+Math.round(size*6*(.6+p.flex*.5)))}
 else if(F.slot==='trinket'){s.power=Math.round((p.cond*.4+p.charge*.6)*8*lv)}
 else {const cover=D.cover||D.size||.6;s.armour=Math.round((p.hard*.5+p.dense*.3+p.tough*.2)*cover*40*lv);s.weight=q(mass*cover)}
 s.durability=Math.round((p.tough*.6+bal*.4)*100*(1+level/400));
 const els=v.aff.map((a,i)=>[a,i]).filter(x=>x[0]>=.15).sort((a,b)=>b[0]-a[0]).slice(0,3);
 s.elements=els.map(([a,i])=>({el:C.ELEMENTS[i],v:Math.round(a*(.5+p.cond)*10*lv)}));
 return s};

// ---------- enchanting ----------
// capacity from purity and Heartsap charge; magnitude = essence potency × item conductivity × local ley field.
C.capacity=it=>q(it.v.p.pure*.6+Math.min(1.2,it.v.p.charge)*.4);
C.EFFECTS={onhit:'element on hit',aura:'aura',regen:'durability regrowth',ward:'ward',swift:'swiftness',gather:'gathering boon'};
C.SIDE=['brittle (durability −25%)','drains Mana slowly','flickers: works half the time','tints the wielder strangely','heavier (+20% weight)'];
C.enchant=function(it,effect,essence,elIdx,ctx){if(!C.EFFECTS[effect])throw new Error('unknown effect');
 const ley=(ctx&&ctx.field&&ctx.field.ley)||1;const pot=q(essence.p.charge*essence.p.pure);const mag=q(pot*it.v.p.cond*ley);
 const load=q(it.ench.reduce((a,e)=>a+e.mag,0)+mag);const cap=C.capacity(it);
 const out=JSON.parse(JSON.stringify(it));out.ench.push({effect,el:elIdx!=null?C.ELEMENTS[elIdx]:null,mag});
 out.graph.steps.push({op:'enchant',effect,el:elIdx,pot,ley:q(ley),at:ctx&&ctx.tile||null});
 out.graphHash=C.hash(canon(out.graph));out.load=load;out.cap=cap;
 // overloading risks instability; the outcome comes from the graph's hash, so the same graph always gives the same result.
 const over=load-cap;const skillCut=1-.06*((ctx&&ctx.skill||1)-1);
 if(over>0){const roll=C.unit(out.graphHash+':unstable');if(roll<Math.min(.95,over*1.5*skillCut)){const side=C.SIDE[Math.floor(C.unit(out.graphHash+':side')*C.SIDE.length)];out.unstable=side;if(side.startsWith('brittle'))out.stats.durability=Math.round(out.stats.durability*.75)}}
 return out};

// ---------- Haming imbuing: name, lore, fingerprint. In mAsh this replaces the old once-only creator name. ----------
C.HAMING={hare:'swift',stag:'proud',swan:'graceful',bee:'busy',boar:'stubborn',squirrel:'thrifty',wolf:'hunting',raven:'knowing',bear:'enduring',lynx:'keen',owl:'wise',eagle:'far-seeing'};
C.imbue=function(it,o){if(it.imbued)throw new Error('already imbued');if(!o||!o.name)throw new Error('an imbued item needs a name');
 const out=JSON.parse(JSON.stringify(it));const s=out.stats;const b=.05;      // Haming bonus: +5% to the item's main numbers
 for(const k of ['damage','armour','power','durability'])if(s[k])s[k]=Math.round(s[k]*(1+b));
 out.imbued={name:String(o.name).slice(0,40),lore:String(o.lore||'').slice(0,400),creator:String(o.creator||''),haming:o.haming||'',t:o.t||0};
 out.fingerprint=C.hash(out.graphHash+'|'+out.imbued.creator+'|'+out.imbued.t+'|'+out.imbued.lore);
 return out};
C.checkImbued=it=>!!it.imbued&&it.fingerprint===C.hash(it.graphHash+'|'+it.imbued.creator+'|'+it.imbued.t+'|'+it.imbued.lore)&&it.graphHash===C.hash(canon(it.graph));

// ---------- the hover glow: what this thing can be combined with, and how strongly to show it ----------
// returns {kind, strength 0..1}: bright = common, useful crafts; dull = possible but rarely worth it.
C.combo=function(a,b){if(!a||!b)return null;const A=a.cat,B=b.cat;const has=(x,y)=>(A===x&&B===y)||(A===y&&B===x);
 if(has('ore','fuel')||has('ore','wood'))return {kind:'smelt',strength:1};
 if((a.heat>=.3&&B==='liquid')||(b.heat>=.3&&A==='liquid'))return {kind:'quench',strength:1};
 if(A==='metal'&&B==='metal')return {kind:'alloy',strength:.85};
 if(has('metal','fuel')||has('metal','wood'))return {kind:'heat',strength:.9};
 if(A==='essence'||B==='essence'){const o=A==='essence'?b:a;if(o.slot)return {kind:'enchant',strength:.9};if(o.cat==='metal'||o.cat==='wood'||o.cat==='gem')return {kind:'infuse',strength:.7};if(o.cat==='herb')return {kind:'brew',strength:.6}}
 if(has('herb','liquid'))return {kind:'brew',strength:.75};
 if(A==='herb'&&B==='herb')return {kind:'brew',strength:.35};
 if(A==='pigment'||B==='pigment')return {kind:'dye',strength:.3};
 // two parts that together suit a form → assemble
 for(const f in C.FORMS){const P=C.FORMS[f].parts;if(P.length===2&&((P[0][1].includes(A)&&P[1][1].includes(B))||(P[0][1].includes(B)&&P[1][1].includes(A))))return {kind:'assemble',strength:.8,form:f}}
 if(A===B&&A!=='gem')return {kind:'blend',strength:.25};
 return null};
// for a hovered thing and a bag of things: index → {kind,strength}
C.glowMap=function(hover,bag){const m=new Map();bag.forEach((x,i)=>{if(x===hover)return;const c=C.combo(hover,x);if(c)m.set(i,c)});return m};

// ---------- waits that can't be skipped: every step records game-clock start and finish ----------
C.totalWait=g=>{let w=0;const walk=n=>{if(!n)return;for(const s of n.steps||[])w+=s.args&&s.args.wait||0;for(const i of n.in||[])if(i.sub)walk(i.sub);if(n.parts)for(const k in n.parts)walk(n.parts[k])};walk(g);return w};
C.job=(stock,now)=>({finishAt:now+(stock.graph.steps.length?(stock.graph.steps[stock.graph.steps.length-1].args.wait||0):0),stock});
C.ready=(job,now)=>now>=job.finishAt;

if(typeof module!=='undefined'&&module.exports)module.exports=C;
SC.Craft=C;
})(typeof globalThis!=='undefined'?globalThis:this);
