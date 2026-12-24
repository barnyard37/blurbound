// ============================================================
// WHAT IS WHERE in the three dungeons. Numbers are squares on
// the plan (one square = 40 steps). Change a number, move a wall!
// ============================================================
const DUN = {};
const M_ = MAT;

// little helpers for painting walls and floors (these count in dots)
const atSq = n => Math.round(n * PER);
const Deco = {
  // a long rug with gold edges
  rug(B, x0, y0, x1, y1, a, b, gold) {
    x0 = atSq(x0); y0 = atSq(y0); x1 = atSq(x1); y1 = atSq(y1); const w = x1 - x0, h = y1 - y0;
    B.px(x0, y0, w, h, a); B.px(x0, y0, 1, h, a, 0.6); B.px(x1 - 1, y0, 1, h, a, 0.6); B.px(x0 + 2, y0, 2, h, gold); B.px(x1 - 4, y0, 2, h, gold);
    for (let y = y0 + 6; y < y1 - 8; y += 18) for (let k = 0; k < 6; k++) { const m = (x0 + x1) / 2; B.px(m - k - 1, y + k, 2 * k + 2, 1, b); B.px(m - k - 1, y + 11 - k, 2 * k + 2, 1, b); }
  },
  // a flag on the wall. y = where the wall meets the floor
  flag(B, x, y, a, gold, kind) {
    x = atSq(x) - 6; y = atSq(y) - FACE + 3; B.px(x - 2, y - 1, 16, 2, gold); B.px(x, y + 1, 12, 15, a); B.px(x, y + 1, 1, 15, a, 1.3); B.px(x + 11, y + 1, 1, 15, a, 0.7); B.px(x, y + 16, 5, 2, a); B.px(x + 7, y + 16, 5, 2, a); B.px(x, y + 18, 3, 1, a); B.px(x + 9, y + 18, 3, 1, a);
    if (kind === 'cross') { B.px(x + 5, y + 4, 2, 9, gold); B.px(x + 3, y + 6, 6, 2, gold); } else if (kind === 'crown') { B.px(x + 2, y + 9, 8, 3, gold); [2, 5, 8].forEach(q => B.px(x + q, y + 5, 2, 4, gold)); } else { B.px(x + 5, y + 4, 2, 2, gold); B.px(x + 4, y + 6, 4, 5, gold); B.px(x + 3, y + 8, 6, 3, gold); }
  },
  // a shield with two swords behind it
  shield(B, x, y, a) {
    x = atSq(x); y = atSq(y) - 13; for (let k = -9; k <= 9; k++) { B.px(x + k, y + k, 2, 1, '#cdd6e6'); B.px(x - k, y + k, 2, 1, '#aeb9cf'); } [[-9, 7], [8, 7]].forEach(q => B.px(x + q[0] - 1, y + q[1], 4, 2, '#c9962e'));
    B.px(x - 5, y - 6, 11, 8, a); B.px(x - 4, y + 2, 9, 2, a); B.px(x - 3, y + 4, 7, 2, a); B.px(x - 1, y + 6, 3, 1, a); B.px(x - 5, y - 6, 11, 1, '#e9b949'); B.px(x - 5, y - 6, 1, 8, '#e9b949'); B.px(x + 5, y - 6, 1, 8, '#e9b949'); B.px(x, y - 5, 1, 10, '#e9b949'); B.px(x - 4, y - 2, 9, 1, '#e9b949');
  },
  chains(B, x, y) { x = atSq(x); y = atSq(y) - 21; [0, 9].forEach((o, i) => { for (let k = 0; k < 6 + i * 2; k++) B.px(x + o + (k & 1), y + k * 2, 2, 2, k & 1 ? '#8d97ab' : '#b9c2d4'); B.px(x + o - 1, y + 12 + i * 4, 5, 3, '#6d7689'); }); },
  web(B, x, y, side) { x = atSq(x); y = atSq(y) - FACE; const s = side || 1; for (let k = 0; k < 12; k++) { B.px(x + s * k, y + 1, 1, 1, '#aab4cf'); B.px(x + s, y + k, 1, 1, '#aab4cf'); if (k < 9) B.px(x + s * k, y + k, 1, 1, '#aab4cf'); } [5, 9].forEach(r => { for (let k = 0; k <= r; k++) if (k !== r / 2 | 0) B.px(x + s * k, y + r - k + (k > r / 2 ? 0 : 0), 1, 1, '#8f9abb'); }); },
  // books, books, books
  books(B, x0, x1, y) {
    x0 = atSq(x0); x1 = atSq(x1); y = atSq(y); B.px(x0, y - 24, x1 - x0, 24, '#4a2f1e'); B.px(x0, y - 25, x1 - x0, 2, '#8a5f3a');
    [22, 15, 8].forEach((h, r) => { let x = x0 + 2; while (x < x1 - 3) { const q = dHash(x + 5, r + y), w = 2 + (q * 3 | 0), t = 4 + ((q * 17) % 1) * 2 | 0; if (q > 0.12) { const c = ['#3f6fd0', '#7a4fd0', '#c9a03c', '#2f8a7a', '#b84a3a', '#5c6f9a', '#d8d2c0'][(q * 71 | 0) % 7]; B.px(x, y - h + 5 - t, w, t, c); B.px(x, y - h + 5 - t, 1, t, c, 1.25); } x += w + (q > 0.9 ? 2 : 0); } B.px(x0, y - h + 5, x1 - x0, 1, '#8a5f3a'); });
    for (let x = x0; x <= x1; x += 40) B.px(Math.min(x, x1 - 2), y - 24, 2, 24, '#6b4429');
  },
  // a round picture of the night sky, laid in stone
  stars(B, cx, cy, r) {
    cx = atSq(cx); cy = atSq(cy); r = atSq(r); B.disc(cx, cy, r, '#d9a63c'); B.disc(cx, cy, r - 2, '#22356f'); B.disc(cx, cy, r - 9, '#d9a63c'); B.disc(cx, cy, r - 10, '#1b2a5e');
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; B.disc(cx + Math.cos(a) * (r - 5.5), cy + Math.sin(a) * (r - 5.5), i % 6 ? 1 : 2.4, '#f2cf6b'); }
    for (let i = 0; i < 70; i++) { const a = dHash(i, 3) * 6.2832, d = Math.sqrt(dHash(i, 9)) * (r - 13); B.px(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1, 1, dHash(i, 5) > 0.6 ? '#fff' : '#8fb2ff'); }
    const R = r - 20; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i & 1 ? R * 0.55 : R; for (let t = 0; t <= 1; t += 1 / l) { const w = (1 - t) * (i & 1 ? 5 : 8); B.line(cx + Math.cos(a) * l * t - Math.sin(a) * w, cy + Math.sin(a) * l * t + Math.cos(a) * w, cx + Math.cos(a) * l * t, cy + Math.sin(a) * l * t, 0.8, i & 1 ? '#7f97d8' : '#f2cf6b'); B.line(cx + Math.cos(a) * l * t + Math.sin(a) * w, cy + Math.sin(a) * l * t - Math.cos(a) * w, cx + Math.cos(a) * l * t, cy + Math.sin(a) * l * t, 0.8, i & 1 ? '#4a62ad' : '#c08a26'); } }
    B.disc(cx, cy, 6, '#22356f'); B.disc(cx, cy, 4, '#fff1bf');
    [[-0.5, -0.45, 0.2, 0.18, 0.42, -0.1, 0.66, 0.2], [-0.62, 0.3, -0.4, 0.55, -0.12, 0.6, 0.1, 0.8]].forEach(p => { for (let i = 0; i < p.length; i += 2) { const x = cx + p[i] * (r - 12), y = cy + p[i + 1] * (r - 12); if (i) B.line(cx + p[i - 2] * (r - 12), cy + p[i - 1] * (r - 12), x, y, 0.5, '#5f7fd0'); B.disc(x, y, 1.6, '#fff'); } });
  },
  // where the water comes out of the wall
  drain(B, x, y, w) { x = atSq(x); y = atSq(y); w = atSq(w); B.px(x + 2, y - 19, w - 4, 19, '#0b1226'); B.px(x + 5, y - 22, w - 10, 3, '#0b1226'); [x, x + w - 3].forEach(q => B.px(q, y - 19, 3, 19, '#8391c8')); B.px(x + 3, y - 24, w - 6, 3, '#8391c8'); for (let k = x + 9; k < x + w - 5; k += 8) B.px(k, y - 21, 2, 21, '#59648f'); for (let k = 0; k < 9; k++) B.px(x + 4 + k * ((w - 10) / 9), y - 7 + (k % 3), 3, 9, k & 1 ? '#7cc4f5' : '#3f8fd8'); },
  straw(B, x, y, n) { for (let i = 0; i < n; i++) { const a = dHash(i, x * 7 | 0), b = dHash(i + 50, y * 5 | 0); B.px(atSq(x) + (a - 0.5) * 34, atSq(y) + (b - 0.5) * 20, 3 + a * 4, 1, a > 0.5 ? '#d9b65c' : '#b8933f'); } },
  // grass that stands up a little
  tufts(B, P, box, n, cols) { for (let i = 0; i < n; i++) { const x = Math.round((box[0] + dHash(i, 171) * (box[2] - box[0])) * PER), y = Math.round((box[1] + dHash(i, 137) * (box[3] - box[1])) * PER); if (B.on(x, y) !== M_.grass || B.on(x, y - 6) !== M_.grass) continue; const c = cols[i % cols.length]; B.px(x, y - 3, 1, 4, c); B.px(x - 2, y - 2, 1, 3, c, 0.85); B.px(x + 2, y - 2, 1, 3, c, 0.92); if (i % 11 === 0) B.px(x, y - 5, 2, 2, i % 2 ? '#dfe8ff' : '#ffe08a'); } },
  // little stones and dust along the walls, everywhere
  litter(B, P, box, n, cols) { for (let i = 0; i < n; i++) { const x = Math.round((box[0] + dHash(i, 71) * (box[2] - box[0])) * PER), y = Math.round((box[1] + dHash(i, 37) * (box[3] - box[1])) * PER), s = B.on(x, y); if (!canWalk(s) || s === M_.steps || s === M_.across || s === M_.along) continue; const by = !B.on(x - 9, y) || !B.on(x + 9, y) || !B.on(x, y - 9) || !B.on(x, y + 9); if (!by && dHash(i, 5) > 0.12) continue; const w = 2 + (dHash(i, 8) * 4 | 0), c = cols[i % cols.length]; B.mul(x, y + (w > 3 ? 2 : 1), w + 1, 1, 0.68); B.px(x, y - 1, w, w > 3 ? 3 : 2, c); B.px(x, y - 1, w - 1, 1, c, 1.35); } },
  // soft sand blown in through the cracks
  drift(B, x, y, rx, ry, c) { x = atSq(x); y = atSq(y); rx = atSq(rx); ry = atSq(ry); for (let j = -ry; j < ry; j++) for (let i = -rx; i < rx; i++) { if (!canWalk(B.on(x + i, y + j))) continue; const d = (i / rx) ** 2 + (j / ry) ** 2 + (dNoise((x + i) / 9, (y + j) / 6) - 0.5) * 0.9; if (d < 1) B.px(x + i, y + j, 1, 1, c, d > 0.86 ? 0.84 : (Math.sin((y + j) / 2.6 + dNoise((x + i) / 16, (y + j) / 16) * 6) > 0.8 ? 1.06 : 1)); } },
  // mine tracks
  rail(B, ...p) { for (let i = 0; i + 3 < p.length; i += 2) { const ax = atSq(p[i]), ay = atSq(p[i + 1]), bx = atSq(p[i + 2]), by = atSq(p[i + 3]), l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l; for (let t = 0; t < l; t += 7) B.line(ax + ux * t - uy * 11, ay + uy * t + ux * 11, ax + ux * t + uy * 11, ay + uy * t - ux * 11, 1.6, '#5b3b24'); [-7, 7].forEach(o => { B.line(ax - uy * o, ay + ux * o + 1, bx - uy * o, by + ux * o + 1, 1, '#3c4356'); B.line(ax - uy * o, ay + ux * o, bx - uy * o, by + ux * o, 0.6, '#c3cde0'); }); } },
  // wooden posts that hold up the roof
  timber(B, x0, x1, y) { x0 = atSq(x0); x1 = atSq(x1); y = atSq(y); [x0, x1 - 5].forEach(x => { B.px(x, y - FACE, 5, FACE + 1, '#7a4f2d'); B.px(x, y - FACE, 1, FACE + 1, '#a8733f'); B.px(x + 4, y - FACE, 1, FACE + 1, '#4e301b'); }); B.px(x0 - 3, y - FACE - 2, x1 - x0 + 6, 6, '#8a5b34'); B.px(x0 - 3, y - FACE - 2, x1 - x0 + 6, 1, '#bd8449'); B.px(x0 - 3, y - FACE + 3, x1 - x0 + 6, 1, '#4e301b'); },
  // three-toed footprints
  prints(B, ...p) { let n = 0; for (let i = 0; i + 3 < p.length; i += 2) { const ax = atSq(p[i]), ay = atSq(p[i + 1]), bx = atSq(p[i + 2]), by = atSq(p[i + 3]), l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l; for (let t = 0; t < l; t += 24) { const s = n++ & 1 ? 8 : -8, x = ax + ux * t - uy * s, y = ay + uy * t + ux * s; [-0.6, 0, 0.6].forEach(a => { const c = Math.cos(a), d = Math.sin(a), vx = ux * c - uy * d, vy = ux * d + uy * c; for (let k = 0; k < 9; k++) B.mul(x + vx * k, y + vy * k, k < 5 ? 2 : 1, k < 5 ? 2 : 1, 0.7); }); } } },
  // a giant dinosaur, asleep in the stone for a very long time
  rex(B, cx, cy) {
    cx = atSq(cx); cy = atSq(cy); const S = [];                       // every bone: from, to, thickness
    const spine = [[-60, -20, 5], [-44, -21, 5], [-28, -16, 5.4], [-8, -10, 5.6], [14, -7, 5.4], [32, -4, 4.8], [50, 1, 4], [66, 7, 3.3], [80, 14, 2.6], [92, 22, 2], [101, 31, 1.4]];
    [-36, -29, -22, -15, -8, -1, 6].forEach((x, i) => { const y = -18 + (x + 36) * 0.27, l = [17, 23, 27, 28, 26, 21, 15][i]; S.push([x, y, x + 5, y + l * 0.55, 1.9], [x + 5, y + l * 0.55, x + 1, y + l, 1.6]); });
    S.push([22, -5, 9, 20, 4.4], [9, 20, 23, 38, 3.4], [23, 38, 8, 46, 2.7], [8, 46, -4, 44, 1.7], [8, 46, -3, 50, 1.7], [30, -3, 44, 18, 4], [44, 18, 38, 37, 3.1], [38, 37, 52, 42, 2.4], [52, 42, 62, 40, 1.6], [52, 42, 61, 46, 1.6]);   // strong legs
    S.push([-34, -10, -44, 3, 2.3], [-44, 3, -37, 9, 1.8], [-37, 9, -41, 13, 1.1], [-37, 9, -35, 14, 1.1]);          // tiny arms
    const draw = (o, c, dx, dy, k) => {
      S.forEach(b => B.line(cx + b[0] + dx, cy + b[1] + dy, cx + b[2] + dx, cy + b[3] + dy, Math.max(0.5, b[4] * k + o), c));
      for (let i = 0; i + 1 < spine.length; i++) { const a = spine[i], b = spine[i + 1], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let t = 0; t < n; t++) { const f = t / n, r = a[2] + (b[2] - a[2]) * f; B.disc(cx + a[0] + (b[0] - a[0]) * f + dx, cy + a[1] + (b[1] - a[1]) * f + dy, Math.max(0.5, r * k * 0.86 + o), c); B.disc(cx + a[0] + (b[0] - a[0]) * f + dx + 1, cy + a[1] + (b[1] - a[1]) * f + dy - r * k, Math.max(0.5, r * k * 0.4 + o), c); } }
      B.disc(cx + 24 + dx, cy - 5 + dy, 7 * k + o, c);                                                              // hips
      B.disc(cx - 71 + dx, cy - 27 + dy, 12 * k + o, c); B.line(cx - 78 + dx, cy - 26 + dy, cx - 98 + dx, cy - 22 + dy, 8 * k + o, c); B.line(cx - 66 + dx, cy - 9 + dy, cx - 98 + dx, cy - 4 + dy, 3.6 * k + o, c); B.disc(cx - 65 + dx, cy - 13 + dy, 5 * k + o, c);   // a big head
    };
    draw(1.8, '#4a2717', 0, 1, 1); draw(0, '#cbb389', 0, 0, 1); draw(0, '#f3e7c8', -0.6, -0.9, 0.72);
    B.disc(cx - 73, cy - 28, 4.4, '#4a2717'); B.disc(cx - 84, cy - 25, 3, '#4a2717'); B.disc(cx - 100, cy - 25, 1.4, '#4a2717');
    for (let i = 0; i < 7; i++) { const x = cx - 104 + i * 5; for (let k = 0; k < 5; k++) { const w = Math.max(1, 3 - k * 0.6 | 0); B.px(x + (3 - w) / 2, cy - 15 + k, w, 1, '#fffaf0'); if (i < 6) B.px(x + 3 + (3 - w) / 2, cy - 9 + i * -0.4 - k + 1, w, 1, '#fffaf0'); } }
  },
  // pegs and string around a dig
  pegs(B, x0, y0, x1, y1) { [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]].forEach(p => { B.px(atSq(p[0]) - 1, atSq(p[1]) - 8, 3, 9, '#c9a26a'); B.px(atSq(p[0]) - 1, atSq(p[1]) - 8, 1, 9, '#f0d29a'); }); [y0, y1].forEach(y => { for (let x = atSq(x0) + 2; x < atSq(x1); x += 3) B.px(x, atSq(y) - 6 + Math.round(Math.sin((x - atSq(x0)) / (atSq(x1) - atSq(x0)) * 6.283 - 1.57) * 1.5 + 1), 2, 1, '#f5e6bd'); }); },
  // a secret: look for the crack!
  crack(B, x, y, c) { x = atSq(x); y = atSq(y); let q = x; for (let k = 0; k < FACE - 2; k++) { q += dHash(k, 12) > 0.5 ? 1 : -1; B.px(q, y - 1 - k, k % 5 < 2 ? 3 : 2, 1, '#080c1a'); if (k % 6 === 3) for (let s = 1; s < 8; s++) { B.px(q + s * (k % 12 === 3 ? 1 : -1), y - 1 - k + (s >> 1), 1, 1, '#080c1a'); } } [[-9, 1], [6, 2], [-3, 3], [11, 1]].forEach(p => { B.px(x + p[0], y + p[1], 4, 3, c || '#8f9cc8'); B.px(x + p[0], y + p[1] + 2, 4, 1, c || '#8f9cc8', 0.4); }); },
};

