// BLURBOUND - game data and shared state

const GAME_W = 800;
const GAME_H = 600;

// ============================================================
// SKILLS - every creature has an attack; classes add flavor.
// fx: charge | calm | twice | stun | weaken | guard | leech
// ============================================================
const SKILLS = {
  strike:     { name: 'STRIKE',      color: '#dddddd', power: 1.0,  tip: 'attack' },
  joy:        { name: 'STRIKE',      color: '#fdcb6e', power: 1.1,  tip: 'attack!' },
  rockthrow:  { name: 'ROCK THROW',  color: '#b2bec3', power: 1.35, tip: 'big hit' },
  patience:   { name: 'PATIENCE',    color: '#a29bfe', fx: 'charge', tip: 'charge up' },
  peace:      { name: 'PEACE',       color: '#74b9ff', fx: 'calm',  tip: 'calm the enemy' },
  sugarrush:  { name: 'SUGAR RUSH',  color: '#ff9ff3', power: 0.65, fx: 'twice', tip: 'hits twice' },
  jolt:       { name: 'JOLT',        color: '#ffeaa7', power: 0.8,  fx: 'stun', tip: 'may stun' },
  zap:        { name: 'ZAP',         color: '#fdcb6e', power: 1.2,  tip: 'attack' },
  doubledash: { name: 'DOUBLE DASH', color: '#ff7675', power: 0.7,  fx: 'twice', tip: 'hits twice' },
  spook:      { name: 'SPOOK',       color: '#a29bfe', power: 0.7,  fx: 'weaken', tip: 'lowers attack' },
  shadowbite: { name: 'SHADOW BITE', color: '#6c5ce7', power: 1.25, tip: 'big bite' },
  harden:     { name: 'HARDEN',      color: '#b2bec3', fx: 'guard', tip: 'halve next hits' },
  boulder:    { name: 'BOULDER',     color: '#b2bec3', power: 1.35, tip: 'big hit' },
  leech:      { name: 'LEECH',       color: '#7dba5e', power: 0.8,  fx: 'leech', tip: 'steals HP' },
  bubble:     { name: 'BUBBLE',      color: '#74b9ff', power: 0.9,  fx: 'stun', tip: 'may stun' },
  voidpulse:  { name: 'VOID PULSE',  color: '#c77dff', power: 1.3,  fx: 'weaken', tip: 'dark blast' },
  emberspit:  { name: 'EMBER SPIT',  color: '#e17055', power: 1.1,  tip: 'attack' },
};

