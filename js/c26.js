// mAsh 0.26.2 — GDD decisions of 23 Dec 2026 brought into mAsh:
// - Cold and heat ladders (0.26.3, GDD 25 Dec 2026): see below. Earlier: Cold after 2 minutes, Freezing after 5 more.
//   Cold halves Stamina regeneration; Freezing costs 5 Health every 5 seconds and
//   faints you at the last (a Shadow, as with thirst). Warmth: a fire within 3 tiles, a tent, a building. Warming up by a
//   fire for 5 s: after Cold, Thawed (+25% Stamina regeneration, no Cold for 10 minutes); after Freezing, Steam-born
//   (+50% Health and Stamina regeneration, no Cold for 20 minutes).
// - The first Nisse is found trapped in a Trunk tunnel and freed with the first tool (Prospero freeing Ariel), then
//   carries the first-hours hints, which can be reread and switched off (Traditions, H).
// - After a Renew the body is marked on the HUD with a line of what it still holds.
// - A player whose bound place is gone respawns at the nearest start point.
// - Nisse work until hungry, then forage a while; a Nisse set to Forage feeds itself and the hungry Nisse near it.
//   Active Nisse have no cap by level: hunger limits them (mAsh allows 12).
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI,T=SC.T26;const G=()=>SC.G;
const C=SC.C26={};const now=()=>Date.now();
// ---------- cold and heat ladders (GDD 25 Dec 2026, replacing the 23 Dec timings) ----------
// Cold: in a Frost place, Cooling at once (lasts 5 s after you leave); after 30 s, Cold (lasts 30 s after you leave) and
// Freezing; after 30 s more, Frozen; after 30 s Frozen you faint, and a body fainted from cold dies after 3 minutes
// unless warmed. Heat mirrors it: Warming, then Hot and Burning, then Burned. Being wet speeds the cold ladder and
// slows the heat ladder. Freezing, Burning and Thirsty each cost 2% of max Health every 5 s, and add together.
Object.assign(SC.AILMENTS,{cooling:{n:'Cooling',s:0,img:'s_ice_shards',g:'❄',col:'#b8d4f0'},cold:{n:'Cold',s:0,img:'s_ice_shards',g:'🥶',col:'#9cc4f0'},freezing:{n:'Freezing',s:0,img:'s_ice_nova',g:'❄',col:'#c8e4ff'},frozen:{n:'Frozen',s:0,img:'s_ice_nova',g:'🧊',col:'#e0f0ff'},
 warming:{n:'Warming',s:0,img:'s_fire',g:'☀',col:'#f0c890'},hot:{n:'Hot',s:0,img:'s_fire',g:'🥵',col:'#f0a060'},hburn:{n:'Burning (heat)',s:0,img:'s_fire',g:'🔥',col:'#ff8040'},burned:{n:'Burned',s:0,img:'s_fire',g:'🔥',col:'#ff6030'},
 thawed:{n:'Thawed',s:0,img:'s_fire',g:'♨',col:'#f0b070'},steamborn:{n:'Steam-born',s:0,img:'s_fire',g:'♨',col:'#ffc890'}});
const has=(m,k)=>SC.ailHas(m,k);
function setAil(m,k,ms){m.ails=(m.ails||[]).filter(a=>a.k!==k);if(ms>0)m.ails.push({k,until:now()+ms,src:'c26'})}
function warmAt(m){const g=G();if(g.inside)return true;for(const po of g.world.nearbyPois(m.x,m.y,3))if(po.k==='fire'||po.k==='tent')return true;return false}
C.place=function(x,y){const g=G(),W=g.world;const B=SC.BIOMES[W.biome(x,y)]||{};const dep=SC.D26?SC.D26.depth(x):0;
 const hot=!dep&&(B.el===3||/desert|badland|dune|ash ?waste/i.test(B.name||''));
 const frost=dep>=4||(!dep&&(B.el===5||(SC.W26&&SC.W26.wintry(x,y))));return frost?'frost':hot?'hot':''};