// ------------------------------------------------------------
// THE UNDERCROFT: a big hall in the middle, wings all around.
// Light the 3 fire bowls and the great door opens.
// ------------------------------------------------------------
DUN.dungeon = {
  w: 3840, h: 2880, steps: [46, 67, 50, 69.5],
  look: {
    face: 'brick', wall: ['#4f5b8d', '#5966a0', '#454f7d', '#626fa8'], cap: '#8b99d0', cliff: ['#4d4f86', '#5b5e99', '#42447a', '#676aa8'], gap: '#28304f', top: '#1d2447', rim: '#6272b0', far: '#0a0e1f', amb: [0.5, 0.53, 0.68],
    floors: { 1: ['#7b85a6', '#6f7a9e', '#64808c'], 2: ['#a5744a', '#926440'], 3: ['#727a95', '#8088a4'], 4: ['#66679a', '#7577aa', '#565787'], 5: ['#5f97b8', '#5288aa', '#7db0c9'], 6: ['#514b9c', '#3b3778', '#e6b347'], 11: ['#8f6a45', '#7d5b3a'], 12: ['#8f6a45', '#7d5b3a'] },
    water: ['#1c4b87', '#235a9c', '#4a97dc', '#a4dcff'], steps: '#8d889c', map: { wall: '#0c122b', floor: '#7f8cc0', water: '#3f86d8' },
  },
  shapes: [
    ['room', M_.slab, 41, 58, 55, 67], ['room', M_.steps, 46, 67, 50, 69.5],                                  // the way in
    ['room', M_.slab, 46, 53, 50, 58], ['room', M_.slab, 34, 37, 62, 53],                                     // the great hall
    ['room', M_.royal, 46, 31, 50, 37], ['room', M_.royal, 37, 12, 59, 31],                                   // the throne room
    ['room', M_.slab, 28, 43, 34, 47], ['room', M_.tile, 8, 38, 28, 53], ['room', M_.water, 11, 41, 25, 50], ['room', M_.along, 16.5, 41, 19.5, 50], ['room', M_.across, 11, 44.5, 16.5, 46.5], ['room', M_.across, 19.5, 44.5, 25, 46.5],   // the cistern
    ['room', M_.slab, 16.5, 53, 19.5, 58], ['room', M_.cobble, 5, 58, 31, 68], ['room', M_.water, 11, 58, 14, 68], ['room', M_.across, 11, 61.5, 14, 64.5], ['room', M_.water, 22.5, 58, 25.5, 68], ['room', M_.across, 22.5, 61.5, 25.5, 64.5], ['room', M_.slab, 31, 61, 41, 64],   // the low vaults
    ['room', M_.rock, 10, 31, 13, 38], ['oval', M_.rock, 12, 27, 8.5, 5.2], ['tube', M_.rock, 2.1, 10, 24, 7, 18, 8, 12], ['oval', M_.rock, 9, 10, 6.2, 5.2], ['tube', M_.rock, 2.1, 13, 10, 20, 13], ['oval', M_.rock, 24.5, 13, 7, 6], ['tube', M_.rock, 2, 25, 17, 21, 23, 17, 26],   // the crystal deep
    ['room', M_.slab, 62, 43, 68, 47], ['room', M_.plank, 68, 36, 92, 52], ['room', M_.slab, 78, 31, 82, 36], ['room', M_.slab, 68, 15, 92, 31],   // the old library and the star room
    ['room', M_.slab, 84, 52, 88, 59], ['room', M_.cobble, 67, 59, 93, 63], ['room', M_.cobble, 68, 55, 74, 59], ['room', M_.cobble, 76, 55, 82, 59], ['room', M_.cobble, 68, 63, 74, 68], ['room', M_.cobble, 76, 63, 82, 68], ['room', M_.cobble, 84, 63, 90, 68], ['room', M_.slab, 55, 60, 67, 63],   // the old cells
  ],
  secrets: [
    { id: 'study', box: [71, 1.5, 87, 15.3], crack: [78.5, 15, 3, 5], shapes: [['room', M_.plank, 73, 4, 85, 10], ['room', M_.slab, 77, 10, 80, 15]] },
    { id: 'vault', box: [39, 1, 57, 12.2], door: [48, 12, 3, 3.5], shapes: [['room', M_.slab, 41, 3.5, 55, 8.5], ['room', M_.slab, 46.5, 8.5, 49.5, 12]] },
  ],
  torches: [[43, 58], [36, 37], [40.5, 37], [44.5, 37], [51.5, 37], [55.5, 37], [60, 37], [31, 43], [15, 38], [21, 38], [26.5, 38], [7, 58], [15.2, 58], [20.8, 58], [28.5, 58], [36, 61], [65, 43], [70, 36], [76, 36], [84, 36], [90, 36], [70, 15], [74.5, 15], [82.5, 15], [90, 15], [75, 59], [83, 59], [91, 59], [61, 60], [39.5, 12], [43.5, 12], [52.5, 12], [56.5, 12], [43, 3.5], [53, 3.5], [75, 4], [83, 4]],
  shine: [['day', 48, 68.4], ['violet', 6, 27.5], ['violet', 17.5, 25], ['violet', 6.2, 17], ['violet', 5, 8.5], ['violet', 12.5, 7.5], ['violet', 19, 12.6, 4], ['violet', 20.5, 9], ['violet', 29.5, 14.5], ['violet', 24, 17], ['violet', 21.5, 22.5], ['violet', 39, 21], ['violet', 57, 21], ['violet', 48, 16, 6], ['violet', 39, 29], ['violet', 57, 29], ['spring', 52, 62.5, 5], ['gold', 48, 6, 6], ['giant', 52.5, 58.7]],
  decor(B, P) {
    Deco.litter(B, P, [2, 2, 94, 69], 900, ['#6b77a3', '#8792bd', '#5a6691']);
    Deco.rug(B, 46.8, 37, 49.2, 58, '#2b459f', '#4c6bd0', '#e0ad42'); Deco.rug(B, 46.8, 17.6, 49.2, 37, '#4a2f9a', '#7a55d8', '#e6b347');
    [38.3, 42.5, 53.5, 57.7].forEach((x, i) => Deco.flag(B, x, 37, i & 1 ? '#2f4fb8' : '#5a35b0', '#e6b347', i & 1 ? 'cross' : 'flame')); [41.5, 45.6, 50.4, 54.5].forEach(x => Deco.flag(B, x, 12, '#5a2fb8', '#f0c050', 'crown'));
    Deco.shield(B, 34.9, 37, '#2f4fb8'); Deco.shield(B, 61.2, 37, '#2f4fb8');
    Deco.drain(B, 11, 58, 3); Deco.drain(B, 22.5, 58, 3); Deco.drain(B, 22.2, 38, 2.6);
    Deco.books(B, 71, 75, 36); Deco.books(B, 85, 89, 36); if (!P.closed) { Deco.books(B, 76.2, 82, 4); }
    Deco.stars(B, 80, 24.4, 4.8);
    [[70, 55], [79, 55]].forEach(p => Deco.chains(B, p[0], p[1])); [[72, 57.4], [70, 66.5], [80, 66.8], [87.6, 65.5]].forEach(p => Deco.straw(B, p[0], p[1], 34));
    Deco.web(B, 34, 37); Deco.web(B, 92, 36, -1); Deco.web(B, 5, 58); Deco.web(B, 68, 15); Deco.web(B, 31, 58, -1); Deco.web(B, 82, 55, -1);
    if (P.closed) Deco.crack(B, 78.5, 15);
  },
};

