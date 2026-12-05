// mAsh — overhead canopy shadows (0.21.3), after the GDD's overhead canopy (decided 23 Nov 2026):
// 2–4 seeded layers of branch shadows above the ground. The highest layer (Yggdrasil's long branches) is the most
// blurred and scrolls slowest; each lower layer is sharper and scrolls faster, as nearer branches would.
// A faint layer of sun shafts slants with the time of day, under the shadows. Cosmetic, seeded so everyone sees the same.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;
// highest first: cell size in tiles, canvas px per world unit, blur (canvas px), scroll factor (ground = 1), sun travel (world units over one day), shadow alpha
const LAYERS=[
 {cell:160,res:.024,blur:3.2,f:.55,drift:524,a:.25,kind:'bough'},
 {cell:100,res:.04,blur:2.0,f:.75,drift:916,a:.25,kind:'branch'},
 {cell:60,res:.064,blur:1.1,f:.95,drift:1527,a:.27,kind:'twig'},
 {cell:40,res:.1,blur:.5, f:1.12,drift:2400,a:.25,kind:'leaf'}];
const C=SC.Canopy={};
const cache=new Map();let cv=null,ctx=null;const alphaNow=[0,0,0,0];let rayA=0,lastT=0;
function cellRNG(seed,L,cx,cy){return SC.rng(SC.hseed(seed,'canopy',L,cx,cy))}
// one cell's shapes, in world units relative to the cell's corner; each may reach up to a cell beyond its own
function shapes(seed,L,cx,cy){const D=LAYERS[L],W=D.cell*16,R=cellRNG(seed,L,cx,cy);const out=[];
 const n=D.kind==='bough'?(R()<.7?1:2):D.kind==='branch'?1+Math.floor(R()*3):D.kind==='twig'?2+Math.floor(R()*3):3+Math.floor(R()*4);
 for(let i=0;i<n;i++){const x=R()*W,y=R()*W,a=R()*Math.PI*2,len=W*(D.kind==='bough'?.55+R()*.3:D.kind==='branch'?.45+R()*.35:D.kind==='twig'?.3+R()*.35:.15+R()*.2);   /* kept within a cell's reach so neighbouring cells always cover it */
  const w=2.5*(D.kind==='bough'?110+R()*90:D.kind==='branch'?38+R()*30:D.kind==='twig'?10+R()*10:4+R()*4);const bend=(R()-.5)*.7;
  const kids=[];const nk=D.kind==='bough'?2+Math.floor(R()*3):D.kind==='leaf'?0:1+Math.floor(R()*3);
  for(let k=0;k<nk;k++)kids.push({t:.25+R()*.6,a:(R()<.5?-1:1)*(.4+R()*.7),len:len*(.18+R()*.17),w:w*(.3+R()*.25)});
  const leaves=[];const nl=D.kind==='leaf'?5+Math.floor(R()*6):D.kind==='twig'?3+Math.floor(R()*4):D.kind==='branch'?2+Math.floor(R()*3):0;
  for(let k=0;k<nl;k++)leaves.push({t:R(),o:(R()-.5)*w*3.5,r:2.5*(D.kind==='leaf'?10:D.kind==='twig'?18:34)*(.6+R()*.8)});
  out.push({x,y,a,len,w,bend,kids,leaves})}
 return out}
