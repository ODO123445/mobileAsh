// mAsh — Ash's look (0.10.1): the Ash Wood theme (wood-grain panels, branch frames with knotted corners, rough plank buttons,
// green glow on the most important control and blue on the second), and the mushroom title screen
// (spotted caps with gills, travelling slime mould, drifting translucent spores in spore violet and sulphur yellow).
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;
const R=(s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296})(0xA5B1);   // fixed seed: the textures look the same every time

// ---------- textures, painted once into data URLs ----------
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// wood grain: long wavy streaks with a couple of knots, mostly transparent so the theme colour shows through
function grain(w,h,alpha){const c=canvas(w,h),g=c.getContext('2d');
 const knots=[[w*.28,h*.62,10],[w*.74,h*.3,7]];
 for(let i=0;i<70;i++){const y0=R()*h,amp=1+R()*3,freq=.01+R()*.02,ph=R()*6.3,dark=R()<.6;g.strokeStyle=dark?`rgba(0,0,0,${alpha*(.5+R()*.8)})`:`rgba(255,220,170,${alpha*(.25+R()*.4)})`;
  g.lineWidth=.6+R()*1.6;g.beginPath();for(let x=-4;x<=w+4;x+=4){let y=y0+Math.sin(x*freq+ph)*amp;for(const [kx,ky,kr] of knots){const dx=x-kx,dy=y-ky,d=Math.hypot(dx,dy);if(d<kr*3){const push=(kr*3-d)/(kr*3)*kr*1.4;y+=dy>0?push:-push}}x===-4?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}
 for(const [kx,ky,kr] of knots){for(let r=kr;r>1;r-=2){g.strokeStyle=`rgba(0,0,0,${alpha*1.1})`;g.lineWidth=1;g.beginPath();g.ellipse(kx,ky,r*1.6,r*.8,0,0,Math.PI*2);g.stroke()}
  g.fillStyle=`rgba(0,0,0,${alpha*1.6})`;g.beginPath();g.ellipse(kx,ky,3,1.6,0,0,Math.PI*2);g.fill()}
 return c.toDataURL()}
// a rough plank: grain, darker worn edges, two nail heads
function plank(){const w=160,h=40,c=canvas(w,h),g=c.getContext('2d');const img=new Image();
 g.fillStyle='rgba(0,0,0,0)';g.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const y0=R()*h;g.strokeStyle=R()<.65?`rgba(0,0,0,${.12+R()*.14})`:`rgba(255,225,180,${.06+R()*.08})`;g.lineWidth=.6+R()*1.2;g.beginPath();
  for(let x=0;x<=w;x+=5){const y=y0+Math.sin(x*.03+i)*1.4;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 const e=g.createLinearGradient(0,0,0,h);e.addColorStop(0,'rgba(255,230,190,.10)');e.addColorStop(.15,'rgba(0,0,0,0)');e.addColorStop(.85,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=e;g.fillRect(0,0,w,h);
 for(const x of [8,w-9]){g.fillStyle='rgba(20,14,10,.75)';g.beginPath();g.arc(x,h/2,2,0,Math.PI*2);g.fill();g.fillStyle='rgba(220,200,170,.35)';g.beginPath();g.arc(x-.6,h/2-.6,.8,0,Math.PI*2);g.fill()}
 return c.toDataURL()}
// branch frame for border-image: bark-brown branches along each edge, a knot at each corner, small twigs; the centre is empty
function branchFrame(col){const S=120,c=canvas(S,S),g=c.getContext('2d');const B=30;
 const dark=SC.shade(col,-60),mid=col,hi=SC.shade(col,45);
 const limb=(x0,y0,x1,y1,w)=>{g.lineCap='round';g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=w+2;g.beginPath();g.moveTo(x0,y0+1);g.lineTo(x1,y1+1);g.stroke();
  g.strokeStyle=mid;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);const mx=(x0+x1)/2+(R()-.5)*3,my=(y0+y1)/2+(R()-.5)*3;g.quadraticCurveTo(mx,my,x1,y1);g.stroke();
  g.strokeStyle=hi;g.lineWidth=Math.max(1,w*.25);g.beginPath();g.moveTo(x0,y0-w*.25);g.quadraticCurveTo(mx,my-w*.25,x1,y1-w*.25);g.stroke()};
 const e=B/2;
 limb(e,e,S-e,e,12);limb(e,S-e,S-e,S-e,12);limb(e,e,e,S-e,12);limb(S-e,e,S-e,S-e,12);
 for(const [x,y] of [[e,e],[S-e,e],[e,S-e],[S-e,S-e]]){g.fillStyle=dark;g.beginPath();g.ellipse(x,y,13,11,R()*3,0,Math.PI*2);g.fill();g.fillStyle=mid;g.beginPath();g.ellipse(x-1,y-1,9,7.5,R()*3,0,Math.PI*2);g.fill();
  g.strokeStyle=dark;g.lineWidth=1;for(let r=2;r<5;r+=1.5){g.beginPath();g.ellipse(x-1,y-1,r*1.3,r,0,0,Math.PI*2);g.stroke()}
  // a twig and a leaf bud off each knot
  const ang=Math.atan2(S/2-y,S/2-x)+(R()-.5)*.8;g.strokeStyle=mid;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(ang)*12,y+Math.sin(ang)*12);g.stroke();
  g.fillStyle='#6a8a3a';g.beginPath();g.ellipse(x+Math.cos(ang)*13,y+Math.sin(ang)*13,2.6,1.4,ang,0,Math.PI*2);g.fill()}
 return c.toDataURL()}
let built=false;
function build(){if(built||typeof document==='undefined')return;built=true;const st=document.documentElement.style;
 st.setProperty('--woodgrain',`url(${grain(320,320,.11)})`);st.setProperty('--woodgrain2',`url(${grain(240,240,.07)})`);st.setProperty('--plank',`url(${plank()})`);
 st.setProperty('--branch',`url(${branchFrame('#6b4a2e')})`)}

// ---------- the Ash Wood theme ----------
// earth-brown wood, orange frames and accents (orange marks anything switched on), green for the most important control, blue for the second
UI.THEMES.unshift({n:'Ash Wood',bg:'#20160e',line:'#a8642a',gold:'#ffad7a',accept:'#2f7a34',close:'#9a3a12',btn:'#3a2616',panel:SC.mix('#20160e','#a8642a',.1),panel2:SC.mix('#20160e','#a8642a',.18),ink:'#efe2cc',muted:SC.mix('#efe2cc','#20160e',.4),wood:true});
const apply=()=>{build();const on=UI.S&&UI.S.feat&&UI.S.feat.wood!==false;document.body.classList.toggle('wood',!!on)};
const at=UI.applyTheme;UI.applyTheme=function(n){at(n);apply()};
const sv=UI.saveSettings;UI.saveSettings=function(){sv();apply()};
// players who had the blue Ash theme move to Ash Wood once
const ls=UI.loadSettings;UI.loadSettings=function(){ls();try{if(!localStorage.getItem('mash.wood0101')){if(UI.S.theme==='Ash'||!UI.S.theme){UI.S.theme='Ash Wood';UI.saveSettings();UI.applyTheme('Ash Wood')}localStorage.setItem('mash.wood0101','1')}}catch(e){}apply()};

// ---------- the mushroom title screen ----------
// drawn behind the title card: large spotted caps with gills at the edges, slime mould creeping along the ground, spores drifting up
const T={cv:null,g:null,spores:[],mould:[],caps:[],t0:0,raf:0};
function setupTitle(){const scr=document.getElementById('title');if(!scr||T.cv)return;const cv=document.createElement('canvas');cv.id='titleFx';scr.prepend(cv);T.cv=cv;T.g=cv.getContext('2d');resize();addEventListener('resize',resize);T.t0=performance.now();loop()}
function resize(){if(!T.cv)return;const d=Math.min(2,devicePixelRatio||1);T.cv.width=innerWidth*d;T.cv.height=innerHeight*d;T.d=d;seedScene()}
function seedScene(){const W=T.cv.width,H=T.cv.height,d=T.d;const r=(s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296})(77);
 T.caps=[];const n=Math.max(4,Math.round(W/(260*d)));
 for(let i=0;i<n;i++){const side=i%2;const x=side?W-r()*W*.32:r()*W*.32;const sz=(60+r()*120)*d;T.caps.push({x,y:H-(10+r()*60)*d,sz,tilt:(r()-.5)*.3,col:r()<.7?0:1,spots:Array.from({length:4+((r()*6)|0)},()=>[r()*1.6-.8,r()*.7,.06+r()*.08]),ph:r()*6})}
 // a couple of small caps in the middle ground
 for(let i=0;i<3;i++)T.caps.push({x:W*(.4+r()*.2),y:H-(4+r()*10)*d,sz:(20+r()*24)*d,tilt:(r()-.5)*.4,col:r()<.5?0:1,spots:[[0,.3,.1],[.4,.2,.08]],ph:r()*6});
 // slime mould: a few growing strands from the bottom corners, branching as they go
 T.mould=[];for(let i=0;i<5;i++)T.mould.push({pts:[[i%2?W:0,H-(r()*80+20)*d]],ang:(i%2?Math.PI:0)+(r()-.5)*.6-.25,w:(2+r()*2.5)*d,len:0,max:(260+r()*420)*d,kids:[],r:r});
 T.spores=Array.from({length:Math.round(W*H/(9000*d*d))},()=>spore(r,W,H,true))}
