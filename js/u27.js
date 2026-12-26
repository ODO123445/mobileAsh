// mAsh 0.27.0 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// Underground spaces and the camera by place (Ash v0.27.0, Build roadmap 22 Dec 2026), in mAsh's 2D:
// - Ruins in the strata: room-and-corridor complexes (2–4 walled rooms with doorways, joined by corridors) carved into
//   about a third of 64 × 64 stretches of every stratum. Each room holds at least a line of lore (shown the first time
//   you step in) and the largest a chest ("Small rewards for curiosity", 25 Dec 2026).
// - Root caverns: the first stratum under rings 1–4 opens into wide caverns hung with the Trunk's roots, where ash
//   buds grow.
// - The camera by place: the view eases closer underground and in tents, a little closer in dense growth, and wider
//   in the open (mAsh's stand-in for Ash's pitch, height and angle by place). Settings → Tuning → Camera by place.
// Not in mAsh: the voxel carving and the Clouds automaton (mAsh's caverns stay 2D noise); delves as their own layers.
(function(){
'use strict';
const SC=globalThis.SC;const D=SC.D26;if(!D)return;const G=()=>SC.G;const TK=SC.TK;const RC=64;
const h=(...a)=>SC.hseed(...a)>>>0;
const ruinCache=new Map();
// a ruin in the 64 × 64 stretch (rx, ry) of stratum n, in surface coordinates (sx, y)
function ruin(seed,n,rx,ry){const k=n+','+rx+','+ry;if(ruinCache.has(k))return ruinCache.get(k);let v=null;const R=SC.rng(h(seed,'ruin',n,rx,ry));
 if(R()<.34){const rooms=[];const nr=2+Math.floor(R()*3);for(let i=0;i<nr&&rooms.length<nr;i++){const w=6+Math.floor(R()*7),hh=5+Math.floor(R()*6);const x=rx*RC+4+Math.floor(R()*(RC-w-8)),y=ry*RC+4+Math.floor(R()*(RC-hh-8));
   if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+hh+2>r.y))continue;rooms.push({x,y,w,h:hh,lore:Math.floor(R()*1e6)})}
  if(rooms.length>=2){const cor=[];for(let i=1;i<rooms.length;i++){const a=rooms[i-1],b=rooms[i];cor.push([Math.floor(a.x+a.w/2),Math.floor(a.y+a.h/2),Math.floor(b.x+b.w/2),Math.floor(b.y+b.h/2)])}v={rooms,cor}}}
 if(ruinCache.size>4000)ruinCache.clear();ruinCache.set(k,v);return v}
function ruinTile(seed,n,sx,y){const v=ruin(seed,n,Math.floor(sx/RC),Math.floor(y/RC));if(!v)return null;
 for(const r of v.rooms){if(sx>=r.x-1&&sx<=r.x+r.w&&y>=r.y-1&&y<=r.y+r.h){const wall=sx===r.x-1||sx===r.x+r.w||y===r.y-1||y===r.y+r.h;if(!wall)return TK.FLOOR;
   const mx=Math.floor(r.x+r.w/2),my=Math.floor(r.y+r.h/2);if(Math.abs(sx-mx)<=0||Math.abs(y-my)<=0)return TK.FLOOR;return TK.ROCK}}
 for(const [ax,ay,bx,by] of v.cor){if(y===ay&&sx>=Math.min(ax,bx)&&sx<=Math.max(ax,bx))return TK.FLOOR;if(sx===bx&&y>=Math.min(ay,by)&&y<=Math.max(ay,by))return TK.FLOOR}return null}