const LAD={frost:['cooling','cold','freezing','frozen','cold'],hot:['warming','hot','hburn','burned','heat']};
let lad={frost:0,hot:0},out={frost:0,hot:0},warmT=0,lastT=0,drainT=0;
C.state=()=>({t:lad,out});
C.tick=function(){const g=G();if(!g||!g.inGame||!g.me||!g.world||(SC.S26&&SC.S26.on()))return;const m=g.me;const t=now();const dt=lastT?Math.min(1000,t-lastT):250;lastT=t;
 const pl=C.place(m.x,m.y);const warm=warmAt(m);const wet=has(m,'soaked')||g.world.tile(m.x,m.y)===SC.TK.WATER;const immune=has(m,'thawed')||has(m,'steamborn');
 const rag=SC.W26?1+SC.W26.ragnarok()*.5:1;
 for(const kind of ['frost','hot']){const [a,b,c,d,why]=LAD[kind];const inIt=pl===kind&&!(kind==='frost'&&(warm||immune))&&!(kind==='hot'&&g.world.tile(m.x,m.y)===SC.TK.WATER);
  if(inIt){out[kind]=0;lad[kind]+=dt*(kind==='frost'?(wet?1.5:1)*rag:(wet?.5:1))}
  else if(lad[kind]>0){out[kind]+=dt;if(out[kind]>=(lad[kind]>=30000?30000:5000)){lad[kind]=0;out[kind]=0}}
  const v=lad[kind],keep=864e5;
  setAil(m,a,v>0&&v<30000?keep:0);setAil(m,b,v>=30000?keep:0);setAil(m,c,v>=30000&&v<60000?keep:0);setAil(m,d,v>=60000?keep:0);
  if(v>=30000&&!C['_n'+kind]){C['_n'+kind]=1;UI.log(kind==='frost'?'You are Cold, and Freezing: 2% of your Health every 5 seconds. Stamina comes back at half speed. Find a fire.':'You are Hot, and Burning: 2% of your Health every 5 seconds. Find water or shade.','bad');if(kind==='frost')C.hint('cold')}
  if(v===0)C['_n'+kind]=0;
  if(v>=90000){lad[kind]=0;for(const k of [a,b,c,d])setAil(m,k,0);SC.S26&&SC.S26.down('faint',why)}}
 // drains: Freezing (and Frozen), Burning (and Burned) and Thirsty each cost 2% of max Health every 5 s
 if(t-drainT>=5000){drainT=t;let n=0;if(has(m,'freezing')||has(m,'frozen'))n++;if(has(m,'hburn')||has(m,'burned'))n++;
  if(n){const dmg=Math.max(1,Math.round(m.mhp*.02))*n;if(m.hp-dmg<=0){m.hp=1}else m.hp-=dmg}}
 // warming up by a fire
 if(warm&&lad.frost>0){warmT+=dt;if(warmT>=5000){const fz=lad.frost>=30000;lad.frost=0;for(const k of LAD.frost.slice(0,4))setAil(m,k,0);warmT=0;setAil(m,fz?'steamborn':'thawed',fz?12e5:6e5);UI.log(fz?'The heat soaks into you: Steam-born. Health and Stamina return faster, and the cold can\'t touch you for 20 minutes.':'You thaw by the fire: Thawed. Stamina returns faster, and the cold can\'t touch you for 10 minutes.','good')}}else warmT=0;
 if(has(m,'steamborn')&&t%5000<260)m.hp=Math.min(m.mhp,m.hp+Math.max(1,Math.round(m.mhp*.01)))};
