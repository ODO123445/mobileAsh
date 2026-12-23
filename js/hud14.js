// mAsh — v0.14 HUD and handling, after the GDD's HUD section:
// Stamina (sprint with Shift), the compass strip to the Trunk and the nearest Branch, the sun and moon dial,
// the overlay map (Tab), hotbar tethers, consumable quick slots 7–9, the Quick bag (I), materials in Units,
// weight and the soft carry limit, and the green and blue importance highlights.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const G=()=>SC.G,game=()=>SC.game;const now=()=>performance.now();
const esc=s=>UI.esc(s);
const H=SC.HUD14={};

// ---------- Units and weight ----------
// Every material is counted in Units (GDD): 1 log for wood, 1 kg, 1 litre or 1 m. Weight is in kg.
const UNIT={'money.silver':['g',.001],'mat.wood':['log',8],'mat.bark':['kg',1],'mat.twig':['kg',1],'mat.hide':['m',2],'mat.leather':['m',1.5],'mat.linen':['m',.5],'mat.fibre':['kg',1],'mat.ashbud':['',.1],'mat.seamglow':['',.1]};
const CATW={gem:.02,rare:.1,ore:1,ingot:1,pattern:.2,potion:.5,relic:.5,flora:.05,fauna:.1,mineral:.2,fossil:2,bag:1,misc:.5};
const MISCW={'misc.chest':8,'misc.crate':6,'misc.barrel':8,'misc.wardrobe':12,'misc.scroll':.1,'misc.journal':.5,'misc.torch':.5,'misc.bread':.3,'misc.mead':.5};
const WEAPW={dagger:1,sword:3,axe:3,spear:3,mace:4,hammer:6,bow:1.5,staff:2,atgeir:4};
const ARMW={head:2,body:8,legs:4,hands:1,feet:2,shield:5,cloak:2,trinket:.1};
H.unitOf=it=>{if(!it)return '';const B=SC.ITEMS[it.b];if(!B)return '';if(UNIT[it.b])return UNIT[it.b][0];if(B.cat==='ore'||B.cat==='ingot')return 'kg';return ''};
H.unitText=it=>{const u=H.unitOf(it);const k=it.k||1;if(!u)return '';return u==='log'?`${k} log${k===1?'':'s'}`:`${k} ${u}`};
H.weightOne=it=>{const B=SC.ITEMS[it.b];if(!B)return .5;if(UNIT[it.b])return UNIT[it.b][1];if(MISCW[it.b]!=null)return MISCW[it.b];
 if(B.cat==='weapon')return WEAPW[B.wt]||3;if(B.cat==='armor')return ARMW[B.slot]||2;return CATW[B.cat]!=null?CATW[B.cat]:.5};
H.weightOf=it=>{if(!it)return 0;let w=H.weightOne(it)*(it.k||1);const c=it.x&&Array.isArray(it.x.c)?it.x.c:null;if(c)for(const a of c){const n=SC.unpack(a);if(n)w+=H.weightOf(n)}return w};
const isMat=it=>{const B=SC.ITEMS[it.b];return !!B&&(B.cat==='material'||B.cat==='ore'||B.cat==='ingot')};
// soft carry limit: Might and the bag set it; past it you walk slower, never stuck
H.carry=function(m){m=m||G().me;if(!m)return {w:0,lim:1,k:1};const p={worn:0,items:0,mats:0,money:0};
 for(const s in m.eq||{}){const it=m.eq[s];if(it)p.worn+=H.weightOf(it)}
 for(const it of m.inv||[]){if(!it)continue;if(isMat(it))p.mats+=H.weightOf(it);else p.items+=H.weightOf(it)}
 for(const it of m.over||[])if(it)p.items+=H.weightOf(it);
 p.money=0;for(const it of (m.inv||[]).concat(m.over||[]))if(it&&it.b==='money.silver'){const w=H.weightOf(it);p.money+=w;p.items-=w}
 const might=10+((SC.condAttrs?SC.condAttrs(m).Might:0)|0);const [c,r]=SC.invDims(m,m.sk);const fromBag=Math.round(c*r*.6);
 const lim=SC.T('carry.mul')*(SC.T('carry.base')+SC.T('carry.might')*might+fromBag);   /* v0.21.7: doubled (5 Dec 2026) */const w=p.worn+p.items+p.mats+p.money;const k=w<=lim?1:Math.max(.4,lim/w);
 return {w,lim,k,parts:p,might,fromBag}};
