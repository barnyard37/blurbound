// ============================================================
// HOW THE BIG DUNGEONS WORK: doors that stay shut, fire bowls,
// gold keys, cracked walls, pots to smash, and a little map that
// fills in while you explore. What is where: see dungeons.js
// ============================================================
const ALIGHT = { 'd-lamp': 48, cold: 48 };                                     // fire sits this high on top of these
const TALL = ['d-pillar', 'd-column', 'd-knight', 'd-shelf', 'd-throne', 'd-palm', 'd-post', 'd-scope', 'd-ladder', 'd-tooth', 'd-spike', 'd-violet1', 'd-blue1', 'd-lion', 'd-altar', 'd-cart', 'd-rack', 'd-block', 'd-tent', 'd-tent2', 'd-tree', 'd-crag', 'd-spears'];
const SHINY = { 'd-violet1': 0xcdb0ff, 'd-violet2': 0xcdb0ff, 'd-blue1': 0x9fdcff, 'd-blue2': 0x9fdcff, 'd-gold': 0xffe27a, 'd-shroom': 0x9fe8ff, 'd-cart': 0x9fdcff };
const FOOT_NOTES = {                                                           // things to read: [x, y, button, label, lines]
  dungeon: [
    [79, 7.6, 'READ', 'Read the old diary', [[null, 'An old diary: "Everybody moved out of the castle today."'], [null, '"Only the little purple one stayed. He said: a king never leaves his throne."'], [null, '"I think he is not mean at all. I think he is lonely."']], 'study'],
    [80, 41.8, 'READ', 'Read the open book', [[null, 'The book is called HOW TO BUILD A CASTLE.'], [null, '"Rule one: always hide a room. If you see a CRACK in a wall, POUNCE on it!"']]],
    [80, 47.4, 'READ', 'Read the open book', [[null, 'The book is called HOW TO BE BRAVE.'], [null, '"Step one: take a big breath. Step two: bring a friend."']]],
    [71.4, 20.6, 'LOOK', 'Look through the telescope', [[null, 'You look up through a tiny hole in the roof...'], [null, 'One star winks at you. Really!']]],
    [88.4, 19.4, 'READ', 'Read the star map', [[null, 'Somebody drew the stars, and next to them: "The biggest treasure sleeps BEHIND the throne."']]],
    [79, 59.4, 'LOOK', 'Look at the wall', [[null, 'Somebody scratched into the stone: "Day 412. Still no dessert."']]],
  ],
  temple: [
    [3.6, 27.4, 'READ', 'Read the carving', [[null, 'The carving says: "TIPTOE past the sleeping stones. If you run, they wake up grumpy!"']]],
    [80.8, 14.4, 'READ', 'Read the note', [[null, 'A note: "I dropped the gold key into a pot. I forgot which one. SORRY."'], [null, 'It looks like you will have to smash some pots!']]],
    [48, 28.6, 'LOOK', 'Look at the altar', [[null, 'The old altar hums with a strange blue light...']]],
    [86, 50, 'READ', 'Read the plan', [[null, 'The builders left a drawing: one square hallway, all the way around one big locked room.'], [null, 'And a tiny door on the south side that nobody was supposed to draw...']]],
  ],
  cave: [
    [50.4, 40.8, 'READ', 'Read the sign', [[null, 'The sign says: "GIANT LIZARD KING. Has been sleeping here for a very, very long time."'], [null, '"Please do not tickle."']]],
    [16.2, 43.8, 'READ', 'Read the note', [[null, 'A miner left a note: "I hear wind behind the north wall. There must be MORE CAVE back there!"']]],
    [51.8, 27.4, 'LOOK', 'Look at the tools', [[null, 'Hammers and picks. They dug for blue crystals here, long ago.']]],
  ],
  // ---- the three giants: every sign has a good tip ----
  goliath: [
    [14.4, 26.6, 'READ', 'Read the sign', [[null, 'THE VALLEY OF ELAH. "A giant stood right here and shouted. Every morning and every evening, for 40 days!"'], [null, 'Somebody wrote under it: "He is a ROCK giant. WATER and LEAF hit him HARD."'], [null, '"Is his shield up? Then save your stars for a move that SMASHES SHIELDS."']]],
    [22.6, 19.8, 'LOOK', 'Look at the stones', [[null, 'Five smooth stones, right by the brook.'], [null, 'David picked up five of them. He only needed ONE. (1 Samuel 17:40)']]],
  ],
  behemoth: [
    [23, 27.2, 'READ', 'Read the sign', [[null, 'BEHEMOTH\'S MARSH. "It eats grass like an ox. But its bones are like tubes of BRONZE!" (Job 40)'], [null, 'Somebody wrote under it: "It is a LEAF giant. EMBER burns it! WATER only tickles."'], [null, '"When it stops to eat GRASS, it gets better. Make it DIZZY, quick!"']]],
    [19.4, 21.6, 'LOOK', 'Look at the footprint', [[null, 'A footprint. You could take a BATH in it.']]],
  ],
  leviathan: [
    [16.6, 23, 'READ', 'Read the sign', [[null, 'THE DEEP. "Can you catch Leviathan with a fish hook?" (Job 41:1)'], [null, 'Somebody wrote under it: "NO. You can not. I tried."'], [null, '"It is a WATER giant. SPARK and LEAF hit it HARD. After its BIGGEST hit it has to rest. Then GO!"']]],
  ],
};

