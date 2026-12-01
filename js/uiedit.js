// mAsh — movable, scalable, recolourable UI: every window and HUD panel, the hotbar and the health/magic orbs included (0.10)
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const $=id=>document.getElementById(id);
const E=UI.Edit={els:new Map(),L:{els:{},override:null}};
const KEY='mash.ui';
const NAMES={hudVitals:'Character plate',hudParty:'Party',hudBiome:'Biome banner',hudMini:'Minimap',hudLog:'Captions',hudChat:'Chat',hudPrompt:'Action prompt',hudMenu:'Menu buttons',hudTarget:'Target',hudHot:'Hotbar',orbHp:'Health orb',orbMp:'Magic orb',
 invWin:'Bag',chestWin:'Chest',compWin:'Compendium',skillWin:'Skills',bookWin:'Spellbook',tentWin:'Tent',encWin:'Encounter',mapWin:'Map',setWin:'Settings',lookWin:'Appearance',petWin:'Companions',readWin:'Read',gameWin:'Pastimes'};
const EXCLUDE=new Set(['hudBottom']);
// the hotbar and orbs sit in a centred row at the bottom; moving one lifts it out of the row (resetting puts it back in its place)
const ROW=['orbHp','hudHot','orbMp'];
function detach(el){if(!el.parentElement||el.parentElement.id!=='hudBottom')return;const r=el.getBoundingClientRect();$('hud').appendChild(el);el.classList.add('detached');
 Object.assign(el.style,{position:'absolute',margin:'0',left:r.left+'px',top:r.top+'px',right:'auto',bottom:'auto',transform:'none'})}
function reattach(el){const hb=$('hudBottom');if(!hb||el.parentElement===hb)return;const i=ROW.indexOf(el.id);let next=null;for(const id of ROW.slice(i+1)){const n=$(id);if(n&&n.parentElement===hb){next=n;break}}
 hb.insertBefore(el,next);el.classList.remove('detached');for(const p of ['position','margin'])el.style[p]=''}
