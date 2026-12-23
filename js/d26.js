// mAsh 0.26.1 — dungeon strata and Void Hollows (GDD Dungeons; mAsh 5 Dec 2026: strata are separate stacked levels).
// mAsh keeps every stratum in the same 2D world, far off to the east: stratum n of a place lies n × 100,000,000 tiles
// east of it, so a portal changes only the "depth" (Ash's Y) and keeps X and Z. Ring, level and distance are read from
// the place above, with deeper strata more dangerous. Creatures, fog, deltas, co-op and saves work as on the surface.
// - Entrances: at most one per dungeon cell (256×256 tiles), never on Branches, liquids, Void or Mist, rarer near the
//   centre; none inside the Trunk. Each stratum is a cavern in its cell (seeded noise, a carved way from the arrival
//   point to the way down), walled at the cell's edge so a body stays inside its cell.
// - Every stratum has a repair station by its arrival point and 1–3 springs; a spring wells up at the same place in
//   every deeper stratum. Depth: up to round(ring / 3), 1–9 (placeholder for the tier table).
// - Dungeon biomes: strata 1–2 echo the biome above, 3 is Rootdark, then the Svartalf Deeps; the last quarter descends
//   into ice (Frostmark, then Nifl) under a Frost parent, or fire (Surtsfell, then Muspel); the south-east quadrant turns
//   cold from stratum 3. Dark: no daylight below.
// - Void Hollows: stepping into the Void lands you in a Hollow (stratum 1 under that spot) instead of killing (mAsh).
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;
const D=SC.D26={};const U=D.U=1e8;const CELL=256;
D.depth=x=>Math.round(x/U);
D.sx=x=>x-D.depth(x)*U;
D.under=()=>{const g=G();return !!(g&&g.me&&!g.inside&&D.depth(g.me.x)>0)};
// distance, ring and level read the place above
{const o=SC.dist;SC.dist=(x,y)=>Math.abs(x)>U/2?o(D.sx(x),y):o(x,y)}
{const o=SC.levelAt;SC.levelAt=(x,y)=>{const n=D.depth(x);return n>0?o(D.sx(x),y)+n*3:o(x,y)}}
D.maxDepth=(sx,y)=>SC.clamp(Math.round(SC.ringAt(sx,y)/3),1,9);
const h=(...a)=>SC.hseed(...a);
// an entrance for this dungeon cell, if any
D.entrance=function(W,gx,gy){const r=SC.rng(h(W.seed,'dun',gx,gy));const x=gx*CELL+20+Math.floor(r()*(CELL-40)),y=gy*CELL+20+Math.floor(r()*(CELL-40));const ring=SC.ringAt(x,y);
 if(ring<6)return null;const p=Math.min(.45,.08+ring*.015);if(r()>p)return null;return {x,y,ring}};
// a stratum's arrival point and way down (local cell coordinates are shared by every depth)
D.downAt=function(W,gx,gy,n){const r=SC.rng(h(W.seed,'dun-down',gx,gy,n));return [gx*CELL+24+Math.floor(r()*(CELL-48)),gy*CELL+24+Math.floor(r()*(CELL-48))]};
D.arrival=function(W,gx,gy,n){if(n<=1){const e=D.entrance(W,gx,gy);return e?[e.x,e.y]:[gx*CELL+CELL/2,gy*CELL+CELL/2]}return D.downAt(W,gx,gy,n-1)};
D.springs=function(W,gx,gy,n){const r=SC.rng(h(W.seed,'dun-spr',gx,gy));const out=[];const k=1+Math.floor(r()*3);for(let i=0;i<k;i++){const from=1+Math.floor(r()*3);const p=[gx*CELL+30+Math.floor(r()*(CELL-60)),gy*CELL+30+Math.floor(r()*(CELL-60))];if(n>=from)out.push(p)}
 // every stratum has at least one spring
 if(!out.length){const r2=SC.rng(h(W.seed,'dun-spr1',gx,gy,n));out.push([gx*CELL+30+Math.floor(r2()*(CELL-60)),gy*CELL+30+Math.floor(r2()*(CELL-60))])}return out};
