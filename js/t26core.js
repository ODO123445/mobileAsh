// mAsh 0.26.0 — Traditions, professions, Core Progression Locations, landmarks and travel (the GDD's 15–23 Dec 2026
// decisions, tested in the browser). Data and placement; the windows live in t26ui.js.
// - 41 traditions (factions, schools, fraternities, parties): 25 north of the line through the Trunk, 16 south; 33 hold
//   land in rings 6–17, the 8 most esoteric in rings 18–26 with envoys in rings 6–10. Territories are seeded per world.
// - Each has an ideology (three vices from a pool of 16, no two traditions alike; two virtues; two communal virtues;
//   three stances; weights 1–3), a chronology, a seat (one per tradition, with a gatekeeper who admits whoever carries
//   its token of passage) and 46 seeded members: 10 trainers in rings 6–10 (one per profession, they sell its goods and
//   train to Expert), 10 masters in rings 10–20 (train to Master), a gatekeeper, and 25 others (placeholder roles:
//   traders, job-givers, folk).
// - Core Progression Locations: four start points at the cardinal points around the Trunk (each teleports to the other
//   three), Calgacus by the north start point, Felix met in ring 12 and again in ring 14.
// - Wayposts (seat, fire, repair bench, water) seeded about every 600 tiles serve as transit locations (placeholder
//   until the transit vehicle is designed). Attunement gates every teleport and ride.
// Placeholders flagged in the GDD: the 33 tradition names not yet in the GDD, virtue and stance pools, member roles,
// wayposts as the transit network, profession ↔ mAsh skill mapping, the rescued first Nisse.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G;
const T=SC.T26={};

// ---------- the traditions (fixed lore; positions are per world) ----------
// The eight descended from Midgard relics are named in the GDD; the other 33 names are placeholders until the Lore Web list.
const NAMED=['Community of Theosophers','Golden Dawn','Taoist','Terra Taenarius','The Forum','Cartesian Priesthood','The Order of Isopsephy','The Pythagoreans'];
const PLACE=['Fellmark Wardens','Saltfjord Kin','Brekkur Smiths','The Iron Moot','Hollow Oak Lodge','Ravenward','The Ember Thing','Mossborn','The Tidewives','Skerry Reavers','Horn of Heimdal','The Mead Hall League',
 'Ashfold Cottars','Wolfcoat Brotherhood','The Weaving Sisters','Frostbound Chapter','Runestone Guild','The Bright Sea Compact','Ironwood Clans','Shepherds of Ymir','The Last Hearth','Fen Witches','Stonewright Order',
 'The Free Bönder','Gullveig Circle','Hrafn Scholars','The Ember Covenant','Barrowkeepers','Thornhedge Folk','The Salt Moot','Skald Hall','The Green Thing','Wyrd Readers'];
const FACTOR=['biophysical conditions','creativity','political-economic forces','power and agency','biological roots'];
const VICES=['slavery','xenophobia','exploitation','racism','raiding','blood-feud','oath-breaking','exposing infants','human sacrifice','caste rule','níð-shaming','hoarding','cruelty to captives','malicious seiðr','might makes right','forced conversion'];
const VIRTUES=['courage','hospitality','honesty','loyalty','generosity','wisdom','temperance','perseverance','justice','piety','craftsmanship','mercy'];
const COMMUNAL=['guest-right','the commons','restitution','common defence','shared harvest','the open moot'];
const STANCES=['óðal land right','self-ownership','bound bargains','armed freedom','common pasture','free speech at the moot','private hoard right','kin-owned land'];
const EVENTS=['a famine that halved the halls','a war with a neighbouring tradition','a schism over the old rites','a pact sworn at a Thing','the founding of the seat','a great flood','a plague from the south','a raid that took their best smiths',
 'a golden age of trade','the loss of a sacred relic','a winter that lasted three years','the rise of a great leader','the betrayal of an ally','the opening of a new Bridge route','a migration from the outer rings','a peace bought with silver'];
