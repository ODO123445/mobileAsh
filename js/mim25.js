// mAsh 0.25.0 — every chest is the Mimic's closed chest, and the Rootchest is the Mimic itself, walking and breathing
// (Monsters Creatures Fantasy 2). Sheet img/cre/mimic25.png: 16 frames of 20 px (0 closed, 1–6 walk, 7–15 idle), then the 16 px chest.
(function(){
'use strict';
const SC=globalThis.SC;
const M=SC.Mimic={ok:false,img:null};
if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{M.img=im;M.ok=true};im.src='img/cre/mimic25.png?v=0.25.0'}
M.on=()=>{const S=SC.UI&&SC.UI.S;return M.ok&&!(S&&S.feat&&S.feat.cart===false)};
M.cell=function(R,i,flip){return R.atlas.getBig('MIM'+i+(flip?'f':''),g=>{if(flip){g.translate(32,0);g.scale(-1,1)}if(i<0)g.drawImage(M.img,320,4,16,16,8,16,16,16);else g.drawImage(M.img,i*20,0,20,20,6,12,20,20)})};
M.chest=R=>M.cell(R,-1,false);
M.frame=(moving,t)=>moving?1+Math.floor(t/110)%6:7+Math.floor(t/150)%9;
})();
