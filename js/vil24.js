// mAsh 0.24.1 — simple seeded villages as placeholders (MedievalVillage 2.5D Starter, downscaled to the world's pixel size):
// a well in a plaza, cottages, a barn, a coop or a market stall round it, and barrels, carts, hay and trees between.
// The ground and the solid footprints come from world generation (ashgen villageTile); this draws the buildings standing up,
// sorted by row with everyone else, half see-through while someone stands behind them. Settings → Graphics → Villages.
(function(){
'use strict';
const SC=globalThis.SC;
const M={"cottage_clay":{"x":0,"y":3,"w":55,"h":63,"fp":[4,3]},"cottage_slate":{"x":56,"y":3,"w":55,"h":63,"fp":[4,3]},"cottage_thatch":{"x":112,"y":0,"w":54,"h":66,"fp":[4,3]},"barn":{"x":167,"y":3,"w":35,"h":63,"fp":[3,3]},"coop":{"x":203,"y":32,"w":15,"h":34,"fp":[2,2]},"stall":{"x":219,"y":38,"w":19,"h":28,"fp":[2,1]},"well":{"x":239,"y":41,"w":18,"h":25,"fp":[1,1]},"tree_apple":{"x":258,"y":32,"w":28,"h":34,"fp":[1,1]},"tree_oak":{"x":287,"y":22,"w":38,"h":44,"fp":[1,1]},"barrel":{"x":326,"y":56,"w":6,"h":10,"fp":[1,1]},"basket_apples":{"x":333,"y":60,"w":5,"h":6,"fp":[1,1]},"basket_cabbages":{"x":339,"y":60,"w":5,"h":6,"fp":[1,1]},"bench":{"x":345,"y":58,"w":14,"h":8,"fp":[1,1]},"bucket":{"x":360,"y":62,"w":3,"h":4,"fp":[1,1]},"chopping_block":{"x":364,"y":54,"w":11,"h":12,"fp":[1,1]},"crate":{"x":376,"y":54,"w":9,"h":12,"fp":[1,1]},"firewood_stack":{"x":386,"y":59,"w":5,"h":7,"fp":[1,1]},"hand_cart_loaded":{"x":392,"y":42,"w":13,"h":24,"fp":[1,1]},"hay_bale":{"x":406,"y":58,"w":9,"h":8,"fp":[1,1]},"hay_bales_stack":{"x":416,"y":55,"w":14,"h":11,"fp":[1,1]},"lamp_post":{"x":431,"y":47,"w":7,"h":19,"fp":[1,1]},"leaning_tools":{"x":439,"y":52,"w":9,"h":14,"fp":[1,1]},"notice_board":{"x":449,"y":49,"w":15,"h":17,"fp":[1,1]},"sack_pile":{"x":465,"y":56,"w":12,"h":10,"fp":[1,1]},"scarecrow":{"x":478,"y":50,"w":13,"h":16,"fp":[1,1]},"signpost":{"x":492,"y":50,"w":13,"h":16,"fp":[1,1]},"water_trough":{"x":506,"y":57,"w":14,"h":9,"fp":[1,1]},"fence_rail":{"x":521,"y":57,"w":17,"h":9,"fp":[1,1]},"fence_gate":{"x":539,"y":56,"w":17,"h":10,"fp":[1,1]}};
const V=SC.Village={ok:false,img:null,q:[],who:[]};
if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{V.img=im;V.ok=true};im.src='img/village/village.png?v=0.24.1'}
V.on=()=>{const S=SC.UI&&SC.UI.S;return V.ok&&!(S&&S.feat&&S.feat.village===false)};
function uv(A,o){const s=A.size,e=.02;return [(o.x+e)/s,(A.vilY+o.y+e)/s,(o.x+o.w-e)/s,(A.vilY+o.y+o.h-e)/s]}
V.M=M;V.uv=uv;
V.begin=function(R,x0,y0,x1,y1){V.q.length=0;const A=R.atlas;if(V.up!==A){const gl=A.gl;gl.bindTexture(gl.TEXTURE_2D,A.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,A.vilY,gl.RGBA,gl.UNSIGNED_BYTE,V.img);V.up=A}
 const W=SC.G.world;const gen=W&&W.gen;if(!gen||!gen.villagesIn)return;const L=gen.villagesIn(x0,y0,x1,y1);
 const w=V.who;w.length=0;const G=SC.G;if(G.me)w.push(G.me.rx,G.me.ry);if(G.prender)for(const e of G.prender.values())w.push(e.rx,e.ry);
 for(const v of L){for(const b of v.bl){const o=M[b.kind];if(!o)continue;const cx=(b.x0+b.w/2)*16,by=(b.y0+b.d)*16;const s=Math.max(b.w*16/o.w,.9);
   V.q.push([o,cx-o.w*s/2,by-o.h*s+2,o.w*s,o.h*s,b.y0+b.d-.01])}
  {const o=M.well;V.q.push([o,v.cx*16+8-o.w/2,v.cy*16+15-o.h,o.w,o.h,v.cy+.99])}
  for(const p of v.pr){const o=M[p.kind];if(!o)continue;V.q.push([o,p.x*16+8-o.w/2,p.y*16+15-o.h,o.w,o.h,p.y+.99])}}};
V.push=function(R,ents){const A=R.atlas,W=V.who,fade=SC.T?SC.T('nat.fade'):.5;
 for(const q of V.q){const o=q[0],x0=q[1]/16,y0=q[2]/16,x1=(q[1]+q[3])/16,row=q[5];let a=1;
  if(fade>0&&q[3]>20)for(let i=0;i<W.length;i+=2){const px=W[i]+.5,py=W[i+1];if(py<row&&py>y0-.6&&px>x0+.15&&px<x1-.15){a=1-fade;break}}
  ents.push({y:row,f:()=>{R.alpha=a;R.quadUV(uv(A,o),q[1],q[2],q[3],q[4],1,1,1,0,false,0);R.alpha=1}})}};
// buildings and the well are solid
{const wrap=()=>{const W=SC.World&&SC.World.prototype;if(!W||W.solid._vil)return;const o=W.solid;W.solid=function(x,y){if(o.call(this,x,y))return true;const g=this.gen;if(!g||!g.villageTile)return false;
  const v=g.villageAt(x,y);if(v&&x===v.cx&&y===v.cy)return true;return g.villageTile(x,y)==='b'};W.solid._vil=1};wrap();setTimeout(wrap,0)}
})();
