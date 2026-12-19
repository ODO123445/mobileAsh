// mAsh 0.25.3 — Interface tuning: where the carved plates and the panels sit on the menu stage, their size, border
// widths and padding, and text-size multipliers (all text, menu text, headings, tabs, window titles, HUD windows, chat,
// tooltips). Values live in the Tuning panel under "Interface" and apply at once.
(function(){
'use strict';
const SC=globalThis.SC,T=SC.Tune;if(!T)return;
const R=[
 ['ui.scale','Menu stage scale',1,.6,1.4,.01,'×','Size of the whole full-screen menu, on top of fitting the window.'],
 ['ui.plate.x','Plate offset across',0,-300,300,1,'px','Moves the carved plates (one per panel) left or right.'],
 ['ui.plate.y','Plate offset down',0,-300,300,1,'px',''],
 ['ui.plate.w','Plate width',1,.5,1.5,.01,'×','Scales each plate and spreads them from the stage centre, keeping the gaps in proportion.'],
 ['ui.plate.h','Plate height',1,.5,1.5,.01,'×',''],
 ['ui.pan.x','Panels offset across',0,-300,300,1,'px','Nudges each window inside its plate.'],
 ['ui.pan.y','Panels offset down',0,-300,300,1,'px',''],
 ['ui.pan.w','Panel width',1,.6,1.4,.01,'×','Width of each window inside its plate (1 = fills the plate\'s stone well), kept centred.'],
 ['ui.pan.h','Panel height',1,.6,1.4,.01,'×','Height of each window inside its plate, kept centred.'],
 ['ui.border','Menu panel border',8,0,30,1,'px','Width of the wood border around menu panels.'],
 ['ui.hborder','HUD window border',8,0,30,1,'px','Width of the wood border around windows outside the menu.'],
 ['ui.padx','Panel padding across',16,0,48,1,'px','Space inside a menu panel, left and right.'],
 ['ui.pady','Panel padding down',10,0,48,1,'px','Space inside a menu panel, top and bottom.'],
 ['ui.f.all','All text',1,.6,2,.05,'×','Multiplies every text size.'],
 ['ui.f.body','Menu text',1,.6,2,.05,'×','Ordinary text in the rebuilt menu screens.'],
 ['ui.f.head','Menu headings',1,.6,2,.05,'×','Carved-letter headings and big numbers in the menu.'],
 ['ui.f.tab','Menu tabs',1,.6,2,.05,'×','The tab bar along the top of the menu.'],
 ['ui.f.title','Window titles',1,.6,2,.05,'×',''],
 ['ui.f.hud','HUD windows',1,.6,2,.05,'×','Text in windows outside the menu (Quick bag, encounters, chat).'],
 ['ui.f.chat','Chat and log',1,.6,2,.05,'×',''],
 ['ui.f.tip','Tooltips',1,.6,2,.05,'×',''],
];
if(!T.CATS.some(c=>c[0]==='ui'))T.CATS.push(['ui','Interface']);
let saved={};try{saved=JSON.parse(localStorage.getItem('mash.tune')||'{}')}catch(e){}
for(const [k,l,d,mn,mx,st,u,ds] of R){if(T.byKey[k])continue;const row=[k,'ui','engine',l,d,mn,mx,st,u,ds];T.DEFS.push(row);
 T.byKey[k]={key:k,cat:'ui',group:'engine',label:l,def:d,min:mn,max:mx,step:st,unit:u,desc:ds};if(typeof saved[k]==='number'&&isFinite(saved[k]))T.vals[k]=saved[k]}
const V={'--a25px':['ui.plate.x','px'],'--a25py':['ui.plate.y','px'],'--a25pw':['ui.plate.w',''],'--a25ph':['ui.plate.h',''],'--a25bw':['ui.border','px'],'--a25hbw':['ui.hborder','px'],
 '--fgr':['ui.f.all',''],'--fb':['ui.f.body',''],'--fh':['ui.f.head',''],'--ft':['ui.f.tab',''],'--fti':['ui.f.title',''],'--fhud':['ui.f.hud',''],'--fc':['ui.f.chat',''],'--ftip':['ui.f.tip','']};
let tm=0;
function apply(k){const st=document.documentElement.style;for(const v in V){const [key,u]=V[v];st.setProperty(v,SC.T(key)+u)}
 st.setProperty('--a25pad',`${SC.T('ui.pady')}px ${SC.T('ui.padx')}px`);
 // stage scale and panel layout need the menu to place itself again
 if(!k||/^ui\.(scale|pan|plate)/.test(k)){clearTimeout(tm);tm=setTimeout(()=>{try{dispatchEvent(new Event('resize'));const FS=SC.UI&&SC.UI.FS;if(SC.UI25&&FS&&FS.cur)SC.UI25.place(FS.cur)}catch(e){}},60)}}
// 0.25.6: plates are now one per panel and spread from the stage centre; windows centre themselves in their plates.
// Old plate values (one big picture scaled from its top-left corner) convert once, and panel values reset.
try{if(!localStorage.getItem('mash.plate25')){const pw=SC.T('ui.plate.w'),ph=SC.T('ui.plate.h');T.set('ui.plate.x',Math.round(SC.T('ui.plate.x')+720*(pw-1)));T.set('ui.plate.y',Math.round(SC.T('ui.plate.y')+424.5*(ph-1)));
 for(const k of ['ui.pan.x','ui.pan.y','ui.pan.w','ui.pan.h'])T.set(k,T.byKey[k].def);localStorage.setItem('mash.plate25','1')}}catch(e){}
T.onChange(apply);
})();