H.fmtKg=v=>v>=100?Math.round(v)+' kg':(Math.round(v*10)/10)+' kg';

// ---------- Stamina and sprinting ----------
// Stamina (GDD, as in Valheim) pays for sprinting and refills quickly. Hold Shift to sprint.
H.shift=false;let lastUse=0,tired=false;
addEventListener('keydown',e=>{if(e.key==='Shift')H.shift=true});addEventListener('keyup',e=>{if(e.key==='Shift')H.shift=false});addEventListener('blur',()=>{H.shift=false});
H.maxSta=m=>{const L=(m.sk||[]).reduce((a,b)=>a+b,0);return Math.round(60+2*L+5*((SC.condAttrs?SC.condAttrs(m).Vigour:0)|0))};
H.sprinting=false;
// speed factor for one step: sprint and the carry limit
H.moveK=function(moving){const g=G(),m=g.me;if(!m)return 1;const c=g._carry||(g._carry=H.carry(m));let k=c.k;if(SC.Comp15&&SC.Comp15.shadow())k*=.5;if(SC.ailRooted&&SC.ailRooted(m))k*=.0001;
 if(H.sprinting&&moving)k*=SC.T('move.sprint');return k};
H.tickSta=function(dt,moving){const g=G(),m=g.me;if(!m)return;const mx=H.maxSta(m);if(m.st==null)m.st=mx;m.mst=mx;
 const want=H.shift&&moving&&!g.inside&&!(SC.Console&&SC.Console.open);if(m.st<=0)tired=true;if(tired&&m.st>mx*.2)tired=false;
 H.sprinting=want&&!tired&&m.st>0;
 if(H.sprinting){m.st=Math.max(0,m.st-16*dt/1000);lastUse=now()}else if(now()-lastUse>700)m.st=Math.min(mx,m.st+28*dt/1000*(SC.staRegenK?SC.staRegenK(m):1))};

// ---------- moon phase and the dial ----------
// real moon phase (GDD: Haming follows the real moon); 0 new, 0.5 full
H.moonPhase=function(t){const syn=29.530588853,ref=Date.UTC(2000,0,6,18,14)/864e5;const d=(t||Date.now())/864e5;return (((d-ref)/syn)%1+1)%1};
H.moonName=p=>p<.03||p>.97?'New moon':p<.22?'Waxing crescent':p<.28?'First quarter':p<.47?'Waxing gibbous':p<.53?'Full moon':p<.72?'Waning gibbous':p<.78?'Last quarter':'Waning crescent';
function moonSVG(p,r){// lit part of a disc for phase p
 const k=Math.cos(p*2*Math.PI);const lit=p<.5?1:-1;const rx=Math.abs(k)*r;const sweepOut=p<.5?1:0;
 const outer=`M0,${-r} A${r},${r} 0 0 ${sweepOut} 0,${r}`;const inner=`A${rx},${r} 0 0 ${(k>0)===(p<.5)?1-sweepOut:sweepOut} 0,${-r}`;
 return `<circle r="${r}" fill="#1d2230"/><path d="${outer} ${inner} Z" fill="#e9e4cf"/>`}

// ---------- quick slots 7–9 (potions, food, draughts) ----------
const isConsumable=it=>{if(!it)return false;const B=SC.ITEMS[it.b];return !!B&&(B.cat==='potion'||it.b==='misc.bread'||it.b==='misc.mead')};
H.isConsumable=isConsumable;
const sigOf=it=>it.b+(it.e?':'+JSON.stringify(it.e):'');
H.findSig=function(sig){const inv=G().me.inv;let best=-1;for(let i=0;i<inv.length;i++){const it=inv[i];if(it&&sigOf(it)===sig){best=i;break}}
 if(best<0){const b=sig.split(':')[0];for(let i=0;i<inv.length;i++){const it=inv[i];if(it&&it.b===b){best=i;break}}}return best};
