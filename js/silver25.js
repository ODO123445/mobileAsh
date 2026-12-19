// mAsh 0.25.4 — two mAsh-only differences removed (decided 19 Dec 2026, GDD updated):
// 1. Silver is carried as items, as in Ash: Hacksilver stacks in grams sit in the bag, weigh 1 g each, can be
//    dropped, stored and traded. m.gold stays as the game's handle on it, but reads and writes the stacks.
// 2. The Ash interface is the only interface: the 19 extra themes and Slate are gone.
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI;const G=()=>SC.G;
const ID='money.silver',CAP=1000;
SC.ITEMS[ID]={id:ID,name:'Hacksilver',cat:'money',icon:'coin',col:['#c8ccd4','#7a808c'],stack:true,val:1,
 desc:'Coins, arm-rings and cut silver, valued by weight. Money is carried, never kept in an account; it weighs 1 g a gram.'};
SC.silver=n=>{n=n|0;return n>=1000?(n/1000).toFixed(n%1000?2:0)+' kg silver':n+' g silver'};
const stacks=m=>{const a=[];m.inv.forEach((it,i)=>{if(it&&it.b===ID)a.push(['inv',i,it])});(m.over||[]).forEach((it,i)=>{if(it&&it.b===ID)a.push(['over',i,it])});return a};
const total=m=>stacks(m).reduce((s,x)=>s+(x[2].k|0),0);
function add(m,n){for(const [,,it] of stacks(m)){if(n<=0)break;const t=Math.min(n,CAP-(it.k|0));if(t>0){it.k+=t;n-=t}}
 while(n>0){const k=Math.min(n,CAP);n-=k;const it=SC.mkItem(ID,{k});it.at=Date.now();if(!(SC.Grid&&SC.Grid.put(m,it))){m.over=m.over||[];m.over.push(it)}}}
function take(m,n){const S=stacks(m).sort((a,b)=>a[2].k-b[2].k);for(const [w,i,it] of S){if(n<=0)break;const t=Math.min(n,it.k);it.k-=t;n-=t;if(!it.k){if(w==='inv')m.inv[i]=null;else m.over[i]=null}}
 if(m.over)m.over=m.over.filter(Boolean)}
function install(m){if(!m||m._s25)return;const d=Object.getOwnPropertyDescriptor(m,'gold');const old=d&&'value' in d?d.value|0:0;
 Object.defineProperty(m,'gold',{configurable:true,enumerable:false,get(){return total(m)},set(v){v=Math.max(0,Math.round(+v||0));const c=total(m);if(v>c)add(m,v-c);else if(v<c)take(m,c-v);try{UI.refresh&&UI.refresh()}catch(e){}}});
 Object.defineProperty(m,'_s25',{value:1,enumerable:false});
 // the old counter becomes Hacksilver once; a save that already holds silver stacks keeps them
 if(old>0&&!total(m))add(m,old)}
setInterval(()=>{const g=G();if(g&&g.me&&!g.me._s25){install(g.me);try{UI.refresh&&UI.refresh()}catch(e){}}},250);

// themes: only the Ash interface
try{if(UI.S){UI.S.feat=UI.S.feat||{};UI.S.feat.a25=true}}catch(e){}
{const keep=(UI.THEMES||[]).filter(t=>t.n==='Slate');if(keep.length)UI.THEMES=keep}
if(UI.DEF)UI.DEF.theme='Slate';
{const o=UI.applyTheme;if(o)UI.applyTheme=function(){if(UI.S)UI.S.theme='Slate';return o.call(this,'Slate')}}
})();
