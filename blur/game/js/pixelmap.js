// Generated micro-pixel maps (placeholders until Graham draws real ones).
// World pixels are 2 units (sample-C style). Rendering goes through a raw
// pixel buffer so the big world still builds fast.
//
// The forest world (4000x3000) is Japan in spring: cherry trees, bamboo,
// red torii gates, stone lanterns, a red bridge, a koi pond and a meadow of
// blue irises. There is a village + farm, a cliff plateau with a ruined
// watchtower, courtyard ruins with stairs to the Undercroft, and an east
// road to the next region.

const FOREST_W = 4000;
const FOREST_H = 3000;

const POND = { x: 500, y: 2300, rx: 170, ry: 105 };
const MEADOW = { x: 3300, y: 1400, rx: 200, ry: 140 };

// Ruins courtyard (southeast)
const RUINS = { x: 3000, y: 2400, hw: 190, hh: 150 };
const RUIN_WALLS = [
  { x: RUINS.x - 120, y: RUINS.y - 138, w: 130, h: 14 },
  { x: RUINS.x + 115, y: RUINS.y - 138, w: 140, h: 14 },
  { x: RUINS.x - 130, y: RUINS.y + 140, w: 120, h: 14 },
  { x: RUINS.x + 115, y: RUINS.y + 140, w: 150, h: 14 },
  { x: RUINS.x - 182, y: RUINS.y - 60, w: 14, h: 130 },
  { x: RUINS.x - 182, y: RUINS.y + 105, w: 14, h: 60 },
  { x: RUINS.x + 182, y: RUINS.y - 20, w: 14, h: 210 },
];
const RUIN_PILLARS = [
  { x: RUINS.x - 150, y: RUINS.y - 105 }, { x: RUINS.x + 150, y: RUINS.y - 105 },
  { x: RUINS.x - 150, y: RUINS.y + 110 }, { x: RUINS.x + 150, y: RUINS.y + 110 },
];
const RUIN_CROSS = { x: RUINS.x, y: RUINS.y - 95 };
const CHEST = { x: RUINS.x, y: RUINS.y + 30 };
const STAIRS = { x: RUINS.x - 90, y: RUINS.y - 60 };

// Village + farm (northwest)
const HOUSES = [
  { x: 760, y: 700, roof: '#3c5684' },
  { x: 1040, y: 700, roof: '#46505f' },
  { x: 760, y: 930, roof: '#8a3a30' },
];
const FARM = { x0: 1180, y0: 880, x1: 1560, y1: 1160, gate: [1330, 1410] };
const FARM_FENCES = [
  { x: (FARM.x0 + FARM.gate[0]) / 2, y: FARM.y0, w: FARM.gate[0] - FARM.x0, h: 10 },
  { x: (FARM.gate[1] + FARM.x1) / 2, y: FARM.y0, w: FARM.x1 - FARM.gate[1], h: 10 },
  { x: (FARM.x0 + FARM.x1) / 2, y: FARM.y1, w: FARM.x1 - FARM.x0, h: 10 },
  { x: FARM.x0, y: (FARM.y0 + FARM.y1) / 2, w: 10, h: FARM.y1 - FARM.y0 },
  { x: FARM.x1, y: (FARM.y0 + FARM.y1) / 2, w: 10, h: FARM.y1 - FARM.y0 },
];

// Cliff plateau (northeast) + ruined watchtower
const CLIFF = { x: 3250, y: 580, rx: 430, ry: 260 };
const cliffV = (x, y) => Math.pow((x - CLIFF.x) / CLIFF.rx, 2) + Math.pow((y - CLIFF.y) / CLIFF.ry, 2);
const TOWER = { x: 3390, y: 440, r: 62 };
const CLIFF_BLOCKS = (() => {
  const blocks = [];
  for (let a = 0; a < 36; a++) {
    const ang = a * 10 * Math.PI / 180;
    const deg = a * 10;
    if (deg > 76 && deg < 104) continue; // ramp gap at the bottom (south)
    blocks.push({ x: CLIFF.x + CLIFF.rx * Math.cos(ang), y: CLIFF.y + CLIFF.ry * Math.sin(ang), w: 90, h: 90 });
  }
  return blocks;
})();
const TOWER_BLOCKS = (() => {
  const blocks = [];
  for (let a = 0; a < 12; a++) {
    const deg = a * 30;
    if (deg > 185 && deg < 235) continue; // broken gap
    const ang = deg * Math.PI / 180;
    blocks.push({ x: TOWER.x + TOWER.r * Math.cos(ang), y: TOWER.y + TOWER.r * Math.sin(ang), w: 38, h: 38 });
  }
  return blocks;
})();

// East road to the next region
const SIGN = { x: 3880, y: 1352 };
const DESERT_EXIT = { x: 3960, y: 1400 };

// River + bridges
const riverY = cx => 1800 + 70 * Math.sin(cx / 260);
const BRIDGE_XS = [[1720, 1880], [3050, 3170]];
const onBridge = cx => BRIDGE_XS.some(b => cx >= b[0] && cx <= b[1]);
const RIVER_RECTS = (() => {
  const rects = [];
  for (let cx = 30; cx < FOREST_W; cx += 60) {
    if (onBridge(cx)) continue;
    rects.push({ x: cx, y: riverY(cx), w: 60, h: 76 });
  }
  return rects;
})();

const BERRY_SPOTS = [
  { x: 1300, y: 400 }, { x: 2700, y: 300 }, { x: 500, y: 1100 }, { x: 1600, y: 1100 },
  { x: 3600, y: 1000 }, { x: 700, y: 1900 }, { x: 2500, y: 1600 }, { x: 1100, y: 2500 },
  { x: 3300, y: 1900 }, { x: 2000, y: 2700 }, { x: 3600, y: 2700 }, { x: 250, y: 500 },
];
const ITEM_SPOTS = [
  { x: 1900, y: 500 }, { x: 2900, y: 700 }, { x: 400, y: 1600 }, { x: 2300, y: 1200 },
  { x: 1400, y: 2000 }, { x: 3500, y: 2200 }, { x: 2200, y: 2900 }, { x: 900, y: 2900 },
  { x: 3460, y: 520 }, { x: 3000, y: 1400 },
];

