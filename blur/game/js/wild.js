// ============================================================
// WILD CREATURES. Every kind acts in its own way, so walking
// around is already half the game:
//   POUNCE on one      = SURPRISE  (you start with 3 stars, it is dizzy)
//   get CAUGHT by one  = AMBUSH    (it goes first)
//   just bump into it  = a normal battle
// ============================================================
const WILD_R = 11;

const BRAIN_OF = {                       // by kind
  Sour: 'shy', Leaf: 'backoff', Water: 'curious', Rock: 'sleepy', Spark: 'zoomer',
  Ember: 'chaser', Swift: 'racer', Shadow: 'creeper', Spirit: 'blinker',
};
const WILD_TIP = {                       // shown the first time you meet a kind
  shy:     'is shy! Chase it until it is out of breath, then POUNCE!',
  backoff: 'just backs away. Run right up and POUNCE!',
  curious: 'is curious. Stand still and it comes to you!',
  sleepy:  'is asleep. Walk softly... running wakes it up grumpy!',
  zoomer:  'zooms at you in a straight line. Step aside, then POUNCE!',
  chaser:  'will chase you! Keep running until it gets tired.',
  racer:   'runs in circles. Wait until it stops to breathe.',
  creeper: 'sneaks up when you look away. Turn around to freeze it!',
  blinker: 'blinks away. After two blinks it is tired.',
};

class Wild {
  constructor(W, id, x, y, lvl, o) {
    o = o || {};
    const s = SPECIES[id];
    this.W = W; this.id = id; this.lvl = lvl;
    this.key = o.key || null; this.boss = !!o.boss; this.rare = !!(s.blur || o.rare); this.wander = !!o.wander;
    this.name = o.name || s.name;
    this.brain = o.brain || BRAIN_OF[s.cls];
    const p = o.still ? { x, y } : W.nav.nudge(x, y, WILD_R + 2);
    this.x = p.x; this.y = p.y; this.home = { x: p.x, y: p.y };
    this.pup = new Puppet(W, worldKey(id), worldHeight(id, this.boss), this.x, this.y, { to: rand(-180, 180) });
    this.vx = 0; this.vy = 0; this.a = rand(0, 6.28); this.hand = Math.random() < 0.5 ? 1 : -1;
    this.st = 'calm'; this.t = rand(0.3, 2); this.fresh = true; this.n = 0;
    this.touch = true;                   // can you bump into it right now?
    this.danger = false;                 // is it hunting you right now?
    this.d = 999; this.mood = 0;
    if (Wild.SETUP[this.brain]) Wild.SETUP[this.brain](this);
    this.tag = null;
  }

  go(st, secs) { this.st = st; this.t = secs || 0; this.fresh = true; }
  // true once, the first frame of a new state
  get enter() { const f = this.fresh; this.fresh = false; return f; }

  // Walk in a direction, feeling for walls and leaning round them
  walk(ax, ay, speed, dt, snap) {
    const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l;
    const n = this.W.nav, ahead = 22 + speed * 0.09, need = WILD_R + 3;
    if (n.dist(this.x + ax * ahead, this.y + ay * ahead) < need) {
      for (const turn of [0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6]) {
        const s = Math.sin(turn * this.hand), c = Math.cos(turn), bx = ax * c - ay * s, by = ax * s + ay * c;
        if (n.dist(this.x + bx * ahead, this.y + by * ahead) >= need) { ax = bx; ay = by; if (Math.abs(turn) < 1) this.hand = Math.sign(turn * this.hand); break; }
      }
    }
    const k = Math.min(1, dt * (snap || 8));
    this.vx += (ax * speed - this.vx) * k; this.vy += (ay * speed - this.vy) * k;
  }
  halt(dt) { const k = Math.min(1, dt * 12); this.vx -= this.vx * k; this.vy -= this.vy * k; }
  roam(dt, speed) {
    if (this.t <= 0) {
      this.mood = !this.mood; this.t = this.mood ? rand(0.7, 1.9) : rand(0.9, 2.6);
      const far = Math.hypot(this.home.x - this.x, this.home.y - this.y) > 190;
      this.a = far ? Math.atan2(this.home.y - this.y, this.home.x - this.x) + rand(-0.5, 0.5) : rand(0, 6.28);
    }
    if (this.mood) this.walk(Math.cos(this.a), Math.sin(this.a), speed || 58, dt); else this.halt(dt);
  }
  puff(dt) { this.halt(dt); this.pup.pant = true; if ((this.sweat = (this.sweat || 0) - dt) <= 0) { this.sweat = 0.75; this.W.emote(this.pup, 'sweat', 0.7); } }
  // is the hero looking this way?
  get seen() { const h = this.W; return (this.x - h.hero.x) * h.dir.x + (this.y - h.hero.y) * h.dir.y > this.d * 0.15; }

