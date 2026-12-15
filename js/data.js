// mAsh — biomes, creatures, NPC descriptors, encounter responses, skills (names and themes from Ash)
(function(){
'use strict';
const SC=globalThis.SC;

// ---------- the nine core biomes ----------
// Names, palettes and folklore follow Ash's Biome Sheet. el = element (Ash's fixed set, without the magic-only Spirit).
// tier = how far out it starts appearing.
// the nine realms (GDD, 3 Dec 2026), which are also the elements; built in mAsh 0.21.5
SC.ELEMENTS=['Spirit','Light','Storm','Fire','Earth','Frost','Water','Iron','Chthonic'];
// old element index (Bone, Gandr, Tide, Stone, Frost, Ember, Rot, Blood, Storm, Spirit) → realm, following the base biome that carried it
SC.EL_OLD2NEW=[8,1,6,4,5,3,0,7,2,0];
SC.ELCOL=['#4cd07a','#ffe58a','#d8ccff','#fe7b29','#8a8478','#8fc3e6','#2f8f9d','#9aa6b2','#8a3a5a'];
SC.REALMS=[
 {key:'barrow',name:'Barrow Meadow',sub:'Hay meadows, burial mounds and rune stones',el:8,tier:0,tree:'round',special:'hay',spSolid:0,spGlow:0,
  pal:{g:['#a89a4e','#9a9a52','#b4a65a'],det:['#f5e0a0','#c7b6e8','#ffffff'],path:'#9a7a52',water:'#4a7fa6',deep:'#355f86',leaf:'#5a6a32',trunk:'#5a4030',rock:'#8a8a86',sp:'#d9b84a',shore:'#d8c890'},
  amb:[1,1,1],water:.30,trees:.50,rocks:.05,sp:.03,
  pre:['Barrow','Mound','Hay','Rune','Oak','Lark','Straw','Cairn']},
 {key:'alfheim',name:'Alfheim Glade',sub:'Luminous glades of the Light Alfar',el:1,tier:2,tree:'glow',special:'lumflower',spSolid:0,spGlow:1,
  pal:{g:['#a8d8c8','#9ccfc0','#b6e0d2'],det:['#f2d16b','#e07bc4','#ffffff'],path:'#e8e0c8',water:'#6fe3e1',deep:'#3aa8b8',leaf:'#f2d16b',trunk:'#e0e8f0',rock:'#c8c8e0',sp:'#e07bc4',shore:'#efe8d0'},
  amb:[1.05,1.05,1],water:.30,trees:.50,rocks:.03,sp:.05,
  pre:['Alf','Sun','Crystal','Gleam','Dawn','Petal','Lumen','Chime']},
 {key:'fens',name:'Lindworm Fens',sub:'A warm reed delta where the serpents wallow',el:6,tier:1,tree:'jungle',special:'bigfern',spSolid:1,spGlow:0,
  pal:{g:['#3e7a62','#356e58','#47866c'],det:['#e6d23a','#e8e0b0','#2f5f86'],path:'#7a7050',water:'#1f6a7a',deep:'#164e5c',leaf:'#3e8a72',trunk:'#4a4030',rock:'#5a6a62',sp:'#9ac8a0',shore:'#9a9a6a'},
  amb:[.95,1.02,1],water:.40,trees:.66,rocks:.03,sp:.06,
  pre:['Fen','Reed','Lily','Wyrm','Delta','Marsh','Haze','Coil']},
 {key:'jotun',name:'Jotun Highlands',sub:'Wind-scoured heather uplands and giant ruins',el:4,tier:2,tree:'pine',special:'boulder',spSolid:1,spGlow:0,
  pal:{g:['#6e5a72','#64506a','#7a667e'],det:['#7e5a8c','#c8873a','#9a8aa8'],path:'#8a8070',water:'#4a6a8a',deep:'#344e6a',leaf:'#6f7448',trunk:'#4a3a2a',rock:'#6a6a72',sp:'#7a7a80',shore:'#8a8478'},
  amb:[.95,.95,1],water:.26,trees:.40,rocks:.11,sp:.05,
  pre:['Jotun','Heather','Crag','Giant','Gale','Scree','Thurs','Ridge']},
 {key:'glacier',name:'Frostmark Glacier',sub:'Blue ice fields and crevasses',el:5,tier:2,tree:'icepine',special:'ice',spSolid:0,spGlow:0,
  pal:{g:['#cfe4f2','#c2dbee','#dcecf8'],det:['#8fc3e6','#ffffff','#a8c8e0'],path:'#a8c4d8',water:'#5a9ac8',deep:'#1f4e79',leaf:'#7aa8c8',trunk:'#4e6a80',rock:'#8fa8c0',sp:'#a8d8f8',shore:'#c0d8ea'},
  amb:[.85,.92,1.08],water:.30,trees:.36,rocks:.05,sp:.08,
  pre:['Rime','Hoar','Floe','Crevasse','Frost','Ice','Geyser','Blue']},
 {key:'muspel',name:'Muspel Ember Fields',sub:'Cracked black ground over glowing magma',el:3,tier:3,tree:'charred',special:'lava',spSolid:1,spGlow:1,lava:1,
  pal:{g:['#2e2422','#28201e','#362a26'],det:['#b3261e','#f2a93b','#1a1412'],path:'#4a3a34',water:'#e8641e',deep:'#b3261e',leaf:'#3a2420',trunk:'#1e1614',rock:'#3a2e2c',sp:'#f2a93b',shore:'#4a3028'},
  amb:[1.1,.85,.75],water:.18,trees:.28,rocks:.08,sp:.07,
  pre:['Ember','Cinder','Surt','Magma','Basalt','Ash','Scorch','Glass']},
 {key:'sveppwood',name:'Sveppwood',sub:'A forest where the trees are giant mushrooms',el:0,tier:1,tree:'mushroom',special:'lumflower',spSolid:0,spGlow:1,
  pal:{g:['#5a4232','#4e3a2c','#664a38'],det:['#e8d3b0','#ffad7a','#c8a0f0'],path:'#7a5a40',water:'#4a7a7a',deep:'#2e5a5a',leaf:'#c2643a',trunk:'#e8d3b0',rock:'#6a5a4e',sp:'#e6d23a',shore:'#8a7050'},
  amb:[.95,.9,.86],water:.26,trees:.58,rocks:.04,sp:.06,
  pre:['Svepp','Spore','Gill','Cap','Loam','Hush','Mycel','Shelf']},
 {key:'ironwood',name:'Ironwood',sub:'Járnviðr, the rust-leaved Iron Wood',el:7,tier:3,tree:'dead',special:'bones',spSolid:0,spGlow:0,
  pal:{g:['#5a2a1c','#4e2418','#663022'],det:['#8a3b22','#c8642a','#4f9a8a'],path:'#6a4030',water:'#7a4a3a',deep:'#4a2a20',leaf:'#a8401e',trunk:'#3a2a26',rock:'#5a3a30',sp:'#e0d8c8',shore:'#7a5040'},
  amb:[1,.85,.8],water:.24,trees:.46,rocks:.06,sp:.07,
  pre:['Iron','Rust','Járn','Wolf','Bloom','Garm','Slag','Red']},
 {key:'valkyr',name:'Valkyr Heights',sub:'A high grass plateau under a stormy sky',el:2,tier:3,tree:'golden',special:'pillar',spSolid:1,spGlow:0,
  pal:{g:['#b0a066','#a29460','#bcac70'],det:['#d8ccff','#ffffff','#4c5f86'],path:'#9a9070',water:'#4c5f86',deep:'#36456a',leaf:'#5a6a7a',trunk:'#3a3530',rock:'#7a7f8a',sp:'#c8ccd8',shore:'#c0b488'},
  amb:[.92,.95,1.05],water:.26,trees:.34,rocks:.05,sp:.05,
  pre:['Valkyr','Storm','Shield','Thunder','Gale','Fulgur','Horn','Sky']}
];

// ---------- 24 more biomes: each sits between two core biomes and holds a rare element ----------
// [name, a, b, rare element, rare colour, tier, palette {g,leaf,trunk,water,rock,d1,d2}, overrides]
const HY=[
 ['Birchwood',0,6,'Huldra Dew','#3e9c94',1,{g:'#8f7a44',leaf:'#e3b23c',trunk:'#ece8de',water:'#3e9c94',rock:'#8a8680',d1:'#d9762b',d2:'#a8402a'},{trees:.62}],
 ['Fjord Shallows',0,2,'Whale Ivory','#ede6d6',1,{g:'#cdb27e',leaf:'#6a7a52',trunk:'#7a6a58',water:'#2f8f9d',rock:'#7a8288',d1:'#ede6d6',d2:'#5a6a3a'},{water:.55,trees:.18}],
 ['Pinewood',3,4,'Resin Amber','#fe7b29',1,{g:'#8a8268',leaf:'#3e6b6e',trunk:'#7a3e2a',water:'#4e6a8a',rock:'#8a8a86',d1:'#fe7b29',d2:'#c8c0a8'},{trees:.6}],
 ['Moss Bog',2,7,'Wisplight','#9b6bd6',2,{g:'#5b6b3a',leaf:'#4a5530',trunk:'#d8d4c8',water:'#2a2a1e',rock:'#4a4a3a',d1:'#9b6bd6',d2:'#7a7a50'},{water:.46,amb:[.8,.82,.86],mist:['#9aa080',.42,1,.02]}],
 ['Myrkviðr',6,7,'Rune Bark','#c7b6e8',2,{g:'#4a3326',leaf:'#4a3550',trunk:'#3a2a20',water:'#2a3040',rock:'#4a4038',d1:'#e8e0d0',d2:'#7a6a3a'},{trees:.7,amb:[.72,.7,.78],mist:['#4a3a50',.3,.9,.015]}],
 ['Ochre Downs',0,5,'Chalk Flint','#efeae0',2,{g:'#c99a4a',leaf:'#8a7a3a',trunk:'#6a4a2a',water:'#4a7fa6',rock:'#efeae0',d1:'#b0643a',d2:'#ffffff'},{water:.14,trees:.18}],
 ['Greyfell',3,2,'Calcite','#9fe6f0',2,{g:'#b8b09c',leaf:'#5a6a5a',trunk:'#4a4038',water:'#2f4e6e',rock:'#d8cfb8',d1:'#9fe6f0',d2:'#8a8a7a'},{rocks:.13}],
 ['Spore Barrens',6,5,'Dust Spore','#3f8c8a',3,{g:'#bfa27a',leaf:'#8a7a5a',trunk:'#a8987a',water:'#3f8c8a',rock:'#9a8a6a',d1:'#3f8c8a',d2:'#d8c8a0'},{water:.1,trees:.3,mist:['#c8b890',.32,1.3,.06]}],
 ['Dvergr Holds',3,7,'Dvergr Gilt','#f2b544',4,{g:'#4f5a70',leaf:'#3a4a4a',trunk:'#3a3530',water:'#3a5a7a',rock:'#5a6478',d1:'#f2b544',d2:'#8a90a0'},{rocks:.15}],
 ['Glimmerwood',6,1,'Lantern Spore','#d660b8',4,{g:'#1f2a55',leaf:'#5fe0d0',trunk:'#3a3a6a',water:'#2a3a7a',rock:'#2a3050',d1:'#d660b8',d2:'#5fe0d0'},{amb:[.7,.75,1],mist:['#5a60c0',.2,.7,.01]}],
 ['Salt Flats',5,2,"Rán's Salt",'#ff9a6a',4,{g:'#efe3e0',leaf:'#c8b0a8',trunk:'#a89890',water:'#e09070',rock:'#e8dcd8',d1:'#fe7b29',d2:'#ffffff'},{water:.2,trees:.05,mist:['#fff4f0',.14,2,.03]}],
 ['Nifl Rime Wastes',4,7,'Eitr','#a9e4ea',4,{g:'#2a2e3a',leaf:'#9c8fd0',trunk:'#1e2230',water:'#a9e4ea',rock:'#3a3e50',d1:'#a9e4ea',d2:'#e6d23a'},{amb:[.8,.85,1],mist:['#c8e8f0',.36,1.1,.02]}],
 ['Surtsfell',5,3,'Fire-glass','#e8641e',4,{g:'#232a3a',leaf:'#3a2a2a',trunk:'#1a1a22',water:'#e8641e',rock:'#2e3444',d1:'#e8641e',d2:'#1a1a1a'},{lava:1,rocks:.12}],
 ["Mímir's Mere",1,2,'Wisdom Pearl','#c9a24a',4,{g:'#5a6070',leaf:'#8a2e4e',trunk:'#2a2a3a',water:'#1b2e5a',rock:'#7a7a88',d1:'#c9a24a',d2:'#c8c8d8'},{water:.55,mist:['#d0d4e0',.34,1.4,.01]}],
 ['Canopy Crown',1,8,'Honeydew','#f2c14e',4,{g:'#4cc022',leaf:'#e0607e',trunk:'#5a4030',water:'#5c8fe0',rock:'#a89070',d1:'#f2c14e',d2:'#e0607e'},{amb:[1.05,1.05,1]}],
 ['Rootdark',6,3,'Heartsap','#54d923',2,{g:'#5a3b24',leaf:'#6e7348',trunk:'#4a2e1c',water:'#2e4a3a',rock:'#4a3424',d1:'#d99a3a',d2:'#5fe0d0'},{amb:[.75,.72,.68]}],
 ['Svartalf Deeps',1,7,'Rune Geode','#8a7aff',3,{g:'#2b2f6b',leaf:'#3a3a5a',trunk:'#2a2a3a',water:'#1a1e40',rock:'#3a3e70',d1:'#e8752a',d2:'#8a8ac8'},{amb:[.7,.7,.85],rocks:.12}],
 ['Wisp Hollow',2,6,'Wisp Ember','#b88cf0',2,{g:'#5a4a6a',leaf:'#5b6b3a',trunk:'#d8d4c8',water:'#2a2a3a',rock:'#4a4458',d1:'#9b6bd6',d2:'#c8b0f0'},{amb:[.8,.78,.9]}],
 ['Hanging Tree',7,8,'Raven Rune','#e8e0d0',3,{g:'#4a3a30',leaf:'#3a3030',trunk:'#2a2220',water:'#2a3040',rock:'#6a6460',d1:'#e8e0d0',d2:'#1a1a1e'},{}],
 ['Frost Geyser',4,5,'Geyser Pearl','#d98b3a',3,{g:'#c8d8e4',leaf:'#8ab0c0',trunk:'#5a6a78',water:'#7ab8d8',rock:'#a89890',d1:'#d98b3a',d2:'#ffffff'},{}],
 ['Sunwell',1,0,'Liquid Light','#f2d16b',3,{g:'#f0e6b8',leaf:'#f2d16b',trunk:'#ffffff',water:'#fff2b0',rock:'#e8e0c8',d1:'#ffffff',d2:'#6fe3e1'},{amb:[1.12,1.1,1]}],
 ['Fulgurite Field',8,5,'Fulgurite','#d8ccff',4,{g:'#8a8aa0',leaf:'#5a6a7a',trunk:'#3a3530',water:'#4c5f86',rock:'#a8a0c8',d1:'#d8ccff',d2:'#ffffff'},{}],
 ['Verdigris Seep',7,5,'Verdigris','#4f9a8a',4,{g:'#6a3424',leaf:'#8a3b22',trunk:'#3a2a26',water:'#4f9a8a',rock:'#5a4a40',d1:'#4f9a8a',d2:'#c8642a'},{}],
 ['Glowcap Grotto',4,6,'Glowcap Spore','#5fe0d0',3,{g:'#3a2e24',leaf:'#5fe0d0',trunk:'#4a3a2c',water:'#2a3a4a',rock:'#3a3430',d1:'#5fe0d0',d2:'#d99a3a'},{amb:[.72,.75,.8]}],
 // 0.23.1: three biomes added to Ash on 11 Dec 2026 after a cross-reference with Canada and Scandinavia (working names); realms assigned 14 Dec 2026; rings and climate still provisional
 ['Spruce Taiga',4,3,'Spruce Gum','#d08a3a',2,{g:'#4a5a3e',leaf:'#24402e',trunk:'#4a3226',water:'#3a5a6a',rock:'#6a6a62',d1:'#d08a3a',d2:'#c8d0c0'},{trees:.72,amb:[.86,.9,.92]}],
 ['Tundra',4,0,'Cloudberry','#f2a03a',3,{g:'#9a9a7a',leaf:'#7a7a5a',trunk:'#5a5040',water:'#6a8aa0',rock:'#8a8a84',d1:'#c84a3a',d2:'#e8e0c8'},{trees:.03,rocks:.08,water:.22}],
 ['Badlands',5,3,'Hoodoo Ochre','#c0603a',3,{g:'#b0704a',leaf:'#7a6a3a',trunk:'#5a3a26',water:'#6a5a4a',rock:'#a85a3a',d1:'#e8c890',d2:'#6a3a2a'},{trees:.04,rocks:.16,water:.05}]];
SC.HYBRIDS=HY.map((h,i)=>{const A=SC.REALMS[h[1]],B=SC.REALMS[h[2]],p=h[6],o=h[7]||{};const sh=SC.shade;
 const b={key:'hy'+i,name:h[0],sub:`Between ${A.name} and ${B.name}`,hybrid:true,a:h[1],b:h[2],rare:h[3],rareCol:h[4],el:A.el,el2:B.el,tier:h[5],
  tree:A.tree,special:'rare',spSolid:1,spGlow:1,
  pal:{g:[p.g,sh(p.g,-8),sh(p.g,9)],det:[p.d1,p.d2,h[4]],path:SC.mix(p.g,'#8a7058',.45),water:p.water,deep:sh(p.water,-28),
   leaf:p.leaf,trunk:p.trunk,rock:p.rock,sp:h[4],shore:SC.mix(p.g,'#d8c890',.4)},
  amb:o.amb||A.amb.map((v,j)=>(v+B.amb[j])/2),water:o.water!=null?o.water:(A.water+B.water)/2,trees:o.trees!=null?o.trees:(A.trees+B.trees)/2,rocks:o.rocks!=null?o.rocks:(A.rocks+B.rocks)/2,sp:.035,
  pre:A.pre.slice(0,4).concat(B.pre.slice(4,8))};
 if(o.lava)b.lava=1;if(o.mist)b.mistDef=o.mist;return b});
SC.BIOMES=SC.REALMS.concat(SC.HYBRIDS); // 36 biomes
// 0.23.1: the realms as Ash's Biome Sheet assigns them (decided 11 Dec 2026, World v2). Two-realm biomes: the first-named
// leads toward the middle of each biome cell, the second toward its edges (SC.realmAt). Biomes Ash doesn't have keep their
// parents' main realms; Birchwood has none (-1). Spruce Taiga, Tundra and Badlands were assigned on 14 Dec 2026 (GDD).
{const E={Spirit:0,Light:1,Storm:2,Fire:3,Earth:4,Frost:5,Water:6,Iron:7,Chthonic:8};
 const RA={'Barrow Meadow':['Spirit'],'Birchwood':[],'Fjord Shallows':['Chthonic'],'Sveppwood':['Chthonic'],'Pinewood':['Earth'],'Moss Bog':['Water'],'Myrkviðr':['Spirit'],
  'Ochre Downs':['Earth'],'Greyfell':['Light','Water'],'Jotun Highlands':['Earth','Frost'],'Lindworm Fens':['Spirit'],'Frostmark Glacier':['Frost'],'Alfheim Glade':['Light','Spirit'],
  'Ironwood':['Iron','Earth'],'Spore Barrens':['Chthonic'],'Valkyr Heights':['Storm','Frost'],'Dvergr Holds':['Iron','Chthonic'],'Glimmerwood':['Light','Chthonic'],'Salt Flats':['Fire'],
  'Nifl Rime Wastes':['Frost','Water'],'Surtsfell':['Fire','Light'],'Muspel Ember Fields':['Fire','Light'],"Mímir's Mere":['Water','Spirit'],'Canopy Crown':['Spirit','Storm'],
  'Rootdark':['Earth','Spirit'],'Svartalf Deeps':['Earth','Fire'],'Spruce Taiga':['Frost','Earth'],'Tundra':['Frost'],'Badlands':['Earth','Fire']};
 SC.REALM_PROVISIONAL=[];
 for(const b of SC.BIOMES){const r=RA[b.name];if(!r)continue;b.el=r.length?E[r[0]]:-1;b.el2=r.length>1?E[r[1]]:undefined}
 for(const b of SC.HYBRIDS){if(RA[b.name])continue;b.el=SC.REALMS[b.a].el;b.el2=SC.REALMS[b.b].el;if(b.el2===b.el)b.el2=undefined}}
// wind: every biome has something that sways (trees, flowers, grasses); windy places sway a little faster, sheltered ones slower
const SWAY={'Valkyr Heights':1.35,'Fulgurite Field':1.3,'Jotun Highlands':1.25,'Frostmark Glacier':1.2,'Fjord Shallows':1.15,'Salt Flats':1.15,'Spore Barrens':1.1,'Nifl Rime Wastes':1.1,'Canopy Crown':1.1,'Ochre Downs':1.05,
 'Sveppwood':.75,'Glimmerwood':.7,'Myrkviðr':.8,'Rootdark':.65,'Svartalf Deeps':.65,'Glowcap Grotto':.65,'Greyfell':.75,'Dvergr Holds':.7,"Mímir's Mere":.75,'Wisp Hollow':.8,'Moss Bog':.85,'Lindworm Fens':.9};
SC.BIOMES.forEach(b=>{b.sway=SWAY[b.name]||1});
SC.isLava=bi=>!!(SC.BIOMES[bi]&&SC.BIOMES[bi].lava);

// ---------- Ash's 22-step tier scale, shown on creatures by level ----------
SC.TIERS=['Faint','Slight','Minute','Tiny','Small','Minor','Lesser','Low','Generic','Common','Fine','Notable','Greater','Major','Grand','Epic','Legendary','Mythic','Supreme','Divine','Primordial','Transcendent'];
// level 1 is Common; each step of ×φ² in level is one tier up (3 Fine, 7 Notable, 18 Greater … 5778 Supreme)
SC.tierOf=lvl=>Math.min(21,9+Math.floor(Math.log(Math.max(1,lvl))/Math.log(2.618034)+1e-6));
// per-species descriptors by tier band (Ash: players see descriptors, not tier words)
const DS_DEFAULT=[[12,'Dire'],[14,'Elder'],[16,'Ancient'],[18,'Primordial']];
SC.monName=function(D,lvl){if(!D)return'';const t=SC.tierOf(lvl||1);const ds=D.ds||DS_DEFAULT;let w='';for(const [min,n] of ds)if(t>=min)w=n;return w?w+' '+D.n:D.n};

// ---------- creatures (aggressive) ----------
// shape: hum | quad | blob | bat | wisp | serpent | bird
SC.MONSTERS=[
 {n:'Restless Vættr',s:'hum',c:['#8a8a78','#5a5a4a'],hp:7,atk:2,spd:520,r:0,ds:[[12,'Wrathful'],[14,'Mound-king'],[16,'Ancient']]},{n:'Wolf',s:'quad',c:['#7a7a80','#4a4a50'],hp:10,atk:3,spd:560,r:0,ds:[[11,'Grey'],[12,'Dire'],[14,'Fell'],[16,'Fenrir-blooded']]},{n:'Slime Mould',s:'blob',c:['#e6d23a','#a89a20'],hp:6,atk:2,spd:760,r:0,ds:[[12,'Creeping'],[14,'Vast'],[16,'Ancient']]},
 {n:'Alf-light',s:'wisp',c:['#fff6b0','#f0d060'],hp:6,atk:3,spd:420,r:1},{n:'Charm Moth',s:'bat',c:['#e07bc4','#9a4a88'],hp:5,atk:3,spd:380,r:1},{n:'Crystal Stag',s:'quad',c:['#e0e8f0','#a0a8c0'],hp:12,atk:3,spd:520,r:1},
 {n:'Lindworm',s:'serpent',c:['#3e8a72','#1f5a4a'],hp:10,atk:4,spd:560,r:2,ds:[[12,'Great'],[14,'Elder'],[16,'Ancient']]},{n:'Reed Lurker',s:'blob',c:['#4a7a5a','#2a4a3a'],hp:13,atk:3,spd:700,r:2},{n:'Marsh Boar',s:'quad',c:['#6a5a3a','#3a3020'],hp:11,atk:4,spd:520,r:2},
 {n:'Hill Troll',s:'hum',c:['#7a8a7a','#4a5a4a'],hp:20,atk:6,spd:640,r:3},{n:'Bear',s:'quad',c:['#6a4a2a','#3a2a14'],hp:16,atk:4,spd:620,r:3,ds:[[12,'Great'],[14,'Elder'],[16,'Ancient']]},{n:'Jotunling',s:'hum',c:['#8a7a8a','#5a4a5a'],hp:24,atk:5,spd:680,r:3},
 {n:'Rime Wight',s:'wisp',c:['#d0e0f0','#8aa8c8'],hp:12,atk:5,spd:440,r:4},{n:'Ice Wyrm',s:'serpent',c:['#a8d8f8','#5a8ab8'],hp:16,atk:6,spd:520,r:4},{n:'Hoar Wolf',s:'quad',c:['#f0f0f8','#a8b0c0'],hp:14,atk:5,spd:480,r:4,ds:[[12,'Dire'],[14,'Rime-fanged'],[16,'Fenrir-blooded']]},
 {n:'Cinder Thrall',s:'hum',c:['#e84a2a','#8a2010'],hp:11,atk:6,spd:460,r:5},{n:'Cinder Hound',s:'quad',c:['#ff7a30','#a83a10'],hp:16,atk:6,spd:480,r:5},{n:'Ember Bat',s:'bat',c:['#ff8a3a','#8a3010'],hp:9,atk:5,spd:360,r:5},
 {n:'Spore Spider',s:'quad',c:['#8a6a4a','#4a3020'],hp:12,atk:5,spd:440,r:6},{n:'Sporeling',s:'hum',c:['#c2643a','#e8d3b0'],hp:15,atk:6,spd:500,r:6},{n:'Spore Bat',s:'bat',c:['#c8a0f0','#6a4a8a'],hp:9,atk:4,spd:380,r:6},
 {n:'Draugr',s:'hum',c:['#6a7a6a','#3a4a3a'],hp:20,atk:7,spd:600,r:7,ds:[[12,'Barrow'],[14,'Dread'],[16,'Ancient']]},{n:'Iron Wolf',s:'quad',c:['#8a4a32','#4a2418'],hp:16,atk:7,spd:460,r:7,ds:[[12,'Dire'],[14,'Garm-hound'],[16,'Fenrir-blooded']]},{n:'Blood Wisp',s:'wisp',c:['#e05a4a','#8a2418'],hp:12,atk:6,spd:420,r:7},
 {n:'Storm Thrall',s:'hum',c:['#c8ccd8','#4c5f86'],hp:24,atk:8,spd:540,r:8},{n:'Thunder Wyrm',s:'serpent',c:['#d8c27a','#6a5a2a'],hp:20,atk:8,spd:500,r:8},{n:'Storm Raven',s:'bird',c:['#3a3a4a','#f0f0ff'],hp:14,atk:8,spd:340,r:8}];
SC.monstersFor=function(bi){const b=SC.BIOMES[bi];if(!b.hybrid)return SC.MONSTERS.map((m,i)=>i).filter(i=>SC.MONSTERS[i].r===bi);
 return SC.MONSTERS.map((m,i)=>i).filter(i=>SC.MONSTERS[i].r===b.a||SC.MONSTERS[i].r===b.b).concat([1000+bi])}; // 1000+bi = rare elemental
SC.monDef=function(id){if(id<1000)return SC.MONSTERS[id];const b=SC.BIOMES[id-1000];return {n:b.rare+' Elemental',s:'wisp',c:[b.rareCol,SC.shade(b.rareCol,-70)],hp:22,atk:8,spd:480,r:-1,rare:true}};

// ---------- NPC kinds: people and beings of Ash's folklore, creatures, talking structures ----------
// realms: list of core biome indices (or 'all')
SC.NPCKINDS=[
 {n:'Farmer',t:'hum',re:[0],c:['#8a6a3a','#5a4020']},{n:'Skald',t:'hum',re:[0,8],c:['#3a6ab8','#24448a']},{n:'Hunter',t:'hum',re:[0,2,3],c:['#4a7a3a','#2a4a20']},
 {n:'Trader',t:'hum',re:'all',c:['#b8863a','#7a5420']},{n:'Light Alfar',t:'hum',re:[1],c:['#f0f0d0','#c8c0a0']},{n:'Huldra',t:'hum',re:[0,6],c:['#3e9c94','#a8402a']},
 {n:'Frost Jotunn',t:'hum',re:[3,4],c:['#a8c8e8','#6a88a8'],big:1},{n:'Troll',t:'hum',re:[3,2],c:['#6a8a7a','#3a5a4a'],big:1},{n:'Galdraugr',t:'hum',re:[4],c:['#9c8fd0','#4a4a6a']},
 {n:'Fire Jotunn',t:'hum',re:[5],c:['#c84a2a','#7a2010'],big:1},{n:'Dvergr Smith',t:'hum',re:[3,7],c:['#7a4a2a','#4a2a14']},{n:'Dark Alfar',t:'hum',re:[1,7],c:['#4a3a6a','#2a1a40']},
 {n:'Draugr',t:'hum',re:[7,2],c:['#5a6a5a','#2a3a2a']},{n:'Lost Shadow',t:'hum',re:[7,6],c:['#7a7a8a','#4a4a5a']},{n:'Valkyr',t:'hum',re:[8],c:['#e8e8f0','#a0a8c0']},
 {n:'Skogsrå',t:'hum',re:[3,4],c:['#3e6b6e','#7a3e2a']},{n:'Wanderer',t:'hum',re:'all',c:['#6a6a7a','#3a3a4a']},{n:'Hermit',t:'hum',re:'all',c:['#7a6a5a','#4a3a2a']},
 {n:'Raven',t:'cre',s:'bird',re:'all',c:['#2a2a34','#14141a']},{n:'Wolf',t:'cre',s:'quad',re:[0,3,4],c:['#7a7a80','#4a4a50']},{n:'Old Bear',t:'cre',s:'quad',re:[3,2],c:['#6a4a2a','#3a2a14']},
 {n:'Leaf Stag',t:'cre',s:'quad',re:'all',c:['#8a6a4a','#5a4030']},{n:'Lindworm',t:'cre',s:'serpent',re:[2,7],c:['#3e8a72','#1f5a4a']},{n:'Owl',t:'cre',s:'bird',re:[1,6],c:['#a8906a','#6a5a40']},
 {n:'Fox',t:'cre',s:'quad',re:[0,2],c:['#e07a2e','#924d1a']},{n:'Salamander',t:'cre',s:'serpent',re:[5],c:['#ff7a30','#a83a10']},{n:'Frost Hare',t:'cre',s:'quad',re:[4],c:['#f0f0f8','#b0b8c8']},
 {n:'Wild Horse',t:'cre',s:'quad',re:[0,5],c:['#c8a070','#7a5a3a']},{n:'Garm-hound',t:'cre',s:'quad',re:[7],c:['#4a2a22','#1a1010']},
 {n:'Runestone',t:'str',s:'stone',re:'all',c:['#7a7a82','#4a4a52']},{n:'Offering Stone',t:'str',s:'shrine',re:'all',c:['#9a7a5a','#6a4a2a']},{n:'Holy Spring',t:'str',s:'well',re:[0,6],c:['#f0eee8','#8a8a8a']},
 {n:'Talking Rowan',t:'str',s:'tree',re:[1,6],c:['#5a3a1a','#a8402a']},{n:'Barrow Door',t:'str',s:'door',re:[0,3],c:['#6a6a72','#3a3a42']},{n:'Hanging Idol',t:'str',s:'idol',re:[5,7],c:['#8a5a3a','#4a2a14']},
 {n:'Draugr Throne',t:'str',s:'throne',re:[7],c:['#e0dccc','#8a867a']},{n:'Cold Forge',t:'str',s:'idol',re:[3,5],c:['#ff9a40','#8a3a10']},{n:'Rime Monolith',t:'str',s:'stone',re:[4],c:['#c8e8ff','#7aa8d8']},
 {n:'Shield-stone',t:'str',s:'statue',re:[8],c:['#c8ccd8','#6a7080']}];

SC.kindsFor=function(bi){const b=SC.BIOMES[bi];const rs=b.hybrid?[b.a,b.b]:[bi];return SC.NPCKINDS.map((k,i)=>i).filter(i=>{const re=SC.NPCKINDS[i].re;return re==='all'||re.some(r=>rs.includes(r))})};

// ---------- 100 descriptors, each with trait tags ----------
const D='Mad:mad|Greedy:greed|Skillful:wise,pride|Wise:wise|Cowardly:fear|Proud:pride|Generous:kind|Cunning:cunning|Weary:frail,sorrow|Lost:fear,sorrow|Hungry:frail,greed|Curious:wise,mystic|Pious:faith|Vengeful:hostile,pride|Cheerful:kind|Gloomy:sorrow|Ancient:wise,mystic|Young:kind,fear|Wounded:frail,sorrow|Spore-drunk:mad,kind|Honest:kind,faith|Deceitful:cunning|Brave:pride,strong|Fearful:fear|Bored:pride|Lonely:sorrow,kind|Paranoid:fear,hostile|Boastful:pride|Humble:kind,faith|Cursed:mystic,sorrow|Blessed:faith,mystic|Feral:hostile,strong|Noble:pride,kind|Ragged:frail,greed|Scholarly:wise|Superstitious:faith,fear|Lucky:cunning|Unlucky:sorrow,frail|Jealous:greed,hostile|Kind:kind|Cruel:hostile|Silent:mystic|Talkative:kind,cunning|Sleepy:frail|Restless:mad,strong|Grieving:sorrow|Joyful:kind|Stubborn:pride,strong|Gentle:kind,frail|Wrathful:hostile,strong|Melancholy:sorrow,mystic|Mysterious:mystic,cunning|Forgetful:mad|Sharp-eyed:wise,cunning|Clumsy:frail|Graceful:pride,mystic|Haughty:pride,greed|Shy:fear,kind|Bold:strong|Thieving:greed,cunning|Loyal:faith,kind|Treacherous:cunning,hostile|Zealous:faith,hostile|Reclusive:fear,wise|Wandering:wise,sorrow|Exiled:sorrow,pride|Hunted:fear|Mare-ridden:mystic,fear|Starving:frail,greed|Wealthy:greed,pride|Destitute:greed,frail|Ailing:frail|Hardy:strong|Frail:frail|Towering:strong|Tiny:fear,cunning|Scarred:strong,hostile|Woad-painted:mystic,faith|Masked:cunning,mystic|Hooded:cunning|Singing:kind,mad|Weeping:sorrow|Laughing:mad,kind|Whispering:mystic,cunning|Prophetic:mystic,wise|Oathbound:faith,pride|Runebound:mystic|Rime-touched:mystic,strong|Ember-touched:hostile,mystic|Rot-touched:cunning,mystic|Gilded:greed,pride|Rotting:frail,hostile|Sap-blessed:kind,mystic|Moss-covered:wise,frail|Iron-willed:strong,pride|Gandr-bound:mad,mystic|Sly:cunning|Pompous:pride,greed|Patient:wise,kind|Hasty:mad,fear';
SC.DESCRIPTORS=D.split('|').map(s=>{const [w,t]=s.split(':');return {w,t:t.split(',')}});
SC.TRAITDISP={hostile:2,greed:.5,pride:.3,cunning:.3,strong:.2,mad:.3,kind:-1.6,faith:-.5,fear:-.4,sorrow:-.6,frail:-.3,wise:-.4,mystic:0};

// ---------- Ash's 7 encounter skills (crafting, wizardry, alchemist, study, hunter, botanist, inspect) ----------
SC.SKILLS=[
 {k:'crafting',n:'Crafting',ic:'⚒',d:'Smelt ore, forge weapons and armour, set gems. Higher levels forge finer metals and appraise items.'},
 {k:'botanist',n:'Botanist',ic:'❦',d:'Identify plants and fungi: their names, Latin names and properties, a little more each level.'},
 {k:'hunter',n:'Hunter',ic:'➶',d:'Identify creatures and specimens, track and tame beasts, and hit harder against monsters.'},
 {k:'study',n:'Study',ic:'◆',d:'Study the land: identify minerals and gems, mine ore, Dig, and read what places and people are made of.'},
 {k:'alchemist',n:'Alchemist',ic:'⚗',d:'Brew potions by dropping one ingredient onto another. Reveals the elements in everything.'},
 {k:'wizardry',n:'Wizardry',ic:'✶',d:'Magic: Blink at level 2, Bamf at level 4. Raises magic and the power of rune-socketed gear.'}];
SC.SKILLS.push({k:'inspect',n:'Inspect',ic:'⌕',d:'Look closely: an item\'s tier, Level and making, a creature\'s mood, and what hides nearby.'});
// Ash's seven encounter skills run 1–10, as in the GDD. m.sk holds each skill's strength on the 1–35 ability scale
// (level 1 → 1, 2 → 2, 3 → 4, 4 → 6, 5 → 8, 6 → 10, 7 → 15, 8 → 20, 9 → 25, 10 → 35), so abilities unlock about one per level
// and their formulas still read it.
SC.SKMAX=10;
SC.SKEFF=[0,1,2,4,6,8,10,15,20,25,35];
SC.skLv=v=>{v=v|0;let l=0;for(let i=1;i<SC.SKEFF.length;i++)if(v>=SC.SKEFF[i])l=i;return l};
SC.lvReq=eff=>{for(let i=1;i<SC.SKEFF.length;i++)if(SC.SKEFF[i]>=eff)return i;return SC.SKMAX};
SC.SKI={};SC.SKILLS.forEach((s,i)=>SC.SKI[s.k]=i);
SC.xpFor=l=>Math.round(25*Math.pow(l+1,1.6));
SC.ACTIONS=[
 {k:'dig',n:'Dig',key:'1',sk:'study',lv:1,mp:0,d:'Dig the ground you are standing on.'},
 {k:'blink',n:'Blink',key:'2',sk:'wizardry',lv:2,mp:6,d:'Teleport forward 3–10 tiles (range grows with Wizardry).'},
 {k:'bamf',n:'Bamf',key:'3',sk:'wizardry',lv:4,mp:20,d:'Teleport to anywhere you have explored, taking adjacent players with you.'},
 {k:'potion',n:'Quaff',key:'Q',sk:null,lv:0,mp:0,d:'Drink your best healing potion.'},
 {k:'map',n:'Map',key:'M',sk:null,lv:0,mp:0,d:'Open the world map.'}];

// ---------- 30 encounter responses ----------
// aff: trait → chance modifier. sk: linked skill ('study'/'inspect' resolve per NPC type). for: which NPC types may offer it
SC.RESPONSES=[
 {k:'avoid',l:'Avoid',b:.8,aff:{hostile:-.25},f:'hcs',win:['safe'],lose:['dmg']},
 {k:'attack',l:'Attack',b:.55,aff:{frail:.2,strong:-.15},f:'hcs',win:['first','fight'],lose:['fight']},
 {k:'honor',l:'Honor',b:.45,aff:{pride:.3,faith:.15,hostile:-.2},f:'hs',win:['item','reveal'],lose:['nothing']},
 {k:'aid',l:'Aid',b:.5,aff:{frail:.25,sorrow:.25,kind:.1,hostile:-.3},f:'hc',win:['item','xp'],lose:['dmg']},
 {k:'bargain',l:'Bargain',sk:'crafting',b:.4,aff:{greed:.25,cunning:.1},f:'h',win:['item','gold'],lose:['nothing']},
 {k:'bribe',l:'Bribe',b:.5,aff:{greed:.35,faith:-.2,pride:-.1},f:'h',cost:'gold',win:['safe','reveal'],lose:['loseGold']},
 {k:'deceive',l:'Deceive',b:.35,aff:{mad:.2,frail:.1,wise:-.3,cunning:-.25},f:'h',win:['gold'],lose:['fight']},
 {k:'intimidate',l:'Intimidate',b:.35,aff:{fear:.35,frail:.15,strong:-.3,pride:-.15},f:'hc',win:['gold','safe'],lose:['fight']},
 {k:'flatter',l:'Flatter',b:.4,aff:{pride:.35,greed:.1,wise:-.2},f:'hs',win:['gold','item'],lose:['nothing']},
 {k:'question',l:'Question',b:.5,aff:{wise:.2,kind:.15,mad:-.25},f:'hs',win:['reveal','xpany'],lose:['nothing']},
 {k:'pray',l:'Pray',sk:'wizardry',b:.35,aff:{faith:.35,mystic:.15},f:'s',win:['heal','buff'],lose:['nothing']},
 {k:'steal',l:'Steal',b:.3,aff:{frail:.15,mad:.15,cunning:-.3,fear:.1},f:'hs',win:['item','gold'],lose:['fight','dmg']},
 {k:'trade',l:'Trade',sk:'crafting',b:.55,aff:{greed:.2,kind:.1,hostile:-.3},f:'h',cost:'gold',win:['item'],lose:['loseGold']},
 {k:'heal',l:'Heal',sk:'alchemist',b:.35,aff:{frail:.35,sorrow:.15},f:'hc',cost:'mp',win:['rareitem','xp'],lose:['nothing']},
 {k:'study',l:'Study',sk:'study',b:.4,aff:{mystic:.2,wise:.1},f:'hcs',win:['specimen','xp'],lose:['nothing']},
 {k:'tame',l:'Tame',sk:'hunter',b:.25,aff:{fear:.15,hostile:-.1,frail:.1},f:'c',win:['specimen','xp','buff'],lose:['dmg']},
 {k:'sing',l:'Sing',b:.35,aff:{mad:.25,kind:.15,sorrow:.15},f:'hcs',win:['buff','gold'],lose:['nothing']},
 {k:'riddle',l:'Riddle',sk:'wizardry',b:.35,aff:{wise:.2,mystic:.2,mad:.15},f:'hs',win:['rareitem','xp'],lose:['dmg']},
 {k:'gift',l:'Gift Herbs',sk:'botanist',b:.5,aff:{greed:.2,kind:.2,sorrow:.15},f:'hcs',win:['item','xp'],lose:['nothing']},
 {k:'listen',l:'Listen',b:.55,aff:{sorrow:.25,wise:.15,mystic:.15,hostile:-.25},f:'hcs',win:['reveal','xpany'],lose:['nothing']},
 {k:'mock',l:'Mock',b:.25,aff:{fear:.2,pride:-.35,frail:.1},f:'hc',win:['gold'],lose:['fight']},
 {k:'duel',l:'Duel',b:.4,aff:{pride:.25,strong:-.1,frail:.2},f:'h',win:['gold','item'],lose:['dmg','loseGold']},
 {k:'comfort',l:'Comfort',b:.45,aff:{sorrow:.35,fear:.2,hostile:-.2},f:'hc',win:['item','buff'],lose:['nothing']},
 {k:'bless',l:'Bless',sk:'wizardry',b:.35,aff:{faith:.25,frail:.15},f:'hcs',cost:'mp',win:['item','xp'],lose:['nothing']},
 {k:'inspect',l:'Inspect',sk:'inspect',b:.5,aff:{mystic:.15},f:'s',win:['specimen','reveal','xp'],lose:['dmg']},
 {k:'forage',l:'Share Forage',sk:'botanist',b:.45,aff:{frail:.3,kind:.1,greed:.1},f:'hc',win:['item','xp'],lose:['nothing']},
 {k:'warn',l:'Warn',b:.45,aff:{fear:.25,kind:.1},f:'hc',win:['reveal','gold'],lose:['nothing']},
 {k:'brew',l:'Offer a Brew',sk:'alchemist',b:.4,aff:{mad:.2,sorrow:.15,frail:.15},f:'h',win:['rareitem','xp'],lose:['dmg']},
 {k:'track',l:'Track',sk:'hunter',b:.45,aff:{},f:'c',win:['reveal','specimen','xp'],lose:['nothing']},
 {k:'flee',l:'Flee',b:.7,aff:{strong:-.1},f:'hcs',win:['safe'],lose:['dmg']},
// table games (offered as a fifth option by some people; never drawn into the normal four)
{k:'tablut',l:'Play Tablut',b:.5,aff:{},f:'',win:['gold','item','xpany'],lose:['loseGold'],game:1},{k:'raak',l:'Play Raakomage',b:.5,aff:{},f:'',win:['gold','item','xpany'],lose:['loseGold'],game:1}];
SC.RESI={};SC.RESPONSES.forEach((r,i)=>SC.RESI[r.k]=i);

SC.OUTCOME={
 tablut:['The king slips free (or falls) just as you planned. {name} shoves the stake across the board, shaking their head.','{name} closes the last line on the board and sweeps up your stake with a grin.'],
 raak:['Your hall stands taller when the last card falls. {name} pays the stake, muttering about luck.','{name}\'s hall stands; yours is ash. They pocket your stake.'],
 avoid:['You give {name} a wide berth, keeping to the shadows until they are well behind you.','You try to slip past, but {name} lunges. Something sharp opens a shallow, stinging gash along your ribs.'],
 attack:['You strike first, and your blade bites deep into {name}\'s shoulder. Blood sprays across the ground as they reel back, snarling, and turn to fight.','{name} sees it coming and twists aside. Steel is drawn on both sides; this ends with one of you bleeding out.'],
 honor:['You bow and speak the old words of respect. {name}\'s hard face softens, and they share something of value.','Your words ring hollow. {name} spits at your feet.'],
 aid:['You help bind {name}\'s wounds, getting their blood to the elbows. Grateful, they press a gift into your sticky palm.','Your help goes badly. In the scramble a blade slips, and it\'s your own flesh that tears.'],
 bargain:['A hard bargain, fairly won. {name} parts with something useful, muttering about thieves.','{name} laughs in your face and turns away.'],
 bribe:['The coin vanishes into {name}\'s keeping. They point you down a hidden trail and forget they ever saw you.','{name} pockets the coin, grins with broken teeth, and gives you nothing.'],
 deceive:['{name} swallows your story whole and pays you for the "favour".','{name} sees straight through the lie, and their hand goes to their knife.'],
 intimidate:['You let {name} see exactly what you\'d do to them. They go pale and hand over what they carry.','{name} isn\'t afraid of you. Not even slightly.'],
 flatter:['Your praise lands. {name} preens like a crow on a corpse, and rewards you.','{name} narrows their eyes at your honeyed words.'],
 question:['{name} answers freely, describing the land around you, and where the bodies are buried.','{name} only mutters nonsense and picks at a scab.'],
 pray:['A warmth floods your veins as {name} accepts your prayer. Your wounds knit closed.','Silence. {name} gives no sign of having heard you.'],
 steal:['Quick fingers! You lift something from {name} without them noticing.','Caught red-handed. {name} grabs your wrist and twists until something cracks.'],
 trade:['Coin changes hands, and {name} passes over something they were carrying.','The trade goes badly; you overpay for worthless junk.'],
 heal:['Your remedy draws the rot out of {name}\'s wound. They give you something rare in thanks.','Your remedy does nothing. The wound only weeps darker.'],
 study:['You study {name} closely, scars, stains and all, and learn a great deal.','{name} won\'t hold still long enough to study.'],
 tame:['{name} settles, sniffs your bloodied hand, and lets you take a shed specimen.','{name} snaps, and its teeth meet in the meat of your forearm before it bolts.'],
 sing:['Your song lifts the spirits of everyone nearby, {name} included.','Your voice cracks. {name} winces and turns away.'],
 riddle:['You answer the riddle of {name}. Something rare is your reward.','Wrong answer. {name} punishes your ignorance, and it hurts.'],
 gift:['{name} accepts your herbs gladly and returns the kindness.','{name} sniffs the herbs and grinds them into the dirt.'],
 listen:['You listen. {name} speaks of paths, ruins and the places where travellers vanish.','{name} falls silent and will say no more.'],
 mock:['Your jeering sends {name} scrambling, dropping coins as they go.','{name} does not appreciate being mocked, and shows you with their fists.'],
 duel:['Steel rings. You open a long cut across {name}\'s arm, and they yield, bleeding, and toss you their purse.','{name} bests you soundly, leaves you bloodied in the dirt, and takes a purse of their own.'],
 comfort:['Your words ease {name}\'s burden. They give you a keepsake.','{name} is beyond comfort today.'],
 bless:['Your blessing settles on {name} like light. They repay it.','The blessing sputters out like a wet torch.'],
 inspect:['You read the seams and old stains on {name}: a story of violence, and a few loose stones worth keeping.','A shard bursts from {name} and slices your palm open.'],
 forage:['You share your forage with {name}, who shows you where better grows.','{name} isn\'t hungry for what you have.'],
 warn:['{name} heeds your warning and repays you with directions.','{name} ignores you.'],
 brew:['{name} drains your brew and gives you something rare in thanks.','The brew disagrees with {name}. They vomit blood, and blame you for it.'],
 track:['You read the blood trail around {name} and find where it has been feeding.','The trail is cold.'],
 flee:['You run, lungs burning, and {name} lets you go.','You stumble as you flee, and {name} drags you down by the leg before you tear free.']};

// ---------- scenario text (16+) ----------
SC.SCEN={
 hum:['{name} is hunched over a campfire, roasting something that may once have walked on two legs.','{name} blocks the path, leaning on a {weapon} still tacky with someone else\'s blood.','{name} is arguing loudly with a corpse propped against a tree.',
  '{name} kneels beside an overturned cart. The driver lies face-down nearby, an arrow through the neck, and {plant} is spilled everywhere.','{name} is carving marks into a fallen log, one for every kill.','{name} counts coins on a flat stone. Some are still red at the edges.',
  '{name} stands beneath a gibbet where a crow-picked body turns in the wind.','{name} tends a small patch of {plant}, fertilised with something you\'d rather not think about.','{name} sharpens a {weapon} with slow, deliberate strokes, watching you the whole time.',
  '{name} sits beneath a tree with a fresh {creature} skull in their lap, still scraping it clean.','{name} stops mid-song, blood drying on their knuckles.','{name} has set a snare. Something in it is still twitching.'],
 cre:['{name} lifts its muzzle from a half-eaten carcass, gore dripping from its jaws, and watches you.','{name} circles you slowly, sniffing the blood on your boots.','{name} is caught in a bramble thicket, thrashing, its hide torn and bleeding.',
  '{name} guards a nest ringed with gnawed bones.','{name} drinks from a pool clouded red; something died in it recently.','{name} stares at you with uncanny intelligence. When it speaks, its voice is low and wet.'],
 str:['{name} hums faintly, runes pulsing along its face. Old blood is baked into the grooves.','{name}, half sunk in the earth, is crusted with {mineral} and dark stains. A voice grinds from within the stone.','{name} is ringed with offerings: coins, bones, a severed hand, a sprig of {plant}.',
  'Moss parts across {name} to reveal two glowing eyes and a mouth full of broken teeth.','{name} speaks in the voice of the wind through {realm}, and the wind smells of rot.']};
SC.INTENT={
 friendly:['They want to trade a little of what they carry for something from your pack.','They ask for help: someone they love went missing near here, and they fear the worst.','They offer to share what they know of the paths through {realm}, and which ones not to take.',
  'They are starving, and quietly ask if you have anything to spare.','They want company and a story, and someone to watch their back tonight.','They seek a blessing before a long and dangerous road.'],
 neutral:['They demand to know your business in {realm}.','They are guarding something, and their hand never leaves their weapon.','They propose a wager: a contest of wits, or first blood.',
  'They want a toll for passage, and they\'ve clearly collected it the hard way before.','They claim the {plant} here belongs to them.','They test every traveller who passes. The last one failed; you can see what\'s left of them.'],
 hostile:['They mean to cut your purse, and your throat if you resist.','They intend to drive you out of {realm}, and leave you face-down in a ditch.','They hunger for a fight, and they want to see you bleed.',
  'They believe you killed one of theirs, and they want blood for blood.','They want your {weapon}, and they will take it off your corpse if they have to.'],
 str:['It asks for an offering. Blood will do.','It poses a question and awaits an answer. Bones of those who answered wrong lie at its base.','It warns of slaughter ahead.','It hungers for blood.','It offers knowledge, for a price paid in pain.']};
SC.RARITY=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Worldborn'];
SC.RARCOL=['#d8d0c0','#6fdc8c','#5ab0ff','#c070ff','#ffb040','#ff5a7a','#7affd8'];
SC.RARMUL=[1,1.15,1.32,1.55,1.85,2.2,2.7];
// rarity rises with distance from the world's centre
SC.rollRarity=function(R,dist,bonus){const k=2.3/(1+dist/220)-(bonus||0)*.15;let w=[],t=0;for(let i=0;i<7;i++){const v=Math.exp(-i*Math.max(.35,k));w.push(v);t+=v}let r=R()*t;for(let i=0;i<7;i++){r-=w[i];if(r<=0)return i}return 0};
SC.levelAt=(x,y)=>1+Math.floor(SC.dist(x,y)/45);
})();