// ============================================================
// SPECIES
// Blurs (~20%): rare, hand-drawn art, Fruits-of-the-Spirit moves.
// Commons (~80%): biome critters with generated pixel sprites.
// rarity: common | uncommon | rare | legendary
// ============================================================
const SPECIES = {
  // ---- BLURS (drawn by Graham) ----
  kichu: {
    name: 'KICHU', cls: 'Spirit', rarity: 'rare', blur: true, art: 'kichu',
    color: '#00cec9', hp: 26, atk: 7, focusY: 0.30,
    skills: ['joy', 'rockthrow', 'patience'],
    desc: 'Starter Blur. Throws rocks with great joy.',
  },
  chu: {
    name: 'CHU', cls: 'Sweet', rarity: 'rare', blur: true, art: 'chu',
    color: '#ff9ff3', hp: 22, atk: 5, focusY: 0.35,
    skills: ['joy', 'sugarrush', 'peace'],
    desc: 'Sherbet Mouse Blur. Sweet, colorful, full of surprises.',
  },
  glider: {
    name: 'ELECTRIC GLIDER', cls: 'Spark', rarity: 'rare', blur: true, art: 'glider',
    color: '#fdcb6e', hp: 24, atk: 6, focusY: 0.30,
    skills: ['joy', 'zap', 'jolt'],
    desc: 'Crackles with electricity. The air sparks when it arrives.',
  },
  zip: {
    name: 'ZIP', cls: 'Swift', rarity: 'rare', blur: true, art: 'zip',
    color: '#ff7675', hp: 20, atk: 8, focusY: 0.35,
    skills: ['joy', 'doubledash', 'peace'],
    desc: 'Blink and you missed it. The fastest Blur there is.',
  },
  shadowmouse: {
    name: 'SHADOW MOUSE', cls: 'Shadow', rarity: 'rare', blur: true, art: 'shadowmouse',
    color: '#a29bfe', hp: 26, atk: 6, focusY: 0.40,
    skills: ['joy', 'shadowbite', 'spook'],
    desc: 'Lives in the dark, moves through shadows.',
  },
  clif: {
    name: 'CLIF', cls: 'Rock', rarity: 'rare', blur: true, art: 'clif',
    color: '#0984e3', hp: 30, atk: 7, focusY: 0.35,
    skills: ['joy', 'boulder', 'harden'],
    desc: 'Born from the cliffside. Hard as stone, steady as the earth.',
  },
  purple: {
    name: 'MASTER OF PURPLE', cls: 'Shadow', rarity: 'legendary', blur: true, art: 'purple',
    color: '#c77dff', hp: 38, atk: 9, focusY: 0.35, boss: true,
    skills: ['joy', 'voidpulse', 'peace'],
    desc: 'Mysterious and commanding. Something powerful hides inside.',
  },

  // ---- FOREST COMMONS (generated critters) ----
  pip:      { name: 'PIP',      cls: 'Sweet', rarity: 'common',   color: '#ff9ff3', hp: 14, atk: 4, skills: ['strike', 'sugarrush'], critter: { pal: ['#ffb3dd', '#e07aae', '#fff0f8'], seed: 11 } },
  leaflet:  { name: 'LEAFLET',  cls: 'Leaf',  rarity: 'common',   color: '#7dba5e', hp: 16, atk: 4, skills: ['strike', 'leech'],     critter: { pal: ['#8cc26f', '#5e9c50', '#d6f0c2'], seed: 23 } },
  pebblit:  { name: 'PEBBLIT',  cls: 'Rock',  rarity: 'common',   color: '#b2bec3', hp: 20, atk: 3, skills: ['strike', 'harden'],    critter: { pal: ['#aab1b7', '#7d848a', '#d5dadd'], seed: 37 } },
  dewdrop:  { name: 'DEWDROP',  cls: 'Water', rarity: 'common',   color: '#74b9ff', hp: 15, atk: 4, skills: ['strike', 'bubble'],    critter: { pal: ['#86c5ff', '#4a90d9', '#d6ecff'], seed: 53 } },
  buzzlet:  { name: 'BUZZLET',  cls: 'Spark', rarity: 'common',   color: '#ffeaa7', hp: 13, atk: 5, skills: ['strike', 'jolt'],      critter: { pal: ['#ffe27a', '#d9a82f', '#fff7d6'], seed: 71 } },
  mossling: { name: 'MOSSLING', cls: 'Leaf',  rarity: 'uncommon', color: '#55a06a', hp: 19, atk: 5, skills: ['strike', 'leech', 'harden'], critter: { pal: ['#67a577', '#3f7a4e', '#b8e0c3'], seed: 89 } },

  // ---- DUNGEON COMMONS ----
  boneling:  { name: 'BONELING',  cls: 'Shadow', rarity: 'common',   color: '#e8e4d8', hp: 18, atk: 5, skills: ['strike', 'spook'],      critter: { pal: ['#e8e4d8', '#a8a294', '#ffffff'], seed: 101 } },
  gloomling: { name: 'GLOOMLING', cls: 'Shadow', rarity: 'common',   color: '#9b8fc4', hp: 16, atk: 5, skills: ['strike', 'shadowbite'], critter: { pal: ['#8d7fb8', '#5d5288', '#c4bae0'], seed: 113 } },
  batling:   { name: 'BATLING',   cls: 'Swift',  rarity: 'common',   color: '#b78fb4', hp: 14, atk: 6, skills: ['strike', 'doubledash'], critter: { pal: ['#a87ca5', '#6f4c6d', '#d8bcd6'], seed: 131 } },
  emberling: { name: 'EMBERLING', cls: 'Ember',  rarity: 'uncommon', color: '#e17055', hp: 17, atk: 6, skills: ['strike', 'emberspit', 'jolt'], critter: { pal: ['#ef8a64', '#bb4f2e', '#ffd2a8'], seed: 149 } },

  // ---- DESERT COMMONS (higher level) ----
  dustnip:   { name: 'DUSTNIP',   cls: 'Swift', rarity: 'common',   color: '#e0c285', hp: 22, atk: 8,  skills: ['strike', 'doubledash'],       critter: { pal: ['#e6c98f', '#c2a063', '#f3dcab'], seed: 211 } },
  scarabling:{ name: 'SCARABLING',cls: 'Rock',  rarity: 'common',   color: '#7d8a4a', hp: 30, atk: 7,  skills: ['strike', 'harden'],           critter: { pal: ['#8a9a52', '#5e6a35', '#c0cf86'], seed: 223 } },
  pricklet:  { name: 'PRICKLET',  cls: 'Leaf',  rarity: 'common',   color: '#5fae4e', hp: 26, atk: 8,  skills: ['strike', 'leech'],            critter: { pal: ['#5fae4e', '#3f7a3a', '#a8e08a'], seed: 241 } },
  flarewing: { name: 'FLAREWING', cls: 'Ember', rarity: 'uncommon', color: '#e8842c', hp: 28, atk: 10, skills: ['strike', 'emberspit', 'jolt'],critter: { pal: ['#f0954a', '#c25a22', '#ffd09a'], seed: 263 } },
  miragepup: { name: 'MIRAGEPUP', cls: 'Spirit',rarity: 'uncommon', color: '#9ad0e0', hp: 26, atk: 9,  skills: ['strike', 'spook', 'peace'],   critter: { pal: ['#bfe6f0', '#7ab4c8', '#e6f7fc'], seed: 281 } },

  // ---- DUNGEON BAD GUYS (demon-lite, tougher than commons) ----
  impling: {
    name: 'IMPLING', cls: 'Shadow', rarity: 'uncommon', color: '#c97ba4',
    hp: 24, atk: 9, skills: ['strike', 'shadowbite', 'spook'],
    critter: { pal: ['#8d4a6e', '#5e2c48', '#c97ba4'], seed: 307, deco: { horns: true, glowEyes: '#ff5050' } },
    desc: 'A mischievous little dungeon demon. Mostly trouble.',
  },
  hornling: {
    name: 'HORNLING', cls: 'Ember', rarity: 'uncommon', color: '#e0705a',
    hp: 26, atk: 10, skills: ['strike', 'emberspit', 'jolt'],
    critter: { pal: ['#a83a2a', '#6e2018', '#e0705a'], seed: 331, deco: { horns: true, glowEyes: '#ffd040' } },
    desc: 'Small horns, big temper. Hates being woken up.',
  },
  gargoylit: {
    name: 'GARGOYLIT', cls: 'Rock', rarity: 'uncommon', color: '#c0c5ca',
    hp: 30, atk: 9, skills: ['strike', 'boulder', 'harden'],
    critter: { pal: ['#8a8f95', '#5d6166', '#c0c5ca'], seed: 353, deco: { horns: true, wings: true, glowEyes: '#ff8040' } },
    desc: 'A stone watcher that woke up grumpy.',
  },

  // ---- DESERT RARE BLUR (drawn by Graham) ----
  bichu: {
    name: 'BICHU', cls: 'Spirit', rarity: 'rare', blur: true, art: 'bichu',
    color: '#9ad0e0', hp: 34, atk: 10, focusY: 0.40,
    skills: ['joy', 'voidpulse', 'peace'],
    desc: 'A mysterious Blur with an otherworldly glow. Found only in the desert.',
  },
};

const FOREST_COMMONS = ['pip', 'leaflet', 'pebblit', 'dewdrop', 'buzzlet', 'mossling'];
const DUNGEON_COMMONS = ['boneling', 'gloomling', 'batling', 'emberling'];
const DESERT_COMMONS = ['dustnip', 'scarabling', 'pricklet', 'flarewing', 'miragepup'];

// Per-class baseline SPD/DEF (ATK comes from the creature's own atk stat).
// Used for the richer battle cards and for hero/shield math.
const CLASS_STATS = {
  Swift:  { spd: 95, def: 60 }, Spark: { spd: 80, def: 66 }, Ember: { spd: 70, def: 70 },
  Water:  { spd: 64, def: 76 }, Leaf:  { spd: 58, def: 80 }, Rock:  { spd: 44, def: 94 },
  Shadow: { spd: 78, def: 68 }, Spirit:{ spd: 72, def: 74 }, Sweet: { spd: 70, def: 64 },
};
function statBlock(c) {
  const s = SPECIES[c.id];
  const base = CLASS_STATS[s.cls] || { spd: 70, def: 70 };
  const f = c.fusion || 0;
  const fusionMult = 1 + f * 0.06; // smaller for def/spd
  return {
    atk: atkFor(c),
    def: Math.round((base.def + c.lvl + (c.bonusDef || 0) * 6) * fusionMult),
    spd: Math.round((base.spd + Math.floor(c.lvl / 2)) * (1 + f * 0.04)),
  };
}

// ============================================================
// TYPE CHART - every class is strong and weak against others
// ============================================================
const TYPE_BEATS = {
  Water:  ['Ember', 'Rock'],
  Ember:  ['Leaf', 'Sweet'],
  Leaf:   ['Water', 'Rock'],
  Rock:   ['Spark', 'Swift'],
  Spark:  ['Water', 'Swift'],
  Shadow: ['Spirit', 'Sweet'],
  Spirit: ['Shadow'],
  Sweet:  ['Spirit'],
  Swift:  ['Shadow'],
};
function typeEff(attCls, defCls) {
  if ((TYPE_BEATS[attCls] || []).includes(defCls)) return 1.5;
  if ((TYPE_BEATS[defCls] || []).includes(attCls)) return 0.67;
  return 1;
}
function weakAgainst(cls) {
  return Object.keys(TYPE_BEATS).filter(k => TYPE_BEATS[k].includes(cls));
}

