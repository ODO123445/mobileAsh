// mAsh — Ash's rules brought into the browser game (v0.9): golden rings, 22-step material tiers, the seven
// encounter skills at levels 1–10, Spirit, Branches, taming by feeding, Nisse, and the crafting core's items.
(function(){
'use strict';
const SC=globalThis.SC,Craft=SC.Craft;
const PHI=(1+Math.sqrt(5))/2;

// ---------- golden rings ----------
// Ash's 26 rings grow by a constant ratio. mAsh scales them to its map: ring 1 is the camp (10 tiles out)
// and ring 26 starts about 4,000 tiles from the centre. Rings set biome bands and material tiers.
SC.RING={R1:10,G:Math.pow(400,1/25),N:26};
SC.ringRadius=n=>SC.RING.R1*Math.pow(SC.RING.G,n-1);          // outer edge of ring n
SC.ringAtDist=d=>d<=SC.RING.R1?1:Math.min(SC.RING.N,1+Math.ceil(Math.log(d/SC.RING.R1)/Math.log(SC.RING.G)-1e-9));
SC.ringAt=(x,y)=>SC.ringAtDist(SC.dist(x,y));
// biome band for the old distance tiers (0 = centre lands … 4 = the far rings)
SC.bandOfRing=r=>r<=11?0:r<=14?1:r<=17?2:r<=19?3:4;
// a material's tier where it was gathered; a rare roll (about 1 in 7, 1/φ⁴) goes one tier higher
SC.tierAt=(x,y,R)=>Craft.tierForRing(SC.ringAt(x,y),R?R()<1/Math.pow(PHI,4):false);
// creatures: their tier follows the ring they live in (level grows with distance, 45 tiles a level)
SC.tierOf=lvl=>Craft.tierForRing(SC.ringAtDist(Math.max(0,(lvl||1)-1)*45));
SC.TIERED=['material','flora','fauna','mineral'];               // item categories that carry a tier
SC.tierWord=t=>SC.TIERS[SC.clamp(t|0,0,21)];

// ---------- Spirit, the tenth element ----------
/* Spirit is now the first of the nine realms (data.js) */

// ---------- skills: Ash's seven, levels 1–10 ----------
// m.sk keeps each skill's strength on the ability scale, so abilities and formulas still read it; the level you see is 1–10.
// Level 1 → 1, 2 → 4, 3 → 10, 4 → 20, 5 → 35 (the old ability thresholds fall neatly between them).
// XP from one level to the next = what the old 1–35 ladder needed across that span
SC.xpNeed=lv=>{if(lv>=SC.SKMAX)return Infinity;let t=0;for(let l=SC.SKEFF[lv];l<SC.SKEFF[lv+1];l++)t+=SC.xpFor(l);return Math.max(25,t)};
SC.SKBONUS=.03;                                                 // encounter success per level (level 10 = +30%, as in Ash)
SC.normSkills=function(sk,xp){sk=(sk||[]).slice(0,7).map(v=>v|0);xp=(xp||[]).slice(0,7).map(v=>v|0);while(sk.length<7)sk.push(1);while(xp.length<7)xp.push(0);
 for(let i=0;i<7;i++){sk[i]=SC.SKEFF[Math.max(1,SC.skLv(sk[i]))];xp[i]=Math.max(0,Math.min(xp[i],SC.xpNeed(SC.skLv(sk[i]))-1))}return [sk,xp]};

// ---------- money: silver, a simple counter ----------
SC.MONEY='silver';

// ---------- Branches: the 8 spokes from the Trunk; a flat speed boost, no momentum damage ----------
SC.BRANCH_SPEED=2;
SC.BRANCH_HALF=1.45;   // half-width of a Branch in tiles: at least 2 tiles wide everywhere, even on the diagonals (0.11; was 0.9)

// ---------- metals: one metal named by Ash's tier (no Bronze → Odonaterium ladder) ----------
// metal tier m (1–10) is the material tier Common (m 1) up to Supreme (m 10)
SC.METALS.length=1;
[['#8a8478','#c0b8a8',1],['#8a8f98','#c8ccd4',1.5],['#9aa4b0','#dde4ec',2.1],['#a8b4c4','#eef4fa',2.8],['#7a86a8','#c8d0f0',3.7],
 ['#8a7ab8','#d0c8f8',4.8],['#a88a50','#f0d898',6.2],['#58b8a8','#d8fff4',7.8],['#c87a58','#ffd8c0',9.6],['#58e0d0','#e0fff8',12,1]]
 .forEach((c,i)=>{const w=SC.TIERS[9+i];SC.METALS.push({n:w+' Iron',short:w+' Iron',col:c[0],hi:c[1],mul:c[2],iri:!!c[3],tier:9+i})});
SC.MAXMETAL=10;
SC.metalOfTier=t=>SC.clamp((t|0)-8,1,SC.MAXMETAL);

// ---------- new materials ----------
const add=o=>{SC.ITEMS[o.id]=o;return o};
add({id:'mat.bark',name:'Bark',cat:'material',icon:'log',col:['#6a4a30','#a07850'],stack:true,val:2,desc:'Stripped from trees as you chop (about half the time). Pigment, fibre and bindings.'});
add({id:'mat.twig',name:'Twigs',cat:'material',icon:'root',col:['#8a6a40','#c8a070'],stack:true,val:1,desc:'Fall now and then as you chop (about one time in ten). Good fuel for the forge.'});
add({id:'mat.leather',name:'Leather',cat:'material',icon:'pelt',col:['#8a5a34','#5a3a20'],stack:true,val:6,desc:'Hide tanned with bark (drop Bark onto Hide). Tougher and more supple than raw hide: armour, gloves, boots, bags.'});
add({id:'mat.linen',name:'Linen',cat:'material',icon:'fibre',col:['#d8cfb0','#a89870'],stack:true,val:5,desc:'Flax spun and woven (drop 2 Flax Fibre onto Twigs, which you keep). Lighter, finer cloth: cloaks, linings, gloves. Drop a plant onto it to dye it.'});
add({id:'mat.ashbud',name:'Ash Bud',cat:'material',icon:'herb',col:['#7ac070','#3a6a3a'],stack:true,val:12,desc:'Gathered in the Ash groves where minor Branches end. Larger than an ordinary seedling; planted, it would grow an Ashling.'});
add({id:'mat.seamglow',name:'Seamglow',cat:'material',icon:'herb',col:['#7af0a8','#1f6a44'],stack:true,val:16,desc:'Faintly glowing growth from the seams of the Trunk\'s wood, where the Heartsap hums. Gathering it draws a little Heartsap too.'});
add({id:'mat.heartsap',name:'Heartsap',cat:'material',icon:'potion',col:['#4cd07a','#1f7a44'],stack:true,val:14,el:[9,9],desc:'The Ash\'s own sap, gathered from trees beside a Branch. Quench liquid, essence for enchanting.'});
add({id:'misc.meat',name:'Raw Meat',cat:'misc',icon:'pelt',col:['#b8484a','#6a2020'],stack:true,val:2,food:'meat',desc:'From beasts you kill. Meat-eaters will take it from your hand (R).'});
add({id:'liq.blood',name:'Blood Flask',cat:'material',icon:'potion',col:['#9a1e1e','#4a0a0a'],stack:true,val:5,el:[7,7],desc:'Drawn from beasts you kill. A quench liquid that leaves a Blood leaning.'});
['ore.8','ore.9','ore.10'].forEach((id,j)=>{const t=8+j,M=SC.METALS[t];add({id,name:M.short+' Ore',cat:'ore',icon:'ore',col:[M.col,'#5a5048'],stack:true,small:false,tier:t,rar:Math.min(5,t-2),val:3*t*t,desc:`Raw ${M.n} ore.`});
 add({id:'ing.'+t,name:M.short+' Ingot',cat:'ingot',icon:'ingot',col:[M.col,M.hi],stack:true,small:false,tier:t,rar:Math.min(5,t-2),val:8*t*t,desc:`A bar of ${M.n}.`})});
for(let t=1;t<=7;t++){const M=SC.METALS[t];const o=SC.ITEMS['ore.'+t],g=SC.ITEMS['ing.'+t];o.name=M.short+' Ore';o.col=[M.col,'#5a5048'];g.name=M.short+' Ingot';g.col=[M.col,M.hi];
 o.desc=`Raw ${M.n} ore. Drop it onto Wood or Twigs to smelt an ingot, or use it in the Crafting window (K).`;g.desc=`A bar of ${M.n}. Use it in the Crafting window (K).`}
SC.BASIC_MATS=['mat.wood','mat.hide','mat.fibre','mat.bark','mat.twig','mat.heartsap','liq.blood','ore.1','ore.2'];
// patterns are recipes; Ash has none, so they now point to the Crafting window
for(const id in SC.ITEMS)if(SC.ITEMS[id].cat==='pattern')SC.ITEMS[id].desc='An old smith\'s pattern, kept for its drawings. Ash has no recipes: shape any suitable material in the Crafting window (K).';

// what the crafting core calls each mAsh item
SC.craftKind=function(it){const B=SC.ITEMS[it.b];if(!B)return null;const id=it.b;
 if(id==='mat.wood')return 'wood';if(id==='mat.bark')return 'bark';if(id==='mat.twig')return 'twig';if(id==='mat.hide')return 'hide';if(id==='mat.fibre')return 'fibre';if(id==='mat.leather')return 'leather';if(id==='mat.linen')return 'linen';
 if(id==='mat.heartsap')return 'essence';if(id==='liq.blood')return 'liquid';
 if(B.cat==='ore')return 'ore';if(B.cat==='ingot')return 'ingot';if(B.cat==='gem'||B.cat==='rare')return 'crystal';
 if(B.cat==='flora')return /cap|mushroom|fung|spore|mould|bolete|puffball|agaric|morel|chanterelle|bracket/i.test(B.name)?'fungus':'herb';
 if(B.cat==='fauna')return /scale|shell|carapace/i.test(B.name)?'bone':/feather|fur|pelt|hide|wool/i.test(B.name)?'hide':'bone';
 if(B.cat==='mineral')return 'stone';return null};
// the tier an item carries: its own tr, its metal tier, or Common
SC.itemTier=function(it){const B=SC.ITEMS[it.b]||{};if(it.tr!=null)return it.tr;if(B.cat==='ore'||B.cat==='ingot')return 8+(B.tier||1);if(B.cat==='gem')return 10+(B.rar|0);if(B.cat==='rare')return 14;return 9};
// mAsh's element order (Bone, Gandr, Tide, Stone, Frost, Ember, Rot, Blood, Storm, Spirit) mapped into the crafting core's (Frost, Ember, Tide, Rot, Storm, Bone, Blood, Stone, Gandr, Spirit)
SC.EL2CRAFT=[0,1,2,3,4,5,6,7,8];   /* 0.21.5: the crafting core uses the same nine realms in the same order */SC.CRAFT2EL=SC.EL2CRAFT.map((_,i)=>SC.EL2CRAFT.indexOf(i));
SC.craftMaterial=function(it){const kind=SC.craftKind(it);if(!kind)return null;const B=SC.ITEMS[it.b];const tier=SC.itemTier(it);
 const biomeEl={};(B.el||[]).forEach(e=>{const k=Craft.ELEMENTS[SC.EL2CRAFT[e]];biomeEl[k]=(biomeEl[k]||0)+.45});
 const mat=Craft.material(kind,{tier,biome:B.bi!=null?SC.BIOMES[B.bi].key||'b'+B.bi:'any',biomeEl,stage:B.cat==='ingot'?1:0,hue:it.h});
 // quality nudges purity a little, so better finds make better stock
 mat.p.pure=Math.round((mat.p.pure+((it.q|0)-50)/500)*1e6)/1e6;return mat};

// ---------- taming by calm presence and feeding ----------
const PLANT=/Stag|Boar|Alfhare|Barkback|Moth|Newt|Hare|Elk|Deer|Goat|Sheep|Auroch/i;
SC.dietOf=function(D){if(!D)return 'any';if(PLANT.test(D.n))return 'plant';if(D.s==='blob'||D.s==='wisp'||/Spore|Slime|Nisse/i.test(D.n))return 'any';
 if(D.s==='quad'||D.s==='serpent'||D.s==='bird'||D.s==='bat'||D.s==='lizard'||D.s==='lakeserp'||D.s==='bunyip')return 'meat';return 'any'};
SC.foodOf=function(it){const B=SC.ITEMS[it&&it.b];if(!B)return null;if(B.food==='meat'||B.cat==='fauna')return 'meat';if(B.cat==='flora'||it.b==='misc.bread'||it.b==='mat.heartsap')return 'plant';return null};
SC.eats=(diet,food)=>!!food&&(diet==='any'||diet===food);
SC.untameable=(D,def)=>def>=1000||!D||!!D.dragon||/Mare|Vætt|Shadow/i.test(D.n);
// how many feeds it takes: more for bigger and higher-tier creatures; Hunter helps a little
SC.tameNeed=(m,D,hunterEff)=>Math.max(1,2+Math.max(0,SC.tierOf(m.lvl)-9)+((D.hp|0)>=20?2:(D.hp|0)>=12?1:0)-Math.floor(SC.skLv(hunterEff)/4));

// ---------- Nisse ----------
SC.NISSE=SC.MONSTERS.length;
SC.MONSTERS.push({n:'Nisse',s:'wisp',c:['#e8d070','#8a6a30'],hp:12,atk:0,spd:300,r:0,re:[0,1,2,6,7],nisse:1});   // wild Nisse: rare in wooded biomes (0.11)
SC.isNisse=def=>def===SC.NISSE;
// 0.21.13 the Rootchest: a Storage Chest woken with Heartsap at the Trunk camp; it follows you and carries what's inside. Never found wild.
SC.CHESTPET=SC.MONSTERS.length;
SC.MONSTERS.push({n:'Rootchest',s:'rootchest',c:['#8a5228','#e8c050'],hp:40,atk:0,spd:340,r:-9,re:[],box:1});
SC.isBox=def=>def===SC.CHESTPET;SC.PEN_R=24;
SC.NISSE_GATHER=30000;           // 30 s to collect
SC.NISSE_RANGE=9;                // how far from you it will look
})();

