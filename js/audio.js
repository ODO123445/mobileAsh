// mAsh — sound: Master / Music / Effects volumes, one-shot effects and layered biome ambience (Web Audio)
(function(){
'use strict';
const SC=globalThis.SC;
const A=SC.Audio={ctx:null,on:false,buf:{},loading:{},layers:{},last:{},spotT:{}};
// effects with several takes pick one at random
const GROUPS={step_grass:3,step_snow:3,step_stone:3,step_wood:3,swing:2,hit:2,hurt:2,mon_die:2};
A.vol=function(){const S=(SC.UI&&SC.UI.S)||{};return {master:S.master!=null?S.master:1,music:S.vol!=null?S.vol:.15,sfx:S.sfx!=null?S.sfx:.7,mute:!!S.muteAll}};
A.unlock=function(){if(A.on)return;try{A.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 A.on=true;const c=A.ctx;A.out=c.createGain();A.out.connect(c.destination);A.sfxG=c.createGain();A.sfxG.connect(A.out);A.ambG=c.createGain();A.ambG.connect(A.out);
 A.apply();A.iv=setInterval(A.tickAmb,250);if(c.state==='suspended')c.resume()};
A.apply=function(){const v=A.vol();if(A.on){A.out.gain.value=v.mute?0:v.master;A.sfxG.gain.value=v.sfx;A.ambG.gain.value=v.sfx*.85}
 if(SC.Music){SC.Music.masterK=v.mute?0:v.master;SC.Music.setVolume(v.music)}};
const url=n=>n.startsWith('amb_')?'audio/amb/'+n+'.ogg':'audio/sfx/sfx_'+n+'.ogg';
A.load=function(n){if(A.buf[n])return Promise.resolve(A.buf[n]);if(A.loading[n])return A.loading[n];
 A.loading[n]=fetch(url(n)).then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()}).then(b=>new Promise((res,rej)=>A.ctx.decodeAudioData(b,res,rej))).then(b=>{A.buf[n]=b;return b}).catch(e=>{A.buf[n]=null;return null});
 return A.loading[n]};
// play an effect: o.vol (0–1), o.x/o.y (world tile, for distance and stereo), o.rate, o.gap (ms between repeats)
A.play=function(name,o){if(!A.on||!name)return;o=o||{};const now=performance.now();const gap=o.gap!=null?o.gap:40;if(A.last[name]&&now-A.last[name]<gap)return;A.last[name]=now;
 let n=name;if(GROUPS[name])n=name+(1+Math.floor(Math.random()*GROUPS[name]));let vol=o.vol!=null?o.vol:1,pan=0;
 const G=SC.G;if(o.x!=null&&G&&G.me){const dx=o.x-G.me.x,dy=o.y-G.me.y,d=Math.hypot(dx,dy);if(d>16)return;vol*=Math.max(0,1-d/16);pan=SC.clamp(dx/9,-1,1)}
 if(vol<=.01)return;A.load(n).then(b=>{if(!b)return;const c=A.ctx;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=(o.rate||1)*(0.95+Math.random()*.1);
  const g=c.createGain();g.gain.value=vol;let node=s;node.connect(g);let last=g;if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);last=p}last.connect(A.sfxG);s.start()})};
SC.sfx=(n,o)=>A.play(n,o);
// 0.21.25: Settings → Audio → Listen. One preview at a time; music sits at the music volume, the rest at effects volume.
A.preview=function(v){A.stopPreview();const k=v.slice(0,1),n=v.slice(2);const src=k==='m'?'audio/'+n+'.ogg':k==='a'?'audio/amb/'+n+'.ogg':'audio/sfx/sfx_'+n+'.ogg';
 const vo=A.vol();const el=new Audio(src);el.volume=Math.max(0,Math.min(1,(vo.mute?0:vo.master)*(k==='m'?vo.music*.5*4:vo.sfx)));A.prev=el;if(k==='m'&&SC.Music)SC.Music.duckTo=.15;el.onended=()=>A.stopPreview();el.play().catch(()=>{})};
