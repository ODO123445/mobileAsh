// mAsh — game state, netcode, input, render loop, inventory logic, saves
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI,TK=SC.TK,CH=SC.CH;
const $=id=>document.getElementById(id);
const now=()=>performance.now();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('');
const clean=s=>String(s||'').replace(/[^\w \-']/g,'').trim().slice(0,14)||'Traveler';

// ---------- fog of war (explored tiles, per world) ----------
class Fog{constructor(){this.m=new Map();this.v=new Map();this.ra=0;this.raR2=0}
 // 0.13.2: ra = everything out to the end of that ring counts as explored (World map option), kept apart from what you walked
 setRing(n){n=SC.clamp(n|0,0,SC.RING.N);this.ra=n;const R=n?SC.RING.R[n]:0;this.raR2=R*R;this.rav=(this.rav|0)+1}
 isExp(x,y){if(SC.Console&&SC.Console.flags.exploremap)return 1;if(this.ra&&x*x+y*y<=this.raR2)return 1;const cx=SC.cof(x),cy=SC.cof(y);const a=this.m.get(cx+':'+cy);return a?a[(y-cy*CH)*CH+(x-cx*CH)]:0}
 reveal(x,y,r){const r2=r*r;const touched=new Set();for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r2)continue;const X=x+i,Y=y+j,cx=SC.cof(X),cy=SC.cof(Y),k=cx+':'+cy;
  let a=this.m.get(k);if(!a){a=new Uint8Array(CH*CH);this.m.set(k,a)}const o=(Y-cy*CH)*CH+(X-cx*CH);if(!a[o]){a[o]=1;touched.add(k)}}
  for(const k of touched)this.v.set(k,(this.v.get(k)|0)+1);if(touched.size)this.gv=(this.gv|0)+1;return touched.size}
 ver(cx,cy){return (this.v.get(cx+':'+cy)|0)+(this.rav|0)*100000}
 chunks(){return this.m.keys()}
 save(){const o={};for(const [k,a] of this.m){const b=new Uint8Array(128);for(let i=0;i<1024;i++)if(a[i])b[i>>3]|=1<<(i&7);o[k]=SC.b64(b)}if(this.ra)o._ra=this.ra;return o}
 // 0.13.2: a shared map adds to yours (bits are only ever set); returns how many chunks gained ground
 merge(o){let n=0;for(const k in o||{}){if(k[0]==='_')continue;if(!/^-?\d+:-?\d+$/.test(k))continue;const b=SC.unb64(String(o[k]));let a=this.m.get(k),ch=false;if(!a){a=new Uint8Array(1024)}for(let i=0;i<1024;i++)if(!a[i]&&((b[i>>3]>>(i&7))&1)){a[i]=1;ch=true}if(ch){this.m.set(k,a);this.v.set(k,(this.v.get(k)|0)+1);n++}}if(o&&o._ra>this.ra)this.setRing(o._ra);return n}
 load(o){this.m.clear();this.setRing(o&&o._ra|0);for(const k in o||{}){if(k[0]==='_')continue;const b=SC.unb64(o[k]);const a=new Uint8Array(1024);for(let i=0;i<1024;i++)a[i]=(b[i>>3]>>(i&7))&1;this.m.set(k,a)}}}

// ---------- state ----------
SC.showName=(n,nk)=>nk&&nk!==n?`${nk} (${n})`:n;   // 0.12.2: a nickname shows first, the permanent name beside it
const G=SC.G={inGame:false,nick:'',name:'Traveler',col:0,me:null,world:null,host:null,isHost:false,code:'',myId:null,hostId:null,roomH:null,fog:new Fog(),
 peers:new Map(),peerList:[],prender:new Map(),mons:new Map(),encs:[],encDismissed:new Set(),encSeen:new Set(),chest:null,q:[],seq:0,say:[],saySeq:0,saySeen:new Map(),evSeen:0,fxSeen:0,floats:[],
 hostTime:0,hostTimeAt:0,dirty:true,lastSend:0,zoomMul:1,derived:{atk:2,arm:0,magic:0,mc:0,sight:6,find:0,reach:1,cd:380},lastBiome:-1,cam:{x:0,y:0},camSnap:false,path:null,view:null,pendingTake:new Map(),tentF:new Map(),rules:{tameAll:true},mist:{c:[0,0,0],a:0,s:1,v:0}};
let NET=null,R=null;SC._NET=()=>NET;   // 0.30.21: Co-op session reads link stats
const game=SC.game={};

// ---------- networking ----------
// 0.30.17: a Branch's local direction (0..1 for 0..180°), from the Branch tiles within 3 tiles, snapped to 16 steps so neighbours agree
{const BD=new Map();let bdSeed=null;SC.branchDir=function(W,x,y){if(bdSeed!==W.seed){BD.clear();bdSeed=W.seed}const k=x+','+y;let v=BD.get(k);if(v!==undefined)return v;
 const P=SC.TK.PATH;let sxx=0,syy=0,sxy=0,n=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(W.tile(x+dx,y+dy)===P){sxx+=dx*dx;syy+=dy*dy;sxy+=dx*dy;n++}
 let a=n>2?.5*Math.atan2(2*sxy,sxx-syy):Math.atan2(y,x);a=((a%Math.PI)+Math.PI)%Math.PI;v=Math.round(a/Math.PI*16)%16/16;if(BD.size>60000)BD.clear();BD.set(k,v);return v}}
function wrapRoom(r){return{setPresence(o){return r.presence(o).catch(e=>console.warn('presence',e&&e.code,e&&e.message))},
 onPeers(f){return r.onPeers(ch=>f(ch.peers.map(p=>({id:p.peer,isMe:p.sameTab,presence:p.presence||{}}))),e=>{console.warn('room',e);netLost(e&&e.code)})},leave(){return r.leave().catch(()=>{})}}}
function bcNet(){if(typeof BroadcastChannel==='undefined')return {kind:'offline',me:rid(),join:async()=>null};const me=rid();
 return {kind:'bc',me,join:async name=>{const ch=new BroadcastChannel('mash-'+name),peers=new Map();let mine={},cb=null;
  const emit=()=>{const t=Date.now();for(const [id,p] of peers)if(t-p.last>4500)peers.delete(id);if(cb)cb([{id:me,isMe:true,presence:mine}].concat([...peers].map(([id,p])=>({id,isMe:false,presence:p.presence}))))};
  ch.onmessage=e=>{const d=e.data;if(!d||d.id===me)return;if(d.bye)peers.delete(d.id);else{peers.set(d.id,{presence:d.p||{},last:Date.now()});if(d.hello)ch.postMessage({id:me,p:mine})}emit()};
  const hb=setInterval(()=>{ch.postMessage({id:me,p:mine});emit()},1000);ch.postMessage({id:me,p:mine,hello:true});const bye=()=>ch.postMessage({id:me,bye:true});addEventListener('pagehide',bye);
  return {setPresence(o){mine=Object.assign({},mine,o);ch.postMessage({id:me,p:mine})},onPeers(f){cb=f;setTimeout(emit,0);return()=>{cb=null}},leave(){bye();clearInterval(hb);removeEventListener('pagehide',bye);ch.close();cb=null}}}}}
// ---------- peer-to-peer (standalone build): the host relays everyone's state ----------
// ---------- relay (TURN) ----------
// iceServers = STUN + the site's relay (config.js) + the player's own relay (Network settings); a credentials URL is fetched once
SC.Relay={get(){try{return JSON.parse(localStorage.getItem('mash.relay')||'null')||{}}catch(e){return {}}},set(o){try{localStorage.setItem('mash.relay',JSON.stringify(o||{}))}catch(e){}},fetched:[],status:''};
SC.Relay.build=async function(){const R=SC.Relay,me=R.get();const list=(SC.ICE||[]).slice().concat(SC.TURN||[]);
 if(me.url&&/^turns?:/.test(me.url))list.push({urls:me.url,username:me.user||'',credential:me.pass||''});
 R.fetched=[];R.status='';for(const api of [SC.TURN_API,me.api].filter(Boolean)){try{const c=new AbortController();const t=setTimeout(()=>c.abort(),6000);const r=await fetch(api,{signal:c.signal});clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);
   const j=await r.json();const arr=Array.isArray(j)?j:(j.iceServers||[]);if(!arr.length)throw new Error('no servers in reply');R.fetched.push(...arr);list.push(...arr)}catch(e){R.status='Relay credentials could not be fetched ('+(e.message||e)+').'}}
 R.ice=list;if(NET&&NET.peer&&NET.peer.options){NET.peer.options.config=Object.assign({},NET.peer.options.config,{iceServers:list})}return list};
SC.Relay.hasTurn=()=>(SC.Relay.ice||[]).some(s=>[].concat(s.urls||s.url||[]).some(u=>/^turns?:/.test(u)));
// checks the relay by gathering candidates through it only
SC.Relay.test=async function(){const ice=await SC.Relay.build();const turn=ice.filter(s=>[].concat(s.urls||s.url||[]).some(u=>/^turns?:/.test(u)));if(!turn.length)return {ok:false,msg:'No relay is set up yet.'};
 return new Promise(res=>{let pc;try{pc=new RTCPeerConnection({iceServers:turn,iceTransportPolicy:'relay'})}catch(e){return res({ok:false,msg:'This browser refused the relay settings: '+e.message})}
  let done=false;const fin=r=>{if(done)return;done=true;try{pc.close()}catch(e){}res(r)};pc.createDataChannel('t');
  pc.onicecandidate=e=>{if(e.candidate&&/ relay /.test(e.candidate.candidate))fin({ok:true,msg:'The relay works. Friends who can\'t connect directly will go through it.'})};
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')fin({ok:false,msg:'The relay did not answer. Check the address, username and password (or the API key).'})};
  pc.createOffer().then(o=>pc.setLocalDescription(o)).catch(e=>fin({ok:false,msg:e.message}));setTimeout(()=>fin({ok:false,msg:'The relay did not answer within 8 seconds.'}),8000)})};
function peerOpts(){const o={config:{iceServers:SC.Relay.ice||SC.ICE||[]},debug:0};const q=new URLSearchParams(location.search).get('peerhost');
 if(q){const [h,p]=q.split(':');Object.assign(o,{host:h,port:+p||9000,path:'/',secure:location.protocol==='https:'&&h!=='localhost'})}else if(SC.PEER)Object.assign(o,SC.PEER);return o}
async function peerNet(){try{await SC.Relay.build()}catch(e){}if(UI.relayState)UI.relayState();const me=rid();const peer=new Peer('mash-'+me,peerOpts());
 await new Promise((res,rej)=>{peer.once('open',res);peer.once('error',rej);setTimeout(()=>rej(new Error('timeout')),12000)});
 peer.on('error',e=>{console.warn('peer',e&&e.type,e);if(e&&e.type==='peer-unavailable'&&G.joinReject)G.joinReject(e)});
 peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 return {kind:'p2p',me,peer,join:async(name,host)=>{if(host===me)return p2pHost(peer,me);
  // one automatic retry: a first attempt sometimes stalls while the broker and STUN warm up
  try{return await p2pClient(peer,me,host)}catch(e){if(/No world/.test(e.message)||e.blocked)throw e;const el=$('titleErr');if(el)el.textContent='Still trying to reach the host…';return p2pClient(peer,me,host)}}}}
const strip=id=>String(id).replace(/^mash-/,'');
function p2pHost(peer,me){const conns=new Map(),pres=new Map();let mine={},cb=null,dirty=true;
 const list=()=>[{id:me,presence:mine}].concat([...pres].map(([id,p])=>({id,presence:p})));
 const emit=()=>{if(cb)cb(list().map(x=>({id:x.id,isMe:x.id===me,presence:x.presence})))};
 const onConn=conn=>{const cid=strip(conn.peer);conn.on('open',()=>{conns.set(cid,conn);dirty=true});
  conn.on('data',d=>{if(d&&d.t==='p'&&d.p&&typeof d.p==='object'){
   // 0.30.22: the host checks each guest's build fingerprint against the published build
   if(SC.Verify&&!conn._v30){conn._v30=1;const j=SC.Verify.seen(cid,d.p.bv);if(!j.ok&&SC.BUILD_POLICY!=='mark'){try{conn.send({t:'refused',why:'The host only lets in the official build: your copy '+j.why+'. Load the game from its official page and try again.'})}catch(e){}setTimeout(()=>{try{conn.close()}catch(e){}},400);try{UI.log((d.p.n||d.p.nick||'A player')+' was turned away: their copy '+j.why+'.','bad')}catch(e){}return}if(!j.ok)try{UI.log((d.p.n||'A player')+' joined with an unverified copy: '+j.why+'.','bad')}catch(e){}}
   pres.set(cid,d.p);dirty=true;emit()}});
  const gone=()=>{conns.delete(cid);pres.delete(cid);dirty=true;emit()};conn.on('close',gone);conn.on('error',gone)};
 peer.on('connection',onConn);
 const iv=setInterval(()=>{if(!dirty||!conns.size)return;dirty=false;const msg={t:'all',list:list()};for(const c of conns.values()){try{if(c.open)c.send(msg)}catch(e){}}},70);
 return {setPresence(o){mine=Object.assign({},mine,o);dirty=true},onPeers(f){cb=f;setTimeout(emit,0);return()=>{cb=null}},
  leave(){clearInterval(iv);peer.off('connection',onConn);for(const c of conns.values())try{c.close()}catch(e){}conns.clear()}}}
const BLOCKED='The host was found, but your two networks won\'t let the browsers link up directly. Set up a relay in Network settings (it fixes this for almost everyone), or try another network.';
function p2pClient(peer,me,host){return new Promise((res,rej)=>{let mine={},cb=null,last=0,timer=null,done=false,iceState='';
 const conn=peer.connect('mash-'+host,{reliable:true,serialization:'json'});
 const fail=e=>{if(done)return;done=true;G.joinReject=null;clearInterval(watch);try{conn.close()}catch(x){}rej(e||new Error('Could not reach the host'))};G.joinReject=()=>fail(new Error('No world is open with that code right now. Check the code, and that the host still has the world open.'));
 // watch the WebRTC link so a blocked connection is reported as that, not as a wrong code
 let answered=false;const watch=setInterval(()=>{const pc=conn.peerConnection;if(!pc)return;iceState=pc.iceConnectionState;if(pc.remoteDescription)answered=true;if(iceState==='failed')fail(Object.assign(new Error(SC.Relay.hasTurn()?'The host was found, but the link failed even through the relay. Check the relay in Network settings, or ask the host to add one too.':BLOCKED),{blocked:1}))},400);
 const to=setTimeout(()=>fail(Object.assign(new Error(answered||(iceState&&iceState!=='new')?(SC.Relay.hasTurn()?'The host was found, but the link didn\'t open in time, even with the relay. Try again, or check the relay in Network settings.':BLOCKED):'Could not reach the host. Check the code, and that the host still has the world open.'),{blocked:answered||(!!iceState&&iceState!=='new')})),20000);
 const send=()=>{timer=null;last=now();try{if(conn.open)conn.send({t:'p',p:Object.assign({},mine,{bv:SC.Verify?SC.Verify.badge():null})})}catch(e){}};
 conn.on('data',d=>{if(d&&d.t==='refused'){const why=String(d.why||'The host turned this copy away.');const el=$('titleErr');if(el)el.textContent=why;try{UI.log(why,'bad')}catch(e){}if(!done)fail(Object.assign(new Error(why),{blocked:true}));else setTimeout(()=>{try{SC.game.leave();setTimeout(()=>{const e2=$('titleErr');if(e2)e2.textContent=why},600)}catch(e){}},1200);return}
  if(d&&d.t==='all'&&Array.isArray(d.list)&&cb)cb(d.list.map(x=>({id:String(x.id),isMe:x.id===me,presence:x.presence||{}})))});
 conn.on('close',()=>{if(cb)cb([{id:me,isMe:true,presence:mine}])});
 conn.on('open',()=>{if(done)return;done=true;clearTimeout(to);clearInterval(watch);G.joinReject=null;send();
  res({setPresence(o){mine=Object.assign({},mine,o);if(timer)return;const wait=Math.max(0,50-(now()-last));timer=setTimeout(send,wait)},
   onPeers(f){cb=f;return()=>{cb=null}},leave(){try{conn.close()}catch(e){}}})})})}
async function initNet(){const embedded=window.parent!==window;for(let i=0;i<(embedded?25:3)&&!(window.claude&&typeof window.claude.use==='function');i++)await sleep(100);let room=null;
 if(window.claude&&typeof window.claude.use==='function'){try{room=await window.claude.use('room')}catch(e){}}
 if(room){const me=await new Promise(res=>{let done=false,un=null;const find=()=>{const m=room.peers().find(p=>p.sameTab);if(m&&!done){done=true;res(m.peer);if(un)un()}return done};
   if(find())return;un=room.onPeers(()=>find(),()=>{if(!done){done=true;res(null)}});setTimeout(()=>{if(!done){done=true;res(null)}},8000)});
  if(me){SC.TEXTMAX=1500;return {kind:'room',me,join:async name=>wrapRoom(await room.join(name))}}}
 if(typeof Peer!=='undefined'){try{return await peerNet()}catch(e){console.warn('PeerJS unavailable',e)}}
 return bcNet()}
game.netNote=()=>!NET?'':NET.kind==='p2p'?'Online multiplayer is on (peer-to-peer). Share your code; friends open this same site and paste it.':NET.kind==='room'?'Live multiplayer is on. Friends open this page on claude.ai (shared with them) and paste your code.':NET.kind==='bc'?'Outside claude.ai, multiplayer only links tabs in this browser.':'Multiplayer isn\'t available here; solo play only.';
function netLost(code){if(!G.inGame)return;UI.log('Multiplayer connection lost ('+(code||'error')+').','bad');if(!G.isHost)showBanner('Connection lost','The multiplayer room closed.')}
function parseCode(c){c=String(c||'').trim();const i=c.indexOf('.');if(i<1)return null;const seed=normSeed(c.slice(0,i)),host=c.slice(i+1).trim();if(!seed||!host||host.length>64||/\s/.test(host))return null;return {seed,host,code:seed+'.'+host}}
const normSeed=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
const roomName=code=>'sc-'+SC.hashStr(code).toString(36)+SC.hashStr('x'+code).toString(36);

// ---------- character ----------
function newChar(){const inv=new Array(48).fill(null);const kit=SC.starterKit(G.name);
 const me={x:0,y:1,d:0,rx:0,ry:1,mcd:0,hp:40,mhp:40,mp:12,mmp:12,gold:15,sk:[1,1,1,1,1,1,1],xp:[0,0,0,0,0,0,0],inv,eq:{},comp:{},over:[],buffs:[],lastHurt:0,hitT:0,lastAtk:0,swingT:0,
  cid:rid()+rid(),tent:{size:3,hue:30,light:70},cust:SC.custBlank(),pets:[{def:SC.NISSE,lvl:1,n:'Nisse',pn:'',cu:''}],pet:-1,nisse:[],ext:{chip:0},quick:['heal','mending','poultice','stoneskin',''],spells:[],hots:[],permSpeed:0,ward:0,bleedHits:0};
 me.eq.weapon=kit[0];me.eq.cloak=kit[1];me.eq.bag=kit[2];kit.slice(3).forEach((it,i)=>inv[i]=it);me.bagV=1;return me}
function charSave(){const m=G.me;const P=SC.pack;const eq={};for(const k in m.eq)if(m.eq[k])eq[k]=P(m.eq[k]);const comp={};for(const k in m.comp)comp[k]=P(m.comp[k]);
 return {v:2,bagV:1,elv:2,name:G.name,nk:G.nick||'',col:G.col,sk:m.sk,xp:m.xp,inv:m.inv.map(P),eq,comp,over:m.over.map(P),gold:m.gold,hp:Math.ceil(m.hp),mp:Math.floor(m.mp),cid:m.cid,ext:m.ext||null,tent:m.tent,body:m.body,ham:m.ham||null,quick:m.quick,qi:m.qi||['','',''],hb:m.hb||null,gifts:m.gifts||null,sqn:m.sqn|0,locks:(m.locks||[]).slice(0,120),spells:m.spells,ps:m.permSpeed,cu:SC.custPack(m.cust),pets:m.pets,box:m.box==null?-1:m.box,pet:m.pet,nis:m.nisse||[],sets:Array.isArray(m.sets)?m.sets:null,rr:m.rr||null,sm:m.sortMode||'',s2:m.sort2||'',sax:m.sortAxis||'',rot:m.inv.map((x,i)=>x&&x.rt?i:-1).filter(i=>i>=0),cn:m.conds||{},dy:m.diary||[],dyN:m.diaryN|0,tr:m.trail||[],trB:m.trailBase|0,born:m.born||Date.now(),job:m.job?{it:P(m.job.it),left:Math.max(0,m.job.at-Date.now()),dur:m.job.dur,xp:m.job.xp}:null}}