D.biome=function(W,sx,y,n){const max=D.maxDepth(sx,y);const top=W.biome(sx,y);const B=SC.BIOMES[top]||{};const cold=B.el===5;
 const descent=n>Math.floor(max*.75)&&max>=3;const se=sx>0&&y>0;
 if(descent){const deep=n>=max;return se?(deep?5:21):cold?(deep?20:4):(deep?5:21)}
 if(se&&n>=3)return 4;if(n<=2)return top;if(n===3)return 24;return 25};
// noise for the cavern
function vnoise(seed,x,y,s){const fx=Math.floor(x/s),fy=Math.floor(y/s),tx=x/s-fx,ty=y/s-fy;const a=SC.h2(fx,fy,seed),b=SC.h2(fx+1,fy,seed),c=SC.h2(fx,fy+1,seed),d=SC.h2(fx+1,fy+1,seed);
 const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);return (a+(b-a)*sx)+((c+(d-c)*sx)-(a+(b-a)*sx))*sy}
{const W=SC.World.prototype;const of=W.fillChunk;W.fillChunk=function(c){const CH=SC.CH;const x0=c.cx*CH,y0=c.cy*CH;const n=D.depth(x0+CH/2);if(n<=0)return of.call(this,c);
 const TK=SC.TK;const seed=(h(this.seed,'cave',n)>>>0)%1000003;const cache=new Map();
 const cellInfo=(gx,gy)=>{const k=gx+','+gy;let v=cache.get(k);if(!v){const a=D.arrival(this,gx,gy,n),dn=D.downAt(this,gx,gy,n),sp=D.springs(this,gx,gy,n);v={a,dn,sp,max:D.maxDepth(gx*CELL+CELL/2,gy*CELL+CELL/2)};cache.set(k,v)}return v};
 for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const x=x0+i,y=y0+j,sx=D.sx(x);const gx=Math.floor(sx/CELL),gy=Math.floor(y/CELL),lx=sx-gx*CELL,ly=y-gy*CELL;const I=cellInfo(gx,gy);
  let t=TK.ROCK;const edge=lx<3||ly<3||lx>=CELL-3||ly>=CELL-3;
  if(!edge){const v=vnoise(seed,sx,y,14)*.65+vnoise(seed^77,sx,y,5)*.35;if(v>.47)t=TK.G;
   if(n===1&&t!==TK.G&&this.tile(sx,y)===TK.VOID&&vnoise(seed^9,sx,y,6)>.3)t=TK.G;
   // carved ways: round rooms at the arrival point and the way down, joined by a winding passage
   const near=(p,r)=>(sx-p[0])*(sx-p[0])+(y-p[1])*(y-p[1])<=r*r;if(near(I.a,5)||(n<I.max&&near(I.dn,4)))t=TK.G;
   const ax=I.a[0],ay=I.a[1],bx=I.dn[0],by=I.dn[1];const mx=bx,my=ay+(vnoise(seed^5,gx,gy,1)-.5)*30;
   if((Math.abs(y-Math.round(ay+(my-ay)*SC.clamp((sx-Math.min(ax,mx))/Math.max(1,Math.abs(mx-ax)),0,1)))<=1&&sx>=Math.min(ax,mx)&&sx<=Math.max(ax,mx))||(Math.abs(sx-mx)<=1&&y>=Math.min(my,by)&&y<=Math.max(my,by)))t=TK.G;
   for(const s of I.sp){const d2=(sx-s[0])*(sx-s[0])+(y-s[1])*(y-s[1]);if(d2<=4)t=TK.WATER;else if(d2<=12&&t===TK.ROCK)t=TK.G}}
  c.t[j*CH+i]=t;c.b[j*CH+i]=D.biome(this,sx,y,n)}}}