const COLS=[['bg','Background'],['line','Border'],['gold','Accent'],['ink','Text'],['btn','Buttons']];
const POSP=['left','top','right','bottom','transform'];
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.els)E.L=o}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(E.L))}catch(e){}}
function toHex(c){c=String(c||'').trim();if(/^#[0-9a-f]{6}$/i.test(c))return c.toLowerCase();if(/^#[0-9a-f]{3}$/i.test(c))return '#'+c.slice(1).split('').map(x=>x+x).join('');
 const cv=E._cv||(E._cv=document.createElement('canvas').getContext('2d'));cv.fillStyle='#000';cv.fillStyle=c;const v=cv.fillStyle;return /^#/.test(v)?v:'#808080'}
// a full palette from the five editable colours, mixed the same way the themes are
function palette(c){return {bg:c.bg,panel:SC.mix(c.bg,c.line,.12),panel2:SC.mix(c.bg,c.line,.2),line:c.line,gold:c.gold,ink:c.ink,muted:SC.mix(c.ink,c.bg,.38),btn:c.btn}}
function setVars(st,c){const p=palette(c);for(const k in p)st.setProperty('--'+k,p[k])}
function clearVars(st){for(const k of ['bg','panel','panel2','line','gold','ink','muted','btn'])st.removeProperty('--'+k)}
function current(el){const cs=getComputedStyle(el);const o={};for(const [k] of COLS)o[k]=toHex(cs.getPropertyValue('--'+k));return o}
function entry(id){return E.L.els[id]||(E.L.els[id]={})}
// ---------- apply saved layout ----------
function applyOne(id){const R=E.els.get(id);if(!R)return;const el=R.el,d=E.L.els[id]||{};
 if(d.x!=null){if(ROW.includes(id))detach(el);el.style.left=Math.round(SC.clamp(d.x,0,.98)*innerWidth)+'px';el.style.top=Math.round(SC.clamp(d.y,0,.98)*innerHeight)+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='none'}
 if(d.s&&d.s!==1){el.style.scale='';const r=el.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;
  // grow from the nearest screen corner, so a scaled panel stays on screen
  el.style.transformOrigin=R.isWin?'top left':(cx>innerWidth/2?'right':'left')+' '+(cy>innerHeight/2?'bottom':'top');el.style.scale=String(d.s)}else{el.style.scale='';el.style.transformOrigin=''}el.style.opacity=d.o!=null&&d.o<1?String(d.o):'';
 if(d.c)setVars(el.style,d.c);else clearVars(el.style)}
E.applyAll=function(){for(const id of E.els.keys())applyOne(id);if(E.L.override&&E.L.override.c)setVars(document.documentElement.style,E.L.override.c)};
// ---------- register an element ----------
function register(el){const id=el.id;if(!id||EXCLUDE.has(id)||E.els.has(id))return;const isWin=el.classList.contains('win');
 const orig={};for(const p of POSP)orig[p]=el.style[p];E.els.set(id,{el,isWin,orig});
 if(isWin){const b=document.createElement('button');b.className='btn sm uib';b.title='Edit this window (move, scale, colours)';b.textContent='🖌';b.onclick=e=>{e.stopPropagation();E.open(id,b)};el.appendChild(b);
  const t=el.querySelector('.wtitle');if(t)t.addEventListener('pointerup',()=>setTimeout(()=>remember(id),0));}
 else{const tools=document.createElement('div');tools.className='uitools';tools.innerHTML='<span class="uig" title="Drag to move · wheel to scale">✥</span><span class="uib2" title="Edit (move, scale, colours)">🖌</span>';el.appendChild(tools);
  new MutationObserver(()=>{if(tools.parentNode!==el)el.appendChild(tools)}).observe(el,{childList:true});
  tools.querySelector('.uib2').onclick=e=>{e.stopPropagation();E.open(id,tools)};
  const g=tools.querySelector('.uig');g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(ROW.includes(id))detach(el);const ox=e.clientX-el.offsetLeft,oy=e.clientY-el.offsetTop;g.setPointerCapture(e.pointerId);
   el.style.right='auto';el.style.bottom='auto';el.style.transform='none';
   const mv=m=>{el.style.left=SC.clamp(m.clientX-ox,0,innerWidth-30)+'px';el.style.top=SC.clamp(m.clientY-oy,0,innerHeight-20)+'px'};const up=()=>{g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);remember(id)};
   g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up)});
  g.addEventListener('wheel',e=>{e.preventDefault();const d=entry(id);d.s=SC.clamp(Math.round(((d.s||1)+(e.deltaY<0?.05:-.05))*100)/100,.5,2);applyOne(id);save();if(E.cur===id)E.render()},{passive:false})}
 applyOne(id)}
function remember(id){const R=E.els.get(id);if(!R)return;const el=R.el;if(el.classList.contains('hidden'))return;const r=el.getBoundingClientRect();if(!r.width)return;const d=entry(id);
 const lx=R.isWin?r.left:el.offsetLeft,ly=R.isWin?r.top:el.offsetTop;d.x=lx/innerWidth;d.y=ly/innerHeight;save();applyOne(id)}
E.reset=function(id){const R=E.els.get(id);if(!R)return;delete E.L.els[id];if(ROW.includes(id))reattach(R.el);if(E.L.override&&E.L.override.id===id){E.L.override=null;UI.applyTheme(UI.S.theme)}
 for(const p of POSP)R.el.style[p]=R.orig[p]||'';R.el.style.scale='';R.el.style.opacity='';R.el.style.transformOrigin='';clearVars(R.el.style);save();if(E.cur===id)E.render()};
E.resetAll=function(){for(const id of [...E.els.keys()])E.reset(id);E.L={els:{},override:null};UI.applyTheme(UI.S.theme);save();E.close()};
// "Override all UI": this element's colours become everyone's
E.setOverride=function(id,on){const R=E.els.get(id);if(!R)return;
 if(on){const c=(E.L.els[id]&&E.L.els[id].c)||current(R.el);E.L.override={id,c};for(const k of Object.keys(E.L.els))if(k!==id&&E.L.els[k].c){delete E.L.els[k].c;applyOne(k)}setVars(document.documentElement.style,c)}
 else{E.L.override=null;UI.applyTheme(UI.S.theme)}save();E.render()};
