// mAsh — v0.15 companions and the start, after the GDD:
// follow, stay and guard; shared stats within 30 m; fainting instead of dying; the pen at the Trunk camp;
// the awakening (choose one of five bodies, masculine to feminine, to end the Shadow state); Haming by the real moon phase.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const now=()=>performance.now();const esc=s=>UI.esc(s);
const C=SC.Comp15={};
const CMDS=['follow','stay','guard'],CMDN={follow:'Follow',stay:'Stay',guard:'Guard'},CMDD={follow:'stays close and fights what comes within 6 m of you',stay:'holds this spot and fights only what reaches it',guard:'keeps at your side and fights only what comes within 2 m of you'};
const SHARE_R=30,PEN_R=24;

// ---------- the active companion ----------
C.active=function(){const m=G().me;const pt=m&&m.pets[m.pet];return pt&&!SC.isNisse(pt.def)?pt:null};
C.activeMon=function(){const g=G();for(const e of g.mons.values())if(e.owner===g.myId&&!String(e.id).startsWith('pen')&&!SC.isNisse(e.def))return e;return null};
C.setCmd=function(c){const pt=C.active();if(!pt){UI.log('No companion is following you.','bad');return}pt.cmd=c;game().pushReq(['petcmd',c]);UI.log(`${pt.pn||pt.n}: ${CMDN[c]}. It ${CMDD[c]}.`);G().dirty=true;C.drawFrame(true);if(UI.isOpen('pets'))UI.refresh()};
C.cycleCmd=function(){const pt=C.active();if(!pt){UI.log('No companion is following you. Summon one in the Companions window (P).','bad');return}C.setCmd(CMDS[(CMDS.indexOf(pt.cmd||'follow')+1)%3])};
// Space beside your fainted companion tends it
C.tryTend=function(){const g=G(),m=g.me;const e=C.activeMon();if(!e||!e.faint)return false;if(Math.max(Math.abs(e.tx-m.x),Math.abs(e.ty-m.y))>2)return false;game().pushReq(['tend',e.id]);return true};
// shared XP within 30 m: the companion grows with you
C.shareXP=function(n){const pt=C.active(),e=C.activeMon(),m=G().me;if(!pt||!e||!n)return;if(Math.hypot(e.tx-m.x,e.ty-m.y)>SHARE_R)return;pt.xp=(pt.xp|0)+n;
 const need=l=>50+l*25;let up=0;while(pt.xp>=need(pt.lvl)&&pt.lvl<SC.MAXLVL){pt.xp-=need(pt.lvl);pt.lvl++;up++;game().pushReq(['petlvl',pt.lvl])}
 if(up)UI.log(`${pt.pn||pt.n} grows with you: level ${pt.lvl}.`,'xp')};

// ---------- the pen at the Trunk camp ----------
// one companion follows you; the others wait in a pen at the camp, and you swap companions there
C.atCamp=function(){const g=G();const S=g.world&&g.world.spawn;if(!S)return true;return Math.hypot(g.me.x-S[0],g.me.y-S[1])<=PEN_R};
const oSet=SC.P.setPet;SC.P.setPet=function(i){const m=G().me;const pt=m.pets[i];if(pt&&!SC.isNisse(pt.def)&&i!==m.pet&&!C.atCamp()){UI.log(`${pt.pn||pt.n} is waiting in the pen at the Trunk camp. Go back to the camp to swap companions.`,'bad');return}return oSet(i)};
const penPos=new Map();
C.pen=function(live){const g=G(),m=g.me;if(!g.world||!g.world.spawn||g.inside)return;const S=g.world.spawn;if(Math.hypot(m.x-S[0],m.y-S[1])>60){for(const k of [...g.mons.keys()])if(String(k).startsWith('pen'))g.mons.delete(k);return}
 const t=Date.now();m.pets.forEach((pt,i)=>{if(i===m.pet||SC.isNisse(pt.def)||(i===m.box&&SC.isBox(pt.def)))return;   /* 0.21.26: a Rootchest that's out isn't in the pen too */const id='pen'+i;live.add(id);let e=g.mons.get(id);
  let p=penPos.get(id);if(!p){const R=SC.rng(SC.hseed(g.world.seed||1,'pen',i));for(let k=0;k<40;k++){const x=S[0]+6+Math.floor(R()*8),y=S[1]-3+Math.floor(R()*7);if(!g.world.solid(x,y)){p={x,y,hx:x,hy:y,nt:0};break}}if(!p)p={x:S[0]+6,y:S[1],hx:S[0]+6,hy:S[1],nt:0};penPos.set(id,p)}
  if(t>p.nt){p.nt=t+1500+Math.random()*2500;const d=(Math.random()*4)|0,nx=p.x+SC.DX[d],ny=p.y+SC.DY[d];if(Math.abs(nx-p.hx)<=3&&Math.abs(ny-p.hy)<=2&&!g.world.solid(nx,ny))p={...p,x:nx,y:ny};penPos.set(id,p)}
  if(!e){e={rx:p.x,ry:p.y,hit:0,dir:0};g.mons.set(id,e)}
  Object.assign(e,{id,def:pt.def,tx:p.x,ty:p.y,hp:1,mhp:1,lvl:pt.lvl,custom:pt.custom||null,owner:g.myId,pname:(pt.pn||pt.n)+' (penned)',cust:pt.cu||'',pen:1})})};

