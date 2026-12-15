// mAsh v0.21.18 — the full-screen menu's new tabs and columns, after the Ash In-game UI canvas (10 Dec 2026):
// Character (vitals, name, Haming, at a glance, attributes), Skills (gifts on a golden spiral, claimed with points),
// Spellbook (the Realms of Creation beside the spell book) and Music (the handpan isn't in mAsh yet).
// Skill gifts (GDD, decided 10 Dec 2026): each skill level gives one point for that skill's gifts; claiming a gift
// doesn't lower the level. In mAsh a skill's abilities are its gifts: one point each, claimable from the level they need.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const esc=s=>UI.esc(s);
const F22=SC.FS22={};

// ---------- gifts ----------
F22.gifts=m=>{if(!m.gifts||typeof m.gifts!=='object'){m.gifts={};for(const A of SC.ABILITIES)if((m.sk[SC.SKI[A.sk]]|0)>=A.lv)m.gifts[A.k]=1}return m.gifts};
F22.points=(m,si)=>{const lv=SC.skLv(m.sk[si]|0);let used=0;const g=F22.gifts(m);for(const A of SC.ABILITIES)if(A.sk===SC.SKILLS[si].k&&g[A.k])used++;return Math.max(0,lv-used)};
F22.claim=function(k){const m=G().me;const A=SC.ABI[k];if(!A)return;const si=SC.SKI[A.sk];const g=F22.gifts(m);if(g[k])return;
 if((m.sk[si]|0)<A.lv){UI.log(`${A.n} needs ${SC.SKILLS[si].n} ${SC.lvReq(A.lv)}.`,'bad');return}if(F22.points(m,si)<1){UI.log(`No ${SC.SKILLS[si].n} points left: each level gives one.`,'bad');return}
 g[k]=1;G().dirty=true;SC.sfx&&SC.sfx('levelup',{vol:.4,gap:300});UI.log(`Claimed ${A.n} (${SC.SKILLS[si].n}).`,'good');try{game().recompute&&game().recompute()}catch(e){}render('gifts')};
// the local player's abilities need claiming; other players' (seen by the host) don't
const oHas=SC.hasAb;SC.hasAb=function(sk,k){if(!oHas(sk,k))return false;const g=G();if(!g||!g.me||sk!==g.me.sk)return true;return !!F22.gifts(g.me)[k]};

/* settle the claims as soon as a character is in play, so later level-ups wait to be claimed */
setInterval(()=>{const g=G();if(g&&g.inGame&&g.me&&!g.me.gifts)F22.gifts(g.me)},400);
let h,makeWin,WINS;
function render(k){try{if(WINS[k]&&UI.isOpen(k))WINS[k].render()}catch(e){console.error(e)}}

