// mAsh 0.26.1 — Shadows (GDD "Survival and Shadows"): fainting or dying leaves the body where it fell and the player
// rises as a Shadow, a half-speed mist form with no inventory, skills, encounters or interaction.
// - Water: moving through water gathers up to 3 units; passing through a fainted body gives them back, and 2 wake it.
//   The dead can't be woken with water.
// - Tether: full control within 100 tiles of the body; beyond, control drops out 2 s in every 5; at 200 it snaps and
//   forces a respawn that restores nothing and costs skill XP, growing with distance up to a third.
// - Rescuers come to bodies that fainted from thirst or cold where the air is humid enough: a travelling mushroom
//   (about 3 minutes). An active Nisse fetches water (about a minute). Dry, hot or frozen places draw none.
// - Mares hunt Shadows on the surface within 40 tiles and absorb one over 10 s of contact, forcing a respawn;
//   breaking away drains the progress.
// - Renew respawns you at your bound point after 8 s plus 1 s per 1,000 tiles (60 s at most). Carried materials from
//   the biome where the body lay are reclaimed, and equipped gear loses 15% durability. Bind at a waypost's bench
//   (placeholder for resting on furniture); with none, the world centre.
// Before this, mAsh revived the dead at the world centre for 20% of their silver.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const game=()=>SC.game;
const S=SC.S26={};let st=null,last=null,mare=null,resc=null,renew=null,cut=0;
const now=()=>Date.now();
const COLD=/frost|glacier|tundra|rime|snow|ice|taiga|nifl/i,DRY=/badland|ember|ash ?waste|dune|cinder|scorch|surt|muspel/i;
S.on=()=>!!st;S.state=()=>st;
function ext(){return SC.T26?SC.T26.ext():null}
function save(){const e=ext();if(e)e.s26=st?{k:st.kind,why:st.why,bx:st.bx,by:st.by,bi:st.bi,at:st.at,w:st.water}:null}
function biomeName(x,y){const W=G().world;const b=W.biome(x,y);return (SC.BIOMES[b]&&SC.BIOMES[b].name)||''}
S.down=function(kind,why){const g=G(),m=g&&g.me;if(!m||st)return !!st;if(g.inside)return false;
 st={kind,why:why||'',bx:m.x,by:m.y,bi:g.world.biome(m.x,m.y),at:now(),water:0};m.hp=0;m.ails=[];mare=null;renew=null;
 const name=biomeName(m.x,m.y);const humid=(why==='thirst'||why==='cold')&&!DRY.test(name)&&!COLD.test(name);
 resc=null;if(kind==='faint'&&why!=='cold'&&why!=='heat'){if((m.nisse||[]).length)resc={by:'nisse',t:now()+60000};else{const cl=COLD.test(name)?'hare':DRY.test(name)?'beetle':humid?'mushroom':null;if(cl)resc={by:cl,t:now()+180000,sx:m.x+12,sy:m.y-8}}}
 if(kind==='dead')S.pole(m,why);
 SC.sfx&&SC.sfx('die');g.closeEnc=true;g.dirty=true;
 UI.log(kind==='dead'?'You die. You rise from your body as a Shadow. The dead are not woken with water: Renew, or find an ally.':(why==='cold'||why==='heat')?`You faint from the ${why==='cold'?'cold':'heat'}. Unless your body is ${why==='cold'?'warmed (a fire within 3 tiles of it)':'cooled (water beside it)'}, it dies in 3 minutes. Renew, or find help.`:`You faint${why==='thirst'?' from thirst':''}. You rise as a Shadow beside your body. As a Shadow, seeking water is the quickest way back: carry 2 units to it. Your body also recovers slowly while your Shadow touches it${resc?resc.by==='nisse'?'; your Nisse is fetching water':', and something stirs nearby':''}.`,'bad');
 try{UI.closeAll&&UI.closeAll()}catch(e){}save();panel();return true};
function wake(how){const m=G().me;m.hp=Math.max(1,Math.round(m.mhp*.3));m.mp=Math.max(m.mp|0,Math.round(m.mmp*.3));if(SC.Thirst&&SC.Thirst.has&&SC.Thirst.has(m))SC.Thirst.lift(m);
 SC.game.teleport(st.bx,st.by);st=null;mare=null;resc=null;renew=null;save();panel();UI.log(how||'You slip back into your body and wake.','good');SC.sfx&&SC.sfx('chest_open',{vol:.5})}
