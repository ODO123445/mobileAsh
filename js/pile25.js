// mAsh 0.25.7 — Nisse stack what they gather in piles (decided 19 Dec 2026 for Ash too; GDD updated), and Nisse
// take orders from the Character screen.
// Where a Nisse takes its load, per item: the fullest of its player's piles of that item that still has room; else a
// new pile beside the player's tent; else into the player's Rootchest; else a new pile beside the player.
// A pile is one stack on one tile (up to the stack cap); a full pile starts a new one beside it. A pile opens like a
// one-slot chest and vanishes once emptied. The player starts piles too: Drop on a stackable item lays it as a pile.
// Delta code: P|<item id>|<fill 0–4>|<owner cid>. Nisse orders: Gather (default), Follow, Stay.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;
SC.ITEMS['misc.pile']={id:'misc.pile',name:'Pile',cat:'misc',icon:'crate',col:['#8a6a3a','#5a3e1e'],stack:false,val:0,desc:'A heap of one material on the ground.'};
SC.STORE['misc.pile']=1;
const cap=()=>SC.MAXSTACK||100;
const parse=d=>{const p=String(d).split('|');return {id:p[1],fill:+p[2]||0,owner:p[3]||''}};
const isPile=d=>typeof d==='string'&&d[0]==='P'&&d[1]==='|';
// 0.30.9: a heap: what the player drops, any mix of things in one pile on the ground (delta Q|count|owner, 16 slots)
const isHeap=d=>typeof d==='string'&&d[0]==='Q'&&d[1]==='|';const heapN=d=>Math.max(1,+(d.split('|')[1])|0);const HEAP=16;
SC.pileCode=(id,k,owner)=>`P|${id}|${Math.min(4,Math.ceil((k/cap())*4))}|${owner||''}`;

// ---------- world: a pile is a walk-through, one-slot storage spot ----------
const W=SC.World.prototype;
{const o=W.poi;W.poi=function(x,y){const d=this.deltas.get(x+','+y);if(isHeap(d))return {k:'chest',x,y,key:x+','+y,solid:0,storage:1,sk:'misc.pile',pile:'*',heap:1,fill:Math.min(4,heapN(d))};if(isPile(d)){const P=parse(d);return {k:'chest',x,y,key:x+','+y,solid:0,storage:1,sk:'misc.pile',pile:P.id,fill:P.fill,owner:P.owner}}return o.call(this,x,y)}}
{const o=W.nearbyPois;W.nearbyPois=function(x,y,r){const out=o.call(this,x,y,r);for(const [k,v] of this.deltas)if(isHeap(v)){const [px,py]=k.split(',').map(Number);if(Math.abs(px-x)<=r&&Math.abs(py-y)<=r)out.push({k:'chest',x:px,y:py,key:k,solid:0,storage:1,sk:'misc.pile',pile:'*',heap:1,fill:Math.min(4,heapN(v))})}else if(isPile(v)){const [px,py]=k.split(',').map(Number);if(Math.abs(px-x)<=r&&Math.abs(py-y)<=r){const P=parse(v);out.push({k:'chest',x:px,y:py,key:k,solid:0,storage:1,sk:'misc.pile',pile:P.id,fill:P.fill,owner:P.owner})}}return out}}
W.piles=function(){const out=[];for(const [k,v] of this.deltas)if(isPile(v)){const [x,y]=k.split(',').map(Number);out.push(Object.assign({key:k,x,y},parse(v)))}return out};