// ---------- Haming by the real moon (GDD: Ny waxing, Nith waning; temporary spirit animals) ----------
const NY=['hare','stag','swan','bee','boar','squirrel'],NITH=['wolf','raven','bear','lynx','owl','eagle'];
const GLY={hare:'🐇',stag:'🦌',swan:'🦢',bee:'🐝',boar:'🐗',squirrel:'🐿',wolf:'🐺',raven:'🐦‍⬛',bear:'🐻',lynx:'🐈',owl:'🦉',eagle:'🦅'};
C.hamingAt=function(t,name){const p=SC.HUD14?SC.HUD14.moonPhase(t):0;const side=p<.5?'Ny':'Nith';const list=side==='Ny'?NY:NITH;
 // fortune grows as the moon fills: strongest born at full moon, weakest at new moon
 const fill=.5-.5*Math.cos(p*2*Math.PI);const str=1+Math.round(fill*4);const R=SC.rng(SC.hseed(String(name||''),'haming',Math.floor(t/864e5)));
 return {side,animal:list[Math.floor(R()*list.length)],str,at:t}};
C.hamText=h=>h?`${h.animal[0].toUpperCase()+h.animal.slice(1)} of ${h.side} (fortune ${h.str})`:'';
C.hamGlyph=h=>h?GLY[h.animal]||'☾':'';
C.hamLean=h=>!h?'':h.side==='Ny'?'growing and creating: +10% Crafting, Botanist and Alchemist XP':'protection and hunting: +10% Hunter and Study XP, +1 armour';
C.xpLean=function(sk){const h=G().me&&G().me.ham;if(!h)return 1;if(h.side==='Ny'&&(sk==='crafting'||sk==='botanist'||sk==='alchemist'))return 1.1;if(h.side==='Nith'&&(sk==='hunter'||sk==='study'))return 1.1;return 1};
C.derive=function(D,m){const h=m.ham;if(!h)return;D.find=(D.find|0)+h.str;if(h.side==='Nith')D.arm=(D.arm|0)+1};
C.ensureHaming=function(){const g=G(),m=g.me;if(m.ham)return;m.ham=C.hamingAt(m.born||Date.now(),g.name)};