H.count=function(sig){const b=sig.split(':')[0];let n=0;for(const it of G().me.inv)if(it&&(sigOf(it)===sig||it.b===b))n+=it.k||1;return n};
let qcd=0;
H.assign=function(n,src){const m=G().me;const it=game().itemAt(src);if(!it||!isConsumable(it)){UI.log('Quick slots 7–9 take potions, food and draughts.','bad');return}m.qi=m.qi||['','',''];m.qi[n]=sigOf(it);H.growTethers();UI.log(`${SC.stats(it).name} is on quick slot ${7+n}.`);G().dirty=true;UI.updateHot()};
H.useQuick=function(n){const g=G(),m=g.me;const sig=(m.qi||[])[n];if(!sig){UI.log(`Quick slot ${7+n} is empty: choose a potion or food in your bag and press "To ${7+n}".`,'bad');return}
 if(now()<qcd)return;const i=H.findSig(sig);if(i<0){UI.log('You have none of that left.','bad');return}qcd=now()+1200;game().use({c:'inv',i})};

// ---------- recent items for the Quick bag ----------
H.recent=[];H.noteItem=function(it){if(!it)return;const s=sigOf(it);H.recent=[s,...H.recent.filter(x=>x!==s)].slice(0,10)};

// ---------- build ----------
let h,makeWin,WINS;
UI.build14=function(){h=UI._h;makeWin=UI._makeWin;WINS=UI._WINS;
 const hud=$('hud');
 // stamina bar under the hotbar
 const hot=$('hudHot');const sb=h('div','stabar');sb.id='hudSta';sb.innerHTML='<i></i>';sb.title='Stamina: hold Shift to sprint';hot.appendChild(sb);
 // compass strip
 const cp=h('div','hudel');cp.id='hudCompass';cp.dataset.hud='compass';cp.innerHTML='<div class="cstrip"></div><div class="cnote"></div>';hud.appendChild(cp);
 // sun and moon dial
 const dl=h('div','hudel');dl.id='hudDial';dl.dataset.hud='dial';dl.innerHTML='<svg viewBox="-34 -34 68 68" width="68" height="68"></svg><div class="dtxt"></div>';hud.appendChild(dl);
 // overlay map
 const ov=document.createElement('canvas');ov.id='ovMap';hud.insertBefore(ov,hud.firstChild);
 // tethers
 const tv=document.createElementNS('http://www.w3.org/2000/svg','svg');tv.id='tethers';hud.insertBefore(tv,$('hudBottom'));
 buildQbag();
 // HUD settings: overlay map and the Quick bag
 const P=UI._PANES;const oh=P.hud;P.hud=function(p){const card=(t,d,ctl)=>{const c=h('div','card srow');c.innerHTML=`<div><h4>${t}</h4><p>${d}</p></div>`;c.appendChild(ctl);p.appendChild(c)};
  const sel=h('select');['off','faint','strong'].forEach(v=>{const o=h('option','',v[0].toUpperCase()+v.slice(1));o.value=v;if(H.ovMode()===v)o.selected=true;sel.appendChild(o)});sel.onchange=()=>{UI.S.ovMode=sel.value;UI.saveSettings();ovKey=''};
  card('Overlay map','A see-through map of explored ground over the world around you, as in Diablo. Tab steps through off, faint and strong.',sel);
  const op=h('input');op.type='range';op.min=.1;op.max=1;op.step=.05;op.value=UI.S.ovA!=null?UI.S.ovA:.45;op.oninput=()=>{UI.S.ovA=+op.value;UI.saveSettings();ovKey=''};card('Overlay opacity','How strongly the overlay map shows.',op);
  card('I opens the Quick bag','On: I opens the small Quick bag and Shift+I the full inventory. Off: I opens the full inventory.',UI._toggle(UI.S.qbagFirst!==false,v=>{UI.S.qbagFirst=v;UI.saveSettings()}));
  oh(p)};
 UI.applyHud&&UI.applyHud()};