// ---------- host ----------
const H=SC.Host.prototype;
H.pileRec=function(k){let c=this.chests.get(k);if(!c){c={type:'s',items:[null],viewers:new Set()};this.chests.set(k,c)}c.spill=true;c.pile=1;if(!c.viewers)c.viewers=new Set();return c};
H.pileFree=function(x,y){return !this.w.solid(x,y)&&!this.w.poi(x,y)&&!SC.inTrunk(x,y)&&!this.monAt(x,y)&&!this.w.deltas.get(x+','+y)};
H.pileSpot=function(x,y,r0,r1){for(let r=r0;r<=r1;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;if(this.pileFree(x+i,y+j))return [x+i,y+j]}return null};
H.heapMark=function(k,owner){const c=this.chests.get(k);const d=this.w.deltas.get(k);const n=c?c.items.filter(Boolean).length:0;if(!n){if(isHeap(d)){this.w.setDelta(k,'-');this.chests.delete(k);this.dels.push(k)}return}this.w.setDelta(k,'Q|'+n+'|'+(owner||(isHeap(d)?d.split('|')[2]:'')))};
H.pileMark=function(k){const c=this.chests.get(k);const d=this.w.deltas.get(k);if(!c||!isPile(d))return;const it=c.items[0];if(!it){this.w.setDelta(k,'-');this.chests.delete(k);this.dels.push(k);return}this.w.setDelta(k,SC.pileCode(it.b,it.k||1,parse(d).owner))};
// add a stack to a pile (or start one at x,y); returns what didn't fit
H.pileAdd=function(x,y,it,owner){const k=x+','+y;const d=this.w.deltas.get(k);let c;
 if(isPile(d)){c=this.pileRec(k);const cur=c.items[0];if(cur&&!SC.canStack(cur,it))return it;if(!cur){c.items[0]=it;it=null}else{const t=Math.min(it.k||1,cap()-(cur.k||1));cur.k+=t;it.k=(it.k||1)-t;if(it.k<=0)it=null}}
 else{if(!this.pileFree(x,y))return it;this.w.setDelta(k,SC.pileCode(it.b,1,owner));c=this.pileRec(k);const t=Math.min(it.k||1,cap());c.items[0]=Object.assign(SC.unpack(SC.pack(it)),{k:t});it.k=(it.k||1)-t;if(it.k<=0)it=null}
 this.pileMark(k);return it};
// lay a stack down around x,y: top up piles of it within 1 tile, then start new piles nearby
H.pileLay=function(x,y,it,owner){if(!it)return null;for(const P of this.w.piles())if(Math.max(Math.abs(P.x-x),Math.abs(P.y-y))<=1&&(!owner||!P.owner||P.owner===owner)){it=this.pileAdd(P.x,P.y,it,owner);if(!it)return null}
 let n=0;while(it&&n++<8){const at=this.pileSpot(x,y,0,3);if(!at)break;it=this.pileAdd(at[0],at[1],it,owner)}return it};
// where a Nisse takes an item: {k:'pile',x,y} | {k:'tent',x,y} | {k:'box',m} | {k:'player'}
H.nisseDest=function(m,o,it){let best=null,bf=-1;for(const P of this.w.piles()){if(P.owner&&P.owner!==o.cid)continue;const c=this.chests.get(P.key);const cur=c&&c.items&&c.items[0];if(!cur||!SC.canStack(cur,it)||(cur.k||1)>=cap())continue;
  const dd=Math.abs(P.x-m.x)+Math.abs(P.y-m.y);if(dd>80)continue;if((cur.k||1)>bf){bf=cur.k||1;best={k:'pile',x:P.x,y:P.y}}}
 if(best)return best;
 const t=this.tentOf(o.cid);if(t&&Math.abs(t.x-m.x)+Math.abs(t.y-m.y)<=80)return {k:'tent',x:t.x,y:t.y+(t.size-1)/2+1,t};
 for(const b of this.mons.values())if(b.owner===o.id&&b.box&&!b.faint)return {k:'box',m:b};
 return {k:'player'}};
