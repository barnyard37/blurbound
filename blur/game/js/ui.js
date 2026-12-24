// ============================================================
// EVERYTHING WITH WORDS: signs, talking, menus, the title page.
// It is all normal web text, so it stays big and easy to read on
// a phone and on a big screen.
// ============================================================
const $ = (s, r) => (r || document).querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const ST = 'fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  ring: '<circle cx="12" cy="12" r="8.600" fill="none" stroke="currentColor" stroke-width="3.400"/><circle cx="12" cy="12" r="3.200"/>',
  back: '<path d="M14.8 4.200a1.700 1.700 0 0 1 0 2.400L9.400 12l5.400 5.400a1.700 1.700 0 0 1-2.400 2.400l-6.600-6.600a1.700 1.700 0 0 1 0-2.400l6.600-6.600a1.700 1.700 0 0 1 2.400 0z"/>',
  star: '<path d="M12 2.2l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.2l-5.9 3.2 1.2-6.6L2.4 9.2l6.7-.9z"/>',
  paw: '<ellipse cx="12" cy="16.300" rx="5.800" ry="4.700"/><ellipse cx="4.600" cy="11.300" rx="2.300" ry="3"/><ellipse cx="9" cy="6.300" rx="2.300" ry="3.200"/><ellipse cx="15" cy="6.300" rx="2.300" ry="3.200"/><ellipse cx="19.400" cy="11.300" rx="2.300" ry="3"/>',
  heal: '<path d="M8.800 2.500h6.400v6.300h6.300v6.400h-6.300v6.300H8.800v-6.300H2.500V8.800h6.300z"/>',
  flame: '<path d="M12.800 1.200c.8 3.900 6.300 6.200 6.300 12.600A7.100 7.100 0 0 1 12 22.800a7.100 7.100 0 0 1-7.100-7.300c0-3.300 1.800-5 2.800-7.500 1.200.9 1.800 2 1.900 3.300 2.200-2.600 3.500-5.700 3.200-10.100z"/>',
  // the nine Fruits of the Spirit
  love: '<path fill-rule="evenodd" d="M12 21.800C5.200 16.600 1.800 13.200 1.800 8.700A5.400 5.400 0 0 1 7.200 3.200c2 0 3.700 1 4.800 2.700 1.100-1.700 2.800-2.700 4.800-2.700a5.400 5.400 0 0 1 5.400 5.500c0 4.500-3.400 7.900-10.200 13.100zM10.500 7.700v2.500H8v2.900h2.500v3.900h3v-3.900H16v-2.900h-2.500V7.700z"/>',
  joy: '<circle cx="12" cy="12" r="5"/><path d="M12 .8l1.900 4.300h-3.800zM12 23.200l1.900-4.300h-3.800zM.8 12l4.300 1.900v-3.800zM23.200 12l-4.300 1.900v-3.800zM4.100 4.100l4.400 1.700-2.700 2.700zM19.900 4.100l-4.400 1.700 2.700 2.700zM4.100 19.900l4.400-1.700-2.700-2.700zM19.900 19.900l-4.400-1.700 2.700-2.700z"/>',
  peace: '<path d="M1.500 6.200c4.200-.2 7.100.9 9 3.200L8.700 1.500c5 1.300 8 4.500 8.700 8.600.8-1.500 2.200-2.300 3.900-2.100l1.900 1.800-2.500.8c-.3 6-4.200 9.700-10 9.700H6l3.500-3.600C5.300 15.500 2.200 11.900 1.500 6.200z"/>',
  patience: '<path fill-rule="evenodd" d="M4.500 1.500h15v3h-1.200c0 3.400-2.400 5.300-4.700 7.500 2.300 2.200 4.700 4.100 4.700 7.500h1.200v3h-15v-3h1.200c0-3.400 2.400-5.300 4.700-7.500C8.100 9.800 5.700 7.900 5.700 4.500H4.500zM12 13.600c-1.900 1.700-3.500 3.200-3.700 5.300h7.400c-.2-2.100-1.800-3.600-3.700-5.300z"/>',
  kindness: '<path d="M6.800 12.600V5.300a1.600 1.600 0 0 1 3.200 0v5.400h.7V3.100a1.600 1.600 0 0 1 3.200 0v7.600h.7V4.600a1.600 1.600 0 0 1 3.200 0v7.200h.7V7.700a1.500 1.500 0 0 1 3 0v7.500c0 4.700-3 7.700-7.500 7.700-3.500 0-5.600-1.600-7.200-4.500L2.700 13.500c-1-1.800 1.300-3.200 2.600-1.800z"/>',
  goodness: '<path d="M12 1.200a8 8 0 0 0-4.700 14.500c.9.700 1.400 1.600 1.400 2.600h6.600c0-1 .5-1.900 1.400-2.600A8 8 0 0 0 12 1.200zM8.700 19.500h6.600v1.300a2 2 0 0 1-2 2h-2.600a2 2 0 0 1-2-2z"/>',
  faithfulness: '<path fill-rule="evenodd" d="M12 1.500l9 3.100v7c0 5.600-3.700 9.500-9 11.600-5.300-2.100-9-6-9-11.600v-7zM10.400 6.300v3.200H7.200v3h3.200v5.600h3.200v-5.600h3.200v-3h-3.200V6.300z"/>',
  gentleness: '<path fill-rule="evenodd" d="M21.500 2C10.500 2 3.200 6.700 3.200 14c0 1.700.4 3.200 1.200 4.500L2 21.200l1.900 1.700 2.500-2.700c1.400.9 3 1.300 4.800 1.300C18.500 21.500 22.500 14 21.500 2zM8 17.800l7.500-8.300-9.100 6.600a8 8 0 0 1-.2-2.100c0-4.600 4.300-8 11.900-8.800-.4 8.200-2.900 13.200-6.900 13.200-1.200 0-2.300-.2-3.200-.6z"/>',
  selfcontrol: '<path fill-rule="evenodd" d="M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zm0 3.200a7.300 7.300 0 1 1 0 14.600 7.300 7.300 0 0 1 0-14.600zm0 3.100a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400z"/>',
  hit: `<path ${ST} d="M5 19L12 4M10.5 20.5L17.5 5M16.5 20.5L21 10"/>`,
  double: `<path ${ST} d="M4 5l7 7-7 7M12.5 5l7 7-7 7"/>`,
  charge: '<path d="M13.8 1.6L4.4 13.6h6.2L9.2 22.4 19.4 9.8H13z"/>',
  big: '<path d="M12 1.5l2.3 5.4 5.3-2.3-2.3 5.3 5.4 2.1-5.4 2.3 2.3 5.3-5.3-2.3L12 22.5l-2.3-5.2-5.3 2.3 2.3-5.3L1.3 12l5.4-2.1-2.3-5.3 5.3 2.3z"/>',
  shield: '<path d="M12 1.8l8.4 2.9v6.6c0 5.2-3.5 9-8.4 11-4.9-2-8.4-5.8-8.4-11V4.7z"/>',
  rest: `<path ${ST} d="M3.5 6h7.5l-7.5 8.5H11M14 12.5h6L14 19h6"/>`,
  sip: '<path d="M12 2c3.8 4.8 6.8 8 6.8 12a6.8 6.8 0 0 1-13.6 0C5.200 10 8.200 6.800 12 2z"/>',
  bubble: `<circle ${ST} cx="12" cy="12" r="8.8"/><circle cx="9" cy="9" r="2"/>`,
  spook: '<path fill-rule="evenodd" d="M12 2.300A7.700 7.700 0 0 0 4.300 10v11.500l2.900-2.100 2.400 2.100 2.400-2.100 2.400 2.100 2.400-2.100 2.900 2.100V10A7.700 7.700 0 0 0 12 2.300zM9.300 12.300a1.900 1.900 0 1 1 0-3.800 1.900 1.900 0 0 1 0 3.800zm5.400 0a1.900 1.900 0 1 1 0-3.800 1.900 1.900 0 0 1 0 3.800z"/>',
  bite: '<path d="M2.500 4.500c6.300 3 12.700 3 19 0l-2 7.600-2.700-4.200-2.100 5-2.700-5-2.700 5-2.100-5-2.700 4.200zM4.200 20.400c5.200-2.600 10.400-2.600 15.600 0l-1.700-5.600-2.200 2.900-2-3.600-1.900 3.600-1.900-3.600-2 3.600-2.200-2.900z"/>',
  pulse: `<circle cx="12" cy="12" r="3"/><circle ${ST} cx="12" cy="12" r="9.200"/>`,
  dizzy: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 12A2 2 0 0 1 16 12A4.25 4.25 0 0 1 7.5 12A6.25 6.25 0 0 1 20 12A8.6 8.6 0 0 1 2.8 12"/>',
  bag: '<path fill-rule="evenodd" d="M7.200 7.800V6.500a4.800 4.800 0 0 1 9.600 0v1.300h2a1.700 1.700 0 0 1 1.700 1.600l.8 10.200a2 2 0 0 1-2 2.200H4.700a2 2 0 0 1-2-2.200l.8-10.200a1.700 1.700 0 0 1 1.700-1.600zm2.500 0h4.600V6.500a2.300 2.300 0 0 0-4.600 0z"/>',
  swap: '<path d="M7.400 3.300L2.600 8l4.800 4.700V9.500h9.800V6.500H7.400zM16.600 11.300v3.200H6.800v3h9.800v3.200l4.800-4.700z"/>',
  run: `<path ${ST} d="M10 4H4.500v16H10M9.500 12H20M15.500 7L20.500 12l-5 5"/>`,
  menu: `<path ${ST} d="M4 6.500h16M4 12h16M4 17.500h16"/>`,
  sound: `<path d="M3 9h4l5.500-5v16L7 15H3z"/><path ${ST} d="M16 8.500c1.800 2 1.800 5 0 7M18.800 5.800c3.200 3.500 3.200 9 0 12.400"/>`,
  mute: `<path d="M3 9h4l5.500-5v16L7 15H3z"/><path ${ST} d="M16 9.500l5 5M21 9.500l-5 5"/>`,
  check: `<path ${ST} d="M4.500 12.800l5 5L19.800 6.500"/>`,
  lock: '<path fill-rule="evenodd" d="M7 10V7.500a5 5 0 0 1 10 0V10h1.200a1.800 1.800 0 0 1 1.800 1.800v8.400a1.800 1.800 0 0 1-1.800 1.800H5.800A1.800 1.800 0 0 1 4 20.200v-8.400A1.800 1.800 0 0 1 5.800 10zm2.600 0h4.800V7.500a2.400 2.400 0 0 0-4.800 0z"/>',
  close: `<path ${ST} d="M6 6l12 12M18 6L6 18"/>`,
  people: '<circle cx="8.500" cy="7.500" r="4"/><path d="M1.500 20.500c0-4.800 3-7.500 7-7.500s7 2.700 7 7.500z"/><circle cx="17.200" cy="8.800" r="3"/><path d="M17.500 20.500h5c0-4-2-6.500-5.300-6.500-.9 0-1.700.2-2.400.5 1.800 1.400 2.700 3.500 2.700 6z"/>',
  crown: '<path d="M2.500 7l5 4.200L12 3.800l4.500 7.400 5-4.200-2 12h-15z"/>',
  scroll: '<path fill-rule="evenodd" d="M5 2.500h12.500A2.500 2.500 0 0 1 20 5v13.500a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13zM8 7v2.200h8V7zm0 4.300v2.200h8v-2.200zm0 4.300v2.200h5v-2.200z"/>',
  book: '<path d="M2.500 4.500C6 3.300 9 3.600 11 5.300v15c-2-1.700-5-2-8.500-.8zM21.500 4.500C18 3.300 15 3.600 13 5.300v15c2-1.700 5-2 8.500-.8z"/>',
  gear: '<path fill-rule="evenodd" d="M10 1.800h4l.6 3 2 .9 2.600-1.600 2.700 2.700-1.600 2.600.9 2 3 .6v4l-3 .6-.9 2 1.600 2.600-2.700 2.700-2.600-1.600-2 .9-.6 3h-4l-.6-3-2-.9-2.600 1.600-2.700-2.700 1.600-2.600-.9-2-3-.6v-4l3-.6.9-2-1.600-2.600 2.700-2.700 2.600 1.600 2-.9zM12 8.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z" transform="translate(1.200 1.100) scale(.9)"/>',
  spark: '<path d="M12 1.500l2.400 8.100 8.100 2.400-8.100 2.400L12 22.500l-2.400-8.100L1.500 12l8.100-2.400z"/>',
  farm: '<path fill-rule="evenodd" d="M12 2.200l9 5.300 1.200 4H20V21H4v-9.500H1.800l1.200-4zM9 13v8h6v-8z"/>',
  next: '<path d="M5 7h14l-7 10z"/>',
  helmet: '<path fill-rule="evenodd" d="M12 3.200c5.300 0 8.600 3.700 8.600 8.800v8.800h-5.800v-5.300l1.800-2.700h-3.400v5.400l-1.200 1.500-1.200-1.500v-5.400H7.400l1.800 2.700v5.300H3.400V12c0-5.100 3.300-8.800 8.600-8.800z"/><path d="M10.700 1h2.600v3.400h-2.600z"/>',
  wave: '<path d="M1.800 20.500c2.600-2 4-4.800 4.200-8C6.300 7 9.600 3 14.600 3c4.200 0 7.200 2.500 7.900 6.200-1.700-1.800-3.800-2.300-5.600-1.500-2 .9-2.600 3-1.700 4.900 1.200 2.600 4 4.600 7.300 5.400v2.500z"/>',
  sword: `<path ${ST} d="M19.500 4.500L9.500 14.500M6.500 11.500l6 6M8.500 15.500L4.500 19.500"/>`,
  feet: `<path ${ST} d="M4 7h9M3 12h7M4 17h9M14 7l5.500 5-5.500 5"/>`,
};
const TOAST_TINT = { paw: 'trust', heal: 'leafy' };
const icon = (n, c) => `<svg class="ic ${c || ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[n] || ICONS.star}</svg>`;