function respawn(opts){const g=G(),m=g.me,e=ext();const ns=SC.C26&&SC.C26.nearestStart(st.bx,st.by);const b=(e&&e.bind)||(ns?[ns.x,ns.y+2,'the '+ns.n+' start point']:[g.world.spawn[0],g.world.spawn[1],'the world centre']);if(opts.reclaim&&e)e.bodyMark=[st.bx,st.by,Date.now()];
 if(opts.reclaim){let n=0;const pole=st.kind==='dead'?S.poleAt(st.bx,st.by):null;for(let i=0;i<m.inv.length;i++){const it=m.inv[i];if(!it)continue;const B=SC.ITEMS[it.b];if(B&&B.bi===st.bi&&/^(fl|fa|mi|mat|ore)\./.test(it.b)){if(pole)pole.bag.push(SC.pack?SC.pack(it):it);m.inv[i]=null;n++}}if(n)UI.log(pole?`${n} stack${n>1?'s':''} of this biome's materials stay in the bag at your Grave Pole.`:`The ground takes back ${n} stack${n>1?'s':''} gathered where your body lay.`,'bad')
  for(const k in m.eq){const it=m.eq[k];if(it&&it.x&&it.x.du&&it.du!=null)it.du=Math.max(0,Math.round(it.du-it.x.du*.1))}}
 if(opts.restore){m.hp=Math.round(m.mhp*.5);m.mp=Math.round(m.mmp*.5)}else{m.hp=Math.max(1,Math.round(m.mhp*.15));m.mp=0}
 if(opts.mark&&e){e.marks=(e.marks||0)+1;UI.log(`The snap leaves its mark on you: born, dying, reborn (${e.marks} mark${e.marks>1?'s':''}). Your skills keep their progress.`,'bad')}
 if(SC.T26)SC.T26.broke();st=null;mare=null;resc=null;renew=null;save();SC.game.teleport(b[0],b[1]);panel();UI.log(`${opts.why} You wake at ${b[2]}.`,opts.restore?'good':'bad')}
S.renew=function(){if(!st||renew)return;const g=G(),m=g.me,e=ext();const ns=SC.C26&&SC.C26.nearestStart(st.bx,st.by);const b=(e&&e.bind)||(ns?[ns.x,ns.y]:[g.world.spawn[0],g.world.spawn[1]]);const d=Math.max(Math.abs(st.bx-b[0]),Math.abs(st.by-b[1]));renew=now()+Math.min(60000,8000+d)};
S.bind=function(x,y,label){const e=ext();if(!e)return;e.bind=[x,y,label];UI.log(`You will Renew at ${label}.`,'good')};
// ---------- the Shadow's world ----------
S.tick=function(){const g=G();if(!g||!g.inGame||!st)return;const m=g.me;const t=now();const dt=last?Math.min(500,t-last):100;last=t;
 const d=Math.max(Math.abs(m.x-st.bx),Math.abs(m.y-st.by));
 // water
 if(g.world.tile(m.x,m.y)===SC.TK.WATER||g.world.tile(m.x,m.y)===SC.TK.SHORE){st._wt=(st._wt||0)+dt;if(st._wt>800&&st.water<3){st.water++;st._wt=0;UI.log(`You gather water (${st.water} of 3).`)}}
 if(d<=1&&st.kind==='faint'&&st.water>0){if(st.water>=2){wake('The water wakes your body. You slip back in.');return}}
 // tether
 if(d>=200){respawn({why:'The tether snaps.',mark:true});return}
 // cold or heat: the body dies after 3 minutes unless warmed or cooled
 if(st.kind==='faint'&&(st.why==='cold'||st.why==='heat')){const W=g.world;let ok=false;if(st.why==='cold'){for(const po of W.nearbyPois(st.bx,st.by,3))if(po.k==='fire')ok=true}else{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(W.tile(st.bx+dx,st.by+dy)===SC.TK.WATER)ok=true}
  if(ok){wake(st.why==='cold'?'The fire\'s heat reaches your body. You wake, shivering.':'The cool water revives your body.');return}
  if(t-st.at>=180000){st.kind='dead';S.pole(m,st.why);UI.log(`Your body ${st.why==='cold'?'freezes':'burns'} past saving. You are dead: Renew, or wait for an ally.`,'bad');save()}}
 // a body fainted from thirst recovers slowly while its Shadow touches it
 if(st.kind==='faint'&&st.why==='thirst'){if(d<=0){st._touch=(st._touch||0)+dt;if(st._touch>=90000){wake('Your Shadow lies down in your body, and slowly it stirs.');return}}}
 cut=d>100&&((t/1000)%5)<2?1:0;
 // rescuers
 if(resc&&t>=resc.t){wake(({nisse:'Your Nisse trickles water over your lips. You wake.',mushroom:'A travelling mushroom settles on your body and soaks it with dew. You wake.',hare:'A frost hare curls against your body, licking snowmelt onto your lips. You wake.',beetle:'A desert beetle tips the dew from its back onto your lips. You wake.'})[resc.by]);return}
 // Mares: surface only, from 20 s on
 if(!g.inside&&t-st.at>20000){if(!mare){const a=((st.bx*31+st.by*17)%360)*Math.PI/180;mare={x:m.x+Math.cos(a)*34,y:m.y+Math.sin(a)*34,prog:0}}
  const dx=m.x-mare.x,dy=m.y-mare.y,dd=Math.hypot(dx,dy);if(dd<=40){const sp=2.2*dt/1000;if(dd>.8){mare.x+=dx/dd*Math.min(sp,dd);mare.y+=dy/dd*Math.min(sp,dd)}}
  if(dd<=1.2){mare.prog+=dt;if(mare.prog>=10000){respawn({why:'The Mare swallows your Shadow.',restore:false});return}}else mare.prog=Math.max(0,mare.prog-dt*2)}
 if(renew&&t>=renew){respawn({why:'You Renew.',reclaim:true,restore:true});return}
 panel()};
