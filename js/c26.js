// mAsh 0.26.2 — GDD decisions of 23 Dec 2026 brought into mAsh:
// - Cold and Freezing: Cold after 2 minutes in a Frost-realm biome without warmth, Freezing after 5 more; being wet
//   (Soaked, or in water) halves both. Cold halves Stamina regeneration; Freezing costs 5 Health every 5 seconds and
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
// ---------- conditions ----------
Object.assign(SC.AILMENTS,{cold:{n:'Cold',s:0,img:'s_ice_shards',g:'🥶',col:'#9cc4f0'},freezing:{n:'Freezing',s:0,img:'s_ice_nova',g:'❄',col:'#c8e4ff'},
 thawed:{n:'Thawed',s:0,img:'s_fire',g:'♨',col:'#f0b070'},steamborn:{n:'Steam-born',s:0,img:'s_fire',g:'♨',col:'#ffc890'}});
const has=(m,k)=>SC.ailHas(m,k);
function setAil(m,k,ms){m.ails=(m.ails||[]).filter(a=>a.k!==k);if(ms>0)m.ails.push({k,until:now()+ms,src:'c26'})}
function warmAt(m){const g=G();if(g.inside)return true;for(const po of g.world.nearbyPois(m.x,m.y,3))if(po.k==='fire'||po.k==='tent')return true;return false}
let coldT=0,warmT=0,lastT=0,hurtT=0;
C.tick=function(){const g=G();if(!g||!g.inGame||!g.me||!g.world||(SC.S26&&SC.S26.on()))return;const m=g.me;const t=now();const dt=lastT?Math.min(1000,t-lastT):250;lastT=t;
 const B=SC.BIOMES[g.world.biome(m.x,m.y)]||{};const frost=B.el===5&&!(SC.D26&&SC.D26.under());const warm=warmAt(m);const wet=has(m,'soaked')||g.world.tile(m.x,m.y)===SC.TK.WATER;const immune=has(m,'thawed')||has(m,'steamborn');
 if(frost&&!warm&&!immune){coldT+=dt*(wet?2:1);if(coldT>=120000&&!has(m,'cold')&&!has(m,'freezing')){setAil(m,'cold',864e5);UI.log('You are Cold. Stamina comes back at half speed. Find a fire.','bad');C.hint('cold')}
  if(coldT>=420000&&!has(m,'freezing')){setAil(m,'cold',0);setAil(m,'freezing',864e5);UI.log('You are Freezing: 5 Health every 5 seconds until you warm up.','bad')}}
 else if(!frost)coldT=Math.max(0,coldT-dt*.5);
 if(coldT<=0&&!frost){if(has(m,'cold'))setAil(m,'cold',0)}
 if(has(m,'freezing')&&t-hurtT>=5000){hurtT=t;m.hp-=5;if(m.hp<=0){m.hp=0;setAil(m,'freezing',0);coldT=0;SC.S26&&SC.S26.down('faint','cold')}}
 // warming up by a fire
 if(warm&&(has(m,'cold')||has(m,'freezing'))){warmT+=dt;if(warmT>=5000){const fz=has(m,'freezing');setAil(m,'cold',0);setAil(m,'freezing',0);coldT=0;warmT=0;setAil(m,fz?'steamborn':'thawed',fz?12e5:6e5);UI.log(fz?'The heat soaks into you: Steam-born. Health and Stamina return faster, and the cold can\'t touch you for 20 minutes.':'You thaw by the fire: Thawed. Stamina returns faster, and the cold can\'t touch you for 10 minutes.','good')}}else warmT=0;
 if(has(m,'steamborn')&&t%5000<260)m.hp=Math.min(m.mhp,m.hp+Math.max(1,Math.round(m.mhp*.01)))};