function spore(r,W,H,any){return {x:r()*W,y:any?r()*H:H+10,vy:-(6+r()*16)*T.d,vx:(r()-.5)*6*T.d,s:(1+r()*2.6)*T.d,c:r()<.75?0:1,ph:r()*6.3}}
function growStrand(m,dt){if(m.len>=m.max)return;const step=26*T.d*dt;const p=m.pts[m.pts.length-1];m.ang+=(m.r()-.5)*.35;m.ang=SC.clamp(m.ang,m.pts[0][0]?Math.PI-.9:-.9,m.pts[0][0]?Math.PI+.35:.35);
 const q=[p[0]+Math.cos(m.ang)*step,p[1]+Math.sin(m.ang)*step*.6];m.pts.push(q);m.len+=step;if(m.r()<.012*dt*60&&m.kids.length<6)m.kids.push({pts:[q],ang:m.ang+(m.r()<.5?-1:1)*(.5+m.r()*.6),w:m.w*.55,len:0,max:m.max*.35,kids:[],r:m.r})}
function drawStrand(g,m,col){if(m.pts.length<2)return;g.lineCap='round';g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=m.w+2*T.d;g.beginPath();m.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]+T.d):g.moveTo(p[0],p[1]+T.d));g.stroke();
 g.strokeStyle=col;g.lineWidth=m.w;g.beginPath();m.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
 // rivulets: small bead highlights along the strand
 g.fillStyle='rgba(255,250,200,.45)';for(let i=3;i<m.pts.length;i+=5){const p=m.pts[i];g.beginPath();g.arc(p[0],p[1]-m.w*.2,m.w*.22,0,Math.PI*2);g.fill()}
 for(const k of m.kids)drawStrand(g,k,col)}