A.stopPreview=function(){if(A.prev){A.prev.pause();A.prev=null}if(SC.Music&&SC.Music.duckTo===.15)SC.Music.duckTo=(SC.G&&SC.G.inside)?.7:1};
if(typeof document!=='undefined')addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b&&!b.closest('.conwin'))A.play('ui_click',{vol:.3,gap:60})},true);

// ---------- ambience: each biome is a few looping layers, day and night, plus occasional spot sounds ----------
const W='amb_wind_calm',WF='amb_wind_forest',B='amb_forest_birds',N='amb_night',C='amb_cicadas',CD='amb_cave_dark',CP='amb_cave_deep',DR='amb_cave_drips',RC='amb_rain_calm',RS='amb_rain_strong',SEA='amb_sea',ST='amb_stream_calm',FB='amb_fire_big',WFC='amb_waterfall_calm',WFS='amb_waterfall_strong';
// base: always · day / night: weighted by the time of day · spot: [effect, average seconds between, volume, 'day'|'night'|undefined]
const BAMB={
 'Barrow Meadow':{base:[[W,.3]],day:[[B,.35]],night:[[N,.5]]},
 'Alfheim Glade':{base:[[ST,.25]],day:[[B,.5]],night:[[N,.35]]},
 'Lindworm Fens':{base:[[C,.45],[ST,.25]],night:[[N,.4]],spot:[['amb_frogs_swamp',28,.35]]},
 'Jotun Highlands':{base:[[W,.6]],spot:[['crow',45,.35]]},
 'Frostmark Glacier':{base:[[W,.7]]},
 'Muspel Ember Fields':{base:[[FB,.55],[W,.15]]},
 'Sveppwood':{base:[[DR,.3],[WF,.15]],night:[[N,.25]]},
 'Ironwood':{base:[[WF,.45]],night:[[N,.3]],spot:[['wolf_howl',50,.35,'night']]},
 'Valkyr Heights':{base:[[RS,.45],[W,.35]],spot:[['amb_thunder',22,.5]]},
 'Birchwood':{base:[[WF,.35]],day:[[B,.45]],night:[[N,.45]],spot:[['wolf_howl',70,.3,'night']]},
 'Fjord Shallows':{base:[[SEA,.55]],spot:[['amb_seagulls',30,.35,'day']]},
 'Pinewood':{base:[[WF,.45]],day:[[B,.25]],night:[[N,.35]]},
 'Moss Bog':{base:[[RC,.3]],night:[[N,.45]],spot:[['amb_frogs_swamp',20,.4]]},
 'Myrkviðr':{base:[[WF,.25],[CD,.12]],night:[[N,.4]],spot:[['crow',35,.35]]},
 'Ochre Downs':{base:[[W,.3]],day:[[C,.5]],night:[[N,.35]]},
 'Greyfell':{base:[[DR,.4],[WFC,.3]]},
 'Spore Barrens':{base:[[W,.45]]},
 'Dvergr Holds':{base:[[CP,.5]],spot:[['amb_blacksmith',40,.25]]},
 'Glimmerwood':{base:[[N,.35],[DR,.15]]},
 'Salt Flats':{base:[[W,.25]]},
 'Nifl Rime Wastes':{base:[[W,.45],[CD,.2]]},
 'Surtsfell':{base:[[FB,.45],[CP,.25]]},
 "Mímir's Mere":{base:[[CP,.25],[ST,.15]]},
 'Canopy Crown':{base:[[WF,.5]],day:[[B,.4]]},
 'Rootdark':{base:[[CD,.45],[DR,.25]]},
 'Svartalf Deeps':{base:[[CP,.45]],spot:[['amb_blacksmith',30,.3]]},
 'Wisp Hollow':{base:[[N,.4],[RC,.15]]},
 'Hanging Tree':{base:[[WF,.35]],spot:[['crow',25,.4]]},
 'Frost Geyser':{base:[[WFS,.4],[W,.3]]},
 'Sunwell':{base:[[ST,.3]],day:[[B,.4]]},
 'Fulgurite Field':{base:[[RS,.35],[W,.3]],spot:[['amb_thunder',18,.5]]},
 'Verdigris Seep':{base:[[ST,.4],[WF,.2]]},
 'Glowcap Grotto':{base:[[DR,.45],[CD,.2]]}};
