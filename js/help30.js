// mAsh 0.30.8 — mAsh, © 2026 Sacred Roots Studios, a division of Sacred Rings Games · a game by odo mckloaki
// A ? on every window and HUD element (asked 26 Dec 2026): it opens a short card saying what the thing is and how to
// use it. Windows carry it in their title bar; HUD elements show it in a corner while the pointer is over them.
// Settings → Tuning → Help buttons (0 hides them).
(function(){
'use strict';
const SC=globalThis.SC;const $=id=>document.getElementById(id);
const HELP={
 invWin:['Inventory','Everything you carry. Left: what you wear, your vitals and name card. Middle: the bag. Things take up their shape in the grid: drag to move them, R while dragging turns them. Double-click uses, eats or equips. Right: details of the selected item. Open it with I.'],
 qbagWin:['Quick bag','A small bag view you can keep open while you play (B). Click an item for its details in the bar that slides out; double-click uses it. Place sets a chest, crate, barrel or wardrobe down on a tile you click. Equipment sets switch your gear in one go (V cycles them).'],
 chestWin:['Container','A chest, crate, barrel, wardrobe or pile. Drag things between it and your bag, or shift-click them. Take all moves everything into your bag; Sort tidies it. Piles are what your Nisse stack on the ground.'],
 char22Win:['Character','Your vitals, name and level, Haming and gear. Body and look (L) changes how you appear. Your level is the sum of your skill levels.'],
 petWin:['Companions','Animals you have befriended by feeding them, your Rootchest, your Nisse and any follower. Orders: Gather, Forage, Follow, Stay. Gather here sets a spot for a Nisse to work around; Around me clears it. P jumps here.'],
 condWin:['Conditions','What the world has left on you: cold, heat, thirst, food effects, moods from encounters. Most nudge one attribute while they last; some cost Health over time. Each shows how long it lasts.'],
 ringsWin:['Crafting','The ring dial. Drag a material (or Blood or Mana) into the bowl to choose what kind of craft it is, then turn the rings: the symbol under the top sight is chosen, and the outer ring is always the form. Make (Enter) seals it. Pick a profession above the dial; the workshop panel shows its stations.'],
 craftWin:['Classic crafting','The older step-by-step crafting, fossils and enchanting. Open it from the ring dial.'],
 giftWin:['Skills','Your skills and their levels. Each level is a point to spend on a gift tied to that skill, along the spiral paths. Open with U.'],
 skillWin:['Skills','Your skills and their levels, and the XP to the next one.'],
 realms22Win:['Realms','The nine realms of creation. Each has an ailment and a resistance; ranks rise as you cast in that realm (10, 30, 70 and 150 casts).'],
 bookWin:['Spellbook','Spells you have written on the ring dial, up to eight. Put them on the hotbar to cast. Open with Y.'],
 music22Win:['Music','The handpan. Play eight notes to start; keep playing to pulse its blessing, which follows the scale it is tuned to. Retune it at a fire or natural forge (Retune… on the pan bar). Shift+B takes it out to the HUD.'],
 namesWin:['Names and clues','Every being and place your diary has met, and the names behind them as you learn them. Kennings are riddles: their answers turn up as you travel.'],
 diaryWin:['Journey diary','Every encounter, numbered, with what you chose and how it went. The button at the top swaps this column for the Traditions.'],
 tradWin:['Traditions','The peoples of the tree: where their lands lie, what they value, your standing with each and what it opens (prices, gates, trainers, pacts). Also your professions, travel between wayposts, your titles and the Nisse\'s hints. The button at the top swaps back to the Diary.'],
 compWin:['Compendium','A naturalist\'s record of flora, fauna, minerals and gems by biome. Drop small collectables on it and they file themselves by species.'],
 mapWin:['World map','Only ground you have explored, drawn as a relief map. Wheel zooms, drag pans, Space returns to you. Right-click explored ground to place a pin (drag to move it, right-click to edit), or to send your Nisse to gather there. The side panel switches view and layer.'],
 setWin:['Settings','Graphics, sound, controls, gameplay and Tuning. Tuning holds the numbers being tested in mAsh; Export copies them so they can be reported.'],
 gameWin:['Pastimes','Board games and music to play on their own or with others in your world.'],
 tentWin:['Tent','Your portable home: pitch it, go inside (click the flap from up to 3 tiles away), set furniture and storage inside. Nothing can hurt you inside.'],
 lookWin:['Appearance','Change your body, colours and look. It can change at any time; your name cannot.'],
 readWin:['Reading','A scroll, book or Wispper. Some carry lore, some carry clues for the Names and clues page.'],
 awakeWin:['Awakening','You wake as a Shadow. Choose a body and a name to begin.'],
 encWin:['Encounter','Something has met you. Pick a response; your skills set the chance. Walk more than 20 m away to leave, which counts as fleeing.'],
 t26Win:['Traveller','Someone of a tradition. Talk, trade, train, give a gift or ask for work, depending on who they are. Gifts, trade and jobs raise your standing.'],
 hallWin:['Hall','A tradition\'s seat: its head, lawspeaker, envoys and gatekeeper. Rungs of standing open more here.'],
 hudVitals:['Name plate','Your nickname, level and Haming.'],hudConds:['Conditions','What is on you right now. Hover an icon for what it does and how long it lasts.'],
 hudBiome:['Where you are','The land you stand in, its ring and band, the layer (surface or stratum) and its danger.'],
 hudMini:['Mini-map','Ground you have explored around you, the way to the Trunk and how far it is. , and . zoom it; Tab cycles the overlay map.'],
 hudDial:['Clock and date','Sun or moon, the moon\'s phase, the weather and the date: the season and its day, and any event such as Ragnarök. Seasons follow the moon: each lasts about a week.'],
 hudLog:['Updates and events','What just happened. Slime-mould trails grow to whatever an event touches. Replay shows the last few again.'],
 hudChat:['Chat','Messages from other players and the game log. Press T to type.'],hudHot:['Hotbar','1–0, Z and X: put any item or spell here and press its key to use it. The crescents hold Health and Mana.'],
 orbHp:['Health','Your Health, the lower half of the taijitu. Z is the slot in its hollow; Blood rites spend Health.'],orbMp:['Mana','Your Mana, the upper half of the taijitu. X is the slot in its hollow.'],qcraftWin:['Quick-craft','Make disposable things fast: pick a kind, then Type, Material, Binding and an optional Element (1 Heartsap). Shafts and hafts take 1 Wood or Twigs. Shift+K.'],hold29:['Hold position','H: while held (or toggled on in Accessibility), clicks turn you in place instead of walking.'],rec30Win:['Record','Every event the game has reported, one line each, newest first. Turn a kind off to hide it, or search. Kept per character and world, up to 3,000 lines.'],quest30Win:['Quests','Leads to follow (never orders), the jobs you have taken, and the quest lines you have finished.'],
 hudQuests:['Quests and jobs','Leads to follow (never orders), what your Nisse are doing, and the players in your group.'],hudParty:['Group','The players in your world and how they fare.'],hudComp:['Companion','Your active companion and its Health.'],
 hudTarget:['Target','What you are fighting or looking at, and its Health.'],hudPrompt:['Prompt','What Space (or E) will do here.'],hudLinks22:['Menu keys','The keys that open each tab of the menu.'],hudMenu:['Menu','Buttons for the menu tabs.'],hudCompass:['Compass','Which way the Trunk lies.']};
const on=()=>!SC.T||SC.T('ui.help')!==0;
let pop=null;
function show(key,anchor){const h=HELP[key]||[anchor.closest('.win')?((anchor.closest('.win').querySelector('.wtitle h2')||{}).textContent||'Window'):'HUD','No help written for this yet.'];
 if(pop&&pop.dataset.k===key){pop.remove();pop=null;return}if(pop)pop.remove();pop=document.createElement('div');pop.id='help30';pop.className='hpanel';pop.dataset.k=key;
 pop.innerHTML=`<h5>${h[0]}</h5><p>${h[1]}</p><button class="btn sm">Got it</button>`;document.body.appendChild(pop);const r=anchor.getBoundingClientRect();
 const W=pop.offsetWidth,H=pop.offsetHeight;pop.style.left=Math.max(6,Math.min(innerWidth-W-6,r.left-W/2))+'px';pop.style.top=Math.max(6,Math.min(innerHeight-H-6,r.bottom+6))+'px';
 pop.querySelector('button').onclick=()=>{pop.remove();pop=null}}
function btn(key){const b=document.createElement('button');b.className='h30q';b.type='button';b.textContent='?';b.title='What is this?';b.onclick=e=>{e.stopPropagation();e.preventDefault();show(key,b)};b.addEventListener('mousedown',e=>e.stopPropagation());return b}
setInterval(()=>{const v=on();document.body.classList.toggle('h30off',!v);if(!v)return;
 for(const w of document.querySelectorAll('.win')){if(w.querySelector(':scope>.h30q'))continue;const b=btn(w.id);w.appendChild(b)}
 for(const e of document.querySelectorAll('[data-hud]')){if(!e.id||e.querySelector(':scope>.h30q'))continue;const b=btn(e.id);b.classList.add('hud');e.appendChild(b)}},800);
addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){pop.remove();pop=null}},true);
SC.Help30={HELP,show};
})();