function charLoad(s){const m=newChar();if(!s)return m;try{const U=SC.unpack;m.sk=(s.sk||m.sk).map(v=>v|0);m.xp=(s.xp||m.xp).map(v=>v|0);
 m.inv=new Array(Math.max(16,Math.min(90,(s.inv||[]).length))).fill(null);(s.inv||[]).slice(0,160).forEach((a,i)=>m.inv[i]=U(a));(Array.isArray(s.rot)?s.rot:[]).forEach(i=>{if(m.inv[i|0])m.inv[i|0].rt=1});if(s.cid)m.cid=String(s.cid).slice(0,16);if(s.tent)m.tent={size:SC.clamp(s.tent.size|0,3,13)|1,hue:(s.tent.hue|0)%360,light:SC.clamp(s.tent.light|0,0,100)};
 if(s.body!=null&&s.body!=='')m.body=SC.clamp(s.body|0,0,4);if(s.ham&&typeof s.ham==='object'&&(s.ham.side==='Ny'||s.ham.side==='Nith'))m.ham={side:s.ham.side,animal:String(s.ham.animal||'').slice(0,12),str:SC.clamp(s.ham.str|0,1,5),at:+s.ham.at||0};if(Array.isArray(s.qi))m.qi=s.qi.slice(0,3).map(x=>String(x||'').slice(0,200));if(s.gifts&&typeof s.gifts==='object'){m.gifts={};for(const k in s.gifts)if(SC.ABI[k])m.gifts[k]=1}if(s.hb&&typeof s.hb==='object'){m.hb={};for(const k of ['z','x','1','2','3','4','5','6','7','8','9','0'])m.hb[k]=String(s.hb[k]||'').slice(0,220)}while(!m.qi||m.qi.length<3)(m.qi=m.qi||[]).push('');m.sqn=SC.clamp(s.sqn|0,0,96);m.locks=Array.isArray(s.locks)?s.locks.filter(x=>Number.isInteger(x)&&x>=0&&x<200):[];if(Array.isArray(s.quick))m.quick=s.quick.slice(0,5).map(String);while(m.quick.length<5)m.quick.push('');for(const j of [3,4])if(m.quick[j]){const f=m.quick.findIndex((x,i)=>i<3&&!x);if(f>=0){m.quick[f]=m.quick[j];m.quick[j]=''}}if(Array.isArray(s.spells))m.spells=s.spells.slice(0,8).filter(x=>x&&Array.isArray(x.a)).map(x=>{const o={n:String(x.n||'Spell').slice(0,20),a:x.a.filter(a=>SC.ASI[a]).slice(0,3),el:Array.isArray(x.el)?x.el.slice(0,3).map(v=>v|0):[-1,-1,-1]};if(x.cmd)o.cmd=String(x.cmd).slice(0,240);return o});m.permSpeed=SC.clamp(+s.ps||0,0,.3);if(s.cu)m.cust=SC.custUnpack(s.cu);if(Array.isArray(s.pets))m.pets=s.pets.slice(0,12).filter(p=>p&&typeof p==='object');m.box=(s.box|0)>=0&&m.pets[s.box|0]&&SC.isBox(m.pets[s.box|0].def)?s.box|0:-1;m.pet=Math.min(m.pets.length-1,s.pet|0);if(!m.pets.length)m.pet=-1;m.eq={};for(const k in s.eq||{})m.eq[k]=U(s.eq[k]);m.comp={};for(const k in s.comp||{}){const it=U(s.comp[k]);if(it)m.comp[k]=it}
 m.over=(s.over||[]).map(U).filter(Boolean);m.ext=s.ext&&typeof s.ext==='object'?s.ext:{chip:1};
 if(Array.isArray(s.dy))m.diary=s.dy.slice(-400).filter(d=>d&&typeof d==='object');m.diaryN=s.dyN|0;if(Array.isArray(s.tr))m.trail=s.tr.slice(-8000).map(v=>v|0);m.trailBase=s.trB|0;m.born=+s.born||Date.now();
 if(s.cn&&typeof s.cn==='object'){m.conds={};for(const k in s.cn)if(SC.CONDITIONS[k]&&s.cn[k])m.conds[k]={at:+s.cn[k].at||Date.now(),until:+s.cn[k].until||0}}
 // characters from before bags existed get the satchel that matches their old 48 slots
 if(!s.bagV&&!m.eq.bag){m.eq.bag=SC.mkItem(m.inv.length>48?'bag.3':'bag.2',{q:40})}m.bagV=1;if(s.rr&&Array.isArray(s.rr.r)&&Array.isArray(s.rr.x))m.rr={r:s.rr.r.slice(0,9).map(v=>SC.clamp(v|0,1,5)),x:s.rr.x.slice(0,9).map(v=>Math.max(0,v|0))};if(Array.isArray(s.rr.o))m.rr.o=s.rr.o.slice(0,9).map(v=>v?1:0);if(Array.isArray(s.sets))m.sets=s.sets.slice(0,3).map(x=>x&&typeof x==='object'&&x.eq&&typeof x.eq==='object'?{n:String(x.n||'Set').slice(0,24),eq:x.eq}:null);m.sortMode=s.sm;m.sort2=s.s2||null;m.sortAxis=s.sax==='cols'?'cols':'rows';if(s.job&&s.job.it){const it=U(s.job.it);if(it)m.job={it,at:Date.now()+SC.clamp(+s.job.left||0,0,20000),dur:SC.clamp(+s.job.dur||1000,1000,20000),xp:SC.clamp(s.job.xp|0,0,60)}}{const N=SC.normSkills(m.sk,m.xp);m.sk=N[0];m.xp=N[1]}for(const p of m.pets)if(p.def===SC.NISSE&&p.pn==='Chips')p.pn='Chip';m.nisse=Array.isArray(s.nis)?s.nis.filter(i=>m.pets[i|0]&&SC.isNisse(m.pets[i|0].def)).map(i=>i|0).slice(0,6):[];if(m.pets[m.pet]&&SC.isNisse(m.pets[m.pet].def)){if(!m.nisse.includes(m.pet))m.nisse.push(m.pet);m.pet=-1}if(!m.pets.some(p=>p.def===SC.NISSE)&&m.pets.length<12){m.pets.push({def:SC.NISSE,lvl:1,n:'Nisse',pn:'Chip',cu:''});UI.log('A Nisse called Chip has found you. Pick it in Companions (P) and it will gather for you.','good')}m.gold=s.gold|0;m.hp=s.hp||40;m.mp=s.mp||10;if(s.name)G.name=clean(s.name);if(s.col!==undefined)G.col=(s.col|0)%8;if((s.elv|0)<2&&SC.migrateRealms)SC.migrateRealms(m)}catch(e){console.warn('char load',e)}return m}
const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
function worldKey(){return 'mash.world.'+G.world.seedStr}
game.saveNow=function(){if(!G.inGame)return;LS.set('mash.char',charSave());const ws=LS.get(worldKey())||{};ws.fog=G.fog.save();ws.pos=[G.me.x,G.me.y];ws.t=Date.now();if(G.isHost){ws.host=G.host.save();LS.set('mash.last',G.world.seedStr)}LS.set(worldKey(),ws)};
game.exportSave=async function(){game.saveNow();const worlds={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('mash.world.'))worlds[k.slice(11)]=LS.get(k)}}catch(e){}   // 0.12.2: was slice(9), which saved keys as 'ld.SEED'
 const data=JSON.stringify({app:'mAsh',v:1,saved:new Date().toISOString(),char:charSave(),worlds});const fn='mash-'+clean(G.name).replace(/\s/g,'_')+'.json';
 let dl=null;try{dl=window.claude&&await window.claude.use('downloads')}catch(e){}
 if(dl){try{await dl.save({filename:fn,data});UI.log('Save file exported.','good');return}catch(e){console.warn(e)}}

 if(!window.claude){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);UI.log('Save file downloaded.','good');return}catch(e){}}
 showText('Save file','Downloads aren\'t available here. Copy this text into a file named '+fn+' to keep it:',data)};
function importSave(text){const o=JSON.parse(text);if(!o||o.app!=='mAsh'||!o.char)throw new Error('Not a mAsh save file.');LS.set('mash.char',o.char);let last=null,lt=-1;for(const k0 in o.worlds||{}){const k=k0.replace(/^ld\./,'');const w=o.worlds[k0];LS.set('mash.world.'+k,w);const t=(w&&w.t)||0;if(t>lt||last===null){lt=t;last=k}}if(last)LS.set('mash.last',last);return o}
function showText(title,msg,text){const w=document.createElement('div');w.className='win frame';w.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);z-index:5';
 w.innerHTML=`<div class="wtitle"><span class="rule"></span>◆<h2>${UI.esc(title)}</h2>◆<span class="rule"></span></div><div class="wbody"><p class="note">${UI.esc(msg)}</p><textarea style="width:100%;height:200px;background:#0e0a08;color:var(--ink);border:1px solid var(--line);border-radius:6px"></textarea></div><div class="wfoot"><button class="btn">Copy</button><button class="btn">Close</button></div>`;
 $('wins').appendChild(w);const ta=w.querySelector('textarea');ta.value=text;const [cp,cl]=w.querySelectorAll('.wfoot .btn');cp.onclick=()=>{ta.select();try{navigator.clipboard.writeText(text).then(()=>cp.textContent='Copied!')}catch(e){}};cl.onclick=()=>w.remove()}

// ---------- derived stats ----------
game.recompute=()=>recompute();
function recompute(){const m=G.me;let atk=2,arm=0,magic=0,mc=0,mp=0,hp=0,light=0,find=0,gath=0;
 for(const k of SC.EQSLOTS){const it=m.eq[k];if(!it)continue;const s=SC.stats(it);atk+=s.atk;arm+=s.arm;magic+=s.magic;mp+=s.mp;hp+=s.hp;light+=s.light;find+=s.find;gath+=s.gath|0;if(k==='weapon')mc=s.mc}
 const t=now();m.buffs=m.buffs.filter(b=>b.until>t);for(const b of m.buffs){atk+=b.atk|0;arm+=b.arm|0;light+=b.light|0}
 atk+=Math.floor(m.sk[2]/2);if(SC.hasAb(m.sk,'apex'))atk+=Math.floor(m.sk[2]/2);if(SC.hasAb(m.sk,'mountainheart'))arm+=Math.floor(m.sk[3]/2);
 // inventory size follows the equipped bag (pockets only without one); items past the end move into free slots or overflow
 {const [bc,br]=SC.invDims(m,m.sk);const need=bc*br;m.invCols=bc;while(m.inv.length<need)m.inv.push(null);
  let extra=[];if(m.inv.length>need){extra=m.inv.slice(need).filter(Boolean);m.inv.length=need}
  /* v0.21.7 shaped grid: fix overlaps and edges, then find room for what's left; squeeze slots keep one-cell things */
  const v=SC.Grid.validate(m);const keep=[];let spilled=0;for(const it of extra.concat(v.lost)){if(SC.Grid.put(m,it))continue;if(keep.length<(m.sqn|0)&&SC.Grid.area(it)===1)keep.push(it);else{m.over.push(it);spilled++}}
  m.inv.push(...keep);if(spilled)UI.log('Your bag has no room for everything now; what didn\'t fit is waiting in overflow.','bad');m.sqn=Math.max(0,m.inv.length-need);G._carry=null}const tot=m.sk.reduce((a,b)=>a+b,0);
 SC.condPrune(m);m.mhp=Math.max(1,Math.round((30+4*tot+hp+SC.condHP(m))*(SC.ailMhpK?SC.ailMhpK(m):1)));m.mmp=Math.max(1,10+5*m.sk[5]+2*m.sk[4]+mp+SC.condMP(m));m.hp=Math.min(m.hp,m.mhp);m.mp=Math.min(m.mp,m.mmp);
 const w=m.eq.weapon?SC.ITEMS[m.eq.weapon.b].wt:'';
 G.derived={atk,arm,magic,mc,gath:Math.min(60,gath),sight:6+light,find,reach:w==='bow'?4:(w==='spear'||w==='atgeir')?2:1,cd:{dagger:260,hammer:560,bow:450,staff:420}[w]||380,speed:SC.P.speed(m)};SC.bootDerive(G.derived,m);SC.condDerive(G.derived,m);G.derived.res=SC.gearRes?SC.gearRes(m):null;if(SC.ailDerive)SC.ailDerive(G.derived,m);G.look=SC.lookFromEq(m.eq,G.col);G.look.bt=m.body==null?'s':m.body|0;SC.shadowLook(G.look);if(SC.Comp15)SC.Comp15.derive(G.derived,m);G.custStr=SC.custIsPlain(m.cust)?'':SC.custPack(m.cust).slice(0,1600);G.dirty=true}
function freeSlots(){const m=G.me;const [c,r]=SC.invDims(m,m.sk);return Math.max(0,c*r-SC.Grid.used(m))}
/* put an item with its top-left at cell i, in its own turn or turned; false when it won't fit */
function setRt(it,v){if(v)it.rt=1;else delete it.rt}
function placeAt(it,i){const m=G.me;const [c,r]=SC.invDims(m,m.sk);if(i<0||i>=c*r)return false;const o=SC.Grid.occ(m.inv,c,r);const sz=SC.Grid.size(it);
 for(const rt of SC.Grid.canTurn(it)?[!!it.rt,!it.rt]:[false]){const [w,h]=rt?[sz[1],sz[0]]:sz;if(SC.Grid.fits(o,c,r,i,w,h)){setRt(it,rt);m.inv[i]=it;return true}}return false}
game.placeAt=placeAt;game.planTo=(x,y)=>planTo(x,y);
// 0.30.7: Place, then click a tile within 4 tiles to set a chest, crate, barrel or wardrobe down there (Esc or right-click cancels)
game.PLACE_R=4;
game.placeOk=(x,y)=>{const m=G.me,W=G.world;if(Math.max(Math.abs(x-m.x),Math.abs(y-m.y))>game.PLACE_R)return 'too far';if(x===m.x&&y===m.y)return 'you are standing there';
 if(W.solid(x,y))return 'something solid is there';if(W.poi(x,y))return 'something is already there';if(SC.inTrunk(x,y))return 'nothing can be placed inside the Trunk';if(monAt(x,y))return 'a creature is there';
 const k=W.tile(x,y);if(k===SC.TK.WATER||k===SC.TK.DEEP)return 'it would sink';return ''};
game.startPlace=function(s){const it=game.itemAt(s);if(!it||!SC.STORE[it.b])return;if(G.inside)return game.use(s);G.placing={s:{c:s.c,i:s.i},b:it.b};UI.close('inv');UI.close('qbag');UI.FS&&UI.FS.cur&&UI.FS.close&&UI.FS.close();
 UI.log(`Click a spot within ${game.PLACE_R} tiles to place the ${SC.stats(it).name}. Right-click or Esc to cancel.`)};
game.placeClick=function(t){const P=G.placing;if(!P||!t)return;const [x,y]=t;const why=game.placeOk(x,y);if(why){UI.log(`Can't place it there: ${why}.`,'bad');return}
 const it=game.itemAt(P.s);if(!it||it.b!==P.b){G.placing=null;return}G.placing=null;consume(P.s.i);game.pushReq(['place',x,y,it.b]);SC.sfx('chest_close',{vol:.6})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&G.placing){G.placing=null;UI.log('Placing cancelled.');e.stopImmediatePropagation()}},true);

// ---------- items ----------
function addItem(it,quiet){const m=G.me;if(!it)return;const B=SC.ITEMS[it.b];
 const T=Date.now();for(const s of m.inv)if(s&&SC.canStack(s,it)&&s.k<SC.MAXSTACK){const take=Math.min(it.k,SC.MAXSTACK-s.k);s.k+=take;it.k-=take;s.at=T;if(!it.k)break}
 if(it.k>0){it.at=T;const cap=SC.invDims(m,m.sk).reduce((a,b)=>a*b,1);if(SC.Grid.put(m,it)){}else if(B&&SC.SMALLCATS.includes(B.cat))toCompItem(it);else{m.over.push(it);UI.log('Your bag is full!','bad')}}
 if(SC.HUD14)SC.HUD14.noteItem(it);UI.refresh()}
game.itemAt=function(src){const m=G.me;if(!src)return null;if(src.c==='inv')return m.inv[src.i];if(src.c==='eq')return m.eq[src.i];if(src.c==='chest')return G.chest&&G.chest.items?G.chest.items[src.i]:null;if(src.c==='comp')return m.comp[src.i];return null};
function toCompItem(it){const m=G.me;const ex=m.comp[it.b];if(ex){ex.k+=it.k;ex.q=Math.max(ex.q,it.q);ex.r=Math.max(ex.r,it.r)}else{m.comp[it.b]=SC.clone(it);const B=SC.ITEMS[it.b];UI.log('New compendium entry: '+SC.dispName(it,m.sk),'good');if(B.idSk)addXP(B.idSk,3)}}
function toComp(i){const it=G.me.inv[i];if(!it)return;const B=SC.ITEMS[it.b];if(!SC.SMALLCATS.includes(B.cat)){UI.log('Only small collectables fit in the compendium.','bad');return}G.me.inv[i]=null;toCompItem(it);done()}
function fromComp(id,i){const m=G.me;const it=m.comp[id];if(!it)return;delete m.comp[id];if(!(i>=0&&!m.inv[i]&&placeAt(it,i)))addItem(it);done()}
function done(){recompute();UI.refresh();G.dirty=true}
// v0.21.7: moving in the shaped grid. d.i is where the item's top-left goes, d.cell the cell under the pointer, d.rt the turn
function moveInv(s,d){const m=G.me;const A=m.inv[s.i];if(!A)return;const [c,r]=SC.invDims(m,m.sk);const cap=c*r;const Gr=SC.Grid;
 const cell=d.cell!=null?d.cell:d.i;const o=Gr.occ(m.inv,c,r);const own=cell>=cap?(m.inv[cell]?cell:-1):cell>=0?o[cell]:-1;const B=own>=0&&own!==s.i?m.inv[own]:null;
 if(B&&SC.canStack(A,B)&&B.k<SC.MAXSTACK){const t=Math.min(A.k,SC.MAXSTACK-B.k);B.k+=t;A.k-=t;if(!A.k){if(s.i>=cap)m.inv.splice(s.i,1);else m.inv[s.i]=null}return done()}
 if(d.i<0||d.i>=cap||(d.i===s.i&&!!d.rt===!!A.rt))return;
 const rt0=!!A.rt;setRt(A,d.rt!=null?d.rt:rt0);const [w,h]=Gr.dims(A);const inGrid=s.i<cap;const o2=inGrid?Gr.occ(m.inv,c,r,new Set([s.i])):o;
 const take=()=>{if(inGrid)m.inv[s.i]=null;else m.inv.splice(s.i,1)};
 if(Gr.fits(o2,c,r,d.i,w,h)){take();m.inv[d.i]=A;return done()}
 /* swap with the one thing in the way, if it fits where this came from */
 const r0=(d.i/c)|0,c0=d.i%c;if(inGrid&&r0+h<=r&&c0+w<=c){const hit=new Set();for(let y=r0;y<r0+h;y++)for(let x=c0;x<c0+w;x++)if(o2[y*c+x]>=0)hit.add(o2[y*c+x]);
  if(hit.size===1){const j=[...hit][0];const T=m.inv[j];if(!game.isLocked(j)){const o3=Gr.occ(m.inv,c,r,new Set([s.i,j]));if(Gr.fits(o3,c,r,d.i,w,h)){Gr.mark(o3,c,d.i,w,h,d.i);const ts=Gr.size(T);
   for(const trt of Gr.canTurn(T)?[!!T.rt,!T.rt]:[false]){const [tw,th]=trt?[ts[1],ts[0]]:ts;if(Gr.fits(o3,c,r,s.i,tw,th)){m.inv[j]=null;m.inv[s.i]=null;m.inv[d.i]=A;setRt(T,trt);m.inv[s.i]=T;return done()}}}}}}
 setRt(A,rt0);UI.log('No room there.','bad');UI.refresh()}
// turn the selected item where it lies, or move it to where it fits turned
game.turn=function(i){const m=G.me;const it=m.inv[i];if(!it||!SC.Grid.canTurn(it)||SC.Grid.busy)return;const [c,r]=SC.invDims(m,m.sk);if(i>=c*r)return;const rt0=!!it.rt;
 const o=SC.Grid.occ(m.inv,c,r,new Set([i]));setRt(it,!rt0);const [w,h]=SC.Grid.dims(it);if(SC.Grid.fits(o,c,r,i,w,h))return done();
 for(let k=0;k<c*r;k++)if(SC.Grid.fits(o,c,r,k,w,h)){m.inv[i]=null;m.inv[k]=it;UI.select({c:'inv',i:k});return done()}
 setRt(it,rt0);UI.log('There isn\'t room to turn that.','bad')};
game.drop=function(s,d){const m=G.me;
 if(s.c==='inv'&&d.c==='inv'){if(SC.Grid.busy)return;return moveInv(s,d)}
 if(s.c==='inv'&&d.c==='eq'){return equip(s.i,d.i)}
 if(s.c==='eq'&&d.c==='inv'){const it=m.eq[s.i];if(!it)return;const ow=d.i>=0?SC.Grid.ownerAt(m,d.cell!=null?d.cell:d.i):-1;const t=ow>=0?m.inv[ow]:null;if(t&&SC.ITEMS[t.b].slot===s.i){m.eq[s.i]=t;m.inv[ow]=null;if(!placeAt(it,ow))addItem(it)}else if(d.i>=0&&!t&&placeAt(it,d.i)){delete m.eq[s.i]}else{delete m.eq[s.i];addItem(it)}return done()}
 if(G.chest&&G.chest.local){if((s.c==='inv'||s.c==='eq')&&d.c==='chest')return game.nestPut(s,d.i);if(s.c==='chest'&&d.c==='inv')return game.nestTake(s.i,d.i);if(s.c==='chest'&&d.c==='chest'){if(s.i!==d.i)game.nestMove(s.i,d.i);return}}
 if(s.c==='inv'&&d.c==='chest'&&G.chest){const it=m.inv[s.i];if(!it)return;m.inv[s.i]=null;game.pushReq(['cput',G.chest.key,d.i,SC.pack(it)]);return done()}
 if(s.c==='chest'&&d.c==='inv'&&G.chest){game.pushReq(['ctake',G.chest.key,s.i]);return}
 if(s.c==='chest'&&d.c==='chest'&&G.chest&&s.i!==d.i){game.pushReq(['cmove',G.chest.key,s.i,d.i]);return}
 if(s.c==='inv'&&d.c==='comp')return toComp(s.i);
 if(s.c==='comp'&&d.c==='inv')return fromComp(s.i,d.i);
 if(s.c==='eq'&&d.c==='chest'&&G.chest){const it=m.eq[s.i];delete m.eq[s.i];game.pushReq(['cput',G.chest.key,d.i,SC.pack(it)]);return done()}};
game.quick=function(s){const m=G.me;if(SC.Grid.busy&&s.c==='inv')return;const it=game.itemAt(s);if(!it)return;
 if(s.c==='inv'&&game.isLocked(s.i)&&!(G.chest&&UI.isOpen('chest')&&false)){if(G.chest&&UI.isOpen('chest')||SC.SMALLCATS.includes(SC.ITEMS[it.b].cat)){UI.log('That slot is locked.','bad');return}}
 if(G.chest&&G.chest.local){if(s.c==='inv'&&UI.isOpen('chest'))return game.nestPut(s,-1);if(s.c==='chest')return game.nestTake(s.i,-1)}
 if(s.c==='inv'){if(G.chest&&UI.isOpen('chest')){m.inv[s.i]=null;game.pushReq(['cput',G.chest.key,-1,SC.pack(it)]);return done()}return toComp(s.i)}
 if(s.c==='chest')return game.pushReq(['ctake',G.chest.key,s.i]);if(s.c==='comp')return fromComp(s.i,-1);if(s.c==='eq'){delete m.eq[s.i];addItem(it);done()}};
function bagFits(newBag,freeing){const m=G.me;const B=newBag?SC.ITEMS[newBag.b]:null;const X=newBag&&newBag.x;   // crafted bags keep their size in x.co × x.ro (0.12.1 fix)
 let c=X&&X.co?X.co:B&&B.cols?B.cols:SC.POCKETS[0],r=X&&X.ro?X.ro:B&&B.rows?B.rows:SC.POCKETS[1];if(SC.hasAb(m.sk,'satchel'))r=Math.min(10,r+1);const items=m.inv.filter(x=>x&&x!==freeing);if(arguments[2])items.push(arguments[2]);return SC.Grid.allFit(items,c,r)}
function equip(i,slot){const m=G.me;const it=m.inv[i];if(!it)return;const B=SC.ITEMS[it.b];if(!B.slot||(slot&&slot!==B.slot)){UI.log('That doesn\'t go there.','bad');return}
 if(B.slot==='bag'&&it.x&&Array.isArray(it.x.c)&&it.x.c.some(Boolean)){UI.log('That bag still holds things. Open it and empty it before you wear it.','bad');return}
 if(B.slot==='bag'&&!bagFits(it,it.k>1?null:it,m.eq.bag||null)){UI.log('That bag is too small for everything you carry. Empty some slots first.','bad');return}
 const one=SC.clone(it);one.k=1;const prev=m.eq[B.slot];m.eq[B.slot]=one;if(it.k>1){it.k--;if(prev)addItem(prev)}else{m.inv[i]=null;if(prev&&!placeAt(prev,i))addItem(prev)}UI.log('Equipped '+SC.stats(one).name+'.');done()}
