// mAsh 0.23.2 — game-icons.net silhouettes (CC BY 3.0: cathelineau, delapouite, faithtoken, lorc, lucasms, sbed, skoll, willdabeast) as mAsh's item icons, recoloured from each item's own
// colours with a dark outline. One atlas, loaded once; anything without a pick keeps the painted or procedural icon.
// The same atlas holds the realm, skill, condition and interface picks for SC.GI.url(key, colour).
(function(){
'use strict';
const SC=globalThis.SC;
const MAP={"item.amber":0,"item.amulet":1,"item.atgeir":2,"item.axe":3,"item.bag":4,"item.barrel":5,"item.beetle":6,"item.berry":7,"item.body":8,"item.book":9,"item.boots":10,"item.bow":11,"item.bread":12,"item.chalice":13,"item.chest":14,"item.cloak":15,"item.coin":16,"item.crate":17,"item.crystal":18,"item.dagger":19,"item.egg":20,"item.fang":21,"item.feather":22,"item.fern":23,"item.fibre":24,"item.flower":25,"item.fossil":26,"item.gem":27,"item.geode":28,"item.gloves":29,"item.hammer":30,"item.helm":31,"item.herb":32,"item.horn":33,"item.idol":34,"item.ingot":35,"item.lantern":36,"item.legs":37,"item.log":38,"item.mace":39,"item.mask":40,"item.mead":41,"item.moss":42,"item.mushroom":43,"item.ore":44,"item.pattern":45,"item.pelt":46,"item.potion":47,"item.ring":48,"item.root":49,"item.rune":50,"item.scale":51,"item.scroll":52,"item.scythe":53,"item.shell":54,"item.shield":55,"item.spear":56,"item.staff":57,"item.stone":58,"item.sword":59,"item.torc":60,"item.torch":61,"item.vine":62,"item.wardrobe":63,"item.wing":64,"item.wispjar":65,"skill.crafting":66,"skill.botanist":67,"skill.hunter":68,"skill.study":69,"skill.alchemist":70,"skill.wizardry":71,"skill.identify":72,"realm.spirit":73,"realm.light":74,"realm.storm":75,"realm.fire":76,"realm.earth":77,"realm.frost":78,"realm.water":79,"realm.iron":80,"realm.chthonic":81,"condition.burning":82,"condition.poison":83,"condition.chill":84,"condition.bleed":85,"condition.afraid":86,"condition.blind":87,"condition.stun":88,"condition.slow":89,"condition.petrify":90,"condition.soaked":91,"condition.charm":92,"condition.rust":93,"condition.diseased":94,"condition.thirsty":95,"condition.shadow":96,"condition.sneak":97,"condition.prone":98,"ui.dig":99,"ui.blink":100,"ui.bamf":101,"ui.feed":102,"ui.drink":103,"ui.tent":104,"ui.quaff":105,"ui.interact":106,"ui.rootchest":107,"ui.nisse":108,"ui.heartsap":109,"ui.waystone":110,"ui.branch":111,"ui.inventory":112,"ui.character":113,"ui.skills":114,"ui.spellbook":115,"ui.music":116,"ui.journal":117,"ui.worldmap":118,"ui.crafttab":119,"ui.weapons":120,"ui.tools":121,"ui.armour":122},CELL=64,COLS=16;
const GI=SC.GI={ok:false,img:null,map:MAP,on:()=>{const S=SC.UI&&SC.UI.S;return GI.ok&&!(S&&S.feat&&S.feat.gicons===false)}};
if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{GI.img=im;GI.ok=true;SC.iconCacheClear&&SC.iconCacheClear();setTimeout(()=>{try{SC.UI&&SC.UI.refresh&&SC.UI.refresh();SC.UI&&SC.UI.updateHot&&SC.UI.updateHot()}catch(e){}},60)};im.src='img/gi/atlas.webp?v=0.23.2'}
const tmp=()=>{const c=document.createElement('canvas');c.width=c.height=CELL;return c};
let A=null,B=null;
// draw one pick into g's 32-unit box: outline, body in colour a, a lighter top-left catch in colour b's opposite
GI.draw=function(g,key,a,b){const n=MAP[key];if(n==null||!GI.ok)return false;A=A||tmp();B=B||tmp();const sx=(n%COLS)*CELL,sy=Math.floor(n/COLS)*CELL;
 const ga=A.getContext('2d'),gb=B.getContext('2d');
 const tint=(gx,col)=>{gx.globalCompositeOperation='source-over';gx.clearRect(0,0,CELL,CELL);gx.drawImage(GI.img,sx,sy,CELL,CELL,0,0,CELL,CELL);gx.globalCompositeOperation='source-in';gx.fillStyle=col;gx.fillRect(0,0,CELL,CELL);gx.globalCompositeOperation='source-over'};
 tint(gb,'#140e0a');const s=32/CELL;g.save();g.scale(s,s);for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1.5,-1.5],[1.5,1.5],[-1.5,1.5],[1.5,-1.5]])g.drawImage(B,dx,dy);
 tint(ga,a);g.drawImage(A,0,0);
 // shade: the lower right takes the darker colour
 const gr=ga.createLinearGradient(0,0,CELL,CELL);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,b||'rgba(0,0,0,.35)');
 ga.globalCompositeOperation='source-atop';ga.globalAlpha=.55;ga.fillStyle=gr;ga.fillRect(0,0,CELL,CELL);ga.globalAlpha=1;ga.globalCompositeOperation='source-over';g.drawImage(A,0,0);g.restore();return true};
