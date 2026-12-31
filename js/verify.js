// mAsh 0.30.22 — is this the official, current copy? (asked 31 Dec 2026)
// The browser already refuses any script or stylesheet that differs from what was published (integrity attributes and
// the Content-Security-Policy written by tools/integrity.py), and HTTPS keeps files from being changed on the way.
// This module adds the labels: it fetches the published build.json (never from cache) and compares its root fingerprint
// with this copy's (js/buildid.js), then the co-op host uses the same comparison on every guest.
//   verified     the official address, the current build (checked at a time shown)
//   outdated     the official address, but a newer build has been published: reload
//   unofficial   another address (a download or a mirror), files identical to the official build
//   unverified   another address with different files, or the official build couldn't be reached to compare
//   offline      the official address, but build.json couldn't be fetched
// Limits: a downloaded copy can be edited to lie about all of this. The host-side check is what keeps an edited guest
// out of other people's worlds; a host's own world can't be checked by anyone but a server.
(function(){
'use strict';
const SC=globalThis.SC;const V=SC.Verify={state:'checking',checkedAt:0,official:null,peers:new Map()};
const B=()=>SC.BUILD||{ver:'?',root:'',built:''};
const officialBase=()=>{if(SC.OFFICIAL_URL)return SC.OFFICIAL_URL.replace(/\/?$/,'/');if(/\.github\.io$/i.test(location.hostname))return location.origin+location.pathname.replace(/[^/]*$/,'');return null};
V.onOfficial=()=>{const o=officialBase();if(!o)return false;try{const u=new URL(o);return u.origin===location.origin&&location.pathname.startsWith(u.pathname)}catch(e){return false}};
V.LABEL={checking:'Checking build…',verified:'Verified build',outdated:'Newer build published',unofficial:'Unofficial copy (identical files)',unverified:'Unverified copy',offline:'Official site unreachable'};
V.check=async function(){const base=officialBase();const loadedAgo=performance.now();let pub=null;
 if(base){try{const r=await fetch(base+'build.json?cb='+Date.now(),{cache:'no-store',mode:'cors'});if(r.ok)pub=await r.json()}catch(e){}}
 V.official=pub?{ver:pub.ver,root:pub.root,built:pub.built}:null;const me=B().root;const onOff=V.onOfficial();
 V.state=onOff?(pub?(pub.root===me?'verified':'outdated'):'offline'):(pub&&pub.root===me?'unofficial':'unverified');V.checkedAt=Date.now();V.paint();return V.state};
V.badge=()=>({root:B().root,ver:B().ver,state:V.state,origin:location.origin});
// "recently loaded": a page left open for a day is asked to reload so it runs what is published now
const LOADED=Date.now();V.stale=()=>Date.now()-LOADED>24*36e5;
V.text=function(){const t=V.LABEL[V.state]||V.state;const at=V.checkedAt?new Date(V.checkedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'';
 return t+(V.state==='verified'&&at?' · '+at:'')+(V.stale()?' · loaded over a day ago, reload':'')};
V.paint=function(){document.querySelectorAll('.v30b').forEach(e=>{e.textContent=V.text();e.dataset.s=V.state});
 if(V.state==='outdated'&&!V._told){V._told=1;try{SC.UI&&SC.UI.log&&SC.UI.log('A newer build of mAsh has been published. Reload the page to play it.','bad')}catch(e){}}};
// a badge under the version line on the title screen and in the Escape menu
setInterval(()=>{for(const host of document.querySelectorAll('#e22ver,#verTag')){if(host.querySelector('.v30b'))continue;const b=document.createElement('span');b.className='v30b';host.appendChild(document.createTextNode(' · '));host.appendChild(b)}V.paint()},1500);
V.check();setInterval(V.check,30*6e4);
// ---------- co-op: the host checks every guest ----------
// expected root: the published build's if it could be fetched, otherwise the host's own
V.expected=()=>(V.official&&V.official.root)||B().root;
V.judge=function(id,bv){if(!bv||!bv.root)return {ok:false,why:'sent no build fingerprint (an old or edited copy)'};
 const exp=V.expected();if(bv.root!==exp)return {ok:false,why:`runs a different build (${bv.ver||'?'}, ${String(bv.root).slice(0,8)}) from ${V.official?'the published one':'the host'} (${(V.official||B()).ver}, ${exp.slice(0,8)})`};
 return {ok:true,why:bv.state==='verified'?'verified build':'identical files, '+(V.LABEL[bv.state]||bv.state).toLowerCase()}};
V.seen=function(id,bv){const j=V.judge(id,bv);V.peers.set(id,Object.assign({bv,at:Date.now()},j));return j};
})();
