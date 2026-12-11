// mAsh 0.21.13 — the Rootchest, a companion that carries things (decided 7 Dec 2026).
// Feed 1 Heartsap to a placed Storage Chest at the Trunk camp and it wakes, growing root-legs, with its contents.
// It follows you alongside your companion; what it carries doesn't count towards your weight, but a full chest
// walks slower and can fall behind. Within 2 tiles, E opens it. If creatures make it faint, it spills a few stacks
// into a crate beside it, and you tend it back up with Space like any companion. Its contents are kept in your save.
(function(){
'use strict';
const SC=globalThis.SC;const G=()=>SC.G,UI=()=>SC.UI,g=()=>SC.game;
const RC=SC.Rootchest={};
// ---------- the sprite: a small iron-bound chest on root-legs ----------
SC.SHAPES16.push('rootchest');
const oPaint=SC.paintCreature;SC.paintCreature=function(gx,shape,c0,c1,ox,oy){if(shape!=='rootchest')return oPaint.apply(this,arguments);
 const P=(c,x,y,w,h)=>{gx.fillStyle=c;gx.fillRect(ox+x,oy+y,w||1,h||1)};const D=SC.shade(c0,-35),L=SC.shade(c0,25),root='#5a4028';
 P(root,2,12,2,3);P(root,1,14,2,1);P(root,12,12,2,3);P(root,13,14,2,1);P(root,7,13,2,2);P(root,6,14,1,1);P(root,9,14,1,1);   // root-legs
 P(c0,2,5,12,8);P(L,3,6,10,1);P(D,2,11,12,1);P(D,2,5,12,1);P(c0,3,2,10,3);P(L,4,2,8,1);   // body and lid
 P(c1,2,4,12,1);P(c1,4,5,1,8);P(c1,11,5,1,8);P(c1,7,6,2,3);P('#2a1a0c',7,7,2,1);   // iron bands and lock
 P('#7ae09a',6,3,1,1);P('#7ae09a',9,3,1,1);   // a faint green waking glow
 return true};
// ---------- which companions are out: your one companion, your Nisse, and your Rootchest ----------
const P=SC.P;const oOut=P.out;P.out=function(){const m=G().me;const L=oOut();const i=m.box;if(i!=null&&i>=0&&m.pets[i]&&SC.isBox(m.pets[i].def)&&!L.includes(m.pets[i]))L.push(m.pets[i]);return L};
const oSum=P.summon;P.summon=function(){const m=G().me;if(!G().inGame||!m)return;const L=P.out();if(!L.length){g().pushReq(['dismiss']);return}
 g().pushReq(['summon',L.map(pt=>{const o={def:pt.def,lvl:pt.lvl,custom:pt.custom||null,pn:pt.pn||pt.n,cu:pt.cu||'',fx:pt.fx||null,cmd:pt.cmd||'follow'};if(SC.isBox(pt.def)&&pt.box){o.items=pt.box.items||[];o.size=pt.box.n||24;o.pi=m.pets.indexOf(pt);o.bcmd=pt.bcmd||'follow'}return o})])};
// choosing a Rootchest in the Companions window calls it out or sends it home, without replacing your companion
const oSet=P.setPet;P.setPet=function(i){const m=G().me;const pt=m.pets[i];if(pt&&SC.isBox(pt.def)){
 if(m.box===i){m.box=-1;UI().log(`${pt.pn||'Your Rootchest'} goes home to the camp.`);if(G().chest&&String(G().chest.key).startsWith('pet:'))g().closeChest()}
 else{if(SC.Comp15&&!SC.Comp15.atCamp()){UI().log(`${pt.pn||'Your Rootchest'} is waiting at the Trunk camp. Go back to the camp to call it.`,'bad');return}m.box=i;UI().log(`${pt.pn||'Your Rootchest'} follows you.`,'good')}
 G().dirty=true;P.summon();UI().refresh&&UI().refresh();return}return oSet(i)};
// ---------- messages from the host ----------
RC.onAwoke=function(d){const m=G().me;if(m.pets.length>=12){UI().log('You have no room for another companion (12 max): the chest settles back to sleep.','bad');return}
 const items=(d.items||[]).map(a=>a||0);m.pets.push({def:SC.CHESTPET,lvl:1,n:'Rootchest',pn:'Rootchest',cu:'',box:{n:d.size||24,items}});m.box=m.pets.length-1;
 SC.sfx&&SC.sfx('tame');UI().log('The chest stirs, roots uncurling beneath it. Your Rootchest follows you now (E to open it when you\'re close).','good');G().dirty=true;P.summon()};
RC.onBox=function(d){const m=G().me;const pt=m.pets[d[0]|0];if(!pt||!SC.isBox(pt.def))return;pt.box=pt.box||{n:24};pt.box.items=(d[1]||[]).map(a=>a||0);G().dirty=true};
// ---------- E: open the Rootchest beside you ----------
RC.near=function(){const g0=G();const m=g0.me;let best=null,bd=99;for(const mo of g0.mons.values()){if(!mo.owner||mo.owner!==g0.myId||mo.pen||String(mo.id).startsWith('pen')||!SC.isBox(mo.def))continue;const d=Math.max(Math.abs(mo.tx-m.x),Math.abs(mo.ty-m.y));if(d<=2&&d<bd){bd=d;best=mo}}return best};
RC.open=function(mo){const g0=G();if(g0.chest)g().closeChest();SC.sfx&&SC.sfx('chest_open');const key='pet:'+mo.id;
 g0.chest={key,x:mo.tx,y:mo.ty,storage:true,box:mo.id,kind:'misc.chest',items:null,t0:performance.now()};g().pushReq(['open',key]);UI().open('inv');UI().open('chest')};
// ---------- 0.21.26 commands: follow, stay, root (it roots in place and creatures can't see it) ----------
RC.CMDS={follow:['Follow','follows you, and never runs after creatures'],stay:['Stay','waits where it is'],root:['Root','roots itself in place, hidden from creatures']};
RC.active=function(){const m=G().me;const i=m.box;return i!=null&&i>=0&&m.pets[i]&&SC.isBox(m.pets[i].def)?m.pets[i]:null};
RC.setCmd=function(c){const pt=RC.active();if(!pt){UI().log('Your Rootchest is at the camp.','bad');return}pt.bcmd=c;g().pushReq(['boxcmd',c]);UI().log(`${pt.pn||'Your Rootchest'} ${RC.CMDS[c][1]}.`);G().dirty=true;if(UI().isOpen('chest'))UI().refresh&&UI().refresh();if(UI().isOpen('pets'))UI().refresh&&UI().refresh()};
RC.cmdRow=function(h){const pt=RC.active();if(!pt)return null;const row=h('div','seg rccmd');for(const k of ['follow','stay','root']){const b=h('button',(pt.bcmd||'follow')===k?'on':'',RC.CMDS[k][0]);b.title=RC.CMDS[k][1];b.onclick=()=>RC.setCmd(k);row.appendChild(b)}return row};
// ---------- the chest window: wake a Storage Chest at camp ----------
RC.canAwaken=function(){const g0=G();const C=g0.chest;if(!C||C.local||C.box||!C.storage||C.camp||C.tent||(C.kind&&C.kind!=='misc.chest'))return false;return true};
RC.awaken=function(){const g0=G(),m=g0.me;const C=g0.chest;if(!RC.canAwaken())return;if(SC.Comp15&&!SC.Comp15.atCamp()){UI().log('Chests only wake at the Trunk camp.','bad');return}
 const i=m.inv.findIndex(x=>x&&x.b==='mat.heartsap');if(i<0){UI().log('You need 1 Heartsap to wake it.','bad');return}
 const it=m.inv[i];if((it.k|0)>1)it.k--;else m.inv[i]=null;g().pushReq(['awaken',C.key]);g0.chest=null;UI().close('chest');g().recompute&&g().recompute()};
})();
