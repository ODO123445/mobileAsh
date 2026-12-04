// mAsh — Journey diary and story threads (0.12.1), from the GDD's Encounters section (decided 2 Dec 2026).
// Diary: every encounter you meet (creature, place, game time, response, outcome, conditions), kept in your own save.
// Story threads: a short line that ties a new encounter to one of your past ones, drawn from a Markov chain over story
// beats and seeded by world, player, encounter and diary length. Threads only add text; each player sees their own.
// Reading back plays the music of the biome where an entry happened (a setting turns this off) and shows it on a map,
// pinned, with the path you walked to get there.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G;const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const D=SC.Diary={MAX:400,TRAIL:8000};
// ---------- story beats ----------
D.BEATS=['debt','rescue','theft','kinship','oath','curse','revenge','repayment','homecoming'];
const WIN={aid:'rescue',heal:'rescue',comfort:'rescue',trade:'debt',bargain:'debt',bribe:'debt',steal:'theft',deceive:'theft',honor:'oath',duel:'oath',bless:'oath',pray:'oath',
 attack:'revenge',intimidate:'revenge',mock:'revenge',flee:'homecoming',avoid:'homecoming'};
const LOSE={attack:'revenge',duel:'revenge',intimidate:'revenge',steal:'debt',deceive:'debt',trade:'debt',bargain:'debt',bribe:'debt',pray:'curse',bless:'curse',mock:'curse',flee:'curse',avoid:'curse',aid:'kinship',heal:'kinship',comfort:'kinship'};
D.beatOf=(k,ok,fled)=>fled?'homecoming':ok>0?(WIN[k]||'kinship'):(LOSE[k]||'curse');
// the hand-written transition table: a debt tends toward repayment or a collector, an oath toward its keeping or its breaking
D.NEXT={debt:{repayment:3,revenge:1,theft:1},rescue:{kinship:3,repayment:2,homecoming:1},theft:{revenge:3,debt:2,curse:1},kinship:{rescue:2,homecoming:2,oath:1},
 oath:{kinship:2,curse:2,revenge:1},curse:{rescue:2,curse:1,homecoming:1},revenge:{revenge:1,debt:1,curse:2},repayment:{kinship:2,homecoming:2},homecoming:{kinship:2,rescue:1,oath:1}};
D.TEXT={
 repayment:['Word has come from {place}: {who} has not forgotten what passed between you, and means to settle it.','{who} of {place} sends word that the account between you is to be squared.'],
 revenge:['{who}\'s kin from {place} have been asking after you. They remember.','Someone here wears a token from {place}. {who} was not alone, it seems.'],
 theft:['Something taken in {place} has a way of being missed. {who} is still counting.','Rumour runs ahead of you from {place}: {who} lost more than you knew.'],
 debt:['You still owe {who} of {place}, and debts grow in the telling.','This one knows {who}, back in {place}, and knows what is owed.'],
 rescue:['In {place}, {who} once needed you. Now someone here might.','You remember {who} in {place}, and how close it came.'],
 kinship:['This one has heard of you from {who}, back in {place}, and greets you like a cousin.','{who} of {place} spoke well of you here, it seems.'],
 oath:['The oath you made to {who} in {place} sits heavy. This meeting will test it.','Words given to {who} in {place} follow you here.'],
 curse:['Since {place}, ill luck has walked a step behind you. {who}\'s shadow, some would say.','Dogs whine as you pass. Something from {place} still clings to you.'],
 homecoming:['You think of {place}, and of {who}, and the road back feels shorter.','A scent on the wind like {place}. You wonder what became of {who}.']};
