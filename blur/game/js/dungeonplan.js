// ============================================================
// THE THREE BIG DUNGEONS, painted by the computer.
// A dungeon starts as a PLAN: a list of rooms, halls and caves on
// squared paper (one square = 40 steps). From the plan we get the
// walls, the bricks, the light of every torch and the little map.
// ============================================================
const SQ = 40, DOT = 2, PER = SQ / DOT;     // one square, one painted dot, dots in a square
const FACE = 27;                            // how tall a wall is, in dots
const TILE = 240;                           // floor patterns repeat after this many dots
const MAT = { slab: 1, plank: 2, cobble: 3, rock: 4, tile: 5, royal: 6, sand: 7, dune: 8, dirt: 9, steps: 10, across: 11, along: 12, grass: 13, water: 20 };
const canWalk = s => s > 0 && s < 20;

// a table of random numbers, made once: always the same, so the walls never move
const RND = new Float32Array(65536);
for (let i = 0; i < 65536; i++) { let h = Math.imul(i & 255, 374761393) ^ Math.imul(i >> 8, 668265263) ^ 0x5bf03635; h = Math.imul(h ^ (h >>> 13), 1274126177); RND[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const dHash = (x, y) => RND[((y & 255) << 8) | (x & 255)];
// smooth bumps, 0 to 1. With a period p the pattern joins up with itself
const _fl = Math.floor;
const dNoise = (x, y, p) => {
  let x0 = _fl(x), y0 = _fl(y); const a = x - x0, b = y - y0, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); let x1 = x0 + 1, y1 = y0 + 1;
  if (p) { x0 = ((x0 % p) + p) % p; x1 = x1 % p; y0 = ((y0 % p) + p) % p; y1 = y1 % p; }
  const j = (y0 & 255) << 8, k = (y1 & 255) << 8; x0 &= 255; x1 &= 255;
  return (RND[j | x0] * (1 - u) + RND[j | x1] * u) * (1 - v) + (RND[k | x0] * (1 - u) + RND[k | x1] * u) * v;
};
const _hex = {};
const hex3 = c => _hex[c] || (c.length === 4 ? hex3('#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]) : 0) || (_hex[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);

// is this spot part of a secret room?
const inSecret = (q, x, y) => q.shapes.some(s => s[0] === 'room' ? x > s[2] && x < s[4] && y > s[3] && y < s[5] : ((x - s[2]) / s[4]) ** 2 + ((y - s[3]) / s[5]) ** 2 < 1.7);

class Plan {
  constructor(D, closed) {                  // closed = leave the secret rooms out
    this.D = D; this.w = D.w; this.h = D.h; this.tw = D.w / DOT; this.th = D.h / DOT;
    this.m = new Uint8Array(this.tw * this.th);
    D.shapes.forEach(s => this[s[0]](...s.slice(1)));
    if (!closed) (D.secrets || []).forEach(q => q.shapes.forEach(s => this[s[0]](...s.slice(1))));
    if (D.look.cliff || D.look.face === 'rock') this.tidy();
  }
  // caves have ragged edges: fill in the little slivers of floor that are too thin to be a place
  tidy() {
    const S = 4, K = 4.6, w = Math.ceil(this.tw / S), h = Math.ceil(this.th / S), T = this.tw, m = this.m, wall = new Uint8Array(w * h), at = (i, j) => Math.min(this.th - 1, j * S + 2) * T + Math.min(T - 1, i * S + 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) wall[j * w + i] = m[at(i, j)] ? 0 : 1;
    const out = Nav.edt(wall, w, h, 1), near = Nav.edt(out.map(d => (d >= K * K ? 1 : 0)), w, h, 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i; if (near[o] <= K * K || wall[o] && near[o] > 400) continue; for (let y = j * S; y < Math.min(this.th, j * S + S); y++) for (let x = i * S; x < Math.min(T, i * S + S); x++) { const s = m[y * T + x]; if (s === MAT.rock || s === MAT.dirt || s === MAT.grass && this.D.look.face === 'rock') m[y * T + x] = 0; } }
    // and sweep up the crumbs: bits of wall that stand all alone and are far too small to be a wall
    const seen = new Uint8Array(m.length), big = 1000;
    for (let s = T + 1; s < m.length - T; s++) {
      if (m[s] || seen[s] || !m[s - 1]) continue; const q = [s], st = m[s - 1]; let wide = false; seen[s] = 1;
      for (let k = 0; k < q.length && k <= big && !wide; k++) for (const o of [q[k] - 1, q[k] + 1, q[k] - T, q[k] + T]) { if (m[o] || o < 0 || o >= m.length) continue; if (!seen[o]) { seen[o] = 1; q.push(o); } else if (seen[o] === 2) wide = true; }
      if (wide || q.length > big) q.forEach(o => { seen[o] = 2; }); else q.forEach(o => { m[o] = st; });
    }
  }
  // ---- things you can draw on the plan (numbers are squares) ----
  room(st, x0, y0, x1, y1) { const a = Math.round(x0 * PER), b = Math.round(x1 * PER), e = Math.round(y1 * PER); for (let y = Math.round(y0 * PER); y < e; y++) this.m.fill(st, y * this.tw + a, y * this.tw + b); }
  oval(st, cx, cy, rx, ry, wob) {           // a cave: round, with a bumpy edge
    if (wob == null) wob = 0.15; const k = 1 + wob * 1.5, T = this.tw;
    for (let y = Math.max(1, Math.floor((cy - ry * k) * PER)); y < Math.min(this.th - 1, (cy + ry * k) * PER); y++) for (let x = Math.max(1, Math.floor((cx - rx * k) * PER)); x < Math.min(T - 1, (cx + rx * k) * PER); x++) {
      const dx = (x / PER - cx) / rx, dy = (y / PER - cy) / ry, d = dx * dx + dy * dy; if (d > k * k) continue;
      if (d > (2 - k) * (2 - k)) { const e = 1 + wob * (dNoise(x / 38, y / 38) * 2 - 1) + wob * 0.35 * (dNoise(x / 9, y / 9) * 2 - 1); if (d >= e * e) continue; }
      if (st < 20 || this.m[y * T + x]) this.m[y * T + x] = st;
    }
  }
  tube(st, r, ...p) {                       // a winding tunnel through these points
    const T = this.tw, R = r * PER * 1.4;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] * PER, ay = p[i + 1] * PER, bx = p[i + 2] * PER, by = p[i + 3] * PER, l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      for (let y = Math.max(1, Math.floor(Math.min(ay, by) - R)); y < Math.min(this.th - 1, Math.max(ay, by) + R); y++) for (let x = Math.max(1, Math.floor(Math.min(ax, bx) - R)); x < Math.min(T - 1, Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2)), d = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
        if (d < r * PER * 1.42 && (this.over ? canWalk(this.m[y * T + x]) : !this.m[y * T + x]) && (d < r * PER * 0.58 || d < r * PER * (1 + 0.42 * (dNoise(x / 24, y / 24) * 2 - 1)))) this.m[y * T + x] = st;
      }
    }
  }
  path(st, r, ...p) { this.over = true; this.tube(st, r, ...p); this.over = false; }      // a path or a brook, over the floor that is already there
  at(x, y) { const a = (x / DOT) | 0, b = (y / DOT) | 0; return a < 0 || b < 0 || a >= this.tw || b >= this.th ? 0 : this.m[b * this.tw + a]; }

  // ---- light: it spreads out from every flame, round corners, but never through a wall ----
  shine(lights) {
    const Q = 4, gw = this.gw = Math.ceil(this.tw / Q), gh = this.gh = Math.ceil(this.th / Q), n = gw * gh, L = this.L = new Float32Array(n * 3), open = new Uint8Array(n), far = new Uint16Array(n).fill(65535), amb = this.D.look.amb;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i; open[k] = this.m[Math.min(this.th - 1, j * Q + 2) * this.tw + Math.min(this.tw - 1, i * Q + 2)] ? 1 : 0; const v = 0.86 + 0.28 * dNoise(i / 14, j / 14); L[k * 3] = amb[0] * v; L[k * 3 + 1] = amb[1] * v; L[k * 3 + 2] = amb[2] * v; }
    (lights || this.D.lights).forEach(([kind, x, y, r, k]) => {
      const c = LIGHT[kind], fx = x * PER / Q, fy = y * PER / Q, R = (r || c.r) * PER / Q, s = (fy | 0) * gw + (fx | 0), q = [s]; if (!open[s]) return; far[s] = 0;
      for (let h = 0; h < q.length; h++) {
        const i = q[h], d = far[i]; if (d > R * 10) continue;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = i + b * gw + a; if ((!a && !b) || o < 0 || o >= n || !open[o]) continue; const e = d + (a && b ? 14 : 10); if (e < far[o]) { far[o] = e; q.push(o); } }
      }
      for (const i of q) {
        if (far[i] === 65535) continue; const g = far[i] / 10, e = Math.hypot(i % gw + 0.5 - fx, ((i / gw) | 0) + 0.5 - fy), t = 1 - (g < e * 1.1 + 1 ? e : g) / R; far[i] = 65535;
        if (t > 0) { const v = t * t * (3 - 2 * t) * (k || c.k); L[i * 3] += c.c[0] * v; L[i * 3 + 1] += c.c[1] * v; L[i * 3 + 2] += c.c[2] * v; }
      }
    });
    for (let k = 0; k < n * 3; k += 3) { const v = Math.max(L[k], L[k + 1], L[k + 2]); if (v > 1) { const f = (1 + (v - 1) * 0.42) / v; L[k] *= f; L[k + 1] *= f; L[k + 2] *= f; } }      // many lights together never burn out the picture
    for (let pass = 0; pass < 2; pass++) {    // let it touch the foot of the walls too
      const add = [];
      for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) { const k = j * gw + i; if (open[k]) continue; let c = 0, r = 0, g = 0, b = 0; for (const o of [k - 1, k + 1, k - gw, k + gw]) if (open[o]) { c++; r += L[o * 3]; g += L[o * 3 + 1]; b += L[o * 3 + 2]; } if (c) add.push(k, r / c, g / c, b / c); }
      for (let a = 0; a < add.length; a += 4) { const k = add[a]; open[k] = 1; L[k * 3] = add[a + 1]; L[k * 3 + 1] = add[a + 2]; L[k * 3 + 2] = add[a + 3]; }
    }
  }
  // the same plan, but one secret room is filled in with solid wall
  sealed(q) {
    const P = Object.create(this), [x0, y0, x1, y1] = q.box; P.closed = true; P.m = this.m.slice();
    for (let y = Math.round(y0 * PER); y < y1 * PER; y++) for (let x = Math.round(x0 * PER); x < x1 * PER; x++) if (inSecret(q, (x + 0.5) / PER, (y + 0.5) / PER)) P.m[y * this.tw + x] = 0;
    P.shine(this.D.lights.filter(l => l[1] > x0 - 9 && l[1] < x1 + 9 && l[2] > y0 - 9 && l[2] < y1 + 9 && !inSecret(q, l[1], l[2]))); return P;
  }
  // how bright is it here? (a tint for things that stand up)
  tint(x, y) { const i = Math.min(this.gh - 1, Math.max(0, (y / DOT / 4) | 0)) * this.gw + Math.min(this.gw - 1, Math.max(0, (x / DOT / 4) | 0)), f = v => Math.min(255, Math.max(120, Math.round(90 + v * 165))); return (f(this.L[i * 3]) << 16) | (f(this.L[i * 3 + 1]) << 8) | f(this.L[i * 3 + 2]); }

  // ---- paint it. Box = only this part, in squares ----
  paint(box) {
    const { tw, th, m, D } = this, K = D.look, x0 = box ? Math.round(box[0] * PER) : 0, y0 = box ? Math.round(box[1] * PER) : 0, x1 = box ? Math.round(box[2] * PER) : tw, y1 = box ? Math.round(box[3] * PER) : th, W = x1 - x0, H = y1 - y0;
    if (!this.L) this.shine();
    const out = new Uint32Array(W * H), lum = new Uint8Array(W * H);              // lum: 0 = no light on it, else dots down to the floor + 1
    // look a little further than the box, so the edges always fit
    const M = 34, ex = Math.max(0, x0 - M), ey = Math.max(0, y0 - M), eW = Math.min(tw, x1 + M) - ex, eH = Math.min(th, y1 + M) - ey, N = eW * eH;
    const dn = new Uint8Array(N), up = new Uint8Array(N), far = new Uint8Array(N).fill(250);
    // squares that are nowhere near a room are simply dark: skip them
    const cw = Math.ceil(tw / PER) + 1, ch = Math.ceil(th / PER) + 1, near = new Uint8Array(cw * ch);
    for (let y = 2; y < th; y += 5) for (let x = 2; x < tw; x += 5) if (m[y * tw + x]) { const a = (x / PER) | 0, b = (y / PER) | 0; for (let v = Math.max(0, b - 3); v <= Math.min(ch - 1, b + 2); v++) for (let u = Math.max(0, a - 2); u <= Math.min(cw - 1, a + 2); u++) near[v * cw + u] = 1; }
    const runs = []; for (let b = 0; b < ch; b++) { const r = []; for (let a = 0; a < cw; a++) if (near[b * cw + a]) { const e = r[r.length - 1]; if (e && e[1] === a * PER) e[1] = (a + 1) * PER; else r.push([a * PER, (a + 1) * PER]); } runs.push(r); }
    const spans = (y, lo, hi, f) => { for (const r of runs[(y / PER) | 0]) { const a = Math.max(lo, r[0]), b = Math.min(hi, r[1]); if (a < b) f(a, b); } };
    // how far down to the floor (for walls), how far up to the wall (for floors)
    for (let j = eH - 1; j >= 0; j--) spans(ey + j, ex, ex + eW, (a, b) => { let i = j * eW + a - ex, q = (ey + j) * tw + a; for (const e = i + b - a; i < e; i++, q++) if (!m[q]) { const v = j < eH - 1 ? (m[q + tw] ? 1 : dn[i + eW] + 1) : 251; dn[i] = v > 250 || v === 1 && !(j < eH - 1 && m[q + tw]) ? 250 : v; } });
    for (let j = 0; j < eH; j++) spans(ey + j, ex, ex + eW, (a, b) => { let i = j * eW + a - ex, q = (ey + j) * tw + a; for (const e = i + b - a; i < e; i++, q++) { const s = m[q]; if (!s) continue; const p = j ? m[q - tw] : 0, u = j ? up[i - eW] : 0; up[i] = s === MAT.water ? (p === s ? Math.min(250, u + 1) : 1) : (p === MAT.water ? 99 : Math.min(250, u + 1)); } });
    // how far is it to the nearest room? (3 = one dot)
    for (let j = 0; j < eH; j++) spans(ey + j, ex, ex + eW, (a, b) => { let i = j * eW + a - ex, q = (ey + j) * tw + a; for (const e = i + b - a; i < e; i++, q++) { if (m[q] || dn[i] <= FACE) { far[i] = 0; continue; } let v = far[i - 1] + 3; if (j) { const o = i - eW; if (far[o] + 3 < v) v = far[o] + 3; if (far[o - 1] + 4 < v) v = far[o - 1] + 4; if (far[o + 1] + 4 < v) v = far[o + 1] + 4; } if (v < far[i]) far[i] = v; } });
    for (let j = eH - 1; j >= 0; j--) spans(ey + j, ex, ex + eW, (a, b) => { let i = j * eW + b - ex - 1; for (const e = i - (b - a); i > e; i--) { if (!far[i]) continue; let v = far[i + 1] + 3; if (j < eH - 1) { const o = i + eW; if (far[o] + 3 < v) v = far[o] + 3; if (far[o - 1] + 4 < v) v = far[o - 1] + 4; if (far[o + 1] + 4 < v) v = far[o + 1] + 4; } if (v < far[i]) far[i] = v; } });

    const pack = (r, g, b) => (0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
    const wet = K.water.map(hex3), top = hex3(K.top), rim = hex3(K.rim), dark = hex3(K.far), RIM = pack(...rim), step = hex3(K.steps), floors = [], bricks = faceTile(K, K.face), raw = K.face === 'rock' ? bricks : faceTile(K, 'rock');
    const TOPS = []; for (let q = 0; q < 251; q++) { const t = Math.max(0, Math.min(1, (q / 3 - 5) / 21)), e = q < 10 ? 0.7 : 1; TOPS.push(top.map((c, i) => (c * (1 - t) + dark[i] * t) * e)); }
    out.fill(pack(...dark));
    for (let j = 0; j < H; j++) { const y = y0 + j; spans(y, x0, x1, (a, b) => {
      for (let x = a; x < b; x++) {
        const o = j * W + x - x0, q = y * tw + x, z = (y - ey) * eW + x - ex, s = m[q];
        if (!s) {
          const d = dn[z];
          if (d <= FACE) { const g = m[q + d * tw], t = g === MAT.rock || g === MAT.dirt ? raw : bricks, k = ((FACE - d) * TILE + x % TILE) * 3, e = d < 3 ? 0.62 : (d < 6 ? 0.85 : 1); out[o] = pack(t[k] * e, t[k + 1] * e, t[k + 2] * e); lum[o] = d + 1; }
          else if (far[z] <= 6) out[o] = RIM;
          else { const c = TOPS[far[z]], e = 0.9 + 0.2 * dHash(x >> 1, y >> 1); out[o] = pack(c[0] * e, c[1] * e, c[2] * e); }
          continue;
        }
        lum[o] = 1; const u = up[z];
        if (s === MAT.water) {
          if (u <= 5) { const k = ((FACE - 6 - u) * TILE + x % TILE) * 3; out[o] = pack(bricks[k] * 0.5, bricks[k + 1] * 0.55, bricks[k + 2] * 0.62); continue; }
          const w = u <= 7 || m[q - 1] !== s || m[q + 1] !== s || m[q + tw] !== s ? wet[3] : (dNoise(x / 9, y / 4.2) > 0.74 ? wet[2] : (dNoise(x / 26 + 9, y / 15) > 0.5 ? wet[1] : wet[0])); out[o] = pack(w[0], w[1], w[2]); continue;
        }
        const shade = (u < 4 ? 0.58 : (u < 8 ? 0.74 : (u < 12 ? 0.88 : 1))) * (!m[q - 1] || !m[q - 2] || !m[q + 1] ? 0.72 : 1);
        if (s === MAT.steps) { const v = (y - D.steps[1] * PER) / ((D.steps[3] - D.steps[1]) * PER), k = (y % 7 === 0 ? 0.62 : (y % 7 === 1 ? 1.18 : 1)) * (0.6 + v * 0.7) * shade; out[o] = pack(step[0] * k, step[1] * k, step[2] * k); continue; }
        const f = floors[s] || (floors[s] = floorTile(s, K)), k = ((y % TILE) * TILE + x % TILE) * 3; out[o] = pack(f[k] * shade, f[k + 1] * shade, f[k + 2] * shade);
      }
    }); }
    const B = new Brush(out, x0, y0, W, H, m, tw); if (D.decor) D.decor(B, this);
    // now light it, in soft steps like an old game
    const { L, gw, gh } = this, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), Q = 11;
    for (let j = 0; j < H; j++) spans(y0 + j, x0, x1, (xa, xb) => {
      for (let x = xa; x < xb; x++) {
        const o = j * W + x - x0, l = lum[o]; if (!l) continue;
        const y = y0 + j + (l > 1 ? l + 2 : 0); let gx = x / 4 - 0.5, gy = y / 4 - 0.5; if (gx < 0) gx = 0; else if (gx > gw - 1.01) gx = gw - 1.01; if (gy < 0) gy = 0; else if (gy > gh - 1.01) gy = gh - 1.01;
        const a = gx | 0, b = gy | 0, u = gx - a, v = gy - b, p = (b * gw + a) * 3, q = p + gw * 3, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, t = BAY[((y0 + j) & 3) * 4 + (x & 3)], c = out[o];
        out[o] = pack((c & 255) * (((L[p] * w0 + L[p + 3] * w1 + L[q] * w2 + L[q + 3] * w3) * Q + t) | 0) / Q, ((c >> 8) & 255) * (((L[p + 1] * w0 + L[p + 4] * w1 + L[q + 1] * w2 + L[q + 4] * w3) * Q + t) | 0) / Q, ((c >> 16) & 255) * (((L[p + 2] * w0 + L[p + 5] * w1 + L[q + 2] * w2 + L[q + 5] * w3) * Q + t) | 0) / Q);
      }
    });
    B.glows.forEach(g => B.px(...g));         // things that shine by themselves
    return { w: W, h: H, dots: out };
  }
  // the little map: plain and bright, so you can read it
  mini(box) {
    const k = 10, W = Math.ceil(this.tw / k), H = Math.ceil(this.th / k), out = new Uint32Array(W * H), F = this.D.look.map;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const s = this.m[Math.min(this.th - 1, j * k + 5) * this.tw + Math.min(this.tw - 1, i * k + 5)], c = hex3(!s ? F.wall : (s === MAT.water ? F.water : (s === MAT.steps ? '#ffe9b0' : F.floor))); out[j * W + i] = (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
    return { w: W, h: H, dots: out };
  }
}

