// mAsh 0.30.3 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// The World map (M) as a vector relief map (decided 19 Dec 2026; In-game UI map, World map section):
// - Built only from ground you've explored, drawn as smooth curves: biome areas filled in each biome's colour on the
//   parchment, coastlines, biome borders and relief contour lines, with Branches as green strokes. It stays crisp at
//   every zoom: geometry is built once per block of ground (Path2D, kept in world units) and redrawn only by a
//   transform. Blocks are coarser as you zoom out (a level of detail keeps about 6 screen pixels per sample), built a
//   few at a time within a small time budget, and only while the map is open.
// - Region view and whole-world view (the 26 rings drawn evenly, "not to scale", tier rings dashed, your explored ground
//   as a lit speck). Layers: the surface or any stratum you've explored.
// - Markers: the Trunk, ring lines, start points, tradition seats, wayposts, dungeon entrances, springs, natural
//   forges, statues, outposts, holes, Grave Poles, your bound place, group members, your companions and your pins.
// - Custom pins: right-click explored ground to place one with a label, colour and icon; drag a pin to move it,
//   right-click it to rename or remove it. Pins are listed in the side panel (click to go to one).
// - Side panel: view, layer, what to show, your pins, explored area, cursor position, how travel works.
// - Controls: wheel zooms smoothly, drag pans, right-click pins, Space returns to you.
// Placeholders: the relief is a look-only height (seeded smooth noise raised by rock), since mAsh's ground is flat;
// build zones, pens and encounters seen aren't marked yet; tier rings are every fifth ring until the tier table lands.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;const TK=SC.TK;const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VM=SC.VMap={};
VM.on=()=>!SC.T||SC.T('map.vec')!==0;
const S0={view:'region',layer:0,show:{bio:1,cont:1,ring:1,mark:1,pins:1,names:1,branch:1}};
const st=VM.state=(()=>{try{return Object.assign({},S0,JSON.parse(localStorage.getItem('mash.vmap')||'{}'),{show:Object.assign({},S0.show,(JSON.parse(localStorage.getItem('mash.vmap')||'{}')||{}).show||{})})}catch(e){return S0}})();
const saveSt=()=>{try{localStorage.setItem('mash.vmap',JSON.stringify({view:st.view,show:st.show}))}catch(e){}};
const U=()=>SC.D26?SC.D26.U:1e8;
// ---------- colours ----------
const PARCH=[200,182,140];const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));const hex=c=>'rgb('+c.join(',')+')';
const colCache=new Map();
function fillCol(k){let c=colCache.get(k);if(c)return c;if(k===1000)c='#4a7088';else if(k===1001)c='#0b0910';else if(k===1002)c='#2a1a0e';else if(k===1003)c='#a88a5e';else{const B=SC.BIOMES[k];const g=B&&B.pal?SC.rgb(B.pal.g[0]):[120,120,90];c=hex(mix(g,PARCH,.3))}colCache.set(k,c);return c}
// ---------- sampling ----------
function hnoise(seed,x,y,s){const X=Math.floor(x/s),Y=Math.floor(y/s),fx=x/s-X,fy=y/s-Y;const h=(i,j)=>SC.h2(X+i,Y+j,seed);const sm=t=>t*t*(3-2*t);const a=sm(fx),b=sm(fy);
 return (h(0,0)*(1-a)+h(1,0)*a)*(1-b)+(h(0,1)*(1-a)+h(1,1)*a)*b}
function sampler(W,layer,stp){const ox=layer*U();const chunks=W.chunks;const CH=SC.CH;
 return (x,y)=>{const X=x+ox;if(layer>0){const c=chunks.get(SC.cof(X)+':'+SC.cof(y));if(c){const i=(y-SC.cof(y)*CH)*CH+(X-SC.cof(X)*CH);return [c.t[i],c.b[i]]}if(stp<=2)return [W.tile(X,y),W.biome(X,y)];return [TK.ROCK,0]}const c=chunks.get(SC.cof(X)+':'+SC.cof(y));if(c){const i=(y-SC.cof(y)*CH)*CH+(X-SC.cof(X)*CH);return [c.t[i],c.b[i]]}return W.gen.tile(W,X,y,[])}}
// ---------- marching squares ----------
// corner bits: TL 8, TR 4, BR 2, BL 1; edge points: T (i+.5,j) R (i+1,j+.5) B (i+.5,j+1) L (i,j+.5)
const CASES=[[],[['L','B']],[['B','R']],[['L','R']],[['T','R']],[['T','R'],['L','B']],[['T','B']],[['T','L']],[['T','L']],[['T','B']],[['T','L'],['B','R']],[['T','R']],[['L','R']],[['B','R']],[['L','B']],[]];
function loops(N,val){// val(i,j) for corners 0..N-1 (outside = 0); returns loops of points in corner units
 const segs=[];const ep=(e,i,j)=>e==='T'?[i+.5,j]:e==='R'?[i+1,j+.5]:e==='B'?[i+.5,j+1]:[i,j+.5];
 for(let j=-1;j<N;j++)for(let i=-1;i<N;i++){const c=(val(i,j)?8:0)|(val(i+1,j)?4:0)|(val(i+1,j+1)?2:0)|(val(i,j+1)?1:0);for(const [a,b] of CASES[c])segs.push([ep(a,i,j),ep(b,i,j)])}
 return chain(segs)}
