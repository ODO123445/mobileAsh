// mAsh 0.21.24 — painted creatures (100 Fantasy Characters, composited and pixelated to 24 px) and encounter portraits
// (BIG PORTRAITS PACK by Batareya, 96 px, one per humanoid or spirit NPC, picked by seed). Settings → Painted creatures.
(function(){
// 0.25.0: creatures from Monsters Creatures Fantasy 1 and 2, DungeonMonsters2D and the Pet Cats and Pet Dogs packs, at up to 20 px
const MAP={"S":20,"name":{"Restless Vættr":4,"Hill Troll":8,"Jotunling":14,"Cinder Thrall":2,"Sporeling":22,"Draugr":18,"Storm Thrall":11,"Wolf":32,"Crystal Stag":1,"Marsh Boar":9,"Bear":31,"Hoar Wolf":32,"Cinder Hound":28,"Spore Spider":13,"Iron Wolf":30,"Slime Mould":24,"Reed Lurker":24,"Alf-light":23,"Rime Wight":6,"Blood Wisp":23,"Charm Moth":26,"Ember Bat":26,"Spore Bat":26,"Cave Bat":0,"Lindworm":3,"Ice Wyrm":3,"Thunder Wyrm":3,"Storm Raven":26,"Storm Hawk":0,"Moss Troll":17,"Barkback":25,"Lindworm Whelp":9,"Spring Newt":25,"Alfhare":35,"Rime Troll":14,"Fjord Wyrm":3,"Mare":15,"Nøkken":6,"Huldufólk":16,"Raven":26,"Old Bear":31,"Leaf Stag":17,"Owl":0,"Fox":34,"Salamander":25,"Frost Hare":37,"Wild Horse":29,"Garm-hound":27,"Wispper":23},"pool":{"hum":[20,21,12,10,11,18,19,16,5,2,8],"quad":[27,28,29,30,31,32,33,34,35,36,37,38,9,13],"blob":[24,22],"wisp":[23,4,6],"bat":[26,0],"bird":[26,0],"serpent":[3],"ape":[17,14,7,1],"yeti":[14,1],"lizard":[25,9],"pangolin":[25],"wolper":[33,35,37],"lakeserp":[3],"bunyip":[15,4],"mermaid":[6,4],"kappa":[16,20],"spider":[13]},"col":[[77,81,93],[80,68,86],[85,58,48],[127,79,55],[53,71,87],[84,71,65],[68,76,83],[80,65,59],[78,66,61],[73,62,54],[81,72,70],[77,64,51],[86,79,69],[63,55,75],[95,87,82],[106,59,51],[62,50,45],[98,67,39],[73,60,50],[69,62,59],[87,75,48],[97,85,66],[140,104,93],[88,66,50],[45,135,32],[68,58,62],[55,21,32],[139,87,34],[190,150,104],[126,122,106],[118,121,135],[175,131,113],[76,82,82],[157,123,48],[35,38,37],[156,152,151],[134,118,112],[195,193,191],[143,143,142]],"names":["batmonster","crystalgolem","demon","dragonred","ghost","imp","knightghost","magmagolem","meatgolem","ratmonster","skeletonarcher","skeletonmage","skeletonwarrior","spidermonster","stonegolem","succubus","vampire","woodgolem","zombie","zombieboss","goblin","skeleton","mushroom","eye","slime","rat","bat","dog_golden_retriever","dog_akita","dog_great_dane","dog_schnauzer","dog_saint_bernard","dog_siberian_husky","cat_1","cat_2","cat_3","cat_4","cat_5","cat_6"]};
const A=SC.Art22={map:MAP,img:null,ok:false,por:new Map()};
const im=new Image();im.onload=()=>{A.img=im;A.ok=true};im.src='img/cre/creatures26.png?v=0.26.3';/* 0.26.3: the same 39 sprites at 3× (60 px), rebuilt from the packs */A.img=null;
const on=()=>{const S=SC.UI&&SC.UI.S;return A.ok&&!(S&&S.feat&&S.feat.cart===false)};A.on=on;
const hex=c=>{c=String(c||'#888').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16)||0;return [n>>16&255,n>>8&255,n&255]};
// which sprite stands for this creature: by name first, else the nearest colour among sprites of the same shape
A.pick=function(D){if(!D)return -1;if(D.n&&MAP.name[D.n]!==undefined)return MAP.name[D.n];
 const pool=MAP.pool[D.s];if(!pool||!pool.length)return -1;const c=hex(D.c&&D.c[0]);let best=-1,bd=1e9;
 for(const i of pool){const q=MAP.col[i];const d=(q[0]-c[0])**2+(q[1]-c[1])**2+(q[2]-c[2])**2;if(d<bd){bd=d;best=i}}return best};
// atlas big cell (32×32) holding sprite i, bottom-centred, optionally mirrored
const HK=3;
A.cell=function(R,i,flip){const S=MAP.S;return R.atlas.getBig('A22'+i+(flip?'f':''),g=>{const ox=(32-S)/2,oy=32-S;
 if(flip){g.translate(32,0);g.scale(-1,1)}g.drawImage(A.img,i*S*HK,0,S*HK,S*HK,ox,oy,S,S)},true)};
// 0.25.0: the creature's sprite enlarged crisp, for encounter windows and the target frame
const surl=new Map();
A.spriteCanvas=function(D,px){if(!on()||!D)return null;const i=A.pick(D);if(i<0)return null;const S=MAP.S;const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const k=Math.max(1,Math.floor(px*.86/(S*HK)))*HK;g.drawImage(A.img,i*S*HK,0,S*HK,S*HK,(px-S*k)/2,px-S*k-Math.round(px*.04),S*k,S*k);return c};
// 0.30.21: the sprite at the art's own full resolution (one sheet pixel to one canvas pixel), for encounter portraits
A.fullCanvas=function(D){if(!A.img||!D)return null;const i=A.pick(D);if(i<0)return null;const S=MAP.S*HK;const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(A.img,i*S,0,S,S,0,0,S,S);return c};
A.spriteURL=function(D,px){const key=JSON.stringify([D&&D.n,D&&D.s,D&&D.c,px]);let u=surl.get(key);if(u)return u;const c=A.spriteCanvas(D,px);if(!c)return null;u=c.toDataURL();surl.set(key,u);return u};
// draws the creature with its feet on the tile's bottom; returns false when no sprite fits (old shapes then draw)
A.draw=function(R,D,px,py,flip,r,g,b,f){if(!on()||!D||D.dragon)return false;const i=A.pick(D);if(i<0)return false;
 R.quadBig(A.cell(R,i,flip),px-8,py-16,32,32,r,g,b,f||0);return true};
// ---------- portraits ----------
const NP=500;
// 0.23.0: the same face for anything with a stable key (an encounter's place, a humanoid creature's name or id)
A.porSrc=function(key){const S=SC.UI&&SC.UI.S;if(S&&S.feat&&S.feat.cpor===false)return null;const k=SC.hseed?SC.hseed(0,'por',String(key)):0;return 'img/por/'+((Math.abs(k|0))%NP)+'.webp?v=0.30.22'};
A.porFor=function(po){if(!po||!po.key)return null;const S=SC.UI&&SC.UI.S;if(S&&S.feat&&S.feat.cpor===false)return null;
 const k=SC.hseed?SC.hseed(0,'por',po.key):0;const n=(Math.abs(k|0))%NP;let I=A.por.get(n);if(!I){I=new Image();I.src='img/por/'+n+'.webp?v=0.30.22';A.por.set(n,I)}return I};
// 0.23.0: portraits re-cut from the pack at 192 px (shown at 96 px, so crisp on high-density screens)
A.drawPor=function(cv,po){const I=A.porFor(po);if(!I)return false;const g=cv.getContext('2d');cv.width=cv.height=192;
 const paint=()=>{g.clearRect(0,0,192,192);g.imageSmoothingEnabled=true;g.drawImage(I,0,0,192,192)};if(I.complete&&I.naturalWidth)paint();else I.addEventListener('load',paint,{once:true});cv.classList.add('por22');return true};
})();