setInterval(()=>{try{C.tick()}catch(e){}},250);
SC.staRegenK=m=>(has(m,'cold')||has(m,'freezing')?.5:1)*(has(m,'steamborn')?1.5:has(m,'thawed')?1.25:1);
// ---------- the first Nisse, trapped in a Trunk tunnel ----------
let snareAt=null,snareKey='';
C.snare=function(){const g=G();if(!g||!g.world)return null;const W=g.world;const k=String(W.seed);if(snareKey===k)return snareAt;const S=W.spawn;if(!S)return null;
 const R=SC.rng(SC.hseed(W.seed,'snare'));const a0=R()*Math.PI*2;
 for(let r=10;r<=120&&!snareAt;r+=2)for(let k2=0;k2<24;k2++){const a=a0+k2*Math.PI/12;const x=Math.round(S[0]+Math.cos(a)*r),y=Math.round(S[1]+Math.sin(a)*r);
  if(SC.inTrunk(x,y)&&!W.solid(x,y)&&!W.poi(x,y)&&W.tile(x,y)!==SC.TK.WATER){snareAt=[x,y];break}}
 if(!snareAt)snareAt=[S[0]+5,S[1]-3];snareKey=k;return snareAt};
C.tool=function(){const m=G().me;return !!(m.eq.weapon||m.inv.some(it=>it&&(it.b==='misc.torch'||it.b.startsWith('w.'))))};
addEventListener('keydown',e=>{if(e.key!==' ')return;const g=G();if(!g||!g.inGame||g.inside||(SC.S26&&SC.S26.on()))return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
 const ex=T.ext();if(!ex||ex.chip)return;const sn=C.snare();if(!sn)return;const m=g.me;if(Math.max(Math.abs(m.x-sn[0]),Math.abs(m.y-sn[1]))>1)return;e.preventDefault();e.stopImmediatePropagation();
 if(!C.tool()){UI.log('Roots and old cord bind a small figure to the tunnel wall. You need a tool to cut it free: a blade, or a torch to burn the cord.','bad');return}
 SC.T26u.use({k:'snare'});C.hint('freed')},true);
setInterval(()=>{try{const g=G(),ex=T.ext();if(!g||!g.inGame||!ex||ex.chip)return;const sn=C.snare();if(!sn)return;const m=g.me;const d=Math.max(Math.abs(m.x-sn[0]),Math.abs(m.y-sn[1]));
 if(d<=1&&!C._near){C._near=1;UI.log('A small figure is bound to the wall by roots and cord. Space to cut it free.')}else if(d>1)C._near=0}catch(e){}},500);
// ---------- first-hours hints, carried by the first Nisse ----------
const HINTS={freed:'Thank you, thank you! Stay close to the light, keeper. I will tell you what I know as we go.',water:'Water! Hold F in it to drink. Thirst sneaks up on travellers.',fire:'A fire. Rest by it to warm up. At a waypost bench you can bind yourself, so a Renew brings you back there.',
 animal:'That one looks hungry. R near it to feed it. Feed it often enough and it may follow you.',cold:'Brr! Find a fire before the cold gets into your bones.',cave:'A way down. Space to go into the dark. Below, every stratum has a spring and a repair station.',
 member:'People of a tradition. Talk with Space. Trade, gifts and work raise your standing with them.',way:'A waypost. Rest, drink, mend your gear, and ride to other wayposts you have reached.'};
C.hint=function(k){const ex=T.ext();if(!ex||!ex.chip||ex.hintsOff)return;ex.hints=ex.hints||{};if(ex.hints[k])return;ex.hints[k]=Date.now();const m=G().me;const i=(m.pets||[]).findIndex(p=>SC.isNisse(p.def));const nm=i>=0?(m.pets[i].pn||'Your Nisse'):'Your Nisse';UI.log(`${nm}: "${HINTS[k]}"`,'good')};
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!g.me||(SC.S26&&SC.S26.on()))return;const m=g.me,W=g.world;if(W.tile(m.x,m.y)===SC.TK.WATER||W.tile(m.x+1,m.y)===SC.TK.WATER)C.hint('water');
 for(const po of W.nearbyPois(m.x,m.y,4)){if(po.k==='fire')C.hint('fire');else if(po.k==='cave')C.hint('cave');else if(po.tm)C.hint('member');else if(po.k==='way')C.hint('way')}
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
if(SC.P)SC.P.MAXNISSE=12;
})();
