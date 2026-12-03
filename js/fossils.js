// mAsh — fossils (0.11): bones from Ash's creatures, dug up and found in the world, assembled into skeletons in the Crafting window
// and brought back with Heartsap and your own health: 10 health raises a skeletal undead version, 40 brings it back in its living form.
(function(){
'use strict';
const SC=globalThis.SC;
const F=SC.Fossil={};
F.BONES=[['radius','Radius & Ulna'],['humerus','Humerus'],['femur','Femur'],['lfoot','Left Foot'],['rfoot','Right Foot'],['lclaw','Left Claw'],['rclaw','Right Claw'],
 ['pelvis','Pelvis'],['spine','Spine & Scapula'],['head','Head'],['wings','Wings'],['tail','Tail']];
F.BN=Object.fromEntries(F.BONES);
F.SIZES=['Small','Medium','Large'];
F.CONDS=['Near Perfect','Lightly Weathered','Moderately Weathered','Heavily Weathered','Damaged'];
F.CONDHP=[1,.85,.7,.55,.4];            // condition sets hit points
F.SIZESPD=[1.25,1,.8];                 // size sets speed (lower = faster steps): small bones make a slow, small creature
// which bones each body plan needs, and which plans can share bones ("similar creatures")
const BEAST=['head','spine','pelvis','humerus','radius','femur','lfoot','rfoot','tail'];
F.PLAN={quad:BEAST,lizard:BEAST.concat(['lclaw','rclaw']),pangolin:BEAST.concat(['lclaw','rclaw']),wolper:BEAST,bunyip:BEAST.concat(['lclaw','rclaw']),
 hum:['head','spine','pelvis','humerus','radius','femur','lfoot','rfoot','lclaw','rclaw'],ape:['head','spine','pelvis','humerus','radius','femur','lfoot','rfoot','lclaw','rclaw'],
 yeti:['head','spine','pelvis','humerus','radius','femur','lfoot','rfoot','lclaw','rclaw'],kappa:['head','spine','pelvis','humerus','radius','femur','lfoot','rfoot','lclaw','rclaw'],
 mermaid:['head','spine','humerus','radius','lclaw','rclaw','tail'],
 bird:['head','spine','pelvis','wings','femur','lfoot','rfoot','tail'],bat:['head','spine','pelvis','wings','femur','lfoot','rfoot'],
 serpent:['head','spine','tail'],lakeserp:['head','spine','tail']};
F.FAMILY={quad:'beast',lizard:'beast',pangolin:'beast',wolper:'beast',bunyip:'beast',hum:'biped',ape:'biped',yeti:'biped',kappa:'biped',mermaid:'biped',bird:'winged',bat:'winged',serpent:'serpent',lakeserp:'serpent'};
const fossilizable=def=>{const D=SC.monDef(def);return !!(D&&def<1000&&F.PLAN[D.s]&&!D.nisse&&!/Mare|Vætt|Shadow/i.test(D.n))};
F.ok=fossilizable;
// items: one base per bone; each find carries its creature, tier, size and condition in it.x
for(const [k,n] of F.BONES)SC.ITEMS['fos.'+k]={id:'fos.'+k,name:'Fossil '+n,cat:'fossil',icon:'fossil',col:['#d8ccb0','#8a7a62'],stack:false,val:12,bone:k,idSk:'study',idLvl:1,
 desc:'A fossil bone from one of Ash\'s creatures. Assemble a skeleton in the Crafting window (K → Fossils), then bring it back with Heartsap and your own health. Study tells you more about it.'};
// a random find at a place
F.roll=function(R,x,y,bi,bone){let pool=SC.monstersFor(bi).filter(fossilizable);if(!pool.length)pool=SC.MONSTERS.map((_,i)=>i).filter(fossilizable);
 let def=SC.pick(R,pool);let plan=F.PLAN[SC.monDef(def).s];if(bone&&!plan.includes(bone)){const p2=pool.filter(d=>F.PLAN[SC.monDef(d).s].includes(bone));if(p2.length){def=SC.pick(R,p2);plan=F.PLAN[SC.monDef(def).s]}else bone=null}
 bone=bone||SC.pick(R,plan);const u=R(),v=R();
 const sz=u<.5?0:u<.85?1:2,cd=v<.08?0:v<.28?1:v<.6?2:v<.85?3:4;
 return SC.mkItem('fos.'+bone,{q:Math.round((4-cd)*24),r:cd===0?2:cd===1?1:0,x:{fo:1,c:def,t:SC.tierAt(x,y,R),sz,cd}})};
// what the player can tell: Study 1 the bone, 3 its size and condition, 5 the creature and tier
F.know=sk=>SC.skLv((sk||[])[3]|0);
F.name=function(it,sk){const x=it.x||{},L=F.know(sk);const bn=F.BN[SC.ITEMS[it.b].bone]||'bone';
 if(L<3)return 'Fossil '+bn;let s=`${F.SIZES[x.sz|0]} ${bn}, ${F.CONDS[x.cd|0]}`;if(L>=5){const D=SC.monDef(x.c);if(D)s+=` · ${D.n} (${SC.TIERS[x.t|0]})`}return s};
F.rows=function(it,R,sk){const x=it.x||{},L=F.know(sk);R('Bone',F.BN[SC.ITEMS[it.b].bone]);R('Size',L>=3?F.SIZES[x.sz|0]:'? (Study 3)');R('Condition',L>=3?F.CONDS[x.cd|0]:'? (Study 3)');
 const D=SC.monDef(x.c);R('Creature',L>=5&&D?D.n:'? (Study 5)');R('Tier',L>=5?SC.TIERS[x.t|0]:'? (Study 5)');if(L>=5&&D)R('Fits',`${D.n} and similar ${F.FAMILY[D.s]==='beast'?'beasts':F.FAMILY[D.s]==='biped'?'two-legged creatures':F.FAMILY[D.s]==='winged'?'winged creatures':'serpents'}`)};
// stats: name by what you know
const st=SC.stats;SC.stats=function(it){const s=st(it);const B=SC.ITEMS[it.b];if(B&&B.cat==='fossil'&&it.x){const sk=SC.G&&SC.G.me?SC.G.me.sk:[0,0,0,3];s.name=F.name(it,sk);s.val=Math.round(12*(1+(it.x.sz|0)*.6)*(1+(4-(it.x.cd|0))*.3)*Math.pow(1.25,(it.x.t|0)-9))}return s};
// ---------- skeletons ----------
// slots: {bone: item}. target: a creature def. → {ok, missing, tier, lvl, hp, spd, plan}
F.plan=def=>{const D=SC.monDef(def);return D?F.PLAN[D.s]||null:null};
F.fits=(it,def)=>{const D=SC.monDef(def),S=it&&it.x&&SC.monDef(it.x.c);return !!(D&&S&&F.FAMILY[D.s]===F.FAMILY[S.s]&&(F.PLAN[D.s]||[]).includes(SC.ITEMS[it.b].bone))};
F.lvlForTier=t=>{for(let r=1;r<=SC.RING.N;r++)if(SC.Craft.tierForRing(r)>=t)return SC.levelOfU?SC.levelOfU(r-1):1+Math.floor((r<=1?0:SC.ringRadius(r-1))/45);return SC.MAXLVL};
F.assess=function(slots,def){const plan=F.plan(def);if(!plan)return {ok:false,missing:[],plan:[]};const used=plan.map(b=>slots[b]).filter(Boolean);
 const missing=plan.filter(b=>!slots[b]||!F.fits(slots[b],def));if(!used.length)return {ok:false,missing,plan};
 const avg=k=>used.reduce((a,it)=>a+(it.x[k]|0),0)/used.length;const tier=Math.round(avg('t'));
 return {ok:!missing.length,missing,plan,tier,lvl:F.lvlForTier(tier),hp:F.CONDHP[Math.round(avg('cd'))],spd:F.SIZESPD[Math.round(avg('sz'))],size:F.SIZES[Math.round(avg('sz'))],cond:F.CONDS[Math.round(avg('cd'))]}};
// the creature a set of bones points to: the Head's, else the most common
F.guess=function(slots){const its=Object.values(slots).filter(Boolean);if(!its.length)return null;if(slots.head)return slots.head.x.c;const n={};for(const it of its)n[it.x.c]=(n[it.x.c]||0)+1;return +Object.keys(n).sort((a,b)=>n[b]-n[a])[0]};
F.BONECOL=['#ece4d4','#8a8274'];
})();
