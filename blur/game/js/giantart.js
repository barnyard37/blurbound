// ============================================================
// THE GIANTS' PICTURES. No drawings here: the computer sculpts them.
// It stacks up balls and tubes of clay, shines a light on them from
// the top left, and paints what it sees with just a few colors.
// (Want your own? Put goliath.png, behemoth.png or leviathan.png in
//  the assets folder and the game uses YOUR drawing instead.)
// ============================================================
const PAINTS = {                            // every paint goes from dark to bright
  bronze: ['#3a1c08', '#6b3a12', '#a3621e', '#cf8f33', '#f0bd5a', '#fff0b0'],
  gold:   ['#4a2a04', '#8a5510', '#c4851c', '#eeb235', '#ffd968', '#fff6c8'],
  steel:  ['#121a30', '#2b395c', '#4d618e', '#7c92bd', '#b2c2e0', '#f0f6ff'],
  skin:   ['#3a1a10', '#6e3a22', '#a05c38', '#c98354', '#e6ab7c', '#ffd9b0'],
  hide:   ['#1f1009', '#40210f', '#6a3b1c', '#8f562c', '#b47a45', '#d9a66c'],
  beard:  ['#1c0b06', '#3d170b', '#6b2a12', '#97431c', '#c0642c', '#e39453'],
  cobalt: ['#0a1238', '#13246b', '#1f3fa8', '#2f62d6', '#5f92f5', '#a9cbff'],
  violet: ['#1a0d40', '#341c7a', '#5631b8', '#7d52e0', '#a98af5', '#ddd0ff'],
  stone:  ['#141a2e', '#2a3454', '#46547c', '#6a7ba6', '#96a7cc', '#d2dcf2'],
  shade:  ['#0f1424', '#1d253f', '#323d5f', '#4a587f', '#66759e', '#8a99c0'],
  ivory:  ['#4a3a24', '#8a7348', '#c2a873', '#e6d3a2', '#fbf0cf', '#ffffff'],
  cedar:  ['#06231f', '#0d4038', '#176353', '#258a6c', '#48b487', '#93e0b4'],
  sea:    ['#06183a', '#0c3068', '#12559c', '#1c82c8', '#47b4ec', '#a8e6ff'],
  belly:  ['#1d3550', '#3d6c8c', '#6aa3b8', '#9cd0d6', '#cdeeea', '#ffffff'],
  dark:   ['#04060f', '#080c1c', '#0d1430', '#151d42', '#1f2a58', '#2c3a72'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

class Clay {
  constructor(w, h) { this.w = w; this.h = h; this.out = new Uint32Array(w * h); this.of = new Uint8Array(w * h); this.tone = new Int8Array(w * h); this.inkOf = new Uint8Array(w * h); this.n = 0; }
  // one lump: f(x, y) says which way its skin leans there: [x, y], or null if there is no clay
  lump(paint, box, f, o) {
    o = o || {}; const P = PAINTS[paint].map(hex3), id = ++this.n, [x0, y0, x1, y1] = box;
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(this.w - 1, Math.ceil(x1)); x++) {
      const v = f(x + 0.5, y + 0.5); if (!v) continue; const [a, b] = v, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      let l = (-0.5 * a - 0.66 * b + 0.56 * z) * 0.62 + 0.36 + (v[2] || 0) + (o.up || 0);
      if (o.skin) l += o.skin(x, y, a, b) || 0;                                       // scales, cracks, folds...
      let t = Math.max(0, Math.min(5, Math.floor(l * 5.4 + BAYER[(y & 3) * 4 + (x & 3)] * 0.75))); if (a * 0.75 + b * 0.45 > 0.7 && t < 3 && !o.flat) t = Math.min(3, t + 1);   // a little light from behind
      const i = y * this.w + x, c = P[t]; this.out[i] = (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; this.of[i] = id; this.tone[i] = t; this.inkOf[i] = o.noInk ? 1 : 0;
    }
    return this;
  }
  ball(cx, cy, rx, ry, paint, o) {
    const r = (o && o.turn) || 0, c = Math.cos(r), s = Math.sin(r), R = Math.max(rx, ry) + 1;
    return this.lump(paint, [cx - R, cy - R, cx + R, cy + R], (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry; return u * u + v * v > 1 ? null : [u * c - v * s, u * s + v * c]; }, o);
  }
  // a tube that can get thinner: from (ax, ay) as thick as ra, to (bx, by) as thick as rb
  tube(ax, ay, ra, bx, by, rb, paint, o) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, R = Math.max(ra, rb) + 1;
    return this.lump(paint, [Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R], (x, y) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), r = ra + (rb - ra) * t, u = (x - ax - dx * t) / r, v = (y - ay - dy * t) / r; return u * u + v * v > 1 ? null : [u, v]; }, o);
  }
  // a long bendy tube through many points: [x, y, how thick]
  snake(pts, paint, o) {
    const q = []; for (let i = 0; i + 1 < pts.length; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10, f = j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); q.push([f(0), f(1), f(2)]); } } q.push(pts[pts.length - 1]);
    const xs = q.map(p => p[0]), ys = q.map(p => p[1]), R = Math.max(...q.map(p => p[2])) + 1;
    this.path = q;
    return this.lump(paint, [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R], (x, y) => { let best = null, bd = 1; for (let i = 0; i < q.length; i++) { const u = (x - q[i][0]) / q[i][2], v = (y - q[i][1]) / q[i][2], d = u * u + v * v; if (d < bd) { bd = d; best = [u, v, 0, i]; } } if (best && o && o.along) best[2] = o.along(best[3] / (q.length - 1), best[0], best[1], x, y) || 0; return best; }, o);
  }
  // a flat piece with corners. lean = which way it faces
  plate(pts, paint, o) {
    o = o || {}; const lean = o.lean || [0, 0], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    return this.lump(paint, [a, c, b, d], (x, y) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside ? [lean[0] + (x - (a + b) / 2) / (b - a + 1) * (o.round || 0), lean[1] + (y - (c + d) / 2) / (d - c + 1) * (o.round || 0)] : null; }, o);
  }
  dot(x, y, w, h, c) { const v = hex3(c), p = (0xff000000 | (v[2] << 16) | (v[1] << 8) | v[0]) >>> 0; x = Math.round(x); y = Math.round(y); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) { const k = j * this.w + i; this.out[k] = p; this.inkOf[k] = 1; if (!this.of[k]) this.of[k] = 255; } return this; }
  row(rows, x, y, colors) { rows.forEach((r, j) => [...r].forEach((q, i) => { if (colors[q]) this.dot(x + i, y + j, 1, 1, colors[q]); })); return this; }
  cut(f) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (f(x + 0.5, y + 0.5)) { const i = y * this.w + x; this.out[i] = 0; this.of[i] = 0; } return this; }
  // dark lines where one piece lies on top of another, and one all the way around
  ink(edge) {
    const { w, h, of, out, inkOf } = this, was = out.slice(), line = hex3(edge), E = (0xff000000 | (line[2] << 16) | (line[1] << 8) | line[0]) >>> 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, me = of[i], N = [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y ? i - w : -1, y < h - 1 ? i + w : -1];
      if (!me) { if (N.some(k => k >= 0 && of[k])) out[i] = E; continue; }
      if (inkOf[i]) continue;
      if (N.some(k => k >= 0 && of[k] > me && !inkOf[k])) { const c = was[i]; out[i] = (0xff000000 | (((c >> 16) & 255) * 0.42 | 0) << 16 | (((c >> 8) & 255) * 0.42 | 0) << 8 | ((c & 255) * 0.42 | 0)) >>> 0; }
    }
    return this;
  }
}

