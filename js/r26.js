// mAsh 0.26.2 — Reputation, Titles and Positions (GDD 23 Dec 2026, for the Alpha). Every number is a GDD default.
// - Reputation per tradition, −100 to +100, never stored: worked out by replaying deeds. Baseline 0, −5 per weight of
//   xenophobia. A deed has a kind, a size and tags; each tradition reacts through its weighted ideology. Memory: a deed's
//   pull fades by 1 point a game day (grievances at half that). Rival and ally spill waits on the Lore Web's relations.
// - Bands: Feud −100…−61 · Hostile −60…−21 · Wary −20…−6 · Stranger −5…+14 · then the rungs.
// - Positions: 1 Gest (+15: Foyer without a token, prices −5%), 2 Vin (+35: −10%, the Trade pact, tradition titles),
//   3 Hirdman (+55 and a sworn deed for the head: −15%, Master trainers, the Guest pact: rest and bind at the seat).
//   Rungs 1–2 come by themselves; rung 3 at an audience with the head. Falling 10 below a line loses it; Feud strips all.
// - Titles: deed titles (Ring-walker, Nisse-freer, Oathkeeper, Níding for 30 game days…), one chosen as the epithet.
// - Vendor prices (after Might and Magic VI–VIII): five price classes (markup ×1.2–×2.0 by ring band); Haming fortune and
//   reputation shrink only the markup (×1.15 at Hostile to ×0.85 at rung 3+, all within ×0.75–×1.5); never below value;
//   selling pays half the value, raised by the same factor, up to the value; valued goods sell for 10% more. Feud: no trade.
// - Truces at Wary or worse with a gatekeeper or envoy: wergild (silver) or an oath; 7 game days; reputation can't fall
//   below −20 meanwhile. Pacts: Trade (rung 2: 5% off, one exclusive item), Guest (rung 3).
(function(){
'use strict';
const SC=globalThis.SC,UI=SC.UI,T=SC.T26;const G=()=>SC.G;
const R=SC.R26={};
const day=()=>Date.now()/1000/((SC.T&&SC.T('day.len'))||1200);
R.BANDS=[[-100,'Feud'],[-60,'Hostile'],[-20,'Wary'],[-5,'Stranger'],[15,'Gest'],[35,'Vin'],[55,'Hirdman'],[75,'Rádsman'],[90,'Lögman']];
R.RUNGS=[null,['Gest','Guest',15],['Vin','Friend',35],['Hirdman','Sworn',55],['Rádsman','Counsellor',75],['Lögman','Lawspeaker',90]];
function st(){const e=T.ext();if(!e)return null;e.rep=e.rep||{deeds:[],truces:{},titles:{},rung3:{},pacts:{},epithet:''};return e.rep}
R.state=st;
// how a tradition feels about a deed's tags, through its weighted ideology
const LIKES={generosity:{generosity:1,hospitality:1,'guest-right':1,'shared harvest':1,hoarding:-1,exploitation:-.5},
 trade:{'bound bargains':1,exploitation:.5,'private hoard right':.5,hoarding:-.5,'the commons':.3},
 violence:{raiding:1,'might makes right':1,courage:.5,'blood-feud':.5,mercy:-1,'common defence':.3},
 rescue:{mercy:1,'guest-right':.5,hospitality:.5,'cruelty to captives':-1,'exposing infants':-.5},
 oath:{honesty:1,loyalty:1,'oath-breaking':-1,restitution:.5},
 service:{loyalty:.5,perseverance:.5,'the commons':.5,craftsmanship:.3},
 piety:{piety:1,'human sacrifice':.5,'forced conversion':.5,'malicious seiðr':-.3},
 craft:{craftsmanship:1,'self-ownership':.3}};
R.react=function(t,tags){const tr=T.trad(t);if(!tr)return 1;let k=0;const all=[...tr.vices,...tr.virtues,...tr.communal,...tr.stances.map(s=>[s,1])];
 for(const tag of tags||[]){const L=LIKES[tag];if(!L)continue;for(const [n,w] of all)if(L[n])k+=L[n]*w*.15}return SC.clamp(1+k,.2,2)};
// a deed: t = tradition (−1: seen by everyone, e.g. a title), n = size (signed), tags; g = grievance (fades slower)
R.deed=function(t,kind,n,tags,g){const s=st();if(!s)return;const d={t,k:kind,n,tags:tags||[],at:day(),g:g?1:0};s.deeds.push(d);if(s.deeds.length>600)s.deeds.splice(0,s.deeds.length-600);
 if(t>=0){const v=Math.round(n*R.react(t,tags));const tr=T.trad(t);if(v)UI.log(`${tr.name}: ${v>0?'+':''}${v} reputation (${kind}).`,v>0?'good':'bad');R.check(t)}};
R.base=t=>{const tr=T.trad(t);if(!tr)return 0;const x=tr.vices.find(v=>v[0]==='xenophobia');return x?-5*x[1]:0};
R.rep=function(t){const s=st();if(!s)return 0;const now=day();let v=R.base(t);
 for(const d of s.deeds){if(d.t!==t&&d.t!==-1)continue;let x=d.t===-1?d.n*R.react(t,d.tags)*.25:d.n*R.react(t,d.tags);const fade=(now-d.at)*(d.g?.5:1);x=x>0?Math.max(0,x-fade):Math.min(0,x+fade);v+=x}
 const tc=s.truces[t];if(tc&&tc.until>now)v=Math.max(v,-20);return SC.clamp(Math.round(v),-100,100)};
R.band=function(t){const v=R.rep(t);let b=R.BANDS[0][1];for(const [lo,n] of R.BANDS)if(v>=lo)b=n;return b};
R.rung=function(t){const s=st();const v=R.rep(t);if(v<=-61)return 0;const line=r=>R.RUNGS[r][2];const held=((s.held||{})[t])|0;
 let r=v>=35?2:v>=15?1:0;if(held&&held<=2&&v>=line(held)-10)r=Math.max(r,held);if(s.rung3[t]&&v>=line(3)-10)r=3;return r};
R.check=function(t){const s=st();s.held=s.held||{};const before=s.held[t]|0;const now=R.rung(t);if(R.rep(t)<=-61){for(const k of ['rung3','pacts'])delete s[k][t]}
 if(now!==before){s.held[t]=now;const tr=T.trad(t);if(now>before)UI.log(`${tr.name} name you ${R.RUNGS[now][0]} (${R.RUNGS[now][1]}).`,'good');else UI.log(`${tr.name} no longer count you ${R.RUNGS[before][0]}.`,'bad')}};
// ---------- prices (after Might and Magic VI–VIII) ----------
R.classOf=ring=>ring<10?1.2:ring<14?1.4:ring<18?1.6:ring<22?1.8:2.0;
R.repFactor=function(t){if(t<0)return 1;const b=R.band(t),r=R.rung(t);if(b==='Hostile')return 1.15;if(b==='Wary')return 1.05;if(r>=3)return .85;if(r===2)return .9;if(r===1)return .95;return 1};
R.fortune=function(){const m=G().me;const f=(m.ham&&m.ham.str)|0;return SC.clamp(1-f*.02,.85,1)};
R.factor=function(t){const s=st();let k=R.fortune()*R.repFactor(t);if(t>=0&&s.pacts[t]&&s.pacts[t].trade)k*=.95;return SC.clamp(k,.75,1.5)};
R.canTrade=t=>t<0||R.band(t)!=='Feud';
R.valued=function(t){const tr=T.trad(t);if(!tr)return [];const r=SC.rng(SC.hseed(7,'valued',t));const pool=['mat.wood','mat.hide','mat.fibre','mat.bark','mat.twig','ore.1','ore.2','ore.3','mat.leather','mat.heartsap','liq.blood'].filter(k=>SC.ITEMS[k]);const out=[];while(out.length<3&&pool.length)out.push(pool.splice(Math.floor(r()*pool.length),1)[0]);return out};
R.buy=function(it,po){const ring=SC.ringAt(po.x,po.y);const value=Math.max(1,SC.stats(it).val||1)*(it.k||1);const mk=R.classOf(ring)-1;return Math.max(value,Math.round(value*(1+mk*R.factor(po.tm.t))))};
R.sell=function(it,po){const value=Math.max(1,SC.stats(it).val||1)*(it.k||1);let p=value*.5/R.factor(po.tm.t);if(po.tm.t>=0&&R.valued(po.tm.t).includes(it.b))p*=1.1;return Math.floor(Math.min(value,p))};
R.service=(cost,t)=>Math.max(1,Math.round(cost*R.factor(t)));
// ---------- titles ----------
R.TITLES={'Ring-walker':{tags:['service'],why:'crossed ring 10 on foot'},'Nisse-freer':{tags:['rescue'],why:'freed the first Nisse'},'Oathkeeper':{tags:['oath'],why:'kept three truces'},'Wolf-friend':{tags:['rescue'],why:'befriended a wolf'},
 'Deep-delver':{tags:['violence'],why:'reached stratum 5'},'Níding':{tags:['oath'],why:'broke a truce',neg:1,days:30}};
R.grant=function(name){const s=st();if(!s||s.titles[name])return;const D=R.TITLES[name];s.titles[name]={at:day(),until:D.days?day()+D.days:0};
 R.deed(-1,'title '+name,D.neg?-20:10,D.tags,!!D.neg);UI.log(`You are named ${name}${D.why?' ('+D.why+')':''}.`,D.neg?'bad':'good');if(!s.epithet&&!D.neg)s.epithet=name};
R.titles=function(){const s=st();if(!s)return [];const now=day();return Object.entries(s.titles).filter(([n,v])=>!v.until||v.until>now).map(([n])=>n)};
R.epithet=()=>{const s=st();return s&&s.epithet&&R.titles().includes(s.epithet)?s.epithet:''};
// deeds the world already notices
setInterval(()=>{try{const e=T.ext();if(!e||!G().inGame)return;const A=T.attW();if(A&&A.cr&&A.cr[10])R.grant('Ring-walker');if(e.chip)R.grant('Nisse-freer');
 if(SC.D26){const n=SC.D26.depth(G().me.x);if(n>=5)R.grant('Deep-delver')}
 const s=st();const kept=Object.values(s.truces).filter(x=>x.kept).length;if(kept>=3)R.grant('Oathkeeper');
 const m=G().me;if((m.pets||[]).some(p=>/wolf/i.test(p.n||'')))R.grant('Wolf-friend');
 // truces that ended unbroken
 for(const [t,x] of Object.entries(s.truces))if(!x.kept&&!x.broken&&x.until<day()){x.kept=1;R.deed(+t,'truce kept',8,['oath'])}}catch(err){}},3000);
// ---------- truces, pacts, the sworn deed ----------
R.truceCost=t=>Math.max(5,(-5-R.rep(t))*6);
R.truce=function(t,how){const s=st();const tr=T.trad(t);const m=G().me;if(how==='wergild'){const c=R.truceCost(t);if(m.gold<c)return;m.gold-=c;R.deed(t,'wergild',Math.max(0,-5-R.rep(t))+2,['generosity','oath'])}else R.deed(t,'oath',1,['oath']);
 s.truces[t]={until:day()+7,how,kept:0};UI.log(`A truce with ${tr.name} for 7 game days.${how==='oath'?' Words only: breaking them costs the most.':''}`,'good')};
R.breakTruce=function(t){const s=st();const x=s.truces[t];if(!x||x.until<day())return;x.broken=1;x.until=0;R.deed(t,'truce broken',-40,['oath'],1);R.grant('Níding');
 for(const tr of T.world().TR)if(tr.i!==t&&tr.virtues.some(v=>v[0]==='honesty'||v[0]==='loyalty'))R.deed(tr.i,'oath-breaking remembered',-10,['oath'],1)};
R.pact=function(t,k){const s=st();s.pacts[t]=s.pacts[t]||{};s.pacts[t][k]=1;const tr=T.trad(t);UI.log(`${k==='trade'?'The Trade pact':'The Guest pact'} with ${tr.name}.`,'good')};
R.swear=function(t){const s=st();s.rung3[t]=1;R.deed(t,'sworn deed',8,['oath','service']);R.check(t)};
// gifts to members: a generosity deed sized by value
R.gift=function(po,i){const m=G().me;const it=m.inv[i];if(!it)return;const v=Math.max(1,SC.stats(it).val||1)*(it.k||1);m.inv[i]=null;R.deed(po.tm.t,'gift',Math.min(12,1+Math.round(Math.sqrt(v)/2)),['generosity']);UI.refresh&&UI.refresh()};
})();