// ---------- the awakening: five bodies, masculine to feminine ----------
const BODYN=['Body 1 (most masculine)','Body 2','Body 3','Body 4','Body 5 (most feminine)'];
let h,makeWin,WINS;
function bodyCanvas(bt,scale){const g=G();const L=Object.assign(SC.lookFromEq({},g.col),{bt});const c=document.createElement('canvas');c.width=c.height=20*scale;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.scale(scale,scale);SC.paintChar(x,L,0,0,false);return c}
function buildAwake(){const W=makeWin('awakeWin','Awakening',{key:'awake',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(720px,96vw)'}});WINS.awake=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';
  b.appendChild(h('div','info','You wake as a Shadow beside the Trunk: a mist with no body and no memory. Choose a body to take. Taking it ends the Shadow, and play begins. The moon you wake under sets your Haming.'));
  const row=h('div','bodies');for(let k=0;k<5;k++){const c=h('button','btn bodyb'+(m.body===k?' accept':''));c.appendChild(bodyCanvas(k,5));c.appendChild(h('div','muted',BODYN[k]));c.onclick=()=>C.takeBody(k);row.appendChild(c)}b.appendChild(row);
  const hm=C.hamingAt(m.ham?m.ham.at:(m.born||Date.now()),g.name);const mp=SC.HUD14?SC.HUD14.moonPhase(hm.at):0;
  b.appendChild(h('div','note',`Tonight's moon: <b>${SC.HUD14?SC.HUD14.moonName(mp):''}</b>. Your Haming: <b>${C.hamGlyph(m.ham||hm)} ${esc(C.hamText(m.ham||hm))}</b>, leaning to ${esc(C.hamLean(m.ham||hm))}.`))}}
C.takeBody=function(k){const g=G(),m=g.me;const first=m.body==null;m.body=SC.clamp(k|0,0,4);C.ensureHaming();UI.close('awake');game().recompute&&game().recompute();G().dirty=true;
 if(first){SC.sfx&&SC.sfx('tame');UI.log(`You take the body, and the Shadow lifts. Your Haming is the ${C.hamText(m.ham)}.`,'good')}else UI.log('You take another body.');game().saveNow&&game().saveNow();C.drawFrame(true)};

// ---------- HUD: the active companion under the party frames, and Haming on the plate ----------
let frameKey='';
C.drawFrame=function(force){const el=$('hudComp');if(!el)return;const pt=C.active(),e=C.activeMon();
 if(!pt){if(frameKey!=='none'){frameKey='none';el.innerHTML='';el.classList.add('isempty')}return}el.classList.remove('isempty');
 const hp=e?Math.max(0,e.hp)/Math.max(1,e.mhp):1;const m=G().me;const far=e?Math.hypot(e.tx-m.x,e.ty-m.y)>SHARE_R:true;const key=[pt.pn,pt.lvl,Math.round(hp*40),e&&e.faint,pt.cmd,far,!!e].join('|');if(key===frameKey&&!force)return;frameKey=key;
 const D=SC.P.petShape(pt);el.innerHTML=`<img src="${SC.portraitURL(D.s,D.c[0],D.c[1],64)}"><div class="cf"><div class="cn">${esc(pt.pn||pt.n)} <small>Lv ${pt.lvl}</small></div><div class="mini"><i style="width:${(hp*100).toFixed(0)}%"></i></div>
  <div class="cs">${e&&e.faint?'<b class="fnt">Fainted</b> · Space beside it to tend':`<span class="cmd">${CMDN[pt.cmd||'follow']}</span> · V to change${far?' · <span class="muted">too far to share</span>':' · sharing'}`}</div></div>`;
 el.title=`${pt.pn||pt.n}: ${CMDN[pt.cmd||'follow']}. Within 30 m your blessings, food and potion effects, buffs and XP are shared with it.`};
let hamKey='';
function drawHam(){const el=$('hvHam');if(!el)return;const m=G().me;const k=m.ham?m.ham.animal+m.ham.side:'';if(k===hamKey)return;hamKey=k;el.textContent=C.hamGlyph(m.ham);el.title=m.ham?`Haming: ${C.hamText(m.ham)}. Leans to ${C.hamLean(m.ham)}.`:''}

UI.build15=function(){h=UI._h;makeWin=UI._makeWin;WINS=UI._WINS;buildAwake();
 const hud=$('hud');const f=h('div','hudel hpanel isempty');f.id='hudComp';f.dataset.hud='party';f.onclick=()=>C.cycleCmd();hud.appendChild(f);
 const v=document.querySelector('#hudVitals .vit .vname');if(v){const s=h('span','ham');s.id='hvHam';v.parentNode.insertBefore(s,v.nextSibling)}
 // Companions window: commands, and the pen
 const pw=WINS.pets;if(pw){const or=pw.render;pw.render=function(){or.apply(this,arguments);const b=pw.body;const pt=C.active();
  const card=h('div','card');card.innerHTML=`<h4 style="margin:0 0 4px">Commands</h4><p class="muted" style="margin:0 0 6px">${pt?esc(pt.pn||pt.n)+' '+CMDD[pt.cmd||'follow']+'.':'Summon a companion to give it commands.'} Within 30 m it shares your blessings, food and potion effects, buffs and XP. If it falls it faints instead of dying; stand by it and press Space to tend it. The others wait in the pen at the Trunk camp, where you swap companions.</p>`;
  if(pt){const bar=h('div','bar2');for(const c of CMDS){const bt=h('button','btn sm'+((pt.cmd||'follow')===c?' accept':''),CMDN[c]);bt.onclick=()=>C.setCmd(c);bar.appendChild(bt)}card.appendChild(bar)}
  b.insertBefore(card,b.children[1]||null);
  if(SC.Rootchest&&SC.Rootchest.active()){const rc=h('div','card');rc.innerHTML='<h4 style="margin:0 0 4px">Rootchest</h4><p class="muted" style="margin:0 0 6px">Never fights. Root it to hide it from creatures where it stands.</p>';const r=SC.Rootchest.cmdRow(h);if(r)rc.appendChild(r);b.insertBefore(rc,card.nextSibling)}
  if(!C.atCamp())b.insertBefore(h('div','note','You are away from the Trunk camp, so you can only call back your companion, not swap it for one in the pen.'),card.nextSibling)}}
 // Skills (Character) window: Haming and body
 const sw=WINS.skills;if(sw){const or=sw.render;sw.render=function(){or.apply(this,arguments);const m=G().me;const b=sw.body;const c=h('div','card hamcard');
  c.innerHTML=m.ham?`<b>${C.hamGlyph(m.ham)} Haming: ${esc(C.hamText(m.ham))}</b><br><span class="muted">Set by the moon you woke under. Fortune raises drop rarity; it leans to ${esc(C.hamLean(m.ham))}.</span>`:'<span class="muted">No Haming yet: take a body first.</span>';
  const bb=h('button','btn sm','Body…');bb.onclick=()=>UI.open('awake');c.appendChild(bb);b.insertBefore(c,b.firstChild.nextSibling)}}};
C.start=function(){const m=G().me;if(m.body==null){setTimeout(()=>{UI.open('awake')},600)}else C.ensureHaming()};
C.tick=function(){const g=G();if(!g||!g.inGame)return;C.drawFrame();drawHam()};
C.shadow=()=>{const m=G().me;return !!m&&m.body==null};
})();
