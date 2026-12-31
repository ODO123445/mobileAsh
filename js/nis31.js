// mAsh 0.30.23 — talking with your Nisse (asked 31 Dec 2026): the first meeting is an encounter, one statement at a time,
// with a button to go on; later, Speak With (click the Nisse) opens a talk with questions to ask. The first Nisse gets a
// random name when you free it.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const N=SC.Nis31={};
const NAMES=['Tomte','Nilsa','Gubbe','Rumpa','Stuvi','Knytt','Pyssling','Grani','Tufs','Mossa','Pilt','Kvist','Brask','Tagg','Rimfrost','Snurre','Pigg','Tova','Ludde','Hassla','Ylva','Bark','Tussa','Knopp','Lingon','Smula','Vante','Ebbe','Fnurra','Skrälle','Tindra','Olvo'];
N.randomName=()=>NAMES[Math.floor(Math.random()*NAMES.length)];
const pet=i=>{const m=G().me;return m&&m.pets[i]};
// ---------- the encounter card ----------
function card(i,title,sub){let ov=document.getElementById('nis31');if(ov)ov.remove();ov=document.createElement('div');ov.id='nis31';ov.className='modal';
 ov.innerHTML=`<div class="n31card"><div class="n31por"></div><div class="n31main"><h3>${esc(title)}</h3><div class="dim n31sub">${esc(sub||'')}</div><div class="n31txt"></div><div class="n31btns"></div></div></div>`;document.body.appendChild(ov);
 try{const c=SC.Art22&&SC.Art22.fullCanvas&&SC.Art22.fullCanvas(SC.monDef(SC.NISSE));if(c){const k=Math.max(1,Math.floor(150/c.width));c.style.width=c.width*k+'px';c.style.height=c.height*k+'px';c.style.imageRendering='pixelated';ov.querySelector('.n31por').appendChild(c)}}catch(e){}
 ov.addEventListener('keydown',e=>{if(e.key==='Escape')ov.remove()});return ov}
const close=()=>{const o=document.getElementById('nis31');if(o)o.remove()};
// ---------- the first meeting ----------
N.intro=function(i){const p=pet(i);if(!p)return;const nm=p.pn||'the Nisse';
 const L=[['','You tear the old cord from the roots. A small figure tumbles out of the tree, shakes itself and backs away, watching you.'],
  [nm,'"Oh. You\'re not stuck. I was."'],['','It hesitates, looks back at the tree, then at you.'],
  [nm,`"I'll walk with you a while, if that's all right. My name's mine to say, so here it is: ${nm}."`],
  [nm,'"I\'m a Nisse. We\'re the tree\'s small folk: we fetch wood and stone, tend what grows, and stack it tidy. We eat what you\'d throw away, bark and husks and scraps. Feed us and we work gladly."'],
  [nm,'"Felix came to our grandparents when the world was dim. He taught them to name the bigger light, the Sun. He set them to purpose, kindly, and gave them words. We have worked gladly since."'],
  [nm,'"I\'ll tell you what I notice as we go. If I talk too much, say so (Journal, Traditions, Hints). And if you want to ask me anything, just come and speak with me."']];
 const ov=card(i,nm,'A Nisse, freed from the tree');let k=0;const txt=ov.querySelector('.n31txt'),bt=ov.querySelector('.n31btns');
 const step=()=>{const [who,t]=L[k];UI.log((who?who+': ':'')+t,'good');txt.innerHTML+=`<p class="${who?'n31say':'n31nar'}">${who?`<b>${esc(who)}</b> `:''}${esc(t)}</p>`;txt.scrollTop=txt.scrollHeight;k++;
  bt.innerHTML=k<L.length?'<button class="btn accept hlG">Continue ▸</button>':'<button class="btn accept hlG">Walk on together</button>';const b=bt.querySelector('button');b.focus();
  b.onclick=()=>{if(k<L.length)step();else{close();SC.C26&&SC.C26.hint&&SC.C26.hint('craft')}}};
 step()};
// ---------- speaking later ----------
const TOPICS=[
 ['Who are you?',p=>`"${p.pn||'A Nisse'}, of the tree's small folk. You pulled me out of a snare, so I walk with you. I fetch, I stack, I notice things."`],
 ['How do I name you?',p=>`"Names are given, not taken. Give me one here if you like, or in the Companions window (open it from the Character screen). I'll answer to it from then on."`,'name'],
 ['What do you eat?',()=>`"What you'd throw away: bark, husks, scraps, the odd mushroom. Feed me now and then and I work gladly. Hungry Nisse slow down, and in the end wander off."`],
 ['How do I set you to work?',()=>`"Open my card in the Companions window. Gather here sends me to one spot; Around me keeps me close. Dig a hole by ore and I'll go down it for you. I leave what I find on a pile."`],
 ['Where should I go?',()=>{const q=[...document.querySelectorAll('#q22q div')].filter(d=>!d.querySelector('div')).map(d=>d.textContent.trim()).filter(Boolean);return q.length?`"If I were you: ${q.slice(0,2).join('; ').toLowerCase()}. The Quests box keeps the rest."`:'"Walk outward from the Trunk. Things find you."'}],
 ['What is the Elder Ashling?',()=>`"The young Ash by the camp. Old, though it looks young. Talk to it: it knows more than I do, and it remembers Felix."`],
 ['Tell me about Felix.',()=>`"He came when the world was dim and gave my grandparents words and work. Every folk counts years from his coming, each in their own way. Ask the elders: they each tell it differently."`],
 ['What are the start points?',()=>`"Four standing places round the Trunk, one for each way the wind blows. People wake by them. Touch all four and you can step between them for nothing."`]];
N.talk=function(i){const p=pet(i);if(!p)return;const ov=card(i,p.pn||'Your Nisse','Your Nisse · ask anything');const txt=ov.querySelector('.n31txt'),bt=ov.querySelector('.n31btns');
 txt.innerHTML=`<p class="n31say"><b>${esc(p.pn||'Nisse')}</b> "Yes? I'm listening."</p>`;
 const draw=()=>{bt.innerHTML=TOPICS.map((t,k)=>`<button class="btn n31q" data-k="${k}">${esc(t[0])}</button>`).join('')+'<button class="btn n31x">Goodbye</button>';
  bt.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const T=TOPICS[+b.dataset.k];txt.innerHTML+=`<p class="n31you"><b>You</b> ${esc(T[0])}</p><p class="n31say"><b>${esc(p.pn||'Nisse')}</b> ${esc(T[1](p))}</p>`;
   if(T[2]==='name'){const f=document.createElement('div');f.className='n31name';f.innerHTML=`<input maxlength="18" placeholder="A name for ${esc(p.pn||'your Nisse')}" value=""><button class="btn accept">Give the name</button>`;txt.appendChild(f);const inp=f.querySelector('input');inp.focus();
    f.querySelector('button').onclick=()=>{const v=inp.value.trim().replace(/[<>]/g,'').slice(0,18);if(!v)return;const old=p.pn;p.pn=v;G().dirty=true;try{SC.P&&SC.P.summon&&SC.P.summon();UI.refresh&&UI.refresh()}catch(e){}f.remove();txt.innerHTML+=`<p class="n31say"><b>${esc(v)}</b> "${esc(v)}. Yes. That fits better than ${esc(old||'nothing')}."</p>`;ov.querySelector('h3').textContent=v;txt.scrollTop=txt.scrollHeight;UI.log(`Your Nisse is now called ${v}.`,'good')}}
   txt.scrollTop=txt.scrollHeight})};
 draw();bt.querySelector('.n31x').onclick=close;ov.querySelector('.n31x').onclick=close};
})();
