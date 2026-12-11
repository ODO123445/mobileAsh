// mAsh v0.21.20 — painted ground textures (the user's Textures_Small set, 15 grounds × 6 looks, cut from 2048 to 512 px
// and stored as WebP). Each biome gets the ground nearest its look, tinted toward its own palette so biomes stay apart.
// They're sampled in world space, so one texture runs across many tiles without seams, as in Ash, where the gritty look
// comes from the textures rather than the render. Trees, rocks, flowers and the rest still draw on top as before.
// Settings → Overview → Painted ground turns them off; Settings → Tuning → World holds their scale and tint.
(function(){
'use strict';
const SC=globalThis.SC;
const GD=SC.Ground={ready:false,layers:[],idx:{},means:{}};
// biome → ground (name_look). G2 (the alternate ground) uses the same texture with the palette's second colour.
GD.MAP={'Barrow Meadow':'DryGrass_base','Alfheim Glade':'GreenField_spring','Lindworm Fens':'HeavyMossyGrass_rainy','Jotun Highlands':'StoneGround_base',
 'Frostmark Glacier':'StoneGround_winter','Muspel Ember Fields':'DirtyBrown_winter','Sveppwood':'DirtyBrown_base','Ironwood':'BrownMossyGrass_autumn',
 'Valkyr Heights':'DryGrass_summer','Birchwood':'BrownMossyGrass_base','Fjord Shallows':'DirtyGrassRoad_base','Pinewood':'MossyStoneGround_base',
 'Moss Bog':'HeavyMossyGrass_base','Myrkviðr':'DirtyGrass_base','Ochre Downs':'DryGrass_autumn','Greyfell':'StoneGround_spring','Spore Barrens':'DirtyGrass_autumn',
 'Dvergr Holds':'StoneGround_rainy','Glimmerwood':'MossyGrass_winter','Salt Flats':'StoneGround_winter','Nifl Rime Wastes':'MossyStoneGround_winter',
 'Surtsfell':'DirtyBrown_winter','Mímir\'s Mere':'MossyStoneGround_rainy','Canopy Crown':'GreenField_summer','Rootdark':'DirtyGrass_base',
 'Svartalf Deeps':'StoneGround_rainy','Wisp Hollow':'MossyGrass_rainy','Hanging Tree':'DirtyBrown_base','Frost Geyser':'MossyStoneGround_winter',
 'Sunwell':'DryGrass_spring','Fulgurite Field':'StoneGround_base','Verdigris Seep':'BrownMossyGrass_autumn','Glowcap Grotto':'DirtyBrown_base'};
GD.FLOOR='OldRoad_base';GD.FALLBACK='DirtyGreenGrass_base';
GD.on=()=>GD.ready&&!(SC.UI&&SC.UI.S&&SC.UI.S.feat&&SC.UI.S.feat.gtex===false);
const TK=SC.TK;
// kinds that paint ground under what stands on them; G, G2 and the Trunk's tunnel floor are ground alone
let ONLY,UNDER;
function kinds(){if(ONLY)return;ONLY=new Set([TK.G,TK.G2,TK.FLOOR]);UNDER=new Set([TK.DET,TK.GIANT,TK.MIST,TK.HOLE,TK.ROCK,TK.LOWROCK,TK.TREE,TK.SP].filter(v=>v!=null))}
const tintC=new Map();
GD.tint=function(bi,alt){const k=SC.T?SC.T('ground.tint'):.45;const key=bi+'|'+(alt?1:0)+'|'+k;let t=tintC.get(key);if(t)return t;
 const B=SC.BIOMES[bi];const name=GD.MAP[B&&B.name]||GD.FALLBACK;const mean=GD.means[name]||[128,128,128];const c=SC.rgb(B.pal.g[alt?1:0]);
 t=[0,1,2].map(i=>{const r=c[i]/Math.max(8,mean[i]);return SC.clamp(1+(r-1)*k,.3,1.9)});tintC.set(key,t);return t};
GD.layerOf=bi=>{const B=SC.BIOMES[bi];const n=GD.MAP[B&&B.name]||GD.FALLBACK;return GD.idx[n]!=null?GD.idx[n]:GD.idx[GD.FALLBACK]|0};
// draw the ground under one tile; 'only' means the painted cell isn't needed
GD.draw=function(R,bi,k,x,y){kinds();if(ONLY.has(k)){if(k===TK.FLOOR){R.quadGround(GD.idx[GD.FLOOR]|0,x*16,y*16,.92,.9,.86);return 'only'}const t=GD.tint(bi,false);R.quadGround(GD.layerOf(bi),x*16,y*16,t[0],t[1],t[2]);return 'only'}
 if(UNDER.has(k)){const t=GD.tint(bi,false);R.quadGround(GD.layerOf(bi),x*16,y*16,t[0],t[1],t[2]);return 'under'}return null};

// ---------- v0.21.22: tree canopies and water from the retrogard set ----------
GD.CANOPY=['canopy_64','canopy_65','canopy_66','canopy_67','canopy_68','canopy_69','canopy_70','canopy_71','canopy_72'];
GD.treeOn=()=>!(SC.UI&&SC.UI.S&&SC.UI.S.feat&&SC.UI.S.feat.ttex===false);
GD.waterOn=()=>!(SC.UI&&SC.UI.S&&SC.UI.S.feat&&SC.UI.S.feat.wtex===false);
const treeC=new Map();
/* the leaf texture nearest the biome's leaf colour (by hue first, then brightness); the shader tints it the rest of the way */
GD.tree=function(bi){let t=treeC.get(bi);if(t)return t;const B=SC.BIOMES[bi];const lf=SC.rgb(B.pal.leaf||'#4a6a2a');const sl=lf[0]+lf[1]+lf[2]||1;let best=GD.CANOPY[3],bd=1e9;
 for(const n of GD.CANOPY){const m=GD.means[n];if(!m)continue;const sm=m[0]+m[1]+m[2]||1;let d=0;for(let i=0;i<3;i++)d+=Math.pow(lf[i]/sl-m[i]/sm,2)*9;d+=Math.pow((sl-sm)/765,2);if(d<bd){bd=d;best=n}}
 t=[30+(GD.idx[best]|0),lf[0]/255,lf[1]/255,lf[2]/255];if(GD.means[best])treeC.set(bi,t);return t};
// ---------- loading ----------
function load(){const g=SC.G;const R=g&&g.R;if(!R||!R.gl){setTimeout(load,300);return}const gl=R.gl;
 const names=[...new Set([...Object.values(GD.MAP),GD.FLOOR,GD.FALLBACK,'water_shallow','water_deep',...GD.CANOPY])];GD.layers=names;names.forEach((n,i)=>GD.idx[n]=i);
 const v=(document.querySelector('script[src*="ground22.js"]')||{}).src||'';const q=(v.split('?')[1]||'');
 fetch('img/ground/means.json?'+q).then(r=>r.json()).then(m=>{GD.means=m}).catch(()=>{});
 Promise.all(names.map(n=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(n);im.src='img/ground/'+n+'.webp?'+q}))).then(ims=>{
  const S=512,lv=Math.floor(Math.log2(S))+1;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,lv,gl.RGBA8,S,S,ims.length);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);ims.forEach((im,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,im));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT);
  const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D_ARRAY,af.TEXTURE_MAX_ANISOTROPY_EXT,4);
  R.ground=t;GD.ready=true;GD.bytes=ims.length*S*S*4*4/3;if(SC.G)SC.G.miniDirty=true}).catch(n=>{console.warn('Painted ground: could not load',n)})}
if(document.readyState==='complete')load();else addEventListener('load',load);
})();