game.charPreview=()=>{const ch=LS.get('mash.char');if(!ch||!ch.name)return null;const m=charLoad(ch);return {name:ch.name,nick:ch.nick||'',look:SC.lookFromEq(m.eq,(ch.col!=null?ch.col:G.colPick)|0),lv:m.sk.reduce((a,b)=>a+b,0),ham:m.ham||null}};
game.give=it=>{if(!it)return false;addItem(it,true);return true};
game.use=function(s){const m=G.me;const it=game.itemAt(s);if(!it)return;
 if(s.c==='eq'){if(s.i==='bag'&&!bagFits(null,null,it)){UI.log('Your pockets can\'t hold everything in the bag. Empty it first, or swap in another bag.','bad');return}delete m.eq[s.i];addItem(it);return done()}
 if(s.c==='comp')return fromComp(s.i,-1);if(s.c==='chest')return game.quick(s);
 const B=SC.ITEMS[it.b];
 if(B.slot)return equip(s.i);
 if(B.cat==='potion')return drink(s.i);
 if(it.b==='misc.bread'){m.hp=Math.min(m.mhp,m.hp+8);consume(s.i);UI.log('You eat the bread. +8 health','good');return done()}
 if(it.b==='misc.mead'){m.mp=Math.min(m.mmp,m.mp+10);consume(s.i);UI.log('Honey mead. +10 magic','good');if(SC.Thirst)SC.Thirst.lift(m,'mead');return done()}
 if(SC.STORE[it.b]){if(G.inside){const I=G.inside;const fx=I.x+SC.DX[I.d],fy=I.y+SC.DY[I.d];if(!SC.P.interiorFree(fx,fy)){UI.log('Face an empty spot of floor inside the tent.','bad');return}consume(s.i);game.pushReq(['tplace',I.key,fx,fy,it.b]);return done()}
  const x=m.x+SC.DX[m.d],y=m.y+SC.DY[m.d];consume(s.i);game.pushReq(['place',x,y,it.b]);UI.close('inv');return done()}
 if(SC.hasRead(it)){if(it.b==='misc.wispper')SC.P.speak(it);UI.openRead(s);return}
 if(SC.SMALLCATS.includes(B.cat))return toComp(s.i)};
function consume(i,n){const it=G.me.inv[i];if(!it)return;if(SC.Console&&SC.Console.flags.nocost)return;it.k-=n||1;if(it.k<=0)G.me.inv[i]=null}
function drink(i){const m=G.me,it=m.inv[i];SC.sfx('drink');const fx=SC.potionFx(it);const t=now();const parts=[];if(fx.hp>0&&SC.hasAb(m.sk,'potionlore'))fx.hp=Math.round(fx.hp*(1+m.sk[4]*.05));if(SC.hasAb(m.sk,'elixirmastery')){if(fx.buff)fx.buff*=2;if(fx.stealth)fx.stealth*=2}
 if(fx.hp){m.hp=SC.clamp(m.hp+fx.hp,1,m.mhp);parts.push((fx.hp>0?'+':'')+fx.hp+' health')}if(fx.mp){m.mp=SC.clamp(m.mp+fx.mp,0,m.mmp);parts.push((fx.mp>0?'+':'')+fx.mp+' magic')}
 if(fx.atk||fx.arm){m.buffs.push({atk:fx.atk|0,arm:fx.arm|0,until:t+(fx.buff||60)*1000});parts.push('emboldened')}
 if(fx.stealth){m.buffs.push({stealth:1,until:t+fx.stealth*1000});parts.push('unseen by monsters')}
 if(fx.xp){m.buffs.push({xp:fx.xp,until:t+(fx.buff||60)*1000});parts.push('learning faster')}
 if(fx.reveal){G.fog.reveal(m.x,m.y,G.derived.sight+fx.reveal);parts.push('the land around you is revealed')}
 if(SC.ailCure&&SC.ailCure(m,'disease'))parts.push('the sickness passes');if(SC.Thirst&&SC.Thirst.has(m)){SC.Thirst.lift(m);parts.push('your thirst is gone')}else m.dry=0;consume(i);UI.log(SC.potionName(it.e||[6,6])+': '+parts.join(', ')+'.','good');done()}
game.craft=function(s,d,combo){const m=G.me;if(combo&&combo.open){if(UI.openCraft)UI.openCraft(combo.open,[s,d]);return}if(d.c==='eq'){const A=m.inv[s.i],B=m.eq[d.i];if(!A||!B||combo.err)return;const res=combo.make();consume(s.i,combo.cost||1);m.eq[d.i]=res;if(combo.bag)SC.sfx('bag');addXP(combo.skill,combo.xp);SC.sfx(combo.kind==='brew'||combo.kind==='distill'?'brew':combo.kind==='dye'?'bottle':'craft');UI.log((combo.kind==='dye'?'Dyed ':'Crafted ')+SC.stats(res).name+'.','loot');return done()}
 const A=m.inv[s.i],B=m.inv[d.i];if(!A||!B||combo.err)return;const res=combo.make();
 if(combo.keepPattern){if(SC.ITEMS[A.b].cat==='ingot')consume(s.i);else consume(d.i)}
 else{consume(s.i,combo.cost||1);if(combo.useB)consume(d.i)}if(combo.bag)SC.sfx('bag');
 if(!(!m.inv[d.i]&&placeAt(res,d.i)))addItem(res);addXP(combo.skill,combo.xp);
 SC.sfx(combo.kind==='brew'||combo.kind==='distill'?'brew':combo.kind==='dye'?'bottle':'craft');UI.log((combo.kind==='dye'?'Dyed ':'Crafted ')+SC.stats(res).name+(res.r?' ['+SC.RARITY[res.r]+']':'')+'!','loot');UI.select({c:'inv',i:m.inv.indexOf(res)>=0?m.inv.indexOf(res):d.i});done()};
game.spawnBasics=function(){for(const id of SC.BASIC_MATS)addItem(SC.mkItem(id,{k:10,q:50}),true);SC.sfx('loot');UI.log('+10 each of '+SC.BASIC_MATS.map(id=>SC.ITEMS[id].name).join(', ')+'.','loot');done()};
// v0.21.7 (GDD): sort into rows or columns; a second sort type cross-sorts on the other axis.
// Runs at low priority under the Sorting bar; locked items stay where they are.
game.sortInv=function(mode,mode2){const m=G.me;if(SC.Grid.busy)return;const Gr=SC.Grid;const [c,r]=SC.invDims(m,m.sk);const cap=c*r;const L=new Set((m.locks||[]).filter(i=>i<cap&&m.inv[i]));const axis=m.sortAxis==='cols'?'cols':'rows';
 if(mode2===mode)mode2=null;const snap=Gr.sig(m);
 const plan=()=>{const free=new Set();for(let i=0;i<cap;i++)if(!L.has(i))free.add(i);const pre=Gr.occ(m.inv,c,r,free);const items=m.inv.slice(0,cap).filter((it,i)=>it&&!L.has(i));
  let res=Gr.pack(items,c,r,{mode,mode2,axis,pre}),loose=false;if(!res){res=Gr.pack(items.slice().sort((a,b)=>Gr.area(b)-Gr.area(a)),c,r,{pre,axis,keepOrder:true});loose=true}return {res,keep:[...L],loose}};
 Gr.task('Sorting',m.inv.filter(Boolean).length,plan,P=>{if(Gr.sig(m)!==snap)P=plan();if(!P||!P.res){UI.log('There isn\'t room to rearrange your bag that way.','bad');return}
  Gr.apply(m,P.res,P.keep);m.sortMode=P.loose?null:mode;m.sort2=P.loose?null:mode2||null;if(P.loose)UI.log('Packed tight to make everything fit, so the groups are mixed.');UI.sel=null;done()})};
game.setSortAxis=function(a){const m=G.me;m.sortAxis=a==='cols'?'cols':'rows';if(m.sortMode)game.sortInv(m.sortMode,m.sort2);else UI.refresh()};
// close the gaps, keeping the order, under the Arranging Bag bar
game.arrangeInv=function(){const m=G.me;if(SC.Grid.busy)return;const Gr=SC.Grid;const [c,r]=SC.invDims(m,m.sk);const cap=c*r;const L=new Set((m.locks||[]).filter(i=>i<cap&&m.inv[i]));
 const plan=()=>{const free=new Set();for(let i=0;i<cap;i++)if(!L.has(i))free.add(i);const pre=Gr.occ(m.inv,c,r,free);const items=m.inv.slice(0,cap).filter((it,i)=>it&&!L.has(i));
  return {res:Gr.pack(items,c,r,{pre,axis:m.sortAxis,keepOrder:true,keepTurn:true})||Gr.pack(items.slice().sort((a,b)=>Gr.area(b)-Gr.area(a)),c,r,{pre,axis:m.sortAxis,keepOrder:true}),keep:[...L]}};
 Gr.task('Arranging Bag',m.inv.filter(Boolean).length,plan,P=>{P=plan();if(!P.res)return;Gr.apply(m,P.res,P.keep);m.sortMode=null;m.sort2=null;UI.sel=null;done()})};
// 0.14 (GDD): lock a slot so sorting, filing and quick moves leave it alone
game.toggleLock=function(i){const m=G.me;m.locks=m.locks||[];const j=m.locks.indexOf(i);if(j>=0)m.locks.splice(j,1);else m.locks.push(i);UI.log(j>=0?'Slot unlocked.':'Slot locked: sorting, filing and quick moves leave it alone.');done()};
game.isLocked=i=>(G.me.locks||[]).includes(i);
// v0.21.14 squeeze (decided 9 Dec 2026): no limit on squeeze slots; a squeeze costs a share of everything stacked, taken from stacked basic
// materials first, then stackable consumables, then stackable craftables, most common first; non-stackable things are always safe; it asks before a rare stack
game.squeezeGroup=function(it){const B=SC.ITEMS[it.b];if(!B||!B.stack||(it.k|0)<1)return -1;if(SC.BASIC_MATS.includes(it.b)||B.cat==='material'||B.cat==='ore')return 0;if(SC.HUD14&&SC.HUD14.isConsumable(it))return 1;return 2};
SC.SQZ_STYLES={def:['Default',[0,1,2],'basic materials, then consumables, then craftables'],use:['Spare consumables',[0,2,1],'basic materials, then craftables, then consumables'],mats:['Spare materials',[2,1,0],'craftables, then consumables, then basic materials']};
game.squeezeOrder=()=>(SC.SQZ_STYLES[UI.S.sqz]||SC.SQZ_STYLES.def);
game.squeezeRule=()=>{const st=game.squeezeOrder();return `Every stack in the first group that has stacks (${st[2]}) loses ${Math.round(SC.T('sqz.cost')*100)}% of its count, rounded down; the next group pays only once that one is used up. Single items are always safe.`};
/* GDD (9 Dec 2026): the first group in the style's order that has stacks pays; each of its stacks loses 5% of its count, rounded down (so stacks under 20 lose nothing), most common first */
game.squeezePlan=function(m){const ord=game.squeezeOrder()[1];const by=[[],[],[]];for(const s of m.inv){if(!s)continue;const g=game.squeezeGroup(s);if(g>=0)by[g].push(s)}
 const grp=ord.find(g=>by[g].length);if(grp==null)return {need:0,take:[]};const st=by[grp].slice().sort((p,q)=>(p.r|0)-(q.r|0)||q.k-p.k);
 const take=[];let need=0;for(const s of st){const t=Math.floor(s.k*SC.T('sqz.cost'));if(t>0){take.push([s,t]);need+=t}}return {need,take,grp}};
game.squeeze=function(){const m=G.me;const cap=SC.invDims(m,m.sk).reduce((a,b)=>a*b,1);if(SC.Grid.used(m)<cap){UI.log('There\'s still room in your bag.','bad');return}
 if(!m.over.length){UI.log('Nothing waiting to squeeze in.','bad');return}const qk=m.over.findIndex(x=>SC.Grid.area(x)===1);if(qk<0){UI.log('Squeeze slots only take things that fill one cell.','bad');return}
 const P=game.squeezePlan(m);const rare=P.take.filter(([s])=>(s.r|0)>=SC.T('sqz.rare'));
 if(rare.length&&!(game.squeezeOK||confirm(`Squeezing this in will cost ${rare.map(([s,t])=>t+' '+SC.stats(s).name+' ('+SC.RARITY[s.r|0]+')').join(', ')}. Go ahead?`))){UI.log('Squeeze cancelled; nothing was lost.');return}
 const it=m.over.splice(qk,1)[0];let lost=0;for(const [s,t] of P.take){s.k-=t;lost+=t;if(s.k<=0){const j=m.inv.indexOf(s);if(j>=cap)m.inv.splice(j,1);else if(j>=0)m.inv[j]=null}}
 m.inv.push(it);m.sqn=(m.sqn|0)+1;SC.sfx('bag');UI.log(`Squeezed in ${SC.stats(it).name}${lost?`; ${P.take.map(([s,t])=>t+' '+SC.stats(s).name).join(', ')} got crushed or spilled`:''}.`,lost?'bad':'good');done()};
// 0.14 (GDD one-level nesting): a spare bag in your bag holds things too, but not another bag
game.nestCap=function(it){const B=SC.ITEMS[it.b];const X=it.x||{};return Math.min(12,(X.co||B.cols||4)*(X.ro||B.rows||4))};
game.openNest=function(i){const m=G.me;const it=m.inv[i];if(!it||SC.ITEMS[it.b].cat!=='bag')return;if(G.chest&&!G.chest.local)game.closeChest();it.x=it.x||{};const c=Array.isArray(it.x.c)?it.x.c:[];const n=game.nestCap(it);const items=[];for(let k=0;k<n;k++)items.push(c[k]?SC.unpack(c[k]):null);
 G.chest={local:true,key:'nest',bag:it,items,t0:now(),storage:true};SC.sfx('bag');UI.open('inv');UI.open('chest')};
function nestSave(){const C=G.chest;if(!C||!C.local)return true;const it=C.bag;const arr=C.items.map(x=>x?SC.pack(x):0);while(arr.length&&!arr[arr.length-1])arr.pop();it.x=it.x||{};it.x.c=arr;if(!arr.length)delete it.x.c;if(it.x&&!Object.keys(it.x).length)delete it.x;G._carry=null;return true}
function nestFits(it,slotI){const C=G.chest;if(SC.ITEMS[it.b].cat==='bag'){UI.log('A bag can sit in a bag, but not hold one of its own.','bad');return false}const test=C.items.slice();test[slotI]=it;const x=Object.assign({},C.bag.x||{},{c:test.map(y=>y?SC.pack(y):0)});if(JSON.stringify(x).length>1700){UI.log('That bag can\'t keep track of anything more; try fewer, simpler things.','bad');return false}return true}
game.nestPut=function(src,di){const m=G.me;const C=G.chest;const it=src.c==='inv'?m.inv[src.i]:src.c==='eq'?m.eq[src.i]:null;if(!it)return;if(it===C.bag){UI.log('A bag can\'t go inside itself.','bad');return}
 if(src.c==='inv'&&game.isLocked(src.i)){UI.log('That slot is locked.','bad');return}
 let d=di>=0&&di<C.items.length&&!C.items[di]?di:C.items.indexOf(null);if(di>=0&&C.items[di]&&SC.canStack(C.items[di],it)){C.items[di].k+=it.k;if(src.c==='inv')m.inv[src.i]=null;else delete m.eq[src.i];nestSave();return done()}
 if(d<0){UI.log('That bag is full.','bad');return}if(!nestFits(it,d))return;C.items[d]=it;if(src.c==='inv')m.inv[src.i]=null;else delete m.eq[src.i];nestSave();done()};
game.nestTake=function(si,di){const m=G.me;const C=G.chest;const it=C.items[si];if(!it)return;const cap=SC.invDims(m,m.sk).reduce((a,b)=>a*b,1);
 if(!(di>=0&&di<cap&&!m.inv[di]&&placeAt(it,di))){if(!SC.Grid.spotFor(m,it)){UI.log('Your bag has no room for that.','bad');return}addItem(it,true)}C.items[si]=null;nestSave();done()};
