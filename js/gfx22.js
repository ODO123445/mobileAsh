// mAsh 0.21.25 — Graphics settings (Settings → Graphics, rebuilt): presets, display, light and colour, world, characters,
// effects and performance; plus ground shadows under every person, animal and creature. Settings live in UI.S.gfx.
(function(){
const DEF={preset:'high',scale:1,fps:0,bright:1,contrast:1,sat:1,hue:0,shadows:true,shSize:1,shDark:.45,shFly:true,sway:1,decor:1,clusters:true,
 bark:true,glow:true,glowSpeed:1,glowBright:1,pixel:false};
const X=SC.Gfx={DEF};
const S=()=>{const U=SC.UI&&SC.UI.S;if(!U)return DEF;if(!U.gfx)U.gfx={};for(const k in DEF)if(U.gfx[k]===undefined)U.gfx[k]=DEF[k];return U.gfx};X.S=S;
// ---------- shadows ----------
// a soft-edged ellipse, drawn black through the ordered dither so darkness is any value
X.shadow=function(R,cx,cy,k,fly){const g=S();if(!g.shadows||(fly<1&&!g.shFly))return;const c=R.atlas.get('shadow22',x=>{x.fillStyle='#fff';x.beginPath();x.ellipse(10,10,9.5,4.2,0,0,6.283);x.fill()});
 const w=13*k*g.shSize,h=6*k*g.shSize;R.alpha=Math.max(.02,Math.min(.98,g.shDark*(fly||1)));R.quad(c,cx-w/2,cy-h/2,w,h,0,0,0,0);R.alpha=1};
// ---------- display, colour ----------
X.apply=function(){const g=S();const el=document.getElementById('gl');if(!el)return;
 const f=[];if(g.bright!==1)f.push(`brightness(${g.bright})`);if(g.contrast!==1)f.push(`contrast(${g.contrast})`);if(g.sat!==1)f.push(`saturate(${g.sat})`);if(g.hue)f.push(`hue-rotate(${g.hue}deg)`);
 el.style.filter=f.join(' ');el.style.imageRendering=g.pixel?'pixelated':'';SC.windK=g.sway};
X.dprK=()=>S().scale;
X.capped=function(t){const c=S().fps;if(!c)return false;if(t-(X._lt||0)<1000/c-2)return true;X._lt=t;return false};
// ---------- presets ----------
const PRE={
 low:{feat:{lights:false,canopy:false,mist:false,fungi:false,edgeblur:false,vignette:false,gtex:false,ttex:false,wtex:false,nat:false,cart:true,army:true,blood:false},gfx:{scale:.6,shadows:false,decor:0,clusters:false,bark:true,glow:false,fps:30}},
 medium:{feat:{lights:true,canopy:false,mist:true,fungi:false,edgeblur:false,vignette:true,gtex:true,ttex:false,wtex:true,nat:true,cart:true,army:true,blood:true},gfx:{scale:.8,shadows:true,shFly:false,decor:.5,clusters:true,bark:true,glow:true,fps:60}},
 high:{feat:{lights:true,canopy:true,mist:true,fungi:true,edgeblur:true,vignette:true,gtex:true,ttex:true,wtex:true,nat:true,cart:true,army:true,blood:true},gfx:{scale:1,shadows:true,shFly:true,decor:1,clusters:true,bark:true,glow:true,fps:0}},
 ultra:{feat:{lights:true,canopy:true,mist:true,fungi:true,edgeblur:true,vignette:true,gtex:true,ttex:true,wtex:true,nat:true,cart:true,army:true,blood:true},gfx:{scale:1.5,shadows:true,shFly:true,decor:1.6,clusters:true,bark:true,glow:true,fps:0}}};
X.preset=function(k){const P=PRE[k];if(!P)return;const U=SC.UI.S;Object.assign(U.feat,P.feat);Object.assign(S(),P.gfx,{preset:k});X.apply();SC.UI.saveSettings()};
// ---------- the pane ----------
X.pane=function(p){const UI=SC.UI,h=UI._h,U=UI.S,g=S(),esc=UI.esc||(s=>s);
 const save=()=>{g.preset='custom';X.apply();UI.saveSettings()};
 const sec=t=>{p.appendChild(h('h3','gfxsec',t))};
 const grid=()=>{const d=h('div','cards2 gfxgrid');p.appendChild(d);return d};
 const tog=(box,t,d,get,set)=>{const c=h('div','card fcard');const top=h('div','top');top.appendChild(h('h4','',t));top.appendChild(UI._toggle(!!get(),v=>{set(v);save()}));c.append(top,h('p','',d));box.appendChild(c)};
 const feat=(box,k,t,d)=>tog(box,t,d,()=>U.feat[k],v=>{U.feat[k]=v});
 const gt=(box,k,t,d)=>tog(box,t,d,()=>g[k],v=>{g[k]=v});
 const rng=(box,t,d,min,max,step,get,set,fmt)=>{const c=h('div','card fcard');c.appendChild(h('h4','',t));c.appendChild(h('p','',d));const w=h('div','gfxr');const r=h('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=get();const v=h('span','',fmt(+r.value));
  r.oninput=()=>{set(+r.value);v.textContent=fmt(+r.value);save()};w.append(r,v);c.appendChild(w);box.appendChild(c)};
 const tune=(box,key,t,d,fmt)=>{const D=SC.Tune&&SC.Tune.DEFS.find(x=>x[0]===key);if(!D)return;rng(box,t,d,D[5],D[6],D[7],()=>SC.T(key),v=>SC.Tune.set(key,v),fmt)};
 const pct=v=>Math.round(v*100)+'%',x2=v=>v.toFixed(2)+'×';
 p.appendChild(h('div','info','Everything that changes how mAsh looks. A preset sets many switches at once; change anything afterwards and the preset reads Custom. Most changes show at once.'));
 {const r=h('div','card srow');r.innerHTML='<div><h4>Preset</h4><p>Low for older machines, Ultra renders above screen resolution.</p></div>';const seg=h('div','seg');
  for(const k of ['low','medium','high','ultra','custom']){const b=h('button',g.preset===k?'on':'',k[0].toUpperCase()+k.slice(1));if(k==='custom')b.disabled=true;else b.onclick=()=>{X.preset(k);UI._WINS.settings.render()};seg.appendChild(b)}r.appendChild(seg);p.appendChild(r)}
 sec('Display');let G1=grid();
 rng(G1,'Default zoom','1.0 is the standard view; the mouse wheel zooms in game.',.175,2.5,.025,()=>U.zoom,v=>{U.zoom=v;SC.game&&SC.game.setZoom&&SC.game.setZoom(v)},v=>v.toFixed(2));
 rng(G1,'Render resolution','Below 100% draws fewer pixels and stretches them (faster); above 100% draws more and shrinks them (sharper, slower).',.5,2,.05,()=>g.scale,v=>{g.scale=v},pct);
 rng(G1,'Frame rate limit','0 = as fast as the screen allows. A limit saves battery.',0,144,6,()=>g.fps,v=>{g.fps=v},v=>v?v+' fps':'Unlimited');
 gt(G1,'pixel','Crisp pixels','Scale the picture without smoothing, for a sharper pixel look at low resolutions.');
 feat(G1,'camsnap','Snap camera to pixels','The camera lands on whole pixels, so sprites never shimmer.');
 feat(G1,'perf','Performance overlay','Frame times and what the renderer draws, top left.');
 sec('Light and colour');G1=grid();
 feat(G1,'daynight','Day and night','A 12-minute day; lanterns matter at night.');
 feat(G1,'lights','Dynamic lighting','Lanterns, campfires, lava and crystals cast real light.');
 feat(G1,'canopy','Canopy sunlight','Sunlit patches through gaps in the branches overhead, and sun shafts by day.');
 feat(G1,'fog','Fog of war','Only what you can see is drawn sharp; explored land stays dim.');
 feat(G1,'vignette','Vignette','A soft darkening towards the screen edges.');
 feat(G1,'edgeblur','Edge blur','A gentle focus blur towards the edges.');
 rng(G1,'Brightness','',.5,1.6,.02,()=>g.bright,v=>{g.bright=v},pct);
 rng(G1,'Contrast','',.5,1.6,.02,()=>g.contrast,v=>{g.contrast=v},pct);
 rng(G1,'Colour','Saturation; 0% is black and white.',0,2,.02,()=>g.sat,v=>{g.sat=v},pct);
 rng(G1,'Hue shift','Turns every colour around the wheel.',-180,180,5,()=>g.hue,v=>{g.hue=v},v=>v+'°');
 sec('World');G1=grid();
 feat(G1,'gtex','Painted ground','Painted ground textures tiling across the land.');
 feat(G1,'ttex','Painted leaves','Leaf textures on mAsh\'s own canopies. Needs Painted ground.');
 feat(G1,'wtex','Painted water','Drifting water textures. Needs Painted ground.');
 feat(G1,'nat','Painted trees and rocks','Mythryl trees, rocks, bushes and flowers, taller than their tile.');
 tune(G1,'nat.scale','Tree and rock size','Against a tile.',x2);
 tune(G1,'nat.fade','Tree see-through','How see-through a tree or rock gets while someone is behind it.',pct);
 rng(G1,'Bushes and flowers','How often they grow on open grass.',0,3,.1,()=>g.decor,v=>{g.decor=v},x2);
 gt(G1,'clusters','Plant clusters','A biome\'s own plant ringed by its grass, across three or five tiles.');
 gt(G1,'bark','Bark Branches','Branches drawn as bark, the ridges running on from tile to tile.');
 gt(G1,'glow','Heartsap glow','Green and orange light flowing outward through the cracks in the bark.');
 rng(G1,'Glow speed','',0,3,.1,()=>g.glowSpeed,v=>{g.glowSpeed=v},x2);
 rng(G1,'Glow brightness','',0,2,.05,()=>g.glowBright,v=>{g.glowBright=v},pct);
 rng(G1,'Wind sway','How much trees and grass move.',0,3,.1,()=>g.sway,v=>{g.sway=v},x2);
 feat(G1,'mist','Biome mist','Drifting mist and haze in each biome.');
 feat(G1,'fungi','Fungal glow','Fungi glow dully on the ground and sometimes flare.');
 sec('Characters');G1=grid();
 feat(G1,'army','Painted bodies','Players and people from the Miniature Army pack.');
 feat(G1,'cart','Painted creatures','Creatures from the 100 Fantasy Characters pack.');
 feat(G1,'cpor','Encounter portraits','A painted face for each person or spirit you meet.');
 feat(G1,'a25','Ash interface','The Ash in-game UI: the menu on its carved plates, wood frames, stone wells and planks. Off: the Slate windows.');
 feat(G1,'village','Villages','Simple seeded villages drawn from the MedievalVillage pack (placeholders).');
 feat(G1,'fx23','Spell effects','A Bolt flies to its target, a Nova bursts round you, healing sparkles (2D Mega Pack, Gem Pack).');
 feat(G1,'gicons','Game-icons item icons','Silhouette icons from game-icons.net, coloured from each item. Off: the painted and drawn icons.');
 gt(G1,'shadows','Shadows','A shadow on the ground under every person, animal and creature.');
 rng(G1,'Shadow size','',.5,2,.05,()=>g.shSize,v=>{g.shSize=v},pct);
 rng(G1,'Shadow darkness','',.05,.95,.05,()=>g.shDark,v=>{g.shDark=v},pct);
 gt(G1,'shFly','Shadows under flyers','Bats, birds and wisps cast a lighter shadow below them.');
 feat(G1,'names','Name labels','Names over players, people and creatures.');
 sec('Effects');G1=grid();
 feat(G1,'dmg','Damage numbers','Numbers float up from hits.');
 feat(G1,'blood','Blood','Sprays and stains from wounds (16+); off shows sparks.');
};
// hook the Graphics pane, the render size and the frame cap once the UI exists
const iv=setInterval(()=>{const UI=SC.UI;if(!UI||!UI._PANES||!UI.S)return;clearInterval(iv);UI._PANES.graphics=X.pane;S();X.apply()},50);
})();