setInterval(()=>{try{S.tick()}catch(e){console.error(e)}},100);
// half speed, and control drops out on a stretched tether
{const o=SC.ailSlowK;SC.ailSlowK=m=>o(m)*(st?.5:1)}
{const o=SC.ailRooted;SC.ailRooted=m=>(o?o(m):false)||(st&&cut)}
// thirst and cold faint instead of killing
{const T=SC.Thirst;if(T&&T.faint)T.faint=function(m){S.down('faint','thirst')}}
// no inventory, skills, encounters or interaction while a Shadow
const BLOCK=new Set([' ','e','E','f','F','q','Q','r','R','g','G','i','I','k','K','y','Y','b','B','z','Z','x','X','1','2','3','4','5','6','7','8','9','0','u','U','c','C','p','P','o','O','l','L']);
addEventListener('keydown',e=>{if(!st)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;if(BLOCK.has(e.key)){e.preventDefault();e.stopImmediatePropagation();if(!S._nag||now()-S._nag>2500){S._nag=now();UI.log('A Shadow can only move. Carry water to your body, or Renew.')}}},true);
addEventListener('mousedown',e=>{if(st&&e.button===2){e.preventDefault();e.stopImmediatePropagation()}},true);
// ---------- drawing: the body where it fell, the Mare, the rescuer ----------
S.drawBody=function(R,ents,look,cu,cs){if(!st)return;const bx=st.bx*16,by=st.by*16;
 ents.push({y:st.by+.005,f:()=>{R.alpha=1;R.quadBig(R.playerBig(look,cu,cs,0,0),bx-4.8,by-4,25.6,25.6,.32,.3,.42,0)}});
 if(mare)ents.push({y:mare.y,f:()=>{if(SC.Art22)SC.Art22.draw(R,{n:'Mare',s:'blob',c:['#402040','#201020']},mare.x*16,mare.y*16,mare.x>G().me.x,.7,.55,.9,1)}});
 if(resc&&resc.by!=='nisse'){const RS={mushroom:['Sporeling','blob',['#a08060','#604030']],hare:['Frost hare','blob',['#e8eef4','#a0b0c0']],beetle:['Desert beetle','blob',['#b08840','#604010']]}[resc.by];const k=1-Math.max(0,(resc.t-now())/180000);const x=resc.sx+(st.bx-resc.sx)*k,y=resc.sy+(st.by-resc.sy)*k;ents.push({y,f:()=>{if(SC.Art22)SC.Art22.draw(R,{n:RS[0],s:RS[1],c:RS[2]},x*16,y*16,x>st.bx,1,1,1,0)}})}};