const SCULPT = {
  // ---------- nine feet of bronze and steel ----------
  goliath() {
    const C = new Clay(110, 128), scales = (x, y) => { const r = (y / 4) | 0, u = (x + (r & 1) * 2.5) % 5, v = y % 4; return v === 3 ? -0.2 : (v === 0 && u > 1 && u < 4 ? 0.13 : (u < 1 ? -0.1 : 0)); }, bands = top => (x, y) => ((y - top) % 6 === 5 ? -0.24 : 0), hair = (x, y) => Math.sin(x * 1.5 + y * 0.35) * 0.17;
    // the cloak hangs behind him
    C.plate([[34, 44], [78, 44], [90, 82], [95, 114], [84, 118], [73, 113], [62, 118], [50, 113], [38, 118], [30, 112], [32, 76]], 'cobalt', { round: 0.9, up: -0.17, skin: (x, y) => Math.sin(x * 0.56 + y * 0.05) * 0.17 });
    // the spear: as thick as a tree
    C.tube(98, 20, 2.3, 93, 126, 2.3, 'hide'); C.plate([[98.5, 0], [105, 15], [101, 23], [95.5, 23], [91.5, 15]], 'steel', { skin: x => (x < 98 ? 0.24 : -0.16) }); C.tube(94.5, 24, 1.8, 101.5, 24, 1.8, 'gold');
    // legs
    C.tube(66, 82, 10, 70, 101, 8, 'skin', { up: -0.1 }); C.tube(70, 101, 8.6, 71, 117, 7, 'bronze', { up: -0.06, skin: (x, y) => (y === 109 ? -0.25 : 0) }); C.ball(70, 101, 7.2, 5.6, 'bronze'); C.ball(68.5, 122, 11.5, 5, 'hide');
    C.tube(46, 82, 10.6, 41, 101, 8.6, 'skin'); C.tube(41, 101, 9.2, 40, 117, 7.4, 'bronze', { skin: (x, y) => (y === 109 ? -0.25 : 0) }); C.ball(41, 101, 7.6, 6, 'bronze'); C.ball(36.5, 122, 12, 5.2, 'hide');
    // a skirt of leather strips with studs
    [79, 70.8, 62.6, 54.4, 46.2, 38].forEach(x => { const s = (x - 57) * 0.1; C.plate([[x - 5, 73], [x + 4.4, 73], [x + 4.8 + s, 93 - Math.abs(s) * 0.6], [x + s, 96 - Math.abs(s) * 0.6], [x - 5 + s, 93 - Math.abs(s) * 0.6]], 'hide', { round: 1.1 }); C.dot(x - 1 + s * 0.8, 89, 2, 2, '#f0bd5a').dot(x - 1 + s * 0.4, 82, 2, 2, '#cf8f33'); });
    // a chest like a barrel, in scale armor
    C.ball(57, 57, 26.5, 23, 'bronze', { skin: scales });
    C.tube(40, 74, 4.4, 75, 74, 4.4, 'hide', { skin: x => (x % 5 === 0 ? -0.2 : 0) }); C.ball(55, 74, 6.2, 5.6, 'gold'); C.dot(53, 72, 4, 4, '#8a5510').dot(54, 73, 2, 2, '#fff6c8');
    // spear arm
    C.tube(82, 47, 9, 92, 62, 7.6, 'skin'); C.tube(92, 62, 8, 90, 72, 6.6, 'bronze'); C.ball(94, 72.5, 6, 5.4, 'skin'); C.dot(90, 70, 9, 1, '#6e3a22').dot(90, 73, 9, 1, '#6e3a22');
    C.ball(80, 42, 12.6, 11, 'steel', { skin: bands(33) }); C.dot(76, 37, 2, 2, '#fff0b0').dot(84, 44, 2, 2, '#f0bd5a');
    // shield arm
    C.tube(33, 48, 8.6, 27, 62, 7.4, 'skin'); C.ball(33.5, 43, 12, 10.6, 'steel', { skin: bands(34) }); C.dot(29, 38, 2, 2, '#fff0b0').dot(37, 45, 2, 2, '#f0bd5a');
    // a tall blue brush on top, a helmet, two burning eyes and a big red beard
    C.ball(50, 41, 10.5, 9, 'beard', { skin: hair, up: -0.06 }); C.ball(46, 49, 6.4, 8.5, 'beard', { skin: hair });
    C.snake([[35.5, 17, 3], [40, 10, 4.6], [50, 7.4, 5.8], [61, 11, 6.2], [69, 21, 5.4], [73, 33, 3.2]], 'cobalt', { skin: (x, y) => ((x * 2 + y) % 5 === 0 ? -0.2 : ((x * 2 + y) % 5 === 2 ? 0.14 : 0)) });
    C.ball(51, 26, 13, 13, 'bronze'); C.plate([[37.5, 25], [45, 24], [46.5, 42], [42, 45], [38.4, 37]], 'bronze', { lean: [-0.35, 0.1], round: 0.8 }); C.plate([[53, 24], [63.5, 24], [62, 38], [55, 44]], 'bronze', { lean: [0.25, 0.1], round: 0.7 });
    C.tube(38, 22.5, 2.3, 63.5, 22.5, 2.3, 'gold'); C.plate([[44, 20], [48.4, 20], [47.6, 35], [45, 36.5]], 'gold', { lean: [-0.2, -0.1] });
    C.dot(38, 25, 6, 5, '#0c0608').dot(48, 25, 7, 5, '#0c0608').dot(39, 27, 4, 2, '#ff8a1f').dot(40, 27, 2, 1, '#fff3b0').dot(49, 27, 5, 2, '#ff8a1f').dot(50, 27, 2, 1, '#fff3b0').dot(39, 26, 2, 1, '#0c0608').dot(52, 26, 3, 1, '#0c0608');
    C.dot(46, 40, 9, 4, '#1c0b06').dot(47, 40, 2, 2, '#fff').dot(50, 40, 2, 2, '#fff').dot(53, 40, 1, 2, '#fff').dot(48, 42, 2, 1, '#e6e0d0').dot(51, 42, 2, 1, '#e6e0d0');
    // the shield: as big as a cart wheel
    C.ball(25, 75, 24, 25.5, 'bronze'); C.ball(25, 75, 20.6, 22, 'steel', { skin: (x, y) => (Math.floor((Math.atan2((y - 75) / 22, (x - 25) / 20.6) + Math.PI) / (Math.PI / 6)) & 1 ? 0.1 : -0.12) }); C.ball(25, 75, 11.4, 12.2, 'cobalt'); C.ball(25, 75, 6.4, 6.8, 'gold');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.26; C.dot(25 + Math.cos(a) * 22.2 - 1, 75 + Math.sin(a) * 23.6 - 1, 2, 2, '#fff0b0'); }
    for (let i = 0; i < 7; i++) C.dot(33 + i, 62 + i * 0.7, 1, 1, '#121a30');                // an old scratch. Who did that?
    return C.ink('#0d0a1e');
  },

  // ---------- a mountain that eats grass ----------
  behemoth() {
    const C = new Clay(148, 112), rock = (x, y) => { const n = dNoise(x / 9, y / 9) * 0.6 + dNoise(x / 3.4 + 9, y / 3.4) * 0.4; return n > 0.66 ? 0.1 : (n < 0.34 ? -0.14 : 0); }, toes = (x, y, k) => [-7, 0, 7].forEach(d => C.ball(x + d, y, 4.6, 4, k)), band = (x, y, r) => { C.tube(x - r, y, 3, x + r, y, 3, 'bronze', { skin: q => (q % 6 === 0 ? -0.2 : 0) }); C.dot(x - r + 2, y - 1, 2, 1, '#fff0b0'); };
    // his tail sways like a cedar tree. So it IS a cedar tree
    C.snake([[104, 60, 9], [118, 58, 7], [127, 48, 5], [130, 34, 4]], 'hide', { skin: (x, y) => ((x + y * 2) % 7 === 0 ? -0.2 : 0) });
    [[128, 50, 17], [129.5, 40, 14.5], [131, 30.5, 12], [132, 22, 9], [133, 13.5, 6]].forEach(([x, y, r]) => C.plate([[x, y - r * 0.95], [x + r * 0.62, y - 1], [x + r, y + 3], [x + r * 0.55, y + 5], [x + r * 0.2, y + 3], [x - r * 0.2, y + 6], [x - r * 0.55, y + 3.4], [x - r, y + 4], [x - r * 0.6, y - 1]], 'cedar', { round: 0.9, skin: (a, b) => ((a * 3 + b * 2) % 7 === 0 ? 0.16 : ((a + b * 3) % 5 === 0 ? -0.14 : 0)) }));
    // the far legs
    C.tube(56, 74, 11, 58, 101, 9.4, 'shade', { skin: rock }); toes(57, 106, 'shade'); band(58, 92, 8); C.tube(90, 74, 11, 92, 101, 9.4, 'shade', { skin: rock }); toes(91, 106, 'shade'); band(92, 92, 8);
    // a back full of stone plates
    [[104, 38, 9, 13, 5], [92, 27, 11, 17, 4], [78, 20, 12, 21, 2], [63, 18, 12, 22, -1], [49, 22, 11, 18, -4], [37, 28, 8, 13, -5]].forEach(([x, y, w, h, l]) => C.plate([[x - w / 2, y + h * 0.6], [x - w * 0.36 + l * 0.6, y - h * 0.1], [x + l, y - h * 0.62], [x + w * 0.42 + l * 0.5, y - h * 0.05], [x + w / 2, y + h * 0.6]], 'cobalt', { skin: a => (a < x + l * 0.4 ? 0.2 : -0.12) }));
    // a body like a hill
    C.ball(76, 56, 39, 29, 'stone', { skin: rock }); C.ball(52, 50, 27, 27, 'stone', { skin: rock }); C.ball(98, 60, 19, 22, 'stone', { skin: rock });
    // grass on his shoulders (birds nap here)
    for (let i = 0; i < 46; i++) { const x = 44 + i * 1.35, y = 28.4 + ((x - 74) / 40) ** 2 * 11 + dHash(i, 3) * 3, h = 2 + dHash(i, 9) * 4; C.dot(x, y - h, 1, h + 2, i % 3 ? '#2f8f5e' : '#5fc489'); }
    // gold runs through the stone
    [[[66, 44], [72, 50], [70, 58], [77, 64], [75, 72]], [[72, 50], [80, 47], [86, 51]], [[92, 54], [97, 61], [95, 68], [101, 74]], [[52, 34], [57, 41], [54, 47]]].forEach(p => { for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], n = 8; for (let k = 0; k <= n; k++) { C.dot(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, 2, 2, '#ffb52e'); } } p.forEach(q => C.dot(q[0], q[1], 1, 1, '#fff3b0')); });
    // the near legs: strong as iron
    C.tube(100, 76, 13.4, 104, 100, 10.8, 'stone', { skin: rock }); toes(102, 106, 'ivory'); band(104, 90, 9.6); C.tube(40, 72, 14, 37, 100, 11, 'stone', { skin: rock }); toes(35, 106, 'ivory'); band(37.4, 90, 9.8);
    // a head as big as a wagon
    C.ball(37, 27, 5, 7, 'shade', { turn: 0.6 });                                             // far ear
    C.snake([[31, 30, 5.4], [27, 18, 4.6], [17, 11, 3.4], [6, 11, 1.4]], 'ivory', { skin: (x, y) => ((x + y) % 6 === 0 ? -0.18 : 0) });
    C.ball(18, 74, 14, 7.4, 'shade', { skin: rock }); C.ball(32, 50, 19, 18.4, 'stone', { skin: rock }); C.ball(17.5, 60, 16, 13, 'stone', { skin: rock }); C.dot(5, 69, 24, 2, '#0f1424');
    C.snake([[43, 31, 6], [41, 17, 5.2], [31, 7, 4], [18, 3.4, 1.6]], 'ivory', { skin: (x, y) => ((x + y) % 6 === 0 ? -0.18 : 0) }); C.ball(43, 33.5, 7, 4.6, 'bronze');
    C.ball(50, 38, 5, 8, 'stone', { turn: 0.7 });
    [[9, 68], [22, 69]].forEach(([x, y]) => C.plate([[x - 3.6, y + 3], [x - 1.4, y - 9], [x + 1.4, y - 9], [x + 3.4, y + 3]], 'ivory', { round: 1.2 }));   // tusks
    C.ball(8, 55, 2.6, 3, 'dark').ball(17, 53.4, 2.6, 3, 'dark'); C.ball(28, 45, 5.4, 4.6, 'dark'); C.dot(25, 44, 6, 3, '#ffb52e').dot(26, 44, 3, 2, '#fff3b0').dot(27, 43, 2, 4, '#1a0d04'); C.plate([[20, 39], [34, 43], [34, 40], [22, 35.4]], 'shade', {});   // a grumpy brow
    return C.ink('#0b0f1e');
  },

  // ---------- king of the deep ----------
  leviathan() {
    const C = new Clay(140, 128), sc = (x, y) => { const r = (y / 4) | 0, u = (x + (r & 1) * 3) % 6, v = y % 4; return v === 3 ? -0.17 : (u < 1 ? -0.1 : (v === 0 && u > 2 && u < 5 ? 0.12 : 0)); };
    const fin = (pts, k) => C.plate(pts, k || 'violet', { round: 0.6, skin: (x, y) => ((x * 2 - y) % 7 === 0 ? -0.22 : 0) });
    // "his back has rows of shields" (Job 41): small ones that overlap like roof tiles
    const shields = (from, to, step, size, side) => { const q = C.path; for (let i = from; i < to; i += step) { const a = q[i], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * side, ny = (b[0] - a[0]) / l * side, x = a[0] + nx * a[2] * 0.9, y = a[1] + ny * a[2] * 0.9, r = a[2] * size, t = Math.atan2(ny, nx); if (y > 118) continue; C.ball(x, y, r * 0.86, r * 1.14, 'gold', { turn: t }); C.ball(x + nx * 0.4, y + ny * 0.4, r * 0.56, r * 0.8, 'steel', { turn: t, up: 0.06 }); } };
    // the far coils, going in and out of the water
    C.snake([[106, 126, 6], [110, 107, 7], [120, 99, 7.4], [130, 106, 6.4], [134, 126, 5]], 'sea', { skin: sc, up: -0.14 }); shields(7, 34, 5, 0.42, -1);
    C.snake([[70, 126, 11], [77, 98, 12], [92, 84, 12.6], [106, 95, 11.6], [111, 126, 9.6]], 'sea', { skin: sc, up: -0.05 }); shields(5, 36, 4, 0.4, -1);
    // the neck comes up out of the deep
    C.snake([[42, 128, 18], [52, 106, 17.4], [66, 86, 16.4], [70, 64, 15], [60, 45, 13.6], [48, 32, 13]], 'sea', { skin: sc, along: (t, u, v) => 0 });
    const P = C.path; shields(1, 44, 4, 0.36, 1);
    // his belly is smooth and pale
    for (let i = 2; i < P.length - 6; i += 3) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; C.ball(a[0] + nx * a[2] * 0.62, a[1] + ny * a[2] * 0.62, a[2] * 0.52, a[2] * 0.3, 'belly', { turn: Math.atan2(ny, nx), up: -0.05 }); }
    // fins behind the head
    fin([[56, 30], [86, 6], [82, 20], [98, 20], [86, 32], [96, 42], [78, 42], [62, 44]]); fin([[52, 24], [70, 0], [70, 13], [80, 8], [68, 28]], 'cobalt');
    // a mouth full of fire
    C.tube(40, 42, 8.4, 14, 51, 4.6, 'sea', { skin: sc, up: -0.1 }); C.plate([[8, 38], [40, 34], [42, 43], [14, 48]], 'dark', {}); C.ball(32, 40.5, 9, 3.6, 'gold', { noInk: 1 }); C.ball(34, 40.5, 6, 2.4, 'ivory', { noInk: 1 });
    C.ball(50, 29, 17, 14.6, 'sea', { skin: sc }); C.tube(40, 27, 11.6, 13, 33, 7.4, 'sea', { skin: sc });
    [[9, 38], [15, 39], [21, 39], [27, 39], [33, 39]].forEach(([x, y], i) => C.plate([[x - 2, y - 2], [x + 2.2, y - 2], [x, y + (i ? 5 : 7)]], 'ivory', { up: 0.12 })); [[13, 49], [20, 47], [27, 45]].forEach(([x, y]) => C.plate([[x - 2, y + 1], [x + 2, y + 1], [x, y - 5]], 'ivory', { up: 0.12 }));
    // horns, a burning eye, smoke from his nose
    C.snake([[52, 18, 4.6], [62, 8, 4], [76, 5, 2.8], [88, 9, 1.2]], 'gold', { skin: (x, y) => ((x + y) % 6 === 0 ? -0.18 : 0) }); C.snake([[42, 17, 3.6], [47, 8, 2.8], [56, 3, 1.2]], 'gold', {});
    C.ball(39, 24, 6, 5.2, 'dark'); C.dot(35, 22, 7, 4, '#ff9a1f').dot(36, 22, 4, 2, '#fff3b0').dot(38, 21, 2, 6, '#1a0d04'); C.plate([[30, 18], [46, 21], [46, 17.6], [34, 13.6]], 'cobalt', {}); C.ball(11, 28.6, 2.2, 1.8, 'dark');
    C.plate([[26, 20], [31, 11], [33, 19]], 'violet', {}).plate([[18, 24], [22, 16], [25, 22]], 'violet', {});
    C.cut((x, y) => { const u = (x - 70) / 69, k = Math.sqrt(Math.max(0, 1 - u * u)); return y > (Math.abs(u) < 1 ? 121 + k * 6.4 : 117) - 1.5; });
    // the water, and white foam where he breaks it
    C.lump('sea', [0, 108, 140, 128], (x, y) => { const u = (x - 70) / 69, top = 119 - Math.sqrt(Math.max(0, 1 - u * u)) * 5 + Math.sin(x * 0.42) * 1.3 + Math.sin(x * 0.17 + 1) * 1.2, low = 121 + Math.sqrt(Math.max(0, 1 - u * u)) * 6.4; return Math.abs(u) < 1 && y > top && y < low ? [0, -0.3 + (y - 118) * 0.05] : null; }, { up: 0.04, noInk: 1, skin: (x, y) => ((x * 2 + y * 9) % 23 < 5 ? 0.26 : ((x + y * 7) % 19 < 4 ? -0.18 : 0)) });
    [[40, 24], [90, 26], [120, 17]].forEach(([cx, r], k) => { for (let i = 0; i < 26; i++) { const a = dHash(i, 31 + k) * 6.283, x = cx + Math.cos(a) * r * (0.7 + dHash(i, 5) * 0.35), y = 119 + Math.sin(a) * 4 * (0.7 + dHash(i, 8) * 0.4); C.dot(x, y, 2 + dHash(i, 5 + k) * 4, 1, i % 4 ? '#eafaff' : '#a8e6ff'); } });
    return C.ink('#050d22');
  },
};

