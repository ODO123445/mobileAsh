// mAsh — dragons (0.12). They take up 2×2 tiles and fly the way the `fly` console command lets you:
// rock, water, walls and thickets don't stop them. They keep to the Trunk's clearing and to safe ground
// like any aggressive creature. Rare, from ring 5 outward, and they can't be tamed.
(function(){
'use strict';
const SC=globalThis.SC;
const D=(n,c,els)=>({n,s:'dragon',c,hp:70,atk:14,spd:520,r:-2,size:2,fly:1,dragon:1,els,ds:[[14,'Elder'],[16,'Ancient']]});
const LIST=[D('Frost Dragon',['#bfe4ff','#4a7ab0'],[4,2]),D('Fire Dragon',['#e8502a','#6a1a0a'],[5]),D('Storm Dragon',['#d8c870','#4a4a70'],[8,1]),
 D('Nidhogg-spawn',['#6a8a3a','#2a3a1a'],[6,7,0]),D('Stone Dragon',['#8a8078','#4a443e'],[3,9])];
SC.DRAGONS=LIST.map(d=>{SC.MONSTERS.push(d);return SC.MONSTERS.length-1});
SC.isDragon=def=>{const d=def>=0&&def<1000?SC.MONSTERS[def]:null;return !!(d&&d.dragon)};
SC.monSize=def=>{const d=def>=0&&def<1000?SC.MONSTERS[def]:null;return d&&d.size||1};
SC.DRAGON_RING=8;   /* rings are Ash's golden sizes: at r0 = 250 ring 8 begins about 4,500 tiles out */
SC.DRAGON_CHANCE=.035;
// the dragon for a biome's element; deterministic per spawn point
SC.dragonFor=function(bi){const el=SC.BIOMES[bi]&&SC.BIOMES[bi].el;for(const i of SC.DRAGONS)if(SC.MONSTERS[i].els.includes(el))return i;return SC.DRAGONS[SC.DRAGONS.length-1]};
SC.dragonRoll=function(seed,key,x,y,bi){if(SC.ringAt(x,y)<SC.DRAGON_RING)return -1;const R=SC.rng(SC.hseed(seed,'dragon',key));return R()<SC.DRAGON_CHANCE?SC.dragonFor(bi):-1};
// footprint: (x,y) is the top-left of the 2×2
SC.covers=(m,x,y,mx,my)=>{const n=SC.monSize(m.def);return x>=mx&&x<mx+n&&y>=my&&y<my+n};
// Manhattan distance from a tile to the nearest tile of a creature's footprint
SC.footDist=(mx,my,n,x,y)=>{const dx=x<mx?mx-x:x>mx+n-1?x-(mx+n-1):0,dy=y<my?my-y:y>my+n-1?y-(my+n-1):0;return dx+dy};
// a 32×32 pixel dragon: body, two wing frames (f 0/1), horns, tail; faces right (flip for left)
SC.paintDragon=function(g,c0,c1,f){const P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w||1,h||1)};const L=SC.shade(c0,50),K='#140e0a',E='#ffe040';
 // shadow on the ground, well below: it flies
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(16,29,10,2.5,0,0,Math.PI*2);g.fill();
 // wings (behind the body)
 const wy=f?4:9;g.fillStyle=c1;g.beginPath();g.moveTo(11,15);g.lineTo(3,wy);g.lineTo(6,wy+5);g.lineTo(2,wy+8);g.lineTo(9,18);g.closePath();g.fill();
 g.beginPath();g.moveTo(18,14);g.lineTo(27,wy-1);g.lineTo(24,wy+5);g.lineTo(29,wy+7);g.lineTo(20,18);g.closePath();g.fill();
 g.strokeStyle=SC.shade(c1,-30);g.lineWidth=1;g.beginPath();g.moveTo(11,15);g.lineTo(3,wy);g.moveTo(18,14);g.lineTo(27,wy-1);g.stroke();
 // tail
 P(c0,3,19,4,2);P(c0,1,17,3,2);P(c1,0,15,2,2);P(K,0,14,1,1);
 // body
 P(K,6,15,15,8);P(c0,7,16,13,6);P(L,8,16,10,2);P(c1,8,21,11,1);
 // legs
 P(K,8,22,3,4);P(c1,9,22,1,3);P(K,16,22,3,4);P(c1,17,22,1,3);
 // neck and head
 P(K,19,11,4,7);P(c0,20,12,2,6);P(K,21,8,9,6);P(c0,22,9,7,4);P(L,22,9,5,1);P(c1,27,12,2,1);
 P(E,25,10,1,1);P(K,23,6,1,2);P(K,26,6,1,2);P(L,23,7,1,1);P(L,26,7,1,1);
 P('#ffffff',29,12,1,1)};
})();
// portraits (target frame, compendium): the dragon painted large on a dark disc
(function(){const SC=globalThis.SC;const cache={};const wrap=()=>{const pu=SC.portraitURL;if(!pu||pu._dr)return;
 SC.portraitURL=function(s,c0,c1,S){if(s!=='dragon')return pu.apply(this,arguments);S=S||112;const k=c0+c1+S;if(cache[k])return cache[k];
  if(typeof document==='undefined')return '';const cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const gr=g.createRadialGradient(S/2,S/2,S*.1,S/2,S/2,S*.5);gr.addColorStop(0,'#2a2018');gr.addColorStop(1,'#0c0806');g.fillStyle=gr;g.beginPath();g.arc(S/2,S/2,S/2,0,Math.PI*2);g.fill();
  const t=document.createElement('canvas');t.width=t.height=32;SC.paintDragon(t.getContext('2d'),c0,c1,1);g.drawImage(t,S*.04,S*.02,S*.92,S*.92);return cache[k]=cv.toDataURL()};SC.portraitURL._dr=1};
 wrap();if(typeof addEventListener!=='undefined')addEventListener('load',wrap)})();
