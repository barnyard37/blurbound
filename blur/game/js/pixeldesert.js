// Generated micro-pixel DESERT region. (The Buried Temple and Mesa Cave are in dungeons.js.)
// Same 2px pixel-buffer technique as the forest.

const DESERT_W = 3600;
const DESERT_H = 2600;
const DESERT_ENTRY = { x: 150, y: 1300 };           // arrive from the forest road
const DESERT_OASIS = { x: 1000, y: 1350, rx: 150, ry: 96 };
const TEMPLE_DOOR  = { x: 3120, y: 1300 };           // -> Temple dungeon
const MESA_CAVE    = { x: 2150, y: 620 };            // -> Mesa Cave
const SIGN_WEST    = { x: 300, y: 1300 };            // sign back to the forest
const DESERT_MESAS = [
  { x: 1900, y: 520, w: 360, h: 220 },
  { x: 2400, y: 760, w: 240, h: 180 },
  { x: 1700, y: 1950, w: 300, h: 200 },
  { x: 2600, y: 2050, w: 280, h: 220 },
  { x: 3150, y: 700,  w: 260, h: 240 },
];
const DESERT_CACTI = [
  { x: 400, y: 900 }, { x: 700, y: 1800 }, { x: 1500, y: 760 }, { x: 1300, y: 1700 },
  { x: 2000, y: 1300 }, { x: 2500, y: 1500 }, { x: 600, y: 1100 }, { x: 1800, y: 2300 },
  { x: 2900, y: 1700 }, { x: 3000, y: 1000 }, { x: 450, y: 1600 }, { x: 2300, y: 1150 },
];
const DESERT_BERRY = [
  { x: 860, y: 1230 }, { x: 1140, y: 1480 }, { x: 520, y: 1300 },
  { x: 2700, y: 1320 }, { x: 1600, y: 2350 },
];
const DESERT_ITEMS = [
  { x: 1500, y: 1000 }, { x: 2200, y: 1800 }, { x: 800, y: 2200 }, { x: 3050, y: 1900 },
  { x: 600, y: 600 }, { x: 2750, y: 950 },
];

const inMesa = (x, y, pad) => DESERT_MESAS.some(m =>
  Math.abs(x - m.x) < m.w / 2 + (pad || 0) && Math.abs(y - m.y) < m.h / 2 + (pad || 0));
const desertOasisV = (x, y) =>
  Math.pow((x - DESERT_OASIS.x) / DESERT_OASIS.rx, 2) + Math.pow((y - DESERT_OASIS.y) / DESERT_OASIS.ry, 2);
const desertTrail = (x, y) =>
  Math.abs(y - (1300 + 70 * Math.sin(x / 320))) < 22 ||
  (x >= 1900 && x <= 2160 && Math.abs(y - (900 - (x - 1900) * 0.9)) < 18);

const DESERT_SPAWNS = [
  { id: 'bichu', x: 1300, y: 1080, lvl: 12, rare: true },  // rare Blur by the oasis
];

