// mAsh 0.30.23 — select what you click (asked 31 Dec 2026). Clicking a tile with a creature, person or structure selects
// it and opens a small panel beside it: Speak With, Attack, Move, Enter, Offer Tribute (each greyed out where it makes no
// sense). Clicking an aggressive creature still attacks at once, and clicking empty ground still walks.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G,game=()=>SC.game;const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const S=SC.Sel31={cur:null};
const ENTER=/stair|cave|door|hall|ruin|dungeon|delve|hollow|shack|tent|cavern|gate/i;
function pick(tx,ty){const g=G(),W=g.world;const mo=game().monAt?game().monAt(tx,ty):null;
 if(mo){const mine=!!mo.owner&&mo.owner===g.myId;const nisse=SC.isNisse(mo.def);const calm=mo.calm||mo.tame;
  const D=mo.custom||SC.monDef(mo.def)||{};const name=mo.pname||mo.pn||SC.monName&&SC.monName(D,mo.lvl)||D.n||'Creature';
  if(!mo.owner&&!nisse&&!calm)return null;   // aggressive: the click attacks, as before
  return {k:mo.owner?(mine?'pet':'other'):nisse?'nisse':'creature',mo,x:mo.tx,y:mo.ty,name,D}}
 const tt=W.tents&&W.tents.size?W.tentAt(tx,ty):null;if(tt)return {k:'structure',tent:tt,x:tt.x,y:tt.y+(tt.size-1)/2,name:'Tent',enter:true};
 const po=W.poi(tx,ty);if(!po||po.k==='col'||po.k==='snare')return null;
 if(po.k==='npc'){const K=SC.NPCKINDS&&SC.NPCKINDS[po.kind];return {k:'npc',po,x:po.x,y:po.y,name:po.n||po.name||(K&&K.n)||'Someone'}}
 const label=po.k==='start'?(po.n||'')+' start point':(po.name||po.n||({chest:'Chest',ore:'Ore',hole:'Hole',fire:'Campfire',way:'Waypost'}[po.k])||String(po.k||'Place')).replace(/^./,c=>c.toUpperCase());
 return {k:'structure',po,x:po.x,y:po.y,name:label,enter:ENTER.test(String(po.k)+' '+(po.name||''))}}
function nearTile(x,y){const g=G(),W=g.world,m=g.me;let best=null,bd=1e9;for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=x+dx,ny=y+dy;try{if(W.solid(nx,ny))continue}catch(e){}const d=Math.abs(nx-m.x)+Math.abs(ny-m.y);if(d<bd){bd=d;best=[nx,ny]}}return best||[x,y]}
function close(){const p=document.getElementById('sel31');if(p)p.remove();S.cur=null}
S.close=close;
function tribute(t,panel){const m=G().me;const opts=m.inv.map((it,i)=>[it,i]).filter(([it])=>it&&!(SC.ITEMS[it.b]||{}).noTrade);
 if(t.k==='creature'||t.k==='nisse'){close();game().planTo(...nearTile(t.x,t.y));const iv=setInterval(()=>{const g=G();if(!g.path||!g.path.length){clearInterval(iv);const d=Math.max(Math.abs(t.x-g.me.x),Math.abs(t.y-g.me.y));if(d<=2)game().action('tame');else UI.log('Get within two tiles to offer it food.','bad')}},250);return}
 const box=panel.querySelector('.s31trib');box.innerHTML=opts.length?`<div class="dim">Offer what?</div>${opts.slice(0,24).map(([it,i])=>`<button class="s31ti" data-i="${i}" title="${esc(SC.dispName(it,m.sk))}"><img src="${SC.iconURL(it,32)}" alt=""></button>`).join('')}`:'<div class="dim">You carry nothing to offer.</div>';
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;const it=m.inv[i];if(!it)return;const nm=SC.dispName(it,m.sk);game().consume(i,1);const val=Math.max(1,Math.round((SC.ITEMS[it.b].val||1)*(1+(it.r|0))/4));
  if(t.k==='npc'){const tr=t.po.trad!=null?t.po.trad:(t.po.tr!=null?t.po.tr:-1);if(tr>=0&&SC.R26)SC.R26.deed(tr,'tribute',Math.min(6,val),['generosity']);UI.log(`You offer ${nm} to ${t.name}. ${tr>=0?'It is remembered.':'They thank you.'}`,'good')}
  else UI.log(`You leave ${nm} at the ${t.name.toLowerCase()} as a tribute.`,'good');try{game().done&&game().done()}catch(e){}close()})}
function open(t){close();S.cur=t;const p=document.createElement('div');p.id='sel31';const own=t.k==='pet';const isNisse=t.mo&&SC.isNisse(t.mo.def);
 const can={speak:t.k==='npc'||(isNisse&&(own||t.k==='nisse')),attack:t.k==='creature'||t.k==='nisse',move:true,enter:t.k==='structure',tribute:t.k!=='other'&&!own};
 if(own&&isNisse)can.tribute=false;
 const A=[['speak','Speak With','💬'],['attack','Attack','⚔'],['move','Move','➜'],['enter','Enter','⌂'],['tribute','Offer Tribute','✦']];
 p.innerHTML=`<div class="s31h">${esc(t.name)}<small>${esc({pet:'your companion',other:'a companion',nisse:'a wild Nisse',creature:'calm for now',npc:'a person',structure:'a place'}[t.k]||'')}</small></div><div class="s31a">${A.map(([k,n,g])=>`<button class="btn sm" data-a="${k}"${can[k]?'':' disabled'}><span>${g}</span> ${n}</button>`).join('')}</div><div class="s31trib"></div>`;
 document.body.appendChild(p);place(p,t);
 p.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.a;
  if(a==='speak'){close();if(isNisse&&own){const P=G().me.pets;let i=P.findIndex(x=>x&&SC.isNisse(x.def)&&x.pn===t.mo.pname);if(i<0)i=P.findIndex(x=>x&&SC.isNisse(x.def));SC.Nis31.talk(i)}else game().planTo(t.x,t.y)}
  else if(a==='attack'){close();game().planTo(t.x,t.y)}
  else if(a==='move'){close();game().planTo(...nearTile(t.x,t.y))}
  else if(a==='enter'){close();game().planTo(t.x,t.y)}
  else if(a==='tribute')tribute(t,p)})}
function place(p,t){const s=game().tileScreen&&game().tileScreen(t.x,t.y);if(!s)return;const w=p.offsetWidth||210,h=p.offsetHeight||150;let x=s[0]+26,y=s[1]-h/2;if(x+w>innerWidth-8)x=s[0]-26-w;p.style.left=Math.max(8,x)+'px';p.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px'}
S.click=function(tx,ty){const g=G();if(!g||!g.inGame||G().inside)return false;const t=pick(tx,ty);if(!t){close();return false}
 if(S.cur&&S.cur.x===t.x&&S.cur.y===t.y&&document.getElementById('sel31')){close();return true}open(t);return true};
// keep the panel beside its target; close it when the target is gone, far off, or on Escape
setInterval(()=>{const p=document.getElementById('sel31');if(!p||!S.cur)return;const t=S.cur;if(t.mo){const mo=G().mons.get(t.mo.id);if(!mo){close();return}t.x=mo.tx;t.y=mo.ty}const m=G().me;if(Math.max(Math.abs(t.x-m.x),Math.abs(t.y-m.y))>30){close();return}place(p,t)},120);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('sel31')){close();e.stopImmediatePropagation()}},true);
})();
