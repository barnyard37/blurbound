// ============================================================
// BATTLE RULES - no pictures or sounds in here, so the rules can be
// tested (and balanced) on their own. battle.js acts them out.
//
// The whole idea in five lines:
//   1. The enemy SHOWS what it will do next. You pick an answer.
//   2. The free attack earns stars. The big attacks spend them.
//   3. Every hit has a ring. Press when it closes: hit harder, or block.
//   4. Good timing fills the SPIRIT battery. When it is full, use a
//      Fruit of the Spirit: the strongest thing in the game (fruits.js).
//   5. Or win its trust, and it becomes your friend instead.
// ============================================================
const STAR_MAX = 5;
const HIT_GRADE = { miss: 0.8, good: 1.15, perfect: 1.5 };
const BLOCK_GRADE = { miss: 1, good: 0.45, perfect: 0 };
const POWER_ME = 0.62, POWER_FOE = 0.66;   // the two balance knobs
const GIANT_PATIENCE = 30;                 // after this many turns a giant hits harder and harder
const GIANT_SNACKS = 3;                    // how often you can use your BAG against a giant

// ---------- THE RINGS ----------
// THE LEVEL GAP = its level minus the level of your friend in front.
//   It is higher than you?  Quick, thin rings, and lots of tricks.
//   You are higher than it? Slow, wide, honest rings. So growing really helps!
const RING = { perfect: 43, good: 99 };    // even match: this many 1/1000 of a second too early or too late still counts
function ringFor(gap) {
  const g = Math.max(-10, Math.min(10, gap));
  return {
    size: Math.exp(-0.056 * g),                                     // how wide the target is
    quick: 0.82 * Math.exp(-0.034 * g),                             // how long the ring takes (smaller = faster)
    tricks: Math.max(0, Math.min(0.85, 0.4 + 0.06 * g)),            // how often its ring plays a trick
    step: gap <= -3 ? 0 : (gap <= 1 ? 1 : (gap <= 4 ? 2 : 3)),      // easy, fair, fast, wild
  };
}
// Every kind of creature has its own trick. Learn it, and it can not fool you again!
// at(u) = how far the ring has come (0 = far out, 1 = it touches) when u of the time is gone. slot = the last bit of the time, when a press counts
// foxy = how much harder it is to time (only the test players look at that)
const TRICKS = {
  slam:   { cls: 'Rock',   word: 'SLAM!',         foxy: 1.35, tip: 'ROCK rings creep up slowly... and then they SLAM!', at: u => u ** 2.1 },
  sway:   { cls: 'Water',  word: 'WAVE!',         foxy: 1.3,  tip: 'WATER rings sway in and out, just like a wave.', at: u => u + 0.22 * Math.sin(4 * Math.PI * u) * (1 - u) },
  flare:  { cls: 'Ember',  word: 'WHOOSH!',       foxy: 1.45, tip: 'EMBER rings puff up like a flame first. Then they rush in!', at: u => u - 0.48 * Math.sin(Math.PI * u) },
  drift:  { cls: 'Leaf',   word: 'WAIT...', foxy: 1.4, tip: 'LEAF rings float down slowly at the end. Do not press too early!', at: u => u + 0.19 * Math.sin(Math.PI * u) },
  bounce: { cls: 'Sour',   word: 'BOING!',        foxy: 1.35, tip: 'SOUR rings bounce back one time. Wait for the second try!', at: (u, slot = 0.13) => { const top = Math.min(0.78, 0.3 + (0.38 - slot) / 0.38 * 0.7 - 0.05); return u < 0.4 ? top * Math.sin(u / 0.4 * Math.PI / 2) : (u < 0.62 ? top - (top - 0.3) * Math.sin((u - 0.4) / 0.22 * Math.PI / 2) : 0.3 + (u - 0.62) / 0.38 * 0.7); } },     // (it never bounces off the lit part: that would not be fair)
  zap:    { cls: 'Spark',  word: 'TICK TOCK!',  foxy: 1.15, tip: 'SPARK rings jump: tick, tick, tick... NOW! Feel the beat.', at: u => { const b = Math.min(3, Math.floor(u * 4)), f = u * 4 - b; return (b + Math.max(0, (f - 0.55) / 0.45)) / 4; } },
  dash:   { cls: 'Swift',  word: 'QUICK!',        foxy: 1.05, tip: 'SWIFT rings are just very, very fast.', at: u => u, time: 0.76 },
  blink:  { cls: 'Shadow', word: 'POOF!',  foxy: 1.4,  tip: 'SHADOW rings hide in the dark for a moment. Keep counting!', at: u => u, see: u => (u < 0.3 ? 1 : (u < 0.42 ? 1 - (u - 0.3) / 0.12 : (u < 0.76 ? 0 : Math.min(1, (u - 0.76) / 0.08)))) },
  bloom:  { cls: 'Spirit', word: 'INSIDE OUT!',   foxy: 1.15, tip: 'SPIRIT rings come from the INSIDE and grow.', at: u => u, inside: true },
  stop:   { word: 'SNEAKY!', foxy: 1.5, tip: 'A SNEAK BITE stops halfway. Do not fall for it!', at: u => (u < 0.36 ? u / 0.36 * 0.5 : (u < 0.7 ? 0.5 - Math.sin((u - 0.36) / 0.34 * Math.PI) * 0.05 : 0.5 + (u - 0.7) / 0.3 * 0.5)) },
};
const trickOf = cls => Object.keys(TRICKS).find(t => TRICKS[t].cls === cls);

