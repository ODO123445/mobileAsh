// mAsh 0.23.2 — spell effects from the 2D Mega Pack (Fireball, Explosion) and Gem Pack shines, drawn on the overlay:
// a Bolt flies from you to its target (fire as painted, other realms tinted to their colour), a Nova bursts round you,
// healing and rare finds sparkle. Settings → Graphics → Spell effects turns them off.
(function(){
'use strict';
const SC=globalThis.SC;
const IMG={};for(const n of ['fireball','explosion'])if(typeof Image!=='undefined'){const im=new Image();im.src='img/fx/'+n+'.png?v=0.23.2';IMG[n]=im}
if(typeof Image!=='undefined'){const im=new Image();im.src='img/fx/shine.webp?v=0.23.2';IMG.shine=im}
const FB=[[1,0,15,23],[17,0,15,23]],EX=[[0,0,4,16],[8,0,9,16],[20,0,12,16],[35,0,15,16]];
const L=[];const now=()=>performance.now();
const on=()=>{const S=SC.UI&&SC.UI.S;return !(S&&S.feat&&S.feat.fx23===false)};
const tints=new Map();
function tinted(name,col){const I=IMG[name];if(!I||!I.complete||!I.naturalWidth)return null;if(!col)return I;const k=name+col;let c=tints.get(k);if(c)return c;
 c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const g=c.getContext('2d');g.drawImage(I,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.65;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);tints.set(k,c);return c}
const colOf=el=>el>=0&&SC.ELCOL?SC.ELCOL[el]:null;
const FX=SC.FX23={
 bolt(x0,y0,x1,y1,el){if(on())L.push({k:'bolt',x0,y0,x1,y1,col:el===3?null:colOf(el),t:now(),d:Math.max(160,Math.hypot(x1-x0,y1-y0)*45)})},
 nova(x,y,el){if(on())L.push({k:'nova',x,y,col:el===3?null:colOf(el),t:now(),d:420})},
 shine(x,y){if(on())L.push({k:'shine',x,y,t:now(),d:640})},
 draw(oc,S,zoom){if(!L.length)return;const t=now();oc.save();oc.imageSmoothingEnabled=false;
  for(let i=L.length-1;i>=0;i--){const e=L[i];const p=(t-e.t)/e.d;if(p>=1){L.splice(i,1);continue}
   if(e.k==='bolt'){const I=tinted('fireball',e.col);if(!I)continue;const x=e.x0+(e.x1-e.x0)*p,y=e.y0+(e.y1-e.y0)*p;const [sx,sy]=S(x+.5,y+.5);const f=FB[Math.floor(t/90)%2];
    const ang=Math.atan2(e.y1-e.y0,e.x1-e.x0)-Math.PI/2;const s=zoom*.9;oc.translate(sx,sy);oc.rotate(ang);oc.globalAlpha=Math.min(1,(1-p)*3);oc.drawImage(I,f[0],f[1],f[2],f[3],-f[2]*s/2,-f[3]*s*.7,f[2]*s,f[3]*s);oc.setTransform(1,0,0,1,0,0)}
   else if(e.k==='nova'){const I=tinted('explosion',e.col);if(!I)continue;const f=EX[Math.min(3,Math.floor(p*4))];const [sx,sy]=S(e.x+.5,e.y+.5);const R=zoom*16*(1+2.2*p);
    oc.globalAlpha=1-p*.8;for(let k=0;k<8;k++){const a=k*Math.PI/4+p;oc.drawImage(I,f[0],f[1],f[2],f[3],sx+Math.cos(a)*R*.9-f[2]*zoom*.6,sy+Math.sin(a)*R*.6-f[3]*zoom*.6,f[2]*zoom*1.2,f[3]*zoom*1.2)}}
   else if(e.k==='shine'){const I=IMG.shine;if(!I||!I.complete)continue;const fr=Math.min(15,Math.floor(p*16));const [sx,sy]=S(e.x+.5,e.y);const s=zoom*20;oc.globalAlpha=1;oc.globalCompositeOperation='lighter';
    oc.drawImage(I,(fr%4)*64,Math.floor(fr/4)*64,64,64,sx-s/2,sy-s/2,s,s);oc.globalCompositeOperation='source-over'}
   oc.globalAlpha=1}
  oc.restore()}};
})();