function drawCap(g,c,t){const d=T.d,[glow,shade,hi]=SC.FUNGUS_COL[c.col];const s=c.sz;g.save();g.translate(c.x,c.y);g.rotate(c.tilt+Math.sin(t*.4+c.ph)*.015);
 // stem
 const sg=g.createLinearGradient(-s*.12,0,s*.12,0);sg.addColorStop(0,'#8a7a62');sg.addColorStop(.5,'#d8ccb0');sg.addColorStop(1,'#7a6a52');g.fillStyle=sg;g.beginPath();g.moveTo(-s*.1,0);g.quadraticCurveTo(-s*.14,-s*.35,-s*.08,-s*.55);g.lineTo(s*.08,-s*.55);g.quadraticCurveTo(s*.14,-s*.35,s*.1,0);g.fill();
 // gills under the cap
 g.fillStyle=SC.mix(shade,'#1a120c',.45);g.beginPath();g.ellipse(0,-s*.55,s*.62,s*.1,0,0,Math.PI);g.fill();g.strokeStyle='rgba(255,230,200,.18)';g.lineWidth=1*d;for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(i*s*.055,-s*.55+s*.09*Math.cos(i/10*Math.PI/2));g.lineTo(0,-s*.53);g.stroke()}
 // cap: earthy, with the glow showing through (bright flare now and then, like the fungi in the world)
 const fl=SC.fungusBright({per:9+c.ph*3,ph:c.ph/6.3},t);const cg=g.createRadialGradient(-s*.15,-s*.85,s*.05,0,-s*.6,s*.75);cg.addColorStop(0,SC.mix(glow,'#ffffff',.15+fl*.3));cg.addColorStop(.55,SC.mix(glow,'#3a2a20',.45-fl*.25));cg.addColorStop(1,SC.mix(shade,'#1a120c',.5));
 g.shadowColor=glow;g.shadowBlur=(10+fl*40)*d;g.fillStyle=cg;g.beginPath();g.ellipse(0,-s*.56,s*.64,s*.44,0,Math.PI,0);g.fill();g.shadowBlur=0;
 for(const [sx,sy,sr] of c.spots){g.fillStyle=SC.mix(hi,'#ffffff',.3);g.globalAlpha=.75;g.beginPath();g.ellipse(sx*s*.4,-s*.62-sy*s*.32,sr*s*.5,sr*s*.32,0,0,Math.PI*2);g.fill();g.globalAlpha=1}
 g.restore()}