// portals, the repair station and Hollows as points of interest
{const W=SC.World.prototype;const og=W.genPois;W.genPois=function(c){const CH=SC.CH,x0=c.cx*CH,y0=c.cy*CH;const n=D.depth(x0+CH/2);
 const put=p=>{const i=p.x-x0,j=p.y-y0;if(i<0||j<0||i>=CH||j>=CH)return;const k=j*CH+i;if(c.pm.has(k))return;p.key=p.x+','+p.y;c.pois.push(p);c.pm.set(k,p)};
 if(n>0){// no surface scatter underground: only what the cave places
  const TK=SC.TK;for(let gy=Math.floor(y0/CELL);gy<=Math.floor((y0+CH-1)/CELL);gy++)for(let gx=Math.floor(D.sx(x0)/CELL);gx<=Math.floor(D.sx(x0+CH-1)/CELL);gx++){
   const a=D.arrival(this,gx,gy,n),dn=D.downAt(this,gx,gy,n),max=D.maxDepth(gx*CELL+CELL/2,gy*CELL+CELL/2);const X=v=>v+n*U;
   put({k:'stair',k26:1,up:1,x:X(a[0]),y:a[1]-1,solid:1,n});put({k:'repair',k26:1,x:X(a[0])+2,y:a[1]-1,solid:1,n});
   if(n<max)put({k:'stair',k26:1,up:0,x:X(dn[0]),y:dn[1],solid:1,n})}
  // a few seeded finds per chunk on open floor
  const r=SC.rng(h(this.seed,'dun-loot',c.cx,c.cy));for(let k=0;k<3;k++){const i=Math.floor(r()*CH),j=Math.floor(r()*CH);if(c.t[j*CH+i]===SC.TK.G&&r()<.5)put({k:'ore',x:x0+i,y:y0+j,tier:SC.clamp(Math.floor(SC.Craft.tierForRing(SC.ringAt(x0+i,y0+j))/3)+n,0,(SC.METALS||[1]).length-1),solid:1})}
  // creatures of the stratum (more of them deeper)
  const R2=SC.rng(h(this.seed,'dun-mon',c.cx,c.cy));const nM=Math.min(5,2+Math.floor(R2()*2)+Math.floor(n/3));for(let k=0;k<nM;k++){for(let tries=0;tries<12;tries++){const i=Math.floor(R2()*CH),j=Math.floor(R2()*CH);if(c.t[j*CH+i]!==SC.TK.G||c.pm.has(j*CH+i))continue;const ms=SC.monstersFor(c.b[j*CH+i]);if(!ms||!ms.length)break;
   c.spawns.push({x:x0+i,y:y0+j,mon:SC.wpick(R2,ms,m=>m>=1000?.25:SC.isNisse&&SC.isNisse(m)?0:1),key:c.cx+':'+c.cy+':d'+k});break}}
  return}
 const r=og.apply(this,arguments);
 // surface entrances
 for(let gy=Math.floor(y0/CELL);gy<=Math.floor((y0+CH-1)/CELL);gy++)for(let gx=Math.floor(x0/CELL);gx<=Math.floor((x0+CH-1)/CELL);gx++){const e=D.entrance(this,gx,gy);if(!e||e.x<x0||e.y<y0||e.x>=x0+CH||e.y>=y0+CH)continue;
  const i=e.x-x0,j=e.y-y0,t=c.t[j*CH+i],TK=SC.TK;if(t===TK.PATH||t===TK.WATER||t===TK.DEEP||t===TK.VOID||t===TK.MIST||t===TK.TRUNK||this.solidKind(t,c.b[j*CH+i])||(SC.inTrunk&&SC.inTrunk(e.x,e.y)))continue;
  put({k:'cave',k26:1,x:e.x,y:e.y,solid:1,ring:e.ring,max:D.maxDepth(e.x,e.y)})}
 return r}}