// professions (GDD 15 Dec 2026) and the mAsh skill each reads (placeholder mapping: mAsh has seven skills)
T.PROFS=[
 {id:'ws',n:'Weapon Smith',sk:0,kind:10,sell:['w.sword','w.axe','w.spear','w.mace','w.dagger','w.bow','ing.1','ing.2']},
 {id:'as',n:'Armour Smith',sk:0,kind:10,sell:['a.head','a.body','a.legs','a.hands','a.feet','a.shield','mat.leather','ing.1']},
 {id:'ts',n:'Tool Smith',sk:0,kind:10,sell:['misc.torch','misc.chest','misc.crate','misc.barrel','bag.2','bag.3','ing.1','mat.twig']},
 {id:'al',n:'Alchemist',sk:4,kind:5,sell:['pot','liq.blood','misc.mead','mat.heartsap'],init:true},
 {id:'bo',n:'Botanist',sk:1,kind:0,sell:['fl.*','mat.fibre','mat.bark','misc.bread'],init:true},
 {id:'wz',n:'Wizard',sk:5,kind:4,sell:['misc.scroll','rel.*','gem.*']},
 {id:'hu',n:'Hunter',sk:2,kind:2,sell:['w.bow','mat.hide','mat.leather','misc.meat','fa.*']},
 {id:'sk',n:'Skald',sk:3,kind:1,sell:['misc.journal','misc.scroll','misc.mead']},
 {id:'sc',n:'Schaman',sk:3,kind:17,sell:['rel.*','mat.heartsap','fos.*','liq.blood']},
 {id:'co',n:'Collector',sk:6,kind:3,sell:['gem.*','rare.*','mi.*','fos.*']}];
T.EXPERT=15;T.MASTER=30;            // mAsh skill levels that a trainer and a master ask for (placeholder thresholds)
const hs=(...a)=>SC.hseed(...a);
const rng=s=>SC.rng(s);
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuffle=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function lore(){if(T.TR)return T.TR;const R=rng(hs(7,'trad-lore'));const used=new Set();const TR=[];
 const names=NAMED.map(n=>[n,1]).concat(PLACE.map(n=>[n,0]));
 names.forEach(([n,named],i)=>{const r=rng(hs(11,'trad',i));let v;for(let k=0;k<50;k++){v=shuffle(r,VICES).slice(0,3).sort();if(!used.has(v.join('|')))break}used.add(v.join('|'));
  const w=()=>1+Math.floor(r()*3);const syl=[];for(let k=0;k<6;k++)syl.push(pick(r,['al','ei','ur','ma','ko','sig','thor','hild','run','vé','dag','ein','frey','ger','hal','is','jor','kol','lof','mund','nar','odd','rag','sol','tor','ulf','vald','ynn','ast','bjo','brand','dis','eyr','gud','hrafn','ing','ket','leif','orm','ste']));
  const years=150+Math.floor(r()*851);const ev=shuffle(r,EVENTS).slice(0,12).map((e,k)=>({y:Math.round(years*(k+1)/13+(r()-.5)*years/26),e})).sort((a,b)=>a.y-b.y);
  TR.push({i,name:n,named:!!named,eso:!!named,factor:named?'relics and knowledge from Midgard':pick(r,FACTOR),
   vices:v.map(x=>[x,w()]),virtues:shuffle(r,VIRTUES).slice(0,2).map(x=>[x,w()]),communal:shuffle(r,COMMUNAL).slice(0,2).map(x=>[x,w()]),stances:shuffle(r,STANCES).slice(0,3),
   syl,years,events:ev,hue:Math.floor(r()*360)})});
 // the eight most esoteric (placeholder: the Midgard-descended eight) — 5 north, 3 south; ordinary 20 north, 13 south
 const eso=TR.filter(t=>t.eso),ord=TR.filter(t=>!t.eso);
 eso.forEach((t,k)=>t.half=k<5?'N':'S');ord.forEach((t,k)=>t.half=k<20?'N':'S');
 T.TR=TR;return TR}
