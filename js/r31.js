// mAsh 0.30.21 — a round of interface changes (asked 31 Dec 2026):
//  • Body and look and the Appearance window are gone (body type moves to Settings → Character)
//  • the bag tooltip gains a "Compared with equipped" column for gear
//  • the Compendium gets a ◂ expander that widens it over Inspect
//  • achievements and player metrics for Settings → Character
//  • Co-op session: players with their link round-trip time, how the link is secured, the seed, and an invite link that
//    opens the game and joins with the code
//  • encounter portraits show the creature or person you meet, at the art's full resolution
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const $=id=>document.getElementById(id);const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
// ---------- Appearance removed ----------
{const oT=UI.toggle,oO=UI.open;UI.toggle=function(k){if(k==='look')return;return oT.apply(this,arguments)};UI.open=function(k){if(k==='look')return;return oO.apply(this,arguments)}}
setTimeout(()=>{const w=$('lookWin');if(w)w.remove()},1500);
// ---------- Compared with equipped ----------
const LBL=[['atk','Attack'],['arm','Armour'],['magic','Magic'],['hp','Health'],['mp','Mana'],['find','Find'],['light','Sight'],['gath','Gathering']];
{const oTip=UI.tip;UI.tip=function(it,x,y){oTip.apply(this,arguments);try{const g=G(),m=g&&g.me;if(!m||!it)return;const B=SC.ITEMS[it.b];if(!B||!B.slot||B.slot==='bag')return;
  const isEq=Object.values(m.eq||{}).includes(it);if(isEq)return;let eq=m.eq[B.slot];if(B.slot==='trinket'){eq=m.eq.trinket||m.eq.trinket2||null}
  const t=$('tip');const a=SC.stats(it),e=eq?SC.stats(eq):{};const rows=[];for(const [k,l] of LBL){const va=+a[k]||0,ve=+e[k]||0;if(!va&&!ve)continue;const d=Math.round((va-ve)*10)/10;rows.push(`<div class="tcr"><span>${l}</span><b>${ve||'—'}</b><i class="${d>0?'up':d<0?'dn':''}">${d>0?'+'+d:d<0?d:'='}</i></div>`)}
  const col=`<div class="tipcmp"><h5>Compared with equipped</h5>${eq?`<div class="tcn" style="color:${SC.RARCOL[eq.r|0]}">${esc(SC.dispName(eq,m.sk))}</div>`:'<div class="dim">Nothing worn there.</div>'}<div class="tch dim">${eq?'Worn now · change if equipped':'If equipped'}</div>${rows.join('')||'<div class="dim">No stat changes.</div>'}</div>`;
  t.innerHTML=`<div class="tip2"><div class="tipmain">${t.innerHTML}</div>${col}</div>`;const r=t.getBoundingClientRect();t.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x+16))+'px';t.style.top=Math.max(8,Math.min(innerHeight-r.height-8,y+12))+'px'}catch(err){}}}
// ---------- Compendium expander ----------
setInterval(()=>{const c=$('compWin');if(!c)return;const inInv=UI.FS&&UI.FS.cur==='inv';let b=c.querySelector(':scope>.c31cx');if(!inInv){if(b)b.remove();return}
 const wide=SC.UI25&&SC.UI25.invMode==='comp';if(!b){b=document.createElement('button');b.className='c31cx';c.appendChild(b);b.onclick=()=>SC.UI25.setInvMode(SC.UI25.invMode==='comp'?null:'comp')}
 b.textContent=wide?'▸':'◂';b.title=wide?'Narrow the Compendium and show Inspect again':'Widen the Compendium over Inspect'},400);