// ============================================================
// HEROES - the main characters (stats from the Character Guide).
// Each has a once-per-battle ASSIST, and their DEF shields the team.
// ============================================================
const HEROES = {
  graham:  { name: 'GRAHAM', art: 'graham', color: '#ffd700', spd: 90, atk: 90, def: 90,
             assist: 'inspire', focusY: 0.16, passive: '+15% XP for your team',
             desc: 'The Creator. This is his world.' },
  foxtrot: { name: 'FOXTROT', art: 'foxtrot', color: '#55efc4', spd: 96, atk: 75, def: 68,
             assist: 'dance', focusY: 0.22, passive: 'kinder Blurs - easier to befriend',
             desc: 'Moves like a dance, hits like a surprise.' },
  foxpool: { name: 'FOXPOOL', art: 'foxpool', color: '#ff6b6b', spd: 88, atk: 82, def: 70,
             assist: 'slash', focusY: 0.20, passive: 'your creatures hit +15% harder',
             desc: 'Red and black, totally unstoppable.' },
  joey:    { name: 'FORMAL JOEY', art: 'joey', color: '#7ec8e3', spd: 72, atk: 78, def: 91,
             assist: 'tactics', focusY: 0.20, passive: 'bigger damage shield (+1)',
             desc: 'Calculated, tactical, always one step ahead.' },
  roo:     { name: 'DEADPOOL ROO', art: 'roo', color: '#e84393', spd: 65, atk: 94, def: 80,
             assist: 'pouch', focusY: 0.20, passive: 'chance for double-damage crits',
             desc: 'A pouch full of surprises. Hits twice as hard.' },
};
// Hero passive accessors (apply while you're playing as that hero)
function heroXpMult()      { return G.hero === 'graham'  ? 1.15 : 1; }
function heroCatchBonus()  { return G.hero === 'foxtrot' ? 0.15 : 0; }
function heroDmgMult()     { return G.hero === 'foxpool' ? 1.15 : 1; }
function heroCritChance()  { return G.hero === 'roo'     ? 0.22 : 0; }
const ASSISTS = {
  inspire: { name: 'INSPIRE',   color: '#ffd700', tip: '+3 team ATK' },
  dance:   { name: 'FOX TROT',  color: '#55efc4', tip: 'dodge x2' },
  slash:   { name: 'DUAL SLASH', color: '#ff6b6b', tip: 'hero hits!' },
  tactics: { name: 'TACTICS',   color: '#7ec8e3', tip: 'enemy ATK -3' },
  pouch:   { name: 'POUCH DIG', color: '#e84393', tip: 'random item' },
};
function heroDefShield() {
  return Math.floor(HEROES[G.hero].def / 40) + (G.hero === 'joey' ? 1 : 0);
}

// ============================================================
// QUESTS - given by NPCs, rewards unlock heroes + items
// ============================================================
const QUESTS = {
  // FOREST biome — its one hero is FOXPOOL
  berryrun: {
    name: 'BERRY RUN', giver: 'ELDER ROWAN', counter: 'berries', need: 6,
    desc: 'Pick 6 berries from the bushes around the forest.',
    rewardText: 'FOXPOOL joins your heroes! +2 BIG BERRY',
    reward: { hero: 'foxpool', items: { bigberry: 2 } },
  },
  farmpests: {
    name: 'FARM PESTS', giver: 'FARMER MAE', counter: 'commonsBeaten', need: 4,
    desc: 'Drive off 4 wild critters (win battles against commons).',
    rewardText: '+2 JOY CANDY, +1 IRON BARK',
    reward: { items: { joycandy: 2, ironbark: 1 } },
  },
  lightbelow: {
    name: 'LIGHT BELOW', giver: 'SISTER LILY', counter: 'purpleBeaten', need: 1,
    desc: 'Face the Master of Purple beneath the ruins.',
    rewardText: '+2 STONE CHARM, +1 BLOSSOM HONEY',
    reward: { items: { charm: 2, honey: 1 } },
  },
  // DESERT biome — its one hero is FORMAL JOEY
  desertheat: {
    name: 'DESERT TRIALS', giver: 'NOMAD KAI', counter: 'desertBeaten', need: 5,
    desc: 'Prove yourself: win 5 battles out in the Sunbaked Desert.',
    rewardText: 'FORMAL JOEY joins your heroes! +2 BIG BERRY',
    reward: { hero: 'joey', items: { bigberry: 2 } },
  },
};

// Call after counters change. Completes accepted quests, applies rewards,
// returns banner lines for whatever scene wants to show them.
function checkQuests() {
  const banners = [];
  Object.keys(QUESTS).forEach(id => {
    const st = G.quests[id];
    if (!st || !st.accepted || st.done) return;
    const q = QUESTS[id];
    if ((G.counters[q.counter] || 0) - (st.startAt || 0) >= q.need) {
      st.done = true;
      if (q.reward.hero && !G.heroes.includes(q.reward.hero)) G.heroes.push(q.reward.hero);
      Object.keys(q.reward.items || {}).forEach(it => {
        G.inv[it] = (G.inv[it] || 0) + q.reward.items[it];
      });
      banners.push('QUEST COMPLETE: ' + q.name + ' - ' + q.rewardText);
    }
  });
  if (banners.length) saveGame();
  return banners;
}
function questProgress(id) {
  const st = G.quests[id];
  if (!st || !st.accepted) return 0;
  return Math.min(QUESTS[id].need, (G.counters[QUESTS[id].counter] || 0) - (st.startAt || 0));
}

const RARITY_COLOR = {
  common: 0x9aa0a6, uncommon: 0x55efc4, rare: 0x74b9ff, legendary: 0xf0c040, epic: 0xff9ff3,
};
const RARITY_LABEL = {
  common: 'COMMON', uncommon: 'UNCOMMON', rare: 'RARE BLUR', legendary: 'LEGENDARY BLUR', epic: 'EPIC',
};