T.lore=lore;
// token items, one per tradition
function defineItems(){for(const t of lore()){const id='tok.'+t.i;if(SC.ITEMS[id])continue;SC.ITEMS[id]={id,name:'Token of passage: '+t.name,cat:'misc',icon:'coin',col:[`hsl(${t.hue},45%,62%)`,`hsl(${t.hue},40%,32%)`],stack:true,val:2,
 desc:`Shown at the seat of ${t.name}, its gatekeeper lets you in. Earned from its members, by trade or by doing a job for one of them.`}}}

// ---------- per-world layout: territories, seats, members, CPL ----------
const TAU=Math.PI*2;
T.radAt=(ring,u)=>SC.ringRadius(ring-1)*Math.pow(SC.RING.PHI||SC.RING.G,SC.clamp(u,0,.999));
const polar=(a,rad)=>[Math.round(Math.cos(a)*rad),Math.round(Math.sin(a)*rad)];
// north is up the screen (y < 0): angles in (−π, 0); south: (0, π)
function sectors(R,list,half,lo,hi){const ws=list.map(()=>.7+R()*.6),sum=ws.reduce((a,b)=>a+b,0);let a=half==='N'?-Math.PI:0;const span=Math.PI;
 list.forEach((t,k)=>{const w=span*ws[k]/sum;t.a0=a;t.a1=a+w;t.r0=lo;t.r1=hi;a+=w})}
T.world=function(W){W=W||(G()&&G().world);if(!W)return null;const key=String(W.seed);if(T._w&&T._w.key===key)return T._w;lore();defineItems();
 const R=rng(hs(W.seed,'t26'));const TR=T.TR.map(t=>Object.assign({},t));const by=h=>TR.filter(t=>t.half===h);
 for(const h of ['N','S']){const ord=shuffle(R,by(h).filter(t=>!t.eso)),eso=shuffle(R,by(h).filter(t=>t.eso));
  const inner=ord.slice(0,Math.ceil(ord.length/2)),outer=ord.slice(Math.ceil(ord.length/2));sectors(R,inner,h,6,11);sectors(R,outer,h,12,17);sectors(R,eso,h,18,26)}
 const L={key,TR,pts:[],byChunk:new Map(),members:[],starts:[],cpl:[]};
 const add=p=>{L.pts.push(p);const k=SC.cof(p.x)+','+SC.cof(p.y);let a=L.byChunk.get(k);if(!a)L.byChunk.set(k,a=[]);a.push(p)};
 const inSector=(r,t,lo,hi)=>{const a=t.a0+(t.a1-t.a0)*(.12+.76*r());const ring=lo+Math.floor(r()*(hi-lo+1));return polar(a,T.radAt(ring,.15+.7*r()))};
 for(const t of TR){const r=rng(hs(W.seed,'t26m',t.i));const mid=(t.a0+t.a1)/2+(r()-.5)*(t.a1-t.a0)*.3;const sr=Math.round((t.r0+t.r1)/2);const S=polar(mid,T.radAt(sr,.5));
  t.seat={x:S[0],y:S[1],ring:sr};
  add({k:'seat',t:t.i,x:S[0]+4,y:S[1]+3,ax:S[0],ay:S[1]});
  const mem=[];const nm=()=>{const s=t.syl;const a=s[Math.floor(r()*s.length)],b=s[Math.floor(r()*s.length)];const n=(a+b).replace(/(.)\1\1/,'$1$1');return n[0].toUpperCase()+n.slice(1)+(r()<.5?'':' '+pick(r,['the Elder','the Younger','Ironhand','Far-Walker','Silver-Tongue','of the Seat','Runecarver','the Quiet']))};
  for(let i=0;i<46;i++){let role,prof=-1,pos;
   if(i<10){role='trainer';prof=i;pos=inSector(r,t,6,10)}else if(i<20){role='master';prof=i-10;pos=inSector(r,t,10,20)}
   else if(i===20){role='gate';pos=[S[0]+1,S[1]+3]}else if(i<26){role=['head','lawspeaker','envoy','envoy','trader'][i-21];pos=[S[0]-6+(i-21)*3,S[1]+5+(i%2)]}
   else{role=i%4===0?'jobs':i%4===1?'trader':'folk';pos=inSector(r,t,t.r0,t.r1)}
   const P=T.PROFS[prof];const kind=P?P.kind:role==='gate'?14:role==='trader'?3:role==='jobs'?16:role==='head'||role==='lawspeaker'?17:role==='envoy'?1:pick(r,[0,1,2,16,17]);
   const m={k:'mem',t:t.i,i,name:nm(),role,prof,x:pos[0],y:pos[1],kind};mem.push(m);add(m)}
  t.members=mem;L.members.push(...mem)}
 // Core Progression Locations: four start points round the Trunk, Calgacus at the north one, Felix in rings 12 and 14
 const sr=SC.ringRadius(5)+14;['North','East','South','West'].forEach((n,k)=>{const a=[-Math.PI/2,0,Math.PI/2,Math.PI][k];const p=polar(a,sr);
  const s={k:'start',n,x:p[0],y:p[1],ring:SC.ringAt(p[0],p[1])};L.starts.push(s);add(s);
  add({k:'mem',t:-1,i:100+k,name:['Hrodny','Ketil','Asgerd','Brandr'][k]+' the Trader',role:'trader',prof:-1,x:p[0]+3,y:p[1]+1,kind:3,cpl:'trader'})});
 {const s=L.starts[0];add({k:'mem',t:-1,i:200,name:'Calgacus',role:'cpl',prof:-1,x:s.x-3,y:s.y+1,kind:17,cpl:'calgacus'})}
 {const a=-Math.PI/4+(R()-.5)*.6;for(const [ring,n] of [[12,0],[14,1]]){const p=polar(a+(n?.08:0),T.radAt(ring,.4));add({k:'mem',t:-1,i:210+n,name:'Felix',role:'cpl',prof:-1,x:p[0],y:p[1],kind:16,cpl:n?'felix2':'felix1'})}}
 T._w=L;return L};