game.nestMove=function(a,b){const C=G.chest;const t=C.items[a];C.items[a]=C.items[b];C.items[b]=t;nestSave();done()};
game.allToComp=function(){if(SC.Grid.busy)return;SC.Grid.task('Taking Stock',G.me.inv.filter(Boolean).length,null,()=>allToComp())};
function allToComp(){const m=G.me;let n=0;m.inv.forEach((it,i)=>{if(it&&!game.isLocked(i)&&SC.SMALLCATS.includes(SC.ITEMS[it.b].cat)){m.inv[i]=null;toCompItem(it);n++}});UI.log(n?`Filed ${n} stack${n>1?'s':''} into the compendium.`:'Nothing to file.');done()};
game.split=function(s){const m=G.me,it=m.inv[s.i];if(!it||it.k<2)return;const half=Math.floor(it.k/2);const n=SC.clone(it);n.k=half;delete n.rt;if(!SC.Grid.put(m,n))return UI.log('No room to split.','bad');it.k-=half;done()};
game.discard=function(s){const m=G.me,it=m.inv[s.i];if(!it)return;m.inv[s.i]=null;UI.sel=null;UI.log('Discarded '+SC.dispName(it,m.sk)+'.');done()};
game.inscribe=function(s,name){const it=game.itemAt(s);if(!it||it.cl)return;it.c=String(name||'').replace(/[^\w \-'.]/g,'').trim().slice(0,20)||G.name;it.cl=true;UI.log(`Inscribed "${it.c}". This can never be changed.`,'loot');done()};
game.retryOverflow=function(){SC.Grid.task('Arranging Bag',G.me.over.length,null,()=>{const o=G.me.over;G.me.over=[];o.sort((a,b)=>SC.Grid.area(b)-SC.Grid.area(a)).forEach(it=>addItem(it));done()})};
game.takeAll=function(){if(!G.chest||!G.chest.items)return;if(G.chest.local){G.chest.items.forEach((it,i)=>{if(it)game.nestTake(i,-1)});return}let free=freeSlots();G.chest.items.forEach((it,i)=>{if(it&&free-->0)game.pushReq(['ctake',G.chest.key,i])})};
game.placeStacks=function(){const m=G.me,C=G.chest;if(!C||!C.items){UI.log('Open a container first.','bad');return}let n=0;
 m.inv.forEach((it,i)=>{if(!it||game.isLocked(i))return;const j=C.items.findIndex(x=>x&&SC.canStack(x,it));if(j<0)return;
  if(C.local){game.nestPut({c:'inv',i},j);n++;return}m.inv[i]=null;game.pushReq(['cput',C.key,j,SC.pack(it)]);n++});
 if(n){SC.sfx&&SC.sfx('chest_close',{vol:.6});UI.log(`${n} stack${n>1?'s':''} placed.`);done()}else UI.log('Nothing in your bag stacks with what\'s in there.')};
game.closeChest=function(){if(G.chest){if(!G.chest.local)game.pushReq(['close',G.chest.key]);G.chest=null}};

// ---------- skills ----------
function addXP(sk,n){const m=G.me;const i=SC.SKI[sk];if(i===undefined||!n)return;const boost=m.buffs.find(b=>b.xp);n=Math.round(n*(1+(boost?boost.xp:0))*(SC.Comp15?SC.Comp15.xpLean(sk):1));if(SC.Comp15)SC.Comp15.shareXP(n);m.xp[i]+=n;
 while(SC.skLv(m.sk[i])<SC.SKMAX&&m.xp[i]>=SC.xpNeed(SC.skLv(m.sk[i]))){const L0=SC.skLv(m.sk[i]),old=m.sk[i];m.xp[i]-=SC.xpNeed(L0);m.sk[i]=SC.SKEFF[L0+1];const L=L0+1;SC.sfx('levelup',{gap:500});UI.log(`${SC.SKILLS[i].n} reached level ${L}!`,'xp');
  for(const a of SC.ACTIONS)if(a.sk===sk&&a.lv>old&&a.lv<=m.sk[i])UI.log(`New action unlocked: ${a.n} [${a.key}]`,'xp');for(const a of SC.ABILITIES)if(a.sk===sk&&a.lv>old&&a.lv<=m.sk[i])UI.log(`New ability: ${a.n}`,'xp');float(m.x,m.y,SC.SKILLS[i].n+' '+L+'!','#7ac0ff');recompute()}
 if(SC.skLv(m.sk[i])>=SC.SKMAX)m.xp[i]=0;
 if(UI.isOpen('skills'))UI.refresh()}

// ---------- requests / presence ----------
game.pushReq=function(a){G.q.push([++G.seq].concat(a));if(G.q.length>12)G.q.shift();G.dirty=true;if(G.isHost&&G.host)G.host.updatePlayer(G.myId,presence())};
game.say=function(t){G.say.push([++G.saySeq,t.slice(0,90)]);if(G.say.length>4)G.say.shift();G.dirty=true;UI.chat(SC.showName(G.name,G.nick),t,SC.PCOL[G.col][0])};
function presence(){const m=G.me,D=G.derived;return {r:G.isHost?'h':'c',g:G.code,n:G.name,nk:G.nick||'',col:G.col,x:m.x,y:m.y,d:m.d,hp:Math.ceil(m.hp),mhp:m.mhp,sk:m.sk,atk:D.atk,arm:D.arm,ga:D.gath|0,cn:SC.condActive(m).map(x=>x[0]),gold:m.gold,
 sn:G.stance|0,st:(m.buffs.some(b=>b.stealth)||(SC.Console&&SC.Console.flags.ghost))?1:0,free:freeSlots(),ba:m.buffs.reduce((a,b)=>a+(b.atk|0),0),br:m.buffs.reduce((a,b)=>a+(b.arm|0),0),q:G.q,say:G.say,ms:SC.MapShare?SC.MapShare.piece():0,gm:G.gm||[],ap:SC.lookPack(Object.assign({},G.look||SC.lookFromEq(m.eq,G.col),{ln:G.lean|0,st:G.stance|0})),th:SC.P.thorns(),bl:SC.hasAb(m.sk,'beastlord')?m.sk.reduce((a,b)=>a+b,0)/2|0:0,lv:m.sk.reduce((a,b)=>a+b,0),
 dz:SC.ailHas&&SC.ailHas(m,'disease')?1:0,in:G.inside?G.inside.key:0,ix:G.inside?G.inside.x:0,iy:G.inside?G.inside.y:0,cu:G.custStr||''}}
function sendPresence(force){if(!G.roomH)return;const t=now();if(!force&&(!G.dirty||t-G.lastSend<70))return;G.lastSend=t;G.dirty=false;if(!G.isHost)G.roomH.setPresence(presence())}

// ---------- incoming world state ----------
function grant(p){const m=G.me;if(SC.G26)setTimeout(()=>SC.G26.onMsg(p),0);
 if(p.healby&&G.me&&G.me.body!=null){const m=G.me,n=p.healby[0]|0;const h0=m.hp;m.hp=Math.min(m.mhp,m.hp+n);if(m.hp>h0){game.float(m.x,m.y,'+'+(m.hp-h0),'#70f090');UI.log(`${String(p.healby[1]).slice(0,24)} heals you (+${m.hp-h0}).`,'good');G.dirty=true}}
 if(p.awoke&&SC.Rootchest)SC.Rootchest.onAwoke(p.awoke);if(p.pbox&&SC.Rootchest)SC.Rootchest.onBox(p.pbox);
 if(p.it)for(const a of p.it){const it=SC.unpack(a);if(!it)continue;if(SC.G26){SC.G26.take(it,p);if(!it.k)continue}const nm=SC.dispName(it,m.sk);addItem(it);SC.sfx((it.r|0)>=3?'rare':'loot',{gap:120,vol:p.nis?.75:1});UI.log('+ '+(it.k>1?it.k+'× ':'')+nm+(it.r?' ['+SC.RARITY[it.r]+']':''),'loot')}
 if(p.gold){m.gold=Math.max(0,m.gold+p.gold);if(p.gold>0)SC.sfx('coins',{vol:.7});UI.log((p.gold>0?'+':'')+p.gold+' silver',p.gold>0?'loot':'bad')}
 if(p.xp)for(const [k,n] of p.xp)addXP(k,n);
 if(p.hp){if(p.hp<0){const fm=p.from!=null?G.mons.get(p.from):null;const hr=SC.resistHit?SC.resistHit(G,-p.hp,fm?fm.def:null):{dmg:-p.hp,halved:0};hurt(Math.max(1,Math.round(hr.dmg*(SC.ailTakenK?SC.ailTakenK(m,G):1))));if(p.from!=null&&!hr.halved)SC.ailOnHit(G,fm?fm.def:null,fm)}else{m.hp=Math.min(m.mhp,m.hp+p.hp);float(m.x,m.y,'+'+p.hp,'#70f090')}}
 if(p.mp)m.mp=SC.clamp(m.mp+p.mp,0,m.mmp);
 if(p.msg)UI.log(p.msg);
 if(p.tp)teleport(p.tp[0],p.tp[1]);
 if(p.rv){const n=G.fog.reveal(p.rv[0],p.rv[1],p.rv[2]);if(n)UI.drawMini()}
 if(p.lift){SC.condLift(m,p.lift);SC.Diary.noteCond(p.lift,true);recompute();UI.refresh()}if(p.cond){SC.condGive(m,p.cond);SC.Diary.noteCond(p.cond,false);recompute();UI.refresh()}
 if(p.buff)m.buffs.push({atk:p.buff.atk|0,arm:p.buff.arm|0,until:now()+(p.buff.dur||60)*1000});
 if(p.tent)UI.refresh();
 if(p.pet){SC.sfx('tame');const m=G.me;if(m.pets.length>=12)UI.log('You have no room for another companion (12 max). Release one in the Companions window.','bad');else{m.pets.push({def:p.pet.def,lvl:p.pet.lvl,n:p.pet.n,custom:p.pet.custom||null,pn:p.pet.n,cu:''});{const ni=m.pets.length-1;if(SC.isNisse(m.pets[ni].def)){m.nisse=m.nisse||[];if(m.nisse.length<SC.P.MAXNISSE){m.nisse.push(ni);SC.P.summon()}}else if(m.pet<0){m.pet=ni;SC.P.summon()}}UI.log(`${p.pet.n} (level ${p.pet.lvl}) is now your companion.`,'xp');UI.refresh()}}
 done()}
function hurt(n,o){o=o||{};const m=G.me;if(G.inside)return;if(SC.S26&&SC.S26.on())return;n=SC.bootHurt(n,o,m);if(SC.Handpan&&!o.nobleed)n=Math.max(1,Math.round(n*SC.Handpan.hurtK()));if(SC.Console&&SC.Console.flags.god)return;if(m.ward>0&&!o.nobleed){const a=Math.min(m.ward,n);m.ward-=a;n-=a;if(a)float(m.x,m.y,'('+a+')','#a0c8ff');if(!n)return}m.hp-=n;SC.sfx(o.nobleed?'splash2':'hurt',{vol:o.nobleed?.4:.7,gap:250});if(!o.nobleed)SC.P.bleed(m.x,m.y,n,'red');m.lastHurt=now();m.hitT=now();if(!o.nobleed)G.shake=now();float(m.x,m.y,String(n),o.col||'#ff6060');if(m.hp<=0)die()}
game.hurt=(n,o)=>hurt(n,o);
function die(){const m=G.me;if(SC.S26&&SC.S26.down&&SC.S26.down('dead'))return;m.ails=[];SC.sfx('die');const lost=Math.floor(m.gold*.2);m.gold-=lost;m.hp=Math.round(m.mhp*.5);m.mp=Math.round(m.mmp*.5);UI.log(`You fall… and wake beneath the great Ash.${lost?' (Lost '+lost+' silver)':''}`,'bad');teleport(G.world.spawn[0],G.world.spawn[1]);G.closeEnc=true}
function teleport(x,y){const m=G.me;G.path=null;G.pathGoal=null;G.cam.x=G.cam.y=0;let best=null;for(let r=0;r<6&&!best;r++)for(let j=-r;j<=r&&!best;j++)for(let i=-r;i<=r;i++){if(!G.world.solid(x+i,y+j)&&!monAt(x+i,y+j)){best=[x+i,y+j];break}}
 if(!best)best=[0,1];m.x=best[0];m.y=best[1];m.rx=m.x;m.ry=m.y;onStep(true)}
function applyWorld(s){if(!s)return;G.wu=(s.wu||[]).map(a=>({x:a[0],y:a[1],end:performance.now()+a[2],len:a[3],id:a[4]}));
 if(s.t!==undefined){G.hostTime=s.t;G.hostTimeAt=now()}
 if(s.tf&&typeof s.tf==='object'){for(const cid in s.tf){const F=new Map();for(const e of s.tf[cid]){const i=e.lastIndexOf(':');F.set(e.slice(0,i),e.slice(i+1))}G.tentF.set(cid,F)}for(const t of G.world.tents.values())if(!s.tf[t.cid]&&G.tentF.has(t.cid)&&Math.abs(t.x-G.me.x)<40&&Math.abs(t.y-G.me.y)<40)G.tentF.delete(t.cid)}
 if(s.ru)G.rules=s.ru;
 if(Array.isArray(s.dl))for(const d of s.dl)G.world.setDelta(d[0]+','+d[1],d[2]);
 G.aff=new Map();if(Array.isArray(s.af))for(const a of s.af)if(Array.isArray(a))G.aff.set(a[0]|0,[a[1],SC.clamp(a[2]|0,0,100)]);
 if(Array.isArray(s.ev))for(const e of s.ev){if(e[0]>G.evSeen){G.evSeen=e[0];if(e[1]===G.myId)try{grant(e[2]||{})}catch(err){console.warn(err)}}}
 if(Array.isArray(s.m)){const live=new Set();for(const a of s.m){live.add(a[0]);let e=G.mons.get(a[0]);if(!e){e={rx:a[2],ry:a[3],hit:0,dir:0};G.mons.set(a[0],e)}
  if(e.hp!==undefined&&a[4]<e.hp)e.hit=now();if(a[2]!==e.tx||a[3]!==e.ty){e.dir=a[3]>e.ty?0:a[3]<e.ty?3:a[2]<e.tx?1:2}
  if(0)0;Object.assign(e,{id:a[0],def:a[1],tx:a[2],ty:a[3],hp:a[4],mhp:a[5],lvl:a[6],custom:a[7]?{n:a[7],s:a[8],c:[a[9],a[10]]}:null,owner:a[11]||null,pname:a[12]||'',cust:a[13]||'',faint:!!a[14],cmd:a[15]||''});if(Math.abs(e.rx-e.tx)+Math.abs(e.ry-e.ty)>3){e.rx=e.tx;e.ry=e.ty}}
  if(SC.Comp15)SC.Comp15.pen(live);
  for(const k of [...G.mons.keys()])if(!live.has(k)){const e=G.mons.get(k);if(!e.owner&&e.hp<e.mhp*.45&&Math.abs(e.tx-G.me.x)<30&&Math.abs(e.ty-G.me.y)<30){const bk=SC.P.bloodKind(e.def,e.custom);SC.P.gore(e.tx,e.ty,bk[0],bk[1]);SC.sfx('mon_die',{x:e.tx,y:e.ty,vol:.6})}G.mons.delete(k)}}
 if(Array.isArray(s.fx))for(const f of s.fx)if(f[0]>G.fxSeen){G.fxSeen=f[0];if((f[4]===0||f[4]===1)&&/^\d+$/.test(f[3])){const mo=f[4]===0?[...G.mons.values()].find(e=>e.tx===f[1]&&e.ty===f[2]):null;const bk=mo?SC.P.bloodKind(mo.def,mo.custom):['red'];if(!(f[4]===1&&f[1]===G.me.x&&f[2]===G.me.y))SC.P.bleed(f[1],f[2],+f[3],bk[0],bk[1])}if(f[4]===0&&/^\d+$/.test(f[3]))SC.sfx('hit',{x:f[1],y:f[2],vol:.7});if(f[1]!==G.me.x||f[2]!==G.me.y||f[4]!==1)float(f[1],f[2],String(f[3]),['#ffffff','#ff6060','#70f090','#ffd860','#80d0ff'][f[4]|0])}
 if(Array.isArray(s.e)){G.encs=s.e;let mine=null;
  G.bound=false;
  for(const a of s.e){const e={id:a[0],by:a[1],x:a[2],y:a[3],title:a[4],text:a[5],intent:a[6],opts:a[7],res:a[8],ok:a[9],picked:a[10],npc:Array.isArray(a[11])?{kind:a[11][0],t:a[11][1],disp:a[11][2],lvl:a[11][3],desc:a[11][4],special:a[11][5]}:null,bind:!!a[12],with:a[13]||[]};
   if(e.by===G.myId){if(e.bind&&!e.res)G.bound=true;if(e.res&&(e.picked||/walk away/i.test(e.res))){if(!G.encSeen.has(e.id+'d')){G.encSeen.add(e.id+'d');try{SC.Diary.record(e)}catch(err){console.error(err)}}}if(!G.encDismissed.has(e.id)&&G.encGame!==e.id)mine=e}
   else if(e.with.includes(G.myId)){e.guest=true;if(!G.encDismissed.has(e.id))mine=e}
   else if(Math.abs(e.x-G.me.x)<=14&&Math.abs(e.y-G.me.y)<=14){const who=(G.peers.get(e.by)||{presence:{}}).presence.n||(e.by===G.hostId?'The host':'Someone');
    if(!G.encSeen.has(e.id+'s')){G.encSeen.add(e.id+'s');UI.log(`${who} confronts ${e.title}.`)}if(e.res&&!G.encSeen.has(e.id+'r')){G.encSeen.add(e.id+'r');UI.log(`${who} chose ${(SC.RESPONSES[SC.RESI[e.picked]]||{}).l||'…'}: ${e.res}`,e.ok>0?'good':'bad')}}}
  if(mine)UI.showEnc(mine);else if(UI.isOpen('enc'))UI.close('enc')}
 if(s.c&&G.chest&&!G.chest.local){const c=s.c[G.chest.key];if(c){const js=JSON.stringify(c);if(js!==G.chest.js){G.chest.js=js;G.chest.items=c.map(SC.unpack);G.chest.seen=now();if(UI.isOpen('chest'))UI.refresh()}else G.chest.seen=now()}
  else if(now()-(G.chest.seen||G.chest.t0)>3000){G.chest=null;UI.close('chest')}}}

// ---------- peers ----------
function onPeers(peers){const seen=new Set();
 for(const p of peers){if(p.isMe)continue;const pr=p.presence||{};if(pr.g!==G.code)continue;seen.add(p.id);G.peers.set(p.id,{presence:pr,last:now()});
  if(G.isHost){if(pr.r==='c')G.host.updatePlayer(p.id,pr)}
  else if(p.id===G.hostId&&pr.r==='h'){G.hostSeen=now();if(!G.gotWorld){G.gotWorld=true;hideBanner()}applyWorld(pr)}
  if(pr.ms&&SC.MapShare)SC.MapShare.onPresence(p.id,pr);
  // chat
  if(Array.isArray(pr.say)){const last=G.saySeen.get(p.id);for(const s of pr.say){if(!Array.isArray(s))continue;if(last===undefined){continue}if(s[0]>last)SC.sfx('ui_chat',{vol:.5}),UI.chat(SC.showName(clean(pr.n),clean(pr.nk||'')),String(s[1]).slice(0,90),SC.PCOL[(pr.col|0)%8][0])}
   if(SC.Games)SC.Games.onPresence(p.id,pr);G.saySeen.set(p.id,pr.say.reduce((m,s)=>Math.max(m,Array.isArray(s)?s[0]:0),last||0))}}
 for(const id of [...G.peers.keys()])if(!seen.has(id)){const pr=G.peers.get(id).presence;G.peers.delete(id);if(G.isHost&&G.host.players.has(id)){G.host.removePlayer(id);UI.log(clean(pr.n)+' left.')}
  if(!G.isHost&&id===G.hostId&&G.gotWorld)hostGone()}
 for(const id of seen)if(!G.knownPeers.has(id)){G.knownPeers.add(id);const pr=G.peers.get(id).presence;UI.log(SC.showName(clean(pr.n),clean(pr.nk||''))+(pr.r==='h'?' (host)':'')+' is here.','good')}}
function hostGone(){showBanner('The host has left','This world lived in their browser. Your character and discoveries are saved; ask them for a fresh code.',true)}
function showBanner(t,txt,btn){let b=$('banner');if(!b){b=document.createElement('div');b.id='banner';b.className='win frame';b.style.cssText='left:50%;top:40%;transform:translate(-50%,-50%);width:min(460px,92vw);z-index:6';$('wins').appendChild(b)}
 b.innerHTML=`<div class="wtitle"><span class="rule"></span>◆<h2>${UI.esc(t)}</h2>◆<span class="rule"></span></div><div class="wbody"><p>${UI.esc(txt)}</p></div>${btn?'<div class="wfoot"><button class="btn">Back to title</button></div>':''}`;b.classList.remove('hidden');if(btn)b.querySelector('.btn').onclick=()=>game.leave()}
function hideBanner(){const b=$('banner');if(b)b.classList.add('hidden')}

// ---------- movement & actions ----------
const held=[];let tdir=-1;
game.touchDir=d=>{tdir=d};
// joysticks: the directions the left stick holds act like held keys (two of them make a diagonal)
let jheld=[];game.joy=function(dirs){for(const d of jheld){const i=held.indexOf(d);if(i>=0)held.splice(i,1)}jheld=dirs.slice();for(const d of dirs)if(!held.includes(d))held.push(d);if(dirs.length){G.path=null;G.pathGoal=null}};
game.face=d=>{if(!G.me||d<0)return;G.me.d=d;G.dirty=true};
function monAt(x,y){for(const m of G.mons.values()){if(m.tx===x&&m.ty===y)return m;if(!m.owner&&SC.isDragon(m.def)&&x>=m.tx&&x<m.tx+2&&y>=m.ty&&y<m.ty+2)return m}return null}
// player terrain: 0 blocked, 1 open, 2 thicket (half speed), 3 water (half speed, hurts), 4 low rock (jump over)
function terr(x,y){const w=G.world,TK=SC.TK;if(SC.Console&&SC.Console.flags.fly)return 1;if(w.tents.size){const tt=w.tentAt(x,y);if(tt)return (x===tt.x&&y===tt.y+(tt.size-1)/2)?1:0}const p=w.poi(x,y);if(p&&p.solid)return 0;const t=w.tile(x,y);
 if(t===TK.ROCK||t===TK.TRUNK||t===TK.VOID)return 0;   /* 0.21.27: big rocks block again (0.21.24's squeezing under them is undone) */if(t===TK.MIST)return 2;if(t===TK.LOWROCK)return 4;if(t===TK.TREE)return 2;if(t===TK.WATER||t===TK.DEEP)return 3;
 if(t===TK.SP){const B=SC.BIOMES[w.biome(x,y)];if(!B.spSolid)return 1;return B.special==='bigfern'?2:0}return 1}
function stepK(tc,m){return (tc>=2?1/(1-.5*(1-SC.bootSlowRes(m))):1)*(1<<(G.stance|0))}   // 0.21.26: crouched half speed, prone a quarter
function blocked(x,y){const c=terr(x,y);return c===0||c===4||!!monAt(x,y)}
function sightNow(){const k=G.dayK==null?1:G.dayK;return G.derived.sight*(1.25+.25*k)}
function isLava(x,y){return SC.isLava(G.world.biome(x,y))}
function stepSound(){const m=G.me,w=G.world,TK=SC.TK;const k=w.tile(m.x,m.y);const B=SC.BIOMES[w.biome(m.x,m.y)];
 if(k===TK.WATER||k===TK.DEEP)return SC.sfx('splash',{vol:.35,gap:120});
 if(k===TK.TREE||(k===TK.SP&&!B.spSolid))SC.sfx('leaves',{vol:.18,gap:300});
 const snow=B.special==='ice'||/Glacier|Nifl|Frost Geyser/.test(B.name);const stone=k===TK.FLOOR||k===TK.PATH||k===TK.SHORE||/Holds|Deeps|Rootdark|Greyfell|Grotto|Surtsfell/.test(B.name);
 SC.sfx(snow?'step_snow':stone?'step_stone':'step_grass',{vol:.28,gap:90})}
function onStep(force){const m=G.me;if(!force)stepSound();const n=G.fog.reveal(m.x,m.y,Math.round(sightNow()));G.dirty=true;if(UI.S.feat.camsnap&&(G.cam.x||G.cam.y))G.camSnap=true;
 const bi=G.world.biome(m.x,m.y),ring=SC.ringAt(m.x,m.y);if(ring!==G.lastRing&&G.lastRing&&bi===G.lastBiome){UI.caption(`Ring ${ring} · ${SC.TIERS[SC.Craft.tierForRing(ring)]} materials`,'biome');UI.setBiome(SC.BIOMES[bi],SC.levelAt(m.x,m.y))}G.lastRing=ring;if(bi!==G.lastBiome){G.lastBiome=bi;UI.setBiome(SC.BIOMES[bi],SC.levelAt(m.x,m.y));if(SC.Music)SC.Music.play(SC.MUSIC[bi])}
 if(UI.S.feat.autopick){const po=G.world.poi(m.x,m.y);if(po&&po.k==='col'&&!(G.pendingTake.get(po.key)>now()-2000)){G.pendingTake.set(po.key,now());game.pushReq(['take',po.x,po.y])}}
 if(G.chest&&Math.max(Math.abs(G.chest.x-m.x),Math.abs(G.chest.y-m.y))>2){UI.close('chest')}
 if(force||n)G.miniDirty=true}
function locked(){return !G.inGame||document.activeElement===$('chatIn')||(UI.isOpen('games')&&SC.Games&&SC.Games.cur&&!SC.Games.cur.done)||(G.bound&&UI.isOpen('enc')&&!$('encWin').querySelector('.res'))}   // only a binding encounter holds you (GDD); others end at 20 m
function updateMove(dt){const m=G.me;SC.ailTick(G,hurt);if(SC.ailSpread)SC.ailSpread(G);m.mcd-=dt;let d=held.length?held[held.length-1]:tdir;if(locked()||(SC.ailRooted&&SC.ailRooted(m)))d=-1;const onBranch=!G.inside&&G.world&&G.world.tile(m.x,m.y)===TK.PATH;{const tc=G.inside||!G.world?1:terr(m.x,m.y);G.slowed=tc===2?(G.world.tile(m.x,m.y)===TK.MIST?'the Mist':'thicket'):tc===3?'water':''}if(onBranch!==G.onBranch){G.onBranch=onBranch;if(onBranch&&(!G._brMsg||now()-G._brMsg>60000)){G._brMsg=now();UI.caption('On a Branch: you travel twice as fast','biome')}}
 if(!G._bcT||now()-G._bcT>300){G._bcT=now();G.bootCalm=SC.bootCalm(G)}
 {const c=G._carry||(SC.HUD14&&SC.HUD14.carry(m));const k=c?c.k:1;G.lean=k>=.995?0:Math.min(3,1+Math.floor((1-k)/.6*3))}   // 0.21.25: how far you bend under the load
 const step=Math.max(25,SC.STEP/((SC.HUD14?SC.HUD14.moveK(true):1)*(G.derived.speed||1)*SC.bootMoveK(G)*SC.ailSlowK(m)*((SC.Console&&SC.Console.speedK)||1)*(onBranch?SC.T('move.branch'):1)*((G.path&&!held.length&&tdir<0&&G.pathLen)?SC.pathPace(G.pathLen):1)));
 if(G.digging)digTick(m);if(G.chopping)chopTick(m);
 if(d>=0)G.path=null;else if(G.path&&!locked()&&!(SC.ailRooted&&SC.ailRooted(m))&&m.mcd<=0)d=pathDir();
 if(G.inside){const I=G.inside;if(d>=0&&m.mcd<=0){m.mcd=Math.max(m.mcd,-60)+step;const ox=I.x,oy=I.y;SC.P.insideStep(d);if(G.inside&&(I.x!==ox||I.y!==oy))SC.sfx('step_wood',{vol:.28,gap:90});if(G.path&&G.inside&&I.x===ox&&I.y===oy)pathBump()}if(G.inside){const sp=dt/step*1.06;const ox=I.rx,oy=I.ry;I.rx+=SC.clamp(I.x-I.rx,-sp,sp);I.ry+=SC.clamp(I.y-I.ry,-sp,sp);if(ox!==I.rx||oy!==I.ry)I.walk=now()}if(G.path&&!G.path.length&&m.mcd<=0)pathArrive();return}
 // eight-way movement: the newest horizontal and vertical keys combine into a diagonal
 let vx=0,vy=0;if(d>=0){vx=SC.DX[d];vy=SC.DY[d];if(held.length>1&&!locked()){const hz=[...held].reverse().find(k=>k===1||k===2),vt=[...held].reverse().find(k=>k===0||k===3);if(hz!==undefined&&vt!==undefined){vx=SC.DX[hz];vy=SC.DY[vt]}}}
 if(G.path&&G.path.length&&!G.inside&&d>=0&&!held.length&&tdir<0){const n=G.path[0];vx=Math.sign(n.x-m.x);vy=Math.sign(n.y-m.y)}
 if(vx&&vy&&m.mcd<=0){m.d=d;let moved=false;const nx=m.x+vx,ny=m.y+vy,tc=terr(nx,ny),c1=terr(m.x+vx,m.y),c2=terr(m.x,m.y+vy);
  if(tc&&tc!==4&&!monAt(nx,ny)&&c1&&c1!==4&&c2&&c2!==4){const k=stepK(tc,m)*1.414;m.x=nx;m.y=ny;m.diag=[vx,vy,now()];m.mcd=Math.max(m.mcd,-60)+step*k;m.curStep=step*k/1.414;moved=true;onStep()}
  if(!moved){if(G.path){m.mcd=90;pathBump()}else{const alt=terr(m.x,m.y+vy)&&!monAt(m.x,m.y+vy)&&terr(m.x,m.y+vy)!==4?(vy<0?3:0):(vx<0?1:2);d=alt}}else d=-1}
 if(d>=0&&m.mcd<=0){m.d=d;const nx=m.x+SC.DX[d],ny=m.y+SC.DY[d];const tc=terr(nx,ny);let moved=false;
  if(tc===4){const jx=nx+SC.DX[d],jy=ny+SC.DY[d],t2=terr(jx,jy);if(t2&&t2!==4&&!monAt(jx,jy)){m.x=jx;m.y=jy;const js=step*1.7;m.mcd=Math.max(m.mcd,-60)+js;m.curStep=js/2;m.jump={t0:now(),dur:js};SC.sfx('jump',{vol:.35});moved=true;onStep()}}
  else if(tc&&!monAt(nx,ny)){const k=stepK(tc,m);m.x=nx;m.y=ny;m.diag=null;m.mcd=Math.max(m.mcd,-60)+step*k;m.curStep=step*k;moved=true;onStep()}
  if(!moved){m.mcd=90;G.dirty=true;if(G.path)pathBump()}}
 if(!G.inside){const wc=terr(m.x,m.y)===3;if(wc){G.wetT=(G.wetT||0)+dt;if(G.wetT>=1000){G.wetT-=1000;const lava=isLava(m.x,m.y);const n=Math.max(1,Math.round(m.mhp*(lava?.2:.05)));if(lava)SC.ailAdd(m,'burning',3);if(m.hp>0)hurt(n,{nobleed:true,col:lava?'#ff8a30':'#7ac8ff'});if(!G._wetMsg||now()-G._wetMsg>20000){G._wetMsg=now();UI.log(lava?'The molten stream sears you! Get out!':'The cold water saps your strength. Get to dry land.','bad')}}}else G.wetT=0}
 if(G.path&&!G.path.length&&m.mcd<=0&&Math.abs(m.rx-m.x)+Math.abs(m.ry-m.y)<.05)pathArrive();
 const sp=dt/SC.STEP*1.06,spMe=dt/(m.curStep||step)*1.06;const mv=(e,s)=>{s=s||sp;const ox=e.rx,oy=e.ry;e.rx+=SC.clamp(e.tx-e.rx,-s,s);e.ry+=SC.clamp(e.ty-e.ry,-s,s);if(Math.abs(e.rx-e.tx)+Math.abs(e.ry-e.ty)>5){e.rx=e.tx;e.ry=e.ty}e.walk=(ox!==e.rx||oy!==e.ry)?now():e.walk||0};
 m.tx=m.x;m.ty=m.y;mv(m,spMe);for(const e of G.mons.values())mv(e);for(const e of G.prender.values())mv(e)}
// ---------- click to move ----------
function astar(sx,sy,goals,nb,maxN){const key=(x,y)=>x+','+y;const H=(x,y)=>{let b=1e9;for(const g of goals){const ax=Math.abs(g[0]-x),ay=Math.abs(g[1]-y);b=Math.min(b,Math.max(ax,ay)+.414*Math.min(ax,ay))}return b};
 const gs=new Set(goals.map(g=>key(g[0],g[1])));const open=[[H(sx,sy),0,sx,sy]];const came=new Map(),cost=new Map([[key(sx,sy),0]]);let n=0;const out=[];
 const push=e=>{open.push(e);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}};
 const pop=()=>{const top=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let s=i;if(a<open.length&&open[a][0]<open[s][0])s=a;if(b<open.length&&open[b][0]<open[s][0])s=b;if(s===i)break;[open[s],open[i]]=[open[i],open[s]];i=s}}return top};
 while(open.length&&n++<maxN){const [f,gc,x,y]=pop();const k=key(x,y);if(gc>cost.get(k))continue;
  if(gs.has(k)){const path=[];let c=k;while(c!==key(sx,sy)){const [px,py]=c.split(',').map(Number);path.unshift({x:px,y:py});c=came.get(c)}return path}
  out.length=0;nb(x,y,out);for(let i=0;i<out.length;i+=3){const nx=out[i],ny=out[i+1],nc=gc+out[i+2],nk=key(nx,ny);if(nc<(cost.has(nk)?cost.get(nk):1e9)){cost.set(nk,nc);came.set(nk,k);push([nc+H(nx,ny),nc,nx,ny])}}}
 return null}
const DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]];
function nbOut(x,y,out){const me=G.me;
 for(const [dx,dy] of DIAG){const nx=x+dx,ny=y+dy;if(Math.abs(nx-me.x)>60||Math.abs(ny-me.y)>60)continue;const c=terr(nx,ny),a=terr(x+dx,y),b=terr(x,y+dy);
  if(c&&c!==4&&a&&a!==4&&b&&b!==4&&G.fog.isExp(nx,ny)&&!monAt(nx,ny))out.push(nx,ny,(c===1?1:c===2?2:c===5?20:9)*1.414)}
 for(let d=0;d<4;d++){const nx=x+SC.DX[d],ny=y+SC.DY[d];if(Math.abs(nx-me.x)>60||Math.abs(ny-me.y)>60)continue;const c=terr(nx,ny);
  if(c===4){const jx=nx+SC.DX[d],jy=ny+SC.DY[d],c2=terr(jx,jy);if(c2&&c2!==4&&G.fog.isExp(jx,jy)&&!monAt(jx,jy))out.push(jx,jy,2.2+(c2===3?7:c2===2?1:0))}
  else if(c&&G.fog.isExp(nx,ny)&&!monAt(nx,ny))out.push(nx,ny,c===1?1:c===2?2:c===5?20:9)}}
function nbIn(x,y,out){for(let d=0;d<4;d++){const nx=x+SC.DX[d],ny=y+SC.DY[d];if(SC.P.interiorFree(nx,ny))out.push(nx,ny,1)}}
// 0.30.9: chopping takes a few seconds, like digging: strokes on the tree, chips flying; moving stops it
SC.CHOP_MS=3000;
function chopTick(m){const C=G.chopping;if(m.x!==C.x||m.y!==C.y||G.inside||G.world.tile(C.tx,C.ty)!==SC.TK.TREE){G.chopping=null;UI.log('You stop chopping.');return}const el=now()-C.t0;
 if(Math.floor(el/700)>C.n){C.n=Math.floor(el/700);m.swingT=now();m.d=dirTo(m.x,m.y,C.tx,C.ty);SC.sfx('chest_close',{vol:.6,gap:200});SC.P.bleed&&SC.P.bleed(C.tx+(m.x<C.tx?-.3:m.x>C.tx?.3:0),C.ty+.3,3,'chips',['#c8a060','#a07840','#e0c080'][(Math.random()*3)|0])}
 if(el>=SC.CHOP_MS){G.chopping=null;game.pushReq(['chop',C.tx,C.ty])}}
function digTick(m){const D=G.digging;if(m.x!==D.x||m.y!==D.y||G.inside){G.digging=null;UI.log('You stop digging.');return}const el=now()-D.t0;
 if(Math.floor(el/1000)>D.n){D.n=Math.floor(el/1000);m.swingT=now();SC.sfx('dig',{vol:.7,gap:300})}
 /* 0.30.3: digging shows: the body heaves with each stroke and earth flies from the hole */
 if(!D.pt||now()-D.pt>260){D.pt=now();const col=['#4a3220','#5a3c22','#6b4a2c'][(Math.random()*3)|0];SC.P.bleed&&SC.P.bleed(m.x+(m.dir===2?-.4:.4),m.y+.35,3,'dirt',col)}
 if(el>=SC.digMs()){G.digging=null;game.pushReq(['dig',m.x,m.y])}}
SC.DIG_MS=5000;SC.digMs=()=>SC.DIG_MS*(1-((G.derived&&G.derived.gath)|0)/100);   // gloves that help gathering shorten digging
// the attack action turns you to the most dangerous creature you can reach (most damage per hit, then nearest)
function dangerTarget(){const m=G.me,r=G.derived.reach;let best=null,bs=-1;
 for(let d=0;d<4;d++)for(let k=1;k<=r;k++){const x=m.x+SC.DX[d]*k,y=m.y+SC.DY[d]*k;const mo=monAt(x,y);if(mo){if(!mo.owner){const D=mo.custom||SC.monDef(mo.def)||{atk:1};const s=(D.atk||1)*(1+mo.lvl*.24)*(mo.hp>0?1:0)-k*.01;if(s>bs){bs=s;best=[mo,d]}}break}if(G.world.solid(x,y))break}
 // 0.21.25: diagonal neighbours too (as far as reach allows; a diagonal step counts as 2 toward it); you turn to its side
 if(!best)for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])for(let k=1;k<=Math.max(1,r>>1);k++){const x=m.x+a*k,y=m.y+b*k;const mo=monAt(x,y);if(mo){if(!mo.owner){const D=mo.custom||SC.monDef(mo.def)||{atk:1};const s=(D.atk||1)*(1+mo.lvl*.24)*(mo.hp>0?1:0)-k*.02;if(s>bs){bs=s;best=[mo,a<0?1:2,[a,b]]}}break}if(G.world.solid(x,y))break}
 return best}
function dirTo(ax,ay,bx,by){const dx=bx-ax,dy=by-ay;if(Math.abs(dx)>=Math.abs(dy)&&dx)return dx<0?1:2;return dy<0?3:0}
function planTo(tx,ty,replan){const m=G.me;G.path=null;G.pathGoal=null;if(SC.C29&&SC.C29.hold&&!replan&&Math.abs(tx-m.x)+Math.abs(ty-m.y)>1){const dx=tx-m.x,dy=ty-m.y;m.d=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);return}   /* 0.30.18: hold position */

 if(G.inside){const I=G.inside,L=I.lay;if(tx<0||ty<0||tx>=L.W||ty>=L.H)return;const free=SC.P.interiorFree(tx,ty);const k=L.t[ty*L.W+tx];
  const act=!free&&(k==='bed'||k==='lamp'||k==='door'||(SC.P.furn(I)&&SC.P.furn(I).has(tx+','+ty)));
  const goals=free?[[tx,ty]]:[0,1,2,3].map(d=>[tx+SC.DX[d],ty+SC.DY[d]]).filter(g=>SC.P.interiorFree(g[0],g[1])||(g[0]===I.x&&g[1]===I.y));
  if(!goals.length)return;const p=(goals.some(g=>g[0]===I.x&&g[1]===I.y))?[]:astar(I.x,I.y,goals,nbIn,900);if(!p)return;G.path=p;G.pathGoal={x:tx,y:ty,act,door:k==='door',fails:0};return}
 if(!G.fog.isExp(tx,ty)){UI.log('You haven\'t explored there yet.');return}
 const tt=G.world.tents.size?G.world.tentAt(tx,ty):null;if(tt){const dx0=tt.x,dy0=tt.y+(tt.size-1)/2;/* 0.30.7: click the flap from up to 3 tiles away to go straight in */if(!replan&&tx===dx0&&ty===dy0&&Math.max(Math.abs(m.x-dx0),Math.abs(m.y-dy0))<=3&&m.y>=dy0){G.path=null;SC.P.enter(Object.assign({},tt,{door:true}));return}tx=dx0;ty=dy0}
 const mo=monAt(tx,ty);const po=G.world.poi(tx,ty);const c=terr(tx,ty);
 let act=null;if(mo&&!mo.owner)act={mon:mo.id};else if(tt)act={face:true,tent:1};else if(po&&(po.k==='npc'||po.k==='chest'||po.k==='ore'||po.k==='hole'||po.k==='fire'||po.k26))act={face:true};else if(po&&po.k==='col'&&!UI.S.feat.autopick)act={on:true};
 const stand=c&&c!==4&&!mo&&!(act&&act.face);
 let goals=stand?[[tx,ty]]:[0,1,2,3].map(d=>[tx+SC.DX[d],ty+SC.DY[d]]).filter(g=>{const cc=terr(g[0],g[1]);return (cc&&cc!==4&&!monAt(g[0],g[1]))||(g[0]===m.x&&g[1]===m.y)});
 if(tt)goals=goals.filter(g=>g[1]===ty+1);
 if(!goals.length){if(!replan)UI.log('No way to reach that spot.','bad');return}
 const here=goals.some(g=>g[0]===m.x&&g[1]===m.y);const p=here?[]:astar(m.x,m.y,goals,nbOut,7000);
 if(!p){if(!replan)UI.log('No path through the land you\'ve explored.','bad');return}
 G.path=p;G.pathGoal={x:tx,y:ty,act,fails:0,replans:replan||0};if(!replan)G.pathLen=Math.max(p.length,G.pathGoal.act?1:p.length)}
function pathDir(){const m=G.me,I=G.inside;const px=I?I.x:m.x,py=I?I.y:m.y;while(G.path.length&&G.path[0].x===px&&G.path[0].y===py)G.path.shift();if(!G.path.length)return -1;const n=G.path[0];return dirTo(px,py,n.x,n.y)}
function pathBump(){const g=G.pathGoal;if(!g){G.path=null;return}if(++g.fails<3)return;if(!G.inside&&(g.replans|0)<4){planTo(g.x,g.y,(g.replans|0)+1);return}G.path=null;G.pathGoal=null}
function pathArrive(){const g=G.pathGoal,m=G.me;G.path=null;G.pathGoal=null;if(!g||!g.act)return;
 if(G.inside){const I=G.inside;I.d=dirTo(I.x,I.y,g.x,g.y);if(g.door){SC.P.insideStep(I.d);return}SC.P.insideAct();return}
 if(g.act.mon){const mo=G.mons.get(g.act.mon);if(!mo)return;if(Math.abs(mo.tx-m.x)+Math.abs(mo.ty-m.y)!==1){if((g.replans|0)<6)planTo(mo.tx,mo.ty,(g.replans|0)+1);return}m.d=dirTo(m.x,m.y,mo.tx,mo.ty);G.dirty=true;return attack(mo)}
 if(g.act.face)m.d=dirTo(m.x,m.y,g.x,g.y);G.dirty=true;interact()}
function facing(){const m=G.me;return [m.x+SC.DX[m.d],m.y+SC.DY[m.d]]}
// 0.23.1 (GDD 14 Dec 2026): Feed is Interact. E on a calm creature that would take something you carry feeds it; anything else is attacked as before
function canFeed(mo){if(!mo||mo.owner)return false;const D=mo.custom||SC.monDef(mo.def)||{};if(SC.untameable(D,mo.def)||(!G.rules.tameAll&&(SC.isHumanoidShape(D.s)||mo.custom)))return false;
 const diet=SC.dietOf(D);return G.me.inv.some(it=>it&&SC.eats(diet,SC.foodOf(it)))}
function targetMon(){const m=G.me,r=G.derived.reach;if(m.diag&&now()-m.diag[2]<1500){const [a,b]=m.diag;for(let k=1;k<=Math.max(1,r>>1);k++){const x=m.x+a*k,y=m.y+b*k;const mo=monAt(x,y);if(mo&&mo.owner)break;if(mo)return mo;if(G.world.solid(x,y))break}}for(let k=1;k<=r;k++){const x=m.x+SC.DX[m.d]*k,y=m.y+SC.DY[m.d]*k;const mo=monAt(x,y);if(mo&&mo.owner)return null;if(mo)return mo;if(G.world.solid(x,y))break}return null}
function interact(){const m=G.me;if(G.inside)return SC.P.insideAct();G.digging=null;if(SC.Comp15&&SC.Comp15.tryTend())return;
 /* 0.21.26: your Rootchest opens with E only when you face it, or when there's nothing else here to use */if(SC.Rootchest){const b=SC.Rootchest.near();const [f0,f1]=facing();if(b&&!b.faint&&b.tx===f0&&b.ty===f1){SC.Rootchest.open(b);return}}
 // 0.13.1: someone you can talk to, right in front (or one step beside you), comes before a passing creature
 {const [ax,ay]=facing();if(!monAt(ax,ay)){let tp=G.world.poi(ax,ay);if(!(tp&&tp.k==='npc')){tp=null;for(let d=0;d<4&&!tp;d++){const q=G.world.poi(m.x+SC.DX[d],m.y+SC.DY[d]);if(q&&q.k==='npc'){tp=q;if(m.d!==d){m.d=d;G.dirty=true}}}}
  if(tp){if(tp.tm&&SC.T26u){SC.T26u.use(tp);return}if(G.world.deltas.get(tp.key)==='n'&&!tp.special){UI.log(tp.name+' has nothing more to say.');return}G.encDismissed.clear();game.pushReq(['talk',tp.x,tp.y]);return}}}
 {const dt=dangerTarget();if(dt){if(m.d!==dt[1]){m.d=dt[1];G.dirty=true}if(dt[2])m.diag=[dt[2][0],dt[2][1],now()];return attack(dt[0])}}const [fx,fy]=facing();const mo=targetMon();if(mo&&canFeed(mo))return game.action('tame');if(mo)return attack(mo);
 let po=G.world.poi(fx,fy)||G.world.poi(m.x,m.y);if(!po){const p2=G.world.poi(fx+SC.DX[m.d],fy+SC.DY[m.d]);if(p2&&p2.k==='npc'&&!G.world.solid(fx,fy))po=p2}if(!po&&SC.Rootchest&&G.world.tile(fx,fy)!==SC.TK.TREE){const b=SC.Rootchest.near();if(b&&!b.faint){SC.Rootchest.open(b);return}}
 if(!po){m.swingT=now();if(G.world.tile(fx,fy)===SC.TK.TREE&&!G.world.tentAt(fx,fy)){if(SC.C26&&SC.C26.tryFree(fx,fy))return;if(G.chopping)return;G.path=null;G.chopping={t0:now(),x:m.x,y:m.y,tx:fx,ty:fy,n:0};m.swingT=now();SC.sfx('chest_close',{vol:.7})}return}
 if(po.k==='tent'){if(po.door||(fx===po.x&&fy===po.y+(po.size-1)/2)){SC.P.enter(po);return}UI.log(po.name?po.name+'\'s tent. The way in is the flap at the front.':'A tent.');return}
 if(po.k==='chest'){SC.sfx('chest_open');G.chest={key:po.key,x:po.x,y:po.y,camp:!!po.camp,storage:!!(po.storage||po.camp),kind:po.sk||'misc.chest',items:null,t0:now()};game.pushReq(['open',po.key]);UI.open('inv');UI.open('chest');return}
 if((po.k26||po.tm)&&SC.T26u){SC.T26u.use(po);return}
 if(po.k==='npc'){if(G.world.deltas.get(po.key)==='n'&&!po.special){UI.log(po.name+' has nothing more to say.');return}G.encDismissed.clear();game.pushReq(['talk',po.x,po.y]);return}
 if(po.k==='hole'&&SC.O26){SC.O26.use(po);return}
 if(po.k==='ore'){m.swingT=now();SC.sfx('mine');game.pushReq(['mine',po.x,po.y]);return}
 if(po.k==='col'){game.pushReq(['take',po.x,po.y]);return}
 if(po.k==='fire'){UI.log('The campfire is warm. Beyond the Trunk, the rings of the great Ash are waiting.');return}}
function attack(mo){const m=G.me,D=G.derived,t=now();if(t-m.lastAtk<D.cd)return;if(SC.ailCharmBlocks&&SC.ailCharmBlocks(m,mo.id)){m.lastAtk=t;float(mo.tx,mo.ty,'charmed','#ff9ad0');return}m.lastAtk=t;m.swingT=t;SC.sfx('swing',{vol:.55});let dmg=D.atk*(0.85+Math.random()*.3);
 if(D.magic>0&&m.mp>=D.mc){m.mp-=D.mc;dmg+=D.magic;if(D.mc)addXP('wizardry',1)}if(SC.ailMiss&&Math.random()<SC.ailMiss(m)){float(mo.tx,mo.ty,'miss','#ffe58a');return}dmg*=SC.ailAtkK?SC.ailAtkK(m):1;const mod=SC.P.attackMods(mo,dmg);dmg=Math.max(1,Math.round(mod.dmg));game.pushReq(['hit',mo.id,dmg,D.reach].concat(mod.flags?[mod.flags]:[]))}
game.action=function(a){const m=G.me;if(!G.inGame)return;if(/^c\d$/.test(a)){if(SC.HUD14)SC.HUD14.useQuick(+a[1]);return}const lv=k=>m.sk[SC.SKI[k]];
 switch(a){
 case'act':return interact();
 case'dig':if(lv('study')<1)return UI.log('Dig unlocks at Study 1.','bad');if(G.digging)return;G.path=null;G.digging={t0:now(),x:m.x,y:m.y,n:0};m.swingT=now();SC.sfx('dig');UI.log('Digging… (5 seconds; moving stops it)');return;
 case'blink':{if(lv('wizardry')<2)return UI.log('Blink unlocks at Wizardry 2.','bad');if(m.mp<6)return UI.log('Not enough magic.','bad');const range=Math.min(10,3+lv('wizardry')-2);let best=null;
  for(let k=range;k>=2;k--){const x=m.x+SC.DX[m.d]*k,y=m.y+SC.DY[m.d]*k;if(!blocked(x,y)){best=[x,y];break}}if(!best)return UI.log('Nowhere to blink to.','bad');
  m.mp-=6;SC.sfx('teleport',{vol:.6});float(m.x,m.y,'✧','#b8a0ff');m.x=best[0];m.y=best[1];onStep(true);addXP('wizardry',2);return}
 case'bamf':if(lv('wizardry')<4)return UI.log('Bamf unlocks at Wizardry 3.','bad');if(m.mp<20)return UI.log('Bamf needs 20 magic.','bad');return UI.openBamf();
 case'tame':{let mo=null;for(let k=1;k<=2&&!mo;k++){const x=m.x+SC.DX[m.d]*k,y=m.y+SC.DY[m.d]*k;const e=monAt(x,y);if(e&&!e.owner)mo=e}
  // any creature within two tiles can be fed (0.12.1): the one you face first, else the nearest, and you turn to it
  if(!mo){let bd=9;for(const e of G.mons.values()){if(e.owner)continue;const d=Math.max(Math.abs(e.tx-m.x),Math.abs(e.ty-m.y));if(d>=1&&d<=2&&d<bd){bd=d;mo=e}}
   if(mo){const dx=mo.tx-m.x,dy=mo.ty-m.y;const nd=Math.abs(dx)>=Math.abs(dy)?(dx>0?SC.DX.indexOf(1):SC.DX.indexOf(-1)):(dy>0?SC.DY.indexOf(1):SC.DY.indexOf(-1));if(nd>=0&&m.d!==nd){m.d=nd;G.dirty=true}}}
  if(mo&&SC.G26&&SC.G26.can(mo)){SC.G26.act(mo);return}
  if(!mo){UI.log('Stand within two tiles of a creature to feed it.','bad');return}
  const D=mo.custom||SC.monDef(mo.def)||{};if(SC.untameable(D,mo.def)||(!G.rules.tameAll&&(SC.isHumanoidShape(D.s)||mo.custom)))return UI.log(`${SC.monName(D,mo.lvl)} can't be tamed.`,'bad');
  const diet=SC.dietOf(D);let fi=-1;m.inv.forEach((it,i)=>{if(fi<0&&it&&SC.eats(diet,SC.foodOf(it)))fi=i});
  if(fi<0)return UI.log(`${D.n} won't take anything you carry. It eats ${diet==='plant'?'plants or bread':diet==='meat'?'meat or animal specimens':'plants, meat or bread'}.`,'bad');
  const food=m.inv[fi];const fn=SC.dispName(food,m.sk);consume(fi);done();m.swingT=now();UI.log(`You hold out ${fn}. Stay calm and close.`);return game.pushReq(['feed',mo.id,SC.foodOf(food)])}
 case'pets':return UI.toggle('pets');case'look':return UI.toggle('look');
 case'potion':{let bi=-1,bh=0;m.inv.forEach((it,i)=>{if(it&&it.b==='pot'){const h=SC.potionFx(it).hp||0;if(h>bh){bh=h;bi=i}}});if(bi<0)return UI.log('No healing potions.','bad');return drink(bi)}
 case'inv':return UI.toggle('inv');case'comp':return UI.toggle('comp');case'map':return UI.toggle('map');case'tent':return UI.toggle('tent');case'book':return UI.toggle('book');
 default:if(a&&a.startsWith('q'))return SC.P.useQuick(+a.slice(1))}};
game.doBamf=function(x,y){const m=G.me;if(!G.fog.isExp(x,y)){UI.log('You can only Bamf to places you have explored.','bad');return false}if(m.mp<20){UI.log('Bamf needs 20 magic.','bad');return false}
 const ids=G.peerList.filter(p=>!p.me&&Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y))<=1).map(p=>p.id);m.mp-=20;game.pushReq(['bamf',x,y,ids]);float(m.x,m.y,'BAMF!','#ffd060');SC.sfx('teleport');teleport(x,y);
 addXP('wizardry',6);UI.log('Bamf!'+(ids.length?` (${ids.length} companion${ids.length>1?'s':''} came along)`:''),'xp');return true};
game.setZoom=v=>{G.zoomMul=v};
// 0.21.26: crouch and prone. Each step down halves your speed, how far creatures notice you, and how clearly other players see you; your name plate hides.
game.stance=function(s){s=SC.clamp(s|0,0,2);if(G.me.body==null&&s){UI.log('A Shadow can\'t crouch.','bad');return}if((G.stance|0)===s)return;G.stance=s;G.dirty=true;G.look=null;SC.sfx&&SC.sfx('step_grass1',{vol:.4});
 UI.log(['You stand up.','You crouch: half speed, harder to notice. A crouched hit on a creature that hasn\'t noticed you is a sneak attack.','You lie prone and crawl: a quarter speed, very hard to notice, but your blows are weak.'][s])};