H.nisseDrop=function(m,o,N){const msgs=[];const owner=o.cid;
 for(const it of N.load||[]){const D=N.dest||{k:'player'};let rest=it;
  if(D.k==='box'){const c=this.chests.get('pet:'+D.m.id);if(c&&c.items){for(const s of c.items)if(rest&&s&&SC.canStack(s,rest)){s.k+=rest.k;rest=null}if(rest){const i=c.items.indexOf(null);if(i>=0){c.items[i]=rest;rest=null}}this.syncBox('pet:'+D.m.id)}
   if(!rest){msgs.push(`into ${D.m.pname||'your Rootchest'}`);continue}}
  rest=this.pileLay(m.x,m.y,rest,owner);if(rest)this.send(o.id,{it:[SC.pack(rest)]});msgs.push(D.k==='tent'?'on a pile by your tent':'on a pile')}
 const names=(N.load||[]).map(it=>SC.stats(it).name+(it.k>1?' ×'+it.k:'')).join(', ');
 if(names)this.send(o.id,{xp:[['botanist',1]],msg:`${m.pname||'Your Nisse'} stacks ${names} ${msgs[0]||'on a pile'}.`});this.fx(m.x,m.y,'♦',3)};
// the Nisse's walk with its load, and its orders
{const o=H.nisseStep;H.nisseStep=function(m,ow){const N=m.ns=m.ns||{st:'idle',skip:new Map()};const now=this.time;const cmd=m.ncmd||'work';
 if(N.st==='back'&&N.load&&N.load.length&&!N.dest){N.dest=this.nisseDest(m,ow,N.load[0]);N.st='haul';N.since=now}
 if(N.st==='haul'){const D=N.dest;let gx,gy;if(D.k==='box'){gx=D.m.x;gy=D.m.y}else if(D.k==='player'){gx=ow.x;gy=ow.y}else{gx=D.x;gy=D.y}
  const d=Math.max(Math.abs(gx-m.x),Math.abs(gy-m.y));
  if(d<=1||now-N.since>45000){this.nisseDrop(m,ow,N);N.load=null;N.dest=null;N.st='idle';N.next=now+800;return}
  return this.petWalk(m,gx,gy,ow)}
 if(cmd==='stay'){m.home=m.home||[m.x,m.y];if(N.st!=='haul'&&!N.load){N.st='idle';N.tgt=null}if(m.x!==m.home[0]||m.y!==m.home[1])return this.petWalk(m,m.home[0],m.home[1],ow);return}
 if(cmd==='follow'&&!N.load){N.st='idle';N.tgt=null;const dO=Math.max(Math.abs(ow.x-m.x),Math.abs(ow.y-m.y));if(dO>20&&!ow.inTent){for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]])if(!this.w.solid(ow.x+dx,ow.y+dy)&&!this.monAt(ow.x+dx,ow.y+dy)){m.x=ow.x+dx;m.y=ow.y+dy;break}return}if(dO>2)return this.petWalk(m,ow.x,ow.y,ow);return}
 return o.call(this,m,ow)}}
{const o=H.req;H.req=function(p,a){const t=a[1];
 if(t==='cid25'){p.cid=String(a[2]||'').slice(0,16);return}if(t==='pitch')p.cid=String(a[7]||'').slice(0,16);
 if(t==='nisscmd'){const nm=String(a[2]||''),c=String(a[3]||'');if(!['work','follow','stay'].includes(c))return;for(const m of this.mons.values())if(m.owner===p.id&&SC.isNisse(m.def)&&(!nm||m.pname===nm)){m.ncmd=c;m.home=[m.x,m.y]}return}
 if(t==='heap'){const x=a[2]|0,y=a[3]|0;const it=SC.unpack(a[4]);if(!it)return;const back=m=>{this.send(p.id,{it:[SC.pack(it)],msg:m})};if(!this.near(p,x,y,2))return back('Too far to drop it there.');
  const k=x+','+y;const d=this.w.deltas.get(k);let c;
  if(isHeap(d)){c=this.chests.get(k);if(!c){c={type:'s',items:new Array(HEAP).fill(null),viewers:new Set()};this.chests.set(k,c)}}
  else{if(d||this.w.solid(x,y)||this.w.poi(x,y)||SC.inTrunk(x,y)||this.w.tile(x,y)===SC.TK.WATER)return back('No room to drop it there.');c={type:'s',items:new Array(HEAP).fill(null),viewers:new Set()};this.chests.set(k,c)}
  for(const s of c.items)if(s&&SC.canStack&&SC.canStack(s,it)&&(s.k||1)<SC.MAXSTACK){const t2=Math.min(it.k||1,SC.MAXSTACK-(s.k||1));s.k=(s.k||1)+t2;it.k=(it.k||1)-t2;if(it.k<=0)break}
  if(it.k===undefined||it.k>0){const i=c.items.indexOf(null);if(i<0)return back('The pile is full.');c.items[i]=it}
  this.heapMark(k,p.cid);this.msg(p.id,`You drop ${SC.stats(it).name} on a pile.`);return}
 if(t==='pile'){const x=a[2]|0,y=a[3]|0;const it=SC.unpack(a[4]);if(!it)return;if(!this.near(p,x,y,2)){this.send(p.id,{it:[SC.pack(it)],msg:'Too far to lay a pile there.'});return}
  const rest=this.pileLay(x,y,it,p.cid);if(rest)this.send(p.id,{it:[SC.pack(rest)],msg:'No room for a pile there.'});else this.msg(p.id,`You lay ${SC.stats(it).name} on a pile.`);return}
 const r=o.call(this,p,a);
 // a pile tracks its fill after any chest change; an emptied pile is gone (the spill rule)
 if((t==='ctake'||t==='cput'||t==='cmove')&&isPile(this.w.deltas.get(String(a[2]))))this.pileMark(String(a[2]));
 if((t==='ctake'||t==='cput'||t==='cmove'||t==='csort')&&isHeap(this.w.deltas.get(String(a[2]))))this.heapMark(String(a[2]));
 return r}}