function _mkRng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function _toABGR(hex) { const n = parseInt(hex.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0; }

function buildDesert(scene) {
  if (scene.textures.exists('pixeldesert')) return;
  const T = 2, texW = DESERT_W / T, texH = DESERT_H / T;
  const rng = _mkRng(9911);
  const I = _toABGR, P = a => a.map(I), pick = a => a[(rng() * a.length) | 0];
  const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); const xf = sm(x - xi), yf = sm(y - yi); const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * xf + (c + (d - c) * xf - (a + (b - a) * xf)) * yf; };

  const SAND = P(['#e6c98f', '#dcbd7e', '#eed09a', '#e0c285']);
  const SAND_D = P(['#cba86a', '#c2a063']), SAND_HI = I('#f3dcab');
  const WATER = P(['#3a9fd6', '#2f8fc4', '#48abe0']), WATER_DEEP = P(['#2a7aa8', '#246b94']), SPARK = I('#dff3ff');
  const GREEN = P(['#5fae4e', '#4f9a42']), REED = I('#2f7a52'), WSHINE = I('#aee6ff');
  const ROCK = P(['#c97b46', '#b86b3c', '#d6884f']), ROCK_D = P(['#9c5630', '#8a4a29']), ROCK_HI = I('#e0a06a');
  const TRAIL = P(['#cba86a', '#bd9a5e', '#c8a868']), TRAIL_E = I('#a8814e');
  const STONE = P(['#d8b483', '#cda877', '#e2c192']), STONE_D = P(['#a8835a', '#977350']), STONE_HI = I('#eed6a8');
  const CAC = I('#3f7d3f'), CAC_D = I('#356c34'), FLOWER = I('#8a5be8'), DARK = I('#120c09'), DARK2 = I('#3a2218');
  const TRUNK = I('#8a5f3a'), TRUNK_D = I('#6b4628'), FROND = I('#3f7d3f'), FROND_HI = I('#4f9a42'), WOOD = I('#6b4628'), BOARD = I('#b8865a');

  const buf = new Uint32Array(texW * texH);
  for (let gy = 0; gy < texH; gy++) {
    for (let gx = 0; gx < texW; gx++) {
      const cx = gx * T + 1, cy = gy * T + 1;
      let c;
      const ov = desertOasisV(cx, cy);
      if (ov < 1) {
        if (ov < 0.5) c = (noise(cx / 30, cy / 30) > 0.66) ? WSHINE : (rng() < 0.04 ? SPARK : pick(WATER));
        else if (ov < 0.7) c = pick(WATER_DEEP);
        else if (ov < 0.86) c = REED;
        else c = pick(GREEN);
      } else if (desertTrail(cx, cy)) {
        const edge = !desertTrail(cx - 6, cy) || !desertTrail(cx + 6, cy) || !desertTrail(cx, cy - 6) || !desertTrail(cx, cy + 6);
        c = edge ? TRAIL_E : pick(TRAIL);
      } else {
        const dune = noise(cx / 80, cy / 110);
        c = pick(SAND);
        if (dune > 0.62) c = SAND_HI;
        else if (dune < 0.4) c = pick(SAND_D);
        if (((cx + Math.round(Math.sin(cx / 14) * 4) + cy) % 18) < 2 && noise(cx / 16 + 9, cy / 16 + 9) > 0.45) c = pick(SAND_D);
      }
      buf[gy * texW + gx] = c;
    }
  }
  const put = (gx, gy, c) => { if (gx >= 0 && gx < texW && gy >= 0 && gy < texH) buf[gy * texW + gx] = c; };
  const forBox = (x0, y0, x1, y1, fn) => {
    const gx0 = Math.max(0, (x0 / T) | 0), gx1 = Math.min(texW - 1, Math.ceil(x1 / T));
    const gy0 = Math.max(0, (y0 / T) | 0), gy1 = Math.min(texH - 1, Math.ceil(y1 / T));
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) fn(gx, gy, gx * T + 1, gy * T + 1);
  };

  // mesas: layered orange rock + cast shadow
  DESERT_MESAS.forEach(m => {
    forBox(m.x - m.w / 2, m.y - m.h / 2, m.x + m.w / 2 + 12, m.y + m.h / 2 + 10, (gx, gy, cx, cy) => {
      const lx = cx - (m.x - m.w / 2), ly = cy - (m.y - m.h / 2);
      if (lx < 0 || ly < 0 || lx > m.w || ly > m.h) {
        if (lx > m.w && lx < m.w + 12 && ly > 6 && ly < m.h + 6) put(gx, gy, pick(SAND_D));
        return;
      }
      let c = pick(ROCK);
      const band = ((ly / 8) | 0) % 3;
      if (band === 0) c = ROCK_HI; else if (band === 2) c = pick(ROCK_D);
      if (ly < 4) c = ROCK_HI;
      if (lx > m.w - 8) c = pick(ROCK_D);
      put(gx, gy, c);
    });
  });
  // cave mouth in the first mesa
  forBox(MESA_CAVE.x - 22, MESA_CAVE.y - 8, MESA_CAVE.x + 22, MESA_CAVE.y + 26, (gx, gy, cx, cy) => {
    const dx = (cx - MESA_CAVE.x) / 20, dy = (cy - (MESA_CAVE.y + 24)) / 30;
    if (dx * dx + dy * dy < 1) put(gx, gy, cy < MESA_CAVE.y - 2 ? DARK2 : DARK);
  });

  // cacti
  DESERT_CACTI.forEach(k => {
    const h = 22 + ((k.x + k.y) % 12);
    forBox(k.x - 6, k.y - h, k.x + 6, k.y + 2, (gx, gy, cx, cy) => {
      const dx = cx - k.x, dy = cy - k.y;
      if (Math.abs(dx) < 2 && dy > -h && dy < 2) put(gx, gy, dx < 0 ? CAC_D : CAC);
      if (dx > 1 && dx < 4 && Math.abs(dy + h * 0.6) < 5) put(gx, gy, CAC);
      if (dx < -1 && dx > -4 && Math.abs(dy + h * 0.8) < 5) put(gx, gy, CAC_D);
      if (Math.abs(dx) < 2 && Math.abs(dy + h) < 2) put(gx, gy, FLOWER);
    });
  });

  // palms at the oasis
  const palm = (cx, base, h) => {
    forBox(cx - 14, base - h - 14, cx + 14, base + 2, (gx, gy, wx, wy) => {
      const sx = cx + Math.round(Math.sin((base - wy) / 5) * 2);
      if (Math.abs(wx - sx) < 2 && wy > base - h && wy < base) put(gx, gy, wx < sx ? TRUNK_D : TRUNK);
      const top = base - h, dx = wx - cx, dy = wy - top, d = Math.sqrt(dx * dx + dy * dy * 1.8);
      if (d < 15 && (Math.abs((Math.atan2(dy, dx) + Math.PI) % 1.05 - 0.5) < 0.3)) put(gx, gy, d > 9 ? FROND : FROND_HI);
    });
  };
  palm(870, 1290, 36); palm(1130, 1278, 40); palm(1000, 1460, 32);

  // half-buried sandstone temple
  const tx = TEMPLE_DOOR.x, ty = TEMPLE_DOOR.y;
  forBox(tx - 150, ty - 150, tx + 60, ty + 120, (gx, gy, cx, cy) => {
    const lx = cx - (tx - 150), ly = cy - (ty - 150);
    if (lx < 0 || ly < 0 || lx > 200 || ly > 250) return;
    let c = pick(STONE);
    if ((ly % 16) < 2 || ((cx + ((ly / 16) | 0) * 8) % 24) < 2) c = pick(STONE_D);
    if (ly < 4) c = STONE_HI;
    if (noise(lx / 20, ly / 14) + ly / 250 > 1.15) c = pick(SAND);
    put(gx, gy, c);
  });
  [-60, 40].forEach(off => forBox(tx + off - 9, ty - 90, tx + off + 9, ty + 60, (gx, gy, cx) => {
    const lx = cx - (tx + off);
    put(gx, gy, lx < -5 ? STONE_HI : (lx > 5 ? pick(STONE_D) : pick(STONE)));
  }));
  forBox(tx - 26, ty - 60, tx + 26, ty + 60, (gx, gy, cx, cy) => {
    const dx = cx - tx, dy = cy - (ty - 60);
    const arch = dy < 16 && Math.abs(dx) > 16 - dy;
    if (Math.abs(dx) < 26 && dy >= 0 && dy < 120) put(gx, gy, arch ? pick(STONE) : I('#241a10'));
  });

  // signpost back to the forest
  forBox(SIGN_WEST.x - 24, SIGN_WEST.y - 18, SIGN_WEST.x + 24, SIGN_WEST.y + 30, (gx, gy, cx, cy) => {
    const dx = cx - SIGN_WEST.x, dy = cy - SIGN_WEST.y;
    if (Math.abs(dx) < 4 && dy > 8 && dy < 30) put(gx, gy, WOOD);
    else if (Math.abs(dx) < 24 && Math.abs(dy) < 11) put(gx, gy, (Math.abs(dx) > 21 || Math.abs(dy) > 8) ? WOOD : BOARD);
  });

  // scattered rocks
  for (let i = 0; i < 60; i++) {
    const x = (40 + rng() * (DESERT_W - 80)) | 0, y = (40 + rng() * (DESERT_H - 80)) | 0;
    if (inMesa(x, y, 30) || desertOasisV(x, y) < 1.4 || desertTrail(x, y)) continue;
    forBox(x - 5, y - 4, x + 7, y + 5, (gx, gy, cx, cy) => {
      const v = Math.pow((cx - x) / 6, 2) + Math.pow((cy - y) / 4, 2);
      if (v < 1) put(gx, gy, (cx < x && cy < y) ? I('#caa87a') : pick(ROCK_D));
    });
  }

  const tex = scene.textures.createCanvas('pixeldesert', texW, texH);
  const ctx = tex.getContext();
  const imgData = ctx.createImageData(texW, texH);
  new Uint32Array(imgData.data.buffer).set(buf);
  ctx.putImageData(imgData, 0, 0);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}
