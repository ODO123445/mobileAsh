// mAsh — painted icons (0.11.3). Bag, crafting, skills and hotbar use these where one fits;
// everything else falls back to the procedural icons in icons.js. World drops keep their pixel sprites.
(function(){
'use strict';
const SC=globalThis.SC;
const DIR='img/icons/',V='?v=0.30.10';
const IMG={};
const url=k=>DIR+k+'.webp'+V;
function load(k){if(IMG[k]||typeof Image==='undefined')return IMG[k];const im=new Image();IMG[k]=im;
 im.onload=()=>{tintCache.clear();clearTimeout(load._t);load._t=setTimeout(()=>{try{SC.UI&&SC.UI.refresh&&SC.UI.refresh();SC.UI&&SC.UI.updateHot&&SC.UI.updateHot()}catch(e){}},120)};
 im.src=url(k);return im}

// ---------- item → painted icon ----------
// returns [key, tint colour or null, tint strength] or null for "use the procedural icon"
const armourMat=it=>{const x=it.x;if(x&&x.mn){const w=x.mn.split(' ').pop();return w==='Leather'?'leather':w==='Linen'?'cloth':'plate'}
 return it.b==='a.cloak'?'cloth':'plate'};
const SLOTPART={head:'helm',body:'chest',legs:'pants',hands:'gloves',feet:'boots',cloak:'cloak'};
const lean=it=>{const e=it.x&&it.x.el;if(!e||!e.length)return -1;let b=e[0];for(const v of e)if(v[1]>b[1])b=v;return b[0]};
const hueOf=c=>{const n=parseInt(String(c).slice(1),16);if(isNaN(n))return 0;const r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;
 let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360};
SC.imgIconKey=function(it){const B=SC.ITEMS[it.b];if(!B)return null;
 if(B.cat==='weapon'){if(it.x&&it.x.f==='hatchet')return ['x_cleaver'];const f=it.x&&it.x.f,len=(it.x&&it.x.ln)||0;const w=B.wt||'';
  if(w==='sword')return [f==='blade'&&len>1.0?'w_longsword':'w_sword'];
  if(w==='axe')return [f==='axe'&&len>1.05?'w_greataxe':'w_axe'];
  if(w==='mace')return ['w_mace'];if(w==='bow')return ['w_bow'];
  if(w==='staff')return [lean(it)===9||lean(it)===7?'w_staff_priest':'w_staff_mage'];
  return null}
 if(B.cat==='armor'){if(B.slot==='shield')return ['w_shield'];const p=SLOTPART[B.slot];if(!p)return null;
  if(B.slot==='feet'&&it.bt&&SC.BOOTS&&SC.BOOTS[it.bt])return [SC.BOOTS[it.bt].img];
  return ['a_'+armourMat(it)+'_'+p+((it.r|0)>=3?'_e':'')]}
 if(B.cat==='ore'||B.cat==='ingot'){const t=B.tier||1,M=SC.METALS[t]||SC.METALS[1];const kind=B.cat==='ore'?'ore':'bar';
  return t===1?['r_'+kind+'_copper']:['r_'+kind+'_iron',M.col,M.iri?.75:.55]}
 if(it.b==='mat.hide')return [(it.r|0)>=2?'r_hide_good':'r_hide'];
 if(it.b==='misc.meat')return ['r_meat'];
 if((B.cat==='mineral'||B.cat==='relic')&&/rune/i.test(B.name||''))return ['x_runestone'];
 if(it.b==='mat.leather')return [(it.r|0)>=2?'r_leather_good':'r_leather'];
 if(it.b==='mat.linen'){if(it.h==null)return ['r_cloth_red','#d8cfb0',.9];const h=it.h,cool=h>150&&h<300;return [cool?'r_cloth_blue':'r_cloth_red',`hsl(${Math.round(h)},${Math.round(30+(it.hs||.5)*50)}%,45%)`,.8]}
 if(it.b==='mat.heartsap')return ['r_potion'];
 if(it.b==='liq.blood')return ['r_potion',B.col[0],.85];
 if(B.cat==='potion'){const c=SC.itemColors(it);return ['r_potion',c[0],.8]}
 if(B.icon==='flower'&&B.col){const c=B.col[0],h=hueOf(c);const cool=h>150&&h<300;return [cool?'r_flower_blue':'r_flower_red',c,.6]}
 return null};

// tint keeps the painting's light and shade but takes the colour (canvas 'color' blend)
const tintCache=new Map();
function tinted(k,col,a){const ck=k+col+a;let u=tintCache.get(ck);if(u)return u;const im=load(k);if(!im||!im.complete||!im.naturalWidth)return url(k);
 const cv=document.createElement('canvas');cv.width=cv.height=im.naturalWidth;const g=cv.getContext('2d');g.drawImage(im,0,0);
 g.globalCompositeOperation='color';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,cv.width,cv.height);
 g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);
 try{u=cv.toDataURL()}catch(e){u=url(k)}tintCache.set(ck,u);return u}

