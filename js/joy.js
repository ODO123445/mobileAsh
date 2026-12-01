// mAsh — two touch joysticks: the left one moves (eight ways), the right one turns you and acts when you let go.
// A short tap on the right stick acts on what you already face. Small buttons around it: abilities 1–3, quaff, feed.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const game=()=>SC.game,G=()=>SC.G;
const LS='mash.joy';const S=Object.assign({size:120,op:.75,swap:false,float:true,force:false},(()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return {}}})());
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const coarse=()=>matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).has('touch');
let root,L,R;
function stick(side){const z=document.createElement('div');z.className='jzone '+side;const b=document.createElement('div');b.className='jbase';const k=document.createElement('div');k.className='jknob';b.appendChild(k);z.appendChild(b);root.appendChild(z);
 return {z,b,k,id:null,ox:0,oy:0,dx:0,dy:0}}
function place(st,x,y){const r=st.z.getBoundingClientRect();st.b.style.left=(x-r.left)+'px';st.b.style.top=(y-r.top)+'px'}
function home(st){st.b.style.left='';st.b.style.top='';st.k.style.transform=''}
function vec(st,e){const max=S.size*.42;let dx=e.clientX-st.ox,dy=e.clientY-st.oy;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d}st.dx=dx;st.dy=dy;st.k.style.transform=`translate(${dx}px,${dy}px)`;return [dx/max,dy/max]}
// left: up to two of the four key directions (0 down, 1 left, 2 right, 3 up)
function dirsOf(x,y){const out=[];const t=.38;if(y>t)out.push(0);if(y<-t)out.push(3);if(x<-t)out.push(1);if(x>t)out.push(2);
 if(out.length===2&&Math.abs(Math.abs(x)-Math.abs(y))>.55)out.splice(Math.abs(x)>Math.abs(y)?0:1,1);return out}
const face4=(x,y)=>Math.abs(x)>Math.abs(y)?(x<0?1:2):(y<0?3:0);
function bind(st,onMove,onEnd){
 st.z.addEventListener('pointerdown',e=>{if(st.id!==null)return;e.preventDefault();st.id=e.pointerId;st.z.setPointerCapture(e.pointerId);
  if(S.float&&st===L)place(st,e.clientX,e.clientY);const r=st.b.getBoundingClientRect();st.ox=r.left+r.width/2;st.oy=r.top+r.height/2;st.t0=performance.now();onMove(vec(st,e),false)});
 st.z.addEventListener('pointermove',e=>{if(e.pointerId!==st.id)return;e.preventDefault();onMove(vec(st,e),true)});
 const end=e=>{if(e.pointerId!==st.id)return;st.id=null;onEnd(st);home(st);st.dx=st.dy=0};
 st.z.addEventListener('pointerup',end);st.z.addEventListener('pointercancel',end)}
function btn(label,k,title,fn){const b=document.createElement('button');b.className='jbtn';b.textContent=label;b.title=title;b.dataset.k=k;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});return b}
function build(){const old=document.getElementById('touch');if(old)old.remove();if(root)root.remove();
 root=document.createElement('div');root.id='joy';document.body.appendChild(root);
 L=stick('jl');R=stick('jr');
 bind(L,([x,y])=>{if(!G()||!G().inGame)return;game().joy(dirsOf(x,y))},()=>game().joy([]));
 bind(R,([x,y],moved)=>{if(!G()||!G().inGame)return;if(Math.hypot(x,y)>.3)game().face(face4(x,y))},st=>{if(!G()||!G().inGame)return;
  const enc=document.getElementById('encWin');if(UI.isOpen('enc')&&enc&&enc.querySelector('.res')){enc.querySelector('.res').nextSibling.click();return}game().action('act')});
 const ring=document.createElement('div');ring.className='jbtns';
 [['1','dig','Dig'],['2','blink','Blink'],['3','bamf','Bamf'],['Q','potion','Quaff your best healing potion'],['R','tame','Feed the creature you face, to tame it']].forEach(([l,k,t])=>ring.appendChild(btn(l==='R'?'🐾':l,k,t,()=>game().action(k))));
 R.z.appendChild(ring);
 const menu=document.getElementById('hudMenu');if(menu&&!menu.querySelector('.jmenu')){const b=document.createElement('button');b.className='btn jmenu';b.textContent='☰';b.title='Menu';b.onclick=()=>document.body.classList.toggle('jmenuopen');menu.prepend(b);
  menu.addEventListener('click',e=>{if(e.target.classList.contains('btn')&&!e.target.classList.contains('jmenu'))document.body.classList.remove('jmenuopen')})}
 apply()}
function apply(){if(!root)return;const show=coarse()||S.force;document.body.classList.toggle('jcompact',show&&innerWidth<900);root.style.setProperty('--js',S.size+'px');root.style.setProperty('--jop',S.op);root.classList.toggle('swap',!!S.swap);root.classList.toggle('show',coarse()||S.force)}
// settings: a card under Settings → Controls
const PANES=UI._PANES;
function settingsCard(p){const h=UI._h;const c=h('div','card');c.innerHTML='<h4 class="sech" style="margin:0 0 6px">Touch sticks</h4>';
 const row=(label,el)=>{const r=h('div','srow');r.style.display='flex';r.style.gap='10px';r.style.alignItems='center';r.append(h('span','',label),el);c.appendChild(r)};
 const sz=h('input');sz.type='range';sz.min=80;sz.max=180;sz.value=S.size;sz.oninput=()=>{S.size=+sz.value;apply();save()};row('Size',sz);
 const op=h('input');op.type='range';op.min=.2;op.max=1;op.step=.05;op.value=S.op;op.oninput=()=>{S.op=+op.value;apply();save()};row('Opacity',op);
 const ck=(k,l)=>{const x=h('input');x.type='checkbox';x.checked=!!S[k];x.onchange=()=>{S[k]=x.checked;apply();save()};row(l,x)};
 ck('swap','Left-handed (swap sides)');ck('float','Floating move stick (appears where your thumb lands)');ck('force','Show the sticks on this device even without a touch screen');p.appendChild(c)}
const oldBuild=UI.build;UI.build=function(){oldBuild();build();
 const P=UI._PANES;if(P&&P.keys&&!P.keys._joy){const k=P.keys;P.keys=function(p){k.call(this,p);settingsCard(p)};P.keys._joy=1}};
addEventListener('resize',apply);
SC.Joy={S,apply};
})();