D.ruinAt=(W,x,y)=>{const n=D.depth(x);if(n<=0)return null;const sx=D.sx(x);const v=ruin(W.seed,n,Math.floor(sx/RC),Math.floor(y/RC));if(!v)return null;return v.rooms.find(r=>sx>=r.x&&sx<r.x+r.w&&y>=r.y&&y<r.y+r.h)||null};
const rootsAt=(sx,y,n)=>n===1&&SC.ringAtDist(SC.dist(sx,y))<=4;
{const Wp=SC.World.prototype;const of=Wp.fillChunk;Wp.fillChunk=function(c){const r=of.apply(this,arguments);try{const CH=SC.CH,x0=c.cx*CH,y0=c.cy*CH;const n=D.depth(x0+CH/2);if(n<=0)return r;
 for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const x=x0+i,y=y0+j,sx=D.sx(x);const k=j*CH+i;
  if(rootsAt(sx,y,n)&&c.t[k]===TK.ROCK){const v=(Math.sin(sx*.21+y*.07)+Math.sin(y*.17-sx*.05)+Math.sin((sx+y)*.11))/3;if(v>-.15)c.t[k]=TK.G}
  const t=ruinTile(this.seed,n,sx,y);if(t!=null&&c.t[k]!==TK.WATER)c.t[k]=t}}catch(e){console.error(e)}return r}}
{const Wp=SC.World.prototype;const og=Wp.genPois;Wp.genPois=function(c){const r=og.apply(this,arguments);try{const CH=SC.CH,x0=c.cx*CH,y0=c.cy*CH;const n=D.depth(x0+CH/2);if(n<=0)return r;
 const put=p=>{const i=p.x-x0,j=p.y-y0;if(i<0||j<0||i>=CH||j>=CH)return;const k=j*CH+i;if(c.pm.has(k)||c.t[k]!==TK.FLOOR&&c.t[k]!==TK.G)return;p.key=p.x+','+p.y;c.pois.push(p);c.pm.set(k,p)};
 const seen=new Set();for(let j=0;j<CH;j+=RC/2)for(let i=0;i<CH;i+=RC/2){const sx=D.sx(x0+i),y=y0+j;const rx=Math.floor(sx/RC),ry=Math.floor(y/RC);const key=rx+','+ry;if(seen.has(key))continue;seen.add(key);
  const v=ruin(this.seed,n,rx,ry);if(!v)continue;const big=v.rooms.reduce((a,b)=>a.w*a.h>=b.w*b.h?a:b);put({k:'chest',x:big.x+1+n*D.U,y:big.y+1,solid:1})}
 if(rootsAt(D.sx(x0+CH/2),y0+CH/2,n)){const R=SC.rng(h(this.seed,'roots',c.cx,c.cy));for(let q=0;q<3;q++){const i=Math.floor(R()*CH),j=Math.floor(R()*CH);put({k:'col',x:x0+i,y:y0+j,id:'mat.ashbud'})}}}catch(e){console.error(e)}return r}}
// lore the first time you step into a ruin room
const LORE=['Scratched into the lintel: "We dug toward the roots and the roots dug toward us."','A faded tally of days, broken off at forty.','Runes on the floor: a name, and the words "he kept the lamp lit".',
 'A child\'s drawing of the Trunk, with a door at its foot.','Soot handprints, small, at Nisse height.','"Felix passed here," says a wall, in three different hands.','A cracked bowl with the residue of heartsap.',
 'An oath carved twice, the second time with a line through it.','Bones laid out with care, facing up toward the light.','A map of corridors that do not match these ones.'];
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!D.under())return;const m=g.me;const r=D.ruinAt(g.world,m.x,m.y);if(!r)return;const e=SC.T26&&SC.T26.ext();if(!e)return;e.ruins=e.ruins||{};const k=g.world.seed+':'+r.x+','+r.y;if(e.ruins[k])return;e.ruins[k]=1;
 SC.UI.log('A ruined room. '+LORE[r.lore%LORE.length],'good')}catch(e){}},700);
setInterval(()=>{try{const g=G();if(!g||!g.inGame||!D.under())return;const m=g.me;if(rootsAt(D.sx(m.x),m.y,D.depth(m.x))&&!G()._roots){G()._roots=1;SC.UI.log('The Trunk\'s roots hang through these caverns, thick as halls.','good')}}catch(e){}},1500);
// ---------- the camera by place ----------
let cur=1;
setInterval(()=>{const g=G();if(!g||!g.inGame||!g.world||!g.me)return;if(SC.T&&!SC.T('cam.place')){cur=1;g.zoomPlace=1;return}const m=g.me,W=g.world;let t=1;
 if(g.inside)t=1.3;else if(D.under())t=1.25;else{let dense=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const k=W.tile(m.x+dx,m.y+dy);if(k===TK.TREE||k===TK.ROCK)dense++}t=dense>=14?1.12:dense<=3?.92:1}
 cur+=(t-cur)*.06;g.zoomPlace=Math.round(cur*1000)/1000},100);
})();