function chain(segs){const key=p=>Math.round(p[0]*4)+','+Math.round(p[1]*4);const adj=new Map();segs.forEach((s,i)=>{for(const p of s){const k=key(p);let a=adj.get(k);if(!a)adj.set(k,a=[]);a.push(i)}});
 const used=new Uint8Array(segs.length);const out=[];
 for(let s=0;s<segs.length;s++){if(used[s])continue;used[s]=1;const pts=[segs[s][0],segs[s][1]];let grow=true;
  while(grow){grow=false;const end=pts[pts.length-1];for(const n of adj.get(key(end))||[]){if(used[n])continue;used[n]=1;const q=segs[n];pts.push(key(q[0])===key(end)?q[1]:q[0]);grow=true;break}}
  const closed=key(pts[0])===key(pts[pts.length-1]);if(closed)pts.pop();out.push({pts,closed})}return out}
function smooth(P,L,ox,oy,sx){const p=L.pts,n=p.length;if(n<2)return;const X=q=>ox+q[0]*sx,Y=q=>oy+q[1]*sx;
 if(L.closed&&n>2){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let q=m(p[n-1],p[0]);P.moveTo(X(q),Y(q));for(let i=0;i<n;i++){const a=p[i],b=m(p[i],p[(i+1)%n]);P.quadraticCurveTo(X(a),Y(a),X(b),Y(b))}P.closePath()}
 else{P.moveTo(X(p[0]),Y(p[0]));for(let i=1;i<n-1;i++){const b=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];P.quadraticCurveTo(X(p[i]),Y(p[i]),X(b),Y(b))}P.lineTo(X(p[n-1]),Y(p[n-1]))}}
// contour segments with interpolation
function contours(N,z,lv){const segs=[];for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=z(i,j),b=z(i+1,j),c=z(i+1,j+1),d=z(i,j+1);if(a==null||b==null||c==null||d==null)continue;
 const idx=(a>lv?8:0)|(b>lv?4:0)|(c>lv?2:0)|(d>lv?1:0);if(!idx||idx===15)continue;const f=(u,v)=>(lv-u)/((v-u)||1e-9);
 const E={T:[i+f(a,b),j],R:[i+1,j+f(b,c)],B:[i+f(d,c),j+1],L:[i,j+f(a,d)]};for(const [p,q] of CASES[idx])segs.push([E[p],E[q]])}return chain(segs)}
// ---------- blocks: geometry built once per block and level of detail ----------
const cache=new Map();let queue=[],queued=new Set();
// 0.30.20: one fixed level of detail (every 8th tile), built once and only scaled when zooming: no rebuilding by zoom (asked 31 Dec 2026)
const lodFor=S=>8;
function blockKey(layer,stp,bx,by){return layer+'|'+stp+'|'+bx+'|'+by}
function blockVer(g,layer,stp,bx,by,B){const F=g.fog;if(stp<=2){let v=F.rav|0;const CH=SC.CH,ox=layer*U();for(let y=by;y<by+B;y+=CH)for(let x=bx;x<bx+B;x+=CH)v+=F.ver(SC.cof(x+ox),SC.cof(y))*7;return v}return (F.gv|0)+(F.rav|0)*1e7}
function buildBlock(g,layer,stp,bx,by){const W=g.world,F=g.fog,B=stp*16,N=16+3,ox=layer*U();const tb=sampler(W,layer,stp);const seed=W.seed>>>0;
 const cls=new Int32Array(N*N),zz=new Float32Array(N*N);let any=0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=bx+(i-1)*stp,y=by+(j-1)*stp;const o=j*N+i;const inT=layer===0&&SC.inTrunk(x,y);if(!F.isExp(x+ox,y)){if(inT){cls[o]=1002;zz[o]=NaN;any=1;continue}cls[o]=-1;zz[o]=NaN;continue}any=1;
  const [t,b]=tb(x,y);cls[o]=inT?(t===TK.FLOOR?1003:1002):t===TK.WATER||t===TK.DEEP?1000:t===TK.VOID?1001:b;const rk=t===TK.ROCK||t===TK.LOWROCK?.22:t===TK.TREE?.04:0;
  zz[o]=hnoise(seed^0x5ee,x,y,90)*.7+hnoise(seed^0x77,x,y,31)*.3+rk}
 const blk={bx,by,B,stp,fills:[],coast:null,border:null,cont:null,labels:[],marks:[],branch:null,any};if(!any)return blk;
 const kinds=new Map();for(let o=0;o<N*N;o++){const k=cls[o];if(k>=0)kinds.set(k,(kinds.get(k)||0)+1)}
 const v=(k)=>(i,j)=>i>=0&&j>=0&&i<N&&j<N&&cls[j*N+i]===k;const ox0=-stp,oy0=-stp;// path coords: tiles relative to (bx,by)
 const border=new Path2D(),coast=new Path2D();
 for(const [k,n] of kinds){const P=new Path2D();const Ls=loops(N,v(k));for(const L of Ls){smooth(P,L,ox0,oy0,stp);if(k===1000)smooth(coast,L,ox0,oy0,stp);else if(k!==1001)smooth(border,L,ox0,oy0,stp)}
  blk.fills.push([fillCol(k),P,k]);
  if(k<1000&&k>=0){let sx=0,sy=0,c=0;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++)if(cls[j*N+i]===k){sx+=i;sy+=j;c++}if(c>4)blk.labels.push([k,(sx/c-1)*stp,(sy/c-1)*stp,c*stp*stp])}}
 blk.fills.sort((a,b)=>(a[2]===1000)-(b[2]===1000));blk.coast=coast;blk.border=border;
 const cont=new Path2D();const z=(i,j)=>{const q=zz[j*N+i];return isNaN(q)||cls[j*N+i]>=1000?null:q};for(const lv of [.47,.67])for(const L of contours(N,z,lv))smooth(cont,L,ox0,oy0,stp);blk.cont=cont;
 // Branches: their centre lines, where explored
 if(layer===0&&W.gen&&W.gen.branchSegs){const br=new Map();const minW=stp<=2?0:stp*.4;try{for(const sg of W.gen.branchSegs(bx,by,bx+B,by+B)){const bw0=sg.b.w||2;if(bw0<minW)continue;const P=sg.b.pts[sg.i-1],Q=sg.b.pts[sg.i];const mx=(P[0]+Q[0])/2,my=(P[1]+Q[1])/2;if(F.isExp(Math.round(mx),Math.round(my))||F.isExp(Math.round(P[0]),Math.round(P[1]))){const wk=Math.max(1,Math.round(bw0));let p=br.get(wk);if(!p)br.set(wk,p=new Path2D());p.moveTo(P[0]-bx,P[1]-by);p.lineTo(Q[0]-bx,Q[1]-by)}}}catch(e){}blk.branch=[...br]}
 // markers in generated chunks
 if(stp<=4){const CH=SC.CH;for(let y=by;y<by+B;y+=CH)for(let x=bx;x<bx+B;x+=CH){const c=W.chunks.get(SC.cof(x+ox)+':'+SC.cof(y));if(!c||!c.pois)continue;for(const p of c.pois){const m=markOf(p);if(m&&F.isExp(p.x,p.y))blk.marks.push([p.x-ox,p.y,m])}}}
 return blk}