// ---------- Character ----------
function buildChar(){const W=makeWin('char22Win','Character',{key:'char22',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(420px,94vw)'}});WINS.char22=W;
 W.render=function(){const g=G(),m=g&&g.me;if(!m)return;const D=g.derived||{};const lv=m.sk.reduce((a,b)=>a+b,0);const st=SC.HUD14?SC.HUD14.maxSta(m):0;const at=SC.condAttrs?SC.condAttrs(m):{};
  const bar=(lab,v,mx,col)=>`<div class="vbar"><span>${lab}</span><div><i style="width:${Math.max(0,Math.min(100,v/Math.max(1,mx)*100))}%;background:${col}"></i></div><b>${Math.round(v)} / ${mx}</b></div>`;
  const res=(D.res||[]).map((v,i)=>v>0?`${SC.ELEMENTS[i]} ${v}`:'').filter(Boolean).join(' · ')||'none yet';
  const skl=SC.SKILLS.map((S,i)=>[S,SC.skLv(m.sk[i])]).sort((a,b)=>b[1]-a[1]);
  W.body.innerHTML=`<div class="card">${bar('Health',m.hp,m.mhp,'linear-gradient(90deg,#8a1e12,#e0502c)')}${bar('Stamina',m.st==null?st:m.st,st,'linear-gradient(90deg,#8a6a20,#e0b84c)')}${bar('Mana',m.mp,m.mmp,'linear-gradient(90deg,#1e3a8a,#5b8fe0)')}</div>
  <div class="card c22name"><h3>${esc(g.nick||g.name)}${g.nick?`<sub>${esc(g.name)}</sub>`:''}</h3><p>Level ${lv}${m.ham?` · Haming: ${esc(m.ham.side)} · ${esc(m.ham.animal)} (fortune ${m.ham.str|0})`:''}</p><button class="btn sm" data-a="look">Body and look… <i>L</i></button></div>
  <div class="card"><h4>At a glance</h4><div class="st"><b>Attack</b>${D.atk|0}${D.magic?' (+'+D.magic+' magic)':''}</div><div class="st"><b>Armour</b>${D.arm|0}</div><div class="st"><b>Sight · Fortune</b>${D.sight|0} · ${D.find|0}</div>${D.gath?`<div class="st"><b>Gathering</b>+${D.gath}%</div>`:''}<div class="st"><b>Resistances</b>${esc(res)}</div><div class="st"><b>Strongest skills</b>${skl.slice(0,3).map(([S,l])=>esc(S.n)+' '+l).join(' · ')}</div></div>
  <div class="card hl-g"><h4>Attributes</h4><p class="muted">In mAsh, conditions nudge them: Might → attack, Grace → speed, Vigour → health, Wits → magic.</p><div class="cattrs">${['Might','Grace','Vigour','Wits'].map(k=>`<span class="${at[k]>0?'up':at[k]<0?'down':''}"><b>${k}</b> ${at[k]>0?'+':''}${at[k]|0}</span>`).join('')}</div></div>`;
  W.body.querySelector('[data-a=look]').onclick=()=>UI.toggle('look')};
 setInterval(()=>render('char22'),2000)}

// ---------- Skills: the gift spiral ----------
let skSel=0,giftSel=null;
/* a golden spiral, r = a·φ^(θ/(π/2)), drawn from near the heart out to the panel's edge; gifts sit evenly along its length */
const PHI=(1+Math.sqrt(5))/2;
function spiralPoly(cx,cy,rMax){const a=6;const pts=[];for(let th=0;;th+=.04){const r=a*Math.pow(PHI,th/(Math.PI/2));if(r>rMax)break;pts.push([cx+r*Math.cos(th+Math.PI),cy+r*Math.sin(th+Math.PI)*.82,r])}return pts}
function spiralPts(n,cx,cy){const P=spiralPoly(cx,cy,235);let L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const start=L.findIndex((v,i)=>P[i][2]>=48);const l0=L[Math.max(0,start)],l1=L[L.length-1];const out=[];
 for(let k=0;k<n;k++){const t=l0+(l1-l0)*(n<2?.5:k/(n-1));let i=L.findIndex(v=>v>=t);if(i<0)i=L.length-1;out.push([P[i][0],P[i][1],i,P[i][2]])}return out}
function spiralPath(cx,cy){return spiralPoly(cx,cy,235).map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}
function buildGifts(){const W=makeWin('giftWin','Skills',{key:'gifts',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(1100px,96vw)'}});WINS.gifts=W;
 W.render=function(){const g=G(),m=g&&g.me;if(!m)return;const gf=F22.gifts(m);const tot=SC.SKILLS.reduce((a,S,i)=>a+F22.points(m,i),0);
  const S=SC.SKILLS[skSel];const L=m.sk[skSel]|0;const list=SC.ABILITIES.filter(a=>a.sk===S.k);if(!giftSel||!list.find(a=>a.k===giftSel))giftSel=(list.find(a=>!gf[a.k]&&L>=a.lv)||list[0]||{}).k;
  const left=`<div class="g22col card hl-b"><h4>Your skills <span class="pts">${tot} point${tot===1?'':'s'} to spend</span></h4><p class="muted">Each level gives one point to claim that skill's gifts. Claiming doesn't lower the level.</p>
   ${SC.SKILLS.map((K,i)=>{const lv=SC.skLv(m.sk[i]);const p=F22.points(m,i);return `<button class="g22sk${i===skSel?' on':''}" data-s="${i}"><span>${esc(K.n)}</span><span class="pips">${Array.from({length:10},(_,j)=>`<i class="${j<lv?'f':''}"></i>`).join('')}</span><b>${lv}</b><em class="${p?'':'z'}">${p}</em></button>`}).join('')}</div>`;
  const cx=300,cy=270;const P=spiralPts(list.length,cx,cy);let svg=`<svg viewBox="0 0 600 520" class="g22svg"><path d="${spiralPath(cx,cy)}" class="g22mould"/>`;
  list.forEach((A,i)=>{const [x,y]=P[i];const own=!!gf[A.k],ready=!own&&L>=A.lv,lock=!own&&!ready;const sel=A.k===giftSel;
   svg+=`<g class="g22n${own?' own':ready?' ready':' lock'}${sel?' sel':''}" data-k="${A.k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${sel?13:10}"/>${own?'<path d="M-5 0 l3.5 3.5 l6.5 -7" class="ck"/>':`<text y="4">${SC.lvReq(A.lv)}</text>`}<text class="lb ${x<cx?'l':'r'}" x="${x<cx?-16:16}" y="4">${esc(A.n)}</text></g>`});
  svg+=`<text x="${cx}" y="${cy+44}" class="g22heart">${esc(S.n)}</text></svg>`;
  const mid=`<div class="g22mid"><div class="g22title">${esc(S.n)} <span class="muted">level ${SC.skLv(L)} of ${SC.SKMAX}</span></div>${svg}<p class="muted g22key">Bright: ready to claim · ticked: claimed · dim: needs a higher level (the number). Click a gift to see it.</p></div>`;
  const A=SC.ABI[giftSel];let right='<div class="g22col card hl-g"><h4>Gift</h4><p class="muted">Pick a gift on the spiral.</p></div>';
  if(A){const own=!!gf[A.k],ready=!own&&L>=A.lv;const hk=SC.HB.keyOf('ab:'+A.k);
   right=`<div class="g22col card hl-g"><h4>Gift</h4><div class="g22gn">${UI.icoHTML(SC.abImg(A.k),UI.abIcon(A.k))} ${esc(A.n)}</div><p class="muted">${A.act?'Active':'Passive'} · from ${esc(S.n)}</p><p>${esc(A.d(Math.max(L,A.lv)))}</p>
    <div class="st"><b>Needs</b>${esc(S.n)} ${SC.lvReq(A.lv)}</div><div class="st"><b>Costs</b>1 ${esc(S.n)} point</div><div class="st"><b>You have</b>${F22.points(m,skSel)} ${esc(S.n)} point${F22.points(m,skSel)===1?'':'s'}</div>${A.act?`<div class="st"><b>Use</b>${A.mp?A.mp+' MP':'free'}${A.cd?' · '+A.cd+' s cooldown':''}</div>`:''}<div class="st"><b>Status</b>${own?'<span class="ok">Claimed</span>':ready?'Ready to claim':'Needs a higher level'}</div>
    <div class="bar2">${own?'<button class="btn" disabled>Claimed</button>':`<button class="btn accept" data-a="claim" ${ready&&F22.points(m,skSel)>0?'':'disabled'}>Claim</button>`}${own&&A.act?`<button class="btn sm" data-a="hot">${hk?'On hotbar '+hk.toUpperCase():'To hotbar'}</button><button class="btn sm" data-a="use">Use</button>`:''}</div>
    <p class="muted g22foot">Claimed gifts stay. Levels keep their +3% per level on encounters; points are what you spend on gifts.</p></div>`}
  W.body.innerHTML=`<div class="g22">${left}${mid}${right}</div>`;
  W.body.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{skSel=+b.dataset.s;giftSel=null;W.render()});
  W.body.querySelectorAll('.g22n').forEach(n=>n.onclick=()=>{giftSel=n.dataset.k;W.render()});
  const c=W.body.querySelector('[data-a=claim]');if(c)c.onclick=()=>F22.claim(giftSel);
  const ht=W.body.querySelector('[data-a=hot]');if(ht)ht.onclick=()=>{SC.HB.put('ab:'+giftSel);W.render()};
  const us=W.body.querySelector('[data-a=use]');if(us)us.onclick=()=>SC.P.cast(giftSel)}}

// ---------- Spellbook: the Realms of Creation ----------
const RK=['','sense','move','transmute','create','still open'];
function buildRealms(){const W=makeWin('realms22Win','Realms of Creation',{key:'realms22',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(400px,94vw)'}});WINS.realms22=W;
 W.render=function(){const m=G()&&G().me;if(!m||!SC.realmRanks)return;const R=SC.realmRanks(m),cap=SC.realmCap(m);const res=(G().derived&&G().derived.res)||[];
  W.body.innerHTML=`<p class="muted r22cap">Ceiling set by Wizardry ${SC.skLv(m.sk[SC.SKI.wizardry])}: up to rank ${Math.min(5,cap)}</p>`+SC.ELEMENTS.map((n,i)=>{const r=R.r[i]|0||1,x=R.x[i]|0,nx=r<5?SC.RANKXP[r+1]:0;
   return `<div class="r22 card"><span class="r22ic" style="background:${SC.ELCOL[i]}">${esc(n[0])}</span><div class="r22m"><b>${esc(n)}</b><span class="r22bar">${[1,2,3,4,5].map(j=>`<i class="${j<=r?'f':''}" style="${j<=r?'background:'+SC.ELCOL[i]:''}"></i>`).join('')}</span></div><div class="r22r"><span>${RK[r]}</span><small>${r<5?`${x}/${nx} casts`:'mastered'}${res[i]?' · 🛡 '+res[i]:''}</small></div></div>`}).join('')+
  '<p class="muted r22foot">Ranks: 1 sense · 2 move · 3 transmute · 4 create · 5 still open. Casting a realm\'s spells raises its rank; each rank adds 15% to its spell power and makes its ailment likelier.</p>'}}

// ---------- Music ----------
function buildMusic(){const W=makeWin('music22Win','Music',{key:'music22',pos:{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(1280px,96vw)'}});WINS.music22=W;
 /* 0.24.0: the handpan. Its frame lives on the page and is laid over this window while it is open, so loops keep playing when you close it */
 W.render=function(){if(!W.body.querySelector('.p24slot')){W.body.innerHTML=`<div class="p24slot"></div><div class="p24foot"><span class="muted">Your pan's scale sets its blessing once 8 notes have sounded. Shift+B takes the pan out into the HUD; loops keep playing when you close this tab.</span><span class="p24bless"></span><button class="btn sm" data-a="out">Take out (Shift+B)</button><button class="btn sm" data-a="g">Pastimes <i>O</i></button></div>`;
   W.body.querySelector('[data-a=g]').onclick=()=>{UI.FS&&UI.FS.close();UI.open('games')};W.body.querySelector('[data-a=out]').onclick=()=>SC.Handpan.toggleOut(true)}
  const slot=W.body.querySelector('.p24slot');requestAnimationFrame(()=>SC.Handpan.dock('full',slot));
  const H=SC.Handpan,bk=H.blessKey(),bl=W.body.querySelector('.p24bless');bl.innerHTML=bk?`<b>${H.BLESS[bk].n}</b> (${esc2(H.scale)}, die ${H.die}): ${H.BLESS[bk].e}${H.active()?' · <b class="good">pulsing</b>':''}`:`${esc2(H.scale)} carries no blessing`};
 const esc2=s=>String(s).replace(/[<>&]/g,'');
 setInterval(()=>{if(UI.isOpen('music22'))W.render();else if(SC.Handpan&&SC.Handpan.mode==='full')SC.Handpan.undock()},700);
 addEventListener('resize',()=>{if(UI.isOpen('music22'))W.render()})}

{const ob=UI.build;UI.build=function(){const r=ob.apply(this,arguments);try{h=UI._h;makeWin=UI._makeWin;WINS=UI._WINS;buildChar();buildGifts();buildRealms();buildMusic()}catch(e){console.error(e)}return r}}
})();