// ---------- inventory sorting into labelled rows ----------
// Each sort mode puts things in groups (rows). Groups start on a fresh row while there's room;
// when there isn't, small groups share a row. Row labels are worked out from what's actually in each row.
(function(){const SC=globalThis.SC;
const CATL={weapon:'Weapons',armor:'Armour',bag:'Bags',potion:'Potions',gem:'Gems',rare:'Rare elements',material:'Materials',ore:'Ore',ingot:'Ingots',pattern:'Patterns',relic:'Relics',flora:'Flora',fauna:'Fauna',mineral:'Minerals',misc:'Supplies',fossil:'Fossils'};
const ORD=['weapon','armor','bag','potion','gem','rare','material','ore','ingot','pattern','relic','fossil','flora','fauna','mineral','misc'];
const VAL=[[10,'Under 10 silver'],[50,'10–49 silver'],[200,'50–199 silver'],[1000,'200–999 silver'],[Infinity,'1,000+ silver']];
SC.SORTMODES={type:'Type',rarity:'Rarity',value:'Value',realm:'Biome',name:'Name',date:'Date',craft:'Craft'};
// Date: newest first, in bands by how long ago it went into the bag
const AGE=[[5*60e3,'Last 5 minutes'],[60*60e3,'Last hour'],[24*3600e3,'Last day'],[7*24*3600e3,'Last week'],[Infinity,'Earlier']];
// Craft: which part of a form it suits (from the crafting core's forms), or what else it does at the forge
const CRAFTSPECIAL={fuel:[1,'Fuel (heat and forge)'],liquid:[20,'Quench liquids'],essence:[21,'Essence (infuse, enchant)'],herb:[22,'Brewing']};
let partsByCat=null;
function partsFor(cat){if(!partsByCat){partsByCat={};const F=SC.Craft.FORMS;for(const f in F)for(const [pn,cats] of F[f].parts)for(const c of cats){(partsByCat[c]=partsByCat[c]||[]);if(!partsByCat[c].includes(pn))partsByCat[c].push(pn)}}return partsByCat[cat]||[]}
const CATORD=['metal','stone','bone','gem','wood','hide','fibre'];
// → [group order, group label]
SC.sortGroup=function(it,mode){const B=SC.ITEMS[it.b]||{};const s=SC.stats(it);
 if(mode==='rarity'){const r=it.r|0;return [r,SC.RARITY[r]]}
 if(mode==='value'){const v=s.val*(it.k||1);const i=VAL.findIndex(b=>v<b[0]);return [i,VAL[i][1]]}
 if(mode==='realm'){const bi=B.bi;return bi===undefined?[999,'No biome of origin']:[bi,SC.BIOMES[bi].name]}
 if(mode==='name'){const c=(s.name||'?')[0].toUpperCase();return [c.charCodeAt(0),c]}
 if(mode==='date'){if(!it.at)return [AGE.length,'Unknown'];const age=Date.now()-it.at;const i=AGE.findIndex(a=>age<a[0]);return [i,AGE[i][1]]}
 if(mode==='craft'){if(it.x&&it.x.L)return [30,'Crafted items'];if(B.cat==='fossil')return [25,'Fossils (skeletons)'];const k=SC.craftKind(it);if(!k)return [40,'Not a crafting part'];const c=k==='ore'?'metal':SC.Craft.KINDS[k].cat;
  if(CRAFTSPECIAL[c])return CRAFTSPECIAL[c];const P=partsFor(c).map(p=>p[0].toUpperCase()+p.slice(1));const o=CATORD.indexOf(c);const MN={metal:'Metal',stone:'Stone',bone:'Bone',gem:'Crystal',wood:'Wood',hide:'Hide',fibre:'Fibre'}[c]||SC.cap(c);return [2+(o<0?9:o),MN+': '+P.slice(0,3).join(', ')+(P.length>3?' …':'')]}
 const o=ORD.indexOf(B.cat);return [o<0?99:o,CATL[B.cat]||'Other']};
// lay sorted items into n slots of `cols` per row
SC.sortLayout=function(items,mode,n,cols){const rows=Math.ceil(n/cols);
 const withG=items.map(it=>({it,g:SC.sortGroup(it,mode),s:SC.stats(it).name})).sort((a,b)=>a.g[0]-b.g[0]||(mode==='date'?(b.it.at||0)-(a.it.at||0):0)||(SC.ITEMS[a.it.b].cat<SC.ITEMS[b.it.b].cat?-1:SC.ITEMS[a.it.b].cat>SC.ITEMS[b.it.b].cat?1:0)||(a.s<b.s?-1:a.s>b.s?1:0));
 const out=new Array(n).fill(null);let pos=0,left=withG.length,prev=null;
 for(const x of withG){if(prev!==null&&x.g[0]!==prev&&pos%cols){const start=Math.ceil(pos/cols)*cols;if(Math.ceil((start+left)/cols)<=rows)pos=start}
  if(pos>=n)break;out[pos++]=x.it;left--;prev=x.g[0]}
 return out};
// what a row holds, as a label
SC.rowLabel=function(row,mode){const seen=[];for(const it of row){if(!it)continue;const l=SC.sortGroup(it,mode)[1];if(!seen.includes(l))seen.push(l)}return seen};
})();