const MK={way:['⌖','#e8d090','Waypost'],cave:['▼','#d8b070','Dungeon entrance'],stair:['▼','#d8b070','Stairs down'],spring:['◍','#7fc4e8','Spring'],forge:['⚒','#f0a050','Natural forge'],statue:['♜','#c8c0b0','Statue'],
 outpost:['⌂','#d8c090','Outpost'],hole:['◦','#b0a080','Hole (ore below)'],seat:['✪','#f0c060','Tradition seat'],repair:['⚒','#c0d0e0','Repair station'],fire:null};
function markOf(p){if(p.k==='cave'||p.k==='stair')return 'cave';if(p.k==='npc'&&/Keeper/.test(p.name||''))return 'outpost';if(p.k==='way'||p.way)return 'way';if(p.k==='spring'||p.spring)return 'spring';if(p.k==='forge')return 'forge';if(p.k==='statue')return 'statue';
 if(p.k==='outpost')return 'outpost';if(p.k==='hole')return 'hole';if(p.k==='seat'||p.seat)return 'seat';if(p.k==='repair')return 'repair';return null}
function getBlock(g,layer,stp,bx,by){const k=blockKey(layer,stp,bx,by);const b=cache.get(k);const ver=blockVer(g,layer,stp,bx,by,stp*16);
 if(b&&(b.ver===ver||(stp>2&&performance.now()-b.at<4000))){cache.delete(k);cache.set(k,b);return b}if(!queued.has(k)){queued.add(k);queue.push([k,layer,stp,bx,by,ver])}return b||null}
function work(g,budget){const t0=performance.now();let n=0;while(queue.length&&performance.now()-t0<budget){const [k,layer,stp,bx,by,ver]=queue.shift();queued.delete(k);try{const b=buildBlock(g,layer,stp,bx,by);b.ver=ver;b.at=performance.now();cache.set(k,b);n++}catch(e){console.error(e)}}
 while(cache.size>900)cache.delete(cache.keys().next().value);return n}
