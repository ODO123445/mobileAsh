// mAsh v0.21.17 — the HUD relaid after the Ash In-game UI canvas (10 Dec 2026), on its golden grid
// (spacing 13/21/34/55/89, sizes 55/89/144/233/377):
// name plate top left (233 × 89); a tall conditions pill under it (55 × 233); an Updates and events window beside it
// (344 × 144) that appears when something happens, grows slime-mould strands to what each event touches, then dries back;
// the location plate top centre; a square see-through mini-map top right (144, 233 or 377; the corner grip cycles them)
// with the distance to the Trunk; the clock at half the mini-map's size to its top left; Quests, Jobs and Players under
// the mini-map; chat and log bottom right (377 × 233); alerts just above the bottom bar; small key links bottom left.
// The compass strip, the group frames under the plate and the panel buttons are gone, as on the canvas.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const esc=s=>UI.esc(s);
const H22=SC.HUD22={};
const SIZES=[144,233,377];
H22.mapSize=()=>SIZES[SC.clamp(UI.S.mini22==null?1:UI.S.mini22|0,0,2)];
let built=false;
H22.build=function(){if(built||!document.body.classList.contains('ui22'))return;built=true;UI._seeThru=true;UI._mimg=null;const h=UI._h,hud=$('hud');
 // name plate
 const v=$('hudVitals');v.classList.add('plate22');const sub=h('div','psub');sub.id='hvSub22';v.querySelector('.vname').after(sub);
 v.title='Character (C)';v.addEventListener('click',e=>{if(e.target.closest('.hpbtn,.cond'))return;UI.toggle('skills')});
 // conditions pill: the plate's condition chips move into it
 const pill=h('div','hudel hpanel');pill.id='hudConds';pill.dataset.hud='vitals';pill.innerHTML='<div class="cl">Conditions</div>';const hb=$('hvBuffs');pill.prepend(hb);hud.appendChild(pill);
 // updates and events
 const ev=h('div','hudel hpanel');ev.id='hudEvents';ev.innerHTML='<div class="eh"><span>Updates · Events</span><button class="btn sm" title="Show the last events again">Replay</button></div><div class="el"></div>';hud.appendChild(ev);
 ev.querySelector('button').onclick=()=>H22.replay();
 const ms=document.createElementNS('http://www.w3.org/2000/svg','svg');ms.id='mould22';hud.insertBefore(ms,hud.firstChild);
 // quests, jobs, players: the party list moves in here
 const q=h('div','hudel hpanel');q.id='hudQuests';q.dataset.hud='party';q.innerHTML='<h5>Quests</h5><div id="q22q"></div><h5>Jobs</h5><div id="q22j"></div><h5>Players</h5><div id="q22p"></div>';hud.appendChild(q);
 q.querySelector('#q22p').appendChild($('hudParty'));q.addEventListener('click',e=>{if(e.target.closest('h5'))UI.toggle('diary')});
 // mini-map grip and Trunk line
 const mini=$('hudMini');const gr=h('button','mgrip','⤡');gr.title='Mini-map size (144, 233 or 377)';gr.onclick=e=>{e.stopPropagation();UI.S.mini22=((UI.S.mini22==null?1:UI.S.mini22)+1)%3;UI.saveSettings();H22.layout()};mini.appendChild(gr);
 // chat heading
 const ch=$('hudChat');const chh=h('div','chh','Chat');ch.prepend(chh);
 // alerts above the bar
 const al=h('div','hudel hpanel');al.id='hudAlert';al.innerHTML='<b>Alert</b> · <span></span>';hud.appendChild(al);
 // key links
 const lk=h('div','hudel');lk.id='hudLinks22';lk.dataset.hud='menu';
 for(const [t,k,w] of [['Character','C','char22'],['Bag','B','qbag'],['Inventory','I','inv'],['Skills','U','gifts'],['Spells','Y','book'],['Craft','K','craft'],['Quick-craft','⇧K','qcraft'],['Journal','J','diary'],['Map','M','map'],['Pastimes','O','games'],['Tent','G','tent'],['Settings','Esc','settings']]){const a=h('a','',`${t} <kbd>${k}</kbd>`);a.href='#';a.onclick=e=>{e.preventDefault();UI.toggle(w)};lk.appendChild(a)}
 hud.appendChild(lk);
 // the old captions give way to the events window; old saved positions don't fit the new layout
 try{const o=JSON.parse(localStorage.getItem('mash.ui')||'null');if(o&&o.els&&!localStorage.getItem('mash.hud22')){for(const id of ['hudVitals','hudParty','hudBiome','hudMini','hudLog','hudChat','hudMenu','hudTarget','hudPrompt'])delete o.els[id];localStorage.setItem('mash.ui',JSON.stringify(o));localStorage.setItem('mash.hud22','1')}}catch(e){}
 H22.layout();addEventListener('resize',H22.layout);setInterval(H22.tick,500)};