let FOREST_TREES = [];
let FOREST_ROCKS = [];

const spineX = cy => 2000 + 240 * Math.sin(cy / 340);
const pondV = (cx, cy) => Math.pow((cx - POND.x) / POND.rx, 2) + Math.pow((cy - POND.y) / POND.ry, 2);
const meadowV = (cx, cy) => Math.pow((cx - MEADOW.x) / MEADOW.rx, 2) + Math.pow((cy - MEADOW.y) / MEADOW.ry, 2);
const inRuinsBox = (cx, cy, pad) => Math.abs(cx - RUINS.x) < RUINS.hw + (pad || 0) && Math.abs(cy - RUINS.y) < RUINS.hh + (pad || 0);
const inRiver = (cx, cy) => Math.abs(cy - riverY(cx)) < 38;
const isPath = (cx, cy) =>
  Math.abs(cx - spineX(cy)) < 28 ||
  (cx >= 880 && cx <= 2200 && Math.abs(cy - (800 + 14 * Math.sin(cx / 90))) < 18) ||      // village spur
  (cx >= 500 && cx <= 2120 && Math.abs(cy - (2280 + 16 * Math.sin(cx / 90))) < 18) ||     // pond spur
  (cx >= 1800 && cx <= 3990 && Math.abs(cy - (1400 + 16 * Math.sin(cx / 90))) < 18) ||    // meadow + desert road
  (cx >= 2160 && cx <= 3010 && Math.abs(cy - (2620 + 14 * Math.sin(cx / 90))) < 18) ||    // ruins spur
  (Math.abs(cx - 2985) < 20 && cy >= 2540 && cy <= 2645) ||                               // ruins stub
  (Math.abs(cx - 3250) < 20 && cy >= 500 && cy <= 1410);                                  // plateau climb

// Red torii gates stand over the path. (The big one in the pond is only for looking at.)
const TORII = [250, 1722, 1962].map(y => ({ x: Math.round(spineX(y)), y })).concat([{ x: 2985, y: 2606 }, { x: 3250, y: 1210 }]);
const TORII_POST = 44;                                   // how far each post is from the middle
const LANTERNS = [].concat(...TORII.map(t => [{ x: t.x - 74, y: t.y + 20 }, { x: t.x + 74, y: t.y + 20 }]), [[900, 748], [1190, 748], [1520, 752], [1790, 748], [660, 2226], [860, 2226], [2560, 1346], [3020, 1346]].map(p => ({ x: p[0], y: p[1] })));

