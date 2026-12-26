// mAsh 0.21.24 — painted trees, rocks, bushes and flowers from Mythryl's 2D Pixel Terrain (free edition, summer, 32 px set
// at 3/8 size). They stand taller than their tile, sort with everyone by row, and turn half see-through (a 50% stipple)
// while a player or companion stands behind them. Trees take the biome's leaf colour, rocks its rock colour.
// Stylised trees (mushroom, charred, dead, glowing) keep mAsh's own. Settings → Painted trees and rocks.
(function(){
const P=[{"k":"common-tree-1","i":0,"w":30,"h":47,"ax":15.0,"ay":39.4,"sh":true,"lm":[25,121,89],"sw":30,"shh":47,"sax":15.0,"say":39.4,"r":[0,0],"l":[31,0],"s":[62,0]},{"k":"common-tree-1","i":1,"w":30,"h":47,"ax":15.0,"ay":39.4,"sh":true,"lm":[23,115,86],"sw":30,"shh":47,"sax":15.0,"say":39.4,"r":[93,0],"l":[124,0],"s":[155,0]},{"k":"common-tree-1","i":2,"w":30,"h":47,"ax":15.0,"ay":39.4,"sh":true,"lm":[23,115,86],"sw":30,"shh":47,"sax":15.0,"say":39.4,"r":[186,0],"l":[217,0],"s":[248,0]},{"k":"common-tree-1","i":3,"w":30,"h":47,"ax":15.0,"ay":39.4,"sh":true,"lm":[26,127,92],"sw":30,"shh":47,"sax":15.0,"say":39.4,"r":[279,0],"l":[310,0],"s":[341,0]},{"k":"pine-1","i":0,"w":38,"h":54,"ax":18.8,"ay":43.9,"sh":true,"lm":[29,138,96],"sw":38,"shh":54,"sax":18.8,"say":43.9,"r":[372,0],"l":[411,0],"s":[450,0]},{"k":"pine-1","i":1,"w":38,"h":54,"ax":18.8,"ay":43.9,"sh":true,"lm":[28,130,93],"sw":38,"shh":54,"sax":18.8,"say":43.9,"r":[489,0],"l":[528,0],"s":[567,0]},{"k":"pine-1","i":2,"w":38,"h":54,"ax":18.8,"ay":43.9,"sh":true,"lm":[27,131,93],"sw":38,"shh":54,"sax":18.8,"say":43.9,"r":[606,0],"l":[645,0],"s":[684,0]},{"k":"pine-1","i":3,"w":38,"h":54,"ax":18.8,"ay":43.9,"sh":true,"lm":[28,135,95],"sw":38,"shh":54,"sax":18.8,"say":43.9,"r":[723,0],"l":[762,0],"s":[801,0]},{"k":"bush-common","i":0,"w":13,"h":13,"ax":6.4,"ay":9.4,"sh":true,"lm":[29,134,95],"sw":13,"shh":13,"sax":6.4,"say":9.4,"r":[840,0],"l":[854,0],"s":[868,0]},{"k":"bush-common","i":1,"w":13,"h":13,"ax":6.4,"ay":9.4,"sh":true,"lm":[27,130,93],"sw":13,"shh":13,"sax":6.4,"say":9.4,"r":[882,0],"l":[896,0],"s":[910,0]},{"k":"bush-common","i":2,"w":13,"h":13,"ax":6.4,"ay":9.4,"sh":true,"lm":[28,132,94],"sw":13,"shh":13,"sax":6.4,"say":9.4,"r":[924,0],"l":[938,0],"s":[952,0]},{"k":"bush-common","i":3,"w":13,"h":13,"ax":6.4,"ay":9.4,"sh":true,"lm":[25,125,90],"sw":13,"shh":13,"sax":6.4,"say":9.4,"r":[966,0],"l":[980,0],"s":[994,0]},{"k":"flower-patch-mixed","i":0,"w":8,"h":7,"ax":4.1,"ay":4.5,"sh":true,"lm":null,"sw":8,"shh":7,"sax":4.1,"say":4.5,"r":[1008,0],"s":[1017,0]},{"k":"flower-patch-mixed","i":1,"w":8,"h":7,"ax":4.1,"ay":4.5,"sh":true,"lm":null,"sw":8,"shh":7,"sax":4.1,"say":4.5,"r":[1026,0],"s":[1035,0]},{"k":"flower-patch-mixed","i":2,"w":8,"h":7,"ax":4.1,"ay":4.5,"sh":true,"lm":null,"sw":8,"shh":7,"sax":4.1,"say":4.5,"r":[1044,0],"s":[1053,0]},{"k":"flower-patch-mixed","i":3,"w":8,"h":7,"ax":4.1,"ay":4.5,"sh":true,"lm":null,"sw":8,"shh":7,"sax":4.1,"say":4.5,"r":[1062,0],"s":[1071,0]},{"k":"rock-medium-1","i":0,"w":16,"h":16,"ax":8.2,"ay":11.3,"sh":true,"lm":null,"sw":16,"shh":16,"sax":8.2,"say":11.3,"r":[1080,0],"s":[1097,0]},{"k":"rock-medium-1","i":1,"w":16,"h":16,"ax":8.2,"ay":11.3,"sh":true,"lm":null,"sw":16,"shh":16,"sax":8.2,"say":11.3,"r":[1114,0],"s":[1131,0]},{"k":"rock-medium-1","i":2,"w":16,"h":16,"ax":8.2,"ay":11.3,"sh":true,"lm":null,"sw":16,"shh":16,"sax":8.2,"say":11.3,"r":[1148,0],"s":[1165,0]},{"k":"rock-medium-1","i":3,"w":16,"h":16,"ax":8.2,"ay":11.3,"sh":true,"lm":null,"sw":16,"shh":16,"sax":8.2,"say":11.3,"r":[1182,0],"s":[1199,0]}];
const N=SC.Nature={P,ok:false,up:null,q:[],sh:[],who:[]};
const by={};for(const o of P)(by[o.k]=by[o.k]||[]).push(o);
const im=new Image();im.onload=()=>{N.img=im;N.ok=true};im.src='img/nature/nature.png?v=0.21.24';
N.on=()=>{const S=SC.UI&&SC.UI.S;return N.ok&&!(S&&S.feat&&S.feat.nat===false)};
const PAINT={round:'common-tree-1',golden:'common-tree-1',jungle:'common-tree-1',pine:'pine-1',icepine:'pine-1'};
const tc=new Map();
// rocks lean toward the biome's rock colour; leaves (baked apart from trunks) take the biome's leaf colour outright
function tint(bi,kind){const k=bi+kind;let t=tc.get(k);if(t)return t;const B=SC.BIOMES[bi];const c=SC.rgb(kind==='rock'?B.pal.rock:B.pal.leaf);
 if(kind==='rock'){const ref=[150,150,165];t=[0,1,2].map(i=>Math.max(.35,Math.min(1.7,1+(c[i]/ref[i]-1)*.7)))}
 else{const ref=[27,130,93];t=[0,1,2].map(i=>Math.max(.3,Math.min(8,1+(c[i]/ref[i]-1)*.85)))}tc.set(k,t);return t}
// once per frame: put the sheet in the atlas's reserved strip, and note where everyone stands
N.begin=function(R){N.q.length=0;N.sh.length=0;N.q2.length=0;N._R=R;if(!N.on())return;const A=R.atlas;
 if(N.up!==A){const gl=A.gl;gl.bindTexture(gl.TEXTURE_2D,A.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,A.natY,gl.RGBA,gl.UNSIGNED_BYTE,N.img);N.up=A}
 const G=SC.G,w=N.who;w.length=0;if(G.me)w.push(G.me.rx,G.me.ry);if(G.prender)for(const e of G.prender.values())w.push(e.rx,e.ry);if(G.mons)for(const e of G.mons.values())if(e.owner)w.push(e.rx,e.ry)};
function uv(A,xy,w,h){const s=A.size,e=.02;return [(xy[0]+e)/s,(A.natY+xy[1]+e)/s,(xy[0]+w-e)/s,(A.natY+xy[1]+h-e)/s]}
function queue(o,x,y,k,t,sk,sc,row){const s=(SC.T?SC.T('nat.scale'):.375)/.375*(sc||1)*(SC.W26&&k!=='r'?SC.W26.florK(k==='t'?'t':k==='b'?'b':'f'):1);const ax=x*16+8,ay=y*16+13;
 N.q.push([o,ax-o.ax*s,ay-o.ay*s,o.w*s,o.h*s,t,sk||0,row]);if(o.sh)N.sh.push([o,ax-o.sax*s,ay-o.say*s,o.sw*s,o.shh*s])}
const h2=(x,y,s)=>SC.h2(x,y,s);
// a tree or rock tile: returns true when it was painted here (the caller then draws only the ground under it)
N.tile=function(k,bi,x,y,v,sk){if(!N.on())return false;const TK=SC.TK,B=SC.BIOMES[bi],seed=SC.G.world.seed;
 if(k===TK.TREE){const sh=PAINT[B.tree];if(!sh)return false;const L=by[sh];const o=L[(h2(x,y,seed^0x7a1)*L.length)|0];queue(o,x,y,'t',tint(bi,'leaf'),sk*1.6,(v&4)?.8:1,y+.6);return true}
 if(k===TK.ROCK){const L=by['rock-medium-1'];const o=L[(h2(x,y,seed^0x7a3)*L.length)|0];queue(o,x,y,'r',tint(bi,'rock'),0,.9+h2(x,y,seed^0x7a4)*.25,y+.99);return true}
 return false};
// open grass: now and then a bush or a patch of flowers (only where the land grows ordinary trees)
N.decor=function(k,bi,x,y){if(!N.on())return;const TK=SC.TK;if(k!==TK.G&&k!==TK.G2)return;const B=SC.BIOMES[bi];if(!PAINT[B.tree]||B.tree==='icepine')return;
 const dk=SC.Gfx?SC.Gfx.S().decor:1;const r=h2(x,y,SC.G.world.seed^0x7b1)/Math.max(.001,dk);if(r<.012){const L=by['bush-common'];queue(L[(r*dk*1e4|0)%4],x,y,'b',tint(bi,'leaf'),0,1,y+.5)}else if(r<.03){const L=by['flower-patch-mixed'];queue(L[(r*dk*1e4|0)%4],x,y,'f',[1,1,1],0,1,y+.3)}};

// ---------- 0.21.25 plant clusters: the biome's own plant with its grass to the left and right (3 tiles), or all round (5) ----------
const shade=(c,k)=>{const r=SC.rgb(c);return 'rgb('+r.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')'};
function paintPlant(g,bi){const B=SC.BIOMES[bi],P=B.pal,sp=P.sp,lf=P.leaf,R=SC.rng(SC.hseed(77,'plant',bi));const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1)};const K='#140e0a';
 const st=B.tree,hgt=9+((R()*4)|0),pet=4+((R()*3)|0);
 if(st==='mushroom'){for(let i=0;i<3;i++){const x=4+i*5+((R()*2)|0),hh=5+((R()*6)|0);px(shade('#e8dcc0',.9),x+1,19-hh,2,hh);px(K,x-1,18-hh,6,1);px(sp,x-1,16-hh,6,3);px(shade(sp,1.3),x,16-hh,2,1);px(K,x-1,19-hh,6,1)}return}
 if(st==='glow'||st==='icepine'){const c=st==='icepine'?'#dff4ff':sp;for(let i=0;i<5;i++){const x=10+((i-2)*2.5)|0,hh=6+((R()*hgt)|0);px(shade(c,.75),x,19-hh,1,hh);px(c,x-1,18-hh,3,2);px('#fff',x,18-hh)}return}
 if(st==='charred'){px(shade('#3a2a24',1),9,8,2,11);for(let i=0;i<pet;i++){const a=i/pet*6.283;px(i%2?sp:shade(sp,.7),9+Math.round(Math.cos(a)*3),7+Math.round(Math.sin(a)*2),2,2)}px('#fff0a0',9,7,2,1);return}
 if(st==='dead'){for(let i=0;i<6;i++){const x=4+((R()*12)|0),y=8+((R()*9)|0);px(shade('#4a3a30',1),x,y,1,19-y);px(shade('#4a3a30',1),x-1,y+2,1,1);px(sp,x,y-1)}return}
 if(st==='jungle'){for(let i=0;i<5;i++){const dir=i-2;for(let k=0;k<hgt;k++){const x=10+Math.round(dir*k*.45),y=19-k;px(k%2?lf:shade(lf,1.25),x,y,1+(k%3===0?1:0),1)}px(sp,10+dir*4,19-hgt,2,2)}return}
 if(st==='golden'){for(let i=0;i<4;i++){const x=6+i*3,hh=hgt+((R()*4)|0);px(shade(lf,1.1),x,19-hh,1,hh);px(sp,x-1,18-hh,3,4);px(shade(sp,1.3),x,18-hh,1,2)}return}
 if(st==='pine'){for(let i=0;i<4;i++){const x=5+i*3+((R()*2)|0),hh=5+((R()*hgt)|0);px(shade(lf,.9),x,19-hh,1,hh);px(sp,x-1,17-hh,3,3);px(shade(sp,.65),x-1,19-hh,3,1)}return}
 // round and anything else: a flowering plant
 px(shade(lf,.85),9,19-hgt,2,hgt);px(lf,6,14,3,2);px(lf,11,12,3,2);px(shade(lf,1.2),6,14);px(shade(lf,1.2),13,12);
 const cy=19-hgt-2;for(let i=0;i<pet;i++){const a=i/pet*6.283;px(sp,9+Math.round(Math.cos(a)*2.6),cy+Math.round(Math.sin(a)*2.6),2,2)}px(shade(sp,.55),9,cy,2,2);px('#ffe890',9,cy)}
