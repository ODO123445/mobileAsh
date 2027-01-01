// mAsh 0.30.8 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// The Crafting tab laid out as Ash's crafting shack screen (Unity v0.26.8 board): a rail of material filters; Item
// being crafted (picture, name, bowl, Form, Element, Step, Make · Enter); Materials as tiles with Blood and Mana first;
// the profession selector above the dial (five Making professions, Expert abilities locked below); the profession's
// workshop with its stations and Step outside; Rings (Turn or Thread, 3, 5 or 7 rings, Empty the bowl, Sound);
// Alignment with a log; the Mortar; a line of keys along the foot. Runs inside crafting/rings.html, after its own script.
(function(){if(!window.parent||!parent.SC||!parent.SC.RingCraft)return;const H=parent.SC.RingCraft;const $=id=>document.getElementById(id);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
function build(){if(document.body.classList.contains('ash30'))return;const main=document.querySelector('main');if(!main||!$('seal'))return setTimeout(build,60);document.body.classList.add('ash30');
 const aside=main.querySelector('aside.wood');const mats=main.querySelector('section.mats');
 const rail=el('nav','a30rail','<button data-f="" class="on" title="All materials">□</button><button data-f="metal" title="Metal, stone and bone">⚒</button><button data-f="plant" title="Wood, fibre and hide">❦</button>');main.prepend(rail);
 const item=el('section','a30p a30item',`<div class="a30h">Item being crafted<small>Level —</small></div><div class="ihead"><div class="ipic" id="i30pic">⚔</div><div style="flex:1"><div style="font-size:13px;color:#a7997f">Name</div><input id="nm30" maxlength="30" placeholder="Name it here"><div style="font-size:13px;color:#a7997f;margin-top:4px" id="i30bowl">an empty bowl</div></div></div><div id="i30rows"></div>`);
 main.insertBefore(item,mats);item.appendChild($('seal'));$('seal').textContent='Make · Enter';
 const h2=mats.querySelector('h2');if(h2)h2.outerHTML='<div class="a30h">Materials<small>from your bag</small></div>';
 const grid=el('div','a30grid');const ml=$('mats');ml.before(grid);grid.append($('hpOrb'),$('mpOrb'),ml);
 rail.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{rail.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));grid.className='a30grid'+(b.dataset.f?' f-'+b.dataset.f:'')});
 const P=H.profs?H.profs():[];
 const prof=el('section','a30p a30prof',`<div class="prow">${P.map((p,i)=>`<button data-p="${i}" title="${esc(p.n)}${p.ok?'':' (needs initiation at a trainer)'}" ${p.ok?'':'disabled'} class="${i===0?'on':''}">${p.g}</button>`).join('')}</div><div class="prow lock">${P.map(p=>`<button disabled title="${esc(p.n)}: Expert abilities unlock when you become an Expert">🔒</button>`).join('')}</div>`);main.querySelector('.stage').appendChild(prof);
 const work=el('section','a30p a30work');main.appendChild(work);let cur=0,stSel=0;
 const drawWork=()=>{const p=P[cur]||{n:'Maker',st:[]};const w=H.workshop?H.workshop():{place:'',near:{}};const s=p.st[stSel]||{};
  work.innerHTML=`<div class="a30h">${esc(p.n)}'s workshop<small>${esc(w.place||'')}</small></div><div class="stl">${p.st.map((t,i)=>`<button data-s="${i}" class="${i===stSel?'on':''} ${w.near[t.k]!==false?'ok':''}" title="${esc(t.n)}">${t.g}</button>`).join('')}</div><div class="stn">${esc(s.n||'')}</div><div class="std">${esc(s.d||'')}${w.near[s.k]===false?' <em>(none close by)</em>':''}</div><button id="w30out">Step outside</button>`;
  work.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{stSel=+b.dataset.s;drawWork()});$('w30out').onclick=()=>H.close()};
 prof.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{cur=+b.dataset.p;stSel=0;prof.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b));drawWork()});drawWork();setInterval(drawWork,4000);
 const mute=$('mute');const top=aside.querySelector('.top');if(top)top.outerHTML='<div class="a30h">Rings</div>';$('mTurn').textContent='Turn';$('mThread').textContent='Thread';
 aside.querySelectorAll('#levels button').forEach((b,i)=>b.textContent=['3','5','7'][i]);[...aside.querySelectorAll('h2')].forEach(h=>h.remove());
 const rw=el('div','row');rw.append($('pour'));if(mute)rw.append(mute);aside.appendChild(rw);const cl=$('classic');if(cl){cl.textContent='Classic crafting…';aside.appendChild(cl)}
 // 0.30.21: the Alignment's readout and log join the Item being crafted panel; the Rings panel goes, its choices move to Settings → Tuning (asked 31 Dec 2026)
 const al=el('div','a30alignin','<div class="a30h" style="margin-top:8px">Alignment</div>');al.append($('read'),$('sentence'),$('hint'));const lgH=el('div','a30h','Log');lgH.style.marginTop='8px';const log=el('div','a30log');al.append(lgH,log,$('toast'));
 const act=el('div','row a30acts');act.append($('pour'));if(cl)act.append(cl);item.insertBefore(act,$('seal'));item.insertBefore(al,act);aside.style.display='none';
 const T=k=>{try{return parent.SC.T(k)}catch(e){return null}};
 const applyT=()=>{const md=T('craft.mode'),rn=T('craft.rings'),snd=T('craft.sound');
  if(md!=null){const b=$(md>=1?'mThread':'mTurn');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}
  if(rn!=null){const i=rn>=7?2:rn>=5?1:0;const b=aside.querySelectorAll('#levels button')[i];if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}
  if(snd!=null&&mute){const on=mute.getAttribute('aria-pressed')!=='true';if(on!==(snd>=1))mute.click()}};
 setTimeout(applyT,300);setInterval(applyT,1500);
 const oSay=window.say;window.say=function(t){if(oSay)oSay(t);if(t){const p=el('p','',esc(t));log.prepend(p);while(log.children.length>14)log.lastChild.remove()}};$('toast').style.display='none';
 const mo=el('section','a30p a30mortar','<div class="a30h" style="justify-content:center">Mortar</div><div class="bowl30"></div><div style="font-size:13px;color:#a7997f">Grind or split.</div>');main.appendChild(mo);
 mo.onclick=()=>window.say('The mortar comes with the professions: grinding and splitting materials before the bowl (placeholder).');
 main.appendChild(el('div','a30foot','Inside, nothing can hurt you · Press a material and drag it into the bowl (hold before dragging to take more) · drag Blood or Mana onto a ring to infuse it · Enter · make · Esc · back to the world'));
 const icons={};const refreshIcons=()=>{try{for(const m of H.state().mats)icons[m.id]=m}catch(e){}};refreshIcons();
 const tile=()=>{for(const b of $('mats').querySelectorAll('.mat:not(.t30)')){const k=b.dataset.k;const m=icons[k]||(refreshIcons(),icons[k])||{};const spans=b.querySelectorAll('span');const name=(b.querySelector('b')||{}).textContent||m.n||k;
   const stock=spans.length>1?spans[spans.length-1].textContent.replace(/\s*U.*$/,''):'';b.classList.add('t30');b.dataset.d=m.dom||'';b.title=name+(m.dom?' · '+m.dom:'');
   b.innerHTML=`<b>${esc(stock)}</b>${m.icon?`<img src="${esc(m.icon)}" alt="">`:'<i></i>'}<small>${esc(String(name).split(' ').slice(-2).join(' '))}</small>`}
  for(const id of ['hpOrb','mpOrb']){const sp=$(id).querySelector('span');const t=sp.textContent;const m2=t.match(/(\d+)\s*\/\s*\d+/);const lab=(id==='hpOrb'?'Blood ':'Mana ')+(m2?m2[1]:'');if(m2&&t!==lab)sp.textContent=lab}};
 new MutationObserver(tile).observe($('mats'),{childList:true});new MutationObserver(tile).observe($('hpOrb'),{childList:true,subtree:true,characterData:true});tile();
 const sync=()=>{const dl=$('read');const v={};if(dl){const k=[...dl.children];for(let i=0;i<k.length-1;i++)if(k[i].tagName==='DT')v[k[i].textContent.trim()]=k[i+1].textContent.trim()}
  const rows=[['Form',v.Form],['Element',v.Element],['Step',v.School||v.Process||v.Step]];$('i30rows').innerHTML=rows.map(([a,b])=>`<div class="irow"><span>${a}</span><b>${esc(b||'—')}</b></div>`).join('');
  $('i30bowl').textContent=v.Bowl&&v.Bowl!=='Empty'?'a bowl of '+v.Bowl.toLowerCase():'an empty bowl';
  const bn=v.Bowl&&v.Bowl!=='Empty'?v.Bowl.split(' + ')[0]:'';const bm=bn&&Object.values(icons).find(m=>bn.startsWith(m.n)||m.n.startsWith(bn));$('i30pic').innerHTML=bm&&bm.icon?`<img src="${esc(bm.icon)}" alt="">`:(bn?'✦':'⚔')};
 setInterval(sync,300);
 // 0.30.8: a ? on every panel
 const HP={a30item:['Item being crafted','What the dial will make: its form, element and step. Name it here before you make it. Make (Enter) seals the craft and starts the job.'],mats:['Materials','What is in your bag, as tiles. Press one and drag it into the bowl; hold before dragging to take more. Blood and Mana come from your Health and Mana and write spells.'],
  a30prof:['Professions','The five Making professions. The one chosen sets the workshop and its stations. Alchemist and Botanist need initiation at a trainer; the locked row holds each profession\'s Expert abilities.'],
  a30work:['Workshop','The stations of the chosen profession and whether one is close by. Step outside goes back to the world.'],wood:['Rings','Turn the rings by dragging, or draw a thread from the bowl outward. 3, 5 or 7 rings show more layers. Empty the bowl gives back what is in it.'],
  a30align:['Alignment','What the dial reads now: the bowl, what sealing will spend, and each ring\'s choice. The log keeps what happened.'],a30mortar:['Mortar','Grinding and splitting materials before the bowl (comes with the professions).']};
 const qp=(panel,key)=>{if(!panel||panel.querySelector(':scope>.q30'))return;const b=el('button','q30','?');b.title='What is this?';b.style.cssText='position:absolute;top:6px;right:6px;width:18px;height:18px;border-radius:50%;padding:0;font:700 11px/16px sans-serif;z-index:3';if(getComputedStyle(panel).position==='static')panel.style.position='relative';
  b.onclick=e=>{e.stopPropagation();let p=document.getElementById('q30pop');if(p){const same=p.dataset.k===key;p.remove();if(same)return}p=el('div','a30p');p.id='q30pop';p.dataset.k=key;p.style.cssText='position:fixed;z-index:50;width:280px;font-size:13px;line-height:1.4';const h=HP[key];p.innerHTML=`<div class="a30h">${h[0]}</div><div>${h[1]}</div>`;document.body.appendChild(p);const r=b.getBoundingClientRect();p.style.left=Math.max(4,Math.min(innerWidth-290,r.left-140))+'px';p.style.top=(r.bottom+6)+'px';p.onclick=()=>p.remove()};panel.appendChild(b)};
 qp(item,'a30item');qp(mats,'mats');qp(prof,'a30prof');qp(work,'a30work');qp(aside,'wood');qp(al,'a30align');qp(mo,'a30mortar');
 const oDraw=drawWork;setInterval(()=>qp(work,'a30work'),1000);
 // 0.30.9: the dial stays at the back, 1.25× by default and scaled by the player in 0.25 steps; Undo above it
 const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
 const lay=()=>{try{layout()}catch(e){}};window.DIALK=LS('mash.dialk')||1.25;const stage=main.querySelector('.stage');
 const tools=el('div','a30tools',`<button id="u30" title="Undo the last turn of a ring or change of rings">↶ Undo</button><button id="dk30m" title="Smaller dial">−</button><span id="dk30"></span><button id="dk30p" title="Larger dial">+</button>`);stage.appendChild(tools);
 const setK=k=>{window.DIALK=Math.round(Math.max(.5,Math.min(2.5,k))*4)/4;LS('mash.dialk',window.DIALK);$('dk30').textContent=window.DIALK.toFixed(2)+'×';lay()};
 $('u30').onclick=()=>window.undoDial&&window.undoDial();$('dk30m').onclick=()=>setK(window.DIALK-.25);$('dk30p').onclick=()=>setK(window.DIALK+.25);
 addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();window.undoDial&&window.undoDial()}});
 // 0.30.9: panels can be moved (drag their title) and sized (drag the corner); the layout is kept, and Reset layout puts it back
 const PANELS={item,mats,work,rings:aside,align:al,mortar:mo};const KEY='mash.shack30';
 const free=()=>{if(main.classList.contains('free30'))return;const mr=main.getBoundingClientRect();const rects={};for(const [k,p] of Object.entries(PANELS)){const r=p.getBoundingClientRect();rects[k]=[r.left-mr.left,r.top-mr.top,r.width,r.height]}
  main.classList.add('free30');for(const [k,p] of Object.entries(PANELS)){const q=rects[k];Object.assign(p.style,{position:'absolute',left:q[0]+'px',top:q[1]+'px',width:q[2]+'px',height:q[3]+'px',margin:'0'})}};
 const save=()=>{if(!main.classList.contains('free30'))return;const o={};for(const [k,p] of Object.entries(PANELS))o[k]=[p.offsetLeft,p.offsetTop,p.offsetWidth,p.offsetHeight];LS(KEY,o)};
 const load=()=>{const o=LS(KEY);if(!o)return;free();for(const [k,p] of Object.entries(PANELS)){const q=o[k];if(q)Object.assign(p.style,{left:q[0]+'px',top:q[1]+'px',width:q[2]+'px',height:q[3]+'px'})}};
 for(const [k,p] of Object.entries(PANELS)){p.classList.add('mv30');const h=p.querySelector('.a30h');if(!h)continue;h.classList.add('drag30');h.title='Drag to move this panel; drag its corner to size it';
  h.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;free();const sx=e.clientX,sy=e.clientY,l0=p.offsetLeft,t0=p.offsetTop;h.setPointerCapture(e.pointerId);for(const q of Object.values(PANELS))q.style.zIndex=q===p?3:1;
   const mv=ev=>{p.style.left=Math.max(0,Math.min(main.clientWidth-40,l0+ev.clientX-sx))+'px';p.style.top=Math.max(0,Math.min(main.clientHeight-30,t0+ev.clientY-sy))+'px'};
   const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);save()};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up)})}
 new ResizeObserver(()=>{clearTimeout(window._rs30);window._rs30=setTimeout(save,300)}).observe(main);for(const p of Object.values(PANELS))new ResizeObserver(()=>{clearTimeout(window._rs30);window._rs30=setTimeout(save,300)}).observe(p);
 const rb=el('button','','Reset layout');rb.title='Put the panels and the dial back where they started';rb.onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}main.classList.remove('free30');for(const p of Object.values(PANELS)){p.style.cssText=p.style.cssText.replace(/(position|left|top|width|height|margin|z-index):[^;]+;?/g,'')}setK(1.25)};aside.appendChild(rb);
 // 0.30.14: the same reset as a button beside Undo, always in view (asked 26 Dec 2026)
 {const tb=el('button','r30tb','⟲ Reset panels');tb.id='r30';tb.title='Put every panel back to its starting size and place, and the dial back to 1.25×';tb.onclick=()=>rb.onclick();tools.insertBefore(tb,$('dk30m'))}
 load();setK(window.DIALK);
 setTimeout(lay,30);setTimeout(lay,400)}
setTimeout(build,40)})();
