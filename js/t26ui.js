// mAsh 0.26.0 — windows for traditions, members, seats, start points, wayposts and transit (data in t26core.js).
// H opens Traditions. Space on a member, a seat's notice board, a start point's stone, a waypost's signpost or the
// snared Nisse opens its window.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI,T=SC.T26;const G=()=>SC.G;
const U=SC.T26u={};
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const dots=w=>'●'.repeat(w)+'○'.repeat(3-w);
const bearing=(fx,fy,tx,ty)=>{const a=Math.atan2(ty-fy,tx-fx);return ['east','south-east','south','south-west','west','north-west','north','north-east'][((Math.round(a/(Math.PI/4))%8)+8)%8]};
const silver=n=>SC.silver?SC.silver(n):n+' g silver';
let ctx=null,tab='',hallT=-1,tradSel=-1;

// ---------- prompts and use ----------
U.prompt=function(po){if(SC.D26&&['cave','stair','repair'].includes(po.k))return SC.D26.prompt(po);if(SC.L26&&SC.L26.has(po.k))return SC.L26.prompt(po);if(po.tm){const t=po.tm.t>=0?T.trad(po.tm.t):null;return `<kbd>Space</kbd> Talk to ${esc(po.name)}${t?' · '+esc(t.name):''}`}
 if(po.k==='seat'){const t=T.trad(po.t);return `<kbd>Space</kbd> Read the board: the seat of ${esc(t?t.name:'a tradition')}`}
 if(po.k==='start')return `<kbd>Space</kbd> The ${esc(po.n)} start point`;if(po.k==='way')return `<kbd>Space</kbd> ${esc(po.name)} waypost: rest, water, repair, transit`;
 if(po.k==='snare'){const e=T.ext();return e&&!e.chip?'<kbd>Space</kbd> Free the snared Nisse':'An empty snare'}return ''};
U.use=function(po){const e=T.ext();if(!e)return;if(SC.D26&&['cave','stair','repair'].includes(po.k))return SC.D26.use(po);if(SC.L26&&SC.L26.has(po.k))return SC.L26.use(po);
 if(po.k==='snare'){if(e.chip){UI.log('An empty snare. The Nisse you freed is long gone about its work.');return}rescue();return}
 if(po.tm){const k=po.tm.t+'.'+po.tm.i;if(!e.met[k]){e.met[k]=1;if(po.tm.t>=0)e.known[po.tm.t]=1}}
 ctx={po};tab=po.tm?(po.tm.role==='gate'?'gate':po.tm.role==='trainer'||po.tm.role==='master'?'train':po.tm.role==='jobs'?'jobs':po.tm.role==='cpl'?'talk':'trade'):po.k;UI.open('t26');W26.render()};
function rescue(){const g=G(),m=g.me,e=T.ext();const i=(m.pets||[]).findIndex(p=>p&&SC.isNisse(p.def));if(i<0){UI.log('The snare is empty.');e.chip=1;return}
 e.chip=1;m.nisse=m.nisse||[];if(!m.nisse.includes(i))m.nisse.push(i);SC.P&&SC.P.summon&&SC.P.summon();
 {const NN=['Tomte','Nilsa','Gubbe','Rumpa','Stuvi','Knytt','Pyssling','Grani'];const p=m.pets[i];if(!p.pn){p.pn=NN[(SC.hseed(String(G().world.seed),'nisse')>>>0)%NN.length]}
 UI.log('You tear the old cord from the roots. A small figure tumbles out of the tree, shakes itself and backs away, watching you.','good');
 const say=(t,ms)=>new Promise(r=>setTimeout(()=>{UI.log(t,'good');r()},ms));
 (async()=>{await say(`"Oh. You're not stuck. I was."`,1800);await say('It hesitates, looks back at the tree, then at you.',2200);
  await say(`"I'll walk with you a while, if that's all right. My name's mine to say, so here it is: ${p.pn}."`,2400);
  await say(`${p.pn}: "I'm a Nisse. We're the tree's small folk: we fetch wood and stone, tend what grows, and stack it tidy. We eat what you'd throw away, bark and husks and scraps. Feed us and we work gladly."`,3200);
  await say(`${p.pn}: "Felix came to our grandparents when the world was dim. He taught them to name the bigger light, the Sun. He set them to purpose, kindly, and gave them words. We have worked gladly since."`,4200);
  await say(`${p.pn}: "I'll tell you what I notice as we go. If I talk too much, say so (Journal, Traditions, Hints)."`,4200);SC.C26&&SC.C26.hint('craft')})()}SC.sfx&&SC.sfx('chest_open',{vol:.5});G().dirty=true}