// ---------- drawing ----------
let raf=0,ms=null,lastCv=null;
VM.draw=function(cv,mapState){ms=mapState;lastCv=cv;const g=G();if(!g||!g.world)return;const r=cv.getBoundingClientRect();const dpr=1;/* canvas pixels = CSS pixels, so the window's pan and wheel maths stay as they are */
 const w=Math.max(200,r.width|0),h=Math.max(200,r.height|0);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle='#050403';c.fillRect(0,0,cv.width,cv.height);panel();
 if(st.view==='world'){drawWorld(c,cv,dpr);return}
 const S=mapState.scale;const Wt=cv.width/S,Ht=cv.height/S;const x0=mapState.cx-Wt/2,y0=mapState.cy-Ht/2;const layer=st.layer|0;
 const stp=lodFor(mapState.scale);const B=stp*16;const ax=Math.floor(x0/B)*B,ay=Math.floor(y0/B)*B;const blocks=[];let missing=0;const standIn=new Map();
 const F=g.fog;const ox=layer*U();
 // 0.30.15: the Trunk's rings are filled solid dark brown, explored or not; only tunnels you have walked show through (asked 26 Dec 2026)
 const nearT=(bx,by,B)=>layer===0&&Math.hypot(Math.max(bx,Math.min(0,bx+B)),Math.max(by,Math.min(0,by+B)))<SC.TRUNK_R;
 for(let by=ay;by<y0+Ht;by+=B)for(let bx=ax;bx<x0+Wt;bx+=B){if(!F.ra&&!anyChunk(F,bx+ox,by,B)&&!nearT(bx,by,B))continue;const b=getBlock(g,layer,stp,bx,by);if(b)blocks.push(b);else{missing++;
  // a coarser block already built stands in while this one is made
  for(let s2=stp*2;s2<=512;s2*=2){const B2=s2*16;const k=blockKey(layer,s2,Math.floor(bx/B2)*B2,Math.floor(by/B2)*B2);const b2=cache.get(k);if(b2){if(!blocks.includes(b2))blocks.push(b2);let a=standIn.get(b2);if(!a)standIn.set(b2,a=[]);a.push([bx,by,B]);break}}}}
 const T=(px,py)=>c.setTransform(S,0,0,S,(px-x0)*S,(py-y0)*S);
 // paper under the curves
 for(const b of blocks){if(!b.any)continue;T(b.bx,b.by);c.save();c.beginPath();const si=standIn.get(b);if(si&&!blocks.some(o=>o!==b&&o.stp===stp&&o.bx===b.bx&&o.by===b.by))for(const [qx,qy,qB] of si)c.rect(qx-b.bx,qy-b.by,qB,qB);else c.rect(0,0,b.B,b.B);c.clip();
  if(st.show.bio)for(const [col,P] of b.fills){c.fillStyle=col;c.fill(P,'evenodd')}else{c.fillStyle='#c8b68c';for(const [,P,k] of b.fills){c.fillStyle=k===1000?'#4a7088':'#c8b68c';c.fill(P,'evenodd')}}
  if(st.show.cont){c.strokeStyle='rgba(90,62,36,.45)';c.lineWidth=1/S;c.stroke(b.cont)}
  c.strokeStyle='rgba(40,28,18,.55)';c.lineWidth=1.1/S;c.stroke(b.border);c.strokeStyle='#22465e';c.lineWidth=1.6/S;c.stroke(b.coast);
  if(st.show.branch&&b.branch&&b.branch.length){c.lineCap='round';c.lineJoin='round';for(const [bw,Pb] of b.branch){c.strokeStyle='rgba(20,40,10,.6)';c.lineWidth=Math.max(2.6/S,bw*1.1);c.stroke(Pb)}
   for(const [bw,Pb] of b.branch){c.strokeStyle='#8fc46a';c.lineWidth=Math.max(1.4/S,bw*.7);c.stroke(Pb)}}
  c.restore()}
 c.setTransform(1,0,0,1,0,0);const P=(x,y)=>[(x-x0)*S,(y-y0)*S];const fs=Math.round(12*dpr);
 // rings and the Trunk
 if(st.show.ring&&layer===0){const R=SC.RING.R;const [tx,ty]=P(0,0);c.lineWidth=1*dpr;for(let n=1;n<=SC.RING.N;n++){const rr=R[n]*S;if(rr<4||rr>2e6)continue;c.strokeStyle=n%5===0?'rgba(232,162,74,.55)':'rgba(232,162,74,.25)';c.setLineDash(n%5===0?[6*dpr,4*dpr]:[]);c.beginPath();c.arc(tx,ty,rr,0,Math.PI*2);c.stroke()}c.setLineDash([])}
 if(layer===0){const [tx,ty]=P(0,0);halo(c,'✦ The Trunk',tx-6*dpr,ty+5*dpr,'#ffd060',Math.round(15*dpr))}
 // biome names: one per biome per screen area
 if(st.show.names){const bins=new Map();const cell=260*dpr;for(const b of blocks)for(const [k,lx,ly,area] of b.labels){const [x,y]=P(b.bx+lx,b.by+ly);if(x<0||y<0||x>cv.width||y>cv.height)continue;const key=k+':'+Math.floor(x/cell)+':'+Math.floor(y/cell);const o=bins.get(key);if(!o||o[3]<area)bins.set(key,[k,x,y,area])}
  c.textAlign='center';for(const [k,x,y,area] of bins.values()){if(area*S*S<2500*dpr*dpr)continue;const B2=SC.BIOMES[k];if(B2)halo(c,B2.name,x,y,'#2a1e12',Math.round(13*dpr),'italic ',true)}c.textAlign='left'}
 // markers
 if(st.show.mark){const seen=new Set();for(const b of blocks)for(const [x,y,m] of b.marks){const k=x+','+y;if(seen.has(k))continue;seen.add(k);const M=MK[m];if(!M)continue;const [a,bb]=P(x+.5,y+.5);if(a<-20||bb<-20||a>cv.width+20||bb>cv.height+20)continue;glyph(c,M[0],a,bb,M[1],fs)}
  if(layer===0&&SC.T26&&SC.T26.world){const L=SC.T26.world();if(L){
   for(const t of L.TR||[]){if(!t.seat||!F.isExp(t.seat.x,t.seat.y))continue;const [a,bb]=P(t.seat.x,t.seat.y);glyph(c,'✪',a,bb,'#f0c060',fs);if(S>3)halo(c,t.n,a+10*dpr,bb-6*dpr,'#f0d8a8',fs)}}}
  const e=SC.T26&&SC.T26.ext();if(e&&e.bind){const [a,bb]=P(e.bind[0]-ox,e.bind[1]);glyph(c,'⛺',a,bb,'#ffd890',fs)}
  if(SC.S26&&SC.S26.poles)for(const p of SC.S26.poles()){if(Math.floor(p.x/U()+.5)!==layer)continue;const [a,bb]=P(p.x-ox,p.y);glyph(c,'☩',a,bb,'#d8d0c0',fs)}
  for(const mo of g.mons.values())if(mo.owner===g.myId){const [a,bb]=P(mo.tx-ox,mo.ty);c.fillStyle='#9fe07a';c.beginPath();c.arc(a,bb,3*dpr,0,7);c.fill()}}
 // Nisse work spots
 if(SC.Nisse25){const seen=new Set();for(const [pt] of SC.Nisse25.list()){if(!pt.spot)continue;const k=pt.spot.join(',');if(seen.has(k))continue;seen.add(k);if(Math.floor(pt.spot[0]/U()+.5)!==layer)continue;const [a,bb]=P(pt.spot[0]-ox+.5,pt.spot[1]+.5);c.strokeStyle='rgba(143,196,106,.7)';c.lineWidth=1.5;c.setLineDash([4,3]);c.beginPath();c.arc(a,bb,SC.NISSE_RANGE*S,0,7);c.stroke();c.setLineDash([]);glyph(c,'⚒',a,bb,'#9fe07a',fs)}}
 // 0.30.11: key places of the early game, always shown and labelled, with an arrow at the edge when off the map's view
 if(layer===0&&st.show.mark){const K=keyPlaces(g);for(const q of K){const [a,bb]=P(q.x+.5,q.y+.5);const inV=a>=12&&bb>=12&&a<=cv.width-12&&bb<=cv.height-12;
   if(inV){c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(a,bb,9*dpr,0,7);c.fill();glyph(c,q.g,a,bb,q.col,Math.round(fs*1.15));halo(c,q.n,a+11*dpr,bb+4*dpr,q.col,fs)}
   else{const cx0=cv.width/2,cy0=cv.height/2,dx=a-cx0,dy=bb-cy0;const k=Math.min((cv.width/2-24)/Math.abs(dx||1e-6),(cv.height/2-24)/Math.abs(dy||1e-6));const ex=Math.min(cx0+dx*k,cv.width-262),ey=cy0+dy*k;const ang=Math.atan2(dy,dx);
    c.save();c.translate(ex,ey);c.rotate(ang);c.fillStyle=q.col;c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=2;c.beginPath();c.moveTo(10*dpr,0);c.lineTo(-6*dpr,-6*dpr);c.lineTo(-6*dpr,6*dpr);c.closePath();c.stroke();c.fill();c.restore();
    const lx=Math.max(8,Math.min(cv.width-140*dpr,ex-(dx>0?130*dpr:-12*dpr))),ly=Math.max(14*dpr,Math.min(cv.height-8,ey+(dy>0?-12*dpr:18*dpr)));halo(c,q.g+' '+q.n,lx,ly,q.col,Math.round(fs*.95))}}}
 // pins
 if(st.show.pins)for(const p of pins()){if((p.l|0)!==layer)continue;const [a,bb]=P(p.x+.5,p.y+.5);pinGlyph(c,p,a,bb,dpr,p===hoverPin)}
 // players
 for(const p of g.peerList||[]){if(Math.floor(p.x/U()+.5)!==layer)continue;const [x,y]=P(p.x-ox+.5,p.y+.5);c.fillStyle='#000';c.beginPath();c.arc(x,y,6*dpr,0,7);c.fill();c.fillStyle=p.me?'#fff':SC.PCOL[p.col%8][0];c.beginPath();c.arc(x,y,4.2*dpr,0,7);c.fill();halo(c,p.nk||p.n,x+8*dpr,y-6*dpr,'#fff',fs)}
 // diary pins and path (from the Journal)
 {const O=SC.UI.mapOverlay;if(O&&O.pins&&Date.now()<(O.until||0)){c.lineJoin='round';if(O.path&&O.path.length>1)for(const [lw,col] of [[5,'rgba(0,0,0,.55)'],[2.2,'#f0c060']]){c.strokeStyle=col;c.lineWidth=lw*dpr;c.beginPath();O.path.forEach(([x,y],i)=>{const [a,b]=P(x+.5,y+.5);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()}
  O.pins.forEach((p,i)=>{const [a,b]=P(p.x+.5,p.y+.5);c.fillStyle=p===O.cur?'#ffcf50':p.ok>0?'#8ad08a':'#d07060';c.beginPath();c.arc(a,b,7*dpr,0,7);c.fill();c.fillStyle='#140e0a';c.font=`bold ${Math.round(10*dpr)}px sans-serif`;c.textAlign='center';c.fillText(String(i+1),a,b+3.5*dpr);c.textAlign='left'})}}
 const leg=$('mapLeg');if(leg)leg.innerHTML=ms.bamf?'<b style="color:var(--gold)">Bamf:</b> click any explored place to teleport there. Esc to cancel.':`Wheel zooms · drag pans · right-click to pin · Space returns to you${missing?' · drawing…':''}`;
 if(queue.length&&!raf)raf=requestAnimationFrame(()=>{raf=0;work(G(),6);if(lastCv&&lastCv.isConnected)VM.draw(lastCv,ms)})};
function keyPlaces(g){const out=[];const W=g.world;const S=W.spawn;if(S){out.push({x:S[0],y:S[1]-2,g:'🔥',n:'Camp',col:'#ffd890'});out.push({x:S[0],y:S[1]-5,g:'🌱',n:'The Elder Ashling',col:'#9fe07a'})}
 try{const e=SC.T26.ext();const sn=SC.C26&&SC.C26.snare();if(sn&&e&&!e.chip)out.push({x:sn[0],y:sn[1],g:'🌳',n:'Tree with the trapped Nisse',col:'#c8f08a'})}catch(err){}
 try{const L=SC.T26.world();for(const s of L.starts||[])out.push({x:s.x,y:s.y,g:'✧',n:s.n+' start point'+(s.n==='North'?' · Calgacus':''),col:'#ffe0a0'})}catch(err){}
 return out}
VM.keyPlaces=keyPlaces;
function anyChunk(F,x,y,B){const CH=SC.CH;if(B<=CH*4){for(let yy=y;yy<y+B;yy+=CH)for(let xx=x;xx<x+B;xx+=CH)if(F.m.has(SC.cof(xx)+':'+SC.cof(yy)))return true;return false}
 // big blocks: ask the explored chunk list once per redraw
 const k=x+'|'+y+'|'+B+'|'+(F.gv|0);let v=anyMemo.get(k);if(v===undefined){v=false;for(const ck of F.chunks()){const [cx,cy]=ck.split(':').map(Number);if(cx*CH>=x&&cx*CH<x+B&&cy*CH>=y&&cy*CH<y+B){v=true;break}}anyMemo.set(k,v);if(anyMemo.size>4000)anyMemo.clear()}return v}
const anyMemo=new Map();
function halo(c,t,x,y,col,px,style,dark){c.font=`${style||''}${px}px 'Alegreya Sans', 'Averia Serif Libre', serif`;c.lineWidth=3;c.strokeStyle=dark?'rgba(230,214,176,.85)':'rgba(0,0,0,.75)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
function glyph(c,t,x,y,col,px){c.textAlign='center';c.textBaseline='middle';c.font=`${px}px sans-serif`;c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.8)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);c.textAlign='left';c.textBaseline='alphabetic'}
const PCOLS=['#f0c060','#e06050','#7fc4e8','#8fc46a','#c890e0','#f0f0e0'];const PICONS=['◆','★','⚑','✚','☠','⌂'];
function pinGlyph(c,p,x,y,dpr,hl){const col=PCOLS[p.c|0]||PCOLS[0];c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.moveTo(x,y);c.arc(x,y-14*dpr,8*dpr,Math.PI*.8,Math.PI*2.2);c.closePath();c.fill();
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-2*dpr);c.arc(x,y-14*dpr,(hl?7.5:6.5)*dpr,Math.PI*.8,Math.PI*2.2);c.closePath();c.fill();glyph(c,PICONS[p.i|0]||'◆',x,y-14*dpr,'#140e0a',Math.round(9*dpr));
 if(p.t)halo(c,p.t,x+10*dpr,y-16*dpr,'#fff',Math.round(12*dpr))}
