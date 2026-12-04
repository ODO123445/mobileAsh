// mAsh — sharing your explored map with other players (0.13.2)
// The map travels in small pieces inside presence (the same channel as chat), so it works on every network kind.
// The sender cycles its pieces a few times; each chosen player rebuilds the map and adds it to their own.
(function(){
const UI=SC.UI;const G=()=>SC.G;const PIECE=800,TICK=100,PASSES=3;
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const unb64=t=>{const s=atob(t);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pack(obj){const raw=new TextEncoder().encode(JSON.stringify(obj));
 if(typeof CompressionStream==='function'){const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'z'+b64(new Uint8Array(await new Response(cs).arrayBuffer()))}
 return 'j'+b64(raw)}
async function unpack(t){const kind=t[0],u=unb64(t.slice(1));let raw=u;
 if(kind==='z'){const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));raw=new Uint8Array(await new Response(ds).arrayBuffer())}
 return JSON.parse(new TextDecoder().decode(raw))}
const M=SC.MapShare={out:null,inbox:new Map(),done:new Set(),
 // players you could share with right now: [{id,name}]
 players(){const g=G();return [...g.peers].filter(([id,p])=>p.presence&&p.presence.g===g.code).map(([id,p])=>({id,name:SC.showName(String(p.presence.n||'?').slice(0,24),String(p.presence.nk||'').slice(0,24))}))},
 async share(ids){const g=G();ids=(ids||[]).map(String).filter(Boolean);if(!ids.length)return UI.log('Choose at least one player to share your map with.','bad');
  if(M.out)return UI.log('Still sending your map; give it a moment.','bad');
  const data=await pack({f:g.fog.save()});const pieces=[];for(let i=0;i<data.length;i+=PIECE)pieces.push(data.slice(i,i+PIECE));
  const names=M.players().filter(p=>ids.includes(p.id)).map(p=>p.name);
  M.out={id:Math.floor(Math.random()*1e9).toString(36),to:ids,pieces,i:0,pass:0};
  UI.log(`Sharing your map with ${names.join(', ')||'them'} (${Math.ceil(data.length/1024)} KB)…`);
  const tm=setInterval(()=>{const o=M.out;if(!o){clearInterval(tm);return}o.i++;if(o.i>=o.pieces.length){o.i=0;o.pass++}
   if(o.pass>=PASSES){M.out=null;clearInterval(tm);UI.log('Your map has been sent.','good')}g.dirty=true},TICK)},
 // what goes into presence while sending: [share id, recipients, piece index, pieces, piece]
 piece(){const o=M.out;return o?[o.id,o.to,o.i,o.pieces.length,o.pieces[o.i]]:0},
 onPresence(pid,pr){const ms=pr&&pr.ms;const g=G();if(!Array.isArray(ms)||ms.length!==5)return;const [id,to,i,n,txt]=ms;
  if(!Array.isArray(to)||!to.map(String).includes(String(g.myId)))return;const key=pid+'|'+id;if(M.done.has(key))return;
  if(!(n>0&&n<4000&&i>=0&&i<n&&typeof txt==='string'))return;
  let b=M.inbox.get(pid);if(!b||b.id!==id){b={id,n,got:new Map(),from:SC.showName(String(pr.n||'?').slice(0,24),String(pr.nk||'').slice(0,24))};M.inbox.set(pid,b)}
  b.got.set(i,txt);if(b.got.size<b.n)return;M.done.add(key);M.inbox.delete(pid);
  let all='';for(let k=0;k<b.n;k++)all+=b.got.get(k);
  unpack(all).then(o=>{const added=g.fog.merge(o&&o.f);g.dirty=true;try{SC.UI._mimg=null;SC.UI._mcv=null;SC.UI.drawMini&&SC.UI.drawMini()}catch(e){}if(SC.UI.isOpen('map')&&SC.UI.refreshMap)SC.UI.refreshMap();
   UI.log(`${b.from} shared their map with you${added?` (${added} new area${added===1?'':'s'})`:' (nothing you hadn\'t seen)'}.`,'good');try{SC.sfx('ui_chat',{vol:.5})}catch(e){}})
   .catch(e=>{console.warn('map share',e);UI.log(`A map from ${b.from} couldn't be read.`,'bad')})}};
})();