  update(dt, live) {
    const h = this.W.hero, p = this.pup;
    const dx = h.x - this.x, dy = h.y - this.y; let d = this.d = Math.hypot(dx, dy) || 0.01;
    if (!this.W.awake) d = Math.max(d, 700);              // you just got here: it has not noticed you yet
    p.pant = false; this.danger = false; this.touch = true;
    if (live) {
      this.t -= dt;
      if (this.stun > 0) { this.stun -= dt; this.halt(dt); this.touch = this.stun <= 0; }
      else Wild.BRAINS[this.brain](this, dt, dx, dy, d, h);
    } else { this.vx = this.vy = 0; }
    const q = { x: this.x, y: this.y };
    if (this.vx || this.vy) {
      if (this.ghost) { q.x += this.vx * dt; q.y += this.vy * dt; } else this.W.nav.move(q, this.vx * dt, this.vy * dt, WILD_R);
    }
    const moved = Math.hypot(q.x - this.x, q.y - this.y);
    this.x = q.x; this.y = q.y; p.x = q.x; p.y = q.y;
    if (this.stare) p.look(dx, dy); else if (Math.hypot(this.vx, this.vy) > 14) p.look(this.vx, this.vy); else if (this.watch) p.look(dx, dy);
    p.animate(dt, moved, this.vx, this.vy);
    if (p.stepped && d < 420 && this.W.onScreen(this.x, this.y) && p.speed > 160) this.W.dust(this.x, this.y, 0.6);
    this.showTag(d);
  }

  // name + level over its head when you are close: green = easy, red = careful!
  showTag(d) {
    const want = d < 260 && !this.hidden && this.pup.alpha > 0.5;
    if (want && !this.tag) this.tag = this.W.tagFor(this);
    if (this.tag) {
      this.tag.setVisible(want && !this.W.busy);
      if (want) { this.tag.setPosition(this.x, this.pup.top - 5); this.tag.setAlpha(clampN((280 - d) / 80, 0, 1)); }
    }
  }
  destroy() { this.pup.destroy(); if (this.tag) this.tag.destroy(); (this.extra || []).forEach(e => e.destroy()); this.gone = true; }
}

// ------------------------------------------------------------
Wild.SETUP = {
  sleepy(w) { w.go('sleep', rand(0, 1.4)); },
  glider(w) { w.pup.float = 44; w.a = 0; w.go('fly', 3.2); },
  zip(w) {   // a race track around home that never runs into a tree
    w.track = [];
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, p = w.W.nav.nudge(w.home.x + Math.cos(a) * 215, w.home.y + Math.sin(a) * 125, 15); w.track.push(p); }
    w.lap = 0; w.go('lap');
  },
  clif(w) {
    w.hidden = true; w.pup.setVisible(false);
    w.rock = w.W.add.image(w.x, w.y, 'boulder').setOrigin(0.5, 0.96); w.rock.setScale(50 / w.rock.height).setDepth(w.y);
    w.eyes = w.W.add.image(w.x, w.y - 22, 'eyes').setScale(0.3).setDepth(w.y + 1).setVisible(false);
    w.extra = [w.rock, w.eyes]; w.go('rock', 2);
  },
  bichu(w) {   // three of them. Only the real one has a shadow!
    w.fakes = [0, 1].map(() => { const p = new Puppet(w.W, smallKey('bichu'), worldHeight('bichu'), w.x, w.y); p.shadow.destroy(); p.shadow = { width: 64, height: 32, setPosition() { return this; }, setScale() { return this; }, setVisible() {}, destroy() {} }; return p; });
    w.extra = w.fakes; w.slot = Math.floor(rand(0, 3)); w.spin = 0; w.pup.float = 0; w.go('dance', 0);
  },
  boss(w) { w.pup.look(0, 1); w.watch = true; },
};

