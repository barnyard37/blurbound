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
    this.team = o.team;
    this.me = o.team.find(c => c.hp > 0);
    this.foe = o.foe;
    const s = SPECIES[o.foe.id];
    this.boss = !!(o.boss || s.boss);
    this.foeMax = Math.round(maxHpFor(o.foe) * (s.boss ? 3.6 : (this.boss ? 3.2 : (s.blur ? 1.65 : 1))));
    this.might = (this.boss ? 1.45 : (s.blur ? 1.15 : 1)) * (1 + Math.max(0, o.foe.lvl - 6) * 0.035);   // rare and far-away ones hit harder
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
    this.foeShield = false; this.foeRest = false; this.foeCharged = false;
    this.foeDizzy = o.start === 'surprise' ? 1 : 0; this.foeStill = 0; this.foeGentle = false;
    this.foeWeak = 0; this.foeBurn = 0; this.stunWall = 0; this.treats = 0;
    this.assistUsed = false; this.swapped = false; this.angry = false;
    this.fought = new Set([this.me]);
    const h = this.habit();
    // usually starts at the top of its habit, sometimes part-way through
    const starts = h.map((m, i) => i).filter(i => !['big', 'rest'].includes(h[i]));
    this.step = this.boss || this.rng() < 0.5 ? 0 : starts[Math.floor(this.rng() * starts.length)];
    this.intent = o.start === 'ambush' ? 'hit' : h[this.step];
  }

  habit() {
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
  canUse(sid) { return this.stars >= SKILLS[sid].cost; }

  // Pay for a move. Tells the scene which rings to show.
  begin(sid) {
    const sk = SKILLS[sid];
    this.stars -= sk.cost;
    return { power: !!sk.power, rings: !sk.power ? [] : (sk.hits ? [720, 430, 430].slice(0, sk.hits) : [sk.cost >= 2 ? 860 : 720]) };
  }

  estimate(sid, grade) {
    const sk = SKILLS[sid];
    let d = atkFor(this.me) * sk.power * POWER_ME * (70 / classDef(this.foe.id)) * this.eff(sid) * HIT_GRADE[grade];
    d *= this.times * this.boost * (this.hero === 'foxpool' ? 1.15 : 1);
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
    if (sk.fx === 'guard') { this.guard = 'iron'; out.push({ t: 'guard' }); }
    if (sk.fx === 'dodge') { this.guard = 'ghost'; out.push({ t: 'ghost' }); }
    if (this.foeHp > 0) {
      if (sk.fx === 'stun') {
        if (worst === 'miss') out.push({ t: 'nostun', why: 'missed' });
        else if (this.stunWall > 0) out.push({ t: 'nostun', why: 'used to it' });
        else { this.foeDizzy = 1; this.stunWall = 3; out.push({ t: 'stun', lost: this.foeCharged }); }
      }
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
  canFruit(f) { return this.ready && this.fruits.includes(f) && !(f === 'kindness' && this.tooProud); }
  calmDown() {                            // no more BIG HIT
    const lost = this.foeCharged || this.intent === 'big'; this.foeCharged = false;
    if (this.intent === 'big') { const h = this.habit(); this.step = (this.step + 1) % h.length; this.intent = h[this.step]; }
    return lost;
  }
  // Using a fruit is free: you still get your move. (Only PATIENCE is your whole turn.)
  useFruit(f) {
    this.spirit = 0;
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
  get tooProud() { return this.boss && this.foeHp > this.foeMax * 0.5; }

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
      case 'dance': this.dodge = 2; return { t: 'dance' };
      case 'tactics': this.tactics = 0.7; return { t: 'tactics' };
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
    let move = this.intent;
    if (this.foeStill > 0) { this.foeStill--; move = 'still'; }
    else if (this.foeDizzy > 0) { this.foeDizzy--; move = 'dizzy'; }
    this.move = move;
    this._bit = 0;
    const m = FOE_MOVES[move];
    // quick creatures close the ring faster, slow ones slower
    const pace = 1.18 - (classSpd(this.foe.id) - 44) / 51 * 0.3;
    const auto = m.power ? (this.guard ? (this.guard === 'ghost' ? 'dodge' : 'guard') : (this.dodge > 0 ? 'dodge' : null)) : null;
    return { move, auto, rings: (m.rings || []).map(r => Math.round(r * pace)), fake: !!m.fake };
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
    return d;
  }

  foeHit(grade) {
    let d = 0;
    if (!this.guard && !(this.dodge > 0) && grade !== 'perfect') {
      d = Math.max(1, Math.round(this.foeEstimate(this.move) * BLOCK_GRADE[grade]));
    }
    this.me.hp = Math.max(0, this.me.hp - d);
    this._bit += d;
    const up = this.me.hp <= 0 && this.faith;   // FAITHFULNESS: nobody stays down
    if (up) { this.faith = false; this.me.hp = Math.ceil(maxHpFor(this.me) / 2); }
    return { dmg: d, down: this.me.hp <= 0, up };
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
    this.foeShield = this.move === 'shield';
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
  // Everyone on the team learns something, not just the one who fought.
  rewards(how) {
    const s = SPECIES[this.foe.id];
    const xp = Math.round(this.foe.lvl * 9 * (this.boss ? 3 : (s.blur ? 1.6 : 1)) * (how === 'friend' ? 0.8 : 1) * (this.hero === 'graham' ? 1.15 : 1));
    return this.team.map(c => {
      const amt = this.fought.has(c) ? xp : Math.round(xp * 0.6);
      const from = c.lvl;
      gainXp(c, amt);
      return { c, amt, up: c.lvl > from, from };
    });
  }
}
if (typeof module !== 'undefined') module.exports = { BattleCore };