// ------------------------------------------------------------
// THE BURIED TEMPLE: one square ring of hallways around a locked
// room. Find the 3 gold keys, then wake up the king.
// ------------------------------------------------------------
DUN.temple = {
  w: 3840, h: 2880, steps: [46, 68, 50, 70.5],
  look: {
    face: 'block', wall: ['#c2955a', '#cda066', '#b68a50', '#d6ab72'], cliff: ['#b98a4e', '#c79a5c', '#a87b43', '#d2a869'], cap: '#e9c98c', gap: '#80603a', top: '#3d2c1b', rim: '#a5824e', far: '#160f09', gold: '#f0b93a', blue: '#2458ad', amb: [0.6, 0.53, 0.5],
    floors: { 1: ['#cba671', '#bf9964', '#b48f5c'], 3: ['#b8935e', '#c6a16b'], 6: ['#2f62b0', '#cfa970', '#f0b93a'], 7: ['#d8b47c', '#cba56c', '#e3c48d'], 8: ['#ecd09a', '#f3daa6', '#dfc088'], 13: ['#5f9d4a', '#74b257', '#4c8540'], 11: ['#9c7040', '#89613a'], 12: ['#9c7040', '#89613a'] },
    water: ['#1c6f9e', '#2783b6', '#59bce6', '#c4f2ff'], steps: '#a2937e', map: { wall: '#1c130b', floor: '#d3ae72', water: '#3fa0d8' },
  },
  shapes: [
    ['room', M_.sand, 40, 59, 56, 68], ['room', M_.steps, 46, 68, 50, 70.5], ['room', M_.sand, 46, 54, 50, 59],                                             // the way in
    ['room', M_.sand, 20, 49, 76, 54], ['room', M_.sand, 20, 14, 76, 19], ['room', M_.sand, 20, 14, 25, 54], ['room', M_.sand, 71, 14, 76, 54],           // the ring
    ['room', M_.royal, 35, 24, 61, 42], ['room', M_.royal, 46, 42, 50, 49],                                                                                 // the king's room
    ['room', M_.slab, 3, 26, 16, 42], ['room', M_.slab, 16, 32, 20, 36],                                                                                    // the hall of lions
    ['room', M_.grass, 80, 26, 93, 42], ['room', M_.slab, 76, 32, 80, 36], ['oval', M_.water, 87, 34.4, 3.7, 2.7, 0.08],                                    // the sunken garden
    ['room', M_.slab, 34, 3, 62, 10], ['room', M_.slab, 46, 10, 50, 14],                                                                                    // the hall of columns
    ['room', M_.dune, 3, 4, 16, 20], ['room', M_.slab, 16, 14.5, 20, 18.5], ['room', M_.cobble, 80, 4, 93, 20], ['room', M_.slab, 76, 14.5, 80, 18.5],       // the sand room, the pot store
    ['room', M_.dune, 3, 48, 16, 64], ['room', M_.slab, 16, 49.5, 20, 53.5], ['room', M_.cobble, 80, 48, 93, 64], ['room', M_.slab, 76, 49.5, 80, 53.5],     // the scarab den, the builders' room
  ],
  secrets: [{ id: 'temple', box: [25.6, 27.5, 34.6, 49.2], crack: [30.5, 49, 3, 5], shapes: [['room', M_.royal, 27.6, 30, 33.4, 43], ['room', M_.slab, 29, 43, 32, 49]] }],
  torches: [[42, 59], [26.5, 49], [37, 49], [44, 49], [52, 49], [60, 49], [69, 49], [22.5, 14], [29, 14], [36.5, 14], [43.5, 14], [52.5, 14], [59.5, 14], [67, 14], [73.5, 14], [37.5, 24], [42.5, 24], [53.5, 24], [58.5, 24], [5, 26], [9.5, 26], [14, 26], [18, 32], [82, 26], [91, 26], [78, 32], [39.2, 3], [43.5, 3], [48, 3], [52.5, 3], [56.8, 3], [5.5, 4], [13.5, 4], [18, 14.5], [82.5, 4], [90.5, 4], [78, 14.5], [5.5, 48], [13.5, 48], [18, 49.5], [82.5, 48], [90.5, 48], [78, 49.5], [30.5, 30]],
  shine: [['day', 48, 69.4], ['day', 86.8, 34, 9, 0.75], ['blue', 48, 29.6, 5.5, 0.7], ['lamp', 21.2, 26.4, 5], ['lamp', 23.8, 39.4, 5], ['lamp', 72.2, 26.4, 5], ['lamp', 74.8, 39.4, 5], ['lamp', 39, 38.4, 5], ['lamp', 57, 38.4, 5], ['gold', 30.5, 34, 5], ['giant', 53.4, 59.7, 4, 0.3]],
  decor(B, P) {
    Deco.litter(B, P, [2, 2, 94, 70], 700, ['#c9a56c', '#e6c78e', '#b08a54']);
    Deco.rug(B, 46.8, 31.5, 49.2, 49, '#1f4c9e', '#4a7fd6', '#f0b93a'); Deco.rug(B, 46.8, 54, 49.2, 66.4, '#1f4c9e', '#4a7fd6', '#f0b93a');
    [[40.6, 66.4, 2.6, 2], [55, 60.6, 2.4, 1.8], [21, 52.6, 2.6, 1.8], [74.6, 15.6, 2.6, 2], [33, 17.8, 4, 1.4], [62, 50.4, 4, 1.4], [66, 52.8, 3, 1.4], [21.4, 33, 1.8, 3.4], [74.6, 45, 1.8, 3], [35.6, 4.4, 2.4, 1.6], [58, 9.2, 3.4, 1.2], [4, 40.6, 2.4, 1.8], [81.4, 62.6, 2.6, 1.8], [92, 5.2, 2, 1.6], [36, 41, 2, 1.4]].forEach(d => Deco.drift(B, ...d, '#ecd09a'));
    [40, 45.4, 50.6, 56].forEach(x => Deco.flag(B, x, 24, '#1f4c9e', '#f0b93a', 'crown')); Deco.flag(B, 45, 59, '#1f4c9e', '#f0b93a', 'flame');
    if (P.closed) Deco.crack(B, 30.5, 49, '#dcb679');
  },
};