const ITEM_ART = {
  berry: '<circle cx="12" cy="14" r="7.500" fill="#e0322f"/><path d="M12 7c0-3 2-4.500 5-4.500C17 5.500 15 7 12 7z" fill="#5cbf5a"/><circle cx="9.300" cy="11.500" r="1.800" fill="#ffd9c9"/>',
  bigberry: '<circle cx="8.500" cy="15" r="6" fill="#1f57c9"/><circle cx="16" cy="13" r="6" fill="#3d8bff"/><path d="M12 8c-1-3 1-5.500 4.500-6-.3 3.500-1.500 5.500-4.500 6z" fill="#5cbf5a"/><circle cx="14" cy="11" r="1.600" fill="#d6e8ff"/>',
  honey: '<path d="M5 8h14l-1.200 12a2 2 0 0 1-2 1.800H8.200a2 2 0 0 1-2-1.800z" fill="#ffbf3c"/><path d="M4.500 4.500h15V8h-15z" fill="#b8763b"/><path d="M7.500 12h9v5h-9z" fill="#fff3cf"/>',
  bread: '<path d="M3 13c0-5 4-7.500 9-7.500s9 2.500 9 7.500c0 3-1.500 5.500-3.500 5.500h-11C4.500 18.500 3 16 3 13z" fill="#e2a052"/><path d="M8 8.500l1.500 4M12 8l1.500 4M16 8.500l1 3.500" stroke="#9c6327" stroke-width="1.700" stroke-linecap="round"/>',
  charm: '<path d="M6 3h12l4 6.500L12 22 2 9.500z" fill="#5b48e0"/><path d="M6 3l6 6.500L18 3M2 9.500h20M12 9.500V22" stroke="#b9c4ff" stroke-width="1.300" fill="none"/>',
  ironbark: '<path d="M12 2l8 3v6.500c0 5-3.300 8.500-8 10.500-4.700-2-8-5.500-8-10.500V5z" fill="#96a3ad"/><path d="M12 5v13.500M8 7.500v7M16 7.500v7" stroke="#5f6c76" stroke-width="1.700" stroke-linecap="round"/>',
  joycandy: '<circle cx="12" cy="12" r="6" fill="#ff8a1f"/><path d="M6.500 9L1.500 6.500v11L6.500 15zM17.500 9l5-2.500v11l-5-2.500z" fill="#2f7bff"/><path d="M9.500 8.500c3 1.500 3 5.500 5 7" stroke="#ffd84a" stroke-width="2" fill="none" stroke-linecap="round"/>',
  starseed: '<path d="M12 1.500l3 6.800 7.300.8-5.500 5 1.600 7.300L12 17.700l-6.400 3.700 1.600-7.300-5.500-5 7.300-.8z" fill="#7a4dff"/><circle cx="12" cy="12" r="2.800" fill="#dcd2ff"/>',
  heartroot: '<path d="M12 1.200l6.300 6.300L12 16 5.700 7.500z" fill="#35b7ff"/><path d="M12 1.200l2.300 6.300L12 16z" fill="#c4ecff"/><path d="M12 15v8M12 17.500L8 21.500M12 17.500l4 4" stroke="#a9713f" stroke-width="2" stroke-linecap="round" fill="none"/>',
};
const itemIcon = k => `<svg class="it" viewBox="0 0 24 24" aria-hidden="true">${ITEM_ART[k] || ''}</svg>`;
const CLASS_COLOR = { Sour: '#a8dc1e', Leaf: '#25803d', Water: '#1a6fd0', Rock: '#5f6c85', Spark: '#ffc32b', Ember: '#c9441c', Swift: '#0c7f95', Shadow: '#5b48c8', Spirit: '#0b7d74' };
const kindChip = cls => `<span class="kind${cls === 'Sour' || cls === 'Spark' ? ' light' : ''}" style="--c:${CLASS_COLOR[cls]}">${cls}</span>`;
const fruitTile = (f, cls) => `<span class="tile${FRUITS[f].light ? ' light' : ''} ${cls || ''}" style="--c:${FRUITS[f].color}">${icon(FRUITS[f].icon)}</span>`;
const face = (id, cls) => `<span class="face ${cls || ''}"><img src="${ART.url[id] || ''}" alt="" draggable="false"></span>`;
const nameOf = c => SPECIES[c.id].name + (c.fusion ? ' +' + c.fusion : '');
const hpBar = c => { const m = maxHpFor(c), p = clampN(c.hp / m, 0, 1); return `<span class="bar ${p > 0.5 ? '' : (p > 0.22 ? 'mid' : 'low')}"><b style="width:${(p * 100).toFixed(1)}%"></b></span>`; };
const rarityOf = c => (RARITY_LABEL[getEffectiveRarity(c)] || '').toLowerCase().replace(/^./, m => m.toUpperCase());