const pickW=(R,o)=>{let t=0;for(const k in o)t+=o[k];let r=R()*t;for(const k in o){r-=o[k];if(r<=0)return k}return Object.keys(o)[0]};
// the line for an encounter now opening; same world, player, encounter and diary length → same line
D.threadFor=function(e){const g=G(),m=g.me;const list=m.diary||[];if(!list.length)return null;
 const R=SC.rng(SC.hseed(g.world.seed,'thread',g.name,e.x,e.y,list.length));if(R()>.6)return null;
 const recent=list.slice(-12).filter(d=>d.beat&&d.title!==e.title);if(!recent.length)return null;
 const ref=recent[Math.floor(Math.pow(R(),.6)*recent.length)];const beat=pickW(R,D.NEXT[ref.beat]||D.NEXT.kinship);
 const tpl=SC.pick(R,D.TEXT[beat]);const place=(SC.BIOMES[ref.bi]||{}).name||'the wild';
 return {line:tpl.replace(/\{who\}/g,ref.title).replace(/\{place\}/g,place),ref:ref.id,beat}};
const threadCache=new Map();
D.lineForEnc=e=>{if(!e||e.npc&&e.npc.special)return null;if(!threadCache.has(e.id))threadCache.set(e.id,D.threadFor(e));return threadCache.get(e.id)};
// ---------- the trail (a point on entering a new chunk, at most one every 30 s; or on moving 6+ tiles after 8 s) ----------
D.trailTick=function(){const g=G();if(!g||!g.inGame||!g.me||g.inside)return;const m=g.me;m.trail=m.trail||[];const T=m.trail;const n=T.length;
 const lx=n?T[n-2]:null,ly=n?T[n-1]:null;const t=Date.now();if(lx===m.x&&ly===m.y)return;
 const newChunk=lx==null||SC.cof(lx)!==SC.cof(m.x)||SC.cof(ly)!==SC.cof(m.y);const far=lx==null||Math.abs(lx-m.x)+Math.abs(ly-m.y)>=6;
 if((newChunk&&t-(D._lt||0)>=30000)||(far&&t-(D._lt||0)>=8000)){T.push(m.x,m.y);D._lt=t;
  if(T.length>D.TRAIL){const cut=T.length-D.TRAIL;T.splice(0,cut);m.trailBase=(m.trailBase|0)+cut/2}}};
D.trailIdx=m=>(m.trailBase|0)+((m.trail||[]).length/2);
D.pathBetween=function(m,a,b){const base=m.trailBase|0,T=m.trail||[];const out=[];for(let i=Math.max(a,base);i<Math.min(b,base+T.length/2);i++){const j=(i-base)*2;out.push([T[j],T[j+1]])}return out};
// ---------- writing entries ----------
D.record=function(e){const g=G(),m=g.me;m.diary=m.diary||[];if(m.diary.some(d=>d.eid===e.id&&d.t>Date.now()-600000))return;
 const R=SC.RESPONSES[SC.RESI[e.picked]];const fled=!e.picked&&e.ok<0;const bi=g.world.biome(e.x,e.y);
 const th=threadCache.get(e.id)||null;
 const d={id:(m.diaryN=(m.diaryN|0)+1),eid:e.id,t:Date.now(),title:e.title,x:e.x,y:e.y,bi,ring:SC.ringAt(e.x,e.y),k:e.picked||'',resp:fled?'Walked away':R?R.l:'',ok:e.ok,res:e.res,fled,
  beat:D.beatOf(e.picked,e.ok,fled),cond:[],lift:[],tr:D.trailIdx(m)};
 // the place itself is the last point of the path
 m.trail=m.trail||[];m.trail.push(m.x,m.y);D._lt=Date.now();
 if(th){d.thread=th.line;d.ref=th.ref}
 m.diary.push(d);if(m.diary.length>D.MAX)m.diary.splice(0,m.diary.length-D.MAX);
 if(UI.log)UI.log('Written to your diary (Journal).','muted');if(UI.isOpen('diary'))UI._WINS.diary.render()};
