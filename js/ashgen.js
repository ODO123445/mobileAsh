// mAsh — Ash's world function v2 ("golden rings"), drawn in mAsh's 2D tiles (0.13).
// Follows the GDD's World structure and the World function v2 spec, scaled down (r0 = 24 tiles instead of 250):
//  · 26 golden rings, R(n) = r0·φ^(n−1); the Trunk is rings 1–5, a solid wood mass crossed by tunnels.
//  · 14 Branch roots (7 major, 7 minor) from ring 4; every Branch forks at ring 6, then 1/φ² every two rings; sectors spread them.
//    Minor Branches end at ring 6 or 9 (seeded seam) in Ash groves; Boughs from ring 6 join neighbours into a lattice;
//    side branches and twigs sprout on demand. Every Branch sways. All of them carry the Bridge (2× speed in mAsh).
//  · Biomes from the Biome Sheet: unlock and fade rings, climate centres, elevation picks mountains, ley picks magic biomes,
//    in log-polar cells per band; ~12% of cells hold the biome's microbiome. Void and Mist on a coarser region grid; every Void
//    is ringed by Mist; Branches are the only way across a Void.
// Left out for now (mAsh): satellite Trunks in ring 26, Void Hollows, levitation. Bridge obstacles stay Ash-only (decided 5 Dec 2026).
// 0.21.9: Ash Giants (solid landmarks beside Branches) and seam flora in the Trunk's tunnels.
(function(){
'use strict';
const SC=globalThis.SC;const TK=SC.TK;const CH=SC.CH;
TK.TRUNK=13;TK.VOID=14;TK.MIST=15;TK.GIANT=16;
const PHI=(1+Math.sqrt(5))/2,TAU=Math.PI*2,LNPHI=Math.log(PHI);
// ---------- rings ----------
const r0=250,N=26;   /* 0.13.1: Ash's original scale, 1 tile = 1 m (0.13.0 used 24) */const RR=[0];for(let n=1;n<=N;n++)RR.push(r0*Math.pow(PHI,n-1));
SC.RING={r0,N,PHI,R:RR};
SC.ringRadius=n=>RR[SC.clamp(n|0,0,N)];
SC.ringAtDist=d=>{for(let n=1;n<=N;n++)if(d<=RR[n])return n;return N};
SC.ringWidth=n=>RR[n]-RR[n-1];
SC.uAtDist=d=>{const n=SC.ringAtDist(d);return n-1+SC.clamp((d-RR[n-1])/(RR[n]-RR[n-1]),0,1)};
SC.uAt=(x,y)=>SC.uAtDist(SC.dist(x,y));
SC.ringAt=(x,y)=>SC.ringAtDist(SC.dist(x,y));
SC.bandOfRing=n=>n<6?-1:n>=26?10:Math.floor((n-6)/2);
SC.TRUNK_R=RR[5];
SC.inTrunk=(x,y,pad)=>SC.dist(x,y)<RR[5]+(pad||0);
// levels and danger read u (the GDD's ring coordinate), not raw distance
SC.levelOfU=u=>Math.min(SC.MAXLVL||9001,1+Math.floor(Math.max(0,u-5)*4.2));
SC.levelAt=(x,y)=>SC.levelOfU(SC.uAt(x,y));
SC.lootDist=(x,y)=>45*(SC.levelAt(x,y)-1);   // rarity curves were tuned on distance; feed them the same scale levels use
const g=n=>Math.pow(10,(Math.max(6,Math.min(25,n))-6)/19);   // Ash's g(n): ×10 from ring 6 to ring 25
const SCALE=r0/250;
// ---------- the Biome Sheet (surface) ----------
// [name, unlocks, fades by, T, M, flags, microbiome name]
const SHEET=[['Barrow Meadow',6,13,55,45,'',''],['Birchwood',6,15,40,60,'',''],['Fjord Shallows',6,19,40,90,'low',''],['Sveppwood',6,17,55,80,'',''],['Pinewood',6,17,25,40,'',''],
 ['Moss Bog',8,19,35,95,'','Wisp Hollow'],['Myrkviðr',8,21,45,70,'dark','Hanging Tree'],['Ochre Downs',8,19,75,25,'',''],['Greyfell',8,17,50,65,'mountain',''],
 ['Jotun Highlands',10,23,20,30,'high',''],['Lindworm Fens',10,21,75,90,'',''],['Frostmark Glacier',10,25,5,50,'','Frost Geyser'],
 ['Alfheim Glade',12,21,55,55,'ley','Sunwell'],['Ironwood',12,23,50,20,'lowley','Verdigris Seep'],['Spore Barrens',12,23,65,15,'',''],
 ['Valkyr Heights',14,25,20,45,'high','Fulgurite Field'],['Dvergr Holds',14,23,25,25,'mountain',''],['Glimmerwood',16,25,45,85,'ley',''],['Salt Flats',16,25,85,5,'',''],
 ['Nifl Rime Wastes',18,25,5,85,'',''],['Surtsfell',18,25,90,10,'mountain',''],['Muspel Ember Fields',20,25,98,5,'',''],['Mímir\'s Mere',22,25,40,95,'ley2',''],['Canopy Crown',24,25,55,60,'ley3',''],
 // 0.23.1: provisional rows for the three 11 Dec biomes (rings, temperature and moisture to be confirmed in the Biome Sheet)
 ['Spruce Taiga',8,21,15,55,'',''],['Badlands',10,23,82,12,'',''],['Tundra',12,25,3,30,'','']];
const idx=n=>SC.BIOMES.findIndex(b=>b.name===n);
// 0.24.1: where villages may stand, and how often a 360-tile region holds one
SC.VILLAGE_BIOMES=['Barrow Meadow','Birchwood','Pinewood','Ochre Downs','Fjord Shallows','Spruce Taiga','Greyfell','Alfheim Glade'];SC.VILLAGE_CHANCE=.3;
SC.SHEET=SHEET.map(([n,un,fa,T,M,fl,mi])=>({bi:idx(n),name:n,un,fa,T,M,fl,micro:mi?idx(mi):-1})).filter(s=>s.bi>=0);
const K0=3;   // biomes across the first ring (WorldParams.BiomesAcrossFirstRing)
const kOf=b=>K0*Math.pow(PHI,b),MOf=b=>Math.max(3,Math.round(kOf(b)*TAU/LNPHI));
const pVoid=n=>n<8?0:Math.min(.18,.03+.01*(n-8)),pMist=n=>n<10?0:Math.min(.12,.03+.007*(n-10));
// ---------- the generator, one per world ----------
class AshGen{
 constructor(W){this.W=W;const s=W.seed;this.s=s;
  this.nT=SC.noise(s^0x51a1);this.nM=SC.noise(s^0x52b2);this.nE=SC.noise(s^0x53c3);this.nL=SC.noise(s^0x54d4);this.nW=SC.noise(s^0x55e5);this.nW2=SC.noise(s^0x56f6);this.nTun=SC.noise(s^0x5717);
  this.cellC=new Map();this.regC=new Map();this.sideC=new Map();
  this.buildTree();this.buildTrunk()}
 // ---------- Branch tree (generated once, in a fixed order) ----------
 buildTree(){const s=this.s;const H=(...a)=>SC.rng(SC.hseed(s,...a));
  const off=H('rootoff')()*TAU;const seam=Math.floor(H('minorroot')()*7);
  this.branches=[];this.groves=[];let id=0;
  const mk=(kind,parent,side)=>{const b={id:id++,kind,w:kind==='bough'?4:5,pts:[],live:true,side:side|0,lineage:parent?parent.lineage:id};this.branches.push(b);return b};
  let live=[];
  for(let j=0;j<14;j++){const major=j%2===0;const k=major?j/2:(j-1)/2;const b=mk(major?'major':'minor',null,j&1);b.a=off+j*TAU/14;b.sec=[b.a-TAU/28,b.a+TAU/28];
   if(!major){const kk=((k-seam)%7+7)%7;b.endRing=kk%2===0?6:9}b.pts.push([Math.cos(b.a)*RR[3],Math.sin(b.a)*RR[3]]);live.push(b)}
  const STEPS=8;
  for(let n=4;n<=25;n++){const r1=RR[n-1],r2=RR[n];
   // forks at the start of the ring
   if(n===6||(n>=7&&n%2===1)){const nl=[];for(const b of live){const f=n===6||H('fork',b.id,n)()<1/(PHI*PHI);
     if(!f){nl.push(b);continue}b.live=false;const [s0,s1]=b.sec;const mid=(s0+s1)/2;
     for(const [h,sec] of [[-1,[s0,mid]],[1,[mid,s1]]]){const c=mk(b.kind,b,b.side);c.endRing=b.endRing;c.lineage=b.lineage;c.a=b.a;c.sec=sec;c.pts.push(b.pts[b.pts.length-1].slice());c.kick=n===6?h:0;c.fresh=n;nl.push(c)}}
    live=nl}
   // sectors: after forks, each live Branch owns the angular span between the midpoints to its neighbours (the sector rule)
   if(n>6){const L=live.slice().sort((a,b)=>a.a-b.a);for(let i=0;i<L.length;i++){const p=L[(i-1+L.length)%L.length],q=L[(i+1)%L.length];
     let pa=p.a,qa=q.a;const a=L[i].a;if(pa>a)pa-=TAU;if(qa<a)qa+=TAU;if(L.length===1){pa=a-Math.PI;qa=a+Math.PI}if(L[i].fresh!==n)L[i].sec=[(pa+a)/2,(a+qa)/2]}}
   for(const b of live){const a0=b.a;let tgt=(b.sec[0]+b.sec[1])/2+(H('jit',b.id,n)()-.5)*.12*(b.sec[1]-b.sec[0]);tgt=a0+((tgt-a0+Math.PI)%TAU+TAU)%TAU-Math.PI;let cur=a0;
    for(let k=1;k<=STEPS;k++){const t=k/STEPS,r=r1+(r2-r1)*t;let a;
     if(b.kick&&n===6){cur+=b.kick*Math.tan(65*Math.PI/180)*((r2-r1)/STEPS)/r*Math.max(0,1-t/.4);const w=t*t;a=cur*(1-w)+tgt*w}   // leaves at 65° from radial, then curves back toward its half-sector
     else a=a0+(tgt-a0)*(1-Math.pow(1-t,2));
     b.pts.push([Math.cos(a)*r,Math.sin(a)*r]);b.a=a}}
   // minor Branches end in groves
   live=live.filter(b=>{if(b.kind==='minor'&&b.endRing===n){b.live=false;const e=b.pts[b.pts.length-1];this.groves.push({x:Math.round(e[0]),y:Math.round(e[1]),id:b.id,r:20+Math.floor(H('grove',b.id)()*11)})   /* Ash: radius 20–30 */;return false}return true})}
  for(const b of this.branches)this.finish(b);
  // Boughs, in generation order, clipped at the first Branch they meet (the lattice)
  this.index();
  const boughs=[];for(const b of this.branches.slice()){if(b.kind!=='major'&&b.kind!=='minor')continue;let side=b.side;
   for(let i=1;i<b.pts.length;i++){const P=b.pts[i-1],Q=b.pts[i];const n=SC.ringAtDist(SC.dist(P[0],P[1]));if(n<6)continue;const W=SC.ringWidth(n),len=Math.hypot(Q[0]-P[0],Q[1]-P[1]);
    const mean=.5*W,slots=Math.max(1,Math.round(len/(.7*mean)));
    for(let k=0;k<slots;k++){const R=H('bough',b.id,i,k);if(R()>=.45)continue;side=1-side;const t=(k+.5)/slots,x=P[0]+(Q[0]-P[0])*t,y=P[1]+(Q[1]-P[1])*t;
     const dir=Math.atan2(Q[1]-P[1],Q[0]-P[0]),ang=dir+(side?1:-1)*(30+R()*10)*Math.PI/180,L=Math.max(10,mean*(.7+R()*.6));
     const bb={id:id++,kind:'bough',w:4,pts:[[x,y]],side,lineage:b.lineage};let a=ang,cx=x,cy=y;
     for(let s=1;s<=6;s++){a+=(dir-a)*.08;cx+=Math.cos(a)*L/6;cy+=Math.sin(a)*L/6;bb.pts.push([cx,cy])}
     this.clip(bb,b);this.finish(bb);if(bb.pts.length>1){this.branches.push(bb);this.addIndex(bb);boughs.push(bb)}}}}
 }
 finish(b){b.cum=[0];for(let i=1;i<b.pts.length;i++)b.cum.push(b.cum[i-1]+Math.hypot(b.pts[i][0]-b.pts[i-1][0],b.pts[i][1]-b.pts[i-1][1]));b.L=b.cum[b.cum.length-1];
  const R=SC.rng(SC.hseed(this.s,'sway',b.id));const sz=b.kind==='bough'?1.5:b.kind==='side'||b.kind==='twig'?2:1;
  const lam=b.kind==='bough'?300+R()*150:b.kind==='side'||b.kind==='twig'?120+R()*80:600+R()*300;
  b.A=Math.min(sz*b.w,b.kind==='major'||b.kind==='minor'?5:sz*b.w*.8);b.lam=Math.max(14,lam*SCALE);b.ph=R()*TAU}
 // a Bough ends where it meets another lineage (generation order: the earlier Branch stays whole)
 clip(bb,parent){const pts=bb.pts;for(let i=1;i<pts.length;i++){const P=pts[i-1],Q=pts[i];
   for(const sg of this.candidates((P[0]+Q[0])/2,(P[1]+Q[1])/2,Math.hypot(Q[0]-P[0],Q[1]-P[1])/2+8)){const o=sg.b;if(o===parent||o.lineage===bb.lineage)continue;
    const A=o.pts[sg.i-1],B=o.pts[sg.i];const hit=segX(P,Q,A,B);if(hit){pts.length=i;pts.push(hit);return}}}}
 // ---------- spatial index: segments by ring and angle bin ----------
 index(){this.idx=new Map();for(const b of this.branches)this.addIndex(b)}
 addIndex(b){for(let i=1;i<b.pts.length;i++){const P=b.pts[i-1],Q=b.pts[i];const pad=b.w+b.A+2;
   const d0=Math.min(SC.dist(P[0],P[1]),SC.dist(Q[0],Q[1]))-pad,d1=Math.max(SC.dist(P[0],P[1]),SC.dist(Q[0],Q[1]))+pad;
   const n0=SC.ringAtDist(Math.max(0,d0)),n1=SC.ringAtDist(d1);const a0=Math.atan2(P[1],P[0]),a1=Math.atan2(Q[1],Q[0]);
   let lo=Math.min(a0,a1),hi=Math.max(a0,a1);if(hi-lo>Math.PI){const t=lo;lo=hi;hi=t+TAU}const ap=pad/Math.max(20,d0);lo-=ap;hi+=ap;
   for(let n=n0;n<=n1;n++){const NB=this.nb(n);const b0=Math.floor((lo/TAU)*NB),b1=Math.floor((hi/TAU)*NB);for(let k=b0;k<=b1&&k<=b0+NB;k++){const key=n*100000+((k%NB)+NB)%NB;let l=this.idx.get(key);if(!l)this.idx.set(key,l=[]);l.push({b,i})}}}}
 nb(n){return Math.min(4096,Math.max(32,Math.round(RR[n]/20)))}
 candidates(x,y,rad){const d=SC.dist(x,y);const n0=SC.ringAtDist(Math.max(0,d-rad)),n1=SC.ringAtDist(d+rad);const a=Math.atan2(y,x),ap=rad/Math.max(20,d-rad);const out=new Set();
  for(let n=n0;n<=n1;n++){const NB=this.nb(n);const b0=Math.floor(((a-ap)/TAU)*NB),b1=Math.floor(((a+ap)/TAU)*NB);for(let k=b0;k<=b1&&k<=b0+NB;k++){const l=this.idx.get(n*100000+((k%NB)+NB)%NB);if(l)for(const s of l)out.add(s)}}
  return out}
 // side branches and twigs off one parent segment, made on demand and cached
 sprouts(b,i){const key=b.id+':'+i;let out=this.sideC.get(key);if(out)return out;out=[];this.sideC.set(key,out);
  const P=b.pts[i-1],Q=b.pts[i];const n=SC.ringAtDist(SC.dist(P[0],P[1]));if(n<6)return out;const len=Math.hypot(Q[0]-P[0],Q[1]-P[1]);const gap=40*g(n);/* Ash's spacing */const slots=Math.floor(len/gap);
  const dir=Math.atan2(Q[1]-P[1],Q[0]-P[0]);
  const make=(kind,x,y,a,L,R)=>{const c={id:1e7+b.id*997+i*31+out.length,kind,w:kind==='side'?3:2,pts:[[x,y]]};let cx=x,cy=y,aa=a;for(let s=1;s<=4;s++){aa+=(R()-.5)*.25;cx+=Math.cos(aa)*L/4;cy+=Math.sin(aa)*L/4;c.pts.push([cx,cy])}this.finish(c);out.push(c);return c};
  for(let k=0;k<slots;k++){const R=SC.rng(SC.hseed(this.s,'sprout',b.id,i,k));const roll=R();if(roll>=.8)continue;const t=(k+.5)/slots,x=P[0]+(Q[0]-P[0])*t,y=P[1]+(Q[1]-P[1])*t;
   const sd=R()<.5?1:-1,a=dir+sd*(35+R()*25)*Math.PI/180;const L=(87+R()*88)*g(n)*SCALE;
   if(roll<.55){const c=make('side',x,y,a,Math.max(8,L),R);if(R()<.6){const tt=.4+R()*.4,j=Math.floor(tt*4);const p=c.pts[Math.min(4,j)];make('twig',p[0],p[1],a-sd*(35+R()*25)*Math.PI/180,Math.max(5,L*.55),R)}}
   else make('twig',x,y,a,Math.max(5,L*.6),R)}
  return out}
 // ---------- the Trunk: solid wood, tunnels, a few halls ----------
 buildTrunk(){const R=SC.rng(SC.hseed(this.s,'trunk'));this.rootAng=[];for(let j=0;j<14;j++)this.rootAng.push(this.branches[j].pts[0]);
  const ra=this.branches.slice(0,14).map(b=>Math.atan2(b.pts[0][1],b.pts[0][0]));
  this.radial=[];for(let j=0;j<14;j++){const a0=ra[j],a1=ra[(j+1)%14]+(j===13?TAU:0);const base=a0+((a1-a0+TAU)%TAU)*.5;this.radial.push({a:base+(R()-.5)*.08,r0:RR[1]+3,r1:RR[5]+2,ph:R()*99})}
  // 24 radial tunnels in all (three times the 8 worn paths they replace): the 14 between the roots, and 10 more from the mid rings
  for(let k=0;k<10;k++){this.radial.push({a:R()*TAU,r0:RR[2]+(R()*.5)*(RR[3]-RR[2]),r1:RR[5]+2,ph:R()*99})}
  this.circ=[{r:RR[1]+4,arcs:[[0,TAU]]}];for(const rr of [(RR[2]+RR[3])/2,(RR[3]+RR[4])/2,(RR[4]+RR[5])/2]){const arcs=[];let a=R()*TAU;const end=a+TAU;while(a<end){const l=.5+R()*1.4;arcs.push([a,a+l]);a+=l+.15+R()*.5}this.circ.push({r:rr,arcs})}
  this.halls=[];for(let k=0;k<12;k++){const t=this.radial[Math.floor(R()*14)];const rr=RR[2]+R()*(RR[5]-RR[2]-10);this.halls.push({x:Math.cos(t.a)*rr,y:Math.sin(t.a)*rr,r:12+R()*8})}
  // the waking camp: just outside the Trunk, beside the first major root
  const a=ra[0],ex=RR[5]+8;const px=-Math.sin(a),py=Math.cos(a);this.spawn=[Math.round(Math.cos(a)*ex+px*13),Math.round(Math.sin(a)*ex+py*13)];this.campA=a}
 trunkTile(x,y,d){if(d<=RR[1])return TK.TRUNK;const a=Math.atan2(y,x);
  for(const h of this.halls)if((x-h.x)*(x-h.x)+(y-h.y)*(y-h.y)<h.r*h.r)return TK.FLOOR;
  for(const c of this.circ){if(Math.abs(d-c.r)>1.6)continue;for(const [a0,a1] of c.arcs){let aa=a;while(aa<a0)aa+=TAU;if(aa<=a1)return TK.FLOOR}}
  for(const t of this.radial){if(d<t.r0||d>t.r1)continue;let da=a-t.a;da=((da+Math.PI)%TAU+TAU)%TAU-Math.PI;const wig=(SC.fbm(this.nTun,d/14,t.ph,2)-.5)*5;if(Math.abs(da*d-wig)<1.6)return TK.FLOOR}
  return TK.TRUNK}
 // ---------- Branches at a tile ----------
 branchSegs(x0,y0,x1,y1){const cx=(x0+x1)/2,cy=(y0+y1)/2,rad=Math.hypot(x1-x0,y1-y0)/2;const d=SC.dist(cx,cy);const n=SC.ringAtDist(d);
  const reach=n>=6?(175*g(n+1)*SCALE+12):0;const main=[...this.candidates(cx,cy,rad+12+reach)];const all=main.slice();
  if(n>=6||d+rad>RR[5])for(const s of main){if(s.b.kind==='side'||s.b.kind==='twig')continue;for(const c of this.sprouts(s.b,s.i))for(let i=1;i<c.pts.length;i++)all.push({b:c,i})}
  // keep only segments whose swayed band can touch this box
  return all.filter(sg=>{const b=sg.b,P=b.pts[sg.i-1],Q=b.pts[sg.i];const p=b.w/2+b.A+1;return Math.max(P[0],Q[0])+p>=x0&&Math.min(P[0],Q[0])-p<=x1&&Math.max(P[1],Q[1])+p>=y0&&Math.min(P[1],Q[1])-p<=y1})}
 onBranch(x,y,segs){for(const sg of segs){const b=sg.b,P=b.pts[sg.i-1],Q=b.pts[sg.i];const dx=Q[0]-P[0],dy=Q[1]-P[1],l2=dx*dx+dy*dy;if(!l2)continue;
   let t=((x-P[0])*dx+(y-P[1])*dy)/l2;if(t<-.02||t>1.02)continue;t=SC.clamp(t,0,1);const l=Math.sqrt(l2);const sd=((x-P[0])*dy-(y-P[1])*dx)/l;
   const s=b.cum[sg.i-1]+t*l;const env=Math.min(1,s/(b.lam/2),(b.L-s)/(b.lam/2));const off=b.A*Math.max(0,env)*Math.sin(TAU*s/b.lam+b.ph);
   if(Math.abs(sd-off)<=b.w/2)return b}return null}
 // ---------- Ash Giants (GDD Branch flora: 4–8 m wide, an extension of the Branch) ----------
 // Seeded slots every 46 tiles along each Branch segment; about one slot in three grows a Giant on one side,
 // radius 2–4 tiles, standing just clear of the Branch's swayed band. Not on twigs, not in the Trunk.
 giantsOf(sg){const b=sg.b;if(b.kind==='twig')return [];const key=(b.id!=null?b.id:'s'+Math.round(b.pts[0][0])+','+Math.round(b.pts[0][1]))+':'+sg.i;this.gC=this.gC||new Map();let L=this.gC.get(key);if(L)return L;L=[];
  const P=b.pts[sg.i-1],Q=b.pts[sg.i];const dx=Q[0]-P[0],dy=Q[1]-P[1],l=Math.hypot(dx,dy);if(l>1){const nx=dy/l,ny=-dx/l;const SP=SC.T('giant.space'),GC=SC.T('giant.chance'),R0=SC.T('giant.rmin'),R1=Math.max(R0,SC.T('giant.rmax'));const slots=Math.floor(l/SP);
   for(let k=0;k<slots;k++){const R=SC.rng(SC.hseed(this.s,'giant',key,k));if(R()>GC)continue;const t=(k+.3+R()*.4)*SP/l;if(t<=0||t>=1)continue;const sl=b.cum[sg.i-1]+t*l;
    const env=Math.min(1,sl/(b.lam/2),(b.L-sl)/(b.lam/2));const off=b.A*Math.max(0,env)*Math.sin(TAU*sl/b.lam+b.ph);/* 0.23.1 (GDD 14 Dec 2026): Giants read as branches of Yggdrasil rising up: larger away from the Trunk (×1 at ring 6 to ×1.6 at ring 26), each joined to its Branch by a bark lead-up of 2–4 tiles */const bx=P[0]+dx*t+nx*off,by=P[1]+dy*t+ny*off;const gsz=1+.6*SC.clamp((SC.ringAtDist(SC.dist(bx,by))-6)/20,0,1);const r=(R0+R()*(R1-R0))*gsz;const side=R()<.5?-1:1;const lead=2+R()*2;const o=off+side*(b.w/2+lead+r);
    const x=P[0]+dx*t+nx*o,y=P[1]+dy*t+ny*o;if(SC.dist(x,y)<=RR[5]+r+6)continue;const S=this.spawn;if(S&&Math.hypot(x-S[0],y-S[1])<14)continue;
    /* a curving or crossing Branch must not run through it */const near=this.branchSegs(x-r-2,y-r-2,x+r+2,y+r+2);let hit=false;for(let q=0;q<=16&&!hit;q++){const aa=q/16*TAU,rr=q===16?0:r+.7;if(this.onBranch(x+Math.cos(aa)*rr,y+Math.sin(aa)*rr,near))hit=true}if(hit)continue;
    L.push({x,y,r,id:key+'#'+k,ax:bx,ay:by,lw:Math.max(2,Math.min(3.2,r*.9))})}}
  if(this.gC.size>8000)this.gC.clear();this.gC.set(key,L);return L}
 leadAt(x,y,segs){for(const sg of segs)for(const gt of this.giantsOf(sg)){if(gt.ax==null)continue;const vx=gt.x-gt.ax,vy=gt.y-gt.ay,L2=vx*vx+vy*vy;if(!L2)continue;const t=((x-gt.ax)*vx+(y-gt.ay)*vy)/L2;if(t<0||t>1)continue;const px=gt.ax+vx*t-x,py=gt.ay+vy*t-y;const w=gt.lw*(1-.35*t);if(px*px+py*py<=w*w/4)return gt}return null}
 giantAt(x,y,segs){for(const sg of segs)for(const gt of this.giantsOf(sg)){const dx=x-gt.x,dy=y-gt.y;if(dx*dx+dy*dy<=gt.r*gt.r)return gt}return null}
 giantsNear(x0,y0,x1,y1){const segs=this.branchSegs(x0-16,y0-16,x1+16,y1+16);const out=[],seen=new Set();for(const sg of segs)for(const gt of this.giantsOf(sg)){if(seen.has(gt.id))continue;seen.add(gt.id);if(gt.x+gt.r>=x0&&gt.x-gt.r<=x1&&gt.y+gt.r>=y0&&gt.y-gt.r<=y1)out.push(gt)}return out}
 // ---------- biomes: log-polar cells per band ----------
 cellAt(x,y){const d=SC.dist(x,y);if(d<=RR[5])return null;
  const wob=(SC.fbm(this.nW,x/Math.max(30,d*.12),y/Math.max(30,d*.12),2)-.5)*.3;   // ±0.15 W wobble on the ring coordinate
  const u=SC.uAtDist(d)+wob;const n=SC.clamp(Math.floor(u)+1,6,26);const beta=SC.bandOfRing(n);const k=kOf(Math.min(beta,9)),M=MOf(Math.min(beta,9));
  const th=Math.atan2(y,x);const turns=((th/TAU)%1+1)%1;const a=u*k,b=turns*M;const ia=Math.floor(a),ib=Math.floor(b);let best=1e9,bc=null;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const A=ia+i,B=((ib+j)%M+M)%M;const c=this.cell(beta,A,B,k,M);let db=b-(c.pb);if(db>M/2)db-=M;if(db<-M/2)db+=M;const da=a-c.pa;const dd=da*da+db*db;if(dd<best){best=dd;bc=c}}
  return {c:bc,dist:Math.sqrt(best),n,u,beta,k,M}}
 cell(beta,A,B,k,M){const key=(beta*40000+A+20000)*20000+B;let c=this.cellC.get(key);if(c)return c;const R=SC.rng(SC.hseed(this.s,'bcell',beta,A,B));
  const pa=A+.15+R()*.7,pb=B+.15+R()*.7;const u=pa/k,th=pb/M*TAU;const n=SC.clamp(Math.floor(u)+1,6,26);const d=RR[n-1]+(u-(n-1))*(RR[n]-RR[n-1]);const cx=Math.cos(th)*d,cy=Math.sin(th)*d;
  c={pa,pb,bi:this.pickBiome(cx,cy,n,u,R),micro:R()<.12};if(c.micro){const S=SC.SHEET.find(s=>s.bi===c.bi);c.mbi=S&&S.micro>=0?S.micro:-1}
  if(this.cellC.size>20000)this.cellC.clear();this.cellC.set(key,c);return c}
 sample(nz,x,y,d,c){const v=SC.fbm(nz,x/(d*.16+30),y/(d*.16+30),3);return SC.clamp((v-.5)*(c||2.2)+.5,0,1)}
 pickBiome(x,y,n,u,R){if(n>=26)return idx('Canopy Crown');const d=Math.max(1,SC.dist(x,y));const t=SC.clamp((n-6)/19,0,1);const lo=10-10*t,hi=90+10*t;
  const T=lo+(hi-lo)*this.sample(this.nT,x,y,d),Mo=lo+(hi-lo)*this.sample(this.nM,x+500,y-300,d),E=this.sample(this.nE,x-900,y+200,d,1.8),L=this.sample(this.nL,x+1300,y+700,d,1.8);
  const ringf=u+1;const act=SC.SHEET.filter(s=>n>=s.un&&ringf<s.fa+.0001);
  const fade=s=>SC.clamp((s.fa-ringf)/2,0,1);
  let pool=null;if(E>.8)pool=act.filter(s=>s.fl==='mountain');if((!pool||!pool.length)&&L>.8)pool=act.filter(s=>/^ley/.test(s.fl));
  if(!pool||!pool.length)pool=act.filter(s=>s.fl!=='mountain'&&!/^ley/.test(s.fl));if(!pool.length)pool=act;if(!pool.length)return idx('Barrow Meadow');
  let best=1e9,bb=pool[0];for(const s of pool){let dd=Math.hypot(T-s.T,Mo-s.M);
   if(s.fl==='high')dd+=(1-E)*25*.25*4;if(s.fl==='low')dd+=E*25*.25*4;if(s.fl==='lowley')dd+=L*25*.25*4;
   if(SC.bandOfRing(s.un)===SC.bandOfRing(n))dd-=8;   // frontier bonus: a new biome shows where it first appears
   const f=fade(s);if(f<=0)continue;dd=dd/f+(R()-.5)*6;if(dd<best){best=dd;bb=s}}
  return bb.bi}
 // ---------- Void and Mist: a coarser region grid ----------
 regionAt(x,y,cellInfo){const ci=cellInfo;if(!ci)return 0;const kR=ci.k/3,MR=Math.max(3,Math.round(kR*TAU/LNPHI));const u=ci.u;const th=Math.atan2(y,x);const turns=((th/TAU)%1+1)%1;
  const a=u*kR,b=turns*MR;const ia=Math.floor(a),ib=Math.floor(b);let d1=1e9,d2=1e9,t1=0,vd=1e9;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const A=ia+i,B=((ib+j)%MR+MR)%MR;const key=(ci.beta*40000+A+20000)*20000+B;let r=this.regC.get(key);
   if(!r){const R=SC.rng(SC.hseed(this.s,'region',ci.beta,A,B));const pa=A+.15+R()*.7,pb=B+.15+R()*.7;const ru=pa/kR;const rn=SC.clamp(Math.floor(ru)+1,6,26);const roll=R();
    r={pa,pb,t:roll<pVoid(rn)?2:roll<pVoid(rn)+pMist(rn)?1:0};if(this.regC.size>20000)this.regC.clear();this.regC.set(key,r)}
   let db=b-r.pb;if(db>MR/2)db-=MR;if(db<-MR/2)db+=MR;const da=a-r.pa;const dd=Math.sqrt(da*da+db*db);
   if(dd<d1){d2=d1;d1=dd;t1=r.t}else if(dd<d2)d2=dd;if(r.t===2&&dd<vd)vd=dd}
  if(t1===0&&vd<1e9&&vd-d1<.28)return 1;   // the Mist fringe: land within 0.14 region units of a Void
  return t1}
 // ---------- 0.24.1: simple seeded villages (placeholders, MedievalVillage pack) ----------
 // one candidate per 360-tile region, in settled biomes away from the Trunk and the Branches: a well in a cobbled plaza,
 // 3–6 buildings round it with dirt paths to their doors, and props between them
 villageAt(x,y){const VS=360,i=Math.floor(x/VS),j=Math.floor(y/VS);return this.village(i,j)}
 village(i,j){const key=i*100003+j;this.vC=this.vC||new Map();if(this.vC.has(key))return this.vC.get(key);let v=null;
  const R=SC.rng(SC.hseed(this.s,'vil',i,j));const VS=360;
  if(R()<SC.VILLAGE_CHANCE){const cx=Math.round(i*VS+VS*(.25+R()*.5)),cy=Math.round(j*VS+VS*(.25+R()*.5));const d=SC.dist(cx,cy);
   if(d>RR[5]+80){const ci=this.cellAt(cx,cy);const B=SC.BIOMES[ci.c.bi];
    if(B&&SC.VILLAGE_BIOMES.includes(B.name)&&this.regionAt(cx,cy,ci)===0){const near=this.branchSegs(cx-18,cy-18,cx+18,cy+18);let hit=false;
     for(let q=0;q<24&&!hit;q++){const a=q/24*TAU;for(const rr of [0,6,12,17])if(this.onBranch(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,near)){hit=true;break}}
     if(!hit){const KINDS=['cottage_clay','cottage_slate','cottage_thatch','cottage_thatch','barn','coop','stall'];const FP={cottage_clay:[3,2],cottage_slate:[3,2],cottage_thatch:[3,2],barn:[2,2],coop:[1,1],stall:[1,1]};
      const n=3+Math.floor(R()*4);const bl=[];const a0=R()*TAU;
      for(let k=0;k<n;k++){const kind=KINDS[Math.floor(R()*KINDS.length)];const a=a0+k*TAU/n+(R()-.5)*.4,r=7+R()*3;const bx=Math.round(cx+Math.cos(a)*r),by=Math.round(cy+Math.sin(a)*r*.8);
       const [w,dd]=FP[kind];const x0=bx-Math.floor(w/2),y0=by-dd+1;if(bl.some(b=>x0<b.x0+b.w+1&&x0+w+1>b.x0&&y0<b.y0+b.d+1&&y0+dd+1>b.y0))continue;bl.push({kind,x0,y0,w,d:dd,ax:bx,ay:by})}
      const PROPS=['barrel','basket_apples','basket_cabbages','bench','bucket','chopping_block','crate','firewood_stack','hand_cart_loaded','hay_bale','hay_bales_stack','lamp_post','leaning_tools','notice_board','sack_pile','scarecrow','signpost','water_trough','tree_apple','tree_oak'];
      const pr=[];const np=5+Math.floor(R()*6);for(let k=0;k<np;k++){const a=R()*TAU,r=3+R()*10;const px=Math.round(cx+Math.cos(a)*r),py=Math.round(cy+Math.sin(a)*r*.8);
       if(bl.some(b=>px>=b.x0-1&&px<b.x0+b.w+1&&py>=b.y0-1&&py<=b.y0+b.d))continue;if(Math.abs(px-cx)<=1&&Math.abs(py-cy)<=1)continue;pr.push({kind:PROPS[Math.floor(R()*PROPS.length)],x:px,y:py})}
      v={id:i+','+j,cx,cy,bi:ci.c.bi,bl,pr,r:15}}}}}
  if(this.vC.size>400)this.vC.clear();this.vC.set(key,v);return v}
 villagesIn(x0,y0,x1,y1){const VS=360,out=[];for(let j=Math.floor((y0-20)/VS);j<=Math.floor((y1+20)/VS);j++)for(let i=Math.floor((x0-20)/VS);i<=Math.floor((x1+20)/VS);i++){const v=this.village(i,j);if(v)out.push(v)}return out}
 // what a village makes of a tile: 'b' a building's footprint (solid), 'p' plaza or path, or null
 villageTile(x,y){const v=this.villageAt(x,y);if(!v)return null;const dx=x-v.cx,dy=y-v.cy;if(dx*dx+dy*dy>v.r*v.r*1.4)return null;
  for(const b of v.bl)if(x>=b.x0&&x<b.x0+b.w&&y>=b.y0&&y<b.y0+b.d)return 'b';if(Math.abs(dx)<=2&&Math.abs(dy)<=2)return 'p';
  for(const b of v.bl){const tx=b.ax,ty=b.y0+b.d;const vx=tx-v.cx,vy=ty-v.cy,L2=vx*vx+vy*vy;if(!L2)continue;const t=SC.clamp((dx*vx+dy*vy)/L2,0,1);const ex=v.cx+vx*t-x,ey=v.cy+vy*t-y;if(ex*ex+ey*ey<=.6)return 'p'}
  return null}
 // ---------- one tile ----------
 tile(W,x,y,segs){const d=SC.dist(x,y);
  if(d<=RR[5]){if(d>=RR[3]-.5&&this.onBranch(x,y,segs))return [TK.PATH,this.trunkBiome];return [this.trunkTile(x,y,d),this.trunkBiome]}
  const ci=this.cellAt(x,y);let bi=ci.c.bi;if(ci.c.micro&&ci.c.mbi>=0&&ci.dist<.32)bi=ci.c.mbi;
  const br=this.onBranch(x,y,segs);if(br)return [TK.PATH,bi];
  {const vt=this.villageTile(x,y);if(vt)return [vt==='p'?TK.G2:TK.G,bi]}   /* village ground: cleared of trees, rocks and water */
  const reg=this.regionAt(x,y,ci);if(reg===2)return [TK.VOID,bi];if(reg===1)return [TK.MIST,bi];
  if(this.giantAt(x,y,segs))return [TK.GIANT,bi];
  if(this.leadAt(x,y,segs))return [TK.PATH,bi];
  for(const gv of this.groves){const dd=(x-gv.x)*(x-gv.x)+(y-gv.y)*(y-gv.y);if(dd<=gv.r*gv.r){if(dd<=gv.r*gv.r*.06)return [TK.WATER,bi];if(dd>=(gv.r-1.2)*(gv.r-1.2)&&SC.h2(x,y,this.s^91)<.35)return [TK.TREE,bi];return [SC.h2(x,y,this.s^92)<.2?TK.DET:TK.G,bi]}}
  // the waking camp: a clearing round the fire
  {const S=this.spawn;const dx=x-S[0],dy=y-(S[1]-2);if(dx*dx+dy*dy<=42)return [SC.h2(x,y,this.s)<.1?TK.DET:TK.G,bi]}
  // beside the Trunk: a clear ring of bark-strewn ground where you wake
  if(d<RR[5]+5)return [SC.h2(x,y,this.s)<.12?TK.DET:TK.G,bi];
  return [W.genTile(x,y,bi),bi]}
}
function segX(P,Q,A,B){const r=[Q[0]-P[0],Q[1]-P[1]],s=[B[0]-A[0],B[1]-A[1]];const den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return null;
 const t=((A[0]-P[0])*s[1]-(A[1]-P[1])*s[0])/den,u=((A[0]-P[0])*r[1]-(A[1]-P[1])*r[0])/den;if(t>.05&&t<=1&&u>=0&&u<=1)return [P[0]+r[0]*t,P[1]+r[1]*t];return null}
