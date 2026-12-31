// mAsh 0.30.19 — UI Stress (Ash v0.33.0's test scene, as a console command here): every window and the HUD under load.
// F5 → uistress. It fills the bag past full (squeeze and overflow), gives one item a very long name, fills every hotbar slot,
// piles on conditions and a burst of events, steps through the interface scales, and opens and closes every menu tab
// quickly, then prints the slowest frames. uistress undo puts your bag, hotbar, conditions and scale back.
(function(){
'use strict';
const SC=globalThis.SC;let saved=null;
const w=t=>new Promise(r=>setTimeout(r,t));
async function run(C){const g=SC.G,m=g&&g.me,UI=SC.UI;if(!m||!g.inGame)return C.print('Load into a world first.','bad');
 saved={inv:JSON.stringify(m.inv.map(it=>it?SC.pack(it):null)),over:JSON.stringify((m.over||[]).map(SC.pack)),hb:JSON.stringify(m.hb||null),conds:JSON.stringify(m.conds||{}),scale:SC.T('ui.scale')};
 const frames=[];let last=performance.now(),run=true;const tick=t=>{frames.push(t-last);last=t;if(run)requestAnimationFrame(tick)};requestAnimationFrame(tick);const mark=(n)=>{marks.push([n,frames.length])};const marks=[];
 C.print('UI Stress: filling the bag…');mark('bag');const keys=Object.keys(SC.ITEMS).filter(k=>!/^dev|^quest/.test(k));let i=0;
 for(let n=0;n<160;n++){const b=keys[(n*7919)%keys.length];try{const it=SC.mkItem(b,{q:40+(n%60)});if(n===3)it.n='The Exceedingly Long-Named Heirloom Blade of the Ninth Ring and Its Forgotten Smith';SC.game.addItem(it)}catch(e){}}
 UI.refresh&&UI.refresh();await w(300);
 C.print('…every hotbar slot');mark('hotbar');const HB=SC.HB;if(HB&&HB.put){const its=m.inv.filter(Boolean);HB.KEYS.forEach((k,j)=>{const it=its[j%its.length];if(it)try{HB.put('i:'+it.b,k)}catch(e){}})}await w(200);
 C.print('…conditions and a burst of events');mark('conds');for(const k of Object.keys(SC.CONDITIONS||{}).slice(0,14))try{SC.condGive(m,k)}catch(e){}
 for(let n=0;n<40;n++)UI.log(`Stress event ${n+1}: ${['You pick up 3 Wood.','A wolf strikes you for 4.','Chip brings you Bark.','You craft a Stone Knife.'][n%4]}`,n%5===0?'bad':'');await w(400);
 C.print('…interface scales');mark('scales');for(const s of [.75,1.25,1.5,1]){SC.Tune.set('ui.scale',s);dispatchEvent(new Event('resize'));await w(350)}
 C.print('…every menu tab, quickly');mark('tabs');const FS=UI.FS;const tabs=['char','inv','craft','skills','book','music','journal','map'];
 for(let r=0;r<2;r++)for(const t of tabs){try{FS.show(t)}catch(e){}await w(160)}try{FS.close()}catch(e){}await w(300);
 run=false;mark('end');
 const worst=(a,b)=>{const s=frames.slice(a,b).sort((x,y)=>y-x);return s.length?s[0]:0};
 C.print('UI Stress done. Slowest frame in each step:');for(let j=0;j<marks.length-1;j++){const [n,a]=marks[j],[,b]=marks[j+1];const wv=worst(a,b);C.print(`  ${n}: ${wv.toFixed(1)} ms over ${b-a} frames`,wv>50?'bad':'')}
 const all=frames.slice().sort((x,y)=>y-x);C.print(`Overall: ${frames.length} frames, slowest ${all[0].toFixed(1)} ms, 95th percentile ${(all[Math.floor(all.length*.05)]||0).toFixed(1)} ms. Type uistress undo to restore.`)}
function undo(C){const m=SC.G&&SC.G.me;if(!saved||!m)return C.print('Nothing to undo.');m.inv=JSON.parse(saved.inv).map(a=>a?SC.unpack(a):null);m.over=JSON.parse(saved.over).map(SC.unpack);const hb=JSON.parse(saved.hb);if(hb)m.hb=hb;m.conds=JSON.parse(saved.conds);SC.Tune.set('ui.scale',saved.scale);
 SC.game.recompute&&SC.game.recompute();SC.UI.refresh&&SC.UI.refresh();saved=null;C.print('Restored your bag, hotbar, conditions and interface scale.')}
const reg=()=>{const C=SC.Console;if(!C||!C.cmds)return false;C.cmds.uistress=a=>{if(a&&a[0]==='undo')undo(C);else run(C)};return true};
if(!reg()){const t=setInterval(()=>{if(reg())clearInterval(t)},500)}
})();