// ---------- whole-world view ----------
function drawWorld(c,cv,dpr){const g=G();const w=cv.width,h=cv.height,cx=w/2,cy=h/2,R=Math.min(w,h)*.46;const N=SC.RING.N;c.lineWidth=1*dpr;
 const gr=c.createRadialGradient(cx,cy,0,cx,cy,R);gr.addColorStop(0,'#2a2014');gr.addColorStop(1,'#0e0b08');c.fillStyle=gr;c.beginPath();c.arc(cx,cy,R,0,7);c.fill();
 for(let n=1;n<=N;n++){const r=R*n/N;c.strokeStyle=n%5===0?'rgba(232,162,74,.7)':'rgba(232,162,74,.28)';c.setLineDash(n%5===0?[6*dpr,4*dpr]:[]);c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();if(n%5===0||n===6||n===N){c.setLineDash([]);halo(c,String(n),cx+r+3*dpr,cy-3*dpr,'#e8c890',Math.round(11*dpr))}}
 c.setLineDash([]);c.fillStyle='rgba(30,22,14,.95)';c.beginPath();c.arc(cx,cy,R*5/N,0,7);c.fill();halo(c,'The Trunk',cx-26*dpr,cy+4*dpr,'#ffd060',Math.round(12*dpr));
 // explored ground as a lit speck: each explored chunk placed by its ring and angle
 const pos=(x,y)=>{const d=SC.dist(x,y),n=SC.ringAtDist(d);const r0=SC.RING.R[n-1]||0,r1=SC.RING.R[n]||1;const f=(n-1+SC.clamp((d-r0)/Math.max(1,r1-r0),0,1))/N;const a=Math.atan2(y,x);return [cx+Math.cos(a)*R*f,cy+Math.sin(a)*R*f]};
 c.fillStyle='rgba(255,220,140,.9)';let i=0;for(const ck of g.fog.chunks()){if((i++)%Math.max(1,Math.floor(i/3000))!==0)continue;const [kx,ky]=ck.split(':').map(Number);const x=kx*SC.CH+16,y=ky*SC.CH+16;if(Math.abs(x)>U()/2)continue;const [a,b]=pos(x,y);c.fillRect(a-1.2*dpr,b-1.2*dpr,2.4*dpr,2.4*dpr)}
 const m=g.me;const [a,b]=pos(SC.D26?SC.D26.sx(m.x):m.x,m.y);c.fillStyle='#fff';c.beginPath();c.arc(a,b,4*dpr,0,7);c.fill();halo(c,'You',a+7*dpr,b-5*dpr,'#fff',Math.round(12*dpr));
 halo(c,'The 26 rings, drawn evenly: not to scale. Tier rings dashed.',14*dpr,h-14*dpr,'#a89880',Math.round(12*dpr))}
