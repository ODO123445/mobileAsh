// mAsh — shaped inventory grid (GDD Status, decided 5 Dec 2026; built in v0.21.7).
// Items take shaped cells: small 1×1, long 1×2 or 1×3 (turnable), large 2×2, some armour 2×3.
// Stacks stay one cell each. m.inv[i] holds an item at its top-left cell (its anchor); the cells it
// covers stay null. Positions and turns are kept only in the local save, never sent to the host.
(function(){
'use strict';
const SC=globalThis.SC;
const Gd=SC.Grid={};

// ---------- sizes ----------
// base footprint [w,h], unturned: long things stand upright
const WEAP={dagger:[1,1],sword:[1,2],axe:[1,2],mace:[1,2],hammer:[1,2],spear:[1,3],staff:[1,3],scythe:[1,3],atgeir:[1,3],bow:[1,3]};
const ARM={head:[2,2],body:[2,3],legs:[2,2],hands:[1,1],feet:[1,2],shield:[2,2],cloak:[2,2],trinket:[1,1]};
const MISC={'misc.chest':[2,2],'misc.crate':[2,2],'misc.barrel':[2,2],'misc.wardrobe':[2,3],'misc.torch':[1,2]};
const CAT={bag:[2,2],fossil:[1,2]};
// crafted forms: length forms give 1, 2 or 3 cells by thirds of their possible length;
// size forms give 1×1 in the lower third of their possible size, else 2×2
const LENF=['blade','axe','hammer','spear','bow','staff','pick','hatchet'];
function third(F,v){const d=F&&F.dims&&F.dims[0];if(!d)return 1;const lo=d[1],hi=d[2];if(v==null)v=d[3];if(!(hi>lo))return 1;const t=(v-lo)/(hi-lo);return t<1/3?0:t<2/3?1:2}
Gd.size=function(it){if(!it)return [1,1];const B=SC.ITEMS[it.b];if(!B)return [1,1];
 const X=it.x;if(X&&X.f&&SC.Craft&&SC.Craft.FORMS){const F=SC.Craft.FORMS[X.f];if(!F||X.f==='ring')return [1,1];
  if(LENF.includes(X.f)){const k=third(F,X.ln);return [1,k+1]}
  const k=third(F,X.sz!=null?X.sz:X.ln);return k===0?[1,1]:[2,2]}
 if(B.cat==='weapon')return WEAP[B.wt]||[1,2];
 if(B.cat==='armor')return ARM[B.slot]||[2,2];
 if(MISC[it.b])return MISC[it.b];
 if(B.stack)return [1,1];
 return CAT[B.cat]||[1,1]};
Gd.dims=function(it){const s=Gd.size(it);return it&&it.rt&&s[0]!==s[1]?[s[1],s[0]]:s};
Gd.area=it=>{const s=Gd.size(it);return s[0]*s[1]};
Gd.canTurn=it=>{const s=Gd.size(it);return s[0]!==s[1]};

// ---------- occupancy ----------
// occ[cell] = anchor index of the item covering it, or -1
Gd.occ=function(inv,cols,rows,skip){const cap=cols*rows;const o=new Int16Array(cap).fill(-1);
 for(let i=0;i<cap;i++){const it=inv[i];if(!it||(skip&&skip.has(i)))continue;const [w,h]=Gd.dims(it);const r=(i/cols)|0,c=i%cols;
  for(let y=r;y<Math.min(rows,r+h);y++)for(let x=c;x<Math.min(cols,c+w);x++)if(o[y*cols+x]<0)o[y*cols+x]=i}
 return o};
Gd.fits=function(o,cols,rows,i,w,h){if(i<0)return false;const r=(i/cols)|0,c=i%cols;if(r+h>rows||c+w>cols)return false;
 for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++)if(o[y*cols+x]>=0)return false;return true};
Gd.mark=function(o,cols,i,w,h,v){const r=(i/cols)|0,c=i%cols;for(let y=r;y<r+h;y++)for(let x=c;x<c+w;x++)o[y*cols+x]=v};
const dimsOf=m=>SC.invDims(m,m.sk);
// first free spot for an item, in its own turn first, then turned; sets it.rt
Gd.spotFor=function(m,it,o){const [cols,rows]=dimsOf(m);o=o||Gd.occ(m.inv,cols,rows);const cap=cols*rows;
 const tries=Gd.canTurn(it)?[!!it.rt,!it.rt]:[false];
 for(const rt of tries){const s=Gd.size(it);const [w,h]=rt?[s[1],s[0]]:s;for(let i=0;i<cap;i++)if(Gd.fits(o,cols,rows,i,w,h))return {i,rt}}
 return null};
// put an item in the first free spot; false when there's no room
Gd.put=function(m,it){const s=Gd.spotFor(m,it);if(!s)return false;if(s.rt)it.rt=1;else delete it.rt;m.inv[s.i]=it;return true};
// fix overlaps and items hanging off the edge (old saves, a bag of another shape); returns what had no room
Gd.validate=function(m){const [cols,rows]=dimsOf(m);const cap=cols*rows;const o=new Int16Array(cap).fill(-1);const homeless=[];
 for(let i=0;i<cap;i++){const it=m.inv[i];if(!it)continue;const [w,h]=Gd.dims(it);if(Gd.fits(o,cols,rows,i,w,h))Gd.mark(o,cols,i,w,h,i);else{m.inv[i]=null;homeless.push(it)}}
 const lost=[];for(const it of homeless){const s=Gd.spotFor(m,it,o);if(s){if(s.rt)it.rt=1;else delete it.rt;const [w,h]=Gd.dims(it);m.inv[s.i]=it;Gd.mark(o,cols,s.i,w,h,s.i)}else lost.push(it)}
 return {moved:homeless.length,lost}};
Gd.used=function(m){const [cols,rows]=dimsOf(m);const o=Gd.occ(m.inv,cols,rows);let n=0;for(const v of o)if(v>=0)n++;return n};
Gd.ownerAt=function(m,cell){const [cols,rows]=dimsOf(m);if(cell<0||cell>=cols*rows)return -1;return Gd.occ(m.inv,cols,rows)[cell]};

// ---------- packing (sorting, arranging, will-it-fit) ----------
// items: list to place; opt: {mode, mode2, axis:'rows'|'cols', pre: occ with locked cells, keepOrder}
// → [{it,i,rt}] or null when something won't fit
Gd.pack=function(items,cols,rows,opt){opt=opt||{};const axis=opt.axis==='cols'?'cols':'rows';const U=axis==='rows'?rows:cols,V=axis==='rows'?cols:rows;
 const o=opt.pre?Int16Array.from(opt.pre):new Int16Array(cols*rows).fill(-1);
 const idx=(u,v)=>axis==='rows'?u*cols+v:v*cols+u;
 let list=items.map(it=>({it,g:opt.mode?SC.sortGroup(it,opt.mode):[0,''],g2:opt.mode2?SC.sortGroup(it,opt.mode2):[0,''],s:SC.stats(it).name}));
 if(!opt.keepOrder)list.sort((a,b)=>a.g[0]-b.g[0]||a.g2[0]-b.g2[0]||(opt.mode==='date'?(b.it.at||0)-(a.it.at||0):0)||(SC.ITEMS[a.it.b].cat<SC.ITEMS[b.it.b].cat?-1:SC.ITEMS[a.it.b].cat>SC.ITEMS[b.it.b].cat?1:0)||(a.s<b.s?-1:a.s>b.s?1:0));
 const out=[];let bandU=0,maxU=-1,subV=0,maxV=-1,prev=null,prev2=null,lastU=0;
 const tryAt=(x,u0,v0)=>{const s=Gd.size(x.it);const turnable=s[0]!==s[1];
  // long things lie along the sort axis: across in rows, upright in columns
  const pref=turnable?(axis==='rows'):false;const tries=turnable?(opt.keepTurn?[!!x.it.rt,!x.it.rt]:[pref,!pref]):[false];
  for(const rt of tries){const [w,h]=rt?[s[1],s[0]]:s;const du=axis==='rows'?h:w,dv=axis==='rows'?w:h;
   for(let u=u0;u<=U-du;u++)for(let v=v0;v<=V-dv;v++){const i=idx(u,v);if(Gd.fits(o,cols,rows,i,w,h))return {i,rt,u,v,du,dv,w,h}}}
  return null};
 for(const x of list){
  /* a new group starts on a fresh row (or column) while there is one; with no room left it carries on from the last thing placed */
  if(prev!==null&&x.g[0]!==prev){bandU=maxU+1>=U?lastU:maxU+1;subV=0;maxV=-1;prev2=null}
  else if(opt.mode2&&prev2!==null&&x.g2[0]!==prev2){subV=maxV+1>=V?0:maxV+1}
  const p=tryAt(x,bandU,subV)||tryAt(x,bandU,0)||tryAt(x,0,0);if(!p)return null;
  Gd.mark(o,cols,p.i,p.w,p.h,p.i);out.push({it:x.it,i:p.i,rt:p.rt});
  maxU=Math.max(maxU,p.u+p.du-1);lastU=p.u;maxV=Math.max(maxV,p.v+p.dv-1);prev=x.g[0];prev2=x.g2[0]}
 return out};
// lay a pack result into m.inv (cells below cap; squeezed items past it are kept)
Gd.apply=function(m,res,keep){const [cols,rows]=dimsOf(m);const cap=cols*rows;const tail=m.inv.slice(cap);const body=new Array(cap).fill(null);
 if(keep)for(const i of keep)body[i]=m.inv[i];
 for(const p of res){if(p.rt)p.it.rt=1;else delete p.it.rt;body[p.i]=p.it}m.inv=body.concat(tail)};
// will these items all fit a bag of cols × rows?
Gd.allFit=(items,cols,rows)=>!!Gd.pack(items,cols,rows,{keepOrder:true,keepTurn:true})||!!Gd.pack(items.slice().sort((a,b)=>Gd.area(b)-Gd.area(a)),cols,rows,{keepOrder:true});

// ---------- low-priority inventory tasks, under a progress bar ----------
// Sorting, Arranging Bag or Taking Stock: shown for at least 1 s and up to 3 s. The work is done
// in idle time behind the world; it's checked again against the bag before it lands.
Gd.busy=null;
Gd.task=function(label,n,compute,apply){if(Gd.busy)return false;const t0=performance.now();const tmin=SC.T('inv.tmin'),tmax=Math.max(tmin,SC.T('inv.tmax'));const dur=Math.max(tmin,Math.min(tmax,700+40*(n|0)));
 const T=Gd.busy={label,t0,dur,res:undefined,done:false};let el=document.getElementById('invTask');
 if(!el){el=document.createElement('div');el.id='invTask';el.innerHTML='<b></b><div class="ibar"><i></i></div>';document.body.appendChild(el)}
 el.querySelector('b').textContent=label;el.classList.add('on');const bar=el.querySelector('i');bar.style.width='0%';
 const idle=globalThis.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>8}),30));
 idle(()=>{try{T.res=compute?compute():null}catch(e){console.warn(e);T.res=null}T.done=true},{timeout:Math.max(200,dur-200)});
 const step=()=>{const k=Math.min(1,(performance.now()-t0)/dur);bar.style.width=Math.round((T.done?k:Math.min(k,.9))*100)+'%';
  if(k<1||!T.done){requestAnimationFrame(step);return}
  el.classList.remove('on');Gd.busy=null;try{apply&&apply(T.res)}catch(e){console.warn(e);SC.UI&&SC.UI.log('Error: '+e.message,'bad')}};
 requestAnimationFrame(step);return true};
// a quick fingerprint of the bag, to see if it changed while a task ran
Gd.sig=m=>m.inv.map(it=>it?it.b+':'+(it.k|0)+(it.rt?'t':''):'').join('|');
})();
