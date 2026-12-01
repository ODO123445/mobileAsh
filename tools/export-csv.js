// Exports mAsh's names and settings to CSV files in ../data/
// Run with:  node tools/export-csv.js
globalThis.window = globalThis;
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
for (const f of ['config', 'core', 'craft', 'data', 'items', 'extras', 'ash', 'fossils', 'world']) require(path.join(ROOT, 'js', f + '.js'));
const SC = globalThis.SC;
const OUT = path.join(ROOT, 'data');
fs.mkdirSync(OUT, { recursive: true });

const cell = v => {
  if (v === undefined || v === null) return '';
  if (Array.isArray(v)) v = v.join('; ');
  else if (typeof v === 'object') v = Object.entries(v).map(([k, x]) => k + '=' + x).join('; ');
  else if (typeof v === 'number') v = Math.round(v * 10000) / 10000;
  v = String(v);
  return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
};
const files = [];
function write(name, header, rows, note) {
  const txt = '﻿' + [header, ...rows].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(OUT, name), txt);
  files.push([name, rows.length, note]);
}
const B = SC.BIOMES, RN = i => SC.REALMS[i] ? SC.REALMS[i].key : i;
const rar = i => SC.RARITY[i] || '';
const elName = i => SC.ELEMENTS[i] ?? '';

// ---------- biomes (every condition and setting) ----------
const BAND = [0, 120, 280, 520, 800];
write('biomes.csv',
  ['index', 'key', 'name', 'subtitle', 'kind', 'parent_a', 'parent_b', 'tier', 'first_appears_tiles_from_centre', 'creature_level_there',
    'element', 'element_2', 'rare_element', 'rare_colour',
    'tree_style', 'special_feature', 'special_blocks_movement', 'special_glows',
    'water_amount', 'tree_amount', 'rock_amount', 'special_amount',
    'ambient_light_r', 'ambient_light_g', 'ambient_light_b',
    'ground_1', 'ground_2', 'ground_3', 'detail_1', 'detail_2', 'detail_3', 'path_colour', 'water_colour', 'deep_water_colour', 'leaf_colour', 'trunk_colour', 'rock_colour', 'special_colour', 'shore_colour',
    'mist_colour', 'mist_opacity', 'mist_scale', 'mist_drift_speed', 'music_track',
    'name_prefix_1', 'name_prefix_2', 'name_prefix_3', 'name_prefix_4', 'name_prefix_5', 'name_prefix_6', 'name_prefix_7', 'name_prefix_8',
    'creatures', 'npc_kinds', 'collectable_species'],
  B.map((b, i) => {
    const band = b.hybrid ? Math.max(1, b.tier - 1) : b.tier;
    const d = BAND[band], M = SC.MIST[i] || {};
    const mons = SC.monstersFor(i).map(id => SC.monDef(id).n);
    const kinds = SC.kindsFor(i).map(k => SC.NPCKINDS[k].n);
    const sp = (SC.SPECIES_BY_BIOME[i] || []).map(id => SC.ITEMS[id] ? SC.ITEMS[id].name : id);
    const P = b.pal;
    return [i, b.key, b.name, b.sub, b.hybrid ? 'between two core biomes' : 'core biome', b.hybrid ? RN(b.a) : '', b.hybrid ? RN(b.b) : '', b.tier, d, SC.levelAt(d, 0),
      elName(b.el), b.hybrid ? elName(b.el2) : '', b.rare || '', b.rareCol || '',
      b.tree, b.special, b.spSolid ? 'yes' : 'no', b.spGlow ? 'yes' : 'no',
      b.water, b.trees, b.rocks, b.sp,
      b.amb[0], b.amb[1], b.amb[2],
      P.g[0], P.g[1], P.g[2], P.det[0], P.det[1], P.det[2], P.path, P.water, P.deep, P.leaf, P.trunk, P.rock, P.sp, P.shore,
      M.c, M.a, M.s, M.v, SC.MUSIC[i],
      ...b.pre.slice(0, 8),
      mons, kinds, sp];
  }), 'Every biome setting: palette, terrain amounts, mist, music, spawns');