// aim = how good your timing is (0 = never, 1 = always PERFECT). The game keeps count.
// Quick fingers? Then every ring is a little thinner. So nobody gets bored, and nobody gets stuck.
const AIM_START = 0.45;
const skillRing = (aim, giant) => Math.max(giant ? 0.6 : 0.5, Math.min(1, giant ? 1.55 - aim : 1 - 0.6 * (aim - 0.55) - 1.5 * Math.max(0, aim - 0.85)));      // (a giant is stricter)
// A GIANT SIZES YOU UP, too: against quick fingers the fight is longer and the hits are harder.
//   SAME LEVEL as the giant = about 3 wins in 10 tries, for everybody.
//   HIGHER level = better odds. (1 up: 45 in 100, 2 up: 60, 3 up: 73, 5 up: 91)
// The numbers come from a hundred thousand practice fights: test/fitgiant.js and test/simgiant.js
const GIANT_MIGHT = [[0.4, 0.75], [0.48, 0.855], [0.56, 0.96], [0.65, 1], [0.73, 1.08], [0.8, 1.3], [0.865, 1.71], [0.91, 2.2], [0.955, 3.7]];   // [aim, how hard it hits]
function giantSize(aim) {
  const M = GIANT_MIGHT, i = Math.max(1, M.findIndex(m => m[0] >= aim) === -1 ? M.length - 1 : M.findIndex(m => m[0] >= aim)), [a0, m0] = M[i - 1], [a1, m1] = M[i], u = Math.max(0, Math.min(1, (aim - a0) / (a1 - a0)));
  return { tough: Math.max(0.85, Math.min(1.45, 1 + 1.7 * (aim - 0.45))), might: m0 + (m1 - m0) * u };
}

// "Your chances" on the giant's door: how many wins in 10 tries? (test/oddsgiant.js, test/hurtgiant.js)
const GIANT_ODDS = [[-6, 0.01], [-4, 0.03], [-3, 0.055], [-2, 0.1], [-1, 0.18], [0, 0.31], [1, 0.45], [2, 0.59], [3, 0.73], [4, 0.83], [5, 0.91], [7, 0.98]];   // [levels above the giant, wins]
function giantOdds(three, lvl) {
  if (!three.length) return 0; const n = three.length, hp = three.reduce((s, c) => s + c.hp / maxHpFor(c), 0) / n;
  const up = three.reduce((s, c) => s + c.lvl, 0) / n - lvl - [0, 2.2, 0.8, 0][n] - 1.5 * (1 - hp), T = GIANT_ODDS, i = T.findIndex(t => t[0] >= up);      // less than three, or hurt? Then it is harder
  if (i <= 0) return i ? T[T.length - 1][1] : T[0][1]; const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (up - a) / (b - a);
}