const UI = {
  open: null, deckH: 0,

  // ---------- size ----------
  view() {
    const a = $('#app'), W = a.clientWidth || 800, H = a.clientHeight || 600;
    const res = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(2.3e6 / (W * H)));
    return { W, H, w: W, h: H - this.deckH, res: Math.max(0.5, res) };
  },
  layout() {
    const a = $('#app'), W = a.clientWidth, H = a.clientHeight, b = document.body;
    const tall = H > W * 1.02;
    const slim = W < 560 || (W < 640 && H > W * 0.9);   // slim: phones. squat: small phones. mid and narrow: a small window, or a phone on its side
    b.classList.toggle('tall', tall); b.classList.toggle('slim', slim); b.classList.toggle('squat', slim && H < 620); b.classList.toggle('mid', !slim && W < 860); b.classList.toggle('narrow', !slim && W < 640); b.classList.toggle('short', H < 480);
    this.deckH = Pad.touch && tall && b.dataset.mode === 'world' ? Math.round(clampN(H * 0.27, 176, 250)) : 0;
    b.style.setProperty('--deck', this.deckH + 'px');
    if (typeof game !== 'undefined' && game && game.isBooted) {
      const v = this.view(), w = Math.round(W * v.res), h = Math.round(H * v.res);
      if (game.scale.width !== w || game.scale.height !== h) game.scale.resize(w, h);
      game.canvas.style.width = W + 'px'; game.canvas.style.height = H + 'px';
      const w1 = window.World && World.now, b1 = window.Battle && Battle.now;
      if (w1 && w1.hero && w1.sys.isActive()) { w1.fit(); w1.camera(1); }
      if (b1 && b1.sys.isActive()) b1.fit();
    }
  },
  mode(m) { document.body.dataset.mode = m; this.layout(); },

  // ---------- the closing circle between scenes ----------
  iris(kind, at, cb) {
    const c = $('#iris'), v = this.view(), W = v.W, H = v.H, job = this._iris = {};
    at = at || { x: W / 2, y: v.h / 2 };
    at = { x: clampN(at.x, 0, W), y: clampN(at.y, 0, H) };
    const R = Math.hypot(Math.max(at.x, W - at.x), Math.max(at.y, H - at.y)) + 14, D = REDUCED ? 140 : (kind === 'close' ? 380 : 480), t0 = performance.now();
    c.width = Math.ceil(W / 2); c.height = Math.ceil(H / 2); c.style.display = 'block';
    const g = c.getContext('2d');
    const draw = now => {
      if (this._iris !== job) return;
      const k = clampN((now - t0) / D, 0, 1), e = kind === 'close' ? 1 - k * k : 1 - (1 - k) * (1 - k), r = R * e;
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0a1224'; g.fillRect(0, 0, c.width, c.height);
      if (r > 1) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(at.x / 2, at.y / 2, r / 2, 0, 7); g.fill(); }
      if (k < 1) return requestAnimationFrame(draw);
      if (kind === 'open') { c.style.display = 'none'; this.loading(''); }
      if (cb) cb();
    };
    draw(t0);
  },
  loading(t) { const l = $('#loading'); l.textContent = t; l.hidden = !t; },

  // ---------- little messages ----------
  toast(text, kind, id, ms) {
    const box = $('#toasts'), t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = (id && ART.url[id] ? face(id) : (kind === 'item' ? itemIcon(id) : icon(kind || 'star', TOAST_TINT[kind] || 'gold'))) + `<span>${esc(text)}</span>`;
    box.appendChild(t); while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('bye'); setTimeout(() => t.remove(), 260); }, ms || 3400);
  },
  banner(title, sub, ms, room) {
    const b = $('#banner'); b.classList.toggle('room', !!room); b.innerHTML = `<b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`;
    b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
    clearTimeout(this._b); this._b = setTimeout(() => { b.hidden = true; }, ms || 3400);
  },

  // ---------- on-screen signs ----------
  prompt(verb, label) {
    const p = $('#prompt'), a = $('#btnA');
    p.hidden = !verb; if (verb) p.innerHTML = `<kbd>SPACE</kbd> ${esc(label || verb)}`;
    a.querySelector('span').textContent = verb || 'POUNCE'; a.classList.toggle('talk', !!verb);
  },
  goal(g) {
    const key = g.text + '|' + g.n + '|' + (g.sub || ''); if (key === this._goal) return;
    const fresh = this._goalText !== g.text; this._goal = key; this._goalText = g.text;
    const e = $('#goal');
    e.innerHTML = icon(g.all ? 'crown' : 'star', 'gold') + `<span>${esc(g.text)}${g.need ? ` <b class="num">${g.n}/${g.need}</b>` : ''}</span>`;
    if (fresh) { e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); }
  },
  crew() {
    $('#crew').innerHTML = G.team.map((c, i) => `<button class="chip ${c.hp <= 0 ? 'out' : ''}" data-act="team" tabindex="-1" aria-label="${esc(nameOf(c))}, level ${c.lvl}, ${c.hp} of ${maxHpFor(c)} health">${face(c.id)}${hpBar(c)}</button>`).join('');
  },
  bag() { const n = G.inv.berry || 0; const e = $('#berries'); e.innerHTML = itemIcon('berry') + `<b>${n}</b>`; },
  hud() { this.crew(); this.bag(); },
  place(M, src) {
    const box = $('#mapbox'), c = $('#map'); this._map = null;
    box.hidden = !src || !!M.small; this.bag(); if (!src || M.small) return;
    const k = 200 / Math.max(src.width, src.height); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height);
    const s = 1 / Math.max(M.w, M.h); this._map = { w: M.w * s, h: M.h * s }; box.style.setProperty('--mw', this._map.w); box.style.setProperty('--mh', this._map.h);
  },
  mapDot(x, y) { if (!this._map) return; const d = $('#me'); d.style.left = (x * 100).toFixed(1) + '%'; d.style.top = (y * 100).toFixed(1) + '%'; },
  mapGoal(x, y) { const d = $('#go'); d.hidden = x == null || x === false || !this._map; if (!d.hidden) { d.style.left = (x * 100).toFixed(1) + '%'; d.style.top = (y * 100).toFixed(1) + '%'; } },

  // ---------- talking ----------
  who(id) { return !id ? '' : (HEROES[id] ? HEROES[id].name : (SPECIES[id] ? SPECIES[id].name : (FOLK[id] ? FOLK[id].name : ''))); },
  talk(lines, then) {
    const box = $('#talk'); let i = 0, n = 0, timer = null, full = '';
    this.open = 'talk'; Pad.clear(); box.hidden = false; $('#prompt').hidden = true; $('#banner').hidden = true;
    const txt = () => $('#talk .txt');
    const show = () => {
      const [id, text] = lines[i], art = id ? ART.url[FOLK[id] ? 'npc-' + id : id] : null; full = text; n = 0;
      box.className = art ? 'has' : 'none';
      box.innerHTML = `<div class="sheetlet">${art ? `<div class="pic"><img src="${art}" alt=""></div>` : ''}<div class="words">${id ? `<b class="nm">${esc(this.who(id))}</b>` : ''}<p class="txt" aria-live="polite"></p><i class="nx">${icon('next')}</i></div></div>`;
      const p = id ? 0.75 + (id.length * 7 % 10) / 12 : 0.6;
      clearInterval(timer); timer = setInterval(() => { n += 1; txt().textContent = full.slice(0, n); if (n % 3 === 1 && /\w/.test(full[n - 1] || '')) Snd.blip(p); if (n >= full.length) { clearInterval(timer); timer = null; box.classList.add('full'); } }, 21);
    };
    const step = act => {
      if (act !== 'ok' && act !== 'back') return;
      if (timer) { clearInterval(timer); timer = null; txt().textContent = full; box.classList.add('full'); return; }
      Snd.move(); i++; if (i < lines.length) return show();
      off(); box.hidden = true; box.onclick = null; this.open = null; if (then) then();
    };
    const off = Pad.push(step); box.onclick = () => step('ok'); show();
  },
  ask(id, text, choices) {
    const box = $('#talk'); this.open = 'talk'; Pad.clear(); box.hidden = false; box.className = 'has full'; box.onclick = null;
    box.innerHTML = `<div class="sheetlet">${ART.url[id] ? `<div class="pic"><img src="${ART.url[id]}" alt=""></div>` : ''}<div class="words"><p class="txt">${esc(text)}</p><div class="pickrow">${choices.map((c, i) => `<button class="btn ${i ? 'pale' : ''}" data-i="${i}">${esc(c[0])}</button>`).join('')}</div></div></div>`;
    const end = i => { off(); box.hidden = true; box.onclick = null; this.open = null; Snd.select(); choices[i][1](); };
    const off = Pad.push(this.focusKeys(box, () => end(choices.length - 1)));
    box.querySelectorAll('button').forEach(b => { b.onclick = e => { e.stopPropagation(); end(+b.dataset.i); }; }); this.focusFirst(box);
  },

  // ---------- moving between buttons with the arrow keys ----------
  // inside a locked frame a page may not grab the keyboard before the first press
  mayFocus() { return window.top === window || !navigator.userActivation || navigator.userActivation.hasBeenActive; },
  focusFirst(root, sel) { if (!this.mayFocus()) return; const b = (sel && $(sel, root)) || root.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); },
  focusKeys(root, back) {
    return (act, x) => {
      if (act === 'mute') return UI.toggleSound();
      if (act === 'back') { Snd.move(); return back(); }
      const cur = root.contains(document.activeElement) ? document.activeElement : null;
      if (act === 'ok') { if (cur && cur.click) cur.click(); else this.focusFirst(root); return; }
      if (!['up', 'down', 'left', 'right'].includes(act)) return;
      const list = [...root.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent);
      if (!cur) return this.focusFirst(root);
      const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bs = 1e9;
      for (const b of list) {
        if (b === cur) continue; const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy;
        const along = act === 'up' ? r.top - q.bottom : act === 'down' ? q.top - r.bottom : act === 'left' ? r.left - q.right : q.left - r.right;
        if (along < -Math.min(r.height, q.height, r.width, q.width) * 0.6) continue;
        const ahead = act === 'up' ? -dy : act === 'down' ? dy : act === 'left' ? -dx : dx; if (ahead < 4) continue;
        const side = act === 'up' || act === 'down' ? Math.max(0, Math.max(q.left - r.right, r.left - q.right)) + Math.abs(dx) * 0.25 : Math.max(0, Math.max(q.top - r.bottom, r.top - q.bottom)) + Math.abs(dy) * 0.25;
        const s = Math.max(0, along) + side * 3; if (s < bs) { bs = s; best = b; }
      }
      if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); Snd.move(); }
    };
  },

  // ---------- quests ----------
  card(html, then) {   // a big "ta-da!" card
    const c = $('#card'); this.open = 'card'; Pad.clear(); c.hidden = false; c.innerHTML = `<div class="tada">${html}<button class="btn">OK!</button></div>`;
    const born = performance.now();
    const end = () => { if (performance.now() - born < 450) return; off(); c.hidden = true; this.open = null; Snd.select(); if (then) then(); if (this._cards && this._cards.length) { const q = this._cards.shift(); this.card(q[0], q[1]); } };
    const off = Pad.push(a => { if (a === 'ok' || a === 'back') end(); }); c.onclick = end; this.focusFirst(c);
  },
  showCard(html, then) { if (this.open === 'card') (this._cards = this._cards || []).push([html, then]); else this.card(html, then); },
  questNew(id) { const q = QUESTS[id]; Snd.item(); this.showCard(`<small>New quest</small><h2>${esc(q.name)}</h2><p>${esc(q.desc)}</p><p class="prize">${q.reward.hero ? face(q.reward.hero) : icon('star', 'gold')}<span>Prize: ${esc(q.rewardText.replace(/\+/g, ''))}</span></p>`); },
  questDone(id) {
    const q = QUESTS[id], h = q.reward.hero;
    this.showCard(`<small>Quest complete!</small>${h ? `<img class="big" src="assets/cut/${h}.webp" alt="">` : icon('crown', 'gold huge')}<h2>${h ? esc(HEROES[h].name) + ' joins you!' : esc(q.name)}</h2><p>${h ? 'You can play as ' + esc(HEROES[h].name) + ' now! Open the menu and tap Heroes.' : 'You got: ' + esc(q.rewardText.replace(/\+/g, ''))}</p>`);
    this.hud();
  },

  // you made friends with a Blur: here is the power it carries
  powerNew(f, then) {
    const F = FRUITS[f], who = F.blur ? SPECIES[F.blur].name : ''; Snd.power();
    this.showCard(`<small>New Spirit power!</small>${fruitTile(f, 'huge')}<h2>${F.name}</h2><p>${who ? esc(who) + ' carries it. ' : ''}${esc(F.tip)}</p><p class="prize">${icon('book', 'gold')}<span>${esc(F.lesson)}<br><i>${F.where}</i></span></p>`, then);
  },
  // you beat a giant! Here is what it was guarding
  armorNew(a, then) {
    const A = ARMOR[a]; Snd.power();
    this.showCard(`<small>The giant's treasure!</small><span class="tile huge${A.light ? ' light' : ''}" style="--c:${A.color}">${icon(A.icon)}</span><h2>${A.name}</h2><p>${esc(A.does)}. From now on it always works!</p><p class="prize">${icon('book', 'gold')}<span>${esc(A.lesson)}<br><i>${A.where}</i></span></p>`, then);
  },
  // ten lights: how many times would you win in ten tries?
  odds(three, lvl) {
    const n = Math.round(giantOdds(three, lvl) * 10), full = three.length === Math.min(3, G.team.filter(x => x.hp > 0).length);
    return `<div class="odds o${n <= 1 ? 0 : (n <= 3 ? 1 : (n <= 6 ? 2 : 3))}"><b>Your chances</b><span class="pips" aria-hidden="true">${[...Array(10)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><small>${n < 1 ? 'Not even 1 win in 10 tries' : 'About ' + n + ' win' + (n > 1 ? 's' : '') + ' in 10 tries'}. ${!full ? 'Pick more friends!' : (n >= 9 ? 'You are READY!' : 'Every level you grow makes it better!')}</small></div>`;
  },
  // only three of you fit in with a giant: pick your MIGHTY THREE. The first one you tap starts the fight
  mighty(w, go, no) {
    const c = $('#card'), g = SPECIES[w.id].giant, cls = SPECIES[w.id].cls, T = G.team, up = T.filter(x => x.hp > 0), max = Math.min(3, up.length), again = G.flags['beat-' + w.id];
    let three = (this._three || []).filter(x => up.includes(x)); up.slice().sort((p, q) => q.lvl - p.lvl).forEach(x => { if (three.length < max && !three.includes(x)) three.push(x); });
    this.open = 'card'; Pad.clear(); c.hidden = false; c.onclick = null;
    const draw = keep => {
      c.innerHTML = `<div class="tada mighty"><header>${face(w.id)}<div><h2>${esc(w.name)}</h2><p><span class="lv">Lv ${w.lvl}</span>${kindChip(cls)}<span class="pz">${again ? 'Prize: honey' : icon('lock', 'gold') + ' Guards a treasure'}</span></p></div></header><h3>Pick your MIGHTY THREE <small>King David had three, too! (2 Samuel 23:8)</small></h3><div class="three">${T.map((x, i) => { const n = three.indexOf(x); return `<button class="pal3 ${n >= 0 ? 'on' : ''}" data-n="${i}" aria-pressed="${n >= 0}" ${x.hp > 0 ? '' : 'disabled'}>${face(x.id)}<span><b>${esc(nameOf(x))} <span class="lv">Lv ${x.lvl}</span></b><small>${x.hp <= 0 ? 'Worn out' : (matchWords(x, w).map((q, i) => `<em class="${q[0]}">${i ? q[1].toLowerCase() : q[1]}</em>`).join(', ') || 'Even match')}${x.hp <= 0 ? '' : ringSign(ringFor(w.lvl - x.lvl).step)}</small>${hpBar(x)}</span>${n >= 0 ? `<i>${n + 1}</i>` : ''}</button>`; }).join('')}</div>${this.odds(three, w.lvl)}${three.some(x => x.hp < maxHpFor(x) * 0.8) ? `<p class="hurt">${icon('heal')}<span>Somebody is hurt! Step up to the HEALING SPRING first. Or eat a snack.</span></p>` : ''}<ul class="rules"><li>${icon('people')}<span>Only three friends fit in</span></li><li>${icon('bag')}<span>Your BAG works 3 times</span></li><li>${icon('flame')}<span>Each Spirit power works 1 time</span></li></ul><div class="pickrow"><button class="btn" data-go="1" ${three.length ? '' : 'disabled'}>FIGHT!</button><button class="btn pale" data-go="0">Not yet</button></div></div>`;
      c.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { const x = T[+b.dataset.n], i = three.indexOf(x); if (i >= 0) three.splice(i, 1); else { if (three.length >= 3) three.shift(); three.push(x); } Snd.select(); draw(b.dataset.n); }; });
      c.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => end(b.dataset.go === '1'); });
      const k = keep != null && $(`[data-n="${keep}"]`, c); if (k) { if (this.mayFocus()) k.focus({ preventScroll: true }); } else this.focusFirst(c, '[data-go="1"]');
    }, end = yes => { off(); c.hidden = true; c.innerHTML = ''; this.open = null; Snd.select(); if (yes) { this._three = three.slice(); go(three.slice()); } else no(); };
    const keys = this.focusKeys(c, () => end(false)), off = Pad.push((a, x) => { if (a === 'num') { const b = $(`[data-n="${x.n - 1}"]`, c); if (b && !b.disabled) b.click(); return; } keys(a, x); }); draw();
  },
  theEnd() {
    this.showCard(`<small>You did it!</small><h2>You are BLURBOUND!</h2><div class="allblurs">${BLURS.map(id => `<img src="assets/cut/${id}-s.webp" alt="${esc(SPECIES[id].name)}">`).join('')}</div><p>Every single Blur is your friend now!</p><div class="nine">${FRUIT_ORDER.map(f => fruitTile(f)).join('')}</div><p>And you carry all nine Fruits of the Spirit!</p><p class="prize">${icon('crown', 'gold')}<span>A game by Graham. Thank you for playing!</span></p><p class="psst">Psst... something BIG still sleeps in the Buried Temple.</p>`);
  },

  // ---------- the menu ----------
  TABS: [['team', 'Team', 'people'], ['heroes', 'Heroes', 'crown'], ['bag', 'Bag', 'bag'], ['quests', 'Quests', 'scroll'], ['book', 'Blurs', 'book'], ['spirit', 'Spirit', 'flame'], ['more', 'More', 'gear']],
  menu(tab) {
    if (this.open && this.open !== 'menu') return;
    const s = $('#sheet'), fresh = this.open !== 'menu'; this.tab = tab || this.tab || 'team'; this.sel = null; this.note = '';
    if (fresh) { this.open = 'menu'; Pad.clear(); Snd.open(); s.hidden = false; this._team = G.team.map(c => c.id + c.hp).join(); this._off = Pad.push((a, x) => { const hot = { bag: 'bag', team: 'team', heroes: 'heroes', quests: 'quests', book: 'book', spirit: 'spirit' }[a]; if (hot) return hot === this.tab ? this.close() : this.menu(hot); if (a === 'menu') return this.close(); this._keys(a, x); }); }
    this._keys = this.focusKeys(s, () => { if (this.sel != null && (this.tab === 'bag' || this.tab === 'book')) { this.sel = null; this.draw(); this.focusFirst($('#sheet .page')); } else this.close(); });
    this.draw(); if (fresh) this.focusFirst(s, '.tab[aria-selected=true]');
  },
  close() {
    const s = $('#sheet'); if (s.hidden) return; s.hidden = true; s.innerHTML = ''; this.open = null; if (this._off) this._off(); this._off = null; Snd.move(); saveGame(); this.hud();
    const w = World.now; if (w && w.hero && w.sys.isActive() && this._team !== G.team.map(c => c.id + c.hp).join()) w.crewChanged();
    if (w) w.goalT = 0;
  },
  draw() {
    const s = $('#sheet'), keep = document.activeElement && s.contains(document.activeElement) ? document.activeElement.dataset.f : null, top = $('.page', s) ? $('.page', s).scrollTop : 0, same = s.dataset.tab === this.tab; s.dataset.tab = this.tab;
    s.innerHTML = `<div class="paper"><nav role="tablist">${this.TABS.map(t => `<button class="tab" role="tab" data-f="t-${t[0]}" data-tab="${t[0]}" aria-selected="${t[0] === this.tab}">${icon(t[2])}<span>${t[1]}</span></button>`).join('')}<button class="x" data-f="x" aria-label="Close the menu">${icon('close')}</button></nav><div class="page">${this['tab_' + this.tab]()}</div></div>`;
    s.querySelectorAll('.tab').forEach(b => { b.onclick = () => { this.tab = b.dataset.tab; this.sel = null; this.note = ''; Snd.select(); this.draw(); }; });
    $('.x', s).onclick = () => this.close();
    s.querySelectorAll('[data-do]').forEach(b => { b.onclick = () => this.act(b.dataset.do, b.dataset.v); });
    if (same) $('.page', s).scrollTop = top;
    if (keep) { const b = s.querySelector(`[data-f="${keep}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); else this.focusFirst($('.page', s)); }
  },
  act(what, v) {
    Snd.select();
    if (what === 'pick') this.sel = this.sel === v ? null : v;
    else if (what === 'lead') { const c = G.team.splice(+v, 1)[0]; G.team.unshift(c); this.sel = '0'; this.note = nameOf(c) + ' walks in front now!'; saveGame(); }
    else if (what === 'use') { this.note = useItem(this.sel, G.team[+v]); if (!(G.inv[this.sel] > 0)) this.sel = null; }
    else if (what === 'hero') { if (G.hero !== v) { G.hero = v; saveGame(); const w = World.now; if (w && w.hero) w.heroChanged(); } }
    else if (what === 'sound') this.toggleSound(true);
    else if (what === 'music') { Snd.tunes = !Snd.tunes; Snd.mix(); this.keepPrefs(); }
    else if (what === 'easy') { PREF.easy = !PREF.easy; this.keepPrefs(); }
    else if (what === 'home') { const w = World.now; if (w && w.sys.isActive()) G.at = placeAt(w.mapId, w.hero.x, w.hero.y); this.close(); const ok = Promise.race([Keep.flush(G.slot), new Promise(r => setTimeout(r, 6000))]); return this.goTitle(() => ok.then(yes => { if (this.open === 'title') this.toast(yes ? 'Saved to your Claude account! You can close the game now.' : { pocket: 'Saved on this device!', nowhere: 'Careful! This window forgets your game when you close it.' }[Keep.where] || 'Saved on this device. Your Claude account did not answer yet.', yes || Keep.where === 'pocket' ? 'check' : 'close', null, 5000); })); }
    this.draw();
  },
  toggleSound(quiet) { Snd.on = !Snd.on; Snd.wake(); Snd.mix(); this.keepPrefs(); this.speaker(); if (!quiet) this.toast(Snd.on ? 'Sound on' : 'Sound off', Snd.on ? 'sound' : 'mute', null, 1400); else Snd.select(); },
  speaker() { const b = $('#spk'); b.innerHTML = icon(Snd.on ? 'sound' : 'mute'); b.setAttribute('aria-label', Snd.on ? 'Turn sound off' : 'Turn sound on'); },
  keepPrefs() { const p = JSON.stringify({ on: Snd.on, tunes: Snd.tunes, easy: PREF.easy }); STORE.set('blurbound-prefs', p); Keep.prefs(p); },

  // ----- pages -----
  critter(c, i, on, extra) {
    const s = SPECIES[c.id], st = statBlock(c), m = maxHpFor(c);
    return `<div class="card ${on ? 'on' : ''} ${c.hp <= 0 ? 'out' : ''}"><button class="row" data-do="pick" data-v="${i}" data-f="c-${i}" aria-expanded="${!!on}">${face(c.id)}<span class="who"><b>${esc(nameOf(c))}</b><span class="lv">Lv ${c.lvl}</span>${kindChip(s.cls)}</span><span class="hp">${hpBar(c)}<small>${c.hp <= 0 ? 'Worn out' : c.hp + '/' + m}</small></span></button>${on ? `<div class="more"><p class="stats"><span>${icon('sword')} Hits <b>${st.atk}</b></span><span>${icon('shield')} Tough <b>${st.def}</b></span><span>${icon('feet')} Fast <b>${st.spd}</b></span><span class="xp">Next level <span class="bar xpb"><b style="width:${clampN(c.xp / xpNeeded(c.lvl) * 100, 0, 100).toFixed(0)}%"></b></span></span></p><ul class="moves">${s.skills.map(k => `<li><b>${esc(SKILLS[k].name)}</b>${costOf(k)}<span>${esc(SKILLS[k].tip)}</span></li>`).join('')}</ul>${extra || ''}</div>` : ''}</div>`;
  },
  tab_team() {
    if (!G.team.length) return `<p class="empty">Nobody yet. Someone is waiting by the altar...</p>`;
    return `<h2>Your team <small>${G.team.length} of ${TEAM_MAX}</small></h2>${this.say()}<p class="tip teamlv">${icon('people', 'gold')}<span>TEAM LEVEL <b>${teamLevel()}</b> <small>Your 3 strongest friends, shared out evenly. Giant doors look at this number!</small></span></p><div class="cards">${G.team.map((c, i) => this.critter(c, i, this.sel === String(i), i ? `<button class="btn" data-do="lead" data-v="${i}" data-f="l-${i}">Put in front</button>` : `<p class="tip">${icon('crown', 'gold')} Walks in front and fights first.</p>`)).join('')}</div>`;
  },
  tab_bag() {
    const list = Object.keys(ITEMS).filter(id => (G.inv[id] || 0) > 0), it = this.sel && G.inv[this.sel] > 0 ? ITEMS[this.sel] : null;
    if (!list.length) return `${this.say()}<p class="empty">Your bag is empty. Run through the berry bushes!</p>`;
    return `<h2>Your bag</h2>${this.say()}<div class="items">${list.map(id => `<button class="item" data-do="pick" data-v="${id}" data-f="i-${id}" aria-pressed="${this.sel === id}">${itemIcon(id)}<span><b>${esc(ITEMS[id].name)}</b><small>${esc(ITEMS[id].tip)}</small></span><i>x${G.inv[id]}</i></button>`).join('')}</div>${it ? (it.fx === 'ascend' ? `<p class="give">Keep this safe! Tiller at the farm uses it to make a creature shine.</p>` : `<p class="give">Who gets the ${esc(it.name)}?</p><div class="feed">${G.team.map((c, i) => `<button data-do="use" data-v="${i}" data-f="u-${i}">${face(c.id)}<b>${esc(nameOf(c))}</b>${hpBar(c)}<small>${c.hp}/${maxHpFor(c)}</small></button>`).join('')}</div>`) : `<p class="give">Tap a snack, then tap a friend to feed.</p>`}`;
  },
  tab_heroes() {
    G.heroes.forEach(h => Walks.want(h));      // have their 3D walks ready before you pick one
    const how = { foxpool: 'Help Elder Rowan pick berries', roo: 'Face the Master of Purple for Sister Lily', joey: 'Pass Nomad Kai\'s desert trials' };
    return `<h2>Who do you want to be?</h2><div class="heroes">${Object.keys(HEROES).map(id => { const h = HEROES[id], ok = G.heroes.includes(id), on = G.hero === id, a = ASSISTS[h.assist]; return `<button class="hero ${on ? 'on' : ''} ${ok ? '' : 'locked'}" ${ok ? '' : 'disabled'} data-do="hero" data-v="${id}" data-f="h-${id}" aria-pressed="${on}"><span class="pose"><img src="assets/cut/${id}.webp" alt=""></span><b>${ok ? esc(h.name) : '???'}</b>${ok ? `<small>${esc(h.passive[0].toUpperCase() + h.passive.slice(1))}.</small><small><em>${esc(a.name)}:</em> ${esc(a.tip)}.</small>` : `<small>${icon('lock')} ${esc(how[id] || '')}</small>`}${on ? '<i class="you">YOU</i>' : ''}</button>`; }).join('')}</div>`;
  },
  tab_quests() {
    const g = Goals.now();
    return `<h2>Quests</h2><p class="tip">${icon('star', 'gold')} Next: <b>${esc(g.text)}</b></p><div class="quests">${Object.keys(QUESTS).map(id => { const q = QUESTS[id], st = G.quests[id]; if (!st) return `<div class="quest off"><b>???</b><small>${esc({ berryrun: 'Someone in the village needs help.', farmpests: 'Someone at the farm needs help.', lightbelow: 'Someone in the church needs help.', desertheat: 'Someone in the desert is waiting.' }[id])}</small></div>`; const n = questProgress(id); return `<div class="quest ${st.done ? 'done' : ''}"><b>${esc(q.name)}</b><small>${esc(q.desc)}</small>${st.done ? `<i>${icon('check')} Done!</i>` : `<span class="bar xpb"><b style="width:${n / q.need * 100}%"></b></span><i>${n}/${q.need}</i>`}</div>`; }).join('')}</div>`;
  },
  tab_book() {
    const have = BLURS.filter(b => G.befriended[b]).length;
    if (this.sel && SPECIES[this.sel]) {
      const id = this.sel, s = SPECIES[id], got = !!G.befriended[id], scan = { kichu: 'kichu.jpg' }[id] || id + '.jpeg';
      return `<button class="back" data-do="pick" data-v="${id}" data-f="back">${icon('back')} Back to all Blurs</button><div class="blurpage"><figure><img src="assets/cut/${id}.webp" alt=""></figure><div><h2>${esc(s.name)}</h2><p>${kindChip(s.cls)} <span class="lv">${got ? 'Your friend!' : 'Still wild'}</span></p><p>${esc(s.desc)}</p>${got ? '' : `<p class="tip">${icon('star', 'gold')} ${esc(BLUR_HINT[id])}</p>`}${fruitOf(id) ? `<p class="carries">${fruitTile(fruitOf(id))}<span>${got ? 'Gives you the Spirit power' : 'Carries the Spirit power'} <b>${FRUITS[fruitOf(id)].name}</b>: ${esc(FRUITS[fruitOf(id)].does.replace(/^./, m => m.toLowerCase()))}.</span></p>` : ''}<p>Strong against: ${(TYPE_BEATS[s.cls] || []).map(kindChip).join(' ')}</p><p>Watch out for: ${weakAgainst(s.cls).map(kindChip).join(' ')}</p></div>${HAS_SCANS ? `<details><summary>See the real drawing</summary><img class="scan" loading="lazy" src="assets/${scan}" alt="The original drawing of ${esc(s.name)}"></details>` : ''}</div>`;
    }
    const others = Object.keys(SPECIES).filter(id => !SPECIES[id].blur && !SPECIES[id].giant), w = World.now; if (w) GIANTS.forEach(id => { if (G.seen[id]) giantArt(w, id); });
    return `<h2>Blur Book <small>${have} of ${BLURS.length} friends</small></h2><div class="blurs">${BLURS.map(id => { const seen = G.seen[id] || G.befriended[id], got = G.befriended[id]; return `<button class="blur ${got ? 'got' : (seen ? 'seen' : 'dark')}" data-do="pick" data-v="${id}" data-f="b-${id}" ${seen ? '' : 'disabled'}><span><img src="${ART.url[id]}" alt=""></span><b>${seen ? esc(SPECIES[id].name) : '???'}</b>${seen ? `<i>${kindChip(SPECIES[id].cls)}</i>` : ''}${got ? icon('paw', 'trust') : ''}${seen ? '' : `<small>${esc(BLUR_HINT[id])}</small>`}</button>`; }).join('')}</div><h3>Giants <small>${GIANTS.filter(id => G.flags['beat-' + id]).length} of ${GIANTS.length} beaten</small></h3><div class="giants">${GIANTS.map(id => { const s = SPECIES[id], met = G.seen[id], won = G.flags['beat-' + id]; return `<div class="${met ? (won ? 'got' : '') : 'dark'}"><span class="pic">${met ? `<img src="${ART.url[id]}" alt="">` : icon('lock')}</span><div><b>${met ? s.name : '???'}</b>${met ? `<i>${kindChip(s.cls)} <span class="lv">Lv ${s.giant.lvl}</span></i><p>${esc(s.desc)}</p><small>${s.where}${won ? ' · <em>You beat him!</em>' : ''}</small>` : `<p>Something big sleeps behind the door ${GIANT_DOOR[id]}.</p><small>Opens at level ${s.giant.door}</small>`}</div></div>`; }).join('')}</div><h3>Critters you have met</h3><div class="mini">${others.map(id => G.seen[id] ? `<span title="${esc(SPECIES[id].name)}">${face(id)}<small>${esc(SPECIES[id].name)}</small></span>` : `<span class="unk">${face(id)}<small>???</small></span>`).join('')}</div>`;
  },
  tab_spirit() {
    const mine = myFruits();
    return `<h2>Spirit powers <small>${mine.length} of ${FRUIT_ORDER.length}</small></h2><p class="lead">Good timing in battle fills your SPIRIT <span class="cells">${'<i></i>'.repeat(SPIRIT_FULL).replace(/<i>/g, (() => { let n = 0; return () => n++ < G.spirit ? '<i class="on">' : '<i>'; })())}</span> When it is full, use one of these!</p><div class="powers">${FRUIT_ORDER.map(f => { const F = FRUITS[f], has = hasFruit(f); return `<div class="power ${has ? '' : 'locked'}">${fruitTile(f)}<div><b>${F.name}</b><p>${esc(F.tip)}</p>${has ? `<q>${esc(F.lesson)} <small>${F.where}</small></q>` : `<small class="need">${icon('lock')} ${G.seen[F.blur] ? 'Befriend ' + esc(SPECIES[F.blur].name) + ' to get it' : 'A rare Blur carries this one'}</small>`}</div>${F.blur && (has || G.seen[F.blur]) ? face(F.blur) : ''}</div>`; }).join('')}</div><p class="verse">These are the nine Fruits of the Spirit. Look them up together: Galatians 5:22-23.</p>${this.armory()}`;
  },
  // the armor that the giants guard
  armory() {
    const mine = myArmor(), all = Object.keys(ARMOR);
    return `<h2 class="next">The armor of God <small>${mine.length} of ${all.length}</small></h2><p class="lead">Three giants sleep behind three big doors. You never HAVE to fight them. But look what they guard! Same level as the giant? You win about 3 times out of 10. Every level you grow makes it better.</p><div class="powers">${all.map(a => { const A = ARMOR[a], has = hasArmor(a), g = SPECIES[A.from].giant, met = G.seen[A.from] || G.flags['tell-' + A.from]; return `<div class="power ${has ? '' : 'locked'}"><span class="tile${A.light ? ' light' : ''}" style="--c:${A.color}">${icon(has || met ? A.icon : 'lock')}</span><div><b>${has || met ? A.name : '???'}</b>${has ? `<p>${esc(A.does)}. Always on!</p><q>${esc(A.lesson)} <small>${A.where}</small></q>` : `${met ? `<p>${esc(A.does)}.</p>` : ''}<small class="need">${icon('lock')} ${G.seen[A.from] ? SPECIES[A.from].name + ' guards it' : 'Behind the big door ' + GIANT_DOOR[A.from]} (TEAM LEVEL ${g.door})</small>`}</div></div>`; }).join('')}</div><p class="verse">Paul wrote about SIX pieces of armor. Can you find the other three? Ephesians 6:10-18.</p>`;
  },
  // every kind of creature has its own ring trick. The ones you have met are in this list
  ringTricks() {
    const all = Object.keys(TRICKS), met = all.filter(k => G.flags['ring-' + k]);
    return `<h3>Ring tricks <small>${met.length} of ${all.length}</small></h3>${met.length ? `<ul class="tricks">${met.map(k => `<li>${TRICKS[k].cls ? kindChip(TRICKS[k].cls) : '<span class="kind" style="--c:#53607a">Sneaky</span>'}<span>${TRICKS[k].tip}</span></li>`).join('')}</ul>` : ''}${met.length < all.length ? `<p class="tip">${icon('ring', 'gold')}<span>${met.length ? 'There are more out there. Every kind of creature has its own trick!' : 'A ring with knobs on it plays a trick! Every kind of creature has its own. Meet them all.'}</span></p>` : ''}`;
  },
  tab_more() {
    const sw = (on, t, d, k) => `<button class="switch" role="switch" aria-checked="${!!on}" data-do="${k}" data-f="s-${k}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
    return `<h2>Settings</h2>${sw(Snd.on, 'Sound', Pad.touch ? 'Everything you hear.' : 'Everything you hear. The M key does this too.', 'sound')}${sw(Snd.tunes, 'Music', 'The tunes in the background.', 'music')}${sw(PREF.easy, 'Easy timing', 'The rings are slow and wide, and they play no tricks.', 'easy')}<button class="btn wide" data-do="home" data-f="home">Save and go to the title page</button><p class="tip saves">${icon(Keep.where === 'nowhere' ? 'close' : 'check', Keep.where === 'nowhere' ? 'coral' : 'green')}<span>${{ safe: 'The game also saves by itself all the time, in your Claude account.', sending: 'The game also saves by itself all the time, in your Claude account.', nowhere: 'This window forgets your game when you close it. Open the game in a web browser to keep it.' }[Keep.where] || 'The game also saves by itself all the time, on this device.'}</span></p><h3>How to play</h3><ul class="how"><li><b>Move:</b> ${Pad.touch ? 'push the round pad with your thumb' : 'arrow keys or W A S D'}. Keep going and you start to run.</li><li><b>Pounce:</b> ${Pad.touch ? 'the big yellow button' : 'SPACE'}. Land on a creature to surprise it!</li><li><b>In a battle:</b> look at the bubble over its head. It shows what is coming next.</li><li><b>Rings:</b> press when the moving ring meets the white one. Works for hitting AND for blocking.</li><li><b>Levels matter:</b> is your friend a HIGHER level than the other one? Then the rings are slow and wide. LOWER? Then they are fast, thin and full of tricks! Train, or swap in a bigger friend.</li><li><b>Spirit:</b> good timing fills it up. When it is full, tap SPIRIT and pick a super power! Every Blur you befriend gives you a new one.</li><li><b>Paws:</b> fill them with BEFRIEND and snacks, and it joins your team.</li></ul>${this.ringTricks()}`;
  },
  say() { return this.note ? `<p class="note" role="status">${esc(this.note)}</p>` : ''; },

  // ---------- Tiller's ranch ----------
  farm() {
    if (this.open) return; const s = $('#sheet'); this.open = 'farm'; Pad.clear(); Snd.open(); s.hidden = false; this.sel = null; this._team = G.team.map(c => c.id + c.hp).join();
    this.note = farmVisit(); this._keys = this.focusKeys(s, () => this.close());
    this._off = Pad.push((a, x) => (a === 'farm' || a === 'menu') ? this.close() : this._keys(a, x)); this.drawFarm(); this.focusFirst($('.page', s));
  },
  drawFarm() {
    const s = $('#sheet'), keep = s.contains(document.activeElement) ? document.activeElement.dataset.f : null, B = G.farmBoarded || [], b = G.inv.berry || 0, top = $('.page', s) ? $('.page', s).scrollTop : 0;
    const all = [...G.team.map((c, i) => ['t' + i, c]), ...B.map((c, i) => ['f' + i, c])], cur = all.find(a => a[0] === this.sel);
    const acts = (k, c) => {
      const home = k[0] === 'f', twins = [...G.team, ...B].filter(o => o.id === c.id).length, cat = (G.inv.starseed || 0) + (G.inv.heartroot || 0), fuse = Math.round(FARM_COST.fuse * (1 + (c.fusion || 0) * 0.6)), echo = FARM_COST.echo + (SPECIES[c.id].blur ? 15 : 0);
      const A = (n, t, d, ok) => `<button class="job" data-job="${n}" data-f="j-${n}" ${ok ? '' : 'disabled'}><b>${t}</b><small>${d}</small></button>`;
      if (c.ascending) return `<p class="tip">${icon('star', 'gold')} Soaking up starlight! Go explore, then come back.</p>`;
      return `<div class="jobs">${home ? A('take', 'Come with me', 'joins your team', G.team.length < TEAM_MAX) : A('stay', 'Stay here', 'rests at the ranch', G.team.length > 1 && B.length < FARM_MAX)}${A('basic', 'Practice', FARM_COST.basic + ' berries: more XP', b >= FARM_COST.basic)}${A('power', 'Hit harder', FARM_COST.power + ' berries + 1 candy: +1 hits', b >= FARM_COST.power && G.inv.joycandy > 0)}${A('fortify', 'Get tougher', FARM_COST.fortify + ' berries: +1 tough', b >= FARM_COST.fortify && (c.bonusDef || 0) < 5)}${A('ascend', 'Star power', FARM_COST.ascend + ' berries + star seed or heart root: goes up a rank!', b >= FARM_COST.ascend && cat > 0 && (home || (G.team.length > 1 && B.length < FARM_MAX)))}${A('fuse', 'Team up twins', twins > 1 ? fuse + ' berries: twins become one SUPER creature' : 'needs two of the same creature', twins > 1 && b >= fuse)}${A('echo', 'Make a twin', echo + ' berries' + (SPECIES[c.id].blur ? ' + star seed or heart root' : ''), b >= echo && (!SPECIES[c.id].blur || cat > 0) && B.length < FARM_MAX)}</div>`;
    };
    const col = (list, k) => list.length ? list.map((c, i) => this.critter(c, k + i, this.sel === k + i, acts(k + i, c))).join('') : `<p class="empty">Nobody here yet.</p>`;
    s.dataset.tab = 'farm';
    s.innerHTML = `<div class="paper"><nav class="solo"><h1>${icon('farm')} Tiller's ranch</h1><span class="purse">${itemIcon('berry')}<b>${b}</b>${itemIcon('joycandy')}<b>${G.inv.joycandy || 0}</b>${itemIcon('starseed')}<b>${G.inv.starseed || 0}</b>${itemIcon('heartroot')}<b>${G.inv.heartroot || 0}</b></span><button class="x" data-f="x" aria-label="Close">${icon('close')}</button></nav><div class="page">${this.say()}<p class="tip">Tap a creature to train it. Everything here costs berries.</p><div class="twocol"><section><h3>With you <small>${G.team.length}/${TEAM_MAX}</small></h3>${col(G.team, 't')}</section><section><h3>At the ranch <small>${B.length}/${FARM_MAX}</small></h3>${col(B, 'f')}</section></div></div></div>`;
    $('.x', s).onclick = () => this.close(); $('.page', s).scrollTop = top;
    s.querySelectorAll('[data-do=pick]').forEach(e => { e.onclick = () => { Snd.select(); this.sel = this.sel === e.dataset.v ? null : e.dataset.v; this.note = ''; this.drawFarm(); }; });
    s.querySelectorAll('[data-job]').forEach(e => { e.onclick = () => {
      const [k, c] = cur, n = +k.slice(1), j = e.dataset.job; let m = '';
      if (j === 'stay') { boardCreature(n); m = nameOf(c) + ' waves goodbye and runs to the hay!'; this.sel = null; }
      else if (j === 'take') { pickupCreature(n); m = nameOf(c) + ' is back on your team!'; this.sel = null; }
      else if (j === 'ascend') { m = startAscend(c); this.sel = null; }
      else if (j === 'fuse') { const r = performFusion(c.id, 999); m = r.success ? nameOf(r.primary) + ' is now a SUPER creature! Level ' + r.primary.lvl + '!' : r.msg; this.sel = null; if (r.success) Snd.levelUp(); }
      else if (j === 'echo') { const r = createFarmEcho(c.id); m = r.success ? 'Poof! A twin ' + SPECIES[c.id].name + ' appears at the ranch!' : r.msg; }
      else m = farmTrain(c, j).replace('Trained basics.', nameOf(c) + ' practiced hard!').replace(' (permanent)', '').replace(' — ', ' ');
      Snd.item(); this.note = m; saveGame(); this.drawFarm();
    }; });
    if (keep) { const e = s.querySelector(`[data-f="${keep}"]`); if (e && !e.disabled) e.focus({ preventScroll: true }); else this.focusFirst($('.page', s)); }
  },

  // ---------- title page ----------
  title() {
    this.mode('title'); Snd.song('title'); this.open = 'title'; const t = $('#title'); let sure = 0; if (typeof Keep !== 'undefined') Keep.on = 0;
    const parade = `<div class="parade" aria-hidden="true">${['foxtrot', 'clif', 'chu', 'graham', 'kichu', 'glider', 'foxpool', 'bichu', 'roo', 'zip', 'joey'].map((id, i) => `<img src="assets/cut/${id}.webp" alt=""${HEROES[id] ? '' : ' class="small"'} style="--i:${i};--h:${HEROES[id] ? 1 : 0.68}">`).join('')}<i></i></div><p class="by">A game by Graham</p>`;
    t.innerHTML = `<div class="logo"><h1 aria-label="Blurbound"><span>B</span><span>L</span><span>U</span><span>R</span><span>B</span><span>O</span><span>U</span><span>N</span><span>D</span></h1><p>Catch. Battle. Explore. Make friends.</p></div><div class="slots"></div><p class="keeps" role="status"></p>${parade}`;
    const box = $('.slots', t), draw = () => {
      const h = Keep.list().map(n => { const i = slotInfo(n); return `<div class="slot">${i ? `<button class="go" data-n="${n}"><b>Keep playing</b><span class="faces">${i.team.slice(0, 5).map(c => SPECIES[c.id] ? face(c.id) : '').join('')}</span><small>${i.team.length ? 'Level ' + Math.max(...i.team.map(c => c.lvl || 1)) : 'Just started'}</small></button><button class="wipe ${sure === n ? 'sure' : ''}" data-w="${n}" aria-label="Erase game ${n}">${sure === n ? 'Erase?' : icon('close')}</button>` : `<button class="go new" data-n="${n}"><b>New game</b><small>Slot ${n}</small></button>`}</div>`; }).join('');
      if (h !== this._slots) {
        this._slots = h; const e = document.activeElement, k = e && box.contains(e) ? (e.dataset.n ? `[data-n="${e.dataset.n}"]` : `[data-w="${e.dataset.w}"]`) : null; box.innerHTML = h;
        box.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => this.start(+b.dataset.n); });
        box.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { const n = +b.dataset.w; Snd.nope(); if (sure === n) { clearSlot(n); sure = 0; } else sure = n; draw(); this.focusFirst(t); }; });
        if (k && $(k, box)) $(k, box).focus({ preventScroll: true });
      }
      const w = $('.keeps', t), m = KEEP_SAY[Keep.where]; w.hidden = !m; w.className = 'keeps ' + Keep.where; if (m && w.dataset.w !== Keep.where) { w.dataset.w = Keep.where; w.innerHTML = icon(m[0]) + `<span>${m[1]}</span>`; }
    };
    this._slots = null; this._draw = draw; draw(); if (this._toff) this._toff(); const keys = this.focusKeys(t, () => { sure = 0; draw(); });
    this._toff = Pad.push((a, x) => { if (a === 'num' && x.n <= 3) this.start(x.n); else keys(a, x); }); if (!Pad.touch) this.focusFirst(t);
    this.keepNews();
  },
  // the Keeper found something out (keep.js)
  keepNews() {
    if (this.open !== 'title' || !this._draw) return; this._draw();
    if (Keep.two) { Keep.two = false; this.toast('One game was played on two screens. I kept both of them!', 'people', null, 7000); }
  },
  // back to the title page. then() happens while the screen is dark
  goTitle(then, msg) {
    this.close(); this.iris('close', null, () => { game.scene.stop('World'); World.now = null; if (then) then(); this.title(); this.iris('open'); if (msg) this.toast(msg, 'star', null, 6000); });
  },
  start(n) {
    if (!this._toff || this._wait) return;
    // an empty place, and the safe has not answered yet? Wait a moment. Maybe your game is in there!
    if (!slotInfo(n) && Keep.state === 'looking') { this._wait = true; this.loading('Looking for your saved games...'); Keep.asked.then(() => { this._wait = false; this.loading(''); if (this.open !== 'title') return; if (slotInfo(n)) { Snd.item(); this.toast('Found your game!', 'check'); } else this.start(n); }); return; }
    Snd.wake(); Snd.select(); if (slotInfo(n)) { if (!loadSlot(n)) { this.toast('Hmm. That game got mixed up. Nothing is erased. Try another one!', 'close', null, 6000); return; } } else { Keep.on = n; Keep.stale[n] = true; newGame(n); }      // (stale: look in the safe first. Did another screen start a game here, just now?)
    this._toff(); this._toff = null; this.open = null; Keep.on = n;
    const at = G.metKichu && G.at && MAPS[G.at.map] ? (G.at.v === MAPS[G.at.map].v ? G.at : { map: G.at.map }) : { map: 'church' };
    this.iris('close', null, () => { this.loading(at.map === 'church' ? '' : 'Painting ' + MAPS[at.map].name + '...'); Walks.load(at.map, () => { this.mode('world'); game.scene.start('World', at); }); });
  },

  init() {
    $('#menuBtn').innerHTML = icon('menu') + '<span>Menu</span>'; $('#menuBtn').onclick = () => { if (!this.open && World.now && !World.now.busy) this.menu(); };
    $('#spk').onclick = () => this.toggleSound(true); this.speaker();
    $('#goal').onclick = () => { if (!this.open && World.now && !World.now.busy) this.menu('quests'); };
    $('#crew').onclick = () => { if (!this.open && World.now && !World.now.busy) this.menu('team'); };
    $('#berries').onclick = () => { if (!this.open && World.now && !World.now.busy) this.menu('bag'); };
    $('#btnA').innerHTML = icon('spark') + '<span>POUNCE</span>';
    let t = 0; new ResizeObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(() => this.layout()); }).observe($('#app'));
    // the bottom of the controls pile: walking around
    Pad.push((a, x) => {
      const w = World.now; if (a === 'mute') return this.toggleSound(); if (!w || !w.sys.isActive() || this.open || w.busy) return;
      if (a === 'ok') w.press(); else if (a === 'back' || a === 'menu') this.menu(); else if (['bag', 'team', 'heroes', 'quests', 'book', 'spirit'].includes(a)) this.menu(a);
      else if (a === 'farm' && w.near && w.near.who === 'tiller') w.press();
    });
  },
};
window.UI = UI;
const PREF = { easy: false };
// the little line on the title page that says where your games are (keep.js)
const KEEP_SAY = {
  looking: ['star', 'Looking for your saved games...'],
  safe: ['check', 'Your games are safe in your Claude account.'],
  sending: ['star', 'Putting your games in your Claude account...'],
  slow: ['star', 'Your Claude account did not answer yet. For now your games stay on this device.'],
  pocket: ['check', 'Your games are saved on this device only.'],
  nowhere: ['close', 'Careful! This window forgets your game when you close it. Open the game in a web browser to keep it.'],
};
const GIANT_DOOR = { goliath: 'in the Undercroft', behemoth: 'in the Buried Temple', leviathan: 'in the Mesa Cave' };
let HAS_SCANS = true;
const costOf = k => SKILLS[k].cost ? `<span class="cost" aria-label="costs ${SKILLS[k].cost} stars">${icon('star').repeat(SKILLS[k].cost)}</span>` : '<span class="cost free">free</span>';