SC.AshGen=AshGen;
// ---------- hook into the World ----------
const W=SC.World.prototype;
Object.defineProperty(W,'gen',{get(){if(!this._gen){this._gen=new AshGen(this);this._gen.trunkBiome=idx('Barrow Meadow')}return this._gen}});
Object.defineProperty(W,'spawn',{get(){return this.gen.spawn}});
W.onRoad=function(x,y){return this.tile(x,y)===TK.PATH};
W.biomeAt=function(x,y){return this.biome(x,y)};
const oSolid=W.solidKind;W.solidKind=function(t,bi){return t===TK.TRUNK||t===TK.VOID||t===TK.GIANT||oSolid.call(this,t,bi)};
W.fillChunk=function(c){const x0=c.cx*CH,y0=c.cy*CH;const G=this.gen;const segs=G.branchSegs(x0-16,y0-16,x0+CH+16,y0+CH+16);
 for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const [t,b]=G.tile(this,x0+i,y0+j,segs);c.t[j*CH+i]=t;c.b[j*CH+i]=b}};
const oCol=W.colorTB;W.colorTB=function(t,b,x,y){if(t===TK.TRUNK){const n=SC.ringAt(x,y);return ['#4a3220','#5a3c26','#4e3522','#5e4028','#523824'][n%5]}if(t===TK.VOID)return '#08060e';if(t===TK.GIANT)return ['#4a3422','#523a26','#46301f'][(((x*3+y)%3)+3)%3];if(t===TK.MIST)return '#b8bcc8';return oCol.call(this,t,b,x,y)};
// 0.13.2: colours for a chunk sampled every st tiles, straight from the generator (no chunk is built or cached), for far-out map views
W.sampleChunk=function(cx,cy,st){const x0=cx*CH,y0=cy*CH,n=CH/st,out=new Array(n*n);const c=this.chunks.get(cx+':'+cy);
 const segs=c?null:this.gen.branchSegs(x0-16,y0-16,x0+CH+16,y0+CH+16);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=x0+i*st,y=y0+j*st;let t,b;if(c){t=c.t[(j*st)*CH+i*st];b=c.b[(j*st)*CH+i*st]}else{const r=this.gen.tile(this,x,y,segs);t=r[0];b=r[1]}out[j*n+i]=this.colorTB(t,b,x,y)}
 return out};
})();