// What wild creatures can do. rings = how long each ring takes to close (ms)
const FOE_MOVES = {
  hit:    { name: 'HIT',        icon: 'hit',    power: 1.0,  rings: [900],  say: 'is going to hit' },
  double: { name: 'DOUBLE HIT', icon: 'double', power: 0.62, rings: [760, 470], say: 'will hit two times' },
  flurry: { name: 'TRIPLE HIT', icon: 'double', power: 0.5,  rings: [800, 470, 470], say: 'will hit three times' },
  charge: { name: 'CHARGING UP', icon: 'charge', power: 0,   say: 'is saving up for something BIG' },
  big:    { name: 'BIG HIT',    icon: 'big',    power: 2.1,  rings: [1200], say: 'is about to hit REALLY hard' },
  shield: { name: 'SHIELD UP',  icon: 'shield', power: 0,    say: 'is going to hide behind a shield' },
  rest:   { name: 'RESTING',    icon: 'rest',   power: 0,    say: 'needs a rest' },
  sip:    { name: 'LIFE SIP',   icon: 'sip',    power: 0.85, rings: [950],  fx: 'leech', say: 'wants to sip your energy' },
  bubble: { name: 'BUBBLE',     icon: 'bubble', power: 0.75, rings: [1100], fx: 'pop',   say: 'will pop one of your stars' },
  spook:  { name: 'SPOOK',      icon: 'spook',  power: 0.6,  rings: [850],  fx: 'spook', say: 'wants to scare you' },
  bite:   { name: 'SNEAK BITE', icon: 'bite',   power: 1.45, rings: [1050], fake: true,  say: 'is being tricky' },
  pulse:  { name: 'PULSE',      icon: 'pulse',  power: 1.25, rings: [1000], say: 'is humming with power' },
  // only the giants do these
  bash:   { name: 'SHIELD BASH', icon: 'shield', power: 0.85, rings: [980], wall: true, say: 'will bash you, and then hide behind that shield' },
  graze:  { name: 'EATS GRASS', icon: 'sip',    power: 0,    say: 'is hungry. Grass makes it strong again' },
  spit:   { name: 'OOPS',       icon: 'dizzy',  power: 0,    say: 'dropped its lunch' },
  stomp:  { name: 'STOMP',      icon: 'pulse',  power: 1.25, rings: [1000], say: 'lifts up one giant foot' },
  wave:   { name: 'TIDAL WAVE', icon: 'wave',   power: 0.95, rings: [1150], splash: 0.4, say: 'is calling up a giant wave' },
  dizzy:  { name: 'DIZZY',      icon: 'dizzy',  power: 0,    say: 'is seeing stars' },
  still:  { name: 'PEACEFUL',   icon: 'peace',  power: 0,    say: 'feels calm and still' },
};

// Every kind of creature has a habit you can learn
const HABITS = {
  Sour:   ['hit', 'double', 'rest'],
  Leaf:   ['hit', 'sip', 'shield'],
  Rock:   ['shield', 'hit', 'charge', 'big', 'rest'],
  Water:  ['hit', 'bubble', 'hit', 'rest'],
  Spark:  ['hit', 'charge', 'big'],
  Swift:  ['double', 'hit', 'double', 'rest'],
  Ember:  ['hit', 'hit', 'charge', 'big', 'rest'],
  Shadow: ['hit', 'spook', 'bite', 'rest'],
  Spirit: ['hit', 'pulse', 'shield', 'pulse', 'rest'],
};
const BOSS_HABITS = [
  ['hit', 'bite', 'charge', 'big', 'rest'],                       // calm at first...
  ['flurry', 'charge', 'big', 'shield', 'bite', 'pulse', 'rest'], // ...angry at half health
];

const classDef = id => (CLASS_STATS[SPECIES[id].cls] || { def: 70 }).def;
const classSpd = id => (CLASS_STATS[SPECIES[id].cls] || { spd: 70 }).spd;