// no villages or wayposts underground
{const wrap=()=>{const g=G()&&G().world&&G().world.gen;if(!g||g._d26)return false;g._d26=1;for(const f of ['villageAt','villageTile']){const o=g[f];if(o)g[f]=function(x,y){return D.depth(x)>0?null:o.apply(this,arguments)}}
 const ov=g.villagesIn;if(ov)g.villagesIn=function(x0,y0,x1,y1){return D.depth(x0)>0?[]:ov.apply(this,arguments)};return true};setInterval(wrap,500)}
if(SC.T26){const o=SC.T26.waysIn;SC.T26.waysIn=function(W,x0,y0,x1,y1){return D.depth(x0)>0?[]:o.apply(this,arguments)}}
// ---------- going down and up ----------
D.go=function(dn,label){const g=G(),m=g.me;const n=D.depth(m.x)+dn;if(n<0)return;
 const ov=document.createElement('div');ov.className='t26ride';ov.innerHTML=`<div><b>${label}</b><span>${n?'Stratum '+n:'The surface'}</span><i><u style="animation-duration:1200ms"></u></i></div>`;document.body.appendChild(ov);
 setTimeout(()=>{SC.game.teleport(m.x+dn*U,m.y+(dn>0?0:1));ov.remove();SC.UI.log(n?`Stratum ${n} of ${D.maxDepth(D.sx(m.x),m.y)} · ${SC.BIOMES[g.world.biome(m.x,m.y)].name}. Danger ${SC.levelAt(m.x,m.y)}.`:'You climb back into daylight.',n?'bad':'good')},1200)};
D.prompt=function(po){if(po.k==='cave')return `<kbd>Space</kbd> Go down into the dungeon (${po.max} strata)`;if(po.k==='stair')return po.up?`<kbd>Space</kbd> Climb ${po.n>1?'to stratum '+(po.n-1):'to the surface'}`:`<kbd>Space</kbd> Go down to stratum ${po.n+1}`;if(po.k==='repair')return '<kbd>Space</kbd> Repair station: mend your gear';if(po.k==='void')return '<kbd>Space</kbd> Step into the Void';return ''};
D.use=function(po){if(po.k==='cave')return D.go(1,'Into the dark');if(po.k==='stair')return D.go(po.up?-1:1,po.up?'Climbing':'Down');
 if(po.k==='repair'){const m=G().me;let n=0;for(const k in m.eq){const it=m.eq[k];if(it&&it.x&&it.x.du&&it.du!=null&&it.du<it.x.du){it.du=it.x.du;n++}}SC.UI.log(n?`The station mends ${n} piece${n>1?'s':''} of gear.`:'Nothing needs mending.','good');return}};
// the Void: facing it, Space steps in and lands you in a Hollow
D.voidAhead=function(){const g=G(),m=g.me;if(!g.world||D.depth(m.x)>0)return false;const fx=m.x+SC.DX[m.d],fy=m.y+SC.DY[m.d];return g.world.tile(fx,fy)===SC.TK.VOID};
addEventListener('keydown',e=>{if(e.key!==' ')return;const g=G();if(!g||!g.inGame||g.inside||(SC.S26&&SC.S26.on()))return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;if(!D.voidAhead())return;
 e.preventDefault();e.stopImmediatePropagation();const m=g.me;const fx=m.x+SC.DX[m.d],fy=m.y+SC.DY[m.d];const ov=document.createElement('div');ov.className='t26ride';ov.innerHTML='<div><b>Falling</b><span>through the Void…</span><i><u style="animation-duration:1800ms"></u></i></div>';document.body.appendChild(ov);
 setTimeout(()=>{SC.game.teleport(fx+U,fy);ov.remove();SC.UI.log('You land hard in a Void Hollow: a cave beneath the Void. Find the way up.','bad')},1800)},true);
// darkness below: daylight reads as deep night
{const wrap=()=>{const g=SC.game;if(!g||!g.dayK||g._d26)return false;g._d26=1;return true};wrap()}
})();