// ============================================================
// ITEMS
// ============================================================
const ITEMS = {
  berry:    { name: 'BERRY',         color: '#ff7675', cat: 'HEALING', fx: 'heal', amount: 15, tip: 'heals 15 HP' },
  bigberry: { name: 'BIG BERRY',     color: '#e84393', cat: 'HEALING', fx: 'heal', amount: 40, tip: 'heals 40 HP' },
  honey:    { name: 'BLOSSOM HONEY', color: '#fdcb6e', cat: 'HEALING', fx: 'fullheal', tip: 'fully heals one' },
  bread:    { name: 'SPIRIT BREAD',  color: '#ffeaa7', cat: 'HEALING', fx: 'revive', tip: 'revives a fainted friend' },
  charm:    { name: 'STONE CHARM',   color: '#a29bfe', cat: 'BOOSTS',  fx: 'charm', amount: 2, tip: '+2 attack forever' },
  ironbark: { name: 'IRON BARK',     color: '#b2bec3', cat: 'BOOSTS',  fx: 'defcharm', amount: 1, tip: 'takes 1 less damage forever' },
  joycandy: { name: 'JOY CANDY',     color: '#ffd700', cat: 'TREATS',  fx: 'xp', amount: 25, tip: 'feeds 25 XP' },
  // Farm catalysts — rare, used at Tiller's for big upgrades / ascension
  starseed: { name: 'STAR SEED',     color: '#c77dff', cat: 'ASCENSION', fx: 'ascend', amount: 1, tip: 'rare catalyst — ascend at the farm' },
  heartroot:{ name: 'HEART ROOT',    color: '#74b9ff', cat: 'ASCENSION', fx: 'ascend', amount: 1, tip: 'rare catalyst — ascend at the farm' },
};

// ============================================================
// Creature instances (a creature = species + level + xp + hp)
// ============================================================
function maxHpFor(id, lvl, fusionOrCreature) {
  let f = 0;
  if (typeof fusionOrCreature === 'object' && fusionOrCreature) {
    f = fusionOrCreature.fusion || 0;
  } else if (typeof fusionOrCreature === 'number') {
    f = fusionOrCreature;
  }
  // also support being called as maxHpFor(creature)
  if (typeof id === 'object' && id) {
    const c = id;
    return Math.round((SPECIES[c.id].hp + c.lvl * 3) * (1 + (c.fusion || 0) * 0.07));
  }
  return Math.round((SPECIES[id].hp + lvl * 3) * (1 + f * 0.07));
}
function atkFor(c) {
  const base = SPECIES[c.id].atk + c.lvl * 1.1 + (c.bonusAtk || 0);
  const f = c.fusion || 0;
  return Math.round(base * (1 + f * 0.08));  // each fusion gives ~8% more attack power
}
function xpNeeded(lvl) { return lvl * 20; }

function makeCreature(id, lvl) {
  return { id, lvl, xp: 0, hp: maxHpFor(id, lvl), bonusAtk: 0, bonusDef: 0, fusion: 0 };
}

// returns true if it leveled up
function gainXp(c, amt) {
  c.xp += amt;
  let leveled = false;
  while (c.xp >= xpNeeded(c.lvl)) {
    c.xp -= xpNeeded(c.lvl);
    c.lvl++;
    leveled = true;
    c.hp = Math.min(maxHpFor(c), c.hp + 6);
  }
  return leveled;
}

// Which texture a creature uses when walking around the overworld
function walkerKey(id) {
  return SPECIES[id].blur ? 'spr-' + id : 'cri-' + id;
}

// ============================================================
// FARM (Tiller's Training Ranch)
// Drop off creatures (free party slots), pay berries + treats to
// slowly improve them. Use rare catalysts for big jumps toward
// legendary / epic status. Designed to feel deliberate, not fast.
// ============================================================

const FARM_COST = {
  basic: 4,          // berries for small xp
  power: 9,          // berries + joycandy for +atk
  fortify: 8,        // berries for +def
  ascend: 25,        // berries on top of 1 catalyst
};

function getEffectiveRarity(c) {
  return c.rarity || SPECIES[c.id].rarity || 'common';
}

function boardCreature(idx) {
  if (idx < 0 || idx >= G.team.length) return false;
  if ((G.farmBoarded || []).length >= 4) return false; // small stable
  const c = G.team.splice(idx, 1)[0];
  G.farmBoarded = G.farmBoarded || [];
  G.farmBoarded.push(c);
  c.farmUses = c.farmUses || 0;
  saveGame();
  return true;
}

function pickupCreature(farmIdx) {
  G.farmBoarded = G.farmBoarded || [];
  if (farmIdx < 0 || farmIdx >= G.farmBoarded.length) return false;
  if (G.team.length >= TEAM_MAX) return false;
  const c = G.farmBoarded.splice(farmIdx, 1)[0];
  G.team.push(c);
  saveGame();
  return true;
}

// Slow, paid training. Returns a message string.
function farmTrain(c, program) {
  if (!c) return 'No creature.';
  G.farmBoarded = G.farmBoarded || [];
  const isBoarded = G.farmBoarded.includes(c) || G.team.includes(c);
  if (!isBoarded) return 'Creature must be in party or boarded.';

  const cost = FARM_COST[program] || 5;
  if ((G.inv.berry || 0) < cost) return 'Not enough berries.';

  let msg = '';
  c.farmUses = (c.farmUses || 0) + 1;

  if (program === 'basic') {
    G.inv.berry -= cost;
    const amt = 7 + Math.floor(Math.random() * 5);
    const leveled = gainXp(c, amt);
    msg = `Trained basics. +${amt} XP` + (leveled ? ' — LEVEL UP!' : '') + '.';
  } else if (program === 'power') {
    if ((G.inv.joycandy || 0) < 1) return 'Power drills need 1 Joy Candy too.';
    G.inv.berry -= cost;
    G.inv.joycandy -= 1;
    c.bonusAtk = (c.bonusAtk || 0) + 1;
    msg = `${SPECIES[c.id].name} got stronger! +1 ATK (permanent).`;
  } else if (program === 'fortify') {
    if ((c.bonusDef || 0) >= 5) return 'Already heavily fortified at the farm.';
    G.inv.berry -= cost;
    c.bonusDef = (c.bonusDef || 0) + 1;
    msg = `${SPECIES[c.id].name} toughened up! +1 DEF (permanent).`;
  } else {
    G.inv.berry -= 2;
    const amt = 4;
    gainXp(c, amt);
    msg = 'Light care. Small XP gain.';
  }
  saveGame();
  return msg;
}

// Use a rare catalyst at the farm for big improvement + possible rarity bump to legendary/epic.
function farmAscend(c, catalystId) {
  if (!c || !catalystId) return 'Nothing to ascend.';
  const cat = ITEMS[catalystId];
  if (!cat || cat.fx !== 'ascend') return 'Not a valid catalyst.';
  if ((G.inv[catalystId] || 0) < 1) return 'Missing the rare catalyst.';
  if ((G.inv.berry || 0) < FARM_COST.ascend) return 'Ascension costs ' + FARM_COST.ascend + ' berries.';

  const s = SPECIES[c.id];
  const oldR = getEffectiveRarity(c);

  G.inv[catalystId]--;
  G.inv.berry -= FARM_COST.ascend;

  // Big permanent boost
  const atkGain = 2 + Math.floor(Math.random() * 2);
  const defGain = 1;
  c.bonusAtk = (c.bonusAtk || 0) + atkGain;
  c.bonusDef = (c.bonusDef || 0) + defGain;

  // Rarity / tier elevation (slow path to legendary/epic)
  let newR = oldR;
  const order = ['common', 'uncommon', 'rare', 'legendary', 'epic'];
  const idx = order.indexOf(oldR);
  if (idx >= 0 && idx < order.length - 1) {
    // Require some investment: higher lvl or previous farmUses or already a blur
    const invested = (c.lvl >= 8) || (c.farmUses || 0) >= 3 || s.blur;
    if (invested) {
      newR = order[idx + 1];
      c.rarity = newR;
    }
  }

  const name = s.name;
  let msg = `${name} underwent ascension! +${atkGain} ATK, +${defGain} DEF.`;
  if (newR !== oldR) {
    msg += ` Now ${RARITY_LABEL[newR] || newR.toUpperCase()}!`;
  }
  saveGame();
  return msg;
}

