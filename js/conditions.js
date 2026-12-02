// mAsh — encounter conditions (0.12), from the GDD's starter list (Player framework, Conditions; Encounters, Conditions).
// Each has a look, how people react, and a small nudge to one attribute while active. mAsh has no attributes yet, so:
// Might → attack, Grace → speed (3% a point), Vigour → max health (5 a point), Wits → max magic (4 a point).
// Durations count in game days (one 26-minute cycle). Thirsty is left out: mAsh has no thirst yet.
(function(){
'use strict';
const SC=globalThis.SC;
SC.GAMEDAY=26*60*1000;
// k → name, look, reaction, attribute, amount, days (0 = until lifted, -1 = permanent), good?, icon, glyph
SC.CONDITIONS={
 raven:{n:'Raven-marked',look:'A raven follows you',react:'Seers greet you by name',at:'Wits',v:2,days:0,good:1,g:'🐦'},
 oath:{n:'Oathbreaker',look:'A soot mark on the brow',react:'People mutter, and traders are curt',at:'Grace',v:-1,days:7,good:0,g:'✗',lift:'amends (win Honor or Aid)'},
 troll:{n:'Troll-touched',look:'Moss in your hair',react:'Children stare',at:'Vigour',v:2,days:3,good:1,g:'❦'},
 alfar:{n:'Beloved of the Alfar',look:'A faint glow',react:'Alfar speak warmly',at:'Wits',v:1,days:-1,good:1,g:'✧'},
 mead:{n:'Mead-sworn',look:'A horn at the belt',react:'Warriors hail you',at:'Might',v:2,days:1,good:1,g:'🍺',lift:'the next feast (one day)'},
 coward:{n:'Coward\'s name',look:'A drooping cloak',react:'Jeers in the longhouse',at:'Might',v:-1,days:5,good:0,g:'↯',lift:'a brave deed (win a Duel or Attack)'},
 wyrd:{n:'Wyrd-woven',look:'Runes drifting around your hands',react:'Völvas seek you out',at:'Wits',v:2,days:-1,good:1,g:'ᚱ'},
 hearth:{n:'Hearth-friend',look:'A sprig at the collar',react:'Hosts offer you a seat',at:'Vigour',v:1,days:10,good:1,g:'⌂'},
 shadow:{n:'Shadow-kissed',look:'A pale outline',react:'Dogs bark at you',at:'Grace',v:-1,days:3,good:0,g:'◐',lift:'a blessing (win Bless or Pray)'}};
// what an encounter outcome can give or lift: [response keys, on win?, condition, chance]
SC.COND_GAIN=[
 [['listen','question'],1,'raven',.3],[['deceive','steal'],0,'oath',.6],[['forage','gift','tame'],1,'troll',.25],
 [['bless','pray','sing'],1,'alfar',.12],[['honor','duel'],1,'mead',.3],[['flee','avoid'],0,'coward',.5],
 [['riddle','study'],1,'wyrd',.1],[['comfort','aid','heal'],1,'hearth',.3],[['mock'],1,'shadow',.3],[['pray','bless'],0,'shadow',.3]];
SC.COND_LIFT=[[['honor','aid'],'oath'],[['duel','attack'],'coward'],[['bless','pray'],'shadow'],[['pray'],'raven']];
const now=()=>Date.now();
SC.condActive=m=>{const out=[];const c=m&&m.conds;if(!c)return out;const t=now();for(const k in c){const C=SC.CONDITIONS[k];if(!C)continue;const u=c[k].until;if(u&&u>0&&u<=t)continue;out.push([k,C,c[k]])}return out};
SC.condPrune=m=>{if(!m.conds)return;const t=now();for(const k in m.conds){const u=m.conds[k].until;if(!SC.CONDITIONS[k]||(u>0&&u<=t))delete m.conds[k]}};
SC.condGive=function(m,k){const C=SC.CONDITIONS[k];if(!C)return;m.conds=m.conds||{};const t=now();const prev=m.conds[k];
 const until=C.days>0?t+C.days*SC.GAMEDAY:C.days<0?-1:0;m.conds[k]={at:prev?prev.at:t,until};
 if(SC.UI&&SC.UI.log)SC.UI.log(`You are now ${C.n}: ${C.look.toLowerCase()}. ${C.at} ${C.v>0?'+':''}${C.v}${C.days>0?' for '+C.days+' day'+(C.days>1?'s':''):C.days<0?', for good':', until lifted'}.`,C.good?'good':'bad')};
SC.condLift=function(m,k){if(!m.conds||!m.conds[k])return;const C=SC.CONDITIONS[k];delete m.conds[k];if(SC.UI&&SC.UI.log)SC.UI.log(`${C.n} lifts from you.`,'good')};
// attribute nudges, as mAsh stats
SC.condAttrs=m=>{const a={Might:0,Grace:0,Vigour:0,Wits:0};for(const [,C] of SC.condActive(m))a[C.at]+=C.v;return a};
SC.condDerive=function(D,m){const a=SC.condAttrs(m);D.atk+=a.Might;D.speed*=Math.max(.5,1+.03*a.Grace);D.attrs=a};
SC.condHP=m=>5*SC.condAttrs(m).Vigour;SC.condMP=m=>4*SC.condAttrs(m).Wits;
// host side: roll what an outcome gives (R is the encounter's seeded roll) and what it lifts
SC.condOutcome=function(R,k,win,have){const out={give:null,lift:null};
 for(const [ks,k2] of SC.COND_LIFT)if(win&&ks.includes(k)&&have.includes(k2)){out.lift=k2;break}
 for(const [ks,w,c,ch] of SC.COND_GAIN)if(ks.includes(k)&&!!w===!!win&&!have.includes(c)&&R()<ch){out.give=c;break}
 return out};
// how people react to you: the first active condition colours the encounter's opening
SC.condReact=keys=>{for(const k of keys||[]){const C=SC.CONDITIONS[k];if(C)return C.react}return ''};
SC.condLeft=v=>{if(v.until<0)return 'permanent';if(!v.until)return 'until lifted';const ms=v.until-now();const d=ms/SC.GAMEDAY;return d>=1?d.toFixed(1)+' days':Math.ceil(ms/60000)+' min'};
})();
