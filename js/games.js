// mAsh — pastimes: Tablut and Raakomage (rules from Ash's GDD), with NPC opponents and player-versus-player play
(function(){
'use strict';
const SC=globalThis.SC;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];

// =====================================================================
// Tablut: the 9×9 tafl game Linnaeus recorded in 1732, commonly played rules.
// 16 attackers (1) move first against 8 defenders (2) and the king (3).
// =====================================================================
const T=SC.Tablut={};const THR=40;
T.init=function(){const b=new Int8Array(81);
 for(const [x,y] of [[3,0],[4,0],[5,0],[4,1],[3,8],[4,8],[5,8],[4,7],[0,3],[0,4],[0,5],[1,4],[8,3],[8,4],[8,5],[7,4]])b[y*9+x]=1;
 for(const [x,y] of [[4,2],[4,3],[4,5],[4,6],[2,4],[3,4],[5,4],[6,4]])b[y*9+x]=2;b[THR]=3;
 const s={b,turn:1,win:0,last:null,rep:{},n:0,caps:[0,0,0]};s.rep[T.key(s)]=1;return s};
T.key=s=>s.b.join('')+s.turn;
const own=(v,side)=>side===1?v===1:(v===2||v===3);
// moves are encoded as from*81+to; pieces move like rooks; only the king may stop on the throne (others may pass over it)
T.moves=function(s,side){side=side||s.turn;const b=s.b,out=[];
 for(let i=0;i<81;i++){if(!own(b[i],side))continue;const x=i%9,y=(i/9)|0,king=b[i]===3;
  for(const [dx,dy] of DIRS){let nx=x+dx,ny=y+dy;while(nx>=0&&nx<9&&ny>=0&&ny<9){const j=ny*9+nx;if(b[j])break;if(j!==THR||king)out.push(i*81+j);nx+=dx;ny+=dy}}}
 return out};
T.apply=function(s,mv,fast){const from=(mv/81)|0,to=mv%81;const b=Int8Array.from(s.b);const p=b[from];b[from]=0;b[to]=p;const side=s.turn;
 const tx=to%9,ty=(to/9)|0;const caps=s.caps.slice();
 // the empty throne is hostile to everyone; a square holding the other side's piece is hostile
 const hostile=(j,victim)=>{const v=b[j];if(j===THR&&v===0)return true;return victim===1?(v===2||v===3):v===1};
 for(const [dx,dy] of DIRS){const ax=tx+dx,ay=ty+dy,fx=tx+2*dx,fy=ty+2*dy;if(ax<0||ax>8||ay<0||ay>8||fx<0||fx>8||fy<0||fy>8)continue;
  const a=ay*9+ax,av=b[a];if((side===1&&av===2)||(side===2&&av===1)){if(hostile(fy*9+fx,av)){b[a]=0;caps[side]++}}}
 let win=0;
 if(side===1){const k=b.indexOf(3);if(k>=0){const kx=k%9,ky=(k/9)|0;const nb=DIRS.map(([dx,dy])=>{const x=kx+dx,y=ky+dy;return x<0||x>8||y<0||y>8?-1:y*9+x});
  const adjMoved=nb.includes(to);
  if(adjMoved){
   if(k===THR){if(nb.every(j=>j>=0&&b[j]===1))win=1}                                   // four on the throne
   else if(Math.abs(kx-4)+Math.abs(ky-4)===1){if(nb.every(j=>j>=0&&(b[j]===1||j===THR)))win=1} // three beside it
   else{const ox=kx+(kx-tx),oy=ky+(ky-ty);if(ox>=0&&ox<9&&oy>=0&&oy<9&&b[oy*9+ox]===1)win=1}}}}  // two elsewhere
 else if(p===3&&(tx===0||ty===0||tx===8||ty===8))win=2;                                     // the king reaches an edge
 const ns={b,turn:3-side,win,last:[from,to],rep:s.rep,n:s.n+1,caps};
 if(fast)return ns;
 ns.rep=Object.assign({},s.rep);const key=T.key(ns);ns.rep[key]=(ns.rep[key]||0)+1;
 if(!win){if(ns.rep[key]>=3)ns.win='draw';else if(!T.moves(ns).length)ns.win=side}            // threefold repetition; no legal move loses
 return ns};
function evalT(s){if(s.win===2)return 1e5;if(s.win===1)return -1e5;if(s.win==='draw')return 0;const b=s.b;let A=0,D=0,k=-1;
 for(let i=0;i<81;i++){const v=b[i];if(v===1)A++;else if(v===2)D++;else if(v===3)k=i}
 const kx=k%9,ky=(k/9)|0;let open=0,adj=0;
 for(const [dx,dy] of DIRS){let x=kx+dx,y=ky+dy,clear=true;if(x>=0&&x<9&&y>=0&&y<9&&b[y*9+x]===1)adj++;
  while(x>=0&&x<9&&y>=0&&y<9){if(b[y*9+x]){clear=false;break}x+=dx;y+=dy}if(clear)open++}
 const edge=Math.min(kx,ky,8-kx,8-ky);let sc=D*14-A*10-adj*12+open*30-edge*5;
 if(s.turn===2&&open>=1)sc+=3000;else if(s.turn===1&&open>=2)sc+=1500;return sc}
function nega(s,d,a,bt){if(d===0||s.win)return (s.turn===2?1:-1)*evalT(s);const ms=T.moves(s);if(!ms.length)return -1e5;let best=-1e9;
 for(const mv of ms){const v=-nega(T.apply(s,mv,true),d-1,-bt,-a);if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}return best}
T.ai=function(s,level){const ms=T.moves(s);if(!ms.length)return -1;const depth=level>=2?3:level>=1?2:1;let best=null,bv=-1e9;
 const ord=SC.shuffle(Math.random,ms.slice());
 for(const mv of ord){const ns=T.apply(s,mv,true);if(ns.win===s.turn)return mv;let v=-nega(ns,depth-1,-1e9,1e9);if(level<1)v+=Math.random()*40-20;if(v>bv){bv=v;best=mv}}
 return best};

// =====================================================================
// Raakomage: a two-player card game of halls and curses.
// Each player has a Hall behind a Palisade, and three houses: the Forge (Iron), the Hof (Runes), the Mead-hall (Warband).
// =====================================================================
const RK=SC.Raak={};
RK.RES=[['Iron','⚒','Forge'],['Runes','ᚱ','Hof'],['Warband','⚔','Mead-hall']];
const dmg=(foe,n)=>{const a=Math.min(foe.pal,n);foe.pal-=a;foe.hall=Math.max(0,foe.hall-(n-a))};
const gain=(p,i,n)=>{p.r[i]=Math.max(0,p.r[i]+n)};
const house=(p,i,n)=>{p.h[i]=Math.max(1,p.h[i]+n)};
// k: blessing raises your houses or resources · curse lowers your foe's · deed builds or attacks
RK.CARDS=[
 ['Split Timber',0,1,'deed','Palisade +3','Good oak, straight grain, no knots.',(m,f)=>{m.pal+=3}],
 ['Iron Nails',0,2,'deed','Palisade +3. Play again.','A fistful of nails, and the work goes quick.',(m,f)=>{m.pal+=3},1],
 ['Raise the Palisade',0,4,'deed','Palisade +7','Sharpened stakes, a man and a half high.',(m,f)=>{m.pal+=7}],
 ['Stone Footings',0,6,'deed','Palisade +5, Hall +3','Rot can\'t climb stone.',(m,f)=>{m.pal+=5;m.hall+=3}],
 ['Shieldwall',0,9,'deed','Palisade +13','Rim to rim, and none shall pass.',(m,f)=>{m.pal+=13}],
 ['Spear Volley',0,3,'deed','5 damage','Ash shafts, iron heads, one breath.',(m,f)=>dmg(f,5)],
 ['Iron Wolf Raid',0,6,'deed','9 damage','They came out of the Iron Wood at dusk.',(m,f)=>dmg(f,9)],
 ['Battering Ram',0,7,'deed','Foe\'s Palisade −12 (the Hall is untouched)','Oak trunk, iron cap, twelve strong backs.',(m,f)=>{f.pal=Math.max(0,f.pal-12)}],
 ['Bog-iron Seam',0,3,'blessing','Forge +1','Red water, and iron in the peat.',(m,f)=>house(m,0,1)],
 ['Bellows',0,5,'blessing','Forge +1, Iron +2','The forge breathes, and so does the smith.',(m,f)=>{house(m,0,1);gain(m,0,2)}],
 ['Rust Curse',0,4,'curse','Foe\'s Forge −1','Their blades are flaking before the battle.',(m,f)=>house(f,0,-1)],
 ["Smith's Bargain",0,2,'blessing','Runes +2, Warband +2','A good blade buys a good deal.',(m,f)=>{gain(m,1,2);gain(m,2,2)}],
 ['Rune of Growth',1,2,'blessing','Hall +3','ᛒ, cut deep into the doorpost.',(m,f)=>{m.hall+=3}],
 ['Blót at the Hof',1,4,'blessing','Hof +1','Blood on the stones, and the gods listen.',(m,f)=>house(m,1,1)],
 ['Seiðr Whisper',1,1,'curse','Foe\'s Runes −3. Play again.','A word in the wrong ear.',(m,f)=>gain(f,1,-3),1],
 ['Galdr of Ruin',1,5,'deed','7 damage','Sung low, and the timbers split.',(m,f)=>dmg(f,7)],
 ['Mare Ride',1,4,'curse','Foe\'s Warband −4, Iron −2','Their warriors wake screaming, and stay in bed.',(m,f)=>{gain(f,2,-4);gain(f,0,-2)}],
 ['Holy Water',1,4,'blessing','Hall +5','Milk-white, warm, and it mends.',(m,f)=>{m.hall+=5}],
 ["Völva's Foresight",1,1,'blessing','Runes +1. Play again.','She saw this turn coming.',(m,f)=>gain(m,1,1),1],
 ['Curse of Nifl',1,7,'curse','Foe\'s Hof −1 and Mead-hall −1','Cold creeps in under every door.',(m,f)=>{house(f,1,-1);house(f,2,-1)}],
 ["Kvasir's Mead",1,6,'blessing','Iron, Runes and Warband +4','Wisdom, brewed from spittle and honey.',(m,f)=>{gain(m,0,4);gain(m,1,4);gain(m,2,4)}],
 ["Mímir's Counsel",1,8,'blessing','Hall +8','An eye is a small price.',(m,f)=>{m.hall+=8}],
 ['Bifröst Blessing',1,10,'blessing','Forge, Hof and Mead-hall +1','The bridge burns bright over your hall.',(m,f)=>{house(m,0,1);house(m,1,1);house(m,2,1)}],
 ["Yggdrasil's Sap",1,14,'blessing','Hall +12, Palisade +5','Green fire, deep in the grain.',(m,f)=>{m.hall+=12;m.pal+=5}],
 ['Skirmish',2,2,'deed','4 damage','A few hot heads and a few sharp axes.',(m,f)=>dmg(f,4)],
 ['Berserk Charge',2,5,'deed','10 damage; your Palisade −3','Shields bitten, sense abandoned.',(m,f)=>{dmg(f,10);m.pal=Math.max(0,m.pal-3)}],
 ['Raiders at Dawn',2,4,'deed','5 damage, and take up to 3 of the foe\'s Iron','Fast boats, faster hands.',(m,f)=>{dmg(f,5);const t=Math.min(3,f.r[0]);f.r[0]-=t;m.r[0]+=t}],
 ['Feast in the Mead-hall',2,3,'blessing','Mead-hall +1','Fill the horns and the benches fill themselves.',(m,f)=>house(m,2,1)],
 ["Skald's Song",2,3,'blessing','Hall +2, Runes +3','Your name, sung louder each night.',(m,f)=>{m.hall+=2;gain(m,1,3)}],
 ['Valkyr Choosing',2,8,'deed','13 damage','She points, and a hall falls silent.',(m,f)=>dmg(f,13)],
 ['Jotun Assault',2,13,'deed','20 damage','The ground shakes before the gate does.',(m,f)=>dmg(f,20)],
 ['Draugr Host',2,7,'deed','6 damage; foe\'s Mead-hall −1','Their dead won\'t stay buried. Yours won\'t either.',(m,f)=>{dmg(f,6);house(f,2,-1)}],
 ['Lindworm Unleashed',2,10,'deed','16 damage; you take 3','It does not care whose hall it coils around.',(m,f)=>{dmg(f,16);dmg(m,3)}],
 ['Hold the Gate',2,1,'deed','Palisade +2. Play again.','Bar it, brace it, and turn around.',(m,f)=>{m.pal+=2},1],
 ['Fire the Palisade',2,4,'deed','Foe\'s Palisade −8','Pitch, straw, and a west wind.',(m,f)=>{f.pal=Math.max(0,f.pal-8)}],
 ['Desertion',2,3,'curse','Foe\'s Warband −6','The mead ran out before the war began.',(m,f)=>gain(f,2,-6)]
].map((c,i)=>({id:i,n:c[0],r:c[1],c:c[2],k:c[3],d:c[4],fl:c[5],fx:c[6],again:!!c[7],w:c[2]>8?.6:c[2]>5?.85:1}));
const WSUM=RK.CARDS.reduce((a,c)=>a+c.w,0);
RK.WIN={hall:50,res:150};
function drawCard(s,pi){const p=s.p[pi];const u=SC.rng(SC.hseed(s.seed,'raak',pi,p.dn++))(); /* 0.13.1: through the rng so consecutive draws don't cluster */ let x=u*WSUM;for(const c of RK.CARDS){x-=c.w;if(x<=0)return c.id}return RK.CARDS.length-1}
function startTurn(s){const p=s.p[s.turn];for(let i=0;i<3;i++)p.r[i]+=p.h[i]}
RK.init=function(seed,first){const mk=()=>({hall:25,pal:10,h:[2,2,2],r:[5,5,5],hand:[],dn:0});
 const s={seed:String(seed),p:[mk(),mk()],turn:first|0,win:-1,log:[],n:0};for(let pi=0;pi<2;pi++)for(let k=0;k<6;k++)s.p[pi].hand.push(drawCard(s,pi));startTurn(s);return s};
RK.clone=s=>JSON.parse(JSON.stringify(s));
RK.can=(s,pi,i)=>{const c=RK.CARDS[s.p[pi].hand[i]];return !!c&&s.p[pi].r[c.r]>=c.c};
RK.check=function(s,pi){const me=s.p[pi],foe=s.p[1-pi];if(foe.hall<=0)return pi;if(me.hall<=0)return 1-pi;if(me.hall>=RK.WIN.hall)return pi;if(me.r.some(v=>v>=RK.WIN.res))return pi;return -1};
// act: {a:'p'|'d', i: hand index}
RK.act=function(s0,pi,act){if(s0.win>=0||s0.turn!==pi)return null;const s=RK.clone(s0);const me=s.p[pi],foe=s.p[1-pi];const i=act.i|0;const id=me.hand[i];const c=RK.CARDS[id];if(!c)return null;
 if(act.a==='p'){if(me.r[c.r]<c.c)return null;me.r[c.r]-=c.c;c.fx(me,foe);s.log.push([pi,'p',id])}else s.log.push([pi,'d',id]);
 if(s.log.length>12)s.log.shift();me.hand.splice(i,1);me.hand.push(drawCard(s,pi));s.n++;
 s.win=RK.check(s,pi);if(s.win<0&&!(act.a==='p'&&c.again)){s.turn=1-pi;startTurn(s);if(s.p[s.turn].r.some(v=>v>=RK.WIN.res))s.win=s.turn}
 return s};
function valR(s,pi){if(s.win===pi)return 1e6;if(s.win===1-pi)return -1e6;const f=p=>p.hall*1.6+p.pal*.75+(p.h[0]+p.h[1]+p.h[2])*7+(p.r[0]+p.r[1]+p.r[2])*.22+Math.max(0,p.hall-38)*3;return f(s.p[pi])-f(s.p[1-pi])}
RK.ai=function(s,pi,level){let best=null,bv=-1e9;const me=s.p[pi];
 me.hand.forEach((id,i)=>{const c=RK.CARDS[id];
  if(me.r[c.r]>=c.c){const ns=RK.act(s,pi,{a:'p',i});let v=valR(ns,pi)+(c.again?4:0);if(level<1)v+=Math.random()*14-7;if(v>bv){bv=v;best={a:'p',i}}}
  const ns=RK.act(s,pi,{a:'d',i});let v=valR(ns,pi)-6-Math.max(0,8-(c.c-me.r[c.r]))*.4;if(v>bv){bv=v;best={a:'d',i}}});
 return best};

// =====================================================================
// sessions: one game at a time, against an NPC or another player
// =====================================================================
const GS=SC.Games={cur:null,invites:[],seen:new Map(),seq:0};
const G=()=>SC.G,UI=()=>SC.UI;
GS.reset=function(){GS.cur=null;GS.invites=[];GS.seen.clear();GS.renderInvite()};
GS.label=g=>g==='tablut'?'Tablut':'Raakomage';
// messages ride on presence (like chat): G.gm holds [seq, to, payload]
GS.send=function(to,pl){const g=G();g.gm=g.gm||[];g.gm.push([++GS.seq,to,pl]);if(g.gm.length>8)g.gm.shift();g.dirty=true;if(g.isHost&&g.host&&SC.game.refreshHostPresence)SC.game.refreshHostPresence()};
GS.onPresence=function(id,pr){if(!Array.isArray(pr.gm))return;const last=GS.seen.get(id);let mx=last===undefined?-1:last;
 for(const m of pr.gm){if(!Array.isArray(m))continue;if(last!==undefined&&m[0]>last&&m[1]===G().myId)GS.recv(id,String((pr.n||'')).slice(0,14),m[2]);mx=Math.max(mx,m[0])}
 GS.seen.set(id,mx)};
GS.recv=function(from,name,p){if(!p||typeof p!=='object')return;const C=GS.cur;
 if(p.t==='ch'){if(GS.cur){GS.send(from,{t:'dc',id:p.id,why:'busy'});return}GS.invites=GS.invites.filter(x=>x.from!==from);GS.invites.push({from,name,id:p.id,g:p.g,side:p.side,seed:p.seed,first:p.first,t:performance.now()});SC.sfx('ui_invite');UI().log(`${name} challenges you to ${GS.label(p.g)}. Open Pastimes (U) to answer.`,'loot');GS.renderInvite();return}
 if(!C||C.id!==p.id||C.opp.id!==from)return;
 if(p.t==='ac'){C.waiting=false;UI().log(`${name} accepts. ${C.g==='tablut'?'Attackers move first.':''}`,'good');GS.render();GS.maybeAI();return}
 if(p.t==='dc'){UI().log(`${name} declines${p.why==='busy'?' (already playing)':''}.`,'bad');GS.cur=null;GS.render();return}
 if(p.t==='rs'){GS.finish(C.mySide===0||C.mySide===1?C.mySide:'me','resign');return}
 if(p.t==='mv'){if(p.n!==C.state.n)return;GS.apply(p.m,true)}};
GS.npcLevel=lvl=>lvl>=18?2:lvl>=5?1:0;
// opts: {g, opp:{type:'npc'|'player', id, name, lvl}, side (tablut: 1 attackers or 2 defenders; raak: 0 or 1), seed, onEnd(result: 1 win, 0 draw, -1 loss)}
GS.start=function(o){const id=o.id||('g'+Date.now().toString(36)+Math.floor(Math.random()*1e4));
 const st=o.g==='tablut'?T.init():RK.init(o.seed||id,o.first|0);
 GS.cur={id,g:o.g,opp:o.opp,mySide:o.side,state:st,onEnd:o.onEnd||null,waiting:!!o.waiting,sel:-1,done:false,discard:false};
 UI().open('games');GS.render();GS.maybeAI()};
GS.challenge=function(g,peer,side){if(GS.cur)return UI().log('Finish your current game first.','bad');const id='g'+Date.now().toString(36)+Math.floor(Math.random()*1e4);
 const seed=id;let mySide,first=0;if(g==='tablut'){mySide=side==='r'?(Math.random()<.5?1:2):(side==='d'?2:1)}else{first=Math.random()<.5?0:1;mySide=0}
 GS.send(peer.id,{t:'ch',id,g,side:g==='tablut'?3-mySide:1,seed,first});
 GS.start({id,g,opp:{type:'player',id:peer.id,name:peer.n},side:mySide,seed,first,waiting:true});UI().log(`Challenge sent to ${peer.n}.`)};
GS.accept=function(inv){GS.invites=GS.invites.filter(x=>x!==inv);if(GS.cur)return;GS.send(inv.from,{t:'ac',id:inv.id});
 GS.start({id:inv.id,g:inv.g,opp:{type:'player',id:inv.from,name:inv.name},side:inv.side,seed:inv.seed,first:inv.first});GS.renderInvite()};
GS.decline=function(inv){GS.invites=GS.invites.filter(x=>x!==inv);GS.send(inv.from,{t:'dc',id:inv.id});GS.renderInvite();GS.render()};
GS.myTurn=function(){const C=GS.cur;if(!C||C.done||C.waiting)return false;return C.g==='tablut'?C.state.turn===C.mySide&&!C.state.win:C.state.turn===C.mySide&&C.state.win<0};
GS.apply=function(m,remote){const C=GS.cur;if(!C||C.done)return false;let ns;
 if(C.g==='tablut'){if(!T.moves(C.state).includes(m))return false;ns=T.apply(C.state,m)}
 else{ns=RK.act(C.state,C.state.turn,m);if(!ns)return false}
 const n=C.state.n;C.state=ns;C.sel=-1;SC.sfx(C.g==='tablut'?'piece':m.a==='d'?'page2':'card',{vol:.6});if(!remote&&C.opp.type==='player')GS.send(C.opp.id,{t:'mv',id:C.id,n,m});
 GS.render();GS.checkEnd();if(!C.done)GS.maybeAI();return true};
GS.checkEnd=function(){const C=GS.cur;const s=C.state;let res=null;
 if(C.g==='tablut'){if(s.win==='draw')res=0;else if(s.win)res=s.win===C.mySide?1:-1}else if(s.win>=0)res=s.win===C.mySide?1:-1;
 if(res!==null)GS.finish(res)};
GS.finish=function(res,why){const C=GS.cur;if(!C||C.done)return;if(why==='resign')res=1;C.done=true;C.result=res;
 const t=res>0?'You win':res<0?'You lose':'A draw';SC.sfx(res>0?'win':res<0?'lose':'ui_ok');UI().log(`${GS.label(C.g)} against ${C.opp.name}: ${t.toLowerCase()}${why==='resign'?' (they resigned)':''}.`,res>0?'good':res<0?'bad':'');
 if(C.onEnd){const f=C.onEnd;C.onEnd=null;setTimeout(()=>f(res),400)}GS.render()};
GS.resign=function(){const C=GS.cur;if(!C)return;if(C.done){GS.cur=null;GS.render();return}if(C.opp.type==='player'&&!C.waiting)GS.send(C.opp.id,{t:'rs',id:C.id});
 if(C.waiting){GS.cur=null;GS.render();return}GS.finish(-1)};
GS.maybeAI=function(){const C=GS.cur;if(!C||C.done||C.opp.type!=='npc')return;const s=C.state;const aiTurn=C.g==='tablut'?(s.turn!==C.mySide&&!s.win):(s.turn!==C.mySide&&s.win<0);if(!aiTurn||C.thinking)return;
 C.thinking=true;GS.render();setTimeout(()=>{if(GS.cur!==C||C.done){C.thinking=false;return}const lv=GS.npcLevel(C.opp.lvl|0);const m=C.g==='tablut'?T.ai(C.state,lv):RK.ai(C.state,C.state.turn,lv);C.thinking=false;if(m===null||m===-1){GS.checkEnd();GS.render();return}GS.apply(m)},C.g==='tablut'?380:850)};

// =====================================================================
// the Pastimes window
// =====================================================================
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
GS.renderInvite=function(){let d=document.getElementById('gmInvite');const inv=GS.invites.filter(x=>performance.now()-x.t<60000)[0];
 if(!inv){if(d)d.remove();return}if(!d){d=document.createElement('div');d.id='gmInvite';d.className='frame';document.body.appendChild(d)}
 d.innerHTML=`<b>${esc(inv.name)}</b> challenges you to <b>${GS.label(inv.g)}</b>${inv.g==='tablut'?` (you would play the ${inv.side===1?'attackers':'defenders and king'})`:''}.<div class="row"><button class="btn accept">Accept</button><button class="btn">Decline</button></div>`;
 const [a,b]=d.querySelectorAll('button');a.onclick=()=>GS.accept(inv);b.onclick=()=>GS.decline(inv)};
GS.build=function(){const U=UI();const W=U._makeWin('gameWin','Pastimes',{key:'games',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(860px,96vw)'}});U._WINS.games=W;W.render=()=>GS.render();GS.W=W;
 W.onclose=()=>{};setInterval(()=>{GS.invites=GS.invites.filter(x=>performance.now()-x.t<60000);GS.renderInvite()},5000)};
GS.render=function(){const W=GS.W;if(!W||!UI().isOpen('games'))return;const b=W.body;const C=GS.cur;{const gw=document.getElementById('gameWin');if(gw)gw.classList.toggle('raak30',!!(C&&C.g==='raak'))} /* 0.30.13: Raakomage table at 1.4× (asked 26 Dec 2026) */
 if(!C){b.innerHTML=lobby();bindLobby(b);return}
 b.innerHTML=C.g==='tablut'?tablutView(C):raakView(C);(C.g==='tablut'?bindTablut:bindRaak)(b,C)};
function lobby(){const g=G();const peers=(g&&g.peerList||[]).filter(p=>!p.me);
 const inv=GS.invites.map((x,i)=>`<div class="card srow"><div><b>${esc(x.name)}</b> challenges you to ${GS.label(x.g)}.</div><div><button class="btn accept" data-inv="${i}" data-ok="1">Accept</button> <button class="btn" data-inv="${i}">Decline</button></div></div>`).join('');
 const pl=peers.length?peers.map(p=>`<option value="${esc(p.id)}">${esc(p.n)}</option>`).join(''):'';
 return `${inv}<div class="gmlobby">
 <div class="card"><h3>Tablut</h3><p class="note">The 9×9 tafl game Linnaeus recorded in 1732. Sixteen attackers move first against eight defenders and the king. Pieces move like rooks. Trap an enemy piece between two of yours, or against the empty throne. The king escapes at any edge; he is taken by four attackers on the throne, three beside it, or two elsewhere.</p>
  <div class="row"><select data-k="tside"><option value="1">Play the attackers</option><option value="2">Play the defenders</option><option value="r">Random side</option></select></div>
  <div class="row"><button class="btn" data-play="tablut" data-lv="1">Practice (easy)</button><button class="btn" data-play="tablut" data-lv="8">Practice</button><button class="btn" data-play="tablut" data-lv="30">Practice (hard)</button></div></div>
 <div class="card"><h3>Raakomage</h3><p class="note">A card game of halls and curses. Your Forge, Hof and Mead-hall give Iron, Runes and Warband each turn. Each card costs one resource: Blessings raise your houses or resources, Curses lower your foe's, Deeds build or attack. Damage hits the Palisade before the Hall. Play one card or discard one. Win by raising your Hall to 50, bringing your foe's to 0, or gathering 150 of any resource.</p>
  <div class="row"><button class="btn" data-play="raak" data-lv="1">Practice (easy)</button><button class="btn" data-play="raak" data-lv="8">Practice</button><button class="btn" data-play="raak" data-lv="30">Practice (hard)</button></div></div></div>
 <div class="card srow"><div>${peers.length?'Challenge a player in this world:':'No other players in this world to challenge.'}</div>${peers.length?`<div class="row"><select data-k="peer">${pl}</select><button class="btn" data-ch="tablut">Tablut</button><button class="btn" data-ch="raak">Raakomage</button></div>`:''}</div>
 <p class="note">People you meet will sometimes stake silver on a game too: look for the Tablut and Raakomage options in encounters.</p>`}
function bindLobby(b){b.querySelectorAll('[data-play]').forEach(x=>x.onclick=()=>{const g=x.dataset.play,lv=+x.dataset.lv;let side=0;if(g==='tablut'){const v=b.querySelector('[data-k=tside]').value;side=v==='r'?(Math.random()<.5?1:2):+v}
  GS.start({g,opp:{type:'npc',id:'npc',name:lv>=18?'a sharp-eyed opponent':lv>=5?'a practice opponent':'a beginner',lvl:lv},side,first:Math.random()<.5?0:1})});
 b.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>{const id=b.querySelector('[data-k=peer]').value;const p=(G().peerList||[]).find(p=>p.id===id);if(!p)return;const side=b.querySelector('[data-k=tside]').value;GS.challenge(x.dataset.ch,p,side==='1'?'a':side==='2'?'d':'r')});
 b.querySelectorAll('[data-inv]').forEach(x=>x.onclick=()=>{const inv=GS.invites[+x.dataset.inv];if(!inv)return;x.dataset.ok?GS.accept(inv):GS.decline(inv)})}
function statusLine(C,mine,theirs){if(C.waiting)return `Waiting for ${esc(C.opp.name)} to accept…`;if(C.done)return C.result>0?'<b class="gwin">You win!</b>':C.result<0?'<b class="glose">You lose.</b>':'<b>A draw.</b>';
 if(C.thinking)return `${esc(C.opp.name)} is thinking…`;return GS.myTurn()?`<b class="gturn">Your move</b>${mine?' · '+mine:''}`:`${esc(C.opp.name)}'s move${theirs?' · '+theirs:''}`}
function tablutView(C){const s=C.state;const me=C.mySide;const legal=GS.myTurn()&&C.sel>=0?new Set(T.moves(s).filter(m=>((m/81)|0)===C.sel).map(m=>m%81)):new Set();
 let cells='';for(let i=0;i<81;i++){const x=i%9,y=(i/9)|0;const v=s.b[i];const cls=['tc'];if(i===THR)cls.push('thr');if(x===0||y===0||x===8||y===8)cls.push('edge');if((x===0||x===8)&&(y===0||y===8))cls.push('corner');
  if(s.last&&(s.last[0]===i||s.last[1]===i))cls.push('last');if(C.sel===i)cls.push('sel');if(legal.has(i))cls.push('mv');
  cells+=`<div class="${cls.join(' ')}" data-i="${i}">${v===1?'<i class="pa"></i>':v===2?'<i class="pd"></i>':v===3?'<i class="pk">ᛟ</i>':''}</div>`}
 const side=me===1?'attackers (dark)':'defenders and king (light)';
 return `<div class="gtop"><div>Tablut against <b>${esc(C.opp.name)}</b> · you play the ${side}</div><div class="gstat">${statusLine(C,'select a piece, then a square','')}</div></div>
 <div class="tbwrap"><div class="tboard">${cells}</div><div class="tside"><div class="card"><div>Captured by attackers: <b>${s.caps[1]}</b></div><div>Captured by defenders: <b>${s.caps[2]}</b></div><div class="note">Move ${s.n+1}</div></div>
 <div class="note">The king (ᛟ) escapes at any edge. Only he may stop on the throne. The empty throne is hostile to both sides. Threefold repetition is a draw; a side with no legal move loses.</div>
 <button class="btn" data-a="resign">${C.done?'Back to Pastimes':C.waiting?'Cancel challenge':'Resign'}</button></div></div>`}
function bindTablut(b,C){b.querySelector('[data-a=resign]').onclick=()=>GS.resign();
 b.querySelectorAll('.tc').forEach(el=>el.onclick=()=>{if(!GS.myTurn())return;const i=+el.dataset.i;const s=C.state;
  if(C.sel>=0&&T.moves(s).includes(C.sel*81+i)){GS.apply(C.sel*81+i);return}
  if(own(s.b[i],C.mySide)){C.sel=C.sel===i?-1:i;GS.render()}else{C.sel=-1;GS.render()}})}
function hallBlock(p,who,mine){const pct=v=>Math.max(0,Math.min(100,v/RK.WIN.hall*100));
 return `<div class="rkhall ${mine?'me':'foe'}"><h4>${esc(who)}</h4>
  <div class="rktower"><div class="rkpal" style="height:${Math.min(100,p.pal*2.4)}%" title="Palisade"><span>${p.pal}</span></div><div class="rkhallbar" style="height:${pct(p.hall)}%" title="Hall"><span>${p.hall}</span></div><div class="rkgoal" title="Hall 50 wins"></div></div>
  <div class="rkstats">${RK.RES.map((r,i)=>`<div class="rkres r${i}"><span class="ic">${r[1]}</span><b>${p.r[i]}</b><small>${r[0]} · ${r[2]} ${p.h[i]}</small></div>`).join('')}<div class="note">Hall ${p.hall} · Palisade ${p.pal}</div></div></div>`}
function cardHtml(c,i,can,dis){return `<div class="rkcard k-${c.k} r${c.r}${can?'':' cant'}${dis?' dis':''}" data-i="${i}" title="${esc(c.fl)}"><div class="cost"><span class="ic">${RK.RES[c.r][1]}</span>${c.c}</div><div class="cn">${esc(c.n)}</div><div class="ck">${c.k}</div><div class="cd">${esc(c.d)}</div><div class="cf">${esc(c.fl)}</div></div>`}
function raakView(C){const s=C.state;const me=C.mySide,op=1-me;const mine=s.p[me];const my=GS.myTurn();
 const last=s.log.slice(-4).reverse().map(l=>{const c=RK.CARDS[l[2]];return `<div>${l[0]===me?'You':esc(C.opp.name)} ${l[1]==='p'?'played':'discarded'} <b>${esc(c.n)}</b></div>`}).join('');
 return `<div class="gtop"><div>Raakomage against <b>${esc(C.opp.name)}</b></div><div class="gstat">${statusLine(C,C.discard?'choose a card to discard':'play a card you can afford, or discard one','')}</div></div>
 <div class="rkboard">${hallBlock(mine,'Your hall',true)}<div class="rkmid"><div class="rklog">${last||'<div class="note">No cards played yet.</div>'}</div><div class="note">Win: Hall 50, foe's Hall 0, or 150 of a resource.</div></div>${hallBlock(s.p[op],esc(C.opp.name)+"'s hall",false)}</div>
 <div class="rkhand">${mine.hand.map((id,i)=>cardHtml(RK.CARDS[id],i,my&&(C.discard||RK.can(s,me,i)),!my)).join('')}</div>
 <div class="row"><button class="btn${C.discard?' accept':''}" data-a="disc" ${my?'':'disabled'}>${C.discard?'Discarding: click a card (or here to cancel)':'Discard a card'}</button><button class="btn" data-a="resign">${C.done?'Back to Pastimes':C.waiting?'Cancel challenge':'Resign'}</button></div>`}
function bindRaak(b,C){b.querySelector('[data-a=resign]').onclick=()=>GS.resign();const d=b.querySelector('[data-a=disc]');if(d)d.onclick=()=>{C.discard=!C.discard;GS.render()};
 b.querySelectorAll('.rkcard').forEach(el=>{el.onclick=()=>{if(!GS.myTurn())return;const i=+el.dataset.i;if(C.discard){C.discard=false;GS.apply({a:'d',i});return}if(RK.can(C.state,C.mySide,i))GS.apply({a:'p',i});else UI().log('You can\'t afford that card. Discard one instead.','bad')};
  el.oncontextmenu=e=>{e.preventDefault();if(GS.myTurn())GS.apply({a:'d',i:+el.dataset.i})}})}
})();