// ============================================================
// FUSION / COMBINE — "two or more of the same blur combine into a more powerful version"
// Can be repeated multiple times (fusion level 0 → 1 → 2 → 3+).
// Fits at the Farm. For unique Blurs, use expensive "Create Echo" to get a fusable copy.
// Each fusion consumes duplicates and permanently powers up one.
// ============================================================

FARM_COST.fuse = 18;      // base berries per fusion action (scales with target fusion)
FARM_COST.echo = 30;      // berries to create an echo of a blur
FARM_COST.echoCatalyst = 1;

function getFusionDisplay(c) {
  const f = c.fusion || 0;
  if (f <= 0) return '';
  return ' [FUSED+' + f + ']';
}

function countBySpecies(list) {
  const counts = {};
  (list || []).forEach(c => {
    counts[c.id] = (counts[c.id] || 0) + 1;
  });
  return counts;
}

// Find species that have at least 2 copies across team + boarded
function getFusableSpecies() {
  const all = [...(G.team || []), ...(G.farmBoarded || [])];
  const counts = countBySpecies(all);
  return Object.keys(counts).filter(id => counts[id] >= 2);
}

// Perform the combine: consumes (count-1) copies of the species, powers the strongest one.
// Returns { success: bool, msg: string, primary: creature }
function performFusion(speciesId, howManyToConsume = 1) {
  const allCreatures = [...(G.team || []), ...(G.farmBoarded || [])];
  const same = allCreatures.filter(c => c.id === speciesId).sort((a, b) => b.lvl - a.lvl || (b.fusion||0) - (a.fusion||0));

  if (same.length < 2) return { success: false, msg: 'Need at least two of the same Blur.' };

  const primary = same[0];
  const toSacrifice = Math.min(howManyToConsume, same.length - 1);

  const costBerries = Math.round(FARM_COST.fuse * (1 + (primary.fusion || 0) * 0.6));
  if ((G.inv.berry || 0) < costBerries) return { success: false, msg: 'Need ' + costBerries + ' berries to fuse.' };

  G.inv.berry -= costBerries;

  // Remove the sacrifices from wherever they live
  let removed = 0;
  for (let i = 1; i < same.length && removed < toSacrifice; i++) {
    const victim = same[i];
    let idx = G.team.indexOf(victim);
    if (idx !== -1) {
      G.team.splice(idx, 1);
    } else {
      idx = (G.farmBoarded || []).indexOf(victim);
      if (idx !== -1) (G.farmBoarded || []).splice(idx, 1);
    }
    removed++;
  }

  // Power up the primary
  const oldFusion = primary.fusion || 0;
  const oldLvl = primary.lvl;

  // Level injection from the sacrificed ones
  let lvlGain = 0;
  for (let i = 1; i <= removed; i++) {
    const v = same[i];
    lvlGain += Math.max(1, Math.floor((v.lvl || 1) * 0.55));
  }
  primary.lvl = Math.min(50, primary.lvl + lvlGain); // soft cap

  // Big permanent bonuses that stack with multiple fusions
  const fusionBonus = 1 + oldFusion; // gets better each time you fuse this line
  primary.bonusAtk = (primary.bonusAtk || 0) + (2 + Math.floor(fusionBonus));
  primary.bonusDef = (primary.bonusDef || 0) + (1 + Math.floor(fusionBonus * 0.7));

  primary.fusion = oldFusion + 1;

  // Heal and scale HP to new reality
  primary.hp = maxHpFor(primary);

  const name = SPECIES[speciesId].name;
  const msg = `${name} fused! +${removed} bodies absorbed → FUSED+${primary.fusion}. Level +${primary.lvl - oldLvl}, big permanent stats.`;

  saveGame();
  return { success: true, msg, primary };
}

// Create a fusable "echo" of a blur (mainly for the rare unique ones).
// Echo is a real creature you can train/fuse, but expensive.
function createFarmEcho(speciesId) {
  const s = SPECIES[speciesId];
  if (!s) return { success: false, msg: 'Unknown species.' };

  const needCatalyst = s.blur; // only force catalyst for true Blurs
  let hasCat = false;
  let usedCat = null;
  if (needCatalyst) {
    if (G.inv.starseed > 0) { usedCat = 'starseed'; hasCat = true; }
    else if (G.inv.heartroot > 0) { usedCat = 'heartroot'; hasCat = true; }
    if (!hasCat) return { success: false, msg: 'Creating an echo of a Blur requires a Star Seed or Heart Root.' };
  }

  const berryCost = FARM_COST.echo + (s.blur ? 15 : 0);
  if ((G.inv.berry || 0) < berryCost) return { success: false, msg: 'Need ' + berryCost + ' berries.' };

  G.inv.berry -= berryCost;
  if (usedCat) G.inv[usedCat]--;

  // Create a fresh low-level echo (intentionally weaker start so fusion feels earned)
  const echoLvl = Math.max(2, Math.floor((s.blur ? 5 : 3) + Math.random() * 3));
  const echo = makeCreature(speciesId, echoLvl);
  echo.hp = Math.floor(echo.hp * 0.7); // echoes start a bit battered
  echo.isEcho = true; // flavor flag (can still be used, just cosmetic for now)

  G.farmBoarded = G.farmBoarded || [];
  G.farmBoarded.push(echo);

  const msg = `Created a ${s.name} echo (Lv${echoLvl}). ${needCatalyst ? 'Used 1 catalyst. ' : ''}You can now fuse it with the original.`;
  saveGame();
  return { success: true, msg, echo };
}

// ============================================================
// Wild Blur spawn points (the rare 20%) - forest world
// ============================================================
const FOREST_SPAWNS = [
  { id: 'chu',         x: 700,  y: 600,  lvl: 4 },
  { id: 'glider',      x: 2650, y: 650,  lvl: 6 },  // flower meadow
  { id: 'zip',         x: 2900, y: 1200, lvl: 7 },
  { id: 'shadowmouse', x: 2520, y: 2180, lvl: 7 },  // lurks by the ruins
  { id: 'clif',        x: 1900, y: 1100, lvl: 6 },
];
// Master of Purple now rules the dungeon under the ruins.