// ---------- feeding a friend from the bag ----------
function useItem(id, c) {
  const it = ITEMS[id], n = nameOf(c), max = maxHpFor(c); let msg = '', used = true;
  if (it.fx === 'heal' || it.fx === 'fullheal') {
    if (c.hp <= 0) { msg = n + ' is worn out. Only SPIRIT BREAD helps now!'; used = false; } else if (c.hp >= max) { msg = n + ' is already full!'; used = false; }
    else { const was = c.hp; c.hp = Math.min(max, c.hp + (it.fx === 'fullheal' ? max : it.amount)); msg = 'Yum! ' + n + ' got ' + (c.hp - was) + ' health back.'; Snd.heal(); }
  } else if (it.fx === 'revive') { if (c.hp > 0) { msg = n + ' is still standing!'; used = false; } else { c.hp = Math.ceil(max / 2); msg = n + ' is back up!'; Snd.heal(); } }
  else if (it.fx === 'charm') { c.bonusAtk = (c.bonusAtk || 0) + it.amount; msg = n + ' hits harder now, forever!'; Snd.levelUp(); }
  else if (it.fx === 'defcharm') { if ((c.bonusDef || 0) >= 5) { msg = n + ' is as tough as it gets!'; used = false; } else { c.bonusDef = (c.bonusDef || 0) + it.amount; msg = n + ' is tougher now, forever!'; Snd.levelUp(); } }
  else if (it.fx === 'xp') { const up = gainXp(c, it.amount); msg = up ? n + ' LEVELED UP to ' + c.lvl + '!' : n + ' munches happily. +' + it.amount + ' XP!'; if (up) Snd.levelUp(); }
  if (used) G.inv[id]--; else Snd.nope(); saveGame(); return msg;
}