const Delve = {
  now: null,                                // only one dungeon is painted at a time (they are big!)
  plan(id) { if (!this.now || this.now.id !== id) this.now = { id, P: new Plan(DUN[id]) }; return this.now.P; },

  // ---- what have you done so far? ----
  get bossDone() { return !!(G.flags['beat-purple'] || G.befriended.purple || (G.quests.lightbelow || {}).done); },
  lit() { return DUN.dungeon.bowls.filter(b => G.flags[b[0]]).length; },
  keys() { return DUN.temple.keys.filter(k => G.flags[k[0]]).length; },
  open(gate) { return gate === 'gold' ? !!(G.flags['gold-door'] || G.flags['beat-flarewing']) : (gate === 'vault' ? this.bossDone : this.bossDone || this.lit() >= 3); },
  found(q) { return q.id === 'vault' ? this.open('vault') : !!G.flags['secret-' + q.id]; },
  hiding(id, x, y) { return (DUN[id].secrets || []).find(q => !this.found(q) && (inSecret(q, x, y + 0.3) || inSecret(q, x, y - 0.3))); },
  ready(giant) { return teamLevel() >= SPECIES[giant].giant.door; },     // is your team strong enough for this giant's door?
  state(id) { return (DUN[id].gates || []).map(g => +this.open(g.id)).join('') + (DUN[id].secrets || []).map(q => +this.found(q)).join('') + +!!G.flags['beat-flarewing']; },

  // ---- what is solid ----
  walls(n, id) {
    const D = DUN[id], P = this.plan(id), S = SQ;
    n.fill((x, y) => !canWalk(P.at(x, y)));
    (D.secrets || []).forEach(q => { if (!this.found(q)) n.box(q.box[0] * S, q.box[1] * S, q.box[2] * S, q.box[3] * S, (x, y) => inSecret(q, x / S, y / S)); });
    D.gates.forEach(g => { if (!this.open(g.id)) n.box(g.x0 * S, (g.y - 1.3) * S, g.x1 * S, g.y * S - 3); });
    const foot = (k, x, y) => { const f = FOOT[k === 'cold' ? 'd-lamp' : k]; if (!f) return; if (typeof f === 'number') n.circle(x * S, y * S - f * 0.6, f); else n.rect(x * S, y * S - f[1] / 2, f[0], f[1]); };
    D.stuff.forEach(t => foot(t[0], t[1], t[2])); (D.bowls || []).forEach(b => foot('d-bowl', b[1], b[2]));
    D.chests.forEach(c => { if (!c[4] || G.flags['beat-flarewing']) n.rect(c[0] * S, c[1] * S, 22, 14); });
    n.roomy(16);
  },

  // ---- paint it and put everything in its place ----
  paint(W, id) {
    const D = DUN[id], P = this.plan(id), S = SQ, key = 'pixel' + id;
    for (const k in DUN) if (k !== id) ['pixel' + k, ...(DUN[k].secrets || []).map(q => 'patch-' + q.id)].forEach(t => { if (W.textures.exists(t)) W.textures.remove(t); });
    makeDungeonArt(W); if (SPECIES[id] && SPECIES[id].giant) { giantArt(W, id); giantStage(W, id); }      // a giant lives here
    if (!P.L) P.shine();
    if (!W.textures.exists(key)) dotsToTexture(W, key, P.paint());
    W.ground(key);
    Object.assign(W, { flames: [], tall: [], pots: [], goldkeys: [], cracks: [], gates: [], shiny: [], hidden: {}, wayT: 0, way: null, cellNow: -1, roomNow: null });
    (D.secrets || []).forEach(q => {        // a secret room is covered with a picture of plain wall
      if (this.found(q)) return; const k = 'patch-' + q.id; if (!W.textures.exists(k)) dotsToTexture(W, k, P.sealed(q).paint(q.box));
      W.hidden[q.id] = { q, things: [], im: W.add.image(q.box[0] * S, q.box[1] * S, k).setOrigin(0).setScale(DOT).setDepth(-999) };
      if (q.crack) W.cracks.push({ q, x: q.crack[0] * S, y: q.crack[1] * S });
    });
    D.torches.forEach(t => W.sconce(t[0] * S, t[1] * S));
    D.stuff.forEach(t => W.thing(...t));
    D.pots.forEach((p, i) => W.pot(p[0], p[1], id === 'dungeon' ? 'd-pot' : 'd-urn', (D.keys || []).find(k => k[3] === 'pot' && k[1] === p[0] && k[2] === p[1])));
    D.gates.forEach(g => { if (!this.open(g.id)) W.gate(g); });
    if (D.giant) W.levelDoor(D.giant);
    (D.waves || []).forEach(w => W.water(w[0] * S, w[1] * S, w[2] * S, w[3] * S, w[4]));
    if (D.flies) W.fireflies(D.flies); if (D.rain) W.rain(D.rain);
    if (id === 'cave') W.water(39 * S, 25.2 * S, 5.4 * S, 1 * S, 7);
    if (id === 'temple') W.water(87 * S, 34.4 * S, 2.6 * S, 1.6 * S, 6);
    if (id === 'dungeon') { W.water(14 * S, 43 * S, 2 * S, 1.2 * S, 4); W.water(22 * S, 48 * S, 2 * S, 1.2 * S, 4); W.water(12.5 * S, 66 * S, 1 * S, 1.4 * S, 2); W.water(24 * S, 60 * S, 1 * S, 1.2 * S, 2); }
    W.darkness(D.look.dark || 0.62);
  },
  setup(W, id, o) {
    const D = DUN[id], S = SQ, b = D.back;
    W.exit({ x0: b[0] * S, y0: b[1] * S, x1: b[2] * S, y1: b[3] * S, ...o.out });
    D.chests.forEach(c => { if (!c[4] || G.flags['beat-flarewing']) this.chest(W, id, c); });
    (D.bowls || []).forEach((q, i) => W.bowl(q[0], q[1] * S, q[2] * S));
    (D.keys || []).forEach(k => { if (!G.flags[k[0]] && k[3] !== 'pot') W.goldkey(k[0], k[1] * S, k[2] * S); });
    W.treasures(id, D.sparkles.map(p => ({ x: p[0] * S, y: p[1] * S })), o.finds, 5);
    D.critters.forEach(c => W.critter(c[0], c[1] * S, c[2] * S, c[3]));
    (FOOT_NOTES[id] || []).forEach(n => W.spot({ x: n[0] * S, y: n[1] * S, r: 46, verb: n[2], label: n[3], when: n[5] ? () => !!G.flags['secret-' + n[5]] : undefined, run: () => W.talk(n[4]) }));
    D.stuff.forEach(t => { if (t[0] === 'd-spring') W.pool(t[1] * S, t[2] * S - 14, 48, 26, 'The healing spring! Everybody feels great again!'); });
    if (o.boss) W.rare({ x: D.boss[0] * S, y: D.boss[1] * S, still: D.boss[2] === 'still', boss: true, ...o.boss });
    if (!G.flags[o.saw]) { G.flags[o.saw] = true; W.later(700, () => UI.banner(D.title, o.hello, 5200)); }
  },
  chest(W, id, c) {
    const x = c[0] * SQ, y = c[1] * SQ, n = W.children && W.children.list.length, q = this.hiding(id, c[0], c[1]);
    W.chest({ x, y }, c[2], c[3]);
    if (!q || !W.children) return;          // it is in a secret room: nothing to see here yet
    const s = W.spots[W.spots.length - 1], w = s.when; s.when = () => this.found(q) && w(); W.hide(W.children.list[n], q);
  },
  // the nearest thing you still have to do in here
  nearest(list) { const w = window.World && World.now, h = w && w.map && w.map.delve ? w.hero : null; let best = null, bd = 1e9; list.forEach((b, i) => { const d = h ? Math.hypot(b[1] * SQ - h.x, b[2] * SQ - h.y) : i; if (d < bd) { bd = d; best = b; } }); return best; },
};