// leaving the Inventory tab puts its columns back
setInterval(()=>{if(SC.UI25&&SC.UI25.invMode&&UI.FS&&UI.FS.cur!=='inv')SC.UI25.setInvMode(null)},800);
// ---------- achievements and metrics ----------
UI.achievements=function(){const g=G(),m=g&&g.me;if(!m)return [];const rec=SC.J30?SC.J30.all():[];const has=re=>rec.some(e=>re.test(e.m));const e=SC.T26&&SC.T26.ext?SC.T26.ext():{};const lv=m.sk.reduce((a,b)=>a+b,0);const fog=g.fog;let area=0;try{area=fog.walked?fog.walked():0}catch(err){}
 const ring=SC.RING&&SC.RING.ringAt?SC.RING.ringAt(m.x,m.y):0;const prof=e&&e.prof?Object.values(e.prof):[];
 return [['First breath','Wake by the Trunk.',true],['Ariel freed','Free the Nisse trapped in a tree.',!!(e&&e.chip)],['A friend in fur','Have an animal companion.',(m.pets||[]).some(p=>p&&!SC.isNisse(p.def))],
  ['Hand-made','Craft something.',has(/craft|made|Quick-crafting/i)],['Expert','Train to Expert in a profession.',prof.includes('expert')||prof.includes('master')],['Master','Train to Master.',prof.includes('master')],
  ['Rising','Reach level 25.',lv>=25],['Seasoned','Reach level 100.',lv>=100],['Far from home','Stand in ring 8 or beyond.',ring>=8],['Hunter','Win ten fights.',rec.filter(x=>/defeat|slain|kill/i.test(x.m)).length>=10],
  ['Collector','File 25 finds in the Compendium.',((m.comp&&Object.keys(m.comp).length)||0)>=25],['Stone-touched','Touch all four start points.',(e&&e.touched&&Object.keys(e.touched).length>=4)||false]].map(([n,d,done])=>({n,d,done:!!done}))};
UI.metrics=function(){const g=G(),m=g&&g.me;if(!m)return [];const rec=SC.J30?SC.J30.all():[];const c=k=>rec.filter(e=>e.c===k).length;const first=rec.length?rec[0].t:Date.now();const lv=m.sk.reduce((a,b)=>a+b,0);
 const days=Math.max(0,Math.floor((Date.now()-first)/864e5));let walked='—';try{walked=(g.fog.walked?g.fog.walked():0).toLocaleString()+' m²'}catch(e){}
 return [['Level',String(lv)],['Silver',(m.gold|0)+' g'],['Explored',walked],['Companions',String((m.pets||[]).length)],['Events recorded',rec.length.toLocaleString()],['Fights',String(c('combat'))],['Things gathered',String(c('gather'))],['Crafts and builds',String(c('craft'))],['Places found',String(c('travel'))],['Record kept for',days?days+' days':'today']]};
// ---------- Co-op session ----------
async function linkStats(){const N=SC._NET&&SC._NET();const out=[];if(!N||!N.peer||!N.peer.connections)return out;
 for(const [pid,list] of Object.entries(N.peer.connections)){for(const c of list){const pc=c.peerConnection;if(!pc||!c.open)continue;let rtt=null,path='direct';try{const st=await pc.getStats();let pair=null;st.forEach(r=>{if(r.type==='candidate-pair'&&(r.nominated||r.selected)&&r.state==='succeeded')pair=r});
   if(pair){if(pair.currentRoundTripTime!=null)rtt=Math.round(pair.currentRoundTripTime*1000);const lc=st.get(pair.localCandidateId),rc=st.get(pair.remoteCandidateId);if((lc&&lc.candidateType==='relay')||(rc&&rc.candidateType==='relay'))path='relay'}}catch(e){}
  out.push({id:pid.replace(/^mash-/,''),rtt,path});break}}return out}