// a put into a pile only takes the same item, up to the cap
{const o=H.req;H.req=function(p,a){if(a[1]==='cput'){const k=String(a[2]);if(isPile(this.w.deltas.get(k))){const c=this.pileRec(k);const it=SC.unpack(a[4]);if(!it)return;const cur=c.items[0];
  if(!c.viewers.has(p.id)||(cur&&!SC.canStack(cur,it))){this.send(p.id,{it:[SC.pack(it)],msg:'A pile holds one kind of thing.'});return}
  if(!cur){c.items[0]=it}else{const t=Math.min(it.k||1,cap()-(cur.k||1));cur.k+=t;it.k=(it.k||1)-t;if(it.k>0)this.send(p.id,{it:[SC.pack(it)],msg:'The pile is full.'})}this.pileMark(k);return}}
 return o.call(this,p,a)}}
// piles keep their spill rule after a reload
{const o=H.load;H.load=function(s){const r=o.apply(this,arguments);try{for(const [k,v] of this.w.deltas)if(isPile(v))this.pileRec(k)}catch(e){}return r}}
// a client's tent has its owner in this.players → cid; make sure the host can find it
if(!H.tentOf)H.tentOf=function(cid){for(const t of this.w.tents.values())if(t.cid===cid)return t;return null};

// ---------- client: drawing a pile ----------
const IMG=new Map();function icon(id){let im=IMG.get(id);if(!im){im=new Image();im.src=SC.iconURL(SC.mkItem(id),32);IMG.set(id,im)}return im.complete&&im.naturalWidth?im:null}
function paintLogs(g,n){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(16,28,14,4,0,0,7);g.fill();
 const P=[[2,22],[12,22],[22,22],[7,15],[17,15],[12,8]];for(let i=0;i<Math.min(n,6);i++){const [x,y]=P[i];g.fillStyle='#4a2e14';g.fillRect(x-1,y-1,10,9);g.fillStyle='#7a4e24';g.fillRect(x,y,9,7);g.fillStyle='#d8aa66';g.beginPath();g.arc(x+4.5,y+3.5,3.6,0,7);g.fill();g.strokeStyle='#8a5a2c';g.lineWidth=1;g.beginPath();g.arc(x+4.5,y+3.5,1.8,0,7);g.stroke()}}