class BattleCore {
  constructor(o) {
    this.rng = o.rng || Math.random;
    this.hero = o.hero || 'graham';
    this.team = o.team;                   // who fights. (Against a giant that is only three of you)
    this.me = o.team.find(c => c.hp > 0);
    this.foe = o.foe;
    const s = SPECIES[o.foe.id];
    this.giant = s.giant || null;
    this.boss = !!(o.boss || s.boss || s.giant);
    this.aim = o.aim == null ? AIM_START : o.aim; this.plain = !!o.plain;         // plain = no ring tricks (your first battle, or EASY TIMING)
    const z = s.giant ? giantSize(this.aim) : null;
    this.foeMax = Math.round(maxHpFor(o.foe) * (s.giant ? s.giant.tough * z.tough : (s.boss ? 3.6 : (this.boss ? 3.2 : (s.blur ? 1.65 : 1)))));
    this.might = (s.giant ? s.giant.might * z.might : (this.boss ? 1.45 : (s.blur ? 1.15 : 1))) * (1 + Math.max(0, o.foe.lvl - 6) * 0.035);   // rare and far-away ones hit harder
    this.foeHp = this.foeMax;
    this.trustMax = this.boss ? 8 : (s.blur ? 6 : (s.rarity === 'uncommon' ? 5 : 4));
    this.trust = this.hero === 'foxtrot' ? 1 : 0;
    this.fruits = o.fruits || []; this.spirit = Math.min(SPIRIT_FULL, o.spirit || 0);
    this.stars = o.start === 'surprise' ? 3 : 1;
    this.start = o.start || 'normal';
    // things that can be going on
    this.guard = null;                    // 'iron', 'ghost', 'shield' or 'wait': the next attack does nothing
    this.times = 1;                       // PATIENCE: your next move hits this many times as hard
    this.faith = false; this.focus = 0;   // FAITHFULNESS, and turns of SELF-CONTROL left
    this.spooked = false; this.dodge = 0; this.boost = 1; this.tactics = 1;
    this.foeShield = !!(s.giant && s.giant.shieldUp); this.foeRest = false; this.foeCharged = false;
    this.foeDizzy = o.start === 'surprise' ? 1 : 0; this.foeStill = 0; this.foeGentle = false;
    this.foeWeak = 0; this.foeBurn = 0; this.stunWall = 0; this.hideWall = 0; this.treats = 0;
    this.assistUsed = false; this.swapped = false; this.angry = false;
    // THE ARMOR OF GOD: the shield and the helmet each work once in every battle, the sword all the time
    const A = o.armor || []; this.shieldOfFaith = A.includes('shield'); this.helmet = A.includes('helmet'); this.edge = A.includes('sword') ? 1.2 : 1;
    this.used = new Set(); this.poke = false; this.turns = 0; this.grass = 0.09; this.snacks = s.giant ? GIANT_SNACKS : Infinity;   // a giant does not wait while you eat
    this.fought = new Set([this.me]);
    const h = this.habit();
    // usually starts at the top of its habit, sometimes part-way through
    const starts = h.map((m, i) => i).filter(i => !['big', 'rest'].includes(h[i]));
    this.step = this.boss || this.rng() < 0.5 ? 0 : starts[Math.floor(this.rng() * starts.length)];
    this.intent = o.start === 'ambush' ? 'hit' : h[this.step];
  }

  // still finding out how good you are? it looks again when it gets furious
  lookAgain(aim) { this.aim = aim; this.might = this.giant.might * giantSize(aim).might * (1 + Math.max(0, this.foe.lvl - 6) * 0.035); }

  // the ring you get right now. It changes when you SWAP: a bigger friend has easier rings!
  get ring() { return ringFor(this.foe.lvl - this.me.lvl); }
  get target() { const k = this.ring.size * skillRing(this.aim, !!this.giant); return { perfect: RING.perfect * k, good: RING.good * k }; }
  ringTime(ms) { return Math.max(340, Math.round(ms * this.ring.quick)); }

  habit() {
    if (this.giant) return this.giant.habits[this.angry ? 1 : 0];
    if (this.boss) return BOSS_HABITS[this.angry ? 1 : 0];
    return HABITS[SPECIES[this.foe.id].cls] || HABITS.Sour;
  }

  get over() {
    if (this.trust >= this.trustMax) return 'friend';
    if (this.foeHp <= 0) return 'beat';
    if (!this.team.some(c => c.hp > 0)) return 'lost';
    return null;
  }

  // ---------- your turn ----------
  eff(sid) { return typeEff(SPECIES[this.me.id].cls, SPECIES[this.foe.id].cls); }
  canUse(sid) { return this.stars >= SKILLS[sid].cost && !this.knowsTrick(sid); }
  // hide from a giant, and for 2 turns he watches out for that trick (or you could hide forever)
  knowsTrick(sid) { return !!this.giant && this.hideWall > 0 && ['guard', 'dodge'].includes(SKILLS[sid].fx); }