UI.coopInfo=function(p){const g=G();const card=document.createElement('div');card.className='card c31coop';const seed=g.world?g.world.seedStr:'';const link=g.code?location.origin+location.pathname+'?join='+encodeURIComponent(g.code):'';
 card.innerHTML=`<h4>This session</h4><div class="c31kv"><span>Role</span><b>${g.isHost?'Host (your browser runs the world)':'Guest'}</b><span>Seed</span><b>${esc(seed)}</b><span>Players</span><b class="c31n">${(g.peerList||[]).length||1} of 8</b><span>This copy</span><b><span class="v30b"></span></b><span>Build</span><b>${esc((SC.BUILD||{}).ver||'?')} · ${esc(String((SC.BUILD||{}).root||'').slice(0,12))}</b><span>Guests</span><b>${SC.BUILD_POLICY==='mark'?'any build, marked when unverified':'official build only'}</b></div>
  <h4 style="margin-top:10px">Players and pings</h4><div class="c31pl">…</div>
  <h4 style="margin-top:10px">Security</h4><p class="dim">Every script and stylesheet carries a fingerprint the browser checks before running it, and the page allows code only from the game's own site. Browsers link directly over WebRTC, encrypted end to end (DTLS and SRTP); the code's host part is a random id, and the host's browser alone decides what happens, so a guest can't change the world on their own. A relay, if used, only passes on encrypted traffic. Only share the code or link with people you want in your world.</p>
  ${link?`<h4 style="margin-top:10px">Invite link</h4><p class="dim">Opens mAsh and joins this session with the code. The person still picks or makes a character first.</p><div class="c31row"><input readonly value="${esc(link)}"><button class="btn c31cp">Copy link</button></div>`:''}`;
 p.appendChild(card);const cp=card.querySelector('.c31cp');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(link).then(()=>cp.textContent='Copied!',()=>{card.querySelector('input').select();cp.textContent='Ctrl+C'})}catch(e){card.querySelector('input').select()}};
 const fill=async()=>{if(!card.isConnected)return;const S=await linkStats();const L=g.peerList||[{n:g.name,me:true}];const pl=card.querySelector('.c31pl');
  pl.innerHTML=L.map(q=>{const s=S.find(x=>x.id===q.id)||(!g.isHost&&q.host?S[0]:null);const bvs=q.me?(SC.Verify?SC.Verify.state:''):(SC.Verify&&SC.Verify.peers.get(q.id));const bvt=q.me?(SC.Verify?SC.Verify.text():''):bvs?(bvs.ok?'✓ '+bvs.why:'✗ '+bvs.why):(g.isHost?'build not reported':'checked by host');
  return `<div class="c31p"><b>${esc(q.nk||q.n)}<small class="c31bv${bvs&&bvs.ok===false?' bad':''}">${esc(bvt)}</small></b><span class="dim">${q.me?'you':q.host?'host':'guest'}</span><i>${q.me?'—':s&&s.rtt!=null?s.rtt+' ms'+(s.path==='relay'?' · relay':' · direct'):g.isHost||q.host?'measuring…':'via host'}</i></div>`}).join('');card.querySelector('.c31n').textContent=L.length+' of 8';setTimeout(fill,2000)};fill()};
// the invite link: ?join=CODE fills the title's join box and joins once a character is chosen
{const q=new URLSearchParams(location.search).get('join');if(q){let tries=0;const t=setInterval(()=>{tries++;const g=G();if(g&&g.inGame||tries>240){clearInterval(t);return}const inp=$('joinIn'),b=$('joinBtn');if(!inp||!b)return;if(inp.value!==q){inp.value=q;inp.classList.add('c31inv');const e=$('titleErr');if(e)e.textContent='Invite link: choose or make a character, and you will join this session.'}
  if(!b.disabled&&b.offsetParent&&!t._clicked&&document.querySelector('.charSel.on, .chars .on, [data-char].on')){t._clicked=1;b.click()}},500)}}
// ---------- encounter portraits: the one you meet, at full resolution ----------
const hook=()=>{const g=SC.game;if(!g||!g.portrait||g.portrait._r31)return!!(g&&g.portrait&&g.portrait._r31);const o=g.portrait;
 g.portrait=function(cv,e){try{const S=UI.S;if(!(S&&S.feat&&S.feat.cpor===false)){const W=G().world;let po=e.npc||W.poi(e.x,e.y);const K=po&&po.kind>=0?SC.NPCKINDS[po.kind]:null;
   const hum=po&&(po.t==='hum'||(K&&(K.t==='hum'||(SC.isHumanoidShape&&SC.isHumanoidShape(K.s)))))&&po.special!=='sapling';
   if(hum&&K&&SC.Army22&&SC.Army22.on()&&SC.npcLook){const L=SC.npcLook(po,K);L.arch=SC.Army22.npcArch?SC.Army22.npcArch(po.kind):L.arch;const c=SC.Army22.canvas(L,0,128);cv.width=c.width;cv.height=c.height;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0);cv.classList.add('por31');{const k=Math.max(1,Math.floor(192/cv.width));cv.style.width=cv.width*k+'px';cv.style.height=cv.height*k+'px'}return}
   const D=e.mon!=null?SC.monDef(e.mon):(K?{n:K.n,s:K.s,c:K.c}:null);if(D&&SC.Art22&&SC.Art22.fullCanvas){const c=SC.Art22.fullCanvas(D);if(c){cv.width=c.width;cv.height=c.height;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0);cv.classList.add('por31');{const k=Math.max(1,Math.floor(192/cv.width));cv.style.width=cv.width*k+'px';cv.style.height=cv.height*k+'px'}return}}}}catch(err){}
  return o.apply(this,arguments)};g.portrait._r31=1;return true};
if(!hook()){const t=setInterval(()=>{if(hook())clearInterval(t)},300)}
})();
