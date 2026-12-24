// ============================================================
// SOUNDS + MUSIC, all made by the computer (no sound files).
// Nothing plays until the first click or key press. M = mute.
// ============================================================
const Snd = {
  ctx: null, on: true, tunes: true, want: null, playing: null, woke: 0,

  wake() {
    // iPhones call it 'interrupted' after a phone call or a trip to another app
    if (this.ctx) { if (this.ctx.state !== 'running') { this.woke = performance.now(); const p = this.ctx.resume(); if (p) p.catch(() => {}); } return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      this.ctx = new C(); this.woke = performance.now();
      this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
      this.fx = this.ctx.createGain(); this.fx.gain.value = this.on ? 0.5 : 0; this.fx.connect(this.out);
      this.mus = this.ctx.createGain(); this.mus.gain.value = 0; this.mus.connect(this.out);
      const len = this.ctx.sampleRate; this.nz = this.ctx.createBuffer(1, len, len);
      const d = this.nz.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.mix();
      setInterval(() => this.tick(), 90);
    } catch (e) { this.ctx = null; }
  },
  rest() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); },   // game is hidden: shhh
  get live() { return this.ctx && this.on && (this.ctx.state === 'running' || performance.now() - this.woke < 600); },   // never save sounds up for later
  mix() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.fx.gain.setTargetAtTime(this.on ? 0.5 : 0, t, 0.02);
    this.mus.gain.setTargetAtTime(this.on && this.tunes ? 0.16 : 0, t, 0.25);
  },
  tone(f, dur, o) {
    if (!this.live) return;
    o = o || {};
    const t = this.ctx.currentTime + (o.at || 0), g = this.ctx.createGain(), s = this.ctx.createOscillator();
    s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 0.3, t + (o.a || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(this.fx); s.start(t); s.stop(t + dur + 0.03);
  },
  noise(dur, o) {
    if (!this.live) return;
    o = o || {};
    const t = this.ctx.currentTime + (o.at || 0), s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
    s.buffer = this.nz; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 900, t); f.Q.value = o.q || 0.8;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(o.vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.fx); s.start(t, Math.random() * 0.6, dur + 0.05);
  },

  step(kind, run) {
    const v = (run ? 0.11 : 0.06) * (0.8 + Math.random() * 0.4);
    if (kind === 'stone') { this.noise(0.05, { f: 1700, vol: v * 1.1, type: 'bandpass', q: 1.6 }); }
    else if (kind === 'sand') this.noise(0.09, { f: 2600, vol: v * 0.8, type: 'highpass' });
    else if (kind === 'wood') { this.tone(150 + Math.random() * 30, 0.05, { vol: v * 1.6, type: 'square' }); }
    else this.noise(0.07, { f: 700 + Math.random() * 300, vol: v * 1.5 });
  },
  dash() { this.noise(0.22, { f: 700, to: 3200, vol: 0.22, type: 'bandpass', q: 1.2 }); this.tone(260, 0.16, { to: 620, vol: 0.12 }); },
  land() { this.noise(0.09, { f: 420, vol: 0.2 }); },
  trick() { this.tone(740, 0.05, { type: 'square', vol: 0.09 }); this.tone(554, 0.05, { type: 'square', vol: 0.09, at: 0.06 }); this.tone(880, 0.08, { type: 'square', vol: 0.1, at: 0.12 }); },      // careful, a tricky ring!
  notice() { this.tone(880, 0.07, { type: 'square', vol: 0.1 }); this.tone(1320, 0.12, { type: 'square', vol: 0.1, at: 0.07 }); },
  gotcha() { [523, 784, 1047].forEach((f, i) => this.tone(f, 0.12, { at: i * 0.055, vol: 0.2, type: 'square' })); },
  uhoh() { this.tone(330, 0.16, { to: 200, type: 'sawtooth', vol: 0.16 }); this.tone(240, 0.24, { to: 130, type: 'sawtooth', vol: 0.16, at: 0.13 }); },
  pick() { this.tone(700, 0.06, { vol: 0.2 }); this.tone(1050, 0.1, { vol: 0.2, at: 0.05 }); },
  item() { [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.16, { at: i * 0.07, vol: 0.2 })); },
  blip(p) { this.tone(360 * (p || 1) * (0.94 + Math.random() * 0.12), 0.035, { type: 'square', vol: 0.045 }); },
  move() { this.tone(520, 0.04, { vol: 0.1 }); },
  select() { this.tone(620, 0.06, { vol: 0.17 }); this.tone(930, 0.09, { vol: 0.15, at: 0.045 }); },
  nope() { this.tone(190, 0.12, { type: 'square', vol: 0.1 }); this.tone(150, 0.16, { type: 'square', vol: 0.1, at: 0.09 }); },
  open() { this.noise(0.14, { f: 1500, to: 3500, vol: 0.09, type: 'highpass' }); },
  door() { this.noise(0.3, { f: 300, vol: 0.2 }); this.tone(120, 0.3, { to: 70, vol: 0.2 }); },
  heal() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.3, { at: i * 0.08, vol: 0.13, type: 'sine' })); },
  whoosh() { this.noise(0.2, { f: 500, to: 2200, vol: 0.16, type: 'bandpass' }); },
  // timing results: you can hear how well you did
  hit(g, big) {
    this.noise(big ? 0.22 : 0.12, { f: big ? 900 : 1500, to: 200, vol: big ? 0.5 : 0.34 });
    this.tone(big ? 120 : 190, big ? 0.24 : 0.14, { to: 50, vol: 0.42, type: 'square' });
    if (g === 'perfect') this.shine(); else if (g === 'good') this.tone(660, 0.1, { vol: 0.15, at: 0.02 });
  },
  shine(n) { const k = 1 + Math.min(6, n || 0) * 0.08; [988, 1319, 1976].forEach((f, i) => this.tone(f * k, 0.18, { at: 0.02 + i * 0.04, vol: 0.15, type: 'sine' })); },
  block(g) {
    if (g === 'perfect') { this.tone(1200, 0.18, { to: 900, type: 'square', vol: 0.13 }); this.shine(); this.noise(0.06, { f: 3000, type: 'highpass', vol: 0.2 }); }
    else { this.tone(420, 0.12, { to: 260, type: 'square', vol: 0.15 }); this.noise(0.08, { f: 1000, vol: 0.2 }); }
  },
  ouch() { this.noise(0.2, { f: 700, to: 150, vol: 0.45 }); this.tone(220, 0.22, { to: 70, type: 'sawtooth', vol: 0.22 }); },
  star() { this.tone(1175, 0.09, { vol: 0.11, type: 'sine' }); this.tone(1568, 0.14, { vol: 0.11, type: 'sine', at: 0.06 }); },
  heart(i) { this.tone(587 * Math.pow(1.122, i || 0), 0.22, { type: 'sine', vol: 0.22 }); this.tone(880 * Math.pow(1.122, i || 0), 0.26, { type: 'sine', vol: 0.12, at: 0.06 }); },
  charge() { this.tone(140, 0.6, { to: 700, type: 'sawtooth', vol: 0.1 }); },
  shieldUp() { this.tone(300, 0.2, { to: 600, type: 'square', vol: 0.1 }); this.noise(0.12, { f: 2400, type: 'bandpass', vol: 0.12 }); },
  crack() { for (let i = 0; i < 4; i++) this.noise(0.05, { f: 1800 + i * 500, type: 'bandpass', vol: 0.3, at: i * 0.035 }); },
  smash() { this.noise(0.16, { f: 3200, to: 700, vol: 0.36, type: 'bandpass', q: 0.7 }); [1900, 2500, 1500].forEach((f, i) => this.tone(f, 0.07, { at: 0.02 + i * 0.03, vol: 0.07, type: 'triangle', to: f * 0.7 })); },
  fire() { this.noise(0.7, { f: 300, to: 1600, vol: 0.34 }); this.tone(130, 0.5, { to: 260, type: 'sawtooth', vol: 0.1 }); [392, 523, 659].forEach((f, i) => this.tone(f, 0.3, { at: 0.2 + i * 0.09, vol: 0.13 })); },
  rumble() { this.noise(1.4, { f: 170, to: 90, vol: 0.9 }); this.tone(48, 1.4, { to: 38, type: 'sawtooth', vol: 0.3 }); for (let i = 0; i < 6; i++) this.noise(0.07, { f: 600, vol: 0.2, at: 0.1 + i * 0.2, type: 'bandpass' }); },
  key() { [988, 1319, 1661, 1976].forEach((f, i) => this.tone(f, 0.2, { at: i * 0.075, vol: 0.16, type: 'square' })); this.tone(2637, 0.4, { at: 0.32, vol: 0.09, type: 'sine' }); },
  secret() { [587, 698, 880, 784, 988, 1175].forEach((f, i) => this.tone(f, i > 4 ? 0.5 : 0.13, { at: i * 0.1, vol: 0.16, type: 'triangle' })); },
  dizzy() { for (let i = 0; i < 4; i++) this.tone(700 + (i % 2) * 220, 0.09, { at: i * 0.08, vol: 0.09, type: 'sine' }); },
  // an attack starts...
  wind(look) {
    if (look === 'meteor') { this.tone(900, 0.8, { to: 120, type: 'sawtooth', vol: 0.09 }); this.noise(0.8, { f: 3000, to: 300, vol: 0.2 }); }
    else if (look === 'hole') this.tone(60, 0.8, { to: 190, type: 'sawtooth', vol: 0.16 });
    else if (look === 'orb') this.tone(110, 0.7, { to: 560, type: 'sawtooth', vol: 0.1 });
    else if (look === 'twister' || look === 'dark') this.noise(0.8, { f: 300, to: 1500, vol: 0.24, type: 'bandpass', q: 1.4 });
    else if (look === 'jet') this.noise(0.6, { f: 900, to: 2600, vol: 0.16, type: 'bandpass' });
    else if (look === 'dive' || look === 'storm' || look === 'dash') this.noise(0.3, { f: 400, to: 2600, vol: 0.16, type: 'bandpass' });
    else if (look === 'sword' || look === 'spear') { this.noise(0.5, { f: 500, to: 2900, vol: 0.2, type: 'bandpass', q: 1.6 }); this.tone(700, 0.5, { to: 1500, vol: 0.05, type: 'triangle' }); }
    else if (look === 'breath') { this.noise(1.1, { f: 200, to: 1500, vol: 0.34 }); this.tone(70, 0.9, { to: 150, type: 'sawtooth', vol: 0.16 }); }
    else if (look === 'tide') { this.noise(1.3, { f: 240, to: 1300, vol: 0.46 }); this.tone(55, 1.1, { to: 90, type: 'sine', vol: 0.3 }); }
    else if (look === 'stomp') this.tone(200, 0.4, { to: 700, type: 'triangle', vol: 0.12 });
  },
  // ...and lands
  look(look) {
    if (look === 'bolt' || look === 'dive') { this.noise(0.3, { f: 5000, to: 500, vol: 0.42, type: 'bandpass', q: 0.6 }); this.tone(1500, 0.14, { to: 90, type: 'sawtooth', vol: 0.18 }); }
    else if (look === 'meteor' || look === 'bomb' || look === 'orb') { this.tone(90, 0.6, { to: 32, type: 'sine', vol: 0.7 }); this.noise(0.5, { f: 1200, to: 90, vol: 0.5 }); }
    else if (look === 'fire') this.noise(0.4, { f: 1800, to: 260, vol: 0.32 });
    else if (look === 'sword') { this.noise(0.12, { f: 4200, to: 1400, vol: 0.34, type: 'bandpass' }); [1760, 2330].forEach(f => this.tone(f, 0.3, { vol: 0.07, type: 'square', to: f * 0.97 })); }
    else if (look === 'bash') { [196, 311, 523].forEach(f => this.tone(f, 0.6, { vol: 0.15, type: 'triangle', to: f * 0.96 })); this.noise(0.08, { f: 1500, vol: 0.4, type: 'bandpass' }); }
    else if (look === 'spear' || look === 'stomp' || look === 'breath' || look === 'tremor') { this.tone(76, 0.8, { to: 28, type: 'sine', vol: 0.8 }); this.noise(0.6, { f: look === 'breath' ? 2200 : 900, to: 80, vol: 0.55 }); }
    else if (look === 'tide') { this.noise(0.9, { f: 2600, to: 240, vol: 0.5 }); this.tone(110, 0.4, { to: 45, type: 'sine', vol: 0.4 }); }
    else if (look === 'rock' || look === 'boulder' || look === 'slam' || look === 'bone') { this.tone(110, 0.22, { to: 45, vol: 0.5 }); this.noise(0.16, { f: 1100, vol: 0.3, type: 'bandpass' }); }
    else if (look === 'ice') [2093, 2637, 3136, 2349].forEach((f, i) => this.tone(f, 0.16, { at: i * 0.03, vol: 0.09, type: 'triangle' }));
    else if (look === 'glob' || look === 'jet') { this.tone(420, 0.12, { to: 130, vol: 0.24, type: 'sine' }); this.noise(0.14, { f: 900, vol: 0.18 }); }
    else if (look === 'bubble') this.tone(300, 0.2, { to: 900, vol: 0.2, type: 'sine' });
    else if (look === 'bite') { this.noise(0.05, { f: 2600, vol: 0.4, type: 'bandpass' }); this.tone(180, 0.1, { to: 70, type: 'square', vol: 0.24, at: 0.02 }); }
    else if (look === 'spook') { this.tone(320, 0.3, { to: 170, type: 'sawtooth', vol: 0.14 }); this.tone(330, 0.3, { to: 176, type: 'sawtooth', vol: 0.14 }); }
    else if (look === 'hole') this.tone(200, 0.4, { to: 30, type: 'sawtooth', vol: 0.3 });
    else this.noise(0.09, { f: 3800, to: 1200, vol: 0.22, type: 'bandpass', q: 0.8 });                       // swish of a claw
  },
  // SPIRIT POWER!
  power() { this.tone(65, 0.9, { to: 40, type: 'sine', vol: 0.7 }); this.noise(0.5, { f: 300, to: 3200, vol: 0.22, type: 'bandpass' }); [262, 392, 523, 659, 784, 1047].forEach((f, i) => { this.tone(f, 0.9 - i * 0.08, { at: 0.05 + i * 0.05, vol: 0.12, type: 'sawtooth' }); this.tone(f * 1.006, 0.9 - i * 0.08, { at: 0.05 + i * 0.05, vol: 0.09, type: 'square' }); }); },
  full() { [784, 1047, 1568].forEach((f, i) => this.tone(f, 0.22, { at: i * 0.07, vol: 0.13, type: 'square' })); },
  roar() { this.tone(95, 0.7, { to: 45, type: 'sawtooth', vol: 0.4 }); this.noise(0.6, { f: 300, vol: 0.4 }); },
  levelUp() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.16, { at: i * 0.085, vol: 0.2, type: 'square' })); },
  win() { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => this.tone(f, i > 6 ? 0.5 : 0.14, { at: [0, .1, .2, .3, .45, .6, .7, .8][i], vol: 0.2, type: 'square' })); },
  friend() { [784, 988, 1175, 1568, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.28, { at: i * 0.1, vol: 0.17, type: 'sine' })); },
  lose() { [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.34, { at: i * 0.22, vol: 0.2 })); },

  // ---------- little looping tunes ----------
  // chords: one per bar. lead: eight notes per bar ('.' = let it ring)
  SONGS: {
    title:   { bpm: 92, bass: ['F2', 'C3', 'D3', 'A#2', 'F2', 'C3', 'A#2', 'C3'], arp: ['F4 A4 C5', 'E4 G4 C5', 'F4 A4 D5', 'F4 A#4 D5', 'F4 A4 C5', 'E4 G4 C5', 'F4 A#4 D5', 'E4 G4 C5'],
      lead: 'C5 . . A4 C5 . D5 . | E5 . . D5 C5 . G4 . | A4 . . F4 A4 . D5 . | D5 . C5 . A#4 . A4 . | C5 . . A4 C5 . F5 . | G5 . . E5 C5 . E5 . | F5 . D5 . A#4 . D5 . | C5 . . . . . . .' },
    church:  { bpm: 66, soft: 1, bass: ['F2', 'A#2', 'C3', 'F2'], arp: ['F4 A4 C5', 'F4 A#4 D5', 'E4 G4 C5', 'F4 A4 C5'], lead: 'A4 . . . C5 . . . | D5 . . . A#4 . . . | G4 . . . C5 . E5 . | F5 . . . . . . .' },
    // "Sakura Sakura", a very old song from Japan about cherry blossoms, and then a verse to run to
    forest:  { bpm: 112, koto: 1, bass: ['A2', 'A2', 'A2', 'F2', 'A2', 'E2', 'A2', 'F2', 'A2', 'E2', 'A2', 'A2', 'D3', 'E2', 'A2', 'F2', 'D3', 'E2', 'A2', 'F2', 'E2', 'A2'], arp: ['A3 E4 A4', 'A3 E4 B4', 'A3 C4 E4', 'F3 A3 C4', 'A3 C4 E4', 'E3 B3 E4', 'A3 C4 E4', 'F3 A3 C4', 'A3 C4 E4', 'E3 B3 E4', 'A3 E4 A4', 'A3 E4 B4', 'D4 F4 A4', 'E3 B3 E4', 'A3 E4 A4', 'F3 C4 F4', 'D4 F4 A4', 'E4 A4 B4', 'A3 E4 A4', 'F3 C4 F4', 'E3 B3 E4', 'A3 E4 A4'],
      lead: 'A4 . A4 . B4 . . . | A4 . A4 . B4 . . . | A4 . B4 . C5 . B4 . | A4 . B4 A4 F4 . . . | E4 . C4 . E4 . F4 . | E4 . E4 C4 B3 . . . | A4 . B4 . C5 . B4 . | A4 . B4 A4 F4 . . . | E4 . C4 . E4 . F4 . | E4 . E4 C4 B3 . . . | A4 . A4 . B4 . . . | A4 . A4 . B4 . . . | E4 . F4 . B4 A4 F4 . | E4 . . . . . . . | A5 . E5 F5 E5 . C5 B4 | A4 . C5 . F5 E5 C5 . | D5 . F5 A5 . F5 E5 . | E5 . B4 C5 B4 . . . | A5 . E5 F5 E5 . C5 B4 | A4 . C5 . F5 E5 C5 . | B4 . C5 E5 F5 E5 C5 B4 | A4 . . . . . . .' },
    desert:  { bpm: 92, bass: ['A2', 'A2', 'D3', 'A2', 'F2', 'E2', 'A2', 'E2'], arp: ['A3 E4 A4', 'A3 C4 E4', 'A3 D4 F4', 'A3 C4 E4', 'A3 C4 F4', 'G#3 B3 E4', 'A3 C4 E4', 'G#3 B3 E4'],
      lead: 'A4 . B4 C5 . E5 . D5 | C5 B4 A4 . G#4 . A4 . | D5 . E5 F5 . A5 . G5 | E5 . . . C5 . A4 . | F5 . E5 D5 C5 . A4 . | B4 . C5 . B4 . G#4 . | A4 . C5 . E5 . A5 . | G#5 . E5 . . . . .' },
    // down in the castle: slow and a bit spooky, then the brave part
    dungeon: { bpm: 80, soft: 1, bass: ['D2', 'D2', 'A#1', 'A1', 'D2', 'G2', 'A#1', 'A1', 'F2', 'C2', 'G2', 'D2', 'A#1', 'F2', 'G2', 'A1'], arp: ['D4 F4 A4', 'D4 F4 A4', 'D4 F4 A#4', 'C#4 E4 A4', 'D4 F4 A4', 'D4 G4 A#4', 'D4 F4 A#4', 'C#4 E4 A4', 'C4 F4 A4', 'C4 E4 G4', 'D4 G4 A#4', 'D4 F4 A4', 'D4 F4 A#4', 'C4 F4 A4', 'D4 G4 A#4', 'C#4 E4 A4'],
      lead: 'D5 . . . A4 . D5 . | F5 . . E5 D5 . . . | A#4 . . D5 F5 . D5 . | C#5 . . . A4 . . . | D5 . . . A4 . D5 . | G5 . . F5 D5 . . . | A#4 . D5 . F5 . D5 . | E5 . C#5 . A4 . . . | A5 . . G5 F5 . C5 . | E5 . . G5 E5 . C5 . | D5 . G5 . A#5 . A5 G5 | F5 . . . D5 . . . | D5 . F5 . A#5 . A5 . | A5 . G5 F5 C5 . F5 . | G5 . F5 . E5 . D5 . | C#5 . E5 . A5 . . .' },
    // the temple: old desert music, sleepy and golden
    temple:  { bpm: 84, bass: ['E2', 'E2', 'F2', 'E2', 'A2', 'G2', 'F2', 'E2', 'A2', 'D3', 'G2', 'C3', 'F2', 'D3', 'E2', 'E2'], arp: ['E4 G#4 B4', 'E4 G#4 B4', 'F4 A4 C5', 'E4 G#4 B4', 'E4 A4 C5', 'D4 G4 B4', 'F4 A4 C5', 'E4 G#4 B4', 'E4 A4 C5', 'F4 A4 D5', 'D4 G4 B4', 'E4 G4 C5', 'F4 A4 C5', 'F4 A4 D5', 'E4 G#4 B4', 'E4 G#4 B4'],
      lead: 'E5 . F5 E5 D5 . B4 . | G#4 . B4 . D5 . C5 B4 | C5 . A4 . F4 . A4 . | B4 . . . G#4 . . . | A4 . C5 . E5 . D5 C5 | B4 . D5 . G5 . F5 D5 | C5 . E5 . F5 . E5 D5 | E5 . . . . . B4 . | C5 . E5 . A5 . G5 E5 | F5 . D5 . A4 . D5 . | B4 . D5 . G5 . F5 D5 | E5 . C5 . G4 . C5 . | A4 . C5 . F5 . E5 C5 | D5 . F5 . A5 . F5 D5 | E5 . D5 . C5 . B4 . | G#4 . B4 . E5 . . .' },
    // the mine: drips, echoes and a lullaby for somebody very big
    cave:    { bpm: 76, soft: 1, bass: ['C2', 'G#1', 'D#2', 'A#1', 'C2', 'G#1', 'F2', 'G2', 'G#1', 'A#1', 'C2', 'D#2', 'F2', 'G#1', 'G2', 'G2'], arp: ['C4 D#4 G4', 'C4 D#4 G#4', 'D#4 G4 A#4', 'D4 F4 A#4', 'C4 D#4 G4', 'C4 D#4 G#4', 'C4 F4 G#4', 'B3 D4 G4', 'C4 D#4 G#4', 'D4 F4 A#4', 'C4 D#4 G4', 'D#4 G4 A#4', 'C4 F4 G#4', 'C4 D#4 G#4', 'D4 G4 C5', 'D4 G4 B4'],
      lead: 'G5 . . . D#5 . . . | C5 . . D#5 G#5 . G5 . | A#5 . . G5 D#5 . . . | F5 . . . D5 . . . | G5 . . . D#5 . C5 . | D#5 . . . G#5 . . . | F5 . G#5 . C6 . G#5 . | G5 . . . . . D5 . | C6 . . G#5 D#5 . G#5 . | A#5 . . F5 D5 . F5 . | G5 . D#5 . C5 . D#5 . | A#4 . D#5 . G5 . . . | G#5 . F5 . C5 . F5 . | D#5 . G#5 . C6 . A#5 G#5 | G5 . . F5 D5 . . . | D5 . G5 . B5 . . .' },
    battle:  { bpm: 142, drive: 1, bass: ['E2', 'E2', 'C2', 'D2', 'E2', 'G2', 'A2', 'B2'], arp: ['E4 G4 B4', 'E4 G4 B4', 'E4 G4 C5', 'D4 F#4 A4', 'E4 G4 B4', 'D4 G4 B4', 'C4 E4 A4', 'D#4 F#4 B4'],
      lead: 'E5 . B4 E5 . G5 F#5 E5 | . E5 . D5 E5 . B4 . | C5 . E5 G5 . E5 C5 . | D5 . F#5 A5 . F#5 D5 . | E5 . G5 B5 . A5 G5 . | G5 F#5 E5 D5 . B4 D5 . | C5 . E5 A5 . G5 E5 . | F#5 . D#5 . B4 . . .' },
    boss:    { bpm: 150, drive: 1, bass: ['C2', 'C2', 'G#1', 'A#1', 'C2', 'D#2', 'F2', 'G2'], arp: ['C4 D#4 G4', 'C4 D#4 G4', 'C4 D#4 G#4', 'D4 F4 A#4', 'C4 D#4 G4', 'D#4 G4 A#4', 'C4 F4 G#4', 'B3 D4 G4'],
      lead: 'C5 . C5 D#5 . D5 C5 . | G4 . C5 . D#5 . F#5 G5 | G#5 . G5 D#5 . C5 . D#5 | F5 . D5 . A#4 . D5 . | C5 . D#5 G5 . C6 A#5 G5 | . G5 . F5 D#5 . D5 . | F5 . G#5 . C6 . G#5 F5 | G5 . B4 . D5 . F5 .' },
  },
  freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(m[1]) - 9) / 12 + (+m[2] - 4));
  },
  song(name) {
    this.want = name;
    if (this.playing === name) return;
    this.playing = name; this.pos = 0; this.next = 0;
    const s = this.SONGS[name];
    if (s && !s.bars) s.bars = s.lead.split('|').map(b => b.trim().split(/\s+/));
  },
  note(f, t, dur, vol, type) {
    const g = this.ctx.createGain(), s = this.ctx.createOscillator();
    s.type = type; s.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(this.mus); s.start(t); s.stop(t + dur + 0.02);
  },
  tick() {
    const s = this.SONGS[this.playing];
    if (!s || !this.ctx || this.ctx.state !== 'running' || !this.on || !this.tunes) { this.next = 0; return; }
    const now = this.ctx.currentTime, step = 60 / s.bpm / 2;
    if (!this.next || this.next < now - 0.3) this.next = now + 0.06;
    while (this.next < now + 0.28) {
      const bar = Math.floor(this.pos / 8) % s.bars.length, i = this.pos % 8, t = this.next;
      const n = s.bars[bar][i], ch = s.arp[bar % s.arp.length].split(' '), b = this.freq(s.bass[bar % s.bass.length]);
      if (n && n !== '.') this.note(this.freq(n), t, step * 2.4, s.soft ? 0.34 : 0.42, s.drive ? 'square' : 'triangle');
      if (s.koto && n && n !== '.') this.note(this.freq(n) * 2, t, step * 1.3, 0.13, 'sawtooth');
      if (s.koto && (i === 0 || i === 3 || i === 6)) this.note(i ? 98 : 65, t, 0.16, i ? 0.35 : 0.8, 'sine');      // a soft drum
      if (s.drive) { this.note(b, t, step * 0.9, i % 2 ? 0.45 : 0.75, 'sawtooth'); if (i % 4 === 2) this.note(this.freq(ch[1]) * 2, t, 0.08, 0.2, 'square'); }
      else if (i % 4 === 0) this.note(b, t, step * 3.6, 0.8, 'triangle');
      if (!s.drive && (!s.soft || i % 2 === 0)) this.note(this.freq(ch[[0, 1, 2, 1][i % 4]]), t, step * 1.6, 0.2, 'sine');
      this.next += step; this.pos++;
    }
  },
};
