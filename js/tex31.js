// mAsh 0.30.21 — texture variations on item icons (asked 31 Dec 2026): two items that share an icon shape (every fungus is
// a mushroom, every herb a leaf) get a seeded surface pattern from their own name, drawn only over the icon's own pixels,
// so a Waxcap, a Fly agaric and a Puffball read apart at a glance. Fungi get spots, gills, rings, scales or a velvet sheen;
// herbs and flowers veins or speckles; minerals and fossils strata or flecks; fauna parts stripes or barring; spoiled or
// cultured food a mould bloom or a culture sheen.
(function(){
'use strict';
const SC=globalThis.SC;
const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0};
const rnd=seed=>{let s=seed||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}};
const FUNG=/cap|mushroom|fung|spore|mould|bolete|puffball|agaric|morel|chanterelle|bracket|champignon|waxcap|truffle|ink|shelf|stinkhorn|jelly/i;
const PATS={
 spots:(g,r,col)=>{g.fillStyle=col;const n=4+Math.floor(r()*6);for(let i=0;i<n;i++){g.beginPath();g.arc(6+r()*20,4+r()*14,.8+r()*1.8,0,7);g.fill()}},
 gills:(g,r,col)=>{g.strokeStyle=col;g.lineWidth=.7;const n=5+Math.floor(r()*5);for(let i=0;i<n;i++){const x=6+i*(20/n);g.beginPath();g.moveTo(16,6+r()*3);g.lineTo(x,18+r()*3);g.stroke()}},
 rings:(g,r,col)=>{g.strokeStyle=col;g.lineWidth=.8;for(let k=1;k<4;k++){g.beginPath();g.ellipse(16,10+r()*3,4*k,1.6*k,0,0,7);g.stroke()}},
 scales:(g,r,col)=>{g.fillStyle=col;for(let y=4;y<20;y+=4)for(let x=4+(y%8?2:0);x<28;x+=5){g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+2);g.lineTo(x-2,y+2);g.closePath();g.fill()}},
 velvet:(g,r,col)=>{const gr=g.createLinearGradient(0,0,32,32);gr.addColorStop(0,col);gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,col);g.fillStyle=gr;g.fillRect(0,0,32,32)},
 veins:(g,r,col)=>{g.strokeStyle=col;g.lineWidth=.6;g.beginPath();g.moveTo(16,28);g.lineTo(16,5);for(let y=10;y<26;y+=4){const s=r()*4;g.moveTo(16,y);g.lineTo(9-s,y-4);g.moveTo(16,y);g.lineTo(23+s,y-4)}g.stroke()},
 speckle:(g,r,col)=>{g.fillStyle=col;for(let i=0;i<26;i++)g.fillRect(3+r()*26,3+r()*26,.9,.9)},
 strata:(g,r,col)=>{g.strokeStyle=col;g.lineWidth=.9;for(let y=6;y<30;y+=3+r()*3){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(10,y-2+r()*4,22,y-2+r()*4,32,y+r()*2-1);g.stroke()}},
 flecks:(g,r,col)=>{g.fillStyle=col;for(let i=0;i<10;i++){g.save();g.translate(4+r()*24,4+r()*24);g.rotate(r()*3);g.fillRect(-1.5,-.4,3,.8);g.restore()}},
 stripes:(g,r,col)=>{g.strokeStyle=col;g.lineWidth=1.2;const a=r()*3;for(let i=-32;i<64;i+=4+r()*2){g.beginPath();g.moveTo(i,0);g.lineTo(i+Math.cos(a)*32,32);g.stroke()}},
 bars:(g,r,col)=>{g.fillStyle=col;for(let y=3;y<30;y+=5)g.fillRect(0,y,32,1.4)},
 bloom:(g,r,col)=>{g.fillStyle=col;for(let i=0;i<5;i++){const x=6+r()*20,y=6+r()*20;for(let j=0;j<8;j++){g.beginPath();g.arc(x+(r()-.5)*5,y+(r()-.5)*5,.6+r()*1.2,0,7);g.fill()}}}};
const FAM={fungus:['spots','gills','rings','scales','velvet'],plant:['veins','speckle','veins','speckle'],mineral:['strata','flecks','speckle'],fauna:['stripes','bars','speckle','scales']};
const tone=(r,light)=>light?`rgba(255,245,225,${.38+r()*.25})`:`rgba(20,12,6,${.32+r()*.25})`;
SC.iconTex=function(it){if(!it)return null;const B=SC.ITEMS[it.b];if(!B)return null;
 let fam=null;const nm=B.name||'';
 if(it.sp||it.fu==='poison')return {k:'bloom'+(it.sp?'s':'p'),draw:g=>{g.save();g.globalCompositeOperation='source-atop';PATS.bloom(g,rnd(h(nm)),it.sp?'rgba(120,170,200,.75)':'rgba(140,200,90,.7)');g.restore()}};
 if(it.fu==='cult')return {k:'cult',draw:g=>{g.save();g.globalCompositeOperation='source-atop';PATS.velvet(g,rnd(h(nm)),'rgba(255,230,140,.45)');g.restore()}};
 if(B.cat==='flora')fam=FUNG.test(nm)?'fungus':'plant';else if(B.cat==='mineral'||B.cat==='fossil'||/^fos\./.test(it.b))fam='mineral';else if(B.cat==='fauna')fam='fauna';
 if(!fam)return null;const seed=h(it.b+'|'+nm);const r=rnd(seed);const list=FAM[fam];const pat=list[Math.floor(r()*list.length)];const light=r()<.5;const col=tone(r,light);
 return {k:pat+(light?'l':'d')+seed%997,draw:g=>{g.save();g.globalCompositeOperation='source-atop';PATS[pat](g,rnd(seed^0x9e3779b9),col);g.restore()}}};
// painted icons (gicons / iconimg paths) bypass icons.js; keep flora, fauna and minerals on the procedural path when they have a texture
const wrap=()=>{const o=SC.imgIconKey;if(!o||o._tex)return false;SC.imgIconKey=function(it){const B=SC.ITEMS[it.b];if(B&&/^(flora|fauna|mineral)$/.test(B.cat)&&SC.iconTex(it))return null;return o.apply(this,arguments)};SC.imgIconKey._tex=1;return true};
if(!wrap())setTimeout(wrap,0);setTimeout(()=>{wrap();try{SC.iconCacheClear&&SC.iconCacheClear();SC.UI&&SC.UI.refresh&&SC.UI.refresh()}catch(e){}},1200);
})();