// a tradition's territory, from position (ring and angle)
T.at=function(x,y){const L=T.world();if(!L)return null;if(SC.D26&&SC.D26.depth(x)>0)return null;const ring=SC.ringAt(x,y);if(ring<6)return null;const a=Math.atan2(y,x);
 for(const t of L.TR)if(ring>=t.r0&&ring<=t.r1&&a>=t.a0&&a<t.a1)return t;return null};
T.trad=i=>{const L=T.world();return L&&i>=0?L.TR[i]:null};

// ---------- wayposts: seat, fire, repair bench and water, about every 600 tiles (transit locations for now) ----------
T.WCELL=600;
T.wayCell=function(W,gx,gy){const r=rng(hs(W.seed,'way',gx,gy));const x=Math.round((gx+.2+.6*r())*T.WCELL),y=Math.round((gy+.2+.6*r())*T.WCELL);const ring=SC.ringAt(x,y);
 if(ring<6||ring>26||r()<.25)return null;return {k:'way',x,y,ring,key:'w'+gx+','+gy,name:wayName(W,gx,gy)}};
const WN1=['Grey','Elk','Raven','Moss','Stone','Birch','Wolf','Ember','Frost','Salt','Ash','Thorn','Mead','Bright','Long','Old'],WN2=['ford','stead','cairn','gate','well','post','rest','bench','hearth','stile','watch','marker'];
function wayName(W,gx,gy){const r=rng(hs(W.seed,'wayn',gx,gy));return pick(r,WN1)+pick(r,WN2)}
T.waysIn=function(W,x0,y0,x1,y1){const out=[];const c=T.WCELL;for(let gy=Math.floor(y0/c);gy<=Math.floor(y1/c);gy++)for(let gx=Math.floor(x0/c);gx<=Math.floor(x1/c);gx++){const w=T.wayCell(W,gx,gy);if(w&&w.x>=x0&&w.x<=x1&&w.y>=y0&&w.y<=y1)out.push(w)}return out};
// the waypost's furniture around its signpost: [dx,dy,sprite]; the fire is a real campfire
T.WAYPROPS=[[-2,0,'bench'],[-1,1,'chopping_block'],[1,1,'water_trough'],[0,-1,'lamp_post']];
T.SEATPROPS=[[5,2,'notice_board'],[-1,2,'lamp_post']];