// a brush that paints straight onto the dots
class Brush {
  constructor(out, x0, y0, w, h, m, tw) { Object.assign(this, { out, x0, y0, w, h, m, tw, glows: [] }); }
  px(x, y, w, h, c, k) {
    if (c === '#00000000') { x = Math.round(x) - this.x0; y = Math.round(y) - this.y0; for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) this.out.fill(0, j * this.w + Math.max(0, x), j * this.w + Math.min(this.w, x + w)); return; }
    c = typeof c === 'string' ? hex3(c) : c; k = k || 1; const v = (0xff000000 | (Math.min(255, c[2] * k) << 16) | (Math.min(255, c[1] * k) << 8) | Math.min(255, c[0] * k)) >>> 0;
    x = Math.round(x) - this.x0; y = Math.round(y) - this.y0; const a = Math.max(0, x), b = Math.min(this.w, x + w); if (b <= a) return;
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) this.out.fill(v, j * this.w + a, j * this.w + b);
  }
  mul(x, y, w, h, k) { x = Math.round(x) - this.x0; y = Math.round(y) - this.y0; for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) { const o = j * this.w + i, c = this.out[o]; this.out[o] = (0xff000000 | (Math.min(255, ((c >> 16) & 255) * k) << 16) | (Math.min(255, ((c >> 8) & 255) * k) << 8) | Math.min(255, (c & 255) * k)) >>> 0; } }
  glow(...a) { this.glows.push(a); }
  on(x, y) { return this.m[Math.round(y) * this.tw + Math.round(x)]; }
  line(ax, ay, bx, by, r, c, k) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / Math.max(1, r * 0.6))); for (let i = 0; i <= n; i++) this.disc(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, r, c, k); }
  disc(x, y, r, c, k) { for (let j = Math.ceil(-r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); this.px(x - w, y + j, Math.max(1, Math.round(w * 2)), 1, c, k); } }
}