// ---------- items ----------
const items = Object.values(SC.ITEMS);
write('items.csv',
  ['id', 'name', 'category', 'icon', 'rarity', 'gold_value', 'slot', 'weapon_type', 'effects', 'element_effect_ids', 'magic_bonus', 'gem_adjective', 'biome_key', 'biome_name', 'latin_name', 'identify_skill', 'identify_level', 'stacks', 'readable', 'colour_1', 'colour_2', 'name_source', 'description'],
  items.map(it => {
    const gen = ['flora', 'fauna', 'mineral'].includes(it.cat);
    const bi = it.bi;
    const bn = it.cat === 'relic' ? SC.REALMS[bi] : (bi != null ? B[bi] : null);
    return [it.id, it.name, it.cat, it.icon, rar(it.rar), it.val, it.slot || '', it.wt || '', it.fx || '', Array.isArray(it.el) ? it.el.map(elName) : elName(it.el), it.mag || '', it.adj || '',
      bn ? bn.key : '', bn ? bn.name : '', it.latin || '', it.idSk || '', it.idLvl ?? '', it.stack ? 'yes' : 'no', it.read ? 'yes' : 'no',
      it.col ? it.col[0] : '', it.col ? it.col[1] : '', gen ? 'generated: biome prefix + species word' : 'fixed', it.desc || ''];
  }), 'All 685 base items, incl. relics, rare elements and the 561 collectable species');

write('species_words.csv', ['category', 'word', 'icon'],
  [['flora', 'Moss', 'moss'], ['flora', 'Fern', 'fern'], ['flora', 'Cap', 'mushroom'], ['flora', 'Bloom', 'flower'], ['flora', 'Root', 'root'], ['flora', 'Lichen', 'moss'], ['flora', 'Berry', 'berry'], ['flora', 'Thistle', 'herb'], ['flora', 'Reed', 'herb'], ['flora', 'Bulb', 'root'], ['flora', 'Vine', 'vine'], ['flora', 'Petal', 'flower'], ['flora', 'Sedge', 'herb'], ['flora', 'Clover', 'flower'], ['flora', 'Spore', 'mushroom'], ['flora', 'Bramble', 'berry'],
    ['fauna', 'Beetle', 'beetle'], ['fauna', 'Moth', 'wing'], ['fauna', 'Feather', 'feather'], ['fauna', 'Scale', 'scale'], ['fauna', 'Shell', 'shell'], ['fauna', 'Fang', 'fang'], ['fauna', 'Egg', 'egg'], ['fauna', 'Snail', 'shell'], ['fauna', 'Dragonfly', 'wing'], ['fauna', 'Spider', 'beetle'], ['fauna', 'Butterfly', 'wing'], ['fauna', 'Claw', 'fang'], ['fauna', 'Horn', 'horn'],
    ['mineral', 'Quartz', 'crystal'], ['mineral', 'Geode', 'geode'], ['mineral', 'Fossil', 'fossil'], ['mineral', 'Shard', 'crystal'], ['mineral', 'Pebble', 'stone'], ['mineral', 'Amber', 'amber'], ['mineral', 'Flint', 'stone'], ['mineral', 'Slate', 'stone'], ['mineral', 'Crystal', 'crystal'], ['mineral', 'Agate', 'geode']],
  'Words combined with biome prefixes to name species');

// ---------- equipment parts ----------
write('metals.csv', ['tier', 'name', 'short_name', 'colour', 'highlight', 'stat_multiplier', 'iridescent'],
  SC.METALS.map((m, i) => m && [i, m.n, m.short || '', m.col, m.hi, m.mul, m.iri ? 'yes' : '']).filter(Boolean), 'Metal tiers for ore, ingots, weapons, armour');
write('weapon_types.csv', ['key', 'name', 'attack', 'magic_cost', 'magic_damage'],
  Object.entries(SC.WEAPONS).map(([k, w]) => [k, w.n, w.atk, w.mc, w.mag]), 'Base weapon shapes');
write('armour_types.csv', ['slot', 'name', 'armour', 'magic_bonus', 'icon'],
  Object.entries(SC.ARMORS).map(([k, a]) => [k, a.n, a.arm, a.mp, a.ic]), 'Base armour pieces');
write('gems.csv', ['id', 'name', 'colour', 'effects', 'name_adjective_when_set'],
  SC.GEMS.map(g => [g[0], g[1], g[2], g[3], g[4]]), 'Gems and the adjective they give a weapon');
write('elements.csv', ['index', 'name', 'colour', 'potion_effect'],
  SC.ELEMENTS.map((e, i) => [i, e, SC.ELCOL[i], SC.ELFX[i]]), 'Alchemical elements');
write('rarities.csv', ['index', 'name', 'colour', 'value_multiplier'],
  SC.RARITY.map((r, i) => [i, r, SC.RARCOL[i], SC.RARMUL[i]]), 'Rarity names');
write('storage.csv', ['item_id', 'name', 'slots'],
  Object.entries(SC.STORE).map(([k, n]) => [k, SC.ITEMS[k] ? SC.ITEMS[k].name : k, n]), 'Placeable storage');

// ---------- creatures and NPCs ----------
write('creatures.csv', ['index', 'name', 'shape', 'colour_1', 'colour_2', 'health', 'attack', 'move_ms', 'home_biomes'],
  SC.MONSTERS.map((m, i) => [i, m.n, m.s, m.c[0], m.c[1], m.hp, m.atk, m.spd, (m.re || [m.r]).map(RN)]),
  'Creatures (base stats at level 1). Hybrid biomes also spawn a "<rare element> Elemental"');
