// mAsh 0.30.16 — draws the rim of each taijitu half over the Health and Mana orbs (shapes and masks live in ash25.css)
(function(){'use strict';
const P={orbHp:'M91.77 18.23 A52 52 0 0 0 18.23 91.77 A26 26 0 0 0 55 55 A26 26 0 0 1 91.77 18.23 Z',orbMp:'M18.23 91.77 A52 52 0 0 0 91.77 18.23 A26 26 0 0 0 55 55 A26 26 0 0 1 18.23 91.77 Z'};
function rim(){for(const id in P){const o=document.getElementById(id);if(!o||!o.classList.contains('cres')||o.querySelector('.yy30'))continue;
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','yy30');s.setAttribute('viewBox','0 0 110 110');s.innerHTML=`<path d="${P[id]}"/><path class="in" d="${P[id]}"/>`;o.appendChild(s)}}
setInterval(rim,500);rim();
})();
