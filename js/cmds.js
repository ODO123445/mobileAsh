// mAsh — world-edit and dev commands for the console (after JereKuusela's World Edit Commands and Valheim's devcommands),
// plus C.exec, which runs command lines for spells (several commands may be joined with ;)
(function(){
'use strict';
const SC=globalThis.SC;const C=SC.Console;if(!C)return;
const G=()=>SC.G,game=()=>SC.game;const P=(s,c)=>C.print(s,c);
const inWorld=()=>{const g=G();if(!g||!g.inGame||!g.world){P('You need to be in a world for that.','c-err');return false}return true};
const boolArg=(a,cur)=>{const x=String(a||'toggle').toLowerCase();if(['on','true','1','yes'].includes(x))return true;if(['off','false','0','no'].includes(x))return false;if(x==='toggle')return !cur;return null};
// "terrain paint=water radius=3 square at=10,-4" → {pos:['terrain'…], kv:{paint:'water',radius:'3',at:'10,-4'}, flags:{square:1}}
function parse(args){const o={pos:[],kv:{},flags:{}};for(const a of args){const i=a.indexOf('=');if(i>0)o.kv[a.slice(0,i).toLowerCase()]=a.slice(i+1);else o.pos.push(a)}for(const p of o.pos)o.flags[p.toLowerCase()]=1;return o}
function atPos(o){const m=G().me;if(o.kv.at){const [x,z]=o.kv.at.split(',').map(Number);if(isFinite(x)&&isFinite(z))return [Math.round(x),-Math.round(z)]}return [m.x,m.y]}
const isHostOrAllowed=()=>{const g=G();if(g.isHost||(g.rules&&g.rules.devAll))return true;P('Only the host can change the world, unless the host runs: devcommands guests on','c-err');return false};
const dev=(...a)=>game().pushReq(['dev',...a]);
// the creature you are dealing with: the one under the mouse, the one you face, or the nearest within 3
function targetMon(){const g=G(),m=g.me;const c=g.cursor;if(c){for(const e of g.mons.values())if(!e.owner&&e.tx===c[0]&&e.ty===c[1])return e}
 for(let k=1;k<=3;k++){for(const e of g.mons.values())if(!e.owner&&e.tx===m.x+SC.DX[m.d]*k&&e.ty===m.y+SC.DY[m.d]*k)return e}
 let best=null,bd=4;for(const e of g.mons.values()){if(e.owner)continue;const d=Math.abs(e.tx-m.x)+Math.abs(e.ty-m.y);if(d<bd){bd=d;best=e}}return best}
const dur=s=>{const m=String(s||'').match(/^(\d+(?:\.\d+)?)(s|m|h|d)?$/i);if(!m)return NaN;return +m[1]*({s:1,m:60,h:3600,d:720}[(m[2]||'s').toLowerCase()])*1000};
// ---------- terrain (World Edit Commands' terrain, for tiles) ----------
const KINDS={grass:0,grass2:1,flowers:2,path:3,water:4,deep:5,tree:6,rock:7,special:8,sand:9,shore:9,hole:10,floor:11,lowrock:12};
C.undo=[];C.redo=[];
function applyTiles(list,record){const g=G();if(!list.length)return;const prev=list.map(([x,y])=>[x,y,g.world.deltas.has(x+','+y)?g.world.deltas.get(x+','+y):'-']);
 if(record){C.undo.push(prev);if(C.undo.length>30)C.undo.shift();C.redo.length=0}
 for(let i=0;i<list.length;i+=800)dev('tiles',list.slice(i,i+800));if(!g.isHost)for(const [x,y,v] of list)g.world.setDelta(x+','+y,v);g.miniDirty=true;return prev}
C.cmds.terrain=(a)=>{if(!inWorld()||!isHostOrAllowed())return;const o=parse(a);const kindName=(o.kv.paint||o.pos.find(p=>p.toLowerCase() in KINDS||p.toLowerCase()==='reset')||'').toLowerCase();
 if(!kindName)return P('terrain takes a kind ('+Object.keys(KINDS).join(', ')+') or reset, then radius=<1–12>, optional square and at=<x,z>','c-err');
 const r=SC.clamp(+(o.kv.radius||o.pos.find(p=>/^\d+$/.test(p))||2),0,12);const [cx,cy]=atPos(o);const sq=!!o.flags.square;const g=G();const list=[];
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(!sq&&i*i+j*j>r*r+r)continue;const x=cx+i,y=cy+j;const k=x+','+y;const cur=g.world.deltas.get(k);
  if(kindName==='reset'){if(cur&&/^(r|d|k\d+)$/.test(cur))list.push([x,y,'-']);continue}
  if(cur&&!/^(r|d|k\d+)$/.test(cur))continue;const po=g.world.poi(x,y);if(po&&po.k!=='dig')continue;list.push([x,y,'k'+KINDS[kindName]])}
 applyTiles(list,true);P(`Terrain: ${kindName} over {${list.length}} tiles around {${cx}, ${-cy}}. (undo to revert)`,'c-good')};
C.cmds.undo=()=>{if(!inWorld()||!isHostOrAllowed())return;const e=C.undo.pop();if(!e)return P('Nothing to undo.','c-info');const now=applyTiles(e,false);C.redo.push(now);P(`Undone ({${e.length}} tiles).`,'c-good')};
C.cmds.redo=()=>{if(!inWorld()||!isHostOrAllowed())return;const e=C.redo.pop();if(!e)return P('Nothing to redo.','c-info');const now=applyTiles(e,false);C.undo.push(now);P(`Redone ({${e.length}} tiles).`,'c-good')};
// ---------- object (World Edit Commands' object, for creatures and things) ----------
C.cmds.object=(a)=>{if(!inWorld())return;const o=parse(a);const op=(o.pos[0]||(o.kv.level!=null||o.kv.health!=null?'set':'info')).toLowerCase();const g=G(),m=g.me;
 const mo=targetMon();
 if(op==='info'){if(mo){const D=mo.custom||SC.monDef(mo.def);P(`${SC.monName(D,mo.lvl)} · level {${mo.lvl}} · tier {${SC.TIERS[SC.tierOf(mo.lvl)]}} · health {${mo.hp}/${mo.mhp}} · at {${mo.tx}, ${-mo.ty}} · id {${mo.id}}`);return}
  const [fx,fy]=g.cursor||[m.x+SC.DX[m.d],m.y+SC.DY[m.d]];const po=g.world.poi(fx,fy);const k=g.world.tile(fx,fy);P(po?`${po.k}${po.name?' · '+po.name:''} at {${fx}, ${-fy}}`:`Tile at {${fx}, ${-fy}}: ${Object.keys(KINDS).find(n=>KINDS[n]===k)||k} · ${SC.BIOMES[g.world.biome(fx,fy)].name}`);return}
 if(!isHostOrAllowed())return;
 if(op==='remove'&&!mo){const [fx,fy]=g.cursor||[m.x+SC.DX[m.d],m.y+SC.DY[m.d]];dev('poi',fx,fy);return}
 if(!mo)return P('No creature targeted: put the mouse over one, face it, or stand next to it.','c-err');
 const lv=o.kv.level,hp=o.kv.health;
 if(lv!=null){dev('mon',mo.id,'level',+lv|0);return P(`Level set to {${lv}}.`,'c-good')}
 if(hp!=null){dev('mon',mo.id,'health',+hp|0);return P(`Health set to {${hp}}.`,'c-good')}
 if(['kill','remove','heal','tame'].includes(op)){dev('mon',mo.id,op);return P(`${op[0].toUpperCase()+op.slice(1)}: ${SC.monName(mo.custom||SC.monDef(mo.def),mo.lvl)}.`,'c-good')}
 P('object takes info, remove, kill, heal, tame, level=<n> or health=<n>','c-err')};
C.cmds.tame=()=>C.cmds.object(['tame']);
// ---------- spawning and giving ----------
function findItem(q){q=q.toLowerCase();const all=Object.values(SC.ITEMS);return all.find(i=>i.id.toLowerCase()===q)||all.find(i=>i.name.toLowerCase()===q)||all.find(i=>i.name.toLowerCase().startsWith(q))||all.find(i=>i.name.toLowerCase().includes(q))}
function findMon(q){q=q.toLowerCase();const L=SC.MONSTERS;let i=L.findIndex(m=>m.n.toLowerCase()===q);if(i<0)i=L.findIndex(m=>m.n.toLowerCase().startsWith(q));if(i<0)i=L.findIndex(m=>m.n.toLowerCase().includes(q));return i}
function give(q,n,o){let metal=0;for(let t=7;t>=1;t--){const M=SC.METALS[t];for(const nm of [M.n,M.short].filter(Boolean)){const re=new RegExp('\\b'+nm+'\\b','i');if(re.test(q)){metal=t;q=q.replace(re,'').trim()}}}if(metal&&!o.kv.m)o.kv.m=String(metal);const B=findItem(q);if(!B){P(`No item matches "${q}".`,'c-err');return false}n=SC.clamp(n||1,1,999);const opt={q:50};if(o.kv.m)opt.m=SC.clamp(+o.kv.m|0,1,7);if(o.kv.r)opt.r=SC.clamp(+o.kv.r|0,0,6);
 if(B.stack){const it=SC.mkItem(B.id,opt);it.k=n;game().addItem(it)}else for(let i=0;i<Math.min(n,40);i++)game().addItem(SC.mkItem(B.id,opt));game().done();P(`Gave {${n}} × ${SC.stats(SC.mkItem(B.id,opt)).name}.`,'c-good');return true}
C.cmds.give=(a)=>{if(!inWorld())return;const o=parse(a);const pos=o.pos.slice();let n=1;if(pos.length>1&&/^\d+$/.test(pos[pos.length-1]))n=+pos.pop();if(o.kv.amount)n=+o.kv.amount;if(!pos.length)return P('give takes an item name or id, then a count (and optional m=<metal 1–7>, r=<rarity 0–6>)','c-err');give(pos.join(' '),n,o)};
C.cmds.spawn=(a)=>{if(!inWorld())return;const o=parse(a);const pos=o.pos.slice();const nums=[];while(pos.length>1&&/^\d+$/.test(pos[pos.length-1]))nums.unshift(+pos.pop());
 let n=+(o.kv.amount||nums[0]||1),lvl=+(o.kv.level||nums[1]||0);const q=pos.join(' ');if(!q)return P('spawn takes a creature or item name, then amount and level (or amount=, level=)','c-err');
 const mi=findMon(q);if(mi>=0){if(!isHostOrAllowed())return;dev('spawn',mi,SC.clamp(n,1,30),lvl);return}give(q,n,o)};
C.cmds.spawn_object=C.cmds.spawn;
// ---------- the world ----------
C.cmds.killall=(a)=>{if(!inWorld()||!isHostOrAllowed())return;dev('killall',SC.clamp(+a[0]||20,1,80))};
C.cmds.tod=(a)=>{if(!inWorld()||!isHostOrAllowed())return;const w=String(a[0]||'').toLowerCase();const named={midnight:0,dawn:.25,morning:.33,noon:.5,day:.5,dusk:.75,evening:.7,night:.95};let f=named[w];if(f==null){const n=+w;if(!isFinite(n))return P('tod takes 0–1, an hour 0–24, or dawn, noon, dusk, midnight','c-err');f=n>1?n/24:n}dev('tod',f)};
C.cmds.skiptime=(a)=>{if(!inWorld()||!isHostOrAllowed())return;const ms=dur(a[0]||'60');if(!isFinite(ms))return P('skiptime takes a duration: 90, 90s, 5m, 2h or 1d (a game day is 12 minutes)','c-err');dev('skip',ms)};
C.cmds.wind=(a)=>{const n=+a[0];if(!(n>=0&&n<=4))return P('wind takes 0 (still) to 4 (gale); 1 is normal','c-err');SC.windK=n;P(`Wind {${n}}× (on your screen).`,'c-good')};
C.cmds.devcommands=(a)=>{if(!inWorld())return;if(String(a[0]).toLowerCase()!=='guests')return P('Use: devcommands guests on|off (host only). Everyone can use the cheats that affect only themselves.','c-info');const g=G();if(!g.isHost)return P('Only the host can change that.','c-err');const v=boolArg(a[1],!!(g.host&&g.host.rules.devAll));dev('rule','devAll',v?1:0)};
// ---------- you ----------
const flagCmd=(k,label,on,off)=>a=>{const v=boolArg(a[0],!!C.flags[k]);if(v===null)return P(`${k} takes on, off or toggle`,'c-err');C.flags[k]=v;if(G())G().dirty=true;P(v?on:off,'c-good')};
C.cmds.god=flagCmd('god','God','God mode: nothing can hurt you.','God mode off.');
C.cmds.ghost=flagCmd('ghost','Ghost','Ghost: creatures ignore you.','Ghost off: creatures notice you again.');
C.cmds.fly=flagCmd('fly','Fly','Fly: you pass over rock, water and walls.','Fly off.');
C.cmds.noclip=C.cmds.fly;
C.cmds.perf=a=>{const v=a&&a[0]!=null?!/^(0|off|false)$/i.test(String(a[0])):undefined;SC.Perf.toggle(v);P('Performance display '+(SC.Perf.on?'on':'off')+' (F3 switches it).','c-good')};
C.cmds.heal=()=>{if(!inWorld())return;const m=G().me;m.hp=m.mhp;m.mp=m.mmp;P('Healed.','c-good')};
C.cmds.speed=(a)=>{const n=+a[0];if(!(n>=.25&&n<=5))return P('speed takes 0.25 to 5 (1 is normal)','c-err');C.speedK=n;P(`Speed {${n}}×.`,'c-good')};
const skillOf=q=>{q=String(q||'').toLowerCase();return SC.SKILLS.findIndex(s=>s.k===q||s.n.toLowerCase().startsWith(q))};
C.cmds.raiseskill=(a)=>{if(!inWorld())return;const i=skillOf(a[0]);if(i<0)return P('raiseskill takes a skill ('+SC.SKILLS.map(s=>s.k).join(', ')+') and a number of levels','c-err');const n=SC.clamp(+a[1]||1,-10,10);const m=G().me;const L=SC.clamp(SC.skLv(m.sk[i])+n,1,SC.SKMAX);m.sk[i]=SC.SKEFF[L];m.xp[i]=0;game().recompute();game().done();P(`${SC.SKILLS[i].n} is now level {${L}} of 10.`,'c-good')};
C.cmds.resetskill=(a)=>{if(!inWorld())return;const i=skillOf(a[0]);if(i<0)return P('resetskill takes a skill name','c-err');const m=G().me;m.sk[i]=1;m.xp[i]=0;game().recompute();game().done();P(`${SC.SKILLS[i].n} reset.`,'c-good')};
C.cmds.pos=()=>{if(!inWorld())return;const m=G().me;P(`{${m.x}, ${-m.y}}`)};
C.cmds.goto=(a,rest)=>C.cmds.tp(a,rest);
C.cmds.findmobs=(a)=>{if(!inWorld())return;const m=G().me,r=SC.clamp(+a[0]||20,1,60);const list=[...G().mons.values()].filter(e=>!e.owner&&Math.abs(e.tx-m.x)<=r&&Math.abs(e.ty-m.y)<=r).map(e=>[e,Math.hypot(e.tx-m.x,e.ty-m.y)]).sort((x,y)=>x[1]-y[1]);
 if(!list.length)return P('No creatures nearby.','c-info');for(const [e,d] of list.slice(0,20))P(`${SC.monName(e.custom||SC.monDef(e.def),e.lvl)} · level {${e.lvl}} · {${Math.round(d)}} tiles · at {${e.tx}, ${-e.ty}}`)};
// ---------- help ----------
Object.assign(C.help,{
 terrain:'terrain <kind | reset> [radius=<0–12>] [square] [at=<x,z>] · paint tiles: '+Object.keys(KINDS).join(', '),
 undo:'undo · revert the last terrain edit',redo:'redo · repeat an undone terrain edit',
 object:'object <info | remove | kill | heal | tame | level=<n> | health=<n>> · acts on the creature under the mouse, faced or beside you (remove also takes things such as ore and plants)',
 tame:'tame · instantly tame the targeted creature',give:'give <item> [count] [m=<metal 1–7>] [r=<rarity 0–6>] · put items in your bag',
 spawn:'spawn <creature | item> [amount] [level] · creatures appear around you; items go to your bag (also spawn_object, amount=, level=)',spawn_object:'spawn_object · same as spawn',
 killall:'killall [radius] · remove nearby wild creatures (no loot)',tod:'tod <0–1 | hour | dawn | noon | dusk | midnight> · move time forward to that point of the day',skiptime:'skiptime <90 | 90s | 5m | 2h | 1d> · move time forward',
 wind:'wind <0–4> · how hard the wind sways plants on your screen',devcommands:'devcommands guests on|off · host: let guests use world-changing commands',
 god:'god [on|off] · take no damage',ghost:'ghost [on|off] · creatures ignore you',fly:'fly [on|off] · pass over rock, water and walls (also noclip)',noclip:'noclip · same as fly',
 heal:'heal · fill health and magic',speed:'speed <0.25–5> · walking speed multiplier',perf:'perf [on|off] · performance display (F3)',raiseskill:'raiseskill <skill> <levels>',resetskill:'resetskill <skill>',pos:'pos · your position',goto:'goto <x,z> | <player> · same as tp',findmobs:'findmobs [radius] · list nearby creatures'});
const oldHelp=C.cmds.help;
C.cmds.help=a=>{if(a[0])return oldHelp(a);
 P('Information:','c-info');P('  help · clear · where · pos · players · findmobs · object info · fps · version · console');
 P('Settings:','c-info');P('  zoom · volume · wind');
 P('Cheats for you (no one else is affected):','c-info');P('  exploremap · resetmap · nocost · god · ghost · fly · heal · speed · tp · goto · give · raiseskill · resetskill · realm');
 P('World edit and dev (host, or guests the host allows):','c-info');P('  terrain · undo · redo · object · spawn · tame · killall · tod · skiptime · devcommands');
 P('help <command> shows its syntax. Spells can run commands too: Spellbook → Rune of Command.','c-dim')};
C.complete.terrain=()=>Object.keys(KINDS).concat(['reset','radius=','square','at=']);C.complete.object=()=>['info','remove','kill','heal','tame','level=','health='];
C.complete.give=q=>Object.values(SC.ITEMS).map(i=>i.name).filter(n=>n.toLowerCase().startsWith(q.toLowerCase())).slice(0,12);
C.complete.spawn=q=>SC.MONSTERS.map(m=>m.n).concat(Object.values(SC.ITEMS).map(i=>i.name)).filter(n=>n.toLowerCase().startsWith(q.toLowerCase())).slice(0,12);
C.complete.raiseskill=C.complete.resetskill=()=>SC.SKILLS.map(s=>s.k);C.complete.tod=()=>['dawn','noon','dusk','midnight'];
// ---------- C.exec: run command lines from spells, with placeholders ----------
C.exec=function(line,src){const g=G(),m=g.me;const t=targetMon();const [fx,fy]=[m.x+SC.DX[m.d],m.y+SC.DY[m.d]];const cur=g.cursor||[fx,fy];
 const vals={x:m.x,z:-m.y,fx,fz:-fy,cx:cur[0],cz:-cur[1],tx:t?t.tx:fx,tz:t?-t.ty:-fy};
 const cmds=String(line||'').replace(/\{(x|z|fx|fz|cx|cz|tx|tz)\}/g,(_,k)=>vals[k]).split(';').map(s=>s.trim()).filter(Boolean).slice(0,6);
 const cap=[];const orig=C.print;C.print=(s,c)=>{cap.push([String(s),c]);orig(s,c)};
 try{for(const c of cmds)C.run(c)}finally{C.print=orig}
 const err=cap.find(x=>x[1]==='c-err');if(err)SC.UI.log(`${src||'Spell'}: ${err[0].replace(/[{}]/g,'')}`,'bad');else{const ok=cap.filter(x=>x[1]!=='c-echo').pop();if(ok)SC.UI.log(`${src||'Spell'}: ${ok[0].replace(/[{}]/g,'')}`)}
 return !err};
})();
