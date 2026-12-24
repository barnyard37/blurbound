// ============================================================
// HOW EVERY ATTACK LOOKS. data.js gives each attack a "look",
// and this is what that look does on the screen.
//
//   go   from the moment the ring starts, until it closes
//   hit  the instant it lands
//
// The ring sets the time (ms). Whatever flies, falls or runs in "go"
// has to arrive after exactly ms, so the hit and the ring are one thing.
//   s = the battle, A = who attacks, B = who gets hit, c = color
//   i = which hit this is (0, 1, 2)
// ============================================================
const colorOf = hex => parseInt(hex.slice(1), 16);

const LOOKS = {
  // ---------- up close ----------
  claw: { go: (s, A, B, ms, i) => s.lunge(A, B, ms, i > 0), hit: (s, A, B, c) => s.claws(B, c, 3, A.side) },
  wing: { go: (s, A, B, ms, i) => s.lunge(A, B, ms, i > 0), hit(s, A, B, c) { s.claws(B, c, 2, -A.side, 1.35); s.rays(B.cx, B.cy, 0xffffff, 6, 0.8); } },
  fist: { go: (s, A, B, ms, i) => s.lunge(A, B, ms, i > 0), hit(s, A, B, c) { s.rays(B.cx, B.cy, 0xffffff, 10, 1.1); s.wave(B.cx, B.cy, c, 0.9); } },
  slam: { go: (s, A, B, ms, i) => s.lunge(A, B, ms, i > 0), hit(s, A, B, c) { s.rays(B.cx, B.cy, c, 9, 1.2); s.quake(B, c); } },
  thorn: { go: (s, A, B, ms) => s.volley('thorn', A, B, ms, 5), hit(s, A, B) { s.bits('thorn', B.cx, B.cy, 4, 0.6); s.claws(B, 0x7fe08a, 2, A.side, 0.8); } },
  leech: { go: (s, A, B, ms, i) => s.lunge(A, B, ms, i > 0), hit(s, A, B) {
    s.claws(B, 0x5fd08a, 2, A.side, 0.8);
    for (let k = 0; k < 9; k++) { const m = s.pic('spark', B.cx + rand(-30, 30), B.cy + rand(-30, 30), rand(0.4, 0.8), 0x8dffa8); s.tweens.add({ targets: m, x: A.hx, y: A.hy - A.h * 0.5, scale: 0.1, duration: 420, delay: 60 + k * 35, ease: 'Quad.in', onComplete: () => m.destroy() }); }
  } },
  spook: { go(s, A, B, ms, i) { s.lunge(A, B, ms, i > 0); s.to(A.p, { a: 0.55 }, ms * 0.5); s.later(ms * 0.78, () => { A.p.sx = 1.5; A.p.sy = 1.5; }); }, hit(s, A, B) { s.word(B.cx, B.cy + B.h * 0.36, 'BOO!', '#cfe0ff', 1.3); s.wave(B.cx, B.cy, 0x9fc0ff, 1.2); s.wave(B.cx, B.cy, 0xffffff, 0.8); } },

  // straight through it, and back again
  dash: { go: (s, A, B, ms, i) => s.dashThrough(A, B, ms, i), hit(s, A, B, c, i) { s.claws(B, c, 1, i % 2 ? -A.side : A.side, 1.5); s.rays(B.cx, B.cy, 0xffffff, 7, 1); } },
  storm: { go: (s, A, B, ms, i) => i < 2 ? s.dashThrough(A, B, ms, i) : s.drop(A, B, ms), hit(s, A, B, c, i) { if (i < 2) return LOOKS.dash.hit(s, A, B, c, i); s.rays(B.cx, B.cy, 0xffd84a, 14, 1.5); s.quake(B, c); } },
  // up, up, up... and down like lightning
  dive: { go(s, A, B, ms) { s.drop(A, B, ms); s.later(ms * 0.55, () => s.sparks(B.cx, B.p.y - B.h * 0.1, 8, 0xffe45c)); }, hit(s, A, B, c) { s.bolt(B); s.bolt(B, 0.5); s.rays(B.cx, B.cy, 0xffe45c, 12, 1.4); s.quake(B, c); } },
  // gone in the dark... SNAP
  bite: {
    go(s, A, B, ms, i, fake) {
      s.kill(A); s.to(A.p, { x: A.hx + A.side * 20, a: 0.12 }, ms * 0.35, 'Quad.out'); s.sparks(A.cx, A.cy, 6, 0x6f55dc);
      const t0 = ms * (fake ? 0.72 : 0.5), u = s.u * 1.35, y0 = B.hy - B.h * 0.5;
      [1, -1].forEach(k => { const m = s.pic('jaw', B.hx, y0 - k * B.h * 0.85, u).setFlipY(k < 0).setAlpha(0); s.tweens.add({ targets: m, alpha: 1, duration: t0 }); s.tweens.add({ targets: m, y: y0 - k * 26 * u, duration: ms - t0, delay: t0, ease: 'Quad.in' }); s.tweens.add({ targets: m, alpha: 0, duration: 150, delay: ms + 110, onComplete: () => m.destroy() }); });
    },
    hit(s, A, B) { s.rays(B.cx, B.cy, 0xb9a6ff, 9, 1.1); s.wave(B.cx, B.cy, 0x6f55dc, 1.1); } },

  // ---------- through the air ----------
  rock: { go: (s, A, B, ms) => s.throwAt({ key: 'rock', s: 1.15, arc: 0.55, spin: 7 }, A, B, ms), hit(s, A, B) { s.bits('rock', B.cx, B.cy, 6, 0.42); s.wave(B.cx, B.cy, 0xd9c2a0, 0.9); } },
  boulder: { go: (s, A, B, ms) => s.throwAt({ key: 'rock', s: 2.3, arc: 0.62, spin: 4 }, A, B, ms), hit(s, A, B) { s.bits('rock', B.cx, B.cy, 10, 0.6); s.quake(B, 0xd9c2a0); } },
  bone: { go: (s, A, B, ms) => s.throwAt({ key: 'bone', s: 1.05, arc: 0.4, spin: 14 }, A, B, ms), hit(s, A, B) { s.bits('bone', B.cx, B.cy, 3, 0.5); s.rays(B.cx, B.cy, 0xffffff, 6, 0.8); } },
  glob: { go: (s, A, B, ms) => s.throwAt({ key: 'glob', s: 1.05, arc: 0.32, spin: 3 }, A, B, ms), hit(s, A, B) { s.bits('glob', B.cx, B.cy, 7, 0.4); s.wave(B.cx, B.cy, 0xc8f04a, 0.8); } },
  bomb: { go: (s, A, B, ms) => s.throwAt({ key: 'bomb', s: 1.2, arc: 0.7, spin: 5 }, A, B, ms), hit(s, A, B) { s.boom(B.cx, B.cy, 1.9, 0xa6e01c); s.wave(B.cx, B.cy, 0xeaff8a, 1.5); s.bits('glob', B.cx, B.cy, 8, 0.45); s.puffs(B.cx, B.cy, 5, 0xcfe8a0); s.shake(0.01, 180); } },
  fire: { go: (s, A, B, ms) => s.throwAt({ key: 'fire', s: 1.35, arc: 0.18, spin: 0, turn: -1.45, trail: 0xff9a3c }, A, B, ms), hit(s, A, B) { s.boom(B.cx, B.cy, 1.5, 0xff8a2c); s.bits('fire', B.cx, B.cy, 6, 0.36); s.puffs(B.cx, B.cy, 4, 0x6b5a52); } },
  bubble: { go: (s, A, B, ms) => s.throwAt({ key: 'bubble', s: 1.3, arc: 0.14, spin: 0 }, A, B, ms), hit(s, A, B) {
    const m = s.pic('bubble', B.cx, B.cy, 0.3); s.tweens.add({ targets: m, scale: Math.max(B.w, B.h) * 1.15 / m.width, duration: 160, ease: 'Back.out' }); s.later(640, () => { m.destroy(); Snd.star(); s.wave(B.cx, B.cy, 0xbfe6ff, 1); }); s.later(170, () => s.to(B.p, { up: 26 }, 220, 'Sine.inOut', { yoyo: true })); } },
  ice: { go: (s, A, B, ms) => s.throwAt({ key: 'ice', s: 1.15, arc: 0.12, spin: 0, turn: 1.57, trail: 0xc8f1ff }, A, B, ms), hit(s, A, B) {
    B.paint(0x9fe0ff, 760); s.wave(B.cx, B.cy, 0xc8f1ff, 1.2);
    [[-0.34, 1, -0.22], [0.02, 1.35, 0.04], [0.36, 0.95, 0.24]].forEach((k, j) => { const m = s.pic('ice', B.hx + B.w * k[0], B.hy + 6, 0).setOrigin(0.5, 1).setRotation(k[2]); s.tweens.add({ targets: m, scale: k[1] * s.u * 1.25, duration: 130, delay: j * 40, ease: 'Back.out' }); s.later(740, () => { s.bits('ice', m.x, m.y - 40, 3, 0.3); m.destroy(); }); });
  } },
  jet: { go(s, A, B, ms) { s.aim(A, ms); s.stream('drop', A, B, ms, 15); }, hit(s, A, B) { B.paint(0x8cc8ff, 200); s.bits('drop', B.cx, B.cy, 9, 0.55); s.wave(B.cx, B.cy, 0x9fd4ff, 1); } },
  bolt: { go(s, A, B, ms) { s.aim(A, ms); s.later(ms * 0.35, () => s.sparks(A.cx, A.cy - A.h * 0.3, 9, 0xffe45c)); s.later(ms * 0.62, () => s.sparks(B.cx, B.p.y - B.h, 7, 0xffe45c)); }, hit(s, A, B) { s.bolt(B); s.rays(B.cx, B.cy, 0xffe45c, 10, 1.2); s.sparks(B.cx, B.cy, 12, 0xffe45c); } },
  orb: {
    go(s, A, B, ms) {
      s.aim(A, ms); const m = s.pic('orb', A.cx, A.hy - A.h * 1.02, 0), big = 1.7 * s.u; s.tweens.add({ targets: m, scale: big, duration: ms * 0.56, ease: 'Quad.out' }); s.tweens.add({ targets: m, rotation: 9, duration: ms });
      s.later(ms * 0.3, () => s.sparks(m.x, m.y, 8, 0xc9a8ff)); s.tweens.add({ targets: m, x: B.hx, y: B.hy - B.h * 0.5, duration: ms * 0.4, delay: ms * 0.6, ease: 'Quad.in' }); s.later(ms + 24, () => m.destroy());
    },
    hit(s, A, B) { s.boom(B.cx, B.cy, 2, 0x9a5cff); s.wave(B.cx, B.cy, 0xc9a8ff, 1.7); s.later(90, () => s.wave(B.cx, B.cy, 0xffffff, 1.2)); } },

  // ---------- from the sky, and stranger places ----------
  twister: {
    go(s, A, B, ms) {
      s.aim(A, ms); const m = s.pic('twister', A.hx + A.side * A.w * 0.4, A.hy + 8, 0).setOrigin(0.5, 1), big = B.h * 1.02 / 170; s.tweens.add({ targets: m, scale: big, duration: ms * 0.45, ease: 'Back.out' });
      s.tweens.add({ targets: m, x: B.hx, y: B.hy + 8, duration: ms * 0.62, delay: ms * 0.38, ease: 'Quad.in' }); s.tweens.add({ targets: m, angle: { from: -7, to: 7 }, duration: 90, yoyo: true, repeat: -1 });
      s.later(ms + 560, () => { s.tweens.killTweensOf(m); s.tweens.add({ targets: m, alpha: 0, scaleX: big * 1.5, duration: 160, onComplete: () => m.destroy() }); });
    },
    hit(s, A, B) { s.later(70, () => { B.p.turn = 0; s.to(B.p, { turn: Math.PI * 6 }, 560, 'Quad.out', { onComplete: () => { B.p.turn = 0; } }); }); s.bits('rock', B.cx, B.p.y - 20, 5, 0.25); s.puffs(B.cx, B.p.y, 5, 0xe6c48d); } },
  hole: {
    go(s, A, B, ms) {
      s.aim(A, ms); const y = B.hy - B.h * 0.5, big = Math.max(B.w, B.h) * 1.35 / 180, m = s.pic('hole', B.hx, y, 0).setDepth(95); s.tweens.add({ targets: m, scale: big, duration: ms * 0.6, ease: 'Back.out' }); s.tweens.add({ targets: m, rotation: -9, duration: ms + 420 });
      s.to(B.p, { sx: 0.7, sy: 0.7, rot: 0.35, up: B.h * 0.16 }, ms * 0.5, 'Quad.in', { delay: ms * 0.5 }); s.later(ms + 260, () => s.tweens.add({ targets: m, scale: 0, duration: 170, ease: 'Back.in', onComplete: () => m.destroy() }));
      for (let k = 0; k < 10; k++) s.later(ms * 0.25 + k * ms * 0.06, () => { const a = rand(0, 6.28), r = B.h * 0.9, q = s.pic('spark', B.hx + Math.cos(a) * r, y + Math.sin(a) * r, 0.5, 0xb9a6ff); s.tweens.add({ targets: q, x: B.hx, y, scale: 0.05, duration: 260, ease: 'Quad.in', onComplete: () => q.destroy() }); });
    },
    hit(s, A, B) { s.boom(B.cx, B.cy, 1.7, 0x7a4be0); s.wave(B.cx, B.cy, 0xb9a6ff, 1.6); } },
  meteor: {
    go(s, A, B, ms) {
      s.aim(A, ms); const m = s.pic('meteor', B.hx + A.side * s.W * 0.42, -110, 1.35 * s.u).setFlipX(A.side < 0), sky = s.add.rectangle(0, 0, s.W, s.A + 60, 0xff5a1f).setOrigin(0).setDepth(70).setAlpha(0);
      s.tweens.add({ targets: sky, alpha: 0.3, duration: ms, ease: 'Quad.in' }); s.tweens.add({ targets: sky, alpha: 0, duration: 260, delay: ms + 40, onComplete: () => sky.destroy() });
      s.tweens.add({ targets: m, x: B.hx, y: B.hy - B.h * 0.45, duration: ms * 0.62, delay: ms * 0.38, ease: 'Quad.in' }); for (let k = 0; k < 9; k++) s.later(ms * 0.45 + k * ms * 0.055, () => s.sparks(m.x + A.side * 30, m.y - 30, 2, 0xff9a3c)); s.later(ms + 24, () => m.destroy());
    },
    hit(s, A, B) { s.boom(B.cx, B.cy, 2.2, 0xff7a1f); s.boom(B.cx, B.cy, 1.3, 0xffd84a); s.bits('rock', B.cx, B.cy, 9, 0.5); s.bits('fire', B.cx, B.cy, 5, 0.4); s.puffs(B.cx, B.cy, 6, 0x5a4a44); s.quake(B, 0xffb35c); s.shake(0.016, 320); } },
  // smoke, sand, or just the lights going out
  dark: {
    go(s, A, B, ms, i, fake, c) {
      s.aim(A, ms); const veil = s.add.rectangle(0, 0, s.W, s.A + 60, c).setOrigin(0).setDepth(94).setAlpha(0); s.tweens.add({ targets: veil, alpha: 0.62, duration: ms * 0.7 }); s.tweens.add({ targets: veil, alpha: 0, duration: 420, delay: ms + 160, onComplete: () => veil.destroy() });
      for (let k = 0; k < 13; k++) s.later(k * ms * 0.045, () => { const m = s.pic('smoke', A.hx + A.side * A.w * 0.3, A.hy - A.h * rand(0.3, 0.7), 0.15, c).setAlpha(0.95); s.tweens.add({ targets: m, x: B.hx + rand(-0.5, 0.5) * B.w, y: B.hy - B.h * rand(0.1, 0.95), scale: rand(0.9, 1.5) * s.u, duration: ms * 0.4, ease: 'Quad.out' }); s.tweens.add({ targets: m, alpha: 0, duration: 380, delay: ms * 0.85, onComplete: () => m.destroy() }); });
    },
    hit(s, A, B, c) { s.claws(B, 0xffffff, 3, A.side, 0.9); s.puffs(B.cx, B.cy, 5, c); } },

  // ---------- only the giants can do these ----------
  // a sword as tall as you are: up over his head... and DOWN
  sword: {
    go(s, A, B, ms, i, fake) {
      s.lunge(A, B, ms, i > 0); const m = s.pic('blade', 0, 0).setOrigin(0.5, 0.9).setScale(B.h * 1.25 / 230), o = { r: i % 2 ? -2.5 : 0.7 }, S = -A.side;
      const hold = () => { m.setPosition(A.p.x - S * A.w * 0.34, A.p.y - A.p.up - A.h * 0.5).setRotation(o.r * S); }; hold();
      s.tweens.add({ targets: o, r: i % 2 ? -2.8 : 1.05, duration: ms * 0.55, ease: 'Sine.out', onUpdate: hold }); s.tweens.add({ targets: o, r: i % 2 ? 0.2 : -1.95, duration: ms * 0.45 + 90, delay: ms * 0.55, ease: 'Quad.in', onUpdate: hold });
      s.tweens.add({ targets: m, alpha: 0, duration: 130, delay: ms + 110, onComplete: () => m.destroy() });
    },
    hit(s, A, B, c, i) { s.claws(B, 0xb2c2e0, 1, i % 2 ? -A.side : A.side, 1.9); s.rays(B.cx, B.cy, 0xffffff, 9, 1.2); s.sparks(B.cx, B.cy, 10, 0xffe9a8); } },
  // "the shaft of his spear was like a weaver's beam" (1 Samuel 17:7)
  spear: { go(s, A, B, ms) { s.throwAt({ key: 'spear', s: 1.25, arc: 0.34, spin: 0.8, turn: -0.42, trail: 0xdfe6f2 }, A, B, ms); }, hit(s, A, B) {
    const m = s.pic('spear', B.hx - A.side * B.w * 0.1, B.hy - B.h * 0.3, 1.25 * s.u).setFlipX(A.side < 0).setRotation(0.5 * A.side).setDepth(196); s.tweens.add({ targets: m, angle: m.angle + 5, duration: 45, yoyo: true, repeat: 5 }); s.tweens.add({ targets: m, alpha: 0, duration: 260, delay: 520, onComplete: () => m.destroy() });
    s.boom(B.cx, B.cy, 1.7, 0xffd968); s.rays(B.cx, B.cy, 0xffffff, 13, 1.5); s.bits('rock', B.cx, B.hy - 10, 8, 0.4); s.quake(B, 0xffd968); s.shake(0.015, 300); } },
  // the big round shield, right on your nose
  bash: {
    go(s, A, B, ms) { s.lunge(A, B, ms, false); const m = s.pic('aegis', 0, 0, 0), k = B.h * 0.92 / 110, o = { k: 0.3, f: 0 }, hold = () => m.setPosition(A.p.x + A.side * A.w * (0.2 + o.f), A.p.y - A.p.up - A.h * 0.42).setScale(k * o.k); hold(); s.tweens.add({ targets: o, k: 1, duration: ms * 0.5, ease: 'Back.out', onUpdate: hold }); s.tweens.add({ targets: o, f: 0.24, duration: ms * 0.5, delay: ms * 0.5, ease: 'Quad.in', onUpdate: hold }); s.tweens.add({ targets: m, alpha: 0, duration: 200, delay: ms + 190, onComplete: () => m.destroy() }); },
    hit(s, A, B) { s.word(B.cx, B.cy + B.h * 0.36, 'BONK!', '#ffd968', 1.3); s.wave(B.cx, B.cy, 0xf0bd5a, 1.4); s.rays(B.cx, B.cy, 0xfff0b0, 10, 1.2); } },
  // one foot goes up... and the ground runs at you
  tremor: {
    go(s, A, B, ms) {
      s.kill(A); s.to(A.p, { up: A.h * 0.24, rot: A.side * -0.14 }, ms * 0.3, 'Quad.out'); s.to(A.p, { up: 0, rot: 0 }, ms * 0.14, 'Quad.in', { delay: ms * 0.32 }); s.later(ms * 0.46, () => { s.squash(A); s.quake(A, 0xd9c2a0); Snd.look('slam'); });
      for (let k = 0; k < 6; k++) s.later(ms * (0.5 + k * 0.08), () => { const t = (k + 1) / 7, x = A.hx + (B.hx - A.hx) * t, y = A.hy + (B.hy - A.hy) * t; s.puffs(x, y, 2, 0xe6d9c4); const m = s.pic('rock', x, y + 8, 0.1).setDepth(150); s.tweens.add({ targets: m, scale: (0.7 + t * 0.5) * s.u, y: y - 26 * s.u, duration: 120, ease: 'Back.out', yoyo: true, hold: 60, onComplete: () => m.destroy() }); });
    },
    hit(s, A, B) { s.quake(B, 0xffe0a8); s.bits('rock', B.cx, B.hy - 8, 9, 0.5); s.to(B.p, { up: 40 }, 130, 'Quad.out', { yoyo: true }); } },
  // it jumps. The whole mountain comes down
  stomp: {
    go(s, A, B, ms) { s.drop(A, B, ms); s.later(ms * 0.17, () => s.quake(A, 0xd9c2a0)); s.to(B.p, { sx: 1.1, sy: 0.86 }, ms * 0.3, 'Sine.in', { delay: ms * 0.68 }); },
    hit(s, A, B) { s.to(B.p, { sx: 1.5, sy: 0.4 }, 70, 'Quad.out', { yoyo: true, hold: 160 }); s.boom(B.cx, B.cy, 2.2, 0xffe0a8); s.quake(B, 0xffffff); s.bits('rock', B.cx, B.hy - 20, 13, 0.6); s.puffs(B.cx, B.hy, 9, 0xe6d9c4); s.shake(0.022, 460); [90, 190, 300].forEach(t => s.later(t, () => s.bits('rock', B.cx + rand(-90, 90), 0, 2, 0.5))); } },
  // "flames stream from its mouth" (Job 41:19)
  breath: {
    go(s, A, B, ms) {
      s.aim(A, ms); const x = A.hx + A.side * A.w * 0.34, y = A.hy - A.h * 0.7, m = s.pic('glow', x, y, 0, 0xff7a1f); s.tweens.add({ targets: m, scale: 1.1 * s.u, duration: ms * 0.55, ease: 'Quad.in' }); s.tweens.add({ targets: m, alpha: 0, duration: 260, delay: ms, onComplete: () => m.destroy() });
      for (let k = 0; k < 30; k++) s.later(ms * 0.56 + k * 13, () => { const f = s.pic('fire', x, y, 0.3 * s.u).setRotation(rand(-0.4, 0.4) + 1.45 * A.side); s.tweens.add({ targets: f, x: B.hx + rand(-0.5, 0.5) * B.w, y: B.hy - B.h * rand(0.15, 0.85), scale: rand(1, 1.7) * s.u, duration: ms * 0.42, ease: 'Sine.in' }); s.tweens.add({ targets: f, alpha: 0, scale: 0.4, duration: 150, delay: ms * 0.42, onComplete: () => f.destroy() }); });
    },
    hit(s, A, B) { B.paint(0xff9a4c, 620); s.boom(B.cx, B.cy, 2, 0xff7a1f); s.boom(B.cx, B.cy, 1.2, 0xffe45c); s.bits('fire', B.cx, B.cy, 8, 0.4); s.puffs(B.cx, B.cy, 7, 0x5a4a44); s.shake(0.014, 320); } },
  // the whole sea stands up and rolls over your team
  tide: {
    go(s, A, B, ms) {
      s.aim(A, ms); const k = Math.max(s.A * 0.62, B.h * 1.5) / 230, m = s.pic('tide', s.W + 170 * k, s.A + 26, k).setOrigin(A.side > 0 ? 0.62 : 0.38, 1).setFlipX(A.side > 0).setDepth(297), x1 = B.hx + 40 * k, run = s.W + 170 * k - x1;
      s.tweens.add({ targets: m, x: x1, duration: ms, ease: 'Sine.in' }); s.tweens.add({ targets: m, x: x1 - run * 0.8, alpha: 0, duration: 420, delay: ms, ease: 'Linear', onComplete: () => m.destroy() }); s.tweens.add({ targets: m, scaleY: k * 1.08, duration: 170, yoyo: true, repeat: 5 });
      for (let q = 0; q < 10; q++) s.later(ms * 0.3 + q * ms * 0.07, () => s.bits('drop', m.x - 110 * k, s.A - 170 * k, 1, 0.4));
    },
    hit(s, A, B) { B.paint(0x6fb8f5, 640); s.bits('drop', B.cx, B.cy, 14, 0.6); s.wave(B.cx, B.cy, 0x9fd4ff, 1.7); s.to(B.p, { rot: -0.5 }, 160, 'Quad.out', { yoyo: true, hold: 120 }); s.shake(0.012, 320); } },
};

// what the wild one uses when it is its turn: its own attacks, of course
const FOE_LOOK = { double: 'dash', flurry: 'storm', sip: 'leech', bubble: 'bubble', spook: 'spook', bite: 'bite', pulse: 'orb', bash: 'bash', stomp: 'tremor', wave: 'tide' };
function foeSkill(id, move) {
  const own = SPECIES[id].skills.map(k => SKILLS[k]).filter(k => k.power);
  if (SPECIES[id].giant && (move === 'double' || move === 'flurry')) return own[0];      // giants do not do ninja tricks
  if (move === 'big') return own.slice().sort((a, b) => b.power * (b.hits || 1) - a.power * (a.hits || 1))[0];
  return move === 'hit' ? own[0] : null;
}