// ------------------------------------------------------------
// MESA CAVE: an old mine. A lake, blue crystals, and somebody
// very big who has been sleeping in the floor for a long time.
// ------------------------------------------------------------
DUN.cave = {
  w: 2880, h: 2240, steps: [11, 49, 15, 53.5],
  look: {
    face: 'rock', wall: ['#a3542e', '#b96834', '#8f4627', '#c67d41'], cap: '#dd9a58', gap: '#3a1a10', top: '#3a1b11', rim: '#ab6339', far: '#150a07', amb: [0.55, 0.48, 0.52],
    floors: { 9: ['#a9704a', '#b67e56', '#976341'], 4: ['#5f6d9a', '#6d7ba9', '#52608b'], 11: ['#9a6b42', '#865a37'], 12: ['#9a6b42', '#865a37'] },
    water: ['#125a74', '#186f8a', '#3bb0c8', '#a8f0f5'], steps: '#a8815f', map: { wall: '#1a0d08', floor: '#bd845c', water: '#35a6c4' },
  },
  shapes: [
    ['oval', M_.dirt, 13, 45.4, 9, 5.2], ['room', M_.dirt, 9, 39.4, 15, 44], ['room', M_.steps, 11, 49, 15, 53.5],                     // the mouth
    ['tube', M_.dirt, 2.2, 20, 43.5, 26, 39, 31, 33], ['oval', M_.dirt, 38, 27, 13, 8.5],                                               // the lake cave
    ['room', M_.dirt, 49, 25, 63, 29.4], ['oval', M_.dirt, 63.5, 27, 5, 4.6], ['tube', M_.dirt, 2.2, 63, 30, 64, 35, 61, 39], ['oval', M_.dirt, 57, 44, 11.5, 7.4],   // the mine and the big dig
    ['tube', M_.dirt, 2.1, 47, 46, 38, 48, 28, 46.4, 20, 46],                                                                          // back to the mouth
    ['tube', M_.rock, 2.1, 30, 23, 25, 19, 21, 16], ['oval', M_.rock, 18.5, 12.5, 10, 6.6],                                           // the blue grotto
    ['tube', M_.rock, 2.1, 27, 11, 35, 8, 43, 10], ['oval', M_.dirt, 52, 11, 10, 6], ['tube', M_.dirt, 2.1, 60, 13, 65.5, 18, 64, 25],  // the high gallery
    ['oval', M_.water, 39, 27.6, 7.6, 4.3, 0.2], ['room', M_.across, 30.4, 26.4, 47.6, 28.6],                                          // a lake with a long bridge
  ],
  secrets: [{ id: 'cave', box: [1.5, 21.5, 17, 39.6], crack: [12, 39.4, 3, 7], shapes: [['oval', M_.rock, 9, 28.6, 5.6, 4.2], ['room', M_.rock, 10.5, 31, 13.5, 39.4]] }],
  torches: [],
  shine: [['day', 13, 51.8, 8], ['lamp', 18.4, 43.6], ['lamp', 27.6, 37], ['lamp', 52, 26], ['giant', 56.6, 25.7, 5, 0.6], ['lamp', 62, 25.4], ['lamp', 49.4, 40.6], ['lamp', 64.8, 41], ['lamp', 57, 50], ['lamp', 37, 47], ['blue', 33.6, 22.6], ['blue', 44.6, 32.6], ['blue', 39, 27.6, 7, 0.35], ['blue', 10.6, 10.4], ['blue', 14.6, 16.4], ['blue', 19, 8.6], ['blue', 24.4, 14.6], ['blue', 34, 8.4], ['gold', 52, 9, 6], ['lamp', 58.6, 12.4], ['blue', 45.4, 12.8, 4], ['violet', 6, 28], ['violet', 12.4, 27, 4], ['lamp', 65.4, 19, 5]],
  decor(B, P) {
    Deco.litter(B, P, [2, 2, 70, 54], 620, ['#c58a5e', '#d79d6e', '#8d5a3b']);
    Deco.rail(B, 48.4, 27.4, 58, 27.4, 62.4, 28.6, 64, 32, 63.4, 36, 61, 39.6);
    Deco.timber(B, 49.8, 53.7, 25);
    Deco.prints(B, 22, 46.4, 31, 47, 39, 48, 46.6, 46); Deco.rex(B, 57.4, 44.4); Deco.pegs(B, 50.4, 39.4, 63.6, 49);
    if (P.closed) Deco.crack(B, 12, 39.4, '#c98a5c');
  },
};
// ============================================================
// WHAT STANDS IN THE ROOMS. [picture, x, y] in squares, y = its foot.
// ============================================================
const line = (key, xs, ys) => [].concat(...ys.map(y => xs.map(x => [key, x, y])));
Object.assign(DUN.dungeon, {
  title: 'The Undercroft', start: [48, 65.6], back: [46, 68.5, 50, 69.5], boss: [48, 17.4], giant: { id: 'goliath', x: 52.5, y: 58 },
  areas: [['Old Entrance', 41, 58, 55, 69.5], ['The Great Hall', 34, 37, 62, 53], ['The Throne Room', 37, 12, 59, 31], ['The Cistern', 8, 38, 28, 53], ['The Low Vaults', 5, 58, 31, 68], ['The Crystal Deep', 1, 3, 33, 34], ['The Old Library', 68, 36, 92, 52], ['The Star Room', 68, 15, 92, 31], ['The Old Cells', 67, 55, 93, 68], ['The Secret Study', 73, 4, 85, 10], ['The Treasure Vault', 41, 3.5, 55, 8.5]],
  gates: [{ id: 'great', art: 'd-door', x0: 46, x1: 50, y: 37 }, { id: 'vault', art: 'd-vault', x0: 46.5, x1: 49.5, y: 12 }],
  bowls: [['bowl-a', 26.4, 11.6], ['bowl-b', 7.6, 63.2], ['bowl-c', 80, 18.6]],
  stuff: [
    ['d-spring', 52.4, 62.6], ['d-post', 43, 60.4], ['d-knight', 42.4, 65.8], ['d-knight', 53.6, 65.8],
    ...line('d-pillar', [39, 44, 52, 57], [41.6, 46.2, 50.8]), ['d-knight', 44.8, 38.4], ['d-knight', 51.2, 38.4], ['d-rack', 35.6, 38.4], ['d-rack', 60.4, 38.4], ['d-stump', 35.4, 51.6], ['d-lamp', 45.4, 52], ['d-lamp', 50.6, 52], ['d-crate', 60.8, 51.8], ['d-barrel', 59.8, 52.2],
    ['d-throne', 48, 15.4], ...line('d-pillar', [40.4, 55.6], [16, 20.6, 25.2, 29.6]), ['d-violet1', 38.2, 13.6], ['d-violet1', 57.8, 13.6], ['d-violet2', 38, 21.4], ['d-violet2', 58, 21.4], ['d-violet1', 38.4, 30.2], ['d-violet1', 57.6, 30.2], ['d-cold', 45.6, 15.2], ['d-cold', 50.4, 15.2],
    ['d-barrel', 9, 39.6], ['d-barrel', 10, 39.2], ['d-crate', 26.8, 39.4], ['d-stump', 9.4, 51.8], ['d-stump', 26.6, 51.6],
    ['d-crate', 29.8, 59.2], ['d-crate', 28.7, 59], ['d-crate', 29.6, 60.2], ['d-barrel', 27.4, 59], ['d-barrel', 29.8, 67], ['d-barrel', 28.8, 67.4], ['d-barrel', 16, 59.2], ['d-barrel', 20.6, 67.2], ['d-crate', 6.2, 67.2], ['d-barrel', 7.4, 67.4], ['d-lamp', 16.2, 66.6],
    ['d-violet1', 5.6, 28.6], ['d-violet2', 7, 30.2], ['d-violet1', 17.8, 25.6], ['d-violet2', 19, 27], ['d-violet1', 4.6, 9.4], ['d-violet2', 12.6, 7.6], ['d-violet1', 20.4, 9.4], ['d-violet2', 29.8, 14.8], ['d-violet1', 24.2, 17.8], ['d-violet2', 21.4, 22.6], ['d-violet2', 6, 17.6], ['d-tooth', 9.6, 24.6], ['d-tooth', 15.4, 29.6], ['d-tooth', 6.4, 12.8], ['d-tooth', 28.4, 9.6], ['d-tooth', 21, 15.2], ['d-shroom', 14.6, 24], ['d-shroom', 10.4, 13.4], ['d-shroom', 22.8, 8.8],
    ...line('d-shelf', [72.4, 75.5, 84.5, 87.6], [41.4, 46.4]), ['d-desk', 80, 40.6], ['d-desk', 80, 46.2], ['d-shelf', 70.2, 51], ['d-shelf', 90, 51], ['d-lamp', 77.8, 50.8], ['d-lamp', 82.4, 50.8],
    ['d-scope', 71.4, 19.4], ['d-desk', 88.4, 18.2], ['d-scope', 88.6, 28.4], ['d-shelf', 71, 30], ['d-lamp', 74.4, 29.6], ['d-lamp', 85.6, 29.6],
    ...[68, 76].flatMap(x => [0.5, 1.5, 4.5, 5.5].map(k => ['d-bars', x + k, 59])), ...[68, 76, 84].flatMap(x => [0.5, 1.5, 4.5, 5.5].map(k => ['d-bars', x + k, 63.3])), ['d-bones', 72.8, 57], ['d-bones', 70, 65.6], ['d-bones', 88.6, 66.8], ['d-barrel', 92, 60.4], ['d-barrel', 91.4, 61.6],
    ['d-desk', 79, 6.4], ['d-shelf', 75, 9.4], ['d-lamp', 82.6, 6.2],
    ['d-gold', 43.6, 6.2], ['d-gold', 52.4, 6.2], ['d-gold', 44.4, 8.2], ['d-gold', 51.8, 8.2], ['d-gold', 48, 4.8],
  ],
  pots: [[41.8, 59.6], [42.6, 62], [54.4, 59.4], [35, 45.4], [35.2, 48.6], [61, 41.4], [61.2, 48.6], [24, 39.6], [25, 39.2], [8.8, 46.6], [27.2, 50.6], [16.4, 60.4], [21.4, 59.4], [9.4, 59.4], [16.4, 67.2], [70.6, 38], [90.6, 38.2], [91.2, 43.6], [70, 22.2], [90.6, 24], [69, 56.4], [77, 56.4], [81, 57], [77.2, 67], [85, 67.2], [74.2, 5.6], [83.6, 5.4], [38, 26.4], [58, 26.4]],
  chests: [[79, 66.6, 'dungeonChest', { charm: 1, honey: 1 }], [9.2, 42.4, 'dun-cistern', { bigberry: 2 }], [9, 8.4, 'dun-crystal', { joycandy: 1, honey: 1 }], [90.6, 45.4, 'dun-library', { bread: 1, honey: 1 }], [71, 57, 'dun-cell', { bigberry: 2 }], [81.4, 8.6, 'dun-study', { starseed: 1 }], [48, 7, 'dun-vault', { starseed: 1, ironbark: 1, honey: 2 }]],
  sparkles: [[60.6, 45], [22, 52], [6.4, 60.4], [22.4, 12], [12, 32], [69.4, 48.8], [91, 40.6], [70, 28.8], [90.4, 17], [89, 61], [30.4, 63], [36, 62.6]],
  critters: [
    ['boneling', 37, 48.6, 5], ['batling', 59, 44, 5], ['gloomling', 48, 42.4, 6], ['emberling', 36, 62.4, 5], ['boneling', 60.6, 61.4, 5],
    ['dewdrop', 13, 39.6, 6], ['dewdrop', 23.6, 51.6, 6], ['batling', 18, 45.4, 6], ['gloomling', 18.6, 63, 6], ['hornling', 28, 63.4, 7], ['boneling', 8.6, 66, 6],
    ['pebblit', 14, 28, 7], ['batling', 8, 18, 7], ['pebblit', 8, 11.6, 7], ['impling', 24, 14.4, 8],
    ['gloomling', 74, 43.8, 6], ['batling', 86, 43.8, 7], ['impling', 80, 49.4, 7], ['emberling', 74, 24.8, 7], ['gloomling', 86.4, 21.6, 7], ['batling', 80, 29, 7],
    ['boneling', 79, 57.6, 6], ['hornling', 87, 65.4, 8], ['boneling', 72.4, 61, 6], ['impling', 43.6, 27, 8], ['impling', 52.4, 27, 8],
  ],
});
Object.assign(DUN.temple, {
  title: 'The Buried Temple', start: [48, 66.6], back: [46, 69.5, 50, 70.5], boss: [48, 29.4], giant: { id: 'behemoth', x: 53.4, y: 59 },
  areas: [['The Sunken Steps', 40, 54, 56, 70.5], ['The Long Halls', 20, 49, 76, 54], ['The Long Halls', 20, 14, 76, 19], ['The Long Halls', 20, 14, 25, 54], ['The Long Halls', 71, 14, 76, 54], ['The Hall of Lions', 3, 26, 16, 42], ['The Hall of Columns', 34, 3, 62, 10], ['The Pot Room', 80, 4, 93, 20], ['The Sunken Garden', 80, 26, 93, 42], ['The Sand Room', 3, 4, 16, 20], ['The Scarab Den', 3, 48, 16, 64], ["The Builders' Room", 80, 48, 93, 64], ["The King's Room", 35, 24, 61, 42], ['The Secret Gold Room', 27.6, 30, 33.4, 43]],
  gates: [{ id: 'gold', art: 'd-golddoor', x0: 46, x1: 50, y: 49 }],
  keys: [['key-lions', 6.2, 34.4], ['key-columns', 60, 7.6], ['key-pots', 89, 9.4, 'pot']],
  stuff: [
    ['d-lion', 43.4, 64.6], ['d-lion', 52.6, 64.6, 1], ['d-column', 41.4, 66.4], ['d-column', 54.6, 66.4], ['d-lamp', 45, 59.6],
    ...line('d-lamp', [21.2, 74.8], [26.4]), ['d-lamp', 23.8, 39.4], ['d-lamp', 72.2, 39.4], ['d-lion', 44, 50.6], ['d-lion', 52, 50.6, 1], ['d-urn', 21, 21.4], ['d-block', 23.6, 46.2], ['d-stump2', 74.6, 31.4], ['d-block', 72.4, 44],
    ...line('d-lion', [5.8, 9.4], [30, 39.4]), ...line('d-lion', [13], [30, 39.4]).map(p => [...p, 1]), ['d-column', 4.4, 41.4], ['d-column', 14.6, 41.4],
    ...line('d-column', [37, 41.4, 45.6, 50.4, 54.6, 59], [5, 8.6]),
    ['d-lamp', 81.4, 18.8], ['d-lamp', 91.6, 18.8], ['d-crate', 91.8, 5.6],
    ['d-palm', 82.2, 30], ['d-palm', 91.4, 29.6], ['d-palm', 92, 39.8], ['d-palm', 82.6, 41], ['d-reeds', 83.4, 36.8], ['d-reeds', 90.4, 33], ['d-reeds', 89.6, 37.6], ['d-shroom', 85, 28.4],
    ['d-column', 5, 8], ['d-block', 13.8, 17.8], ['d-stump2', 6.4, 16.4], ['d-bones', 11, 8.4],
    ['d-bones', 5.4, 52.6], ['d-bones', 13.4, 61.6], ['d-stump2', 13.6, 51.6], ['d-column', 4.6, 62.6],
    ['d-ladder', 83, 49.6], ['d-block', 85.4, 53.4], ['d-block', 88.4, 56.8], ['d-block', 86.9, 53.6], ['d-crate', 91.6, 50.4], ['d-crate', 90.4, 50], ['d-barrel', 92, 52], ['d-rack', 88, 49.6], ['d-lion', 84, 61.4], ['d-lamp', 86.6, 62], ['d-crate', 91.8, 62.6],
    ['d-altar', 48, 27.4], ...line('d-column', [38.4, 57.6], [28, 33, 38.4]), ['d-lion', 43.2, 28], ['d-lion', 52.8, 28, 1], ['d-gold', 36.8, 26.2], ['d-gold', 59.2, 26.2], ['d-gold', 36.6, 41], ['d-lamp', 39.4, 40.2], ['d-lamp', 56.6, 40.2], ['d-lamp', 45.2, 41], ['d-lamp', 50.8, 41],
    ['d-gold', 29.4, 33], ['d-gold', 31.8, 32.2], ['d-gold', 29, 35.6], ['d-gold', 32, 38.8], ['d-lion', 30.4, 41.4],
  ],
  pots: [[41.4, 60.4], [41.2, 62.6], [27, 50.6], [40, 53.2], [66, 50.4], [22, 24], [74, 23], [74.2, 37], [31, 15.4], [56, 15.2], [70, 17.8], [82, 5.6], [84.4, 5.4], [87, 5.6], [89.2, 5.4], [82.6, 8.6], [85.6, 9.2], [89, 9.4], [91.6, 9], [82.2, 12], [85, 12.8], [88.2, 12.4], [91.4, 13], [83.2, 16.4], [86.2, 16.6], [89.6, 16], [14.6, 5.6], [4.4, 18.4], [15, 62.4], [81.2, 50], [82, 57], [59.6, 41]],
  chests: [[8, 7.4, 'templeChest', { honey: 1, charm: 1, ironbark: 1 }], [7, 58, 'tem-scarab', { bigberry: 3, honey: 1 }], [83, 52, 'tem-builders', { ironbark: 1, bread: 1 }], [38, 7.4, 'tem-columns', { joycandy: 1 }], [30.5, 34.6, 'tem-secret', { starseed: 1, charm: 1, honey: 1 }], [59.4, 28.6, 'tem-king', { starseed: 1, ironbark: 1, joycandy: 1 }, 'king']],
  sparkles: [[12, 14], [5, 12], [90, 31], [84, 40], [10, 36], [48, 8], [82, 62], [9, 51.4], [72.6, 51.4], [23.4, 16.4], [60, 52.4], [30, 52]],
  critters: [
    ['scarabling', 33, 51.6, 11], ['dustnip', 60, 51.4, 11], ['scarabling', 22.6, 44, 11], ['miragepup', 73.6, 47, 11], ['flarewing', 22.4, 30, 12], ['dustnip', 73.4, 28, 12], ['impling', 30, 16.6, 13], ['flarewing', 48, 16.4, 13], ['miragepup', 65, 16.6, 13],
    ['gargoylit', 11.4, 33, 13], ['gargoylit', 8.4, 36.4, 13], ['gargoylit', 12, 37, 13],
    ['dustnip', 43.4, 7.2, 13], ['flarewing', 52.6, 7.4, 13], ['hornling', 57, 7.4, 14],
    ['miragepup', 86, 30, 11], ['pricklet', 85, 39, 11], ['pricklet', 90.6, 36.4, 11],
    ['dustnip', 9.4, 12.6, 13], ['pricklet', 12, 16.4, 12],
    ['scarabling', 6, 55, 12], ['scarabling', 9.6, 54.8, 12], ['scarabling', 10.4, 58.6, 12], ['scarabling', 6.8, 60.8, 13], ['scarabling', 12.4, 55.6, 12],
    ['hornling', 86, 58.8, 13], ['impling', 90, 60, 13], ['miragepup', 87.4, 17.8, 12], ['impling', 42, 34, 14], ['gargoylit', 54, 34, 14],
  ],
});
Object.assign(DUN.cave, {
  title: 'Mesa Cave', start: [13, 48.6], back: [11, 52.4, 15, 53.5], giant: { id: 'leviathan', x: 56.6, y: 25 },
  areas: [['The Cave Mouth', 3, 39.4, 23, 53.5], ['The Hidden Lake', 24, 17, 48.6, 37], ['The Old Mine', 49, 20, 70, 36], ['The Giant Bones', 45, 36, 70, 53], ['The Blue Grotto', 7, 4, 29, 20], ['The High Gallery', 41, 4, 64, 18], ['The Moon Garden', 2, 23, 16, 34]],
  gates: [],
  stuff: [
    ['d-post', 18.4, 45], ['d-crate', 6.6, 45], ['d-barrel', 7.6, 44.4], ['d-rock', 20, 48.4], ['d-spike', 5.8, 47.8], ['d-spike', 7, 42.4], ['d-ladder', 16.2, 42.6],
    ['d-post', 27.6, 38.4], ['d-blue1', 33.6, 22.4], ['d-blue2', 35, 21.6], ['d-blue1', 44.6, 33], ['d-blue2', 43.2, 33.6], ['d-shroom', 29, 25], ['d-shroom', 46.4, 23.4], ['d-spike', 28.2, 30.4], ['d-spike', 47.4, 31.4], ['d-reeds', 31.4, 31.4], ['d-reeds', 44.8, 23.6], ['d-post', 29.4, 28.4], ['d-post', 48.8, 25.8],
    ['d-cart', 54, 27.8], ['d-rack', 51.8, 26], ['d-crate', 61.4, 25.6], ['d-crate', 62.6, 25.2], ['d-crate', 62, 26.6], ['d-barrel', 66, 25.4], ['d-barrel', 67, 26.2], ['d-post', 65.8, 30], ['d-rock', 66.6, 29], ['d-cart', 61.6, 38.6],
    ['d-post', 49.4, 42], ['d-post', 64.8, 42.2], ['d-post', 57, 51], ['d-crate', 50.6, 50], ['d-ladder', 53, 38.6], ['d-rack', 66, 41.6], ['d-rock', 47.4, 47.2], ['d-spike', 66.8, 46.6], ['d-post', 37, 46.6],
    ['d-blue1', 10.6, 10.6], ['d-blue2', 12, 11.6], ['d-blue1', 14.6, 17], ['d-blue1', 19, 8.8], ['d-blue2', 20.6, 9.4], ['d-blue1', 24.4, 15], ['d-blue2', 23, 16], ['d-blue2', 11, 14.2], ['d-blue1', 34, 8.4], ['d-tooth', 16, 10.4], ['d-tooth', 26.4, 10.4], ['d-tooth', 12.6, 7.8], ['d-shroom', 22, 12.4], ['d-shroom', 15.4, 14], ['d-shroom', 30, 10.4],
    ['d-gold', 52, 9.2], ['d-gold', 54.4, 8.4], ['d-gold', 49.6, 8.6], ['d-spike', 45.6, 8.2], ['d-spike', 58.8, 8], ['d-rock', 59.6, 14.4], ['d-post', 58.6, 13], ['d-blue2', 45.4, 13.2], ['d-post', 66, 18.6], ['d-spike', 48, 15.4],
    ['d-shroom', 5.6, 27.4], ['d-shroom', 12.6, 27], ['d-violet1', 6, 30.6], ['d-violet2', 12.8, 30], ['d-violet2', 9.6, 25.8], ['d-shroom', 8, 31.6],
  ],
  pots: [[7.4, 48.6], [19.6, 42.8], [30.4, 32.6], [44.4, 20.8], [60.4, 24.6], [50.8, 28.8], [65.4, 24.2], [53.8, 50.4], [60.6, 49.4], [49, 39.8], [17, 6.8], [25.6, 8.6], [47.6, 10.4], [57, 14.6], [56.4, 7.8], [35, 46.4]],
  chests: [[52, 10.6, 'caveChest', { bigberry: 2, joycandy: 1 }], [18.4, 13.6, 'cave-grotto', { honey: 2 }], [67.4, 43.6, 'cave-dig', { charm: 1 }], [66.6, 27.8, 'cave-mine', { ironbark: 1, bread: 1 }], [9, 28.6, 'cave-secret', { starseed: 1, heartroot: 1, honey: 1 }]],
  sparkles: [[30, 34], [41, 20.4], [47, 28.4], [55, 38.6], [50, 47], [12, 15.6], [22.4, 7.4], [44.6, 10.6], [61, 16.4], [63.6, 33.4], [5.4, 45.6], [28, 47.6]],
  critters: [
    ['dustnip', 9.4, 45.8, 9], ['scarabling', 19, 46.2, 9], ['pebblit', 28.6, 34.6, 9], ['dewdrop', 34, 32.6, 9], ['dewdrop', 43, 21.6, 10], ['batling', 47, 29.6, 10], ['hornling', 57.6, 28.8, 11], ['pebblit', 64, 32.6, 10], ['boneling', 53.4, 41.4, 11], ['boneling', 62, 47.6, 11], ['scarabling', 41, 48, 10],
    ['miragepup', 14, 13.4, 10], ['miragepup', 21.4, 13.8, 10], ['batling', 27, 19.6, 10], ['pricklet', 38.6, 9, 11], ['scarabling', 55.4, 12, 11], ['hornling', 49, 12.4, 12], ['dustnip', 64.4, 20.4, 11],
  ],
});