setInterval(()=>{try{C.tick()}catch(e){}},250);
SC.staRegenK=m=>(has(m,'cold')||has(m,'freezing')||has(m,'frozen')?.5:1)*(has(m,'steamborn')?1.5:has(m,'thawed')?1.25:1);
// ---------- the first Nisse, trapped in a Trunk tunnel ----------
let snareAt=null,snareKey='';
// 0.30.15: a new character wakes beside one of the four start points round the Trunk, picked from the world and the
// character's name so it stays the same each time (asked 26 Dec 2026)
C.wake=function(W,name){const L=SC.T26&&SC.T26.world&&SC.T26.world(W);const st=L&&L.starts;if(!st||!st.length)return null;
 const s=st[(SC.hseed(W.seed,'wake',String(name||''))>>>0)%st.length];const ok=(x,y)=>{try{const t=W.tile(x,y);return !W.solid(x,y)&&t!==SC.TK.WATER&&t!==SC.TK.DEEP&&!SC.inTrunk(x,y)&&!W.poi(x,y)}catch(e){return false}};
 for(let r=2;r<=16;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=s.x+dx,y=s.y+Math.abs(dy)*(dy<0?-1:1)+0;if(y<s.y&&r<4)continue;if(ok(x,y))return [x,y,s.n]}
 return [s.x,s.y+2,s.n]};
C.snare=function(){const g=G();if(!g||!g.world)return null;const W=g.world;const k=String(W.seed)+'|'+(g.name||'');if(snareKey===k)return snareAt;snareAt=null;const S=C.wake(W,g.name)||W.spawn;if(!S)return null;
 // 0.30.6 (asked 26 Dec 2026, a placeholder for the GDD's Trunk tunnel and first tool): the Nisse is trapped in a tree close to where you wake
 for(let r=2;r<=24&&!snareAt;r++)for(let dy=-r;dy<=r&&!snareAt;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=S[0]+dx,y=S[1]+dy;if(W.tile(x,y)===SC.TK.TREE&&!W.tentAt(x,y)){snareAt=[x,y];break}}
 if(snareAt){snareKey=k;return snareAt}
 const R=SC.rng(SC.hseed(W.seed,'snare'));const a0=R()*Math.PI*2;
 for(let r=10;r<=120&&!snareAt;r+=2)for(let k2=0;k2<24;k2++){const a=a0+k2*Math.PI/12;const x=Math.round(S[0]+Math.cos(a)*r),y=Math.round(S[1]+Math.sin(a)*r);
  if(SC.inTrunk(x,y)&&!W.solid(x,y)&&!W.poi(x,y)&&W.tile(x,y)!==SC.TK.WATER){snareAt=[x,y];break}}
 if(!snareAt)snareAt=[S[0]+5,S[1]-3];snareKey=k;return snareAt};
C.tryFree=function(x,y){const ex=T.ext();if(!ex||ex.chip)return false;const sn=C.snare();if(!sn||sn[0]!==x||sn[1]!==y)return false;SC.T26u.use({k:'snare'});return true};
C.tool=function(){const m=G().me;return !!(m.eq.weapon||m.inv.some(it=>it&&(it.b==='misc.torch'||it.b.startsWith('w.'))))};
addEventListener('keydown',e=>{if(e.key!==' ')return;const g=G();if(!g||!g.inGame||g.inside||(SC.S26&&SC.S26.on()))return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
 const ex=T.ext();if(!ex||ex.chip)return;const sn=C.snare();if(!sn)return;const m=g.me;if(Math.max(Math.abs(m.x-sn[0]),Math.abs(m.y-sn[1]))>1)return;e.preventDefault();e.stopImmediatePropagation();
 SC.T26u.use({k:'snare'});C.hint('freed')},true);
setInterval(()=>{try{const g=G(),ex=T.ext();if(!g||!g.inGame||!ex||ex.chip)return;const sn=C.snare();if(!sn)return;const m=g.me;const d=Math.max(Math.abs(m.x-sn[0]),Math.abs(m.y-sn[1]));
 if(d<=2&&!C._near){C._near=1;UI.log('A small figure is caught in the roots of this tree, bound with old cord. Click the tree (or Space) to free it.')}else if(d>2)C._near=0;
 if(d>2&&d<=14&&(!C._scr||Date.now()-C._scr>4000)){C._scr=Date.now();SC.sfx&&SC.sfx('dig',{vol:Math.max(.05,.3*(1-d/14)),gap:3000});if(!C._heard){C._heard=1;UI.log('Something is scratching inside a tree nearby.')}}}catch(e){}},500);