// ---------- abilities: 10 per skill, scaling with level (L) ----------
(function(){const SC=globalThis.SC;
const A=(sk,lv,k,n,act,mp,cd,d)=>({sk,lv,k,n,act:!!act,mp:mp||0,cd:cd||0,d});
SC.ABILITIES=[
 A('crafting',1,'appraise','Appraise',0,0,0,L=>`See the true silver value of items (+${L*3}% when selling).`),
 A('crafting',2,'smithing','Smithing',0,0,0,L=>'Smelt ore onto ore into ingots, and forge ingots onto patterns.'),
 A('crafting',4,'salvage','Salvage',0,0,0,L=>'Break weapons and armour back into ingots (button in item details). Any set gem is returned.'),
 A('crafting',6,'gemcutter','Gemcutter',0,0,0,L=>'Setting a gem also raises the item\'s quality by 10.'),
 A('crafting',8,'reforge','Reforge',0,0,0,L=>'Spend one matching ingot to re-roll an item\'s quality, with a chance of higher rarity.'),
 A('crafting',10,'masterwork','Masterwork',0,0,0,L=>`Forged items gain +${5+L} quality and roll higher rarity.`),
 A('crafting',15,'runesmith','Runesmith',0,0,0,L=>'Gear can hold a second gem.'),
 A('crafting',20,'alloying','Alloying',0,0,0,L=>'Drop an ingot onto a different ingot to make an ingot of the next metal tier.'),
 A('crafting',25,'satchel','Tinker\'s Satchel',0,0,0,L=>'+1 row of bag slots (up to 10 rows).'),
 A('crafting',30,'legendforge','Legendary Forge',0,0,0,L=>'Everything you forge is at least Epic.'),
 A('botanist',1,'floralore','Flora Lore',0,0,0,L=>'Identify plants and fungi.'),
 A('botanist',2,'forager','Forager',0,0,0,L=>`${20+L*2}% chance to harvest two plants at once.`),
 A('botanist',4,'poultice','Poultice',1,0,8,L=>`Crush one plant from your bag into a poultice: heal ${6+L*3}.`),
 A('botanist',6,'senseflora','Sense Flora',0,0,0,L=>'Plants show on your minimap.'),
 A('botanist',8,'masterdyer','Master Dyer',0,0,0,L=>'Your dyes come out richer and more vivid.'),
 A('botanist',10,'thornward','Thornward',1,8,45,L=>`For 60s, anything that strikes you takes ${Math.ceil(L/2)} damage back.`),
 A('botanist',15,'verdant','Verdant Stride',0,0,0,L=>'+10% movement speed.'),
 A('botanist',20,'seedcall','Seedcall',1,10,180,L=>'Call 2–4 wild plants of the land you stand in into your bag.'),
 A('botanist',25,'lifebloom','Lifebloom',0,0,0,L=>`Regenerate ${(L*.15).toFixed(1)} extra health per second.`),
 A('botanist',30,'ancientherb','Ancient Herbalism',0,0,0,L=>'Brews made from two plants gain +1 rarity and 20% potency.'),
 A('hunter',1,'beastlore','Beast Lore',0,0,0,L=>'Identify creatures and specimens.'),
 A('hunter',2,'tracker','Tracker',0,0,0,L=>'Monsters show their level and health from farther away, and on your minimap.'),
 A('hunter',4,'skinning','Skinning',0,0,0,L=>`+${L*2}% chance of extra specimens from kills.`),
 A('hunter',6,'bleed','Serrated Strike',1,0,12,L=>`Your next 3 hits make the target bleed for ${(L*.8+1).toFixed(1)} damage a second.`),
 A('hunter',8,'fleetfoot','Fleet Foot',0,0,0,L=>'+10% movement speed.'),
 A('hunter',10,'mark','Hunter\'s Mark',1,4,20,L=>'Mark the nearest monster: it takes 30% more damage from you for 20s.'),
 A('hunter',15,'ambush','Ambush',0,0,0,L=>'Hits against unwounded monsters deal double damage.'),
 A('hunter',20,'volley','Volley',1,6,12,L=>'Strike every monster within 3 tiles for 70% of your attack.'),
 A('hunter',25,'apex','Apex Predator',0,0,0,L=>`+${Math.floor(L/2)} attack.`),
 A('hunter',30,'beastlord','Beastlord',0,0,0,L=>'Monsters five or more levels below you will not attack you.'),
 A('study',1,'stonelore','Stone Lore',0,0,0,L=>'Identify minerals and gems. Dig (key 1).'),
 A('study',2,'prospector','Prospector',0,0,0,L=>`Buried caches glint from ${1+L*2} tiles away.`),
 A('study',4,'stoneskin','Stoneskin',1,6,60,L=>`+${L} armour for 60s.`),
 A('study',6,'richveins','Rich Veins',0,0,0,L=>'+1 ore every time you mine.'),
 A('study',8,'gemfinder','Gemfinder',0,0,0,L=>`+${L*2}% chance of a gem when mining.`),
 A('study',10,'tunnel','Tunnel',1,5,3,L=>'Smash through the rock in front of you.'),
 A('study',15,'seismic','Seismic Sense',1,10,60,L=>`Reveal the land within ${12+L} tiles.`),
 A('study',20,'transmute','Transmute Stone',0,0,0,L=>'Turn a mineral into another mineral, gem or ore (button in item details).'),
 A('study',25,'quake','Earthshaker',1,14,15,L=>`Monsters within 2 tiles take ${Math.round(L*2.5)} damage.`),
 A('study',30,'mountainheart','Heart of the Mountain',0,0,0,L=>`+${Math.floor(L/2)} armour.`),
 A('alchemist',1,'elementlore','Element Lore',0,0,0,L=>'See the elements in things. Drop one ingredient onto another to brew.'),
 A('alchemist',2,'steadyhands','Steady Hands',0,0,0,L=>`Brews gain +${L*6} quality.`),
 A('alchemist',4,'distill','Distill',0,0,0,L=>'Drop a potion onto an identical potion to distil one stronger potion.'),
 A('alchemist',6,'potionlore','Potion Lore',0,0,0,L=>`Potions heal ${L*5}% more.`),
 A('alchemist',8,'flask','Volatile Flask',1,0,6,L=>`Hurl a potion from your bag: it bursts for ${8+L*3} damage around the target.`),
 A('alchemist',10,'transmutation','Transmutation',0,0,0,L=>'Drop ore onto a potion to turn it into ore of the next metal tier.'),
 A('alchemist',15,'elixirmastery','Elixir Mastery',0,0,0,L=>'Potion effects last twice as long.'),
 A('alchemist',20,'philosopher','Philosopher\'s Draught',1,0,600,L=>'Fully restore health and magic.'),
 A('alchemist',25,'catalyst','Catalyst',0,0,0,L=>'Every brew yields two potions.'),
 A('alchemist',30,'quicksilver','Quicksilver Veins',0,0,0,L=>'+15% movement speed.'),
 A('wizardry',2,'blink','Blink',1,6,1,L=>`Teleport forward up to ${Math.min(12,3+L-2)} tiles.`),
 A('wizardry',4,'bamf','Bamf',1,20,10,L=>'Teleport anywhere you have explored, taking adjacent players with you.'),
 A('wizardry',4,'heal','Heal',1,8,4,L=>`Instantly heal ${10+L*4}.`),
 A('wizardry',6,'tentcraft','Tentcraft',0,0,0,L=>`Enlarge your tent with a consumable and an ore (up to ${3+2*Math.floor((L-2)/4)}×${3+2*Math.floor((L-2)/4)} at this level).`),
 A('wizardry',10,'mending','Mending',1,14,20,L=>`Heal ${(2+L*.6).toFixed(1)} every second for 20 seconds.`),
 A('wizardry',15,'bolt','Arcane Bolt',1,6,1.2,L=>`A bolt hits the first monster ahead within 7 tiles for ${8+L*3}.`),
 A('wizardry',20,'ward','Ward',1,18,30,L=>`A shield absorbs the next ${L*4} damage (60s).`),
 A('wizardry',25,'chain','Chain Lightning',1,20,8,L=>`Lightning arcs to up to 3 monsters within 5 tiles for ${Math.round(6+L*2.5)} each.`),
 A('wizardry',30,'timeslip','Time Slip',1,15,30,L=>`Move 60% faster for ${10+Math.floor(L/3)} seconds.`),
 A('wizardry',35,'starfall','Starfall',1,35,20,L=>`Stars fall 3 tiles ahead: ${15+L*4} damage to all within 3 tiles.`)];
SC.ABILITIES.push(A('inspect',1,'keeneye','Keen Eye',0,0,0,L=>'See any item\'s tier, Level, maker and how it was made.'),
 A('inspect',4,'dangersense','Danger Sense',0,0,0,L=>'Hostile creatures and people nearby show on your minimap.'),
 A('inspect',10,'secrets','Secrets',0,0,0,L=>`Buried caches show on your minimap within ${2+Math.floor(L/2)} tiles.`),
 A('inspect',20,'trueworth','True Worth',0,0,0,L=>'See what a creature eats and how many feeds it needs to tame it.'));
SC.ABI={};SC.ABILITIES.forEach(a=>SC.ABI[a.k]=a);
SC.hasAb=(sk,k)=>{const a=SC.ABI[k];return a&&(sk[SC.SKI[a.sk]]|0)>=a.lv};
// ---------- spellcraft aspects (unlocked when every skill is level 2) ----------
// W = Wizardry level. cost = magic cost contribution.
SC.ASPECTS=[
 {k:'heal',n:'Mend Flesh',cost:6,d:W=>`Heal ${6+W*2}.`},
 {k:'mana',n:'Draw Aether',cost:0,d:W=>`Restore ${4+W} magic (but costs health instead).`},
 {k:'bolt',n:'Bolt',cost:5,el:true,d:W=>`Hit the first monster ahead (7 tiles) for ${5+W*2}.`},
 {k:'nova',n:'Nova',cost:8,el:true,d:W=>`Burst for ${Math.round(4+W*1.5)} damage to monsters within 2 tiles.`},
 {k:'bleed',n:'Haemorrhage',cost:4,d:W=>`Your next 2 hits cause bleeding (${(1+W*.5).toFixed(1)}/s).`},
 {k:'haste',n:'Haste',cost:6,d:W=>W>=20?`+${20+W}% speed for 15s, and +1% speed permanently (up to +30%).`:`+${20+W}% speed for 15s. (Permanent gains at Wizardry 8.)`},
 {k:'armour',n:'Ironhide',cost:5,d:W=>`+${2+W} armour for 45s.`},
 {k:'might',n:'Fury',cost:5,d:W=>`+${2+Math.ceil(W/2)} attack for 45s.`},
 {k:'veil',n:'Veil',cost:6,d:W=>`Monsters ignore you for ${20+W}s.`},
 {k:'sight',n:'Farsight',cost:5,d:W=>`Reveal the land within ${8+W} tiles.`},
 {k:'light',n:'Lantern',cost:3,d:W=>`+3 sight for ${60+W*5}s.`},
 {k:'blink',n:'Step',cost:5,d:W=>`Teleport ${3+Math.floor(W/4)} tiles forward.`},
 {k:'ward',n:'Aegis',cost:8,d:W=>`Absorb ${W*3+5} damage.`},
 {k:'thorns',n:'Thorns',cost:5,d:W=>`Attackers take ${1+Math.ceil(W/2)} damage for 45s.`},
 {k:'grow',n:'Bloom',cost:6,d:W=>'Call a wild plant of this land into your bag.'},
 {k:'transmute',n:'Transmute',cost:8,d:W=>'The selected item, if it is rock, ore, mineral or gem, becomes a different inorganic object.'},
 {k:'dye',n:'Chromatic',cost:3,el:true,d:W=>'Recolour the selected gear in the chosen element\'s hue.'},
 {k:'command',n:'Rune of Command',cost:8,d:W=>'Runs a console command you write, in place of a set effect. Placeholders: {x} {z} you, {fx} {fz} the tile ahead, {cx} {cz} the tile under the mouse, {tx} {tz} your target. Join commands with ;'}];
SC.ASI={};SC.ASPECTS.forEach(a=>SC.ASI[a.k]=a);
SC.SKILLS.forEach(s=>{s.d=s.d.replace('Blink at level 2, Bamf at level 4','Blink, Bamf, Heal, Mending and spells up to level 35')});
})();
