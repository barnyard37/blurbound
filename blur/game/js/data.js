// BLURBOUND - game data and shared state

const rand = (a, b) => a + Math.random() * (b - a);
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

// "2 BERRIES", not "2 BERRYS"
const plural = (name, n) => n === 1 ? name : (/[^AEIOU]Y$/.test(name) ? name.slice(0, -1) + 'IES' : name + 'S');

// A rare Blur you beat takes a nap this long. Then it is back home.
const BLUR_NAP = 45000;
const napping = id => Date.now() - (G.defeatedThisVisit[id] || 0) < BLUR_NAP;

// ============================================================
// ATTACKS - what a creature DOES. Every Blur has three moves that
// nobody else has. (The Fruits of the Spirit are not punches. They
// are super powers, and they live in fruits.js.)
//
// The free move EARNS a star, the big moves SPEND stars.
// cost: stars it uses | power: how hard | hits: how many rings to time
// breaks: smashes shields | fx: the extra thing it does
// look: how it moves on the screen (attacks.js) | light: dark letters on a bright button
// ============================================================
const SKILLS = {
  // KICHU: claws, rocks and the whirlwind it arrived in
  quickclaw:   { name: 'QUICK CLAW',   color: '#2b6cb8', look: 'claw',    cost: 0, power: 1.05, tip: 'Fast claw. Earns a star.' },
  rockthrow:   { name: 'ROCK THROW',   color: '#75543a', look: 'rock',    cost: 2, power: 1.9,  breaks: true, tip: 'Big hit. Smashes shields.' },
  dustdevil:   { name: 'DUST DEVIL',   color: '#a2560f', look: 'twister', cost: 2, power: 1.1,  fx: 'stun', tip: 'Spins it dizzy. It skips a turn.' },
  // CHU: a sherbet mouse is SOUR
  fizzpop:     { name: 'FIZZ POP',     color: '#b3e01c', look: 'glob',    light: true, cost: 0, power: 1.05, tip: 'Fizzy shot. Earns a star.' },
  sourbomb:    { name: 'SOUR BOMB',    color: '#4a7a08', look: 'bomb',    cost: 2, power: 0.95, hits: 2, tip: 'BOOM! And then BOOM again!' },
  brainfreeze: { name: 'BRAIN FREEZE', color: '#0c6f9c', look: 'ice',     cost: 2, power: 1.2,  fx: 'stun', tip: 'So cold that it skips a turn.' },
  // ELECTRIC GLIDER: red wings and lightning
  wingslap:    { name: 'WING SLAP',    color: '#b7281c', look: 'wing',    cost: 0, power: 1.05, tip: 'Quick slap. Earns a star.' },
  stunbolt:    { name: 'STUN BOLT',    color: '#ffc91f', look: 'bolt',    light: true, cost: 2, power: 1.3, fx: 'stun', tip: 'ZAP! It skips a turn.' },
  thunderdive: { name: 'THUNDER DIVE', color: '#1d53c4', look: 'dive',    cost: 3, power: 2.7,  tip: 'Crashes down like lightning.' },
  // ZIP: spiked fists, too fast to see
  spikejab:    { name: 'SPIKE JAB',    color: '#4a5a76', look: 'fist',    cost: 0, power: 1.05, tip: 'Fast fist. Earns a star.' },
  doubledash:  { name: 'DOUBLE DASH',  color: '#c43a0c', look: 'dash',    cost: 2, power: 0.95, hits: 2, tip: 'Two super fast hits.' },
  spikestorm:  { name: 'SPIKE STORM',  color: '#8c1526', look: 'storm',   cost: 3, power: 0.92, hits: 3, tip: 'THREE hits. Too fast to see!' },
  // SHADOW MOUSE: strikes from the dark
  shadowclaw:  { name: 'SHADOW CLAW',  color: '#5a40bf', look: 'claw',    cost: 0, power: 1.05, tip: 'Fast claw. Earns a star.' },
  sneakattack: { name: 'SNEAK ATTACK', color: '#3c2a82', look: 'bite',    cost: 2, power: 1.6,  fx: 'sneak', tip: 'Extra strong if it is charging or tired.' },
  blackout:    { name: 'BLACKOUT',     color: '#2d3960', look: 'dark',    cost: 1, power: 0.8,  fx: 'weaken', tip: 'Lights out! It hits softer for 2 turns.' },
  // CLIF: hard head, harder rocks
  headbutt:    { name: 'HEADBUTT',     color: '#1766bd', look: 'slam',    cost: 0, power: 1.05, tip: 'Bonk! Earns a star.' },
  bouldersmash:{ name: 'BOULDER SMASH',color: '#66574a', look: 'boulder', cost: 2, power: 1.9,  breaks: true, tip: 'Huge hit. Smashes shields.' },
  ironhide:    { name: 'IRON HIDE',    color: '#55647b', look: 'iron',    cost: 1, fx: 'guard', tip: 'Turn to iron. The next attack does 0.' },
  // MASTER OF PURPLE: space itself
  darkslam:    { name: 'DARK SLAM',    color: '#6b38c4', look: 'slam',    cost: 0, power: 1.05, tip: 'Heavy hit. Earns a star.' },
  blackhole:   { name: 'BLACK HOLE',   color: '#2c1c66', look: 'hole',    cost: 2, power: 1.2,  fx: 'stun', tip: 'It gets stuck and skips a turn.' },
  voidpulse:   { name: 'VOID PULSE',   color: '#8a2be2', look: 'orb',     cost: 3, power: 2.4,  fx: 'weaken', tip: 'Giant blast. It hits softer after.' },
  // BICHU: comets, ghosts and falling stars
  cometclaw:   { name: 'COMET CLAW',   color: '#1c6ed2', look: 'claw',    cost: 0, power: 1.05, tip: 'Bright claw. Earns a star.' },
  ghoststep:   { name: 'GHOST STEP',   color: '#48668f', look: 'ghost',   cost: 1, fx: 'dodge', tip: 'It swings at a ghost. Its next attack misses.' },
  meteor:      { name: 'METEOR',       color: '#c4351a', look: 'meteor',  cost: 3, power: 2.6,  breaks: true, tip: 'A burning rock falls from the sky!' },

  // ---- wild critters share these ----
  sourspit:    { name: 'SOUR SPIT',    color: '#b3e01c', look: 'glob',    light: true, cost: 0, power: 1.0, tip: 'Quick hit. Earns a star.' },
  thornjab:    { name: 'THORN JAB',    color: '#2c7a45', look: 'thorn',   cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  stonefist:   { name: 'STONE FIST',   color: '#5f6b7a', look: 'fist',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  waterjet:    { name: 'WATER JET',    color: '#1a68cc', look: 'jet',     cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  staticzap:   { name: 'STATIC ZAP',   color: '#ffc91f', look: 'bolt',    light: true, cost: 0, power: 1.0, tip: 'Quick hit. Earns a star.' },
  fastswipe:   { name: 'FAST SWIPE',   color: '#b8480f', look: 'claw',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  darkswipe:   { name: 'DARK SWIPE',   color: '#5a40bf', look: 'claw',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  bonetoss:    { name: 'BONE TOSS',    color: '#6b6558', look: 'bone',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  hotpunch:    { name: 'HOT PUNCH',    color: '#c4351a', look: 'fist',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  glowclaw:    { name: 'GLOW CLAW',    color: '#1c6ed2', look: 'claw',    cost: 0, power: 1.0,  tip: 'Quick hit. Earns a star.' },
  onetwo:      { name: 'ONE-TWO',      color: '#c43a0c', look: 'dash',    cost: 2, power: 0.95, hits: 2, tip: 'Two fast hits.' },
  leech:       { name: 'LEECH',        color: '#1f6b3c', look: 'leech',   cost: 2, power: 1.15, fx: 'leech', tip: 'Hits, and heals you.' },
  needles:     { name: 'NEEDLE STORM', color: '#1f6b3c', look: 'thorn',   cost: 2, power: 0.95, hits: 2, tip: 'Two waves of needles.' },
  stoneskin:   { name: 'STONE SKIN',   color: '#55647b', look: 'iron',    cost: 1, fx: 'guard', tip: 'Turn to stone. The next attack does 0.' },
  rockslide:   { name: 'ROCK SLIDE',   color: '#66574a', look: 'boulder', cost: 2, power: 1.9,  breaks: true, tip: 'Big hit. Smashes shields.' },
  bubbletrap:  { name: 'BUBBLE TRAP',  color: '#0c6f9c', look: 'bubble',  cost: 2, power: 1.2,  fx: 'stun', tip: 'Stuck in a bubble! It skips a turn.' },
  jolt:        { name: 'JOLT',         color: '#1d53c4', look: 'bolt',    cost: 2, power: 1.5,  fx: 'stun', tip: 'ZAP! It skips a turn.' },
  spook:       { name: 'SPOOK',        color: '#48668f', look: 'spook',   cost: 1, power: 0.8,  fx: 'weaken', tip: 'BOO! It hits softer for 2 turns.' },
  shadowbite:  { name: 'SHADOW BITE',  color: '#3c2a82', look: 'bite',    cost: 2, power: 1.6,  fx: 'sneak', tip: 'Extra strong if it is charging or tired.' },
  fireball:    { name: 'FIREBALL',     color: '#a82410', look: 'fire',    cost: 2, power: 1.3,  fx: 'burn', tip: 'Hot hit. Burns for 2 turns.' },
  smokescreen: { name: 'SMOKE SCREEN', color: '#4a4f5c', look: 'dark',    cost: 1, power: 0.8,  fx: 'weaken', tip: 'It hits softer for 2 turns.' },
  hornrush:    { name: 'HORN RUSH',    color: '#7c1c12', look: 'slam',    cost: 3, power: 2.5,  tip: 'Full speed, horns first!' },
  sandblast:   { name: 'SAND BLAST',   color: '#8d6420', look: 'dark',    cost: 1, power: 0.8,  fx: 'weaken', tip: 'Sand in its eyes! It hits softer for 2 turns.' },
  mirage:      { name: 'MIRAGE',       color: '#48668f', look: 'ghost',   cost: 1, fx: 'dodge', tip: 'Now you see me... Its next attack misses.' },
  // THE GIANTS. Only they can do these
  swordswing:  { name: 'SWORD SWING',  color: '#7c92bd', look: 'sword',   cost: 0, power: 1.05, tip: 'A blade as long as you are.' },
  spearthrow:  { name: 'SPEAR THROW',  color: '#cf8f33', look: 'spear',   cost: 2, power: 2,    tip: 'A spear as thick as a tree.' },
  hornslam:    { name: 'HORN SLAM',    color: '#6a7ba6', look: 'slam',    cost: 0, power: 1.05, tip: 'Two horns, no brakes.' },
  mountaindrop:{ name: 'MOUNTAIN DROP', color: '#46547c', look: 'stomp',  cost: 2, power: 2,    tip: 'Up goes the mountain. Look out below!' },
  seabite:     { name: 'SEA BITE',     color: '#1c82c8', look: 'bite',    cost: 0, power: 1.05, tip: 'Rows and rows of teeth.' },
  firebreath:  { name: 'FIRE BREATH',  color: '#ff7a1f', look: 'breath',  cost: 2, power: 2,    tip: 'Smoke comes out of his nose first.' },
};

// ============================================================
// SPECIES
// Blurs (~20%): rare, hand-drawn art. Each one carries a Fruit of the Spirit.
// Commons (~80%): biome critters with generated pixel sprites.
// rarity: common | uncommon | rare | legendary
// ============================================================
const SPECIES = {
  // ---- BLURS (drawn by Graham) ----
  kichu: {
    name: 'KICHU', cls: 'Spirit', rarity: 'rare', blur: true, art: 'kichu',
    color: '#00cec9', hp: 26, atk: 7, focusY: 0.30,
    skills: ['quickclaw', 'rockthrow', 'dustdevil'],
    desc: 'Starter Blur. Throws rocks with great joy.',
  },
  chu: {
    name: 'CHU', cls: 'Sour', rarity: 'rare', blur: true, art: 'chu',
    color: '#8fce14', hp: 22, atk: 5, focusY: 0.35,
    skills: ['fizzpop', 'sourbomb', 'brainfreeze'],
    desc: 'Sherbet Mouse Blur. Sour, fizzy and full of surprises.',
  },
  glider: {
    name: 'ELECTRIC GLIDER', cls: 'Spark', rarity: 'rare', blur: true, art: 'glider',
    color: '#fdcb6e', hp: 24, atk: 6, focusY: 0.30,
    skills: ['wingslap', 'stunbolt', 'thunderdive'],
    desc: 'Crackles with electricity. The air sparks when it arrives.',
  },
  zip: {
    name: 'ZIP', cls: 'Swift', rarity: 'rare', blur: true, art: 'zip',
    color: '#ff7675', hp: 20, atk: 8, focusY: 0.35,
    skills: ['spikejab', 'doubledash', 'spikestorm'],
    desc: 'Blink and you missed it. The fastest Blur there is.',
  },
  shadowmouse: {
    name: 'SHADOW MOUSE', cls: 'Shadow', rarity: 'rare', blur: true, art: 'shadowmouse',
    color: '#a29bfe', hp: 26, atk: 6, focusY: 0.40,
    skills: ['shadowclaw', 'sneakattack', 'blackout'],
    desc: 'Lives in the dark, moves through shadows.',
  },
  clif: {
    name: 'CLIF', cls: 'Rock', rarity: 'rare', blur: true, art: 'clif',
    color: '#0984e3', hp: 30, atk: 7, focusY: 0.35,
    skills: ['headbutt', 'bouldersmash', 'ironhide'],
    desc: 'Born from the cliffside. Hard as stone, steady as the earth.',
  },
  purple: {
    name: 'MASTER OF PURPLE', cls: 'Shadow', rarity: 'legendary', blur: true, art: 'purple',
    color: '#c77dff', hp: 38, atk: 9, focusY: 0.35, boss: true,
    skills: ['darkslam', 'blackhole', 'voidpulse'],
    desc: 'Mysterious and commanding. Something powerful hides inside.',
  },

  // ---- FOREST COMMONS (generated critters) ----
  pip:      { name: 'PIP',      cls: 'Sour', rarity: 'common',   color: '#b3e01c', hp: 14, atk: 4, skills: ['sourspit', 'onetwo'], critter: { pal: ['#c4ea2a', '#7fae10', '#6a4bff'], seed: 11 } },
  leaflet:  { name: 'LEAFLET',  cls: 'Leaf',  rarity: 'common',   color: '#7dba5e', hp: 16, atk: 4, skills: ['thornjab', 'leech'],     critter: { pal: ['#8cc26f', '#5e9c50', '#d6f0c2'], seed: 23 } },
  pebblit:  { name: 'PEBBLIT',  cls: 'Rock',  rarity: 'common',   color: '#b2bec3', hp: 20, atk: 3, skills: ['stonefist', 'stoneskin'],    critter: { pal: ['#aab1b7', '#7d848a', '#d5dadd'], seed: 37 } },
  dewdrop:  { name: 'DEWDROP',  cls: 'Water', rarity: 'common',   color: '#74b9ff', hp: 15, atk: 4, skills: ['waterjet', 'bubbletrap'],    critter: { pal: ['#86c5ff', '#4a90d9', '#d6ecff'], seed: 53 } },
  buzzlet:  { name: 'BUZZLET',  cls: 'Spark', rarity: 'common',   color: '#ffeaa7', hp: 13, atk: 5, skills: ['staticzap', 'jolt'],      critter: { pal: ['#ffe27a', '#d9a82f', '#fff7d6'], seed: 71 } },
  mossling: { name: 'MOSSLING', cls: 'Leaf',  rarity: 'uncommon', color: '#55a06a', hp: 19, atk: 5, skills: ['thornjab', 'leech', 'stoneskin'], critter: { pal: ['#67a577', '#3f7a4e', '#b8e0c3'], seed: 89 } },

  // ---- DUNGEON COMMONS ----
  boneling:  { name: 'BONELING',  cls: 'Shadow', rarity: 'common',   color: '#e8e4d8', hp: 18, atk: 5, skills: ['bonetoss', 'spook'],      critter: { pal: ['#e8e4d8', '#a8a294', '#ffffff'], seed: 101 } },
  gloomling: { name: 'GLOOMLING', cls: 'Shadow', rarity: 'common',   color: '#8f78e0', hp: 16, atk: 5, skills: ['darkswipe', 'shadowbite'], critter: { pal: ['#7a62cf', '#48358f', '#bfaeff'], seed: 113 } },
  batling:   { name: 'BATLING',   cls: 'Swift',  rarity: 'common',   color: '#7d8fd0', hp: 14, atk: 6, skills: ['fastswipe', 'onetwo'], critter: { pal: ['#6d80c4', '#3d4d8a', '#c3d0ff'], seed: 131 } },
  emberling: { name: 'EMBERLING', cls: 'Ember',  rarity: 'uncommon', color: '#e17055', hp: 17, atk: 6, skills: ['hotpunch', 'fireball', 'smokescreen'], critter: { pal: ['#ef8a64', '#bb4f2e', '#ffd2a8'], seed: 149 } },

  // ---- DESERT COMMONS (higher level) ----
  dustnip:   { name: 'DUSTNIP',   cls: 'Swift', rarity: 'common',   color: '#e0c285', hp: 22, atk: 8,  skills: ['fastswipe', 'sandblast'],       critter: { pal: ['#e6c98f', '#c2a063', '#f3dcab'], seed: 211 } },
  scarabling:{ name: 'SCARABLING',cls: 'Rock',  rarity: 'common',   color: '#7d8a4a', hp: 30, atk: 7,  skills: ['stonefist', 'stoneskin'],           critter: { pal: ['#8a9a52', '#5e6a35', '#c0cf86'], seed: 223 } },
  pricklet:  { name: 'PRICKLET',  cls: 'Leaf',  rarity: 'common',   color: '#5fae4e', hp: 26, atk: 8,  skills: ['thornjab', 'needles'],            critter: { pal: ['#5fae4e', '#3f7a3a', '#a8e08a'], seed: 241 } },
  flarewing: { name: 'FLAREWING', cls: 'Ember', rarity: 'uncommon', color: '#e8842c', hp: 28, atk: 10, skills: ['hotpunch', 'fireball', 'smokescreen'],critter: { pal: ['#f0954a', '#c25a22', '#ffd09a'], seed: 263 } },
  miragepup: { name: 'MIRAGEPUP', cls: 'Spirit',rarity: 'uncommon', color: '#9ad0e0', hp: 26, atk: 9,  skills: ['glowclaw', 'spook', 'mirage'],   critter: { pal: ['#bfe6f0', '#7ab4c8', '#e6f7fc'], seed: 281 } },

  // ---- DUNGEON BAD GUYS (demon-lite, tougher than commons) ----
  impling: {
    name: 'IMPLING', cls: 'Shadow', rarity: 'uncommon', color: '#7a5cff',
    hp: 24, atk: 9, skills: ['darkswipe', 'shadowbite', 'spook'],
    critter: { pal: ['#40346e', '#231b45', '#7a5cff'], seed: 307, deco: { horns: true, glowEyes: '#ff5050' } },
    desc: 'A mischievous little dungeon demon. Mostly trouble.',
  },
  hornling: {
    name: 'HORNLING', cls: 'Ember', rarity: 'uncommon', color: '#e0705a',
    hp: 26, atk: 10, skills: ['hotpunch', 'fireball', 'hornrush'],
    critter: { pal: ['#a83a2a', '#6e2018', '#e0705a'], seed: 331, deco: { horns: true, glowEyes: '#ffd040' } },
    desc: 'Small horns, big temper. Hates being woken up.',
  },
  gargoylit: {
    name: 'GARGOYLIT', cls: 'Rock', rarity: 'uncommon', color: '#c0c5ca',
    hp: 30, atk: 9, skills: ['stonefist', 'rockslide', 'stoneskin'],
    critter: { pal: ['#8a8f95', '#5d6166', '#c0c5ca'], seed: 353, deco: { horns: true, wings: true, glowEyes: '#ff8040' } },
    desc: 'A stone watcher that woke up grumpy.',
  },

  // ---- DESERT RARE BLUR (drawn by Graham) ----
  bichu: {
    name: 'BICHU', cls: 'Spirit', rarity: 'rare', blur: true, art: 'bichu',
    color: '#9ad0e0', hp: 34, atk: 10, focusY: 0.40,
    skills: ['cometclaw', 'ghoststep', 'meteor'],
    desc: 'A mysterious Blur with an otherworldly glow. Found only in the desert.',
  },

  // ---- THE GIANTS (you never HAVE to fight them. But the prize...) ----
  // giant: door = the team level that opens the door, lvl = the giant's own level (the same number:
  //   same level = about 3 wins in 10 tries, and every level you grow makes it better),
  //   tough = health, might = how hard it hits (the two knobs for the odds), habits = [calm, furious],
  //   prize = the piece of armor you win. "eyes": a PERFECT hit that smashes shields knocks him dizzy
  goliath: {
    name: 'GOLIATH', cls: 'Rock', rarity: 'legendary', color: '#cf8f33', hp: 40, atk: 10,
    skills: ['swordswing', 'spearthrow'], critter: { sculpt: 'goliath' },
    giant: { door: 12, lvl: 12, tough: 7, might: 2.68, prize: 'shield', map: 'goliath', shieldUp: true, eyes: true,
      habits: [['hit', 'bash', 'charge', 'big', 'double', 'rest'], ['flurry', 'bash', 'charge', 'big', 'double', 'bash', 'hit', 'rest']] },
    desc: 'Nine feet of bronze and steel. A boy with a sling beat him once.', where: '1 Samuel 17',
  },
  behemoth: {
    name: 'BEHEMOTH', cls: 'Leaf', rarity: 'legendary', color: '#6a7ba6', hp: 52, atk: 11,
    skills: ['hornslam', 'mountaindrop'], critter: { sculpt: 'behemoth' },
    giant: { door: 16, lvl: 16, tough: 9, might: 1.99, prize: 'helmet', map: 'behemoth',
      habits: [['hit', 'stomp', 'graze', 'charge', 'big', 'double', 'rest'], ['flurry', 'graze', 'hit', 'charge', 'big', 'double', 'stomp', 'rest']] },
    desc: 'Bones like bronze, legs like iron, and a tail like a cedar tree. It eats grass.', where: 'Job 40:15-24',
  },
  leviathan: {
    name: 'LEVIATHAN', cls: 'Water', rarity: 'legendary', color: '#1c82c8', hp: 58, atk: 12,
    skills: ['seabite', 'firebreath'], critter: { sculpt: 'leviathan' },
    giant: { door: 20, lvl: 20, tough: 10, might: 1.85, prize: 'sword', map: 'leviathan',
      habits: [['hit', 'wave', 'bubble', 'charge', 'big', 'bite', 'rest'], ['flurry', 'wave', 'bite', 'charge', 'big', 'wave', 'hit', 'rest']] },
    desc: 'King of the deep. Rows of shields on his back, and he breathes fire.', where: 'Job 41',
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
  Shadow: { spd: 78, def: 68 }, Spirit:{ spd: 72, def: 74 }, Sour:  { spd: 70, def: 64 },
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
  Ember:  ['Leaf', 'Sour'],
  Leaf:   ['Water', 'Rock'],
  Rock:   ['Spark', 'Swift'],
  Spark:  ['Water', 'Swift'],
  Shadow: ['Spirit', 'Sour'],
  Spirit: ['Shadow'],
  Sour:   ['Spirit'],
  Swift:  ['Shadow'],
};
function typeEff(attCls, defCls) {
  if ((TYPE_BEATS[attCls] || []).includes(defCls)) return 1.5;
  if ((TYPE_BEATS[defCls] || []).includes(attCls)) return 0.67;
  return 1;
}
// is this friend a good pick against that one? A few words a kid can use: [['good' or 'poor', words], ...]
function matchWords(x, foe) {
  const mine = SPECIES[x.id].cls, his = SPECIES[foe.id].cls, hit = typeEff(mine, his), hurt = typeEff(his, mine), w = [];
  if (x.lvl < foe.lvl - 6) return [['poor', 'Too small yet']];
  if (hit > 1) w.push(['good', 'Hits hard!']); if (hit < 1) w.push(['poor', 'Weak hits']);
  if (hurt < 1) w.push(['good', 'Tough here']); if (hurt > 1) w.push(['poor', 'Gets hurt more']);
  return w;
}
function weakAgainst(cls) {
  return Object.keys(TYPE_BEATS).filter(k => TYPE_BEATS[k].includes(cls));
}

// ============================================================
// THE ARMOR OF GOD (Ephesians 6). Three giants, three pieces.
// They always work, in every battle, for the whole team.
// (The Bible names six pieces. Can you find the other three?)
// ============================================================
const ARMOR = {
  shield: { name: 'SHIELD OF FAITH', icon: 'shield', color: '#2f62d6', from: 'goliath', does: 'The first hit in every battle does nothing', lesson: 'Faith is a shield that puts out every burning arrow.', where: 'Ephesians 6:16' },
  helmet: { name: 'HELMET OF SALVATION', icon: 'helmet', color: '#7450f0', from: 'behemoth', does: 'Once in every battle, a friend who falls gets back up', lesson: 'God saves you. Wear that like a helmet.', where: 'Ephesians 6:17' },
  sword: { name: 'SWORD OF THE SPIRIT', icon: 'sword', color: '#ffb300', light: true, from: 'leviathan', does: 'Your whole team hits 20% harder', lesson: "God's word is a sword that never gets dull.", where: 'Hebrews 4:12' },
};
const GIANTS = Object.keys(SPECIES).filter(id => SPECIES[id].giant);
const hasArmor = a => !!G.flags['armor-' + a];
const myArmor = () => Object.keys(ARMOR).filter(hasArmor);
// TEAM LEVEL = your three strongest friends, averaged. This is what a giant's door looks at
const teamLevel = () => Math.floor(G.team.map(c => c.lvl).sort((a, b) => b - a).slice(0, 3).reduce((s, l) => s + l, 0) / 3);

// ============================================================
// HEROES - the main characters (stats from the Character Guide).
// Each has a once-per-battle ASSIST, and their DEF shields the team.
// ============================================================
const HEROES = {
  graham:  { name: 'GRAHAM', art: 'graham', color: '#ffd700', spd: 90, atk: 90, def: 90,
             assist: 'inspire', focusY: 0.16, passive: '+15% XP when your friends win',
             desc: 'The Creator. This is his world.' },
  foxtrot: { name: 'FOXTROT', art: 'foxtrot', color: '#55efc4', spd: 96, atk: 75, def: 68,
             assist: 'dance', focusY: 0.22, passive: 'starts every battle with 1 paw of trust',
             desc: 'Moves like a dance, hits like a surprise.' },
  foxpool: { name: 'FOXPOOL', art: 'foxpool', color: '#ff6b6b', spd: 88, atk: 82, def: 70,
             assist: 'slash', focusY: 0.20, passive: 'your creatures hit +15% harder',
             desc: 'Red and black, totally unstoppable.' },
  joey:    { name: 'FORMAL JOEY', art: 'joey', color: '#7ec8e3', spd: 72, atk: 78, def: 91,
             assist: 'tactics', focusY: 0.20, passive: 'your team takes less damage',
             desc: 'Calculated, tactical, always one step ahead.' },
  roo:     { name: 'DEADPOOL ROO', art: 'roo', color: '#e0402c', spd: 65, atk: 94, def: 80,
             assist: 'pouch', focusY: 0.20, passive: 'chance for double-damage crits',
             desc: 'A pouch full of surprises. Hits twice as hard.' },
};
// Hero passive accessors (apply while you're playing as that hero)
function heroXpMult()      { return G.hero === 'graham'  ? 1.15 : 1; }
function heroCatchBonus()  { return G.hero === 'foxtrot' ? 0.15 : 0; }
function heroDmgMult()     { return G.hero === 'foxpool' ? 1.15 : 1; }
function heroCritChance()  { return G.hero === 'roo'     ? 0.22 : 0; }
const ASSISTS = {
  inspire: { name: 'INSPIRE',    color: '#ffb03a', tip: '+2 stars and hits 25% harder' },
  dance:   { name: 'FOX TROT',   color: '#1fb58f', tip: 'dodge the next 2 hits (5 against a giant!)' },
  slash:   { name: 'DUAL SLASH', color: '#ff5d5d', tip: 'hero jumps in and hits' },
  tactics: { name: 'TACTICS',    color: '#3b9bd6', tip: 'it hits a lot softer all battle' },
  pouch:   { name: 'POUCH DIG',  color: '#e0402c', tip: 'free snack + heal' },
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
    rewardText: 'FOXPOOL joins your heroes! +2 BIG BERRIES',
    reward: { hero: 'foxpool', items: { bigberry: 2 } },
  },
  farmpests: {
    name: 'FARM PESTS', giver: 'FARMER MAE', counter: 'commonsBeaten', need: 4,
    desc: 'Win 4 battles with wild critters. Beating them OR making friends both count!',
    rewardText: '+2 POWER CANDIES, +1 IRON BARK',
    reward: { items: { joycandy: 2, ironbark: 1 } },
  },
  lightbelow: {
    name: 'LIGHT BELOW', giver: 'SISTER LILY', counter: 'purpleBeaten', need: 1,
    desc: 'Face the Master of Purple beneath the ruins.',
    rewardText: 'DEADPOOL ROO joins your heroes! +2 STONE CHARMS, +1 BLOSSOM HONEY',
    reward: { hero: 'roo', items: { charm: 2, honey: 1 } },
  },
  // DESERT biome — its one hero is FORMAL JOEY
  desertheat: {
    name: 'DESERT TRIALS', giver: 'NOMAD KAI', counter: 'desertBeaten', need: 5,
    desc: 'Prove yourself: win 5 battles out in the Sunbaked Desert.',
    rewardText: 'FORMAL JOEY joins your heroes! +2 BIG BERRIES',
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
  common: 0x9aa0a6, uncommon: 0x55efc4, rare: 0x74b9ff, legendary: 0xf0c040, epic: 0xa55cff,
};
const RARITY_LABEL = {
  common: 'COMMON', uncommon: 'UNCOMMON', rare: 'RARE BLUR', legendary: 'LEGENDARY BLUR', epic: 'EPIC',
};

// ============================================================
// ITEMS
// ============================================================
const ITEMS = {
  berry:    { name: 'BERRY',         color: '#ff7a5c', cat: 'HEALING', fx: 'heal', amount: 15, tip: '+15 health' },
  bigberry: { name: 'BIG BERRY',     color: '#5fa0ff', cat: 'HEALING', fx: 'heal', amount: 40, tip: '+40 health' },
  honey:    { name: 'BLOSSOM HONEY', color: '#fdcb6e', cat: 'HEALING', fx: 'fullheal', tip: 'heals one friend all the way' },
  bread:    { name: 'SPIRIT BREAD',  color: '#ffeaa7', cat: 'HEALING', fx: 'revive', tip: 'wakes up a worn out friend' },
  charm:    { name: 'STONE CHARM',   color: '#a99bff', cat: 'BOOSTS',  fx: 'charm', amount: 2, tip: '+2 attack forever' },
  ironbark: { name: 'IRON BARK',     color: '#b2bec3', cat: 'BOOSTS',  fx: 'defcharm', amount: 1, tip: 'hits hurt 1 less, forever' },
  joycandy: { name: 'POWER CANDY',   color: '#ff9a3c', cat: 'TREATS',  fx: 'xp', amount: 25, tip: '+25 XP' },
  // Farm catalysts — rare, used at Tiller's for big upgrades / ascension
  starseed: { name: 'STAR SEED',     color: '#c77dff', cat: 'ASCENSION', fx: 'ascend', amount: 1, tip: 'helps make a creature LEGENDARY at the ranch' },
  heartroot:{ name: 'GLOW ROOT',     color: '#74b9ff', cat: 'ASCENSION', fx: 'ascend', amount: 1, tip: 'helps make a creature LEGENDARY at the ranch' },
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

// ============================================================
// FARM (Tiller's Training Ranch)
// Drop off creatures (free party slots), pay berries + treats to
// slowly improve them. Use rare catalysts for big jumps toward
// legendary / epic status. Designed to feel deliberate, not fast.
// ============================================================

const FARM_MAX = 12;   // beds at the ranch (new friends go here when your team is full)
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
  if ((G.farmBoarded || []).length >= FARM_MAX) return false;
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
    if ((G.inv.joycandy || 0) < 1) return 'Power drills need 1 Power Candy too.';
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
    if (!hasCat) return { success: false, msg: 'Creating an echo of a Blur requires a Star Seed or Glow Root.' };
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
  seen: {},          // every kind of creature you have met (Blur Book)
  picked: {},        // berry bushes: spot -> time it was picked (they grow back)
  spirit: 0,         // how full the SPIRIT battery is (it stays full between battles)
  at: null,          // where you were standing when it last saved
};
const TEAM_MAX = 6;
const SPIRIT_FULL = 6, SPIRIT_START = 4;   // the battery: a good press adds 1, a PERFECT adds 2

G.slot = 1;
const SLOT_COUNT = 3;
const slotKey = s => 'blurbound-slot-' + s;
// localStorage can be missing or blocked (private window, embedded page): fall back to memory
const STORE = (() => {
  const mem = {}; let works = false; try { localStorage.setItem('blurbound-test', '1'); works = localStorage.getItem('blurbound-test') === '1'; localStorage.removeItem('blurbound-test'); } catch (e) {}
  return {
    works,
    get(k) { try { const v = localStorage.getItem(k); if (v != null) return v; } catch (e) {} return k in mem ? mem[k] : null; },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} },
    dump() { const o = {}; ['blurbound-notes', 'blurbound-prefs', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(slotKey)].forEach(k => { const v = this.get(k); if (v) o[k] = v; }); return o; },
  };
})();

const KEEPS = () => typeof Keep !== 'undefined';     // keep.js: puts every save in a safe place, too
function saveGame() {
  if (KEEPS() && Keep.hold) return;
  try {
    if (KEEPS() && !Keep.mayWrite(G.slot) && Keep.move(G.slot, savedGame())) return;     // another window played this game, too. Now there are two of them
    G.savedAt = Math.max(Date.now(), (G.savedAt || 0) + 1);   // always later than the save before it, even when a clock is wrong
    STORE.set(slotKey(G.slot), JSON.stringify(savedGame()));
  } catch (e) { /* private mode etc - play without saving */ }
  if (KEEPS()) Keep.touch(G.slot);
}
function savedGame() {
  return {
    metKichu: G.metKichu, team: G.team, inv: G.inv,
    befriended: G.befriended, flags: G.flags,
    hero: G.hero, heroes: G.heroes, counters: G.counters, quests: G.quests,
    farmBoarded: G.farmBoarded || [], seen: G.seen || {}, picked: G.picked || {}, spirit: G.spirit || 0, at: G.at || null,
    gid: G.gid, dev: KEEPS() ? Keep.dev : '', savedAt: G.savedAt, trail: G.trail || {},      // for the Keeper
  };
}

function slotInfo(s) {
  try {
    const raw = STORE.get(slotKey(s));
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
    if (KEEPS()) Keep.mine(s);
    const raw = STORE.get(slotKey(s));
    const d = raw ? JSON.parse(raw) : {};
    G.gid = d.gid || (KEEPS() ? Keep.newId() : 'game'); G.savedAt = d.savedAt || 0; G.trail = KEEPS() ? Keep.grow({ trail: d.trail, dev: d.dev, at: G.savedAt }) : {};
    G.metKichu = !!d.metKichu;
    G.befriended = d.befriended || {};
    G.flags = d.flags || {};
    G.inv = d.inv || { berry: 3 };
    G.hero = (d.hero && HEROES[d.hero]) ? d.hero : 'graham';
    G.heroes = d.heroes && d.heroes.length ? d.heroes : ['graham', 'foxtrot'];
    G.counters = d.counters || {};
    G.quests = d.quests || {};
    G.seen = d.seen || {};
    G.picked = d.picked || {};
    G.spirit = d.spirit == null ? SPIRIT_START : clampN(d.spirit, 0, SPIRIT_FULL);
    G.at = d.at || null;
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
    // tidy up: no creature this game does not know, no health above the top
    const tidy = L => L.filter(c => c && SPECIES[c.id]).map(c => { c.lvl = Math.max(1, c.lvl || 1); c.xp = c.xp || 0; c.hp = clampN(c.hp == null ? 1e9 : c.hp, 0, maxHpFor(c)); return c; });
    G.team = tidy(G.team); G.farmBoarded = tidy(G.farmBoarded);
    // older saves: Lily's quest was finished but the promised hero never came
    if (G.quests.lightbelow && G.quests.lightbelow.done && !G.heroes.includes('roo')) G.heroes.push('roo');
    Object.keys(G.befriended).forEach(id => { if (SPECIES[id]) G.seen[id] = true; });
    return true;
  } catch (e) { return false; }            // a mixed-up save: leave it alone, never write over it
}

function clearSlot(s) { if (KEEPS()) Keep.erase(s); else STORE.del(slotKey(s)); }

function newGame(s) {
  G.slot = s || G.slot; G.gid = KEEPS() ? Keep.newId() : 'game'; G.savedAt = 0; G.trail = {};
  const was = STORE.get(slotKey(G.slot)); if (was) STORE.set('blurbound-old-' + G.slot, was);   // something in here that nobody could read? Put it aside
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
  G.seen = {};
  G.picked = {};
  G.spirit = SPIRIT_START;
  G.at = null;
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