Object.assign(game,{addXP,hurt:n=>hurt(n),float:(x,y,t,c)=>float(x,y,t,c),teleport:(x,y)=>teleport(x,y),onStep:f=>onStep(f),monAt:(x,y)=>monAt(x,y),blocked:(x,y)=>blocked(x,y),terr:(x,y)=>terr(x,y),done:()=>done(),addItem:it=>addItem(it),consume:(i,n)=>consume(i,n),recompute:()=>recompute()});
game.setText=function(s,text){const it=game.itemAt(s);if(!it||!SC.hasRead(it)||SC.readText(it.t).signed)return false;it.t=String(text).slice(0,SC.TEXTMAX);done();return true};
game.signText=function(s){const it=game.itemAt(s);if(!it||!SC.hasRead(it)||SC.readText(it.t).signed)return false;it.t=SC.signText(it.t,G.name);UI.log('Signed and sealed. The words can never be changed.','good');done();return true};
game.salvage=function(s){const m=G.me,it=game.itemAt(s);if(!it||s.c!=='inv')return;if(!SC.hasAb(m.sk,'salvage'))return UI.log('Salvage unlocks at Crafting 3.','bad');m.inv[s.i]=null;SC.salvage(it).forEach(x=>addItem(x));addXP('crafting',4);UI.log('Salvaged into raw materials.','loot');UI.sel=null;done()};
game.reforge=function(s){const m=G.me,it=game.itemAt(s);if(!it)return;if(!SC.hasAb(m.sk,'reforge'))return UI.log('Reforge unlocks at Crafting 5.','bad');const j=m.inv.findIndex(x=>x&&x.b==='ing.'+(it.m||1));if(j<0)return UI.log('You need a '+SC.METALS[it.m||1].n+' ingot.','bad');consume(j);const q=Math.floor(Math.random()*100);it.q=Math.max(it.q,q);if(Math.random()<.15&&it.r<6){it.r++;UI.log('The reforging is flawless: rarity rises to '+SC.RARITY[it.r]+'!','loot')}else UI.log('Reforged. Quality now '+it.q+'.','good');addXP('crafting',6);done()};
game.transmute=function(s){const m=G.me,it=game.itemAt(s);if(!it||s.c!=='inv'||!SC.isStone(it))return;if(!SC.hasAb(m.sk,'transmute'))return UI.log('Transmute Stone unlocks at Study 8.','bad');const r=SC.transmuteStone(it,Math.random);consume(s.i);addItem(r);addXP('study',4);UI.log('Transmuted into '+SC.stats(r).name+'.','loot');done()};
game.portrait=function(cv,e){let po0=e.npc||G.world.poi(e.x,e.y);if(po0&&!po0.key)po0=Object.assign({},po0,{key:po0.x!=null?po0.x+','+po0.y:String(e.id||e.title||'enc')});/* 0.25.0: a person met on the road has no world key; give the portrait one */if(po0){const K0=po0.kind>=0?SC.NPCKINDS[po0.kind]:null;if((po0.t==='hum'||(K0&&(K0.t==='hum'||SC.isHumanoidShape(K0.s))))&&po0.special!=='sapling'&&SC.Art22&&SC.Art22.drawPor(cv,po0))return;if(K0&&po0.special!=='sapling'&&SC.Art22&&SC.Art22.spriteCanvas){const sc=SC.Art22.spriteCanvas({n:K0.n,s:K0.s,c:K0.c},192);if(sc){cv.width=cv.height=192;const g=cv.getContext('2d');g.fillStyle='#120c08';g.fillRect(0,0,192,192);g.drawImage(sc,0,0);cv.classList.add('por22');return}}const sh=po0.special==='sapling'?'sapling':po0.t==='hum'?'hum':K0?K0.s:'stone';cv.width=cv.height=96;SC.drawPortrait(cv.getContext('2d'),96,sh,K0?K0.c[0]:'#4fbf5a',K0?K0.c[1]:'#6b4423');return}const c=cv.getContext('2d');c.imageSmoothingEnabled=false;const po=G.world.poi(e.x,e.y);if(!po)return;
 const K=po.kind>=0?SC.NPCKINDS[po.kind]:null;if(po.t==='hum'&&K)SC.paintPx(c,SC.humRows(0,0),{k:'#140e0a',s:'#f0c8a0',e:'#140e0a',h:SC.PHAIR[po.kind%8],c:K.c[0],d:K.c[1],b:'#3b2a20'},false);
 else if(po.t==='cre'&&K)SC.paintPx(c,SC.PX[K.s]||SC.PX.quad,{k:'#140e0a',c:K.c[0],d:K.c[1],e:'#ffe040',t:'#e8a030',l:'#fff',w:'#fff'},false);
 else{c.fillStyle='#6a7a6a';c.fillRect(4,2,8,13);c.fillStyle='#7affd8';c.fillRect(7,5,2,6)}};

SC.npcLook=(po,K)=>npcLook(po,K);function npcLook(po,K){const L={skin:po.kind===12||po.kind===13?'#9aa898':'#f0c8a0',hair:SC.PHAIR[po.kind%8],tunic:K.c[0],tunic2:K.c[1],trousers:'#4a3a2a'};const R=SC.h2(po.x,po.y,7);
 const W=['axe','spear','sword','staff','hammer','dagger','bow','mace'];if(po.disp==='hostile'||R<.5){L.wt=W[(R*97|0)%8];L.wc='#8a8f98';L.wc2='#c0c4cc'}if(R>.6)L.cloak=SC.shade(K.c[1],-10);if(po.disp==='hostile'&&R>.3)L.head='#7a7a82';if(R<.25)L.shield='#7a4a24';return L}
const custCache=new Map();function custObj(s){let c=custCache.get(s);if(!c){c=SC.custUnpack(s);custCache.set(s,c);if(custCache.size>64)custCache.delete(custCache.keys().next().value)}return c}
SC.custObj=custObj;
// ---------- floating text ----------
function float(x,y,text,col){if(!UI.S.feat.dmg&&/^\d+$/.test(text))return;G.floats.push({x,y,text,col,born:now()})}

// ---------- rendering ----------
const glc=$('gl'),ov=$('ov'),oc=ov.getContext('2d');
game.dayPhase=function(){const T=(G.hostTime+(now()-G.hostTimeAt))/1000;return ((T/SC.T('day.len'))+.32)%1};
game.dayK=()=>dayK();
function dayK(){if(SC.D26&&SC.D26.under())return .04;if(!UI.S.feat.daynight)return 1;const T=(G.hostTime+(now()-G.hostTimeAt))/1000;const ph=((T/SC.T('day.len'))+.32)%1;const day=.5-.5*Math.cos(ph*Math.PI*2);return SC.clamp((day-.18)/.5,0,1)}
function dayAmb(bi){const T=(G.hostTime+(now()-G.hostTimeAt))/1000;const ph=((T/SC.T('day.len'))+.32)%1;const day=.5-.5*Math.cos(ph*Math.PI*2);const k=SC.clamp((day-.18)/.5,0,1);const B=SC.BIOMES[bi].amb;
 /* 0.21.12: under the canopy the ground is dim; direct sun comes only through its gaps (canopy.js). Tuning: Light and sky */
 const f=UI.S.feat.canopy===false?1:SC.lerp(SC.T('amb.night'),SC.T('amb.day'),UI.S.feat.daynight?k:1);
 if(!UI.S.feat.daynight)return B.map(v=>v*f);const n=[.17,.19,.32];return [SC.lerp(n[0]*B[0],B[0],k)*f,SC.lerp(n[1]*B[1],B[1],k)*f,SC.lerp(n[2]*B[2],B[2],k)*f]}