const cache=new Map();
GI.url=function(key,col,size){size=size||32;if(!GI.ok||MAP[key]==null)return null;const k=key+col+size;let u=cache.get(k);if(u)return u;const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.scale(size/32,size/32);GI.draw(g,key,col||'#d8c8a0');u=c.toDataURL();cache.set(k,u);return u};
// item icons: wrap the procedural renderer
const od=SC.drawIcon;SC.drawIcon=function(g,icon,c){if(GI.on()&&GI.draw(g,'item.'+icon,c[0],c[1])){if(c[2]&&/gem|ring|amulet|torc|staff/.test(icon)){g.fillStyle=c[2];g.beginPath();g.arc(22,10,2.4,0,Math.PI*2);g.fill()}return}return od.apply(this,arguments)};
})();
// with the game-icons set on, they replace the painted item icons too (Settings → Graphics → Game-icons item icons)
(function(){const SC=globalThis.SC,GI=SC.GI;const wrap=()=>{const o=SC.imgIconKey;if(!o||o._gi)return;SC.imgIconKey=function(it){if(GI.on()){const ic=(SC.ITEMS[it.b]||{}).icon;if(ic&&GI.map['item.'+ic]!=null)return null}return o.apply(this,arguments)};SC.imgIconKey._gi=1};
 wrap();setTimeout(wrap,0)})();
(function(){const SC=globalThis.SC;let was=null;setInterval(()=>{const v=SC.GI.on();if(was!==null&&v!==was){SC.iconCacheClear&&SC.iconCacheClear();try{SC.UI.refresh();SC.UI.updateHot()}catch(e){}}was=v},1000)})();

// 0.23.2: gems are painted (Gem Pack Complete): the loose gem nearest the item's colour, chosen per colour so a kind keeps its look
(function(){const SC=globalThis.SC,GI=SC.GI;const GEMS=[[0,271],[1,149],[2,347],[3,26],[4,21],[5,359],[9,1],[10,322],[11,284],[12,78],[13,39],[14,183],[18,179],[19,33],[20,169],[21,27],[22,33],[23,192],[27,185],[28,31],[29,339],[30,209],[31,284],[32,25],[36,357],[37,50],[38,319],[39,356],[40,2],[45,352],[46,349],[47,180],[48,3],[49,209],[54,1],[55,152],[56,197],[57,51],[58,199],[63,226],[64,205],[65,247],[66,194],[67,337],[72,196],[73,25],[74,184],[75,34],[76,34],[81,44],[82,239],[83,31]],C=48;let img=null;
 if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{img=im;SC.iconCacheClear&&SC.iconCacheClear()};im.src='img/gi/gems.webp?v=0.23.2'}
 const hue=hx=>{const n=parseInt(String(hx).slice(1),16);if(isNaN(n))return 0;const r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360};
 GI.gem=function(g,col){if(!img)return false;const h=hue(col);let best=null,bd=1e9;const salt=(parseInt(String(col).slice(1),16)||0)%7;
  for(const [i,gh] of GEMS){const d=Math.min(Math.abs(gh-h),360-Math.abs(gh-h))+((i*13+salt)%7)*.6;if(d<bd){bd=d;best=i}}
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=2;g.drawImage(img,(best%9)*C,Math.floor(best/9)*C,C,C,1,1,30,30);g.restore();return true};
 const od=SC.drawIcon;SC.drawIcon=function(g,icon,c){if(icon==='gem'&&GI.on()&&GI.gem(g,c[0]))return;return od.apply(this,arguments)}})();