Wild.BRAINS = {
  // ---- SWEET: runs away, gets tired ----
  shy(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.roam(dt); if (d < 170) { w.go('notice', 0.32); w.W.emote(w.pup, '!', 0.5); w.pup.hop(130); } }
    else if (w.st === 'notice') { w.halt(dt); w.pup.look(dx, dy); if (w.t <= 0) w.go('flee', 1.5); }
    else if (w.st === 'flee') { if (w.enter) w.a = Math.atan2(-dy, -dx) + rand(-0.4, 0.4); w.a += Math.sin(w.t * 7) * dt * 2.2; w.walk(-dx / d * 0.75 + Math.cos(w.a) * 0.5, -dy / d * 0.75 + Math.sin(w.a) * 0.5, 268, dt); if (w.t <= 0) w.go(d < 420 ? 'tired' : 'calm', 2.4); }
    else { w.puff(dt); if (w.t <= 0) w.go(d < 150 ? 'flee' : 'calm', 1.3); }
  },
  // ---- LEAF: backs away slowly, watching you ----
  backoff(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.watch = w.stare = false; w.roam(dt, 48); if (d < 135) { w.go('back', 2.6); w.W.emote(w.pup, '?', 0.6); } }
    else { w.walk(-dx, -dy, d < 60 ? 150 : 84, dt); w.watch = w.stare = true; if (w.t <= 0 || d > 220) w.go('calm', 1.5); }
  },
  // ---- WATER: comes to say hello ----
  curious(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.watch = false; w.roam(dt); if (d < 250 && w.t < 0.6) { w.go('hello', 7); w.W.emote(w.pup, '?', 0.7); } }
    else if (w.st === 'hello') {
      w.watch = true;
      if (w.W.dashing || (w.W.speed > 290 && d < 110)) { w.go('eek', 0.8); w.W.emote(w.pup, '!', 0.4); return; }
      if (d > 74) w.walk(dx, dy, 128, dt); else { w.halt(dt); if (Math.random() < dt * 1.4) w.pup.hop(140); if (Math.random() < dt * 0.35) w.W.emote(w.pup, 'paw', 0.8); }
      if (w.t <= 0 || d > 340) w.go('calm', 2.5);
    } else { w.walk(-dx, -dy, 235, dt); if (w.t <= 0) w.go('calm', 1.2); }
  },
  // ---- ROCK: asleep. Running wakes it up ----
  sleepy(w, dt, dx, dy, d) {
    if (w.st === 'sleep') {
      w.halt(dt); w.pup.asleep = true;
      if (w.t <= 0) { w.t = 1.5; if (d < 420) w.W.emote(w.pup, 'z', 1.3); }
      if (d < 135 && w.W.speed > 262 && !w.W.dashing) { w.go('wake', 0.55); w.pup.asleep = false; w.W.emote(w.pup, '!', 0.6); w.pup.hop(170); Snd.notice(); }
    } else if (w.st === 'wake') { w.halt(dt); w.pup.look(dx, dy); if (w.t <= 0) w.go('grumpy', 2.8); }
    else if (w.st === 'grumpy') { w.danger = true; w.walk(dx, dy, 178, dt); if (w.t <= 0 || d > 330) w.go('tired', 1.6); }
    else { w.puff(dt); if (w.t <= 0) w.go('sleep', 0.8); }
  },
  // ---- SPARK: aims, then zooms in a straight line ----
  zoomer(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.roam(dt, 66); if (d < 215) { w.go('aim', 0.62); w.W.emote(w.pup, '!', 0.55); if (d < 260) Snd.notice(); } }
    else if (w.st === 'aim') { w.halt(dt); w.pup.look(dx, dy); w.pup.sq = Math.sin(w.t * 60) * 0.05 - 0.05; if (w.t > 0.16) { w.zx = dx / d; w.zy = dy / d; } if (w.t <= 0) w.go('zoom', 0.62); }
    else if (w.st === 'zoom') { w.danger = true; w.vx = w.zx * 455; w.vy = w.zy * 455; if (Math.random() < dt * 30) w.W.spark(w.x, w.y - 16, 0xffd93b); if (w.t <= 0) w.go('tired', 1.7); }
    else { w.puff(dt); if (w.t <= 0) w.go('calm', 0.9); }
  },
  // ---- EMBER: chases you ----
  chaser(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.roam(dt); if (d < 235) { w.go('notice', 0.42); w.W.emote(w.pup, '!', 0.5); w.pup.hop(150); Snd.notice(); } }
    else if (w.st === 'notice') { w.halt(dt); w.pup.look(dx, dy); if (w.t <= 0) w.go('chase', 3.1); }
    else if (w.st === 'chase') { w.danger = true; w.walk(dx, dy, 246, dt, 5); if (Math.random() < dt * 8) w.W.spark(w.x, w.y - 10, 0xff8a3c); if (w.t <= 0 || d > 460) w.go('tired', 2.2); }
    else { w.puff(dt); if (w.t <= 0) w.go('calm', 1); }
  },
  // ---- SWIFT: loops around, stops to breathe ----
  racer(w, dt, dx, dy, d) {
    if (w.st === 'calm') { if (w.enter) { w.a = rand(0, 6.28); w.t = rand(2, 3); } w.a += dt * 2.1 * w.hand; w.walk(Math.cos(w.a), Math.sin(w.a), d < 260 ? 312 : 215, dt); if (w.t <= 0) w.go('tired', 2); }
    else { w.puff(dt); if (w.t <= 0) w.go('calm', 2.5); }
  },
  // ---- SHADOW: creeps closer when you are not looking ----
  creeper(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.pup.alpha += (1 - w.pup.alpha) * Math.min(1, dt * 4); w.roam(dt, 50); if (d < 300) w.go('stalk', 8); }
    else if (w.st === 'stalk') {
      const seen = w.seen; w.watch = true;
      w.pup.alpha += ((seen ? 0.62 : 1) - w.pup.alpha) * Math.min(1, dt * 7);
      if (seen) { w.halt(dt); w.vx = w.vy = 0; } else { w.danger = d < 200; w.walk(dx, dy, 152, dt, 10); }
      if (w.t <= 0 || d > 420) { w.go('calm', 3); w.watch = false; }
    }
  },
  // ---- SPIRIT: blinks away twice, then it is tired ----
  blinker(w, dt, dx, dy, d) {
    w.pup.float = 7;
    if (w.st === 'calm') { w.pup.alpha += (1 - w.pup.alpha) * Math.min(1, dt * 8); w.roam(dt, 52); if (d < 118) w.go(w.n < 2 ? 'blink' : 'tired', w.n < 2 ? 0.22 : 2.8); }
    else if (w.st === 'blink') {
      w.touch = false; w.halt(dt); w.pup.alpha = Math.max(0, w.t / 0.22);
      if (w.t <= 0) {
        w.n++; w.W.poof(w.x, w.y - 18, 5, 0xbfe6f0);
        for (let i = 0; i < 14; i++) { const a = rand(0, 6.28), r = rand(150, 215), x = w.W.hero.x + Math.cos(a) * r, y = w.W.hero.y + Math.sin(a) * r; if (w.W.nav.free(x, y, 14)) { w.x = x; w.y = y; break; } }
        w.home = { x: w.x, y: w.y }; w.go('calm', 1); Snd.whoosh();
      }
    } else { w.pup.alpha = 1; w.puff(dt); if (w.t <= 0) { w.n = 0; w.go('calm', 1); } }
  },

  // ============ THE RARE BLURS: each one is a little puzzle ============
  // CHU: a real chase. Runs, puffs, runs again, then is properly tired
  chu(w, dt, dx, dy, d) {
    if (w.st === 'calm') { w.roam(dt); if (d < 205) { w.go('notice', 0.4); w.W.emote(w.pup, '!', 0.5); w.pup.hop(170); Snd.notice(); } }
    else if (w.st === 'notice') { w.halt(dt); w.pup.look(dx, dy); if (w.t <= 0) { w.n = 0; w.go('flee', 1.25); } }
    else if (w.st === 'flee') { if (w.enter) w.a = rand(-0.9, 0.9); const a = Math.atan2(-dy, -dx) + w.a * Math.sin(w.t * 5); w.walk(Math.cos(a), Math.sin(a), 300, dt); if (w.t <= 0) { w.n++; w.go('tired', w.n >= 3 ? 3.4 : 0.95); } }
    else { w.puff(dt); if (w.t <= 0) { if (w.n >= 3) w.n = 0; w.go(d < 260 ? 'flee' : 'calm', 1.25); } }
  },
  // GLIDER: circles in the sky, lands to recharge
  glider(w, dt, dx, dy, d) {
    if (w.st === 'fly') {
      w.ghost = true; w.touch = false; w.a += dt * 1.55;
      const tx = w.home.x + Math.cos(w.a) * 135, ty = w.home.y + Math.sin(w.a) * 82;
      w.vx = (tx - w.x) * 5; w.vy = (ty - w.y) * 5; w.pup.float += (46 - w.pup.float) * Math.min(1, dt * 3);
      if (Math.random() < dt * 9) w.W.spark(w.x + rand(-14, 14), w.y - 60, 0xffe45c);
      if (w.t <= 0) { w.go('land', 0.45); const p = w.W.nav.nudge(w.x, w.y, WILD_R + 3); w.lx = p.x; w.ly = p.y; }
    } else if (w.st === 'land') { w.touch = false; w.vx = (w.lx - w.x) * 8; w.vy = (w.ly - w.y) * 8; w.pup.float += (0 - w.pup.float) * Math.min(1, dt * 9); if (w.t <= 0) { w.ghost = false; w.pup.float = 0; w.pup.wings = false; w.pup.boing(8); w.W.poof(w.x, w.y, 6); w.go('charge', 3); } }
    else if (w.st === 'charge') { w.puff(dt); if (Math.random() < dt * 12) w.W.spark(w.x + rand(-20, 20), w.y - rand(5, 50), 0xffe45c); if (w.t <= 0) { w.pup.wings = true; w.go('fly', 4.2); } }
  },
  // ZIP: laps at crazy speed. Nobody can catch that. Then... huff... puff...
  zip(w, dt, dx, dy, d) {
    if (w.st === 'lap') {
      w.ghost = true; w.touch = false;
      const N = w.track.length, i = Math.floor(w.lap) % N, a = w.track[i], b = w.track[(i + 1) % N], f = w.lap % 1;
      const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
      if (dt > 0) { w.vx = (x - w.x) / dt; w.vy = (y - w.y) / dt; const s = Math.hypot(w.vx, w.vy); if (s > 640) { w.vx *= 640 / s; w.vy *= 640 / s; } }
      w.lap += dt * 560 / Math.max(6, Math.hypot(b.x - a.x, b.y - a.y));
      if (d < 36 && !w.zoomed) { w.zoomed = true; Snd.whoosh(); w.W.float(w.W.hero.x, w.W.hero.y - 70, 'TOO FAST!', '#ffffff'); w.W.hero.boing(9); }
      if (w.lap > N * 2.15) { w.lap = w.lap % N; w.zoomed = false; w.go('tired', 3.1); w.ghost = false; const p = w.W.nav.nudge(w.x, w.y, WILD_R + 2); w.x = p.x; w.y = p.y; w.vx *= 0.3; w.vy *= 0.3; }
    } else { w.puff(dt); if (w.t <= 0) w.go('lap'); }
  },
  // SHADOW MOUSE: only comes when your back is turned
  mouse(w, dt, dx, dy, d) {
    const P = w.pup, seen = w.seen;
    if (w.st === 'calm') { P.alpha += (0.3 - P.alpha) * Math.min(1, dt * 3); w.touch = d < 26; w.roam(dt, 40); if (d < 380) w.go('stalk', 99); }
    else if (w.st === 'stalk') {
      w.watch = true;
      if (seen && d < 150 && !w.spot) { w.spot = true; w.go('caught', 1.15); w.W.emote(P, '!', 0.7); P.hop(200); P.alpha = 1; Snd.gotcha(); return; }
      if (seen) { P.alpha += (0.22 - P.alpha) * Math.min(1, dt * 8); w.touch = false; w.halt(dt); }
      else { P.alpha += (1 - P.alpha) * Math.min(1, dt * 5); w.walk(dx, dy, 168, dt, 9); w.danger = d < 120; w.spot = false; }
      if (d > 620) w.go('calm', 2);
    } else if (w.st === 'caught') { w.halt(dt); P.alpha = 1; if (w.t <= 0) w.go('sink', 0.3); }
    else { // slips into the ground and comes up behind you
      w.touch = false; P.alpha = Math.max(0, w.t / 0.3);
      if (w.t <= 0) {
        w.W.poof(w.x, w.y, 5, 0x6c5ce7);
        const b = Math.atan2(-w.W.dir.y, -w.W.dir.x);
        for (let i = 0; i < 16; i++) { const a = b + rand(-0.7, 0.7) * (1 + i / 5), r = rand(230, 300), x = w.W.hero.x + Math.cos(a) * r, y = w.W.hero.y + Math.sin(a) * r; if (w.W.nav.free(x, y, 14)) { w.x = x; w.y = y; break; } }
        w.spot = false; w.go('stalk', 99);
      }
    }
  },
  // CLIF: a boulder. A boulder that blinks.
  clif(w, dt, dx, dy, d) {
    if (w.st === 'rock') {
      w.touch = false; w.halt(dt);
      const blink = w.t < 0.9; w.eyes.setVisible(blink && d < 460 && (w.t > 0.32 || w.t < 0.2));
      if (w.t <= 0) w.t = rand(1.6, 3);
      if (w.W.dashing && d < 48) { w.reveal(true); }
      else if (d < 40 && w.W.speed > 80) w.rock.x = w.x + Math.sin(w.W.clock * 50) * 1.2; else w.rock.x = w.x;
    } else if (w.st === 'pop') { w.halt(dt); w.touch = false; if (w.t <= 0) w.W.fight(w, w.how); }
    else { w.roam(dt, 30); }
  },
  // BICHU: three mirages dance. Which one is real?
  bichu(w, dt, dx, dy, d) {
    w.ghost = true; w.touch = false;
    if (w.st === 'dance') {
      w.spin += dt * (d < 200 ? 0.5 : 0.9);
      const at = i => { const a = w.spin + i * Math.PI * 2 / 3; return { x: w.home.x + Math.cos(a) * 96, y: w.home.y + Math.sin(a) * 58 }; };
      const me = at(w.slot); w.vx = (me.x - w.x) * 6; w.vy = (me.y - w.y) * 6; w.touch = true;
      let k = 0;
      for (let i = 0; i < 3; i++) if (i !== w.slot) {
        const f = w.fakes[k++], q = at(i), bx = f.x, by = f.y;
        f.x += (q.x - f.x) * Math.min(1, dt * 6); f.y += (q.y - f.y) * Math.min(1, dt * 6); f.alpha += (0.92 - f.alpha) * Math.min(1, dt * 4); f.look(f.x - bx, f.y - by);
        f.animate(dt, Math.hypot(f.x - bx, f.y - by), 0, 0);
        const hd = Math.hypot(w.W.hero.x - f.x, w.W.hero.y - f.y);
        if (hd < (w.W.dashing ? 44 : 27)) { w.W.poof(f.x, f.y - 24, 12, 0xbfe6f0); w.W.float(f.x, f.y - 62, 'A MIRAGE!', '#dff6ff'); Snd.whoosh(); w.go('shuffle', 0.7); return; }
      }
    } else { w.pup.alpha = Math.abs(w.t - 0.35) / 0.35; w.fakes.forEach(f => { f.alpha = w.pup.alpha; f.animate(dt, 0, 0); }); if (w.t < 0.35 && w.enter) { w.slot = (w.slot + 1 + Math.floor(rand(0, 2))) % 3; w.spin += 1; } if (w.t <= 0) { w.pup.alpha = 1; w.go('dance', 0); } }
  },
  // BOSSES: stand tall and wait for you
  boss(w, dt, dx, dy, d) {
    w.halt(dt); w.pup.look(dx, dy); w.touch = false;
    if (Math.random() < dt * 5 && d < 420) w.W.spark(w.x + rand(-26, 26), w.y - rand(0, 70), parseInt(SPECIES[w.id].color.slice(1), 16));
    const far = SPECIES[w.id].giant ? 150 : 118; if (d < far && !w.met) { w.met = true; w.W.bossTalk(w); }
    if (d > far + 142) w.met = false;
  },
};

// Clif throws off the disguise
Wild.prototype.reveal = function (pounced) {
  if (this.st !== 'rock') return;
  this.hidden = false; this.pup.setVisible(true); this.rock.setVisible(false); this.eyes.setVisible(false);
  this.W.poof(this.x, this.y - 20, 14, 0xb4bac0); Snd.crack(); this.pup.hop(210); this.W.float(this.x, this.y - 84, 'IT WAS CLIF!', '#ffffff');
  this.how = pounced ? 'surprise' : 'normal'; this.go('pop', 0.75);
};
const RARE_BRAIN = { chu: 'chu', glider: 'glider', zip: 'zip', shadowmouse: 'mouse', clif: 'clif', bichu: 'bichu', purple: 'boss' };