// ---------- pins ----------
function pins(){const e=SC.T26&&SC.T26.ext();if(!e)return [];e.pins=e.pins||{};const k=String(G().world.seed);return e.pins[k]=e.pins[k]||[]}
VM.pins=pins;let hoverPin=null,dragPin=null;
function toTile(cv,e){const r=cv.getBoundingClientRect();return [Math.floor(ms.cx+((e.clientX-r.left)-r.width/2)/ms.scale),Math.floor(ms.cy+((e.clientY-r.top)-r.height/2)/ms.scale)]}
function pinAt(cv,e){const r=cv.getBoundingClientRect();for(const p of pins()){if((p.l|0)!==(st.layer|0))continue;const x=r.left+r.width/2+(p.x+.5-ms.cx)*ms.scale,y=r.top+r.height/2+(p.y+.5-ms.cy)*ms.scale-14;if(Math.hypot(e.clientX-x,e.clientY-y)<12)return p}return null}
function pinPop(p,isNew,ev){let d=$('vm30pop');if(d)d.remove();d=document.createElement('div');d.id='vm30pop';d.className='hpanel';
 d.innerHTML=`<h5>${isNew?'New pin':'Pin'}</h5><input id="vmPinT" maxlength="40" placeholder="Label" value="${esc(p.t||'')}"><div class="vmrow">${PCOLS.map((c,i)=>`<button class="vmc${(p.c|0)===i?' on':''}" data-c="${i}" style="background:${c}"></button>`).join('')}</div>
 <div class="vmrow">${PICONS.map((c,i)=>`<button class="btn sm vmi${(p.i|0)===i?' on':''}" data-i="${i}">${c}</button>`).join('')}</div><div class="vmrow"><button class="btn sm accept" data-a="ok">${isNew?'Place':'Save'}</button>${isNew?'':'<button class="btn sm" data-a="del">Remove</button>'}<button class="btn sm" data-a="x">Cancel</button></div>${isNew&&SC.Nisse25&&SC.Nisse25.list().length?'<div class="vmrow"><button class="btn sm" data-a="nis" title="Your working Nisse gather around this place">Nisse: gather here</button></div>':''}`;
 document.body.appendChild(d);d.style.left=Math.min(innerWidth-260,ev.clientX+8)+'px';d.style.top=Math.min(innerHeight-200,ev.clientY+8)+'px';
 const t=d.querySelector('#vmPinT');setTimeout(()=>t.focus(),20);d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')d.querySelector('[data-a=ok]').click();if(e.key==='Escape')d.remove()});
 d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{p.c=+b.dataset.c;d.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b))});
 d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{p.i=+b.dataset.i;d.querySelectorAll('[data-i]').forEach(x=>x.classList.toggle('on',x===b))});
 d.querySelector('[data-a=ok]').onclick=()=>{p.t=t.value.trim();if(isNew)pins().push(p);d.remove();G().dirty=true;SC.UI.refreshMap&&redraw()};
 const del=d.querySelector('[data-a=del]');if(del)del.onclick=()=>{const L=pins();const i=L.indexOf(p);if(i>=0)L.splice(i,1);d.remove();G().dirty=true;redraw()};d.querySelector('[data-a=x]').onclick=()=>d.remove();const nb=d.querySelector('[data-a=nis]');if(nb)nb.onclick=()=>{SC.Nisse25.spotAll([p.x+(p.l|0)*U(),p.y]);d.remove();redraw()}}