function drawShape(g,s,ox,oy,sc){const ex=s.x+Math.cos(s.a)*s.len,ey=s.y+Math.sin(s.a)*s.len;const mx=(s.x+ex)/2+Math.cos(s.a+Math.PI/2)*s.len*s.bend*.5,my=(s.y+ey)/2+Math.sin(s.a+Math.PI/2)*s.len*s.bend*.5;
 const P=t=>[(1-t)*(1-t)*s.x+2*(1-t)*t*mx+t*t*ex,(1-t)*(1-t)*s.y+2*(1-t)*t*my+t*t*ey];
 // taper: a few strokes, thick to thin
 for(let k=0;k<4;k++){const t0=k/4,t1=(k+1)/4;const [ax,ay]=P(t0),[bx,by]=P(t1);g.lineWidth=Math.max(.6,s.w*(1-t0*.75)*sc);g.beginPath();g.moveTo((ax+ox)*sc,(ay+oy)*sc);g.lineTo((bx+ox)*sc,(by+oy)*sc);g.stroke()}
 for(const k of s.kids){const [bx,by]=P(k.t);const a=s.a+k.a;const kx=bx+Math.cos(a)*k.len,ky=by+Math.sin(a)*k.len;g.lineWidth=Math.max(.5,k.w*sc);g.beginPath();g.moveTo((bx+ox)*sc,(by+oy)*sc);g.quadraticCurveTo((bx+kx)/2*sc+ox*sc+k.len*.12*sc,(by+ky)/2*sc+oy*sc,(kx+ox)*sc,(ky+oy)*sc);g.stroke();
  for(let q=0;q<2;q++){g.beginPath();g.arc((kx+ox+(q?k.w:-k.w))*sc,(ky+oy+(q?-k.w:k.w))*sc,Math.max(.6,k.w*1.6*sc),0,7);g.fill()}}
 for(const l of s.leaves){const [lx,ly]=P(l.t);g.beginPath();g.arc((lx+ox+Math.cos(s.a+Math.PI/2)*l.o)*sc,(ly+oy+Math.sin(s.a+Math.PI/2)*l.o)*sc,Math.max(.6,l.r*sc),0,7);g.fill()}}
function cellCanvas(seed,L,cx,cy){const k=seed+'|'+L+'|'+cx+'|'+cy;let c=cache.get(k);if(c)return c;const D=LAYERS[L],W=D.cell*16,px=Math.max(8,Math.round(W*D.res));
 const pad=Math.ceil(D.blur*3)+1;c=document.createElement('canvas');c.width=c.height=px+pad*2;c.pad=pad;c.px=px;const g=c.getContext('2d');g.filter=`blur(${D.blur}px)`;g.fillStyle=g.strokeStyle='#000';g.lineCap='round';const sc=px/W;g.translate(pad,pad);
 // shapes from this cell and its neighbours, clipped to this cell, so cells join without seams
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const s of shapes(seed,L,cx+i,cy+j))drawShape(g,s,i*W,j*W,sc);
 cache.set(k,c);if(cache.size>900)cache.delete(cache.keys().next().value);return c}
// sun shafts: soft slanted streaks of light, angled by the sun's place in the sky
function rayCanvas(seed,cx,cy,ang){const k='ray|'+seed+'|'+cx+'|'+cy+'|'+ang;let c=cache.get(k);if(c)return c;const px=64,pad=14;c=document.createElement('canvas');c.width=c.height=px+pad*2;c.pad=pad;c.px=px;const g=c.getContext('2d');g.filter='blur(4px)';g.translate(pad,pad);
 const a=ang*Math.PI/180;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const R=SC.rng(SC.hseed(seed,'rays',cx+i,cy+j));const n=R()<.55?1+Math.floor(R()*2):0;
  for(let q=0;q<n;q++){const x=R()*px+i*px,y=R()*px+j*px,len=px*(.8+R()*.6),w=px*(.05+R()*.08);g.save();g.translate(x,y);g.rotate(a);const gr=g.createLinearGradient(0,-len/2,0,len/2);gr.addColorStop(0,'rgba(255,240,190,0)');gr.addColorStop(.5,'rgba(255,240,190,.9)');gr.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=gr;g.fillRect(-w/2,-len/2,w,len);g.restore()}}
 cache.set(k,c);return c}
// how many layers hang here: crowded just outside the Trunk, thinning outward; forests add one
C.layersAt=function(x,y){const g=G();if(!g.world)return 0;if(SC.inTrunk&&SC.inTrunk(x,y))return 0;const t=g.world.tile(x,y);if(t===SC.TK.VOID)return 0;
 const ring=SC.ringAt?SC.ringAt(x,y):6;let n=ring<=6?4:ring<=9?3:2;const B=SC.BIOMES[g.world.biome(x,y)];if(n<4&&B&&B.tree&&B.tree!=='dead'&&B.tree!=='charred')n++;return n};
