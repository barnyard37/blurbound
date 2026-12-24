// ============================================================
// THE WALKERS. Everybody in the world is a little 3D figure.
// The figures are made ahead of time (tools/walk) out of the real
// drawings. Each one has pictures from five sides (toward you,
// half sideways, sideways, half away, away; the left sides are
// mirrored), with 8 steps of a walk and 8 steps of a run.
// In here we only choose the right picture: which way is it going,
// how fast, and which foot is next?
// The feet follow how far it REALLY moved: push against a wall and
// it just stands there, like you would.
// No figure yet (a giant, or a drawing you dropped in yourself)?
// Then it is a flat paper puppet that hops from foot to foot.
// ============================================================
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SIDES = [20, 57, 107, 160];        // where one side ends and the next begins. 0 = toward you, 90 = sideways, 180 = away
const TURN = 840;                        // turning around: degrees in one second
const STAND = d => d, WALKING = (d, n) => 5 + d * 8 + n, RUNNING = (d, n) => 45 + d * 8 + n;   // where each picture is on the sheet

// ---------- the picture sheets: only the ones this place needs ----------
const Walks = {
  on: {},                                // id -> 'loading', 'ready' or 'no'
  has(id) { return this.on[id] === 'ready'; },
  want(id) {
    if (this.on[id] || !WALKS[id] || ART.mine[id]) return;
    this.on[id] = 'loading';
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => this.cutUp(id, im));
    im.onerror = () => { this.on[id] = 'no'; };
    im.src = 'assets/walk/' + id + '.webp';
  },
  cutUp(id, im) {
    const k = 'walk-' + id, f = WALKS[id].f; if (this.on[id] !== 'loading') return;
    if (!game.textures.exists(k)) {
      const t = game.textures.addImage(k, im);
      for (let i = 0; i * 6 < f.length; i++) { const p = i * 6, q = t.add(i, 0, f[p], f[p + 1], f[p + 2], f[p + 3]); q.customPivot = true; q.pivotX = f[p + 4] / f[p + 2]; q.pivotY = f[p + 5] / f[p + 3]; }   // the pivot is the ground under its feet
    }
    this.on[id] = 'ready';
  },
  // who are we going to see there?
  cast(map) {
    const M = MAPS[map], ids = [G.hero, ...G.team.filter(c => c.hp > 0).slice(0, 3).map(c => c.id), ...(M.commons || []), ...(M.who ? M.who() : [])];
    return [...new Set(ids)].filter(id => WALKS[id] && !ART.mine[id]);
  },
  // wait for them, but never too long: on slow internet they start flat and pop up later
  load(map, then) {
    const ids = this.cast(map), t0 = performance.now(), all = ids.filter(id => !this.has(id)).length;
    ids.forEach(id => { if (this.on[id] === 'no') delete this.on[id]; this.want(id); });
    const look = () => {
      const left = ids.filter(id => this.on[id] === 'loading').length, ms = performance.now() - t0;
      if (!left || ms > 9000) return then();
      if (ms > 400) UI.loading('Waking everybody up... ' + Math.round((1 - left / all) * 100) + '%');
      setTimeout(look, 30);
    };
    setTimeout(look, 40);
  },
  // somewhere new: forget the sheets nobody needs here (a phone does not have room for all of them)
  tidy(map) {
    const keep = this.cast(map).concat(Object.keys(HEROES), G.team.map(c => c.id));
    Object.keys(this.on).forEach(id => { if (this.has(id) && !keep.includes(id)) { game.textures.remove('walk-' + id); delete this.on[id]; } });
  },
};