// ---------- 0.10 movement pace: a walk to a spot 1–3 tiles away is slow (half speed), rising to full speed for 7 tiles or more ----------
(function(){const SC=globalThis.SC;SC.pathPace=len=>len<=3?.5:len>=7?1:.5+(len-3)*.125})();

// ---------- 0.10 tile info: what a tile holds (for hover tooltips in the world and on the map) and the biome it's in ----------
(function(){const SC=globalThis.SC;
SC.tileInfo=function(x,y,always){const g=SC.G;if(!g||!g.world||!g.fog||!g.fog.isExp(x,y))return null;const W=g.world,TK=SC.TK;const k=W.tile(x,y),po=W.poi(x,y);let title=null;const lines=[];
 const nearBranch=()=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(W.tile(x+i,y+j)===TK.PATH)return true;return false};
 if(po&&po.k==='col'){const it=SC.mkItem(po.id);const B=SC.ITEMS[po.id];title=SC.dispName(it,g.me.sk);lines.push((B.cat==='flora'?'Plant':B.cat==='fauna'?'Animal specimen':'Mineral')+' · pick up with Space, or walk over it');if(B.cat==='flora')lines.push('Your Nisse can gather it')}
 else if(po&&po.k==='ore'){const M=SC.METALS[po.tier]||{};title=(M.short||'Iron')+' vein';lines.push('Mine with Space · Ore for smelting')}
 else if(k===TK.TREE&&!W.tentAt(x,y)){title='Tree';lines.push('Chop with Space: Wood every time, Bark about half the time, Twigs now and then');if(nearBranch())lines.push('Beside a Branch: sometimes weeps Heartsap');lines.push('Your Nisse can gather it')}
 if(!title&&!always)return null;
 if(!title){title=k===TK.TRUNK?'The Trunk':k===TK.VOID?'The Void':k===TK.MIST?'Mist':k===TK.PATH?'Branch':k===TK.WATER||k===TK.DEEP?'Water':k===TK.ROCK||k===TK.LOWROCK?'Rock':k===TK.FLOOR?'The Trunk\'s floor':null;if(k===TK.PATH)lines.push('Travel twice as fast along it')}
 const bi=W.biome(x,y),B=SC.BIOMES[bi],ring=SC.ringAt(x,y);
 const biome={name:B.name,sub:B.sub,ring,tier:SC.TIERS[SC.Craft.tierForRing(ring)],el:B.el!=null&&B.el>=0?SC.ELEMENTS[B.el]+(B.el2!=null?' and '+SC.ELEMENTS[B.el2]:''):null,danger:SC.levelAt(x,y)};
 return {title,lines,biome,x,y}};
})();