// ---------- compass ----------
const DIRS=[['N',-90],['E',0],['S',90],['W',180]];
let compKey='';
function nearestBranch(g){const m=g.me;const t=now();if(g._nb&&t-g._nb.t<1500&&Math.abs(g._nb.x-m.x)+Math.abs(g._nb.y-m.y)<12)return g._nb.p;
 let p=null;try{const gen=g.world.gen;if(gen&&gen.branchSegs){const R=220;const segs=gen.branchSegs(m.x-R,m.y-R,m.x+R,m.y+R);let bd=1e18;
  for(const s of segs){const P=s.b.pts[s.i-1],Q=s.b.pts[s.i];if(!P||!Q)continue;const ax=P[0],ay=P[1],bx=Q[0],by=Q[1];
   const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let u=((m.x-ax)*dx+(m.y-ay)*dy)/L;u=Math.max(0,Math.min(1,u));const px=ax+u*dx,py=ay+u*dy;const d=(px-m.x)**2+(py-m.y)**2;if(d<bd){bd=d;p=[px,py,Math.sqrt(d)]}}}}catch(e){}
 g._nb={t,x:m.x,y:m.y,p};return p}
function drawCompass(g){const m=g.me;const el=$('hudCompass');if(!el||el.classList.contains('off'))return;
 const face=Math.atan2(SC.DY[m.d]||0,SC.DX[m.d]||0)*180/Math.PI;const W=el.querySelector('.cstrip').clientWidth||280,span=180;
 const pos=a=>{let d=((a-face+540)%360)-180;return Math.abs(d)<=span/2?Math.round(W/2+d/span*W):null};
 const tr=Math.atan2(-m.y,-m.x)*180/Math.PI;const dist=Math.round(Math.hypot(m.x,m.y));const inT=SC.inTrunk&&SC.inTrunk(m.x,m.y);
 const br=nearestBranch(g);const ba=br?Math.atan2(br[1]-m.y,br[0]-m.x)*180/Math.PI:null;
 const key=[Math.round(face),Math.round(tr),br?Math.round(ba)+':'+Math.round(br[2]):'',dist>>3].join('|');if(key===compKey)return;compKey=key;
 let s='';for(let a=-180;a<180;a+=15){const x=pos(a);if(x==null)continue;s+=`<i class="tk${a%45===0?' big':''}" style="left:${x}px"></i>`}
 for(const [l,a] of DIRS){const x=pos(a);if(x!=null)s+=`<b class="cd" style="left:${x}px">${l}</b>`}
 const tx=pos(tr);if(tx!=null&&!inT)s+=`<span class="cm trunk" style="left:${tx}px" title="The Trunk">✦</span>`;
 if(ba!=null&&br[2]>1.5){const bx=pos(ba);if(bx!=null)s+=`<span class="cm branch" style="left:${bx}px" title="Nearest Branch">◆</span>`}
 el.querySelector('.cstrip').innerHTML=s;
 el.querySelector('.cnote').innerHTML=inT?'Inside the Trunk':`<span class="trunk">✦</span> Trunk ${dist.toLocaleString()} m`+(br?` · <span class="branch">◆</span> Branch ${br[2]<1.5?'here':Math.round(br[2])+' m'}`:'')}

// ---------- dial ----------
let dialKey='';
function drawDial(g){const el=$('hudDial');if(!el||el.classList.contains('off'))return;const ph=game().dayPhase?game().dayPhase():.5;const mp=H.moonPhase();
 const key=Math.round(ph*240)+'|'+Math.round(mp*100);if(key===dialKey)return;dialKey=key;
 // the hand turns once a day: noon at the top, midnight at the bottom
 const ang=(ph-.5)*2*Math.PI;const day=Math.sin((ph-.25)*2*Math.PI)>-.05;const hx=Math.sin(ang)*22,hy=-Math.cos(ang)*22;
 const sky=day?'#3a5f8a':'#11162a';
 el.querySelector('svg').innerHTML=`<defs><clipPath id="dclip"><circle r="30"/></clipPath></defs><circle r="31" fill="${sky}" stroke="var(--line,#6a5434)" stroke-width="2"/>
  <g clip-path="url(#dclip)"><rect x="-32" y="6" width="64" height="30" fill="rgba(20,14,8,.75)"/></g>
  ${day?`<circle cx="${hx}" cy="${hy}" r="6" fill="#ffd060"/>`:`<g transform="translate(${hx},${hy})">${moonSVG(mp,6)}</g>`}
  <g transform="translate(0,18)">${moonSVG(mp,6)}</g>`;
 const hr=Math.floor(((ph*24)+24)%24),mn=Math.floor(((ph*24)%1)*60);
 el.querySelector('.dtxt').textContent=`${String(hr).padStart(2,'0')}:${String(mn).padStart(2,'0')}`;el.title=`${day?'Day':'Night'} · ${H.moonName(mp)} (the real moon tonight)`}

