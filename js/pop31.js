// mAsh 0.30.19 — population cycles (Ash v0.31.0; GDD Ecology): each species has a seeded population cycle per region,
// predators lagging their prey by a quarter cycle; overhunting is a delta that relaxes back toward the cycle over about a day.
// The host checks it before a creature spawn point refills: when a species is low there, fewer of its spawn points refill.
(function(){
'use strict';
const SC=globalThis.SC;const P=SC.Pop31={};const DAY=864e5,REG=96;  // a region is 96 × 96 tiles
const u=(...a)=>(SC.hseed(...a)>>>0)/4294967296;
const PRED=/wolf|bear|lynx|drake|dragon|wyrm|serpent|troll|stalker|hound|raven|eagle|owl|cat|fang/i;
P.isPred=def=>{const D=SC.monDef&&SC.monDef(def);return !!(D&&(PRED.test(D.n)||(D.atk|0)>=9))};
const kills=new Map();   // region|species → {n, t}
P.region=(x,y)=>Math.floor(x/REG)+':'+Math.floor(y/REG);
// 0.35 … 1.35 around 0.85; the cycle runs 6–14 real days, from the seed; prey of a region share its phase, predators trail by a quarter
P.k=function(seed,def,x,y,t){t=t||Date.now();const rg=P.region(x,y);if(!SC.T('pop.on'))return 1;
 const per=(6+8*u(seed,'popP',rg,def))*DAY*SC.T('pop.period');const base=u(seed,'popR',rg),jit=(u(seed,'popJ',rg,def)-.5)*.12;
 const ph=base+jit-(P.isPred(def)?.25:0);let k=.85+.5*SC.T('pop.swing')*Math.sin(2*Math.PI*(t/per+ph));
 const h=kills.get(rg+'|'+def);if(h){const d=h.n*.08*Math.exp(-(t-h.t)/DAY);k-=d;if(d<.01)kills.delete(rg+'|'+def)}
 return Math.max(.1,Math.min(1.35,k))};
P.trend=function(seed,def,x,y){const t=Date.now(),a=P.k(seed,def,x,y,t),b=P.k(seed,def,x,y,t+DAY/2);return a>1.1?'plentiful':a<.55?'scarce':b>a+.01?'rising':b<a-.01?'falling':'steady'};
P.killed=function(def,x,y){const key=P.region(x,y)+'|'+def;const h=kills.get(key);const t=Date.now();if(h){h.n=h.n*Math.exp(-(t-h.t)/DAY)+1;h.t=t}else kills.set(key,{n:1,t})};
// the host: gate spawn refills, count kills
const hook=()=>{const H=SC.Host&&SC.Host.prototype;if(!H||H._pop31)return!!(H&&H._pop31);H._pop31=1;
 const oK=H.kill;H.kill=function(m,p){try{if(m&&!m.owner&&!m.custom&&m.def>=0)P.killed(m.def,m.x,m.y)}catch(e){}return oK.apply(this,arguments)};
 // spawn points: a refill only happens when this hour's draw for the point falls under the species' level here
 const oA=H.activeChunks;H.activeChunks=function(){const act=oA.apply(this,arguments);if(!SC.T('pop.on'))return act;const w=this.w,self=this;const hr=Math.floor(Date.now()/36e5);
  for(const k of act){const [cx,cy]=k.split(':').map(Number);const c=w.chunk(cx,cy);for(const s of c.spawns){if(self.spawned.has(s.key)||SC.isNisse(s.mon))continue;
   const kk=P.k(w.seed,s.mon,s.x,s.y);if(u(w.seed,'popG',s.key,hr)>=kk/1.35)self.killed.set(s.key,self.time)}}return act};
 return true};
if(!hook()){const t=setInterval(()=>{if(hook())clearInterval(t)},300)}
// console: pop shows the species round you and where their cycles stand
const reg=()=>{const C=SC.Console;if(!C||!C.cmds)return false;C.cmds.pop=()=>{const g=SC.G;if(!g||!g.world)return;const m=g.me,seen=new Set();
 for(const e of g.mons.values()){if(e.owner||seen.has(e.def))continue;seen.add(e.def);const D=SC.monDef(e.def);if(!D)continue;C.print(`${D.n}${P.isPred(e.def)?' (predator)':''}: ${Math.round(P.k(g.world.seed,e.def,m.x,m.y)*100)}% · ${P.trend(g.world.seed,e.def,m.x,m.y)}`)}
 if(!seen.size)C.print('No creatures nearby to read.')};return true};
if(!reg()){const t=setInterval(()=>{if(reg())clearInterval(t)},500)}
})();