// ============================================================
// BEHIND THE BIG DOORS: three small places, one giant in each.
// Every place has a healing spring, a chest and a few critters,
// so you can get ready. Lose, and you wake up right here again.
// ============================================================

// ---- THE VALLEY OF ELAH (1 Samuel 17): a brook, two camps, one very big man ----
DUN.goliath = {
  w: 1480, h: 1280, steps: [16.5, 29, 20.5, 31.5],
  look: {
    face: 'rock', wall: ['#43548c', '#4f61a0', '#394a7e', '#5c6fb0'], cap: '#93a7e2', gap: '#1a2448', top: '#1b2750', rim: '#6277bc', far: '#0b1128', amb: [0.74, 0.77, 0.94], dark: 0.3,
    floors: { 9: ['#80634a', '#8f7053', '#70553d'], 13: ['#4c8a4e', '#5b9b57', '#3d7646'], 12: ['#8f6a45', '#7d5b3a'] },
    water: ['#1d4f96', '#2763b2', '#56a6e8', '#b9e4ff'], steps: '#8d93ac', map: { wall: '#0f1734', floor: '#5f9f5c', water: '#4b9be0' },
  },
  shapes: [
    ['oval', M_.grass, 18.5, 15.6, 15.4, 11.4, 0.1], ['room', M_.grass, 15.4, 24, 21.6, 29],
    ['path', M_.dirt, 1.5, 18.5, 29, 18.5, 21, 18.6, 12, 18.5, 8], ['oval', M_.dirt, 18.5, 8.4, 4.6, 2.6, 0.2], ['oval', M_.dirt, 9.6, 22, 2.6, 1.3, 0.3], ['oval', M_.dirt, 28, 10, 2.8, 1.5, 0.3],
    ['path', M_.water, 1.15, 1, 15, 9, 16.8, 18.5, 16, 28, 17.4, 36, 15.4], ['room', M_.along, 17, 14, 20, 18.2], ['room', M_.steps, 16.5, 29, 20.5, 31.5],                       // the brook, and a bridge
  ],
  torches: [],
  shine: [['day', 18.5, 30, 7], ['spring', 24.6, 24.2, 5], ['lamp', 14.4, 25.4], ['lamp', 22.8, 20.6], ['lamp', 12.6, 9.6], ['lamp', 24.6, 9.4], ['lamp', 8.4, 21, 5], ['lamp', 29, 10.6, 5]],
  waves: [[7, 16.2, 5, 0.6, 5], [28, 17, 6, 0.6, 6]], flies: 9,
  decor(B, P) {
    Deco.litter(B, P, [2, 3, 35, 29], 420, ['#8c9ccb', '#a9b6de', '#5f9a55', '#6fae62']);
    Deco.tufts(B, P, [3, 4, 34, 28], 240, ['#6fb462', '#3c7a45']);
    [[22, 19.2], [22.6, 19.5], [23.2, 19.1], [22.3, 19.9], [23, 20]].forEach(([x, y]) => { oval(B, atSq(x), atSq(y) + 1, 4, 2.4, '#24451f'); oval(B, atSq(x), atSq(y), 3.6, 2.4, '#a9b8dc'); oval(B, atSq(x) - 1, atSq(y) - 1, 1.8, 1, '#e6eefc'); });   // five smooth stones
  },
  title: 'The Valley of Elah', start: [18.5, 27.4], back: [16.5, 30.4, 20.5, 31.5], boss: [18.5, 8.6],
  areas: [['The Valley of Elah', 2, 2, 35, 31]], gates: [], pots: [],
  stuff: [
    ['d-tent', 7.4, 21.4], ['d-tent', 10.8, 23], ['d-tent', 26.6, 22.6], ['d-tent2', 27.4, 9.4], ['d-tent2', 30.6, 11.4], ['d-tent2', 9.2, 9.6], ['d-spears', 11.6, 10.4], ['d-spears', 25.6, 11.2], ['d-spears', 13.2, 21.4],
    ['d-lamp', 14.4, 25.6], ['d-lamp', 22.8, 20.8], ['d-lamp', 13.4, 9.6], ['d-lamp', 23.6, 9.4], ['d-stone', 6.4, 13], ['d-stone', 30.4, 20.4], ['d-stone', 14, 12.8], ['d-stone', 23, 13], ['d-reeds', 11, 18.6], ['d-reeds', 25.4, 18.6], ['d-reeds', 6, 17.6], ['d-reeds', 31, 14.8], ['d-spring', 24.6, 25],
  ],
  chests: [[12.8, 25, 'gol-chest', { honey: 2, bread: 1 }]], sparkles: [[5.6, 19], [31.6, 18.6], [16, 21.8]],
  critters: [['pebblit', 9, 13.4, 13], ['dewdrop', 27.4, 14, 13], ['leaflet', 8.6, 19.6, 12], ['buzzlet', 28, 20.2, 12]],
};

