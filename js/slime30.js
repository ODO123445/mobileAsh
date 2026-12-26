// mAsh 0.30.4 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// Slime-mould alert trails, the new design (slime-trails pack, 26 Dec 2026). When an event touches a part of the HUD,
// a painted Physarum trail grows toward it: a quick fade-in of the trail's first half, a crossfade to its last half,
// a hold, then it dries away, with a faint lime glow round the screen's edges while it lives. Six trails, each drawn
// for a 1920 × 1080 screen and stretched to fit; the trail whose end lies nearest the touched element is played.
// Performance: the pack's twelve full-screen PNGs (2.5 MB) are cropped to each trail's bounds and saved as WebP
// (106 KB in all), and the edge glow is CSS instead of being baked into every image. Settings → Tuning → Slime trails
// (0 brings back the drawn strands).
(function(){
'use strict';
const SC=globalThis.SC;const H=SC.HUD22;
const BOX={1:[569,91,1027,145],2:[562,160,1030,249],3:[195,352,455,686],4:[219,360,610,635],5:[79,349,157,155],6:[328,18,166,168]};
const TIME={tin:250,tx:700,th:600,tout:900};
const on=()=>!SC.T||SC.T('ui.slime')!==0;
let layer=null,glow=null;
function ensure(){if(layer)return layer;layer=document.createElement('div');layer.id='slime30';glow=document.createElement('div');glow.className='s30glow';layer.appendChild(glow);document.body.appendChild(layer);
 for(const n in BOX)for(const t of 'ab'){const i=new Image();i.src=`img/slime/t${n}${t}.webp?v=0.30.4`}return layer}
const fade=(el,to,ms)=>el.animate([{opacity:getComputedStyle(el).opacity},{opacity:to}],{duration:ms,fill:'forwards',easing:'ease-in-out'}).finished;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const playing=new Set();let live=0;
// 0.30.11: trails keep their painted shape (scaled by the screen's height) and hug one side of the screen:
// Conditions, the player panel (vitals and its Character/Bag/Inventory links) and Health grow from the left edge;
// every other part of the HUD gets the trail mirrored and grown from the right edge (asked 26 Dec 2026)
const LEFT=new Set(['hudConds','orbHp','hudVitals','hudLinks22','hvSub22','hudSta','hudParty']);
const isLeft=el=>{for(let e=el;e&&e!==document.body;e=e.parentElement)if(LEFT.has(e.id))return true;return false};
async function play(n,side){side=side||'L';const key=n+side;if(playing.has(key))return;playing.add(key);ensure();const [x,y,w,h]=BOX[n];const k=innerHeight/1080;
 const mk=t=>{const i=document.createElement('img');i.src=`img/slime/t${n}${t}.webp?v=0.30.4`;i.alt='';Object.assign(i.style,{top:y*k+'px',width:w*k+'px',height:h*k+'px'});if(side==='R'){i.style.left='auto';i.style.right=x*k+'px';i.style.transform='scaleX(-1)'}else i.style.left=x*k+'px';layer.appendChild(i);return i};
 const a=mk('a'),b=mk('b');live++;fade(glow,1,TIME.tin);
 try{await Promise.all([a.decode().catch(()=>{}),b.decode().catch(()=>{})]);await fade(a,1,TIME.tin);await Promise.all([fade(a,0,TIME.tx),fade(b,1,TIME.tx)]);await wait(TIME.th);live--;if(!live)fade(glow,0,TIME.tout);await fade(b,0,TIME.tout)}
 finally{a.remove();b.remove();playing.delete(key)}}
// the trail whose painted end lies nearest an element on screen
function trailFor(el,side){const q=el.getBoundingClientRect();if(!q.width)return null;const k=innerHeight/1080,mx=q.left+q.width/2;const cx=(side==='R'?innerWidth-mx:mx)/k,cy=(q.top+q.height/2)/k;let best=null,bd=1e18;
 for(const n in BOX){const [x,y,w,h]=BOX[n];const dx=Math.max(x-cx,0,cx-(x+w)),dy=Math.max(y-cy,0,cy-(y+h));const d=dx*dx+dy*dy;if(d<bd){bd=d;best=+n}}return best}
SC.Slime30={play,trailFor,isLeft};
// take over the HUD's mould: when an event grows strands, play the trails toward what it touches instead
if(H&&H.mould){const om=H.mould;H.mould=function(grow){if(!on()){document.body.classList.remove('s30on');return om.apply(this,arguments)}document.body.classList.add('s30on');
 if(grow){try{const L=(H.events?H.events():null)||[];const ids=new Set();const ev=document.getElementById('hudEvents');
  const last=L.length?L[L.length-1]:null;for(const id of (last&&last.tg)||[])ids.add(id);
  if(!ids.size&&ev)ids.add('hudEvents');const ns=new Map();for(const id of ids){const t=document.getElementById(id);if(t&&!t.classList.contains('off')){const sd=isLeft(t)?'L':'R';const n=trailFor(t,sd);if(n)ns.set(n+sd,[n,sd])}}
  [...ns.values()].slice(0,2).forEach(([n,sd])=>play(n,sd))}catch(e){console.error(e)}}
 return om.apply(this,arguments)}}
})();