// ---------- the in-world window ----------
let W26=null,WT=null,WH=null;
function build(){const mk=UI._makeWin;
 W26=mk('t26Win','Traveller',{key:'t26',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(720px,96vw)'}});UI._WINS.t26=W26;W26.render=render26;
 WT=mk('tradWin','Traditions',{key:'trads',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(980px,96vw)',height:'min(760px,90vh)'}});UI._WINS.trads=WT;WT.render=renderTrads;
 WH=mk('hallWin','Hall',{key:'hall',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(900px,96vw)',height:'min(760px,90vh)'}});UI._WINS.hall=WH;WH.render=renderHall}
{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{build()}catch(e){console.error(e)}return r}}
const title=(W,s)=>{const h=W.root.querySelector('.wtitle h2');if(h)h.textContent=s};
const tabs=(list)=>`<div class="t26tabs">${list.map(([k,l])=>`<button class="btn sm${tab===k?' hlG':''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
function ideo(t,short){if(!t)return '';const v=t.vices.map(([n,w])=>`<span class="chip t26v" title="vice, weight ${w} of 3">${esc(n)} <i>${dots(w)}</i></span>`).join(''),g=t.virtues.map(([n,w])=>`<span class="chip t26g" title="virtue, weight ${w} of 3">${esc(n)} <i>${dots(w)}</i></span>`).join('');
 const c=t.communal.map(([n,w])=>`<span class="chip t26c" title="communal virtue, weight ${w} of 3">${esc(n)} <i>${dots(w)}</i></span>`).join('');
 return `<div class="t26ideo"><b>Vices</b> ${v}<br><b>Virtues</b> ${g}<br><b>Communal</b> ${c}${short?'':`<br><b>Stances</b> ${t.stances.map(s=>`<span class="chip">${esc(s)}</span>`).join('')}`}</div>`}
function render26(){if(!ctx){W26.body.innerHTML='';return}const po=ctx.po,b=W26.body,m=G().me,e=T.ext();
 if(po.tm){const t=po.tm.t>=0?T.trad(po.tm.t):null;const P=po.tm.prof>=0?T.PROFS[po.tm.prof]:null;title(W26,po.name);
  const L=[];if(['trader','trainer','master'].includes(po.tm.role))L.push(['trade','Trade']);if(po.tm.role==='trainer'||po.tm.role==='master')L.push(['train',po.tm.role==='master'?'Train to Master':'Train']);
  if(po.tm.role==='jobs')L.push(['jobs','Work']);if(po.tm.role==='gate')L.push(['gate','The hall']);if(po.tm.role==='cpl')L.push(['talk','Talk']);if(po.tm.role==='head')L.push(['audience','Audience']);if(po.tm.role==='envoy')L.push(['envoy','Truces and pacts']);if(t){L.push(['gift','Give a gift']);L.push(['about','Their ways'])}if(!L.length)L.push(['about','Their ways']);if(!L.some(x=>x[0]===tab))tab=L[0][0];
  let h=`<div class="t26head"><div><h3>${esc(po.name)}</h3>${t?`<p class="t26rep">${repBar(t.i)}</p>`:''}<p class="dim">${t?esc(t.name)+' · ':''}${P?esc(P.n)+' '+(po.tm.role==='master'?'master':'trainer'):esc({gate:'gatekeeper of the seat',trader:'trader',jobs:'has work to give',folk:'',cpl:''}[po.tm.role]||'')} · ring ${SC.ringAt(po.x,po.y)}</p></div><div class="t26sil">${silver(m.gold)}</div></div>`+tabs(L);
  if(tab==='trade')h+=tradeHTML(po);else if(tab==='train')h+=trainHTML(po);else if(tab==='jobs')h+=jobsHTML(po);else if(tab==='gate')h+=gateHTML(po);else if(tab==='talk')h+=talkHTML(po);else if(tab==='gift')h+=giftHTML(po);else if(tab==='audience')h+=audienceHTML(po);else if(tab==='envoy')h+=standHTML(po,true);
  else h+=t?`<p>${esc(t.name)} grew from ${esc(t.factor)}. Their lands lie in the ${t.half==='N'?'north':'south'}, rings ${t.r0}–${t.r1}.</p>${ideo(t)}<p class="dim">${folkLine(t,po)}</p>`:'<p class="dim">They keep to themselves.</p>';
  b.innerHTML=h}
 else if(po.k==='seat'){const t=T.trad(po.t);title(W26,'Seat of '+t.name);e.known[t.i]=1;
  b.innerHTML=`<p>The seat of <b>${esc(t.name)}</b>. The gatekeeper at the door lets in whoever carries their token of passage.</p>${ideo(t)}<p class="dim">You carry ${T.countOf('tok.'+t.i)} of their tokens. Earn one from their members: trade, or do a job for one.</p><button class="btn" data-a="trads" data-t="${t.i}">Read about them… H</button>${(SC.R26.state().pacts[t.i]||{}).guest?' <button class="btn hlG" data-seatbind="1">Rest and bind here (Guest pact)</button>':''}`}
 else if(po.k==='start'){title(W26,po.n+' start point');const L=T.world();
  b.innerHTML=`<p>One of the four start points round the Trunk. Each can send you to the other three once you have touched their stones.</p>`+L.starts.filter(s=>s.n!==po.n).map(s=>{const k='start:'+s.n;const ok=T.attuned(k);return `<div class="t26row"><span>${esc(s.n)} start point</span><span class="dim">${ok?'free':esc(T.why(k))}</span><button class="btn sm" data-go="${k}" ${ok?'':'disabled'}>Travel</button></div>`}).join('')+(()=>{const A=T.attW();const ws=Object.entries(A.re).filter(([k])=>k[0]==='w').map(([k,a])=>[k,a,Math.max(Math.abs(a[0]-po.x),Math.abs(a[1]-po.y))]).sort((a,b)=>a[2]-b[2]);return ws.length?'<h4>Transit</h4>'+ws.slice(0,20).map(([k,a,d])=>{const ok=T.attuned(k),c=fare(d);return `<div class="t26row"><span>${esc(a[3])} · ring ${a[2]}</span><span class="dim">${ok?'':esc(T.why(k))}</span><b>${silver(c)}</b><button class="btn sm" data-ride="${k}" data-cost="${c}" ${ok&&G().me.gold>=c?'':'disabled'}>Ride</button></div>`}).join(''):''})()}
 else if(po.k==='way'){title(W26,po.name+' waypost');b.innerHTML=wayHTML(po)}
 bind26()}
function folkLine(t,po){const r=SC.rng(SC.hseed(7,'say',t.i,po.tm?po.tm.i:0));const lines=[`"We have held this land for ${t.years} years. ${t.events[t.events.length-1].e[0].toUpperCase()+t.events[t.events.length-1].e.slice(1)} is not forgotten."`,
 `"A guest under our roof is fed${t.communal.some(c=>c[0]==='guest-right')?', as the old law says':''}. After that, we shall see."`,`"Ask at the seat if you want more. Bring a token, or don't come at all."`];return esc(lines[Math.floor(r()*lines.length)])}
// standing
function repBar(t){const R=SC.R26;const v=R.rep(t);const r=R.rung(t);const s=R.state();const tc=s&&s.truces[t];const pc=s&&s.pacts[t]||{};
 return `<span class="t26bar"><i style="left:50%;width:${Math.abs(v)/2}%;${v<0?'transform:translateX(-100%);background:#c0503a':'background:#c8e04a'}"></i></span> <b>${v>0?'+':''}${v}</b> ${esc(r?R.RUNGS[r][0]+' ('+R.RUNGS[r][1]+')':R.band(t))}${tc&&tc.until>Date.now()/1000/((SC.T&&SC.T('day.len'))||1200)?' · truce':''}${pc.trade?' · Trade pact':''}${pc.guest?' · Guest pact':''}`}
function standHTML(po,env){const R=SC.R26,t=po.tm.t,b=R.band(t),r=R.rung(t),s=R.state(),m=G().me;let h='<h4>Standing</h4>';
 if(['Feud','Hostile','Wary'].includes(b)){const c=R.truceCost(t);h+=`<p>They count you ${b}. Terms close the gap to Stranger.</p><div class="t26row"><span>Wergild: silver for the wrongs done</span><b>${silver(c)}</b><button class="btn sm" data-truce="wergild" ${m.gold>=c?'':'disabled'}>Pay</button></div><div class="t26row"><span>An oath: words alone. Cheap, but breaking it costs the most</span><button class="btn sm" data-truce="oath">Swear</button></div>`}
 else h+=`<p class="dim">You stand as ${esc(r?R.RUNGS[r][0]:b)}. ${r<1?'At +15 you become Gest: the gate opens without a token.':r<2?'At +35, Vin: better prices and the Trade pact.':r<3?'At +55, the head can take your sworn deed (Hirdman).':''}</p>`;
 if(env){const pc=s.pacts[t]||{};if(r>=2&&!pc.trade)h+=`<div class="t26row"><span>The Trade pact: 5% off with their vendors, and one item they sell to no one else</span><button class="btn sm hlG" data-pact="trade">Agree</button></div>`;
  if(r>=3&&!pc.guest)h+=`<div class="t26row"><span>The Guest pact: rest and bind at their seat</span><button class="btn sm hlG" data-pact="guest">Agree</button></div>`;if(r<2)h+='<p class="dim">Pacts are offered from Vin (rung 2).</p>'}
 return h}
function giftHTML(po){const m=G().me;const L=[];m.inv.forEach((it,i)=>{if(!it||it.b==='money.silver'||it.b.startsWith('tok.'))return;L.push([i,it,Math.max(1,SC.stats(it).val||1)*(it.k||1)])});L.sort((a,b)=>b[2]-a[2]);
 return `<p class="dim">A gift is a generosity deed. How much it moves them depends on its worth and on their ways.</p>`+L.slice(0,24).map(([i,it])=>`<div class="t26row"><img src="${SC.iconURL(it,32)}"><span>${esc(SC.dispName(it,m.sk))}${it.k>1?' ×'+it.k:''}</span><button class="btn sm" data-gift="${i}">Give</button></div>`).join('')}
function audienceHTML(po){const R=SC.R26,t=po.tm.t,r=R.rung(t),v=R.rep(t);const s=R.state();
 if(r>=3)return `<p>"You are Hirdman of ${esc(T.trad(t).name)}. Our hall is yours."</p><p class="dim">Rungs 4–5, the Allthing and outlawry come after the Alpha.</p>`;
 if(v<55)return `<p>"Earn your place first."</p><p class="dim">An audience for the rung Hirdman (Sworn) needs +55 (you have ${v>0?'+':''}${v}).</p>`;
 return `<p>"You have done well by us. Swear yourself to our cause, and the hall will know you as Hirdman."</p><button class="btn hlG" data-swear="1">Swear the deed</button><p class="dim">Placeholder: the sworn deed is an oath until audiences become binding encounters.</p>`}
// trade
function tradeHTML(po){const m=G().me;if(!SC.R26.canTrade(po.tm.t))return '<p>"We do not trade with you. Not while there is blood between us."</p><p class="dim">Feud: their vendors refuse to trade. A truce or wergild at their gatekeeper or an envoy can start to mend it.</p>';const stock=T.stock(po);const sold=T.bought(po);let h='<div class="t26cols"><div><h4>Theirs</h4>';
 stock.forEach((it,i)=>{if(sold[i])return;const p=T.buyPrice(it,po);h+=`<div class="t26row"><img src="${SC.iconURL(it,32)}"><span>${esc(SC.dispName(it,m.sk))}${it.k>1?' ×'+it.k:''}</span><b>${silver(p)}</b><button class="btn sm" data-buy="${i}" ${m.gold>=p?'':'disabled'}>Buy</button></div>`});
 h+='</div><div><h4>Yours to sell</h4>';const mine=[];m.inv.forEach((it,i)=>{if(!it||it.b==='money.silver'||it.b.startsWith('tok.'))return;const p=T.sellPrice(it,po);if(p>0)mine.push([i,it,p])});mine.sort((a,b)=>b[2]-a[2]);
 h+=mine.slice(0,40).map(([i,it,p])=>`<div class="t26row"><img src="${SC.iconURL(it,32)}"><span>${esc(SC.dispName(it,m.sk))}${it.k>1?' ×'+it.k:''}</span><b>${silver(p)}</b><button class="btn sm" data-sell="${i}">Sell</button></div>`).join('')||'<p class="dim">Nothing they want.</p>';
 return h+`</div></div><p class="dim">Price class ×${SC.R26.classOf(SC.ringAt(po.x,po.y)).toFixed(1)} for this ring; your fortune and standing make it ×${SC.R26.factor(po.tm.t).toFixed(2)} of the markup. Never below an item's value.${po.tm.t>=0?' They value '+SC.R26.valued(po.tm.t).map(k=>SC.ITEMS[k].name).join(', ')+' (10% more).':''} Stock changes every 10 minutes.</p>`}
// training
function trainHTML(po){const P=T.PROFS[po.tm.prof],p=po.tm.prof,e=T.ext();const lv=T.skillLv(p),rank=T.rank(p);const ring=SC.ringAt(po.x,po.y);const skn=SC.SKILLS[P.sk].n;
 let h=`<p><b>${esc(P.n)}</b> · your ${esc(skn)} is level ${lv}${rank?` · you are ${rank==='master'?'a Master':'an Expert'} ${esc(P.n)}`:''}.</p>`;
 if(P.init&&!e.init[P.id])h+=`<div class="t26row"><span>Initiation into the ${esc(P.n)}'s craft (the GDD keeps it locked until then)</span><button class="btn sm hlG" data-init="${P.id}">Be initiated</button></div>`;
 if(po.tm.role==='trainer'){const cost=SC.R26.service(120+ring*10,po.tm.t);h+=rank?`<p class="dim">They have taught you all they can. A master in rings 10–20 trains to Master.</p>`:`<div class="t26row"><span>Train to Expert: needs ${esc(skn)} ${T.EXPERT}; you take the title ${esc(P.n)}</span><b>${silver(cost)}</b><button class="btn sm" data-train="expert" data-cost="${cost}" ${lv>=T.EXPERT&&G().me.gold>=cost?'':'disabled'}>Train</button></div>`}
 else{const cost=SC.R26.service(600+ring*20,po.tm.t);const r3=po.tm.t<0||SC.R26.rung(po.tm.t)>=3;if(!r3&&rank!=='master')return h+`<p>"Masters teach the Sworn. You are not one of ours, not yet."</p><p class="dim">Needs the rung Hirdman (Sworn) with this tradition.</p>`;h+=rank==='master'?'<p class="dim">You are already a Master.</p>':`<div class="t26row"><span>Train to Master: needs Expert and ${esc(skn)} ${T.MASTER}. What Master unlocks is still open in the GDD.</span><b>${silver(cost)}</b><button class="btn sm" data-train="master" data-cost="${cost}" ${rank==='expert'&&lv>=T.MASTER&&G().me.gold>=cost?'':'disabled'}>Train</button></div>`}
 return h+`<p class="dim">Placeholder: mAsh reads ${esc(skn)} for this profession until Ash's ten profession skills exist here.</p>`}
// jobs
function jobsHTML(po){const e=T.ext();const j=T.jobFor(po);const cur=e.jobs.find(x=>x.id===j.id);const B=SC.ITEMS[j.mat];const have=T.countOf(j.mat);
 if(cur&&cur.done)return `<p class="dim">"That was good work. Come back in a while."</p>`;
 if(cur)return `<p>"Bring me ${cur.n} ${esc(B.name)}." You carry ${have}.</p><button class="btn hlG" data-hand="${j.id}" ${have>=cur.n?'':'disabled'}>Hand over ${cur.n} ${esc(B.name)}</button> <button class="btn sm" data-drop="${j.id}">Give it up</button>`;
 return `<p>"I need ${j.n} ${esc(B.name)}. ${silver(j.reward)}${j.t>=0?' and a token of passage':''} for it."</p><button class="btn hlG" data-take="${j.id}" ${e.jobs.filter(x=>!x.done).length>=3?'disabled title="Three jobs at a time"':''}>Take the job</button><p class="dim">Jobs from encounters are parked for Ash until after alpha; mAsh tests them.</p>`}
// the gate
function gateHTML(po){const t=T.trad(po.tm.t);const n=T.countOf('tok.'+t.i);const g=SC.R26.rung(t.i)>=1;const ok=n||g;return `<p>"${g?'You are known here, '+SC.R26.RUNGS[SC.R26.rung(t.i)][0]+'. Go in.':n?'Your token. Good. The hall is yours to walk.':'No token, no hall. Earn one from any of us: trade, or work. Or earn our regard.'}"</p><button class="btn hlG" data-enter="${t.i}" ${ok?'':'disabled'}>Enter the hall</button>`+standHTML(po)}
// Core Progression Locations
function talkHTML(po){const c=po.tm.cpl;const L=T.world();const e=T.ext();e.cpl=e.cpl||{};e.cpl[c]=1;
 if(c==='calgacus')return `<p>"You woke as a Shadow, and you still walk like one. Good. Shadows learn."</p><p>"Four stones stand round the Trunk, north, east, south and west. Touch each, and each will carry you to the others. Beyond them the land belongs to the traditions: forty-one of them, and not one would call the others friends."</p><p class="dim">Placeholder lines until Narrative and Lore writes Calgacus. Start points reached: ${L.starts.filter(s=>T.attuned('start:'+s.n)).length} of 4.</p>`;
 if(c==='felix1')return `<p>A stranger with ink on his fingers looks up from a map. "Felix," he says, and is gone before you can answer, walking outward.</p><p class="dim">The trail to Felix: met briefly in ring 12, again in ring 14 (placeholder).</p>`;
 if(c==='felix2')return `<p>"You followed. Few do." Felix folds the map. "The Bridges are faster than your feet, and the traditions remember everything. Ask at their seats about the roots."</p><p class="dim">Placeholder until Narrative and Lore writes the meeting.</p>`;
 if(c==='trader')return tradeHTML(po);return ''}
// wayposts and transit
function wayHTML(po){const m=G().me,A=T.attW();const here=po.wk;const list=Object.entries(A.re).filter(([k,a])=>k!==here).map(([k,a])=>[k,a,Math.max(Math.abs(a[0]-po.x),Math.abs(a[1]-po.y))]).sort((a,b)=>a[2]-b[2]);
 const du=gearWear(m);
 let h=`<div class="t26row"><span>Sit and rest by the fire</span><button class="btn sm" data-rest="1" ${m.hp<m.mhp||m.mp<m.mmp?'':'disabled'}>Rest</button></div>
 <div class="t26row"><span>Rest on the bench and bind your Renew here${(T.ext().bind||[])[2]===po.name+' waypost'?' (bound)':''}</span><button class="btn sm" data-bind="1">Bind</button></div>
 <div class="t26row"><span>Drink from the trough</span><button class="btn sm" data-drink="1">Drink</button></div>
 <div class="t26row"><span>Repair bench: mend worn gear${du.n?` (${du.n} worn, ${silver(du.cost)})`:''}</span><button class="btn sm" data-repair="${du.cost}" ${du.n&&m.gold>=du.cost?'':'disabled'}>Repair</button></div>
 <h4>Transit</h4><p class="dim">Transit stops are the wayposts and start points you have reached; the fare is 1 g plus √distance ÷ 20, at most 20 g (no vehicle in the Alpha). An outer anchor also needs an unbroken crossing of the ring inside it.</p>`;
 h+=list.length?list.slice(0,30).map(([k,a,d])=>{const ok=T.attuned(k);const cost=fare(d);return `<div class="t26row"><span>${esc(a[3])} · ring ${a[2]} · ${Math.round(d)} tiles ${bearing(po.x,po.y,a[0],a[1])}</span><span class="dim">${ok?'':esc(T.why(k))}</span><b>${silver(cost)}</b><button class="btn sm" data-ride="${k}" data-cost="${cost}" ${ok&&m.gold>=cost?'':'disabled'}>Ride</button></div>`}).join(''):'<p class="dim">No other waypost reached yet.</p>';
 return h}
function fare(d){return Math.min(20,Math.round(1+Math.sqrt(d)/20))}
function gearWear(m){let n=0,cost=0;for(const k in m.eq){const it=m.eq[k];if(it&&it.x&&it.x.du&&it.du!=null&&it.du<it.x.du){n++;cost+=Math.ceil((it.x.du-it.du)/it.x.du*20)}}return {n,cost}}
function ride(key,cost,label){const A=T.attW(),a=A.re[key];const m=G().me;if(!a)return;m.gold-=cost;UI.close('t26');const d=Math.max(Math.abs(a[0]-m.x),Math.abs(a[1]-m.y));const ms=1500;
 const ov=document.createElement('div');ov.className='t26ride';ov.innerHTML=`<div><b>${esc(label||'Riding')}</b><span>to ${esc(a[3])}</span><i><u style="animation-duration:${ms}ms"></u></i></div>`;document.body.appendChild(ov);
 setTimeout(()=>{T.broke();SC.game.teleport(a[0],a[1]+2);ov.remove();UI.log(`You arrive at ${a[3]}.`,'good')},ms)}
function bind26(){const b=W26.body,po=ctx.po,m=G().me,e=T.ext();
 b.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>{tab=x.dataset.tab;render26()});
 b.querySelectorAll('[data-buy]').forEach(x=>x.onclick=()=>{const i=+x.dataset.buy;const it=T.stock(po)[i];const p=T.buyPrice(it,po);if(m.gold<p)return;m.gold-=p;T.bought(po)[i]=1;SC.game.addItem(it);if(po.tm.t>=0&&p>=20)SC.R26.deed(po.tm.t,'trade',1,['trade']);SC.sfx&&SC.sfx('coin',{vol:.5});render26()});
 b.querySelectorAll('[data-sell]').forEach(x=>x.onclick=()=>{const i=+x.dataset.sell;const it=m.inv[i];if(!it)return;const p=T.sellPrice(it,po);m.inv[i]=null;m.gold+=p;if(po.tm.t>=0&&(SC.R26.valued(po.tm.t).includes(it.b)||p>=30))SC.R26.deed(po.tm.t,'trade',1,['trade']);UI.log(`Sold ${SC.dispName(it,m.sk)} for ${silver(p)}.`);UI.refresh&&UI.refresh();render26()});
 b.querySelectorAll('[data-truce]').forEach(x=>x.onclick=()=>{SC.R26.truce(po.tm.t,x.dataset.truce);render26()});
 b.querySelectorAll('[data-pact]').forEach(x=>x.onclick=()=>{SC.R26.pact(po.tm.t,x.dataset.pact);render26()});
 b.querySelectorAll('[data-gift]').forEach(x=>x.onclick=()=>{SC.R26.gift(po,+x.dataset.gift);render26()});
 b.querySelectorAll('[data-swear]').forEach(x=>x.onclick=()=>{SC.R26.swear(po.tm.t);render26()});
 b.querySelectorAll('[data-init]').forEach(x=>x.onclick=()=>{e.init[x.dataset.init]=1;UI.log('You are initiated. The trainer shows you the first secrets of the craft.','good');render26()});
 b.querySelectorAll('[data-train]').forEach(x=>x.onclick=()=>{const c=+x.dataset.cost;if(m.gold<c)return;const P=T.PROFS[po.tm.prof];const rk=x.dataset.train;const lvl=SC.skLv?SC.skLv(m.sk[P.sk]):0;   /* 0.30.19: a training encounter decides it */
  if(SC.Train29)SC.Train29.start({prof:P,rank:rk,cost:c,lvl,need:rk==='master'?T.MASTER:T.EXPERT,onPass:()=>{e.prof[P.id]=rk;render26()}});else{m.gold-=c;e.prof[P.id]=rk;render26()}});
 b.querySelectorAll('[data-take]').forEach(x=>x.onclick=()=>{const j=T.jobFor(po);e.jobs.push(j);UI.log(`Job taken: bring ${j.n} ${SC.ITEMS[j.mat].name} to ${po.name}.`,'good');render26()});
 b.querySelectorAll('[data-drop]').forEach(x=>x.onclick=()=>{e.jobs=e.jobs.filter(j=>j.id!==x.dataset.drop);render26()});
 b.querySelectorAll('[data-hand]').forEach(x=>x.onclick=()=>{const j=e.jobs.find(q=>q.id===x.dataset.hand);if(!j||!T.takeN(j.mat,j.n))return;j.done=1;m.gold+=j.reward;if(j.t>=0)SC.R26.deed(j.t,'service',6,['service']);if(j.t>=0)SC.game.addItem(SC.mkItem('tok.'+j.t,{k:1}));UI.log(`Job done: ${silver(j.reward)}${j.t>=0?' and a token of passage':''}.`,'good');UI.refresh&&UI.refresh();render26()});
 b.querySelectorAll('[data-enter]').forEach(x=>x.onclick=()=>enter(+x.dataset.enter));
 b.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{const k=x.dataset.go;if(!T.attuned(k))return;const A=T.attW();const a=A.re[k];UI.close('t26');T.broke();SC.game.teleport(a[0],a[1]+2);UI.log(`The stone carries you to the ${a[3]}.`,'good')});
 b.querySelectorAll('[data-ride]').forEach(x=>x.onclick=()=>ride(x.dataset.ride,+x.dataset.cost,'Riding the transit'));
 b.querySelectorAll('[data-rest]').forEach(x=>x.onclick=()=>{m.hp=m.mhp;m.mp=m.mmp;UI.log('You rest by the fire. Health and Mana are full.','good');render26()});
 b.querySelectorAll('[data-bind]').forEach(x=>x.onclick=()=>{SC.S26&&SC.S26.bind(po.x,po.y+2,po.name+' waypost');render26()});
 b.querySelectorAll('[data-drink]').forEach(x=>x.onclick=()=>{if(SC.Thirst&&SC.Thirst.has&&SC.Thirst.has(m))SC.Thirst.lift(m);UI.log('Cold water from the trough.','good')});
 b.querySelectorAll('[data-repair]').forEach(x=>x.onclick=()=>{const c=+x.dataset.repair;if(m.gold<c)return;m.gold-=c;for(const k in m.eq){const it=m.eq[k];if(it&&it.x&&it.x.du)it.du=it.x.du}UI.log('Your gear is mended.','good');render26()});
 b.querySelectorAll('[data-seatbind]').forEach(x=>x.onclick=()=>{const m=G().me;m.hp=m.mhp;m.mp=m.mmp;SC.S26&&SC.S26.bind(po.x,po.y+2,'the seat of '+T.trad(po.t).name)});
 b.querySelectorAll('[data-a=trads]').forEach(x=>x.onclick=()=>{tradSel=+x.dataset.t;UI.open('trads');WT.render()})}
// entering a seat: Foyer (1.5–2 s), gatekeeper's check, 1 s bar, the hall
function enter(ti){UI.close('t26');const ov=document.createElement('div');ov.className='t26ride';const t=T.trad(ti);
 ov.innerHTML=`<div><b>The Foyer</b><span>The gatekeeper of ${esc(t.name)} studies your token…</span><i><u style="animation-duration:1700ms"></u></i></div>`;document.body.appendChild(ov);
 setTimeout(()=>{ov.querySelector('span').textContent='You may pass.';const u=ov.querySelector('u');u.style.animation='none';void u.offsetWidth;u.style.animation='';u.style.animationDuration='1000ms';
  setTimeout(()=>{ov.remove();hallT=ti;UI.open('hall');WH.render()},1000)},1700)}

// ---------- the hall (seat interior, placeholder) ----------
function tradPage(t,full){const e=T.ext(),L=T.world();const met=t.members.filter(mm=>e.met[t.i+'.'+mm.i]).length;
 let h=`<div class="t26tp"><p class="t26rep">${repBar(t.i)}</p><p><b>${esc(t.name)}</b>${t.named?'':' <span class="dim">(placeholder name)</span>'} · ${t.half==='N'?'north':'south'} of the line · rings ${t.r0}–${t.r1}${t.eso?' · one of the eight most esoteric':''}</p><p>They grew from ${esc(t.factor)}.</p>${ideo(t)}
 <h4>Chronology · ${t.years} years</h4><div class="t26chron">${t.events.map(ev=>`<div><b>${t.years-ev.y} years ago</b> ${esc(ev.e)}</div>`).join('')}</div>`;
 h+=`<h4>Members · ${met} of 46 met</h4><div class="t26mem">${t.members.map(mm=>{const P=mm.prof>=0?T.PROFS[mm.prof]:null;const seen=e.met[t.i+'.'+mm.i];const ring=SC.ringAt(mm.x,mm.y);
  return `<div class="${seen?'on':''}"><b>${esc(mm.name)}</b> <span class="dim">${P?esc(P.n)+' '+mm.role:esc(mm.role)} · ${full?`ring ${ring}, ${bearing(t.seat.x,t.seat.y,mm.x,mm.y)} of the seat`:'·'}</span></div>`}).join('')}</div>`;return h+'</div>'}
function renderHall(){const t=T.trad(hallT);if(!t){WH.body.innerHTML='';return}title(WH,'Hall of '+t.name);
 WH.body.innerHTML=`<p class="dim">Inside the seat (placeholder: Ash loads a full interior; mAsh shows its record). The roster says where each member lives.</p>`+tradPage(t,true)+`<button class="btn" data-a="leave">Leave the hall</button>`;
 WH.body.querySelector('[data-a=leave]').onclick=()=>UI.close('hall')}

// ---------- Traditions (H) ----------
function renderTrads(){const L=T.world();const e=T.ext();if(!L||!e){WT.body.innerHTML='';return}
 const known=L.TR.filter(t=>e.known[t.i]);const here=T.at(G().me.x,G().me.y);
 let h=`<div class="t26trads"><div class="t26list"><p class="dim">${known.length} of 41 traditions known${here?` · you stand in the lands of <b>${esc(here.name)}</b>`:''}</p>`+L.TR.map(t=>{const k=e.known[t.i];return `<button class="t26it${tradSel===t.i?' on':''}${k?'':' unk'}" data-t="${t.i}">${k?esc(t.name):'Unknown tradition'}<small>${k?`${SC.R26.rep(t.i)>0?'+':''}${SC.R26.rep(t.i)} ${SC.R26.rung(t.i)?SC.R26.RUNGS[SC.R26.rung(t.i)][0]:SC.R26.band(t.i)} · rings ${t.r0}–${t.r1}`:t.half==='N'?'somewhere north':'somewhere south'}</small></button>`}).join('')+'</div><div class="t26page">';
 const t=tradSel>=0?L.TR[tradSel]:null;
 if(t&&e.known[t.i])h+=tradPage(t,false)+`<p class="dim">Seat: ring ${t.seat.ring}, ${bearing(0,0,t.seat.x,t.seat.y)} of the Trunk.</p>`;
 else h+=profPage();
 WT.body.innerHTML=h+'</div></div>';WT.body.querySelectorAll('[data-hints]').forEach(x=>x.onclick=()=>{const e=T.ext();e.hintsOff=!e.hintsOff;renderTrads()});WT.body.querySelectorAll('[data-ep]').forEach(x=>x.onclick=()=>{SC.R26.state().epithet=x.dataset.ep;renderTrads()});WT.body.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{tradSel=tradSel===+x.dataset.t?-1:+x.dataset.t;renderTrads()})}
function profPage(){const e=T.ext();const jobs=e.jobs.filter(j=>!j.done);
 return `<h4>Professions</h4><p class="dim">A profession is a title: train to Expert at one of its trainers (rings 6–10) once its skill is ${T.EXPERT}, then to Master (rings 10–20) at ${T.MASTER}.</p>`+T.PROFS.map((P,p)=>{const r=T.rank(p);return `<div class="t26row"><span><b>${esc(P.n)}</b> <span class="dim">· reads ${esc(SC.SKILLS[P.sk].n)} ${T.skillLv(p)}${P.init?(e.init[P.id]?' · initiated':' · needs initiation'):''}</span></span><b>${r==='master'?'Master':r==='expert'?'Expert':'—'}</b></div>`}).join('')+
 `<h4>Jobs</h4>`+(jobs.length?jobs.map(j=>`<div class="t26row"><span>Bring ${j.n} ${esc(SC.ITEMS[j.mat].name)} to ${esc(j.giver)}</span><span class="dim">you carry ${T.countOf(j.mat)} · ring ${SC.ringAt(j.x,j.y)}, ${bearing(G().me.x,G().me.y,j.x,j.y)}</span></div>`).join(''):'<p class="dim">No jobs. Members marked "has work" give them.</p>')+
 `<h4>Travel</h4>`+travelLines()+honoursHTML()+`<h4>Hints</h4><div class="t26row"><span>First-hours hints from your Nisse${Object.keys(T.ext().hints||{}).length?' · '+Object.keys(T.ext().hints).length+' given':''}</span><button class="btn sm" data-hints="1">${T.ext().hintsOff?'Turn on':'Turn off'}</button></div>${(()=>{const H=(SC.C26&&SC.C26.HINTS)||{};const L=Object.entries(T.ext().hints||{}).sort((a,b)=>a[1]-b[1]).filter(([k])=>H[k]);return L.length?`<details class="t26hlog"><summary>Reread what your Nisse told you (${L.length})</summary>${L.map(([k])=>`<p>“${esc(H[k])}”</p>`).join('')}</details>`:''})()}`}
function honoursHTML(){const R=SC.R26;const ts=R.titles();const s=R.state();const ep=R.epithet();const L=T.world();
 const pos=L.TR.filter(t=>R.rung(t.i)>0).map(t=>`<div class="t26row"><span>${esc(R.RUNGS[R.rung(t.i)][0])} (${esc(R.RUNGS[R.rung(t.i)][1])}) of ${esc(t.name)}</span></div>`).join('');
 return `<h4>Honours</h4>${ts.length?ts.map(n=>`<div class="t26row"><span><b>${esc(n)}</b> <span class="dim">${esc(R.TITLES[n]?R.TITLES[n].why:'')}</span></span>${R.TITLES[n]&&R.TITLES[n].neg?'':`<button class="btn sm${ep===n?' hlG':''}" data-ep="${esc(n)}">${ep===n?'Your epithet':'Use as epithet'}</button>`}</div>`).join(''):'<p class="dim">No titles yet. Deeds earn them: crossing ring 10 on foot, freeing a Nisse, keeping truces.</p>'}${pos||'<p class="dim">No Positions yet: at +15 with a tradition you become its Gest.</p>'}`}
function travelLines(){const A=T.attW();if(!A)return '';const re=Object.values(A.re);const cr=Object.keys(A.cr).map(Number).sort((a,b)=>a-b);
 return `<p class="dim">Anchors reached: ${re.length} (${re.filter(a=>/start point/.test(a[3])).length} start points). Rings crossed unbroken: ${cr.length?cr.join(', '):'none yet'}. ${A.run?`Ring ${A.run.ring} crossing: ${A.run.ok?'unbroken so far':'broken (start again from its inner edge)'}.`:''}</p>`}
false&&addEventListener('keydown',ev=>{/* 0.30.8: Traditions has no hotkey; it lives in the Journal */if(ev.key!=='h'&&ev.key!=='H')return;if(ev.ctrlKey||ev.altKey||ev.metaKey)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!G()||!G().inGame)return;
 ev.preventDefault();if(UI.isOpen('trads'))UI.close('trads');else{UI.open('trads');WT.render()}},true);

// ---------- HUD: quests and jobs ----------
setInterval(()=>{try{const e=T.ext();if(!e)return;const q=document.getElementById('q22q'),j=document.getElementById('q22j');if(!q||!j)return;
 const add=[];if(!e.chip)add.push('Free the Nisse trapped in a tree near where you woke');const L=T.world();if(L){const A=T.attW();const n=L.starts.filter(s=>A.re['start:'+s.n]).length;if(n<4)add.push(`Touch the start points round the Trunk (${n}/4)`);if(!(e.cpl&&e.cpl.calgacus))add.push('Find Calgacus at the north start point');else if(!(e.cpl.felix1))add.push('Follow the trail to Felix (ring 12)');else if(!e.cpl.felix2)add.push('Find Felix again (ring 14)')}
 const qh=add.map(s=>`<div class="t26q">${esc(s)}</div>`).join('');let x=q.querySelector('.t26qs');if(!x){x=document.createElement('div');x.className='t26qs';q.appendChild(x)}if(x._h!==qh){x.innerHTML=qh;x._h=qh}
 const jh=e.jobs.filter(z=>!z.done).map(z=>`<div class="t26q">${esc(SC.ITEMS[z.mat].name)} ${T.countOf(z.mat)}/${z.n} · ${esc(z.giver.split(' of ')[0])}</div>`).join('');let y=j.querySelector('.t26js');if(!y){y=document.createElement('div');y.className='t26js';j.appendChild(y)}if(y._h!==jh){y.innerHTML=jh;y._h=jh}}catch(err){}},1000);
})();