SC.BIOME_AMBIENCE=BAMB;
const SPOT_ONESHOT={amb_frogs_swamp:1,amb_thunder:1,amb_seagulls:1,amb_blacksmith:1};
A.targets=function(){const G=SC.G,t={};if(!G||!G.inGame||!G.world||!G.me)return t;const add=(n,v)=>{t[n]=(t[n]||0)+v};
 if(G.inside){add('amb_firecamp_small',.4);const bi=G.world.biome(G.me.x,G.me.y);const D=BAMB[SC.BIOMES[bi].name]||{};for(const [n,v] of D.base||[])add(n,v*.25);return t}
 const m=G.me,w=G.world,bi=w.biome(m.x,m.y),D=BAMB[SC.BIOMES[bi].name]||{base:[[W,.3]]};const dk=G.dayK==null?1:G.dayK;
 for(const [n,v] of D.base||[])add(n,v);for(const [n,v] of D.day||[])add(n,v*dk);for(const [n,v] of D.night||[])add(n,v*(1-dk));
 // nearby water, magma and the Trunk's campfire
 let wat=0,lav=0;const TK=SC.TK;for(let j=-6;j<=6;j+=2)for(let i=-6;i<=6;i+=2){const k=w.tile(m.x+i,m.y+j);if(k===TK.WATER||k===TK.DEEP){if(SC.isLava(w.biome(m.x+i,m.y+j)))lav++;else wat++}}
 if(wat){add(ST,Math.min(.35,wat/49*.9));if(wat>22)add('amb_river_moderate',Math.min(.4,(wat-22)/27*.5))}
 if(lav)add(FB,Math.min(.5,lav/49*1.2));
 const fd=Math.hypot(m.x,m.y);if(fd<14)add('amb_firecamp_medium',(1-fd/14)*.65);
 return t};
A.tickAmb=function(){if(!A.on)return;const c=A.ctx,now=c.currentTime;const t=A.targets();
 for(const n of new Set(Object.keys(t).concat(Object.keys(A.layers)))){const want=Math.min(.9,t[n]||0);let L=A.layers[n];
  if(!L){if(want<.01)continue;L=A.layers[n]={g:c.createGain(),src:null,quiet:0};L.g.gain.value=0;L.g.connect(A.ambG);
   A.load(n).then(b=>{if(!b||L.src||A.layers[n]!==L)return;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(L.g);s.start(0,Math.random()*b.duration);L.src=s})}
  L.g.gain.setTargetAtTime(want,now,2);if(want<.01){L.quiet+=.25;if(L.quiet>14){try{L.src&&L.src.stop()}catch(e){}L.g.disconnect();delete A.layers[n]}}else L.quiet=0}
 // spot sounds
 const G=SC.G;if(!G||!G.inGame||G.inside||!G.world)return;const D=BAMB[SC.BIOMES[G.world.biome(G.me.x,G.me.y)].name]||{};const dk=G.dayK==null?1:G.dayK;
 for(const sp of D.spot||[]){const [n,avg,v,when]=sp;if(when==='night'&&dk>.4)continue;if(when==='day'&&dk<.5)continue;if(Math.random()<.25/avg){
   if(SPOT_ONESHOT[n]){A.load(n).then(b=>{if(!b)return;const s=c.createBufferSource();s.buffer=b;const g=c.createGain();g.gain.value=v;let last=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.random()*1.4-.7;g.connect(p);last=p}s.connect(g);last.connect(A.ambG);s.start()})}
   else A.play(n,{vol:v,gap:4000})}}};
})();
