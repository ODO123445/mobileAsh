// mAsh — host simulation. The inviter's browser runs this; everyone else sends requests.
(function(){
'use strict';
const SC=globalThis.SC;
const CH=SC.CH;
class Host{
 constructor(world){this.w=world;this.time=0;this.players=new Map();this.mons=new Map();this.monId=1;this.spawned=new Map();this.killed=new Map();
  this.chests=new Map();this.enc=new Map();this.fled=new Map();this.encId=1;this.ev=[];this.evId=1;this.R=Math.random;this.tentF=new Map();this.rules={tameAll:true};this.dels=[];}
 // ---------- persistence (host's world state) ----------
 save(){const ch={};for(const [k,c] of this.chests)if(!k.startsWith('pet:'))ch[k]={t:c.type,i:c.items?c.items.map(SC.pack):null,g:c.gold?1:0};
  const tf={};for(const [cid,m] of this.tentF)tf[cid]=[...m];return {deltas:[...this.w.deltas],chests:ch,time:this.time,tf,elv:2}}
 load(s){if(!s)return;try{for(const [k,v] of s.deltas||[])this.w.deltas.set(k,v);
  for(const k in s.chests||{}){const c=s.chests[k];this.chests.set(k,{type:c.t,items:c.i?c.i.map(SC.unpack):null,gold:!!c.g,viewers:new Set()})}
  if((s.elv|0)<2&&SC.migrateItem)for(const c of this.chests.values())for(const it of c.items||[])SC.migrateItem(it);
  for(const k in s.tf||{})this.tentF.set(k,new Map(s.tf[k]));this.time=s.time||0}catch(e){console.warn('world load',e)}}
 // ---------- players ----------
 updatePlayer(id,pr){if(!pr)return;let p=this.players.get(id);
  if(!p){p={id,lastSeq:-1,seen:false};this.players.set(id,p)}
  p.name=String(pr.n||'Traveler').slice(0,16);p.x=pr.x|0;p.y=pr.y|0;p.sk=Array.isArray(pr.sk)?pr.sk.map(v=>SC.clamp(v|0,0,30)):[0,0,0,0,0,0];
  p.atk=SC.clamp(pr.atk|0,0,90000);p.dz=pr.dz?1:0;p.ba=SC.clamp(pr.ba|0,0,500);p.br=SC.clamp(pr.br|0,0,500);p.th=SC.clamp(pr.th|0,0,200);p.bl=pr.bl|0;p.inTent=!!pr.in;p.stance=SC.clamp(pr.sn|0,0,2);p.inTentKey=pr.in?String(pr.in):null;p.ix=pr.ix|0;p.iy=pr.iy|0;p.lvl=pr.lv|0;p.arm=SC.clamp(pr.arm|0,0,400);p.cn=Array.isArray(pr.cn)?pr.cn.filter(k=>SC.CONDITIONS&&SC.CONDITIONS[k]).slice(0,12):[];p.ga=SC.clamp(pr.ga|0,0,60)/100;p.gold=Math.max(0,pr.gold|0);p.hp=pr.hp|0;p.stealth=!!pr.st;p.free=pr.free|0;p.dead=(pr.hp|0)<=0;
  const q=Array.isArray(pr.q)?pr.q:[];
  if(!p.seen){p.seen=true;p.lastSeq=q.reduce((m,a)=>Math.max(m,Array.isArray(a)?+a[0]||0:0),-1)}
  for(const a of q){if(!Array.isArray(a))continue;const s=+a[0];if(s>p.lastSeq){p.lastSeq=s;try{this.req(p,a)}catch(e){console.warn('req',a,e)}}}}
 syncBox(key){const c=this.chests.get(key);if(!c||!c.box)return;const m=this.mons.get(c.box);if(!m)return;this.send(m.owner,{pbox:[m.pi,c.items.map(x=>x?SC.pack(x):0)]})}
 // a Rootchest that faints spills a few stacks into a crate nearby, to be picked up again
 boxSpill(m){const key='pet:'+m.id;const c=this.chests.get(key);if(!c)return;const full=c.items.map((x,i)=>x?i:-1).filter(i=>i>=0);if(!full.length)return;const R=this.R;
  const n=Math.min(full.length,1+Math.floor(R()*3));const out=[];for(let k=0;k<n;k++){const j=full.splice(Math.floor(R()*full.length),1)[0];out.push(c.items[j]);c.items[j]=null}
  let at=null;for(let r=1;r<4&&!at;r++)for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const X=m.x+dx*r,Y=m.y+dy*r;if(!this.w.solid(X,Y)&&!this.w.poi(X,Y)&&!SC.inTrunk(X,Y)&&!this.monAt(X,Y)){at=[X,Y];break}}
  if(!at){for(const it of out)c.items[c.items.indexOf(null)]=it;return}const k=at[0]+','+at[1];this.w.setDelta(k,SC.CODE_OF['misc.crate']);const items=new Array(SC.STORE['misc.crate']).fill(null);out.forEach((it,i)=>items[i]=it);
  this.chests.set(k,{type:'s',items,viewers:new Set(),spill:true});this.syncBox(key);this.fx(at[0],at[1],'spilled',1);this.msg(m.owner,`${m.pname||'Your Rootchest'} spills ${n} stack${n>1?'s':''} into a crate beside it.`)}
 removePlayer(id){this.players.delete(id);for(const m of [...this.mons.values()])if(m.owner===id){this.mons.delete(m.id);this.chests.delete('pet:'+m.id)}for(const c of this.chests.values())c.viewers&&c.viewers.delete(id);for(const [k,e] of this.enc)if(e.by===id)this.enc.delete(k)}
 send(to,pl){this.ev.push([this.evId++,to,pl,this.time])}
 msg(to,text){this.send(to,{msg:text})}
 near(p,x,y,r){return Math.max(Math.abs(p.x-x),Math.abs(p.y-y))<=r}
 // ---------- storage, addressed by key: "x,y" in the world, or "tent:<cid>@ix,iy" inside a tent ----------
 tentOf(cid){for(const t of this.w.tents.values())if(t.cid===cid)return t;return null}
 chestFor(p,key,opening){key=String(key);
  // 0.21.13 Rootchest: its owner opens it from within 2 tiles
  if(key.startsWith('pet:')){const m=this.mons.get(+key.slice(4));if(!m||!m.box||m.owner!==p.id||!this.near(p,m.x,m.y,2))return null;return this.chests.get(key)||null}
  if(key.startsWith('tent:')){const at=key.indexOf('@');const cid=key.slice(5,at),ixy=key.slice(at+1);const F=this.tentF.get(cid);const t=this.tentOf(cid);if(!t||p.inTentKey!==t.key)return null;
   // placed furniture, or the tent's own built-in chest
   let kind=F&&F.has(ixy)?F.get(ixy):null;if(!kind){const L=SC.TentLayout(t.size);const [ix,iy]=ixy.split(',').map(Number);if(L.t[iy*L.W+ix]==='chest')kind='misc.chest'}if(!kind)return null;
   let c=this.chests.get(key);if(!c){c={type:'s',items:new Array(SC.STORE[kind]||24).fill(null),viewers:new Set()};this.chests.set(key,c)}if(!c.viewers)c.viewers=new Set();return c}
  const [x,y]=key.split(',').map(Number);const po=this.w.poi(x,y);if(!po||po.k!=='chest'||!this.near(p,x,y,1))return null;
  let c=this.chests.get(po.key);if(!c){c={type:po.storage||po.camp?'s':'t',items:null,viewers:new Set()};this.chests.set(po.key,c)}if(!c.viewers)c.viewers=new Set();
  if(!c.items){c.items=new Array(po.storage?SC.STORE[po.sk]||24:24).fill(null);
   if(c.type==='t'){const R=SC.rng(SC.hseed(this.w.seed,'chest',po.key));const bi=this.w.biome(x,y);const items=SC.loot(R,x,y,bi,3+Math.floor(R()*4),.5);items.forEach((it,i)=>c.items[i]=it);
    const gold=5+Math.floor(R()*SC.levelAt(x,y)*8);this.send(p.id,{gold,msg:`The chest holds ${gold} silver, and more besides.`,xp:[['crafting',2]]});this.w.setDelta(po.key,'o')}}
  return c}
 // ---------- requests ----------
 req(p,a){const t=a[1];
  switch(t){
  case 'hit':{const m=this.mons.get(a[2]|0);if(!m||m.owner)return;const reach=SC.clamp(a[4]|0,1,9);if(Math.abs(m.x-p.x)+Math.abs(m.y-p.y)>reach+2)return;
   let dmg=SC.clamp(a[3]|0,1,Math.max(40,p.atk*4+400));
   /* 0.21.26: a crouched blow on a creature that hasn't noticed anyone is a sneak attack; blows from prone are weak */
   if(p.stance===1&&!(m.alert&&this.time-m.alert<8000)&&m.aggro==null){dmg=Math.round(dmg*SC.T('sneak.mult'));this.fx(m.x,m.y,'Sneak attack!',0)}else if(p.stance===2)dmg=Math.max(1,Math.round(dmg*SC.T('prone.mult')));m.alert=this.time;if(m.ail&&m.ail.until>this.time&&(m.ail.k==='rust'||m.ail.k==='soaked'))dmg=Math.round(dmg*1.25);m.hp-=dmg;m.hit=this.time;this.fx(m.x,m.y,String(dmg),0);m.aggro=p.id;m.lastBy=p.id;if(m.tame){m.tame=null;m.calm=null}
   if(a[5]&&a[5].b)m.bleed={dps:SC.clamp(+a[5].b,0,200),until:this.time+6000,next:this.time+1000,by:p.id};
   /* 0.21.8: a realm spell can leave its realm's ailment on a creature; damage ailments tick like bleeding */
   if(a[5]&&typeof a[5].a==='string'&&SC.AILMENTS&&SC.AILMENTS[a[5].a]&&m.hp>0){const A=SC.AILMENTS[a[5].a];let k=a[5].a;if(k==='slow'&&m.ail&&m.ail.k==='slow'&&m.ail.until>this.time)k='petrify';
    if(A.dps)m.bleed={dps:Math.max(1,m.mhp*A.dps),until:this.time+A.s*1000,next:this.time+1000,by:p.id};else m.ail={k,until:this.time+SC.AILMENTS[k].s*1000};this.fx(m.x,m.y,SC.AILMENTS[k].n.toLowerCase(),0)}
   if(m.hp<=0)this.kill(m,p);return}
  case 'take':{const x=a[2]|0,y=a[3]|0;const po=this.w.poi(x,y);if(!po||po.k!=='col'||!this.near(p,x,y,1))return;
   this.w.setDelta(po.key,'t');const R=this.R,B=SC.ITEMS[po.id];const r=Math.max(B.rar|0,SC.rollRarity(R,SC.lootDist(x,y),0));
   if(po.id==='mat.seamglow'){const q=()=>Math.floor(R()*100);this.send(p.id,{it:[SC.pack(SC.mkItem('mat.seamglow',{q:q(),k:1})),SC.pack(SC.mkItem('mat.heartsap',{q:q(),k:1+(R()<.3?1:0)}))],xp:[['botanist',2]],msg:'You ease Seamglow from the seam, and Heartsap wells after it.'});return}   /* 0.21.9 seam flora */
   if(B.cat==='fossil'){const f=SC.Fossil.roll(SC.rng(SC.hseed(this.w.seed,'fos',x,y)),x,y,this.w.biome(x,y),B.bone);this.send(p.id,{it:[SC.pack(f)],xp:[['study',4]],msg:'You lift a fossil from the ground.'});return}
   const it=SC.mkItem(po.id,{r:Math.min(6,r),q:Math.floor(R()*100),tr:SC.tierAt(x,y,R)});
   if(B.cat==='flora'&&(p.sk[1]|0)>=2&&R()<.2+(p.sk[1]|0)*.02)it.k=2;
   if(p.ga&&B.cat!=='fossil'&&R()<p.ga)it.k=(it.k|0)+1;   // gloves that help gathering
   const out=[SC.pack(it)];if(B.cat==='flora'&&R()<.55){const f=SC.mkItem('mat.fibre',{q:Math.floor(R()*100),tr:it.tr});f.k=1+(R()<.3?1:0);out.push(SC.pack(f))}
   this.send(p.id,{it:out,xp:[[B.idSk,2+(B.rar|0)*2]]});return}
  case 'mine':{const x=a[2]|0,y=a[3]|0;const po=this.w.poi(x,y);if(!po||po.k!=='ore'||!this.near(p,x,y,1))return;
   this.w.setDelta(po.key,'m');const R=this.R,n=1+Math.floor(R()*2+(p.sk[3]|0)/4)+((p.sk[3]|0)>=6?1:0)+(p.ga&&R()<p.ga?1:0);const g=[[SC.pack(SC.mkItem('ore.'+po.tier,{k:n,q:Math.floor(R()*100)}))]];
   const extra=R()<.12+(p.sk[3]|0)*((p.sk[3]|0)>=8?.04:.02)?SC.mkItem('gem.'+SC.GEMS[Math.floor(R()*Math.min(16,4+po.tier*2))][0],{q:Math.floor(R()*100)}):null;
   if(SC.Fossil&&R()<.06)g.push(SC.pack(SC.Fossil.roll(R,x,y,this.w.biome(x,y))));
   this.send(p.id,{it:g.concat(extra?[SC.pack(extra)]:[]).map(x=>Array.isArray(x[0])?x[0]:x),xp:[['study',4+po.tier*2]]});return}
  case 'dig':{const x=a[2]|0,y=a[3]|0;if(!this.near(p,x,y,1))return;if((p.sk[3]|0)<1)return this.msg(p.id,'You need Study 1 to dig.');
   if(this.w.solid(x,y))return;const k=x+','+y,cur=this.w.deltas.get(k);if(cur==='d')return this.msg(p.id,'Already dug here.');
   const po=this.w.poi(x,y);if(po&&po.k!=='dig')return;
   this.w.setDelta(k,'d');const R=this.R;
   if(po&&po.k==='dig'){const items=SC.loot(R,x,y,this.w.biome(x,y),1+Math.floor(R()*2),1);this.send(p.id,{it:items.map(SC.pack),gold:3+Math.floor(R()*SC.levelAt(x,y)*4),xp:[['study',10]],msg:'You unearth a buried cache!'});this.fx(x,y,'Cache!',3)}
   else{const u=R();if(u<.3&&SC.Fossil){const f=SC.Fossil.roll(R,x,y,this.w.biome(x,y));this.send(p.id,{it:[SC.pack(f)],xp:[['study',5]],msg:'You dig up a fossil bone!'});this.fx(x,y,'Fossil!',3);return}
    const g=u<.6?[SC.pack(SC.mkItem(SC.speciesRoll(R,this.w.biome(x,y),'mineral'),{q:Math.floor(R()*100)}))]:[];this.send(p.id,{it:g,xp:[['study',2]],msg:g.length?'You dig up a stone.':'Just dirt.'})}
   return}
  case 'open':{const c=this.chestFor(p,a[2],true);if(c)c.viewers.add(p.id);return}
  case 'close':{const c=this.chests.get(String(a[2]));if(c&&c.viewers)c.viewers.delete(p.id);return}
  case 'ctake':{const c=this.chests.get(String(a[2]));const s=a[3]|0;if(!c||!c.items||!c.viewers||!c.viewers.has(p.id))return;const it=c.items[s];if(!it)return;c.items[s]=null;this.send(p.id,{it:[SC.pack(it)]});
   if(c.box)this.syncBox(String(a[2]));if(c.spill&&!c.items.some(Boolean)){this.w.setDelta(String(a[2]),'-');this.chests.delete(String(a[2]))}return}
  case 'cput':{const c=this.chests.get(String(a[2]));const it=SC.unpack(a[4]);if(!it)return;
   if(!c||!c.items||!c.viewers||!c.viewers.has(p.id)){this.send(p.id,{it:[SC.pack(it)]});return}
   let s=a[3]|0;const n=c.items.length;if(s<0||s>=n||c.items[s]){if(s>=0&&s<n&&c.items[s]&&SC.canStack(c.items[s],it)){c.items[s].k+=it.k;if(c.box)this.syncBox(String(a[2]));return}s=c.items.indexOf(null)}
   if(s<0){this.send(p.id,{it:[SC.pack(it)],msg:'That is full.'});return}c.items[s]=it;if(c.box)this.syncBox(String(a[2]));return}
  case 'cmove':{const c=this.chests.get(String(a[2]));const f=a[3]|0,to=a[4]|0;if(!c||!c.items||!c.viewers||!c.viewers.has(p.id)||f<0||to<0||f>=c.items.length||to>=c.items.length)return;
   const A=c.items[f],B=c.items[to];if(A&&B&&SC.canStack(A,B)){B.k+=A.k;c.items[f]=null}else{c.items[f]=B;c.items[to]=A}if(c.box)this.syncBox(String(a[2]));return}
  case 'csort':{const c=this.chests.get(String(a[2]));if(!c||!c.items||!c.viewers||!c.viewers.has(p.id))return;const n=c.items.length;c.items=SC.sortItems(c.items.filter(Boolean),a[3]||'type');while(c.items.length<n)c.items.push(null);if(c.box)this.syncBox(String(a[2]));return}
  case 'place':{const x=a[2]|0,y=a[3]|0;const k=x+','+y;const kind=SC.STORE[a[4]]?a[4]:'misc.chest';
   if(!this.near(p,x,y,4)||this.w.solid(x,y)||this.w.poi(x,y)||SC.inTrunk(x,y)||this.monAt(x,y)){this.send(p.id,{it:[SC.pack(SC.mkItem(kind))],msg:'You can\'t place that there.'});return}
   this.w.setDelta(k,SC.CODE_OF[kind]);this.chests.set(k,{type:'s',items:new Array(SC.STORE[kind]).fill(null),viewers:new Set()});this.msg(p.id,SC.ITEMS[kind].name+' placed.');return}
  case 'pickup':{const x=a[2]|0,y=a[3]|0,k=x+','+y;const code=this.w.deltas.get(k);if(!code||!SC.STORE_CODE[code]||!this.near(p,x,y,1))return;const c=this.chests.get(k);
   if(c&&c.items&&c.items.some(Boolean))return this.msg(p.id,'Empty it before picking it up.');
   this.w.setDelta(k,'-');this.chests.delete(k);this.dels.push(k);this.send(p.id,{it:[SC.pack(SC.mkItem(SC.STORE_CODE[code]))]});return}
  case 'tplace':{const t=this.w.tents.get(String(a[2]));const ix=a[3]|0,iy=a[4]|0,kind=SC.STORE[a[5]]?a[5]:null;const back=()=>this.send(p.id,{it:[SC.pack(SC.mkItem(kind||'misc.chest'))],msg:'You can\'t place that there.'});
   if(!t||!kind||p.inTentKey!==t.key)return back();const L=SC.TentLayout(t.size);const tk=L.t[iy*L.W+ix];if(ix<1||iy<1||ix>=L.W-1||iy>=L.H-1||!(tk==='floor'||tk==='rug'||tk==='rugb'))return back();
   if(Math.abs(ix-L.door[0])<=0&&iy>=L.H-2)return back();let F=this.tentF.get(t.cid);if(!F){F=new Map();this.tentF.set(t.cid,F)}if(F.has(ix+','+iy))return back();
   if(p.ix===ix&&p.iy===iy)return back();F.set(ix+','+iy,kind);this.msg(p.id,SC.ITEMS[kind].name+' placed in the tent.');return}
  case 'tpickup':{const t=this.w.tents.get(String(a[2]));if(!t||p.inTentKey!==t.key)return;const F=this.tentF.get(t.cid);const k=(a[3]|0)+','+(a[4]|0);if(!F||!F.has(k))return;
   const ck='tent:'+t.cid+'@'+k;const c=this.chests.get(ck);if(c&&c.items&&c.items.some(Boolean))return this.msg(p.id,'Empty it before picking it up.');
   const kind=F.get(k);F.delete(k);this.chests.delete(ck);this.send(p.id,{it:[SC.pack(SC.mkItem(kind))]});return}
  case 'feed':{const m=this.mons.get(a[2]|0);if(!m||m.owner)return;if(Math.max(Math.abs(m.x-p.x),Math.abs(m.y-p.y))>2)return;const D=m.custom||SC.monDef(m.def)||{};
   if(SC.untameable(D,m.def)||(!this.rules.tameAll&&(SC.isHumanoidShape(D.s)||m.custom))){this.msg(p.id,`${D.n} won't become a companion.`);return}
   const food=String(a[3]||'');if(!SC.eats(SC.dietOf(D),food)){this.msg(p.id,`${D.n} sniffs it and turns away.`);return}
   if(m.hit&&this.time-m.hit<20000){this.msg(p.id,`${D.n} is too wary after being hurt. Give it time.`);return}
   m.tame=m.tame&&m.tame.by===p.id?m.tame:{by:p.id,n:0};m.tame.n=Math.floor(m.tame.n+1e-6)+1;m.tame.t=this.time;m.calm=m.calm||{};m.calm[p.id]=this.time+20000;m.acd=Math.max(m.acd,1500);
   const need=SC.tameNeed(m,D,p.sk[2]|0);
   m.tame.need=need;if(m.tame.n>=need){this.mons.delete(m.id);if(m.spawn)this.killed.set(m.spawn,this.time);this.fx(m.x,m.y,'Companion!',2);
    this.send(p.id,{pet:{def:m.def,lvl:m.lvl,n:D.n,custom:m.custom?{n:m.custom.n,s:m.custom.s,c:m.custom.c}:null},xp:[['hunter',10+Math.min(400,m.lvl)]],msg:`${D.n} eats from your hand and follows you now.`})}
   else{this.fx(m.x,m.y,`♥ ${m.tame.n}/${need}`,2);this.msg(p.id,`${D.n} eats. Its affinity for you grows (${m.tame.n} of ${need}). Feed it again before it fades.`);this.send(p.id,{xp:[['hunter',2]]})}return}
  case 'summon':{for(const m of [...this.mons.values()])if(m.owner===p.id){this.mons.delete(m.id);this.chests.delete('pet:'+m.id)}const list=Array.isArray(a[2])?a[2].slice(0,8):a[2]?[a[2]]:[];
   for(const pt of list){if(!pt||typeof pt!=='object')continue;const def=pt.def|0;const base=SC.monDef(def);
    const custom=pt.custom&&pt.custom.s?{n:String(pt.custom.n||'Beast').slice(0,24),s:String(pt.custom.s),c:[String(pt.custom.c[0]),String(pt.custom.c[1])],hp:base?base.hp:14,atk:base?base.atk:5,spd:base?base.spd:500}:null;
    if(!custom&&!base)continue;let x=p.x,y=p.y+1;for(let r=1;r<5;r++){let found=false;for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const X=p.x+dx*r,Y=p.y+dy*r;if(!this.w.solid(X,Y)&&!this.monAt(X,Y)){x=X;y=Y;found=true;break}}if(found)break}
    const m=this.spawnMon(def,x,y,SC.clamp(pt.lvl|0,1,SC.MAXLVL),null,custom);m.owner=p.id;m.cmd=['follow','stay','guard'].includes(pt.cmd)?pt.cmd:'follow';m.home=[x,y];m.pname=String(pt.pn||'').slice(0,20);m.cust=String(pt.cu||'').slice(0,1600);m.spd=Math.min(m.spd,420);
    if(pt.fx&&typeof pt.fx==='object'){const hp=SC.clamp(+pt.fx.hp||1,.2,1.2),sp=SC.clamp(+pt.fx.spd||1,.6,1.6);m.mhp=Math.max(1,Math.round(m.mhp*hp));m.hp=m.mhp;m.spd=Math.round(m.spd*sp)}
    if(SC.isBox&&SC.isBox(def)){const n=SC.clamp(pt.size|0||24,4,48);const items=new Array(n).fill(null);(Array.isArray(pt.items)?pt.items:[]).slice(0,n).forEach((a,i)=>{items[i]=a?SC.unpack(a):null});
     m.box=true;m.atk=0;m.pi=pt.pi|0;m.baseSpd=m.spd;m.cmd=['follow','stay','root'].includes(pt.bcmd)?pt.bcmd:'follow';this.chests.set('pet:'+m.id,{type:'s',items,viewers:new Set(),box:m.id})}}return}
  case 'petcmd':{const c=String(a[2]||'');if(!['follow','stay','guard'].includes(c))return;for(const m of this.mons.values())if(m.owner===p.id&&!SC.isNisse(m.def)&&!m.box){m.cmd=c;m.home=[m.x,m.y]}return}
  // 0.21.26: the Rootchest's own commands: follow, stay, or root (roots itself in place, unseen by creatures)
  case 'boxcmd':{const c=String(a[2]||'');if(!['follow','stay','root'].includes(c))return;for(const m of this.mons.values())if(m.owner===p.id&&m.box){m.cmd=c;m.home=[m.x,m.y];if(c==='root')this.fx(m.x,m.y,'roots',2)}return}
  // 0.21.13: Heartsap fed to a Storage Chest at the Trunk camp wakes it into a Rootchest, contents and all (the client has already spent the Heartsap)
  case 'awaken':{const key=String(a[2]);const back=why=>this.send(p.id,{it:[SC.pack(SC.mkItem('mat.heartsap',{k:1}))],msg:why});const [x,y]=key.split(',').map(Number);const po=this.w.poi(x,y);
   if(!po||po.k!=='chest'||po.sk!=='misc.chest'||po.camp||!this.near(p,x,y,1))return back('Only a placed Storage Chest can be woken.');const S=this.w.spawn;if(S&&Math.hypot(p.x-S[0],p.y-S[1])>(SC.PEN_R||24))return back('Chests only wake at the Trunk camp.');
   const c=this.chests.get(key);const items=c&&c.items?c.items:new Array(SC.STORE['misc.chest']).fill(null);this.w.setDelta(key,'-');this.chests.delete(key);this.fx(x,y,'stirs',2);
   this.send(p.id,{awoke:{items:items.map(x=>x?SC.pack(x):0),size:items.length}});return}
  // 0.21.26: a healing spell reaches every friendly thing within 3 tiles: companions, Nisse and Rootchests (anyone's; a fainted one gets up), and other players
  case 'healf':{const n=SC.clamp(a[2]|0,1,999);for(const m of this.mons.values()){if(!m.owner||Math.max(Math.abs(m.x-p.x),Math.abs(m.y-p.y))>3)continue;const was=m.hp;if(m.faint){m.faint=0;m.hp=0}m.hp=Math.min(m.mhp,m.hp+n);if(m.hp>was||was===0)this.fx(m.x,m.y,'+'+(m.hp-was),2)}
   for(const q of this.players.values()){if(q.id===p.id||q.dead||Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y))>3)continue;this.send(q.id,{healby:[n,p.name||'A friend']})}return}
  case 'tend':{const m=this.mons.get(a[2]|0);if(!m||m.owner!==p.id||!m.faint)return;if(Math.max(Math.abs(m.x-p.x),Math.abs(m.y-p.y))>2)return;m.faint=0;m.hp=Math.max(1,Math.round(m.mhp*.6));this.fx(m.x,m.y,'♥',2);this.msg(p.id,`You tend ${m.pname||'your companion'}, who gets back up.`);return}
  case 'petlvl':{const L=a[2]|0;for(const m of this.mons.values())if(m.owner===p.id&&!SC.isNisse(m.def)&&L===m.lvl+1&&L<=SC.MAXLVL){const k=m.hp/Math.max(1,m.mhp);m.lvl=L;m.mhp=Math.round(m.mhp*1.05)+1;m.atk=Math.round(m.atk*1.04)+1;m.hp=Math.max(1,Math.round(m.mhp*k));this.fx(m.x,m.y,'Level '+L,2)}return}
  case 'dismiss':{for(const m of [...this.mons.values()])if(m.owner===p.id)this.mons.delete(m.id);return}
  case 'talk':{const x=a[2]|0,y=a[3]|0;const po=this.w.poi(x,y);if(!po||po.k!=='npc'||!this.near(p,x,y,2))return;this.startEnc(p,po);return}
  case 'choose':{this.choose(p,a[2]|0,String(a[3]),a[4]);return}
  case 'dev':{this.dev(p,a.slice(2));return}
  case 'chop':{const x=a[2]|0,y=a[3]|0;if(!this.near(p,x,y,1)||this.w.tile(x,y)!==SC.TK.TREE)return;const k=x+','+y;this.chops=this.chops||new Map();const n=(this.chops.get(k)||0)+1;const R=this.R;
   const out=this.chopYield(x,y,R);if(p.ga&&R()<p.ga)out.push(SC.mkItem('mat.wood',{q:Math.floor(R()*100),tr:out[0].tr}));if(n>=3){this.chops.delete(k);this.edit(k,'k0');this.fx(x,y,'Timber!',3)}else{this.chops.set(k,n);this.fx(x,y,'Chop',0)}
   this.send(p.id,{it:out.map(SC.pack),xp:[['crafting',1]]});return}
  case 'gamestart':{const e=this.enc.get(a[2]|0);if(e&&e.by===p.id&&!e.res){e.game=1;e.t=this.time}return}
  case 'tunnel':{const x=a[2]|0,y=a[3]|0;if(!this.near(p,x,y,1)||(p.sk[3]|0)<10)return;const t=this.w.tile(x,y);if(t!==SC.TK.ROCK&&t!==SC.TK.LOWROCK&&!(t===SC.TK.SP&&this.w.solid(x,y)&&!this.w.poi(x,y))){this.msg(p.id,'Only rock gives way to your tunnelling.');return}
   this.w.setDelta(x+','+y,'r');this.fx(x,y,'Crack!',3);const R=this.R;if(R()<.4)this.send(p.id,{it:[SC.pack(SC.mkItem(SC.speciesRoll(R,this.w.biome(x,y),'mineral'),{q:Math.floor(R()*100)}))],xp:[['study',3]]});else this.send(p.id,{xp:[['study',3]]});return}
  case 'pitch':{const x=a[2]|0,y=a[3]|0,size=SC.clamp(a[4]|0,3,13)|1,hue=(a[5]|0)%360,light=SC.clamp(a[6]|0,0,100),cid=String(a[7]||'').slice(0,16),name=String(a[8]||'').replace(/\|/g,'').slice(0,16);const hh=(size-1)/2;
   if(!cid)return;for(let j=-hh;j<=hh;j++)for(let i=-hh;i<=hh;i++){const X=x+i,Y=y+j;const why=SC.tentBlock(this.w,X,Y,cid,(a,b)=>this.monAt(a,b));if(why){this.msg(p.id,`Can't pitch your tent there: ${why} is in the way.`);return}}
   for(const t of [...this.w.tents.values()])if(t.cid===cid){this.w.setDelta(t.key,'-');(this.dels=this.dels||[]).push(t.key)}
   this.w.setDelta(x+','+y,['T',size,hue,light,cid,name].join('|'));this.send(p.id,{msg:'Tent pitched.',tent:[x,y]});return}
  case 'pack':{const k=(a[2]|0)+','+(a[3]|0);const t=this.w.tents.get(k);if(!t||t.cid!==String(a[4]))return;this.w.setDelta(k,'-');(this.dels=this.dels||[]).push(k);this.send(p.id,{msg:'Tent packed away.'});return}
  case 'tset':{const k=(a[2]|0)+','+(a[3]|0);const t=this.w.tents.get(k);if(!t||t.cid!==String(a[4]))return;this.w.setDelta(k,['T',SC.clamp(a[7]|0,3,13)|1,(a[5]|0)%360,SC.clamp(a[6]|0,0,100),t.cid,t.name].join('|'));return}
  case 'bamf':{const tx=a[2]|0,ty=a[3]|0;const ids=Array.isArray(a[4])?a[4]:[];let n=0;
   for(const id of ids){const o=this.players.get(id);if(!o||o.id===p.id)continue;if(Math.max(Math.abs(o.x-p.x),Math.abs(o.y-p.y))<=1){n++;this.send(o.id,{tp:[tx+((n%3)-1),ty+(n>2?1:0)],msg:`${p.name} bamfed you along!`})}}
   return}
  }
 }
 // ---------- monsters ----------
 monAt(x,y,not){for(const m of this.mons.values()){if(m===not)continue;if(m.x===x&&m.y===y)return m;if(m.big&&SC.covers(m,x,y,m.x,m.y))return m}return null}
 // ---------- world-edit and dev commands (the host's own player, or anyone while the host allows it) ----------
 edit(k,v){if(v==='-')this.w.setDelta(k,'-');else this.w.setDelta(k,v);(this.recentDl=this.recentDl||[]).push([k,this.time]);if(this.recentDl.length>600)this.recentDl.splice(0,this.recentDl.length-600);if(v==='-'){(this.dels=this.dels||[]).push(k)}}
 dev(p,a){const isHost=SC.G&&p.id===SC.G.myId;if(!isHost&&!this.rules.devAll){this.msg(p.id,'The host has not allowed world-edit and dev commands for guests.');return}
  const op=String(a[0]||''),num=i=>+a[i]||0;const nearM=(x,y,r)=>[...this.mons.values()].filter(m=>!m.owner&&Math.abs(m.x-x)<=r&&Math.abs(m.y-y)<=r);
  switch(op){
  case 'tiles':{const list=Array.isArray(a[1])?a[1].slice(0,900):[];for(const c of list){if(!Array.isArray(c))continue;const x=c[0]|0,y=c[1]|0,v=String(c[2]);if(!/^(-|r|d|k\d{1,2})$/.test(v))continue;const k=x+','+y;const cur=this.w.deltas.get(k);if(cur&&!/^(r|d|k\d+)$/.test(cur))continue;this.edit(k,v)}return}
  case 'spawn':{const def=num(1),n=SC.clamp(num(2)||1,1,30),lvl=SC.clamp(num(3)||SC.levelAt(p.x,p.y),1,SC.MAXLVL);if(!SC.monDef(def))return;let made=0;
   for(let r=1;r<8&&made<n;r++)for(let j=-r;j<=r&&made<n;j++)for(let i=-r;i<=r&&made<n;i++){const x=p.x+i,y=p.y+j;if(Math.max(Math.abs(i),Math.abs(j))!==r||this.w.solid(x,y)||this.monAt(x,y))continue;this.spawnMon(def,x,y,lvl,null,null).enc=1;made++}   // console spawns ignore safe ground, for testing
   this.msg(p.id,`Spawned ${made} × ${SC.monName(SC.monDef(def),lvl)} (level ${lvl}).`);return}
  case 'killall':{const r=SC.clamp(num(1)||20,1,80);let n=0;for(const m of nearM(p.x,p.y,r)){this.mons.delete(m.id);this.fx(m.x,m.y,'✝',1);n++}this.msg(p.id,`Removed ${n} creature${n===1?'':'s'}.`);return}
  case 'mon':{const m=this.mons.get(num(1));if(!m){this.msg(p.id,'That creature is gone.');return}const what=String(a[2]),D=m.custom||SC.monDef(m.def)||{};
   if(what==='kill'){m.hp=0;this.kill(m,p)}else if(what==='remove'){this.mons.delete(m.id)}else if(what==='heal'){m.hp=m.mhp}
   else if(what==='health'){m.hp=SC.clamp(num(3),1,1e9);m.mhp=Math.max(m.mhp,m.hp)}
   else if(what==='level'){const L=SC.clamp(num(3),1,SC.MAXLVL);m.lvl=L;m.mhp=Math.round(D.hp*(1+L*.32));m.hp=m.mhp;m.atk=Math.round(D.atk*(1+L*.24))}
   else if(what==='tame'&&!m.owner){this.mons.delete(m.id);this.send(p.id,{pet:{def:m.def,lvl:m.lvl,n:D.n,custom:m.custom?{n:m.custom.n,s:m.custom.s,c:m.custom.c}:null},msg:`${D.n} is yours.`})}
   return}
  case 'poi':{const x=num(1),y=num(2);const po=this.w.poi(x,y);if(!po){this.msg(p.id,'Nothing there to remove.');return}const code={col:'t',ore:'m',npc:'n',dig:'d'}[po.k];if(!code||(po.k==='npc'&&po.t==='str')){this.msg(p.id,`Can't remove that (${po.k}).`);return}this.edit(po.key,code);this.msg(p.id,'Removed.');return}
  case 'tod':{const f=((num(1)%1)+1)%1;const T=this.time/1000;const DL=SC.T?SC.T('day.len'):720;const ph=((T/DL)+.32)%1;let dPh=(f-ph+1)%1;this.time+=dPh*DL*1000;this.msg(p.id,`Time moves forward to ${(f*24).toFixed(1).replace('.0','')}h of the day cycle.`);return}
  case 'skip':{const ms=SC.clamp(num(1),0,86400000);this.time+=ms;this.msg(p.id,`Skipped ${Math.round(ms/1000)} s.`);return}
  case 'rule':{if(!isHost)return;if(a[1]==='devAll')this.rules.devAll=!!a[2];this.msg(p.id,`Guests ${this.rules.devAll?'may':'may not'} use world-edit and dev commands.`);return}
  }}
 kill(m,p){this.mons.delete(m.id);if(m.spawn)this.killed.set(m.spawn,this.time);const R=this.R;const lvl=m.lvl;
  const gold=Math.floor((lvl*2+R()*lvl*3)*(m.big?4:1));const it=[];const bi=this.w.biome(m.x,m.y);
  if(R()<.4+(p.sk[2]>=4?p.sk[2]*.02:0))it.push(SC.mkItem(SC.speciesRoll(R,bi,'fauna'),{q:Math.floor(R()*100),r:SC.rollRarity(R,SC.lootDist(m.x,m.y),0)}));
  {const D=m.custom||SC.monDef(m.def)||{};const tr=SC.tierAt(m.x,m.y,R);if(['quad','bunyip','yeti','ape','pangolin','wolper','kappa'].includes(D.s)&&R()<.65){const hd=SC.mkItem('mat.hide',{q:Math.floor(R()*100),tr});hd.k=1+(R()<.35?1:0);it.push(hd)}
   if(['quad','bunyip','yeti','ape','pangolin','wolper','kappa','bird','serpent','lizard','lakeserp'].includes(D.s)){if(R()<.6)it.push(SC.mkItem('misc.meat',{k:1+(R()<.3?1:0)}));if(R()<.25)it.push(SC.mkItem('liq.blood',{q:Math.floor(R()*100),tr}))}}
  if(R()<.12||m.def>=1000)it.push(...SC.loot(R,m.x,m.y,bi,1,m.def>=1000?2:0));
  if(m.big){const tr=SC.tierAt(m.x,m.y,R);it.push(...SC.loot(R,m.x,m.y,bi,2,2.5));it.push(SC.mkItem('liq.blood',{q:Math.floor(R()*100),tr}));const hd=SC.mkItem('mat.hide',{q:Math.floor(R()*100),tr,r:3});hd.k=3;it.push(hd)}
  if(m.def>=1000&&R()<.6)it.push(SC.mkItem('rare.'+(m.def-1000-9),{q:Math.floor(R()*100)}));
  if(R()<.03){const D=m.custom||SC.monDef(m.def);const sc=SC.mkItem('misc.scroll');sc.t=SC.signText(SC.writeLore(R,{kind:'bestiary',realm:SC.BIOMES[bi].name,by:SC.pname(R),creature:D.n,lvl:m.lvl}),'a dead traveller');it.push(sc)}
  this.send(p.id,{gold,it:it.map(SC.pack),xp:[['hunter',4+lvl*2]]});this.fx(m.x,m.y,`+${gold} silver`,3)}
 spawnMon(def,x,y,lvl,spawn,custom){const D=custom||SC.monDef(def);const mhp=Math.round(D.hp*(1+lvl*.32));
  const m={id:this.monId++,def,x,y,hx:x,hy:y,hp:mhp,mhp,atk:Math.round(D.atk*(1+lvl*.24)),lvl,spd:D.spd,cd:this.R()*800,acd:0,spawn,custom,hit:0};if(!custom&&(D.size|0)>1)m.big=1;this.mons.set(m.id,m);return m}
 // ---- safe ground around people and creatures you can talk to (0.11.8): aggressive creatures keep 10 m (tiles) away ----
 npcsIn(cx,cy){const k=cx+':'+cy;const c=this._npcC||(this._npcC=new Map());let l=c.get(k);if(!l){if(c.size>4000)c.clear();l=this.w.chunk(cx,cy).pois.filter(p=>p.k==='npc');c.set(k,l)}return l}
 // distance² to the nearest NPC or encounter creature still standing within the safe radius, or Infinity
 safeD2(x,y){const r=SC.SAFE_R;let best=Infinity;for(let cy=SC.cof(y-r);cy<=SC.cof(y+r);cy++)for(let cx=SC.cof(x-r);cx<=SC.cof(x+r);cx++)for(const p of this.npcsIn(cx,cy)){
  const d2=(p.x-x)*(p.x-x)+(p.y-y)*(p.y-y);if(d2<r*r&&d2<best&&this.w.poi(p.x,p.y))best=d2}return best}
 inSafe(x,y){return this.safeD2(x,y)<Infinity}
 keepsAway(m){return !m.owner&&!m.enc&&!SC.isNisse(m.def)}
 blockedFor(m,x,y){if(m.big){const D=SC.monDef(m.def)||{};const n=D.size||2;   // a dragon: 2×2, flying (the fly command's rules: rock, water and walls don't stop it)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const tx=x+i,ty=y+j;if(!D.fly&&this.w.solid(tx,ty))return true;if(SC.inTrunk(tx,ty,2))return true;if(this.monAt(tx,ty,m))return true;for(const p of this.players.values())if(p.x===tx&&p.y===ty)return true}
   if(this.keepsAway(m)){const d=this.safeD2(x,y);if(d<Infinity&&d<=this.safeD2(m.x,m.y))return true}return false}
  if(this.w.solid(x,y))return true;if(this.keepsAway(m)){const d=this.safeD2(x,y);if(d<Infinity&&d<=this.safeD2(m.x,m.y))return true}if(SC.inTrunk(x,y,2))return true;if(this.monAt(x,y))return true;for(const p of this.players.values())if(p.x===x&&p.y===y)return true;return false}
 activeChunks(){const set=new Set();for(const p of this.players.values()){const cx=SC.cof(p.x),cy=SC.cof(p.y);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)set.add((cx+i)+':'+(cy+j))}return set}
 step(dt){this.time+=dt;const now=this.time;
  // spawn / despawn
  if(!this._spt||now-this._spt>500){this._spt=now;const act=this.activeChunks();
   for(const k of act){const [cx,cy]=k.split(':').map(Number);const c=this.w.chunk(cx,cy);
    for(const s of c.spawns){if(this.spawned.has(s.key))continue;const kt=this.killed.get(s.key);if(kt!==undefined&&now-kt<90000)continue;
     if([...this.players.values()].some(p=>Math.max(Math.abs(p.x-s.x),Math.abs(p.y-s.y))<6))continue;
     if(!SC.isNisse(s.mon)&&this.inSafe(s.x,s.y))continue;
     const dg=SC.dragonRoll?SC.dragonRoll(this.w.seed,s.key,s.x,s.y,this.w.biome(s.x,s.y)):-1;
     const m=this.spawnMon(dg>=0?dg:s.mon,s.x,s.y,SC.levelAt(s.x,s.y)+(dg>=0?3:0),s.key);this.spawned.set(s.key,m.id)}}
   for(const m of [...this.mons.values()]){if(m.owner)continue;const k=SC.cof(m.hx)+':'+SC.cof(m.hy);if(!act.has(k)){this.mons.delete(m.id);if(m.spawn)this.spawned.delete(m.spawn)}}
   for(const [k,id] of this.spawned)if(!this.mons.has(id)){this.spawned.delete(k)}
   // hostile NPCs confront nearby players
   for(const p of this.players.values()){if(p.dead||[...this.enc.values()].some(e=>e.by===p.id&&!e.res))continue;
    for(const po of this.w.nearbyPois(p.x,p.y,2))if(po.k==='npc'&&po.disp==='hostile'&&!this.w.deltas.get(po.key)&&![...this.enc.values()].some(e=>e.key===po.key)&&(this.fled||new Map()).get(po.key+'|'+p.id)!==this.encSlot()){this._confront=1;try{this.startEnc(p,po)}finally{this._confront=0}break}}
   // chest viewers walk away
   for(const [k,c] of this.chests){if(!c.viewers||!c.viewers.size)continue;if(k.startsWith('tent:')){const cid=k.slice(5,k.indexOf('@'));const t=this.tentOf(cid);for(const id of [...c.viewers]){const p=this.players.get(id);if(!p||!t||p.inTentKey!==t.key)c.viewers.delete(id)}continue}
    if(c.box){const bm=this.mons.get(c.box);for(const id of [...c.viewers]){const p=this.players.get(id);if(!p||!bm||!this.near(p,bm.x,bm.y,3))c.viewers.delete(id)}continue}
    const [x,y]=k.split(',').map(Number);for(const id of [...c.viewers]){const p=this.players.get(id);if(!p||!this.near(p,x,y,3))c.viewers.delete(id)}}
  }
  // monster AI
  for(const m of [...this.mons.values()]){if(m.bleed&&this.time>=m.bleed.next){if(this.time>m.bleed.until)m.bleed=null;else{m.bleed.next+=1000;const d=Math.max(1,Math.round(m.bleed.dps));m.hp-=d;this.fx(m.x,m.y,String(d),0);if(m.hp<=0){const k=this.players.get(m.bleed.by)||[...this.players.values()][0];if(k){this.kill(m,k);continue}}}}}
  for(const m of this.mons.values()){m.cd-=dt;m.acd-=dt;
   if(m.owner){/* 0.21.8: Diseased spreads to a companion near its sick owner: max Health -15% while it lasts */
    const ow=this.players.get(m.owner);if(ow&&ow.dz&&!(m.dz>this.time)&&Math.abs(ow.x-m.x)+Math.abs(ow.y-m.y)<=3&&this.time>=(m.dzc||0)){m.dzc=this.time+1000;if(this.R()<.1){m.dz=this.time+60000;this.fx(m.x,m.y,'diseased',1);this.msg(ow.id,(m.pname||'Your companion')+' caught your sickness.')}}
    if(m.dz>this.time&&m.hp>Math.floor(m.mhp*.85))m.hp=Math.floor(m.mhp*.85);this.petStep(m);continue}
   const ail=m.ail&&m.ail.until>this.time?SC.AILMENTS[m.ail.k]:null;if(m.ail&&!ail)m.ail=null;
   if(ail&&ail.root)continue;   /* Stunned or Petrified: no moving, no attacking */
   /* v0.21.15 (decided 9 Dec 2026): affinity is a meter that fades slowly after the last feed, instead of resetting */
   if(m.tame&&this.time-m.tame.t>SC.T('aff.hold')*1000){m.tame.n-=SC.T('aff.fade')*dt/60000;if(m.tame.n<=0)m.tame=null}
   let tgt=null,bd=99;const passive=SC.isNisse(m.def);for(const p of this.players.values()){if(passive||p.dead||p.stealth||p.inTent||(p.bl&&m.lvl<=p.bl-5)||(m.calm&&m.calm[p.id]>this.time))continue;const d=m.big?SC.footDist(m.x,m.y,2,p.x,p.y):Math.abs(p.x-m.x)+Math.abs(p.y-m.y);if(p.stance&&m.aggro!==p.id&&d*(1<<p.stance)>6)continue;   /* 0.21.26: crouched and prone players are noticed from half and a quarter as far */if(d<bd){bd=d;tgt=p}}
   // 0.15: a creature next to a fighting companion may turn on it instead
   let petT=null;if(!passive&&bd>1)for(const q of this.mons.values()){if(!q.owner||q.faint||SC.isNisse(q.def)||(q.box&&q.cmd==='root'))continue;if(Math.abs(q.x-m.x)+Math.abs(q.y-m.y)===1){petT=q;break}}
   const onSafe=this.keepsAway(m)&&!passive&&this.inSafe(m.x,m.y);
   if(petT&&!onSafe){if(m.acd<=0){m.acd=1100;const ow=this.players.get(petT.owner);const arm=ow&&Math.hypot(ow.x-petT.x,ow.y-petT.y)<=30?(ow.br|0):0;const dmg=Math.max(1,m.atk-Math.floor(arm/2)+Math.floor(this.R()*3)-1);petT.hp-=dmg;this.fx(petT.x,petT.y,String(dmg),1);
     if(petT.hp<=0){petT.hp=0;petT.faint=this.time+30000;this.fx(petT.x,petT.y,'faints',1);if(petT.box)this.boxSpill(petT);if(ow)this.msg(ow.id,`${petT.pname||'Your companion'} faints! Stand by it and press Space to tend it, or it gets up after a rest.`)}}continue}
   if(onSafe){if(m.cd>0)continue;m.cd=m.spd;const d0=this.safeD2(m.x,m.y);let bx=0,by=0,bdd=d0;for(let d=0;d<4;d++){const a=SC.DX[d],b=SC.DY[d];if(this.w.solid(m.x+a,m.y+b)||this.monAt(m.x+a,m.y+b))continue;const dd=this.safeD2(m.x+a,m.y+b);if(dd>bdd){bdd=dd;bx=a;by=b}}m.x+=bx;m.y+=by;if(bdd===Infinity){m.hx=m.x;m.hy=m.y}continue}
   if(tgt&&bd===1&&ail&&ail.weak){/* Afraid: it backs off instead of biting */if(m.cd>0)continue;m.cd=m.spd;const bx=Math.sign(m.x-tgt.x),by=Math.sign(m.y-tgt.y);if(!this.blockedFor(m,m.x+bx,m.y))m.x+=bx;else if(!this.blockedFor(m,m.x,m.y+by))m.y+=by;continue}
   // 0.30.18 (Ash v0.29.0 rules): every blow has a wind-up and a ground marker on the tile it will land on; step off it in time and it misses
   if(m.wu){if(this.time<m.wu)continue;const wt=this.players.get(m.wt);m.wu=0;if(!wt||wt.x!==m.wx||wt.y!==m.wy){this.fx(m.wx,m.wy,'dodged',0);m.acd=Math.max(m.acd,500);continue}}
   else if(tgt&&bd===1&&m.acd<=0&&SC.T('combat.windup')>0){const wu=SC.T('combat.windup')*(m.big?1.4:1);m.wu=this.time+wu;m.wt=tgt.id;m.wx=tgt.x;m.wy=tgt.y;m.wl=wu;continue}
   if(tgt&&bd===1){if(m.acd<=0){m.acd=1100;if(ail&&ail.miss&&this.R()<ail.miss){this.fx(m.x,m.y,'miss',0);continue}const dmg=Math.max(1,m.atk-Math.floor(tgt.arm/2)+Math.floor(this.R()*3)-1);this.send(tgt.id,{hp:-dmg,from:m.id});for(const e of this.enc.values())if(e.bind&&e.by===tgt.id&&!e.res&&!m.enc){e.bind=0;this.msg(tgt.id,'Something else hurts you, and the hold breaks.')}this.fx(tgt.x,tgt.y,String(dmg),1);if(tgt.th){m.hp-=tgt.th;this.fx(m.x,m.y,String(tgt.th),0);if(m.hp<=0){this.kill(m,tgt);continue}}}continue}
   if(m.cd>0)continue;m.cd=m.spd*(0.8+this.R()*0.4)/(ail&&ail.slow?1-ail.slow:1);if(m.tame&&this.time-m.tame.t<10000)continue;let mx=0,my=0;
   if(tgt&&bd<=6){m.alert=this.time;const ax=tgt.x-m.x,ay=tgt.y-m.y;const o=Math.abs(ax)>Math.abs(ay)?[[Math.sign(ax),0],[0,Math.sign(ay)]]:[[0,Math.sign(ay)],[Math.sign(ax),0]];
    for(const [a,b] of o)if((a||b)&&!this.blockedFor(m,m.x+a,m.y+b)){mx=a;my=b;break}}
   else if(this.R()<.5){const d=(this.R()*4)|0,a=SC.DX[d],b=SC.DY[d];if(Math.abs(m.x+a-m.hx)<=7&&Math.abs(m.y+b-m.hy)<=7&&!this.blockedFor(m,m.x+a,m.y+b)){mx=a;my=b}}
   m.x+=mx;m.y+=my}
  // encounters expire
  for(const [k,e] of this.enc){if(!e.res&&!e.game){const p=this.players.get(e.by);
    if(!p||p.dead){this.enc.delete(k);continue}   // becoming a Shadow (or leaving) ends it
    if(!e.bind&&Math.hypot(p.x-e.x,p.y-e.y)>20){e.res=`You walk away from ${e.title}. (Noted as fled; they won't meet you again this half-hour.)`;e.ok=-1;e.rt=now;e.picked='';this.fled.set(e.key+'|'+p.id,this.encSlot());continue}}
   if(e.res&&now-e.rt>9000)this.enc.delete(k);else if(!e.res&&now-e.t>(e.game?1800000:90000))this.enc.delete(k)}
  this.ev=this.ev.filter(e=>now-e[3]<4000);
  if(this.fxl)this.fxl=this.fxl.filter(f=>now-f[4]<1200);
 }
 petStep(m){const o=this.players.get(m.owner);if(!o){this.mons.delete(m.id);return}m.hx=m.x;m.hy=m.y;const R=this.R;if(SC.isNisse(m.def))return this.nisseStep(m,o);
  if(m.box){const c=this.chests.get('pet:'+m.id);const f=c?c.items.filter(Boolean).length/c.items.length:0;m.spd=Math.round(m.baseSpd*(1+SC.T('box.slow')*f));if(!['follow','stay','root'].includes(m.cmd))m.cmd='follow'}
  // 0.15: a companion that falls faints instead of dying, and gets up after a rest (or when you tend it)
  if(m.faint){if(this.time<m.faint)return;m.faint=0;m.hp=Math.max(1,Math.round(m.mhp*.4));this.fx(m.x,m.y,'up',2);this.msg(o.id,`${m.pname||'Your companion'} gets back up.`)}
  const cmd=m.cmd||'follow';const near30=Math.hypot(o.x-m.x,o.y-m.y)<=30;
  /* 0.21.26: a rooted Rootchest stays where it is, hidden from creatures */if(cmd==='root')return;
  const dO=Math.max(Math.abs(o.x-m.x),Math.abs(o.y-m.y));if(cmd!=='stay'&&(dO>14||o.inTent)){if(!o.inTent){for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){if(!this.w.solid(o.x+dx,o.y+dy)&&!this.monAt(o.x+dx,o.y+dy)){m.x=o.x+dx;m.y=o.y+dy;break}}}return}
  // follow: fights anything within 6 of you; guard: only what comes within 2 of you; stay: holds its spot and fights only what's next to it
  const reachO=cmd==='guard'?2:6;let tgt=null,bd=99;for(const e of this.mons.values()){if(e.owner)continue;const d=Math.abs(e.x-m.x)+Math.abs(e.y-m.y);if(cmd==='stay'?d===1:(d<bd&&Math.max(Math.abs(e.x-o.x),Math.abs(e.y-o.y))<=reachO)){if(d<bd){bd=d;tgt=e}}}
  if(m.box){tgt=null;bd=99}   // 0.21.26: a Rootchest never runs after creatures
  if(tgt&&bd===1){if(m.acd<=0){m.acd=1000;const dmg=Math.max(1,Math.round((m.atk+(near30?o.ba|0:0))*(0.85+R()*.3)));tgt.hp-=dmg;tgt.hit=this.time;this.fx(tgt.x,tgt.y,String(dmg),0);if(tgt.hp<=0)this.kill(tgt,o)}return}
  if(cmd==='stay'){if(m.home&&(m.x!==m.home[0]||m.y!==m.home[1])&&!tgt)return this.petWalk(m,m.home[0],m.home[1],o);return}
  if(m.cd>0)return;m.cd=m.spd;const goal=tgt?[tgt.x,tgt.y]:dO>(cmd==='guard'?1:2)?[o.x,o.y]:null;if(!goal)return;const ax=goal[0]-m.x,ay=goal[1]-m.y;
  const opts=Math.abs(ax)>Math.abs(ay)?[[Math.sign(ax),0],[0,Math.sign(ay)]]:[[0,Math.sign(ay)],[Math.sign(ax),0]];
  for(const [a,b] of opts)if((a||b)&&!this.petSolid(m.x+a,m.y+b)&&!this.monAt(m.x+a,m.y+b)&&!(o.x===m.x+a&&o.y===m.y+b)){m.x+=a;m.y+=b;this.petSlow(m);break}}
 // chopping yields (Ash, 19 Nov): a log every time, bark about half the time, twigs about a tenth; Heartsap from trees beside a Branch
 chopYield(x,y,R){const tr=SC.tierAt(x,y,R),q=()=>Math.floor(R()*100);const out=[SC.mkItem('mat.wood',{q:q(),tr})];if(R()<.5)out.push(SC.mkItem('mat.bark',{q:q(),tr}));if(R()<.1)out.push(SC.mkItem('mat.twig',{q:q(),tr,k:1+(R()<.5?1:0)}));
  let br=false;for(let j=-2;j<=2&&!br;j++)for(let i=-2;i<=2;i++)if(this.w.tile(x+i,y+j)===SC.TK.PATH){br=true;break}if(br&&R()<.3)out.push(SC.mkItem('mat.heartsap',{q:q(),tr}));return out}
 // ---------- Nisse: seek a gatherable, spend 5 s collecting, bring it back ----------
 // state: idle → seek (walk to a tree or a plant near you) → work (30 s) → back (carry it to you) → idle
 nisseStep(m,o){const W=this.w,now=this.time;m.ns=m.ns||{st:'idle',skip:new Map()};const N=m.ns;
  const dO=Math.max(Math.abs(o.x-m.x),Math.abs(o.y-m.y));
  if(dO>20||o.inTent){if(!o.inTent){for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]])if(!W.solid(o.x+dx,o.y+dy)&&!this.monAt(o.x+dx,o.y+dy)){m.x=o.x+dx;m.y=o.y+dy;break}}if(N.st!=='back'){N.st='idle';N.tgt=null}return}
  const claimed=k=>{for(const e of this.mons.values())if(e!==m&&e.ns&&e.ns.tgt&&e.ns.tgt.key===k)return true;return false};
  const valid=t=>{if(t.k==='tree')return W.tile(t.x,t.y)===SC.TK.TREE;if(t.k==='ore')return false;const po=W.poi(t.x,t.y);return !!(po&&po.k===t.k)};
  if(N.st==='idle'){if(dO>2)return this.petWalk(m,o.x,o.y,o);if(!N.next||now>=N.next){N.next=now+1500;const t=this.nisseFind(m,o,claimed);if(t){N.tgt=t;N.st='seek';N.since=now;this.fx(m.x,m.y,'!',2)}}return}
  if(N.st==='seek'){const t=N.tgt;if(!t||!valid(t)){N.st='idle';N.tgt=null;return}
   if(Math.max(Math.abs(t.x-m.x),Math.abs(t.y-m.y))<=1){N.st='work';N.until=now+SC.NISSE_GATHER;this.fx(m.x,m.y,'…',2);return}
   if(now-N.since>12000){N.skip.set(t.key,now+60000);N.st='idle';N.tgt=null;return}       // can't reach it: try something else
   return this.petWalk(m,t.x,t.y,o)}
  if(N.st==='work'){const t=N.tgt;if(!t||!valid(t)){N.st='idle';N.tgt=null;return}if(now<N.until)return;
   N.load=this.nisseHarvest(t,m);N.st='back';N.tgt=null;return}
  if(N.st==='back'){if(dO<=1){if(N.load&&N.load.length){const names=N.load.map(it=>SC.stats(it).name+(it.k>1?' ×'+it.k:'')).join(', ');
     this.send(o.id,{nis:1,it:N.load.map(SC.pack),xp:[['botanist',1]],msg:`${m.pname||'Your Nisse'} brings you ${names}.`});this.fx(m.x,m.y,'♦',3)}N.load=null;N.st='idle';N.next=now+800;return}
   return this.petWalk(m,o.x,o.y,o)}}
 nisseFind(m,o,claimed){const W=this.w,N=m.ns,r=SC.NISSE_RANGE,now=this.time;let best=null,bd=1e9;
  const ok=k=>!(N.skip.get(k)>now)&&!claimed(k);
  for(const po of W.nearbyPois(o.x,o.y,r)){if(po.k!=='col'||SC.ITEMS[po.id].cat!=='flora'||!ok(po.key))continue;const d=Math.abs(po.x-m.x)+Math.abs(po.y-m.y);if(d<bd){bd=d;best={k:po.k,x:po.x,y:po.y,key:po.key}}}
  if(!best||bd>6)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=o.x+i,y=o.y+j;if(W.tile(x,y)!==SC.TK.TREE)continue;const k=x+','+y;if(!ok(k))continue;const d=Math.abs(x-m.x)+Math.abs(y-m.y)+3;if(d<bd){bd=d;best={k:'tree',x,y,key:k}}}
  return best}
 nisseHarvest(t,m){const W=this.w,R=this.R,q=()=>Math.floor(R()*100);
  if(t.k==='tree')return this.chopYield(t.x,t.y,R);
  const po=W.poi(t.x,t.y);if(!po)return [];
  if(po.k==='col'&&po.id==='mat.seamglow'){W.setDelta(po.key,'t');return [SC.mkItem('mat.seamglow',{q:q(),k:1}),SC.mkItem('mat.heartsap',{q:q(),k:1+(R()<.3?1:0)})]}   /* 0.21.9 seam flora */
  if(po.k==='col'){W.setDelta(po.key,'t');const B=SC.ITEMS[po.id];const it=SC.mkItem(po.id,{r:Math.min(6,Math.max(B.rar|0,SC.rollRarity(R,SC.lootDist(t.x,t.y),0))),q:q(),tr:SC.tierAt(t.x,t.y,R)});const out=[it];if(B.cat==='flora'&&R()<.4)out.push(SC.mkItem('mat.fibre',{q:q(),tr:it.tr}));return out}
  return []}
 // 0.21.24: companions and Nisse go wherever you can: through trees, water and the Mist (big rocks block, as for you, since 0.21.27)
 petSolid(x,y){const W=this.w,TK=SC.TK;if(W.tents.size){const tt=W.tentAt(x,y);if(tt)return !(x===tt.x&&y===tt.y+(tt.size-1)/2)}const p=W.poi(x,y);if(p&&p.solid)return true;const t=W.tile(x,y);
  if(t===TK.TRUNK||t===TK.VOID||t===TK.LOWROCK||t===TK.ROCK)return true;if(t===TK.SP){const B=SC.BIOMES[W.biome(x,y)];return !!B.spSolid&&B.special!=='bigfern'}return false}
 petSlow(m){const t=this.w.tile(m.x,m.y),TK=SC.TK;if(t===TK.TREE||t===TK.MIST||t===TK.WATER||t===TK.DEEP)m.cd+=m.spd}
 petWalk(m,gx,gy,o){if(m.cd>0)return;m.cd=m.spd;const ax=gx-m.x,ay=gy-m.y;if(!ax&&!ay)return;
  const sx=Math.sign(ax),sy=Math.sign(ay);const opts=Math.abs(ax)>Math.abs(ay)?[[sx,0],[0,sy],[0,sy||1],[0,-(sy||1)]]:[[0,sy],[sx,0],[sx||1,0],[-(sx||1),0]];
  for(const [a,b] of opts)if((a||b)&&!(gx===m.x+a&&gy===m.y+b&&this.w.solid(gx,gy))&&!this.petSolid(m.x+a,m.y+b)&&!this.monAt(m.x+a,m.y+b)&&!(o.x===m.x+a&&o.y===m.y+b)){m.x+=a;m.y+=b;this.petSlow(m);return}}
 fx(x,y,text,c){(this.fxl||(this.fxl=[])).push([this.evId++,x,y,text,this.time,c])}
 // ---------- encounters ----------
 traitsOf(po){const t={};if(!po.desc)return t;for(const di of po.desc)for(const tr of SC.DESCRIPTORS[di].t)t[tr]=(t[tr]||0)+1;return t}
 skillFor(r,po){return r.sk||null}
 chance(r,po,p,tr){let c=r.b;for(const k in r.aff)if(tr[k])c+=r.aff[k]*tr[k];const sk=this.skillFor(r,po);const lv=sk?SC.skLv(p.sk[SC.SKI[sk]]|0):0;c+=lv*SC.SKBONUS;
  c-=Math.max(0,po.lvl-1)*.012;c+=p.sk.reduce((a,b)=>a+SC.skLv(b),0)*.004;if(po.disp==='friendly')c+=.1;if(po.disp==='hostile')c-=.08;
  if(r.k==='duel')c+=SC.clamp((p.atk-po.lvl*4)/60,-.2,.2);if(r.k==='attack')c+=SC.clamp((p.atk-po.lvl*3)/50,-.2,.25);
  return SC.clamp(c,.05,.90)}   // GDD: final chance always 5–90%
 digHint(x,y){for(const q of this.w.nearbyPois(x,y,40))if(q.k==='dig'&&!this.w.deltas.get(q.key))return [q.x,q.y];return null}
 encSlot(){return Math.floor(Date.now()/1800000)}   // the GDD's 30-minute encounter slot
 encR(po,p,k){return SC.rng(SC.hseed(this.w.seed,'enc',po.key,this.encSlot(),k,p.name||p.id))}   // same encounter, response and player → same result
 startEnc(p,po){
  // a grouped ally within 20 m can join an encounter already open at this NPC
  {const o=[...this.enc.values()].find(e=>e.key===po.key&&!e.res&&e.by!==p.id);if(o){const b=this.players.get(o.by);if(b&&Math.hypot(b.x-p.x,b.y-p.y)<=20){o.with=o.with||[];if(!o.with.includes(p.id)){o.with.push(p.id);this.msg(p.id,`You join ${b.name||'your ally'} with ${o.title}. They choose; you share what is learned.`);this.msg(b.id,`${p.name||'An ally'} joins you.`)}}return}}
  if((this.fled||(this.fled=new Map())).get(po.key+'|'+p.id)===this.encSlot())return this.msg(p.id,`${po.name} won't meet you again until this half-hour is out.`);
  // 0.13.1: an unanswered talk with someone else is set aside quietly (not fled), so the new one can open
  for(const [k,e] of this.enc)if(e.by===p.id&&!e.res&&!e.bind&&!e.game&&e.key!==po.key)this.enc.delete(k);
  {const o=[...this.enc.values()].find(e=>e.key===po.key);if(o){if(o.by===p.id&&!o.res)o.t=this.time;return}}
  if([...this.enc.values()].some(e=>e.by===p.id&&!e.res))return;if(this.w.deltas.get(po.key)==='n')return this.msg(p.id,`${po.name} has nothing more to say.`);
  const R=this.R,tc=po.t==='cre'?'c':po.t==='str'?'s':'h',tr=this.traitsOf(po);
  const realm=SC.BIOMES[this.w.biome(po.x,po.y)].name;
  const bi=this.w.biome(po.x,po.y);const plant=SC.ITEMS[SC.speciesRoll(R,bi,'flora')].name.toLowerCase(),mineral=SC.ITEMS[SC.speciesRoll(R,bi,'mineral')].name.toLowerCase();
  const fill=s=>s.replace(/\{name\}/g,po.name).replace(/\{realm\}/g,realm).replace(/\{plant\}/g,plant).replace(/\{mineral\}/g,mineral)
   .replace(/\{weapon\}/g,SC.pick(R,['axe','spear','sword','hammer','staff'])).replace(/\{creature\}/g,SC.pick(R,['wolf','bear','troll','stag','lindworm']));
  let text,intent;
  if(po.special==='sapling'){text='The Elder Ashling rustles. Its young bark splits into a face, and green sap glows in the cracks like the Branches far out.';intent='It offers guidance to any who would walk out into the wild realms.'}
  else{text=fill(SC.pick(R,SC.SCEN[po.t]||SC.SCEN.hum));intent=fill(po.t==='str'?SC.pick(R,SC.INTENT.str):SC.pick(R,SC.INTENT[po.disp]))}
  // choose 4 responses
  const pool=SC.RESPONSES.filter(r=>r.f.includes(tc));const chosen=[];const has=k=>chosen.some(c=>c.k===k);
  const safe=pool.filter(r=>r.k==='avoid'||r.k==='flee');if(safe.length)chosen.push(SC.pick(R,safe));
  if(po.disp==='hostile'){const ag=pool.filter(r=>(r.k==='attack'||r.k==='intimidate'||r.k==='duel')&&!has(r.k));if(ag.length)chosen.push(SC.pick(R,ag))}
  const skilled=pool.filter(r=>r.sk&&!has(r.k)).map(r=>({r,lv:p.sk[SC.SKI[this.skillFor(r,po)]]|0})).sort((a,b)=>b.lv-a.lv+(R()-.5)*.8);
  if(skilled.length)chosen.push(skilled[0].r);
  const rest=SC.shuffle(R,pool.filter(r=>!has(r.k))).map(r=>({r,s:Object.keys(r.aff).reduce((a,k)=>a+Math.abs(r.aff[k])*(tr[k]||0),0)+R()*.5})).sort((a,b)=>b.s-a.s);
  for(const x of rest){if(chosen.length>=4)break;if(!has(x.r.k))chosen.push(x.r)}
  const opts=SC.shuffle(R,chosen).slice(0,4).map(r=>{const sk=this.skillFor(r,po);const lv=sk?p.sk[SC.SKI[sk]]|0:0;
   let label=r.l;if(r.k==='bribe')label+=` (${po.lvl*4+5}g)`;if(r.k==='trade')label+=` (${po.lvl*6+10}g)`;if(r.cost==='mp')label+=' (6 MP)';
   return [r.k,label,Math.round(this.chance(r,po,p,tr)*100),sk&&lv>0?`${SC.SKILLS[SC.SKI[sk]].n} ${lv}`:'']});
  // some people offer a table game for a stake (Ash: the games turn up as encounters)
  if(tc==='h'&&!po.special&&R()<.45){const gk=R()<.5?'tablut':'raak';opts.push([gk,`${gk==='tablut'?'Play Tablut':'Play Raakomage'} (stake ${po.lvl*3+5}g)`,-1,''])}
  {const re=SC.condReact&&SC.condReact(p.cn);if(re&&!po.special)intent=intent+' '+re+'.'}
  const e={id:this.encId++,by:p.id,key:po.key,x:po.x,y:po.y,title:po.title||po.name,text,intent,opts,res:'',ok:0,t:this.time,po,bind:po.disp==='hostile'&&!!this._confront,with:[]};
  this.enc.set(e.id,e)}
 choose(p,id,k,res){const e=this.enc.get(id);if(!e||e.by!==p.id||e.res)return;const o=e.opts.find(o=>o[0]===k);if(!o)return;const r=SC.RESPONSES[SC.RESI[k]];const po=e.po;const R=this.encR(po,p,k);
  const g={xp:[]};
  if(r.k==='bribe'||r.k==='trade'){const cost=r.k==='bribe'?po.lvl*4+5:po.lvl*6+10;if(p.gold<cost){e.res='You don\'t have enough silver.';e.ok=-1;e.rt=this.time;return}g.gold=-cost}
  if(r.cost==='mp')g.mp=-6;
  const isGame=!!r.game;res=+res||0;if(isGame&&!e.game)return;
  const win=isGame?res===1:R()*100<o[2];let fx=(win?r.win:r.lose).slice();if(isGame&&res===0)fx=[];const K0=po.kind>=0?SC.NPCKINDS[po.kind]:null;
  if(win&&K0&&K0.wispper)fx.push('wispper');else if(win&&['question','listen','honor','study','comfort','aid','bargain','riddle','inspect','warn','trade'].includes(k)&&R()<.4)fx.push('scroll');const bi=this.w.biome(po.x,po.y);const lvl=po.lvl;const sk=this.skillFor(r,po);
  const lines=[isGame&&res===0?`The game against ${po.name} ends in a draw. You both keep your stakes.`:(SC.OUTCOME[k]||['Done.','Hm.'])[win?0:1].replace(/\{name\}/g,po.name)];
  let hostile=false;
  for(const f of fx){switch(f){
   case 'dmg':g.hp=(g.hp||0)-Math.round(3+lvl*1.5);break;
   case 'fight':hostile=true;break;
   case 'first':g.first=1;break;
   case 'item':(g.it=g.it||[]).push(...SC.loot(R,po.x,po.y,bi,1,0).map(SC.pack));break;
   case 'rareitem':(g.it=g.it||[]).push(...SC.loot(R,po.x,po.y,bi,1,2.5).map(SC.pack));break;
   case 'gold':g.gold=(g.gold||0)+Math.round(lvl*3+R()*lvl*4+5);break;
   case 'loseGold':g.gold=(g.gold||0)-Math.min(p.gold,Math.round(lvl*3+5));break;
   case 'xp':g.xp.push([sk||SC.pick(R,SC.SKILLS).k,10+lvl*2]);break;
   case 'xpany':g.xp.push([SC.pick(R,SC.SKILLS).k,8+lvl*2]);break;
   case 'reveal':{const a=R()*Math.PI*2,d=15+R()*25;g.rv=[Math.round(po.x+Math.cos(a)*d),Math.round(po.y+Math.sin(a)*d),10+Math.min(12,lvl)];lines.push('The surrounding land is revealed on your map.');break}
   case 'heal':g.hp=(g.hp||0)+20;g.mp=(g.mp||0)+10;break;
   case 'buff':g.buff={atk:2+Math.floor(lvl/3),arm:2+Math.floor(lvl/4),dur:120};lines.push('You feel emboldened (+ATK, +ARM for 2 minutes).');break;
   case 'scroll':{const dig=this.digHint(po.x,po.y);const sc=SC.mkItem('misc.scroll');sc.t=SC.signText(SC.writeLore(R,{realm:SC.BIOMES[bi].name,by:po.name,dig,creature:SC.MONSTERS[SC.pick(R,SC.monstersFor(bi).filter(i=>i<1000))||0].n,lvl}),po.name);(g.it=g.it||[]).push(SC.pack(sc));lines.push(`${po.name} presses a folded scroll into your hand.`);break}
   case 'wispper':{const w=SC.mkItem('misc.wispper');w.t=SC.signText(SC.writeWispper(R,{dig:this.digHint(po.x,po.y)}),po.name);(g.it=g.it||[]).push(SC.pack(w));lines.push('The wisp curls into a little glass jar and keeps whispering.');break}
   case 'specimen':{const cat=po.t==='cre'?'fauna':po.t==='str'?'mineral':'flora';(g.it=g.it||[]).push(SC.pack(SC.mkItem(SC.speciesRoll(R,bi,cat),{q:Math.floor(R()*100),r:SC.rollRarity(R,SC.dist(po.x,po.y),1)})));break}
  }}
  if(po.special==='sapling'){hostile=false;delete g.hp;if(win||true){g.xp.push([SC.pick(R,SC.SKILLS).k,6]);lines.push('"Walk outward, little one. The farther you go, the stranger and richer the realms become."')}}
  if(hostile){const tr=this.traitsOf(po);const K=po.kind>=0?SC.NPCKINDS[po.kind]:null;const shape=K?(K.t==='hum'?'hum':K.s||'quad'):'hum';
   if(po.t==='str'){lines.push(`${po.name} shudders, and something answers from within!`);const ms=SC.monstersFor(bi);const m=this.spawnMon(SC.pick(R,ms),po.x+1,po.y,lvl+1,null);m.aggro=p.id;m.enc=1}
   else{const m=this.spawnMon(-1,po.x,po.y,lvl+1,null,{n:po.name,s:shape,c:K?K.c:['#888','#444'],hp:14,atk:5,spd:500});m.enc=1;if(g.first){m.hp=Math.round(m.hp*.65);this.fx(m.x,m.y,'Ambush!',0)}}
   delete g.first}
  else delete g.first;
  if(sk&&!g.xp.some(x=>x[0]===sk))g.xp.push([sk,(win?6:3)+lvl]);   // GDD: a skill used always earns XP
  if(SC.condOutcome&&!po.special&&!isGame){const co=SC.condOutcome(R,k,win,p.cn||[]);if(co.lift)g.lift=co.lift;if(co.give)g.cond=co.give}
  if(!g.xp.length)delete g.xp;
  for(const aid of e.with||[]){const a=this.players.get(aid);if(a&&!a.dead&&Math.hypot(a.x-p.x,a.y-p.y)<=20){const share={msg:`${p.name||'Your ally'} chose ${r.l}: ${win?'it went well':'it went badly'}.`};if(g.xp)share.xp=g.xp.map(([s,n])=>[s,Math.ceil(n*.6)]);this.send(aid,share)}}
  if(po.special!=='sapling')this.w.setDelta(po.key,'n');
  e.res=lines.join(' ');e.ok=win?1:-1;e.rt=this.time;e.picked=k;
  this.send(p.id,g)}
 // ---------- what the host broadcasts ----------
 snapshot(){const ps=[...this.players.values()];const near=(x,y,r)=>ps.some(p=>Math.abs(p.x-x)<=r&&Math.abs(p.y-y)<=r);
  const m=[];for(const x of this.mons.values())if(near(x.x,x.y,16)){const a=[x.id,x.def,x.x,x.y,Math.max(0,x.hp),x.mhp,x.lvl];if(x.custom||x.owner)a.push(x.custom?x.custom.n:0,x.custom?x.custom.s:0,x.custom?x.custom.c[0]:0,x.custom?x.custom.c[1]:0);if(x.owner)a.push(x.owner,x.pname||'',x.cust||'',x.faint?1:0,x.cmd||'follow');m.push(a)}
  const e=[];for(const x of this.enc.values())e.push([x.id,x.by,x.x,x.y,x.title,x.text,x.intent,x.opts,x.res,x.ok,x.picked||'',[x.po.kind,x.po.t,x.po.disp,x.po.lvl,x.po.desc||[],x.po.special||''],x.bind?1:0,x.with||[]]);
  const c={};for(const [k,ch] of this.chests)if(ch.viewers&&ch.viewers.size&&ch.items)c[k]=ch.items.map(SC.pack);
  // deltas: recent changes first (world edits can touch many tiles), then rotate through the rest so everything reaches everyone
  const dl=[],sent=new Set();if(this.recentDl){this.recentDl=this.recentDl.filter(r=>this.time-r[1]<12000);for(const r of this.recentDl){if(dl.length>=110)break;if(sent.has(r[0]))continue;sent.add(r[0]);const i=r[0].indexOf(',');const x=+r[0].slice(0,i),y=+r[0].slice(i+1);if(near(x,y,48))dl.push([x,y,this.w.deltas.has(r[0])?this.w.deltas.get(r[0]):'-'])}}
  {const all=[...this.w.deltas];const n=all.length;this.dlCur=(this.dlCur||0)%Math.max(1,n);for(let j=0;j<n&&dl.length<150;j++){const [k,v]=all[(this.dlCur+j)%n];if(sent.has(k))continue;const i=k.indexOf(',');const x=+k.slice(0,i),y=+k.slice(i+1);if(near(x,y,40))dl.push([x,y,v])}this.dlCur+=40}
  if(this.dels&&this.dels.length){for(const k of this.dels.slice(-10)){const [x,y]=k.split(',').map(Number);dl.push([x,y,'-'])}if(this.dels.length>10)this.dels=this.dels.slice(-10)}
  const tf={};for(const t of this.w.tents.values())if(near(t.x,t.y,40)){const F=this.tentF.get(t.cid);if(F&&F.size)tf[t.cid]=[...F].map(([k,v])=>k+':'+v)}
  const af=[];for(const x of this.mons.values())if(x.tame&&!x.owner&&near(x.x,x.y,16))af.push([x.id,x.tame.by,Math.round(100*x.tame.n/Math.max(1,x.tame.need||SC.tameNeed(x,x.custom||SC.monDef(x.def)||{},0)))]);
  const wu=[];for(const x of this.mons.values())if(x.wu&&near(x.x,x.y,16))wu.push([x.wx,x.wy,Math.max(0,Math.round(x.wu-this.time)),Math.round(x.wl||600),x.id]);
  return {t:Math.round(this.time),m,e,c,dl,tf,af,wu,ru:this.rules,ev:this.ev.map(v=>[v[0],v[1],v[2]]),fx:(this.fxl||[]).map(f=>[f[0],f[1],f[2],f[3],f[5]])}}
}
SC.Host=Host;
SC.sortItems=function(items,mode){const ord=['weapon','armor','bag','potion','gem','rare','material','ore','ingot','pattern','relic','flora','fauna','mineral','misc'];
 const k=it=>{const B=SC.ITEMS[it.b]||{};const s=SC.stats(it);
  if(mode==='rarity')return [-(it.r|0),ord.indexOf(B.cat),s.name];if(mode==='value')return [-s.val*it.k,s.name];if(mode==='name')return [s.name];
  if(mode==='realm')return [B.bi===undefined?99:B.bi,ord.indexOf(B.cat),s.name];return [ord.indexOf(B.cat),-(it.r|0),s.name]};
 // merge stacks first
 const out=[];for(const it of items){const t=out.find(o=>SC.canStack(o,it)&&o.k<SC.MAXSTACK);if(t){t.k+=it.k;if((it.at||0)>(t.at||0))t.at=it.at}else out.push(SC.clone(it))}
 return out.sort((a,b)=>{const A=k(a),B=k(b);for(let i=0;i<A.length;i++){if(A[i]<B[i])return -1;if(A[i]>B[i])return 1}return 0})};
