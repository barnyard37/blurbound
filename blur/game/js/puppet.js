// ============================================================
// PAPER PUPPETS. Every walker in the world is a paper cut-out.
// It hops from foot to foot, leans into turns, flips like paper
// when it changes direction, and squashes a little when it lands.
// The hop is driven by how far it REALLY moved: push against a
// wall and it just stands there, like you would.
// ============================================================
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

class Puppet {
  constructor(scene, key, height, x, y, o) {
    o = o || {};
    this.scene = scene; this.key = key; this.h = height;
    this.x = x; this.y = y; this.z = 0; this.vz = 0;
    this.art = o.face || 1;                 // which way the drawing looks
    this.face = o.dir || 1; this.flip = this.face;
    this.phase = Math.random() * 2; this.t = Math.random() * 9;
    this.sq = 0; this.sqv = 0;              // squash spring
    this.lean = 0; this.speed = 0; this.alpha = 1; this.float = o.float || 0; this.idleT = 0;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-50);
    this.img = scene.add.image(x, y, key).setOrigin(0.5, 0.985);
    this.base = height / this.img.height; this.wide = this.img.width;
    this.stepped = false;
    this.draw(0);
  }
  setKey(key, height) {
    this.key = key; this.legs = undefined; if (height) this.h = height;
    this.img.setTexture(key); this.base = this.h / this.img.height; this.wide = this.img.width;
  }
  look(dx) { if (Math.abs(dx) > 0.01) this.face = dx > 0 ? 1 : -1; }
  hop(v) { if (this.z <= 0) { this.vz = v || 150; this.sqv += 3; } }
  boing(a) { this.sqv += a || 6; }

  // dist = how far it moved this frame, vx = sideways speed
  animate(dt, dist, vx) {
    this.t += dt;
    const sp = dt > 0 ? dist / dt : 0;
    this.speed += (sp - this.speed) * Math.min(1, dt * 14);
    this.side = Math.abs(vx || 0) > sp * 0.45;            // walking sideways, or up and down?
    this.stepped = false;
    const going = sp > 12;
    if (going) {
      this.idleT = 0;
      const stride = 24 + Math.min(330, sp) * 0.1;     // longer steps when running
      const was = Math.floor(this.phase);
      this.phase += dist / stride;
      if (Math.floor(this.phase) !== was) { this.stepped = true; this.sqv += 1.6 + this.speed * 0.006; }
    } else {
      this.idleT += dt;
      // settle onto both feet
      const to = Math.round(this.phase);
      this.phase += (to - this.phase) * Math.min(1, dt * 16);
    }
    // jumps (surprise!, pounce, happy hops)
    if (this.vz || this.z > 0) {
      this.z += this.vz * dt; this.vz -= 900 * dt;
      if (this.z <= 0) { this.z = 0; this.vz = 0; this.sqv += 5; this.stepped = true; }
    }
    // squash spring
    this.sqv += (-this.sq * 420 - this.sqv * 20) * dt;
    this.sq += this.sqv * dt * 1.4;
    this.sq = Math.max(-0.22, Math.min(0.22, this.sq));
    const leanTo = REDUCED ? 0 : Math.max(-1, Math.min(1, (vx || 0) / 330)) * 0.13;
    this.lean += (leanTo - this.lean) * Math.min(1, dt * 10);
    // paper flip
    const df = this.face - this.flip;
    this.flip += Math.sign(df) * Math.min(Math.abs(df), dt * 13);
    this.draw(dt);
  }

  draw() {
    const run = Math.min(1, this.speed / 330), going = this.speed > 14 && !this.float, im = this.img;
    // pick the right stepping picture (made the first time somebody walks)
    if ((going || this.z > 3) && this.legs === undefined) this.legs = walkTexture(this.scene, this.key);
    const legs = !!this.legs;
    if (legs && this.z > 3) im.setTexture(this.legs, 2);                                   // a big leap: legs wide
    else if (legs && going) { const n = Math.floor(((this.phase + 0.5) / 2 % 1) * STEPS + 0.5) % STEPS; im.setTexture(this.legs, n + (this.side ? 0 : STEPS)); }
    else if (im.texture.key !== this.key) im.setTexture(this.key);
    const hop = Math.abs(Math.sin(Math.PI * this.phase)) * (going ? (legs ? 1.5 + run * 4 : 3 + run * 7) : (legs ? 0 : 2));
    const sway = Math.sin(Math.PI * this.phase) * (REDUCED ? 0.02 : (legs ? 0.03 + run * 0.025 : 0.05 + run * 0.045)) * Math.min(1, this.speed / 60);
    const breathe = this.speed < 12 ? Math.sin(this.t * (this.pant ? 12 : (this.asleep ? 1.7 : 2.6))) * (this.pant ? 0.05 : (this.asleep ? 0.035 : 0.014)) : 0;
    const bob = this.float ? this.float + Math.sin(this.t * 2.2) * 4 : 0;
    const up = this.z + hop + bob;
    const f = Math.abs(this.flip) < 0.12 ? 0.12 * Math.sign(this.flip || 1) : this.flip;
    im.setPosition(this.x, this.y - up);
    im.setScale(this.base * f * this.art * (1 + this.sq * 0.8), this.base * (1 - this.sq + breathe));
    im.rotation = this.lean + sway + (this.asleep ? 0.2 : 0);
    im.setDepth(this.y);
    im.alpha = this.alpha;
    const s = Math.max(0.5, 1 - up / 90), sw = Math.min(this.wide * this.base, this.h * 0.95) * 0.78;     // a flat shadow, right under the feet
    this.shadow.setPosition(this.x, this.y - 2).setScale(sw / this.shadow.width * s, this.h * 0.19 / this.shadow.height * s);
    this.shadow.alpha = 0.5 * this.alpha * s;
  }
  setVisible(v) { this.img.setVisible(v); this.shadow.setVisible(v); return this; }
  destroy() { this.img.destroy(); this.shadow.destroy(); this.dead = true; }
  get top() { return this.y - this.h - this.z - (this.float || 0); }
}