// ---------- floor patterns ----------
function floorTile(s, K) {
  const t = new Uint8Array(TILE * TILE * 3), C = (K.floors[s] || ['#808080']).map(hex3);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const n = dHash(x, y); let c = C[0], k = n < 0.06 ? 0.92 : (n > 0.95 ? 1.07 : 1);
    if (s === MAT.slab || s === MAT.sand || s === MAT.royal) {
      const w = PER, r = (y / w) | 0, sx = s === MAT.royal ? x : (x + (r & 1) * 10) % TILE, q = (sx / w) | 0, u = sx % w, v = y % w, h = dHash(q + 31, r + 7);
      if (s === MAT.royal) { c = (q + r) & 1 ? C[0] : C[1]; const e = Math.abs(u - 9.5) + Math.abs(v - 9.5); if ((q + r) & 1 && e < 5) c = e < 3 ? C[2] : C[1]; k *= 0.95 + h * 0.1; } else { if (h > 0.8 && C[1]) c = C[1]; k *= 0.9 + ((h * 7) % 1) * 0.2; }
      if (!u || !v) k *= 0.66; else if (u === 1 || v === 1) k *= 1.13; else if (u === w - 1 || v === w - 1) k *= 0.87;
      else if (h < 0.075 && s !== MAT.royal) { const f = h * 40 % 1 > 0.5 ? w - u : u, g = f - 4 - v * (0.35 + h * 5) - Math.sin(v * 0.8 + h * 90) * 2.4; if (Math.abs(g) < 0.8 && v > h * 90) k *= 0.64; else if (Math.abs(g - 1) < 0.6) k *= 1.08; }
      if (C[2] && s !== MAT.royal && dNoise(x / 24 + 5, y / 24, 10) > 0.68 && dNoise(x / 5, y / 5, 48) > 0.5) c = C[2];
    } else if (s === MAT.plank) {
      const r = (y / 8) | 0, sx = (x + r * 37) % TILE, q = (sx / 60) | 0, u = sx % 60, v = y % 8, h = dHash(q + 3, r + 91);
      c = h > 0.6 ? C[1] : C[0]; k *= 0.9 + h * 0.18; if (!v || !u) k *= 0.56; else if (v === 1) k *= 1.12; else if ((v === 3 || v === 5) && dNoise(sx / 11, r * 3.1) > 0.62) k *= 0.86; if ((u === 3 || u === 57) && (v === 3)) k *= 0.5;
    } else if (s === MAT.cobble) {
      const r = (y / 8) | 0, sx = (x + (r & 1) * 5) % TILE, q = (sx / 10) | 0, u = sx % 10, v = y % 8, h = dHash(q + 77, r + 5), e = (u < 1 || u > 8 ? 1 : 0) + (v < 1 || v > 6 ? 1 : 0);
      c = h > 0.66 ? C[1] : C[0]; k *= 0.86 + h * 0.26; if (u === 0 || v === 0 || (e === 2)) k *= 0.52; else if (v === 1 || u === 1) k *= 1.14; else if (v === 7 || u === 9) k *= 0.8;
    } else if (s === MAT.tile) {
      const q = (x / 10) | 0, r = (y / 10) | 0, u = x % 10, v = y % 10, h = dHash(q + 9, r + 61); c = (q + r) & 1 ? C[0] : C[1]; if (h > 0.93) c = C[2]; k *= 0.92 + h * 0.14; if (!u || !v) k *= 0.6; else if (u === 1 || v === 1) k *= 1.16; if (h < 0.05 && u > 2 && v > 3) k *= 0.6;
    } else if (s === MAT.across || s === MAT.along) {        // bridge boards lie across the way you walk
      const g = s === MAT.across ? x : y, q = (g / 6) | 0, u = g % 6, h = dHash(q, 17); c = h > 0.5 ? C[1] : C[0]; k *= 0.86 + h * 0.24; if (!u) k *= 0.45; else if (u === 1) k *= 1.16; else if (u === 5) k *= 0.8;
    } else {                                  // bare ground: rock, dirt, sand, grass
      const a = dNoise(x / 20, y / 20, 12), b = dNoise(x / 6 + 40, y / 6, 40), v = a * 0.65 + b * 0.35;
      c = v > 0.6 ? C[1] : (v < 0.36 ? C[2] : C[0]); k *= 0.96 + b * 0.1;
      if (s === MAT.dune) { const w = Math.sin(y / 4.774648 + dNoise(x / 24, y / 24, 10) * 7); if (w > 0.82) k *= 1.07; else if (w < -0.86) k *= 0.91; }   // little sand waves
      else if (s === MAT.grass) { if (n > 0.86) k *= 1.2; else if (n < 0.14) k *= 0.8; }
      else { const p = dHash((x / 12) | 0, (y / 12) | 0), u = x % 12 - 3 - p * 5, w = y % 12 - 3 - ((p * 9) % 1) * 5, e = u * u + w * w * 1.6; if (p > 0.72 && e < 5) k *= w < -0.4 ? 1.28 : (w > 1 ? 0.62 : 1.06); }   // pebbles
    }
    const i = (y * TILE + x) * 3; t[i] = Math.min(255, c[0] * k); t[i + 1] = Math.min(255, c[1] * k); t[i + 2] = Math.min(255, c[2] * k);
  }
  return t;
}

