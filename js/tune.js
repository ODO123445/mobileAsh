// mAsh 0.21.12 — tuning: every adjustable number in one place (Settings → Tuning).
// Each entry belongs to a category tab and to one of two groups:
//   engine — how mAsh's WebGL engine draws and handles (mAsh only)
//   ash    — values that test Ash's own design, worth carrying into the GDD
// Code reads values with SC.T('key'). Changed values are kept in this browser; "Export to Clipboard" lists
// every value that differs from its default, as a report for the next version.
(function(){
'use strict';
const SC=globalThis.SC;const LS='mash.tune';
const CATS=[['light','Light and sky'],['sun','Canopy and sun'],['fx','Screen effects'],['cam','Camera and touch'],['move','Movement and carrying'],['combat','Combat and realms'],['inv','Inventory'],['craft','Crafting'],['world','World'],['audio','Sound']];
// [key, cat, group, label, default, min, max, step, unit, description]
const D=[
 ['amb.day','light','engine','Daylight ambient',.35,.1,1,.05,'×','Ambient light by day, as a share of the biome\'s full light. Sunlit patches show against it.'],
 ['amb.night','light','engine','Night ambient',.9,.3,1.2,.05,'×','Ambient light at night, as a share of the old night level.'],
 ['light.gain','light','engine','Point-light strength',1.8,.5,4,.1,'×','How strongly lamps, glows and sun patches add light.'],
 ['light.max','light','engine','Most lights drawn',400,50,800,10,'','Cap on point lights per frame (lamps, glows and sun patches together).'],
 ['ground.scale','world','engine','Ground texture size',1.5,1,24,.5,'tiles','How many tiles one painted ground texture spans before it repeats.'],
 ['ground.tint','world','engine','Ground tint',.35,0,1,.05,'','How far each biome tints its painted ground toward its own colours (0: the textures as painted).'],
 ['branch.bark','world','ash','Branch bark size',1.5,1,8,.25,'tiles','How many tiles one repeat of the Ash bark image covers on a Branch (27 Dec 2026).'],
 ['ui.stretch','world','ash','Stretch menu to width',1,0,1,1,'','Full-screen windows widen to fill the browser window (26 Dec 2026). 0 keeps the 1440 × 900 stage.'],
 ['ui.help','world','ash','Help buttons',1,0,1,1,'','A ? on every window and HUD element that explains it (26 Dec 2026). 0 hides them.'],
 ['ui.slime','world','ash','Slime trails',1,0,1,1,'','Painted slime-mould trails grow toward what an event touches (26 Dec 2026 design). 0 brings back the drawn strands.'],
 ['map.vec','world','ash','Vector relief map',1,0,1,1,'','The World map drawn as smooth vector curves with pins and layers (decided 19 Dec 2026). 0 returns the painted tile map.'],
 ['cam.place','world','ash','Camera by place',1,0,1,1,'','The view eases closer underground and in tents, a little closer in dense growth, wider in the open (Ash v0.27.0). 0 turns it off.'],
 ['sky.on','world','ash','Sky glimpses',1,0,1,1,'','A band of sky and distant Branches along the view\'s edges when you stand on a Branch out of the canopy (Ash v0.28.0). 0 turns it off.'],
 ['season.grow','world','ash','Seasonal growth',1,0,1,1,'','Plants grow each month, from smallest in January to largest in December (GDD 24 Dec 2026). 0 turns it off.'],
 ['tree.scale','world','engine','Leaf texture size',1,1,12,.5,'tiles','How many tiles one leaf texture spans on the tree canopies.'],
 ['tree.tint','world','engine','Leaf tint',.55,0,1,.05,'','How far each biome tints the leaf texture toward its own leaf colour.'],
 ['sneak.mult','combat','stealth','Sneak attack damage',2,1,5,.1,'×','Damage of a crouched hit on a creature that hasn\'t noticed anyone yet.'],
 ['prone.mult','combat','stealth','Damage from prone',.5,.1,1,.05,'×','Damage of a hit made while lying prone.'],
 ['nat.scale','world','engine','Tree and rock size',.75,.25,1,.05,'×','How big the painted trees, rocks, bushes and flowers are against a tile (1 = the pack\'s 32 px tile on our 16 px tile, doubled).'],
 ['nat.fade','world','engine','Tree see-through',.5,0,1,.5,'','How see-through a tree or rock gets while someone stands behind it (0 = never, .5 = half).'],
 ['water.scale','world','engine','Water texture size',2.5,1,24,.5,'tiles','How many tiles one water texture spans before it repeats.'],
 ['day.len','light','ash','Day length',720,120,3600,30,'s','Seconds for a full day and night. The host\'s value sets the clock for everyone.'],
 ['sun.cell','sun','ash','Canopy cell size',7,3,24,1,'tiles','The canopy is laid out in square cells; each may hold a gap that lets sun through.'],
 ['sun.density','sun','ash','Gaps per cell',.32,0,1,.02,'','Chance that a cell has a gap in the canopy.'],
 ['sun.group','sun','ash','Patches per gap (most)',3,1,6,1,'','A gap lights one patch or a small group of patches.'],
 ['sun.rmin','sun','ash','Patch size (smallest)',4,.4,6,.1,'tiles','Radius of the smallest sunlit patch.'],
 ['sun.rmax','sun','ash','Patch size (largest)',10,.6,10,.1,'tiles','Radius of the largest sunlit patch.'],
 ['sun.int','sun','ash','Sunlight strength',1,0,3,.05,'×','How bright a sunlit patch is at midday.'],
 ['sun.step','sun','ash','Time between moves',15,1,120,1,'s','The patches stay put, then step to their next place this often.'],
 ['sun.travel','sun','ash','Travel across the day',5,0,20,.5,'tiles','How far the patches drift west to east from sunrise to sundown; they reset at sundown.'],
 ['sun.warm','sun','ash','Sun warmth',.25,0,1,.05,'','0 is white light, 1 is deep gold.'],
 ['sun.sharp','sun','ash','Patch edge sharpness',.05,0,.9,.05,'','Share of a patch\'s radius that stays fully lit before it fades. 0 is the old soft glow; 0.25 makes the fade a quarter shorter.'],
 ['sun.max','sun','engine','Most sun patches drawn',80,0,400,10,'','Cap on sunlit patches per frame.'],
 ['vig.str','fx','engine','Vignette darkness',.66,0,1,.02,'','How dark the screen\'s edges get.'],
 ['vig.inner','fx','engine','Vignette starts at',.59,.2,1,.01,'','Where the darkening begins, from the centre (1 is the screen edge).'],
 ['blur.px','fx','engine','Edge blur',2.4,0,8,.1,'px','How soft the world gets at the screen\'s edges.'],
 ['blur.inner','fx','engine','Edge blur starts at',.57,.2,1,.01,'','Where the blur begins, from the centre.'],
 ['zoom.min','cam','engine','Furthest zoom out',.175,.1,1,.025,'','Smallest zoom allowed.'],
 ['zoom.max','cam','engine','Closest zoom in',1,1,5,.1,'','Largest zoom allowed.'],
 ['zoom.step','cam','engine','Zoom step',1.15,1.02,1.5,.01,'×','How much each wheel notch or key press zooms.'],
 ['touch.lp','cam','engine','Long-press for tooltip',500,200,1500,50,'ms','How long to hold a finger still to see a tooltip.'],
 ['move.branch','move','ash','Branch speed',2,1,5,.1,'×','Walking speed on a Branch.'],
 ['move.sprint','move','ash','Sprint speed',1.5,1,3,.05,'×','Speed while sprinting (Shift).'],
 ['carry.base','move','ash','Carry limit base',40,0,200,5,'kg','Carry limit before Might and bags.'],
 ['carry.might','move','ash','Carry per Might',3,0,10,.5,'kg','Added to the carry limit for each point of Might.'],
 ['carry.mul','move','ash','Carry limit multiplier',2,.5,5,.1,'×','The whole carry limit is multiplied by this.'],
 ['sqz.cost','move','ash','Squeeze cost',.05,0,.5,.01,'','Share of everything stacked that one squeeze costs (at least 1).'],
 ['sqz.rare','move','ash','Squeeze asks from rarity',2,1,6,1,'','A squeeze asks before taking from stacks of this rarity or higher (2 = Rare).'],
 ['thirst.hot','move','ash','Thirst in Fire biomes',240,30,1800,10,'s','Time in a hot or dry (Fire) biome without drinking before you become Thirsty.'],
 ['thirst.hp','move','ash','Thirst Health cost',2,.5,10,.5,'% max','Share of max Health lost each tick while Thirsty (GDD 25 Dec 2026: 2%).'],
 ['thirst.every','move','ash','Thirst tick',5,1,30,1,'s','How often Thirsty costs Health.'],
 ['aff.hold','move','ash','Affinity hold',45,0,600,5,'s','After a feed, how long a creature\'s affinity holds before it starts to fade.'],
 ['aff.fade','move','ash','Affinity fade',1,0,10,.1,'/min','Affinity points lost per minute once it fades.'],
 ['craft.mode','craft','ash','Crafting dial input',0,0,1,1,'','0 turns the rings by dragging; 1 draws a thread from the bowl outward (moved here from the Rings panel, 31 Dec 2026).'],
 ['craft.rings','craft','ash','Rings shown',3,3,7,2,'','How many rings the dial shows: 3, 5 or 7.'],
 ['craft.sound','craft','ash','Dial sound',1,0,1,1,'','The dial\'s sounds on (1) or off (0).'],
 ['pop.on','world','ash','Population cycles',1,0,1,1,'','Each species rises and falls per region on a seeded cycle, predators a quarter behind their prey; hunting one hard thins it there for about a day (GDD Ecology). 0 turns cycles off.'],
 ['pop.period','world','ash','Population cycle length',1,.1,4,.1,'×','Scales the 6–14 real-day cycles (0.1 makes them fast enough to watch).'],
 ['pop.swing','world','ash','Population swing',1,0,1.5,.05,'×','How far populations rise and fall around their middle.'],
 ['combat.windup','combat','ash','Creature wind-up',600,0,1500,50,'ms','Every creature blow winds up this long, with a marker on the tile it will land on; step off and it misses (GDD 24–26 Dec 2026). 0 turns wind-ups off.'],
 ['combat.hard','combat','ash','Hard control length',1,.25,3,.25,'s','Stunned and Petrified last about this long (GDD).'],
 ['combat.hardImm','combat','ash','Hard control immunity',5,0,15,.5,'s','After hard control ends, all hard control is shrugged off for this long (GDD).'],
 ['res.k','combat','ash','Resistance constant',30,5,100,1,'','Each halving succeeds at 1 − K/(K + resistance). Fortune no longer counts (GDD 25 Dec 2026).'],
 ['res.halve','combat','ash','Most halvings',4,0,8,1,'','How many times one realm hit can be halved.'],
 ['res.share','combat','ash','Realm share of a beast\'s blow',.5,0,1,.05,'','Share of a creature\'s hit that is its realm\'s damage (dragons: all of it).'],
 ['rank.pow','combat','ash','Power per realm rank',.15,0,.5,.01,'','Spell power added by each realm rank above 1.'],
 ['ail.base','combat','ash','Spell ailment chance',.12,0,1,.01,'','Chance a realm Bolt or Nova leaves its ailment, at rank 1.'],
 ['ail.rank','combat','ash','Ailment chance per rank',.06,0,.3,.01,'','Added for each realm rank above 1.'],
 ['charm.s','combat','ash','Charmed lasts',3,.5,15,.5,'s','Time you can\'t attack the creature that charmed you.'],
 ['rust.s','combat','ash','Rusted lasts',8,1,60,1,'s',''],
 ['rust.arm','combat','ash','Rusted armour loss',.25,0,1,.05,'',''],
 ['dis.s','combat','ash','Diseased lasts',60,5,600,5,'s',''],
 ['dis.mhp','combat','ash','Diseased max Health loss',.15,0,.8,.01,'',''],
 ['dis.spread','combat','ash','Disease spread chance',.1,0,1,.01,'/s','Chance a second to catch it from a sick party member nearby.'],
 ['dis.range','combat','ash','Disease spread range',3,1,15,.5,'m',''],
 ['box.slow','inv','ash','Rootchest slowdown when full',1.2,0,4,.1,'×','A Rootchest walks this much slower when completely full (half as much when half full).'],
 ['inv.stack','inv','ash','Full stack',100,5,500,5,'Units','Units in a full stack; a stack\'s border fills to this.'],
 ['inv.tmin','inv','ash','Inventory task bar (shortest)',1000,0,5000,100,'ms','Sorting, Arranging Bag and Taking Stock show for at least this long.'],
 ['inv.tmax','inv','ash','Inventory task bar (longest)',2000,0,10000,100,'ms',''],
 ['giant.space','world','ash','Ash Giant slot spacing',46,10,200,1,'tiles','Distance between possible Giants along a Branch. Everyone in a session must match; new areas only.'],
 ['giant.chance','world','ash','Ash Giant chance per slot',.34,0,1,.01,'','Everyone in a session must match; new areas only.'],
 ['giant.rmin','world','ash','Ash Giant radius (smallest)',2,1,8,.5,'tiles','Everyone in a session must match; new areas only.'],
 ['giant.rmax','world','ash','Ash Giant radius (largest)',4,1,10,.5,'tiles','Everyone in a session must match; new areas only.'],
 ['seam.dens','world','ash','Seamglow density',.12,0,.3,.005,'','Share of Trunk tunnel floor beside the wood that grows Seamglow. New areas only.'],
 ['creak.chance','audio','ash','Giant creak chance',0,0,1,.05,'','Chance a Giant creaks in each 9 s slot.'],
 ['creak.range','audio','ash','Giant creak range',4,4,60,1,'tiles','How far away a creak can be heard.'],
];
const T=SC.Tune={CATS,DEFS:D,byKey:{},vals:{}};
for(const d of D)T.byKey[d[0]]={key:d[0],cat:d[1],group:d[2],label:d[3],def:d[4],min:d[5],max:d[6],step:d[7],unit:d[8],desc:d[9]};
try{const s=JSON.parse(localStorage.getItem(LS)||'{}');for(const k in s)if(T.byKey[k]&&typeof s[k]==='number'&&isFinite(s[k]))T.vals[k]=s[k]}catch(e){}
// 0.25.0: tree and rock size starts at 0.75 for everyone once (an older saved value is dropped)
try{if(!localStorage.getItem('mash.nat075')){if(T.vals['nat.scale']!=null&&T.vals['nat.scale']<.75)delete T.vals['nat.scale'];localStorage.setItem('mash.nat075','1');localStorage.setItem(LS,JSON.stringify(T.vals))}}catch(e){}
SC.T=k=>{const v=T.vals[k];return v!=null?v:(T.byKey[k]?T.byKey[k].def:undefined)};
const hooks=[];T.onChange=f=>{hooks.push(f);try{f()}catch(e){}};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(T.vals))}catch(e){}};
T.set=function(k,v){const d=T.byKey[k];if(!d)return;v=Math.min(d.max,Math.max(d.min,+v));if(!isFinite(v))return;if(Math.abs(v-d.def)<1e-9)delete T.vals[k];else T.vals[k]=v;save();for(const f of hooks)try{f(k)}catch(e){}};
T.reset=function(k){if(k)delete T.vals[k];else T.vals={};save();for(const f of hooks)try{f(k)}catch(e){}};
T.changed=()=>D.filter(d=>T.vals[d[0]]!=null).map(d=>T.byKey[d[0]]);
// the report for the next version
T.report=function(){const ver=(([...document.scripts].map(s=>s.src).join(' ').match(/[?]v=([\d.]+)/)||[])[1]||'');const lines=[`mAsh v${ver} — tuning report (${new Date().toISOString().slice(0,10)})`,''];
 const ch=T.changed();const fmt=(d,v)=>`${+v.toFixed(4)}${d.unit?' '+d.unit:''}`;
 for(const [grp,title] of [['ash','Ash design (candidate GDD defaults)'],['engine','WebGL engine (mAsh only)']]){const L=ch.filter(d=>d.group===grp);lines.push(`## ${title}`);
  if(!L.length)lines.push('- no changes');for(const d of L){const cat=CATS.find(c=>c[0]===d.cat)[1];lines.push(`- ${cat} › ${d.label} (${d.key}): ${fmt(d,d.def)} → ${fmt(d,SC.T(d.key))}`)}lines.push('')}
 const U=SC.UI;if(U&&U.S&&U.DEF){const fd=[];for(const k in U.DEF.feat||{})if(!!U.S.feat[k]!==!!U.DEF.feat[k])fd.push(`- ${k}: ${U.DEF.feat[k]?'on':'off'} → ${U.S.feat[k]?'on':'off'}`);if(fd.length){lines.push('## Feature switches changed from default');lines.push(...fd);lines.push('')}}
 lines.push(`${ch.length} value${ch.length===1?'':'s'} changed of ${D.length}.`);return lines.join('\n')};
})();
