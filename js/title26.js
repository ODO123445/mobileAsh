// mAsh 0.26.4 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// Start-up and the main menu, fresh pass:
// - Title card: Sacred Rings Games and Sacred Roots Studios (about 3 s; any key or click skips).
// - Disclaimer: flashing lights (photosensitive epilepsy) and mature content (16+: fantasy violence and blood).
// - Loading screen: world tables, painted art, and the multiplayer connection check; it hands over to the menu when
//   the check answers (or after 12 s, offline).
// - Main menu: a new, darker background (golden rings round a dim Trunk, slow embers), the title with its subtitle,
//   byline and copyright line (GDD 10 Dec 2026), and the character currently loaded, drawn large.
// - Report a bug: on the main menu and in the pause menu. It gathers the version, browser, world, place, recent log
//   lines and errors with your notes, to copy or save as a text file (mAsh has no bug tracker to send to yet).
(function(){
'use strict';
const SC=globalThis.SC;const $=id=>document.getElementById(id);const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VER=(($('verTag')||{}).textContent||'').replace(/[^0-9.]/g,'')||'?';
const T=SC.Title26={};
// ---------- start-up: title card → disclaimer → loading ----------
const boot=$('boot26');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function skippable(ms,minMs){return new Promise(res=>{let done=false;const t0=Date.now();const fin=()=>{if(done)return;done=true;removeEventListener('keydown',k,true);boot.removeEventListener('pointerdown',k);clearTimeout(tm);res()};
 const k=e=>{if(Date.now()-t0<(minMs||400))return;if(e&&e.stopPropagation)e.stopPropagation();fin()};addEventListener('keydown',k,true);boot.addEventListener('pointerdown',k);const tm=setTimeout(fin,ms);setTimeout(fin,ms+2000)})}
function show(id){for(const c of boot.querySelectorAll('.b26card'))c.classList.toggle('on',c.id===id)}
let net=null;addEventListener('mash-net',e=>{net=e.detail});
function step(i,state,note){const li=boot.querySelector(`[data-s="${i}"]`);if(!li)return;li.className=state;if(note!=null)li.querySelector('small').textContent=note}
async function run(){try{await run0()}catch(e){console.error('mAsh start-up:',e);const b=$('boot26');if(b)b.remove();document.body.classList.remove('b26on');try{T.menu()}catch(e2){}}}
async function run0(){window.__boot26=window.__boot26||{};window.__boot26.run=1;if(!boot)return;if(/[?&]noboot/.test(location.search)){boot.remove();T.menu();return}document.body.classList.add('b26on');
 show('b26brand');await skippable(3200);
 show('b26warn');await skippable(6500,1200);
 show('b26load');step(0,'ok','');step(1,'run');
 const t0=Date.now();while(!(SC.Art22&&SC.Art22.ok&&SC.Army22&&SC.Army22.ok)&&Date.now()-t0<6000)await wait(100);
 step(1,SC.Art22&&SC.Art22.ok?'ok':'warn',SC.Art22&&SC.Art22.ok?'':'some art is still loading');step(2,'run','asking the relay and peers…');
 const t1=Date.now();while(!net&&Date.now()-t1<12000)await wait(100);
 step(2,net?(net.kind==='offline'?'warn':'ok'):'warn',net?(net.kind==='offline'?'Offline: solo play only. ':'')+(net.note||'').slice(0,140):'No answer yet: carrying on; the menu keeps checking.');
 await wait(net&&net.kind!=='offline'?700:1600);
 T.menu();boot.classList.add('out');await wait(500);boot.remove();document.body.classList.remove('b26on')}
// ---------- the main menu ----------
T.menu=function(){const scr=$('title');if(!scr)return;scr.classList.add('t26');
 if(!$('t26bg')){const cv=document.createElement('canvas');cv.id='t26bg';scr.prepend(cv);bg(cv)}
 let hero=$('t26hero');if(!hero){hero=document.createElement('div');hero.id='t26hero';scr.insertBefore(hero,scr.querySelector('.frame'))}
 const c=SC.game&&SC.game.charPreview?SC.game.charPreview():null;
 hero.innerHTML=`<div class="t26name"><div class="t26logo">mAsh</div><div class="t26sub">Edo Saga</div><div class="t26by">a game by odo mckloaki</div></div>
  <div class="t26char">${c?`<div class="t26fig" id="t26fig"></div><div class="t26who"><b>${esc(c.nick||c.name)}</b>${c.nick?`<small>${esc(c.name)}</small>`:''}<span>Level ${c.lv}${c.ham?` · ${esc(c.ham.animal)} of ${esc(c.ham.side)}`:''}</span></div>`:
  `<div class="t26fig empty"><span>No character yet</span></div><div class="t26who"><span>Choose a name to wake as a Shadow beneath the Ash.</span></div>`}</div>
  <div class="t26act"><button class="btn sm" id="t26bug">Report a bug…</button></div>
  <p class="t26copy">© 2026 Sacred Roots Studios, a division of Sacred Rings Games</p>`;
 $('t26bug').onclick=()=>T.bug();
 if(c){const f=$('t26fig');const tryDraw=()=>{if(!(SC.Army22&&SC.Army22.ok)){setTimeout(tryDraw,200);return}const cv=SC.Army22.canvas(c.look,0,256);cv.className='t26cv';f.innerHTML='';f.appendChild(cv)};tryDraw()}};
// re-draw the figure when coming back to the title from a game
setInterval(()=>{const scr=$('title');if(scr&&!scr.classList.contains('hidden')&&scr.classList.contains('t26')&&!$('boot26')){const k=JSON.stringify(SC.game&&SC.game.charPreview?SC.game.charPreview():0);if(k!==T._k){T._k=k;T.menu()}}},1500);
// the darker background: golden rings round a dim Trunk, slow embers
function bg(cv){const g=cv.getContext('2d');let W=0,H=0,d=1;const em=[];
 const rs=()=>{d=Math.min(2,devicePixelRatio||1);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d};rs();addEventListener('resize',rs);
 for(let i=0;i<70;i++)em.push({x:Math.random(),y:Math.random(),v:.004+Math.random()*.012,s:.6+Math.random()*1.8,p:Math.random()*6.3});
 let last=performance.now();
 const loop=now=>{requestAnimationFrame(loop);const scr=$('title');if(!scr||scr.classList.contains('hidden'))return;const dt=Math.min(.05,(now-last)/1000);last=now;
  const cx=W*.5,cy=H*1.08;g.fillStyle='#07060a';g.fillRect(0,0,W,H);
  let gr=g.createRadialGradient(cx,cy,0,cx,cy,H*1.1);gr.addColorStop(0,'rgba(70,44,20,.55)');gr.addColorStop(.35,'rgba(30,22,16,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // rings, spaced by the golden ratio, turning very slowly
  g.save();g.translate(cx,cy);const t=now/1000;
  for(let i=1;i<=9;i++){const r=H*.18*Math.pow(1.272,i);g.strokeStyle=`rgba(232,162,74,${.16-i*.013})`;g.lineWidth=(i%3===0?1.6:.8)*d;g.setLineDash([r*.05,r*.03*(1+i%2)]);g.lineDashOffset=t*(i%2?6:-4)*d;g.beginPath();g.arc(0,0,r,Math.PI,Math.PI*2);g.stroke()}
  g.setLineDash([]);
  // the Trunk: a dark column with a faint green-gold sap glow
  const tw=H*.16;gr=g.createLinearGradient(-tw,0,tw,0);gr.addColorStop(0,'rgba(10,8,6,0)');gr.addColorStop(.3,'rgba(16,12,9,.95)');gr.addColorStop(.7,'rgba(16,12,9,.95)');gr.addColorStop(1,'rgba(10,8,6,0)');g.fillStyle=gr;g.fillRect(-tw,-H*1.2,tw*2,H*1.2);
  g.strokeStyle=`rgba(120,200,90,${.12+.05*Math.sin(t*.8)})`;g.lineWidth=1.2*d;for(const o of [-.35,.1,.42]){g.beginPath();g.moveTo(tw*o,0);for(let y=0;y>-H*1.1;y-=H*.05)g.lineTo(tw*o+Math.sin(y*.013+t*.3+o*9)*tw*.08,y);g.stroke()}
  g.restore();
  for(const e of em){e.y-=e.v*dt*6;e.x+=Math.sin(t*.6+e.p)*.0004;if(e.y<-.02){e.y=1.02;e.x=Math.random()}const a=.35+.35*Math.sin(t*2+e.p);g.fillStyle=`rgba(240,150,60,${a})`;g.beginPath();g.arc(e.x*W,e.y*H,e.s*d,0,7);g.fill()}
  gr=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.95);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=gr;g.fillRect(0,0,W,H)};
 requestAnimationFrame(loop)}
// ---------- report a bug ----------
const errs=window.__mashErrs||(window.__mashErrs=[]);
addEventListener('error',e=>{errs.push(`${new Date().toISOString()} ${e.message} @ ${(e.filename||'').split('/').pop()}:${e.lineno}`);if(errs.length>30)errs.shift()});
addEventListener('unhandledrejection',e=>{errs.push(`${new Date().toISOString()} promise: ${e.reason&&e.reason.message||e.reason}`);if(errs.length>30)errs.shift()});
function details(){const g=SC.G;const L=[];L.push(`mAsh v${VER}`,`When: ${new Date().toISOString()}`,`Browser: ${navigator.userAgent}`,`Screen: ${innerWidth}×${innerHeight} @${devicePixelRatio}`);
 try{if(g&&g.inGame&&g.me&&g.world){const m=g.me;const B=SC.BIOMES[g.world.biome(m.x,m.y)]||{};L.push(`World: ${g.world.seed}`,`Place: ${m.x}, ${m.y} · ring ${SC.ringAt(m.x,m.y)} · ${B.name||'?'}${SC.D26&&SC.D26.under()?' · stratum '+SC.D26.depth(m.x):''}`,`Health ${Math.round(m.hp)}/${m.mhp}`)}else L.push('On the main menu')}catch(e){}
 try{L.push(`Multiplayer: ${(SC.game&&SC.game.netNote&&SC.game.netNote())||'?'}`)}catch(e){}
 const log=[...document.querySelectorAll('#hudLog div')].slice(-25).map(d=>'  '+d.textContent);if(log.length)L.push('Recent log:',...log);
 L.push(errs.length?'Errors:':'Errors: none caught',...errs.slice(-15).map(x=>'  '+x));return L.join('\n')}
T.bug=function(){let d=$('bug26');if(d)d.remove();d=document.createElement('div');d.id='bug26';
 d.innerHTML=`<div class="b26shade"></div><div class="frame b26box" role="dialog" aria-label="Report a bug"><div class="wtitle"><span class="rule"></span>◆<h2>Report a bug</h2>◆<span class="rule"></span></div>
  <label>What happened?<textarea id="bug26what" rows="3" placeholder="What you did, and what went wrong"></textarea></label>
  <label>What did you expect?<textarea id="bug26exp" rows="2"></textarea></label>
  <label>Details (gathered for you)<pre id="bug26det"></pre></label>
  <p class="note">mAsh has no bug tracker to send to yet: copy the report or save it as a file, and pass it on.</p>
  <div class="b26row"><button class="btn accept" id="bug26copy">Copy report</button><button class="btn" id="bug26save">Save as file</button><button class="btn" id="bug26close">Close</button></div></div>`;
 document.body.appendChild(d);const det=details();$('bug26det').textContent=det;
 const text=()=>`What happened:\n${$('bug26what').value||'-'}\n\nExpected:\n${$('bug26exp').value||'-'}\n\n${det}\n`;
 $('bug26copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('bug26copy').textContent='Copied ✓'}catch(e){const t=$('bug26det');const r=document.createRange();r.selectNodeContents(t);getSelection().removeAllRanges();getSelection().addRange(r);$('bug26copy').textContent='Select and copy (Ctrl+C)'}};
 $('bug26save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text()],{type:'text/plain'}));a.download=`mash-bug-${VER}-${Date.now().toString(36)}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 const close=()=>d.remove();$('bug26close').onclick=close;d.querySelector('.b26shade').onclick=close;
 d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close()});setTimeout(()=>$('bug26what').focus(),30)};
// pause menu: Report a bug above Quit to title
setInterval(()=>{const n=document.querySelector('#esc22 .e22leave');if(n&&!n.querySelector('.e22bug')){const b=document.createElement('button');b.className='btn e22bug';b.textContent='Report a bug…';b.onclick=e=>{e.stopPropagation();T.bug()};n.prepend(b)}},700);
if(document.readyState==='loading')addEventListener('DOMContentLoaded',run);else run();
})();
