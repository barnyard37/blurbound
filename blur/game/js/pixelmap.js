// Generated micro-pixel maps (placeholders until Graham draws real ones).
// World pixels are 2 units (sample-C style). Rendering goes through a raw
// pixel buffer so the big world still builds fast.
//
// The forest world (4000x3000): winding path, river + bridges, lake, meadow,
// village + farm, cliff plateau with a ruined watchtower, courtyard ruins
// with stairs to the Undercroft, and an east road to the next region.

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
  { x: 760, y: 700, roof: '#c0533f' },
  { x: 1040, y: 700, roof: '#3f6fc0' },
  { x: 760, y: 930, roof: '#3f9b58' },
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

  const GRASS_A = P(['#7ebe6a', '#8fca77', '#76b663', '#86c471']);
  const GRASS_B = P(['#8cc26f', '#97cc7c', '#84ba68', '#90c674']);
  const TALL_A = I('#639e51'), TALL_B = I('#578f47'), TALL_T = I('#7fbf68');
  const DARKG = P(['#3f7a3a', '#356c31', '#488542']);
  const DIRT = P(['#d8b07a', '#cda46e', '#e0bb88']);
  const DIRT_EDGE = I('#b08c5a'), PEBBLE = I('#a98a5e');
  const WATER = P(['#74b9ff', '#5fa8f5', '#82c3ff']);
  const WATER_DEEP = P(['#4a90d9', '#3f82c9']);
  const RIPPLE = I('#9ed2ff'), SPARK = I('#dff3ff');
  const SAND = P(['#e8d5a3', '#e0cb95']);
  const PLANK = P(['#a9784a', '#9a6c40', '#b8865a']);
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
  const PETALC = I('#ffd1e8'), FLOWERP = I('#ff9ff3'), FLOWERY = I('#fff7ae'),
        TUFT = I('#5e9c50'), SHROOM = I('#d63031');

  // ---- procedural trees + rocks ----
  FOREST_TREES = [];
  FOREST_ROCKS = [];
  const clearOfPath = (x, y, m) => {
    for (let dx = -m; dx <= m; dx += m) {
      for (let dy = -m; dy <= m; dy += m) {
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
  for (let i = 0; i < 4200 && FOREST_TREES.length < 110; i++) {
    const x = Math.round(90 + rng() * (FOREST_W - 180));
    const y = Math.round(90 + rng() * (FOREST_H - 200));
    const s = 0.8 + rng() * 0.5;
    if (treeOk(x, y, s)) {
      const onPlateau = cliffV(x, y) < 0.8;
      const pine = onPlateau || rng() < 0.30;
      FOREST_TREES.push({ x, y, s, pine, white: !pine && rng() < 0.15 });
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
        if (onBridge(cx)) c = pick(PLANK);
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
          const inMeadow = meadowV(cx, cy) < 1;
          const meadowFade = meadowV(cx, cy) < 1.35;
          const fn = F(flowerF, gx, gy);
          const flowerChance = inMeadow ? 0.17 : (meadowFade ? 0.09 : (fn > 0.62 ? 0.09 : 0.012));
          const r = rng();
          if (r < flowerChance * 0.5) c = PETALC;
          else if (r < flowerChance * 0.82) c = FLOWERP;
          else if (r < flowerChance) c = FLOWERY;
          else if (F(tallF, gx, gy) > 0.64) {
            c = ((gx + gy) & 1) === 0 ? TALL_A : TALL_B;
            if (rng() < 0.05) c = TALL_T;
          } else if (r < flowerChance + 0.003 && fn > 0.6) {
            c = SHROOM;
          } else if (r < flowerChance + 0.04) {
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

  // rocks
  const ROCK_HI = I('#c4c9ce'), ROCK_MID = P(['#9aa0a6', '#7d848a']);
  FOREST_ROCKS.forEach(rk => {
    forBox(rk.x - 8, rk.y - 5, rk.x + 10, rk.y + 7, (gx, gy, cx, cy) => {
      const v = Math.pow((cx - rk.x - 1) / 9, 2) + Math.pow((cy - rk.y - 1) / 6, 2);
      if (v < 1) put(gx, gy, (cx < rk.x && cy < rk.y) ? ROCK_HI : pick(ROCK_MID));
    });
  });

  // berry bushes
  const BUSH = P(['#3f7a3a', '#356c31', '#488542']);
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

  // houses
  HOUSES.forEach(h => {
    const roofC = I(h.roof);
    const roofHi = tintI(roofC, 1.25), roofLo = tintI(roofC, 0.7);
    const WALLC = P(['#e8d8b8', '#e0d0ae']);
    const DOOR = I('#5e4630'), WIN = I('#9ecbff'), FRAME = I('#6b4628');
    forBox(h.x - 62, h.y - 50, h.x + 62, h.y + 44, (gx, gy, cx, cy) => {
      const dx = cx - h.x, dy = cy - h.y;
      if (dy <= 2) {
        // roof with overhang + ridge
        if (Math.abs(dx) < 62 && dy > -50) {
          let c = roofC;
          if (dy < -42) c = roofHi;
          else if (dy > -4) c = roofLo;
          else if (((cx + cy) & 7) < 1) c = roofLo; // shingle hint
          put(gx, gy, c);
        }
      } else if (dy <= 44 && Math.abs(dx) < 55) {
        let c = pick(WALLC);
        if (Math.abs(dx) < 9 && dy > 16) c = DOOR;                       // door
        else if (Math.abs(Math.abs(dx) - 32) < 7 && dy > 8 && dy < 24) { // windows
          c = (Math.abs(Math.abs(dx) - 32) > 5 || dy < 10 || dy > 22) ? FRAME : WIN;
        } else if (dy > 40) c = FRAME;                                   // base
        put(gx, gy, c);
      }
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
  const TRUNK = P(['#7a5230', '#6b4628']), TRUNK_HI = I('#8a5f3a');
  FOREST_TREES.forEach(t => {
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
  const PINK_HI = I('#fdd7e7'), PINK_MID = P(['#f8b8d4', '#f6aecb']), PINK_LO = P(['#ef93ba', '#e88bb0']), PINK_RIM = I('#d4709a');
  const WHITE_HI = I('#ffffff'), WHITE_MID = P(['#f3eef2', '#ece6ea']), WHITE_LO = P(['#d8cfd6', '#cfc5cd']), WHITE_RIM = I('#b9aeba');
  const PINE_HI = I('#4d8f52'), PINE_MID = P(['#3a7d3f', '#357539']), PINE_LO = P(['#2b6330', '#275c2c']), PINE_RIM = I('#1e4a22');
  const PINE_SNOW = I('#7fbf8a'), WHITE_DOT = I('#ffffff');
  const putT = (gx, gy, c) => { topBuf[gy * texW + gx] = c; };
  FOREST_TREES.forEach(t => {
    const R = 37 * t.s;
    if (t.pine) {
      forBox(t.x - R, t.y - R * 1.3, t.x + R, t.y + 16 * t.s, (gx, gy, cx, cy) => {
        const dy = cy - (t.y - R * 1.3);
        const frac = dy / (R * 1.3 + 16 * t.s);
        if (frac < 0 || frac > 1) return;
        const half = 4 + frac * 28 * t.s;
        const dx = Math.abs(cx - t.x);
        if (dx < half) {
          let c;
          if (rng() < 0.04) c = PINE_SNOW;
          else if (dx > half - 4) c = PINE_RIM;
          else if (frac < 0.3) c = PINE_HI;
          else if (frac < 0.65) c = pick(PINE_MID);
          else c = pick(PINE_LO);
          putT(gx, gy, c);
        }
      });
    } else {
      forBox(t.x - R - 6, t.y - R - 6, t.x + R + 6, t.y + R * 0.8 + 6, (gx, gy, cx, cy) => {
        const dx = cx - t.x;
        const dy = (cy - t.y + 5 * t.s) * 1.18;
        const d = Math.sqrt(dx * dx + dy * dy);
        const edge = (32 + rng() * 5) * t.s;
        if (d < edge) {
          let c;
          const light = (dx * 0.5 + dy) / (34 * t.s);
          if (rng() < 0.05) c = WHITE_DOT;
          else if (d > edge - 4 && dy > 0) c = t.white ? WHITE_RIM : PINK_RIM;
          else if (light < -0.35) c = t.white ? WHITE_HI : PINK_HI;
          else if (light < 0.35) c = pick(t.white ? WHITE_MID : PINK_MID);
          else c = pick(t.white ? WHITE_LO : PINK_LO);
          putT(gx, gy, c);
        }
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
    pctx.fillStyle = '#ffc2dd'; pctx.fillRect(1, 1, 4, 3);
    pctx.fillStyle = '#ff9ff3'; pctx.fillRect(2, 3, 3, 2);
    p.refresh();
  }
  if (!scene.textures.exists('dust')) {
    const dt = scene.textures.createCanvas('dust', 5, 5);
    dt.getContext().fillStyle = '#e6dcc8';
    dt.getContext().fillRect(1, 1, 3, 3);
    dt.refresh();
  }
}

// ============================================================
// THE UNDERCROFT (unchanged layout, micro-pixel render)
// ============================================================
const DUNGEON_W = 1600;
const DUNGEON_H = 1200;

const DUNGEON_FLOORS = [
  { x0: 140, y0: 700, x1: 460, y1: 1000 },
  { x0: 460, y0: 790, x1: 760, y1: 880 },
  { x0: 760, y0: 620, x1: 1100, y1: 1000 },
  { x0: 880, y0: 440, x1: 980, y1: 620 },
  { x0: 700, y0: 180, x1: 1150, y1: 440 },
  { x0: 1150, y0: 260, x1: 1300, y1: 360 },
  { x0: 1300, y0: 160, x1: 1560, y1: 520 },
  { x0: 1100, y0: 760, x1: 1240, y1: 860 },
  { x0: 1240, y0: 600, x1: 1560, y1: 1060 },
];
const DUNGEON_STAIRS_UP = { x: 230, y: 840 };
const DUNGEON_CHEST = { x: 1480, y: 240 };
const THRONE = { x: 1400, y: 660 };
const DUNGEON_TORCHES = [
  { x: 180, y: 720 }, { x: 420, y: 720 }, { x: 800, y: 640 }, { x: 1060, y: 640 },
  { x: 740, y: 200 }, { x: 1110, y: 200 }, { x: 1340, y: 180 }, { x: 1520, y: 180 },
  { x: 1280, y: 620 }, { x: 1520, y: 620 }, { x: 1280, y: 1040 }, { x: 1520, y: 1040 },
  { x: 930, y: 460 },
];
const DUNGEON_SPAWNS = [
  { id: 'boneling',  x: 1380, y: 430, lvl: 7 },
  { id: 'gloomling', x: 900,  y: 820, lvl: 6 },
  { id: 'batling',   x: 920,  y: 300, lvl: 6 },
  { id: 'emberling', x: 350,  y: 780, lvl: 5 },
  { id: 'gloomling', x: 1000, y: 380, lvl: 7 },
  { id: 'impling',   x: 800,  y: 230, lvl: 8 },   // demon-lite guards
  { id: 'hornling',  x: 1340, y: 980, lvl: 9 },
  { id: 'purple',    x: 1450, y: 860, lvl: 10, boss: true },
];
const dungeonFloorAt = (x, y) =>
  DUNGEON_FLOORS.some(r => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);

function buildDungeon(scene) {
  if (scene.textures.exists('pixeldungeon')) return;
  const T = 2;
  const texW = DUNGEON_W / T, texH = DUNGEON_H / T;
  let seed = 4242;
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
  const P = arr => arr.map(I);
  const pick = arr => arr[(rng() * arr.length) | 0];

  const FLOOR = P(['#4d4d59', '#454552', '#565664']);
  const CRACK = I('#33333d'), MOSS = I('#5d7a5d');
  const CARPET = P(['#8b2635', '#a03040']), CARPET_D = I('#7a1f2b');
  const WALL_E = I('#2e2e38'), WALL_B = I('#23232c'), WALL = I('#1d1d24');

  const buf = new Uint32Array(texW * texH);
  for (let gy = 0; gy < texH; gy++) {
    for (let gx = 0; gx < texW; gx++) {
      const cx = gx * T + 1, cy = gy * T + 1;
      let c;
      if (dungeonFloorAt(cx, cy)) {
        const r = rng();
        if (r < 0.05) c = CRACK;
        else if (r < 0.09) c = MOSS;
        else c = pick(FLOOR);
        if (cx > 1240 && Math.abs(cx - THRONE.x) < 26 && cy > 640 && cy < 1020) {
          c = rng() < 0.1 ? CARPET_D : pick(CARPET);
        }
      } else {
        const near = dungeonFloorAt(cx, cy + 8) || dungeonFloorAt(cx, cy - 8) ||
                     dungeonFloorAt(cx + 8, cy) || dungeonFloorAt(cx - 8, cy);
        if (near) c = WALL_E;
        else c = ((gx % 10 === 0) || (gy % 8 === 0)) ? WALL_B : WALL;
      }
      buf[gy * texW + gx] = c;
    }
  }
  const tex = scene.textures.createCanvas('pixeldungeon', texW, texH);
  const ctx = tex.getContext();
  const imgData = ctx.createImageData(texW, texH);
  new Uint32Array(imgData.data.buffer).set(buf);
  ctx.putImageData(imgData, 0, 0);
  // throne + stairs + chest detail (drawn at texture scale)
  ctx.fillStyle = '#b8b8c4';
  ctx.fillRect((THRONE.x - 21) / T, (THRONE.y - 24) / T, 21, 18);
  ctx.fillStyle = '#f0c040';
  ctx.fillRect((THRONE.x - 12) / T, (THRONE.y - 18) / T, 12, 6);
  ctx.fillStyle = '#8b2635';
  ctx.fillRect((THRONE.x - 12) / T, (THRONE.y - 4) / T, 12, 6);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#6a6a74', '#55555f', '#3f3f49', '#2a2a33'][i];
    ctx.fillRect((DUNGEON_STAIRS_UP.x - 20) / T, (DUNGEON_STAIRS_UP.y - 16 + i * 8) / T, 20, 4);
  }
  ctx.fillStyle = '#8a5f3a';
  ctx.fillRect((DUNGEON_CHEST.x - 12) / T, (DUNGEON_CHEST.y - 9) / T, 12, 9);
  ctx.fillStyle = '#f0c040';
  ctx.fillRect((DUNGEON_CHEST.x - 4) / T, (DUNGEON_CHEST.y - 9) / T, 4, 9);
  tex.refresh();

  if (!scene.textures.exists('darkness')) {
    const S = 1800;
    const dk = scene.textures.createCanvas('darkness', S, S);
    const dctx = dk.getContext();
    const grad = dctx.createRadialGradient(S / 2, S / 2, 130, S / 2, S / 2, 760);
    grad.addColorStop(0, 'rgba(4,4,12,0)');
    grad.addColorStop(0.5, 'rgba(4,4,12,0.55)');
    grad.addColorStop(1, 'rgba(4,4,12,0.9)');
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, S, S);
    dk.refresh();
  }
}