// ---------- the Shadow panel ----------
function panel(){let el=document.getElementById('s26');if(!st){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='s26';el.className='hudel hpanel';document.body.appendChild(el)}
 const m=G().me;const d=Math.max(Math.abs(m.x-st.bx),Math.abs(m.y-st.by));const t=now();
 const h=`<h5>${st.kind==='dead'?'Dead · spirit'+(m.ham?' of your Haming, a translucent '+esc(m.ham.animal):''):'Fainted · Shadow'}</h5>
 <div>Body ${Math.round(d)} m away${d>100?` · <b class="bad">tether stretched${d>150?', near snapping':''}</b>`:''}</div>
 ${st.kind==='faint'?`<div>Water <b>${'●'.repeat(st.water)}${'○'.repeat(3-st.water)}</b> · 2 wake the body</div>`:'<div class="muted">The dead are not woken with water.</div>'}
 ${resc?`<div>${{nisse:'Your Nisse fetches water',mushroom:'A travelling mushroom is coming',hare:'A frost hare is coming',beetle:'A desert beetle is coming'}[resc.by]} · ${Math.ceil((resc.t-t)/1000)} s</div>`:''}${st.kind==='faint'&&(st.why==='cold'||st.why==='heat')?`<div class="bad">Body dies in ${Math.max(0,Math.ceil((st.at+180000-t)/1000))} s unless ${st.why==='cold'?'warmed':'cooled'}</div>`:''}
 ${mare?`<div class="${mare.prog>0?'bad':''}">A Mare ${Math.hypot(m.x-mare.x,m.y-mare.y)<=40?'hunts you':'roams nearby'}${mare.prog>0?` · ${Math.round(mare.prog/100)}%`:''}</div>`:''}
 <button class="btn sm" id="s26renew" ${renew?'disabled':''}>${renew?`Renewing… ${Math.ceil((renew-t)/1000)} s`:'Renew'}</button>`;
 if(el._h!==h){el.innerHTML=h;el._h=h;const b=el.querySelector('#s26renew');if(b)b.onclick=()=>S.renew()}}
// ---------- the Grave Pole (GDD 25 Dec 2026) ----------
// Dying outright raises a carved pole where you died; after a Renew it keeps this biome's materials in its bag. One pole
// per 50 × 50 m: a later death there reuses it. Space beside it to read the runes and take the bag back.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
S.poles=()=>{const e=ext();if(!e)return [];return e.poles=e.poles||[]};
S.poleAt=(x,y)=>S.poles().find(p=>Math.floor(p.x/50)===Math.floor(x/50)&&Math.floor(p.y/50)===Math.floor(y/50));
S.pole=function(m,why){let p=S.poleAt(m.x,m.y);const g=G();const others=(g.others?[...g.others.values()]:[]).filter(o=>Math.hypot(o.x-m.x,o.y-m.y)<=50).length;
 const cause={thirst:'thirst',cold:'the cold',heat:'the heat'}[why]||why||'wounds';const nm=(SC.G.nick||SC.G.name||'a traveller');
 const line=`${nm}${m.ham?', '+m.ham.animal+' of '+m.ham.side:''}, fell to ${cause} in ${biomeName(m.x,m.y)}.`;
 if(!p){p={x:m.x,y:m.y,bag:[],runes:[],fellow:0};S.poles().push(p)}p.runes.unshift(line);p.runes=p.runes.slice(0,6);if(others)p.fellow=1;
 UI.log(`A ${p.fellow?'Fellowship ':''}Grave Pole rises where you fell, carved with runes: "${line}"`,'bad');G().dirty=true};
S.usePole=function(p){const m=G().me;let n=0;while(p.bag.length){const raw=p.bag[0];const it=SC.unpack?SC.unpack(raw):raw;if(!SC.game.give||!SC.game.give(it))break;p.bag.shift();n++}
 UI.log(`The Grave Pole's runes read: ${p.runes.map(r=>'"'+r+'"').join(' · ')}${n?` You take back ${n} stack${n>1?'s':''}.`:p.bag.length?' Your bag is too full to take the rest.':''}`,'good')};
addEventListener('keydown',e=>{if(e.key!==' '||st)return;const g=G();if(!g||!g.inGame)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;const m=g.me;
 const p=S.poles().find(p=>Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y))<=1);if(!p)return;e.preventDefault();e.stopImmediatePropagation();S.usePole(p)},true);
{const V=SC.Village;if(V&&V.begin){const ob=V.begin;V.begin=function(R,x0,y0,x1,y1){const r=ob.apply(this,arguments);try{const M=V.M;for(const p of S.poles()){if(p.x<x0-2||p.x>x1+2||p.y<y0-2||p.y>y1+2)continue;const o=M[p.fellow?'notice_board':'signpost'];if(o){const s=p.fellow?1.2:1;V.q.push([o,p.x*16+8-o.w*s/2,p.y*16+15-o.h*s,o.w*s,o.h*s,p.y+.99])}}}catch(e){}return r}}}
// restore a Shadow after reload
setInterval(()=>{const e=ext();if(e&&e.s26&&!st&&G().inGame){const s=e.s26;st={kind:s.k,why:s.why,bx:s.bx,by:s.by,bi:s.bi,at:now()-30000,water:s.w|0};resc=null}},1500);
})();