const procURL=SC.iconURL;
SC.iconURL=function(it,size){if(SC.paintedIcons!==false&&typeof document!=='undefined'){const K=SC.imgIconKey(it);
  if(K){load(K[0]);return K[1]?tinted(K[0],K[1],K[2]):url(K[0])}}
 return procURL(it,size)};
SC.iconURLProc=procURL;

// ---------- skills, abilities, spells, menu ----------
SC.SKILLIMG={crafting:'c_blacksmithing',botanist:'c_herbalism',hunter:'c_warrior',study:'c_mining',alchemist:'c_alchemy',wizardry:'c_mage',inspect:'c_priest'};
SC.ABIMG={blink:'s_blink',bamf:'s_lightning_strike',heal:'s_healing_spell',mending:'s_healing_spell_2',lifebloom:'s_healing_spell_2',
 bolt:'s_lightning_bolt',chain:'s_lightning_strike',starfall:'s_fire_rain',flask:'s_fireball',bleed:'s_life_drain',ambush:'s_melee_slash',
 quake:'s_melee_aoe',seismic:'s_melee_cone',mark:'s_curse',timeslip:'s_ice_nova',beastlord:'s_summon',apex:'s_summon',volley:'x_fire_claw',reforge:'x_hammer',runesmith:'x_runestone'};
// spells by their first realm (Spirit Light Storm Fire Earth Frost Water Iron Chthonic)
SC.SPELLIMG=['s_healing_spell','c_mage','s_lightning_bolt','x_fire_hand','s_melee_aoe','s_ice_shards','s_ice_nova','x_hammer','x_skull'];
SC.MENUIMG={craft:'c_blacksmithing',skills:'c_man',pets:'s_summon',book:'s_fire'};
SC.imgURL=k=>{if(!k)return null;load(k);return url(k)};
SC.abImg=k=>SC.paintedIcons===false?null:SC.imgURL(SC.ABIMG[k]);
SC.skillImg=k=>SC.paintedIcons===false?null:SC.imgURL(SC.SKILLIMG[k]);
SC.spellImg=sp=>{if(SC.paintedIcons===false||!sp)return null;const e=sp.el&&sp.el.find(v=>v>=0);return SC.imgURL(SC.SPELLIMG[e>=0?e:1])};
// preload everything once (≈450 KB) so first opens of the bag are already painted
SC.preloadIcons=function(){const all=['w_bow','w_sword','w_greataxe','w_mace','w_shield','w_axe','w_staff_priest','w_staff_mage','w_longsword','r_ore_copper','r_ore_iron','r_bar_copper','r_bar_iron','r_flower_red','r_flower_blue','r_meat','r_hide','r_hide_good','r_potion','r_leather','r_leather_good','r_cloth_red','r_cloth_blue','a_plate_shoulder','x_cleaver','x_runestone','x_armor','x_fire_claw'];
 for(const m of ['cloth','leather','plate'])for(const p of ['helm','chest','pants','cloak','gloves','boots'])all.push('a_'+m+'_'+p,'a_'+m+'_'+p+'_e');
 Object.values(SC.SKILLIMG).concat(Object.values(SC.ABIMG),SC.SPELLIMG,Object.values(SC.MENUIMG)).forEach(k=>all.push(k));
 [...new Set(all)].forEach(load)};