function buildPixelForest(scene) {
  if (scene.textures.exists('pixelforest')) return;

  const T = 2; // world units per texture pixel (micro pixel)
  const texW = FOREST_W / T, texH = FOREST_H / T;

  let seed = 1337;
  const rng = () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const I = hex => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const tintI = (c, f) => {
    const r = Math.min(255, ((c) & 255) * f) | 0;
    const g = Math.min(255, ((c >> 8) & 255) * f) | 0;
    const b = Math.min(255, ((c >> 16) & 255) * f) | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  };
  const P = arr => arr.map(I);
  const pick = arr => arr[(rng() * arr.length) | 0];

  const hash2 = (x, y) => {
    let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smoothT = t => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smoothT(x - xi), yf = smoothT(y - yi);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * xf + (c + (d - c) * xf - (a + (b - a) * xf)) * yf;
  };

  // coarse noise fields (sampled every 4 texture px = 8 world units)
  const fw = (texW >> 2) + 2, fh = (texH >> 2) + 2;
  const field = (div, ox) => {
    const f = new Float32Array(fw * fh);
    for (let fy = 0; fy < fh; fy++) {
      for (let fx = 0; fx < fw; fx++) {
        f[fy * fw + fx] = noise((fx * 4 * T) / div + ox, (fy * 4 * T) / div + ox);
      }
    }
    return f;
  };
  const meadowF = field(180, 0);
  const dappleF = field(60, 9);
  const flowerF = field(90, 50);
  const tallF = field(140, 200);
  const rippleF = field(40, 0);
  const F = (f, gx, gy) => f[(gy >> 2) * fw + (gx >> 2)];

  const GRASS_A = P(['#5fa858', '#6bb262', '#58a052', '#65ad5d']);
  const GRASS_B = P(['#6cb062', '#77ba6c', '#64a85b', '#70b466']);
  const TALL_A = I('#418a4b'), TALL_B = I('#387d42'), TALL_T = I('#63ab5c');
  const DARKG = P(['#2f6b3c', '#275e34', '#377544']);
  const DIRT = P(['#d8b07a', '#cda46e', '#e0bb88']);
  const DIRT_EDGE = I('#b08c5a'), PEBBLE = I('#a98a5e');
  const WATER = P(['#74b9ff', '#5fa8f5', '#82c3ff']);
  const WATER_DEEP = P(['#4a90d9', '#3f82c9']);
  const RIPPLE = I('#9ed2ff'), SPARK = I('#dff3ff');
  const SAND = P(['#e8d5a3', '#e0cb95']);
  const PLANK = P(['#a9784a', '#a07146', '#b2815a']), PLANK_GAP = I('#6f4c2e');
  const VERM = P(['#d23a24', '#c93521']), VERM_HI = I('#f06a4c'), VERM_LO = I('#8f2416'), CAP = I('#20283c'), BRASS = I('#e8b83c');
  const STONE_FLOOR = P(['#a8a8b0', '#9b9ba3', '#b4b4bc']);
  const STONE_WALL = P(['#8a8a94', '#7c7c86']);
  const CRACK = I('#6e6e76'), MOSS = I('#7da06a');
  const ROCKY = P(['#9aa884', '#909e7c', '#a4b18e']);
  const CLIFF_TOP = I('#c9c2ae');
  const CLIFF_FACE = P(['#8a7660', '#7d6a55', '#6f5e4b']);
  const CLIFF_RIM = I('#5e5346');
  const SOIL = P(['#7a5a3a', '#6e5034', '#86643f']);
  const SPROUT = P(['#5fae4e', '#6fbe5d']);
  const PUMPKIN = I('#e8842c');
  const IRIS = I('#5d62e0'), IRIS_D = I('#3f3fb8'), WHITEF = I('#f1f5ff'), FLOWERY = I('#f5cf4a'),   // a meadow of blue irises
        TUFT = I('#46884a'), SHROOM = I('#d63031');
  const FALLEN = P(['#ffc4da', '#f7a9c9', '#ffe1ec']);                                                 // petals under the cherry trees

  // ---- procedural trees + rocks ----
  FOREST_TREES = [];
  FOREST_ROCKS = [];
  const clearOfPath = (x, y, m) => {
    const step = m / Math.ceil(m / 15);                  // look closely: no tree may stand in the road
    for (let dx = -m; dx <= m + 1; dx += step) {
      for (let dy = -m; dy <= m + 1; dy += step) {
        if (isPath(x + dx, y + dy)) return false;
      }
    }
    return true;
  };
  const inVillage = (x, y, pad) => x > 600 - pad && x < 1640 + pad && y > 590 - pad && y < 1220 + pad;
  const treeOk = (x, y, s) => {
    if (x < 90 || x > FOREST_W - 90 || y < 90 || y > FOREST_H - 110) return false;
    if (!clearOfPath(x, y, 70)) return false;
    if (pondV(x, y) < 1.9 || meadowV(x, y) < 1.4) return false;
    if (inRuinsBox(x, y, 90) || inVillage(x, y, 40)) return false;
    if (Math.abs(y - riverY(x)) < 110) return false;
    const cv = cliffV(x, y);
    if (cv >= 0.8 && cv < 1.35) return false;
    if (Math.abs(x - TOWER.x) < 130 && Math.abs(y - TOWER.y) < 130) return false;
    if (x > 3650 && Math.abs(y - 1400) < 150) return false; // desert road corridor
    if (y < 260 && Math.abs(x - FOREST_W / 2) < 230) return false;
    if (TORII.some(g => Math.abs(x - g.x) < 130 && y > g.y - 130 && y < g.y + 70) || LANTERNS.some(l => Math.abs(x - l.x) < 56 && Math.abs(y - l.y) < 60)) return false;
    for (const sp of FOREST_SPAWNS) {
      if (Math.abs(x - sp.x) < 150 && Math.abs(y - sp.y) < 130) return false;
    }
    for (const b of BERRY_SPOTS) {
      if (Math.abs(x - b.x) < 80 && Math.abs(y - b.y) < 80) return false;
    }
    for (const t of FOREST_TREES) {
      if (Math.abs(x - t.x) < 125 * Math.max(s, t.s) && Math.abs(y - t.y) < 115 * Math.max(s, t.s)) return false;
    }
    return true;
  };
  // an avenue of cherry trees on both sides of the big path
  for (let y = 150, k = 0; y < 2880; y += 66, k++) {
    const side = k % 2 ? 1 : -1, x = Math.round(spineX(y) + side * (112 + rng() * 46)), s = 0.95 + rng() * 0.35;
    if (treeOk(x, y, s * 0.8)) FOREST_TREES.push({ x, y, s, pine: false, bamboo: false, white: rng() < 0.18 });
  }
  for (let i = 0; i < 9000 && FOREST_TREES.length < 230; i++) {
    const x = Math.round(90 + rng() * (FOREST_W - 180));
    const y = Math.round(90 + rng() * (FOREST_H - 200));
    const s = 0.8 + rng() * 0.5;
    if (treeOk(x, y, s)) {
      const onPlateau = cliffV(x, y) < 0.8;
      const pine = onPlateau || rng() < 0.30, bamboo = pine && !onPlateau && rng() < 0.62;
      FOREST_TREES.push({ x, y, s, pine: pine && !bamboo, bamboo, white: !pine && rng() < 0.2 });
    }
  }
  const rockOk = (x, y) => {
    if (!clearOfPath(x, y, 25)) return false;
    if (pondV(x, y) < 1.4 || meadowV(x, y) < 1.1) return false;
    if (inRuinsBox(x, y, 40) || inVillage(x, y, 0)) return false;
    if (Math.abs(y - riverY(x)) < 70) return false;
    const cv = cliffV(x, y);
    if (cv >= 0.85 && cv < 1.3) return false;
    for (const t of FOREST_TREES) {
      if (Math.abs(x - t.x) < 70 && Math.abs(y - t.y) < 70) return false;
    }
    return true;
  };
  for (let i = 0; i < 900 && FOREST_ROCKS.length < 45; i++) {
    const x = Math.round(60 + rng() * (FOREST_W - 120));
    const y = Math.round(60 + rng() * (FOREST_H - 120));
    if (rockOk(x, y)) FOREST_ROCKS.push({ x, y });
  }

  // ---- pixel buffer ----
  const buf = new Uint32Array(texW * texH);

  // per-column precomputes
  const rivYC = new Float32Array(texW);
  const sVill = new Float32Array(texW), sPond = new Float32Array(texW),
        sRoad = new Float32Array(texW), sRuin = new Float32Array(texW);
  for (let gx = 0; gx < texW; gx++) {
    const cx = gx * T + 1;
    rivYC[gx] = riverY(cx);
    const s90 = Math.sin(cx / 90);
    sVill[gx] = 800 + 14 * s90;
    sPond[gx] = 2280 + 16 * s90;
    sRoad[gx] = 1400 + 16 * s90;
    sRuin[gx] = 2620 + 14 * s90;
  }

  const pathAt = (cx, cy, gx) =>
    Math.abs(cx - spineX(cy)) < 28 ||
    (cx >= 880 && cx <= 2200 && Math.abs(cy - sVill[gx]) < 18) ||
    (cx >= 500 && cx <= 2120 && Math.abs(cy - sPond[gx]) < 18) ||
    (cx >= 1800 && cx <= 3990 && Math.abs(cy - sRoad[gx]) < 18) ||
    (cx >= 2160 && cx <= 3010 && Math.abs(cy - sRuin[gx]) < 18) ||
    (Math.abs(cx - 2985) < 20 && cy >= 2540 && cy <= 2645) ||
    (Math.abs(cx - 3250) < 20 && cy >= 500 && cy <= 1410);

  for (let gy = 0; gy < texH; gy++) {
    const cy = gy * T + 1;
    const spx = spineX(cy);
    const row = gy * texW;
    for (let gx = 0; gx < texW; gx++) {
      const cx = gx * T + 1;
      const rivD = Math.abs(cy - rivYC[gx]);
      let c;

      const onP =
        Math.abs(cx - spx) < 28 ||
        (cx >= 880 && cx <= 2200 && Math.abs(cy - sVill[gx]) < 18) ||
        (cx >= 500 && cx <= 2120 && Math.abs(cy - sPond[gx]) < 18) ||
        (cx >= 1800 && cx <= 3990 && Math.abs(cy - sRoad[gx]) < 18) ||
        (cx >= 2160 && cx <= 3010 && Math.abs(cy - sRuin[gx]) < 18) ||
        (Math.abs(cx - 2985) < 20 && cy >= 2540 && cy <= 2645) ||
        (Math.abs(cx - 3250) < 20 && cy >= 500 && cy <= 1410);

      if (rivD < 38) {
        if (onBridge(cx)) c = ((cy | 0) % 12) < 2 ? PLANK_GAP : pick(PLANK);
        else if (rivD > 28) c = pick(WATER_DEEP);
        else if (F(rippleF, gx, gy) > 0.68) c = RIPPLE;
        else c = rng() < 0.03 ? SPARK : pick(WATER);
      } else if (rivD < 48 && !onBridge(cx)) {
        c = pick(SAND);
      } else if (pondV(cx, cy) < 1) {
        const pv = pondV(cx, cy);
        if (pv > 0.78) c = pick(WATER_DEEP);
        else if (F(rippleF, gx, gy) > 0.68) c = RIPPLE;
        else c = rng() < 0.04 ? SPARK : pick(WATER);
      } else if (pondV(cx, cy) < 1.22) {
        c = pick(SAND);
      } else if (inRuinsBox(cx, cy, 0)) {
        const r = rng();
        if (r < 0.06) c = CRACK;
        else if (r < 0.14) c = MOSS;
        else c = pick(STONE_FLOOR);
      } else if (onP) {
        const edge = !pathAt(cx - 6, cy, Math.max(0, gx - 3)) || !pathAt(cx + 6, cy, Math.min(texW - 1, gx + 3)) ||
                     !pathAt(cx, cy - 6, gx) || !pathAt(cx, cy + 6, gx);
        if (edge) c = DIRT_EDGE;
        else c = rng() < 0.03 ? PEBBLE : pick(DIRT);
      } else {
        const cv = cliffV(cx, cy);
        if (cv < 0.95) {
          // plateau top: dry rocky meadow
          const r = rng();
          if (r < 0.03) c = pick(STONE_WALL);
          else if (r < 0.05) c = FLOWERY;
          else {
            c = pick(ROCKY);
            if (F(dappleF, gx, gy) > 0.74) c = tintI(c, 1.08);
          }
        } else if (cv < 1.0) {
          c = CLIFF_TOP; // rim highlight
        } else if (cv < 1.13) {
          if (cy > CLIFF.y) {
            c = CLIFF_FACE[gx % 3]; // south-facing cliff wall
            if (cv > 1.10) c = CLIFF_RIM;
          } else {
            c = cv < 1.04 ? CLIFF_RIM : 0; // thin dark rim on the north side
            if (!c) c = pick(GRASS_A);
          }
        } else if (cx > FARM.x0 && cx < FARM.x1 && cy > FARM.y0 && cy < FARM.y1) {
          // farm field: tilled rows + sprouts + pumpkins
          const rowPos = (cy - FARM.y0) % 28;
          if (rowPos < 14) {
            c = pick(SOIL);
          } else {
            c = pick(SOIL);
            if ((cx % 14) < 6) c = pick(SPROUT);
            if (rng() < 0.006) c = PUMPKIN;
          }
        } else if (gx < 3 || gx >= texW - 3 || gy < 3 || gy >= texH - 3) {
          c = pick(DARKG);
        } else {
          const fn = F(flowerF, gx, gy), r = rng();
          if (F(tallF, gx, gy) > 0.64) {
            c = ((gx + gy) & 1) === 0 ? TALL_A : TALL_B;
            if (rng() < 0.05) c = TALL_T;
          } else if (r < 0.0006 && fn > 0.6) {
            c = SHROOM;
          } else if (r < 0.03) {
            c = TUFT;
          } else {
            const base = F(meadowF, gx, gy) > 0.5 ? GRASS_A : GRASS_B;
            c = pick(base);
            if (F(dappleF, gx, gy) > 0.74) c = tintI(c, 1.10);
          }
        }
      }
      buf[row + gx] = c;
    }
  }

  // world-box iterator over texture pixels
  const forBox = (x0, y0, x1, y1, fn) => {
    const gx0 = Math.max(0, Math.floor(x0 / T)), gx1 = Math.min(texW - 1, Math.ceil(x1 / T));
    const gy0 = Math.max(0, Math.floor(y0 / T)), gy1 = Math.min(texH - 1, Math.ceil(y1 / T));
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        fn(gx, gy, gx * T + 1, gy * T + 1);
      }
    }
  };
  const put = (gx, gy, c) => { buf[gy * texW + gx] = c; };

  // little flowers: a whole meadow of blue irises, and patches of them here and there
  for (let i = 0; i < 26000; i++) {
    const meadow = i < 5200, x = meadow ? MEADOW.x + (rng() - 0.5) * MEADOW.rx * 2.4 : 40 + rng() * (FOREST_W - 80), y = meadow ? MEADOW.y + (rng() - 0.5) * MEADOW.ry * 2.4 : 40 + rng() * (FOREST_H - 80), gx = (x / T) | 0, gy = (y / T) | 0;
    if (meadow ? rng() > 1.35 - meadowV(x, y) : (F(flowerF, gx, gy) < 0.7 && rng() > 0.03)) continue;
    if (isPath(x, y) || Math.abs(y - riverY(x)) < 54 || pondV(x, y) < 1.3 || inRuinsBox(x, y, 12) || cliffV(x, y) < 1.2 || (x > 640 && x < FARM.x1 + 20 && y > 600 && y < FARM.y1 + 20)) continue;
    const q = rng(), c = q < 0.46 ? IRIS : (q < 0.74 ? IRIS_D : (q < 0.92 ? WHITEF : FLOWERY));
    put(gx, gy + 1, TUFT); put(gx, gy + 2, TUFT); put(gx - 1, gy, c); put(gx + 1, gy, c); put(gx, gy - 1, c); put(gx, gy, q < 0.74 ? FLOWERY : c);
  }

  // petals lie thick under the cherry trees, on the grass and on the path
  FOREST_TREES.forEach(t => {
    if (t.pine || t.bamboo) return;
    const rx = 84 * t.s, ry = 58 * t.s, y0 = t.y + 26 * t.s;
    forBox(t.x - rx, y0 - ry, t.x + rx, y0 + ry, (gx, gy, cx, cy) => { const v = Math.pow((cx - t.x) / rx, 2) + Math.pow((cy - y0) / ry, 2); if (v < 1 && rng() < 0.3 * (1 - v)) put(gx, gy, pick(FALLEN)); });
  });

  // red railings on both sides of each bridge
  BRIDGE_XS.forEach(b => [b[0] + 4, b[1] - 4].forEach(rx => forBox(rx - 5, riverY(rx) - 52, rx + 5, riverY(rx) + 52, (gx, gy, cx, cy) => {
    const along = (cy - riverY(rx) + 52) % 26, dx = cx - rx;
    if (along < 9) put(gx, gy, along < 3 ? BRASS : (dx < -1 ? VERM_HI : pick(VERM)));        // post with a brass cap
    else if (Math.abs(dx) < 3) put(gx, gy, dx < 0 ? pick(VERM) : VERM_LO);
  })));

  // lily pads on the pond
  const PAD = P(['#3f8f4c', '#4a9c56']), PAD_HI = I('#7cc47c'), LOTUS = I('#fff4f8');
  [[-96, -34, 1], [-78, -8, 0], [-112, 14, 0], [88, 40, 1], [112, 18, 0], [66, 58, 0], [104, -36, 0], [-30, 66, 1], [-52, 54, 0]].forEach(l => {
    const px = POND.x + l[0], py = POND.y + l[1];
    forBox(px - 13, py - 9, px + 13, py + 9, (gx, gy, cx, cy) => { const dx = cx - px, dy = cy - py; if (Math.pow(dx / 12, 2) + Math.pow(dy / 8, 2) < 1 && !(dx > 1 && Math.abs(dy) < 2.5)) put(gx, gy, dy < -3 ? PAD_HI : pick(PAD)); if (l[2] && Math.abs(dx + 2) + Math.abs(dy + 1) < 5) put(gx, gy, Math.abs(dx + 2) + Math.abs(dy + 1) < 2 ? FLOWERY : LOTUS); });
  });

  // rocks
  const ROCK_HI = I('#c4c9ce'), ROCK_MID = P(['#9aa0a6', '#7d848a']);
  FOREST_ROCKS.forEach(rk => {
    forBox(rk.x - 8, rk.y - 5, rk.x + 10, rk.y + 7, (gx, gy, cx, cy) => {
      const v = Math.pow((cx - rk.x - 1) / 9, 2) + Math.pow((cy - rk.y - 1) / 6, 2);
      if (v < 1) put(gx, gy, (cx < rk.x && cy < rk.y) ? ROCK_HI : pick(ROCK_MID));
    });
  });

  // berry bushes
  const BUSH = P(['#2f6b3c', '#275e34', '#377544']);
  const BERRY = I('#e84353');
  BERRY_SPOTS.forEach(b => {
    forBox(b.x - 24, b.y - 17, b.x + 24, b.y + 17, (gx, gy, cx, cy) => {
      const v = Math.pow((cx - b.x) / 23, 2) + Math.pow((cy - b.y) / 16, 2);
      if (v < 1) put(gx, gy, rng() < 0.2 ? BERRY : pick(BUSH));
    });
  });

  // ruin walls / pillars / cross / chest / stairs
  const WALL_TOP = I('#a0a0aa');
  RUIN_WALLS.forEach(wll => {
    const x0 = wll.x - wll.w / 2, x1 = wll.x + wll.w / 2;
    const y0 = wll.y - wll.h / 2, y1 = wll.y + wll.h / 2;
    forBox(x0, y0, x1, y1, (gx, gy, cx, cy) => {
      const along = wll.w > wll.h ? (cx - x0) / wll.w : (cy - y0) / wll.h;
      const endNess = Math.min(along, 1 - along);
      if (endNess < 0.18 && rng() < 0.45) return;
      put(gx, gy, cy - y0 < 5 ? WALL_TOP : pick(STONE_WALL));
    });
  });
  const PILLAR_HI = I('#bcbcc6');
  RUIN_PILLARS.forEach(p => {
    forBox(p.x - 11, p.y - 11, p.x + 11, p.y + 11, (gx, gy, cx, cy) => {
      put(gx, gy, (cx < p.x && cy < p.y) ? PILLAR_HI : pick(STONE_WALL));
    });
  });
  const CROSS_C = P(['#c0c0ca', '#b4b4be']);
  forBox(RUIN_CROSS.x - 22, RUIN_CROSS.y - 34, RUIN_CROSS.x + 22, RUIN_CROSS.y + 36, (gx, gy, cx, cy) => {
    const dx = cx - RUIN_CROSS.x, dy = cy - RUIN_CROSS.y;
    if ((Math.abs(dx) < 7 && dy > -34 && dy < 36) || (Math.abs(dy + 14) < 7 && Math.abs(dx) < 22)) {
      put(gx, gy, pick(CROSS_C));
    }
  });
  const CHEST_W = P(['#8a5f3a', '#6b4628']), GOLD = I('#f0c040');
  forBox(CHEST.x - 12, CHEST.y - 9, CHEST.x + 12, CHEST.y + 9, (gx, gy, cx) => {
    put(gx, gy, Math.abs(cx - CHEST.x) < 5 ? GOLD : pick(CHEST_W));
  });
  const STEPS = P(['#6a6a74', '#55555f', '#3f3f49', '#2a2a33']);
  forBox(STAIRS.x - 20, STAIRS.y - 16, STAIRS.x + 20, STAIRS.y + 16, (gx, gy, cx, cy) => {
    const step = Math.min(3, Math.floor((cy - (STAIRS.y - 16)) / 8));
    put(gx, gy, STEPS[step]);
  });

  // ruined watchtower on the plateau
  const TOWER_FLOOR = P(['#b4b4bc', '#a8a8b0']);
  forBox(TOWER.x - TOWER.r - 24, TOWER.y - TOWER.r - 24, TOWER.x + TOWER.r + 24, TOWER.y + TOWER.r + 24, (gx, gy, cx, cy) => {
    const dx = cx - TOWER.x, dy = cy - TOWER.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    if (d < TOWER.r - 8) {
      if (rng() < 0.85) put(gx, gy, pick(TOWER_FLOOR));
    } else if (d < TOWER.r + 8 && !(ang > 185 && ang < 235)) {
      if (rng() < 0.92) put(gx, gy, dy < 0 ? WALL_TOP : pick(STONE_WALL));
    } else if (d < TOWER.r + 24 && rng() < 0.05) {
      put(gx, gy, pick(STONE_WALL)); // scattered rubble
    }
  });

  // houses: curved tile roofs, white walls with dark timber, sliding paper doors
  const PLASTER = P(['#f3eee0', '#ebe4d2']), TIMBER = I('#4b3526'), SHOJI = I('#fff3cf'), NOREN = I('#24407a'), STONE_B = P(['#8f97a3', '#7f8793']);
  HOUSES.forEach(h => {
    const roofC = I(h.roof), roofHi = tintI(roofC, 1.4), roofLo = tintI(roofC, 0.66), roofMid = tintI(roofC, 0.86);
    forBox(h.x - 74, h.y - 60, h.x + 74, h.y + 46, (gx, gy, cx, cy) => {
      const dx = cx - h.x, ax = Math.abs(dx), dy = cy - h.y + (ax > 50 ? (ax - 50) * (ax - 50) * 0.022 : 0);     // the corners curl up
      if (dy > -56 && dy <= 4) {
        const half = 50 + (dy + 56) / 60 * 22; if (ax > half) return;
        let c = ((dx + 200) | 0) % 8 < 2 ? roofLo : (((dy + 60) | 0) % 10 < 2 ? roofMid : roofC);                    // rows of tiles
        if (dy < -50) c = ax > 42 ? BRASS : roofLo; else if (dy < -46) c = roofHi; else if (dy > 0) c = roofHi; else if (dy > -3) c = roofLo;
        put(gx, gy, c); return;
      }
      const wy = cy - h.y; if (wy <= 4 || wy > 44 || ax > 56) return;
      let c = pick(PLASTER);
      if (wy < 9) c = tintI(PLASTER[1], 0.72);                                                                        // the roof's shadow
      if (ax > 52 || (ax > 20 && ax < 24) || wy > 38) c = TIMBER;
      if (ax <= 20 && wy > 12) c = ax < 1.5 || ax > 18 || ((ax | 0) % 7) < 1.5 || ((wy | 0) % 9) < 2 ? TIMBER : SHOJI;  // paper door
      if (ax <= 20 && wy > 10 && wy <= 18) c = (ax | 0) % 10 < 1.5 ? TIMBER : NOREN;                                     // blue door curtain
      if (ax > 29 && ax < 47 && wy > 13 && wy < 30) c = ax < 31 || ax > 45 || wy < 15 || wy > 28 || ((ax | 0) % 6) < 1.5 ? TIMBER : SHOJI;
      if (wy > 40) c = pick(STONE_B);
      put(gx, gy, c);
    });
  });

  // farm fence posts + rails
  const FENCE = I('#9a6c40'), FENCE_HI = I('#b8865a');
  FARM_FENCES.forEach(f => {
    forBox(f.x - f.w / 2, f.y - f.h / 2, f.x + f.w / 2, f.y + f.h / 2, (gx, gy, cx, cy) => {
      const horizontal = f.w > f.h;
      const along = horizontal ? cx : cy;
      if ((along % 24) < 7) put(gx, gy, FENCE_HI);     // post
      else if (Math.abs((horizontal ? cy - f.y : cx - f.x)) < 3) put(gx, gy, FENCE); // rail
    });
  });

  // signpost to the next region
  forBox(SIGN.x - 24, SIGN.y - 18, SIGN.x + 24, SIGN.y + 30, (gx, gy, cx, cy) => {
    const dx = cx - SIGN.x, dy = cy - SIGN.y;
    if (Math.abs(dx) < 4 && dy > 8 && dy < 30) put(gx, gy, I('#6b4628'));      // post
    else if (Math.abs(dx) < 24 && Math.abs(dy) < 11) {
      put(gx, gy, Math.abs(dx) > 21 || Math.abs(dy) > 8 ? I('#6b4628') : FENCE_HI); // board
    }
  });

  // tree shadows
  FOREST_TREES.forEach(t => {
    const sw = 33 * t.s, sh = 13 * t.s, oy = 28 * t.s;
    forBox(t.x - sw - 6, t.y, t.x + sw + 6, t.y + oy + sh + 6, (gx, gy, cx, cy) => {
      const v = Math.pow((cx - t.x) / sw, 2) + Math.pow((cy - (t.y + oy)) / sh, 2);
      if (v < 1) put(gx, gy, tintI(buf[gy * texW + gx], 0.78));
    });
  });

  // trunks
  const TRUNK = P(['#4f382c', '#432f25']), TRUNK_HI = I('#6f5140');
  FOREST_TREES.forEach(t => {
    if (t.bamboo) return;
    forBox(t.x - 14 * t.s, t.y + 8 * t.s, t.x + 14 * t.s, t.y + 36 * t.s, (gx, gy, cx, cy) => {
      const dx = cx - t.x, dy = cy - t.y;
      const flare = dy > 26 * t.s && dy < 34 * t.s ? 4 : 0;
      if (Math.abs(dx) < 7 * t.s + flare && dy > 10 * t.s && dy < 34 * t.s) {
        put(gx, gy, dx < -2 ? TRUNK_HI : pick(TRUNK));
      }
    });
  });

  // write ground texture
  const tex = scene.textures.createCanvas('pixelforest', texW, texH);
  const ctx = tex.getContext();
  const imgData = ctx.createImageData(texW, texH);
  new Uint32Array(imgData.data.buffer).set(buf);
  ctx.putImageData(imgData, 0, 0);
  tex.refresh();

  // ---- canopy layer ----
  const topBuf = new Uint32Array(texW * texH); // transparent
  const PINK = { hi: I('#ffe0ec'), mid: P(['#fbbbd4', '#f7adca']), lo: P(['#ea8fb3', '#e283a9']), rim: I('#bd5a84'), dot: I('#fff4f8') };
  const WHITE = { hi: I('#ffffff'), mid: P(['#f8eef4', '#f1e5ee']), lo: P(['#dccbdb', '#d3c0d3']), rim: I('#a68fae'), dot: I('#ffd3e4') };
  const PINE_HI = I('#4b9462'), PINE_MID = P(['#357c4d', '#307347']), PINE_LO = P(['#235c39', '#1f5333']), PINE_RIM = I('#143d26');
  const CANE = I('#7fb04a'), CANE_HI = I('#b2d673'), CANE_LO = I('#56833a'), KNOT = I('#d8e8a0'), BLADE = P(['#4f9a48', '#5fab50', '#3f8640']), BLADE_HI = I('#93cc6a');
  const PUFFS = [[0, -3, 25], [-18, 5, 18], [18, 4, 18], [-10, -15, 17], [11, -15, 17], [0, 9, 17]];     // a cherry tree is a heap of little clouds
  const putT = (gx, gy, c) => { topBuf[gy * texW + gx] = c; };
  FOREST_TREES.forEach(t => {
    const R = 37 * t.s;
    if (t.bamboo) {
      [-20, -11, -3, 6, 14, 21].forEach((o, i) => {
        const x0 = t.x + o * t.s, lean = o * 0.22, tall = (66 + ((i * 37) % 17)) * t.s, foot = t.y + (30 + (i % 3) * 3) * t.s;
        forBox(x0 - 16, foot - tall, x0 + 16, foot, (gx, gy, cx, cy) => { const k = (foot - cy) / tall, d = cx - (x0 + lean * k * k * 2); if (Math.abs(d) < 2.6) putT(gx, gy, ((foot - cy) | 0) % 16 < 2 ? KNOT : (d < -1 ? CANE_HI : (d > 1 ? CANE_LO : CANE))); });
        for (let l = 0; l < 9; l++) {                                     // long thin leaves near the top
          const a = rng() * 6.28, r = 5 + rng() * 15 * t.s, lx = x0 + lean * 2 + Math.cos(a) * r, ly = foot - tall * (0.72 + rng() * 0.3) + Math.sin(a) * r * 0.6, w = rng() < 0.5 ? 1 : -1, col = rng() < 0.25 ? BLADE_HI : pick(BLADE);
          for (let q = -4; q <= 4; q++) { const gx = ((lx + q * 2.2) / T) | 0, gy = ((ly + q * w * 0.9 + q * q * 0.12) / T) | 0; if (gx > 0 && gy > 0 && gx < texW && gy < texH) { putT(gx, gy, col); if (Math.abs(q) < 3) putT(gx, gy + 1, col); } }
        }
      });
    } else if (t.pine) {
      forBox(t.x - R, t.y - R * 1.3, t.x + R, t.y + 16 * t.s, (gx, gy, cx, cy) => {
        const frac = (cy - (t.y - R * 1.3)) / (R * 1.3 + 16 * t.s); if (frac < 0 || frac > 1) return;
        const step = (frac * 3) % 1, half = (6 + frac * 18 + step * 10) * t.s, dx = Math.abs(cx - t.x); if (dx > half) return;   // three flat shelves of needles
        putT(gx, gy, step > 0.86 || dx > half - 3 ? PINE_RIM : (step < 0.24 ? PINE_HI : (step < 0.58 ? pick(PINE_MID) : pick(PINE_LO))));
      });
    } else {
      const C = t.white ? WHITE : PINK;
      forBox(t.x - R - 6, t.y - R - 6, t.x + R + 6, t.y + R * 0.8 + 6, (gx, gy, cx, cy) => {
        let best = 9, light = 0; const wob = rng() * 0.07;
        for (const p of PUFFS) { const dx = (cx - t.x) / t.s - p[0], dy = ((cy - t.y) / t.s - p[1]) * 1.12, d = Math.sqrt(dx * dx + dy * dy) / p[2] + wob; if (d < best) { best = d; light = (dx * 0.45 + dy) / p[2]; } }
        if (best > 1) return;
        const low = (cy - t.y) / (30 * t.s) * 0.35, l = light + low;
        putT(gx, gy, rng() < 0.05 ? C.dot : (best > 0.9 && l > 0.1 ? C.rim : (l < -0.42 ? C.hi : (l < 0.34 ? pick(C.mid) : pick(C.lo)))));
      });
    }
  });
  const top = scene.textures.createCanvas('pixelforest-top', texW, texH);
  const tctx = top.getContext();
  const topData = tctx.createImageData(texW, texH);
  new Uint32Array(topData.data.buffer).set(topBuf);
  tctx.putImageData(topData, 0, 0);
  top.refresh();

  // petal + dust textures
  if (!scene.textures.exists('petal')) {
    const p = scene.textures.createCanvas('petal', 6, 6);
    const pctx = p.getContext();
    pctx.fillStyle = '#ffd3e2'; pctx.fillRect(1, 1, 4, 3);
    pctx.fillStyle = '#f79cc0'; pctx.fillRect(2, 3, 3, 2);
    p.refresh();
  }
  buildJapan(scene);
  if (!scene.textures.exists('dust')) {
    const dt = scene.textures.createCanvas('dust', 5, 5);
    dt.getContext().fillStyle = '#e6dcc8';
    dt.getContext().fillRect(1, 1, 3, 3);
    dt.refresh();
  }
}

