// ============================================================
// PICTURES. The drawings are cut out ahead of time and saved as
// paper stickers in assets/cut/ (big ones for battle, small ones for
// walking). The little pixel critters are still made by the computer.
// ============================================================
const ART = {
  url: {},                                   // id -> small picture for the menus
  drawn: ['graham', 'foxtrot', 'foxpool', 'joey', 'roo', 'kichu', 'chu', 'glider', 'zip', 'shadowmouse', 'clif', 'purple', 'bichu'],
  face: { purple: -1, shadowmouse: 1 },      // most drawings look right; this one looks left
  tall: { kichu: 52, chu: 44, glider: 52, zip: 54, shadowmouse: 46, clif: 54, purple: 78, bichu: 58 },  // height in the world
};
const HERO_H = 66;
const bigKey = id => 'cut-' + id;
const smallKey = id => 'cut-' + id + '-s';
function worldHeight(id, boss) {
  if (HEROES[id]) return HERO_H;
  return (ART.tall[id] || (SPECIES[id].critter && SPECIES[id].critter.deco ? 44 : 38)) * (boss && !SPECIES[id].boss ? 1.6 : 1);
}

// Blow a tiny picture up into chunky pixels and give it a white sticker edge
function makeSticker(src, scale, edge) {
  const w = src.width * scale, h = src.height * scale;
  const big = document.createElement('canvas'); big.width = w + edge * 2; big.height = h + edge * 2;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = scale < 1; b.imageSmoothingQuality = 'high';
  b.drawImage(src, edge, edge, w, h);
  const wh = document.createElement('canvas'); wh.width = big.width; wh.height = big.height;
  const c = wh.getContext('2d'); c.drawImage(big, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fffdf6'; c.fillRect(0, 0, wh.width, wh.height);
  const out = document.createElement('canvas'); out.width = big.width; out.height = big.height;
  const o = out.getContext('2d');
  for (let a = 0; a < 24; a++) o.drawImage(wh, Math.cos(a * Math.PI / 12) * edge * 0.92, Math.sin(a * Math.PI / 12) * edge * 0.92);
  o.drawImage(big, 0, 0);
  // trim the empty space so feet touch the ground
  const d = o.getImageData(0, 0, out.width, out.height).data;
  let x0 = out.width, x1 = 0, y0 = out.height, y1 = 0;
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) if (d[(y * out.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const t = document.createElement('canvas'); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1;
  t.getContext('2d').drawImage(out, -x0, -y0);
  return t;
}
function addCanvasTexture(scene, key, cv) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, cv.width, cv.height);
  tex.getContext().drawImage(cv, 0, 0); tex.refresh();
  return tex;
}
function stickerPair(scene, id, src, big, small) {
  addCanvasTexture(scene, bigKey(id), makeSticker(src, big, Math.max(5, Math.round(src.height * big * 0.03))));
  const s = makeSticker(src, small, Math.max(3, Math.round(src.height * small * 0.045)));
  addCanvasTexture(scene, smallKey(id), s);
  ART.url[id] = s.toDataURL();
}

function makeAllArt(scene) {
  ART.drawn.forEach(id => { ART.url[id] = 'assets/cut/' + id + '-s.webp'; });
  Object.keys(SPECIES).forEach(id => {
    const s = SPECIES[id];
    if (!s.critter) return;
    if (scene.textures.exists('art-' + id)) {      // somebody dropped a real drawing in!
      makeWalkerSprite(scene, 'art-' + id, 'cri-' + id, 420, { tol: 110 });
      stickerPair(scene, id, scene.textures.get('cri-' + id).getSourceImage(), 1, 0.34);
    } else {
      makeCritterSprite(scene, 'cri-' + id, s.critter.pal, s.critter.seed, s.critter.deco);
      stickerPair(scene, id, scene.textures.get('cri-' + id).getSourceImage(), 18, 7);
    }
  });
  Object.keys(FOLK).forEach(k => {
    makeVillagerSprite(scene, 'npc-' + k, FOLK[k].robe);
    stickerPair(scene, 'npc-' + k, scene.textures.get('npc-' + k).getSourceImage(), 18, 8);
  });
  // soft round shadow, warm torch glow, dust, spark...
  const cv = (key, w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); addCanvasTexture(scene, key, c); };
  const blob = (r, g, b, a) => (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, `rgba(${r},${g},${b},${a})`); q.addColorStop(0.55, `rgba(${r},${g},${b},${a * 0.55})`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); };
  cv('shadow', 64, 64, (c, w, h) => { const q = c.createRadialGradient(32, 32, 8, 32, 32, 32); q.addColorStop(0, 'rgba(8,14,34,1)'); q.addColorStop(0.7, 'rgba(8,14,34,.75)'); q.addColorStop(1, 'rgba(8,14,34,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  cv('glow', 256, 256, blob(255, 176, 84, 0.5));
  cv('lamp', 256, 256, blob(255, 240, 200, 0.42));
  cv('beam', 128, 160, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const half = 14 + y / h * 46, e = 1 - Math.abs(x - w / 2) / half, i = (y * w + x) * 4; im.data[i] = 255; im.data[i + 1] = 238; im.data[i + 2] = 180; im.data[i + 3] = e > 0 ? Math.min(1, e * 1.6) * (1 - y / h) * 105 : 0; } c.putImageData(im, 0, 0); });
  cv('puff', 32, 32, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(16, 16, 13, 0, 7); c.fill(); });
  cv('ring', 256, 256, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); });
  cv('disc', 256, 256, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); });
  const star = (c, x, y, R, r, n) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  cv('star', 48, 48, (c) => { c.lineJoin = 'round'; star(c, 24, 25, 19, 9, 5); c.lineWidth = 8; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = '#ffc93c'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff3c4'; star(c, 24, 25, 14, 7, 5); c.stroke(); });
  cv('spark', 48, 48, (c) => { star(c, 24, 24, 23, 5, 4); c.fillStyle = '#fff'; c.fill(); });
  cv('boom', 160, 160, (c) => { c.lineJoin = 'round'; star(c, 80, 80, 74, 44, 11); c.fillStyle = '#fff'; c.fill(); });
  // a paw print: this is what TRUST looks like
  const paw = (c, k, line) => {
    const p = new Path2D(); [[8.5, 22, 5, 6.6, -0.35], [18, 11.5, 5, 7, -0.1], [30, 11.5, 5, 7, 0.1], [39.5, 22, 5, 6.6, 0.35]].forEach(t => { const q = new Path2D(); q.ellipse(t[0], t[1], t[2], t[3], t[4], 0, 7); p.addPath(q); });
    p.addPath(new Path2D('M24 23 C31 23 38 30 38 36.500 C38 41 34.500 43.500 31 43.500 C28 43.500 26.500 42 24 42 C21.500 42 20 43.500 17 43.500 C13.500 43.500 10 41 10 36.500 C10 30 17 23 24 23 Z'));
    c.save(); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = line; c.strokeStyle = '#0d1730'; c.stroke(p); c.fillStyle = '#22d8ac'; c.fill(p); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(19, 31, 4, 2.6, -0.6, 0, 7); c.fill(); c.restore();
  };
  cv('paw', 48, 48, c => paw(c, 1, 6));
  cv('scrap', 12, 16, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(1, 1, w - 2, h - 2); });
  cv('berry', 20, 22, (c) => { c.fillStyle = '#0d1730'; c.beginPath(); c.arc(10, 13, 9, 0, 7); c.fill(); c.fillStyle = '#e2392c'; c.beginPath(); c.arc(10, 13, 7, 0, 7); c.fill(); c.fillStyle = '#ffd9a8'; c.fillRect(6, 9, 3, 3); c.fillStyle = '#3f7a3a'; c.fillRect(8, 1, 4, 6); });
  cv('arrow', 40, 40, (c) => { c.lineJoin = 'round'; c.beginPath(); c.moveTo(35, 20); c.lineTo(9, 6); c.lineTo(15, 20); c.lineTo(9, 34); c.closePath(); c.lineWidth = 7; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = '#ffc93c'; c.fill(); });
  cv('bubble', 72, 72, (c) => { c.fillStyle = 'rgba(180,225,255,.35)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(36, 36, 32, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(24, 22, 8, 5, -0.7, 0, 7); c.fill(); });
  cv('rock', 44, 36, (c) => { c.lineJoin = 'round'; c.beginPath(); [[8, 32], [3, 20], [10, 8], [22, 3], [35, 7], [41, 20], [36, 32]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.lineWidth = 5; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = '#9b8468'; c.fill(); c.fillStyle = '#c4ab88'; c.beginPath(); c.moveTo(11, 10); c.lineTo(22, 5); c.lineTo(32, 9); c.lineTo(20, 16); c.closePath(); c.fill(); });
  cv('bolt', 40, 64, (c) => { c.lineJoin = 'round'; c.beginPath(); [[24, 3], [5, 35], [18, 35], [12, 61], [35, 26], [21, 26], [30, 3]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.lineWidth = 5; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = '#ffd93b'; c.fill(); });
  cv('fire', 56, 72, (c) => { const p = new Path2D('M28 5 C34 20 50 28 50 46 A22 22 0 0 1 6 46 C6 34 16 30 18 18 C24 22 27 14 28 5 Z'); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#0d1730'; c.stroke(p); c.fillStyle = '#ff7a3c'; c.fill(p); const q = new Path2D('M28 32 C32 40 40 44 40 52 A12 12 0 0 1 16 52 C16 44 26 42 28 32 Z'); c.fillStyle = '#ffd84a'; c.fill(q); });
  cv('orb', 72, 72, (c) => { c.fillStyle = '#0d1730'; c.beginPath(); c.arc(36, 36, 33, 0, 7); c.fill(); const q = c.createRadialGradient(30, 28, 3, 36, 36, 30); q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#dcb0ff'); q.addColorStop(1, '#8a3ff0'); c.fillStyle = q; c.beginPath(); c.arc(36, 36, 28, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(36, 36, 18, 0.4, 2.6); c.stroke(); });
  // ---- pieces for the attacks (attacks.js puts them to work) ----
  const inked = (c, p, w, fill) => { c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = '#0d1730'; c.stroke(p); c.fillStyle = fill; c.fill(p); };
  cv('claw', 44, 150, (c) => { const p = new Path2D('M40 3 C-2 46 -2 104 40 147 C22 104 22 46 40 3 Z'); c.fillStyle = '#fff'; c.fill(p); });
  cv('jaw', 150, 62, (c) => { let d = 'M6 6 H144 V20 '; for (let i = 0; i < 6; i++) d += `L${144 - i * 23 - 11.5} ${i % 5 ? 46 : 57} L${144 - i * 23 - 23} 20 `; inked(c, new Path2D(d + 'Z'), 9, '#fff'); c.fillStyle = '#cdd8ee'; c.fillRect(8, 8, 134, 7); });
  cv('glob', 56, 56, (c) => { const p = new Path2D('M28 6 C42 4 52 16 50 30 C48 45 38 52 27 50 C14 50 4 40 6 27 C7 14 16 7 28 6 Z'); inked(c, p, 6, '#a6d916'); c.fillStyle = '#d9f56a'; [[21, 19, 7], [36, 31, 5], [22, 38, 4]].forEach(b => { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.arc(18, 16, 3, 0, 7); c.fill(); });
  cv('bomb', 64, 72, (c) => { const p = new Path2D(); p.arc(30, 44, 22, 0, 7); inked(c, p, 7, '#6d9d0a'); c.fillStyle = '#b6e236'; c.beginPath(); c.ellipse(22, 36, 7, 10, 0.6, 0, 7); c.fill(); c.strokeStyle = '#0d1730'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(42, 26); c.quadraticCurveTo(46, 16, 54, 14); c.stroke(); c.strokeStyle = '#d8b27a'; c.lineWidth = 4; c.stroke(); star(c, 55, 13, 10, 4, 6); c.fillStyle = '#ffc21f'; c.fill(); });
  cv('ice', 60, 72, (c) => { const p = new Path2D('M30 5 L52 24 L46 54 L30 67 L14 54 L8 24 Z'); inked(c, p, 7, '#6fd0ff'); c.fillStyle = '#c8f1ff'; c.beginPath(); c.moveTo(30, 7); c.lineTo(38, 27); c.lineTo(30, 64); c.lineTo(22, 27); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(14, 25); c.lineTo(28, 9); c.lineTo(20, 27); c.closePath(); c.fill(); });
  cv('twister', 150, 170, (c) => { for (let i = 0; i < 9; i++) { const k = i / 8, y = 158 - k * 142, rx = 12 + k * k * 54, x = 75 + Math.sin(i * 1.4) * 9 * (1 - k * 0.4); c.lineWidth = 17; c.strokeStyle = '#0d1730'; c.beginPath(); c.ellipse(x, y, rx, 7 + k * 5, 0, 0, 7); c.stroke(); } for (let i = 0; i < 9; i++) { const k = i / 8, y = 158 - k * 142, rx = 12 + k * k * 54, x = 75 + Math.sin(i * 1.4) * 9 * (1 - k * 0.4); c.lineWidth = 11; c.strokeStyle = i % 2 ? '#c9975c' : '#e6c48d'; c.beginPath(); c.ellipse(x, y, rx, 7 + k * 5, 0, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x, y - 2, rx, 7 + k * 5, 0, 0.6, 2.2); c.stroke(); } });
  cv('hole', 180, 180, (c) => { const q = c.createRadialGradient(90, 90, 30, 90, 90, 88); q.addColorStop(0, '#05030f'); q.addColorStop(0.5, '#1b0f4a'); q.addColorStop(0.78, 'rgba(110,60,230,.85)'); q.addColorStop(1, 'rgba(110,60,230,0)'); c.fillStyle = q; c.fillRect(0, 0, 180, 180); c.lineCap = 'round'; for (let a = 0; a < 5; a++) { c.strokeStyle = a % 2 ? '#7fc4ff' : '#c9a8ff'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24, t = a * 1.257 + k * 2.7, r = 80 - k * 48; c.lineTo(90 + Math.cos(t) * r, 90 + Math.sin(t) * r); } c.stroke(); } c.fillStyle = '#05030f'; c.beginPath(); c.arc(90, 90, 30, 0, 7); c.fill(); });
  cv('meteor', 150, 150, (c) => { const t = new Path2D('M146 4 C118 16 98 24 74 44 C52 60 40 74 34 96 L64 118 C92 108 104 92 116 72 C130 48 136 28 146 4 Z'); inked(c, t, 8, '#ff7a1f'); const u = new Path2D('M126 28 C104 38 86 50 70 66 C60 76 54 86 52 98 L66 106 C84 98 96 84 106 68 C114 54 120 42 126 28 Z'); c.fillStyle = '#ffd23f'; c.fill(u); const p = new Path2D('M22 82 L46 72 L70 84 L78 108 L66 132 L40 138 L16 124 L10 102 Z'); inked(c, p, 9, '#7b5a48'); c.fillStyle = '#a98469'; c.beginPath(); c.moveTo(24, 86); c.lineTo(46, 76); c.lineTo(62, 86); c.lineTo(38, 100); c.closePath(); c.fill(); c.fillStyle = '#573c30'; [[34, 116, 7], [56, 104, 5], [54, 122, 4]].forEach(b => { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); }); });
  cv('smoke', 96, 96, (c) => { const q = c.createRadialGradient(48, 48, 6, 48, 48, 47); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.6, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 96, 96); });
  cv('thorn', 60, 26, (c) => { inked(c, new Path2D('M4 13 C18 3 34 7 56 13 C34 19 18 23 4 13 Z'), 6, '#3f9b58'); c.fillStyle = '#a6e3a0'; c.fillRect(16, 10, 22, 3); });
  cv('drop', 40, 48, (c) => { inked(c, new Path2D('M20 4 C28 16 35 23 35 31 A15 15 0 0 1 5 31 C5 23 12 16 20 4 Z'), 6, '#3aa0ff'); c.fillStyle = '#c9e7ff'; c.beginPath(); c.ellipse(14, 31, 3.5, 7, 0.2, 0, 7); c.fill(); });
  cv('bone', 70, 34, (c) => { const p = new Path2D('M16 11 H54 A8 8 0 1 1 63 17 A8 8 0 1 1 54 23 H16 A8 8 0 1 1 7 17 A8 8 0 1 1 16 11 Z'); inked(c, p, 6, '#f1ead8'); });
  // Clif's hiding place: a boulder (with suspicious eyes)
  cv('boulder', 132, 120, (c) => { c.lineJoin = 'round'; c.beginPath(); [[18, 112], [6, 78], [18, 40], [46, 14], [80, 10], [112, 34], [126, 74], [114, 112]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.lineWidth = 12; c.strokeStyle = '#fffdf6'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#3a3340'; c.stroke(); c.fillStyle = '#8f959c'; c.fill(); c.save(); c.clip(); c.fillStyle = '#b4bac0'; c.beginPath(); c.moveTo(20, 42); c.lineTo(46, 14); c.lineTo(82, 10); c.lineTo(96, 30); c.lineTo(52, 48); c.closePath(); c.fill(); c.fillStyle = '#747a82'; c.beginPath(); c.moveTo(126, 74); c.lineTo(114, 116); c.lineTo(60, 116); c.lineTo(92, 78); c.closePath(); c.fill(); c.restore(); c.strokeStyle = '#5b6068'; c.lineWidth = 3; c.beginPath(); c.moveTo(40, 66); c.lineTo(56, 84); c.lineTo(50, 102); c.stroke(); });

  // ---- chunky pixel props (2 world steps per pixel, like the ground) ----
  const pix = (key, w, h, fn) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); let sd = 7 + key.length * 31; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; fn((x, y, col) => { if (x >= 0 && y >= 0 && x < w && y < h) { g.fillStyle = col; g.fillRect(Math.floor(x) * 2, Math.floor(y) * 2, 2, 2); } }, rnd); addCanvasTexture(scene, key, c).setFilter(1); };
  const bush = full => (put, rnd) => {
    const blobs = [[8, 12, 8], [19, 12, 8], [13.5, 8, 8]];
    for (let y = 0; y < 21; y++) for (let x = 0; x < 28; x++) {
      const v = Math.min(...blobs.map(b => Math.hypot(x - b[0], (y - b[1]) * 1.08) / b[2])); if (v > 1 || y > 19) continue;
      const l = (x - 14) * 0.35 + (y - 9); put(x, y, v > 0.88 || y > 18 ? '#133a2a' : (l < -4 ? (rnd() < 0.3 ? '#6fc79a' : '#4aa877') : (l < 3 ? (rnd() < 0.25 ? '#3d9468' : '#31835a') : (rnd() < 0.3 ? '#256c4a' : '#1f5f41'))));
    }
    if (full) [[6, 10], [11, 5], [17, 6], [21, 11], [13, 12], [9, 15], [18, 15]].forEach(([x, y]) => { for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) if ((i > -1 && i < 2) || (j > -1 && j < 2)) put(x + i, y + j, (i < 0 || j < 0 || i > 1 || j > 1) ? '#6e1616' : '#e2392c'); put(x, y, '#ffd9a8'); });
  };
  pix('bush', 28, 21, bush(true)); pix('bush-bare', 28, 21, bush(false));
  const pear = full => (put) => {
    [[10, 13, 5, 6], [5, 8, 3.6, 4.6], [15, 7, 3.6, 4.8]].forEach(([cx, cy, rx, ry]) => { for (let y = 0; y < 22; y++) for (let x = 0; x < 21; x++) { const v = Math.hypot((x - cx) / rx, (y - cy) / ry); if (v <= 1) put(x, y, v > 0.8 ? '#2c6236' : ((x + y * 2) % 5 === 0 ? '#d7f0b0' : (x < cx ? '#6cb868' : '#4f9a52'))); } });
    if (full) [[4, 1], [7, 2], [14, 0], [17, 2], [11, 5]].forEach(([x, y]) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) put(x + i, y + j, (i === 2 || j === 3) ? '#5b2a9c' : '#8a4be0'); put(x, y, '#ffd9a8'); });
  };
  pix('pear', 21, 20, pear(true)); pix('pear-bare', 21, 20, pear(false));
  const chest = open => (put) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 19; x++) {
      const lid = y < (open ? 5 : 8), edge = x === 0 || x === 18 || y === 15 || y === 0;
      if (open && y >= 5 && y < 8) { put(x, y, x === 0 || x === 18 ? '#3a2418' : (y === 7 && x % 3 === 1 ? '#ffd84a' : '#1d1226')); continue; }
      put(x, y, edge ? '#3a2418' : ((x === 3 || x === 15) ? '#e9b63c' : (y === 8 && !open ? '#3a2418' : (lid ? (y < 3 ? '#b87a48' : '#a0653a') : (y % 3 === 0 ? '#7f4d2b' : '#935a33')))));
    }
    if (!open) for (let y = 6; y < 11; y++) for (let x = 8; x < 11; x++) put(x, y, y === 8 && x === 9 ? '#3a2418' : '#ffd84a');
  };
  pix('chest', 19, 16, chest(false)); pix('chest-open', 19, 16, chest(true));
  cv('eyes', 100, 44, (c) => { [26, 74].forEach(x => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 22, 18, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = '#0d1730'; c.beginPath(); c.arc(x + 3, 24, 8, 0, 7); c.fill(); }); });
  // little bubbles that pop up over heads
  const emo = (k, bg, fn) => cv('emo-' + k, 96, 96, (c) => { if (bg) { c.beginPath(); c.arc(48, 44, 36, 0, 7); c.moveTo(38, 76); c.lineTo(48, 94); c.lineTo(58, 76); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#0d1730'; c.stroke(); c.fillStyle = bg; c.fill(); } fn(c); });
  const letter = (t, col, size) => (c) => { c.font = (size || 60) + 'px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, 48, 47); };
  emo('!', '#ffc53d', letter('!', '#0d1730')); emo('?', '#fffdf6', letter('?', '#0d1730', 54));
  emo('z', null, (c) => { c.font = '70px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#0d1730'; c.strokeText('z', 48, 46); c.fillStyle = '#fff'; c.fillText('z', 48, 46); });
  emo('sweat', null, (c) => { const p = new Path2D('M48 10 C62 34 74 48 74 62 A26 26 0 0 1 22 62 C22 48 34 34 48 10 Z'); c.lineWidth = 9; c.strokeStyle = '#0d1730'; c.lineJoin = 'round'; c.stroke(p); c.fillStyle = '#7fd0ff'; c.fill(p); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(38, 62, 5, 10, 0.2, 0, 7); c.fill(); });
  emo('paw', null, c => paw(c, 2, 5));
}


function makeWalkerSprite(scene, srcKey, outKey, pixH, opts) {
  if (scene.textures.exists(outKey)) return;
  opts = opts || {};
  const src = scene.textures.get(srcKey).getSourceImage();
  const pw = Math.max(12, Math.round(pixH * src.width / src.height));
  const ph = pixH;
  const cv = document.createElement('canvas');
  cv.width = pw; cv.height = ph;
  const c2 = cv.getContext('2d');
  c2.drawImage(src, 0, 0, pw, ph);
  const img = c2.getImageData(0, 0, pw, ph), d = img.data;

  let br = 0, bg = 0, bb = 0, n = 0;
  const addB = (x, y) => { const i = (y * pw + x) * 4; br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n++; };
  for (let x = 0; x < pw; x++) { addB(x, 0); addB(x, ph - 1); }
  for (let y = 0; y < ph; y++) { addB(0, y); addB(pw - 1, y); }
  br /= n; bg /= n; bb /= n;
  const distBg = p => {
    const i = p * 4;
    return Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb);
  };

  const T = opts.tol || 115;
  const isBg = new Uint8Array(pw * ph);
  const visited = new Uint8Array(pw * ph);
  const stack = [];
  for (let x = 0; x < pw; x++) stack.push(x, x + (ph - 1) * pw);
  for (let y = 0; y < ph; y++) stack.push(y * pw, y * pw + pw - 1);
  while (stack.length) {
    const p = stack.pop();
    if (visited[p]) continue;
    visited[p] = 1;
    if (distBg(p) >= T) continue;
    isBg[p] = 1;
    const x = p % pw, y = (p / pw) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < pw - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - pw);
    if (y < ph - 1) stack.push(p + pw);
  }
  if (opts.chromaAll) {
    for (let p = 0; p < pw * ph; p++) {
      const i = p * 4;
      const mx = Math.max(d[i], d[i + 1], d[i + 2]);
      const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      if (mn > 175 && mx - mn < 50) isBg[p] = 1;
    }
  }

  const comp = new Int32Array(pw * ph).fill(-1);
  const comps = [];
  for (let p0 = 0; p0 < pw * ph; p0++) {
    if (isBg[p0] || comp[p0] >= 0) continue;
    const cells = [];
    const st = [p0];
    comp[p0] = comps.length;
    while (st.length) {
      const q = st.pop();
      cells.push(q);
      const qx = q % pw, qy = (q / pw) | 0;
      const tryN = np => { if (!isBg[np] && comp[np] < 0) { comp[np] = comps.length; st.push(np); } };
      if (qx > 0) tryN(q - 1);
      if (qx < pw - 1) tryN(q + 1);
      if (qy > 0) tryN(q - pw);
      if (qy < ph - 1) tryN(q + pw);
    }
    comps.push(cells);
  }
  let maxLen = 0;
  comps.forEach(c => { if (c.length > maxLen) maxLen = c.length; });
  const keep = comps.map(cells => {
    if (cells.length < Math.max(8, maxLen * 0.12)) return false;
    let sx = 0, sy = 0;
    cells.forEach(q => { sx += q % pw; sy += (q / pw) | 0; });
    const cx = sx / cells.length / pw, cy = sy / cells.length / ph;
    return cx > 0.12 && cx < 0.88 && cy > 0.06 && cy < 0.96;
  });
  for (let p = 0; p < pw * ph; p++) {
    if (isBg[p] || (comp[p] >= 0 && !keep[comp[p]])) d[p * 4 + 3] = 0;
  }
  c2.putImageData(img, 0, 0);

  const tex = scene.textures.createCanvas(outKey, pw, ph);
  tex.getContext().drawImage(cv, 0, 0);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function makeCritterSprite(scene, outKey, pal, seed, deco) {
  if (scene.textures.exists(outKey)) return;
  let s = seed || 1;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const N = 16; // fine-pixel critters
  const hw = N / 2;
  const grid = [];
  for (let y = 0; y < N; y++) {
    grid[y] = [];
    for (let x = 0; x < hw; x++) {
      const dx = (hw - x) / hw, dy = (y - N * 0.55) / (N * 0.5);
      const dCenter = dx * dx * 1.25 + dy * dy;
      grid[y][x] = (y > 0 && y < N - 1) && rnd() > dCenter * 0.95;
    }
  }
  // feet
  grid[N - 2][hw - 2] = true;
  grid[N - 2][hw - 4 >= 0 ? hw - 4 : 0] = true;

  if (deco && deco.horns) {
    // little horns sprouting from the top of the head
    let ytop = 2;
    for (let y = 0; y < N; y++) { if (grid[y][hw - 1] || grid[y][hw - 2]) { ytop = y; break; } }
    const hy = Math.max(2, ytop);
    if (hw - 4 >= 0) grid[hy - 1][hw - 4] = true;
    if (hw - 5 >= 0 && hy - 2 >= 0) grid[hy - 2][hw - 5] = true;
  }
  if (deco && deco.wings) {
    // bat-wing nubs at the sides
    const ym = Math.round(N * 0.5);
    let xl = 1;
    for (let x = 0; x < hw; x++) { if (grid[ym][x]) { xl = x; break; } }
    if (xl - 1 >= 0) { grid[ym][xl - 1] = true; grid[ym - 1][xl - 1] = true; }
    if (xl - 2 >= 0) grid[ym - 1][xl - 2] = true;
  }

  const cvs = document.createElement('canvas');
  cvs.width = N; cvs.height = N;
  const ctx = cvs.getContext('2d');
  const cell = (x, y) => {
    const gx = x < hw ? x : N - 1 - x;
    return gx >= 0 && gx < hw && y >= 0 && y < N && grid[y][gx];
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!cell(x, y)) continue;
      let c = pal[0];
      if (y > N * 0.6) c = pal[1];
      if (rnd() < 0.10) c = pal[2];
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // outline
  ctx.fillStyle = '#23232b';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (cell(x, y)) continue;
      if (cell(x + 1, y) || cell(x - 1, y) || cell(x, y + 1) || cell(x, y - 1)) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // eyes (demons get glowing ones)
  const eyeY = Math.round(N * 0.32);
  ctx.fillStyle = (deco && deco.glowEyes) || '#16161c';
  ctx.fillRect(hw - 3, eyeY, 1, 2);
  ctx.fillRect(hw + 2, eyeY, 1, 2);

  const tex = scene.textures.createCanvas(outKey, N, N);
  tex.getContext().drawImage(cvs, 0, 0);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function makeVillagerSprite(scene, outKey, robeHex) {
  if (scene.textures.exists(outKey)) return;
  const N = 16, W2 = 12;
  const tex = scene.textures.createCanvas(outKey, W2, N);
  const ctx = tex.getContext();
  const robe = robeHex, robeDark = '#00000033';
  // hood + robe silhouette
  ctx.fillStyle = robe;
  ctx.fillRect(3, 1, 6, 4);    // hood
  ctx.fillRect(2, 5, 8, 9);    // robe
  ctx.fillRect(1, 8, 10, 4);   // arms
  // face
  ctx.fillStyle = '#e8b88a';
  ctx.fillRect(4, 3, 4, 3);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(5, 4, 1, 1); ctx.fillRect(7, 4, 1, 1);
  // shading + outline-ish base
  ctx.fillStyle = robeDark;
  ctx.fillRect(2, 12, 8, 2);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(3, 14, 2, 1); ctx.fillRect(7, 14, 2, 1); // feet
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// ============================================================
// REAL STEPPING FEET. Each drawing gets 8 walking pictures made from
// itself: below the hips, one leg swings forward and lifts while the
// other pushes back. The bend is zero AT the hip, so nothing tears.
//   hip = how far down the hips are, mid = the gap between the legs,
//   then the left and right edge of the legs at the hip and at the feet.
//   (Anything outside those edges, like a sword or a tail, stays still.)
// New drawing? Add a line here. No line = a guess that is usually fine.
// ============================================================
const LEGS = {
  graham:  { hip: 0.645, mid: 0.50, top: [0.27, 0.73], feet: [0.12, 0.88] },
  foxtrot: { hip: 0.74,  mid: 0.43, top: [0.13, 1.1],  feet: [0.05, 1.1] },
  foxpool: { hip: 0.755, mid: 0.47, top: [0.20, 1.1],  feet: [0.14, 1.1] },
  joey:    { hip: 0.80,  mid: 0.52, top: [-0.1, 0.9],  feet: [-0.1, 0.9] },
  roo:     { hip: 0.78,  mid: 0.50, top: [0.20, 0.80], feet: [0.12, 1.05] },
  kichu:   { hip: 0.87,  mid: 0.50, top: [0.25, 0.80], feet: [0.24, 0.84] },
  chu:     { hip: 0.86,  mid: 0.46, top: [0.20, 0.70], feet: [0.18, 0.74] },
  glider:  { hip: 0.68,  mid: 0.57, top: [0.40, 0.74], feet: [0.39, 0.80] },
  zip:     { hip: 0.80,  mid: 0.53, top: [0.20, 0.90], feet: [0.12, 1.0] },
  clif:    { hip: 0.84,  mid: 0.56, top: [0.28, 0.92], feet: [0.25, 1.0] },
  purple:  { hip: 0.85,  mid: 0.48, top: [0.16, 0.86], feet: [0.12, 0.92] },
  bichu:   { hip: 0.86,  mid: 0.54, top: [0.30, 0.76], feet: [0.28, 0.80] },
  shadowmouse: null,                                    // no feet showing: it glides and hops
};
const LEGS_GUESS = { hip: 0.82, mid: 0.5, top: [-0.1, 1.1], feet: [-0.1, 1.1], small: 0.4 };   // little critters shuffle
const STEPS = 8;

function walkTexture(scene, key) {
  const name = key + '-walk'; if (scene.textures.exists(name)) return name;
  const id = key.replace(/^(cut|art)-/, '').replace(/-s$/, ''), L = id in LEGS ? LEGS[id] : LEGS_GUESS; if (!L) return null;
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height, pad = Math.ceil(h * 0.1), W = w + pad * 2;
  const tex = scene.textures.createCanvas(name, W * STEPS, h * 2), c = tex.getContext(), y0 = Math.round(L.hip * h), leg = h - y0, short = leg < h * 0.2;
  const swing = Math.min(h * 0.115, leg * (short ? 0.62 : 0.42)), lift = Math.min(h * 0.085, leg * (short ? 0.5 : 0.3)), fwd = ART.face[id] || 1, ROW = 2, mid = L.mid * w;
  for (let set = 0; set < 2; set++) for (let f = 0; f < STEPS; f++) {      // set 0 = sideways, set 1 = up and down the screen
    const turn = f / STEPS * Math.PI * 2, X = f * W + pad, Y = set * h;
    c.save(); c.beginPath(); c.rect(f * W, Y, W, h); c.clip();
    const row = (y, a, b, dx, dy, dh) => { a = Math.max(0, a); b = Math.min(w, b); if (b - a > 0.5) c.drawImage(src, a, y, b - a, Math.min(ROW, h - y), X + a + dx, Y + dy, b - a, dh); };
    for (let y = y0; y < h; y += ROW) { const t = (y - y0) / leg; row(y, 0, (L.top[0] + (L.feet[0] - L.top[0]) * t) * w, 0, y, ROW); row(y, (L.top[1] + (L.feet[1] - L.top[1]) * t) * w, w, 0, y, ROW); }
    for (const side of Math.sin(turn) * fwd > 0 ? [1, 0] : [0, 1]) {        // the leg in front is drawn last
      const a = turn + (side ? Math.PI : 0), sx = Math.sin(a) * swing * fwd * (set ? 0.16 : 1) * (L.small || 1), up = Math.max(0, Math.cos(a)) * lift * (set ? 1.3 : 1), k = 1 - up / leg;
      for (let y = y0; y < h; y += ROW) { const t = (y - y0) / leg; row(y, side ? mid : (L.top[0] + (L.feet[0] - L.top[0]) * t) * w, side ? (L.top[1] + (L.feet[1] - L.top[1]) * t) * w : mid, sx * Math.pow(t, 1.15), y0 + (y - y0) * k, ROW * k + 0.6); }
    }
    c.drawImage(src, 0, 0, w, y0 + 1, X, Y, w, y0 + 1);
    c.restore(); tex.add(set * STEPS + f, 0, f * W, Y, W, h);
  }
  tex.refresh(); return name;
}