// ---------- star power takes time: start it, go exploring, come back ----------
function startAscend(c) {
  const cat = G.inv.starseed > 0 ? 'starseed' : 'heartroot'; if (!(G.inv[cat] > 0) || (G.inv.berry || 0) < FARM_COST.ascend) return 'Not enough yet!';
  const i = G.team.indexOf(c); if (i >= 0) { G.team.splice(i, 1); G.farmBoarded.push(c); }
  G.inv[cat]--; G.inv.berry -= FARM_COST.ascend; c.ascending = true; c.ascensionTicks = 0; c.farmUses = (c.farmUses || 0) + 1; saveGame();
  return nameOf(c) + ' starts soaking up starlight. Go explore, then come back!';
}
function farmVisit() {
  const done = []; G.farmBoarded = G.farmBoarded || [];
  G.farmBoarded.forEach(c => {
    if (!c.ascending) return; c.ascensionTicks = (c.ascensionTicks || 0) + 1; if (c.ascensionTicks < 2) return;
    c.bonusAtk = (c.bonusAtk || 0) + 3; c.bonusDef = (c.bonusDef || 0) + 2;
    const order = ['common', 'uncommon', 'rare', 'legendary', 'epic'], i = order.indexOf(getEffectiveRarity(c));
    if (i >= 0 && i < 4 && (c.lvl >= 8 || (c.farmUses || 0) >= 2 || SPECIES[c.id].blur)) c.rarity = order[i + 1];
    delete c.ascending; delete c.ascensionTicks; c.hp = maxHpFor(c); done.push(nameOf(c) + ' is shining! It is ' + rarityOf(c) + ' now!');
  });
  if (done.length) Snd.levelUp(); saveGame(); return done.join(' ');
}