// ---------- overlay map (Tab) ----------
H.ovMode=()=>UI.S.ovMode||'off';
H.cycleOverlay=function(){const o=['off','faint','strong'];const i=o.indexOf(H.ovMode());UI.S.ovMode=o[(i+1)%3];UI.saveSettings();UI.log('Overlay map: '+UI.S.ovMode+'.');ovKey=''};
let ovKey='',ovT=0;
function drawOverlay(g){const cv=$('ovMap');if(!cv)return;const mode=H.ovMode();const W=innerWidth,Hh=innerHeight;
 if(mode==='off'||!g.world||g.inside){if(cv.style.display!=='none'){cv.style.display='none'}return}cv.style.display='block';
 const dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(Hh*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);ovKey=''}
 const m=g.me;const S=Math.max(3,Math.round(6*dpr));const key=[m.x,m.y,mode,S,UI.S.ovA,g.fog.rav|0,Math.floor(now()/1000)].join('|');if(key===ovKey&&now()-ovT<1000)return;ovKey=key;ovT=now();
 const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);const a=(mode==='strong'?.62:.3)*(UI.S.ovA!=null?UI.S.ovA/.45:1);c.globalAlpha=Math.min(.9,a);c.imageSmoothingEnabled=false;
 const cx=cv.width/2,cy=cv.height/2;const CH=SC.CH;const rx=Math.ceil(cv.width/2/S/CH)+1,ry=Math.ceil(cv.height/2/S/CH)+1;const pcx=Math.floor(m.x/CH),pcy=Math.floor(m.y/CH);
 for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const kx=pcx+i,ky=pcy+j;if(!g.fog.m.has(kx+':'+ky)&&!g.fog.ra)continue;const cc=UI._chunkCanvas(kx,ky,1);c.drawImage(cc,Math.floor(cx+(kx*CH-m.x-.5)*S),Math.floor(cy+(ky*CH-m.y-.5)*S),CH*S,CH*S)}
 c.globalAlpha=Math.min(1,a*1.6);
 // group members and the Trunk arrow
 for(const p of g.peerList||[]){if(p.me||p.x==null)continue;const x=cx+(p.x-m.x)*S,y=cy+(p.y-m.y)*S;c.fillStyle=SC.PCOL[(p.col|0)%8][0];c.beginPath();c.arc(x,y,S*1.2,0,7);c.fill()}
 c.fillStyle='#fff';c.fillRect(cx-S/2,cy-S/2,S,S);
 const tx=-m.x,ty=-m.y,d=Math.hypot(tx,ty);if(d>4){const ux=tx/d,uy=ty/d;const R=Math.min(cv.width,cv.height)*.42;const px=cx+ux*Math.min(R,d*S),py=cy+uy*Math.min(R,d*S);
  c.save();c.translate(px,py);c.rotate(Math.atan2(uy,ux));c.fillStyle='#ffd060';c.beginPath();c.moveTo(10*dpr,0);c.lineTo(-6*dpr,-6*dpr);c.lineTo(-3*dpr,0);c.lineTo(-6*dpr,6*dpr);c.closePath();c.fill();c.restore()}
 c.globalAlpha=1}

// ---------- hotbar tethers ----------
// vines from the Health and Mana orbs to the slots that draw on them or restore them; a moved ability regrows its vine over 2 s
const tGrow=new Map();let tKey='';
function slotUse(a){const g=G(),m=g.me;const out={hp:false,mp:false};
 if(a&&a.startsWith('h:')&&SC.HB)return SC.HB.slotUse(a.slice(2));
 if(a==='potion'){out.hp=true;return out}
 if(/^q\d$/.test(a)){const q=(m.quick||[])[+a[1]]||'';if(q.startsWith('sp:')){out.mp=true;return out}const A=SC.ABI[q];if(A){out.mp=A.mp>0;let d='';try{d=typeof A.d==='function'?A.d(1):String(A.d||'')}catch(e){}out.hp=/\bheal|regenerat|mend/i.test(d)}return out}
 if(/^c\d$/.test(a)){const sig=(m.qi||[])[+a[1]]||'';if(sig.startsWith('misc.bread')||sig.startsWith('pot'))out.hp=true;if(sig.startsWith('misc.mead'))out.mp=true;return out}
 if(a==='blink'||a==='bamf'){const A=SC.ACTIONS.find(x=>x.k===a);if(A&&A.mp)out.mp=true}
 return out}