SC.pileCell=function(R,id,fill){const n=Math.max(1,fill|0);
 if(id==='*')return R.atlas.getBig('HEAP30'+n,g=>{/* an ambiguous heap: a tarp-brown mound with odd shapes poking out */g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(16,27,12+n,4,0,0,7);g.fill();
  const w=8+n*2.2,h=5+n*1.6;g.fillStyle='#5a4630';g.beginPath();g.ellipse(16,26,w,h,0,Math.PI,0);g.closePath();g.fill();g.fillStyle='#6e5638';g.beginPath();g.ellipse(14,25,w*.7,h*.7,0,Math.PI,0);g.closePath();g.fill();
  const bits=[['#8a8a90',10,23-h,6,2],['#a07a40',18,22-h,2,7],['#7a5a8a',21,22,4,3],['#c0b090',8,23,3,3],['#6a7a50',15,20-h,4,3]].slice(0,2+n);for(const [c,x,y,ww,hh] of bits){g.fillStyle=c;g.fillRect(x,y,ww,hh)}g.strokeStyle='rgba(20,12,6,.6)';g.lineWidth=.8;g.beginPath();g.ellipse(16,26,w,h,0,Math.PI,0);g.stroke()});if(id==='mat.wood')return R.atlas.getBig('PILEw2'+n,g=>{paintLogs(g,[3,4,5,6][n-1]||3)});
 const im=icon(id);return R.atlas.getBig('PILE'+id+n+(im?'':'_'),g=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(16,27,12,4,0,0,7);g.fill();
  const spots=[[8,14],[2,16],[14,16],[5,10],[11,10]].slice(0,Math.min(5,n+1));for(const [x,y] of spots){if(im)g.drawImage(im,x,y,16,16);else{g.fillStyle='#8a7a5a';g.fillRect(x+3,y+5,10,8)}}})};
// ---------- host: a work spot ----------
{const H=SC.Host.prototype;const oq=H.req;H.req=function(p,a){if(a[1]!=='nspot')return oq.call(this,p,a);const nm=String(a[2]||'');const clear=a[3]===''||a[3]==null;const x=a[3]|0,y=a[4]|0;
  for(const m of this.mons.values())if(m.owner===p.id&&SC.isNisse(m.def)&&(!nm||m.pname===nm)){m.spot=clear?null:[x,y];if(m.ns){m.ns.st='idle';m.ns.tgt=null}}};
 const os=H.nisseStep;H.nisseStep=function(m,o){if(m.spot&&(m.ncmd||'work')==='work'&&!o.inTent){const px=Object.create(o);px.x=m.spot[0];px.y=m.spot[1];px.inTent=false;return os.call(this,m,px)}return os.call(this,m,o)}}
// ---------- client: Nisse orders, Drop as a pile ----------
const NCMD={work:'Gather',follow:'Follow',stay:'Stay',forage:'Forage'};
SC.Nisse25={all(){const m=G().me;return (m.pets||[]).map((pt,i)=>[pt,i,(m.nisse||[]).includes(i)]).filter(x=>SC.isNisse(x[0].def))},list(){const m=G().me;return (m.pets||[]).map((pt,i)=>[pt,i]).filter(([pt,i])=>SC.isNisse(pt.def)&&(m.nisse||[]).includes(i))},
 set(i,c){const m=G().me;const pt=m.pets[i];if(!pt)return;pt.ncmd=c;G().dirty=true;SC.game.pushReq(['nisscmd',pt.pn||pt.n,c]);UI.log(`${pt.pn||pt.n}: ${NCMD[c]}.`);try{UI.refresh()}catch(e){}},
 resend(){for(const [pt] of SC.Nisse25.list()){if(pt.ncmd&&pt.ncmd!=='work')SC.game.pushReq(['nisscmd',pt.pn||pt.n,pt.ncmd]);if(pt.spot)SC.game.pushReq(['nspot',pt.pn||pt.n,pt.spot[0],pt.spot[1]])}},
 // 0.30.6: a work spot: the Nisse gathers around a place you choose instead of around you (null clears it)
 spot(i,xy){const m=G().me;const pt=m.pets[i];if(!pt)return;pt.spot=xy?[xy[0]|0,xy[1]|0]:null;G().dirty=true;SC.game.pushReq(['nspot',pt.pn||pt.n,xy?xy[0]|0:'',xy?xy[1]|0:'']);
  UI.log(xy?`${pt.pn||pt.n} will gather around ${pt.spot[0]}, ${pt.spot[1]}.`:`${pt.pn||pt.n} will gather around you again.`);try{UI.refresh()}catch(e){}},
 spotAll(xy){for(const [pt,i] of SC.Nisse25.list())SC.Nisse25.spot(i,xy)}};