// fit host presence under the platform's 4 KiB limit
const enc=typeof TextEncoder!=='undefined'?new TextEncoder():null;
SC.bytes=s=>enc?enc.encode(s).length:Buffer.byteLength(s);
SC.fitPresence=function(o,limit){limit=limit||3950;let j=JSON.stringify(o);if(SC.bytes(j)<=limit)return o;o=Object.assign({},o);
 const steps=[()=>{o.dl=o.dl.slice(0,Math.floor(o.dl.length/2))},()=>{o.ms=0},()=>{o.fx=o.fx.slice(-3)},()=>{o.m=o.m.slice(0,Math.floor(o.m.length*.7))},
  ()=>{o.e=o.e.map(e=>{e=e.slice();e[5]=String(e[5]).slice(0,120);e[6]=String(e[6]).slice(0,90);e[8]=String(e[8]).slice(0,160);return e})},
  ()=>{const ks=Object.keys(o.c);if(ks.length>1){const c={};c[ks[0]]=o.c[ks[0]];o.c=c}},()=>{o.dl=[]},()=>{o.m=o.m.slice(0,6)},()=>{o.ev=o.ev.slice(-Math.max(1,Math.floor(o.ev.length/2)))},()=>{o.c={}}];
 for(const s of steps){s();j=JSON.stringify(o);if(SC.bytes(j)<=limit)return o}
 return o};
})();