H.growTethers=function(){tKey=''};
function drawTethers(g){const sv=$('tethers');if(!sv)return;if(document.body.classList.contains('perf-noteth')){if(sv.innerHTML)sv.innerHTML='';tKey='';return}const hp=$('orbHp'),mp=$('orbMp');if(!hp||!mp||$('hudHot').classList.contains('off')){sv.innerHTML='';return}
 const sl=[...document.querySelectorAll('#hudHot .hs')];const t=now();
 const rh=hp.getBoundingClientRect(),rm=mp.getBoundingClientRect();if(!rh.width||!rm.width){sv.innerHTML='';return}
 const items=[];for(const b of sl){const u=slotUse(b.dataset.a);if(!u.hp&&!u.mp)continue;const r=b.getBoundingClientRect();const id=b.dataset.a+':'+((G().me.quick||[]).join()+(G().me.qi||[]).join());
  if(u.hp)items.push(['hp',b.dataset.a,r,id]);if(u.mp)items.push(['mp',b.dataset.a,r,id])}
 const key=items.map(i=>i[0]+i[1]+Math.round(i[2].left)+Math.round(i[2].top)).join('|')+Math.round(rh.left)+Math.round(rm.left)+Math.round(rh.top);
 // a slot whose content changed grows again
 for(const [k,a,,id] of items){const tk=k+a;const prev=tGrow.get(tk);if(!prev||prev.id!==id)tGrow.set(tk,{id,t0:t})}
 const growing=[...tGrow.values()].some(v=>t-v.t0<2000);if(key===tKey&&!growing)return;tKey=key;
 let s='';for(const [k,a,r] of items){const o=k==='hp'?rh:rm;const sx=k==='hp'?o.left+o.width*.72:o.left+o.width*.28,sy=o.top+o.height*.25;const ex=r.left+r.width/2,ey=r.top+2;
  const mx=(sx+ex)/2,my=Math.min(sy,ey)-26-Math.abs(ex-sx)*.06;const d=`M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
  const gv=tGrow.get(k+a);const p=Math.min(1,(t-gv.t0)/2000);const grow=`pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:${(100-p*100).toFixed(1)}"`;
  // GDD (decided 6 Dec 2026): Health's tether is a vine with a little red running through it; Mana's a slime-mould strand with bits of blue running through it
  if(k==='hp'){s+=`<path class="vine" d="${d}" stroke="#6e7c34" ${grow}/>`;
   if(p>=1){s+=`<path class="tflow red" d="${d}"/>`;const lx=mx*.5+(sx+ex)/4,ly=my*.5+(sy+ey)/4;s+=`<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="3.2" ry="1.6" fill="#6e7c34" transform="rotate(-30 ${lx.toFixed(1)} ${ly.toFixed(1)})"/>`}}
  else{s+=`<path class="slime" d="${d}" ${grow}/><path class="slimec" d="${d}" ${grow}/>`;
   if(p>=1){s+=`<path class="tflow blue" d="${d}"/>`;const rx=mx*.5+(sx+ex)/4,ry=my*.5+(sy+ey)/4;   /* a small rivulet off the strand */
    s+=`<path class="slimer" d="M${rx.toFixed(1)},${ry.toFixed(1)} q${(ex>sx?-6:6)},5 ${(ex>sx?-4:4)},11"/>`}}}
 sv.innerHTML=s}