function wrapGame(){const g=SC.game;if(!g||!g.pushReq||g._p25)return false;g._p25=1;const o=g.pushReq;g.pushReq=function(a){const r=o.apply(this,arguments);if(a&&a[0]==='summon'){o.call(this,['cid25',G().me.cid]);setTimeout(()=>SC.Nisse25.resend(),400)}return r};
 g.dropHeap=function(s){const m=G().me;const it=g.itemAt(s);if(!it)return false;const W=G().world;const ok=(x,y)=>{const d=W.deltas.get(x+','+y);if(isHeap(d))return true;return !d&&!W.solid(x,y)&&!W.poi(x,y)&&!SC.inTrunk(x,y)&&W.tile(x,y)!==SC.TK.WATER&&!(x===m.x&&y===m.y)};
  const cand=[[m.x+SC.DX[m.d],m.y+SC.DY[m.d]],[m.x,m.y+1],[m.x+1,m.y],[m.x-1,m.y],[m.x,m.y-1],[m.x+1,m.y+1],[m.x-1,m.y+1],[m.x+1,m.y-1],[m.x-1,m.y-1]];const t=cand.find(([x,y])=>ok(x,y));if(!t){UI.log('No room around you to drop it.','bad');return false}
  if(s.c==='inv')m.inv[s.i]=null;else if(s.c==='over')m.over.splice(s.i,1);else if(s.c==='eq'){m.eq[s.i]=null;SC.game.recompute&&SC.game.recompute()}else return false;g.pushReq(['heap',t[0],t[1],SC.pack(it)]);UI.refresh&&UI.refresh();return true};
 g.dropPile=function(s){const m=G().me;const it=g.itemAt(s);if(!it)return false;const B=SC.ITEMS[it.b];if(!B||!B.stack)return false;const x=m.x+SC.DX[m.d],y=m.y+SC.DY[m.d];
  if(s.c==='inv')m.inv[s.i]=null;else if(s.c==='over')m.over.splice(s.i,1);else return false;g.pushReq(['pile',x,y,SC.pack(it)]);UI.refresh&&UI.refresh();return true};return true}
if(!wrapGame()){const iv=setInterval(()=>{if(wrapGame())clearInterval(iv)},200)}
// 0.30.6: a pile opens as "Pile": "A collection of items that have been left on the ground."
function hookChest(){const W=UI._WINS&&UI._WINS.chest;if(!W||W._p25)return false;W._p25=1;const or=W.render;const win=()=>W.body.closest('.win')||W.el;
 W.render=function(){const r=or.apply(this,arguments);try{const g=G();const k=g.chest&&g.chest.key;let pile=false;
   if(k&&/^-?\d+,-?\d+$/.test(k)){const [x,y]=k.split(',').map(Number);const po=g.world.poi(x,y);pile=!!(po&&po.pile)}
   const t=win()&&win().querySelector('.wtitle h2, h2');if(t){if(!t.dataset.orig)t.dataset.orig=t.textContent;t.textContent=pile?'Pile':t.dataset.orig}
   if(pile){const inf=W.body.querySelector('.info');if(inf)inf.textContent='A collection of items that have been left on the ground.'}}catch(e){}return r};return true}
if(!hookChest()){const iv2=setInterval(()=>{if(hookChest())clearInterval(iv2)},300)}
setTimeout(()=>{try{SC.game.pushReq(['cid25',G().me.cid]);SC.Nisse25.resend()}catch(e){}},3000);
})();
