// mAsh Beta lock (0.30.25). The game's scripts and the crafting dial ship encrypted (AES-256-GCM) in beta/game.enc. Each
// Beta Tester code unwraps the game key (PBKDF2-SHA-256, then AES-GCM key wrap) from beta/keys.json. Nothing runs until a
// code opens it. The code is kept on this browser so testers only type it once; "Forget code" on the lock screen clears it.
(function(){'use strict';
var LS='mash.beta.code',$=function(id){return document.getElementById(id)};
var b64=function(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
var norm=function(c){return String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'')};
async function hex(buf){return Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
function say(t,bad){var e=$('beta31msg');if(e){e.textContent=t;e.className=bad?'bad':''}}
async function unlock(code){var c=norm(code);if(c.length<8)throw new Error('short');
 var K=await (await fetch('beta/keys.json',{cache:'no-store'})).json();
 var id=(await hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mash-beta-id:'+c)))).slice(0,16);
 var e=K.keys.find(function(k){return k.id===id});if(!e)throw new Error('unknown');
 var base=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveKey']);
 var kek=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(e.salt),iterations:K.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
 var raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(e.iv)},kek,b64(e.w));
 var key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
 var enc=new Uint8Array(await (await fetch('beta/game.enc?v='+encodeURIComponent(K.v),{cache:'no-store'})).arrayBuffer());
 var plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:enc.slice(0,12)},key,enc.slice(12));
 var txt=await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 return JSON.parse(txt)}
function addScript(code,name){return new Promise(function(res,rej){var s=document.createElement('script');
 s.src=URL.createObjectURL(new Blob([code+'\n//# sourceURL='+name],{type:'text/javascript'}));s.async=false;s.onload=function(){res()};s.onerror=function(){rej(new Error(name))};document.body.appendChild(s)})}
async function start(B){
 // the crafting dial: its page from the bundle, with its links pointed back at the crafting folder
 var base=new URL('crafting/',location.href).href,rh=B.rings.replace('<head>','<head><base href="'+base+'">');
 window.SC=window.SC||{};window.SC.BETA_RINGS=URL.createObjectURL(new Blob([rh],{type:'text/html'}));
 var lock=$('beta31');if(lock)lock.remove();document.body.classList.remove('beta31on');
 for(var i=0;i<B.scripts.length;i++){var s=B.scripts[i];await addScript(s[1],s[0])}
 try{window.dispatchEvent(new Event('load'))}catch(e){}}
async function tryCode(code,quiet){say(quiet?'Opening…':'Checking the code…');var f=$('beta31f');if(f)f.classList.add('busy');
 try{var B=await unlock(code);try{localStorage.setItem(LS,norm(code))}catch(e){}say('Welcome, Beta Tester.');await start(B)}
 catch(e){if(f)f.classList.remove('busy');if(quiet){try{localStorage.removeItem(LS)}catch(_){}say('Enter your Beta Tester code.');return}
  say(e&&e.message==='unknown'||e&&e.name==='OperationError'?'That code doesn\'t open this build.':e&&e.message==='short'?'Codes are 16 letters and digits.':'Could not open the game: '+(e&&e.message||e),true)}}
function init(){document.body.classList.add('beta31on');var f=$('beta31f');
 if(!(window.crypto&&crypto.subtle&&window.DecompressionStream)){say('This browser is too old for the Beta build. Try a current Chrome, Edge, Firefox or Safari.',true);return}
 f.addEventListener('submit',function(ev){ev.preventDefault();tryCode($('beta31c').value,false)});
 $('beta31x').addEventListener('click',function(){try{localStorage.removeItem(LS)}catch(e){}$('beta31c').value='';say('Code forgotten on this browser.')});
 var saved=null;try{saved=localStorage.getItem(LS)}catch(e){}if(saved)tryCode(saved,true);else $('beta31c').focus()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
