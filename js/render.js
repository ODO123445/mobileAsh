// mAsh — WebGL2 renderer: atlas, scene pass, light pass, composite (ambient, emissive, fog of war)
(function(){
'use strict';
const SC=globalThis.SC,TK=SC.TK;
const VS_SCENE=`#version 300 es
layout(location=0) in vec2 aP;layout(location=1) in vec2 aT;layout(location=2) in vec4 aC;layout(location=3) in float aF;
uniform vec2 uS;uniform vec2 uCam;out vec2 vT;out vec4 vC;out float vF;out highp vec2 vW;
void main(){vT=aT;vC=aC;vF=aF;vW=(aP+uCam)/16.0;gl_Position=vec4(aP.x*uS.x,-aP.y*uS.y,0.,1.);}`;
const FS_SCENE=`#version 300 es
precision highp float;precision mediump sampler2DArray;in vec2 vT;in vec4 vC;in float vF;in highp vec2 vW;uniform sampler2D uTex;uniform sampler2DArray uGround;uniform highp float uGS;uniform highp float uCS;uniform highp float uWS;uniform float uTT;uniform vec3 uWat;uniform float uTime;uniform vec4 uBark;uniform highp sampler2D uBarkT;uniform highp float uBarkS;out vec4 o;
highp float h21(highp vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(highp vec2 p){highp vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float dseg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
float bay(){int x=int(mod(gl_FragCoord.x,4.)),y=int(mod(gl_FragCoord.y,4.));int i=x+y*4;float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (b[i]+.5)/16.;}
void main(){
 /* v0.21.20 painted ground textures (flag 10 + layer): sampled in world space so they tile seamlessly across tiles, tinted per biome */
 /* v0.21.22 painted tree canopies (flag 30 + layer, leaf colour in vC): leaf pixels of the painted tree take the leaf texture,
    sampled in world space so it sways with the tree, shaded by the painted pixel and tinted toward the biome's leaf colour */
 /* v0.21.25 bark Branches (flag 50): grain runs along the branch (vC.g = its angle); ridges cross tile edges where vC.r's bits
    say a Branch tile lies beyond, meeting at a point seeded by the shared edge, so they line up like Carcassonne roads;
    the darkest cracks open onto green and orange Heartsap light flowing outward from the Trunk (uBark: glow on, speed, brightness) */
 if(vF>249.5){highp vec2 w=vW;   /* 0.30.23: Branch bark moved from flag 50 to 250 — canopies use 30 + leaf layer, and leaf layers past 19 were drawn as bark */
highp float al=length(w),ac=atan(w.y,w.x)*al;   /* along = distance from the Trunk, across = arc length */
  vec2 wp=vec2(vn(vec2(ac*.9,al*.12)),vn(vec2(ac*.9+5.2,al*.12+1.3)))*1.6;
  float g1=vn(vec2(ac*2.6,al*.38)+wp),g2=vn(vec2(ac*8.,al*1.5)+wp*2.),bk=g1*.66+g2*.34;
  float iso=abs(vn(vec2(ac*1.3,al*.16)+wp)-.5);float brk=smoothstep(.3,.45,vn(vec2(ac*.7+9.,al*.9)));
  float crack=(1.-smoothstep(.012,.045,iso))*brk;float pit=smoothstep(.2,.12,bk);float ed=smoothstep(.0,.09,iso);
  highp vec2 t=floor(w);vec2 uv=fract(w);int m=int(vC.r*15.+.5);vec2 cc=vec2(.5)+(vec2(h21(t+.37),h21(t+.71))-.5)*.24;float rd=9.;
  if((m&1)!=0)rd=min(rd,dseg(uv,vec2(0.,.22+.56*h21(t+vec2(0.,.5))),cc));if((m&2)!=0)rd=min(rd,dseg(uv,vec2(1.,.22+.56*h21(t+vec2(1.,.5))),cc));
  if((m&4)!=0)rd=min(rd,dseg(uv,vec2(.22+.56*h21(t+vec2(.5,0.)),0.),cc));if((m&8)!=0)rd=min(rd,dseg(uv,vec2(.22+.56*h21(t+vec2(.5,1.)),1.),cc));
float rib=smoothstep(.11,.06,rd),grv=smoothstep(.16,.115,rd)*(1.-rib);
  float th=vC.g*3.14159265;vec2 bd=vec2(cos(th),sin(th));highp vec2 bu=vec2(dot(w,vec2(-bd.y,bd.x)),dot(w,bd))/uBarkS;vec4 bt=textureGrad(uBarkT,fract(bu),dFdx(bu),dFdy(bu));vec3 col=bt.rgb;col=mix(col,col*1.18+.03,rib*.35);col*=1.-.25*grv;   /* 0.30.17: the Ash bark image, grain along the Branch */
  float hole=smoothstep(.55,.15,bt.a)*uBark.x;float em=0.;
  if(hole>.01){highp float f=al*1.1-uTime*uBark.y*.9;float gl=vn(vec2(f,ac*1.4))*.6+vn(vec2(f*2.3,ac*3.+3.))*.4;
   vec3 gc=mix(vec3(.35,1.,.32),vec3(1.,.55,.12),smoothstep(.35,.65,vn(vec2(f*.37,ac*.45+7.))));col=mix(col,gc*(.45+.95*gl)*uBark.z,hole);em=hole;}
  o=vec4(min(col*vC.b+col*(1.-vC.b),vec3(1.)),1.-em*.5);return;}
 if(vF>29.5){vec4 c=texture(uTex,vT);if(c.a<0.5)discard;if(vC.a<0.99&&vC.a<=bay())discard;vec3 lf=vC.rgb;vec3 ca=c.rgb/max(dot(c.rgb,vec3(1.)),.001),la=lf/max(dot(lf,vec3(1.)),.001);
  if(distance(ca,la)<.075&&dot(c.rgb,vec3(1.))>.06){float L=floor(vF-30.+.5);vec3 tx=texture(uGround,vec3(vW/uCS,L)).rgb;vec3 mn=textureLod(uGround,vec3(.5,.5,L),9.).rgb;
   float k=dot(c.rgb,vec3(.3,.59,.11))/max(dot(lf,vec3(.3,.59,.11)),.02);c.rgb=tx*mix(vec3(1.),lf/max(mn,vec3(.03)),uTT)*mix(1.,k,.7);}
  o=vec4(min(c.rgb,vec3(1.)),1.);return;}
 if(vF>9.5){highp vec2 gw=vW/uGS;vec3 gc=texture(uGround,vec3(gw,floor(vF-10.+.5))).rgb*vC.rgb;o=vec4(min(gc,vec3(1.)),1.);return;}
 vec4 c=texture(uTex,vT);if(c.a<0.5)discard;if(vC.a<0.99&&vC.a<=bay())discard;c.rgb*=vC.rgb;float em=0.;
 bool wat=(vF>1.5&&vF<2.5)||(vF>3.5&&vF<4.5);
 if(wat&&uWat.z>.5){/* painted water: two drifting samples of the water texture, keeping the painted cell's shading and biome tint */
  float L=vF>3.5?uWat.y:uWat.x;highp vec2 q=vW/uWS;vec3 t1=texture(uGround,vec3(q+vec2(uTime*.011,uTime*.007),L)).rgb,t2=texture(uGround,vec3(q*1.31+vec2(-uTime*.008,uTime*.01),L)).rgb;
  vec3 mn=textureLod(uGround,vec3(.5,.5,L),9.).rgb;vec3 wt=mix(t1,t2,.45)*(c.rgb/max(mn*1.05,vec3(.04)));c.rgb=mix(c.rgb,wt,.82);}
 if(wat){float w=sin(vW.x*1.9+vW.y*.7+uTime*1.6)+sin(vW.y*2.3-uTime*1.2);c.rgb*=0.93+0.06*w;c.rgb+=vec3(.06)*smoothstep(1.6,2.,w);}
 else if(vF>2.5){float w=sin(vW.x*1.7+uTime*1.3)+sin(vW.y*2.1-uTime*1.1);c.rgb*=0.9+0.12*w;em=1.;}
 else if(vF>.5)em=1.;
 o=vec4(min(c.rgb,vec3(1.)),1.-em*.5);}`;
const VS_LIGHT=`#version 300 es
layout(location=0) in vec2 aP;layout(location=1) in vec2 aT;layout(location=2) in vec4 aC;layout(location=3) in float aF;uniform vec2 uS;out vec2 vL;out vec4 vC;out float vH;
void main(){vL=aT;vC=aC;vH=aF;gl_Position=vec4(aP.x*uS.x,-aP.y*uS.y,0.,1.);}`;
const FS_LIGHT=`#version 300 es
precision mediump float;in vec2 vL;in vec4 vC;in float vH;out vec4 o;
// vH: edge hardness, the share of the radius that stays fully lit (0 = the usual soft glow; sun patches use more)
void main(){float d=dot(vL,vL);float a;if(vH>0.){float u=clamp((sqrt(d)-vH)/(1.-vH),0.,1.);a=1.-u*u;a*=a;}else{a=max(0.,1.-d);a*=a;}o=vec4(vC.rgb*a*vC.a,1.);}`;
const VS_FULL=`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vUv;void main(){vec2 p=P[gl_VertexID];vUv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS_COMP=`#version 300 es
precision highp float;in vec2 vUv;uniform sampler2D uScene,uLight,uFog;uniform vec3 uAmb;uniform vec2 uCam,uView,uFogO,uFogS;uniform float uFogOn,uLightOn,uTime,uLG;uniform vec4 uMist;uniform vec2 uMistP;uniform vec3 uBlur;uniform vec2 uVig;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec4 s=texture(uScene,vUv);
 // 0.21.12 edge blur, done here instead of a full-screen CSS backdrop blur: only pixels near the edges take extra samples
 if(uBlur.x>0.){float e=length((vUv-.5)/vec2(.62,.58));float bm=smoothstep(uBlur.z,uBlur.z+.38,e);
  if(bm>.01){vec2 r=uBlur.xy*bm;vec3 a=s.rgb*2.;a+=texture(uScene,vUv+vec2(r.x,0.)).rgb+texture(uScene,vUv-vec2(r.x,0.)).rgb+texture(uScene,vUv+vec2(0.,r.y)).rgb+texture(uScene,vUv-vec2(0.,r.y)).rgb;
   a+=texture(uScene,vUv+r*.7).rgb+texture(uScene,vUv-r*.7).rgb+texture(uScene,vUv+vec2(r.x,-r.y)*.7).rgb+texture(uScene,vUv+vec2(-r.x,r.y)*.7).rgb;s.rgb=a/10.;}}
 vec3 L=texture(uLight,vUv).rgb*uLG*uLightOn;float em=s.a<.75?1.:0.;
 vec3 amb=mix(vec3(1.),uAmb,uLightOn);float al=dot(amb,vec3(.333));vec3 Ld=L*max(.1,1.15-al);vec3 lit=s.rgb*(amb+Ld);lit=mix(lit,s.rgb*max(vec3(1.05),amb+Ld*.6),em);
 vec2 wp=uCam+vec2(vUv.x-.5,.5-vUv.y)*uView;vec2 ft=(wp/16.-uFogO)/uFogS;float f=texture(uFog,ft).r;
 if(uFogOn<.5)f=1.;
 float vis=smoothstep(.56,.96,f),ex=smoothstep(.05,.42,f);
 float lum=dot(lit,vec3(.3,.59,.11));vec3 mem=vec3(lum)*vec3(.62,.58,.52)*.62;
 vec3 col=mix(mem,lit,vis)*ex;
 float n=fract(sin(dot(floor(wp/2.),vec2(12.9898,78.233)))*43758.5453);col*=1.-(1.-ex)*0.;col+= (1.-ex)*vec3(.03,.025,.02)*n;
 if(uMist.a>0.001){vec2 mp=wp/(150.*uMistP.x);float t=uTime*uMistP.y*6.;float n=fbm(mp+vec2(t,t*.6))*.62+fbm(mp*2.3-vec2(t*1.4,-t*.5))*.38;float ma=smoothstep(.36,.82,n)*uMist.a;
  vec3 mc=uMist.rgb*mix(.3,1.,clamp(dot(amb,vec3(.333)),0.,1.));col=mix(col,mc,ma*ex);}
 vec2 q=vUv-.5;col*=1.-dot(q,q)*.55;
 // 0.21.12 vignette: an oval darkening toward the edges, separate from the blur
 if(uVig.x>0.){float ev=length(q/vec2(.72,.68));col*=1.-uVig.x*smoothstep(uVig.y,uVig.y+.45,ev);}
 o=vec4(col,1.);}`;

function sh(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function prog(gl,vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return {p,u}}

// ---------- atlas (20px cells: 25% more detail than 16px) ----------
const CELL=20,K=CELL/16;SC.CELL=CELL;
// 0.30.17: every Branch wears Ash_Bark_small_trans (102 × 102); its see-through cracks open onto the Heartsap glow (asked 27 Dec 2026)
const BARK=new Image();const ATLASES=new Set();BARK.onload=()=>{for(const a of ATLASES){a.map.clear();a.next=0}};BARK.src='img/nature/ash_bark_small_trans.png?v=0.30.17';SC.BARK30=BARK;
class Atlas{constructor(gl){ATLASES.add(this);this.gl=gl;this.size=4096;/* 0.26.3: 4096, so big cells can hold 3× detail */this.cell=CELL;this.per=Math.floor(this.size/CELL);this.map=new Map();this.next=0;
  this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,this.size,this.size);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);/* 0.26.3: smooth when the hi-res bodies are shown smaller than their texels */gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  this.cv=document.createElement('canvas');this.cv.width=this.cv.height=CELL;this.g=this.cv.getContext('2d',{willReadFrequently:true});
  this.rows=80;this.bigY=this.rows*CELL;this.BS=3;this.BC=32*this.BS;this.bper=Math.floor(this.size/this.BC);this.natY=this.size-80;this.vilY=this.natY-70;/* 0.24.1: 70 px above it hold the village sheet */this.bmax=this.bper*Math.floor((this.vilY-this.bigY)/this.BC);   /* 0.21.24: bottom 80 px hold the painted trees and rocks */this.bmap=new Map();this.bnext=0;
  this.bcv=document.createElement('canvas');this.bcv.width=this.bcv.height=32;this.bg=this.bcv.getContext('2d',{willReadFrequently:true});
  this.hcv=document.createElement('canvas');this.hcv.width=this.hcv.height=this.BC;this.hg=this.hcv.getContext('2d',{willReadFrequently:true});}
 // 0.26.3: big cells are BC (96) px. A painter drawn in 32-unit space is enlarged 3× (crisp); hi painters draw straight
 // into the 96 px cell under a 3× transform (painted bodies and creatures, at the source art's detail).
 getBig(key,paint,hi){let i=this.bmap.get(key);if(i!==undefined)return i;if(this.bnext>=this.bmax){this.bmap.clear();this.bnext=0}i=this.bnext++;const BC=this.BC,h=this.hg;
  h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,BC,BC);h.imageSmoothingEnabled=false;
  if(hi){h.setTransform(this.BS,0,0,this.BS,0,0);paint(h,true);h.setTransform(1,0,0,1,0,0)}
  else{const g=this.bg;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,32,32);g.imageSmoothingEnabled=false;paint(g);g.setTransform(1,0,0,1,0,0);h.drawImage(this.bcv,0,0,BC,BC)}
  const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,(i%this.bper)*BC,this.bigY+Math.floor(i/this.bper)*BC,gl.RGBA,gl.UNSIGNED_BYTE,this.hcv);this.bmap.set(key,i);return i}
 uvBig(i){const s=this.size,B=this.BC,x=(i%this.bper)*B,y=this.bigY+Math.floor(i/this.bper)*B,e=.5;return [(x+e)/s,(y+e)/s,(x+B-e)/s,(y+B-e)/s]}
 get(key,paint){let i=this.map.get(key);if(i!==undefined)return i;if(this.next>=this.per*this.rows){this.map.clear();this.next=0}
  i=this.next++;const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CELL,CELL);g.imageSmoothingEnabled=false;g.globalAlpha=1;paint(g);g.setTransform(1,0,0,1,0,0);
  const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texSubImage2D(gl.TEXTURE_2D,0,(i%this.per)*CELL,Math.floor(i/this.per)*CELL,gl.RGBA,gl.UNSIGNED_BYTE,this.cv);this.map.set(key,i);return i}
 uv(i){const s=this.size,x=(i%this.per)*CELL,y=Math.floor(i/this.per)*CELL,e=.02;return [(x+e)/s,(y+e)/s,(x+CELL-e)/s,(y+CELL-e)/s]}}
// pixel helper in 16-unit design space, snapped to the 20px grid
function mkpx(g){return (c,a,b,w,h)=>{g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=c;const x0=Math.round(a*K),y0=Math.round(b*K);g.fillRect(x0,y0,Math.max(1,Math.round((a+(w||1))*K)-x0),Math.max(1,Math.round((b+(h||1))*K)-y0));g.restore()}}
const nat=(g,c,x,y,w,h)=>{g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=c;g.fillRect(x,y,w||1,h||1);g.restore()};

// ---------- 0.10.1 fungal glow (Ash, 24 Nov): spore violet and sulphur yellow fungi; about 20% bright, 80% dull baked glow ----------
// Fungi are seeded on open ground: rare in most places, common in the fungal biomes, scarce in the cold. Each one glows dully all the time
// and now and then flares bright for a few seconds, so a bright one is in view roughly a fifth of the time.
const FUNGAL={'Sveppwood':6,'Glowcap Grotto':7,'Moss Bog':3.5,'Spore Barrens':5,'Myrkviðr':2.5,'Rootdark':4,'Svartalf Deeps':3,'Wisp Hollow':3,'Lindworm Fens':2,'Glimmerwood':2.5,'Frostmark Glacier':.25,'Nifl Rime Wastes':.3,'Valkyr Heights':.4,'Salt Flats':.2};
SC.FUNGUS_RATE=1/150;SC.FUNGUS_BRIGHT=.022;
SC.fungusAt=function(x,y,bi,kind,seed){if(kind!==TK.G&&kind!==TK.G2&&kind!==TK.DET)return null;if(x*x+y*y<144)return null;const B=SC.BIOMES[bi];
 const r=SC.h2(x,y,seed^0x5f3);const m=FUNGAL[B.name]||1;if(r>=SC.FUNGUS_RATE*m)return null;
 const h=SC.h2(x,y,seed^0x6a1);return {v:(h*6)|0,sul:h>.7,ph:SC.h2(x,y,seed^0x7b2),per:38+SC.h2(x,y,seed^0x8c3)*44}};
SC.FUNGUS_COL=[['#b070ff','#6a3aa8','#e8d0ff'],['#e8e040','#9a8a20','#fffac0']];   // spore violet, sulphur yellow: [glow, shade, highlight]
// brightness 0..1 at time t (seconds): a short flare once a cycle
SC.fungusBright=(f,t)=>{const p=((t/f.per+f.ph)%1+1)%1;const w=SC.FUNGUS_BRIGHT;if(p>w)return 0;const q=p/w;return Math.sin(q*Math.PI)};
function paintFungus(g,v,sul){g.scale(K,K);const [glow,shade,hi]=SC.FUNGUS_COL[sul?1:0];const r=i=>SC.h3(v,sul?1:0,i,4401);const px=mkpx(g);
 const n=2+((r(1)*2)|0);
 for(let i=0;i<n;i++){const cx=3+((r(i*3+2)*10)|0),base=12+((r(i*3+3)*3)|0),hgt=2+((r(i*3+4)*3)|0),w=2+((r(i*3+5)*2)|0);
  px('#d8ccb0',cx,base-hgt,1,hgt);px(shade,cx-w,base-hgt-1,w*2+1,1);              // stem, gill line under the cap
  px(SC.mix(glow,'#3a2a20',.35),cx-w,base-hgt-2,w*2+1,1);px(SC.mix(glow,'#3a2a20',.2),cx-w+1,base-hgt-3,w*2-1,1); // cap, dulled toward earth
  px(hi,cx-w+1+((r(i+30)*w)|0),base-hgt-3,1,1);                                    // a spot
  if(r(i+40)<.5)px('rgba(255,255,255,.35)',cx+1,base-hgt-5,1,1)}                  // a drifting spore
}
SC._fungusCell=(Rn,v,sul)=>Rn.atlas.get('fg'+v+'_'+(sul?1:0),g=>paintFungus(g,v,sul));
// ---------- 2D tile images for the world map: the game's own tile painting, toned toward sepia ----------
const MAPT=new Map();
SC.sepia=function(d,amt){for(let o=0;o<d.length;o+=4){const r=d[o],g=d[o+1],b=d[o+2];const sr=.393*r+.769*g+.189*b,sg=.349*r+.686*g+.168*b,sb=.272*r+.534*g+.131*b;
 d[o]=Math.min(255,r+(sr*.92-r)*amt);d[o+1]=Math.min(255,g+(sg*.9-g)*amt);d[o+2]=Math.min(255,b+(sb*.85-b)*amt)}};
SC.mapTile=function(bi,kind,v){const k=bi+'_'+kind+'_'+v;let c=MAPT.get(k);if(c)return c;if(typeof document==='undefined')return null;
 c=document.createElement('canvas');c.width=c.height=CELL;const g=c.getContext('2d');g.imageSmoothingEnabled=false;paintTile(g,bi,kind,v);g.setTransform(1,0,0,1,0,0);
 const im=g.getImageData(0,0,CELL,CELL);SC.sepia(im.data,SC.MAP_SEPIA);g.putImageData(im,0,0);if(MAPT.size>3000)MAPT.clear();MAPT.set(k,c);return c};
SC.MAP_SEPIA=.6;
// ---------- tile painting ----------
function paintTile(g,bi,kind,v,layer){const B=SC.BIOMES[bi],P=B.pal;const r=i=>SC.h3(bi*13+kind,v,i,991);g.scale(K,K);
 const px=mkpx(g);
 const speck=(base,cols,n)=>{nat(g,base,0,0,CELL,CELL);for(let i=0;i<Math.round(n*1.6);i++)nat(g,cols[(r(i)*cols.length)|0],(r(i+40)*CELL)|0,(r(i+80)*CELL)|0)};
 // layer 't' paints only what stands on the tile (so it can sway); layer 'g' only the ground under it
 const ground=(alt)=>{if(layer==='t'||SC._clearGround)return;const g0=P.g[alt?1:0];speck(g0,[P.g[1],P.g[2],SC.shade(g0,-14),SC.shade(g0,12)],18);
  for(let i=0;i<3;i++)if(r(3+i)<.35){const a=2+((r(4+i)*15)|0),b=3+((r(5+i)*14)|0),c=SC.shade(g0,-26-i*4);nat(g,c,a,b+1,1,2);nat(g,c,a+1,b,1,3);nat(g,SC.shade(g0,20),a+2,b+1,1,2)}};
 // a worn one: a bark scar, a snapped limb, browned or nibbled spots; no holes, so it reads the same on the map
 const wear=(kind,L,T)=>{const dead=kind==='dead'||kind==='charred';const bark=SC.shade(T,50),scar=SC.shade(T,-35);
  // a bite out of the crown's edge: cleared on the swaying layer (the ground shows through), ground-coloured otherwise
  const notch=(x,y,w,h)=>{if(layer==='t'||SC._clearGround)g.clearRect(x,y,w,h);else nat(g,P.g[0],x,y,w,h)};
  const side=r(140)<.5;if(kind==='mushroom'){notch(side?14:2,6,1,2);notch(side?13:3,6,1,1)}else if(!dead){const pine=kind==='pine'||kind==='icepine';if(pine){notch(side?12:3,9,1,2);notch(side?11:4,10,1,1)}else{notch(side?12:2,1,2,2);notch(side?14:1,3,1,2)}}
  px(bark,8,11,1,2);nat(g,scar,7,13,1,1);
  if(kind==='mushroom'){const nib=SC.shade(L,-55);nat(g,nib,2,7,1,1);nat(g,nib,3,6,1,1);nat(g,nib,14,6,1,2);nat(g,'#e8e0c8',4,4,1,1);nat(g,SC.mix(L,'#6a4a2a',.5),9,5,2,1);return}
  px(T,10,8,3,1);nat(g,bark,13,8,1,1);nat(g,scar,12,7,1,1);
  if(dead)return;const br=SC.mix(L,'#8a5a28',.62);for(let i=0;i<4;i++)nat(g,br,3+((r(i+120)*10)|0),2+((r(i+125)*7)|0));nat(g,SC.mix(L,'#5a3a18',.7),4+((r(130)*8)|0),3+((r(131)*5)|0),2,1)};
 const water=(base,hi)=>{nat(g,base,0,0,CELL,CELL);for(let i=0;i<6;i++)nat(g,hi,(r(i+5)*15)|0,(r(i+9)*19)|0,2+((r(i+20)*3)|0),1);for(let i=0;i<3;i++)nat(g,SC.shade(base,-14),(r(i+30)*16)|0,(r(i+33)*19)|0,3,1)};
 if(layer==='g'){ground(0);return}
 switch(kind){
 case TK.G:ground(0);break;case TK.G2:ground(1);break;
 case TK.DET:ground(0);for(let i=0;i<3;i++){const a=2+((r(i+20)*14)|0),b=2+((r(i+30)*14)|0),c=P.det[(r(i+60)*3)|0];nat(g,c,a,b+1,3,1);nat(g,c,a+1,b,1,3);nat(g,SC.shade(c,-50),a+1,b+1);nat(g,'#3f7a2c',a+1,b+3,1,2)}break;
 case TK.PATH:if(BARK.complete&&BARK.naturalWidth){g.fillStyle='#2a1a0e';g.fillRect(0,0,CELL,CELL);const bs=34,bx=Math.floor(r(200)*(102-bs)),by=Math.floor(r(201)*(102-bs));g.drawImage(BARK,bx,by,bs,bs,0,0,CELL,CELL);break}
 speck(P.path,[SC.shade(P.path,-16),SC.shade(P.path,12),SC.shade(P.path,-26)],22);for(let i=0;i<3;i++)nat(g,SC.shade(P.path,-38),(r(i+70)*18)|0,(r(i+73)*18)|0,2,1);
  { // Branch: raised root veins in the bark (ports at 5 and 11 on every edge, so veins meet across tiles), a knot, and a rare green glint of the tree's magic
   const PT=[[0,5],[0,11],[16,5],[16,11],[5,0],[11,0],[5,16],[11,16]];const dark=SC.mix(SC.shade(P.path,-52),'#3a2414',.55),hi=SC.mix(SC.shade(P.path,22),'#a07848',.4);
   const vein=(a,b,w)=>{const A=PT[a],B=PT[b];const mx=(A[0]+B[0])/2+(r(a*7+b)-.5)*6,my=(A[1]+B[1])/2+(r(a*5+b+3)-.5)*6;
    g.lineCap='round';g.strokeStyle='rgba(20,10,4,.35)';g.lineWidth=w+1.2;g.beginPath();g.moveTo(A[0]+.6,A[1]+.8);g.quadraticCurveTo(mx+.6,my+.8,B[0]+.6,B[1]+.8);g.stroke();   // shadow: the root stands proud
    g.strokeStyle=dark;g.lineWidth=w;g.beginPath();g.moveTo(A[0],A[1]);g.quadraticCurveTo(mx,my,B[0],B[1]);g.stroke();
    g.strokeStyle=hi;g.lineWidth=Math.max(.5,w*.35);g.beginPath();g.moveTo(A[0]-.5,A[1]-.6);g.quadraticCurveTo(mx-.5,my-.7,B[0]-.5,B[1]-.6);g.stroke();
    // rootlets: short curls off the middle of the vein
    for(let q=0;q<2;q++)if(r(a*3+b+q*11)<.7){const t=.3+r(a+b*5+q)*.4,sx=(1-t)*(1-t)*A[0]+2*(1-t)*t*mx+t*t*B[0],sy=(1-t)*(1-t)*A[1]+2*(1-t)*t*my+t*t*B[1];
     const ex=sx+(r(a*9+q)-.5)*9,ey=sy+(r(b*9+q)-.5)*9;g.strokeStyle=dark;g.lineWidth=w*.45;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((sx+ex)/2+(r(q+a)-.5)*3,(sy+ey)/2,ex,ey);g.stroke()}};
   const n=2+(r(90)<.3?1:0);for(let k=0;k<n;k++){const a=(r(91+k)*8)|0;let b=(r(95+k)*8)|0;if(Math.floor(a/2)===Math.floor(b/2))b=(b+2)%8;vein(a,b,2.6-k*.6)}
   if(r(99)<.35){const x=3+((r(100)*10)|0),y=3+((r(101)*10)|0);nat(g,dark,x*K,y*K,3,2);nat(g,hi,x*K+1,y*K,1,1)}
   if(r(102)<.18){const x=2+((r(103)*12)|0),y=2+((r(104)*12)|0);nat(g,'#5ee08a',x*K,y*K,2,2);nat(g,'#c8ffd8',x*K,y*K,1,1)}}
  break;
 case TK.FLOOR:speck('#9a8e7a',['#8a7e6a','#aa9e8a','#928672'],12);px('#6e6454',0,15,16,1);px('#6e6454',15,0,1,16);px('#6e6454',0,7,16,1);px('#6e6454',7,0,1,7);break;
 case TK.TRUNK:{if(layer==='t')break;speck('#563a24',['#4a3020','#64462e','#5c3e28','#46301e'],26);   // the Trunk's wood: end grain, growth-ring arcs
  g.lineWidth=.8;for(let i=0;i<3;i++){g.strokeStyle=i%2?'rgba(110,76,46,.55)':'rgba(34,20,10,.5)';g.beginPath();g.arc(-6+r(140)*4,22+r(141)*6,8+i*5+r(142+i)*2,-1.1,.2);g.stroke()}
  if(r(150)<.12){nat(g,'#2e1c10',(r(151)*12)|0,(r(152)*12)|0,3,2)}if(r(153)<.05){nat(g,'#5ee08a',(r(154)*14)|0,(r(155)*14)|0,1,1)}break}
 case TK.GIANT:{if(layer==='t')break;   // 0.21.9 Ash Giant: the top of a great living Branch-trunk, bark ridges and growth rings, a rim where it meets the ground
  const open=v&15,var_=v>>4;ground(0);const bark=['#5a3e28','#62442c','#563a26'][var_],dk='#2e1e12',hi='#8a6440';
  // body: fill, then cut rounded corners where two neighbouring sides are open
  g.fillStyle=bark;g.beginPath();const rr=7,N=open&1,E=open&2,S=open&4,Wd=open&8;const i0=Wd?1.5:0,j0=N?1.5:0,i1=E?14.5:CELL,j1=S?14.5:CELL;
  g.moveTo(i0+(N&&Wd?rr:0),j0);g.lineTo(i1-(N&&E?rr:0),j0);if(N&&E)g.quadraticCurveTo(i1,j0,i1,j0+rr);g.lineTo(i1,j1-(S&&E?rr:0));if(S&&E)g.quadraticCurveTo(i1,j1,i1-rr,j1);
  g.lineTo(i0+(S&&Wd?rr:0),j1);if(S&&Wd)g.quadraticCurveTo(i0,j1,i0,j1-rr);g.lineTo(i0,j0+(N&&Wd?rr:0));if(N&&Wd)g.quadraticCurveTo(i0,j0,i0+rr,j0);g.closePath();g.fill();
  g.save();g.clip();speck(bark,[SC.shade(bark,-14),SC.shade(bark,12),SC.shade(bark,-24)],18);
  g.lineWidth=.9;for(let i=0;i<3;i++){g.strokeStyle=i%2?'rgba(140,100,60,.45)':'rgba(30,18,8,.45)';g.beginPath();g.arc(8+(r(300)-.5)*20,8+(r(301)-.5)*20,6+i*6+r(302+i)*3,0,Math.PI*2);g.stroke()}
  if(r(310)<.2){nat(g,dk,(r(311)*11)|0,(r(312)*11)|0,4,3);nat(g,SC.shade(bark,30),((r(311)*11)|0)+1,((r(312)*11)|0),2,1)}
  if(r(313)<.07){nat(g,'#5ee08a',(r(314)*14)|0,(r(315)*14)|0,1,1)}g.restore();
  // rim: dark where it meets the ground, a lit edge to the north-west
  g.lineWidth=1.4;g.strokeStyle='rgba(20,12,6,.75)';if(S){g.beginPath();g.moveTo(i0+(Wd?rr:0),j1);g.lineTo(i1-(E?rr:0),j1);g.stroke()}if(E){g.beginPath();g.moveTo(i1,j0+(N?rr:0));g.lineTo(i1,j1-(S?rr:0));g.stroke()}
  g.strokeStyle=hi;g.lineWidth=1;if(N){g.beginPath();g.moveTo(i0+(Wd?rr:0),j0+.6);g.lineTo(i1-(E?rr:0),j0+.6);g.stroke()}if(Wd){g.beginPath();g.moveTo(i0+.6,j0+(N?rr:0));g.lineTo(i0+.6,j1-(S?rr:0));g.stroke()}
  if(S)px('rgba(0,0,0,.25)',0,15,16,1);break}
 case TK.VOID:{if(layer==='t')break;nat(g,'#06040b',0,0,CELL,CELL);for(let i=0;i<3;i++)if(r(160+i)<.55)nat(g,r(170+i)<.3?'#b8a0ff':'#e8e4ff',(r(180+i)*CELL)|0,(r(190+i)*CELL)|0);   // a gap in the world, faint points of light
  if(r(199)<.25)nat(g,'#1a1030',(r(200)*12)|0,(r(201)*12)|0,4,3);break}
 case TK.MIST:{ground(0);if(layer==='t')break;g.fillStyle='rgba(214,220,232,.74)';g.fillRect(0,0,CELL,CELL);for(let i=0;i<3;i++)nat(g,'rgba(250,252,255,.8)',(r(210+i)*10)|0,(r(214+i)*16)|0,4+((r(218+i)*5)|0),1);break}
 case TK.SHORE:speck(P.shore,[SC.shade(P.shore,-12),SC.shade(P.shore,14)],20);break;
 case TK.WATER:water(P.water,SC.shade(P.water,45));break;
 case TK.DEEP:water(P.deep,SC.shade(P.deep,30));break;
 case TK.HOLE:ground(0);px('#2a1e14',3,4,10,9);px('#140e0a',4,5,8,7);px(SC.shade(P.g[0],-40),3,12,10,2);nat(g,'#3a2a1c',7,8,2,1);break;
 case TK.ROCK:ground(0);g.fillStyle=P.rock;g.beginPath();g.moveTo(1,15);g.lineTo(3,6);g.lineTo(8,2);g.lineTo(13,5);g.lineTo(15,15);g.fill();
  g.fillStyle=SC.shade(P.rock,-30);g.beginPath();g.moveTo(8,2);g.lineTo(13,5);g.lineTo(15,15);g.lineTo(9,15);g.fill();px(SC.shade(P.rock,35),5,5,3,2);nat(g,SC.shade(P.rock,-50),8,12,3,1);nat(g,SC.shade(P.rock,-50),6,9,1,2);px('rgba(0,0,0,.25)',1,14,14,2);break;
 case TK.LOWROCK:{ground(0);const st=[[2,10,6,4],[8,11,6,4],[5,7,5,3]];const n=2+((r(1)*2)|0);
  px('rgba(0,0,0,.22)',1,13,14,2);
  for(let i=0;i<n;i++){const [a,b,w2,h2]=st[i];const ox=((r(i+11)-.5)*3)|0,oy=((r(i+15)-.5)*2)|0;const c=SC.shade(P.rock,(r(i+19)-.5)*24);
   g.fillStyle=c;g.beginPath();g.moveTo(a+ox,b+oy+h2);g.lineTo(a+ox+1,b+oy+1);g.lineTo(a+ox+w2*.55,b+oy);g.lineTo(a+ox+w2,b+oy+1.5);g.lineTo(a+ox+w2,b+oy+h2);g.fill();
   px(SC.shade(c,-34),a+ox+w2*.55|0,b+oy+1,Math.ceil(w2*.45),h2-1);px(SC.shade(c,32),a+ox+1,b+oy+1,2,1)}break}
 case TK.TREE:{ground(0);const form=v>>2;g.save();if(form===1){g.translate(8,15);g.scale(.85,.85);g.translate(-8,-15)}   // 0.21.2: v 4–7 a smaller one, 8–11 a worn one
  px('rgba(0,0,0,.22)',3,12,10,3);const L=P.leaf,D=SC.shade(L,-40),H=SC.shade(L,40),T=P.trunk;
  switch(B.tree){
  case'pine':case'icepine':px(T,7,11,2,4);for(let i=0;i<3;i++){const y=1+i*3.5,w=4+i*2.5;g.fillStyle=i%2?L:D;g.beginPath();g.moveTo(8,y);g.lineTo(8-w,y+5);g.lineTo(8+w,y+5);g.fill()}if(B.tree==='icepine'){px('#ffffff',7,1,2,2);px('#ffffff',4,6,2,1);px('#ffffff',10,9,2,1)}break;
  case'dead':case'charred':px(T,7,5,2,10);px(T,4,4,1,4);px(T,5,7,2,1);px(T,11,3,1,5);px(T,9,6,2,1);px(T,3,3,1,1);px(T,12,2,1,1);if(B.tree==='charred'){px('#ff8030',8,8,1,1);px('#ff8030',11,5,1,1);px('#ffb050',4,6,1,1)}break;
  case'mushroom':px('#d8d0e0',7,8,3,7);g.fillStyle=L;g.beginPath();g.ellipse(8.5,7,7,4.5,0,Math.PI,0);g.fill();px(D,2,7,13,2);px(H,5,4,2,1);px(H,10,3,2,1);break;
  case'glow':px(T,7,9,2,6);px(SC.shade(T,-30),8,9,1,6);px(D,3,2,10,8);px(D,2,4,12,5);px(L,4,2,8,7);px(L,3,4,10,4);px('#ffffff',5,3,3,2);px('#ffffff',10,6,1,1);break;
  case'jungle':px(T,7,10,2,5);px(D,1,1,14,10);px(L,2,1,12,8);px(H,4,2,3,2);px(H,10,4,2,2);px('#2a5a1a',2,9,1,4);px('#2a5a1a',13,8,1,5);break;
  default:px(T,7,10,2,5);px(D,3,1,10,10);px(D,2,3,12,6);px(L,4,2,8,8);px(L,3,4,10,4);px(H,5,3,4,2);px(H,4,5,2,2)}
  for(let i=0;i<5;i++)nat(g,i%2?H:D,4+((r(i+90)*12)|0),3+((r(i+95)*8)|0));
  if(form===2)wear(B.tree,L,T);g.restore();
  break}
 case TK.SP:{ground(0);const S=P.sp;
  switch(B.special){
  case'hay':for(let i=0;i<6;i++){const a=1+((r(i+3)*13)|0),b=4+((r(i+7)*8)|0);px(S,a,b,1,4);px(SC.shade(S,30),a+1,b-1,1,3)}break;
  case'lumflower':for(let i=0;i<4;i++){const a=2+((r(i+3)*11)|0),b=3+((r(i+7)*10)|0);px('#4f9a35',a+1,b+2,1,3);px(S,a,b,3,3);px('#ffffff',a+1,b+1)}break;
  case'bigfern':{const form=v>>2;g.save();if(form===1){g.translate(8,15);g.scale(.85,.85);g.translate(-8,-15)}for(let i=0;i<5;i++){g.strokeStyle=i%2?'#2a8a3a':'#1f6a2a';g.lineWidth=2;g.beginPath();g.moveTo(8,15);g.quadraticCurveTo(2+i*3,6,1+i*3.5,1+(i%2)*2);g.stroke()}if(form===2){g.strokeStyle='#7a6a2a';g.lineWidth=2;g.beginPath();g.moveTo(8,15);g.quadraticCurveTo(13,9,14,6);g.stroke();nat(g,'#8a7a3a',3,4,2,1);nat(g,'#5a4a20',12,8,1,1)}g.restore();break}
  case'boulder':g.fillStyle=S;g.beginPath();g.ellipse(8,9,7,6,0,0,Math.PI*2);g.fill();g.fillStyle=SC.shade(S,-30);g.beginPath();g.ellipse(10,11,5,4,0,0,Math.PI*2);g.fill();px(SC.shade(S,40),4,5,3,2);break;
  case'ice':speck('#c8e8f8',['#e8f8ff','#a8d0e8','#ffffff'],14);px('#ffffff',3,4,5,1);px('#ffffff',9,10,4,1);break;
  case'lava':speck('#ff6020',['#ffb040','#ff8030','#d03010'],22);px('#3a1a10',2,3,4,2);px('#3a1a10',10,9,4,3);break;
  case'bones':px('#e8e4d8',3,8,10,2);for(let i=0;i<4;i++)px('#d8d4c8',4+i*2.5,5,1,6);px('#e8e4d8',12,6,3,3);px('#1a1a1a',13,7,1,1);nat(g,'#6a1a14',5,14,3,1);break;
  case'pillar':px('#c8c8c0',4,1,8,2);px(S,5,3,6,11);px('#d8d8d0',5,3,1,11);px('#a8a8a0',10,3,1,11);px('#c8c8c0',4,13,8,2);break;
  default:{const cc=S;g.fillStyle=SC.shade(cc,-50);g.beginPath();g.moveTo(3,15);g.lineTo(5,7);g.lineTo(8,15);g.fill();g.fillStyle=cc;g.beginPath();g.moveTo(6,15);g.lineTo(9,1);g.lineTo(12,15);g.fill();
   g.fillStyle=SC.shade(cc,40);g.beginPath();g.moveTo(9,1);g.lineTo(12,15);g.lineTo(10,15);g.fill();g.fillStyle=SC.shade(cc,-20);g.beginPath();g.moveTo(11,15);g.lineTo(13,9);g.lineTo(15,15);g.fill()}}
  break}
 }}
SC.paintTile=paintTile;
SC.tileFlag=function(bi,kind){const B=SC.BIOMES[bi];if(kind===TK.WATER||kind===TK.DEEP)return B.lava?3:kind===TK.DEEP?4:2;if(kind===TK.SP&&B.spGlow)return 1;return 0};
SC.tileLight=function(bi,kind){const B=SC.BIOMES[bi];if((kind===TK.WATER||kind===TK.DEEP)&&B.lava)return B.pal.water;if(kind===TK.SP&&B.spGlow)return B.pal.sp;return null};

// ---------- layered characters: worn gear is visible ----------
// look: {skin,hair,tunic,tunic2,trousers,wt,wc,wc2,head,body,legs,shield,cloak,trinket}
function flipCanvas(g,size){const d=g.getImageData(0,0,size,size);const t=document.createElement('canvas');t.width=t.height=size;t.getContext('2d').putImageData(d,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size);g.scale(-1,1);g.drawImage(t,-size,0);g.restore()}
function outline(g){const img=g.getImageData(0,0,CELL,CELL),d=img.data,o=new Uint8ClampedArray(d);const A=(x,y)=>x>=0&&y>=0&&x<CELL&&y<CELL&&d[(y*CELL+x)*4+3]>128;
 for(let y=0;y<CELL;y++)for(let x=0;x<CELL;x++){const i=(y*CELL+x)*4;if(d[i+3]>128)continue;if(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)){o[i]=20;o[i+1]=14;o[i+2]=10;o[i+3]=255}}
 img.data.set(o);g.putImageData(img,0,0)}
function weapon(P,wt,c,c2,hx,hy){const W='#6b4423';switch(wt){
 case'sword':P(W,hx,hy,1,2);P(c2,hx-1,hy-1,3,1);P(c,hx,hy-9,1,8);P(c2,hx+1,hy-8,1,6);P('#ffffff',hx,hy-9);break;
 case'axe':P(W,hx,hy-8,1,10);P(c,hx+1,hy-9,3,4);P(c2,hx+3,hy-9,1,4);break;
 case'spear':P(W,hx,hy-12,1,14);P(c,hx-1,hy-14,3,2);P(c2,hx,hy-15);break;
 case'mace':P(W,hx,hy-6,1,8);P(c,hx-1,hy-9,3,3);P(c2,hx,hy-10);break;
 case'dagger':P(W,hx,hy,1,1);P(c,hx,hy-4,1,4);P(c2,hx,hy-5);break;
 case'bow':P(W,hx+1,hy-10,1,2);P(W,hx+2,hy-8,1,8);P(W,hx+1,hy,1,2);P('#e8e0c8',hx,hy-9,1,11);break;
 case'staff':P(W,hx,hy-10,1,13);P(c,hx-1,hy-13,3,3);P('#ffffff',hx-1,hy-13);break;
 case'hammer':P(W,hx,hy-7,1,9);P(c,hx-2,hy-10,5,3);P(c2,hx-2,hy-10,5,1);break;
 case'scythe':P(W,hx,hy-11,1,13);P(c,hx-5,hy-11,5,1);P(c,hx-6,hy-10,2,1);P(c2,hx-4,hy-11,3,1);break;
 case'atgeir':P(W,hx,hy-12,1,14);P(c,hx-1,hy-15,2,4);P(c2,hx+1,hy-13);break}}
function paintChar(g,L,dir,fr,noOutline){const P=(c,x,y,w,h)=>{if(!c)return;g.fillStyle=c;g.fillRect(x,y,w||1,h||1)};
 const up=dir===3,side=dir===1||dir===2;const torso=L.body||L.tunic,tD=L.body?SC.shade(L.body,-45):L.tunic2,legC=L.legs||L.trousers,boot='#3a2618',sk=L.skin,hair=L.hair;
 g.fillStyle='rgba(0,0,0,0)';
 if(!side){let a=0,b=0;if(fr===1)a=-1;else if(fr===2)b=-1;
  if(up){if(L.wt)weapon(P,L.wt,L.wc,L.wc2,4,13);}
  if(L.cloak&&!up)P(SC.shade(L.cloak,-30),5,9,10,8);
  P(legC,7,14+a,2,4);P(legC,11,14+b,2,4);P(boot,7,17+a,2,2);P(boot,11,17+b,2,2);if(L.legs){P(SC.shade(L.legs,35),7,14+a,1,2);P(SC.shade(L.legs,35),11,14+b,1,2)}
  P(torso,6,8,8,7);P(tD,6,13,8,1);if(L.body){P(SC.shade(L.body,40),7,9,2,1);P(SC.shade(L.body,-25),12,9,1,4);P(SC.shade(L.body,20),9,10,2,2)}else P(tD,9,9,2,4);
  P(torso,4,9,2,4);P(torso,14,9,2,4);P(sk,4,13,2,1);P(sk,14,13,2,1);
  P(sk,7,2,6,6);
  if(up)P(hair,6,1,8,7);else{P(hair,6,1,8,3);P(hair,6,3,1,3);P(hair,13,3,1,3);P('#140e0a',8,5,1,1);P('#140e0a',11,5,1,1);P(SC.shade(sk,-35),9,7,2,1)}
  if(L.head){P(L.head,6,1,8,3);P(L.head,6,4,1,2);P(L.head,13,4,1,2);P(SC.shade(L.head,45),7,1,3,1);if(!up)P(SC.shade(L.head,-20),9,4,2,2)}
  if(L.cloak){if(up){P(L.cloak,5,8,10,9);P(SC.shade(L.cloak,-30),5,16,10,1);P(SC.shade(L.cloak,20),7,9,1,6)}else{P(L.cloak,5,8,1,8);P(L.cloak,14,8,1,8);P(L.cloak,7,8,6,1);P('#e8c050',9,8,2,1)}}
  if(L.trinket==='amulet'&&!up){P('#e8c050',9,10,2,2);P('#ffffff',9,10)}
  if(L.shield){if(up){P(L.shield,13,9,4,6);P(SC.shade(L.shield,-40),13,14,4,1)}else{P(L.shield,1,9,4,6);P(SC.shade(L.shield,-40),1,14,4,1);P(SC.shade(L.shield,40),1,9,4,1);P('#e8c050',2,11,2,2)}}
  if(L.trinket==='torch'){const tx=up?15:3;P('#6b4423',tx,9,1,4);P('#ff9a30',tx-1,6,3,3);P('#fff0a0',tx,7)}
  if(!up&&L.wt)weapon(P,L.wt,L.wc,L.wc2,15,13)}
 else{ // facing right (flipped for left by the caller)
  const s1=fr===1?-1:fr===2?1:0;
  if(L.shield){P(L.shield,4,9,4,6);P(SC.shade(L.shield,-40),4,14,4,1)}
  if(L.cloak){P(SC.shade(L.cloak,-25),5,8,4,9);P(L.cloak,6,8,2,8)}
  P(legC,8+s1,14,2,4);P(legC,10-s1,14,2,4);P(boot,8+s1,17,3,2);P(boot,10-s1,17,3,2);
  P(torso,7,8,6,7);P(tD,7,13,6,1);if(L.body)P(SC.shade(L.body,40),10,9,2,1);
  P(sk,7,2,6,6);P(hair,6,1,7,3);P(hair,6,3,3,4);P('#140e0a',11,5,1,1);P(SC.shade(sk,-30),12,6,1,1);
  if(L.head){P(L.head,6,1,7,3);P(L.head,6,4,2,2);P(SC.shade(L.head,45),8,1,3,1);P(SC.shade(L.head,-20),12,4,1,2)}
  if(L.trinket==='torch'){P('#6b4423',13,9,1,4);P('#ff9a30',12,6,3,3);P('#fff0a0',13,7)}
  P(torso,9,9,2,4);P(sk,10,13,2,1);
  if(L.wt)weapon(P,L.wt,L.wc,L.wc2,12,13)}
 bodyType(P,L,up,side);
 if(!noOutline)outline(g)}
// 0.15: five bodies from masculine (0) to feminine (4); 's' draws the Shadow before a body is taken
function bodyType(P,L,up,side){const bt=L.bt;if(bt==null||bt===2)return;const hair=L.hair,sk=L.skin;
 if(bt==='s')return;
 if(side){if(bt>=3)P(hair,6,3,2,bt===4?8:5);if(bt===0)P(hair,10,6,3,2);return}
 if(up){if(bt>=3)P(hair,6,7,8,bt===4?4:2);if(bt===0){P(L.body||L.tunic,3,9,1,3);P(L.body||L.tunic,16,9,1,3)}return}
 if(bt===0){P(hair,8,6,4,2);P(SC.shade(sk,-35),9,6,2,1);P(L.body||L.tunic,3,9,1,3);P(L.body||L.tunic,16,9,1,3)}
 else if(bt===1){P(SC.shade(sk,-22),8,7,4,1)}
 else{const n=bt===4?7:5;P(hair,6,3,1,n);P(hair,13,3,1,n);if(bt===4){P(hair,5,5,1,5);P(hair,14,5,1,5);P(L.body?SC.shade(L.body,-45):L.tunic2,5,14,10,1)}}}
const SHADOWL={skin:'#2a2438',hair:'#15101f',tunic:'#221c30',tunic2:'#17121f',trousers:'#1a1526'};
SC.paintChar=paintChar;
SC.lookFromEq=function(eq,col){const PC=SC.PCOL[col%8];const L={skin:'#f0c8a0',hair:SC.PHAIR[col%8],tunic:PC[0],tunic2:PC[1],trousers:'#4a3a2a'};
 const w=eq.weapon;if(w){const c=SC.gearCol(w);L.wt=SC.ITEMS[w.b].wt;L.wc=c[0];L.wc2=c[1]}
 for(const k of ['head','body','legs','shield','cloak']){const it=eq[k];if(it)L[k]=SC.gearCol(it)[0]}
 const t=eq.trinket;if(t)L.trinket=t.b==='misc.torch'?'torch':'amulet';return L};
SC.lookPack=L=>[L.wt||'',L.wc||'',L.wc2||'',L.head||'',L.body||'',L.legs||'',L.shield||'',L.cloak||'',L.trinket||'',L.bt==null?'':String(L.bt),L.ln|0,L.st|0];
SC.lookUnpack=function(a,col){const PC=SC.PCOL[col%8];const L={skin:'#f0c8a0',hair:SC.PHAIR[col%8],tunic:PC[0],tunic2:PC[1],trousers:'#4a3a2a'};if(!Array.isArray(a))return L;
 const ok=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:'';const wt=String(a[0]||'');if(SC.WEAPONS[wt]){L.wt=wt;L.wc=ok(a[1])||'#999999';L.wc2=ok(a[2])||'#cccccc'}
 ['head','body','legs','shield','cloak'].forEach((k,i)=>{const c=ok(a[3+i]);if(c)L[k]=c});if(a[8]==='torch'||a[8]==='amulet')L.trinket=a[8];if(a[9]==='s')L.bt='s';else if(/^[0-4]$/.test(String(a[9]||'')))L.bt=+a[9];const ln=a[10]|0;if(ln>0&&ln<4)L.ln=ln;const st=a[11]|0;if(st>0&&st<3)L.st=st;return SC.shadowLook(L)};
SC.shadowLook=L=>{if(L.bt==='s')Object.assign(L,SHADOWL);return L};

// ---------- structures, objects, tents, interiors, blood ----------
function structSprite(g,s,c0,c1){g.scale(K,K);const px=mkpx(g);const Kc='#140e0a';
 px('rgba(0,0,0,.25)',3,13,10,3);
 switch(s){
 case'stone':px(Kc,4,1,8,14);px(c0,5,2,6,12);px(c1,10,2,1,12);px('#7affd8',7,4,2,1);px('#7affd8',7,6,1,3);px('#7affd8',8,8,1,1);px('#7affd8',7,10,2,1);nat(g,'#5a1410',7,17,4,1);break;
 case'shrine':px(Kc,2,3,12,12);px(c1,1,2,14,3);px(c0,3,5,10,9);px('#140e0a',6,8,4,6);px('#ffd060',7,9,2,2);break;
 case'well':px(Kc,2,7,12,8);px(c0,3,8,10,6);px('#1a3a5a',5,9,6,3);px(c1,2,2,1,6);px(c1,13,2,1,6);px('#7a4a24',1,1,14,2);break;
 case'tree':px(c0,6,7,4,8);px(Kc,7,10,1,1);px(Kc,9,10,1,1);px('#ffe060',7,10,1,1);px('#ffe060',9,10,1,1);px(c1,1,0,14,8);px(SC.shade(c1,30),3,1,5,2);px(Kc,7,12,3,1);break;
 case'door':px(Kc,2,2,12,13);px(c0,3,3,10,12);px('#1a1410',5,5,6,10);px(c1,5,4,6,1);px('#e8c050',9,10,1,1);break;
 case'idol':px(Kc,5,1,6,14);px(c0,6,2,4,12);px('#ffe060',6,4,1,1);px('#ffe060',9,4,1,1);px(c1,6,7,4,1);px(c1,6,10,4,1);nat(g,'#6a1410',8,15,3,2);break;
 case'throne':px(c0,3,1,2,14);px(c0,11,1,2,14);px(c0,3,9,10,2);px(c1,4,2,8,7);px('#1a1a1a',6,4,1,1);px('#1a1a1a',9,4,1,1);break;
 case'statue':px(Kc,5,1,6,14);px(c0,6,1,4,4);px(c0,5,5,6,7);px(c0,6,12,4,3);px(c1,2,13,12,2);px(SC.shade(c0,40),7,2,1,2);break;
 case'sapling':px('#6b4423',7,8,2,7);px('#2f8a3c',3,3,10,6);px('#4fbf5a',4,2,8,5);px('#f0e070',5,3,2,1);px('#f0e070',10,5,1,1);px('#f0e070',7,1,2,1);break;
 }}
function tentSheet(N,hue){const S=N*CELL,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');const m=Math.round(S*.05);
 const base='#d6c49a',dark=SC.shade(base,-45),mid=SC.shade(base,-20),trim=SC.hsl(hue,.55,.42),trimL=SC.hsl(hue,.55,.6);
 const ridgeY=Math.round(S*.16),eaveY=Math.round(S*.56),baseY=S-m,inset=Math.round(S*.1);
 const poly=(pts,f)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=f;g.fill()};
 // guy ropes and pegs
 g.strokeStyle='#8a7a5a';g.lineWidth=1;[[m,eaveY,1,baseY-2],[S-m,eaveY,S-1,baseY-2],[m+inset,ridgeY+2,1,ridgeY+S*.12],[S-m-inset,ridgeY+2,S-1,ridgeY+S*.12]].forEach(r=>{g.beginPath();g.moveTo(r[0],r[1]);g.lineTo(r[2],r[3]);g.stroke();g.fillStyle='#5a3a1c';g.fillRect(r[2]-1,r[3]-1,3,3)});
 // outline silhouette
 poly([m+inset-2,ridgeY-2,S-m-inset+2,ridgeY-2,S-m+2,eaveY,S-m+2,baseY+2,m-2,baseY+2,m-2,eaveY],'#140e0a');
 // roof (back slope up to the ridge), with panel seams
 const rg=g.createLinearGradient(0,ridgeY,0,eaveY);rg.addColorStop(0,SC.shade(base,18));rg.addColorStop(1,mid);
 poly([m+inset,ridgeY,S-m-inset,ridgeY,S-m,eaveY,m,eaveY],rg);
 g.strokeStyle=SC.shade(base,-35);for(let i=1;i<N*2;i++){const x0=m+inset+(S-2*m-2*inset)*i/(N*2),x1=m+(S-2*m)*i/(N*2);g.beginPath();g.moveTo(x0,ridgeY);g.lineTo(x1,eaveY);g.stroke()}
 g.fillStyle=SC.shade(base,35);g.fillRect(m+inset,ridgeY,S-2*m-2*inset,2);
 // front wall
 const wg=g.createLinearGradient(0,eaveY,0,baseY);wg.addColorStop(0,mid);wg.addColorStop(1,dark);g.fillStyle=wg;g.fillRect(m,eaveY,S-2*m,baseY-eaveY);
 g.fillStyle=SC.shade(base,-55);for(let i=1;i<N;i++)g.fillRect(Math.round(m+(S-2*m)*i/N),eaveY,1,baseY-eaveY);
 // scalloped valance in the dye colour
 const vh=Math.max(4,Math.round(S*.045));g.fillStyle=trim;g.fillRect(m,eaveY,S-2*m,vh);for(let x=m;x<S-m;x+=8){g.beginPath();g.arc(x+4,eaveY+vh,4,0,Math.PI);g.fill()}g.fillStyle=trimL;g.fillRect(m,eaveY,S-2*m,1);
 // doorway with tied-back flaps, aligned to the door tile
 const dw=Math.round(CELL*.42),dx=S/2,dt=eaveY+vh+4;g.fillStyle='#1e130b';g.fillRect(dx-dw,dt,dw*2,baseY-dt);
 g.fillStyle='#ffd890';g.fillRect(dx-2,baseY-8,4,5);
 poly([dx-dw-1,dt,dx-dw+5,dt,dx-dw+2,baseY-6,dx-dw-3,baseY],SC.shade(base,10));poly([dx+dw+1,dt,dx+dw-5,dt,dx+dw-2,baseY-6,dx+dw+3,baseY],SC.shade(base,-10));
 g.fillStyle=trim;g.fillRect(dx-dw-3,dt+Math.round((baseY-dt)*.45),5,2);g.fillRect(dx+dw-2,dt+Math.round((baseY-dt)*.45),5,2);
 // poles and pennants
 for(const px of [m+inset,S-m-inset]){g.fillStyle='#6b4423';g.fillRect(px-1,ridgeY-10,3,12);g.fillStyle='#e8c050';g.fillRect(px-1,ridgeY-12,3,2)}
 g.fillStyle=trim;poly([S-m-inset+2,ridgeY-10,S-m-inset+14,ridgeY-7,S-m-inset+2,ridgeY-4],trim);
 return cv}
const sheets=new Map();
SC.getTentSheet=(N,hue)=>{const k=N+':'+hue;let s=sheets.get(k);if(!s){s=tentSheet(N,hue);sheets.set(k,s)}return s};
function interior(g,kind,hue,v){const base=SC.hsl(hue,.38,.42),dark=SC.hsl(hue,.4,.24),light=SC.hsl(hue,.45,.6);const r=i=>SC.h3(v,kind.length,i,77);
 const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1)};
 switch(kind){
 case'wall':for(let x=0;x<CELL;x++){const f=Math.sin(x/CELL*Math.PI*2+v)*.5+.5;P(SC.shade(dark,Math.round(f*26-12)),x,0,1,CELL)}P(SC.shade(dark,30),0,CELL-4,CELL,1);P('#3a2a1a',0,CELL-2,CELL,2);break;
 case'floor':P('#6a5640',0,0,CELL,CELL);for(let i=0;i<14;i++)P(i%2?'#5e4c38':'#76624a',(r(i)*CELL)|0,(r(i+20)*CELL)|0,2,1);break;
 case'rug':P(base,0,0,CELL,CELL);for(let i=0;i<10;i++)P(SC.shade(base,(i%2?-8:8)),(r(i)*CELL)|0,(r(i+9)*CELL)|0,2,1);P(light,9,6,2,2);P(light,7,9,6,2);P(light,9,12,2,2);P(dark,9,9,2,2);break;
 case'rugb':P(dark,0,0,CELL,CELL);P(light,2,2,CELL-4,1);P(light,2,CELL-3,CELL-4,1);P(light,2,2,1,CELL-4);P(light,CELL-3,2,1,CELL-4);for(let i=4;i<CELL-4;i+=4)P(base,i,i%8?6:12,2,2);break;
 case'bed':P('#6a5640',0,0,CELL,CELL);P('#140e0a',1,3,18,14);P(light,2,4,16,12);P('#e8e0d0',3,5,5,5);P(base,9,5,8,10);P(dark,9,13,8,2);break;
 case'lamp':P('#6a5640',0,0,CELL,CELL);P('#140e0a',8,4,4,14);P('#3a2a1a',9,10,2,8);P('#ffcc66',8,4,4,5);P('#fff4c0',9,5,2,3);P('#140e0a',7,3,6,1);break;
 case'pole':P('#6a5640',0,0,CELL,CELL);P('#140e0a',8,0,4,CELL);P('#8a5a2a',9,0,2,CELL);break;
 case'door':P('#1e130b',0,0,CELL,CELL);P('#3a2a1a',0,0,3,CELL);P('#3a2a1a',CELL-3,0,3,CELL);P('#c8e0a0',6,CELL-4,8,4);break;
 case'chest':P('#6a5640',0,0,CELL,CELL);P('#140e0a',3,6,14,12);P('#a86e34',4,7,12,5);P('#8a5228',4,12,12,5);P('#e8c050',4,11,12,1);P('#e8c050',9,7,2,10);break
 case'crate':P('#6a5640',0,0,CELL,CELL);P('#140e0a',3,4,14,14);P('#a07a48',4,5,12,12);P('#6a4a24',4,5,12,2);P('#6a4a24',4,15,12,2);P('#6a4a24',4,5,2,12);P('#6a4a24',14,5,2,12);P('#c09a68',7,8,6,1);break;
 case'barrel':P('#6a5640',0,0,CELL,CELL);P('#140e0a',4,3,12,16);P('#8a5a30',5,4,10,14);P('#5a5a60',5,6,10,2);P('#5a5a60',5,14,10,2);P('#a87040',6,4,2,14);P('#3a2414',7,4,6,1);break;
 case'table':P('#6a5640',0,0,CELL,CELL);P('rgba(0,0,0,.3)',3,15,15,3);P('#140e0a',2,5,16,9);P('#a07040',3,6,14,6);P('#c08a50',3,6,14,1);P('#5a3a20',4,12,2,6);P('#5a3a20',14,12,2,6);P('#e8e0d0',6,7,3,2);P('#c8a060',11,7,3,3);break;
 case'stool':P('#6a5640',0,0,CELL,CELL);P('rgba(0,0,0,.3)',5,15,10,3);P('#140e0a',5,7,10,5);P('#a07040',6,8,8,3);P('#5a3a20',6,11,2,6);P('#5a3a20',12,11,2,6);break;
 case'shelf':P('#6a5640',0,0,CELL,CELL);P('#140e0a',2,1,16,18);P('#7a5230',3,2,14,16);P('#4a3018',3,7,14,1);P('#4a3018',3,12,14,1);P('#c8a060',4,4,3,3);P('#6a8a3a',8,4,2,3);P('#b8484a',11,9,3,3);P('#e8e0d0',5,9,4,3);P('#8a7a62',12,14,3,3);break;
 case'wardrobe':P('#6a5640',0,0,CELL,CELL);P('#140e0a',2,1,16,18);P('#6a4428',3,2,14,16);P('#3a2414',9,3,1,14);P('#e8c050',7,10,1,2);P('#e8c050',11,10,1,2);P('#8a5a38',2,1,16,2);break}}
// the room inside is always two tiles bigger each way than the tent outside: a 3×3 tent holds a 5×5 room (0.11.2)
SC.TentLayout=function(size){const N=size+2,W=N+2,H=N+2;const t=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let k='floor';if(y===0||x===0||x===W-1||y===H-1)k='wall';t.push(k)}
 const at=(x,y,k)=>t[y*W+x]=k;const door=[Math.floor(W/2),H-1];at(door[0],door[1],'door');
 // a rug in the middle
 for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)at(x,y,(y===2||y===H-3||x===2||x===W-3)?'rugb':'rug');
 // basic furniture: bedroll, lamp, a storage chest, a table with a stool, a shelf
 at(1,1,'bed');at(W-2,1,'lamp');at(W-3,1,'chest');at(1,H-3,'table');at(2,H-3,'stool');at(W-2,H-3,'shelf');
 if(size>=5){at(1,H-2,'lamp');at(W-2,H-2,'lamp')}if(size>=7)at(Math.floor(W/2),Math.floor(H/2)-1,'pole');
 return {W,H,t,door,solid:k=>k==='wall'||k==='lamp'||k==='pole'||k==='chest'||k==='table'||k==='stool'||k==='shelf'}};
SC.Renderer=class{
 constructor(canvas){const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw new Error('WebGL2 is not available in this browser.');
  this.gl=gl;this.cv=canvas;this.scene=prog(gl,VS_SCENE,FS_SCENE);this.light=prog(gl,VS_LIGHT,FS_LIGHT);this.comp=prog(gl,VS_FULL,FS_COMP);
  this.atlas=new Atlas(gl);this.alpha=1;this.max=24000;this.buf=new Float32Array(this.max*6*9);this.n=0;
  this.vbo=gl.createBuffer();this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);
  const st=36;gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,st,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,st,8);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,st,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,st,32);
  this.emptyVao=gl.createVertexArray();
  this.fogTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.fogTex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  {const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,1,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([90,80,60,255]));this.ground=t}
  this.w=0;this.h=0;}
 mkTarget(w,h,lin){const gl=this.gl;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
  const f=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {t,fb,w,h}}
 resize(w,h){if(w===this.w&&h===this.h)return;const gl=this.gl;this.w=w;this.h=h;this.cv.width=w;this.cv.height=h;
  if(this.sT){gl.deleteTexture(this.sT.t);gl.deleteFramebuffer(this.sT.fb);gl.deleteTexture(this.lT.t);gl.deleteFramebuffer(this.lT.fb)}
  this.sT=this.mkTarget(w,h,false);this.lT=this.mkTarget(Math.max(1,w>>1),Math.max(1,h>>1),true)}
 // queue a quad; x,y = world px of top-left
 quad(cell,x,y,w,h,r,g,b,f,flip){this.quadUV(this.atlas.uv(cell),x,y,w,h,r,g,b,f,flip)}
 quadGround(layer,x,y,r,g,b){this.quadUV([0,0,1,1],x,y,16,16,r,g,b,10+layer,false)}
 quadBig(i,x,y,w,h,r,g,b,f){this.quadUV(this.atlas.uvBig(i),x,y,w,h,r,g,b,f,false)}
 quadUV(uv,x,y,w,h,r,g,b,f,flip,sk){if(this.n>=this.max)return;let u0=uv[0],u1=uv[2];if(flip){const t=u0;u0=u1;u1=t}sk=sk||0;
  const X=x-this.cx,Y=y-this.cy,o=this.n*54,B=this.buf;
  const v=(i,px,py,u,vv)=>{const k=o+i*9;B[k]=px;B[k+1]=py;B[k+2]=u;B[k+3]=vv;B[k+4]=r;B[k+5]=g;B[k+6]=b;B[k+7]=this.alpha;B[k+8]=f};
  v(0,X+sk,Y,u0,uv[1]);v(1,X+w+sk,Y,u1,uv[1]);v(2,X,Y+h,u0,uv[3]);v(3,X+w+sk,Y,u1,uv[1]);v(4,X+w,Y+h,u1,uv[3]);v(5,X,Y+h,u0,uv[3]);this.n++}
 // a quad whose top edge is shifted sideways by sk (wind sway); the bottom stays rooted
 quadSway(cell,x,y,w,h,sk,f,r,g,b){this.quadUV(this.atlas.uv(cell),x,y,w,h,r==null?1:r,g==null?1:g,b==null?1:b,f,false,sk)}
 // ---- cells ----
 tileCell(bi,kind,v,layer){const cl=SC.Ground&&SC.Ground.on()?'c':'';return this.atlas.get('t'+bi+'_'+kind+'_'+v+(layer||'')+cl,g=>{SC._clearGround=!!cl;try{paintTile(g,bi,kind,v,layer)}finally{SC._clearGround=false}})}
 humCell(key,pal,dir,frame){return this.atlas.get('h'+key+'_'+dir+'_'+frame,g=>SC.paintPx(g,SC.humRows(dir,frame),pal,dir===1,2,4))}
 charCell(look,dir,frame){const key='c'+JSON.stringify(look)+dir+frame;return this.atlas.get(key,g=>{if(dir===1){const t=document.createElement('canvas');t.width=t.height=CELL;const tg=t.getContext('2d',{willReadFrequently:true});paintChar(tg,look,2,frame);g.save();g.scale(-1,1);g.drawImage(t,-CELL,0);g.restore()}else paintChar(g,look,dir,frame)})}
 playerBig(look,cust,cstr,dir,frame){if(SC.Army22&&SC.Army22.on()&&look&&look.bt!=='s')return SC.Army22.cell(this,look,dir,frame);const key='P'+JSON.stringify(look)+(cstr||'')+dir+frame;return this.atlas.getBig(key,g=>{
  const t=document.createElement('canvas');t.width=t.height=20;const tg=t.getContext('2d');paintChar(tg,look,dir===1?2:dir,frame,true);g.drawImage(t,6,9);
  if(cust)SC.applyCust(g,32,cust,SC.viewOf(dir),{x0:3,y0:6,n:26});SC.outlineSize(g,32);if(dir===1)flipCanvas(g,32)})}
 creatureBig(shape,c0,c1,cust,cstr,flip,dir){const key='C'+shape+c0+c1+(cstr||'')+(flip?'f':'')+(dir|0);return this.atlas.getBig(key,g=>{
  if(shape==='hum'){const t=document.createElement('canvas');t.width=t.height=20;paintChar(t.getContext('2d'),{skin:c0,hair:c1,tunic:c0,tunic2:c1,trousers:c1},(dir|0)===1?2:dir|0,0,true);g.drawImage(t,6,9)}
  else if(shape==='wisp'){const gr=g.createRadialGradient(16,20,1,16,20,8);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,c0);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(8,12,16,16);g.fillStyle='#140e0a';g.fillRect(14,19,1,1);g.fillRect(17,19,1,1)}
  else if(!SC.paintCreature(g,shape,c0,c1,8,12)){SC.paintPx(g,SC.PX[shape]||SC.PX.blob,{k:'#140e0a',c:c0,d:c1,e:'#ffe040',l:SC.shade(c0,60),w:'#ffffff',t:'#e8a030'},false,8,12)}
  if(cust)SC.applyCust(g,32,cust,'s',{x0:5,y0:9,n:22});if(shape!=='wisp')SC.outlineSize(g,32);if(flip)flipCanvas(g,32)})}
 dragonBig(c0,c1,flip,f){return this.atlas.getBig('DR'+c0+c1+(flip?'f':'')+f,g=>{SC.paintDragon(g,c0,c1,f);if(flip)flipCanvas(g,32)})}
 tentCell(N,hue,i,j){return this.atlas.get('tent'+N+'_'+hue+'_'+i+'_'+j,g=>g.drawImage(SC.getTentSheet(N,hue),-i*CELL,-j*CELL))}
 intCell(kind,hue,v){return this.atlas.get('in'+kind+hue+'_'+v,g=>interior(g,kind,hue,v))}
 bloodCell(v){return this.atlas.get('bl'+v,g=>{g.fillStyle='#ffffff';if(v<0){g.fillRect(0,0,CELL,CELL);return}const R=SC.rng(v*7919+1);g.beginPath();g.arc(10,10,4+R()*2,0,Math.PI*2);g.fill();for(let i=0;i<7;i++){const a=R()*6.28,d=4+R()*5;g.beginPath();g.arc(10+Math.cos(a)*d,10+Math.sin(a)*d,1+R()*2,0,Math.PI*2);g.fill()}})}
 shapeCell(shape,c0,c1,flip,extra){const key='s'+shape+c0+c1+(flip?'f':'')+(extra||'');return this.atlas.get(key,g=>{
  if(shape==='hum'){const L={skin:c0,hair:c1,tunic:c0,tunic2:c1,trousers:c1};if(extra===undefined)extra=0;paintChar(g,L,(extra|0)===1?2:extra|0,0);if((extra|0)===1){const d=g.getImageData(0,0,CELL,CELL);const t=document.createElement('canvas');t.width=t.height=CELL;t.getContext('2d').putImageData(d,0,0);g.clearRect(0,0,CELL,CELL);g.save();g.scale(-1,1);g.drawImage(t,-CELL,0);g.restore()}return}
  if(shape==='dragon'){const t=document.createElement('canvas');t.width=t.height=32;SC.paintDragon(t.getContext('2d'),c0,c1,0);g.imageSmoothingEnabled=false;g.drawImage(t,0,0,CELL,CELL);if(flip)flipCanvas(g,CELL);return}
  if(SC.SHAPES16&&SC.SHAPES16.includes(shape)){SC.paintCreature(g,shape,c0,c1,2,4);outline(g);if(flip)flipCanvas(g,CELL);return}
  g.translate(2,4);
  if(shape==='wisp'){const gr=g.createRadialGradient(8,8,1,8,8,7);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,c0);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,16,16);g.fillStyle='#140e0a';g.fillRect(6,7,1,1);g.fillRect(9,7,1,1);return}
  const rows=SC.PX[shape]||SC.PX.blob;g.setTransform(1,0,0,1,0,0);SC.paintPx(g,rows,{k:'#140e0a',c:c0,d:c1,e:'#ffe040',l:SC.shade(c0,60),w:'#ffffff',t:'#e8a030'},flip,2,4)})}
 structCell(s,c0,c1){return this.atlas.get('st'+s+c0+c1,g=>structSprite(g,s,c0,c1))}
 iconCell(it){const c=SC.itemColors(it);const icon=SC.ITEMS[it.b].icon;return this.atlas.get('ic'+icon+c.join(),g=>{g.save();g.translate(3,3);g.scale(14/32,14/32);SC.drawIcon(g,icon,c);g.restore()})}
 miscCell(k,a){return this.atlas.get('m'+k+(a||''),g=>{g.scale(K,K);const px=mkpx(g);
  if(k==='crate'||k==='barrel'||k==='wardrobe'){g.setTransform(1,0,0,1,0,0);interior(g,k,0,0);const d=g.getImageData(0,0,CELL,CELL);for(let i=0;i<d.data.length;i+=4)if(d.data[i]===0x6a&&d.data[i+1]===0x56&&d.data[i+2]===0x40)d.data[i+3]=0;g.putImageData(d,0,0);return}
  if(k==='chest'||k==='chesto'||k==='chests'){px('rgba(0,0,0,.25)',2,13,12,3);if(k==='chesto'){px('#140e0a',2,3,12,12);px('#6e3e1c',3,4,10,3);px('#2a160a',3,7,10,3);px('#8a5228',3,10,10,4);px('#e8c050',7,10,2,3)}
   else{const band=k==='chests'?'#9aa8b8':'#e8c050';px('#140e0a',2,4,12,11);px('#a86e34',3,5,10,4);px('#8a5228',3,9,10,5);px(band,3,8,10,1);px(band,7,5,2,9);px('#fff2a0',7,9,2,2)}}
  else if(k==='fire'){px('#5a3a1c',3,12,10,2);px('#3a2410',5,11,6,1);const f=a|0;px('#ff7020',5,6+f,6,6-f);px('#ffb040',6,8,4,4);px('#fff0a0',7,10,2,2)}
  else if(k==='ore'){const M=SC.METALS[a|0];px('rgba(0,0,0,.25)',2,13,12,3);g.fillStyle='#6a6670';g.beginPath();g.moveTo(1,15);g.lineTo(3,6);g.lineTo(9,3);g.lineTo(14,7);g.lineTo(15,15);g.fill();
   g.fillStyle='#4a4650';g.beginPath();g.moveTo(9,3);g.lineTo(14,7);g.lineTo(15,15);g.lineTo(10,15);g.fill();[[5,8],[9,7],[7,11],[11,11],[12,9]].forEach(p=>{px(M.col,p[0],p[1],2,2);px(M.hi,p[0],p[1])})}
  else if(k==='hole'){const M=SC.METALS[parseInt(a)|0]||{col:'#888',hi:'#ccc'};g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(8,10,6,3.5,0,0,7);g.fill();g.fillStyle='#0c0806';g.beginPath();g.ellipse(8,10,4,2.4,0,0,7);g.fill();[[2,9],[3,12],[6,13],[10,13],[13,11],[13,8],[4,7],[11,7]].forEach((p,i)=>{px(i%2?'#d8c8a8':M.hi,p[0],p[1]-1,2,1);px('#e8dcc0',p[0]+.5,p[1],1,1)});if(String(a).endsWith('c')){px(M.col,7,8,3,2);px('#fff',8,8,1,1)}}
  else if(k==='dig'){px('#fff8c0',7,7,2,2);px('#ffe070',8,5,1,6);px('#ffe070',5,8,6,1)}
  else if(k==='mark'){px('#140e0a',6,0,4,11);px('#140e0a',6,12,4,4);px(a||'#ffd040',7,1,2,9);px(a||'#ffd040',7,13,2,2)}})}
 // ---- frame ----
 begin(camX,camY,zoom){this.cx=camX;this.cy=camY;/* 0.26.1: shaders get the camera relative to a 4,096-tile origin, so float precision holds far out and in strata */this.ox=Math.floor(camX/65536)*65536;this.oy=Math.floor(camY/65536)*65536;this.zoom=zoom;this.n=0;this.lights=[]}
 addLight(x,y,rad,col,intensity,hard){this.lights.push([x-this.cx,y-this.cy,rad,col[0],col[1],col[2],intensity,hard||0])}
 end(opts){const gl=this.gl,w=this.w,h=this.h,z=this.zoom;
  // scene
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.sT.fb);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);
  gl.useProgram(this.scene.p);gl.uniform2f(this.scene.u.uS,z*2/w,z*2/h);gl.uniform2f(this.scene.u.uCam,this.cx-this.ox,this.cy-this.oy);gl.uniform1f(this.scene.u.uTime,opts.time);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.atlas.tex);gl.uniform1i(this.scene.u.uTex,0);if(this.scene.u.uBark){const gf=SC.Gfx?SC.Gfx.S():null;gl.uniform4f(this.scene.u.uBark,gf&&gf.glow===false?0:1,gf?gf.glowSpeed:1,gf?gf.glowBright:1,0)}if(this.scene.u.uBarkT){if(!this.barkT){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([90,62,40,255]));this.barkT=t;this.barkOk=false}
   if(!this.barkOk&&BARK.complete&&BARK.naturalWidth){gl.bindTexture(gl.TEXTURE_2D,this.barkT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,BARK);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);this.barkOk=true}
   gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.barkT);gl.uniform1i(this.scene.u.uBarkT,3);gl.uniform1f(this.scene.u.uBarkS,SC.T?SC.T('branch.bark'):2.5);gl.activeTexture(gl.TEXTURE0)}
  if(this.ground){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.ground);gl.uniform1i(this.scene.u.uGround,1);gl.uniform1f(this.scene.u.uGS,SC.T?SC.T('ground.scale'):8);const GD=SC.Ground;gl.uniform1f(this.scene.u.uCS,SC.T?SC.T('tree.scale'):3);gl.uniform1f(this.scene.u.uWS,SC.T?SC.T('water.scale'):6);gl.uniform1f(this.scene.u.uTT,SC.T?SC.T('tree.tint'):.55);gl.uniform3f(this.scene.u.uWat,GD&&GD.idx.water_shallow!=null?GD.idx.water_shallow:0,GD&&GD.idx.water_deep!=null?GD.idx.water_deep:0,GD&&GD.on()&&GD.waterOn()?1:0);gl.activeTexture(gl.TEXTURE0)}
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf,0,this.n*54);gl.drawArrays(gl.TRIANGLES,0,this.n*6);
  // lights
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.lT.fb);gl.viewport(0,0,this.lT.w,this.lT.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  if(opts.lights&&this.lights.length){const L=this.lights.slice(0,SC.T?SC.T('light.max'):400);const B=this.buf;let k=0;
   for(const l of L){const [x,y,r,cr,cg,cb,I,H]=l;const q=[[x-r,y-r,-1,-1],[x+r,y-r,1,-1],[x-r,y+r,-1,1],[x+r,y-r,1,-1],[x+r,y+r,1,1],[x-r,y+r,-1,1]];
    for(const v of q){B[k]=v[0];B[k+1]=v[1];B[k+2]=v[2];B[k+3]=v[3];B[k+4]=cr;B[k+5]=cg;B[k+6]=cb;B[k+7]=I;B[k+8]=H||0;k+=9}}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(this.light.p);gl.uniform2f(this.light.u.uS,z*2/w,z*2/h);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,B,0,k);gl.drawArrays(gl.TRIANGLES,0,k/9);gl.disable(gl.BLEND)}
  // fog
  gl.bindTexture(gl.TEXTURE_2D,this.fogTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,opts.fog.w,opts.fog.h,0,gl.RED,gl.UNSIGNED_BYTE,opts.fog.data);
  // composite
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(this.comp.p);const u=this.comp.u;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.sT.t);gl.uniform1i(u.uScene,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.lT.t);gl.uniform1i(u.uLight,1);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.fogTex);gl.uniform1i(u.uFog,2);
  gl.uniform3f(u.uAmb,opts.amb[0],opts.amb[1],opts.amb[2]);gl.uniform2f(u.uCam,this.cx-this.ox,this.cy-this.oy);gl.uniform2f(u.uView,w/z,h/z);
  gl.uniform2f(u.uFogO,opts.fog.x0-this.ox/16,opts.fog.y0-this.oy/16);gl.uniform2f(u.uFogS,opts.fog.w,opts.fog.h);gl.uniform1f(u.uFogOn,opts.fogOn?1:0);gl.uniform1f(u.uLightOn,opts.lights?1:0);gl.uniform1f(u.uLG,opts.lightGain||1.8);{const bp=opts.blurPx||0,dp=opts.dpr||1;gl.uniform3f(u.uBlur,bp*dp/w,bp*dp/h,opts.blurIn||.57);gl.uniform2f(u.uVig,opts.vigStr||0,opts.vigIn||.5)}gl.uniform1f(u.uTime,opts.time);const mi=opts.mist||{c:[0,0,0],a:0,s:1,v:0};gl.uniform4f(u.uMist,mi.c[0],mi.c[1],mi.c[2],mi.a);gl.uniform2f(u.uMistP,mi.s,mi.v);
  gl.bindVertexArray(this.emptyVao);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}
};
})();