// ---------- first-hours hints, carried by the first Nisse ----------
const HINTS={freed:'Oh. You\'re not stuck. I was.',water:'That pool\'s the only clean water this close in. The ash dries a throat fast. Hold F in it to drink.',
 fire:'Folk who sit here tend to come back here. Rest by a fire, and at a bench you can bind yourself (hold R).',scraps:'Those scraps smell like supper to me. Bark and twigs, feed them to a Nisse and it\'ll work all the harder.',
 dial:'Nothing\'s wasted. If a shape won\'t come right on the dial, the leavings are mine now.',snow:'It\'s colder past the bark. Fire helps. So does a coat.',
 back:'You came back. You always seem to.',ring6:'The stones out here talk, if you listen right. Each ring out is wilder than the last.',
 calgacus:'He\'s been dead a long while. He doesn\'t seem to mind. Talk to him; he knows the start points.',
 animal:'That one looks hungry. Feed it (E) often enough and it may follow you.',cold:'Brr! Find a fire before the cold gets into your bones.',
 cave:'A way down. Below, every stratum has a spring and a repair station, and things that don\'t like light.',member:'People of a tradition. Talk with Space. Trade, gifts and work raise your standing with them.',
 way:'A waypost. Rest, drink, mend your gear, and ride on to other wayposts you\'ve reached.',hole:'Hear that gnawing? Little ore-eaters. The ore\'s below; send me down and I\'ll fetch some.',
 branch:'A Branch! Walk along it and you\'ll fly. They run out to the far rings.',pole:'A Grave Pole. Someone fell here; the runes tell who, and how.',
 fungus:'Careful with caps. A third of them heal, a third feed you, and a third will make you very sorry.',night:'Night. Stay near light; the dark brings out the Mares.',
 craft:'Hold one thing over another in your bag to make simple things: smelt ore with wood, dye with flowers, set a gem. Shapes are made on the Crafting dial (K).'};
C.HINTS=HINTS;
C.hint=function(k){const ex=T.ext();if(!ex||!ex.chip||ex.hintsOff)return;ex.hints=ex.hints||{};if(ex.hints[k])return;ex.hints[k]=Date.now();const m=G().me;const i=(m.pets||[]).findIndex(p=>SC.isNisse(p.def));const nm=i>=0?(m.pets[i].pn||'Your Nisse'):'Your Nisse';UI.log(`${nm}: "${HINTS[k]}"`,'good')};
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!g.me||(SC.S26&&SC.S26.on()))return;const m=g.me,W=g.world;if(W.tile(m.x,m.y)===SC.TK.WATER||W.tile(m.x+1,m.y)===SC.TK.WATER)C.hint('water');
 for(const po of W.nearbyPois(m.x,m.y,4)){if(po.k==='fire')C.hint('fire');else if(po.k==='cave'||po.k==='stair')C.hint('cave');else if(po.tm&&po.tm.role==='cpl')C.hint('calgacus');else if(po.tm)C.hint('member');else if(po.k==='way')C.hint('way');else if(po.k==='hole')C.hint('hole')}
 if(W.tile(m.x,m.y)===SC.TK.PATH&&SC.dist(m.x,m.y)>SC.RING.R[5])C.hint('branch');if(SC.dist(m.x,m.y)>SC.RING.R[5]+3)C.hint('snow');if(SC.ringAt(m.x,m.y)>=6&&SC.dist(m.x,m.y)>SC.RING.R[6]-1)C.hint('ring6');
 if(m.inv.some(it=>it&&(it.b==='mat.bark'||it.b==='mat.twig')))C.hint('scraps');if(SC.F26&&m.inv.some(it=>it&&SC.F26.isFungus(it)))C.hint('fungus');
 if(SC.S26&&SC.S26.poles&&SC.S26.poles().some(p=>Math.hypot(p.x-m.x,p.y-m.y)<5))C.hint('pole');if(SC.game.dayK&&SC.game.dayK()<.25&&!(SC.D26&&SC.D26.under()))C.hint('night');
 if(SC.UI.FS&&SC.UI.FS.cur==='craft')C.hint('dial');{const sh=!!(SC.S26&&SC.S26.on());if(C._sh&&!sh)C.hint('back');C._sh=sh}
 for(const e of (g.mons||new Map()).values())if(!e.owner&&Math.max(Math.abs(e.tx-m.x),Math.abs(e.ty-m.y))<=4){const D=SC.monDef(e.def)||{};if(!SC.isHumanoidShape(D.s)){C.hint('animal');break}}}catch(e){}},1000);