write('npc_kinds.csv', ['index', 'name', 'type', 'shape', 'colour_1', 'colour_2', 'large', 'biomes', 'special'],
  SC.NPCKINDS.map((k, i) => [i, k.n, { hum: 'person', cre: 'creature', str: 'structure' }[k.t] || k.t, k.s || 'human', k.c[0], k.c[1], k.big ? 'yes' : '', k.re === 'all' ? 'all' : k.re.map(RN), k.wispper ? 'gives Wisppers' : '']),
  'NPC kinds met in encounters');
write('npc_descriptors.csv', ['index', 'adjective', 'traits', 'disposition_score'],
  SC.DESCRIPTORS.map((d, i) => [i, d.w, d.t, Math.round(d.t.reduce((s, t) => s + (SC.TRAITDISP[t] || 0), 0) * 100) / 100]),
  'The 100 adjectives in NPC names (e.g. "Tesvel the Mad")');
write('npc_traits.csv', ['trait', 'disposition_weight', 'meaning'],
  Object.entries(SC.TRAITDISP).map(([t, v]) => [t, v, v > 0 ? 'pushes toward hostile' : v < 0 ? 'pushes toward friendly' : 'neutral']),
  'How descriptor traits set friendly / neutral / hostile');
write('name_parts.csv', ['part', 'text'],
  [...SC.syl.map(s => ['syllable', s]), ...['a', 'i', 'r', 'ur', 'in', 'dis', 'ar', 'vi'].map(s => ['ending', s]), ...['ia', 'aria', 'ella', 'ium', 'opsis'].map(s => ['latin_genus_ending', s])],
  'Personal names are two syllables plus an optional ending');

// ---------- encounters ----------
write('encounter_responses.csv', ['index', 'key', 'label', 'base_chance', 'trait_modifiers', 'allowed_for', 'skill', 'skill_cost', 'on_success', 'on_failure', 'success_text', 'failure_text'],
  SC.RESPONSES.map((r, i) => [i, r.k, r.l, r.b, r.aff, r.f.split('').map(c => ({ h: 'people', c: 'creatures', s: 'structures' }[c] || c)), r.sk || '', r.cost || '', r.win, r.lose, (SC.OUTCOME[r.k] || [])[0], (SC.OUTCOME[r.k] || [])[1]]),
  'The 30 encounter choices and their outcome texts');
const scen = [];
for (const [t, list] of Object.entries(SC.SCEN)) list.forEach((s, i) => scen.push(['scene', { hum: 'people', cre: 'creatures', str: 'structures' }[t] || t, i, s]));
for (const [t, list] of Object.entries(SC.INTENT)) list.forEach((s, i) => scen.push(['intent', t, i, s]));
write('encounter_texts.csv', ['kind', 'group', 'index', 'text'], scen, 'Encounter openings and NPC intentions; {name}, {weapon}, {realm}, {plant} are filled in');

// ---------- skills ----------
write('skills.csv', ['index', 'key', 'name', 'icon', 'description'],
  SC.SKILLS.map((s, i) => [i, s.k, s.n, s.ic, s.d]), 'The six skills');
const dtxt = (d, L) => typeof d === 'function' ? d(L) : d;
write('abilities.csv', ['key', 'name', 'skill', 'unlock_level', 'active', 'magic_cost', 'cooldown', 'description_at_unlock'],
  SC.ABILITIES.map(a => [a.k, a.n, a.sk, a.lv, a.act ? 'yes' : 'passive', a.mp, a.cd, dtxt(a.d, a.lv)]), 'Abilities and spells unlocked by skill level');
write('spell_aspects.csv', ['key', 'name', 'magic_cost', 'element', 'description_at_wizardry_10'],
  SC.ASPECTS.map(a => [a.k, a.n, a.cost, a.el != null ? elName(a.el) : '', dtxt(a.d, 10)]), 'Aspects for custom spells');
write('actions.csv', ['key', 'name', 'hotkey', 'skill', 'unlock_level', 'magic_cost', 'description'],
  SC.ACTIONS.map(a => [a.k, a.n, a.key, a.sk || '', a.lv || '', a.mp || '', a.d]), 'Hotbar actions');
write('music.csv', ['use', 'track_file'],
  [['title screen', SC.MUSIC_TITLE], ['inside a tent', SC.MUSIC_TENT], ...B.map((b, i) => ['biome: ' + b.name, SC.MUSIC[i]])], 'Track per biome (files in audio/)');

// index
write('_index.csv', ['file', 'rows', 'contents'], files.map(f => [f[0], f[1], f[2]]));
console.log(files.map(f => f[0] + ' ' + f[1]).join('\n'));