function paintGrass(g,bi,v){const P=SC.BIOMES[bi].pal,R=SC.rng(SC.hseed(91,'grass',bi,v));const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1)};
 const cols=[shade(P.g[0],.5),shade(P.g[1],.62),shade(P.g[2],.78),shade(P.g[0],1.05)];
 for(let i=0;i<14;i++){const x=2+((R()*16)|0),hh=3+((R()*7)|0),lean=R()<.5?-1:1;const c=cols[(R()*4)|0];for(let k=0;k<hh;k++)px(c,x+(k>hh*.6?lean:0),19-k);if(R()<.18)px(P.det[(R()*P.det.length)|0],x+lean,19-hh)}}
N.q2=[];
N.cluster=function(k,bi,x,y){if(!N.on()||(SC.Gfx&&!SC.Gfx.S().clusters))return;const TK=SC.TK,W=SC.G.world,seed=W.seed;if(k!==TK.G&&k!==TK.G2)return;
 const dk=SC.Gfx?SC.Gfx.S().decor:1;if(h2(x,y,seed^0x7c1)>=.012*Math.max(.2,dk))return;const open=(a,b)=>{const t=W.tile(a,b);return (t===TK.G||t===TK.G2)&&!W.poi(a,b)};
 if(!open(x-1,y)||!open(x+1,y)||W.poi(x,y))return;const five=h2(x,y,seed^0x7c2)<.45&&open(x,y-1)&&open(x,y+1);
 const R=N._R;const plant=R.atlas.get('plant22_'+bi,g=>paintPlant(g,bi));const gr=v=>R.atlas.get('grass22_'+bi+'_'+v,g=>paintGrass(g,bi,v));
 const cells=[[0,0,plant]];cells.push([-1,0,gr(0)],[1,0,gr(1)]);if(five)cells.push([0,-1,gr(2)],[0,1,gr(3)]);
 for(const [a,b,c] of cells){const X=x+a,Y=y+b;N.q2.push([c,X*16-2,Y*16-6,20,20,Y+(c===plant?.55:.4),h2(X,Y,seed^0x7c3)*6.283,c===plant&&SC.BIOMES[bi].tree==='glow'?1:0])}};