Object.assign(World.prototype, {
  // ---------- things standing around ----------
  bright(x, y) { return Delve.now.P.tint(x, y); },
  hide(im, q) { if (!q || !this.hidden[q.id]) return im; im.setVisible(false); this.hidden[q.id].things.push(im); return im; },
  thing(key, sx, sy, flip) {
    const x = sx * SQ, y = sy * SQ, art = key === 'cold' ? 'd-lamp' : key, q = Delve.hiding(this.mapId, sx, sy);
    if (key === 'd-cold') return this.thing('cold', sx, sy);
    const im = this.hide(this.add.image(x, y, 'dart', art).setOrigin(0.5, 1).setScale(DOT).setDepth(y - 8).setTint(SHINY[key] ? 0xffffff : this.bright(x, y + 8)), q);
    if (flip) im.setFlipX(true);
    if (TALL.includes(art)) this.tall.push({ im, x, y, w: im.displayWidth, h: im.displayHeight });
    if (SHINY[key] && !q) this.shiny.push({ x, y, w: im.displayWidth, h: im.displayHeight, c: SHINY[key], t: rand(0, 4) });
    if (ALIGHT[key]) { this.flame(key === 'cold' ? 'd-cold' : 'd-flame', x, y - ALIGHT[key], y - 7, q); this.hide(this.glowAt(x, y - 62, 0.55, 0.5, key === 'cold' ? 0x6fa8ff : 0), q); }
    if (key === 'd-post') this.hide(this.glowAt(x + 5, y - 56, 0.5, 0.55), q);
    return im;
  },
  glowAt(x, y, s, a, tint) { this.torch(x, y, s, a); const im = this.torches[this.torches.length - 1].im; if (tint) im.setTintFill(tint); return im; },
  flame(key, x, y, depth, q) { const im = this.hide(this.add.image(x, y, 'dart', key + '0').setOrigin(0.5, 1).setScale(DOT).setDepth(depth), q), f = { im, key, x, y, k: rand(0, 9), n: 0 }; this.flames.push(f); return f; },
  sconce(x, y) {                            // a torch on the wall
    const q = Delve.hiding(this.mapId, x / SQ, y / SQ);
    this.hide(this.add.image(x, y - 8, 'dart', 'd-torch').setOrigin(0.5, 1).setScale(DOT).setDepth(y - 6), q);
    this.flame('d-flame', x, y - 34, y - 5, q); this.hide(this.glowAt(x, y - 44, 0.62, 0.42), q);
  },
  gate(g) {
    const x = (g.x0 + g.x1) / 2 * SQ, y = g.y * SQ, im = this.add.image(x, y, 'dart', g.art).setOrigin(0.5, 1).setScale(DOT).setDepth(y - 8).setTint(0xf2f2ff), o = { ...g, x, y, im, bits: [] };
    this.gates.push(o); this.tall.push({ im, x, y, w: im.displayWidth, h: im.displayHeight });
    this.spot({ x, y: y + 24, r: 66, verb: 'LOOK', label: 'Look at the door', when: () => !o.gone && !Delve.open(g.id) && !(g.id === 'gold' && Delve.keys() >= 3), run: () => this.talk(this.doorTalk(g.id)) });
    if (g.id === 'gold') this.spot({ x, y: y + 24, r: 70, verb: 'OPEN', label: 'Use the 3 gold keys', glow: true, when: () => !o.gone && !Delve.open('gold') && Delve.keys() >= 3, run: () => { G.flags['gold-door'] = true; saveGame(); Snd.key(); this.doorBits(); } });
    this.doorBits();
  },
  doorTalk(id) {
    if (id === 'vault') return [[null, 'A thick steel door. No key hole anywhere!'], [null, 'It looks like only the Master of Purple can open this one.']];
    if (id === 'gold') { const k = Delve.keys(); return [[null, 'A golden lion guards this door. Under its chin are 3 key holes.'], [null, k ? 'You have ' + k + ' of the 3 gold keys. Follow the long halls to find the rest!' : 'Three gold keys must be hidden in the rooms around the long halls.']]; }
    const n = Delve.lit(); return [[null, 'A great wooden door. Three empty fire holes look back at you.'], [null, n ? n + ' of 3 fire bowls are burning. Find the rest!' : 'Maybe it opens when 3 old fire bowls burn somewhere down here...']];
  },
  // little flames (or keys) on the door show how far you are
  doorBits() {
    this.gates.forEach(g => {
      if (g.gone || g.id === 'vault') return; const n = g.id === 'gold' ? Delve.keys() : Delve.lit();
      while (g.bits.length < Math.min(3, n)) { const i = g.bits.length, ox = (g.id === 'gold' ? [11, 40, 69] : [16, 40, 64])[i] - 40;
        if (g.id === 'gold') g.bits.push({ im: this.add.image(g.x + ox * 2, g.y - [14, 0, 14][i] + 4, 'dart', 'd-key').setOrigin(0.5, 1).setScale(1.1).setDepth(g.y - 7) });
        else g.bits.push(this.flame('d-flame', g.x + ox * 2, g.y - 52, g.y - 7)); }
    });
  },
  bowl(flag, x, y) {
    const im = this.add.image(x, y, 'dart', 'd-bowl').setOrigin(0.5, 1).setScale(DOT).setDepth(y - 8).setTint(this.bright(x, y + 8));
    const fire = first => { this.flame('d-fire', x, y - 58, y - 7); this.glowAt(x, y - 78, 1.5, 0.95); im.setTint(0xffe6cc); if (first) { Snd.fire(); this.poof(x, y - 70, 10, 0xffa53c); this.sparkle(x, y - 70, 22); } };
    if (G.flags[flag] || Delve.open('great')) { fire(); return; }
    this.spot({ x, y: y + 12, r: 62, verb: 'LIGHT', label: 'Light the fire bowl', glow: true, when: () => !G.flags[flag], run: () => {
      G.flags[flag] = true; saveGame(); fire(true); this.hero.hop(190); const n = Delve.lit();
      UI.toast(n < 3 ? 'The old fire bowl burns again! ' + n + ' of 3' : 'All 3 fire bowls are burning!', 'flame'); this.goal(true);
    } });
  },
  goldkey(flag, x, y) { const im = this.add.image(x, y, 'dart', 'd-key').setOrigin(0.5, 1).setScale(DOT).setDepth(y); this.goldkeys.push({ flag, x, y, im, sh: this.add.image(x, y, 'shadow').setDepth(-50).setScale(0.5, 0.2).setAlpha(0.5), t: 0 }); },
  pot(sx, sy, art, key) { const x = sx * SQ, y = sy * SQ, q = Delve.hiding(this.mapId, sx, sy); this.pots.push({ x, y, art, q, key: key && !G.flags[key[0]] ? key[0] : null, im: this.hide(this.add.image(x, y, 'dart', art).setOrigin(0.5, 1).setScale(DOT).setDepth(y - 4).setTint(this.bright(x, y)), q) }); },

  // ---------- every frame, only in the big dungeons ----------
  delving(dt, live) {
    const h = this.hero, D = this.map.delve;
    for (const f of this.flames) { if (!f.im.visible || !this.onScreen(f.x, f.y, 90)) continue; const n = ((this.clock * 9 + f.k) | 0) & 3; if (n !== f.n) { f.n = n; f.im.setFrame(f.key + n); } }
    for (const t of this.tall) { if (!t.im.visible || !this.onScreen(t.x, t.y, 160)) continue; const on = h.y < t.y - 14 && h.y > t.y - t.h * 0.95 && Math.abs(h.x - t.x) < t.w / 2 + 12; t.im.alpha += ((on ? 0.42 : 1) - t.im.alpha) * Math.min(1, dt * 9); }
    if (!REDUCED) for (const s of this.shiny) if ((s.t -= dt) < 0) { s.t = rand(1.2, 5); if (this.onScreen(s.x, s.y)) this.twinkle(s.x + rand(-0.4, 0.4) * s.w, s.y - rand(0.15, 0.95) * s.h, s.c); }
    for (const k of this.goldkeys) { k.t += dt; k.im.setPosition(k.x, k.y - 14 - Math.sin(k.t * 3) * 6).setScale(DOT * Math.max(0.15, Math.abs(Math.cos(k.t * 1.7))), DOT); if (Math.random() < dt * 5) this.twinkle(k.x + rand(-16, 16), k.y - rand(10, 60), 0xffe27a); }
    if (!live) return;

    for (let i = this.goldkeys.length - 1; i >= 0; i--) {
      const k = this.goldkeys[i]; if (k.t < 0.5 || Math.hypot(k.x - h.x, k.y - h.y) > 38) continue;
      this.goldkeys.splice(i, 1); k.im.destroy(); k.sh.destroy(); G.flags[k.flag] = true; saveGame(); Snd.key(); h.hop(200); this.sparkle(k.x, k.y - 30, 26); this.float(k.x, k.y - 60, 'GOLD KEY!', '#ffd84a', 1.4);
      const n = Delve.keys(); UI.toast('You found a gold key! ' + n + ' of 3' + (n > 2 ? '. Now open the great gold door!' : ''), 'star'); this.doorBits(); this.goal(true);
    }
    for (let i = this.pots.length - 1; i >= 0; i--) {
      const p = this.pots[i]; if (p.q && !Delve.found(p.q)) continue; const dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < 90 && !G.flags['tip-pot']) { G.flags['tip-pot'] = true; UI.toast('POUNCE on a pot to smash it!', 'star', null, 5000); }
      if (this.dashing && d < 46) { this.pots.splice(i, 1); this.smash(p); } else if (d < 25) this.nav.move(h, dx / d * (25 - d), dy / d * (25 - d), HERO_R);
    }
    for (let i = this.cracks.length - 1; i >= 0; i--) {
      const c = this.cracks[i], d = Math.hypot(h.x - c.x, h.y - c.y);
      if (d < 92 && !G.flags['tip-crack']) { G.flags['tip-crack'] = true; Snd.notice(); UI.toast('This wall has a big crack. POUNCE on it!', 'star', null, 6000); }
      if (this.dashing && d < 60) { this.cracks.splice(i, 1); this.breakWall(c); }
    }
    const g = this.gates.find(q => !q.gone && Delve.open(q.id)); if (g) this.openGate(g);
    // where are you? colour in the little map, and say the name of a new room
    if (this.doorNow) { const o = this.doorNow, on = Delve.ready(o.id); if (on !== o.on) { o.on = on; o.num.setColor(on ? '#ffe27a' : '#8fc0ff'); o.shine.im.setTintFill(on ? 0xffb02e : 0x3f86ff); o.shine.a = on ? 0.42 : 0.24; } if (on) o.num.setScale((1 + Math.sin(this.clock * 5) * 0.09) / 3); }
    const c = Math.floor(h.y / SQ / 3) * Math.ceil(this.map.w / SQ / 3) + Math.floor(h.x / SQ / 3);
    if (c !== this.cellNow) { this.cellNow = c; if (this.beenHere(c)) this.drawMap(); }
    const x = h.x / SQ, y = h.y / SQ, r = D.areas.findIndex(a => x > a[1] && x < a[3] && y > a[2] && y < a[4]), room = r < 0 ? -1 : D.areas.findIndex(a => a[0] === D.areas[r][0]);
    if (room >= 0 && room !== this.roomNow) { const k = 'rooms-' + this.mapId, L = String.fromCharCode(97 + room), was = G.flags[k] || ''; if (!was.includes(L)) { G.flags[k] = was + L; this.drawMap(); if (this.roomNow != null) UI.banner(D.areas[room][0], '', 1900, true); } this.roomNow = room; }
  },
  twinkle(x, y, c) { const im = this.add.image(x, y, 'spark').setDepth(5400).setTint(c).setScale(0); this.tweens.add({ targets: im, scale: rand(0.16, 0.34), angle: 60, duration: 220, yoyo: true, onComplete: () => im.destroy() }); },

  // ---------- smash! ----------
  smash(p) {
    p.im.destroy(); Snd.smash(); this.dust(p.x, p.y, 1.4); this.dust(p.x - 6, p.y + 2, 1.1);
    for (let i = 0; i < 7; i++) this.chip('dart', p.art === 'd-pot' ? 'd-chip1' : 'd-chip2', p.x, p.y - 16);
    if (p.key) { this.goldkey(p.key, p.x, p.y); Snd.secret(); UI.toast('There it is! The gold key!', 'star'); return; }
    const r = Math.random(); if (r < 0.44) { const n = r < 0.14 ? 3 : 1; addItem('berry', n); this.float(p.x, p.y - 34, '+' + n + (n > 1 ? ' BERRIES' : ' BERRY'), '#ff9d7a'); for (let i = 0; i < n; i++) this.fling('berry', p.x, p.y - 14, 0.6); this.count('berries', n); UI.bag(); }
    else if (r < 0.52) this.give({ [r < 0.49 ? 'bigberry' : 'honey']: 1 }, p.x, p.y);
  },
  chip(tex, frame, x, y, s) { const im = this.add.image(x + rand(-8, 8), y + rand(-10, 8), tex, frame).setScale(s || DOT).setDepth(6000), to = x + rand(-58, 58); this.tweens.add({ targets: im, x: to, angle: rand(-260, 260), duration: 520 }); this.tweens.add({ targets: im, y: y - rand(14, 44), duration: 180, ease: 'Quad.out', onComplete: () => this.tweens.add({ targets: im, y: y + rand(8, 26), duration: 300, ease: 'Quad.in', onComplete: () => this.tweens.add({ targets: im, alpha: 0, delay: 500, duration: 260, onComplete: () => im.destroy() }) }) }); },
  breakWall(c) {
    G.flags['secret-' + c.q.id] = true; saveGame(); Snd.crack(); Snd.smash(); if (!REDUCED) this.cameras.main.shake(260, 0.006);
    const x = c.x, y = c.y - 24; this.poof(x, y, 14, 0xcfd6ea); for (let i = 0; i < 12; i++) this.chip('dart', this.mapId === 'dungeon' ? 'd-chip3' : 'd-chip4', x, y, rand(2, 3.4));
    this.reveal(c.q); this.later(420, () => { Snd.secret(); this.sparkle(this.hero.x, this.hero.y - 40, 22); UI.toast('You found a SECRET ROOM!', 'star', null, 4200); });
  },
  reveal(q) { const H = this.hidden[q.id]; if (!H) return; delete this.hidden[q.id]; H.things.forEach(t => t.setVisible(true)); this.tweens.add({ targets: H.im, alpha: 0, duration: 260, onComplete: () => H.im.destroy() }); this.rewall(); this.drawMap(); },
  rewall() { const M = this.map, n = new Nav(M.w, M.h, 8); M.walls(n); n.build(); n.state = Delve.state(this.mapId); NAVS[this.mapId] = this.nav = n; this.way = null; this.wayT = 0; },

  // ---------- a big door slides into the ground ----------
  openGate(g) {
    g.gone = true; this.busy = 'look'; this.vx = this.vy = 0; Pad.clear(); UI.prompt(null); this.near = null; this.eye = { x: g.x, y: g.y - 20 };
    const w = g.im.width, H = g.im.height, o = { k: 0 }, q = (this.map.delve.secrets || []).find(s => s.id === g.id);
    this.later(REDUCED ? 200 : 900, () => {
      Snd.rumble(); if (!REDUCED) this.cameras.main.shake(1250, 0.0035);
      this.tweens.add({ targets: o, k: 1, duration: 1300, ease: 'Sine.in', onUpdate: () => {
        const d = Math.round(o.k * H); g.im.setCrop(0, 0, w, H - d); g.im.y = g.y + d * DOT; g.bits.forEach(b => { b.im.y += 0; b.im.setAlpha(Math.max(0, 1 - o.k * 2.4)); });
        if (Math.random() < 0.5) this.dust(g.x + rand(-0.5, 0.5) * w * DOT, g.y + 4, 1.5);
      }, onComplete: () => {
        g.im.setVisible(false); g.bits.forEach(b => b.im.setVisible(false)); this.tall = this.tall.filter(t => t.im !== g.im); if (q) this.reveal(q); else this.rewall(); Snd.secret(); this.sparkle(g.x, g.y - 40, 24);
        this.later(620, () => { this.eye = null; this.later(REDUCED ? 60 : 520, () => { this.busy = null; UI.toast({ great: 'The great door is open!', vault: 'The treasure vault is open!', gold: 'The gold door is open! Somebody big is snoring in there...' }[g.id], 'star', null, 4600); this.goal(true); }); });
      } });
    });
  },
  // ---------- the door of a giant: it only opens for a strong team ----------
  levelDoor(g) {
    const x = g.x * SQ, y = g.y * SQ, need = SPECIES[g.id].giant.door, pic = (key, z) => this.add.image(x, y, 'dart', key).setOrigin(0.5, 1).setScale(DOT).setDepth(z), o = { ...g, x, y, need };
    pic('d-arch', y - 11).setTint(0xe4e8fa); this.glowAt(x, y - 132, 0.34, 0.55, 0xffa53c);          // two eyes over the door
    if (G.flags['door-' + g.id]) return this.doorway(o);
    o.slab = pic('d-slab', y - 10).setTint(0xc9d0ee); o.num = this.label(x, y - 53, String(need), '#8fc0ff', 26).setDepth(y - 9); o.word = this.label(x, y - 101, 'LEVEL', '#dfe9ff', 13).setDepth(y - 9);
    this.glowAt(x, y - 52, 0.62, 0.24, 0x3f86ff); o.shine = this.torches[this.torches.length - 1]; this.doorNow = o;
    this.spot({ x, y: y + 24, r: 74, verb: 'LOOK', label: 'Look at the giant door', when: () => !o.gone && !Delve.ready(o.id), run: () => this.talk([[null, 'A giant stone door! The number ' + need + ' glows on it.'], [null, 'Your TEAM LEVEL is ' + teamLevel() + '. (That is your 3 strongest friends, shared out evenly.)'], [null, 'It opens at TEAM LEVEL ' + need + '. You never HAVE to go in... but something GOOD is in there!']]) });
    this.spot({ x, y: y + 24, r: 74, verb: 'OPEN', label: 'Open the giant door', glow: true, when: () => !o.gone && Delve.ready(o.id), run: () => this.openLevelDoor(o) });
  },
  doorway(o) { this.exit({ x0: o.x - 42, y0: o.y - 14, x1: o.x + 42, y1: o.y + 20, to: o.id, ...startOf(o.id) }); this.glowAt(o.x, o.y - 40, 1, 0.55, 0x6fa8ff); },
  openLevelDoor(o) {
    o.gone = true; G.flags['door-' + o.id] = G.flags['tell-' + o.id] = true; saveGame(); Snd.key(); this.busy = 'look'; this.vx = this.vy = 0; Pad.clear(); UI.prompt(null); this.near = null; this.eye = { x: o.x, y: o.y - 30 };
    const w = o.slab.width, H = o.slab.height, k = { k: 0 }; o.num.setColor('#ffe27a'); this.sparkle(o.x, o.y - 52, 18); if (this.hero.y < o.y + 40) { const p = this.nav.nudge(this.hero.x, o.y + 44, HERO_R); this.hero.x = p.x; this.hero.y = p.y; } this.hero.look(0, -1);
    this.later(REDUCED ? 200 : 800, () => {
      Snd.rumble(); if (!REDUCED) this.cameras.main.shake(1900, 0.004);
      this.tweens.add({ targets: k, k: 1, duration: 1900, ease: 'Sine.in', onUpdate: () => {
        const d = Math.round(k.k * H); o.slab.setCrop(0, 0, w, H - d); o.slab.y = o.y + d * DOT; [[o.num, 53], [o.word, 101]].forEach(([t, up]) => { t.y = o.y - up + d * DOT; t.setAlpha(clampN((up - 12 - d * DOT) / 14, 0, 1)); }); o.shine.a = 0.24 * (1 - k.k);
        if (Math.random() < 0.6) this.dust(o.x + rand(-76, 76), o.y + 4, 1.6);
      }, onComplete: () => {
        [o.slab, o.num, o.word].forEach(t => t.setVisible(false)); this.doorNow = null; this.later(500, () => { Snd.roar(); if (!REDUCED) this.cameras.main.shake(500, 0.006); this.crew.forEach(b => { b.pup.hop(190); this.emote(b.pup, '!', 0.7); }); this.hero.hop(150); });
        this.later(1500, () => { this.eye = null; this.doorway(o); this.busy = null; UI.toast('The giant door is open! Something BIG is breathing in there...', 'star', null, 5200); this.goal(true); });
      } });
    });
  },
  // the king leaves a treasure behind
  kingChest() { const c = this.map.delve.chests.find(q => q[4]); if (!c || this.mapId !== 'temple' || G.flags[c[2]] || this.spots.some(s => s.x === c[0] * SQ && s.label === 'Open the chest')) return; Delve.chest(this, this.mapId, c); this.rewall(); this.poof(c[0] * SQ, c[1] * SQ - 10, 14, 0xffe27a); Snd.secret(); },

  // ---------- the little map fills in as you go ----------
  beenHere(c) {
    const k = 'map-' + this.mapId, i = c / 6 | 0, abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-'; let s = G.flags[k] || ''; while (s.length <= i) s += 'A';
    const v = abc.indexOf(s[i]), n = v | (1 << (c % 6)); if (n === v && this.fog) return false; G.flags[k] = s.slice(0, i) + abc[n] + s.slice(i + 1); return true;
  },
  drawMap() {
    const id = this.mapId, D = this.map.delve, abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-', cols = Math.ceil(this.map.w / SQ / 3), cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const m = Delve.now.mini || (Delve.now.mini = Delve.now.P.mini()), K = 2, W = m.w * K, H = m.h * K, k = W / (this.map.w / SQ);
    const base = cv(m.w, m.h), bg = base.getContext('2d'), im = bg.createImageData(m.w, m.h); new Uint32Array(im.data.buffer).set(m.dots); bg.putImageData(im, 0, 0);
    bg.fillStyle = D.look.map.wall; const u = m.w / (this.map.w / SQ); (D.secrets || []).forEach(q => { if (!Delve.found(q)) q.shapes.forEach(s => { if (s[0] === 'room') bg.fillRect(s[2] * u, s[3] * u, (s[4] - s[2]) * u, (s[5] - s[3]) * u); else bg.fillRect((s[2] - s[4] * 1.3) * u, (s[3] - s[5] * 1.3) * u, s[4] * 2.6 * u, s[5] * 2.6 * u); }); });
    const fog = cv(W, H), f = fog.getContext('2d'); f.fillStyle = '#070b1c'; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'destination-out';
    const s = G.flags['map-' + id] || ''; for (let i = 0; i < s.length * 6; i++) if (abc.indexOf(s[i / 6 | 0]) >> (i % 6) & 1) { const x = (i % cols * 3 + 1.5) * k, y = ((i / cols | 0) * 3 + 1.5) * k, r = 6.5 * k, g = f.createRadialGradient(x, y, r * 0.6, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(x - r, y - r, r * 2, r * 2); }
    f.fillStyle = '#000'; [...(G.flags['rooms-' + id] || '')].forEach(L => { const a = D.areas[L.charCodeAt(0) - 97]; if (a && D.areas.filter(b => b[0] === a[0]).length === 1) f.fillRect((a[1] - 1) * k, (a[2] - 2) * k, (a[3] - a[1] + 2) * k, (a[4] - a[2] + 3) * k); });
    const out = cv(W, H), g = out.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0, W, H); g.drawImage(fog, 0, 0); this.fog = true;
    UI.place(this.map, out); if (this.target) UI.mapGoal(this.target.x / this.map.w, this.target.y / this.map.h);
  },

  // ---------- which way? (round the corners, not through the walls) ----------
  flow(tx, ty) {                            // like water spreading out from the goal: how far is every spot on the floor?
    const C = 16, W = Math.ceil(this.map.w / C), H = Math.ceil(this.map.h / C), n = this.nav, a = clampN(tx / C | 0, 0, W - 1), b = clampN(ty / C | 0, 0, H - 1), key = a + ',' + b + ',' + this.pots.length;
    if (this._flow && this._flow.key === key && this._flow.n === n) return this._flow;
    const d = new Uint16Array(W * H).fill(65535), q = new Int32Array(W * H), shut = new Uint8Array(W * H); let end = 0;
    this.pots.forEach(p => { const x = p.x / C | 0, y = p.y / C | 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (Math.hypot((x + i + 0.5) * C - p.x, (y + j + 0.5) * C - p.y) < 27) shut[(y + j) * W + x + i] = 1; });
    const ok = i => !shut[i] && n.dist((i % W + 0.5) * C, ((i / W | 0) + 0.5) * C) >= HERO_R;
    for (let r = 0; r < 8 && !end; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = a + i, y = b + j, o = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && d[o] && ok(o)) { d[o] = 0; q[end++] = o; } }
    for (let i = 0; i < end; i++) { const o = q[i], x = o % W, e = d[o] + 1; for (let k = 0; k < 4; k++) { const p = k === 0 ? (x ? o - 1 : -1) : (k === 1 ? (x < W - 1 ? o + 1 : -1) : (k === 2 ? o - W : o + W)); if (p >= 0 && p < d.length && d[p] === 65535 && ok(p)) { d[p] = e; q[end++] = p; } } }
    return this._flow = { key, n, d, W, C };
  },
  // can you walk straight there? (the first little step does not count: you may be leaning on something)
  clearWay(ax, ay, bx, by, r) {
    const vx = bx - ax, vy = by - ay, l = Math.hypot(vx, vy) || 1, n = Math.ceil(l / 8);
    for (let i = 1; i <= n; i++) if (l * i / n > 14 && this.nav.dist(ax + vx * i / n, ay + vy * i / n) < (r || HERO_R)) return false;
    return !this.pots.some(p => { const k = clampN(((p.x - ax) * vx + (p.y - ay) * vy) / l / l, 0, 1); return Math.hypot(ax + vx * k - p.x, ay + vy * k - p.y) < 26 && k * l > 8; });
  },
  wayTo(tx, ty) {
    const h = this.hero, { d, W, C } = this.flow(tx, ty), x0 = h.x / C | 0, y0 = h.y / C | 0, spot = o => ({ x: (o % W + 0.5) * C, y: ((o / W | 0) + 0.5) * C }); let at = -1, low = 1e9;
    for (const R of [2, 5]) if (at < 0) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {     // step onto the path at the best place you can really reach
      const o = (y0 + j) * W + x0 + i; if (o < 0 || o >= d.length || d[o] === 65535) continue;
      const q = spot(o), c = d[o] * C + Math.hypot(q.x - h.x, q.y - h.y) + (this.clearWay(h.x, h.y, q.x, q.y, 8) ? 0 : 300); if (c < low) { low = c; at = o; }
    }
    if (at < 0) return { x: tx, y: ty, far: 0, lost: true };
    const steps = d[at]; let aim = null, miss = 0;
    for (let i = 0; i < 70; i++) {
      const q = spot(at), l = Math.hypot(q.x - h.x, q.y - h.y); if (!aim ? l > 24 : (i & 1) === 0) { if (!aim || this.clearWay(h.x, h.y, q.x, q.y)) { aim = q; miss = 0; } else if (++miss > 5) break; }
      const x = at % W; let nx = at; for (const p of [x ? at - 1 : at, x < W - 1 ? at + 1 : at, at - W, at + W]) if (p >= 0 && p < d.length && d[p] < d[nx]) nx = p;
      if (nx === at) break; at = nx;
    }
    if (!aim || this.clearWay(h.x, h.y, tx, ty)) aim = { x: tx, y: ty };
    return { ...aim, far: steps * C };
  },
});