  // Pay for a move. Tells the scene which rings to show.
  begin(sid) {
    const sk = SKILLS[sid];
    this.stars -= sk.cost; this.poke = false;
    return { power: !!sk.power, rings: !sk.power ? [] : (sk.hits ? [720, 430, 430].slice(0, sk.hits) : [sk.cost >= 2 ? 860 : 720]).map(r => this.ringTime(r)) };
  }

  estimate(sid, grade) {
    const sk = SKILLS[sid];
    let d = atkFor(this.me) * sk.power * POWER_ME * (70 / classDef(this.foe.id)) * this.eff(sid) * HIT_GRADE[grade];
    d *= this.times * this.boost * this.edge * (this.hero === 'foxpool' ? 1.15 : 1);
    if (this.foeRest) d *= 1.35;
    if (this.spooked) d *= 0.7;
    if (sk.fx === 'sneak' && (this.foeRest || this.foeCharged || this.foeDizzy || this.foeStill)) d *= 1.6;
    if (this.foeShield && !sk.breaks) d *= 0.25;
    return d;
  }

  hit(sid, grade) {
    const sk = SKILLS[sid];
    let d = this.estimate(sid, grade);
    const crit = this.hero === 'roo' && this.rng() < 0.22;
    if (crit) d *= 1.75;
    const blocked = this.foeShield && !sk.breaks;
    const broke = this.foeShield && !!sk.breaks;
    if (grade === 'perfect') this.poke = true;
    if (broke) this.foeShield = false;
    d = Math.max(1, Math.round(d));
    this.foeHp = Math.max(0, this.foeHp - d);
    this._dealt = (this._dealt || 0) + d;
    return { dmg: d, crit, blocked, broke, eff: this.eff(sid), dead: this.foeHp <= 0 };
  }

  // Extra effects once all the hits of a move have landed
  finish(sid, grades) {
    const sk = SKILLS[sid], out = [];
    const worst = grades.includes('miss') ? 'miss' : 'ok';
    if (sk.power) {
      if (!sk.cost) { const n = grades[0] === 'perfect' ? 2 : 1; this.addStars(n); out.push({ t: 'stars', n }); }
      this.times = 1; this.spooked = false;
    }
    if (sk.fx === 'guard') { this.guard = 'iron'; this.hideWall = 3; out.push({ t: 'guard' }); }
    if (sk.fx === 'dodge') { this.guard = 'ghost'; this.hideWall = 3; out.push({ t: 'ghost' }); }
    if (this.foeHp > 0) {
      if (sk.fx === 'stun') {
        if (worst === 'miss') out.push({ t: 'nostun', why: 'missed' });
        else if (this.stunWall > 0) out.push({ t: 'nostun', why: 'used to it' });
        else { this.foeDizzy = 1; this.stunWall = 3; out.push({ t: 'stun', lost: this.foeCharged }); }
      }
      // right between the eyes! (1 Samuel 17:49)
      if (this.giant && this.giant.eyes && sk.breaks && grades.includes('perfect') && !this.foeDizzy && this.stunWall <= 0) { this.foeDizzy = 1; this.stunWall = 3; out.push({ t: 'stun', eyes: true, lost: this.foeCharged }); }
      if (sk.fx === 'weaken') { this.foeWeak = 2; out.push({ t: 'weaken' }); }
      if (sk.fx === 'burn') { this.foeBurn = 2; out.push({ t: 'burn' }); }
    }
    if (sk.fx === 'leech') out.push({ t: 'heal', n: this.heal(this.me, Math.ceil(this._dealt / 2)) });
    this._dealt = 0;
    this.fill(sk.power ? grades : ['good']);
    this.endMyTurn();
    return out;
  }