// ---------- hotbar: quick slots 7–9 ----------
const oHot=UI.updateHot;
UI.updateHot=function(){oHot.apply(this,arguments);const g=G();if(!g||!g.me)return;const m=g.me;m.qi=m.qi||['','',''];
 for(const b of document.querySelectorAll('.hs')){const a=b.dataset.a;if(!/^c\d$/.test(a))continue;const n=+a[1];const sig=m.qi[n]||'';let ic='',nm='',cnt=0;
  if(sig){const b0=sig.split(':')[0];const i=H.findSig(sig);const it=i>=0?m.inv[i]:{b:b0,k:1};cnt=H.count(sig);try{ic=`<img class="pimg" src="${SC.iconURL(it,40)}" alt="">`}catch(e){ic='⚗'}nm=SC.stats(it).name}
  const gg=b.querySelector('.g');if(gg._ic!==ic){gg.innerHTML=ic;gg._ic=ic}gg.classList.toggle('hasimg',!!ic);b.querySelector('.nm').textContent=nm?nm.split(' ').slice(-1)[0]:'';b.querySelector('.c').textContent=sig?'×'+cnt:'';
  b.classList.toggle('locked',!sig||!cnt);b.title=sig?`${nm} (${cnt} left) · ${7+n} to use`:`Quick slot ${7+n}: choose a potion or food in your bag and press "To ${7+n}"`}};

// ---------- Quick bag ----------
function buildQbag(){const W=makeWin('qbagWin','Quick bag',{key:'qbag',pos:{left:'50%',bottom:'150px',transform:'translateX(-50%)'}});WINS.qbag=W;
 W.render=function(){const g=G(),m=g.me;const b=W.body;b.innerHTML='';
  const qs=h('div','qbq');for(let n=0;n<3;n++){const sig=(m.qi||[])[n]||'';const d=h('div','qbs');const i=sig?H.findSig(sig):-1;const it=i>=0?m.inv[i]:null;
   d.innerHTML=`<span class="k">${7+n}</span>${it?`<img src="${SC.iconURL(it,40)}"><span>${esc(SC.stats(it).name)} ×${H.count(sig)}</span>`:`<span class="muted">${sig?'none left':'empty'}</span>`}`;if(it){d.onclick=()=>H.useQuick(n);d.title='Use'}qs.appendChild(d)}b.appendChild(qs);
  b.appendChild(h('div','qbh','Recent items'));const list=h('div','qbl');let shown=0;
  for(const sig of H.recent){const i=H.findSig(sig);if(i<0)continue;const it=m.inv[i];shown++;const r=h('div','qbr');
   r.innerHTML=`<img src="${SC.iconURL(it,40)}"><span class="nm">${esc(SC.stats(it).name)}${it.k>1?' ×'+it.k:''}${H.unitOf(it)?` <small>(${esc(H.unitText(it))})</small>`:''}</span>`;
   const add=(l,f,t)=>{const bt=h('button','btn sm',l);bt.title=t||'';bt.onclick=e=>{e.stopPropagation();f();W.render()};r.appendChild(bt)};
   add('Use',()=>game().use({c:'inv',i}),'Use, equip, eat or drink');if(SC.HB)add('To hotbar',()=>SC.HB.put('it:'+sigOf(it)),'Put it on the first free hotbar slot');
   list.appendChild(r);if(shown>=8)break}
  if(!shown)list.appendChild(h('div','muted','Nothing picked up or used yet this session.'));b.appendChild(list);
  const c=H.carry(m);b.appendChild(h('div','note',`Carrying ${H.fmtKg(c.w)} of ${H.fmtKg(c.lim)}${c.k<1?` · <b style="color:#e08a60">${Math.round((1-c.k)*100)}% slower</b>`:''}`));
  b.appendChild(h('div','qbh','Equipment sets'));const sl=h('div','qbl');H.sets(m).forEach((S,n)=>{const r=h('div','qbr qbset');
   const icons=S?Object.values(S.eq).slice(0,6).map(sg=>{try{const it=SC.unpack(JSON.parse(sg));return `<img src="${SC.iconURL(it,32)}" title="${esc(SC.stats(it).name)}">`}catch(e){return ''}}).join(''):'<span class="muted">empty</span>';
   r.innerHTML=`<span class="k">⇧${n+1}</span><span class="nm">${S?esc(S.n):'Set '+(n+1)}</span><span class="sic">${icons}</span>`;
   const add=(l,f,t,c)=>{const bt=h('button','btn sm'+(c?' '+c:''),l);bt.title=t||'';bt.onclick=e=>{e.stopPropagation();f();W.render()};r.appendChild(bt)};
   if(S)add('Wear',()=>H.wearSet(n),`Swap into this set (Shift+${n+1})`,'accept');add(S?'Update':'Save',()=>H.saveSet(n),'Save what you are wearing now into this set');if(S)add('×',()=>H.clearSet(n),'Clear this set');sl.appendChild(r)});b.appendChild(sl);
  const bar=h('div','bar2');const full=h('button','btn sm hlB','Full inventory (Shift+I)');full.onclick=()=>{UI.close('qbag');UI.open('inv')};bar.appendChild(full);b.appendChild(bar)}}