class Puppet {
  constructor(scene, key, height, x, y, o) {
    o = o || {};
    this.scene = scene;
    this.x = x; this.y = y; this.z = 0; this.vz = 0;
    this.face = o.dir || 1; this.flip = this.face;      // paper: left or right
    this.want = o.to != null ? o.to : (o.dir || 0) * 40; this.turn = this.want; this.way = 0; this.d = -1;      // figure: any direction (0 = toward you, 90 = right, 180 = away, -90 = left)
    this.phase = Math.random() * 2; this.t = Math.random() * 9;
    this.sq = 0; this.sqv = 0;              // squash spring
    this.lean = 0; this.speed = 0; this.alpha = 1; this.float = o.float || 0; this.idleT = 9;
    this.runAt = o.runAt || 160; this.running = false; this.wings = true; this.hover = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-50);
    this.img = scene.add.image(x, y, key);
    this.stepped = false;
    this.setKey(key, height);
  }
  setKey(key, height) {
    this.key = key; this.id = key.replace(/^(cut|cri)-/, '').replace(/-s$/, ''); this.huge = !!(SPECIES[this.id] && SPECIES[this.id].giant); this.legs = this.huge ? null : undefined; this.fig = null; this.d = -1;
    if (height) this.h = height;
    this.hi = (!ART.mine[this.id] && WALKS[this.id] && WALKS[this.id].hi) || 1;         // ears and leaves stick out on top
    this.art = ART.face[this.id] || 1;      // which way the drawing looks
    this.img.setTexture(key).setOrigin(0.5, 0.985); this.base = this.h * this.hi / this.img.height; this.wide = this.img.width * this.base;
    Walks.want(this.id); this.figure(); this.draw();
  }
  // its sheet is here: from now on it is a real figure
  figure() { if (!this.fig && Walks.has(this.id)) { this.fig = WALKS[this.id]; this.wide = this.fig.f[2] * this.h / this.fig.tall; this.hover = this.fig.fly ? 10 : 0; } return this.fig; }

  look(dx, dy) {
    dy = dy || 0; if (Math.abs(dx) + Math.abs(dy) < 0.01) return;
    if (Math.abs(dx) > 0.01) this.face = dx > 0 ? 1 : -1;
    const to = Math.atan2(dx, dy) * 180 / Math.PI; if (to === this.want) return;
    // turn around the short way. A half turn? Then show your face on the way
    const far = ((to - this.turn + 900) % 360) - 180; this.want = to;
    this.way = Math.abs(far) < 150 ? Math.sign(far) : (this.way || (this.turn >= 0 ? -1 : 1));
  }
  hop(v) { if (this.z <= 0) { this.vz = v || 150; this.sqv += 3; } }
  boing(a) { this.sqv += a || 6; }

  // dist = how far it moved this frame, vx and vy = which way
  animate(dt, dist, vx, vy) {
    vx = vx || 0; vy = vy || 0; this.t += dt;
    const sp = dt > 0 ? dist / dt : 0, going = sp > 12, F = this.figure();
    this.speed += (sp - this.speed) * Math.min(1, dt * 14);
    this.stepped = false;
    if (F) this.feet(F, dt, going, vx, vy);
    else {
      this.side = Math.abs(vx) > sp * 0.45;            // walking sideways, or up and down?
      if (going) { const was = Math.floor(this.phase); this.phase += dist / (24 + Math.min(330, sp) * 0.1); if (Math.floor(this.phase) !== was) { this.stepped = true; this.sqv += 1.6 + this.speed * 0.006; } }
      else this.phase += (Math.round(this.phase) - this.phase) * Math.min(1, dt * 16);
      const df = this.face - this.flip; this.flip += Math.sign(df) * Math.min(Math.abs(df), dt * 13);
    }
    this.idleT = going ? 0 : this.idleT + dt;
    // jumps (surprise!, pounce, happy hops)
    if (this.vz || this.z > 0) {
      this.z += this.vz * dt; this.vz -= 900 * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.sqv += 5; this.stepped = true; }
    }
    // squash spring
    this.sqv += (-this.sq * 420 - this.sqv * 20) * dt;
    this.sq += this.sqv * dt * 1.4;
    this.sq = Math.max(-0.22, Math.min(0.22, this.sq));
    const leanTo = REDUCED ? 0 : Math.max(-1, Math.min(1, vx / 330)) * (F ? 0.045 : 0.13);
    this.lean += (leanTo - this.lean) * Math.min(1, dt * 10);
    this.draw();
  }

  feet(F, dt, going, vx, vy) {
    if (this.way) {
      const left = ((this.want - this.turn) * this.way + 720) % 360, step = dt * TURN * (going ? 1 : 0.7);
      if (left <= step || left > 350) { this.turn = this.want; this.way = 0; } else this.turn += this.way * step;
      if (this.turn > 180) this.turn -= 360; else if (this.turn <= -180) this.turn += 360;
    }
    this.running = going && this.speed > this.runAt - (this.running ? 25 : 0);
    if (F.fly) {
      this.phase += dt * F.fly * 2 * (1 + this.speed / 700);                                // wings flap all the time
      this.hover += ((this.asleep || !this.wings ? 0 : (this.pant ? 3 : 10)) - this.hover) * Math.min(1, dt * 6);
    } else if (going) {
      // long legs take long steps. Faster = quicker feet, up to a point; then the steps get longer
      const step = F.hop ? 27 : 2 * F.leg * this.h * Math.sin(F.A * Math.PI / 180), long = step * (this.running ? 1.4 : 1), most = F.hop ? 5.4 : (this.running ? 9.2 : 7.4);
      if (this.idleT > 0.1) this.phase = Math.floor(this.phase / 2) * 2 + 0.5;              // off you go: legs together, then a big step
      const beat = p => F.hop ? Math.floor(p / 2 + 0.15) : Math.floor(p), was = beat(this.phase);
      const back = Math.cos(Math.atan2(vx, vy) - this.turn * Math.PI / 180) < -0.3 ? -1 : 1;     // walking backward? Then the feet do too
      this.phase += back * dt * most * (1 - Math.exp(-this.speed / (long * most)));
      if (beat(this.phase) !== was) { this.stepped = true; if (this.running) this.sqv += 1.2; }
    }
    if (this.phase < 0) this.phase += 2000;
  }

  draw() {
    const F = this.fig, im = this.img; if (!F) return this.drawFlat();
    // which side do we see? (a bit sticky, so it does not flicker between two sides)
    const a = Math.abs(this.turn); let d = this.d;
    if (d < 0 || a < (d ? SIDES[d - 1] - 7 : -1) || a > (d < 4 ? SIDES[d] + 7 : 181)) { d = 0; while (d < 4 && a > SIDES[d]) d++; this.d = d; }
    const left = this.turn < 0 && d > 0 && d < 4, n = Math.floor(this.phase * 4) % 8, moving = this.speed > 14 && this.idleT < 0.1;
    let f = STAND(d);
    if (F.f.length > 30) {
      if (F.fly) { if (!this.asleep && this.wings) f = (this.running ? RUNNING : WALKING)(d, n); }
      else if (this.z > 3) f = RUNNING(d, F.hop ? 4 : 0);                                    // a big leap: legs wide
      else if (moving) f = (this.running ? RUNNING : WALKING)(d, n);
      else if (this.idleT < 0.07) f = WALKING(d, n < 4 ? 2 : 6);                             // stopping: feet together first
    }
    const k = this.h / F.tall, key = 'walk-' + this.id;
    if (im.texture.key !== key || im.frame.name !== f) im.setTexture(key, f);
    const breathe = this.speed < 12 ? Math.sin(this.t * (this.pant ? 12 : (this.asleep ? 1.7 : 2.6))) * (this.pant ? 0.045 : (this.asleep ? 0.035 : 0.014)) : 0;
    const bob = this.float || this.hover > 1 ? Math.sin(this.t * 2.2) * Math.min(4, (this.float || 0) + this.hover * 0.3) : 0;
    const up = this.z + (this.float || this.hover) + bob;
    im.setPosition(this.x, this.y - up).setScale(k * (left ? -1 : 1) * (1 + this.sq * 0.8), k * (1 - this.sq + breathe));
    im.rotation = this.lean + (this.asleep ? 0.16 : 0);
    this.finish(up);
  }
  drawFlat() {
    const run = Math.min(1, this.speed / 330), going = this.speed > 14 && !this.float, im = this.img;
    // pick the right stepping picture (made the first time somebody walks)
    if ((going || this.z > 3) && this.legs === undefined) this.legs = walkTexture(this.scene, this.key);
    const legs = !!this.legs;
    if (legs && this.z > 3) im.setTexture(this.legs, 2);                                   // a big leap: legs wide
    else if (legs && going) { const n = Math.floor(((this.phase + 0.5) / 2 % 1) * STEPS + 0.5) % STEPS; im.setTexture(this.legs, n + (this.side ? 0 : STEPS)); }
    else if (im.texture.key !== this.key) im.setTexture(this.key);
    const hop = Math.abs(Math.sin(Math.PI * this.phase)) * (going ? (legs ? 1.5 + run * 4 : 3 + run * 7) : (legs ? 0 : 2));
    const sway = Math.sin(Math.PI * this.phase) * (REDUCED ? 0.02 : (legs ? 0.03 + run * 0.025 : 0.05 + run * 0.045)) * Math.min(1, this.speed / 60);
    const breathe = this.speed < 12 ? Math.sin(this.t * (this.pant ? 12 : (this.asleep ? 1.7 : 2.6))) * (this.pant ? 0.05 : (this.asleep ? 0.035 : (this.huge ? 0.02 : 0.014))) : 0;
    const bob = this.float ? this.float + Math.sin(this.t * 2.2) * 4 : 0;
    const up = this.z + hop + bob;
    const f = this.huge ? this.face : (Math.abs(this.flip) < 0.12 ? 0.12 * Math.sign(this.flip || 1) : this.flip);
    im.setPosition(this.x, this.y - up).setScale(this.base * f * this.art * (1 + this.sq * 0.8), this.base * (1 - this.sq + breathe));
    im.rotation = this.lean + sway + (this.asleep ? 0.2 : 0);
    this.finish(up);
  }
  finish(up) {
    this.img.setDepth(this.y); this.img.alpha = this.alpha;
    const s = Math.max(0.5, 1 - up / 90), sw = Math.min(this.wide, this.h * 0.95) * 0.78;     // a flat shadow, right under the feet
    this.shadow.setPosition(this.x, this.y - 2).setScale(sw / this.shadow.width * s, this.h * 0.19 / this.shadow.height * s);
    this.shadow.alpha = 0.5 * this.alpha * s;
  }
  setVisible(v) { this.img.setVisible(v); this.shadow.setVisible(v); return this; }
  destroy() { this.img.destroy(); this.shadow.destroy(); this.dead = true; }
  get top() { return this.y - this.h * this.hi - this.z - (this.float || (this.fig ? this.hover : 0)); }
}