const redraw=()=>{if(lastCv&&lastCv.isConnected)VM.draw(lastCv,ms)};
function hook(){const cv=$('mapCv');if(!cv||cv._vm30)return;cv._vm30=1;
 cv.addEventListener('contextmenu',e=>{if(!VM.on()||st.view!=='region')return;e.preventDefault();const p=pinAt(cv,e);if(p){pinPop(p,false,e);return}const [x,y]=toTile(cv,e);const g=G();
  if(!g.fog.isExp(x+(st.layer|0)*U(),y)){SC.UI.log('Pins go on ground you have explored.');return}pinPop({x,y,l:st.layer|0,t:'',c:0,i:0},true,e)});
 cv.addEventListener('pointerdown',e=>{if(!VM.on()||e.button!==0)return;const p=pinAt(cv,e);if(p){dragPin=p;e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId)}},{capture:true});
 cv.addEventListener('pointermove',e=>{if(!VM.on())return;if(dragPin){const [x,y]=toTile(cv,e);if(G().fog.isExp(x+(st.layer|0)*U(),y)){dragPin.x=x;dragPin.y=y+1}e.stopImmediatePropagation();redraw();return}
  const h=pinAt(cv,e);if(h!==hoverPin){hoverPin=h;redraw()}const [x,y]=toTile(cv,e);cursor=[x,y];curEl()},{capture:true});
 cv.addEventListener('pointerup',e=>{if(dragPin){dragPin=null;G().dirty=true;e.stopImmediatePropagation();redraw()}},{capture:true});
 addEventListener('keydown',e=>{if(e.key!==' '||!SC.UI.isOpen||!SC.UI.isOpen('map'))return;const ae=document.activeElement;if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))return;e.preventDefault();e.stopImmediatePropagation();const m=G().me;ms.cx=SC.D26?SC.D26.sx(m.x):m.x;ms.cy=m.y;st.layer=SC.D26?SC.D26.depth(m.x):0;redraw()},true)}
