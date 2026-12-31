// mAsh — UI: themes, HUD, windows, containers, drag-to-craft, compendium, encounters, settings, map
(function(){
'use strict';
const SC=globalThis.SC;const UI=SC.UI={};
const $=id=>document.getElementById(id);
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
UI.esc=esc;
const G=()=>SC.G;const game=()=>SC.game;

// ---------- themes ----------
const TH=[['Ash','#061f45','#4474b5','#ffad7a','#289300','#ad4200','#0f4691'],['Seidr','#1b1410','#6e5530','#e0a845','#6a4a18','#5a2418','#2a1f17'],['Seidr Ember','#1c1410','#8a5428','#f08a3a','#7a3a10','#5a2418','#2a1c14'],
 ['DhakhaR','#1c0f0e','#5a2a22','#e04a3a','#a01010','#5a1a1a','#2a1512'],['Raaka','#15131f','#3a3560','#f0a050','#8a2a6a','#6a1e2e','#2a2540'],['ashenius','#1e1418','#5a3040','#e05a80','#7a1a3a','#8a3020','#2e2228'],
 ['JereKuusela','#10141c','#303848','#f08070','#2a8a3a','#7a2020','#20242e'],['Searica','#1a1614','#5a3a2a','#e07a4a','#b0582a','#7a2a1e','#2e2622'],['Wackymole','#12161e','#2a3a5a','#e0a040','#8a7a20','#6a1e2a','#2a3a5e'],
 ['ninebyte','#1a0c10','#6a1a24','#ff3a4a','#e01040','#8a3a10','#2e1416'],['JPValheim','#0c1420','#203050','#e0c040','#5a3a5a','#6a2030','#1a2840'],['Haloa','#1a1c20','#707880','#50d0d0','#4a7a80','#7a3a2a','#3a4048'],
 ['Zeall','#14120e','#3a3020','#f0c040','#3a4a8a','#7a3a2a','#2a2420'],['MrBungles','#141618','#3a4040','#c8c8c8','#4a5050','#5a2a2a','#2a2e30'],['Cooties','#101418','#2a3a3a','#60d0b0','#2a6a5a','#7a1a30','#203040'],
 ['Arbby','#0e1210','#202a20','#f0e040','#8a8a10','#6a1e1e','#1e2a28'],['Fire','#1a0e1e','#4a1a4a','#f07a6a','#b02a5a','#8a2a1a','#3a1a40'],['BriGamesAU','#121218','#6a2a5a','#f050e0','#1a8a8a','#b02a5a','#2a1a28'],
 ['Hobo','#141414','#909090','#50d080','#2a6a40','#7a2a2a','#2a3a3a'],['Stone and Iron','#141213','#6e5c54','#d8c0a8','#8a2a20','#6a1e18','#2a1a18'],['Slate','#17110c','#6a4a30','#d27a3a','#3fae6a','#9a3a12','#2a1c12'],['AvatarOfKu','#1a1210','#5a3020','#f08020','#a04010','#7a2a1a','#2e1e18']];
UI.THEMES=TH.map(t=>({n:t[0],bg:t[1],line:t[2],gold:t[3],accept:t[4],close:t[5],btn:t[6],panel:SC.mix(t[1],t[2],.12),panel2:SC.mix(t[1],t[2],.2),ink:'#ece4d4',muted:SC.mix('#ece4d4',t[1],.38)}));
UI.applyTheme=function(name){const t=UI.THEMES.find(x=>x.n===name)||UI.THEMES[0];document.body.classList.toggle('th-stone',t.n==='Stone and Iron');document.body.classList.toggle('th-slate',t.n==='Slate');const r=document.documentElement.style;
 for(const k of ['bg','panel','panel2','line','gold','ink','muted','accept','close','btn'])r.setProperty('--'+k,t[k])};

// ---------- settings ----------
const HUDIDS={vitals:['hudVitals'],orbs:['orbHp','orbMp'],party:['hudParty'],biome:['hudBiome'],mini:['hudMini'],menu:['hudMenu'],log:['hudLog'],chat:['hudChat'],hot:['hudHot'],prompt:['hudPrompt'],target:['hudTarget']};
const HUDKEYS=[['vitals','Character plate','Name, level, silver and active buffs (top left).'],['orbs','Health & magic orbs','The half-circle health and magic gauges either side of the hotbar.'],['party','Party','Other players in your world, with their health.'],['biome','Biome banner','The realm name and danger level when you enter a new biome.'],
 ['mini','Minimap','Round map of explored land around you.'],['menu','Menu buttons','Shortcut buttons for bag, compendium, skills, map and settings.'],['log','Event log','Loot, experience and story messages.'],
 ['chat','Chat','Messages from other players. Press T to type.'],['hot','Action bar','Interact, Dig, Blink, Bamf, Quaff, skills 4–6, potion and food quick slots 7–9, Tent and Spellbook, with the Stamina bar under it.'],['compass','Compass','A strip pointing to the Trunk and the nearest Branch (top centre).'],['dial','Sun and moon dial','Time of day and the real moon phase (beside the minimap).'],['prompt','Interaction prompt','Tells you what Space will do right now.'],['target','Target portrait','Portrait, level and health of the creature you face.']];
UI.DEF={theme:'Slate',fsMenu:true,hud:{vitals:'show',orbs:'show',party:'show',biome:'show',mini:'show',menu:'show',log:'show',chat:'show',hot:'show',prompt:'show',target:'show',compass:'show',dial:'show'},ovMode:'off',ovA:.45,qbagFirst:true,vol:.15,volV:1,mute:false,master:1,sfx:.7,muteAll:false,secretPaint:false,
 feat:{daynight:true,canopy:true,lights:true,fog:true,dmg:true,names:true,autopick:true,keycheck:true,blood:true,tameall:true,mist:true,camsnap:true,vignette:true,edgeblur:true,gtex:true,ttex:true,wtex:true,cart:true,army:true,cpor:true,nat:true,fungi:true,wood:true,route:false},zoom:.5,zoomV:1,autosave:true};
UI.S=JSON.parse(JSON.stringify(UI.DEF));
UI.loadSettings=function(){try{const s=JSON.parse(localStorage.getItem('mash.settings')||'null');if(s){UI.S=Object.assign(JSON.parse(JSON.stringify(UI.DEF)),s);UI.S.hud=Object.assign({},UI.DEF.hud,s.hud||{});UI.S.feat=Object.assign({},UI.DEF.feat,s.feat||{});if(!s.volV){if(s.vol===.5||s.vol==null)UI.S.vol=.15;UI.S.volV=1}if(!s.zoomV){UI.S.zoom=.5;UI.S.zoomV=1}if(!s.hudV){for(const k in UI.S.hud)if(UI.S.hud[k]==='auto')UI.S.hud[k]='show';UI.S.hudV=1}}}catch(e){}UI.applyTheme(UI.S.theme);UI.applyHud()};
UI.saveSettings=function(){try{localStorage.setItem('mash.settings',JSON.stringify(UI.S))}catch(e){}};

// ---------- HUD ----------
const poked={};
UI.poke=k=>{poked[k]=performance.now();const e=document.querySelector(`[data-hud="${k}"]`);if(e)e.classList.remove('faded')};
UI.applyHud=function(){for(const [k] of HUDKEYS){const e=document.querySelector(`[data-hud="${k}"]`);if(!e)continue;const m=UI.S.hud[k];e.classList.toggle('off',m==='hide');if(m!=='auto')e.classList.remove('faded');else UI.poke(k)}};
UI.hudTick=function(){const now=performance.now();for(const [k] of HUDKEYS){if(UI.S.hud[k]!=='auto')continue;const e=document.querySelector(`[data-hud="${k}"]`);if(e&&!e.matches(':hover')&&!(k==='chat'&&document.activeElement===$('chatIn'))&&now-(poked[k]||0)>3000)e.classList.add('faded')}};
UI.initHud=function(){['hudVitals','hudParty','hudMini','hudChat','hudHot','hudPrompt','hudMenu'].forEach(id=>$(id).classList.add('hpanel'));
 const hot=$('hudHot');hot.innerHTML='';
 const slots=[['act','E','⚔','Act'],['dig','1','⛏','Dig'],['blink','2','✧','Blink'],['bamf','3','✺','Bamf'],['potion','Q','⚗','Quaff'],['q0','4','',''],['q1','5','',''],['q2','6','',''],['c0','7','',''],['c1','8','',''],['c2','9','',''],['tame','R','🐾','Feed'],['tent','G','⛺','Tent'],['book','B','📖','Spells']];
 // 0.21.1: two grouped grids (decided 5 Dec 2026): Q above 1–3 and 4–6; E, then 7–9 beside a column of Feed, Tent and Spells
 /* 0.21.10 (6 Dec 2026): two rows. Right box: 1–3 then Q on top, 4–6 below. Left box: E and Feed on top, 7–9 and Spells below. Tent lives with the menu buttons. */
 const HG={dig:[1,1,1],blink:[1,1,2],bamf:[1,1,3],potion:[1,1,4],q0:[1,2,1],q1:[1,2,2],q2:[1,2,3],act:[2,1,1],tame:[2,1,4],c0:[2,2,1],c1:[2,2,2],c2:[2,2,3],book:[2,2,4]};
 const hg1=h('div','hg hg1'),hg2=h('div','hg hg2');hot.append(hg2,hg1);/* left box: E, R/G/B, 7-9 · right box: Q, 1-6 */
 for(const s of slots){if(s[0]==='tent')continue;const b=h('div','hs'+((s[0][0]==='q'||s[0][0]==='c')&&s[0].length===2?' quick':'')+(s[0][0]==='c'&&s[0].length===2?' cons':''));b.dataset.a=s[0];const HI={act:'s_melee_slash',dig:'c_mining',blink:'s_blink',bamf:'s_lightning_strike',potion:'r_potion',tame:'c_summoner'}[s[0]];const hu=HI&&SC.paintedIcons!==false?SC.imgURL(HI):null;
  b.innerHTML=`<span class="k">${s[1]}</span><span class="g${hu?' hasimg':''}">${UI.icoHTML(hu,s[2])}</span><span class="c"></span><span class="nm">${s[3]}</span><i class="cdv"></i>`;b.addEventListener('click',()=>game().action(s[0]));const P=HG[s[0]];if(P){b.style.gridRow=P[1];b.style.gridColumn=P[2];(P[0]===1?hg1:hg2).appendChild(b)}else hot.appendChild(b)}
 const menu=$('hudMenu');menu.innerHTML='';[['Bag','inv','I','🎒'],['Crafting','craft','K','⚒'],['Compendium','comp','J','❦'],['Skills','skills','C','✦'],['Spells','book','B','✶'],['Tent','tent','G','⛺'],['Companions','pets','P','🐾'],['Appearance','look','L','☺'],['Map','map','M','🗺'],['Pastimes','games','U','♟'],['Settings','settings','Esc','⚙']].forEach(m=>{const mi=SC.MENUIMG&&SC.paintedIcons!==false&&SC.imgURL(SC.MENUIMG[m[1]]);const b=h('button','btn mico'+(mi?' img':''),mi?'':m[3]);if(mi)b.innerHTML=UI.icoHTML(mi,m[3]);b.title=m[0]+' ('+m[2]+')';b.setAttribute('aria-label',m[0]);b.onclick=()=>UI.toggle(m[1]);menu.appendChild(b)});
 try{if(!localStorage.getItem('mash.menu091')){const o=JSON.parse(localStorage.getItem('mash.ui')||'null');if(o&&o.els&&o.els.hudMenu){delete o.els.hudMenu;localStorage.setItem('mash.ui',JSON.stringify(o))}localStorage.setItem('mash.menu091','1')}}catch(e){}
 $('chatForm').addEventListener('submit',e=>{e.preventDefault();const v=$('chatIn').value.trim();if(v)game().say(v);$('chatIn').value='';$('chatIn').blur()});
 $('chatIn').addEventListener('focus',()=>UI.poke('chat'));
};
UI.icoHTML=function(url,glyph){return url?`<img class="pimg" src="${url}" alt="">`:glyph};
UI.abIcon=function(k){return ({keeneye:'⌕',dangersense:'⚠',secrets:'✧',trueworth:'⚖',appraise:'⚖',smithing:'⚒',salvage:'♻',gemcutter:'◇',reforge:'🔨',masterwork:'✪',runesmith:'ᚱ',alloying:'⚗',satchel:'🎒',legendforge:'★',floralore:'❦',forager:'🌿',poultice:'✚',senseflora:'❀',masterdyer:'🎨',thornward:'✣',verdant:'➶',seedcall:'🌱',lifebloom:'❤',ancientherb:'❧',beastlore:'🐾',tracker:'👁',skinning:'🔪',bleed:'🩸',fleetfoot:'»',mark:'◎',ambush:'⚡',volley:'➹',apex:'🐺',beastlord:'♛',stonelore:'◆',prospector:'✦',stoneskin:'⛰',richveins:'⛏',gemfinder:'💎',tunnel:'⛏',seismic:'〰',transmute:'⟳',quake:'✸',mountainheart:'⛰',elementlore:'☉',steadyhands:'✋',distill:'⚗',potionlore:'⚕',flask:'💥',transmutation:'⇧',elixirmastery:'⌛',philosopher:'☤',catalyst:'✲',quicksilver:'☿',blink:'✧',bamf:'✺',heal:'✚',tentcraft:'⛺',mending:'❋',bolt:'➳',ward:'⛨',chain:'ϟ',timeslip:'⧖',starfall:'☄'})[k]||'✶'};
UI.updateHot=function(){const g=G();if(!g||!g.me)return;const m=g.me;for(const b of document.querySelectorAll('.hs')){const qa=b.dataset.a;if(/^q\d$/.test(qa)){const q=(m.quick||[])[+qa[1]]||'';let ic='',nm='',mp=0,cd=0,lock=false;
   if(q.startsWith('sp:')){const sp=m.spells[+q.slice(3)];if(sp){ic=UI.icoHTML(SC.spellImg(sp),'✶');nm=sp.n;mp=SC.P.spellCost(sp);cd=SC.P.cdLeft('sp'+q.slice(3))}}else if(SC.ABI[q]){const A=SC.ABI[q];ic=UI.icoHTML(SC.abImg(q),UI.abIcon(q));nm=A.n;mp=A.mp;cd=SC.P.cdLeft(q);lock=!SC.hasAb(m.sk,q)}
   {const gg=b.querySelector('.g');if(gg._ic!==ic){gg.innerHTML=ic;gg._ic=ic}gg.classList.toggle('hasimg',ic.startsWith('<img'))}b.querySelector('.nm').textContent=nm;b.querySelector('.c').textContent=mp?mp+' MP':'';b.classList.toggle('locked',lock||!q);b.title=nm||'Empty: assign from the Skills or Spellbook window';const cv=b.querySelector('.cdv');cv.style.height=cd>0?Math.min(100,cd/((SC.ABI[q]||{cd:2.5}).cd*1000)*100)+'%':'0';continue}
  const a=SC.ACTIONS.find(x=>x.k===qa);if(!a){b.classList.remove('locked');continue}
 const lv=a.sk?g.me.sk[SC.SKI[a.sk]]:99;const ok=lv>=a.lv;b.classList.toggle('locked',!ok);b.title=a.n+': '+a.d+(ok?'':` Unlocks at ${SC.SKILLS[SC.SKI[a.sk]].n} ${a.lv}.`);b.querySelector('.c').textContent=a.mp?a.mp+' MP':''}};
let lastVit='';
// hotbar backdrop: Health Red on the far left, Mana Blue on the far right; each side loses saturation as its pool empties
UI.HEALTH_RED=[2,78,44];UI.MANA_BLUE=[214,72,48];
UI.hotGradient=function(hk,mk){const e=$('hudHot');if(!e)return;const sat=(base,k)=>Math.round(base*(.08+.92*k));const R=UI.HEALTH_RED,B=UI.MANA_BLUE;
 const red=`hsla(${R[0]},${sat(R[1],hk)}%,${R[2]-Math.round((1-hk)*10)}%,.92)`,blue=`hsla(${B[0]},${sat(B[1],mk)}%,${B[2]-Math.round((1-mk)*10)}%,.92)`;
 const g=`linear-gradient(90deg,${red} 0%,color-mix(in srgb,${red} 55%,#0c0a10) 22%,rgba(14,12,18,.9) 50%,color-mix(in srgb,${blue} 55%,#0c0a10) 78%,${blue} 100%)`;
 const bx=e.querySelectorAll('.hg');if(!bx.length){e.style.background=g;return}e.style.background='';
 /* one gradient spans both boxes: each box shows its own slice of it */
 const r0=e.getBoundingClientRect();bx.forEach(b=>{const r=b.getBoundingClientRect();b.style.background=g;b.style.backgroundSize=Math.max(1,r0.width)+'px 100%';b.style.backgroundPosition=(r0.left-r.left)+'px 0'})};
UI.updateVitals=function(){const g=G(),m=g.me;const key=[Math.ceil(m.hp),m.mhp,Math.floor(m.mp),m.mmp,m.gold,m.sk.join(),m.buffs.length,g.name,m.ward|0,!!g.onBranch,!!g.bootCalm,g.slowed||'',(g.derived||{}).gath|0,(m.quick||[]).join(),Math.floor(performance.now()/250)].join('|');if(key===lastVit)return;lastVit=key;
 const hk=SC.clamp(m.hp/m.mhp,0,1),mk=SC.clamp(m.mp/(m.mmp||1),0,1);$('hvHp').style.height=(hk*100)+'%';$('hvHpT').textContent=Math.ceil(Math.max(0,m.hp))+' / '+m.mhp;$('hvMp').style.height=(mk*100)+'%';$('hvMpT').textContent=Math.floor(m.mp)+' / '+m.mmp;
 $('orbHp').classList.toggle('low',hk<.25);UI.hotGradient(hk,mk);
 $('hvGold').textContent=m.gold;$('hvLv').textContent=m.sk.reduce((a,b)=>a+b,0);{const hn=$('hvName');const k=g.nick?g.nick+'\u0001'+g.name:g.name;if(hn._k!==k){hn._k=k;hn.innerHTML=g.nick?`${esc(g.nick)}<sub>${esc(g.name)}</sub>`:esc(g.name)}}
 {const ch=SC.condHTML(g);const hb=$('hvBuffs');if(hb._h!==ch){hb.innerHTML=ch;hb._h=ch}};UI.updateHot()};
// 0.30.20: with the Ash HUD, game events go to the Updates and Events window; chat keeps what people say and a few social notices (asked 31 Dec 2026)
UI.SOCIAL=/\b(says|said|whispers?|shouts?|joined|left the|has left|connected|disconnected|invite|invites|trade|group|party|host)\b/i;
UI.log=function(msg,cls){if(cls==='bad')SC.sfx('ui_bad',{vol:.35,gap:500});UI.caption(msg,cls);if(document.body.classList.contains('ui22')&&UI.S.eventsInChat!==true&&!UI.SOCIAL.test(String(msg)))return;const L=$('hudLog');const d=h('div',cls||'');d.textContent=msg;L.appendChild(d);while(L.children.length>7)L.firstChild.remove();UI.poke('log');setTimeout(()=>{d.style.opacity='.0';d.style.transition='opacity 1s'},9000);setTimeout(()=>d.remove(),10200)};
// every caption also goes into chat history, so a missed message can be found again
UI.caption=function(text,cls){const L=$('chatLines');if(!L)return;const d=h('div','sys'+(cls?' '+cls:''));const t=new Date();const tm=h('span','tm',String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'));d.append(tm,document.createTextNode(' '+text));
 const stick=L.scrollTop+L.clientHeight>=L.scrollHeight-8;L.appendChild(d);while(L.children.length>200)L.firstChild.remove();if(stick)L.scrollTop=L.scrollHeight};
UI.chat=function(name,text,col){const L=$('chatLines');const d=h('div');const b=h('b');b.style.color=col||'var(--gold)';b.textContent=name?name+': ':'';d.append(b,document.createTextNode(text));L.appendChild(d);while(L.children.length>200)L.firstChild.remove();L.scrollTop=L.scrollHeight;UI.poke('chat')};
let partyKey='';
UI.updateParty=function(list){const key=list.map(p=>p.n+(p.nk||'')+p.hp+'/'+p.mhp+p.col).join('|');if(key===partyKey)return;partyKey=key;const P=$('hudParty');P.innerHTML='';
 for(const p of list){const d=h('div','pm');const sw=h('span','sw');sw.style.background=SC.PCOL[p.col%8][0];const n=h('span','',(p.nk?esc(p.nk)+`<sub>${esc(p.n)}</sub>`:esc(p.n))+(p.host?' ★':''));const mi=h('span','mini');const i=h('i');i.style.width=Math.max(0,p.hp/Math.max(1,p.mhp)*100)+'%';mi.appendChild(i);d.append(sw,n,mi);P.appendChild(d)}UI.poke('party')};
UI.setBiome=function(b,lvl){const m=G().me,ring=m?SC.ringAt(m.x,m.y):1,tw=SC.TIERS[SC.Craft.tierForRing(ring)];if($('hbName').textContent!==b.name||!UI._bset)UI.caption(`Entered ${b.name} · Ring ${ring}${lvl?' · Danger '+lvl:''}`,'biome');UI._bset=1;$('hbName').textContent=b.name;$('hbSub').textContent=`${b.sub} · Ring ${ring} (${tw}) · Danger ${lvl}`;UI.poke('biome')};
let lastPrompt='';UI.prompt=function(html){if(html===lastPrompt)return;lastPrompt=html;$('hudPrompt').innerHTML=html;$('hudPrompt').classList.toggle('isempty',!html);if(html)UI.poke('prompt')};

// minimap
UI.MINIZ=[[90,1],[60,1.5],[45,2],[30,3],[18,5],[12,7.5]];UI.miniZ=3;try{const v=localStorage.getItem('mash.miniZ');const z=+v;if(v!==null&&v!==''&&z>=0&&z<UI.MINIZ.length)UI.miniZ=z}catch(e){}
UI.zoomMini=function(d){UI.miniZ=SC.clamp(UI.miniZ+d,0,UI.MINIZ.length-1);try{localStorage.setItem('mash.miniZ',UI.miniZ)}catch(e){}UI._mimg=null;UI._mcv=null;UI.drawMini();UI.poke('mini')};
UI.drawMini=function(){const g=G();if(!g.world)return;const cv=$('mini'),c=cv.getContext('2d');const [R,S]=UI.MINIZ[UI.miniZ],px=g.me.x,py=g.me.y;
 if(!UI._mimg||UI._mimg.width!==R*2)UI._mimg=c.createImageData(R*2,R*2);const img=UI._mimg,d=img.data;
 for(let j=0;j<R*2;j++)for(let i=0;i<R*2;i++){const x=px-R+i,y=py-R+j,o=(j*R*2+i)*4;if(!g.fog.isExp(x,y)){d[o]=8;d[o+1]=6;d[o+2]=5;d[o+3]=UI._seeThru?0:255;continue}
  const col=SC.rgb(g.world.miniColor(x,y));d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=UI._seeThru?205:255}
 if(!UI._mcv||UI._mcv.width!==R*2){UI._mcv=document.createElement('canvas');UI._mcv.width=UI._mcv.height=R*2}UI._mcv.getContext('2d').putImageData(img,0,0);
 c.imageSmoothingEnabled=false;c.clearRect(0,0,180,180);c.drawImage(UI._mcv,0,0,180,180);
 const dot=(x,y,col,r)=>{c.fillStyle='#000';c.fillRect(90+(x-px)*S-r-1,90+(y-py)*S-r-1,r*2+2,r*2+2);c.fillStyle=col;c.fillRect(90+(x-px)*S-r,90+(y-py)*S-r,r*2,r*2)};
 for(const p of g.peerList)if(!p.me)dot(p.x,p.y,SC.PCOL[p.col%8][0],2);
 const sk=g.me.sk;{const sr=SC.hasAb(sk,'secrets')?2+Math.floor(sk[6]/2):SC.hasAb(sk,'prospector')?1+sk[3]*2:0;if(sr){const me=g.me;for(const q of g.world.nearbyPois(me.x,me.y,sr))if(q.k==='dig'&&!g.world.deltas.get(q.key))dot(q.x,q.y,'#f0d060',1)}}
  if(SC.hasAb(sk,'tracker')||SC.hasAb(sk,'dangersense'))for(const m of g.mons.values())if(!m.owner)dot(m.tx,m.ty,'#e04040',1);
 const seis=performance.now()<(g.seismicUntil||0),fl=SC.hasAb(sk,'senseflora');if(seis||fl)for(const po of g.world.nearbyPois(px,py,R)){if(fl&&po.k==='col'&&SC.ITEMS[po.id].cat==='flora')dot(po.x,po.y,'#7fe08a',1);if(seis&&(po.k==='ore'||po.k==='dig'&&!g.world.deltas.get(po.key)))dot(po.x,po.y,po.k==='ore'?'#c0c8d4':'#ffe070',1)}
 for(const t of g.world.tents.values())dot(t.x,t.y,'#e8d8b0',2);
 if(Math.abs(px)<R&&Math.abs(py)<R)dot(0,0,'#ffd060',2);
 dot(px,py,'#ffffff',2);$('hmCoord').textContent=`${px}, ${-py} · ${Math.round(SC.dist(px,py))} from the Trunk`};

// ---------- windows ----------
const WINS={};
function makeWin(id,title,opts){opts=opts||{};const w=h('div','win frame hidden');w.id=id;w.innerHTML=`<div class="wtitle"><span class="rule"></span>◆<h2>${title}</h2>◆<span class="rule"></span></div><button class="btn sm x" title="Close">✕</button><div class="wbody"></div>${opts.foot?'<div class="wfoot"></div>':''}`;
 $('wins').appendChild(w);w.querySelector('.x').onclick=()=>UI.close(opts.key||id);
 // drag by title
 const t=w.querySelector('.wtitle');let sx,sy,ox,oy;t.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=w.getBoundingClientRect();sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;w.style.transform='none';w.style.left=ox+'px';w.style.top=oy+'px';w.style.bottom='auto';t.setPointerCapture(e.pointerId);
  const mv=e2=>{w.style.left=Math.max(0,Math.min(innerWidth-80,ox+e2.clientX-sx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-40,oy+e2.clientY-sy))+'px'};const up=()=>{t.removeEventListener('pointermove',mv);t.removeEventListener('pointerup',up)};
  t.addEventListener('pointermove',mv);t.addEventListener('pointerup',up)});
 if(opts.pos)Object.assign(w.style,opts.pos);
 w.addEventListener('pointerdown',()=>{document.querySelectorAll('.win').forEach(x=>x.style.zIndex=1);w.style.zIndex=2});
 return {root:w,body:w.querySelector('.wbody'),foot:w.querySelector('.wfoot')}}
UI.isOpen=k=>WINS[k]&&!WINS[k].root.classList.contains('hidden');
UI.open=function(k){const W=WINS[k];if(!W)return;if(W.root.classList.contains('hidden')&&k!=='enc')SC.sfx(k==='inv'?'bag':k==='book'||k==='read'?'page':'ui_open',{vol:.45,gap:120});W.root.classList.remove('hidden');document.querySelectorAll('.win').forEach(x=>x.style.zIndex=1);W.root.style.zIndex=2;if(W.render)W.render()};
UI.close=function(k){const W=WINS[k];if(!W)return;if(!W.root.classList.contains('hidden'))SC.sfx(k==='chest'?'chest_close':'ui_close',{vol:.35,gap:120});W.root.classList.add('hidden');if(W.onclose)W.onclose();UI.tipHide()};
UI.toggle=k=>UI.isOpen(k)?UI.close(k):UI.open(k);
UI.closeTop=function(){for(const k of ['enc','map','settings','book','tent','chest','craft','comp','skills','inv'])if(UI.isOpen(k)&&k!=='enc'){UI.close(k);return true}return false};
UI.refresh=function(){for(const k of ['inv','chest','comp','skills','tent'])if(UI.isOpen(k))WINS[k].render()};

// ---------- item slot rendering ----------
UI.slotEl=function(it,src,opts){opts=opts||{};const s=h('div','slot');s._src=src;if(opts.lbl){s.classList.add('eqs');s.dataset.lbl=opts.lbl}
 if(it){const g=G();const img=h('img');img.src=SC.iconURL(it,48);img.alt='';s.appendChild(img);const rb=h('span','rb');rb.style.borderColor=it.r?SC.RARCOL[it.r]+'aa':'transparent';s.appendChild(rb);
  {const u=SC.HUD14?SC.HUD14.unitOf(it):'';if(it.k>1||u==='kg'||u==='m')s.appendChild(h('span','n',it.k+(u==='kg'||u==='m'?`<small>${u}</small>`:'')))}{const B=SC.ITEMS[it.b];if(B&&B.stack){const f=h('span','fill');f.style.setProperty('--p',Math.min(100,Math.round((it.k||1)/SC.MAXSTACK*100)));f.title='';s.appendChild(f)}}if(SC.known(it,g.me.sk)===0){s.classList.add('unk');s.appendChild(h('span','u','?'))}s._it=it}
 return s};
UI.statsHTML=function(it,full){const g=G(),sk=g.me.sk;const B=SC.ITEMS[it.b]||{};const s=SC.stats(it);const kn=SC.known(it,sk);const name=SC.dispName(it,sk);
 const rows=[];const R=(a,b)=>rows.push(`<div class="st"><b>${a}</b><span>${b}</span></div>`);
 const cat={bag:'Bag',material:'Crafting material',weapon:'Weapon',armor:'Armour · '+(SC.ARMORS[B.slot]||{}).n,flora:'Flora',fauna:'Fauna specimen',mineral:'Mineral',gem:'Gem',rare:'Rare element',ore:'Ore',ingot:'Ingot',pattern:'Smithing pattern',potion:'Potion',relic:'Relic',misc:'Supplies',fossil:'Fossil'}[B.cat]||'';
 R('Rarity',`<span style="color:${SC.RARCOL[it.r|0]}">${SC.RARITY[it.r|0]}</span>`);
 const hide=kn===0;
 R('Attack',hide?'?':s.atk||'—');R('Armour',hide?'?':s.arm||'—');R('Magic cost',hide?'?':(s.mc?s.mc+' MP':'—'));if(s.gath)R('Gathering',hide?'?':'+'+s.gath+'%');if(s.spd)R('Speed',hide?'?':'+'+Math.round(s.spd*100)+'%');if(s.boot)R('Specialty',esc(s.boot.d));else if(s.spd&&!hide)R('Upgrade','<span class="muted">Crafting 3: drop an Ingot, Blood Flask, Potion, Mineral, Leather, Bark or Heartsap onto these</span>');
 const appr=(sk[0]|0)>=1||kn>0;R('Value',appr?Math.round(s.val*(1+(sk[0]|0)*.03))+' silver':'?');if(s.tier!=null)R('Tier',SC.TIERS[s.tier]);if(it.x&&it.x.L&&SC.craftRows)SC.craftRows(it,R,sk);if(B.cat==='fossil'&&it.x&&SC.Fossil)SC.Fossil.rows(it,R,sk);if(it.x&&it.x.w)R('Worn',`used ${it.x.w}× (each quench is weaker)`);
 if((B.cat==='weapon'||B.cat==='armor')&&!it.x){R('Metal',(SC.METALS[it.m||1]||{}).n);R('Gem',s.gem||'none set');if(s.magic)R('Magic power',s.magic);if(s.mp)R('Max magic','+'+s.mp);if(s.hp)R('Max health','+'+s.hp);if(s.find)R('Fortune','+'+s.find);if(s.light)R('Light','+'+s.light)}
 if(B.cat==='gem'||B.cat==='rare'){const f=B.fx;R('When set',Object.keys(f).map(k=>({atk:'ATK',arm:'ARM',mp:'MP',hp:'HP',magic:'Magic',find:'Fortune',light:'Light'}[k])+' +'+f[k]).join(', '))}
 if(B.cat==='potion'){const fx=SC.potionFx(it);R('Effect',Object.entries(fx).filter(([k])=>k!=='buff').map(([k,v])=>({hp:'Heal',mp:'Magic',atk:'ATK',arm:'ARM',reveal:'Reveal',stealth:'Stealth s',xp:'XP boost'}[k]||k)+' '+(k==='xp'?'+'+Math.round(v*100)+'%':(v>0?'+':'')+v)).join(', '))}
 if(B.el){const al=(sk[4]|0)>=1&&kn>0;R('Realms',al?B.el.map(e=>`<span class="elchip" style="background:${SC.ELCOL[e]}">${SC.ELEMENTS[e]}</span>`).join(''):'?<span class="muted"> (Alchemist 1)</span>')}
 if(B.pot&&kn>0)R('Potency',B.pot);
 if(B.bi!==undefined)R('Origin',SC.BIOMES[B.bi].name);
 if(B.latin)R('Latin',kn>=2?`<i>${B.latin}</i>`:'?');
 if(B.idSk)R('Identify',`${SC.SKILLS[SC.SKI[B.idSk]].n} ${B.idLvl}${kn<2?' (full at '+(B.idLvl+2)+')':''}`);
 if(B.cat==='weapon'||B.cat==='armor'||it.c)R('Creator',it.c?esc(it.c)+(it.cl?' 🔒':''):'unknown');
 return {name,cat,rows:rows.join(''),desc:B.desc||'',s}};
// tooltip
UI.tip=function(it,x,y){if(!it||UI.drag)return;const t=$('tip');const S=UI.statsHTML(it);t.innerHTML=`<h4 style="color:${SC.RARCOL[it.r|0]}">${esc(S.name)}</h4><div class="muted" style="font-size:12px;margin-bottom:4px">${S.cat}${it.k>1?' · ×'+it.k:''}</div>${S.rows}${UI._cgN?`<div class="cgnote">✦ Combines with ${UI._cgN} item${UI._cgN>1?'s':''} here (glowing: brighter = more useful)</div>`:''}`;
 t.classList.remove('hidden');const r=t.getBoundingClientRect();t.style.left=Math.min(innerWidth-r.width-8,x+16)+'px';t.style.top=Math.min(innerHeight-r.height-8,y+12)+'px'};
UI.tipHide=()=>$('tip').classList.add('hidden');

// ---------- drag, drop, craft ----------
UI.drag=null;
let lastClick={t:0,el:null};
// hovering an item makes the items it combines with glow: bright for the common and useful crafts, dull for the rest
function comboScore(a,b,c){if(c.open)return 2;if((SC.ITEMS[a.b].cat==='ore'&&(b.b==='mat.wood'||b.b==='mat.twig'))||(SC.ITEMS[b.b].cat==='ore'&&(a.b==='mat.wood'||a.b==='mat.twig')))return 3;const A=SC.ITEMS[a.b],B=SC.ITEMS[b.b];if(c.kind==='dye')return 1;if(c.bag)return 3;if(A.cat==='ore'&&B.cat==='ore')return 3;if(A.cat==='gem'||A.cat==='rare')return 3;
 if((A.cat==='ingot'&&B.cat==='pattern')||(A.cat==='pattern'&&B.cat==='ingot'))return 3;if(A.cat==='ingot'&&B.cat==='ingot')return 2;if(A.cat==='potion'||B.cat==='potion')return 2;
 if(A.el&&B.el){const nm=SC.potionName([A.el[0],B.el[0]]);return /Tincture|Pure/.test(nm)?1:2}return 1}
UI.comboGlow=function(src){UI.comboClear();const g=G();if(!g||!g.me||!src)return;const it=game().itemAt(src);if(!it)return;const sk=g.me.sk;let n=0;
 document.querySelectorAll('#invWin .slot, #chestWin .slot').forEach(el=>{if(!el._it||el._it===it||(el._src.c===src.c&&el._src.i===src.i))return;
  let best=0;for(const [x,y] of [[it,el._it],[el._it,it]]){const c=SC.combine(x,y,sk,g.name);if(c&&!c.err)best=Math.max(best,comboScore(x,y,c))}
  if(best){el.classList.add('cg'+best);n++}});UI._cgN=n};
UI.comboClear=function(){document.querySelectorAll('.slot.cg1,.slot.cg2,.slot.cg3').forEach(el=>el.classList.remove('cg1','cg2','cg3'));UI._cgN=0};
function bindSlot(s){
 s.addEventListener('pointerenter',e=>{if(s._it){if(s._src&&(s._src.c==='inv'||s._src.c==='eq'||s._src.c==='chest'))UI.comboGlow(s._src);UI.tip(s._it,e.clientX,e.clientY)}});s.addEventListener('pointerleave',()=>{UI.tipHide();UI.comboClear()});
 s.addEventListener('contextmenu',e=>{e.preventDefault();if(s._it)game().use(s._src)});
 s.addEventListener('pointerdown',e=>{if(e.button!==0||!s._it)return;e.preventDefault();const sx=e.clientX,sy=e.clientY;let moved=false;
  if(e.shiftKey||e.ctrlKey||e.metaKey){game().quick(s._src);return}   // 0.21.27: Ctrl-click (Cmd on a Mac) moves too
  const mv=e2=>{if(!moved&&Math.hypot(e2.clientX-sx,e2.clientY-sy)>5){moved=true;startDrag(s,e2)}if(moved)dragMove(e2)};
  const up=e2=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
   if(moved)endDrag(e2);else{const now=performance.now();if(lastClick.el===s._src.c+s._src.i&&now-lastClick.t<330){game().use(s._src);lastClick={t:0,el:null}}else{lastClick={t:now,el:s._src.c+s._src.i};UI.select(s._src)}}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
function startDrag(s,e){UI.tipHide();UI.drag={src:s._src,it:s._it,hover:null,t0:0,combo:null,rt:!!(s._it&&s._it.rt),gx:0,gy:0,pid:e.pointerId};{const D=UI.drag,w=+s.dataset.w||1,hh=+s.dataset.h||1;if(w>1||hh>1){const rc=s.getBoundingClientRect();D.gx=Math.min(w-1,Math.floor((e.clientX-rc.left)/rc.width*w));D.gy=Math.min(hh-1,Math.floor((e.clientY-rc.top)/rc.height*hh))}}$('ghost').classList.toggle('turned',UI.drag.rt);const gh=$('ghost');gh.querySelector('img').src=SC.iconURL(s._it,52);gh.classList.remove('hidden');s.style.opacity='.35';UI.drag.el=s;dragMove(e)}
function targetAt(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;const s=el.closest('.slot');if(s&&s._src)return {el:s,src:s._src};
 if(el.closest('.tentdye'))return {el:el.closest('.tentdye'),src:{c:'tentdye',i:0}};if(el.closest('.tentslot'))return {el:el.closest('.tentslot'),src:{c:'tentslot',i:+el.closest('.tentslot').dataset.k}};
 if(el.closest('#compWin'))return {el:document.querySelector('#compWin .cdrop'),src:{c:'comp',i:null}};if(el.closest('#invWin .grid'))return {el:null,src:{c:'inv',i:-1}};return null}
let fxEl=null;
function craftFx(show,rect,kind,p,err){if(!show){if(fxEl){fxEl.remove();fxEl=null}return}
 if(!fxEl){fxEl=h('div','craftfx');document.body.appendChild(fxEl)}
 if(err){fxEl.innerHTML=`<span class="lbl" style="color:#ff8a7a">${esc(err)}</span>`}
 else if(kind==='dye'){fxEl.innerHTML=`<span class="lbl" style="font-size:22px">🎨</span><span class="lbl">Dyeing… ${Math.round(p*100)}%</span>`}
 else if(kind==='cauldron'){const sz=10+36*p;fxEl.innerHTML=`<span class="pot" style="width:${sz}px;height:${sz*.8}px"></span><span class="lbl">Brewing… ${Math.round(p*100)}%</span>`}
 else{const ang=p*360;const icon=kind==='forge'?'🔥':'⚒';fxEl.innerHTML=`<span class="lbl" style="font-size:22px">${icon}</span><span class="lbl">${kind==='forge'?'Smelting':'Forging'}… ${Math.round(p*100)}%</span>`}
 fxEl.style.left=(rect.left+rect.width/2)+'px';fxEl.style.top=(rect.bottom-4)+'px'}
function dragMove(e){const D=UI.drag;if(!D)return;const gh=$('ghost');gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px';D.lx=e.clientX;D.ly=e.clientY;gridPreview(e.clientX,e.clientY);
 const t=targetAt(e.clientX,e.clientY);document.querySelectorAll('.slot.drop,.cdrop.hot').forEach(x=>x.classList.remove('drop','hot'));
 if(t&&t.el){t.el.classList.add(t.el.classList.contains('cdrop')?'hot':'drop')}
 const key=t&&t.src?t.src.c+':'+t.src.i:null;
 if(key!==D.hover){D.hover=key;D.t0=performance.now();D.combo=null;D.tgt=t;
  if(t&&t.src&&t.src.c==='inv'&&D.src.c==='inv'&&t.src.i!==D.src.i&&t.src.i>=0){const b=G().me.inv[t.src.i];if(b)D.combo=SC.combine(D.it,b,G().me.sk,G().name)}
  if(t&&t.src&&t.src.c==='eq'&&D.src.c==='inv'){const b=G().me.eq[t.src.i];const B=SC.ITEMS[D.it.b];if(b&&(SC.ORGANIC.includes(B.cat)||B.cat==='gem'||B.cat==='rare'||(SC.bootUp&&SC.bootUp(D.it,b))))D.combo=SC.combine(D.it,b,G().me.sk,G().name)}
  if(t&&t.src&&t.src.c==='tentdye'&&D.src.c==='inv'){D.combo={kind:'dye',tent:true,make:()=>null}}
  /* 0.21.12: hover-crafting only makes basic combinations; anything needing a shape (length, curve and so on) is made in the Crafting screen */
  if(D.combo&&D.combo.open&&!D.combo.err)D.combo={kind:D.combo.kind,err:'Shaped in the Crafting screen (K)'}}
 if(D.combo){const pv=$('fitpv');if(pv)pv.className='hidden'}
 tickCraft()}
function tickCraft(){const D=UI.drag;if(!D||!D.combo||!D.tgt||!D.tgt.el){craftFx(false);return}
 const r=D.tgt.el.getBoundingClientRect();if(D.combo.err){craftFx(true,r,D.combo.kind,0,D.combo.err);return}
 const p=Math.min(1,(performance.now()-D.t0)/2000);craftFx(true,r,D.combo.kind,p);
 if(p>=1){const src=D.src,dst=D.tgt.src,combo=D.combo;cancelDrag();if(combo.tent){SC.P.dyeInterior(src.i);UI.refresh();return}game().craft(src,dst,combo)}}
UI.tickCraft=tickCraft;
// v0.21.7 shaped grid: where the dragged item would land, shown as a green (fits) or red outline
function gridPreview(x,y){const D=UI.drag;let pv=$('fitpv');if(!pv){pv=h('div','hidden');pv.id='fitpv';document.body.appendChild(pv)}pv.className='hidden';
 if(!D||!D.it||(D.src.c!=='inv'&&D.src.c!=='eq'&&D.src.c!=='comp'))return null;const el=document.elementFromPoint(x,y);const gr=el&&el.closest('#invWin .sgrid');if(!gr||!gr._geo)return null;
 const Q=gr._geo;const a=gr.querySelector('.slot[data-r]');if(!a)return null;const ra=a.getBoundingClientRect();const gap=parseFloat(getComputedStyle(gr).columnGap)||5;const pitch=(ra.width+gap)/(+a.dataset.w||1);
 const x0=ra.left-(+a.dataset.c)*pitch,y0=ra.top-(+a.dataset.r)*pitch;const cx=Math.floor((x-x0)/pitch),cy=Math.floor((y-y0)/pitch);if(cx<0||cy<0||cx>=Q.cols||cy>=Q.rows)return null;
 const sz=SC.Grid.size(D.it);const [w,hh]=D.rt&&sz[0]!==sz[1]?[sz[1],sz[0]]:sz;const gx=Math.min(D.gx,w-1),gy=Math.min(D.gy,hh-1);
 const ax=SC.clamp(cx-gx,0,Math.max(0,Q.cols-w)),ay=SC.clamp(cy-gy,0,Math.max(0,Q.rows-hh));const i=ay*Q.cols+ax,cell=cy*Q.cols+cx;
 const m=G().me;const skip=D.src.c==='inv'?new Set([D.src.i]):null;const o=SC.Grid.occ(m.inv,Q.cols,Q.rows,skip);const ok=w<=Q.cols&&hh<=Q.rows&&SC.Grid.fits(o,Q.cols,Q.rows,i,w,hh);
 const own=o[cell];const stack=own>=0&&m.inv[own]&&SC.canStack(D.it,m.inv[own]);
 pv.className=stack?'hidden':ok?'ok':'bad';pv.style.left=(x0+ax*pitch)+'px';pv.style.top=(y0+ay*pitch)+'px';pv.style.width=(w*pitch-gap)+'px';pv.style.height=(hh*pitch-gap)+'px';
 return {i,cell}}
// turn what you're dragging: R, right-click or the mouse wheel; on touch, tap with a second finger
function turnDrag(){const D=UI.drag;if(!D||!D.it||!SC.Grid.canTurn(D.it))return false;D.rt=!D.rt;const t=D.gx;D.gx=D.gy;D.gy=t;$('ghost').classList.toggle('turned',D.rt);if(D.lx!=null)gridPreview(D.lx,D.ly);return true}
UI.turnDrag=turnDrag;let lastTurn=0;const turnOnce=()=>{const n=performance.now();if(n-lastTurn<180)return false;lastTurn=n;return turnDrag()};
addEventListener('keydown',e=>{if(!UI.drag||e.repeat)return;if(e.key==='r'||e.key==='R'){e.preventDefault();e.stopImmediatePropagation();turnOnce()}},true);
addEventListener('mousedown',e=>{if(UI.drag&&e.button===2){e.preventDefault();e.stopImmediatePropagation();turnOnce()}},true);
addEventListener('contextmenu',e=>{if(UI.drag){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('wheel',e=>{if(UI.drag&&UI.drag.it&&SC.Grid.canTurn(UI.drag.it)){e.preventDefault();turnOnce()}},{capture:true,passive:false});
addEventListener('pointerdown',e=>{const D=UI.drag;if(D&&e.pointerType==='touch'&&e.pointerId!==D.pid){e.preventDefault();e.stopImmediatePropagation();turnOnce()}},true);
function cancelDrag(){const D=UI.drag;if(!D)return;$('ghost').classList.add('hidden');$('ghost').classList.remove('turned');{const pv=$('fitpv');if(pv)pv.className='hidden'}if(D.el)D.el.style.opacity='';UI.drag=null;craftFx(false);document.querySelectorAll('.slot.drop,.cdrop.hot').forEach(x=>x.classList.remove('drop','hot'))}
function endDrag(e){const D=UI.drag;if(!D)return;
 /* v0.21.16: dropping an item on a hotbar slot puts it there (it stays in the bag) */
 {const he=document.elementFromPoint(e.clientX,e.clientY);const hs=he&&he.closest&&he.closest('.hs[data-k]');if(hs&&SC.HB&&D.it&&(D.src.c==='inv'||D.src.c==='eq')){cancelDrag();SC.HB.put('it:'+SC.HB.sigOf(D.it),hs.dataset.k);return}}
 let t=targetAt(e.clientX,e.clientY);const src=D.src;const gp=gridPreview(e.clientX,e.clientY);if(gp&&t&&t.src&&t.src.c==='inv')t={el:t.el,src:{c:'inv',i:gp.i,cell:gp.cell,rt:D.rt?1:0}};cancelDrag();if(t&&t.src){if(t.src.c==='tentslot'&&src.c==='inv'){tentSel[t.src.i]=src.i;WINS.tent.render();return}game().drop(src,t.src)}}

// ---------- inventory window ----------
UI.sel=null;
UI.select=function(src){UI.sel=src;if(UI.isOpen('inv'))WINS.inv.renderDetails();document.querySelectorAll('.slot.sel').forEach(x=>x.classList.remove('sel'))};
function buildInv(){const W=makeWin('invWin','Inventory',{key:'inv',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'auto'}});WINS.inv=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';const wrap=h('div','invwrap');
  // equipment
  const left=h('div');left.appendChild(h('div','muted','<b style="color:var(--gold);font-weight:400;font-family:var(--tfont)">Equipped</b>'));
  const eg=h('div','eqgrid');const LBL={weapon:'Weapon',head:'Head',body:'Body',legs:'Legs',hands:'Hands',feet:'Feet',shield:'Shield',cloak:'Cloak',trinket:'Trinket',bag:'Bag'};
  for(const sl of SC.EQSLOTS){const s=UI.slotEl(m.eq[sl],{c:'eq',i:sl},{lbl:m.eq[sl]?'':LBL[sl]});bindSlot(s);eg.appendChild(s)}
  /* 0.24.2: your own painted body between the two slot columns */{const fc=SC.UI24&&SC.UI24.figure(192);if(fc){const fg=h('div','eqfig');fg.appendChild(fc);eg.appendChild(fg);eg.classList.add('hasfig')}}left.appendChild(eg);
  const D=g.derived;left.appendChild(h('div','note',`ATK ${D.atk}${D.magic?' (+'+D.magic+' magic)':''}<br>ARM ${D.arm}<br>Health ${m.mhp} · Magic ${m.mmp}<br>Sight ${D.sight} · Fortune ${D.find}${D.gath?'<br>Gathering +'+D.gath+'%':''}${D.res&&D.res.some(v=>v>0)?'<br>Resist '+D.res.map((v,i)=>v>0?SC.ELEMENTS[i]+' '+v:'').filter(Boolean).join(' · '):''}`));
  wrap.appendChild(left);
  // grid
  const mid=h('div');const sb=h('div','bar2');sb.innerHTML='<span class="muted" style="align-self:center">Sort:</span>';
  const ax=m.sortAxis==='cols'?'cols':'rows';const axB=h('button','btn sm',ax==='rows'?'Rows ▤':'Columns ▥');axB.title='Sort into '+(ax==='rows'?'rows':'columns')+'. Click to sort into '+(ax==='rows'?'columns':'rows')+' instead.';axB.onclick=()=>game().setSortAxis(ax==='rows'?'cols':'rows');sb.appendChild(axB);
  [['type','Type'],['rarity','Rarity'],['value','Value'],['realm','Biome'],['name','Name'],['date','Date'],['craft','Craft']].forEach(([k,l])=>{const bt=h('button','btn sm'+(m.sortMode===k?' accept':m.sort2===k?' hlB':''),l);const other=ax==='rows'?'columns':'rows';
   bt.title=`Click: sort into ${ax==='rows'?'rows':'columns'} by ${l.toLowerCase()}. Right-click: after another sort, split each ${ax==='rows'?'row':'column'} into ${other} by ${l.toLowerCase()}.`;
   bt.onclick=()=>game().sortInv(k);bt.oncontextmenu=e=>{e.preventDefault();if(m.sortMode&&m.sortMode!==k)game().sortInv(m.sortMode,m.sort2===k?null:k);else game().sortInv(k)};sb.appendChild(bt)});
  {const ar=h('button','btn sm','Arrange');ar.title='Close the gaps, keeping things in order';ar.onclick=()=>game().arrangeInv();sb.appendChild(ar)}
  const bm=h('button','btn sm','+10 materials');bm.title='Add 10 of each basic crafting material to your bag: '+SC.BASIC_MATS.map(id=>SC.ITEMS[id].name).join(', ');bm.onclick=()=>game().spawnBasics();sb.appendChild(bm);
  // 0.21.27: with a chest, Rootchest or spare bag open, take everything, or top up the stacks it already holds
  UI._invChest=!!(g.chest&&UI.isOpen('chest'));if(UI._invChest){const ta=h('button','btn sm accept hlG','Take all');ta.title='Move everything from the open container into your bag';ta.onclick=()=>game().takeAll();sb.appendChild(ta);
   const ps=h('button','btn sm hlB','Place stacks');ps.title='Put everything that stacks with something already in the open container onto those stacks';ps.onclick=()=>game().placeStacks();sb.appendChild(ps)}
  const tc=h('button','btn sm','→ Compendium');tc.title='Move every small collectable into your compendium';tc.onclick=()=>game().allToComp();sb.appendChild(tc);mid.appendChild(sb);
  // 0.14: search and filter; matching slots stay bright
  const F=UI.invF||(UI.invF={t:'',c:''});const fb=h('div','bar2 invfilter');const fi=h('input');fi.placeholder='Search your bag';fi.value=F.t;fi.oninput=()=>{F.t=fi.value;applyF()};
  const fc=h('select');[['','All'],['mat','Materials'],['gear','Gear'],['use','Potions and food'],['col','Collectables'],['misc','Other']].forEach(([v,l])=>{const o=h('option','',l);o.value=v;if(F.c===v)o.selected=true;fc.appendChild(o)});fc.onchange=()=>{F.c=fc.value;applyF()};fb.append(fi,fc);mid.appendChild(fb);
  const catOf=it=>{const c=SC.ITEMS[it.b].cat;if(c==='material'||c==='ore'||c==='ingot')return 'mat';if(c==='weapon'||c==='armor'||c==='bag')return 'gear';if(SC.HUD14&&SC.HUD14.isConsumable(it))return 'use';if(SC.SMALLCATS.includes(c)||c==='fossil'||c==='relic')return 'col';return 'misc'};
  const applyF=()=>{const t=F.t.trim().toLowerCase();for(const el of gr.querySelectorAll('.slot')){const it=el._it;let ok=true;if(it){if(F.c&&catOf(it)!==F.c)ok=false;if(t&&!SC.stats(it).name.toLowerCase().includes(t))ok=false}else if(t||F.c)ok=false;el.classList.toggle('dim',!ok)}};
  const [bcols,brows]=SC.invDims(m,m.sk);const bagB=m.eq.bag?SC.ITEMS[m.eq.bag.b]:null;mid.appendChild(h('div','note bagnote',`${bagB?esc(bagB.name):'Pockets (no bag)'}: ${bcols} × ${brows} · ${SC.Grid.used(m)} of ${bcols*brows} cells used`));
  const Gr=SC.Grid;const cap=bcols*brows;const occ=Gr.occ(m.inv,bcols,brows);const lblR=!!m.sortMode&&ax==='rows',lblC=!!m.sortMode&&ax==='cols';
  const gr=h('div','grid sgrid'+(lblR?' lbl':'')+(lblC?' lblc':''));gr.style.setProperty('--cols',bcols);const off=lblR?1:0,roff=lblC?1:0;gr._geo={cols:bcols,rows:brows};
  const lbl2=it=>m.sort2?SC.sortGroup(it,m.sort2)[1]:'';
  if(lblR){let prevL='';for(let y=0;y<brows;y++){const row=[];for(let x=0;x<bcols;x++){const k=y*bcols+x;if(occ[k]===k)row.push(m.inv[k])}const t=SC.rowLabel(row,m.sortMode).join(' · ');const lb=h('div','rowlbl'+(t&&t===prevL?' cont':''),t?esc(t):'');lb.title=t;lb.style.gridRow=String(y+1);lb.style.gridColumn='1';gr.appendChild(lb);if(t)prevL=t}}
  if(lblC){let prevL='';for(let x=0;x<bcols;x++){const col=[];for(let y=0;y<brows;y++){const k=y*bcols+x;if(occ[k]===k)col.push(m.inv[k])}const t=SC.rowLabel(col,m.sortMode).join(' · ');const lb=h('div','collbl'+(t&&t===prevL?' cont':''),t?esc(t):'');lb.title=t;lb.style.gridColumn=String(x+1);lb.style.gridRow='1';gr.appendChild(lb);if(t)prevL=t}}
  const cellEl=(it,i,y,x)=>{const s=UI.slotEl(it,{c:'inv',i});{const hk=it&&SC.HB&&SC.HB.badgeFor(it);if(hk){const bd=document.createElement('b');bd.className='hbk';bd.textContent=hk;bd.title='On hotbar '+hk;s.appendChild(bd)}}const [w,hh]=it&&i<cap?Gr.dims(it):[1,1];s.style.gridColumn=`${x+1+off} / span ${w}`;s.style.gridRow=`${y+1+roff} / span ${hh}`;
   if(i<cap){s.dataset.r=y;s.dataset.c=x;s.dataset.w=w;s.dataset.h=hh}if(w>1||hh>1){s.classList.add('big');const im=s.querySelector('img');if(im){const k=Math.min(w,hh);im.style.width=im.style.height=(k*48+(k-1)*9)+'px'}}if(it&&it.rt)s.classList.add('turned');
   if(it&&m.sort2){const t2=lbl2(it);if(t2)s.dataset.g2=t2}
   if(UI.sel&&UI.sel.c==='inv'&&UI.sel.i===i)s.classList.add('sel');if((m.locks||[]).includes(i))s.classList.add('lockd');
   s.addEventListener('click',e=>{if(e.altKey){e.preventDefault();e.stopPropagation();game().toggleLock(i)}},true);bindSlot(s);
   /* v0.21.14 (decided 9 Dec 2026): the plain grid stays visible, faded, behind a multi-cell item */
   if(w>1||hh>1)for(let yy=0;yy<hh;yy++)for(let xx=0;xx<w;xx++){const g=h('div','ghostcell');g.style.gridColumn=String(x+xx+1+off);g.style.gridRow=String(y+yy+1+roff);gr.appendChild(g)}
   gr.appendChild(s);return s};
  for(let i=0;i<cap;i++){const own=occ[i];if(own>=0&&own!==i)continue;cellEl(own===i?m.inv[i]:null,i,(i/bcols)|0,i%bcols)}
  // squeeze slots (GDD): one cell each, one-cell things only; greyed while the bag is full
  let sc=0;for(let i=cap;i<m.inv.length;i++){if(!m.inv[i])continue;const s=cellEl(m.inv[i],i,brows+((sc/bcols)|0),sc%bcols);sc++;s.classList.add('sq');s.title='Squeezed in'}
  const full=Gr.used(m)>=cap;if(full&&sc<bcols){const e=h('div','slot sqe');e.title='Squeeze slot: with your bag full, squeeze one more one-cell thing in. '+game().squeezeRule();e.style.gridRow=String(brows+1+roff+((sc/bcols)|0));e.style.gridColumn=String(sc%bcols+1+off);gr.appendChild(e)}
  mid.appendChild(gr);applyF();
  if(SC.HUD14){const c=SC.HUD14.carry(m),P=c.parts,f=SC.HUD14.fmtKg;const wd=h('div','note weight'+(c.k<1?' over':''));
   wd.innerHTML=`<b>Weight ${f(c.w)} of ${f(c.lim)}</b>${c.k<1?` · <b class="slow">${Math.round((1-c.k)*100)}% slower</b>`:''}<br><span class="muted">Worn ${f(P.worn)} · items ${f(P.items)} · materials ${f(P.mats)} · silver ${f(P.money)}. Limit: (${SC.T('carry.base')} kg + Might ${c.might} × ${SC.T('carry.might')} + bag ${c.fromBag}) × ${SC.T('carry.mul')}.</span>`;mid.appendChild(wd)}
  if(m.over.length){const ov=h('div','note',`Overflow (${m.over.length}): your bag is full. `);const bt=h('button','btn sm','Retry');bt.onclick=()=>game().retryOverflow();ov.appendChild(bt);
   if(full){const sq=h('button','btn sm hlB','Squeeze one in');sq.title=`Put a one-cell thing from overflow in a squeeze slot. ${game().squeezeRule()}`;sq.onclick=()=>game().squeeze();ov.appendChild(sq)}mid.appendChild(ov)}
  mid.appendChild(h('div','note','Drag one item onto another and hold for 2 seconds to craft. Hold a gem over gear to set it; hold a plant or animal specimen over gear (even worn gear) to dye it. Double-click or right-click to use. Shift-click or Ctrl-click moves a thing into an open chest or out of it. Alt-click locks or unlocks a slot.'));
  wrap.appendChild(mid);const det=h('div','card details');try{const w=+localStorage.getItem('mash.detW');if(w>=260&&w<=900)det.style.width=w+'px'}catch(e){}if(window.ResizeObserver){const ro=new ResizeObserver(()=>{const w=Math.round(det.getBoundingClientRect().width);if(w>=260)try{localStorage.setItem('mash.detW',w)}catch(e){}});ro.observe(det)}W.det=det;wrap.appendChild(det);b.appendChild(wrap);W.renderDetails()};
 W.renderDetails=function(){const d=W.det;if(!d)return;const it=UI.sel?game().itemAt(UI.sel):null;if(!it){d.innerHTML='<div class="muted">Select an item to see its details.</div>';return}
  const S=UI.statsHTML(it,true);d.innerHTML=`<img class="big" src="${SC.iconURL(it,72)}"><h3 style="color:${SC.RARCOL[it.r|0]}">${esc(S.name)}</h3><div class="sub">${S.cat}${it.k>1?' · ×'+it.k:''}${S.s.sub?'<br>'+esc(S.s.sub):''}</div>${S.rows}<div class="desc">${esc(S.desc)}</div>`;
  const acts=h('div','bar2');const B=SC.ITEMS[it.b];
  const add=(l,f,cls)=>{const bt=h('button','btn sm'+(cls?' '+cls:''),l);bt.onclick=f;acts.appendChild(bt)};
  if(UI.sel.c==='inv'){if(B.slot)add('Equip',()=>game().use(UI.sel));if(B.cat==='potion'||it.b==='misc.bread'||it.b==='misc.mead')add('Use',()=>game().use(UI.sel));if(SC.STORE[it.b])add('Place',()=>game().startPlace(UI.sel),'','Click a spot within 4 tiles to set it down');
   if(SC.SMALLCATS.includes(B.cat))add('To compendium',()=>game().quick(UI.sel));const sk=G().me.sk;
   if(SC.hasRead(it))add(it.b==='misc.wispper'?'Listen':'Read',()=>{if(it.b==='misc.wispper')SC.P.speak(it);UI.openRead(UI.sel)},'accept');
   if((B.cat==='weapon'||B.cat==='armor')&&SC.hasAb(sk,'salvage'))add('Salvage',()=>game().salvage(UI.sel));if((B.cat==='weapon'||B.cat==='armor')&&SC.hasAb(sk,'reforge'))add('Reforge',()=>game().reforge(UI.sel));
   if(SC.isStone(it)&&SC.hasAb(sk,'transmute'))add('Transmute',()=>game().transmute(UI.sel));
   if(B.cat==='bag'&&SC.HUD14)add('Open',()=>game().openNest(UI.sel.i));
   if(SC.HUD14&&SC.HUD14.isConsumable(it))[0,1,2].forEach(n=>add('To '+(7+n),()=>SC.HUD14.assign(n,UI.sel)));
   if(it.k>1)add('Split',()=>game().split(UI.sel));if(SC.Grid.canTurn(it)&&UI.sel.i<SC.invDims(G().me,sk).reduce((a,b)=>a*b,1))add('Turn',()=>game().turn(UI.sel.i));add(game().isLocked(UI.sel.i)?'Unlock slot':'Lock slot',()=>game().toggleLock(UI.sel.i));add('Drop',()=>{if(game().dropHeap)game().dropHeap(UI.sel);else game().discard(UI.sel)},'danger')}
  if(UI.sel.c!=='inv'&&SC.hasRead(it))add('Read',()=>UI.openRead(UI.sel),'accept');
  if(UI.sel.c==='eq'){add('Unequip',()=>game().use(UI.sel));if(SC.hasAb(G().me.sk,'reforge'))add('Reforge',()=>game().reforge(UI.sel))}
  {const bs=[...acts.querySelectorAll('button:not(.danger)')];if(bs[0])UI.hl(bs[0],'g');if(bs[1])UI.hl(bs[1],'b')}
  if(SC.HUD14){const H=SC.HUD14;const u=H.unitText(it);const nest=it.x&&Array.isArray(it.x.c)?it.x.c.filter(Boolean).length:0;d.appendChild(h('div','note',`${u?'Units: <b>'+esc(u)+'</b> · ':''}Weight ${H.fmtKg(H.weightOf(it))}${nest?` · holds ${nest} thing${nest>1?'s':''}`:''}`))}
  if(it.h!==undefined)d.appendChild(h('div','note',`Dyed <span style="display:inline-block;width:12px;height:12px;border:1px solid #000;background:${SC.gearCol(it)[0]}"></span>`));
  if(SC.craftDetails)SC.craftDetails(d,it,UI.sel);
  if((B.cat==='weapon'||B.cat==='armor')&&!it.x&&it.c!==undefined&&!it.cl&&(UI.sel.c==='inv'||UI.sel.c==='eq')){const row=h('div','bar2');const inp=h('input');inp.value=it.c||G().name;inp.maxLength=20;inp.style.flex='1';const bt=h('button','btn sm accept hlG','Inscribe');
   bt.title='Set the creator name. This can be done once, then it is locked forever.';bt.onclick=()=>game().inscribe(UI.sel,inp.value);row.append(inp,bt);d.appendChild(h('div','note','Creator name can be inscribed once, then never changed.'));d.appendChild(row)}
  d.appendChild(acts)}}

// ---------- chest window ----------
function buildChest(){const W=makeWin('chestWin','Chest',{key:'chest',pos:{left:'calc(50% + 330px)',top:'50%',transform:'translate(-50%,-50%)'}});WINS.chest=W;
 W.onclose=()=>{game().closeChest();if(UI.isOpen('inv')&&UI._invChest)setTimeout(()=>WINS.inv&&WINS.inv.render(),0)};
 W.render=function(){const g=G();const b=W.body;b.innerHTML='';const items=g.chest&&g.chest.items;if(UI.isOpen('inv')&&!UI._invChest&&g.chest)setTimeout(()=>WINS.inv&&WINS.inv.render(),0);   /* 0.21.27: show Take all / Place stacks in the bag */
  if(g.chest&&g.chest.local){const m=g.me;if(!m.inv.includes(g.chest.bag)){g.chest=null;setTimeout(()=>UI.close('chest'),0);return}W.el&&0;
   const it=g.chest.bag;b.appendChild(h('div','info',`<b>${esc(SC.stats(it).name)}</b>, a spare bag in your bag (${g.chest.items.length} slots). Drag things in and out, or shift-click. A bag can't go inside it.`));
   const gr=h('div','grid');gr.style.setProperty('--cols',Math.min(6,g.chest.items.length));g.chest.items.forEach((x,i)=>{const s=UI.slotEl(x,{c:'chest',i});bindSlot(s);gr.appendChild(s)});b.appendChild(gr);
   const bar=h('div','bar2');const ta=h('button','btn sm accept hlG','Take all');ta.onclick=()=>game().takeAll();bar.appendChild(ta);b.appendChild(bar);return}
  b.appendChild(h('div','info',g.chest&&g.chest.box?'Your Rootchest. Drag things in and out. What it carries doesn\'t weigh on you, but a full chest walks slower and can fall behind.':g.chest&&g.chest.storage?'A storage chest. Anyone in this world can open it. Drag items in and out.':'Treasure! Drag items to your bag, or shift-click them.'));
  if(g.chest&&g.chest.box&&SC.Rootchest){const r=SC.Rootchest.cmdRow(h);if(r)b.appendChild(r)}   // 0.21.26
  if(!items){b.appendChild(h('div','muted','Opening…'));return}
  const gr=h('div','grid');gr.style.setProperty('--cols',6);items.forEach((it,i)=>{const s=UI.slotEl(it,{c:'chest',i});bindSlot(s);gr.appendChild(s)});b.appendChild(gr);
  const bar=h('div','bar2');const ta=h('button','btn sm accept hlG','Take all');ta.onclick=()=>game().takeAll();bar.appendChild(ta);
  const so=h('button','btn sm','Sort');so.onclick=()=>game().pushReq(['csort',g.chest.key,'type']);bar.appendChild(so);
  if(SC.Rootchest&&SC.Rootchest.canAwaken()){const aw=h('button','btn sm hlB','Wake it (1 Heartsap)');aw.title='At the Trunk camp, Heartsap wakes this chest into a Rootchest that follows you, carrying what\'s inside.';aw.onclick=()=>SC.Rootchest.awaken();bar.appendChild(aw)}
  if(g.chest.storage&&!g.chest.camp&&!g.chest.box&&!items.some(Boolean)){const pu=h('button','btn sm','Pick up '+SC.ITEMS[g.chest.kind||'misc.chest'].name.toLowerCase());pu.onclick=()=>{if(g.chest.tent)game().pushReq(['tpickup',g.chest.tent,g.chest.ix,g.chest.iy]);else game().pushReq(['pickup',g.chest.x,g.chest.y]);UI.close('chest')};bar.appendChild(pu)}
  b.appendChild(bar)}}

// ---------- compendium ----------
let compTab='flora',compRealm='all';
function buildComp(){const W=makeWin('compWin','Compendium',{key:'comp',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(880px,96vw)'}});WINS.comp=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';
  const total=SC.SPECIES.length+SC.GEMS.length+SC.HYBRIDS.length;const have=Object.keys(m.comp).length;
  b.appendChild(h('div','info',`A naturalist's journal. Drop small collectables (flora, fauna, minerals, gems, rare elements) here and they file themselves by species. ${have} of ${total} entries found (${Math.round(have/total*100)}%).`));
  const tabs=h('div','ctabs');[['flora','Flora'],['fauna','Fauna'],['mineral','Minerals'],['gem','Gems & Rare']].forEach(([k,l])=>{const bt=h('button','btn sm'+(k===compTab?' accept':''),l);bt.onclick=()=>{compTab=k;W.render()};tabs.appendChild(bt)});
  const sel=h('select');sel.innerHTML='<option value="all">All biomes</option>'+SC.BIOMES.map((B,i)=>`<option value="${i}">${esc(B.name)}</option>`).join('');sel.value=compRealm;sel.onchange=()=>{compRealm=sel.value;W.render()};tabs.appendChild(sel);b.appendChild(tabs);
  b.appendChild(h('div','cdrop','Drop collectables here'));
  const sec=(title,ids)=>{const got=ids.filter(id=>m.comp[id]).length;const s=h('div','biomesec');s.appendChild(h('h4','',`${esc(title)} <span>${got} / ${ids.length}</span>`));
   const gr=h('div','grid');gr.style.setProperty('--cols',Math.min(12,Math.max(8,ids.length)));
   for(const id of ids){const it=m.comp[id];if(it){const sl=UI.slotEl(it,{c:'comp',i:id});bindSlot(sl);gr.appendChild(sl)}else{const sl=h('div','slot ghosted');sl.title='Not yet found';gr.appendChild(sl)}}
   s.appendChild(gr);b.appendChild(s)};
  if(compTab==='gem'){sec('Gems',SC.GEMS.map(x=>'gem.'+x[0]));sec('Rare elements',SC.HYBRIDS.map((x,i)=>'rare.'+i))}
  else SC.BIOMES.forEach((B,bi)=>{if(compRealm!=='all'&&+compRealm!==bi)return;const ids=SC.SPECIES_BY_BIOME[bi].filter(id=>SC.ITEMS[id].cat===compTab);if(ids.length)sec(B.name,ids)})}}

// ---------- skills & abilities ----------
let skTab=0;
function buildSkills(){const W=makeWin('skillWin','Skills',{key:'skills',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(820px,96vw)'}});WINS.skills=W;
 W.render=function(){const m=G().me;const b=W.body;b.innerHTML='';b.appendChild(h('div','info','Ash\'s seven skills rise as you use them, from level 1 to 10. Each level unlocks abilities, and every effect grows as the skill does. Encounter responses tied to a skill gain 3% per level (+30% at level 10). Assign active abilities to skill slots 4–6.'));
  const tabs=h('div','ctabs');SC.SKILLS.forEach((S,i)=>{const bt=h('button','btn sm'+(i===skTab?' accept':''),`${S.ic} ${S.n} ${SC.skLv(m.sk[i])}`);bt.onclick=()=>{skTab=i;W.render()};tabs.appendChild(bt)});if(!UI.FS||!UI.FS.cur){const cb=h('button','btn sm','◐ Conditions');cb.title='What encounters have left on you';cb.onclick=()=>UI.open('conds');tabs.appendChild(cb)}b.appendChild(tabs);
  const S=SC.SKILLS[skTab],L=m.sk[skTab],LV=SC.skLv(L),xp=m.xp[skTab],need=LV>=SC.SKMAX?0:SC.xpNeed(LV);
  const top=h('div','skill');top.innerHTML=`<div class="si${SC.skillImg(S.k)?' img':''}">${UI.icoHTML(SC.skillImg(S.k),S.ic)}</div><div><div style="display:flex;justify-content:space-between"><b style="font-family:var(--tfont);font-weight:400;color:var(--gold);font-size:18px">${S.n}</b><span>Level ${LV} of ${SC.SKMAX}</span></div><div class="xpb"><i style="width:${need?Math.min(100,xp/need*100):100}%"></i></div><div class="note">${S.d} · ${need?xp+'/'+need+' xp':'mastered'}</div></div>`;b.appendChild(top);
  for(const A of SC.ABILITIES.filter(a=>a.sk===S.k)){const ok=L>=A.lv;const r=h('div','card srow abrow'+(ok?'':' lockedrow'));
   r.innerHTML=`<div style="display:flex;gap:10px;align-items:center"><div class="si sm${SC.abImg(A.k)?' img':''}">${UI.icoHTML(SC.abImg(A.k),UI.abIcon(A.k))}</div><div><h4>${esc(A.n)} <span class="muted" style="font-weight:400;font-size:13px">· level ${SC.lvReq(A.lv)} · ${A.act?'active'+(A.mp?', '+A.mp+' MP':'')+(A.cd?', '+A.cd+'s cooldown':''):'passive'}</span></h4><p>${esc(A.d(Math.max(L,A.lv)))}</p></div></div>`;
   if(ok&&A.act){const bx=h('div','bar2');const u=h('button','btn sm accept','Use');u.onclick=()=>SC.P.cast(A.k);bx.appendChild(u);
    {const hk=SC.HB.keyOf('ab:'+A.k);const bt=h('button','btn sm'+(hk?' accept':''),hk?'On hotbar '+hk.toUpperCase():'To hotbar');bt.title='Put it on the first free hotbar slot (or drag a slot to move it)';bt.onclick=()=>{SC.HB.put('ab:'+A.k);W.render()};bx.appendChild(bt)}r.appendChild(bx)}
   b.appendChild(r)}
  // 0.21.8: realm ranks (GDD: Wizardry is the ceiling) and resistances from gear
  if(S.k==='wizardry'&&SC.realmRanks){const R=SC.realmRanks(m),cap=SC.realmCap(m),res=(G().derived&&G().derived.res)||[];const c=h('div','card realms');
   c.innerHTML=`<h4>Realms <span class="muted" style="font-weight:400;font-size:13px">· ranks 1–5, earned by casting spells of each realm · your Wizardry allows up to rank ${Math.min(5,cap)}</span></h4>`+
    '<div class="rgrid">'+SC.ELEMENTS.map((n,i)=>{const r=R.r[i]|0||1,x=R.x[i]|0,nx=r<5?SC.RANKXP[r+1]:0;return `<div class="rrow"><span class="elchip" style="background:${SC.ELCOL[i]}">${n}</span><b>${r}</b><span class="muted">${r<5?`${x}/${nx} casts`:'mastered'}${r>=cap&&r<5?' · held by Wizardry':''}</span><span title="Resistance from your gear">🛡 ${res[i]|0}</span></div>`}).join('')+'</div>'+
    '<div class="note">Each rank adds 15% to that realm\'s spell power and makes its Bolt or Nova likelier to leave the realm\'s ailment. Resistance halves a realm\'s hit up to four times: each halving succeeds at 1 − 30/(30 + resistance).</div>';b.appendChild(c)}}}
// ---------- spellbook: create your own spells ----------
let draft={n:'',a:[],el:[-1,-1,-1]};
function buildBook(){const W=makeWin('bookWin','Spellbook',{key:'book',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(820px,96vw)'}});WINS.book=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';const Wz=m.sk[5];
  if(!SC.P.canSpellcraft()){b.appendChild(h('div','info','Spellcraft unlocks when every skill reaches level 2. Then you can weave up to three aspects into spells of your own.'));
   b.appendChild(h('div','note',SC.SKILLS.map((S,i)=>`${S.n} ${SC.skLv(m.sk[i])}${m.sk[i]>=2?' ✓':''}`).join(' · ')));return}
  b.appendChild(h('div','info',`Weave up to three aspects into a spell. Power scales with Wizardry (level ${SC.skLv(Wz)}). Transmute and Chromatic act on the item selected in your bag.`));
  if(m.spells.length){b.appendChild(h('h4','sech','Your spells'));for(let i=0;i<m.spells.length;i++){const sp=m.spells[i];const r=h('div','card srow');
    r.innerHTML=`<div style="display:flex;gap:10px;align-items:flex-start"><div class="si sm img">${UI.icoHTML(SC.spellImg(sp),'✶')}</div><div><h4>${esc(sp.n)} <span class="muted" style="font-weight:400;font-size:13px">· ${SC.P.spellCost(sp)} MP</span></h4><p>${sp.a.map((k,j)=>esc(SC.ASI[k].n)+(SC.ASI[k].el&&sp.el[j]>=0?' ('+SC.ELEMENTS[sp.el[j]]+')':'')+': '+(k==='command'?'<code>'+esc(sp.cmd||'')+'</code>':esc(SC.ASI[k].d(Wz)))).join('<br>')}</p></div></div>`;
    const bx=h('div','bar2');const c=h('button','btn sm accept','Cast');c.onclick=()=>SC.P.castSpell(i);bx.appendChild(c);{const hk=SC.HB.keyOf('sp:'+i);const bt=h('button','btn sm'+(hk?' accept':''),hk?'On hotbar '+hk.toUpperCase():'To hotbar');bt.onclick=()=>{SC.HB.put('sp:'+i);W.render()};bx.appendChild(bt)}
    const del=h('button','btn sm danger','Forget');del.onclick=()=>{m.spells.splice(i,1);m.quick=m.quick.map(q=>q==='sp:'+i?'':q.startsWith('sp:')&&+q.slice(3)>i?'sp:'+(+q.slice(3)-1):q);SC.HB.spellForgotten(i);W.render();UI.updateHot()};bx.appendChild(del);r.appendChild(bx);b.appendChild(r)}}
  b.appendChild(h('h4','sech','Weave a new spell'));const card=h('div','card');
  const nm=h('input');nm.placeholder='Spell name';nm.maxLength=20;nm.value=draft.n;nm.oninput=()=>draft.n=nm.value;card.appendChild(nm);
  const grid=h('div','aspgrid');for(const A of SC.ASPECTS){const i=draft.a.indexOf(A.k);const bt=h('button','btn sm asp'+(i>=0?' accept':''),`${esc(A.n)}`);bt.title=A.d(Wz);
   bt.onclick=()=>{const j=draft.a.indexOf(A.k);if(j>=0){draft.a.splice(j,1);draft.el.splice(j,1);draft.el.push(-1)}else if(draft.a.length<3)draft.a.push(A.k);W.render()};grid.appendChild(bt)}card.appendChild(grid);
  const prev=h('div','note');draft.a.forEach((k,j)=>{const A=SC.ASI[k];const row=h('div');row.innerHTML=`<b>${esc(A.n)}</b>: ${esc(A.d(Wz))} `;
   if(A.el){const s=h('select');s.innerHTML='<option value="-1">Pure</option>'+SC.ELEMENTS.map((e,i)=>`<option value="${i}">${e}</option>`).join('');s.value=draft.el[j];s.onchange=()=>draft.el[j]=+s.value;row.appendChild(s)}prev.appendChild(row)});
  if(draft.a.includes('command')){const box=h('div','cmdbox');box.innerHTML='<label class="note">Command line (runs when cast; e.g. <code>terrain water 2 at={cx},{cz}</code> or <code>spawn wolf 2; heal</code>):</label>';const ta=h('textarea');ta.rows=2;ta.maxLength=240;ta.value=draft.cmd||'';ta.spellcheck=false;ta.placeholder='tp {cx},{cz}';ta.oninput=()=>draft.cmd=ta.value;box.appendChild(ta);prev.appendChild(box)}
  if(draft.a.length)prev.appendChild(h('div','',`Cost: ${SC.P.spellCost(draft)} MP`));card.appendChild(prev);
  const mk=h('button','btn accept hlG','Inscribe spell');mk.disabled=!draft.a.length||m.spells.length>=8;mk.onclick=()=>{if(draft.a.includes('command')&&!String(draft.cmd||'').trim()){UI.log('Write the command the Rune of Command should run.','bad');return}const sp={n:(draft.n||draft.a.map(k=>SC.ASI[k].n).join(' ')).slice(0,20),a:draft.a.slice(),el:draft.el.slice(0,3)};if(draft.a.includes('command'))sp.cmd=String(draft.cmd).slice(0,240);m.spells.push(sp);draft={n:'',a:[],el:[-1,-1,-1],cmd:''};G().me.xp[5]+=5;UI.log('A new spell is written into your book.','xp');W.render()};
  card.appendChild(mk);if(m.spells.length>=8)card.appendChild(h('div','note','Your book is full (8 spells).'));b.appendChild(card)}}
// ---------- tent ----------
let tentSel={c:-1,o:-1};
function buildTent(){const W=makeWin('tentWin','Tent',{key:'tent',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(620px,94vw)'}});WINS.tent=W;
 W.render=function(){const g=G(),m=g.me,T=m.tent;const b=W.body;b.innerHTML='';const t=SC.P.myTent();
  b.appendChild(h('div','info',`Your tent is ${T.size}×${T.size}. ${t?`It stands at ${t.x}, ${-t.y}.`:'It is packed away.'} Inside, monsters can't reach you and you recover four times as fast.`));
  const r1=h('div','card srow');r1.innerHTML='<div><h4>'+(t?'Pack up':'Pitch tent')+'</h4><p>'+(t?'Instantly packs your tent away.':`Pitches it in front of you. It needs clear ground ${T.size}×${T.size}.`)+'</p></div>';
  const bt=h('button','btn accept',t?'Pack up':'Pitch');bt.onclick=()=>{t?SC.P.pack():SC.P.pitch();setTimeout(()=>W.render(),400)};r1.appendChild(bt);b.appendChild(r1);
  const r2=h('div','card srow');r2.innerHTML=`<div><h4>Interior colour</h4><p>Hold a plant or animal specimen over the swatch for 2 seconds to dye the inside of the tent.</p></div>`;
  const sw=h('div','tentdye');sw.style.background=SC.hsl(T.hue,.38,.42);sw.title='Drop an organic item here';r2.appendChild(sw);b.appendChild(r2);
  const r3=h('div','card srow');r3.innerHTML='<div><h4>Light level</h4><p>Brightness of the lanterns inside.</p></div>';const rg=h('input');rg.type='range';rg.min=0;rg.max=100;rg.value=T.light;const lv=h('span','',T.light+'%');
  rg.oninput=()=>{SC.P.setLight(+rg.value);lv.textContent=rg.value+'%'};const wr=h('div');wr.style.display='flex';wr.style.gap='8px';wr.append(rg,lv);r3.appendChild(wr);b.appendChild(r3);
  const r4=h('div','card');const Wz=m.sk[5];
  if(!SC.hasAb(m.sk,'tentcraft')){r4.innerHTML='<h4 style="margin:0">Enlarge</h4><p class="note">Tentcraft unlocks at Wizardry 4. It enlarges the tent using one consumable and one ore; rarer consumables from later biomes and higher-tier ore make bigger tents.</p>';b.appendChild(r4);return}
  r4.innerHTML=`<h4 style="margin:0 0 6px">Enlarge (Tentcraft)</h4><p class="note">Drop one consumable (potion, food, plant or animal specimen) and one ore. Size depends on ore tier + the consumable's rarity + how far out its biome is. Your Wizardry allows up to ${SC.P.tentCap()}×${SC.P.tentCap()}.</p>`;
  const row=h('div','bar2');[['c','Consumable'],['o','Ore']].forEach(([k,l])=>{const i=tentSel[k];const it=i>=0?m.inv[i]:null;const s=UI.slotEl(it,{c:'tentslot',i:k});s.classList.add('tentslot');s.dataset.k=k;s.title=l;if(!it){s.classList.add('eqs');s.dataset.lbl=l}row.appendChild(s)});
  const pv=SC.P.enlargePreview(tentSel.c,tentSel.o);const info=h('div','note',pv?`→ ${pv.size}×${pv.size}${pv.size<=T.size?' (no bigger than now)':''}`:'');row.appendChild(info);
  const go=h('button','btn accept hlG','Enlarge');go.disabled=!pv||pv.size<=T.size;go.onclick=()=>{SC.P.enlarge(tentSel.c,tentSel.o);tentSel={c:-1,o:-1};W.render()};row.appendChild(go);r4.appendChild(row);b.appendChild(r4)}}
// ---------- encounter ----------
function buildEnc(){const w=h('div','win frame hidden enc');w.id='encWin';w.innerHTML='<div class="wbody"></div>';$('wins').appendChild(w);WINS.enc={root:w,body:w.querySelector('.wbody')}}
UI.showEnc=function(e){const W=WINS.enc;const b=W.body;const g=G();const key=e.id+':'+e.res+':'+(e.bind?1:0);if(W.key===key&&UI.isOpen('enc'))return;if(!e.res)SC.sfx('enc_open',{vol:.35,gap:3000});else SC.sfx(e.ok>0?'ui_ok':'ui_bad',{vol:.5});W.key=key;b.innerHTML='';
 const top=h('div','enctop');const por=h('canvas','encpor');por.width=por.height=96;try{game().portrait(por,e)}catch(err){}
 const txt=h('div');txt.style.flex='1';const po=e.npc||g.world.poi(e.x,e.y)||{};const dsc=(po.desc||[]).map(i=>SC.DESCRIPTORS[i].w);
 const dc={friendly:'#6fdc8c',neutral:'#e8dcc0',hostile:'#ff7060'}[po.disp]||'#e8dcc0';
 txt.innerHTML=`<h3 style="color:${dc}">${esc(e.title)}</h3><div class="tags muted">${dsc.map(esc).join(' · ')}${po.disp?' · <span style="color:'+dc+'">'+po.disp+'</span>':''}${po.lvl?' · level '+po.lvl:''}</div><div class="scn">${esc(e.text)}</div><div class="intent">${esc(e.intent)}</div>${(()=>{const th=SC.Diary&&!e.guest&&SC.Diary.lineForEnc(e);return th?`<div class="thread">❧ ${esc(th.line)}</div>`:''})()}`;
 top.append(por,txt);b.appendChild(top);
 if(!e.res){if(e.guest){const who=(g.peers.get(e.by)||{presence:{}}).presence.n||'Your ally';b.appendChild(h('div','note',`You've joined ${who}. They choose; you'll share the skill XP. Walk away to leave.`))}
  const o=h('div','opts');for(const op of e.opts){const isG=op[2]<0;const bt=h('button','btn opt'+(isG?' gameopt':''));if(e.guest)bt.disabled=true;bt.innerHTML=`<span>${esc(op[1])}${op[3]?'<span class="skt">✦ '+esc(op[3])+'</span>':''}</span><span class="ch">${isG?'game':op[2]+'%'}</span>`;
  bt.onclick=()=>{if(isG){if(SC.Games.cur&&!SC.Games.cur.done)return UI.log('Finish your current game first.','bad');SC.Games.cur=null;g.encGame=e.id;game().pushReq(['gamestart',e.id]);UI.close('enc');const pn=po.lvl||1;
    SC.Games.start({g:op[0],opp:{type:'npc',id:'npc',name:e.title,lvl:pn},side:op[0]==='tablut'?(Math.random()<.5?1:2):0,first:Math.random()<.5?0:1,onEnd:res=>{g.encGame=null;game().pushReq(['choose',e.id,op[0],res])}});return}
   game().pushReq(['choose',e.id,op[0]]);o.querySelectorAll('button').forEach(x=>x.disabled=true)};o.appendChild(bt)}b.appendChild(o);
  b.appendChild(h('div','encfoot',e.bind?'⛓ Held in place until this is resolved (the hold breaks if something else hurts you).':'Walk more than 20 m away to leave (noted as fled; this one won\'t meet you again for half an hour).'))}
 else{const r=h('div','res '+(e.ok>0?'ok':'bad'));r.textContent=e.res;b.appendChild(r);const bt=h('button','btn','Continue');bt.style.marginTop='8px';bt.onclick=()=>{g.encDismissed.add(e.id);UI.close('enc')};b.appendChild(bt)}
 UI.open('enc')};

// ---------- map ----------
let mapState={cx:0,cy:0,scale:3,bamf:false};UI._mapState=mapState;
function buildMap(){const W=makeWin('mapWin','World Map',{key:'map',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)'}});WINS.map=W;
 W.body.innerHTML='<div class="maptools"><button class="btn sm hlG" id="mapShareB">Share map…</button><button class="btn sm hlB" id="mapRingB">Explore to ring…</button><div class="mappop hidden" id="mapPop"></div></div><div class="mapwrap"><canvas id="mapCv"></canvas><div class="mapleg" id="mapLeg"></div></div>';const cv=W.body.querySelector('#mapCv');
 // 0.13.2: share what you've explored with other players, and explore everything out to a chosen ring
 const pop=W.body.querySelector('#mapPop');const closePop=()=>{pop.classList.add('hidden');pop.innerHTML='';pop.dataset.k=''};
 W.body.querySelector('#mapShareB').onclick=()=>{if(pop.dataset.k==='share')return closePop();pop.dataset.k='share';const L=SC.MapShare?SC.MapShare.players():[];
  pop.innerHTML=L.length?'<h4>Share your map with</h4>'+L.map(p=>`<label class="mrow"><input type="checkbox" value="${esc(p.id)}" checked> ${esc(p.name)}</label>`).join('')+'<p class="muted">They see everything you\'ve explored, added to their own map.</p><div class="mbar"><button class="btn sm" id="mpSend">Share</button><button class="btn sm ghost" id="mpX">Cancel</button></div>'
   :'<h4>Share your map</h4><p class="muted">Nobody else is in this world right now. Share your code and invite someone first.</p><div class="mbar"><button class="btn sm ghost" id="mpX">Close</button></div>';
  pop.classList.remove('hidden');pop.querySelector('#mpX').onclick=closePop;const sb=pop.querySelector('#mpSend');if(sb)sb.onclick=()=>{const ids=[...pop.querySelectorAll('input:checked')].map(i=>i.value);SC.MapShare.share(ids);closePop()}};
 W.body.querySelector('#mapRingB').onclick=()=>{if(pop.dataset.k==='ring')return closePop();pop.dataset.k='ring';const F=G().fog;
  pop.innerHTML=`<h4>Explore everything out to a ring</h4><p class="muted">Rings 1–5 are the Trunk; you start at the edge of ring 6. Ring ${SC.RING.N} is the world's edge. The land you walked stays explored whatever you pick.</p><div class="mbar"><label>Ring <input type="number" id="mpRing" min="1" max="${SC.RING.N}" value="${F.ra||Math.min(SC.RING.N,(SC.ringAt?SC.ringAt(G().me.x,G().me.y):6)+1)}" style="width:4.5em"></label><button class="btn sm" id="mpGo">Explore</button>${F.ra?'<button class="btn sm ghost" id="mpOff">Undo (ring '+F.ra+')</button>':''}<button class="btn sm ghost" id="mpX">Cancel</button></div>`;
  pop.classList.remove('hidden');pop.querySelector('#mpX').onclick=closePop;
  pop.querySelector('#mpGo').onclick=()=>{const n=SC.clamp(+pop.querySelector('#mpRing').value|0,1,SC.RING.N);G().fog.setRing(n);chunkImg.clear();game().saveNow&&game().saveNow();UI.log(`Everything out to ring ${n} is now explored on your map.`,'good');closePop();UI._mimg=null;UI._mcv=null;UI.drawMini();drawMap()};
  const off=pop.querySelector('#mpOff');if(off)off.onclick=()=>{G().fog.setRing(0);chunkImg.clear();game().saveNow&&game().saveNow();UI.log('Your map shows only the land you\'ve explored again.');closePop();UI._mimg=null;UI._mcv=null;UI.drawMini();drawMap()}};
 W.render=function(){const g=G();if(!mapState.keep){mapState.cx=g.me.x;mapState.cy=g.me.y;if(!mapState.user&&g.view)mapState.scale=SC.clamp(16*g.view.zoom/g.view.dpr,4,40)}mapState.keep=false;drawMap()};W.onclose=()=>{mapState.bamf=false};
 let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,cx:mapState.cx,cy:mapState.cy,moved:false};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;const r=cv.getBoundingClientRect(),sc=mapState.scale*cv.width/r.width;mapState.cx=drag.cx-dx*(cv.width/r.width)/mapState.scale;mapState.cy=drag.cy-dy*(cv.height/r.height)/mapState.scale;drawMap()});
 cv.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&mapState.bamf){const r=cv.getBoundingClientRect();const x=Math.round(mapState.cx+((e.clientX-r.left)*(cv.width/r.width)-cv.width/2)/mapState.scale),y=Math.round(mapState.cy+((e.clientY-r.top)*(cv.height/r.height)-cv.height/2)/mapState.scale);
  if(game().doBamf(x,y)){mapState.bamf=false;UI.close('map')}}drag=null});
 if(SC.Pinch)SC.Pinch.attach(cv,()=>mapState.scale,v=>{mapState.user=1;mapState.scale=SC.clamp(v,SC.VMap&&SC.VMap.on()?.5:.5,64);drawMap()},()=>{drag=null});   /* v0.21.8: pinch to zoom */
 cv.addEventListener('wheel',e=>{e.preventDefault();mapState.user=1;mapState.scale=SC.clamp(mapState.scale*(e.deltaY<0?1.15:.87),SC.VMap&&SC.VMap.on()?.5:.5,64);drawMap()},{passive:false});
 // hover: what's on that tile and the biome it's in
 cv.addEventListener('pointermove',e=>{if(drag&&drag.moved){UI.wtipHide();return}const r=cv.getBoundingClientRect();const x=Math.floor(mapState.cx+((e.clientX-r.left)*(cv.width/r.width)-cv.width/2)/mapState.scale),y=Math.floor(mapState.cy+((e.clientY-r.top)*(cv.height/r.height)-cv.height/2)/mapState.scale);
  const info=SC.tileInfo&&SC.tileInfo(x,y,true);if(info)UI.wtip(info,e.clientX,e.clientY);else UI.wtipHide()});
 cv.addEventListener('pointerleave',()=>UI.wtipHide())}
const chunkImg=new Map();
// 0.13.2: far out, a chunk is drawn from every st-th tile, sampled straight from the generator
function chunkCanvas(cx,cy,st){st=st||1;const g=G();const k=cx+':'+cy+':'+st;const ver=g.fog.ver(cx,cy);let c=chunkImg.get(k);if(c&&c.ver===ver)return c.cv;
 const n=SC.CH/st;const cv=c?c.cv:document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d');const img=x.createImageData(n,n);
 const cols=st>1&&g.world.sampleChunk?g.world.sampleChunk(cx,cy,st):null;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=cx*SC.CH+i*st,Y=cy*SC.CH+j*st,o=(j*n+i)*4;if(!g.fog.isExp(X,Y)){img.data[o+3]=0;continue}const col=SC.rgb(cols?cols[j*n+i]:g.world.miniColor(X,Y));img.data[o]=col[0];img.data[o+1]=col[1];img.data[o+2]=col[2];img.data[o+3]=255}
 SC.sepia(img.data,SC.MAP_SEPIA);x.putImageData(img,0,0);chunkImg.set(k,{ver,cv});if(chunkImg.size>9000)chunkImg.delete(chunkImg.keys().next().value);return cv}
UI.mapFocus=function(x,y){mapState.cx=x;mapState.cy=y;mapState.scale=Math.max(mapState.scale,6)};
function drawMap(){const g=G();const cv=$('mapCv');if(!cv)return;if(SC.VMap&&SC.VMap.on()){try{SC.VMap.draw(cv,mapState);return}catch(e){console.error(e)}}const r=cv.getBoundingClientRect();cv.width=Math.max(200,r.width|0);cv.height=Math.max(200,r.height|0);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 c.fillStyle='#050403';c.fillRect(0,0,cv.width,cv.height);const S=mapState.scale,W=cv.width/S,H=cv.height/S;
 const x0=mapState.cx-W/2,y0=mapState.cy-H/2;
 if(S>=4&&SC.mapTile){const tx0=Math.floor(x0),ty0=Math.floor(y0),tx1=Math.ceil(x0+W),ty1=Math.ceil(y0+H),seed=g.world.seed;
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){if(!g.fog.isExp(x,y))continue;const k=g.world.tile(x,y),bi=g.world.biome(x,y);let v=(SC.h2(x,y,seed^5)*4)|0;if(k===SC.TK.TREE||(k===SC.TK.SP&&SC.BIOMES[bi].special==='bigfern')){const fh=SC.h2(x,y,seed^0x51f);v+=fh<.2?4:fh<.4?8:0}const im=SC.mapTile(bi,k,v);if(im)c.drawImage(im,Math.floor((x-x0)*S),Math.floor((y-y0)*S),Math.ceil(S)+1,Math.ceil(S)+1)}}
 else{const st=S<1?4:S<2?2:1;const draw=(cx,cy)=>{const px=(cx*SC.CH-x0)*S,py=(cy*SC.CH-y0)*S;if(px>cv.width||py>cv.height||px+SC.CH*S<0||py+SC.CH*S<0)return;c.drawImage(chunkCanvas(cx,cy,st),Math.floor(px),Math.floor(py),Math.ceil(SC.CH*S),Math.ceil(SC.CH*S))};
  const F=g.fog;if(F.ra){const R=Math.sqrt(F.raR2),C=SC.CH;const ax=Math.floor(x0/C),ay=Math.floor(y0/C),bx=Math.floor((x0+W)/C),by=Math.floor((y0+H)/C);
   for(let cy=ay;cy<=by;cy++)for(let cx=ax;cx<=bx;cx++){const nx=SC.clamp(0,cx*C,cx*C+C),ny=SC.clamp(0,cy*C,cy*C+C);if(nx*nx+ny*ny<=R*R||F.m.has(cx+':'+cy))draw(cx,cy)}}
  else for(const ck of F.chunks()){const [cx,cy]=ck.split(':').map(Number);draw(cx,cy)}}
 const P=(x,y)=>[(x-x0)*S,(y-y0)*S];
 const [tx,ty]=P(0,0);c.fillStyle='#ffd060';c.font='16px MedievalSharp, serif';c.fillText('✦ The Trunk',tx-6,ty+5);
 for(const p of g.peerList){const [x,y]=P(p.x,p.y);c.fillStyle='#000';c.fillRect(x-4,y-4,8,8);c.fillStyle=p.me?'#fff':SC.PCOL[p.col%8][0];c.fillRect(x-3,y-3,6,6);c.fillStyle='#fff';c.font='13px Averia Serif Libre, serif';c.fillText(p.nk||p.n,x+6,y-4)}
 {const O=UI.mapOverlay;if(O&&O.pins&&Date.now()<(O.until||0)){c.lineJoin='round';if(O.path&&O.path.length>1)for(const [w,col] of [[5,'rgba(0,0,0,.55)'],[2.2,'#f0c060']]){c.strokeStyle=col;c.lineWidth=w;c.setLineDash(w<3?[6,5]:[]);c.beginPath();O.path.forEach(([x,y],i)=>{const [a,b]=P(x+.5,y+.5);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()}c.setLineDash([]);
  O.pins.forEach((p,i)=>{const [a,b]=P(p.x+.5,p.y+.5);const on=p===O.cur;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(a,b+1,on?10:8,0,7);c.fill();c.fillStyle=on?'#ffcf50':p.ok>0?'#8ad08a':'#d07060';c.beginPath();c.arc(a,b-2,on?8:6,0,7);c.fill();c.fillStyle='#140e0a';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(String(i+1),a,b+1.5);c.textAlign='left';if(on){c.fillStyle='#fff';c.font='13px Averia Serif Libre, serif';c.fillText(p.title,a+11,b-6)}})}}
 $('mapLeg').innerHTML=mapState.bamf?'<b style="color:var(--gold)">Bamf:</b> click any explored place to teleport there (anyone standing next to you comes too). Esc to cancel.':'Drag to pan · scroll to zoom · only explored land is shown';}
UI.refreshMap=()=>{chunkImg.clear();drawMap()};
UI.openBamf=function(){mapState.bamf=true;UI.open('map')};

// ---------- settings ----------
let setPane='character';
UI._setPane=function(k){if(k&&PANES[k]){setPane=k;if(WINS.settings)WINS.settings.render()}return setPane};
function buildSettings(){const W=makeWin('setWin','mAsh Settings',{key:'settings',foot:true,pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(1040px,96vw)'}});WINS.settings=W;
 W.foot.innerHTML='';const rs=h('button','btn','Reset');rs.onclick=()=>{const theme=UI.S.theme;UI.S=JSON.parse(JSON.stringify(UI.DEF));UI.S.theme=theme;UI.saveSettings();UI.applyHud();W.render()};const cl=h('button','btn','Close · Esc');cl.onclick=()=>UI.close('settings');W.foot.append(rs,cl);
 W.render=function(){const b=W.body;b.innerHTML='';const wrap=h('div','setwrap');const nav=h('div','nav');const pane=h('div');
  const NAV=[['You',[['character','Character']]],['Interface',[['general','General'],['hud','HUD']]],['Controls',[['keys','Keys']]],['Game',[['graphics','Graphics'],['audio','Audio'],['mp','Co-op session'],['about','About']]],['Tuning',[['tune','Tuning']]]];
  for(const [sec,items] of NAV){nav.appendChild(h('div','sec',sec.toUpperCase()));for(const [k,l] of items){const bt=h('button',k===setPane?'on':'',l);bt.onclick=()=>{setPane=k;W.render()};nav.appendChild(bt)}}
  wrap.append(nav,pane);b.appendChild(wrap);PANES[setPane](pane)}}
const toggleEl=(on,fn)=>{const t=h('div','toggle'+(on?' on':''));t.setAttribute('role','switch');t.tabIndex=0;t.onclick=()=>{const v=!t.classList.contains('on');t.classList.toggle('on',v);fn(v)};return t};
let tuneCat='light';
const PANES={
 // 0.21.12 Tuning: every adjustable number, by category; each tab split into the WebGL engine (mAsh only) and Ash's design
 tune(p){const T=SC.Tune;if(!T){p.appendChild(h('div','info','Tuning is not available.'));return}
  const top=h('div','tunetop');top.appendChild(h('div','info','<span>Change any value and it takes effect at once. Values marked <b>changed</b> differ from the default. <b>Export to Clipboard</b> copies a report of every change, ready to paste as the defaults to change for the next version.</span>'));
  const bar=h('div','bar2');const ex=h('button','btn accept hlG','Export to Clipboard');ex.onclick=async()=>{const txt=T.report();let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){}
   if(!ok){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(e){}ta.remove()}
   ex.textContent=ok?'Copied ✓':'Copy failed: see the report below';setTimeout(()=>{ex.textContent='Export to Clipboard'},1800);pre.textContent=txt;pre.style.display='block'};
  const rt=h('button','btn','Reset this tab');rt.onclick=()=>{for(const d of T.DEFS)if(d[1]===tuneCat)T.reset(d[0]);UI.refreshTune()};
  const ra=h('button','btn','Reset all tuning');ra.onclick=()=>{if(confirm('Reset every tuning value to its default?')){T.reset();UI.refreshTune()}};
  const n=T.changed().length;bar.append(ex,rt,ra,h('span','muted',` ${n} value${n===1?'':'s'} changed`));top.appendChild(bar);p.appendChild(top);
  const tabs=h('div','ctabs tunetabs');for(const [k,l] of T.CATS){const c=T.changed().filter(d=>d.cat===k).length;const b=h('button','btn sm'+(k===tuneCat?' accept':''),l+(c?` (${c})`:''));b.onclick=()=>{tuneCat=k;UI.refreshTune()};tabs.appendChild(b)}p.appendChild(tabs);
  const cols=h('div','tunecols');
  for(const [grp,title,note] of [['engine','WebGL engine','How mAsh draws and handles. mAsh only.'],['ash','Ash design','Values testing Ash\'s own design: candidates for the GDD.']]){
   const col=h('div','card tunecol '+grp);col.appendChild(h('h4','',title));col.appendChild(h('p','muted',note));
   const L=T.DEFS.filter(d=>d[1]===tuneCat&&d[2]===grp).map(d=>T.byKey[d[0]]);if(!L.length)col.appendChild(h('p','muted','Nothing to tune here in this tab.'));
   for(const d of L){const v=SC.T(d.key),ch=T.vals[d.key]!=null;const r=h('div','trow'+(ch?' ch':''));
    const lab=h('div','tl');lab.innerHTML=`<b>${esc(d.label)}</b>${ch?' <span class="tch">changed</span>':''}<br><span class="muted">${esc(d.desc||'')}${d.desc?' ':''}Default ${+d.def.toFixed(4)}${d.unit?' '+esc(d.unit):''}.</span>`;
    const rng=h('input');rng.type='range';rng.min=d.min;rng.max=d.max;rng.step=d.step;rng.value=v;const num=h('input');num.type='number';num.min=d.min;num.max=d.max;num.step=d.step;num.value=+v.toFixed(4);
    const set=x=>{T.set(d.key,x);const nv=SC.T(d.key);rng.value=nv;num.value=+nv.toFixed(4);r.classList.toggle('ch',T.vals[d.key]!=null)};
    rng.oninput=()=>set(+rng.value);num.onchange=()=>set(+num.value);rng.onchange=()=>UI.refreshTune();
    const rs=h('button','btn sm','↺');rs.title='Back to the default';rs.disabled=!ch;rs.onclick=()=>{T.reset(d.key);UI.refreshTune()};
    const ctl=h('div','tc');ctl.append(rng,num,h('span','tu',esc(d.unit||'')),rs);r.append(lab,ctl);col.appendChild(r)}
   cols.appendChild(col)}
  p.appendChild(cols);const pre=h('pre','tunerep');pre.style.display='none';p.appendChild(pre)},
 overview(p){{const g=G();const r=h('div','card srow');r.innerHTML=`<div><h4>Nickname</h4><p>How you show in this world. Your name, <b>${esc(g.name)}</b>, is permanent and stays beneath it (it signs your save). Leave empty to go by your name.</p></div>`;const inp=h('input');inp.maxLength=16;inp.placeholder='none';inp.value=g.nick||'';
  inp.onchange=()=>{g.nick=String(inp.value).replace(/[^\w \-'.]/g,'').trim().slice(0,16);inp.value=g.nick;if(g.inGame)game().saveNow&&game().saveNow();UI.log(g.nick?`You now go by ${g.nick}.`:`You go by ${g.name} again.`,'good');UI.updateVitals&&UI.updateVitals()};r.appendChild(inp);p.appendChild(r)}
  p.appendChild(h('div','info','Switch features on or off right here.'));const g=h('div','cards2');
  const F=[['daynight','Day and night','The sky darkens and brightens over a 12-minute day. Lanterns matter at night.'],['canopy','Canopy shadows','Seeded shadows of the branches overhead in 2–4 layers, sliding left to right with the sun through the day (sharper and faster the lower they hang), with sun shafts by day.'],['lights','Dynamic lighting','Lanterns, campfires, lava and crystals cast real light (WebGL).'],
   ['nat','Painted trees and rocks','Trees, rocks, bushes and flowers from Mythryl\'s Pixel Terrain, taller than their tile; they turn half see-through while someone stands behind them.'],['cart','Painted creatures','Creatures drawn from the 100 Fantasy Characters pack, matched to each creature by shape and colour.'],['army','Painted bodies','Players and people drawn from the Miniature Army pack: archetype from your gear or their kind, tunic in your colour.'],['cpor','Encounter portraits','A painted portrait for each person or spirit you meet, the same one every time.'],['ttex','Painted leaves','Leaf textures on the tree canopies, swaying with the trees. Needs Painted ground.'],['wtex','Painted water','Drifting water textures in lakes, rivers and the sea. Needs Painted ground.'],['gtex','Painted ground','Painted ground textures under the world, tiling across many tiles as in Ash, tinted to each biome. Off: the pixel-art ground.'],['fog','Fog of war','Unexplored land stays hidden. Explored land you can\'t currently see is shown faded.'],['dmg','Damage numbers','Floating numbers for hits, loot and level-ups.'],
   ['names','Name labels','Names over players, NPCs and monsters.'],['autopick','Auto-pickup','Walking over a collectable picks it up.'],['blood','Blood effects','Blood sprays and stains from wounds (16+). Off shows sparks only.'],['fungi','Fungal glow','Spore-violet and sulphur fungi glow dully on the ground, and now and then one flares bright.'],['wood','Wood panels','Windows and panels on wood grain, framed by branches, with rough plank buttons (any theme).'],['mist','Biome mist','Drifting mist and haze in each biome, fading between them as you travel.'],['vignette','Vignette','A soft oval darkening towards the edges of the screen.'],['edgeblur','Edge blur','A gentle focus blur towards the edges of the screen. Strength and where each starts: Settings → Tuning → Screen effects.'],['perf','Performance display','Shows frames per second and what each part of the game costs, to find what slows it down. F3 also switches it.'],['route','Route tracing','Hold the left mouse button and draw the way you want to walk over explored land; let go and you walk it. Off: holding the button previews the path to the tile under the pointer, and letting go walks it.'],['camsnap','Camera snaps back','After dragging the view with the middle mouse button, moving your character glides the camera back to you. Off: the view stays where you left it until you middle-click or press Home.'],['tameall','Every creature is tamable','When you host, any wounded creature can be tamed, even humanoids, wisps and elementals. Off: beasts only.']];
  for(const [k,t,d] of F){const c=h('div','card fcard');const top=h('div','top');top.appendChild(h('h4','',t));top.appendChild(toggleEl(UI.S.feat[k],v=>{UI.S.feat[k]=v;UI.saveSettings()}));c.append(top,h('p','',d));g.appendChild(c)}
  p.appendChild(g)},
 gameplay(p){const r=h('div','card');r.innerHTML='<div><h4>Squeeze style</h4><p>When your bag is full, a squeeze crushes a little from your stacks to fit one more thing in. Choose which stacks pay first. Single items are always safe, and a squeeze asks before it takes from a Rare or better stack.</p></div>';const seg=h('div','seg');
  for(const k in SC.SQZ_STYLES){const S2=SC.SQZ_STYLES[k];const b=h('button',(UI.S.sqz||'def')===k?'on':'',S2[0]);b.title='Pays first: '+S2[2];b.onclick=()=>{UI.S.sqz=k;UI.saveSettings();WINS.settings.render()};seg.appendChild(b)}seg.style.marginTop='8px';r.appendChild(seg);p.appendChild(r);
  p.appendChild(h('div','note','Now: '+esc(game().squeezeRule())));
  {const a=h('div','card');a.innerHTML='<div><h4>Accessibility: held keys</h4><p>Hold keys down, or press once to turn them on and again to turn them off. Covers Shift (compare) and H (hold position: clicks turn you in place instead of walking).</p></div>';const sg=h('div','seg');sg.style.marginTop='8px';
   for(const [v,n] of [[false,'Hold'],[true,'Toggle']]){const b=h('button',!!UI.S.holdToggle===v?'on':'',n);b.onclick=()=>{UI.S.holdToggle=v;UI.saveSettings();WINS.settings.render()};sg.appendChild(b)}a.appendChild(sg);p.appendChild(a)}},   // 0.30.18
 theme(p){p.appendChild(h('div','info','Choose a colour theme. Ash Wood is the default; wood panels can go on any theme (Overview → Wood panels).'));const g=h('div','themes');
  for(const t of UI.THEMES){const c=h('div','tcard'+(UI.S.theme===t.n?' on':''));c.style.background=t.bg;c.style.borderColor=t.line;
   c.innerHTML=`<div class="tn" style="color:${t.gold}">${esc(t.n)}</div><div class="tp" style="border-color:${t.line};background:${t.panel}"><div style="color:${t.gold};font-weight:700">Section heading</div><div style="color:${t.ink}">Normal text</div><div style="color:${t.muted}">dim hint text</div></div><div class="tb"><span style="background:${t.btn};color:${t.ink}">Button</span><span style="background:${t.accept};color:#fff">Accept</span><span style="background:${t.close};color:#fff">Close</span></div>`;
   c.onclick=()=>{UI.S.theme=t.n;UI.applyTheme(t.n);UI.saveSettings();WINS.settings.render()};g.appendChild(c)}p.appendChild(g)},
 hud(p){{const r=h('div','card srow');r.innerHTML='<div><h4>Menus open as</h4><p>Full-screen menu: Inventory, Character, Crafting, Spellbook, Journal and Map as tabs on one screen (Q and E change tab). Separate windows: each opens on its own, as before 0.12.</p></div>';const seg=h('div','seg');
  [[true,'Full-screen menu'],[false,'Separate windows']].forEach(([v,l])=>{const b=h('button',(UI.S.fsMenu!==false)===v?'on':'',l);b.onclick=()=>{UI.FS.setOn(v);WINS.settings.render()};seg.appendChild(b)});r.appendChild(seg);p.appendChild(r)}
  p.appendChild(h('div','info','Each HUD element can be shown, set to fade after 3 seconds of no change (it returns when something changes or you hover it), or hidden.'));
  const pre=h('div','bar2');const simple=h('button','btn sm','Simple mode');simple.title='Hide or auto-fade almost everything';simple.onclick=()=>{Object.assign(UI.S.hud,{vitals:'auto',party:'hide',biome:'auto',mini:'auto',menu:'hide',log:'auto',chat:'auto',hot:'hide',prompt:'show'});UI.saveSettings();UI.applyHud();WINS.settings.render()};
  const modern=h('button','btn sm','Full RPG HUD');modern.onclick=()=>{UI.S.hud=Object.assign({},UI.DEF.hud);UI.saveSettings();UI.applyHud();WINS.settings.render()};
  const allA=h('button','btn sm','Everything auto-hides');allA.onclick=()=>{for(const [k] of HUDKEYS)UI.S.hud[k]='auto';UI.saveSettings();UI.applyHud();WINS.settings.render()};const ew=h('button','btn sm accept','✥ Edit windows');ew.title='Grey out every button so you can drag any panel or open window by clicking anywhere on it';ew.onclick=()=>{UI.close('settings');UI.Edit.layoutMode(true)};pre.append(ew,simple,modern,allA);p.appendChild(pre);
  for(const [k,t,d] of HUDKEYS){const r=h('div','card srow');const l=h('div');l.innerHTML=`<h4>${t}</h4><p>${d}</p>`;const seg=h('div','seg');
   [['show','Show'],['auto','Hide after 3s'],['hide','Hidden']].forEach(([v,lbl])=>{const bt=h('button',UI.S.hud[k]===v?'on':'',lbl);bt.onclick=()=>{UI.S.hud[k]=v;UI.saveSettings();UI.applyHud();WINS.settings.render()};seg.appendChild(bt)});
   const ids=(HUDIDS[k]||[]).filter(id=>UI.Edit&&UI.Edit.els.has(id));const rt=h('div','sright');rt.appendChild(seg);
   if(ids.length){const sc=h('label','hscale');const v0=Math.round(UI.Edit.scaleOf(ids[0])*100);sc.innerHTML=`<span>Scale</span><input type="range" min="50" max="200" step="5" value="${v0}"><em>${v0}%</em>`;const inp=sc.querySelector('input');inp.oninput=()=>{for(const id of ids)UI.Edit.setScale(id,+inp.value/100);sc.querySelector('em').textContent=inp.value+'%'};rt.appendChild(sc)}
   r.append(l,rt);p.appendChild(r)}},
 keys(p){p.appendChild(h('div','info','Keyboard controls. On touch screens, use the two sticks: the left one moves you, the right one turns you and acts when you let go.'));const K=[['WASD / Arrows','Move'],['N','Crouch, then lie prone; Shift+N stands up'],['Space or E','Talk, attack, open, mine, pick up'],['1','Dig (Study 1)'],['2','Blink (Wizardry 2)'],['3','Bamf (Wizardry 3)'],['Q','Drink best healing potion'],['4–6','Skill slots (abilities and spells)'],['7–9','Quick slots for potions, food and draughts'],['Shift (hold)','Sprint, using Stamina'],['Tab','Overlay map: off, faint, strong'],['V','Companion command: follow, stay, guard'],['I · Shift+I','Quick bag · full inventory'],['G','Tent'],['B','Spellbook'],['E','Feed a calm creature you face (when you carry something it eats); otherwise act or attack'],['R','Feed (as before)'],['K','Crafting'],['C','Skills'],['P','Companions'],['L','Appearance'],['F5','Console'],['I','Inventory'],['J','Compendium'],['M','Map'],['T','Chat'],['Left click','Walk there (hold and move to preview the way first)'],['Middle drag','Pan the view'],['Mouse wheel, + / −','Zoom'],[', / .','Minimap zoom in / out'],['Esc','Close window / settings']];
  for(const [k,d] of K){const r=h('div','card srow');r.innerHTML=`<h4>${d}</h4><span class="help"><kbd>${k}</kbd></span>`;p.appendChild(r)}},
 graphics(p){p.appendChild(h('div','info','Zoom with the mouse wheel in game. This sets the default.'));
  const r=h('div','card srow');r.innerHTML='<div><h4>Default zoom</h4><p>1.0 is the standard view. Higher values are closer.</p></div>';const inp=h('input');inp.type='range';inp.min=.175;inp.max=2.5;inp.step=.025;inp.value=UI.S.zoom;const v=h('span','',(+UI.S.zoom).toFixed(2));
  inp.oninput=()=>{UI.S.zoom=+inp.value;v.textContent=(+inp.value).toFixed(2);game().setZoom(UI.S.zoom);UI.saveSettings()};const w=h('div');w.style.display='flex';w.style.gap='10px';w.append(inp,v);r.appendChild(w);p.appendChild(r)},
 // 0.30.21: Settings → Character (asked 31 Dec 2026): nickname, body type, the save journal, achievements and player metrics
 character(p){const g=G(),m=g.me;const sec=(title,open,fill,note)=>{const d=h('details','s31sec');if(open)d.open=true;const sm=h('summary','',title);if(note)sm.appendChild(h('span','dim s31note',note));d.appendChild(sm);const b=h('div','s31body');fill(b);d.appendChild(b);p.appendChild(d);return d};
  {const tmp=h('div');PANES.overview(tmp);const nick=tmp.querySelector('.card.srow');if(nick)p.appendChild(nick)}
  if(m){const r=h('div','card srow');r.innerHTML='<div><h4>Body type</h4><p>How your body is built, from most masculine to most feminine. It changes only how you look.</p></div>';const sg=h('div','seg');
   ['Most masculine','Masculine','Between','Feminine','Most feminine'].forEach((n,k)=>{const b=h('button',(m.body|0)===k?'on':'',n);b.onclick=()=>{m.body=k;try{game().recompute&&game().recompute();game().saveNow&&game().saveNow()}catch(e){}UI.log('Your body type is now '+n.toLowerCase()+'.');WINS.settings.render()};sg.appendChild(b)});r.appendChild(sg);p.appendChild(r)}
  sec('Save journal',false,b=>PANES.saves(b),'autosave, export, load');
  sec('Achievements',false,b=>{const A=(UI.achievements?UI.achievements():[]);b.innerHTML=A.length?`<div class="s31ach">${A.map(a=>`<div class="s31a${a.done?' done':''}"><b>${a.done?'✦':'◇'} ${esc(a.n)}</b><span class="dim">${esc(a.d)}</span></div>`).join('')}</div>`:'<p class="dim">None yet.</p>'},(UI.achievements?UI.achievements().filter(a=>a.done).length:0)+' earned');
  sec('Player metrics',false,b=>{const M=UI.metrics?UI.metrics():[];b.innerHTML=`<div class="s31met">${M.map(([k,v])=>`<div><span class="dim">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`})},
 // 0.30.21: Overview and Gameplay in one tab, in sections that start folded
 general(p){const tmp=h('div'),tmp2=h('div');PANES.overview(tmp);PANES.gameplay(tmp2);const nick=tmp.querySelector('.card.srow');if(nick)nick.remove();
  const VIS=/day and night|canopy|light|painted|portrait|blood|fung|wood panels|mist|weather|shadow|glow|fog|sky|slime|tether/i;const vis=[],play=[];
  for(const c of tmp.querySelectorAll('.fcard')){(VIS.test(c.querySelector('h4')?c.querySelector('h4').textContent:'')?vis:play).push(c)}
  const acc=[...tmp2.querySelectorAll('.card')].filter(c=>/Accessibility/.test(c.textContent));const rules=[...tmp2.children].filter(c=>!acc.includes(c));
  const sec=(title,els,note)=>{const d=h('details','s31sec');const sm=h('summary','',title);if(note)sm.appendChild(h('span','dim s31note',note));d.appendChild(sm);const b=h('div','s31body'+(els.some(e=>e.classList&&e.classList.contains('fcard'))?' cards2':''));for(const e of els)b.appendChild(e);d.appendChild(b);p.appendChild(d)};
  p.appendChild(h('div','info','Everything that changes how the game plays and looks. Open a section to see its switches.'));
  sec('Look and world',vis,vis.length+' switches');sec('Play and convenience',play,play.length+' switches');sec('Gameplay rules',rules,'squeeze, carrying and more');if(acc.length)sec('Accessibility',acc,'held keys')},
 saves(p){p.appendChild(h('div','info','Your character, inventory, compendium, and the places you have explored are kept in this browser automatically. Export a save file to keep them on your disk.'));
  const r1=h('div','card srow');r1.innerHTML='<div><h4>Autosave</h4><p>Saves to this browser every 20 seconds.</p></div>';r1.appendChild(toggleEl(UI.S.autosave,v=>{UI.S.autosave=v;UI.saveSettings()}));p.appendChild(r1);
  {const r=h('div','card srow');r.innerHTML='<div><h4>Export the map</h4><p>Everything you have explored in this world as one PNG, at the game\'s full resolution (16 px a tile; very large maps step down to fit what the browser can make).</p></div>';const b=h('button','btn','Export map image');b.onclick=()=>{b.disabled=true;b.textContent='Drawing…';setTimeout(()=>{try{SC.Diary.exportMap()}finally{b.disabled=false;b.textContent='Export map image'}},30)};r.appendChild(b);p.appendChild(r)}
  const r2=h('div','card srow');r2.innerHTML='<div><h4>Export save file</h4><p>Downloads a .json file with your character and every explored area.</p></div>';const ex=h('button','btn accept hlG','Export');ex.onclick=()=>game().exportSave();r2.appendChild(ex);p.appendChild(r2);
  const r3=h('div','card srow');r3.innerHTML='<div><h4>Load save file</h4><p>Replaces your character with one from a file (from the title screen).</p></div>';const im=h('button','btn','Leave world to load…');im.onclick=()=>{UI.close('settings');game().leave()};r3.appendChild(im);p.appendChild(r3);
  const r4=h('div','card srow');r4.innerHTML='<div><h4>Save now</h4><p>Write everything to this browser immediately.</p></div>';const sv=h('button','btn','Save');sv.onclick=()=>{game().saveNow();UI.log('Saved.','good')};r4.appendChild(sv);p.appendChild(r4)},
 mp(p){const g=G();p.appendChild(h('div','info','Share this code. The seed grows the same world for them; your browser runs everything that happens and streams it.'));
  if(UI.coopInfo)UI.coopInfo(p);   /* 0.30.21: players, pings, security, seed and an invite link */
  const rc=h('div','card');UI.relayPanel(rc);p.appendChild(rc);
  const r=h('div','card srow');r.innerHTML='<div><h4>Invite code</h4><p>'+esc(game().netNote())+'</p></div>';const row=h('div');row.style.display='flex';row.style.gap='6px';const inp=h('input');inp.readOnly=true;inp.value=g.code||'';inp.style.width='260px';
  const cp=h('button','btn','Copy');cp.onclick=()=>{try{navigator.clipboard.writeText(g.code).then(()=>cp.textContent='Copied!',()=>{inp.select();cp.textContent='Ctrl+C'})}catch(e){inp.select()}};row.append(inp,cp);r.appendChild(row);p.appendChild(r);
  const lv=h('div','card srow');lv.innerHTML='<div><h4>Leave world</h4><p>Saves and returns to the title screen.'+(g.isHost?' Guests will be disconnected.':'')+'</p></div>';const lb=h('button','btn danger','Leave');lb.onclick=()=>{UI.close('settings');game().leave()};lv.appendChild(lb);p.appendChild(lv)}};

// ---------- relay (TURN) settings: title screen and Settings → Multiplayer ----------
UI.relayPanel=function(box){const R=SC.Relay;if(!R)return;const me=R.get();const site=!!(SC.TURN_API||(SC.TURN&&SC.TURN.length));
 box.innerHTML=`<h4 style="margin:0 0 4px">Relay (TURN)</h4>
 <p class="note">If joining says the host was found but the link won't open, your networks are blocking a direct connection. A relay carries the game between you instead. ${site?'<b>This site already has a relay set up.</b> You can add your own as well.':'Get a free one from <b>Metered Open Relay</b> (metered.ca, 20 GB a month, free account), then paste its credentials URL below. One player having it usually fixes the link; both is safest.'}</p>
 <label class="note">Credentials URL (Metered: https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=…)</label><input data-k="api" placeholder="https://…" value="${esc(me.api||'')}" style="width:100%">
 <div class="note" style="margin-top:6px">…or a TURN server:</div><div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:6px"><input data-k="url" placeholder="turn:host:3478" value="${esc(me.url||'')}"><input data-k="user" placeholder="username" value="${esc(me.user||'')}"><input data-k="pass" type="password" placeholder="password" value="${esc(me.pass||'')}"></div>
 <div class="row" style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap"><button class="btn accept" data-a="save">Save and test</button><button class="btn" data-a="clear">Clear</button><span class="note" data-k="out">${esc(R.status||'')}</span></div>`;
 const out=box.querySelector('[data-k=out]');
 box.querySelector('[data-a=save]').onclick=async()=>{const o={};box.querySelectorAll('input[data-k]').forEach(i=>o[i.dataset.k]=i.value.trim());R.set(o);out.textContent='Testing…';const r=await R.test();out.textContent=(R.status?R.status+' ':'')+r.msg;out.style.color=r.ok?'#7fe08a':'#ff9a7a';UI.relayState()};
 box.querySelector('[data-a=clear]').onclick=async()=>{R.set({});await R.build();UI.relayPanel(box);UI.relayState()}};
UI.relayState=function(){const el=document.getElementById('relayState');if(!el)return;const me=SC.Relay.get();const n=(SC.TURN_API||(SC.TURN&&SC.TURN.length)?1:0)+(me.api||me.url?1:0);
 if(/YOUR_?APP|YOUR_API_KEY/i.test(SC.TURN_API||'')){el.textContent='Relay: config.js still has the YOUR_APP placeholder';el.style.color='#ff9a7a';return}
 el.style.color='';el.textContent=!n?'Relay: none (direct connections only)':SC.Relay.status?'Relay: '+SC.Relay.status:SC.Relay.hasTurn()?'Relay: ready':'Relay: set up (checking…)'};
UI.openRelay=function(){const b=document.getElementById('relayBox');if(!b)return;b.classList.remove('hidden');UI.relayPanel(b)};
UI.refreshTune=()=>{if(UI.isOpen('settings')&&WINS.settings&&setPane==='tune')WINS.settings.render()};UI._chunkCanvas=chunkCanvas;UI._makeWin=makeWin;UI._WINS=WINS;UI._PANES=PANES;UI._h=h;UI._bindSlot=bindSlot;UI._toggle=toggleEl;
UI.build=function(){buildInv();buildChest();buildComp();buildSkills();buildBook();buildTent();if(UI.build2)UI.build2();if(UI.build14)UI.build14();if(UI.build15)UI.build15();buildEnc();buildMap();buildSettings();if(SC.Games)SC.Games.build();UI.initHud();if(UI.Edit&&!UI.Edit._inited){UI.Edit._inited=1;UI.Edit.init()}
 // touch pad
 const t=h('div');t.id='touch';t.innerHTML='<div class="r"><button data-d="3">▲</button></div><div class="r"><button data-d="1">◀</button><button data-a="act">A</button><button data-d="2">▶</button></div><div class="r"><button data-d="0">▼</button></div>';document.body.appendChild(t);
 t.querySelectorAll('[data-d]').forEach(b=>{const d=+b.dataset.d;b.addEventListener('pointerdown',e=>{e.preventDefault();game().touchDir(d)});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>game().touchDir(-1)))});
 t.querySelector('[data-a]').addEventListener('pointerdown',e=>{e.preventDefault();game().action('act')})};
SC.PCOL=[['#d8433b','#8e2720'],['#3b7fd8','#24508e'],['#3bb85a','#247538'],['#d8b33b','#8e7420'],['#9b4fd8','#62308e'],['#e07a2e','#924d1a'],['#2ec4c4','#1a7d7d'],['#e05aa0','#923a68']];
SC.PHAIR=['#5a3820','#2a2028','#c89838','#8a3020','#3a2a50','#d8d0c0','#5a3820','#2a2028'];
})();