// ---------- putting it in the world: points become POIs in their chunk, on the nearest free tile ----------
{const Wp=SC.World.prototype;const og=Wp.genPois;Wp.genPois=function(c){const r=og.apply(this,arguments);try{inject(this,c)}catch(e){console.error(e)}return r}}
function inject(W,c){const L=T.world(W);if(!L)return;const CH=SC.CH,x0=c.cx*CH,y0=c.cy*CH;const TK=SC.TK;
 const free=(x,y)=>{const i=x-x0,j=y-y0;if(i<0||j<0||i>=CH||j>=CH)return false;const t=c.t[j*CH+i];if(t===TK.MIST||t===TK.WATER||t===TK.DEEP||W.solidKind(t,c.b[j*CH+i]))return false;return !c.pm.has(j*CH+i)};
 const near=(x,y,rmax)=>{for(let r=0;r<=rmax;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;if(free(x+i,y+j))return [x+i,y+j]}return null};
 const put=p=>{p.key=p.x+','+p.y;c.pois.push(p);c.pm.set((p.y-y0)*CH+(p.x-x0),p)};
 const list=(L.byChunk.get(c.cx+','+c.cy)||[]).slice();for(const w of T.waysIn(W,x0,y0,x0+CH-1,y0+CH-1))list.push(w);
 for(const p of list){const at=near(p.x,p.y,6);if(!at)continue;
  if(p.k==='mem'){const t=p.t>=0?L.TR[p.t]:null;const K=SC.NPCKINDS[p.kind]||{};const role={trainer:'trainer',master:'master',gate:'gatekeeper',trader:'trader',jobs:'has work',folk:'',cpl:'',head:'head of the tradition',lawspeaker:'lawspeaker',envoy:'envoy'}[p.role];
   const prof=p.prof>=0?T.PROFS[p.prof].n:'';put({k:'npc',x:at[0],y:at[1],kind:p.kind,t:'hum',name:p.name,title:p.name+(t?' of '+t.name:'')+(prof?', '+prof+' '+role:role?', '+role:''),desc:[0,0],disp:'friendly',lvl:SC.levelAt(at[0],at[1]),solid:1,tm:{t:p.t,i:p.i,role:p.role,prof:p.prof,cpl:p.cpl||''}})}
  else if(p.k==='seat'){put({k:'seat',k26:1,x:at[0],y:at[1],t:p.t,solid:1,ax:p.ax,ay:p.ay})}
  else if(p.k==='start'){put({k:'start',k26:1,x:at[0],y:at[1],n:p.n,solid:1,sk:'start:'+p.n})}
  else if(p.k==='way'){put({k:'way',k26:1,x:at[0],y:at[1],solid:1,name:p.name,wk:p.key,ring:p.ring});const f=near(at[0]+2,at[1],2);if(f)put({k:'fire',x:f[0],y:f[1],solid:1})}}}
// the seat hall's footprint and the furniture are solid
T.solidAt=function(W,x,y){const L=T.world(W);if(!L)return false;
 for(const p of (L.byChunk.get(SC.cof(x)+','+SC.cof(y))||[]))if(p.k==='seat'&&x>=p.ax&&x<p.ax+4&&y>=p.ay&&y<p.ay+3)return true;
 for(const w of T.waysIn(W,x-2,y-1,x+2,y+1))for(const [dx,dy] of T.WAYPROPS)if(w.x+dx===x&&w.y+dy===y)return true;return false};
{const wrap=()=>{const Wp=SC.World.prototype;if(Wp.solid._t26)return;const o=Wp.solid;Wp.solid=function(x,y){if(o.call(this,x,y))return true;try{return T.solidAt(this,x,y)}catch(e){return false}};Wp.solid._t26=1};wrap();setTimeout(wrap,0)}

