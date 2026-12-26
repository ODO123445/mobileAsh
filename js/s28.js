// mAsh 0.28.0 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// Sky (Ash v0.28.0, Build roadmap 22 Dec 2026). Ash shows a skybox and horizon only in rare glimpses, with distant
// Branches descending from above and rising from below. mAsh looks straight down, so its glimpses come where you are
// high and in the open: standing on a Branch out of the canopy, a band of sky fades in along the top and bottom
// edges of the view, coloured by the time of day and the season (and grey-red in Ragnarök), with distant Branches
// in silhouette, some hanging from above and some rising from below. Not in mAsh: the look-only downward curve of
// distant terrain (a 2D top-down view has no horizon to bend). Settings → Tuning → Sky glimpses.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;
const cv=document.createElement('canvas');cv.id='sky28';const gl=document.getElementById('gl');if(!gl)return;gl.after(cv);const g=cv.getContext('2d');
let W=0,H=0,a=0;const rs=()=>{W=cv.width=Math.round(innerWidth/2);H=cv.height=Math.round(innerHeight/2)};rs();addEventListener('resize',rs);
const lerp=(x,y,t)=>x+(y-x)*t;const mix=(c1,c2,t)=>c1.map((v,i)=>Math.round(lerp(v,c2[i],t)));
function skyCols(){const d=SC.game&&SC.game.dayK?SC.game.dayK():1;const w=SC.W26?SC.W26.winter():.5;const rag=SC.W26?SC.W26.ragnarok():0;
 let top=mix([16,20,44],[96,150,210],d),low=mix([40,30,50],[220,190,150],d);top=mix(top,[150,160,175],w*.35);if(rag>0){top=mix(top,[90,60,60],rag*.6);low=mix(low,[150,70,50],rag*.5)}return [top,low]}
function branches(seed){const R=SC.rng(SC.hseed(seed,'sky'));const out=[];for(let i=0;i<7;i++)out.push({x:R(),w:.012+R()*.03,up:R()<.5,len:.3+R()*.5,bend:(R()-.5)*.25});return out}
let BR=null,BRs=null;
setInterval(()=>{const g0=G();let want=0;try{if(g0&&g0.inGame&&g0.world&&!g0.inside&&!(SC.D26&&SC.D26.under())&&(!SC.T||SC.T('sky.on'))){const m=g0.me;const onB=g0.world.tile(m.x,m.y)===SC.TK.PATH;const cover=SC.Canopy?SC.Canopy.layersAt(m.x,m.y):0;want=onB&&cover<1?1:0}}catch(e){}
 a+=(want-a)*.08;if(a<.01){cv.style.opacity=0;return}cv.style.opacity=(a*.55).toFixed(3);draw(g0)},80);
function draw(g0){const seed=g0.world.seed;if(BRs!==seed){BR=branches(seed);BRs=seed}const [top,low]=skyCols();g.clearRect(0,0,W,H);
 for(const [y0,y1,flip] of [[0,H*.22,0],[H*.78,H,1]]){const gr=g.createLinearGradient(0,flip?y1:y0,0,flip?y0:y1);gr.addColorStop(0,`rgba(${top},1)`);gr.addColorStop(.6,`rgba(${low},.6)`);gr.addColorStop(1,`rgba(${low},0)`);g.fillStyle=gr;g.fillRect(0,y0,W,y1-y0)}
 g.fillStyle='rgba(20,14,10,.75)';const t=performance.now()/9000;
 for(const b of BR){const x=b.x*W+Math.sin(t+b.x*9)*4;const w=b.w*W;const L=b.len*H*.22;g.beginPath();if(b.up){g.moveTo(x-w,H);g.quadraticCurveTo(x+b.bend*W,H-L*.6,x,H-L);g.quadraticCurveTo(x+b.bend*W+w*.3,H-L*.6,x+w,H)}else{g.moveTo(x-w,0);g.quadraticCurveTo(x+b.bend*W,L*.6,x,L);g.quadraticCurveTo(x+b.bend*W+w*.3,L*.6,x+w,0)}g.fill()}}
})();