// ---- BEHEMOTH'S MARSH (Job 40): "under the lotus plants it lies, hidden among the reeds" ----
DUN.behemoth = {
  w: 1560, h: 1320, steps: [17.5, 30, 21.5, 32.5],
  look: {
    face: 'rock', wall: ['#3d5c52', '#486b5e', '#334e46', '#557b6b'], cap: '#84b596', gap: '#12261f', top: '#14302a', rim: '#4f8068', far: '#071412', amb: [0.6, 0.72, 0.8], dark: 0.38,
    floors: { 9: ['#5f4c39', '#6d5842', '#503f2f'], 13: ['#3a7a47', '#478b50', '#2e683d'], 12: ['#7d5f40', '#6c5136'] },
    water: ['#164a55', '#1c5e68', '#4aa6a4', '#b4f0dc'], steps: '#7d8f86', map: { wall: '#0a1c18', floor: '#4c9459', water: '#3f9fa6' },
  },
  shapes: [
    ['oval', M_.grass, 19.5, 16, 16.4, 12, 0.12], ['room', M_.grass, 16.4, 25, 22.6, 30],
    ['path', M_.dirt, 1.4, 19.5, 30, 19.6, 23, 19.4, 15, 19.5, 9], ['oval', M_.dirt, 19.5, 9.4, 5, 2.8, 0.22],
    ['oval', M_.water, 9.6, 17.4, 4.6, 3.2, 0.16], ['oval', M_.water, 30, 17, 4.6, 3.4, 0.16], ['oval', M_.water, 28.6, 8, 3.2, 1.7, 0.2], ['oval', M_.water, 10.4, 8.4, 2.8, 1.6, 0.2], ['room', M_.steps, 17.5, 30, 21.5, 32.5],
  ],
  torches: [],
  shine: [['day', 19.5, 31, 7], ['spring', 14.2, 25.4, 5], ['moon', 19.5, 9.4, 9], ['moon', 9.6, 17, 6, 0.4], ['moon', 30, 17, 6, 0.4], ['lamp', 23, 26]],
  waves: [[9.6, 17.4, 3.6, 2, 6], [30, 17, 3.6, 2, 6], [28.6, 8, 2.4, 1, 3]], flies: 22,
  decor(B, P) {
    Deco.litter(B, P, [2, 3, 37, 30], 420, ['#4f9a58', '#6db26a', '#2f6a40']); Deco.tufts(B, P, [3, 4, 36, 29], 420, ['#5aa65c', '#2c6440', '#86c777']);
    [[19, 26], [20.2, 24], [18.8, 21.8], [20.1, 19.6], [18.8, 17.4], [20.1, 15.2], [18.9, 13]].forEach(([x, y]) => { x = atSq(x); y = atSq(y); for (let j = -8; j <= 8; j++) { const w = 11 * Math.sqrt(1 - (j / 8.6) ** 2); B.mul(x - w, y + j, w * 2, 1, 0.7); } [-7, 0, 7].forEach(o => { for (let j = 0; j < 5; j++) B.mul(x + o - 2, y - 12 + j, 5, 1, 0.7); }); });      // look how big these footprints are!
  },
  title: "Behemoth's Marsh", start: [19.5, 28.4], back: [17.5, 31.4, 21.5, 32.5], boss: [19.5, 9.6],
  areas: [["Behemoth's Marsh", 2, 2, 37, 32]], gates: [], pots: [],
  stuff: [
    ['d-tree', 5.6, 13], ['d-tree', 8.8, 23.4], ['d-tree', 33.4, 12.6], ['d-tree', 29, 24.6], ['d-tree', 13.4, 6.6], ['d-tree', 25.4, 6.4], ['d-tree', 27.2, 26.6], ['d-log', 13.6, 21.6], ['d-log', 26, 12.4, 1], ['d-stone', 25.4, 21.6], ['d-stone', 12.8, 13],
    ['d-reeds', 5.2, 18.8], ['d-reeds', 6.4, 20.4], ['d-reeds', 13.8, 15.6], ['d-reeds', 14.4, 18.4], ['d-reeds', 25.4, 15.2], ['d-reeds', 25.2, 18.8], ['d-reeds', 34.4, 19.4], ['d-reeds', 32.4, 9.4], ['d-reeds', 24.8, 9], ['d-reeds', 14, 9.8], ['d-reeds', 28.4, 20.8], ['d-reeds', 10, 21.2],
    ['d-lily', 8.4, 17], ['d-lily', 11, 18.6], ['d-lily', 29, 16], ['d-lily', 31.4, 18.2], ['d-lily', 28.8, 8.2], ['d-lamp', 23, 26.2], ['d-spring', 14.2, 26.2],
  ],
  chests: [[25, 25.6, 'beh-chest', { honey: 2, bread: 1 }]], sparkles: [[6.6, 15], [33.6, 21.4], [16.4, 13]],
  critters: [['mossling', 8, 12.2, 17], ['flarewing', 30.4, 12.6, 17], ['emberling', 11.4, 23.2, 16], ['gloomling', 28.4, 22.4, 16]],
};

