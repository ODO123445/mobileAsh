// mAsh 0.30.19 — Expert (and Master) training as a training encounter (GDD roadmap step 5; decided 9 Dec 2026: a training
// encounter trains; cost and bonus stay defaults). The trainer sets three trials of the profession's craft. Each trial passes
// at 45%, plus 3% per skill level above the title's threshold, plus 1% per 5 points of the profession's attribute
// (placeholder: 10 plus what your conditions add, until mAsh has attributes). Pass two of three and you take the title;
// fall short and the trainer keeps half the fee, and you may try again.
(function(){
'use strict';
const SC=globalThis.SC;const T9=SC.Train29={};
const ATTR={ws:'Might',as:'Might',ts:'Might',al:'Wits',bo:'Wits',wz:'Wits',hu:'Grace',sk:'Wits',sc:'Wits',co:'Grace'};
const TRIALS={ws:['Draw a blade from a cooling bar','Temper it without warping','Set the edge true'],as:['Raise a helm from a flat sheet','Rivet a mail sleeve','Fit the plates to the trainer'],ts:['Haft an axe so it never turns','Hoop a barrel watertight','Forge a hinge that swings'],
 al:['Name three salts by taste alone','Boil a tincture without scorching it','Balance a draught on the scale'],bo:['Tell the herb from its poison twin','Root a cutting in poor soil','Dry the leaves before they rot'],wz:['Hold a ward while the trainer strikes it','Read a rune half worn away','Turn a spell without spending it'],
 hu:['Track a hare over stone','Set a snare that does not spook','Loose an arrow at the falling cone'],sk:['Recite the line of kings','Match the trainer verse for verse','Tell the tale so the hall goes quiet'],sc:['Sit with the dead until they speak','Read the bones the trainer throws','Walk the spirit path and come back'],co:['Price a gem by eye','Spot the forgery among five','Name a fossil from one bone']};
T9.chance=function(prof,lvl,need){const a=SC.condAttrs&&SC.G&&SC.G.me?SC.condAttrs(SC.G.me):{};const at=ATTR[prof.id]||'Wits';const pts=10+(a[at]|0);
 return Math.max(.1,Math.min(.95,.45+.03*Math.max(0,lvl-need)+.01*Math.floor(pts/5)))};
T9.start=function(o){/* o: {prof, rank:'expert'|'master', cost, lvl, need, onPass} */const UI=SC.UI,m=SC.G.me;if(m.gold<o.cost){UI.log('You cannot pay the trainer.','bad');return}m.gold-=o.cost;
 const p=T9.chance(o.prof,o.lvl,o.need);const tr=TRIALS[o.prof.id]||['First trial','Second trial','Third trial'];const res=[];
 let ov=document.getElementById('tr29');if(ov)ov.remove();ov=document.createElement('div');ov.id='tr29';ov.className='modal';document.body.appendChild(ov);
 const draw=()=>{const done=res.length>=3||res.filter(Boolean).length>=2||res.filter(x=>!x).length>=2;const ok=res.filter(Boolean).length>=2;
  ov.innerHTML=`<div class="tr29card"><h3>Training: ${o.rank==='master'?'Master':'Expert'} ${o.prof.n}</h3><p class="dim">Three trials; pass two. Each passes about ${Math.round(p*100)}% of the time (your skill and ${ATTR[o.prof.id]||'Wits'}).</p>
  <ol class="tr29l">${tr.map((t,i)=>`<li class="${res[i]===true?'ok':res[i]===false?'no':i===res.length&&!done?'cur':''}">${t}${res[i]===true?' <b>passed</b>':res[i]===false?' <b>failed</b>':''}</li>`).join('')}</ol>
  ${done?`<p class="${ok?'good':'bad'}">${ok?`The trainer nods. You are now ${o.rank==='master'?'a Master':'an Expert'} ${o.prof.n}.`:`"Not yet." The trainer keeps half the fee and returns the rest.`}</p><button class="btn accept hlG" data-x>Done</button>`:`<button class="btn accept hlG" data-go>Attempt: ${tr[res.length]}</button> <button class="btn sm" data-q>Give up (half the fee back)</button>`}</div>`;
  const go=ov.querySelector('[data-go]');if(go)go.onclick=()=>{res.push(Math.random()<p);SC.sfx&&SC.sfx(res[res.length-1]?'craft':'ui_err');draw()};
  const q=ov.querySelector('[data-q]');if(q)q.onclick=()=>{m.gold+=Math.floor(o.cost/2);UI.log('You leave the training. The trainer returns half the fee.');ov.remove()};
  const x=ov.querySelector('[data-x]');if(x)x.onclick=()=>ov.remove();
  if(done&&!ov._fin){ov._fin=1;if(ok){o.onPass();UI.log(`Training passed: ${o.rank==='master'?'Master':'Expert'} ${o.prof.n}.`,'good')}else{m.gold+=Math.floor(o.cost/2);UI.log(`Training failed: ${o.prof.n}. Half the fee returned; try again when you are ready.`,'bad')}}};
 draw()};
})();