// ---------- side panel ----------
let cursor=null,areaMemo={gv:-1,v:0};
function area(){const F=G().fog;if(areaMemo.gv===(F.gv|0)&&areaMemo.v)return areaMemo.v;let n=0;for(const a of F.m.values())for(let i=0;i<a.length;i++)n+=a[i];areaMemo={gv:F.gv|0,v:n};return n}
function layers(){const F=G().fog;const s=new Set([0]);for(const ck of F.chunks()){const cx=+ck.split(':')[0];const n=Math.floor(cx*SC.CH/U()+.5);if(n>0)s.add(n)}return [...s].sort((a,b)=>a-b)}
function curEl(){const e=$('vmCur');if(!e||!cursor)return;const g=G();const [x,y]=cursor;const X=x+(st.layer|0)*U();const ex=g.fog.isExp(X,y);let bn='';try{if(ex){const B=SC.BIOMES[g.world.biome(X,y)];bn=B?B.name:''}}catch(err){}
 e.textContent=`${x}, ${y} · ring ${SC.ringAtDist(SC.dist(x,y))}${st.layer?' · stratum '+st.layer:''}${ex?(bn?' · '+bn:''):' · unexplored'}`}
function panel(){const wrap=document.querySelector('#mapWin .mapwrap');if(!wrap)return;hook();let p=$('vm30');if(!p){p=document.createElement('div');p.id='vm30';wrap.appendChild(p)}
 const L=layers();const P=pins();const km=area()/1e6;const sig=JSON.stringify([st.view,st.layer,st.show,L,P.map(q=>[q.t,q.c,q.i,q.x,q.y,q.l]),Math.round(km*100)]);if(p._sig===sig){curEl();return}p._sig=sig;
 const chk=(k,n)=>`<label><input type="checkbox" data-s="${k}" ${st.show[k]?'checked':''}> ${n}</label>`;
 p.innerHTML=`<h5>View</h5><div class="vmrow"><button class="btn sm${st.view==='region'?' on':''}" data-v="region">Region</button><button class="btn sm${st.view==='world'?' on':''}" data-v="world">Whole world</button></div>
  <h5>Layer</h5><select id="vmLayer">${L.map(n=>`<option value="${n}" ${n===(st.layer|0)?'selected':''}>${n?'Stratum '+n:'Surface'}</option>`).join('')}</select>
  <h5>Show</h5><div class="vmshow">${chk('bio','Biome colours')}${chk('cont','Contours')}${chk('names','Biome names')}${chk('branch','Branches')}${chk('ring','Ring lines')}${chk('mark','Markers')}${chk('pins','Your pins')}</div>
  <h5>Your pins <small>right-click to place</small></h5><div class="vmpins">${P.length?P.map((q,i)=>`<div class="vmpin" data-p="${i}"><span style="color:${PCOLS[q.c|0]}">${PICONS[q.i|0]}</span> ${esc(q.t||'(no label)')}<small>${q.l?'S'+q.l+' · ':''}${q.x}, ${q.y}</small></div>`).join(''):'<p class="dim">None yet.</p>'}</div>
  <h5>Explored</h5><p class="dim">${km>=1?km.toFixed(2)+' km²':Math.round(km*1e6).toLocaleString()+' m²'} walked${G().fog.ra?` · everything to ring ${G().fog.ra} shown`:''}</p>
  <h5>Cursor</h5><p class="dim" id="vmCur">—</p>
  <h5>Travel</h5><p class="dim">Bridges are the main fast travel. The four start points round the Trunk link to each other; wayposts you've reached carry you on for a fare. Waystones guide.</p>`;
 p.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{st.view=b.dataset.v;saveSt();redraw()});
 p.querySelector('#vmLayer').onchange=e=>{st.layer=+e.target.value;redraw()};
 p.querySelectorAll('[data-s]').forEach(b=>b.onchange=()=>{st.show[b.dataset.s]=b.checked?1:0;saveSt();redraw()});
 p.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const q=P[+b.dataset.p];if(!q)return;st.view='region';st.layer=q.l|0;ms.cx=q.x;ms.cy=q.y;ms.scale=Math.max(ms.scale,6);ms.user=1;redraw()})}
})();