// ---------- the editor popover ----------
E.open=function(id,anchor){E.cur=id;let p=$('uiEdit');if(!p){p=document.createElement('div');p.id='uiEdit';p.className='frame';document.body.appendChild(p)}
 p.classList.remove('hidden');E.render();const w=p.offsetWidth||300,h=p.offsetHeight||340;if(E._pos){p.style.left=SC.clamp(E._pos[0],0,innerWidth-60)+'px';p.style.top=SC.clamp(E._pos[1],0,innerHeight-40)+'px';return}const r=(anchor||E.els.get(id).el).getBoundingClientRect();
 p.style.left=SC.clamp(r.right-w,8,innerWidth-w-8)+'px';p.style.top=SC.clamp(r.bottom+6,8,innerHeight-h-8)+'px'};
E.close=function(){const p=$('uiEdit');if(p)p.classList.add('hidden');E.cur=null};
E.render=function(){const p=$('uiEdit');const id=E.cur;const R=E.els.get(id);if(!p||!R)return;const d=E.L.els[id]||{};const c=d.c||current(R.el);const ov=!!(E.L.override&&E.L.override.id===id);
 p.innerHTML=`<div class="uehead"><b>🖌 ${NAMES[id]||id}</b><button class="btn sm" data-a="x">✕</button></div>
  <label class="uerow"><span>Scale</span><input type="range" min="50" max="200" step="5" value="${Math.round((d.s||1)*100)}" data-k="s"><em>${Math.round((d.s||1)*100)}%</em></label>
  <label class="uerow"><span>Opacity</span><input type="range" min="30" max="100" step="5" value="${Math.round((d.o!=null?d.o:1)*100)}" data-k="o"><em>${Math.round((d.o!=null?d.o:1)*100)}%</em></label>
  <div class="uecols"><div class="uecolgrid">${COLS.map(([k,l])=>`<label><input type="color" value="${c[k]}" data-c="${k}"><span>${l}</span></label>`).join('')}</div>
   <label class="ueov" title="Sets the colours of every window and panel to this one's"><input type="checkbox" data-a="ov" ${ov?'checked':''}><span>Override all UI</span></label></div>
  <div class="note">Move: ${R.isWin?'drag the title bar':'drag ✥'}. ${R.isWin?'':'Wheel over ✥ also scales. '}</div>
  <div class="uebtns"><button class="btn" data-a="reset">Reset</button><button class="btn" data-a="resetall" title="Every window and panel back to default">Reset all UI</button><button class="btn accept" data-a="x">Done</button></div>`;
 {const hd=p.querySelector('.uehead');hd.title='Drag to move';hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();const r=p.getBoundingClientRect();const ox=e.clientX-r.left,oy=e.clientY-r.top;hd.setPointerCapture(e.pointerId);
  const mv=m=>{const x=SC.clamp(m.clientX-ox,0,innerWidth-60),y=SC.clamp(m.clientY-oy,0,innerHeight-40);p.style.left=x+'px';p.style.top=y+'px';E._pos=[x,y]};const up=()=>{hd.removeEventListener('pointermove',mv);hd.removeEventListener('pointerup',up)};hd.addEventListener('pointermove',mv);hd.addEventListener('pointerup',up)})}
 p.querySelectorAll('[data-a=x]').forEach(b=>b.onclick=()=>E.close());p.querySelector('[data-a=reset]').onclick=()=>E.reset(id);p.querySelector('[data-a=resetall]').onclick=()=>{if(confirmAll())E.resetAll()};
 p.querySelector('[data-a=ov]').onchange=e=>E.setOverride(id,e.target.checked);
 p.querySelectorAll('input[type=range]').forEach(inp=>inp.oninput=()=>{const e=entry(id);const v=+inp.value/100;e[inp.dataset.k]=v;inp.nextElementSibling.textContent=inp.value+'%';applyOne(id);save()});
 p.querySelectorAll('input[type=color]').forEach(inp=>inp.oninput=()=>{const e=entry(id);e.c=Object.assign({},current(R.el),e.c||{});e.c[inp.dataset.c]=inp.value;applyOne(id);
  if(E.L.override&&E.L.override.id===id){E.L.override.c=e.c;setVars(document.documentElement.style,e.c)}save()})};