  // ---------- the SPIRIT battery ----------
  // good timing fills it: +1, or +2 for a PERFECT
  fill(grades) { this.spirit = Math.min(SPIRIT_FULL, this.spirit + (grades.includes('perfect') ? 2 : (grades.includes('good') ? 1 : 0))); }
  get ready() { return this.spirit >= SPIRIT_FULL; }
  canFruit(f) { return this.ready && this.fruits.includes(f) && !(f === 'kindness' && this.tooProud) && !this.usedUp(f); }
  usedUp(f) { return !!this.giant && this.used.has(f); }      // against a giant, each fruit works ONE time. Use them all!
  calmDown() {                            // no more BIG HIT
    const lost = this.foeCharged || this.intent === 'big'; this.foeCharged = false;
    if (this.intent === 'big') { const h = this.habit(); this.step = (this.step + 1) % h.length; this.intent = h[this.step]; }
    return lost;
  }
  // Using a fruit is free: you still get your move. (Only PATIENCE is your whole turn.)
  useFruit(f) {
    this.spirit = 0; this.used.add(f);
    switch (f) {
      case 'love': { const healed = this.team.map(c => c.hp <= 0 ? (c.hp = Math.ceil(maxHpFor(c) / 2)) : this.heal(c, Math.ceil(maxHpFor(c) * 0.6))); return { t: 'love', healed, n: healed[this.team.indexOf(this.me)] }; }
      case 'joy': { const n = STAR_MAX - this.stars; this.stars = STAR_MAX; return { t: 'joy', n }; }
      case 'peace': this.foeStill = 2; this.foeDizzy = 0; this.foeShield = false; return { t: 'peace', lost: this.calmDown() };
      case 'patience': this.guard = 'wait'; this.times = 3; this.endMyTurn(); return { t: 'patience', ends: true };
      case 'kindness': return { t: 'kindness', n: this.warm(3).n };
      case 'goodness': {
        const dark = SPECIES[this.foe.id].cls === 'Shadow', broke = this.foeShield, lost = this.calmDown();
        const d = Math.max(4, Math.round(atkFor(this.me) * 1.9 * POWER_ME * (70 / classDef(this.foe.id)) * (dark ? 1.5 : 1) * this.boost));
        this.foeShield = false; this.foeHp = Math.max(0, this.foeHp - d);
        return { t: 'goodness', dmg: d, dark, broke, lost };
      }
      case 'faithfulness': this.guard = 'shield'; this.faith = true; return { t: 'faithfulness' };
      case 'gentleness': this.foeGentle = true; return { t: 'gentleness', lost: this.calmDown() };
      case 'selfcontrol': this.focus = 2; return { t: 'selfcontrol' };
    }
  }

  // a boss is too proud to make friends until you show it you are strong
  // (and a giant never listens at all)
  get tooProud() { return this.boss && (!!this.giant || this.foeHp > this.foeMax * 0.5); }

  addStars(n) { this.stars = Math.max(0, Math.min(STAR_MAX, this.stars + n)); }
  heal(c, n) { const was = c.hp; c.hp = Math.min(maxHpFor(c), c.hp + n); return c.hp - was; }
  warm(n) {
    if (this.tooProud) return { t: 'trust', n: 0 };
    const was = this.trust;
    this.trust = Math.min(this.trustMax, this.trust + n);
    return { t: 'trust', n: this.trust - was };
  }

  // BEFRIEND: works even if you never throw a punch. Easier when it is tired.
  befriend(grade) {
    let n = { miss: 0, good: 1, perfect: 2 }[grade];
    if (n && (this.foeHp < this.foeMax * 0.5 || this.foeRest || this.foeDizzy || this.foeStill)) n++;
    const r = this.warm(n);
    this.fill([grade]);
    this.endMyTurn();
    return r;
  }
  // A snack always works, no timing needed. But nobody eats more than two.
  get full() { return this.treats >= 2; }
  treat(item) {
    this.treats++;
    const r = this.warm({ berry: 1, bigberry: 2, honey: 3 }[item] || 1);
    this.endMyTurn();
    return r;
  }
  endMyTurn() { this.foeShield = false; this.foeRest = false; }

  // Swapping is free, once a turn
  swap(c) { this.me = c; this.swapped = true; this.fought.add(c); this.guard = null; this.spooked = false; this.times = 1; }

  assist() {
    this.assistUsed = true;
    const h = HEROES[this.hero];
    switch (h.assist) {
      case 'inspire': this.boost = 1.25; this.addStars(2); return { t: 'inspire' };
      case 'dance': this.dodge = this.giant ? 5 : 2; return { t: 'dance' };
      case 'tactics': this.tactics = this.giant ? 0.78 : 0.7; return { t: 'tactics' };
      case 'slash': {
        const d = Math.max(3, Math.round(this.foeMax * (this.boss ? 0.1 : 0.22) + h.atk / 20));
        this.foeHp = Math.max(0, this.foeHp - d);
        return { t: 'slash', dmg: d };
      }
      case 'pouch': {
        const pool = ['berry', 'berry', 'bigberry', 'honey'];
        const item = pool[Math.floor(this.rng() * pool.length)];
        return { t: 'pouch', item, n: this.heal(this.me, 12 + this.me.lvl) };
      }
    }
  }