D.noteCond=function(k,lifted){const m=G().me;const d=(m.diary||[]).slice(-1)[0];if(d&&Date.now()-d.t<8000){(lifted?d.lift:d.cond).push(k);if(UI.isOpen('diary'))UI._WINS.diary.render()}};
// chains of entries tied together by thread lines
D.threads=function(m){const L=m.diary||[];const by=new Map(L.map(d=>[d.id,d]));const kids=new Map();
 for(const d of L)if(d.ref&&by.has(d.ref)){(kids.get(d.ref)||kids.set(d.ref,[]).get(d.ref)).push(d)}
 const roots=L.filter(d=>kids.has(d.id)&&!(d.ref&&by.has(d.ref)));const out=[];
 for(const r of roots){const chain=[];const walk=x=>{chain.push(x);for(const c of kids.get(x.id)||[])walk(c)};walk(r);chain.sort((a,b)=>a.t-b.t);out.push(chain)}
 return out.sort((a,b)=>b[b.length-1].t-a[a.length-1].t)};
// ---------- reading back: music ----------
D.musicFor=function(bi){if(!SC.Music||UI.S.diaryMusic===false||bi==null)return;D._music=true;SC.Music.play(SC.MUSIC[bi])};
D.musicBack=function(){if(!D._music||!SC.Music)return;D._music=false;const g=G();if(g.inside)SC.Music.play(SC.MUSIC_TENT);else if(g.world)SC.Music.play(SC.MUSIC[g.world.biome(g.me.x,g.me.y)])};
// ---------- reading back: the map, pinned, with the path ----------
D.drawMap=function(cv,pins,cur,path){const g=G();const c=cv.getContext('2d');c.imageSmoothingEnabled=false;const W=cv.width,H=cv.height;c.fillStyle='#0b0806';c.fillRect(0,0,W,H);
 const pts=pins.map(p=>[p.x,p.y]).concat(path);if(!pts.length)return;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [x,y] of pts){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 x0-=12;y0-=12;x1+=12;y1+=12;let S=Math.min(W/(x1-x0),H/(y1-y0));S=SC.clamp(S,1,10);const cx=(x0+x1)/2,cy=(y0+y1)/2;const ox=cx-W/S/2,oy=cy-H/S/2;
 const tx0=Math.floor(ox),ty0=Math.floor(oy),tx1=Math.ceil(ox+W/S),ty1=Math.ceil(oy+H/S);const step=Math.max(1,Math.floor(2/S));const seed=g.world.seed;
 for(let y=ty0;y<=ty1;y+=step)for(let x=tx0;x<=tx1;x+=step){if(!g.fog.isExp(x,y))continue;const px=Math.floor((x-ox)*S),py=Math.floor((y-oy)*S),sz=Math.ceil(S*step)+1;
  if(S>=4&&SC.mapTile){const im=SC.mapTile(g.world.biome(x,y),g.world.tile(x,y),(SC.h2(x,y,seed^5)*4)|0);if(im){c.drawImage(im,px,py,sz,sz);continue}}
  c.fillStyle=g.world.miniColor(x,y);c.fillRect(px,py,sz,sz)}
 if(SC.sepia)try{SC.sepia(c,W,H)}catch(e){}
 const P=(x,y)=>[(x-ox+.5)*S,(y-oy+.5)*S];
 if(path.length>1){c.lineJoin='round';c.lineCap='round';for(const [w,col] of [[5,'rgba(0,0,0,.55)'],[2.2,'#f0c060']]){c.strokeStyle=col;c.lineWidth=w;c.setLineDash(w<3?[6,5]:[]);c.beginPath();path.forEach(([x,y],i)=>{const [a,b]=P(x,y);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()}c.setLineDash([])}
 pins.forEach((p,i)=>{const [a,b]=P(p.x,p.y);const on=p===cur;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(a,b+1,on?9:7,0,7);c.fill();c.fillStyle=on?'#ffcf50':p.ok>0?'#8ad08a':'#d07060';c.beginPath();c.arc(a,b-2,on?7:5,0,7);c.fill();
  c.fillStyle='#140e0a';c.font=`bold ${on?10:9}px sans-serif`;c.textAlign='center';c.fillText(String(i+1),a,b+1.5);c.textAlign='left'});
 {const [a,b]=P(0,0);if(a>-20&&b>-20&&a<W+20&&b<H+20){c.fillStyle='#ffd060';c.font='13px serif';c.fillText('✦ Trunk',a-4,b+4)}}};
// ---------- the Diary window (Journal tab, beside the Compendium) ----------
let view='diary',reader=null;   // reader: {list, i}
const when=d=>{const day=Math.floor(d.t/SC.GAMEDAY)-Math.floor((G().me.born||d.t)/SC.GAMEDAY)+1;const dt=new Date(d.t);return `Day ${Math.max(1,day)} · ${dt.toLocaleDateString(undefined,{month:'short',day:'numeric'})} ${dt.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}`};
const condNames=a=>a.map(k=>(SC.CONDITIONS[k]||{n:k}).n).join(', ');
function entryHTML(d,n){const B=SC.BIOMES[d.bi]||{name:'?'};return `<div class="dy-e ${d.fled?'fled':d.ok>0?'ok':'bad'}" data-id="${d.id}">
 <div class="dy-h"><b>${esc(d.title)}</b><span class="muted">${esc(B.name)} · ring ${d.ring} · ${when(d)}</span></div>
 ${d.thread?`<div class="dy-th">❧ ${esc(d.thread)}</div>`:''}
 <div class="dy-r"><span class="dy-k">${esc(d.resp||'—')}</span> ${esc(d.res||'')}</div>
 ${d.cond.length||d.lift.length?`<div class="dy-c">${d.cond.length?'Gained: '+esc(condNames(d.cond)):''}${d.cond.length&&d.lift.length?' · ':''}${d.lift.length?'Lifted: '+esc(condNames(d.lift)):''}</div>`:''}
 <button class="btn sm" data-read="${d.id}">${n?'Read back':'Read back'} ▸</button></div>`}
function build(){const W=UI._makeWin('diaryWin','Journey diary',{key:'diary',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(640px,96vw)'}});UI._WINS.diary=W;
 W.onclose=()=>{reader=null;D.musicBack()};
 W.render=function(){const g=G(),m=g&&g.me;const b=W.body;if(!m)return;m.diary=m.diary||[];
  const mus=UI.S.diaryMusic!==false;
  const bar=`<div class="dy-bar"><div class="seg"><button class="${view==='diary'?'on':''}" data-v="diary">Diary (${m.diary.length})</button><button class="${view==='threads'?'on':''}" data-v="threads">Story threads (${D.threads(m).length})</button></div>
   <label class="dy-mus" title="While reading back, play the music of the biome where each entry happened"><input type="checkbox" ${mus?'checked':''} data-a="mus"> Biome music when reading back</label></div>`;
  if(reader){const L=reader.list,d=L[reader.i];const prev=reader.i>0?L[reader.i-1]:null;
   b.innerHTML=bar+`<div class="dy-read"><div class="dy-nav"><button class="btn sm" data-a="back">◂ ${reader.title?'Threads':'Diary'}</button><b>${esc(reader.title||'Reading back')}</b><span class="muted">${reader.i+1} of ${L.length}</span>
    <button class="btn sm" data-a="prev" ${reader.i?'':'disabled'}>◂ Earlier</button><button class="btn sm" data-a="next" ${reader.i<L.length-1?'':'disabled'}>Later ▸</button></div>
    <canvas class="dy-map" width="600" height="300"></canvas><div class="dy-leg muted">Pins: ${L.length>1?'each entry in order, ':''}the current one in gold. Dashed line: the path you walked ${prev?'since the entry before':'to get there'}. <a href="#" data-a="onmap">Show on the world map</a></div>${entryHTML(d).replace(/<button[^]*?<\/button>/,'')}</div>`;
   const cv=b.querySelector('.dy-map');const from=prev?prev.tr:Math.max(m.trailBase|0,d.tr-60);D.drawMap(cv,L,d,D.pathBetween(m,from,d.tr+1));D.musicFor(d.bi)}
  else if(view==='threads'){const T=D.threads(m);
   b.innerHTML=bar+(T.length?T.map((ch,i)=>`<div class="card dy-thr"><div><b>${esc(ch[0].title)} → ${esc(ch[ch.length-1].title)}</b> <span class="muted">${ch.length} encounters · ${esc((SC.BIOMES[ch[0].bi]||{}).name||'')} to ${esc((SC.BIOMES[ch[ch.length-1].bi]||{}).name||'')}</span></div>
     <div class="dy-th">❧ ${esc(ch[ch.length-1].thread||'')}</div><button class="btn sm accept" data-thread="${i}">Read through ▸</button></div>`).join(''):'<p class="muted">No story threads yet. As you meet more people and creatures, some will remember what you did elsewhere, and a thread begins.</p>')}
  else b.innerHTML=bar+(m.diary.length?m.diary.slice().reverse().map(d=>entryHTML(d)).join(''):'<p class="muted">Nothing written yet. Every encounter you meet is noted here: who, where and when, what you chose, how it went, and any condition it left on you.</p>');
  b.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{view=x.dataset.v;reader=null;D.musicBack();W.render()});
  b.querySelector('[data-a=mus]').onchange=ev=>{UI.S.diaryMusic=ev.target.checked;UI.saveSettings();if(!ev.target.checked)D.musicBack();else if(reader)W.render()};
  b.querySelectorAll('[data-read]').forEach(x=>x.onclick=()=>{const L=m.diary;const i=L.findIndex(d=>d.id===+x.dataset.read);reader={list:L,i,title:''};W.render()});
  b.querySelectorAll('[data-thread]').forEach(x=>x.onclick=()=>{const ch=D.threads(m)[+x.dataset.thread];reader={list:ch,i:0,title:`${ch[0].title} → ${ch[ch.length-1].title}`};W.render()});
  const A=k=>b.querySelector(`[data-a=${k}]`);
  if(A('back'))A('back').onclick=()=>{view=reader.title?'threads':'diary';reader=null;D.musicBack();W.render()};
  if(A('prev'))A('prev').onclick=()=>{reader.i--;W.render()};if(A('next'))A('next').onclick=()=>{reader.i++;W.render()};
  if(A('onmap'))A('onmap').onclick=ev=>{ev.preventDefault();const L=reader.list,d=L[reader.i],prev=reader.i?L[reader.i-1]:null;UI.mapOverlay={until:Date.now()+180000,pins:L,cur:d,path:D.pathBetween(m,prev?prev.tr:d.tr-60,d.tr+1)};if(UI.mapFocus)UI.mapFocus(d.x,d.y);UI.open('map')}};
}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{build()}catch(e){console.error(e)}return r}}
// leaving the diary (closing it, or the menu) brings back the music of where you stand
setInterval(()=>{if(D._music&&!UI.isOpen('diary'))D.musicBack();D.trailTick()},2000);
// ---------- the whole explored map as one image, at full resolution (Settings → Saves) ----------
// 0.13.2: with land explored out to a ring (World map option) the export covers that whole disc; it is sampled from the generator, chunk by chunk, without freezing the game
function exportRing(g){const F=g.fog,C=SC.CH,R=Math.ceil(Math.sqrt(F.raR2));let a=Math.floor(-R/C),b=a,c=Math.floor(R/C),d=c;
 for(const k of F.chunks()){const [cx,cy]=k.split(':').map(Number);a=Math.min(a,cx);b=Math.min(b,cy);c=Math.max(c,cx);d=Math.max(d,cy)}
 const tw=(c-a+1)*C,th=(d-b+1)*C;let st=1;while(st<32&&((tw/st)>16000||(th/st)>16000||(tw/st)*(th/st)>1.6e8))st*=2;
 let S=1;if(st===1)while(S<16&&tw*(S+1)<=16000&&th*(S+1)<=16000&&tw*th*(S+1)*(S+1)<=1.6e8)S++;
 const n=C/st,cp=n*S;const cv=document.createElement('canvas');cv.width=(c-a+1)*cp;cv.height=(d-b+1)*cp;const x=cv.getContext('2d');x.fillStyle='#050403';x.fillRect(0,0,cv.width,cv.height);
 const todo=[];for(let cy=b;cy<=d;cy++)for(let cx=a;cx<=c;cx++){const nx=SC.clamp(0,cx*C,cx*C+C),ny=SC.clamp(0,cy*C,cy*C+C);if(nx*nx+ny*ny<=F.raR2||F.m.has(cx+':'+cy))todo.push([cx,cy])}
 UI.log(`Exporting the map out to ring ${F.ra}: ${todo.length} chunks…`);let i=0;const img=x.createImageData(cp,cp);
 const step=()=>{const t0=performance.now();while(i<todo.length&&performance.now()-t0<40){const [cx,cy]=todo[i++];const cols=g.world.sampleChunk(cx,cy,st);const D=img.data;D.fill(0);
   for(let j=0;j<n;j++)for(let q=0;q<n;q++){const X=cx*C+q*st,Y=cy*C+j*st;if(!F.isExp(X,Y))continue;const col=SC.rgb(cols[j*n+q]);for(let v=0;v<S;v++)for(let u=0;u<S;u++){const o=((j*S+v)*cp+q*S+u)*4;D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}}
   x.putImageData(img,(cx-a)*cp,(cy-b)*cp)}
  if(i<todo.length)return setTimeout(step,0);
  {const tx=(-a*C)*S/st,ty=(-b*C)*S/st;x.fillStyle='#ffd060';x.font=`${Math.max(14,S*2)}px serif`;x.fillText('✦ The Trunk',tx,ty)}
  cv.toBlob(bl=>{if(!bl)return UI.log('The map was too large to export in this browser.','bad');const u=URL.createObjectURL(bl);const l=document.createElement('a');l.href=u;l.download=`mash-map-${(g.code||'world').split('.')[0]}-ring${F.ra}.png`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
   UI.log(`Map exported: ${cv.width} × ${cv.height} px (${st>1?st+' tiles a pixel':S+' px a tile'}).`,'good')},'image/png')};
 step()}
D.exportMap=function(){const g=G();if(!g||!g.world)return UI.log('Start or join a world first.','bad');if(g.fog.ra)return exportRing(g);let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity,n=0;
 for(const k of g.fog.chunks()){const [cx,cy]=k.split(':').map(Number);a=Math.min(a,cx);b=Math.min(b,cy);c=Math.max(c,cx);d=Math.max(d,cy);n++}
 if(!n)return UI.log('Nothing explored yet.','bad');const tw=(c-a+1)*SC.CH,th=(d-b+1)*SC.CH;
 // 16 px a tile is the game's own resolution; larger worlds step down so the image stays within what browsers can make
 let S=16;while(S>1&&(tw*S>16000||th*S>16000||tw*th*S*S>2.4e8))S--;
 const cv=document.createElement('canvas');cv.width=tw*S;cv.height=th*S;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#050403';x.fillRect(0,0,cv.width,cv.height);
 const x0=a*SC.CH,y0=b*SC.CH,seed=g.world.seed;
 for(const k of g.fog.chunks()){const [cx,cy]=k.split(':').map(Number);for(let j=0;j<SC.CH;j++)for(let i=0;i<SC.CH;i++){const X=cx*SC.CH+i,Y=cy*SC.CH+j;if(!g.fog.isExp(X,Y))continue;
  const px=(X-x0)*S,py=(Y-y0)*S;const im=S>=4&&SC.mapTile?SC.mapTile(g.world.biome(X,Y),g.world.tile(X,Y),(SC.h2(X,Y,seed^5)*4)|0):null;if(im)x.drawImage(im,px,py,S,S);else{x.fillStyle=g.world.miniColor(X,Y);x.fillRect(px,py,S,S)}}}
 {const tx=(0-x0)*S,ty=(0-y0)*S;x.fillStyle='#ffd060';x.font=`${Math.max(14,S*2)}px serif`;x.fillText('✦ The Trunk',tx,ty)}
 cv.toBlob(bl=>{if(!bl)return UI.log('The map was too large to export in this browser.','bad');const u=URL.createObjectURL(bl);const l=document.createElement('a');l.href=u;l.download=`mash-map-${(g.code||'world').split('.')[0]}-${S}px.png`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
  UI.log(`Map exported: ${cv.width} × ${cv.height} px (${S} px a tile${S<16?', scaled down to fit':''}).`,'good')},'image/png')};
})();