// ============================================================
// WHERE YOU FIGHT THEM: three big paintings, dot by dot.
// Far away first, then closer and closer.
// ============================================================
const STAGE = (() => {
  const W = 480, H = 240, HZ = 142;         // HZ = where the ground begins
  const canvas = () => {
    const out = new Uint32Array(W * H), S = { out,
      put(x, y, c, k) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const q = hex3(c); k = k || 1; out[y * W + x] = (0xff000000 | (Math.min(255, q[2] * k) << 16) | (Math.min(255, q[1] * k) << 8) | Math.min(255, q[0] * k)) >>> 0; },
      box(x, y, w, h, c, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S.put(x + i, y + j, c, k); },
      // one color out of a list. t = 0 is the first, 1 is the last, and in between the dots mix
      mix(P, t, x, y) { return P[Math.max(0, Math.min(P.length - 1, Math.floor(t * (P.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.95)))]; },
      each(y0, y1, f) { for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) for (let x = 0; x < W; x++) { const c = f(x, y); if (c) S.put(x, y, c); } },
      // hills: f(x) says how high the ground is there
      hills(f, P, o) { for (let x = 0; x < W; x++) { const top = f(x), lean = (f(x + 3) - f(x - 3)) / 6; for (let y = Math.max(0, top | 0); y < (o.to || HZ); y++) { const deep = (y - top) / (o.fade || 40), n = dNoise(x / 7 + o.n, y / 5) - 0.5; S.put(x, y, y - top < 1 && o.rim ? o.rim : S.mix(P, 0.52 - lean * 0.75 + n * 0.5 + deep * (o.down || 0), x, y)); } } },
      disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) S.put(cx + x, cy + y, c); },
    }; return S;
  };
  const wavy = (x, a, b, n) => dNoise(x / a, n) * b;

  return {
    // the valley of Elah: two armies on two hills, and a brook in between (1 Samuel 17:3)
    goliath() {
      const S = canvas(), sky = ['#101c48', '#16296a', '#1f4290', '#3568b4', '#6d9fd6', '#b7cfe0', '#f3d9a4', '#ffe9b8'];
      S.each(0, HZ, (x, y) => { const sun = Math.max(0, 1 - Math.hypot((x - 252) / 250, (y - HZ + 20) / 104)); return S.mix(sky, y / HZ * 0.6 + sun * 0.7 + (dNoise(x / 64, y / 8) > 0.63 ? 0.1 : 0) - (dNoise(x / 90 + 7, y / 13 + 3) > 0.68 ? 0.12 : 0), x, y); });
      S.hills(x => HZ - 34 - wavy(x, 62, 40, 3) - wavy(x, 17, 11, 8), ['#22386f', '#2d4884', '#3d5e9e', '#5a80bd'], { n: 3, down: 0.5, fade: 60, rim: '#7ea3d6' });
      S.hills(x => HZ - 8 - 34 * Math.exp(-(((x - 84) / 74) ** 2)) - 40 * Math.exp(-(((x - 404) / 82) ** 2)) - wavy(x, 22, 7, 12), ['#1d2f5e', '#274173', '#33567f', '#47728c'], { n: 9, down: -0.4, fade: 50, rim: '#6d9aa8' });
      const tent = (x, y, a, b) => { for (let j = 0; j < 8; j++) for (let i = -j; i <= j; i++) S.put(x + i, y + j, i < 0 ? a : b); S.box(x - 1, y + 4, 2, 4, '#0c1430'); S.put(x, y - 1, '#f0c050'); S.box(x + 1, y - 3, 3, 2, a); };
      [[58, 104], [76, 97], [96, 98], [114, 105]].forEach((t, i) => tent(t[0], t[1], i & 1 ? '#5f92f5' : '#3f6fdc', '#1f3fa8')); [[372, 98], [392, 90], [412, 89], [434, 95]].forEach((t, i) => tent(t[0], t[1], i & 1 ? '#c98a3c' : '#a8622e', '#6b3a1c'));
      [[86, 112], [402, 106], [66, 114], [424, 108]].forEach(f => { S.box(f[0], f[1], 2, 2, '#ffcb3a'); S.put(f[0], f[1] - 1, '#fff5bd'); S.put(f[0] + 1, f[1] - 2, '#ff8420'); });
      const land = ['#1c3a3c', '#27514a', '#356b52', '#4b8658', '#6ea062', '#a3b56a'];
      S.each(HZ, H, (x, y) => { const d = (y - HZ) / (H - HZ), s = 5 + d * 26, n = dNoise(x / s, y / (1.6 + d * 7)), m = dNoise(x / (s * 3.2) + 5, y / (4 + d * 16) + 9); return S.mix(m > 0.62 ? ['#4a3d3a', '#6b5646', '#8d7253', '#b2945f', '#cbb074'] : land, 0.76 - d * 0.34 + (n - 0.5) * 0.7 - Math.abs(x - 240) / 1500, x, y); });
      for (let x = 0; x < W; x++) { const a = HZ + 9 + wavy(x, 46, 7, 21), b = a + 7 + wavy(x, 30, 3, 5); for (let y = a | 0; y < b; y++) { const e = y < a + 1 || y > b - 2; S.put(x, y, e ? '#8fc4e8' : (dNoise(x / 8, y / 1.6) > 0.66 ? '#cfeaff' : (y - a < 4 ? '#3a7fc8' : '#245ca4'))); } S.put(x, b | 0, '#1b3b46'); }
      for (let i = 0; i < 150; i++) { const d = dHash(i, 3), y = HZ + 22 + d * (H - HZ - 24), x = dHash(i, 9) * W, s = 1 + d * 4 | 0; if (i % 3) { for (let k = 0; k < 3; k++) S.box(x + k * (1 + (s >> 1)), y - s - (k === 1 ? s : 0), 1, s + (k === 1 ? s : 0) + 1, d > 0.6 ? '#1d4440' : '#356b52'); } else { const r = s + 1; for (let j = -s; j <= s; j++) for (let k = -r * 1.5 | 0; k <= r * 1.5; k++) { const e = (k / (r * 1.5)) ** 2 + (j / (s + 0.4)) ** 2; if (e <= 1) S.put(x + k, y + j, j > s * 0.45 ? '#2b3a5e' : (j < -s * 0.2 && k < r * 0.6 ? '#b7c6e6' : '#6a7ba6')); } } }
      return S;
    },
    // under the lotus trees, hidden in the reeds of the marsh (Job 40:21)
    behemoth() {
      const S = canvas(), sky = ['#081634', '#0b2148', '#10325f', '#184c7c', '#2b7196', '#5aa3b2', '#a6d6c4'];
      S.each(0, HZ, (x, y) => { const m = Math.hypot(x - 222, y - 62); return m < 21 ? (m > 19 ? '#d3e2ea' : (Math.hypot(x - 215, y - 57) < 5 || Math.hypot(x - 229, y - 68) < 6.4 || Math.hypot(x - 227, y - 52) < 3 || Math.hypot(x - 214, y - 72) < 3 ? '#d3e2ea' : '#f2f8f4')) : S.mix(sky, y / HZ * 0.74 + Math.max(0, 1 - m / 120) * 0.36 + (dNoise(x / 58, y / 7) > 0.66 ? 0.09 : 0), x, y); });
      for (let i = 0; i < 70; i++) { const x = dHash(i, 71) * W, y = dHash(i, 13) * 74; if (Math.hypot(x - 222, y - 62) > 44) S.put(x, y, i % 4 ? '#7fb0d4' : '#fff'); }
      S.hills(x => HZ - 26 - wavy(x, 70, 40, 5) - wavy(x, 15, 9, 2), ['#143456', '#1b4668', '#26607e', '#3a8092'], { n: 4, down: 0.6, fade: 60, rim: '#4f9aa6' });
      // cedar trees: a tall trunk, and flat green clouds stacked on top
      const cedar = (x, y, h, P, seed) => { const w = h * 0.55; S.box(x - h * 0.025, y - h * 0.8, Math.max(2, h * 0.06), h * 0.8, P[0]); for (let k = 0; k < 6; k++) { const t = k / 5, cy = y - h * (0.34 + t * 0.62), rx = w * (1 - t * 0.68) * (0.8 + dHash(k, seed) * 0.4), ry = h * 0.062, cx = x + (dHash(k + 9, seed) - 0.5) * w * 0.36; for (let j = -ry * 1.5; j <= ry * 1.2; j++) for (let i = -rx; i <= rx; i++) { const e = (i / rx) ** 2 + (j / (j < 0 ? ry * 1.5 : ry)) ** 2 + (dNoise((cx + i) / 5, (cy + j) / 4) - 0.5) * 0.7; if (e < 0.9) S.put(cx + i, cy + j, S.mix(P, 0.5 - j / ry * 0.36 - i / rx * -0.12 + (dNoise((cx + i) / 3, (cy + j) / 2) - 0.5) * 0.5, (cx + i) | 0, (cy + j) | 0)); } } };
      const farP = ['#0d2c44', '#11394f', '#184c5c', '#236668'], nearP = ['#06201f', '#0b3431', '#125043', '#1f7056', '#3a946b', '#74c08c'];
      for (let i = 0; i < 17; i++) cedar(8 + i * 29 + dHash(i, 4) * 14, HZ + 1, 40 + dHash(i, 6) * 26, farP, i);
      const wet = ['#0b2a3c', '#0f3b4e', '#175566', '#267884', '#54a8a8', '#a6dccb'];
      S.each(HZ, H, (x, y) => { const d = (y - HZ) / (H - HZ), g = Math.max(0, 1 - Math.abs(x - 222 + Math.sin(y * 0.9) * 5) / (16 + d * 30)); return S.mix(wet, 0.5 - d * 0.3 + (dNoise(x / (12 + d * 30), y / (1.3 + d * 3)) - 0.5) * 0.8 + g * 0.5, x, y); });
      [[34, 118, 1], [86, 96, 2], [402, 104, 3], [452, 124, 4], [140, 78, 7]].forEach(t => cedar(t[0], HZ + 8, t[1], nearP, t[2] + 20));
      const grass = ['#0c3230', '#134a3c', '#1f6a49', '#349058', '#62b468', '#a9d67c'];
      S.each(HZ + 6, H, (x, y) => { const v = ((x - 246) / 262) ** 2 + ((y - 214) / 62) ** 2 + (dNoise(x / 24, y / 9) - 0.5) * 0.24; if (v > 1) return null; if (v > 0.95) return '#0a2a2c'; const d = (y - HZ) / (H - HZ), s = 4 + d * 14; return S.mix(dNoise(x / 60 + 3, y / 18) > 0.66 ? ['#3a2f2c', '#57463a', '#7a6248', '#a08458'] : grass, 0.66 - d * 0.22 + (dNoise(x / s, y / (s * 0.42)) - 0.5) * 0.7 + (v > 0.86 ? 0.2 : 0), x, y); });
      for (let i = 0; i < 46; i++) { const l = i < 23, x = l ? dHash(i, 31) * 74 : W - dHash(i, 31) * 74, h = 34 + dHash(i, 8) * 46, y = H - dHash(i, 2) * 20, b = (dHash(i, 5) - 0.5) * 12; for (let k = 0; k < h; k++) S.box(x + b * (k / h) ** 2, y - k, k < h * 0.5 ? 2 : 1, 1, i & 1 ? '#1f7056' : '#12463c'); if (i % 3 === 0) S.box(x + b * 0.9 - 1, y - h, 3, 9, '#7a4a28'); }
      [[176, 156, 8], [330, 160, 9], [120, 172, 8], [412, 176, 11], [70, 160, 7]].forEach(p => { for (let y = -p[2] / 3 | 0; y <= p[2] / 3; y++) for (let x = -p[2]; x <= p[2]; x++) if ((x / p[2]) ** 2 + (y / (p[2] / 3)) ** 2 <= 1 && !(x > 0 && Math.abs(y) < x * 0.16)) S.put(p[0] + x, p[1] + y, y < 0 ? '#62b468' : '#2c8358'); S.box(p[0] - 2, p[1] - 4, 4, 3, '#d7ccff'); S.box(p[0] - 1, p[1] - 5, 2, 2, '#fff'); });
      return S;
    },
    // out on the wild sea (Job 41:31)
    leviathan() {
      const S = canvas(), sky = ['#050a1f', '#0a1433', '#101f4a', '#1a3166', '#2a4a86', '#4a72b0', '#8fb4dc'];
      S.each(0, HZ, (x, y) => { const c = dNoise(x / 74, y / 20 + 4) * 0.7 + dNoise(x / 22, y / 9) * 0.3, m = Math.max(0, 1 - Math.hypot((x - 150) / 150, (y - 74) / 66)); return S.mix(sky, 0.1 + y / HZ * 0.26 + (c - 0.46) * 0.9 + m * 0.42, x, y); });
      const bolt = (x, y, to, n) => { let a = x; for (let k = y; k < to; k++) { a += (dHash(k, n) - 0.5) * 5.4; S.box(a - 1, k, 4, 1, '#3f6fc0'); S.box(a, k, 2, 1, '#f4fbff'); if (n < 9 && k % 23 === 11) bolt(a, k, k + 20, n + 9 + k); } }; bolt(152, 10, HZ - 6, 3); bolt(396, 0, 84, 6);
      const sea = ['#06122e', '#0a2148', '#103468', '#1a5090', '#2f7cc0', '#6fb8e8', '#d6f2ff'];
      const crest = (y0, amp, len, P, seed, to) => { for (let x = 0; x < W; x++) { const q = (x / len + seed * 0.37) % 1, up = Math.pow(1 - Math.abs(q * 2 - 1), 1.7), top = y0 - up * amp - wavy(x, 26, 5, seed); for (let y = top | 0; y < to; y++) { const d = y - top; S.put(x, y, d < 1.6 ? '#e8f8ff' : (d < 3.4 && dHash(x, y) > 0.35 ? '#9fd4f5' : S.mix(P, 0.62 - d / (amp + 26) * 0.6 + (q > 0.5 ? -0.12 : 0.12) + (dNoise(x / 12 + seed, d / 3) - 0.5) * 0.5, x, y))); } } };
      crest(HZ + 2, 10, 74, sea.slice(0, 5), 1, H); crest(HZ + 13, 20, 132, sea.slice(0, 6), 2, H); crest(HZ + 26, 12, 96, sea, 3, H);
      const rock = ['#0c1430', '#16224a', '#233364', '#364b84', '#5670a8', '#93aedb'];
      S.each(HZ + 14, H, (x, y) => { const v = ((x - 246) / 250) ** 2 + ((y - 222) / 64) ** 2 + (dNoise(x / 19, y / 8) - 0.5) * 0.3; if (v > 1.06) return null; if (v > 0.97) return dHash(x, y) > 0.3 ? '#e8f8ff' : '#8fc4ec'; if (v > 0.9 && y > 190) return '#0a1130'; const d = (y - HZ) / (H - HZ), n = dNoise(x / (9 + d * 12), y / (3 + d * 4)), z = dNoise(x / 34 + 8, y / 7 + 2); if (Math.abs(n - 0.5) < 0.022) return '#0a1130'; return S.mix(rock, 0.6 - d * 0.18 + (n - 0.5) * 0.5 + (z > 0.7 ? 0.32 : 0) + (v > 0.84 ? 0.16 : 0), x, y); });
      for (let i = 0; i < 150; i++) { const x = dHash(i, 41) * W, y = dHash(i, 17) * H, l = 5 + dHash(i, 3) * 7; for (let k = 0; k < l; k++) S.put(x - k * 0.36, y + k, k & 1 ? '#6f97cc' : '#4a72b0'); }
      return S;
    },
  };
})();
const STAGE_SIZE = [480, 240];