// ---------- 0.11 tents: only mountains, water, void, mist and hostile creatures stop a tent ----------
(function(){const SC=globalThis.SC;
SC.MOUNTAINS=['Greyfell','Dvergr Holds','Surtsfell'];   // Ash's three mountain biomes
// why a tile can't hold a tent, or null; otherTent(cid) tells whether someone else's tent is there
SC.tentBlock=function(W,x,y,cid,monAt){const TK=SC.TK,B=SC.BIOMES[W.biome(x,y)];const k=W.tile(x,y);if(k===TK.VOID)return 'the Void';if(k===TK.MIST)return 'Mist';if(SC.inTrunk&&SC.inTrunk(x,y))return 'the Trunk';if(k===TK.PATH)return 'a Branch';
 if(SC.MOUNTAINS.includes(B.name))return 'mountain';if(k===TK.WATER||k===TK.DEEP)return 'water';if(B.void)return 'the Void';if(B.mist)return 'Mist';
 const t=W.tents.size?W.tentAt(x,y):null;if(t&&t.cid!==cid)return 'another tent';const mo=monAt(x,y);if(mo&&!mo.owner)return 'a hostile creature';return null};
})();
// aggressive creatures keep this many tiles (metres) from NPCs and encounter creatures, so talking is safe (0.11.8; host.js)
globalThis.SC.SAFE_R=10;