// ---- THE DEEP (Job 41): black water, blue crystals, and two eyes like the morning sun ----
DUN.leviathan = {
  w: 1560, h: 1400, steps: [17.5, 32, 21.5, 34.5],
  look: {
    face: 'rock', wall: ['#2f3f70', '#394b82', '#27345f', '#465a96'], cap: '#86a0e2', gap: '#0d1532', top: '#121b3c', rim: '#4a6199', far: '#050a1a', amb: [0.6, 0.67, 0.92], dark: 0.45,
    floors: { 4: ['#51649c', '#5e73ae', '#445589'], 12: ['#7b6a5a', '#6a5a4c'], 1: ['#6f80b4', '#6475a8', '#5a6a9c'] },
    water: ['#0e2c63', '#133a7a', '#2f7ac8', '#a9e0ff'], steps: '#8791b4', map: { wall: '#070e24', floor: '#6c82c0', water: '#2563b4' },
  },
  shapes: [
    ['oval', M_.rock, 19.5, 17.4, 16.6, 13.2, 0.1], ['room', M_.rock, 16.4, 27, 22.6, 32], ['room', M_.steps, 17.5, 32, 21.5, 34.5],
    ['oval', M_.water, 19.5, 12.6, 14, 8, 0.08], ['room', M_.slab, 18, 14, 21, 21.6], ['oval', M_.rock, 19.5, 14, 4.2, 2.4, 0.16],                 // a stone path out into the deep
  ],
  torches: [],
  shine: [['day', 19.5, 33, 7], ['spring', 25.4, 27.4, 5], ['blue', 6, 21, 6], ['blue', 33, 21, 6], ['blue', 19.5, 9, 9, 0.5], ['blue', 11, 26, 5], ['blue', 29.4, 24.4, 5], ['lamp', 16.6, 21.8, 5], ['lamp', 22.4, 21.8, 5]],
  waves: [[19.5, 8.4, 9, 3, 12], [10.6, 13, 4, 4, 8], [28.4, 13, 4, 4, 8]], rain: 34,
  decor(B, P) { Deco.litter(B, P, [2, 3, 37, 32], 520, ['#7f95d0', '#99aee4', '#3c4c80']); },
  title: 'The Deep', start: [19.5, 30.4], back: [17.5, 33.4, 21.5, 34.5], boss: [19.5, 9.8, 'still'],
  areas: [['The Deep', 2, 2, 37, 34]], gates: [], pots: [],
  stuff: [
    ['d-blue1', 5.4, 20.6], ['d-blue2', 6.8, 21.6], ['d-blue1', 33.6, 20.6], ['d-blue2', 32.2, 21.6], ['d-blue1', 11, 25.8], ['d-blue2', 12.2, 26.4], ['d-blue1', 29.4, 24.4], ['d-crag', 7.8, 25], ['d-crag', 32, 26.2], ['d-blue2', 9.4, 22.8], ['d-stone', 28.8, 21.8], ['d-stone', 13.4, 28.4],
    ['d-lamp', 16.6, 22], ['d-lamp', 22.4, 22], ['d-bones', 14.4, 24.4], ['d-stone', 24.6, 23.6], ['d-spring', 25.4, 28.2],
  ],
  chests: [[14.4, 30, 'lev-chest', { honey: 2, bread: 1 }]], sparkles: [[8.8, 23.6], [31, 23], [19.5, 24.6]],
  critters: [['buzzlet', 9.6, 24, 21], ['hornling', 30.8, 23, 21], ['dewdrop', 26.4, 25.4, 20], ['leaflet', 12, 23.4, 20]],
};

// every torch on a wall gives light
for (const k in DUN) DUN[k].lights = [...DUN[k].torches.map(t => ['torch', t[0], t[1] + 0.6]), ...DUN[k].shine];
