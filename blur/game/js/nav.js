// ============================================================
// WALLS. Every map paints its solid things onto a grid, then each
// grid square learns "how far is the nearest wall?". Walkers get
// pushed gently away from walls, so they slide round corners and
// never snag on them.
// ============================================================
class Nav {
  constructor(w, h, cell) {
    this.c = cell || 8;
    this.w = w; this.h = h;
    this.nx = Math.ceil(w / this.c); this.ny = Math.ceil(h / this.c);
    this.solid = new Uint8Array(this.nx * this.ny);
  }
  fill(pred) {
    const c = this.c;
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) {
      if (pred((i + 0.5) * c, (j + 0.5) * c)) this.solid[j * this.nx + i] = 1;
    }
    return this;
  }
  box(x0, y0, x1, y1, pred) {
    const c = this.c;
    for (let j = Math.max(0, Math.floor(y0 / c)); j <= Math.min(this.ny - 1, Math.floor(y1 / c)); j++) {
      for (let i = Math.max(0, Math.floor(x0 / c)); i <= Math.min(this.nx - 1, Math.floor(x1 / c)); i++) {
        const x = (i + 0.5) * c, y = (j + 0.5) * c;
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && (!pred || pred(x, y))) this.solid[j * this.nx + i] = 1;
      }
    }
    return this;
  }
  rect(cx, cy, w, h) { // thin things still need to be at least one square thick
    const hw = Math.max(w, this.c) / 2, hh = Math.max(h, this.c) / 2;
    return this.box(cx - hw, cy - hh, cx + hw, cy + hh);
  }
  circle(cx, cy, r) { r = Math.max(r, this.c * 0.75); return this.box(cx - r, cy - r, cx + r, cy + r, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r); }
  border(m) { return this.fill((x, y) => x < m || y < m || x > this.w - m || y > this.h - m); }

  // a gap too tight to walk through comfortably counts as wall: nobody gets wedged behind a barrel
  roomy(r) {
    const k = r / this.c + 0.5, out = Nav.edt(this.solid, this.nx, this.ny, 1), core = out.map(d => (d >= k * k ? 1 : 0)), near = Nav.edt(core, this.nx, this.ny, 1);
    for (let i = 0; i < near.length; i++) if (near[i] > k * k + 0.01) this.solid[i] = 1;
    return this;
  }
  build() {
    const out = Nav.edt(this.solid, this.nx, this.ny, 1), inn = Nav.edt(this.solid, this.nx, this.ny, 0);
    this.f = new Float32Array(out.length);
    for (let i = 0; i < out.length; i++) {
      this.f[i] = (this.solid[i] ? -(Math.sqrt(inn[i]) - 0.5) : Math.sqrt(out[i]) - 0.5) * this.c;
    }
    return this;
  }
  // exact distance transform (Felzenszwalb & Huttenlocher)
  static edt(grid, nx, ny, target) {
    const INF = 1e9, n = Math.max(nx, ny);
    const d = new Float64Array(nx * ny);
    for (let i = 0; i < d.length; i++) d[i] = grid[i] === target ? 0 : INF;
    const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    const pass = (len, get, set) => {
      for (let q = 0; q < len; q++) f[q] = get(q);
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) {
        let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) * (q - v[k]) + f[v[k]]); }
    };
    for (let x = 0; x < nx; x++) pass(ny, q => d[q * nx + x], (q, val) => { d[q * nx + x] = val; });
    for (let y = 0; y < ny; y++) pass(nx, q => d[y * nx + q], (q, val) => { d[y * nx + q] = val; });
    return d;
  }
  // distance to the nearest wall at any point (smooth between squares)
  dist(x, y) {
    const c = this.c;
    const gx = Math.max(0, Math.min(this.nx - 1.001, x / c - 0.5)), gy = Math.max(0, Math.min(this.ny - 1.001, y / c - 0.5));
    const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, n = this.nx, f = this.f;
    const a = f[j * n + i], b = f[j * n + i + 1], e = f[(j + 1) * n + i], g = f[(j + 1) * n + i + 1];
    return (a + (b - a) * fx) * (1 - fy) + (e + (g - e) * fx) * fy;
  }
  free(x, y, r) { return x > r && y > r && x < this.w - r && y < this.h - r && this.dist(x, y) >= r; }

  // Move something of radius r by (dx, dy), sliding along walls.
  move(p, dx, dy, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5));
    dx /= steps; dy /= steps;
    for (let s = 0; s < steps; s++) {
      const was = this.dist(p.x, p.y);
      p.x += dx; p.y += dy;
      for (let k = 0; k < 3; k++) {
        const d = this.dist(p.x, p.y);
        if (d >= r) break;
        const e = 3;
        let gx = this.dist(p.x + e, p.y) - this.dist(p.x - e, p.y), gy = this.dist(p.x, p.y + e) - this.dist(p.x, p.y - e);
        const len = Math.hypot(gx, gy);
        if (len < 1e-4) { if (d < was - 0.01) { p.x -= dx; p.y -= dy; } break; }      // squeezed from both sides: you can always walk back out
        p.x += gx / len * (r - d); p.y += gy / len * (r - d);
      }
    }
    p.x = Math.max(r, Math.min(this.w - r, p.x)); p.y = Math.max(r, Math.min(this.h - r, p.y));
  }
  // nearest open spot (in case something would start inside a wall)
  nudge(x, y, r) {
    if (this.free(x, y, r)) return { x, y };
    for (let d = 8; d < 400; d += 8) for (let a = 0; a < 16; a++) {
      const nx = x + Math.cos(a * Math.PI / 8) * d, ny = y + Math.sin(a * Math.PI / 8) * d;
      if (this.free(nx, ny, r)) return { x: nx, y: ny };
    }
    return { x, y };
  }
}
if (typeof module !== 'undefined') module.exports = { Nav };