C.draw=function(t){const g=G();if(!cv){cv=document.getElementById('canopy');if(!cv)return;ctx=cv.getContext('2d')}
 const on=g&&g.inGame&&g.view&&!g.view.inside&&!g.inside&&SC.UI.S.feat.canopy!==false;const V=g&&g.view;
 if(!on){if(cv.style.display!=='none'){cv.style.display='none'}return}cv.style.display='block';
 if(cv.width!==V.w||cv.height!==V.h){cv.width=V.w;cv.height=V.h}
 const dt=Math.min(.1,Math.max(0,(t-lastT)/1000));lastT=t;const m=g.me;const want=C.layersAt(m.x,m.y);
 for(let L=0;L<4;L++){const tgt=L<want?1:0;alphaNow[L]+=(tgt-alphaNow[L])*Math.min(1,dt*1.2)}
 const day=SC.game.dayK?SC.game.dayK():1;const ph=SC.game.dayPhase?SC.game.dayPhase():.5;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=true;
 const seed=g.world.seed|0,z=V.zoom;
 // the sun's travel, not wind: from sunrise to sundown every layer slides left to right (lower ones farther), then starts over.
 // It follows the host's clock, so it's the same for everyone and the same at the same hour every day.
 const dayT=(ph>=.25&&ph<.75)?(ph-.25)/.5:0;
 // sun shafts first, so the branches shade them; strongest mid-morning and mid-afternoon, none at night
 const sunUp=Math.sin((ph-.25)*2*Math.PI);rayA+=(((sunUp>0?1:0)*(alphaNow[0]>.05?1:0))-rayA)*Math.min(1,dt);
 if(rayA>.02){const ang=Math.round(((ph-.5)*140)/10)*10;const D=LAYERS[0],W=D.cell*16;const f=D.f,ox=-dayT*D.drift,oy=0;
  const vx0=V.cx*f-(V.w/2)/z+ox,vy0=V.cy*f-(V.h/2)/z+oy;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.13*rayA*Math.min(1,day*1.3);
  for(let cy=Math.floor(vy0/W);cy<=Math.floor((vy0+V.h/z)/W);cy++)for(let cx=Math.floor(vx0/W);cx<=Math.floor((vx0+V.w/z)/W);cx++){const c=rayCanvas(seed,cx,cy,ang);const x0=Math.floor((cx*W-vx0)*z),y0=Math.floor((cy*W-vy0)*z),x1=Math.floor(((cx+1)*W-vx0)*z),y1=Math.floor(((cy+1)*W-vy0)*z);ctx.drawImage(c,c.pad,c.pad,c.px,c.px,x0,y0,x1-x0,y1-y0)}
  ctx.globalCompositeOperation='source-over'}
 // shadows, highest first; at night only a faint moon-shadow remains
 const lightK=.3+.7*day;
 for(let L=0;L<4;L++){const A=alphaNow[L];if(A<.01)continue;const D=LAYERS[L],W=D.cell*16;const ox=-dayT*D.drift,oy=0;
  const vx0=V.cx*D.f-(V.w/2)/z+ox,vy0=V.cy*D.f-(V.h/2)/z+oy;ctx.globalAlpha=D.a*A*lightK;
  for(let cy=Math.floor(vy0/W);cy<=Math.floor((vy0+V.h/z)/W);cy++)for(let cx=Math.floor(vx0/W);cx<=Math.floor((vx0+V.w/z)/W);cx++){const c=cellCanvas(seed,L,cx,cy);const x0=Math.floor((cx*W-vx0)*z),y0=Math.floor((cy*W-vy0)*z),x1=Math.floor(((cx+1)*W-vx0)*z),y1=Math.floor(((cy+1)*W-vy0)*z);ctx.drawImage(c,c.pad,c.pad,c.px,c.px,x0,y0,x1-x0,y1-y0)}}   /* exact edges: neighbouring cells never overlap, so no seams */
 ctx.globalAlpha=1};
})();