// ---------- drawing the halls, wayposts and start points (village sprites) ----------
{const V=SC.Village;if(V&&V.begin){const ob=V.begin;V.begin=function(R,x0,y0,x1,y1){const r=ob.apply(this,arguments);try{draw(x0,y0,x1,y1)}catch(e){}return r}}}
T.draw=draw;function draw(x0,y0,x1,y1){const V=SC.Village,M=V.M;if(!M)return;const W=G().world;const L=T.world(W);if(!L)return;const q=(name,x,y,scale)=>{const o=M[name];if(!o)return;const s=scale||1;V.q.push([o,x*16+8-o.w*s/2,y*16+15-o.h*s,o.w*s,o.h*s,y+.99])};
 for(const p of L.pts){if(p.x<x0-6||p.x>x1+6||p.y<y0-6||p.y>y1+6)continue;
  if(p.k==='seat'){const t=L.TR[p.t];const o=M[['cottage_slate','cottage_clay','cottage_thatch'][t.i%3]];const s=64/o.w;V.q.push([o,p.ax*16,(p.ay+3)*16-o.h*s+2,o.w*s,o.h*s,p.ay+2.99]);for(const [dx,dy,n] of T.SEATPROPS)q(n,p.ax+dx,p.ay+dy)}
  else if(p.k==='start'){q('signpost',p.x,p.y);q('lamp_post',p.x-1,p.y-1)}}
 {const e=T.ext(),sn=SC.C26&&SC.C26.snare();if(sn&&e&&!e.chip){const [x,y]=sn;if(x>=x0-2&&x<=x1+2&&y>=y0-2&&y<=y1+2){q('fence_rail',x,y);q('sack_pile',x,y)}}}
 for(const po of W.nearbyPois(Math.round((x0+x1)/2),Math.round((y0+y1)/2),Math.ceil(Math.max(x1-x0,y1-y0)/2)+2)){if(po.k==='cave'||(po.k==='stair'&&!po.up))q('well',po.x,po.y,1.3);else if(po.k==='stair')q('lamp_post',po.x,po.y);else if(po.k==='repair')q('leaning_tools',po.x,po.y);else if(po.k==='statue')q(po.spr||'scarecrow',po.x,po.y,1.2);else if(po.k==='forge'){q('chopping_block',po.x,po.y);q('barrel',po.x+1,po.y)}else if(po.k==='outpost'&&po.spr)q(po.spr,po.x,po.y)}
 for(const w of T.waysIn(W,x0-4,y0-4,x1+4,y1+4)){q('signpost',w.x,w.y);for(const [dx,dy,n] of T.WAYPROPS)q(n,w.x+dx,w.y+dy)}}

// ---------- the character's own records (saved in the character) ----------
T.ext=function(){const m=G()&&G().me;if(!m)return null;m.ext=m.ext||{};const e=m.ext;e.att=e.att||{};e.prof=e.prof||{};e.init=e.init||{};e.jobs=e.jobs||[];e.met=e.met||{};e.known=e.known||{};if(e.chip==null)e.chip=1;return e};
T.attW=function(){const e=T.ext();if(!e)return null;const k=String(G().world.seed);return e.att[k]=e.att[k]||{re:{},cr:{},run:null}};