// ---------- after a Renew: the body on the HUD; respawning at the nearest start point ----------
setInterval(()=>{try{const ex=T.ext();const q=document.getElementById('q22q');if(!ex||!q)return;let el=q.querySelector('.c26body');const b=ex.bodyMark;const m=G().me;
 if(b&&(Math.max(Math.abs(m.x-b[0]),Math.abs(m.y-b[1]))<=3||Date.now()-b[2]>36e5)){ex.bodyMark=null}
 if(!ex.bodyMark){if(el)el.remove();return}if(!el){el=document.createElement('div');el.className='t26q c26body';q.prepend(el)}
 const d=Math.round(Math.hypot(b[0]-m.x,b[1]-m.y));const a=Math.atan2(b[1]-m.y,b[0]-m.x);const dir=['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(a/(Math.PI/4))%8)+8)%8];
 el.textContent=`Your body: ${d} m ${dir} · holds nothing (mAsh keeps your bag with you)`}catch(e){}},1000);
// nearest start point when nothing is bound
C.nearestStart=function(x,y){const L=T.world();if(!L)return null;let best=null,bd=1e18;for(const s of L.starts){const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s}}return best};
// ---------- Nisse hunger and foraging (host) ----------
const H=SC.Host.prototype;
{const o=H.nisseStep;H.nisseStep=function(m,ow){const N=m.ns=m.ns||{st:'idle',skip:new Map()};const t=this.time;const cmd=m.ncmd||'work';
 if(cmd==='forage'){if(!N.fed||t-N.fed>30000){N.fed=t;for(const o2 of this.mons.values())if(o2!==m&&o2.owner===m.owner&&SC.isNisse(o2.def)&&o2.ns&&Math.max(Math.abs(o2.x-m.x),Math.abs(o2.y-m.y))<=15){o2.ns.loads=0;if(o2.ns.st==='forage')o2.ns.st='idle'}}
  N.st='idle';N.load=null;const a=(t/4000+m.id)%(Math.PI*2);return this.petWalk(m,ow.x+Math.round(Math.cos(a)*4),ow.y+Math.round(Math.sin(a)*4),ow)}
 if(N.st==='forage'){if(t>=N.until){N.st='idle';N.loads=0;this.fx(m.x,m.y,'fed',3)}else{const a=(t/3000+m.id)%(Math.PI*2);return this.petWalk(m,m.x+Math.round(Math.cos(a)*2),m.y+Math.round(Math.sin(a)*2),ow)}return}
 const was=N.st;const r=o.call(this,m,ow);
 if(was==='haul'&&N.st==='idle'){N.loads=(N.loads|0)+1;if(N.loads>=6){N.st='forage';N.until=t+30000;this.send(ow.id,{msg:`${m.pname||'Your Nisse'} is hungry and goes foraging for a while.`})}}
 return r}}
{const o=H.req;H.req=function(p,a){if(a[1]==='nisscmd'&&a[3]==='forage'){for(const m of this.mons.values())if(m.owner===p.id&&SC.isNisse(m.def)&&(!a[2]||m.pname===String(a[2])))m.ncmd='forage';return}return o.call(this,p,a)}}
if(SC.P)SC.P.MAXNISSE=Infinity;   // 0.30.18: no Nisse cap; hunger limits them (GDD 23 Dec 2026)
})();