function render(t){const dpr=Math.min(2,devicePixelRatio||1)*(SC.Gfx?SC.Gfx.dprK():1);const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);R.resize(w,h);if(ov.width!==w||ov.height!==h){ov.width=w;ov.height=h}
 const m=G.me,W=G.world,D=G.derived;
 const across=SC.clamp(innerWidth/94,9,26);const zoom=w/(across*16)*G.zoomMul*(G.zoomPlace||1);
 if(G.inside){const c=SC.P.renderInterior(R,t,w,h,zoom);G.view={cx:c.cx,cy:c.cy,zoom:c.zoom,w,h,dpr,inside:true};oc.setTransform(1,0,0,1,0,0);oc.clearRect(0,0,w,h);const I=G.inside;const fsz=Math.max(12,Math.round(13*dpr));oc.font=`${fsz}px Averia Serif Libre, serif`;oc.textAlign='center';
  for(const [id,p] of G.peers){const pr=p.presence;if(pr.in!==I.key)continue;const sx=((pr.ix|0)*16+8-c.cx)*c.zoom+w/2,sy=((pr.iy|0)*16-c.cy)*c.zoom+h/2;oc.fillStyle='rgba(10,7,5,.65)';const tw=oc.measureText(clean(pr.n)).width;oc.fillRect(sx-tw/2-5,sy-fsz-2,tw+10,fsz+4);oc.fillStyle=SC.PCOL[(pr.col|0)%8][0];oc.fillText(clean(pr.n),sx,sy)}
  drawPath((x,y)=>[(x*16-c.cx)*c.zoom+w/2,(y*16-c.cy)*c.zoom+h/2],c.zoom,dpr);
  G.peerList=[{id:G.myId,me:true,n:G.name,nk:G.nick||'',col:G.col,x:m.x,y:m.y,hp:m.hp,mhp:m.mhp}].concat([...G.peers].filter(([i,p])=>typeof p.presence.x==='number').map(([id,p])=>({id,me:false,n:clean(p.presence.n),nk:clean(p.presence.nk||''),col:(p.presence.col|0)%8,x:p.presence.x,y:p.presence.y,hp:p.presence.hp|0,mhp:p.presence.mhp|0,host:p.presence.r==='h'})));return}
 let cx=m.rx*16+8,cy=m.ry*16+8;if(now()-(G.shake||0)<180){cx+=(Math.random()-.5)*4;cy+=(Math.random()-.5)*4}
 if(G.camSnap){const k=1-Math.exp(-(G._dt||16)/120);G.cam.x-=G.cam.x*k;G.cam.y-=G.cam.y*k;if(Math.abs(G.cam.x)+Math.abs(G.cam.y)<.4){G.cam.x=G.cam.y=0;G.camSnap=false}}
 cx+=G.cam.x;cy+=G.cam.y;
 cx=Math.round(cx*zoom)/zoom;cy=Math.round(cy*zoom)/zoom;G.view={cx,cy,zoom,w,h,dpr,inside:false};
 R.begin(cx,cy,zoom);const hw=w/zoom/2,hh=h/zoom/2;const x0=Math.floor((cx-hw)/16)-1,x1=Math.ceil((cx+hw)/16)+1,y0=Math.floor((cy-hh)/16)-1,y1=Math.ceil((cy+hh)/16)+1;
 const seed=W.seed;let em=0;
 const TKs=SC.TK,sway=[],tw=t/1000;G._bigT=[];const NT=SC.Nature&&SC.Nature.on()?SC.Nature:null;if(NT)NT.begin(R);const VL=SC.Village&&SC.Village.on()?SC.Village:null;if(VL)VL.begin(R,x0,y0,x1,y1);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=W.tile(x,y),bi=W.biome(x,y);let v=(SC.h2(x,y,seed^5)*4)|0;
  const B=SC.BIOMES[bi];if(k===TKs.GIANT){/* 0.21.9 Ash Giant: which sides are open sets the rounded rim */v=(W.tile(x,y-1)!==k?1:0)|(W.tile(x+1,y)!==k?2:0)|(W.tile(x,y+1)!==k?4:0)|(W.tile(x-1,y)!==k?8:0)|(((SC.h2(x,y,seed^77)*3)|0)<<4)}else if(k===TKs.TREE||(k===TKs.SP&&B.special==='bigfern')){const fh=SC.h2(x,y,seed^0x51f);v+=fh<.2?4:fh<.4?8:0}   /* 0.21.2: one in five smaller, one in five worn */const sw=k===TKs.TREE||k===TKs.DET||(k===TKs.SP&&(B.special==='hay'||B.special==='lumflower'||B.special==='bigfern'));
  const GR=SC.Ground&&SC.Ground.on()?SC.Ground:null;
  if(sw){if(GR)GR.draw(R,bi,TKs.G,x,y);else R.quad(R.tileCell(bi,k,v,'g'),x*16,y*16,16,16,1,1,1,0);
   // own phase and rate per tile, so nothing moves in step; a slow gust rolls across the land
   const wk=SC.windK==null?1:SC.windK;const ph=SC.h2(x,y,seed^41)*6.283,rate=(.85+SC.h2(x,y,seed^43)*.4)*B.sway*(.4+.6*wk);const gust=.65+.35*Math.sin(tw*.35*B.sway+x*.07+y*.05);
   const amp=(k===TKs.TREE?1.25:k===TKs.DET?.8:1.05)*Math.min(2.2,wk);if(NT&&k===TKs.TREE&&NT.tile(k,bi,x,y,v,amp*gust*Math.sin(tw*1.6*rate+ph)+amp*.35*gust))continue;{const tf=k===TKs.TREE&&GR&&GR.treeOn()?GR.tree(bi):null;const _q=[R.tileCell(bi,k,v,'t'),x*16,y*16,amp*gust*Math.sin(tw*1.6*rate+ph)+amp*.35*gust,tf?tf[0]:SC.tileFlag(bi,k),tf&&tf[1],tf&&tf[2],tf&&tf[3]];if(k===TKs.TREE){_q.push(y);G._bigT.push(_q)}else sway.push(_q)}}
  else if(k===TKs.PATH&&SC.Gfx&&SC.Gfx.S().bark){const P=TKs.PATH,h=SC.h2;const mk=(W.tile(x-1,y)===P&&h(2*x,2*y+1,seed^0xba)<.42?1:0)|(W.tile(x+1,y)===P&&h(2*x+2,2*y+1,seed^0xba)<.42?2:0)|(W.tile(x,y-1)===P&&h(2*x+1,2*y,seed^0xba)<.42?4:0)|(W.tile(x,y+1)===P&&h(2*x+1,2*y+2,seed^0xba)<.42?8:0);
   R.quadUV([0,0,.0001,.0001],x*16,y*16,16,16,mk/15,SC.branchDir(W,x,y),1,250)}   /* 0.21.25 bark Branch; 0.30.17: G carries the Branch's local direction so the bark's grain follows it */
  else if(NT&&k===TKs.ROCK&&NT.tile(k,bi,x,y,v,0)){if(GR)GR.draw(R,bi,TKs.G,x,y);else R.quad(R.tileCell(bi,TKs.G,v),x*16,y*16,16,16,1,1,1,0)}
  else{const gd=GR&&GR.draw(R,bi,k,x,y);if(gd!=='only')R.quad(R.tileCell(bi,k,v),x*16,y*16,16,16,1,1,1,SC.tileFlag(bi,k));if(NT){NT.decor(k,bi,x,y);NT.cluster(k,bi,x,y)}}
  const lc=SC.tileLight(bi,k);if(lc&&em<90&&G.fog.isExp(x,y)&&((x*7+y*13)&1)===0){em++;const c=SC.rgb(lc);R.addLight(x*16+8,y*16+8,38,[c[0]/255,c[1]/255,c[2]/255],.42)}}
 if(NT)NT.shadows(R);for(const q of sway)R.quadSway(q[0],q[1],q[2],16,16,q[3],q[4],q[5],q[6],q[7]);
 // fungal glow: dull baked glow always, a bright flare now and then (with real light when lights are on)
 if(UI.S.feat.fungi!==false)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=W.tile(x,y);if(k!==TKs.G&&k!==TKs.G2&&k!==TKs.DET)continue;const bi=W.biome(x,y);const f=SC.fungusAt(x,y,bi,k,seed);if(!f)continue;
  const b=SC.fungusBright(f,tw);const tint=.6+.4*b;R.quad(SC._fungusCell(R,f.v,f.sul),x*16,y*16,16,16,tint,tint,tint,1);
  if(b>.05&&em<90&&G.fog.isExp(x,y)){em++;const c=SC.rgb(SC.FUNGUS_COL[f.sul?1:0][0]);R.addLight(x*16+8,y*16+10,30+18*b,[c[0]/255,c[1]/255,c[2]/255],.25+.55*b)}}
 SC.P.renderDecals(R);
 // entities
 const ents=[];if(NT)NT.push(R,ents);
 // 0.30.24: stylised trees (Sveppwood mushrooms, charred, dead, glowing) stand up and sort with everyone by row, so you pass
 // behind them, and follow Tuning → Tree and rock size (25% bigger than a tile at the default)
 {const sc=1.25*((SC.T?SC.T('nat.scale'):.75)/.75),S=16*sc;for(const q of G._bigT){const X=q[1]+8-S/2,Y=q[2]+15-S,ty=q[8];ents.push({y:ty+.6,f:()=>R.quadSway(q[0],X,Y,S,S,q[3]*sc,q[4],q[5],q[6],q[7])})}}if(VL)VL.push(R,ents);const tx=Math.round(m.rx),ty=Math.round(m.ry);const rng=Math.ceil(Math.max(hw,hh)/16)+2;const geo=m.sk[3];
 for(const po of W.nearbyPois(tx,ty,rng)){const px=po.x*16,py=po.y*16;const st=W.deltas.get(po.key);
  if(po.k==='col'){const it={b:po.id,r:0,q:50};const bob=Math.sin(t/400+po.x)*1.2;ents.push({y:po.y,f:()=>{R.quad(R.iconCell(it),px+4.4,py+3.4+bob,7.2,7.2,1,1,1,po.rare||po.seam?1:0)/* 0.30.23: dropped things 40% smaller */}});if(po.seam&&G.fog.isExp(po.x,po.y))R.addLight(px+8,py+8,34,[.37,.88,.54],.5);if(po.rare){const c=SC.rgb(SC.ITEMS[po.id].col[0]);R.addLight(px+8,py+8,40,[c[0]/255,c[1]/255,c[2]/255],.7)}}
  else if(po.k==='tent'){if(G._tdf!==G._fid){G._tdf=G._fid;G._td=new Set()}if(G._td.has(po.key))continue;G._td.add(po.key);const N=po.size,hf=(N-1)/2;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=(po.x-hf+i)*16,Y=(po.y-hf+j)*16;ents.push({y:po.y-hf+j-.4,f:()=>R.quad(R.tentCell(N,po.hue,i,j),X,Y,16,16,1,1,1,0)})}R.addLight(po.x*16+8,(po.y+hf)*16+8,30,[1,.8,.5],.3*po.light/100+.05)}
  else if(po.k==='chest'){const kk=po.sk&&po.sk!=='misc.chest'?po.sk.slice(5):po.storage||po.camp?'chests':st==='o'?'chesto':'chest';ents.push({y:po.y,f:()=>{if(po.pile&&SC.pileCell){R.quadBig(SC.pileCell(R,po.pile,po.fill),px-1.6,py-3.2,19.2,19.2,1,1,1,0);return}if(SC.Mimic&&SC.Mimic.on())R.quadBig(SC.Mimic.chest(R),px-8,py-16,32,32,1,1,1,0);else R.quad(R.miscCell(kk),px,py,16,16,1,1,1,0)}})}
  else if(po.k==='ore')ents.push({y:po.y,f:()=>R.quad(R.miscCell('ore',po.tier),px,py,16,16,1,1,1,0)});
  else if(po.k==='hole'){const rs=SC.O26&&SC.O26.resting(W,po),hs=rs?8:16;
   // 0.30.24: while a Nisse is down the hole, the hole glows in the Nisse's own light
   let nz=null;for(const e of G.mons.values())if(e.owner&&SC.isNisse(e.def)&&e.tx===po.x&&e.ty===po.y){nz=e;break}
   if(nz){const D3=(nz.custom&&nz.custom.s==='wisp'?nz.custom:SC.monDef(nz.def))||{c:['#e8d070']};const c=SC.rgb(D3.s==='wisp'&&D3.c[0]||'#e8d070');const k=.75+.25*Math.sin(t/260+po.x);R.addLight(px+8,py+9,26+8*k,[c[0]/255,c[1]/255,c[2]/255],.7+.3*k);
    ents.push({y:po.y-.4,f:()=>{R.quad(R.miscCell('hole',po.tier+'c'),px,py,16,16,c[0]/255*3.2*k,c[1]/255*3.2*k,c[2]/255*3.2*k,1)}})}
   else ents.push({y:po.y-.4,f:()=>R.quad(R.miscCell('hole',po.tier+(!rs&&Math.sin(t/700+po.x*1.7+po.y)>.55?'c':'')),px+(16-hs)/2,py+(16-hs)/2+(rs?2:0),hs,hs,1,1,1,0)})}
  else if(po.k==='fire'){ents.push({y:po.y,f:()=>R.quad(R.miscCell('fire',((t/150)|0)%2),px,py,16,16,1,1,1,1)});R.addLight(px+8,py+8,140+Math.sin(t/90)*6,[1,.62,.3],1)}
  else if(po.k==='dig'){if(geo>=1&&st!=='d'&&Math.max(Math.abs(po.x-m.x),Math.abs(po.y-m.y))<=1+geo*2&&Math.sin(t/220+po.x*3)>.2)ents.push({y:po.y-.5,f:()=>R.quad(R.miscCell('dig'),px,py,16,16,1,1,1,1)})}
  else if(po.k==='npc'){const K=po.kind>=0?SC.NPCKINDS[po.kind]:null;const resolved=st==='n';
   ents.push({y:po.y,f:()=>{if(po.special!=='sapling')SC.Gfx&&SC.Gfx.shadow(R,px+8,py+15,K&&K.big?1.3:1,1);let cell;if(po.special==='sapling')cell=R.structCell('sapling','#000','#000');
    else if(po.t==='hum'){const dir=Math.abs(m.x-po.x)+Math.abs(m.y-po.y)<=3?(m.x<po.x?1:m.x>po.x?2:m.y<po.y?3:0):0;
     if(SC.Army22&&SC.Army22.on()){const L=npcLook(po,K);L.arch=SC.Army22.npcArch(po.kind);const z=K&&K.big?32:25.6;const v=resolved?.6:1;R.quadBig(SC.Army22.cell(R,L,dir,0),px+8-z/2,py+16-z*0.875,z,z,v,v,v,0);return}
     cell=R.charCell(npcLook(po,K),dir,0)}
    else if(po.t==='cre'){if(SC.Art22&&SC.Art22.draw(R,{s:K.s,c:K.c},px,py,m.x<po.x,1,1,1,0))return;cell=R.shapeCell(K.s,K.c[0],K.c[1],m.x<po.x)}else cell=R.structCell(K.s,K.c[0],K.c[1]);
    const s=K&&K.big?20:16;R.quad(cell,px+8-s/2,py+16-s,s,s,resolved&&po.t==='str'?.6:1,resolved&&po.t==='str'?.6:1,resolved&&po.t==='str'?.6:1,0)}});
   if(po.special)R.addLight(px+8,py+8,70,[.8,1,.6],.6);if(po.t==='str'&&!resolved)R.addLight(px+8,py+6,30,[.5,1,.85],.35);
   po._ov=!resolved}}
 const _p0=ents.push;ents.push=function(o){o.c=1;return _p0.call(this,o)};/* 0.30.2: creature entities tagged for the performance overlay */
 for(const e of G.mons.values()){if(e.owner&&SC.isNisse(e.def)){const hp=W.poi(e.tx,e.ty);if(hp&&hp.k==='hole')continue}/* 0.30.3: a Nisse down a hole isn't drawn */const px=e.rx*16,py=e.ry*16;const D2=e.custom||SC.monDef(e.def)||{s:'blob',c:['#888','#444']};const hit=now()-e.hit<140;const tint=hit?3:1;const mov=now()-(e.walk||0)<120;
  const bob=D2.s==='bat'||D2.s==='bird'||D2.s==='wisp'?Math.sin(t/120+e.id)*2-3:D2.s==='blob'?Math.sin(t/200+e.id):0;
  if(D2.dragon&&!e.owner){const fr=Math.floor(t/180+e.id)%2;const fb=Math.sin(t/260+e.id)*2;ents.push({y:e.ry+1.2,f:()=>{SC.Gfx&&SC.Gfx.shadow(R,px+8,py+16,2.2,1);return R.quadBig(R.dragonBig(D2.c[0],D2.c[1],e.dir===1,fr),px,py-10+fb,32,32,tint,tint,tint,0)}});continue}
  if(e.owner){const cu=e.cust?custObj(e.cust):null;ents.push({y:e.ry,f:()=>{SC.Gfx&&SC.Gfx.shadow(R,px+8,py+15,.9,bob?.6:1);const rt=e.cmd==='root'&&SC.isBox(e.def)?1:0;if(SC.isBox(e.def)&&SC.Mimic&&SC.Mimic.on())return R.quadBig(SC.Mimic.cell(R,rt?0:SC.Mimic.frame(mov,performance.now()),e.dir===1),px-8,py-16+rt*3,32,32,1-rt*.25,1-rt*.15,1-rt*.3,0);return R.quadBig(R.creatureBig(D2.s,D2.c[0],D2.c[1],cu,e.cust,e.dir===1,e.dir|0),px-4.8,py-6.4+bob-(mov?1:0)+rt*3,25.6,25.6,1-rt*.25,1-rt*.15,1-rt*.3,D2.s==='wisp'?1:0)}})}   /* 0.21.26: rooted, it sinks a little into the ground */
  else ents.push({y:e.ry,f:()=>{SC.Gfx&&SC.Gfx.shadow(R,px+8,py+15,D2.big?1.3:.9,bob?.6:1);if(SC.Art22&&SC.Art22.draw(R,D2,px,py+bob-(mov?1:0),e.dir===1,tint,tint,tint,D2.s==='wisp'?1:0))return;const cell=D2.s==='hum'?R.shapeCell('hum',D2.c[0],D2.c[1],false,e.dir|0):R.shapeCell(D2.s,D2.c[0],D2.c[1],e.dir===1);R.quad(cell,px,py+bob-(mov?1:0),16,16,tint,tint,tint,D2.s==='wisp'?1:0)}});
  if(D2.s==='wisp'){const c=SC.rgb(D2.c[0]);R.addLight(px+8,py+8,48,[c[0]/255,c[1]/255,c[2]/255],.6)}}
 delete ents.push;
 // players
 const plist=[];const meP={id:G.myId,me:true,n:G.name,nk:G.nick||'',col:G.col,x:m.x,y:m.y,rx:m.rx,ry:m.ry,d:m.d,hp:m.hp,mhp:m.mhp,walk:m.walk,host:G.isHost};plist.push(meP);
 for(const [id,p] of G.peers){const pr=p.presence;if(typeof pr.x!=='number')continue;let e=G.prender.get(id);if(!e){e={rx:pr.x,ry:pr.y};G.prender.set(id,e)}e.tx=pr.x;e.ty=pr.y;
  plist.push({id,me:false,n:clean(pr.n),nk:clean(pr.nk||''),col:(pr.col|0)%8,x:pr.x,y:pr.y,rx:e.rx,ry:e.ry,d:pr.d|0,hp:pr.hp|0,mhp:pr.mhp|0,walk:e.walk,host:pr.r==='h',ap:pr.ap,cu:typeof pr.cu==='string'?pr.cu.slice(0,1600):'',inTent:!!pr.in})}
 for(const k of [...G.prender.keys()])if(!G.peers.has(k))G.prender.delete(k);
 G.peerList=plist;
 if(SC.C29&&G.wu&&G.wu.length)SC.C29.draw(R,ents,G);
 if(G.placing&&G.cursor){const [gx,gy]=G.cursor;const ok=!game.placeOk(gx,gy);const kk=G.placing.b!=='misc.chest'?G.placing.b.slice(5):'chest';ents.push({y:gy,f:()=>R.quad(R.miscCell(kk),gx*16,gy*16,16,16,ok?.7:1.6,ok?1.5:.5,ok?.7:.5,0)})}
 if(G.digging){const k=Math.min(1,(now()-G.digging.t0)/SC.digMs()),sz=6+10*k;ents.push({y:m.ry-.45,f:()=>R.quad(R.miscCell('dig'),m.rx*16+8-sz/2,m.ry*16+12-sz/2,sz,sz,1,1,1,0)})}/* 0.30.3: the hole grows as you dig */
 for(const p of plist){const mov=now()-(p.walk||0)<120;const fr=mov?(((t/130)|0)%2)+1:0;const px=p.rx*16;let py=p.ry*16;if(p.me&&G.chopping){const ph=((now()-G.chopping.t0)%700)/700;py+=ph<.3?-1.5:ph<.5?1.5:0}if(p.me&&G.digging){const ph=((now()-G.digging.t0)%1000)/1000;py+=ph<.35?ph/.35*3:3*(1-(ph-.35)/.65)}if(p.me&&m.jump){const q=(now()-m.jump.t0)/m.jump.dur;if(q>=1)m.jump=null;else py-=Math.sin(q*Math.PI)*7}const wade=terr(p.x,p.y)===3&&Math.abs(p.rx-p.x)+Math.abs(p.ry-p.y)<.6;if(wade)py+=3;p.wade=wade;const hit=p.me&&now()-m.hitT<160;const tint=hit?3:1;
  if(p.inTent)continue;let look=p.me?(G.look||SC.lookFromEq(m.eq,G.col)):SC.lookUnpack(p.ap,p.col);if(p.me&&(G.lean||G.stance))look=Object.assign({},look,{ln:G.lean|0,st:G.stance|0});const cs=p.me?G.custStr:(p.cu||'');const cu=cs?custObj(cs):null;
  const stA=(look&&look.st?(p.me?(look.st>1?.5:.7):Math.pow(.5,look.st)):1)*(p.me&&SC.S26&&SC.S26.on()?.4:1);if(p.me&&SC.S26&&SC.S26.on())SC.S26.drawBody(R,ents,look,cu,cs);if(p.me&&SC.C29&&SC.C29.spirit(R,ents,G.me,px,py,p.d===1,p.ry)){}else ents.push({y:p.ry+.01,f:()=>{SC.Gfx&&SC.Gfx.shadow(R,px+8,py+15,look&&look.st>1?1.3:1,stA);R.alpha=stA;const _r=R.quadBig(R.playerBig(look,cu,cs,p.d,fr),px-4.8,py-7.2-(mov&&fr===1?1:0),25.6,25.6,tint,tint,tint,0);R.alpha=1;return _r}});
  const sight=p.me?D.sight:6;R.addLight(px+8,py+8,(sight+.5)*16,[1,.84,.6],p.me?.9:.6)}
 const _nT=R.n;let _nC=0;ents.sort((a,b)=>a.y-b.y);for(const e of ents){if(e.c){const a=R.n;e.f();_nC+=R.n-a}else e.f()}const _nE=R.n;SC.P.renderParts(R,G._dt||16);
 // fog grid
 const dk=dayK(),expV=Math.round(135+120*SC.clamp((dk-.35)/.4,0,1));G.dayK=dk;const sgM=1.25+.25*dk;
 const fw=x1-x0+1,fh=y1-y0+1;if(!G.fogBuf||G.fogBuf.length<fw*fh)G.fogBuf=new Uint8Array(fw*fh*2);const fb=G.fogBuf;const sg=D.sight*sgM;
 for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const x=x0+i,y=y0+j;let v=G.fog.isExp(x,y)?expV:0;const d=Math.hypot(x-m.rx,y-m.ry);if(d<sg+.5){const k=SC.clamp((sg+.5-d)/1.6,0,1);v=Math.max(v,Math.round(135+120*k))}fb[j*fw+i]=v}
 const MT=SC.MIST[W.biome(m.x,m.y)];const mk=Math.min(1,(G._dt||16)/1500);const mc=SC.rgb(MT.c).map(v=>v/255);const mi=G.mist;mi.c=mi.c.map((v,i)=>v+(mc[i]-v)*mk);const ma=UI.S.feat.mist?MT.a*(1.15-.4*dk):0;mi.a+=(ma-mi.a)*mk;mi.s+=(MT.s-mi.s)*mk;mi.v+=(MT.v-mi.v)*mk;
 if(SC.Canopy&&SC.Canopy.sunLights)SC.Canopy.sunLights(R,x0,y0,x1,y1,dayK());R.cnt={tiles:_nT,cre:_nC,obj:_nE-_nT-_nC,fx:R.n-_nE};SC.Perf.m('world: tiles, creatures, effects (CPU)');R.end({lightGain:SC.T('light.gain'),dpr,blurPx:UI.S.feat.edgeblur!==false?SC.T('blur.px'):0,blurIn:SC.T('blur.inner'),vigStr:UI.S.feat.vignette?SC.T('vig.str'):0,vigIn:SC.T('vig.inner'),mist:mi,time:t/1000,lights:UI.S.feat.lights,fogOn:UI.S.feat.fog,amb:dayAmb(W.biome(m.x,m.y)),fog:{x0,y0,w:fw,h:fh,data:fb.subarray(0,fw*fh)}});SC.Perf.m('world: WebGL draw and fog');
 // overlay
 oc.setTransform(1,0,0,1,0,0);oc.clearRect(0,0,w,h);const S=(x,y)=>[(x*16-cx)*zoom+w/2,(y*16-cy)*zoom+h/2];if(SC.FX23)try{SC.FX23.draw(oc,S,zoom)}catch(e){}const fs=Math.max(12,Math.round(13*dpr));
 const vis=(x,y)=>!UI.S.feat.fog||Math.hypot(x-m.rx,y-m.ry)<sg+.5||(expV>250&&G.fog.isExp(x,y));
 for(const p of plist){if(!p.wade||p.inTent)continue;const [sx,sy]=S(p.rx+.5,p.ry+.95);const ph=(t/500+p.rx)%1;const lava=isLava(p.x,p.y);oc.strokeStyle=lava?'rgba(255,170,80,.75)':'rgba(220,240,255,.7)';oc.lineWidth=1.5*dpr;
  for(const k of [0,.5]){const q=(ph+k)%1;oc.globalAlpha=1-q;oc.beginPath();oc.ellipse(sx,sy,(5+q*7)*zoom/2,(2+q*2.5)*zoom/2,0,0,Math.PI*2);oc.stroke()}oc.globalAlpha=1}
 drawPath(S,zoom,dpr);
 oc.textAlign='center';
 if(UI.S.feat.names){oc.font=`${fs}px Averia Serif Libre, serif`;
  for(const p of plist){if(p.me||(Array.isArray(p.ap)&&(p.ap[11]|0)>0))continue;const [sx,sy]=S(p.rx+.5,p.ry);if(p.nk){label(sx,sy-4*dpr-fs*.8,p.nk,SC.PCOL[p.col][0]);const f0=oc.font;oc.font=`${Math.round(fs*.7)}px Averia Serif Libre, serif`;label(sx,sy-4*dpr+1,p.n,'#c8b8a0');oc.font=f0}else label(sx,sy-4*dpr,p.n,SC.PCOL[p.col][0])}
  for(const e of G.mons.values()){if(!vis(e.tx,e.ty))continue;const D2=e.custom||SC.monDef(e.def);const [sx,sy]=S(e.rx+.5,e.ry);
   if(e.hp<e.mhp){oc.fillStyle='#000';oc.fillRect(sx-14*dpr,sy-6*dpr,28*dpr,5*dpr);oc.fillStyle='#e04848';oc.fillRect(sx-13*dpr,sy-5*dpr,26*dpr*Math.max(0,e.hp/e.mhp),3*dpr)}
   /* v0.21.15: affinity meter while you're feeding a creature (pink for your own, grey for someone else's) */
   {const af=G.aff&&G.aff.get(e.id);if(af&&!e.owner){const y0=sy-(e.hp<e.mhp?12:6)*dpr;oc.fillStyle='#000';oc.fillRect(sx-14*dpr,y0,28*dpr,5*dpr);oc.fillStyle=af[0]===G.myId?'#ff7ab0':'#9a8a90';oc.fillRect(sx-13*dpr,y0+dpr,26*dpr*af[1]/100,3*dpr);oc.font=(9*dpr)+'px sans-serif';oc.textAlign='right';oc.fillText('♥',sx-15*dpr,y0+5*dpr);oc.textAlign='left'}}
   if(e.owner&&SC.isNisse(e.def)){const hp=G.world.poi(e.tx,e.ty);if(hp&&hp.k==='hole')continue}/* 0.30.24: no name tag over a Nisse down a hole */
   if(e.owner){const own=e.owner===G.myId?'':' ('+((G.peers.get(e.owner)||{presence:{}}).presence.n||'')+')';oc.font=`${Math.round(fs*.85)}px Averia Serif Libre, serif`;label(sx,sy-9*dpr,`${e.pname||D2.n}${own}`,'#8af0a0');continue}
   if(Math.abs(e.tx-m.x)+Math.abs(e.ty-m.y)<=5){oc.font=`${Math.round(fs*.85)}px Averia Serif Libre, serif`;label(sx,sy-9*dpr,`${SC.monName(D2,e.lvl)} · ${e.lvl}`,'#ff9a8a')}}}
 oc.font=`bold ${Math.round(fs*1.5)}px MedievalSharp, serif`;
 for(const po of W.nearbyPois(tx,ty,rng)){if(po.k!=='npc'||!po._ov||!vis(po.x,po.y))continue;const [sx,sy]=S(po.x+.5,po.y-.15);const col={friendly:'#7fe08a',neutral:'#ffd860',hostile:'#ff6050'}[po.disp]||'#ffd860';
  const b=Math.sin(t/260+po.x)*3*dpr;oc.fillStyle='#000';oc.fillText('!',sx+1.5,sy+b+1.5);oc.fillStyle=col;oc.fillText('!',sx,sy+b);
  if(UI.S.feat.names&&Math.abs(po.x-m.x)+Math.abs(po.y-m.y)<=4){oc.font=`${Math.round(fs*.85)}px Averia Serif Libre, serif`;label(sx,sy-fs*1.3,po.name,col);oc.font=`bold ${Math.round(fs*1.5)}px MedievalSharp, serif`}}
 oc.font=`bold ${Math.round(fs*1.25)}px Averia Serif Libre, serif`;G.floats=G.floats.filter(f=>now()-f.born<1100);
 for(const f of G.floats){const a=(now()-f.born)/1100;const [sx,sy]=S(f.x+.5,f.y-.2);const yy=sy-a*36*dpr;oc.globalAlpha=1-a*a;oc.fillStyle='#000';oc.fillText(f.text,sx+2,yy+2);oc.fillStyle=f.col;oc.fillText(f.text,sx,yy);oc.globalAlpha=1}
 if(G.speech){const sp=G.speech;const el=now()-sp.t0;const idx=Math.floor(el/2800);if(idx>=sp.lines.length)G.speech=null;else{const [sx,sy]=S(m.rx+.5,m.ry-.6);oc.font=`italic ${fs}px Averia Serif Libre, serif`;const txt=sp.lines[idx];const tw=Math.min(oc.measureText(txt).width,w*.6);oc.fillStyle='rgba(10,20,30,.78)';oc.fillRect(sx-tw/2-10,sy-fs*1.6,tw+20,fs*1.9);oc.fillStyle='#c8f0ff';oc.fillText(txt,sx,sy-fs*.3,w*.6)}}
 if(now()-m.swingT<160){const [sx,sy]=S(m.rx+.5+SC.DX[m.d]*.7,m.ry+.5+SC.DY[m.d]*.7);oc.strokeStyle='rgba(255,240,200,.8)';oc.lineWidth=3*dpr;oc.beginPath();oc.arc(sx,sy,10*dpr,0,Math.PI*2*(now()-m.swingT)/160);oc.stroke()}
 function label(x,y,s,col){const tw=oc.measureText(s).width;oc.fillStyle='rgba(10,7,5,.65)';oc.fillRect(x-tw/2-5,y-fs,tw+10,fs+4);oc.fillStyle=col;oc.fillText(s,x,y)}}
function drawPath(S,zoom,dpr){
 if(G.rdraw&&G.rdraw.pts.length>1){const P=G.rdraw.pts;oc.strokeStyle='rgba(255,226,140,.85)';oc.lineWidth=3*dpr;oc.setLineDash([6*dpr,5*dpr]);oc.beginPath();const [ax,ay]=S(G.me.rx+.5,G.me.ry+.5);oc.moveTo(ax,ay);for(const p of P){const [sx,sy]=S(p[0]+.5,p[1]+.5);oc.lineTo(sx,sy)}oc.stroke();oc.setLineDash([])}
 {const H=G.lhold;if(H&&H.t){const [hx,hy]=S(H.t[0],H.t[1]);const s=16*zoom;oc.lineWidth=2*dpr;
  if(H.p&&H.goal){const P=H.p;oc.strokeStyle='rgba(150,220,255,.9)';oc.setLineDash([5*dpr,4*dpr]);oc.beginPath();const I=G.inside;const [ax,ay]=I?S(I.x+.5,I.y+.5):S(G.me.rx+.5,G.me.ry+.5);oc.moveTo(ax,ay);for(const p of P){const [sx,sy]=S(p.x+.5,p.y+.5);oc.lineTo(sx,sy)}oc.stroke();oc.setLineDash([]);
   oc.strokeStyle='rgba(150,220,255,.95)';oc.strokeRect(hx+1,hy+1,s-2,s-2);oc.fillStyle='rgba(10,7,5,.7)';const lb=P.length+' steps';const fs=Math.max(11,Math.round(12*dpr));oc.font=fs+'px Averia Serif Libre, serif';const tw=oc.measureText(lb).width;oc.fillRect(hx+s/2-tw/2-4,hy-fs-6,tw+8,fs+5);oc.fillStyle='#cfeeff';oc.textAlign='center';oc.fillText(lb,hx+s/2,hy-5);oc.textAlign='left'}
  else{oc.strokeStyle='rgba(220,110,90,.9)';oc.strokeRect(hx+1,hy+1,s-2,s-2);oc.beginPath();oc.moveTo(hx+4,hy+4);oc.lineTo(hx+s-4,hy+s-4);oc.moveTo(hx+s-4,hy+4);oc.lineTo(hx+4,hy+s-4);oc.stroke()}}}
 if(G.digging){const f=Math.min(1,(now()-G.digging.t0)/SC.digMs());const [sx,sy]=S(G.me.rx+.5,G.me.ry-.35);oc.lineWidth=4*dpr;oc.strokeStyle='rgba(0,0,0,.6)';oc.beginPath();oc.arc(sx,sy,9*dpr,0,Math.PI*2);oc.stroke();oc.strokeStyle='#e8c070';oc.beginPath();oc.arc(sx,sy,9*dpr,-Math.PI/2,-Math.PI/2+Math.PI*2*f);oc.stroke()}
 if(!G.path||!G.pathGoal)return;const P=G.path;oc.fillStyle='rgba(255,226,140,.8)';for(let i=0;i<P.length;i++){const [sx,sy]=S(P[i].x+.5,P[i].y+.5);const r=Math.max(2,zoom*1.4);oc.globalAlpha=.35+.5*(i===P.length-1?1:0);oc.beginPath();oc.arc(sx,sy,r,0,Math.PI*2);oc.fill()}oc.globalAlpha=1;
 const g=G.pathGoal;const [gx,gy]=S(g.x,g.y);const s=16*zoom;oc.strokeStyle=g.act?'rgba(255,200,90,.95)':'rgba(255,240,200,.85)';oc.lineWidth=2*dpr;const pulse=(Math.sin(now()/160)+1)*.5*2*dpr;oc.strokeRect(gx+pulse,gy+pulse,s-pulse*2,s-pulse*2)}
function targetFrame(){const m=G.me;for(let k=1;k<=3;k++){const e=monAt(m.x+SC.DX[m.d]*k,m.y+SC.DY[m.d]*k);if(e)return e}let best=null,bd=3;for(const e of G.mons.values()){const d=Math.abs(e.tx-m.x)+Math.abs(e.ty-m.y);if(d<bd){bd=d;best=e}}return best}
function promptText(){const m=G.me;if(locked())return'';if(G.inside){const I=G.inside;const L=I.lay;const k=L.t[(I.y+SC.DY[I.d])*L.W+I.x+SC.DX[I.d]];return k==='bed'?'<kbd>Space</kbd> Rest on the bedroll':k==='lamp'?'<kbd>Space</kbd> Tent settings':'Walk out through the flap to leave'}const mo=targetMon();if(mo){const D2=mo.custom||SC.monDef(mo.def);return `<kbd>Space</kbd> Attack ${UI.esc(SC.monName(D2,mo.lvl))}`}
 const [fx,fy]=facing();let po=G.world.poi(fx,fy)||G.world.poi(m.x,m.y);if(!po){const p2=G.world.poi(fx+SC.DX[m.d],fy+SC.DY[m.d]);if(p2&&p2.k==='npc'&&!G.world.solid(fx,fy))po=p2}if(!po){if(SC.Thirst&&SC.Thirst.has(m)&&SC.Thirst.nearWater())return '<kbd>F</kbd> Drink';return G.world.tile(fx,fy)===SC.TK.TREE?'<kbd>Space</kbd> Chop the tree for wood':''}
 if((po.k26||po.tm)&&SC.T26u)return SC.T26u.prompt(po);
 if(po.k==='tent')return po.door||(fx===po.x&&fy===po.y+(po.size-1)/2)?`<kbd>Space</kbd> Enter ${UI.esc(po.name?po.name+'\'s ':'')}tent`:'';
 if(po.k==='chest')return po.pile?`<kbd>Space</kbd> Open the pile (${UI.esc((SC.ITEMS[po.pile]||{}).name||'things')})`:`<kbd>Space</kbd> Open ${po.storage||po.camp?'storage chest':'chest'}`;if(po.k==='npc')return G.world.deltas.get(po.key)==='n'&&!po.special?'':`<kbd>Space</kbd> Talk to ${UI.esc(po.name)}`;
 if(po.k==='ore')return `<kbd>Space</kbd> Mine ${UI.esc(SC.METALS[po.tier].n)} ore`;if(po.k==='col')return `<kbd>Space</kbd> Pick up ${UI.esc(SC.dispName({b:po.id},m.sk))}`;if(po.k==='fire')return'The campfire';return''}