// ---------- equipment sets (GDD Items: sets swap a whole loadout with one key) ----------
// Three sets, kept in the save. Save what you wear into a set; wear it again with Shift+1, 2 or 3
// or from the Quick bag. Slots a set leaves empty are left alone; the bag slot isn't part of sets.
const SETSLOTS=()=>SC.EQSLOTS.filter(k=>k!=='bag');
const gearSig=it=>{const a=SC.pack(Object.assign({},it,{k:1,at:0}));return JSON.stringify(a)};
H.sets=m=>{m=m||G().me;if(!Array.isArray(m.sets))m.sets=[null,null,null];while(m.sets.length<3)m.sets.push(null);return m.sets};
H.saveSet=function(n){const m=G().me;const S=H.sets(m);const eq={};let k=0;for(const sl of SETSLOTS()){const it=m.eq[sl];if(it){eq[sl]=gearSig(it);k++}}
 if(!k){UI.log('Wear something first: a set remembers what you have on.','bad');return}S[n]={n:(S[n]&&S[n].n)||'Set '+(n+1),eq};UI.log(`Saved what you're wearing as ${S[n].n} (Shift+${n+1}).`,'good');G().dirty=true;UI.refresh()};
H.wearSet=function(n){const g=G(),m=g.me;const S=H.sets(m)[n];if(!S){UI.log(`Set ${n+1} is empty: save what you're wearing into it from the Quick bag.`,'bad');return}
 const missing=[];let changed=0;
 for(const sl of SETSLOTS()){const want=S.eq[sl];if(!want)continue;const cur=m.eq[sl];if(cur&&gearSig(cur)===want)continue;
  const i=m.inv.findIndex(x=>x&&gearSig(x)===want);if(i<0){let nm='?';try{nm=SC.stats(SC.unpack(JSON.parse(want))).name}catch(e){}missing.push(nm);continue}
  game().use({c:'inv',i});if(m.eq[sl]&&gearSig(m.eq[sl])===want)changed++}
 SC.sfx&&SC.sfx('bag');UI.log(`${S.n}: ${changed?changed+' piece'+(changed>1?'s':'')+' swapped':'already worn'}${missing.length?'; not in your bag: '+missing.join(', '):''}.`,missing.length?'bad':'good')};
H.clearSet=function(n){H.sets()[n]=null;G().dirty=true;UI.refresh()};
addEventListener('keydown',e=>{if(!e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;const d=/^Digit([123])$/.exec(e.code||'');if(!d)return;const g=G();if(!g||!g.inGame)return;
 const t=document.activeElement;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;e.preventDefault();e.stopImmediatePropagation();H.wearSet(+d[1]-1)},true);
H.openBag=function(full){if(full||UI.S.qbagFirst===false){UI.close('qbag');UI.toggle('inv');return}UI.toggle('qbag')};

// ---------- highlights: green for the most important element in a window, blue for the second ----------
UI.hl=function(el,c){if(el)el.classList.add(c==='b'?'hlB':'hlG');return el};

// ---------- per-frame ----------
let carryT=0;
H.tick=function(dt,moving){const g=G();if(!g||!g.inGame||!g.me)return;H.tickSta(dt,moving);
 if(now()-carryT>500){carryT=now();g._carry=H.carry(g.me);const c=g._carry;if(c.k<1&&!g._overMsg){g._overMsg=1;UI.log(`You carry ${H.fmtKg(c.w)}, over your limit of ${H.fmtKg(c.lim)}: you walk slower.`,'bad')}if(c.k>=1)g._overMsg=0}
 const sb=$('hudSta');if(sb){const m=g.me;const k=m.mst?m.st/m.mst:1;sb.firstChild.style.width=(k*100).toFixed(1)+'%';sb.classList.toggle('full',k>=.999);sb.classList.toggle('low',k<.2)}
 drawCompass(g);drawDial(g);drawOverlay(g);drawTethers(g)};
})();