// ============================================================
// Persistent game state
// ============================================================
const G = {
  metKichu: false,
  team: [],          // creature instances (max 6); team[0] is the leader
  inv: {},           // itemId -> count
  befriended: {},    // blur id -> true (unique blurs leave the wild)
  defeatedThisVisit: {},
  flags: {},         // one-off world events
  hero: 'graham',    // the main character you play as
  heroes: ['graham', 'foxtrot'],  // unlocked heroes (others come from quests)
  counters: {},      // quest counters (berries, commonsBeaten, purpleBeaten)
  quests: {},        // questId -> { accepted, startAt, done }
  farmBoarded: [],   // creatures currently boarded at Tiller's Farm for training
};
const TEAM_MAX = 6;

G.slot = 1;
const SLOT_COUNT = 3;
const slotKey = s => 'blurbound-slot-' + s;

function saveGame() {
  try {
    localStorage.setItem(slotKey(G.slot), JSON.stringify({
      metKichu: G.metKichu, team: G.team, inv: G.inv,
      befriended: G.befriended, flags: G.flags,
      hero: G.hero, heroes: G.heroes, counters: G.counters, quests: G.quests,
      farmBoarded: G.farmBoarded || [],
      savedAt: Date.now(),
    }));
  } catch (e) { /* private mode etc - play without saving */ }
}

function slotInfo(s) {
  try {
    const raw = localStorage.getItem(slotKey(s));
    if (!raw) return null;
    const d = JSON.parse(raw);
    const team = (d.team || []).map(m => typeof m === 'string' ? { id: m, lvl: 5 } : m);
    return { team, savedAt: d.savedAt || 0 };
  } catch (e) { return null; }
}

function loadSlot(s) {
  G.slot = s;
  G.defeatedThisVisit = {};
  try {
    const raw = localStorage.getItem(slotKey(s));
    const d = raw ? JSON.parse(raw) : {};
    G.metKichu = !!d.metKichu;
    G.befriended = d.befriended || {};
    G.flags = d.flags || {};
    G.inv = d.inv || { berry: 3 };
    G.hero = (d.hero && HEROES[d.hero]) ? d.hero : 'graham';
    G.heroes = d.heroes && d.heroes.length ? d.heroes : ['graham', 'foxtrot'];
    G.counters = d.counters || {};
    G.quests = d.quests || {};
    G.farmBoarded = (d.farmBoarded || []).map(m => typeof m === 'string' ? makeCreature(m, 5) : m);
    // migrate old saves where team was a list of ids
    if (d.team && d.team.length && typeof d.team[0] === 'string') {
      G.team = d.team.map(id => {
        const c = makeCreature(id, 5);
        if (d.hp && d.hp[id] != null) c.hp = Math.max(0, Math.min(c.hp, d.hp[id] + 12));
        return c;
      });
      G.inv = { berry: 3, bigberry: 1 };
    } else {
      G.team = d.team || [];
    }
  } catch (e) { newGame(s); }
}

function clearSlot(s) {
  try { localStorage.removeItem(slotKey(s)); } catch (e) {}
}

function newGame(s) {
  G.slot = s || G.slot;
  G.metKichu = false;
  G.team = [];
  G.inv = { berry: 3 };
  G.befriended = {};
  G.defeatedThisVisit = {};
  G.flags = {};
  G.hero = 'graham';
  G.heroes = ['graham', 'foxtrot'];
  G.counters = {};
  G.quests = {};
  G.farmBoarded = [];
  saveGame();
}

function migrateOldSave() {
  try {
    const old = localStorage.getItem('blurbound-save');
    if (old && !localStorage.getItem(slotKey(1))) {
      const d = JSON.parse(old);
      d.savedAt = d.savedAt || Date.now();
      localStorage.setItem(slotKey(1), JSON.stringify(d));
    }
    if (old) localStorage.removeItem('blurbound-save');
  } catch (e) {}
}

function addToTeam(creature) {
  if (G.team.length >= TEAM_MAX) return false;
  G.team.push(creature);
  if (SPECIES[creature.id].blur) G.befriended[creature.id] = true;
  saveGame();
  return true;
}

function healTeam() {
  G.team.forEach(c => { c.hp = maxHpFor(c); });
  saveGame();
}

function firstAlive() {
  return G.team.find(c => c.hp > 0) || null;
}

function addItem(id, count) {
  G.inv[id] = (G.inv[id] || 0) + (count || 1);
  saveGame();
}

// ============================================================
// Texture helpers
// ============================================================

// Round pixelated token from a portrait (UI chips)
function makeCircleTexture(scene, srcKey, outKey, size, focusY, ringCss) {
  if (scene.textures.exists(outKey)) return;
  const src = scene.textures.get(srcKey).getSourceImage();
  const s = Math.min(src.width, src.height);
  const sx = (src.width - s) / 2;
  const sy = Math.max(0, Math.min(src.height - s, src.height * focusY - s / 2));
  const N = 22;
  const small = document.createElement('canvas');
  small.width = N; small.height = N;
  small.getContext('2d').drawImage(src, sx, sy, s, s, 0, 0, N, N);
  const tex = scene.textures.createCanvas(outKey, size, size);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(small, 0, 0, N, N, 0, 0, size, size);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = ringCss;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 3, 0, Math.PI * 2);
  ctx.stroke();
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Cut-out pixelated walking sprite from a drawing (the Blurs + Graham)
function makeWalkerSprite(scene, srcKey, outKey, pixH, opts) {
  if (scene.textures.exists(outKey)) return;
  opts = opts || {};
  const src = scene.textures.get(srcKey).getSourceImage();
  const pw = Math.max(12, Math.round(pixH * src.width / src.height));
  const ph = pixH;
  const cv = document.createElement('canvas');
  cv.width = pw; cv.height = ph;
  const c2 = cv.getContext('2d');
  c2.drawImage(src, 0, 0, pw, ph);
  const img = c2.getImageData(0, 0, pw, ph), d = img.data;

  let br = 0, bg = 0, bb = 0, n = 0;
  const addB = (x, y) => { const i = (y * pw + x) * 4; br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n++; };
  for (let x = 0; x < pw; x++) { addB(x, 0); addB(x, ph - 1); }
  for (let y = 0; y < ph; y++) { addB(0, y); addB(pw - 1, y); }
  br /= n; bg /= n; bb /= n;
  const distBg = p => {
    const i = p * 4;
    return Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb);
  };

  const T = opts.tol || 115;
  const isBg = new Uint8Array(pw * ph);
  const visited = new Uint8Array(pw * ph);
  const stack = [];
  for (let x = 0; x < pw; x++) stack.push(x, x + (ph - 1) * pw);
  for (let y = 0; y < ph; y++) stack.push(y * pw, y * pw + pw - 1);
  while (stack.length) {
    const p = stack.pop();
    if (visited[p]) continue;
    visited[p] = 1;
    if (distBg(p) >= T) continue;
    isBg[p] = 1;
    const x = p % pw, y = (p / pw) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < pw - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - pw);
    if (y < ph - 1) stack.push(p + pw);
  }
  if (opts.chromaAll) {
    for (let p = 0; p < pw * ph; p++) {
      const i = p * 4;
      const mx = Math.max(d[i], d[i + 1], d[i + 2]);
      const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      if (mn > 175 && mx - mn < 50) isBg[p] = 1;
    }
  }

  const comp = new Int32Array(pw * ph).fill(-1);
  const comps = [];
  for (let p0 = 0; p0 < pw * ph; p0++) {
    if (isBg[p0] || comp[p0] >= 0) continue;
    const cells = [];
    const st = [p0];
    comp[p0] = comps.length;
    while (st.length) {
      const q = st.pop();
      cells.push(q);
      const qx = q % pw, qy = (q / pw) | 0;
      const tryN = np => { if (!isBg[np] && comp[np] < 0) { comp[np] = comps.length; st.push(np); } };
      if (qx > 0) tryN(q - 1);
      if (qx < pw - 1) tryN(q + 1);
      if (qy > 0) tryN(q - pw);
      if (qy < ph - 1) tryN(q + pw);
    }
    comps.push(cells);
  }
  let maxLen = 0;
  comps.forEach(c => { if (c.length > maxLen) maxLen = c.length; });
  const keep = comps.map(cells => {
    if (cells.length < Math.max(8, maxLen * 0.12)) return false;
    let sx = 0, sy = 0;
    cells.forEach(q => { sx += q % pw; sy += (q / pw) | 0; });
    const cx = sx / cells.length / pw, cy = sy / cells.length / ph;
    return cx > 0.12 && cx < 0.88 && cy > 0.06 && cy < 0.96;
  });
  for (let p = 0; p < pw * ph; p++) {
    if (isBg[p] || (comp[p] >= 0 && !keep[comp[p]])) d[p * 4 + 3] = 0;
  }
  c2.putImageData(img, 0, 0);

  const tex = scene.textures.createCanvas(outKey, pw, ph);
  tex.getContext().drawImage(cv, 0, 0);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Generate a cute little symmetric pixel critter (the common creatures).