  // ---------- its turn ----------
  foeTurn() {
    this.turns++;
    let move = this.intent;
    if (this.foeStill > 0) { this.foeStill--; move = 'still'; }
    else if (this.foeDizzy > 0) { this.foeDizzy--; move = 'dizzy'; }
    else if (move === 'graze' && this.poke) move = 'spit';                  // a PERFECT hit knocks the grass out of its mouth
    this.move = move;
    this._bit = 0;
    const m = FOE_MOVES[move];
    // quick creatures close the ring faster, slow ones slower
    const pace = 1.18 - (classSpd(this.foe.id) - 44) / 51 * 0.3;
    const auto = m.power ? (this.guard ? (this.guard === 'ghost' ? 'dodge' : 'guard') : (this.dodge > 0 ? 'dodge' : null)) : null;
    // the first ring of an attack may play a trick. (Not while SELF-CONTROL slows time down)
    const own = trickOf(SPECIES[this.foe.id].cls), trick = !m.power || auto || this.plain && !m.fake || this.focus > 0 ? null : (m.fake ? 'stop' : (this.rng() < this.ring.tricks ? own : null));
    return { move, auto, trick, rings: (m.rings || []).map((r, i) => this.ringTime(r * pace * (!i && trick && TRICKS[trick].time || 1))) };
  }

  foeEstimate(move) {
    const m = FOE_MOVES[move];
    if (!m.power) return 0;
    const eff = typeEff(SPECIES[this.foe.id].cls, SPECIES[this.me.id].cls);
    const shield = Math.floor(HEROES[this.hero].def / 40) + (this.hero === 'joey' ? 2 : 0);
    const armor = Math.min(0.5, shield * 0.04 + (this.me.bonusDef || 0) * 0.05);
    let d = atkFor(this.foe) * m.power * POWER_FOE * (70 / classDef(this.me.id)) * eff * (1 - armor) * this.tactics * this.might;
    if (this.foeWeak > 0) d *= 0.65;
    if (this.foeGentle) d *= 0.6;
    if (this.giant) d *= 1 + Math.max(0, this.turns - GIANT_PATIENCE) * 0.04;     // nobody can wait a giant out
    return d;
  }

  foeHit(grade) {
    let d = 0, splash = 0, hung = false;
    const open = !this.guard && !(this.dodge > 0) && grade !== 'perfect', saved = open && this.shieldOfFaith;
    if (saved) this.shieldOfFaith = false;            // SHIELD OF FAITH: the first one just bounces off
    else if (open) {
      d = Math.max(1, Math.round(this.foeEstimate(this.move) * BLOCK_GRADE[grade]));
      // no giant knocks you out in one go: if you were still strong, you HANG ON with 1 health. (Only a BIG HIT that you do not block can)
      if (this.giant && d >= this.me.hp && this.me.hp > maxHpFor(this.me) * 0.5 && (grade === 'good' || this.move !== 'big')) { d = this.me.hp - 1; hung = true; }
      const wet = FOE_MOVES[this.move].splash;          // a wave gets everybody wet. (It never knocks out a friend who is waiting)
      if (wet) this.team.forEach(c => { if (c === this.me || c.hp <= 1) return; const w = Math.min(c.hp - 1, Math.max(1, Math.round(d * wet))); c.hp -= w; splash += w; });
    }
    this.me.hp = Math.max(0, this.me.hp - d);
    this._bit += d;
    let up = false;
    if (this.me.hp <= 0 && this.faith) { this.faith = false; up = 'faith'; }            // FAITHFULNESS: nobody stays down
    else if (this.me.hp <= 0 && this.helmet) { this.helmet = false; up = 'helmet'; }    // HELMET OF SALVATION: the same, once in every battle
    if (up) this.me.hp = Math.ceil(maxHpFor(this.me) / 2);
    return { dmg: d, down: this.me.hp <= 0, up, saved, splash, hung };
  }