H22.layout=function(){const m=H22.mapSize();const r=document.documentElement.style;r.setProperty('--m22',m+'px');r.setProperty('--clk22',Math.round(m/2)+'px');
 const cv=$('mini');if(cv){cv.style.width=cv.style.height=m+'px'}H22.mould()};

// ---------- the plate's second line ----------
H22.plate=function(){const g=G(),m=g&&g.me;if(!m)return;const lv=m.sk.reduce((a,b)=>a+b,0);const ham=m.ham?` · Haming: ${m.ham.side} · ${m.ham.animal}`:'';
 const t=`Level ${lv}${ham} · ◉ ${m.gold|0}`;const e=$('hvSub22');if(e&&e.textContent!==t)e.textContent=t};

// ---------- quests and jobs ----------
H22.panel=function(){const g=G(),m=g&&g.me;if(!m)return;const ring=SC.ringAt(m.x,m.y);
 const qs=[];if(!g.metElder&&!(m.flags&&m.flags.elder))qs.push('Talk to the Elder Ashling at the Trunk');qs.push(`Walk outward: reach ring ${Math.min(26,ring+1)}`);
 const qh=qs.map(s=>`<div>${esc(s)}</div>`).join('');if($('q22q')._h!==qh){$('q22q').innerHTML=qh;$('q22q')._h=qh}
 const js=[];for(const [pi,p] of (m.pets||[]).entries())if(p&&p.def===SC.NISSE&&(m.nisse||[]).includes(pi))js.push(`${esc(p.pn||p.n)} · ${esc(p.job||'gathering')}`);const pt=m.pet>=0&&m.pets[m.pet]&&m.pets[m.pet].def!==SC.NISSE?m.pets[m.pet]:null;
 const jh=(js.length?js.map(s=>`<div>${s}</div>`).join(''):'<div class="muted">No Nisse at work</div>')+(pt?`<div>${esc(pt.pn||pt.n)} · following</div>`:'');if($('q22j')._h!==jh){$('q22j').innerHTML=jh;$('q22j')._h=jh}
 const alone=!$('hudParty').children.length;$('q22p').classList.toggle('alone',alone)};

// ---------- updates and events ----------
const EV=[];let evShown=0,evT=0;H22.events=()=>EV;
const TARGET=[[/thirst/i,['hudConds','orbHp']],[/brings you|Nisse|delivers/i,['hudQuests']],[/companion|affinity|eats|♥/i,['hudQuests']],[/nearby|hostile|appears|ambush|wolf|creature/i,['hudMini']],[/Entered /,['hudBiome']],[/health|faint|hurt|bleed|poison|burn/i,['orbHp']],[/magic|mana/i,['orbMp']],[/rose to|level|Expert/i,['hudAlert']]];
H22.event=function(msg,cls){const tg=[];for(const [re,t] of TARGET)if(re.test(msg)){tg.push(...t);break}EV.push({msg,cls,tg,t:performance.now()});while(EV.length>200)EV.shift();
 if(/rose to|reached|level \d|Expert/i.test(msg))H22.alert(msg);H22.showEvents()};