// ---------- walls, seen from the front ----------
const CARVE = [['..#..', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '..#..'], ['.....', '.#..#', '#.##.', '.....', '.#..#', '#.##.', '.....'], ['..#..', '.###.', '#.#.#', '..#..', '..#..', '..#..', '.###.'], ['#...#', '##.##', '#####', '#.#.#', '#####', '.###.', '.#.#.'], ['..#..', '..#..', '#####', '.###.', '.###.', '##.##', '#...#']];   // sun, water, palm, lion, star
function faceTile(K, kind) {
  const t = new Uint8Array(TILE * (FACE + 1) * 3), C = (kind === 'rock' && K.cliff || K.wall).map(hex3), cap = hex3(K.cap), gap = hex3(K.gap);
  for (let y = 0; y <= FACE; y++) for (let x = 0; x < TILE; x++) {
    const n = dHash(x + 500, y); let c = C[0], k = n < 0.07 ? 0.92 : (n > 0.94 ? 1.08 : 1);
    if (kind === 'brick') {
      if (y < 3) { c = cap; k *= y === 2 ? 0.66 : (y ? 0.92 : 1.12); if (x % 24 === 0) k *= 0.7; }
      else { const r = ((y - 3) / 6) | 0, sx = (x + (r & 1) * 7) % TILE, q = (sx / 15) | 0, u = sx % 15, v = (y - 3) % 6, h = dHash(q + 11, r + 300); c = C[(h * C.length) | 0]; if (v === 5 || u === 14) { c = gap; k = 1; } else if (!v || !u) k *= 1.16; else if (v === 4 || u === 13) k *= 0.84; if (h > 0.95) k *= 0.62; }
    } else if (kind === 'block') {          // big sandstone blocks under a blue and gold stripe
      if (y < 7) { const z = (x % 12) - 6; c = y === 0 || y === 6 ? hex3(K.gold) : (Math.abs(z) + Math.abs(y - 3) < 3 ? hex3(K.gold) : hex3(K.blue)); if (y === 6) k *= 0.72; }
      else { const r = ((y - 7) / 10) | 0, sx = (x + (r & 1) * 12) % TILE, q = (sx / 24) | 0, u = sx % 24, v = (y - 7) % 10, h = dHash(q + 5, r + 40); c = C[(h * C.length) | 0]; if (v === 9 || u === 23) { c = gap; k = 1; } else if (!v || !u) k *= 1.12; else if (v === 8 || u === 22) k *= 0.87; else if (h > 0.45) { const g = CARVE[(h * 97 | 0) % CARVE.length], a = u - 9, b = v - 1; if (g[b] && g[b][a] === '#') k *= 0.68; } }
    } else {                                  // raw rock with stripes in it
      const w = y + dNoise(x / 20, 3, 12) * 7, r = (w / 5) | 0; c = C[(dHash(r, 8) * C.length) | 0]; const z = dNoise(x / 5, y / 13 + 20, 48);
      if (z > 0.74) k *= 0.6; else if (z > 0.68) k *= 1.16; if (w % 5 < 1) k *= 0.8; if (y < 2) { c = cap; k *= y ? 0.95 : 1.12; }
    }
    const i = (y * TILE + x) * 3; t[i] = Math.min(255, c[0] * k); t[i + 1] = Math.min(255, c[1] * k); t[i + 2] = Math.min(255, c[2] * k);
  }
  return t;
}
const LIGHT = {
  torch: { c: [1, 0.66, 0.34], r: 6.5, k: 0.95 }, bowl: { c: [1, 0.62, 0.28], r: 8, k: 0.5 }, violet: { c: [0.62, 0.42, 1], r: 5, k: 0.52 }, blue: { c: [0.2, 0.62, 1], r: 5, k: 0.75 },
  giant: { c: [0.5, 0.7, 1], r: 5, k: 0.85 }, moon: { c: [0.62, 0.86, 1], r: 7, k: 0.55 }, day: { c: [1, 0.93, 0.84], r: 8, k: 0.8 }, spring: { c: [0.35, 0.85, 1], r: 6, k: 0.8 }, gold: { c: [1, 0.8, 0.36], r: 5, k: 0.8 }, lamp: { c: [1, 0.76, 0.42], r: 6.5, k: 0.9 },
};
if (typeof module !== 'undefined') module.exports = { Plan };