// deco options make demon-lite dungeon bad guys: { horns, wings, glowEyes }
function makeCritterSprite(scene, outKey, pal, seed, deco) {
  if (scene.textures.exists(outKey)) return;
  let s = seed || 1;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const N = 16; // fine-pixel critters
  const hw = N / 2;
  const grid = [];
  for (let y = 0; y < N; y++) {
    grid[y] = [];
    for (let x = 0; x < hw; x++) {
      const dx = (hw - x) / hw, dy = (y - N * 0.55) / (N * 0.5);
      const dCenter = dx * dx * 1.25 + dy * dy;
      grid[y][x] = (y > 0 && y < N - 1) && rnd() > dCenter * 0.95;
    }
  }
  // feet
  grid[N - 2][hw - 2] = true;
  grid[N - 2][hw - 4 >= 0 ? hw - 4 : 0] = true;

  if (deco && deco.horns) {
    // little horns sprouting from the top of the head
    let ytop = 2;
    for (let y = 0; y < N; y++) { if (grid[y][hw - 1] || grid[y][hw - 2]) { ytop = y; break; } }
    const hy = Math.max(2, ytop);
    if (hw - 4 >= 0) grid[hy - 1][hw - 4] = true;
    if (hw - 5 >= 0 && hy - 2 >= 0) grid[hy - 2][hw - 5] = true;
  }
  if (deco && deco.wings) {
    // bat-wing nubs at the sides
    const ym = Math.round(N * 0.5);
    let xl = 1;
    for (let x = 0; x < hw; x++) { if (grid[ym][x]) { xl = x; break; } }
    if (xl - 1 >= 0) { grid[ym][xl - 1] = true; grid[ym - 1][xl - 1] = true; }
    if (xl - 2 >= 0) grid[ym - 1][xl - 2] = true;
  }

  const cvs = document.createElement('canvas');
  cvs.width = N; cvs.height = N;
  const ctx = cvs.getContext('2d');
  const cell = (x, y) => {
    const gx = x < hw ? x : N - 1 - x;
    return gx >= 0 && gx < hw && y >= 0 && y < N && grid[y][gx];
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!cell(x, y)) continue;
      let c = pal[0];
      if (y > N * 0.6) c = pal[1];
      if (rnd() < 0.10) c = pal[2];
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // outline
  ctx.fillStyle = '#23232b';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (cell(x, y)) continue;
      if (cell(x + 1, y) || cell(x - 1, y) || cell(x, y + 1) || cell(x, y - 1)) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // eyes (demons get glowing ones)
  const eyeY = Math.round(N * 0.32);
  ctx.fillStyle = (deco && deco.glowEyes) || '#16161c';
  ctx.fillRect(hw - 3, eyeY, 1, 2);
  ctx.fillRect(hw + 2, eyeY, 1, 2);

  const tex = scene.textures.createCanvas(outKey, N, N);
  tex.getContext().drawImage(cvs, 0, 0);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Tiny villager sprite (hooded figure) for quest NPCs
function makeVillagerSprite(scene, outKey, robeHex) {
  if (scene.textures.exists(outKey)) return;
  const N = 16, W2 = 12;
  const tex = scene.textures.createCanvas(outKey, W2, N);
  const ctx = tex.getContext();
  const robe = robeHex, robeDark = '#00000033';
  // hood + robe silhouette
  ctx.fillStyle = robe;
  ctx.fillRect(3, 1, 6, 4);    // hood
  ctx.fillRect(2, 5, 8, 9);    // robe
  ctx.fillRect(1, 8, 10, 4);   // arms
  // face
  ctx.fillStyle = '#e8b88a';
  ctx.fillRect(4, 3, 4, 3);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(5, 4, 1, 1); ctx.fillRect(7, 4, 1, 1);
  // shading + outline-ish base
  ctx.fillStyle = robeDark;
  ctx.fillRect(2, 12, 8, 2);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(3, 14, 2, 1); ctx.fillRect(7, 14, 2, 1); // feet
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// Overlay menu hotkeys shared by the overworld scenes
function addOverlayKeys(scene, from) {
  const open = key => {
    if (scene.battleStarting || scene.inDialog) return;
    scene.scene.launch(key, { from });
    scene.scene.pause();
  };
  scene.input.keyboard.on('keydown-I', () => open('Inventory'));
  scene.input.keyboard.on('keydown-T', () => open('Team'));
  scene.input.keyboard.on('keydown-H', () => open('Heroes'));
  scene.input.keyboard.on('keydown-Q', () => open('Quests'));
}

// Place a physics-enabled walker sprite scaled to a display height
function spawnWalker(scene, x, y, key, displayH) {
  const w = scene.physics.add.image(x, y, key);
  const s = displayH / w.height;
  w.setScale(s);
  w._baseSx = s;
  w._baseSy = s;
  w.body.setSize(w.width * 0.7, w.height * 0.55);
  w.body.setOffset(w.width * 0.15, w.height * 0.42);
  return w;
}

// Update shadow size/alpha to feel more "alive" while the character moves
function updateWalkerShadow(shadow, moving, speed) {
  if (!shadow) return;
  speed = speed || 0;
  const m = moving ? 1 : 0;
  const extraW = Math.min(10, speed * 0.018);
  shadow.setScale(1 + extraW * 0.035, 1 - m * 0.12);
  shadow.setAlpha(moving ? 0.18 : 0.26);
}

// ============================================================
// Shared UI helpers
// ============================================================
const FONT = "'Courier New', monospace";
function uiText(scene, x, y, msg, size, color) {
  return scene.add.text(x, y, msg, {
    fontSize: size + 'px', fontFamily: FONT, color: color || '#ffffff',
    stroke: '#000000', strokeThickness: 3,
  });
}

function makeNameTag(scene, name, color) {
  return scene.add.text(0, 0, name, {
    fontSize: '10px', fontFamily: FONT, fontStyle: 'bold', color: color,
    stroke: '#000000', strokeThickness: 3,
  }).setOrigin(0.5, 1).setDepth(25);
}

function walkAnim(sprite, moving, t, vx) {
  vx = vx || 0;
  if (moving) {
    if (sprite._baseSx == null) { sprite._baseSx = sprite.scaleX || 1; sprite._baseSy = sprite.scaleY || 1; }
    // classic tiny body wiggle + forward lean when running sideways
    const wobble = Math.sin(t / 80) * 0.045;
    const lean = Math.max(-0.08, Math.min(0.08, vx * 0.0009));
    sprite.rotation = wobble + lean;
    // lively squash & stretch bob (feels like weight shift / pounce)
    const bob = Math.sin(t / 75);
    const sy = 1 + bob * 0.028;
    const sx = 1 - Math.abs(bob) * 0.018;
    sprite.setScale(sprite._baseSx * sx, sprite._baseSy * sy);
  } else {
    sprite.rotation *= 0.82;
    // relax to natural scale
    if (sprite._baseSx != null) sprite.setScale(sprite._baseSx, sprite._baseSy);
  }
}

// Build two walk frames from a single sprite.
// Improved: stronger leg separation, weight shift, and baked-in torso/head bob for much livelier movement.
function makeWalkFrames(scene, key) {
  if (!scene.textures.exists(key) || scene.textures.exists(key + '-w1')) return;
  const src = scene.textures.get(key).getSourceImage();
  const w = src.width, h = src.height;
  const legTop = Math.floor(h * 0.70);
  const lift = Math.max(2, Math.round(h * 0.065));
  const bobAmt = Math.max(1, Math.round(h * 0.035));
  const half = Math.floor(w / 2);
  for (let f = 1; f <= 2; f++) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0);

    // clear leg region
    ctx.clearRect(0, legTop, w, h - legTop);

    // stronger alternating leg lift
    const lL = f === 1 ? lift : 0, rL = f === 2 ? lift : 0;
    ctx.drawImage(src, 0, legTop, half, h - legTop, 0, legTop - lL, half, h - legTop);
    ctx.drawImage(src, half, legTop, w - half, h - legTop, half, legTop - rL, w - half, h - legTop);

    // torso / head bob (upper 68% shifts opposite the stepping leg for weight transfer)
    const upperH = Math.floor(h * 0.68);
    const bob = (f === 1 ? -bobAmt : bobAmt);
    ctx.clearRect(0, 0, w, upperH);
    ctx.drawImage(src, 0, 0, w, upperH, 0, bob, w, upperH);

    // subtle horizontal weight shift baked into the frame (helps read direction of motion)
    const shift = f === 1 ? 1 : -1;
    const tmp = document.createElement('canvas');
    tmp.width = w; tmp.height = h;
    const tctx = tmp.getContext('2d');
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(cv, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(tmp, shift, 0);

    const tex = scene.textures.createCanvas(key + '-w' + f, w, h);
    tex.getContext().drawImage(cv, 0, 0);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}

// Swap a walker between its idle pose and the two step frames.
// Now rate-aware: pass a speed (pixels/sec) to make fast movement cycle legs faster.
function stepWalker(img, baseKey, moving, t, speed) {
  if (!moving) {
    const want = baseKey;
    if (img._twk !== want && img.scene && img.scene.textures && img.scene.textures.exists(want)) {
      img._twk = want;
      img.setTexture(want);
    }
    return;
  }
  speed = speed || 0;
  // base cycle ~150ms, speeds up a little when running
  const rate = Math.max(95, 155 - Math.min(65, speed * 0.18));
  const phase = ((t / rate) | 0) % 2;
  const want = baseKey + '-w' + (phase + 1);
  if (img._twk !== want && img.scene && img.scene.textures && img.scene.textures.exists(want)) {
    img._twk = want;
    img.setTexture(want);
  }
}

// Simple foot dust puff helper (used by player + follower)
function emitFootDust(scene, x, y, alpha) {
  if (!scene.textures.exists('dust')) return;
  const a = (alpha != null) ? alpha : 0.55;
  const puff = scene.add.image(
    x + Phaser.Math.Between(-5, 5),
    y + Phaser.Math.Between(-1, 3),
    'dust'
  ).setDepth(4).setAlpha(a);
  const sc = 1 + Math.random() * 0.6;
  scene.tweens.add({
    targets: puff,
    alpha: 0,
    y: puff.y - Phaser.Math.Between(6, 11),
    scale: sc * 1.7,
    duration: 380 + Math.random() * 90,
    onComplete: () => { if (puff.active) puff.destroy(); },
  });
}

// Team strip: token + level + HP bar, fixed to the screen
function drawTeamUI(scene) {
  G.team.forEach((c, i) => {
    const x = 30 + i * 50;
    const y = GAME_H - 34;
    const t = scene.add.image(x, y, 'tok-' + c.id).setDisplaySize(36, 36).setDepth(50).setScrollFactor(0);
    if (c.hp <= 0) t.setTint(0x444444);
    scene.add.text(x + 12, y - 22, 'L' + c.lvl, {
      fontSize: '9px', fontFamily: FONT, color: '#ffffff', stroke: '#000', strokeThickness: 2,
    }).setDepth(52).setScrollFactor(0);
    const pct = Math.max(0, c.hp / maxHpFor(c));
    scene.add.rectangle(x, y + 24, 40, 5, 0x000000).setDepth(50).setScrollFactor(0);
    scene.add.rectangle(x - 20 + 20 * pct, y + 24, 40 * pct, 5,
      pct > 0.5 ? 0x55efc4 : (pct > 0.2 ? 0xfdcb6e : 0xff7675)).setDepth(51).setScrollFactor(0);
  });
}