// ---------- main loop ----------
let last=now(),tick=0;
function frame(t){requestAnimationFrame(frame);if(SC.Gfx&&G.inGame&&SC.Gfx.capped(t))return;{const vg=!!(UI.S.feat.vignette&&G.inGame);if(G._vg!==vg){G._vg=vg;document.body.classList.toggle('novig',!vg)}}const dt=Math.min(100,t-last);last=t;G._dt=dt;G._fid=(G._fid|0)+1;if(!G.inGame||!R)return;const PF=SC.Perf;PF.f0(t);
 try{updateMove(dt);PF.m('movement');const m=G.me;tick+=dt;if(SC.Console&&SC.Console.flags.nocost)m.mp=m.mmp;
  if(tick>1000){tick=0;const rg=G.inside?4:1;if(now()-m.lastHurt>5000||G.inside){m.hp=Math.min(m.mhp,m.hp+(1+m.mhp*.02)*rg);m.mp=Math.min(m.mmp,m.mp+(1+m.mmp*.03)*rg)}SC.P.tick();const nb=m.buffs.length;recompute();if(nb!==m.buffs.length)UI.log('An effect wore off.')}PF.m('once-a-second (regen, stats)');
  if(SC.Comp15)SC.Comp15.tick();PF.m('companions');if(SC.HUD14)SC.HUD14.tick(dt,held.length>0||!!(G.path&&G.path.length));PF.m('HUD: stamina, tethers, compass, dial');render(t);PF.m('world: overlay (paths, names)');if(SC.Canopy)SC.Canopy.draw(t);PF.m('canopy shadows and Giants');UI.hudTick();UI.tickCraft();UI.updateVitals();UI.updateParty(G.peerList.filter(p=>!p.me));PF.m('HUD: plate, orbs, party');
  if(!G._pt||t-G._pt>150){G._pt=t;UI.prompt(promptText());UI.setTarget(G.inside?null:targetFrame())}PF.m('prompt and target frame');
  if(G.miniDirty&&(!G._mt||t-G._mt>250)){G._mt=t;G.miniDirty=false;UI.drawMini()}PF.m('minimap');
  if(G.closeEnc){G.closeEnc=false;UI.close('enc')}
  sendPresence();PF.m('presence (network)');PF.fend()}catch(e){console.error(e);if(!G._errShown){G._errShown=1;UI.log('Error: '+e.message,'bad')}}}

// ---------- input ----------
const KD={ArrowDown:0,s:0,S:0,ArrowLeft:1,a:1,A:1,ArrowRight:2,d:2,D:2,ArrowUp:3,w:3,W:3};
addEventListener('keydown',e=>{if(e.key==='F5'){e.preventDefault();if(SC.Console)SC.Console.toggle();return}if(SC.Console&&SC.Console.open&&e.key==='Escape'){SC.Console.toggle();return}if(!G.inGame)return;const ae=document.activeElement;
 if(e.key==='Escape'){if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')){ae.blur();return}if(!UI.closeTop())UI.toggle('settings');return}
 if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'||ae.tagName==='SELECT'))return;
 if(e.key in KD){const d=KD[e.key];if(!held.includes(d))held.push(d);G.path=null;G.pathGoal=null;G.pathLen=0;e.preventDefault();return}
 if(e.key==='Home'){G.cam.x=G.cam.y=0;G.camSnap=false;return}
 if(e.repeat)return;const k=e.key.toLowerCase();
 if(k===' '||k==='e'||k==='enter'){e.preventDefault();const enc=$('encWin');if(UI.isOpen('enc')&&enc.querySelector('.res')){enc.querySelector('.res').nextSibling.click();return}game.action('act')}
 else if(SC.HB&&SC.HB.KEYS.includes(k)){SC.HB.use(k)}else if(e.key==='Tab'){e.preventDefault();if(SC.HUD14)SC.HUD14.cycleOverlay()}else if(k==='r')game.action('tame');else if(k==='f'){if(SC.Thirst)SC.Thirst.drinkWater()}else if(k==='v'){if(SC.Comp15)SC.Comp15.cycleCmd()}else if(k==='n'){game.stance(e.shiftKey?0:((G.stance|0)+1)%3)}else if(k==='l')UI.toggle('look');else if(k==='p')UI.toggle('pets');else if(k==='g')UI.toggle('tent');else if(k==='y')UI.toggle('book');else if(k==='u')UI.toggle(UI.S.fsMenu!==false?'gifts':'skills');else if(k==='o')UI.toggle('games');else if(k==='b'&&!e.shiftKey){if(SC.HUD14)SC.HUD14.openBag(false);else UI.toggle('qbag')}/* 0.30.8: B the Quick bag (Music by its tab) */
 else if(k==='q')game.action('potion');
 else if(k==='i'){UI.close('qbag');UI.toggle('inv')}/* 0.30.8: I the full inventory */else if(k==='j')UI.toggle('comp');else if(k==='c')UI.toggle(UI.FS&&UI.S.fsMenu!==false?'char22':'skills');else if(k==='k')UI.toggle(UI.FS&&UI.S.fsMenu!==false?'rings':'craft');else if(k==='m')UI.toggle('map');
 else if(k==='t'){e.preventDefault();UI.poke('chat');$('chatIn').focus()}else if(k===','){UI.zoomMini(1)}else if(k==='.'){UI.zoomMini(-1)}else if(k==='+'||k==='='){G.zoomMul=SC.clamp(G.zoomMul*SC.T('zoom.step'),SC.T('zoom.min'),SC.T('zoom.max'))}else if(k==='-'){G.zoomMul=SC.clamp(G.zoomMul/SC.T('zoom.step'),SC.T('zoom.min'),SC.T('zoom.max'))}});
addEventListener('keyup',e=>{if(e.key in KD){const i=held.indexOf(KD[e.key]);if(i>=0)held.splice(i,1)}});
addEventListener('blur',()=>{held.length=0;tdir=-1});
let pan=null;
function scrTile(e){const V=G.view;if(!V)return null;const r=glc.getBoundingClientRect();const sx=(e.clientX-r.left)*V.dpr,sy=(e.clientY-r.top)*V.dpr;return [Math.floor(((sx-V.w/2)/V.zoom+V.cx)/16),Math.floor(((sy-V.h/2)/V.zoom+V.cy)/16)]}
glc.addEventListener('contextmenu',e=>e.preventDefault());
// 0.13.2: hold the left button to see the way you'd take to the square under the pointer; let go to set it and walk there (the right-button route tracing is gone for now)
// 0.21.10: route tracing, an optional alternative to hold-to-preview (Settings → Route tracing).
// Hold LMB and draw a line over explored land; on release you walk it. A click without drawing still walks or acts as usual.
function rdAdd(t){const D=G.rdraw;if(!D||!t)return;const l=D.pts[D.pts.length-1];if(l&&l[0]===t[0]&&l[1]===t[1])return;D.pts.push(t);if(D.pts.length>400)D.pts.shift()}
function rdFinish(){const D=G.rdraw;G.rdraw=null;if(!D||!D.pts.length)return;if(locked()||(SC.Console&&SC.Console.open))return;
 if(D.pts.length<=2&&Math.max(Math.abs(D.pts[D.pts.length-1][0]-D.pts[0][0]),Math.abs(D.pts[D.pts.length-1][1]-D.pts[0][1]))<=1){const t=D.pts[D.pts.length-1];planTo(t[0],t[1]);return}
 const m=G.me;let cx=m.x,cy=m.y,path=[];const pts=D.pts.filter(p=>(G.inside||G.fog.isExp(p[0],p[1]))&&(()=>{const c=terr(p[0],p[1]);return c&&c!==4})());
 const way=[];for(const p of pts){const l=way[way.length-1];if(!l||Math.max(Math.abs(p[0]-l[0]),Math.abs(p[1]-l[1]))>=2)way.push(p)}const last=pts[pts.length-1];if(last&&(!way.length||way[way.length-1]!==last))way.push(last);
 for(const w of way){if(w[0]===cx&&w[1]===cy)continue;const seg=astar(cx,cy,[w],nbOut,2500);if(!seg)continue;path=path.concat(seg);cx=w[0];cy=w[1]}
 if(!path.length){UI.log('No way along that line through the land you\'ve explored.','bad');return}
 G.path=path;G.pathGoal={x:cx,y:cy,act:null,fails:0,replans:9};G.pathLen=path.length}
function lPreview(t){const H=G.lhold;if(!H||!t)return;if(H.t&&H.t[0]===t[0]&&H.t[1]===t[1])return;H.t=t;H.p=null;H.goal=null;
 if(!G.inside&&!G.fog.isExp(t[0],t[1]))return;const sp=G.path,sg=G.pathGoal,sl=G.pathLen;try{planTo(t[0],t[1],1)}catch(e){}H.p=G.path;H.goal=G.pathGoal;G.path=sp;G.pathGoal=sg;G.pathLen=sl}
function lRelease(){const H=G.lhold;G.lhold=null;if(!H||!H.t)return;if(locked()||(SC.Console&&SC.Console.open))return;if(SC.Sel31&&SC.Sel31.click(H.t[0],H.t[1],H))return;planTo(H.t[0],H.t[1])}   /* 0.30.23: clicking a creature, person or structure selects it */
game.planTo=(x,y)=>planTo(x,y);game.monAt=(x,y)=>monAt(x,y);game.tileScreen=(tx,ty)=>{const V=G.view;if(!V)return null;const r=glc.getBoundingClientRect();return [((tx*16+8-V.cx)*V.zoom+V.w/2)/V.dpr+r.left,((ty*16+8-V.cy)*V.zoom+V.h/2)/V.dpr+r.top]};
addEventListener('mouseup',e=>{if(e.button===0&&G.rdraw)rdFinish();else if(e.button===0&&G.lhold)lRelease()});
glc.addEventListener('mousemove',e=>{if(G.rdraw){if(!(e.buttons&1)){rdFinish();return}rdAdd(scrTile(e));return}if(G.lhold){if(!(e.buttons&1)){G.lhold=null;return}lPreview(scrTile(e))}});
glc.addEventListener('mousedown',e=>{if(!G.inGame)return;
 if(G.placing&&!G.inside){e.preventDefault();e.stopImmediatePropagation();if(e.button===0)game.placeClick(scrTile(e));else{G.placing=null;UI.log('Placing cancelled.')}return}
 if(e.button===2&&!G.inside&&!locked()){/* 0.30.8: right-click an empty tile to turn and face it */const t=scrTile(e);if(t){const [x,y]=t;const m=G.me;if((x!==m.x||y!==m.y)&&!G.world.solid(x,y)&&!G.world.poi(x,y)&&!monAt(x,y)){m.d=dirTo(m.x,m.y,x,y);G.dirty=true;return}}}
 if(e.button===1){e.preventDefault();if(G.inside)return;pan={x:e.clientX,y:e.clientY,moved:0};G.camSnap=false;glc.style.cursor='grabbing';return}
 if(e.button===0){if(locked()||(SC.Console&&SC.Console.open))return;const ae=document.activeElement;if(ae&&ae.blur&&ae!==document.body)ae.blur();if(UI.S.feat.route){G.rdraw={pts:[]};rdAdd(scrTile(e));return}G.lhold={t:null};lPreview(scrTile(e))}});
addEventListener('mousemove',e=>{if(!pan||!G.view)return;const V=G.view;const dx=e.clientX-pan.x,dy=e.clientY-pan.y;pan.x=e.clientX;pan.y=e.clientY;pan.moved+=Math.abs(dx)+Math.abs(dy);
 const lim=48*16;G.cam.x=SC.clamp(G.cam.x-dx*V.dpr/V.zoom,-lim,lim);G.cam.y=SC.clamp(G.cam.y-dy*V.dpr/V.zoom,-lim,lim)});
addEventListener('mouseup',e=>{if(e.button!==1||!pan)return;if(pan.moved<5){G.cam.x=G.cam.y=0;G.camSnap=false}pan=null;glc.style.cursor=''});
glc.addEventListener('mousemove',e=>{if(G.inGame&&!G.inside)G.cursor=scrTile(e);if(G.placing)glc.style.cursor='copy';else if(glc.style.cursor==='copy')glc.style.cursor=''});glc.addEventListener('mouseleave',()=>{G.cursor=null});
glc.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()});
glc.addEventListener('wheel',e=>{if(!G.inGame)return;e.preventDefault();G.zoomMul=SC.clamp(G.zoomMul*(e.deltaY<0?SC.T('zoom.step'):1/SC.T('zoom.step')),SC.T('zoom.min'),SC.T('zoom.max'))},{passive:false});
addEventListener('pagehide',()=>{if(G.inGame&&UI.S.autosave)game.saveNow()});
setInterval(()=>{if(G.inGame&&UI.S.autosave)game.saveNow()},20000);

// ---------- start / leave ----------
function enter(){G.inGame=true;G.path=null;G.cam={x:0,y:0};G.camSnap=false;setTimeout(()=>SC.P.summon(),G.isHost?300:2500);$('title').classList.add('hidden');$('hud').classList.remove('hidden');recompute();G.lastBiome=-1;onStep(true);UI.applyHud();UI.updateHot();UI.drawMini();
 UI.log(G.isHost?`Welcome to ${G.world.seedStr}. Invite code: ${G.code} (Settings → Multiplayer).`:'Joining world '+G.world.seedStr+'…','good');UI.log('You wake as a Shadow in a borrowed body, with no memory. Talk to the Elder Ashling, then walk outward. Rarer, deadlier things lie farther out.');if(SC.Comp15)SC.Comp15.start()}
function baseStart(seed){game.leaveQuiet();G.world=new SC.World(seed);const ws=LS.get('mash.world.'+seed)||{};G.fog=new Fog();G.fog.load(ws.fog||{});
 {const ch=LS.get('mash.char');G.me=charLoad(ch);G.name=ch&&ch.name?clean(ch.name):(clean($('nameIn').value)||G.name);G.nick=clean($('nickIn').value)||'';}G.col=G.colPick|0;if(ws.pos){G.me.x=ws.pos[0];G.me.y=ws.pos[1]}
 if(!ws.pos||G.world.solid(G.me.x,G.me.y)||G.world.tile(G.me.x,G.me.y)===SC.TK.FLOOR&&SC.inTrunk(G.me.x,G.me.y)){const wk=SC.C26&&SC.C26.wake&&SC.C26.wake(G.world,G.name);const sp=wk||G.world.spawn;G.me.x=sp[0];G.me.y=sp[1];if(wk)G.wokeAt=wk[2]} /* 0.30.15: new characters wake at a start point */G.me.rx=G.me.x;G.me.ry=G.me.y;G.zoomMul=UI.S.zoom||1;return ws}
async function startHost(seed){const ws=baseStart(seed);G.isHost=true;G.myId=NET.me;G.hostId=NET.me;G.code=seed+'.'+NET.me;G.host=new SC.Host(G.world);G.host.load(ws.host);
 G.host.updatePlayer(G.myId,presence());
 try{G.roomH=await NET.join(roomName(G.code),G.hostId)}catch(e){G.roomH=null}if(G.roomH)G.roomH.onPeers(onPeers);
 let lt=now(),flip=0;G.hostTimer=setInterval(()=>{const t=now(),dt=Math.min(300,t-lt);lt=t;G.host.rules.tameAll=!!UI.S.feat.tameall;G.host.updatePlayer(G.myId,presence());G.host.step(dt);
  const snap=G.host.snapshot();applyWorld(snap);if(G.roomH&&(flip=(flip+1)%2)===0)G.roomH.setPresence(SC.fitPresence(Object.assign(presence(),snap)))},50);
 enter()}
async function startClient(pc){const ws=baseStart(pc.seed);G.isHost=false;G.myId=NET.me;G.hostId=pc.host;G.code=pc.code;G.gotWorld=false;
 G.roomH=await NET.join(roomName(G.code),G.hostId);G.roomH.onPeers(onPeers);G.roomH.setPresence(presence());enter();showBanner('Connecting…','Growing the lands from seed '+pc.seed+' and waiting for the host.',false);
 G.joinAt=now();G.watch=setInterval(()=>{if(!G.inGame)return;if(!G.gotWorld){if(now()-G.joinAt>12000)showBanner('Can\'t reach the host','Check the code, and make sure the host still has the world open.',true);return}
  if(now()-(G.hostSeen||0)>8000)hostGone()},1000)}
game.leaveQuiet=function(){if(G.inGame&&UI.S.autosave)game.saveNow();if(G.hostTimer)clearInterval(G.hostTimer);if(G.watch)clearInterval(G.watch);if(G.roomH)G.roomH.leave();
 if(SC.Games)SC.Games.reset();
 Object.assign(G,{inGame:false,host:null,roomH:null,hostTimer:null,watch:null,peers:new Map(),prender:new Map(),mons:new Map(),encs:[],encDismissed:new Set(),encSeen:new Set(),chest:null,q:[],seq:0,say:[],gm:[],encGame:null,saySeen:new Map(),evSeen:0,fxSeen:0,floats:[],knownPeers:new Set(),gotWorld:false,pendingTake:new Map()});
 for(const k of ['inv','chest','comp','skills','map','settings','enc'])UI.close(k);hideBanner()};
game.leave=function(){game.leaveQuiet();if(SC.Music)SC.Music.play(SC.MUSIC_TITLE);$('hud').classList.add('hidden');$('title').classList.remove('hidden');titleInit()};
G.knownPeers=new Set();

// ---------- title ----------
const randomSeed=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
let pvT=null;
function preview(){clearTimeout(pvT);pvT=setTimeout(()=>{const s=normSeed($('seedIn').value);if(!s){$('prevName').textContent='Type a seed';return}const w=new SC.World(s);const c=$('preview').getContext('2d');const img=c.createImageData(120,120);
 for(let j=0;j<120;j++)for(let i=0;i<120;i++){const x=(i-60)*11,y=(j-60)*11;const d=Math.hypot(x,y);const col=SC.rgb(SC.BIOMES[w.biome(x,y)].pal.g[0]);const o=(j*120+i)*4;const f=d>650?.55:1;img.data[o]=col[0]*f;img.data[o+1]=col[1]*f;img.data[o+2]=col[2]*f;img.data[o+3]=255}
 c.putImageData(img,0,0);c.fillStyle='#ffd060';c.fillRect(58,58,4,4);const set=new Set();for(let a=0;a<40;a++)set.add(w.biome(Math.round(Math.cos(a)*400),Math.round(Math.sin(a)*400)));
 $('prevName').textContent=`Seed ${s}: the great Ash rises from Barrow Meadow. Around it: ${[...set].slice(0,4).map(i=>SC.BIOMES[i].name).join(', ')}…`},150)}
function titleInit(){const ch=LS.get('mash.char');const locked=!!(ch&&ch.name);$('nameIn').value=locked?ch.name:($('nameIn').value||'');$('nameIn').readOnly=locked;$('nameIn').classList.toggle('locked',locked);
 $('nickIn').value=locked?(ch.nk||''):($('nickIn').value||'');$('newCharBtn').classList.toggle('hidden',!locked);
 $('nameNote').textContent=locked?'Your character\'s name is permanent: it signs your save, and the world knows you by it. A nickname changes how you show in game; your name stays beneath it.':'Choose your name with care: once you play, it stays with this character for good. A nickname can be changed any time.';
 $('newCharBtn').onclick=()=>{if(!confirm(`Start a new character? ${ch.name} will be removed from this browser (export a save file first to keep them). Your worlds stay.`))return;LS.del?LS.del('mash.char'):localStorage.removeItem('mash.char');$('nameIn').value='';$('nickIn').value='';titleInit()};
 {const L=$('worldList');const ws=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('mash.world.')){const s=k.slice(11);const w=LS.get(k)||{};ws.push({s,t:w.t||0,n:Object.keys(w.fog||{}).length,host:!!w.host})}}}catch(e){}
  ws.sort((a,b)=>b.t-a.t||a.s.localeCompare(b.s));L.innerHTML=ws.length?'<div class="wl-h">Your worlds</div>'+ws.map(w=>`<button class="btn wl" data-s="${w.s.replace(/[^\w.-]/g,'')}"><b>${w.s.replace(/[<>&]/g,'')}</b><span>${w.n} area${w.n===1?'':'s'} explored${w.t?' · '+new Date(w.t).toLocaleDateString():''}${w.host?'':' · joined'}</span></button>`).join(''):'';
  L.querySelectorAll('.wl').forEach(b=>b.onclick=()=>{$('seedIn').value=b.dataset.s;$('hostBtn').click()})}G.colPick=ch&&ch.col!==undefined?ch.col:(G.colPick|0);
 const cp=$('colorPick');cp.innerHTML='';SC.PCOL.forEach((c,i)=>{const b=document.createElement('button');b.style.background=c[0];b.title='Colour '+(i+1);if(i===G.colPick)b.classList.add('on');b.onclick=()=>{G.colPick=i;cp.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('on',j===i))};cp.appendChild(b)});
 const last=LS.get('mash.last');const cb=$('contBtn');if(last){cb.textContent='Continue world '+last;cb.classList.remove('hidden');cb.onclick=()=>{$('seedIn').value=last;$('hostBtn').click()}}else cb.classList.add('hidden');
 if(!$('seedIn').value)$('seedIn').value=randomSeed();preview()}
function boot(){UI.loadSettings();UI.build();if(SC.Music){SC.Music.setVolume(UI.S.vol);SC.Music.muted=!!UI.S.mute;const un=()=>{SC.Music.unlock();if(SC.Audio){SC.Audio.unlock();SC.Audio.apply()}if(!G.inGame)SC.Music.play(SC.MUSIC_TITLE);removeEventListener('pointerdown',un,true);removeEventListener('keydown',un,true)};addEventListener('pointerdown',un,true);addEventListener('keydown',un,true)}
 try{R=new SC.Renderer(glc);G.R=R}catch(e){$('titleErr').textContent='This game needs WebGL2, which this browser could not start: '+e.message}
 titleInit();$('seedIn').addEventListener('input',preview);$('rerollBtn').onclick=()=>{$('seedIn').value=randomSeed();preview()};
 $('hostBtn').onclick=()=>{if(!R)return;$('titleErr').textContent='';G.name=clean($('nameIn').value);G.nick=clean($('nickIn').value);startHost(normSeed($('seedIn').value)||randomSeed())};
 $('joinBtn').onclick=()=>{if(!R)return;const pc=parseCode($('joinIn').value);$('titleErr').textContent='';if(!pc){$('titleErr').textContent='That code doesn\'t look right. It should look like SEED.hostcode.';return}
  if(NET.kind==='offline'){$('titleErr').textContent='Multiplayer isn\'t available here.';return}if(pc.host===NET.me){$('titleErr').textContent='That\'s your own code. Share it with a friend.';return}G.name=clean($('nameIn').value);G.nick=clean($('nickIn').value);$('titleErr').textContent='Connecting to the host…';startClient(pc).catch(e=>{$('titleErr').textContent='Couldn\'t join: '+(e&&(e.code||e.message));if(e&&e.blocked&&UI.relayPanel)UI.openRelay()})};
 $('joinIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('joinBtn').click()});
 $('relayBtn').onclick=()=>{const b=$('relayBox');if(b.classList.contains('hidden'))UI.openRelay();else b.classList.add('hidden')};UI.relayState();
 $('importBtn').onclick=()=>$('importFile').click();
 $('importFile').onchange=async()=>{const f=$('importFile').files[0];if(!f)return;try{const o=importSave(await f.text());$('titleErr').textContent='';$('titleNet').textContent=`Loaded ${o.char.name||'character'} (${Object.keys(o.worlds||{}).length} world${Object.keys(o.worlds||{}).length===1?'':'s'}).`;titleInit()}catch(e){$('titleErr').textContent='Could not load: '+e.message}$('importFile').value=''};
 initNet().then(n=>{NET=n;$('titleNet').textContent=game.netNote();try{dispatchEvent(new CustomEvent('mash-net',{detail:{kind:NET.kind,note:game.netNote()}}))}catch(e){}$('hostBtn').disabled=!R;$('joinBtn').disabled=!R||NET.kind==='offline'});
 requestAnimationFrame(frame)}
boot();
})();