if(typeof window!=='undefined')window.addEventListener('load',()=>SC.preloadIcons());
})();

// ---------- condition icons under the character plate (GDD: character plate with condition icons) ----------
// gold-bordered; painted where one fits, a glyph otherwise. Each: [key or null, glyph, title, seconds left or null, extra class]
(function(){const SC=globalThis.SC;
SC.conditions=function(g){const m=g.me,t=Date.now(),out=[],D=g.derived||{};const left=b=>b.until?Math.max(0,Math.ceil((b.until-t)/1000)):null;
 const spd=m.buffs.filter(b=>b.speed&&b.until>t);
 if(spd.length||g.onBranch){const pct=Math.round((spd.reduce((a,b)=>a+b.speed,0)+(g.onBranch?SC.BRANCH_SPEED-1:0))*100);
  out.push(['a_leather_boots','»',`Swift: +${pct}% speed`+(g.onBranch?' (on a Branch)':'')+(spd.length?' (haste)':''),spd.length&&!g.onBranch?left(spd[0]):null,''])}
 if(g.bootCalm)out.push(['a_plate_boots','»','Wayfaring: +30% speed while no wild creature is near',null,'']);
 if(g.slowed){const r=SC.bootSlowRes?SC.bootSlowRes(m):0;out.push(['a_leather_boots','«',`Slowed in ${g.slowed}: ${r?'three-quarter speed (your boots help)':'half speed'}`,null,'slow'])}
 if(D.gath)out.push(['a_leather_gloves','✋',`Gathering +${D.gath}%: a chance of more from every harvest, and faster digging (from your gloves)`,null,'']);
 for(const b of m.buffs){if(b.until<=t)continue;
  if(b.atk&&b.arm)out.push(['x_armor','⛨',`Emboldened: +${b.atk} attack, +${b.arm} armour`,left(b),'']);
  else if(b.atk)out.push(['x_fire_claw','⚔',`Emboldened: +${b.atk} attack`,left(b),'']);
  else if(b.arm)out.push(['a_plate_shoulder','⛨',`Guarded: +${b.arm} armour`,left(b),'']);
  else if(b.stealth)out.push(['a_cloth_cloak','☾','Unseen by monsters',left(b),'']);
  else if(b.xp)out.push([null,'✦','Learning faster',left(b),'']);
  else if(b.thorns)out.push([null,'✣','Thorns',left(b),'']);
  else if(b.light)out.push([null,'☀','Light',left(b),''])}
 for(const a of m.ails||[]){const A=SC.AILMENTS[a.k];if(A&&a.until>t)out.push([A.img,A.g,`${A.n}${A.dps?': '+Math.round(A.dps*100)+'% of your health each second':''}${A.slow?': '+Math.round(A.slow*100)+'% slower':''}`,left(a),'ail'])}
 for(const [k,C,v] of (SC.condActive?SC.condActive(m):[]))out.push([null,C.g,k==='thirsty'?`Thirsty: you lose ${SC.T('thirst.hp')}% of your max Health every ${SC.T('thirst.every')} s until you drink (F beside water, a potion or mead). Thirst makes you faint, never die.`:`${C.n}: ${C.look.toLowerCase()}. ${C.at} ${C.v>0?'+':''}${C.v} (${SC.condLeft(v)})`,null,C.good?'':'ail']);
 if(m.ward>0)out.push([null,'⛨',`Ward: ${Math.round(m.ward)}`,null,'']);
 if(m.hots&&m.hots.length)out.push(['s_healing_spell_2','❋','Mending over time',null,'']);
 return out};
SC.condHTML=function(g){const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 return SC.conditions(g).map(([k,gl,ti,s,cl])=>{const u=k&&SC.paintedIcons!==false?SC.imgURL(k):null;
  return `<span class="cond ${cl}" title="${esc(ti)}">${u?`<img src="${u}" alt="">`:`<b>${gl}</b>`}${s!=null?`<i>${s>99?Math.ceil(s/60)+'m':s}</i>`:''}</span>`}).join('')};
})();