function loop(){T.raf=requestAnimationFrame(loop);const scr=document.getElementById('title');if(!scr||scr.classList.contains('hidden'))return;
 const now=performance.now(),t=(now-T.t0)/1000,dt=Math.min(.05,(now-(T.last||now))/1000);T.last=now;const g=T.g,W=T.cv.width,H=T.cv.height,d=T.d;
 g.clearRect(0,0,W,H);
 // ground glow
 const gg=g.createLinearGradient(0,H*.7,0,H);gg.addColorStop(0,'rgba(0,0,0,0)');gg.addColorStop(1,'rgba(40,22,48,.55)');g.fillStyle=gg;g.fillRect(0,H*.7,W,H*.3);
 for(const m of T.mould){growStrand(m,dt);for(const k of m.kids)growStrand(k,dt);drawStrand(g,m,'#d8c840')}
 for(const c of T.caps)drawCap(g,c,t);
 // spores: translucent, glowing, drifting up and swaying
 for(const s of T.spores){s.y+=s.vy*dt;s.x+=(s.vx+Math.sin(t*.8+s.ph)*4*d)*dt;if(s.y<-10){Object.assign(s,spore(Math.random,W,H,false))}
  const col=SC.FUNGUS_COL[s.c][0];const a=.25+.25*Math.sin(t*1.3+s.ph);g.fillStyle=col;g.globalAlpha=Math.max(.05,a);g.shadowColor=col;g.shadowBlur=6*d;g.beginPath();g.arc(s.x,s.y,s.s,0,Math.PI*2);g.fill()}
 g.globalAlpha=1;g.shadowBlur=0}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>{apply();setupTitle()});else{apply();setupTitle()}
SC.Look={apply};
})();

// ---------- 0.11.2 chat panel: remember the size it was dragged to ----------
(function(){const SC=globalThis.SC;const go=()=>{const c=document.getElementById('hudChat');if(!c||c._sz)return;c._sz=1;
 try{const v=JSON.parse(localStorage.getItem('mash.chatSize')||'null');if(v&&v.w>=220&&v.h>=120){c.style.width=v.w+'px';c.style.height=v.h+'px'}}catch(e){}
 if(window.ResizeObserver)new ResizeObserver(()=>{if(!c.style.height)return;const r=c.getBoundingClientRect();try{localStorage.setItem('mash.chatSize',JSON.stringify({w:Math.round(r.width),h:Math.round(r.height)}))}catch(e){}const L=document.getElementById('chatLines');if(L)L.scrollTop=L.scrollHeight}).observe(c)};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();