// ---------- attunement (GDD 23 Dec 2026): an anchor works once reached; one in ring N also needs an unbroken crossing
// of ring N−1 (inner edge to outer edge, no jumps). Rings 1–6 need only to have been reached. ----------
T.JUMP=12;   // tiles per quarter second: anything faster than the fastest legal travel breaks a crossing
let last=null;
T.broke=function(){const A=T.attW();if(A&&A.run)A.run.ok=false;last=null};
T.tick=function(){const g=G();if(!g||!g.inGame||!g.me||!g.world)return;const m=g.me,A=T.attW();if(!A)return;const ring=SC.ringAt(m.x,m.y);
 const SX=v=>SC.D26?SC.D26.sx(v):v;if(last){const d=Math.max(Math.abs(SX(m.x)-SX(last.x)),Math.abs(m.y-last.y));if(d>T.JUMP&&A.run)A.run.ok=false;
  if(ring!==last.ring){if(ring===last.ring+1){if(A.run&&A.run.ring===last.ring&&A.run.ok){A.cr[last.ring]=1;UI&&SC.UI.log(`Crossed ring ${last.ring} unbroken: anchors in ring ${ring} can now take you.`,'good')}A.run={ring,ok:d<=T.JUMP}}
   else A.run={ring,ok:false}}}
 else if(!A.run)A.run={ring,ok:false};
 last={x:m.x,y:m.y,ring};
 // reaching anchors: start points and wayposts within 3 tiles
 const L=T.world();if(!L)return;const near=(x,y)=>Math.max(Math.abs(x-m.x),Math.abs(y-m.y))<=3;
 for(const s of L.starts)if(near(s.x,s.y)&&!A.re['start:'+s.n]){A.re['start:'+s.n]=[s.x,s.y,s.ring,s.n+' start point'];SC.UI.log(`You touch the ${s.n} start point's stone. You can travel here from the others.`,'good')}
 for(const w of T.waysIn(g.world,m.x-3,m.y-3,m.x+3,m.y+3))if(!A.re[w.key]){A.re[w.key]=[w.x,w.y,w.ring,w.name];SC.UI.log(`${w.name} waypost: you can ride here from any waypost you have reached.`,'good')}
 // discovering traditions by walking their land
 const t=T.at(m.x,m.y);const e=T.ext();if(t&&!e.known[t.i]){e.known[t.i]=1;SC.UI.log(`You enter the lands of ${t.name}.`,'good')}
 if(t!==T._inT){T._inT=t;const el=document.getElementById('hbSub');if(el&&t)el.title='Lands of '+t.name}};
setInterval(()=>{try{T.tick()}catch(e){}},250);
T.attuned=function(key){const A=T.attW();if(!A)return false;const a=A.re[key];if(!a)return false;const ring=a[2];return ring<=6||!!A.cr[ring-1]};
T.why=function(key){const A=T.attW();const a=A&&A.re[key];if(!a)return 'not reached yet';const ring=a[2];return ring<=6||A.cr[ring-1]?'':`needs an unbroken crossing of ring ${ring-1}`};
// any travel that skips the ground breaks the crossing in progress
{const wrapTp=()=>{const g=SC.game;if(!g||!g.teleport||g._t26)return false;const o=g.teleport;g.teleport=function(){T.broke();return o.apply(this,arguments)};g._t26=1;return true};if(!wrapTp()){const iv=setInterval(()=>{if(wrapTp())clearInterval(iv)},250)}}

// ---------- professions ----------
T.rank=function(p){const e=T.ext();return (e&&e.prof[T.PROFS[p].id])||''};
T.skillLv=function(p){const m=G().me;return SC.skLv(m.sk[T.PROFS[p].sk])};
T.titles=function(){const e=T.ext();if(!e)return [];return T.PROFS.filter(P=>e.prof[P.id]).map(P=>(e.prof[P.id]==='master'?'Master ':'')+P.n)};