// 0.30.20: the window holds the last 60 seconds of events (at least three), growing to twice its height, then scrolling (asked 31 Dec 2026)
H22.showEvents=function(replay){const ev=$('hudEvents');if(!ev)return;const t0=performance.now()-60000;let L=EV.filter(e=>e.t>=t0);if(L.length<3)L=EV.slice(-3);if(!L.length)return;
 const el=ev.querySelector('.el');const atEnd=el.scrollHeight-el.scrollTop-el.clientHeight<8;el.innerHTML=L.map((e,i)=>`<div class="${e.cls||''}" data-i="${i}">${esc(e.msg)}</div>`).join('');if(atEnd||!ev.classList.contains('show'))el.scrollTop=el.scrollHeight;ev.classList.add('show');evShown=performance.now();evT=replay?performance.now():evT;H22.mould(true)};
H22.replay=()=>H22.showEvents(true);
H22.alert=function(msg){const a=$('hudAlert');if(!a)return;a.querySelector('span').textContent=msg.replace(/^.*?(\b[A-Z][a-z]+ rose to \d+).*$/,'$1')+(/rose to/.test(msg)?' · a gift point to spend (U)':'');a.classList.add('show');clearTimeout(a._t);a._t=setTimeout(()=>a.classList.remove('show'),6000)};
// slime-mould strands grow from each event line to what it touches, then dry back with the window
let mouldT=0;
H22.mould=function(grow){const sv=$('mould22'),ev=$('hudEvents');if(!sv||!ev)return;if(!ev.classList.contains('show')){sv.innerHTML='';return}if(grow)mouldT=performance.now();
 const rows=[...ev.querySelectorAll('.el div')].slice(-3);const L=EV.slice(-3);let s='';
 rows.forEach((row,i)=>{const e=L[i];if(!e)return;const r=row.getBoundingClientRect();for(const id of e.tg){const t=$(id);if(!t||t.classList.contains('off'))continue;const q=t.getBoundingClientRect();if(!q.width)continue;
  const sx=r.right>q.left?r.left:r.right,sy=r.top+r.height/2;const ex=q.left>r.right?q.left:q.right<r.left?q.right:q.left+q.width/2,ey=q.top>r.bottom?q.top:q.bottom<r.top?q.bottom:q.top+q.height/2;
  const mx=(sx+ex)/2+(i-1)*18,my=(sy+ey)/2+((sx*7+ey)%40-20);const d=`M${sx.toFixed(0)},${sy.toFixed(0)} Q${mx.toFixed(0)},${my.toFixed(0)} ${ex.toFixed(0)},${ey.toFixed(0)}`;
  s+=`<path class="mstr" d="${d}" pathLength="100"/><circle class="mnode" cx="${ex.toFixed(0)}" cy="${ey.toFixed(0)}" r="3.5"/>`}});
 sv.innerHTML=s;sv.classList.remove('grow');void sv.getBoundingClientRect();sv.classList.add('grow')};
const oLog=UI.log;UI.log=function(msg,cls){const r=oLog.apply(this,arguments);try{if(document.body.classList.contains('ui22'))H22.event(String(msg),cls)}catch(e){}return r};
H22.tick=function(){if(!G()||!G().inGame)return;H22.plate();H22.panel();const ev=$('hudEvents');
 if(ev&&ev.classList.contains('show')&&performance.now()-evShown>11000&&!ev.matches(':hover')){ev.classList.remove('show');H22.mould()}};
// the mini-map: unexplored ground is see-through so the world shows behind it
const oMini=UI.drawMini;UI.drawMini=function(){const r=oMini.apply(this,arguments);try{if(document.body.classList.contains('ui22')){const g=G(),m=g.me;const e=$('hmCoord');if(e&&m){const d=Math.round(SC.dist(m.x,m.y));const a=Math.atan2(-m.y,-m.x)*180/Math.PI;const arr='→↘↓↙←↖↑↗'[((Math.round(a/45)%8)+8)%8];e.textContent=`${d.toLocaleString()} m from the Trunk ${arr}`}}}catch(e){}return r};
const oInit=UI.initHud;UI.initHud=function(){const r=oInit.apply(this,arguments);try{H22.build()}catch(e){console.error(e)}return r};
})();
