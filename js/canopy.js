// mAsh — the canopy as sunlight (0.21.12, replacing the 0.21.3 shadow layers).
// The world sits under Yggdrasil's canopy, so the ground is dim by day (ambient light is lowered in main.js), and
// direct sun reaches it only through gaps: one seeded layer of sunlit patches, alone or in small groups.
// The patches are drawn as lights in the WebGL lighting pass, so there's no extra full-screen layer to paint.
// They hold still, then step every 15 s; from sunrise to sundown they drift west to east, at most 5 tiles, and reset
// at sundown. They follow the host's clock and the world seed, so everyone sees the same patches at the same hour.
// All numbers are in Settings → Tuning → Canopy and sun.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;const T=k=>SC.T(k);
const C=SC.Canopy={};
// how crowded the canopy is here: thick just outside the Trunk, thinning outward; forests add one. No canopy in the Trunk or a Void.
C.layersAt=function(x,y){const g=G();if(!g.world)return 0;if(SC.inTrunk&&SC.inTrunk(x,y))return 0;const t=g.world.tile(x,y);if(t===SC.TK.VOID)return 0;
 const ring=SC.ringAt?SC.ringAt(x,y):6;let n=ring<=6?4:ring<=9?3:2;const B=SC.BIOMES[g.world.biome(x,y)];if(n<4&&B&&B.tree&&B.tree!=='dead'&&B.tree!=='charred')n++;return n};
// gaps are rarer where the canopy is thicker
const GAPK=[0,1.3,1.15,1,.75];
const cells=new Map();
// a cell's gap: up to sun.group patches, offsets in tiles from the cell's corner (seeded, so the same for everyone)
function cellPatches(seed,cx,cy,cs){const key=cx+','+cy+','+cs;let P=cells.get(key);if(P)return P;P=[];
 const R=SC.rng(SC.hseed(seed,'sungap',cx,cy));const g=G();const th=C.layersAt(Math.floor((cx+.5)*cs),Math.floor((cy+.5)*cs));
 if(th>0&&R()<T('sun.density')*GAPK[th]){const n=1+Math.floor(R()*T('sun.group'));const gx=R()*cs,gy=R()*cs;const rmin=T('sun.rmin'),rmax=T('sun.rmax');
  for(let i=0;i<n;i++){const r=i===0?rmin+R()*(rmax-rmin):rmin+R()*(rmax-rmin)*.6;const a=R()*Math.PI*2,d=i===0?0:(rmin+R()*rmax*.9);P.push([gx+Math.cos(a)*d,gy+Math.sin(a)*d,r,.75+R()*.35])}}
 cells.set(key,P);if(cells.size>6000)cells.clear();return P}
C.clear=()=>cells.clear();if(SC.Tune)SC.Tune.onChange(k=>{if(!k||/^sun\./.test(k))cells.clear()});
// where the patches sit now: a step every sun.step seconds of the day, west to east across sun.travel tiles
C.offset=function(){const ph=SC.game.dayPhase?SC.game.dayPhase():.5;if(!(ph>=.25&&ph<.75))return 0;const dayLen=T('day.len');const stepPh=T('sun.step')/dayLen;
 const q=Math.floor((ph-.25)/stepPh)*stepPh;return Math.min(1,q/.5)*T('sun.travel')-T('sun.travel')/2};
// called by the world draw, before the lighting pass
C.sunLights=function(R,x0,y0,x1,y1,dayK){const g=G();if(!g||!g.world||g.inside||SC.UI.S.feat.canopy===false||!SC.UI.S.feat.lights)return 0;
 const ph=SC.game.dayPhase?SC.game.dayPhase():.5;if(!(ph>=.22&&ph<.78))return 0;
 // patches fade in after sunrise and out before sundown
 const edge=Math.min(1,Math.min(ph-.22,.78-ph)/.05);const I=T('sun.int')*edge*Math.max(.2,dayK);if(I<=.01)return 0;
 const cs=T('sun.cell'),ox=C.offset(),seed=g.world.seed|0,warm=T('sun.warm');const col=[1,1-.12*warm*2,1-.35*warm*2].map(v=>Math.max(.3,v));
 const cx0=Math.floor((x0-ox)/cs)-1,cx1=Math.floor((x1-ox)/cs)+1,cy0=Math.floor(y0/cs)-1,cy1=Math.floor(y1/cs)+1;let n=0;const max=T('sun.max');
 for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){for(const p of cellPatches(seed,cx,cy,cs)){if(n>=max)return n;const wx=cx*cs+p[0]+ox,wy=cy*cs+p[1];
  if(wx<x0-4||wx>x1+4||wy<y0-4||wy>y1+4)continue;R.addLight(wx*16,wy*16,p[2]*16,col,I*p[3],T('sun.sharp'));n++}}
 return n};
// the old shadow canvas is gone; keep the call harmless
C.draw=function(){const cv=document.getElementById('canopy');if(cv&&cv.style.display!=='none')cv.style.display='none'};
})();