// Things that stand up, so you can walk behind them: gate, lantern, koi
function buildJapan(scene) {
  if (scene.textures.exists('torii')) return;
  const make = (key, w, h, fn) => { const t = scene.textures.createCanvas(key, w, h), c = t.getContext(); fn((x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); }); t.refresh(); t.setFilter(1); };
  const RED = '#d23a24', HI = '#f2704f', LO = '#92261a', CAP = '#20283c', CAP_HI = '#3f4b6b';
  make('torii', 80, 62, R => {
    const curl = x => -Math.round(Math.pow(Math.abs(x - 39.5) / 39.5, 3) * 4);          // the top beam curls up at the ends
    [[15, 1], [58, -1]].forEach(p => {                                                   // two posts, leaning in a little
      for (let y = 14; y < 58; y++) { const o = Math.round((58 - y) / 44 * 2) * p[1], x = p[0] + o; R(x, y, 7, 1, RED); R(x, y, 2, 1, HI); R(x + 6, y, 1, 1, LO); }
      R(p[0] - 1, 52, 9, 6, CAP); R(p[0] - 1, 52, 2, 6, CAP_HI); R(p[0] - 3, 57, 13, 5, '#8f97a3'); R(p[0] - 3, 57, 13, 1, '#c3cad4'); R(p[0] - 3, 61, 13, 1, '#5f6773');
    });
    R(8, 22, 64, 6, RED); R(8, 22, 64, 1, HI); R(8, 27, 64, 1, LO);                      // lower beam
    for (let x = 3; x < 77; x++) { const d = curl(x); R(x, 10 + d, 1, 5, RED); R(x, 14 + d, 1, 1, LO); }
    for (let x = 0; x < 80; x++) { const d = curl(x); R(x, 5 + d, 1, 5, CAP); R(x, 5 + d, 1, 1, CAP_HI); }
    R(34, 12, 12, 13, '#e8b83c'); R(35, 13, 10, 11, '#1d3a78');                          // a sign with a cherry blossom on it
    [[39, 14], [42, 16], [41, 20], [37, 20], [36, 16]].forEach(p => R(p[0], p[1], 2, 2, '#ffd3e2')); R(38, 16, 4, 4, '#ffb3cd'); R(39, 17, 2, 2, '#ffe08a');
  });
  make('lantern', 20, 30, R => {
    const A = '#9aa3b0', B = '#c5ccd6', D = '#636c7a';
    R(9, 0, 2, 2, B); R(7, 2, 6, 2, A); R(4, 4, 12, 2, A); R(2, 6, 16, 2, B); R(1, 7, 3, 1, B); R(16, 7, 3, 1, D); R(2, 8, 16, 1, D);
    R(5, 9, 10, 7, A); R(5, 9, 2, 7, B); R(13, 9, 2, 7, D); R(7, 10, 6, 5, '#ffcf5a'); R(8, 11, 3, 3, '#fff3c4'); R(9.500, 10, 1, 5, D);
    R(4, 16, 12, 2, B); R(5, 18, 10, 1, D); R(8, 19, 4, 7, A); R(8, 19, 1, 7, B); R(11, 19, 1, 7, D); R(5, 26, 10, 2, B); R(3, 28, 14, 2, A); R(3, 29, 14, 1, D);
  });
  [['koi1', '#fff', '#f0592b'], ['koi2', '#f0592b', '#ffd23f'], ['koi3', '#ffd23f', '#fff'], ['koi4', '#2c3552', '#8ea4d8']].forEach(k => make(k[0], 13, 7, R => { R(3, 2, 8, 3, k[1]); R(4, 1, 5, 5, k[1]); R(11, 3, 1, 1, k[1]); R(5, 1, 2, 3, k[2]); R(8, 3, 2, 2, k[2]); R(0, 1, 2, 1, k[1]); R(0, 5, 2, 1, k[1]); R(1, 2, 2, 3, k[1]); R(10, 2, 1, 1, '#141c30'); }));
}