// shadows lie on the ground, under everything that stands
N.shadows=function(R){const A=R.atlas;for(const s of N.sh){R.alpha=.5;R.quadUV(uv(A,s[0].s,s[0].sw,s[0].shh),s[1],s[2],s[3],s[4],0,0,0,0,false);R.alpha=1}};
// the standing sprites join the row-sorted entities; half see-through while someone is behind
N.push=function(R,ents){const A=R.atlas,W=N.who,fade=SC.T?SC.T('nat.fade'):.5;
 const tw=performance.now()/1000,wk=SC.windK==null?1:SC.windK;for(const q of N.q2){const sk=Math.sin(tw*1.7+q[6])*.9*wk;ents.push({y:q[5],f:()=>R.quadSway(q[0],q[1],q[2],q[3],q[4],sk,q[7])})}
 for(const q of N.q){const o=q[0],x0=q[1]/16,y0=q[2]/16,x1=(q[1]+q[3])/16,row=q[7];let a=1;
  if(fade>0&&q[3]>12)for(let i=0;i<W.length;i+=2){const px=W[i]+.5,py=W[i+1];if(py<row&&py>y0-.6&&px>x0+.15&&px<x1-.15){a=1-fade;break}}
  const t=q[5],rk=!o.l;ents.push({y:row,f:()=>{R.alpha=a;R.quadUV(uv(A,o.r,o.w,o.h),q[1],q[2],q[3],q[4],rk?t[0]:1,rk?t[1]:1,rk?t[2]:1,0,false,q[6]);
   if(o.l)R.quadUV(uv(A,o.l,o.w,o.h),q[1],q[2],q[3],q[4],t[0],t[1],t[2],0,false,q[6]);R.alpha=1}})}};
})();