// ---------- trade: seeded stock per member and game day, prices by ring and ideology ----------
const famOf=s=>{if(s.endsWith('.*')){const f=s.slice(0,-2)+'.';const ids=Object.keys(SC.ITEMS).filter(k=>k.startsWith(f));return ids}return SC.ITEMS[s]?[s]:[]};
T.priceMul=function(t){const tr=t>=0?T.trad(t):null;let k=1;if(tr){for(const [v,w] of tr.vices){if(v==='hoarding')k+=.08*w;if(v==='exploitation')k+=.06*w;if(v==='xenophobia')k+=.05*w}for(const [v,w] of tr.communal){if(v==='guest-right')k-=.04*w;if(v==='shared harvest')k-=.03*w}}return Math.max(.7,k)};
T.day=()=>{const g=G();return Math.floor(((g&&g.host&&g.host.time)||Date.now())/600000)};
T.stock=function(po){const tm=po.tm;const r=rng(hs(G().world.seed,'stock',tm.t,tm.i,T.day()));let pool=[];
 if(tm.prof>=0)for(const s of T.PROFS[tm.prof].sell)pool.push(...famOf(s));else pool=['misc.bread','misc.meat','misc.mead','misc.torch','pot','mat.leather','ing.1','bag.2','misc.crate','mat.wood','mat.fibre','misc.scroll'].filter(k=>SC.ITEMS[k]);
 const ring=SC.ringAt(po.x,po.y);const out=[];const n=8+Math.floor(r()*5);
 const seen=new Set();for(let k=0;k<n*3&&out.length<n&&pool.length;k++){const id=pick(r,pool);if(seen.has(id)&&seen.size<pool.length)continue;seen.add(id);const B=SC.ITEMS[id];const q=SC.clamp(Math.round(30+ring*2+r()*30),1,99);const it=SC.mkItem(id,{q,k:B.stack?1+Math.floor(r()*5):1});out.push(it)}
 if(tm.t>=0&&tm.role!=='gate')out.push(SC.mkItem('tok.'+tm.t,{k:1}));return out};
T.buyPrice=function(it,po){if(it.b.startsWith('tok.'))return SC.R26?SC.R26.service(40+SC.ringAt(po.x,po.y)*6,po.tm.t):40;return SC.R26?SC.R26.buy(it,po):Math.max(1,SC.stats(it).val||1)};
T.sellPrice=function(it,po){return SC.R26?SC.R26.sell(it,po):Math.floor(Math.max(1,SC.stats(it).val||1)*(it.k||1)*.5)};
T.bought=function(po){const e=T.ext();const k=G().world.seed+':'+po.tm.t+':'+po.tm.i+':'+T.day();e.bought=e.bought||{};if(e.boughtDay!==T.day()){e.bought={};e.boughtDay=T.day()}return e.bought[k]=e.bought[k]||{}};

// ---------- jobs from encounters (parked for Ash until after alpha; tested here): bring materials, earn silver and a token ----------
const JOBMATS=['mat.wood','mat.hide','mat.fibre','mat.bark','mat.twig','ore.1','ore.2','mat.leather'];
T.jobFor=function(po){const r=rng(hs(G().world.seed,'job',po.tm.t,po.tm.i,Math.floor(T.day()/6)));const id=pick(r,JOBMATS.filter(k=>SC.ITEMS[k]));const n=5+Math.floor(r()*11);const ring=SC.ringAt(po.x,po.y);
 return {id:'j'+po.tm.t+'.'+po.tm.i+'.'+Math.floor(T.day()/6),giver:po.title||po.name,t:po.tm.t,x:po.x,y:po.y,mat:id,n,reward:Math.round(n*(6+ring*1.5)),done:0}};
T.countOf=function(id){const m=G().me;let n=0;for(const it of m.inv)if(it&&it.b===id)n+=it.k||1;return n};
T.takeN=function(id,n){const m=G().me;for(let i=0;i<m.inv.length&&n>0;i++){const it=m.inv[i];if(!it||it.b!==id)continue;const t=Math.min(n,it.k||1);it.k=(it.k||1)-t;n-=t;if(it.k<=0)m.inv[i]=null}return n<=0};

// ---------- first Nisse: rescued, not given (GDD 19 Dec 2026). A snared Nisse waits by the world's centre camp ----------
T.snare=function(){const W=G()&&G().world;if(!W)return null;const S=W.spawn;return [S[0]+5,S[1]-3]};
// (0.26.2: the snare moved into a Trunk tunnel; see c26.js)
})();