  foeEnd(grades) {
    const m = FOE_MOVES[this.move], out = [];
    if (m.power) {
      const auto = this.guard || this.dodge > 0;
      if (this.guard) { this.addStars(1); out.push({ t: 'stars', n: 1 }); }
      else if (!auto) {
        const p = grades.filter(g => g === 'perfect').length;
        if (p) { this.addStars(1); out.push({ t: 'stars', n: 1 }); }
        if (m.fx === 'pop' && grades.includes('miss') && this.stars > 0) { this.addStars(-1); out.push({ t: 'pop' }); }
        if (m.fx === 'spook' && grades.includes('miss')) { this.spooked = true; out.push({ t: 'spooked' }); }
        if (m.fx === 'leech' && this._bit > 0) {
          const h = Math.min(this.foeMax - this.foeHp, this._bit);
          if (h > 0) { this.foeHp += h; out.push({ t: 'foeheal', n: h }); }
        }
      }
      if (!this.guard && this.dodge > 0) this.dodge--;
      this.guard = null;
      this.fill(auto ? ['good'] : grades);
    }
    if (this.focus > 0) this.focus--;
    if (this.foeBurn > 0 && this.foeHp > 0) {
      this.foeBurn--;
      const d = Math.max(2, Math.round(this.foeMax * 0.05));
      this.foeHp = Math.max(0, this.foeHp - d);
      out.push({ t: 'burned', n: d });
    }
    if (this.foeWeak > 0) this.foeWeak--;
    if (this.stunWall > 0) this.stunWall--;
    if (this.hideWall > 0) this.hideWall--;
    // eating grass makes it strong again. (A little less every time: the grass is running out)
    if (this.move === 'graze') { const h = Math.min(this.foeMax - this.foeHp, Math.round(this.foeMax * this.grass)); this.foeHp += h; this.grass *= 0.7; if (h > 0) out.push({ t: 'foeheal', n: h }); }
    this.poke = false;
    this.foeShield = this.move === 'shield' || !!m.wall;
    this.foeRest = this.move === 'rest';
    const wasCharged = this.foeCharged;
    this.foeCharged = this.move === 'charge';
    // what will it do next?
    if (this.boss && !this.angry && this.foeHp > 0 && this.foeHp < this.foeMax * 0.5) {
      this.angry = true; this.step = -1; this.foeCharged = false; out.push({ t: 'angry' });
    }
    const h = this.habit(), next = () => { this.step = (this.step + 1) % h.length; };
    const firstDizzy = this.move === 'dizzy' && this.start === 'surprise';   // surprised: it still means to do its first move
    if (!firstDizzy || this.step < 0) next();
    this.start = 'normal';
    if (h[this.step] === 'big' && !this.foeCharged) next();                  // no wind-up, no big hit
    if (this.move === 'dizzy' && wasCharged && h[this.step] === 'rest') next(); // being dizzy WAS its rest
    this.intent = h[this.step];
    this.swapped = false;
    return out;
  }

  // ---------- afterwards ----------
  // The XP goes to the WINNER: the friend who was in when you won (or made a new friend).
  // Beat somebody bigger than you? You learn a lot. Somebody much smaller? Only a little.
  // Lost against a giant? Everyone who dared to fight learns something: the closer you got, the more.
  get brave() { return 1 - this.foeHp / this.foeMax; }
  xpFor(c, how) {
    const L = this.foe.lvl, big = Math.max(0.35, Math.min(2, 1 + (L - c.lvl) * 0.08));
    return Math.round(L * 14 * big * (this.giant ? 5 : (this.boss ? 3 : (SPECIES[this.foe.id].blur ? 1.6 : 1))) * (how === 'friend' ? 0.8 : (how === 'lost' ? this.brave * 0.25 : 1)) * (this.hero === 'graham' ? 1.15 : 1));
  }
  rewards(how) {
    return (how === 'lost' ? [...this.fought] : [this.me]).map(c => { const amt = this.xpFor(c, how), from = c.lvl; gainXp(c, amt); return { c, amt, up: c.lvl > from, from }; });
  }
}
if (typeof module !== 'undefined') module.exports = { BattleCore, giantSize, giantOdds, ringFor, TRICKS };