function confirmAll(){const p=$('uiEdit');const b=p.querySelector('[data-a=resetall]');if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent='Click again to reset all';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Reset all UI'}},3000);return false}
// ---------- scale from Settings → HUD ----------
E.scaleOf=id=>(E.L.els[id]&&E.L.els[id].s)||1;
E.setScale=function(id,s){if(!E.els.has(id))return;const d=entry(id);d.s=SC.clamp(s,.5,2);applyOne(id);save();if(E.cur===id)E.render()};
// ---------- Edit windows (layout mode): every panel and open window moves by dragging anywhere on it ----------
function dragEl(id,e){const R=E.els.get(id);if(!R)return;const el=R.el;e.preventDefault();e.stopPropagation();if(ROW.includes(id))detach(el);
 const r=el.getBoundingClientRect();let ox,oy;
 if(R.isWin){el.style.left=r.left+'px';el.style.top=r.top+'px';ox=e.clientX-r.left;oy=e.clientY-r.top}else{ox=e.clientX-el.offsetLeft;oy=e.clientY-el.offsetTop}
 el.style.right='auto';el.style.bottom='auto';el.style.transform='none';el.classList.add('uidrag');
 const mv=m=>{el.style.left=SC.clamp(m.clientX-ox,0,innerWidth-30)+'px';el.style.top=SC.clamp(m.clientY-oy,0,innerHeight-20)+'px'};
 const up=()=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);el.classList.remove('uidrag');remember(id)};
 addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true)}
function layoutDown(e){if(!E.layout)return;if(e.target.closest('#uiLayoutBar,#uiEdit'))return;const el=e.target.closest('.hudel,.win');if(!el||!E.els.has(el.id))return;
 if(el.classList.contains('win')&&el.classList.contains('hidden'))return;dragEl(el.id,e)}
function layoutWheel(e){if(!E.layout||e.target.closest('#uiLayoutBar,#uiEdit'))return;const el=e.target.closest('.hudel,.win');if(!el||!E.els.has(el.id))return;e.preventDefault();e.stopPropagation();
 E.setScale(el.id,Math.round((E.scaleOf(el.id)+(e.deltaY<0?.05:-.05))*100)/100)}
function layoutBlock(e){if(E.layout&&!e.target.closest('#uiLayoutBar,#uiEdit')&&e.target.closest('.hudel,.win')){e.preventDefault();e.stopPropagation()}}
E.layoutMode=function(on){E.layout=!!on;document.body.classList.toggle('uilayout',E.layout);
 for(const [id,R] of E.els){let t=R.el.querySelector(':scope > .uiname');if(E.layout&&!t){t=document.createElement('div');t.className='uiname';t.textContent=NAMES[id]||id;R.el.appendChild(t);if(R.el.getBoundingClientRect().top<24)t.classList.add('in')}else if(!E.layout&&t)t.remove()}
 let b=$('uiLayoutBar');if(E.layout){if(!b){b=document.createElement('div');b.id='uiLayoutBar';b.className='frame';document.body.appendChild(b)}
  b.innerHTML='<b>Editing windows</b><span>Drag any panel or open window to move it · mouse wheel over it to scale</span><button class="btn accept" data-a="done">Done</button>';
  b.querySelector('[data-a=done]').onclick=()=>E.layoutMode(false);b.classList.remove('hidden')}else if(b)b.classList.add('hidden');
 if(UI.refresh)try{UI.refresh()}catch(err){}};
// ---------- start ----------
E.init=function(){load();
 for(const id of ['hudVitals','hudParty','hudBiome','hudMini','hudLog','hudChat','hudPrompt','hudMenu','hudTarget','hudHot','orbHp','orbMp'])if($(id))register($(id));
 document.querySelectorAll('#wins .win').forEach(register);
 E.applyAll();
 const th=UI.applyTheme;UI.applyTheme=function(n){th(n);if(E.L.override&&E.L.override.c)setVars(document.documentElement.style,E.L.override.c)};
 addEventListener('resize',()=>{clearTimeout(E._rt);E._rt=setTimeout(()=>{for(const id of E.els.keys())if(E.L.els[id]&&E.L.els[id].x!=null)applyOne(id)},150)});
 addEventListener('pointerdown',layoutDown,true);addEventListener('wheel',layoutWheel,{capture:true,passive:false});
 for(const ev of ['click','dblclick','contextmenu'])addEventListener(ev,layoutBlock,true);
 addEventListener('keydown',e=>{if(E.layout&&e.key==='Escape'){e.stopPropagation();E.layoutMode(false)}},true);
 addEventListener('pointerdown',e=>{const p=$('uiEdit');if(p&&!p.classList.contains('hidden')&&!p.contains(e.target)&&!e.target.closest('.uib,.uib2'))E.close()},true)};
})();
