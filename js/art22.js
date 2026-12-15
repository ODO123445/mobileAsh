// mAsh 0.21.24 — painted creatures (100 Fantasy Characters, composited and pixelated to 24 px) and encounter portraits
// (BIG PORTRAITS PACK by Batareya, 96 px, one per humanoid or spirit NPC, picked by seed). Settings → Painted creatures.
(function(){
const MAP={"S":24,"name":{"Restless Vættr":79,"Wolf":55,"Slime Mould":6,"Alf-light":67,"Charm Moth":66,"Crystal Stag":48,"Lindworm":42,"Reed Lurker":12,"Marsh Boar":52,"Hill Troll":29,"Bear":54,"Jotunling":25,"Rime Wight":68,"Ice Wyrm":45,"Hoar Wolf":60,"Cinder Thrall":72,"Cinder Hound":47,"Ember Bat":37,"Spore Spider":40,"Sporeling":23,"Spore Bat":63,"Draugr":80,"Iron Wolf":58,"Blood Wisp":41,"Storm Thrall":84,"Thunder Wyrm":17,"Storm Raven":51,"Moss Troll":9,"Storm Hawk":50,"Barkback":53,"Lindworm Whelp":44,"Cave Bat":65,"Alfhare":1,"Rime Troll":74,"Fjord Wyrm":59,"Mare":27,"Nøkken":0,"Huldufólk":73,"Spring Newt":46},"pool":{"hum":[24,76,77,78,81,82,83,85,86,87,22,26,30,75],"quad":[57,56,14,15],"blob":[2,3,4,5,7,8,10,11,34,35,36,38,13,16,18,19,20,28],"wisp":[32,33,38,62,68,70,41,35,34,36],"bat":[64,71,33,69],"serpent":[43,61,21],"bird":[49,39],"lizard":[31,44],"ape":[22,29],"yeti":[74],"pangolin":[53],"wolper":[1],"lakeserp":[59],"bunyip":[27],"mermaid":[0],"kappa":[73]},"col":[[54,101,91],[97,92,50],[109,40,48],[131,76,40],[129,81,77],[67,50,122],[144,89,27],[88,42,129],[54,71,116],[74,127,45],[55,83,154],[84,107,41],[50,134,75],[79,62,135],[71,112,56],[118,63,64],[90,47,139],[124,68,24],[101,58,172],[137,61,98],[81,102,35],[153,58,44],[125,46,50],[110,67,23],[95,54,63],[85,42,124],[126,72,21],[84,25,88],[57,53,125],[64,106,42],[117,39,128],[37,111,55],[95,116,33],[93,69,155],[27,126,57],[126,44,157],[150,54,113],[153,78,28],[56,86,181],[178,115,34],[96,87,33],[155,77,30],[79,112,26],[102,26,126],[50,114,37],[42,54,146],[131,26,119],[126,80,19],[32,97,153],[133,89,32],[152,93,31],[114,34,72],[109,46,65],[86,88,34],[127,81,22],[51,82,127],[126,69,32],[100,30,92],[100,47,51],[47,92,28],[51,47,99],[52,73,18],[102,80,23],[56,41,117],[75,74,29],[101,50,77],[75,34,111],[132,74,27],[74,94,117],[86,111,70],[141,87,29],[97,53,67],[121,52,42],[118,65,40],[63,81,150],[81,51,49],[49,72,20],[45,38,88],[84,54,18],[39,51,111],[64,72,27],[87,48,45],[99,31,65],[110,60,24],[61,84,114],[110,56,62],[127,84,32],[115,52,36]],"src":[3,9,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,83,84,87,88,89,91,92,93,94,95,96,97,98,99,100]};
const A=SC.Art22={map:MAP,img:null,ok:false,por:new Map()};
const im=new Image();im.onload=()=>{A.img=im;A.ok=true};im.src='img/cre/creatures.png?v=0.21.24';A.img=null;
const on=()=>{const S=SC.UI&&SC.UI.S;return A.ok&&!(S&&S.feat&&S.feat.cart===false)};A.on=on;
const hex=c=>{c=String(c||'#888').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16)||0;return [n>>16&255,n>>8&255,n&255]};
// which sprite stands for this creature: by name first, else the nearest colour among sprites of the same shape
A.pick=function(D){if(!D)return -1;if(D.n&&MAP.name[D.n]!==undefined)return MAP.name[D.n];
 const pool=MAP.pool[D.s];if(!pool||!pool.length)return -1;const c=hex(D.c&&D.c[0]);let best=-1,bd=1e9;
 for(const i of pool){const q=MAP.col[i];const d=(q[0]-c[0])**2+(q[1]-c[1])**2+(q[2]-c[2])**2;if(d<bd){bd=d;best=i}}return best};
// atlas big cell (32×32) holding sprite i, bottom-centred, optionally mirrored
A.cell=function(R,i,flip){const S=MAP.S;return R.atlas.getBig('A22'+i+(flip?'f':''),g=>{const ox=(32-S)/2,oy=32-S;
 if(flip){g.translate(32,0);g.scale(-1,1)}g.drawImage(A.img,i*S,0,S,S,ox,oy,S,S)})};
// draws the creature with its feet on the tile's bottom; returns false when no sprite fits (old shapes then draw)
A.draw=function(R,D,px,py,flip,r,g,b,f){if(!on()||!D||D.dragon)return false;const i=A.pick(D);if(i<0)return false;
 R.quadBig(A.cell(R,i,flip),px-8,py-16,32,32,r,g,b,f||0);return true};
// ---------- portraits ----------
const NP=500;
// 0.23.0: the same face for anything with a stable key (an encounter's place, a humanoid creature's name or id)
A.porSrc=function(key){const S=SC.UI&&SC.UI.S;if(S&&S.feat&&S.feat.cpor===false)return null;const k=SC.hseed?SC.hseed(0,'por',String(key)):0;return 'img/por/'+((Math.abs(k|0))%NP)+'.webp?v=0.24.1'};
A.porFor=function(po){if(!po||!po.key)return null;const S=SC.UI&&SC.UI.S;if(S&&S.feat&&S.feat.cpor===false)return null;
 const k=SC.hseed?SC.hseed(0,'por',po.key):0;const n=(Math.abs(k|0))%NP;let I=A.por.get(n);if(!I){I=new Image();I.src='img/por/'+n+'.webp?v=0.24.1';A.por.set(n,I)}return I};
// 0.23.0: portraits re-cut from the pack at 192 px (shown at 96 px, so crisp on high-density screens)
A.drawPor=function(cv,po){const I=A.porFor(po);if(!I)return false;const g=cv.getContext('2d');cv.width=cv.height=192;
 const paint=()=>{g.clearRect(0,0,192,192);g.imageSmoothingEnabled=true;g.drawImage(I,0,0,192,192)};if(I.complete&&I.naturalWidth)paint();else I.addEventListener('load',paint,{once:true});cv.classList.add('por22');return true};
})();
