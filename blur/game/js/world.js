// ============================================================
// THE WORLD. One scene that can be any place in maps.js.
// Hold a direction: you walk, then after a moment you RUN.
// Tap SPACE (or the round button): talk, open, or POUNCE.
// ============================================================
const WALK = 205, RUN = 335, DASH = 660, DASH_TIME = 0.2, DASH_REST = 0.42, HERO_R = 12;
const NAVS = {};                 // wall grids, made once per map
const TREASURE = {};             // sparkles you have not found yet
const BUSH_GROWS = 120000;       // a picked bush has berries again after 2 minutes
const BUILD = {
  forest: s => buildPixelForest(s), desert: s => buildDesert(s),
};
const BOSS_TALK = {
  purple: [['purple', 'WHO dares walk into my throne room?'], ['purple', 'These ruins were mine before your village even had a name!'], ['purple', 'So. Show me what your friends can do.']],
  flarewing: [[null, 'The altar flares up. Something HUGE opens its wings!']],
};
// the giants talk big. What you say back is almost what David said! (1 Samuel 17:43-45)
const GIANT_TALK = {
  goliath: h => [['goliath', 'HA HA HA! Look at you! Am I a DOG, that you come at me with STICKS?'], [h, 'You have a sword and a spear. But God is on my side. And so are my friends!'], ['goliath', 'Then come over here, little one!']],
  behemoth: h => [[null, 'The ground shakes. THUMP. THUMP. THUMP.'], [null, 'BEHEMOTH lifts its head out of the reeds. Its tail swings like a CEDAR TREE!'], [h, 'Wow. It is so BIG! But the one who made it made us, too. Ready, everybody?']],
  leviathan: h => [[null, 'The water goes dark. Two eyes open, bright like the morning sun.'], [null, 'Smoke comes out of its nose, like from a boiling pot!'], [h, 'Nobody ever caught you with a fish hook. Good thing I brought my friends!']],
};
const GIANT_AGAIN = {
  goliath: h => [['goliath', 'YOU. With the little friends. My head STILL hurts!'], ['goliath', 'One more time. And today I put my helmet on RIGHT.']],
  behemoth: () => [[null, 'BEHEMOTH sniffs at you. It remembers you! It scrapes the ground with one foot.']],
  leviathan: () => [[null, 'The water goes flat. It was waiting for you.']],
};
const BOSS_AGAIN = {
  purple: [['purple', 'You again?! Hm. Nobody ever comes BACK to see me...'], ['purple', 'Show me you are still strong. Then maybe... we can talk.']],
};
const pickOne = a => a[Math.floor(Math.random() * a.length)];

class World extends Phaser.Scene {
  constructor() { super('World'); }
  init(d) { this.want = d || {}; }

  create() {
    World.now = this;
    const id = this.mapId = this.want.map || 'church', M = this.map = MAPS[id];
    Walks.tidy(id);
    this.clock = 0; this.busy = 'arriving'; this.grace = 0; this.near = null; this.goalT = 0; this.saveT = 0; this.spawnT = 0; this.punch = 0;
    this.spots = []; this.props = []; this.wilds = []; this.bushes = []; this.exits = []; this.pools = []; this.fx = []; this.finds = []; this.trees = []; this.drift = []; this.torches = []; this.crew = []; this.rares = []; this.napT = 1;
    this.dir = { x: 0, y: 1 }; this.vx = 0; this.vy = 0; this.speed = 0; this.going = 0; this.dashT = 0; this.dashRest = 0; this.after = 0; this.idle = 0;
    this.dark = null; this.halo = null; this.foe = null; this.lock = true; this.awake = false; this.eye = null; this.gaze = 0; this.way = null; this.fog = false;
    if (M.delve) this.dir = { x: 0, y: -1 };
    if (id === 'church') G.defeatedThisVisit = {};         // a rest at the church: everybody is up again
    if (BUILD[id]) BUILD[id](this);
    const st = M.delve ? Delve.state(id) : '';             // which doors are open? walls change with them
    if (!NAVS[id] || NAVS[id].state !== st) { const n = new Nav(M.w, M.h, 8); M.walls(n); NAVS[id] = n.build(); n.state = st; }
    this.nav = NAVS[id];
    this.cameras.main.setBackgroundColor(M.bg);

    const at = this.nav.nudge(this.want.x != null ? this.want.x : M.start.x, this.want.y != null ? this.want.y : M.start.y, HERO_R);
    this.hero = new Puppet(this, smallKey(G.hero), HERO_H, at.x, at.y, { to: M.delve ? 180 : 0, runAt: 265 });
    this.look = { x: 0, y: 0 }; this.cx = at.x; this.cy = at.y - 26;
    this.arrow = this.add.image(0, 0, 'arrow').setDepth(6400).setVisible(false);
    this.pin = this.add.image(0, 0, 'arrow').setDepth(6400).setAngle(90).setVisible(false);

    M.paint(this);
    M.setup(this);
    this.crewChanged(at.x, at.y);
    if (M.commons) for (let i = 0; i < M.wildMax; i++) this.spawnWild(true);

    this.events.off('wake'); this.events.on('wake', (sys, d) => this.back(d || {}));
    this.events.once('shutdown', () => { this.events.off('wake'); });
    UI.mode('world'); this.fit(); this.camera(1);
    if (M.delve) this.drawMap(); else UI.place(M, this.textures.exists(M.tex || '') ? this.textures.get(M.tex).getSourceImage() : null);
    UI.crew(); this.goal(true);
    Snd.song(M.song);
    G.at = placeAt(id, at.x, at.y); saveGame();
    this.time.delayedCall(60, () => { this.busy = null; UI.iris('open', this.heroAt()); });
  }

  // ---------- size + camera ----------
  fit() {
    const v = UI.view(), cam = this.cameras.main, M = this.map;
    cam.setViewport(0, 0, Math.max(1, Math.round(v.w * v.res)), Math.max(1, Math.round(v.h * v.res)));
    let z = Math.max(1, Math.round(Math.min(v.h / 540, v.w / 440) * v.res * 2) / 2);
    this.baseZoom = Math.max(z, cam.width / M.w, cam.height / M.h);
    this.unit = this.baseZoom / v.res;                     // screen pixels per world step
    this.textSize = Math.max(11, 13.5 / this.unit);        // so letters are never tiny
  }
  camera(dt) {
    const cam = this.cameras.main, h = this.hero;
    this.look.x += (this.vx / RUN * 78 - this.look.x) * Math.min(1, dt * 2.4);
    this.look.y += (this.vy / RUN * 56 - this.look.y) * Math.min(1, dt * 2.4);
    let e = this.eye; const k = 1 - Math.exp(-dt * (e ? (REDUCED ? 99 : 5) : 8));      // eye: look at something far away for a moment
    if (!e && this.map.delve && SPECIES[this.mapId]) { const w = this.wilds.find(q => q.boss && !q.gone), d = w ? Math.hypot(w.x - h.x, w.y - h.y) : 999, f = clampN((460 - d) / 190, 0, 1) * 0.6; if (f) e = { x: h.x + (w.x - h.x) * f, y: h.y - 26 + (w.y - 74 - h.y) * f }; }      // a giant is close: lean back and look up at him
    this.cx += ((e ? e.x : h.x + this.look.x) - this.cx) * k; this.cy += ((e ? e.y : h.y - 26 + this.look.y) - this.cy) * k;
    const z = this.baseZoom * (1 + this.punch * 0.3), hw = cam.width / z / 2, hh = cam.height / z / 2;
    const x = this.map.w <= hw * 2 ? this.map.w / 2 : clampN(this.cx, hw, this.map.w - hw);
    const y = this.map.h <= hh * 2 ? this.map.h / 2 : clampN(this.cy, hh, this.map.h - hh);
    if (z !== cam.zoom) cam.setZoom(z);
    cam.centerOn(Math.round(x * z) / z, Math.round(y * z) / z);
    this.view = { x0: x - hw, y0: y - hh, x1: x + hw, y1: y + hh, x, y, hw, hh };
  }
  onScreen(x, y, m) { m = m || 40; const v = this.view; return !!v && x > v.x0 - m && x < v.x1 + m && y > v.y0 - m && y < v.y1 + m; }
  screenAt(x, y) { const v = this.view; return { x: (x - v.x0) * this.unit, y: (y - v.y0) * this.unit }; }
  heroAt() { return this.screenAt(this.hero.x, this.hero.y - 30); }
  get dashing() { return this.dashT > 0 || this.after > 0; }

  // ---------- every frame ----------
  update(time, ms) {
    const dt = Math.min(0.05, ms / 1000), h = this.hero;
    this.clock += dt;
    const live = !this.busy && !UI.open;
    this.steer(dt, live);
    this.follow(dt);
    this.props.forEach(p => this.prop(p, dt));
    for (let i = this.wilds.length - 1; i >= 0; i--) { const w = this.wilds[i]; if (w.gone) this.wilds.splice(i, 1); else if (this.map.delve && !w.key && Math.abs(w.x - h.x) + Math.abs(w.y - h.y) > 1300) { w.d = 9999; if (w.tag) w.tag.setVisible(false); } else w.update(dt, live); }
    if (live) {
      if (this.going > 0.3) this.awake = true;           // nobody hunts you until you have had a look around
      this.grace = Math.max(0, this.grace - dt);
      this.bump(); this.touchThings(dt); this.doors(); this.spawner(dt); this.naps(dt);
      this.goalT -= dt; if (this.goalT <= 0) this.goal();
      this.saveT += dt; if (this.saveT > 5) { this.saveT = 0; G.at = placeAt(this.mapId, h.x, h.y); saveGame(); }
    }
    h.alpha = this.grace > 0 && Math.sin(this.clock * 34) > 0 ? 0.5 : 1;
    if (this.busy === 'fight') this.punch = Math.min(1, this.punch + dt * 2.4); else this.punch = 0;
    this.camera(dt);
    this.effects(dt);
    if (this.map.delve) this.delving(dt, live);
    this.arrows(dt, live);
    UI.mapDot(h.x / this.map.w, h.y / this.map.h);
  }

  steer(dt, live) {
    const h = this.hero, v = live ? Pad.vec() : { x: 0, y: 0, len: 0 };
    this.dashRest = Math.max(0, this.dashRest - dt); this.after = Math.max(0, this.after - dt);
    const pushing = v.len > 0.15;
    if (pushing) { this.dir = { x: v.x / v.len, y: v.y / v.len }; this.going += dt; h.look(v.x, v.y); this.idle = 0; } else { this.going = 0; this.idle += dt; if (live && this.idle > 2.6) h.look(0, 1); }
    if (this.dashT > 0 && live) {
      this.dashT -= dt;
      this.vx = this.dashDir.x * DASH; this.vy = this.dashDir.y * DASH;
      if ((this.ghostT -= dt) <= 0) { this.ghostT = 0.028; this.ghost(h.img); }
      if (this.dashT <= 0) { this.after = 0.09; this.vx *= 0.5; this.vy *= 0.5; h.sqv += 5; this.dust(h.x, h.y, 1.2); Snd.land(); }
    } else {
      const ramp = clampN((this.going - 0.12) / 0.5, 0, 1), top = pushing ? (WALK + (RUN - WALK) * ramp) * Math.max(0.42, v.len) : 0;
      const k = Math.min(1, dt * (pushing ? 13 : 18));
      this.vx += ((pushing ? this.dir.x * top : 0) - this.vx) * k; this.vy += ((pushing ? this.dir.y * top : 0) - this.vy) * k;
      if (!pushing && Math.hypot(this.vx, this.vy) < 9) this.vx = this.vy = 0;
    }
    const bx = h.x, by = h.y;
    if (live && (this.vx || this.vy)) this.nav.move(h, this.vx * dt, this.vy * dt, HERO_R);
    if (!live) { this.vx = this.vy = 0; }
    const moved = Math.hypot(h.x - bx, h.y - by);
    if (dt > 0) {
      this.speed = moved / dt;
      // walls really stop you: your speed is however far you got
      if (this.dashT <= 0 && live) { const rx = (h.x - bx) / dt, ry = (h.y - by) / dt; if (Math.hypot(rx, ry) < Math.hypot(this.vx, this.vy) * 0.6) { this.vx = rx; this.vy = ry; this.going = Math.min(this.going, 0.2); } }
    }
    h.animate(dt, this.dashT > 0 ? 0 : moved, this.vx, this.vy);
    if (h.stepped && this.speed > 40) { const run = this.speed > 265; Snd.step(this.map.delve ? this.stepOn(h.x, h.y) : (this.onWood(h.x, h.y) ? 'wood' : this.map.ground), run); if (run) this.dust(h.x - this.dir.x * 8, h.y, 0.8); }
  }
  stepOn(x, y) { const s = Delve.now.P.at(x, y); return s === MAT.plank || s === MAT.across || s === MAT.along ? 'wood' : (s === MAT.dune || s === MAT.dirt ? 'sand' : (s === MAT.grass ? 'grass' : 'stone')); }
  onWood(x, y) { return this.mapId === 'forest' && Math.abs(y - riverY(x)) < 44; }

  press() {
    if (this.busy || UI.open) return;
    if (this.near) { const s = this.near; Snd.select(); this.vx = this.vy = 0; if (Math.abs(s.x - this.hero.x) + Math.abs(s.y - this.hero.y) > 4) this.hero.look(s.x - this.hero.x, s.y - this.hero.y); s.run(); return; }
    if (this.dashT > 0 || this.dashRest > 0) return;
    // leap the way you face, and curve a little toward a creature that is nearly in front of you
    let d = { x: this.dir.x, y: this.dir.y }, best = 0.72;
    for (const w of this.wilds) {
      if (w.d > 175 || (!w.touch && !w.rock)) continue;
      const c = ((w.x - this.hero.x) * this.dir.x + (w.y - this.hero.y) * this.dir.y) / (w.d || 1);
      if (c > best) { best = c; d = { x: (w.x - this.hero.x) / w.d, y: (w.y - this.hero.y) / w.d }; }
    }
    this.dashDir = d; this.dashT = DASH_TIME; this.dashRest = DASH_TIME + DASH_REST; this.ghostT = 0;
    this.hero.look(d.x, d.y);
    this.hero.vz = 105; this.hero.z = Math.max(this.hero.z, 0.1); this.hero.sqv -= 5;
    this.dust(this.hero.x, this.hero.y, 1.3); Snd.dash();
  }

  // ---------- friends walk in your footsteps ----------
  crewChanged(x, y) {
    UI.crew();
    const want = G.team.filter(c => c.hp > 0).slice(0, 3);
    const spots = this.crew.map(b => ({ x: b.pup.x, y: b.pup.y }));
    this.crew.forEach(b => b.pup.destroy());
    this.crew = want.map((c, i) => {
      const p = spots[i] || { x: x != null ? x : this.hero.x, y: y != null ? y : this.hero.y };
      return { c, pup: new Puppet(this, smallKey(c.id), worldHeight(c.id) * 0.9, p.x, p.y, { runAt: 265 }) };
    });
    if (!this.trail || x != null) {                       // arriving: friends line up beside you, wherever there is room
      const hx = x != null ? x : this.hero.x, hy = y != null ? y : this.hero.y; let best = null;
      [[-1, 0.12], [1, 0.12], [-0.8, 0.6], [0.8, 0.6], [-0.8, -0.6], [0.8, -0.6], [0, 1], [0, -1]].forEach(d => { let n = 0; while (n < 150 && this.nav.free(hx + d[0] * (n + 10), hy + d[1] * (n + 10), 11)) n += 10; if (!best || n > best.n + 30) best = { d, n }; });
      this.trail = []; for (let r = best.n, i = 0; r >= 0; r -= 10, i++) this.trail.push({ x: hx + best.d[0] * r, y: hy + best.d[1] * r, d: i * 10 });
      if (this.trail.length < 2) this.trail.unshift({ x: hx, y: hy, d: -1 });
    }
    const head = this.trail[this.trail.length - 1].d;
    this.crew.forEach((b, i) => {
      if (b.at == null) b.at = Math.max(this.trail[0].d, head - 54 - i * 42);
      if (x != null) { const q = this.trail.reduce((m, t) => Math.abs(t.d - b.at) < Math.abs(m.d - b.at) ? t : m); b.pup.x = q.x; b.pup.y = q.y; }
    });
  }
  follow(dt) {
    const h = this.hero, T = this.trail; let last = T[T.length - 1];
    const s = Math.hypot(h.x - last.x, h.y - last.y);
    if (s > 5) { T.push(last = { x: h.x, y: h.y, d: last.d + s }); while (T.length > 90) T.shift(); }
    const head = last.d + (s > 5 ? 0 : s);
    this.crew.forEach((b, i) => {
      const goal = head - 54 - i * 42, p = b.pup, bx = p.x, by = p.y;
      b.at += clampN(goal - b.at, 0, Math.max(120, (goal - b.at) * 9) * dt);
      b.at = Math.max(b.at, T[0].d);
      let j = T.length - 1; while (j > 0 && T[j - 1].d > b.at) j--;
      const A = T[Math.max(0, j - 1)], B = T[j], f = B.d > A.d ? clampN((b.at - A.d) / (B.d - A.d), 0, 1) : 1;
      const tx = A.x + (B.x - A.x) * f, ty = A.y + (B.y - A.y) * f, k = Math.min(1, dt * 20);
      p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
      const m = Math.hypot(p.x - bx, p.y - by), vx = dt > 0 ? (p.x - bx) / dt : 0, vy = dt > 0 ? (p.y - by) / dt : 0;
      if (Math.hypot(vx, vy) > 24) p.look(vx, vy); else if (this.idle > 3) p.look(0, 1); else if (this.idle > 0.8) p.look(h.x - p.x, h.y - p.y);
      if (this.idle > 3 && Math.random() < dt * 0.35) { p.hop(150); if (Math.random() < 0.4) this.emote(p, 'paw', 0.9); }
      p.animate(dt, m, vx, vy);
    });
  }
  heroChanged() { this.hero.setKey(smallKey(G.hero), HERO_H); this.poof(this.hero.x, this.hero.y - 30, 12); this.hero.hop(180); Snd.item(); }

  // ---------- people, signs, chests ----------
  spot(s) { this.spots.push(s); return s; }
  folk(k, x, y) {
    const p = new Puppet(this, smallKey('npc-' + k), WALKS['npc-' + k].world, x, y); p.folk = k; p.watch = true; this.props.push(p);
    this.spot({ x, y, r: 64, verb: 'TALK', label: 'Talk to ' + FOLK[k].name, who: k, mark: p, run: () => this.chat(k) });
  }
  prop(p, dt) {
    const h = this.hero, d = Math.hypot(h.x - p.x, h.y - p.y);
    if (p.watch) { if (d < 190) p.look(h.x - p.x, h.y - p.y); else if (d > 230) p.look(0, 1); }
    if (p.happy && (p.happyT = (p.happyT || p.happy) - dt) <= 0) { p.happyT = p.happy * rand(0.7, 1.3); p.hop(170); this.emote(p, 'paw', 0.8); }
    p.animate(dt, 0, 0);
    // a gold "!" means: I have a job for you
    const want = p.folk ? this.hasNews(p.folk) : p.happy;
    if (want && !p.bang) p.bang = this.add.image(p.x, p.top, 'emo-!').setDepth(6100);
    if (p.bang) { p.bang.setVisible(!!want); p.bang.setPosition(p.x, p.top - 14 - Math.abs(Math.sin(this.clock * 4)) * 7).setScale(26 / 96); }
  }
  hasNews(k) { const f = FOLK[k]; return k === 'tiller' ? !G.flags.metTiller : (f.quest && !G.quests[f.quest]); }
  done(p) { const i = this.props.indexOf(p); if (i >= 0) this.props.splice(i, 1); this.spots = this.spots.filter(s => s.mark !== p); if (p.bang) p.bang.destroy(); p.destroy(); this.near = null; UI.prompt(null); }

  talk(lines, then) { UI.talk(lines, then); }
  chat(k) {
    const f = FOLK[k];
    if (k === 'tiller') {
      if (G.flags.metTiller) { UI.farm(); return; }
      return this.talk([['tiller', 'Howdy! I am Tiller, and this is my training ranch.'], ['tiller', 'Drop your creatures off here and I will help them grow. All it costs is berries!'], ['tiller', 'If your team is full, new friends wait for you here too.'], ['tiller', 'Take this STAR SEED. It can make a creature LEGENDARY one day.']],
        () => { G.flags.metTiller = true; this.give({ starseed: 1 }, 1420, 960); this.later(500, () => UI.farm()); });
    }
    const id = f.quest, q = QUESTS[id], st = G.quests[id];
    if (!st) this.talk(f.intro, () => { G.quests[id] = { accepted: true, startAt: id === 'lightbelow' ? 0 : (G.counters[q.counter] || 0) }; saveGame(); UI.questNew(id); this.goal(true); this.later(900, () => this.quests()); });
    else this.talk([[k, st.done ? f.done : f.busy]]);
  }
  count(counter, n) { G.counters[counter] = (G.counters[counter] || 0) + n; this.quests(); this.goal(); }
  quests() {
    const was = Object.keys(G.quests).filter(q => G.quests[q].done);
    checkQuests();
    Object.keys(G.quests).filter(q => G.quests[q].done && !was.includes(q)).forEach(q => { Snd.levelUp(); this.sparkle(this.hero.x, this.hero.y - 40, 26); this.hero.hop(200); UI.questDone(q); });
  }
  give(items, x, y) {
    let i = 0;
    for (const k in items) { const n = items[k]; addItem(k, n); this.later(i++ * 240, () => { this.float(x, y - 30, '+' + n + ' ' + plural(ITEMS[k].name, n), ITEMS[k].color); UI.toast('+' + n + ' ' + plural(ITEMS[k].name, n) + ': ' + ITEMS[k].tip, 'item', k); }); }
    Snd.item(); this.sparkle(x, y - 14, 14); saveGame();
  }
  chest(c, flag, items, lines) {
    const im = this.add.image(c.x, c.y + 8, G.flags[flag] ? 'chest-open' : 'chest').setOrigin(0.5, 1).setDepth(c.y + 8);
    this.spot({ x: c.x, y: c.y + 14, r: 50, verb: 'OPEN', label: 'Open the chest', glow: true, when: () => !G.flags[flag], run: () => {
      G.flags[flag] = true; Snd.door(); im.setTexture('chest-open'); this.tweens.add({ targets: im, scaleX: 1.2, scaleY: 0.8, duration: 90, yoyo: true });
      const go = () => this.give(items, c.x, c.y); if (lines) this.talk(lines, go); else go();
    } });
  }
  bush(key, x, y, rx, ry, leafy) {
    const b = { key, x, y, full: !(G.picked[key] && Date.now() - G.picked[key] < BUSH_GROWS), leafy, wig: 0, t: 0 };
    b.tex = leafy ? 'bush' : 'pear';
    b.im = this.add.image(x, y + (leafy ? 19 : 12), b.tex + (b.full ? '' : '-bare')).setOrigin(0.5, 1).setDepth(y + (leafy ? 10 : 6)); this.bushes.push(b);
  }
  treasures(id, spots, pool, n) {
    const T = TREASURE[id];
    if (!T || Date.now() - T.at > 240000) TREASURE[id] = { at: Date.now(), left: [...spots].sort(() => Math.random() - 0.5).slice(0, n).map(s => ({ x: s.x, y: s.y, item: pickOne(pool) })) };
    TREASURE[id].left.forEach(s => { const im = this.add.image(s.x, s.y - 8, 'spark').setTint(0xffe27a).setDepth(s.y); this.finds.push({ s, im, id }); });
  }
  pool(x, y, rx, ry, msg) { this.pools.push({ x, y, rx, ry, msg, t: 0 }); }
  exit(e) { this.exits.push(e); }

  // things that happen just by touching them
  touchThings(dt) {
    const h = this.hero;
    let best = null, bd = 1e9;
    for (const s of this.spots) {
      if (s.when && !s.when()) { if (s.im) s.im.setVisible(false); continue; }
      if (s.glow) { if (!s.im) s.im = this.add.image(s.x, s.y - 18, 'spark').setTint(0xffe27a).setDepth(6000); s.im.setVisible(true).setScale(0.3 + Math.sin(this.clock * 5) * 0.12).setRotation(this.clock); }
      const d = Math.hypot(s.x - h.x, s.y - h.y); if (d < s.r && d < bd) { best = s; bd = d; }
    }
    for (const w of this.wilds) if (w.rock && w.st === 'rock' && w.d < 58) { best = w.spotAt || (w.spotAt = { x: w.x, y: w.y, verb: 'POKE', label: 'Poke the boulder', run: () => w.reveal(false) }); }
    if (best !== this.near) { this.near = best; UI.prompt(best ? best.verb : null, best && best.label); }
    this.bushes.forEach(b => {
      const d = Math.hypot(b.x - h.x, (b.y - h.y) * 1.3);
      if (!b.full && (b.t -= dt) <= 0) { b.t = 3; if (Date.now() - (G.picked[b.key] || 0) > BUSH_GROWS) { b.full = true; b.im.setTexture(b.tex); b.wig = 1; } }
      if (d < 34) {
        if (b.full) {
          b.full = false; G.picked[b.key] = Date.now(); b.im.setTexture(b.tex + '-bare'); b.wig = 1.6; Snd.pick();
          addItem('berry', 2); this.float(b.x, b.y - 26, '+2 BERRIES', '#ff9d7a');
          for (let i = 0; i < 5; i++) this.fling('berry', b.x + rand(-12, 12), b.y - 8, 0.6);
          this.count('berries', 2); UI.bag();
        } else if (this.speed > 90 && b.wig < 0.4) { b.wig = 0.9; Snd.step('grass', true); }
      }
    });
    for (let i = this.finds.length - 1; i >= 0; i--) {
      const f = this.finds[i];
      if (Math.hypot(f.s.x - h.x, f.s.y - h.y) < 36) { this.finds.splice(i, 1); f.im.destroy(); const L = TREASURE[f.id].left; L.splice(L.indexOf(f.s), 1); this.give({ [f.s.item]: 1 }, f.s.x, f.s.y); }
    }
    this.pools.forEach(p => {
      p.t -= dt;
      const v = ((h.x - p.x) / (p.rx + 26)) ** 2 + ((h.y - p.y) / (p.ry + 24)) ** 2;
      if (v < 1 && p.t <= 0 && G.team.some(c => c.hp < maxHpFor(c))) { p.t = 6; healTeam(); Snd.heal(); this.paws(h.x, h.y - 40, 8); this.sparkle(h.x, h.y - 20, 20); this.crewChanged(); UI.crew(); UI.toast(p.msg, 'heal'); }
    });
  }
  doors() {
    const h = this.hero, at = this.exits.find(e => h.x > e.x0 && h.x < e.x1 && h.y > e.y0 && h.y < e.y1);
    if (!at) { this.lock = false; return; }
    if (this.lock) return;
    if (at.when && !at.when()) { this.vx = this.vy = 0; const cx = (at.x0 + at.x1) / 2, cy = (at.y0 + at.y1) / 2, l = Math.hypot(this.map.w / 2 - cx, this.map.h / 2 - cy) || 1; const p = this.nav.nudge(h.x + (this.map.w / 2 - cx) / l * 30, h.y + (this.map.h / 2 - cy) / l * 30, HERO_R); h.x = p.x; h.y = p.y; this.talk([[null, at.why]]); return; }
    this.travel(at.to, at.x, at.y);
  }
  travel(to, x, y) {
    if (this.busy === 'travel') return;
    this.busy = 'travel'; Snd.door(); UI.prompt(null);
    G.at = placeAt(to, x, y); saveGame();
    UI.iris('close', this.heroAt(), () => { UI.loading(MAPS[to].tex && !this.textures.exists(MAPS[to].tex) ? 'Painting ' + MAPS[to].name + '...' : ''); Walks.load(to, () => this.scene.restart({ map: to, x, y })); });
  }

  // ---------- wild creatures ----------
  rare(s) {
    const key = s.key || s.id;
    if (!this.rares.includes(s)) this.rares.push(s);
    if ((!s.key && G.befriended[s.id]) || napping(key) || this.wilds.some(w => w.key === key && !w.gone)) return;
    this.wilds.push(new Wild(this, s.id, s.x, s.y, s.lvl, { key, boss: s.boss, still: s.still, rare: true, name: s.name, brain: s.boss ? 'boss' : RARE_BRAIN[s.id] }));
  }
  // a Blur you beat has a nap, and then it is back
  naps(dt) {
    if ((this.napT -= dt) > 0) return; this.napT = 1.5;
    this.rares.forEach(s => {
      const key = s.key || s.id; if (!G.defeatedThisVisit[key] || napping(key)) return;
      delete G.defeatedThisVisit[key]; this.rare(s);
      if (this.onScreen(s.x, s.y)) { this.poof(s.x, s.y - 20, 12); Snd.notice(); }
    });
  }
  critter(id, x, y, lvl) { this.wilds.push(new Wild(this, id, x, y, lvl)); }
  spawnWild(first) {
    const M = this.map, h = this.hero, v = this.view, far = v ? Math.hypot(v.hw, v.hh) : 520;
    for (let i = 0; i < 12; i++) {
      const a = rand(0, 6.28), r = first ? rand(330, 950) : rand(far + 50, far + 420), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r;
      if (x < 60 || y < 60 || x > M.w - 60 || y > M.h - 60 || !M.wildOk(x, y) || !this.nav.free(x, y, 20)) continue;
      if (this.wilds.some(w => Math.hypot(w.x - x, w.y - y) < 130)) continue;
      const lead = firstAlive(), lvl = M.wildLevel(x, y);
      this.wilds.push(new Wild(this, pickOne(M.commons), x, y, lead && !G.flags.wonOne ? Math.min(lvl, 3) : lvl, { wander: true })); return;
    }
  }
  spawner(dt) {
    const M = this.map; if (!M.commons || (this.spawnT -= dt) > 0) return;
    this.spawnT = 0.6;
    const R = this.wilds.filter(w => w.wander);
    R.forEach(w => { if (w.d > 1250) w.destroy(); });
    if (R.length < M.wildMax) this.spawnWild(false);
  }
  bump() {
    if (this.grace > 0 || !this.awake) return;
    for (const w of this.wilds) {
      if (!w.touch || w.gone) continue;
      if (w.d < 240 && !G.flags['tip-' + w.brain] && WILD_TIP[w.brain]) { G.flags['tip-' + w.brain] = true; UI.toast(w.name + ' ' + WILD_TIP[w.brain], 'art', w.id, 6500); }
      if (w.d < (this.dashing ? 46 : 27)) { this.fight(w, this.dashing || w.st === 'sleep' ? 'surprise' : (w.danger ? 'ambush' : 'normal')); return; }
    }
  }
  bossTalk(w) {
    if (SPECIES[w.id].giant) return this.giantTalk(w);
    const lines = (G.flags['beat-' + w.id] && BOSS_AGAIN[w.id]) || BOSS_TALK[w.id] || [[null, 'Something big is here...']];
    this.talk(lines, () => UI.ask(w.id, w.name + ' is level ' + w.lvl + '. Ready?', [['FIGHT!', () => this.fight(w, 'normal')], ['NOT YET', () => { const p = this.nav.nudge(this.hero.x, this.hero.y + 60, HERO_R); this.hero.x = p.x; this.hero.y = p.y; }]]));
  }
  // a giant: first some big words, then you pick your mighty three
  giantTalk(w) {
    const back = () => { const p = this.nav.nudge(this.hero.x, this.hero.y + 70, HERO_R); this.hero.x = p.x; this.hero.y = p.y; };
    if (!firstAlive()) { UI.toast('Your friends are all worn out! Go to the healing spring first.', 'heal'); back(); return; }
    Snd.roar(); if (!REDUCED) this.cameras.main.shake(420, 0.006); this.eye = { x: w.x, y: w.y - 60 };
    this.talk((G.flags['beat-' + w.id] ? GIANT_AGAIN : GIANT_TALK)[w.id](G.hero), () => { this.eye = null; UI.mighty(w, team => this.fight(w, 'normal', team), back); });
  }
  // the first time your team is strong enough for a giant's door, somebody has to tell you!
  giantNews() {
    const id = GIANTS.find(g => !G.flags['tell-' + g] && !G.flags['door-' + g] && Delve.ready(g)); if (!id || this.busy || UI.open) return;
    G.flags['tell-' + id] = true; saveGame(); Snd.notice(); UI.toast('TEAM LEVEL ' + SPECIES[id].giant.door + '! The giant door ' + GIANT_DOOR[id] + ' will open for you now.', 'crown', null, 8000);
  }
  fight(w, how, team) {
    if (this.busy) return;
    if (!firstAlive()) { this.grace = 3; UI.toast('Your friends are all worn out! Find water, or rest at the church.', 'heal'); return; }
    this.busy = 'fight'; this.foe = w; this.vx = this.vy = 0; Pad.clear(); UI.prompt(null);
    this.arrow.setVisible(false); this.pin.setVisible(false);
    if (how === 'surprise') { Snd.gotcha(); w.pup.hop(230); this.emote(w.pup, '!', 0.7); this.poof(w.x, w.y - 16, 10, 0xffe27a); this.float(w.x, w.y - w.pup.h - 26, 'SURPRISE!', '#ffd84a', 1.7); }
    else if (how === 'ambush') { Snd.uhoh(); this.hero.hop(210); this.emote(this.hero, '!', 0.7); this.float(this.hero.x, this.hero.y - 92, 'AMBUSH!', '#ff8d7e', 1.7); }
    else { Snd.notice(); this.hero.hop(140); w.pup.hop(140); if (w.rare) this.float(w.x, w.y - w.pup.h - 26, w.boss ? 'BOSS BATTLE!' : 'A RARE BLUR!', '#ffd84a', 1.5); }
    this.hero.look(w.x - this.hero.x, w.y - this.hero.y); w.pup.look(this.hero.x - w.x, this.hero.y - w.y);
    this.later(REDUCED ? 260 : 520, () => UI.iris('close', this.screenAt((w.x + this.hero.x) / 2, (w.y + this.hero.y) / 2 - 24), () => {
      const c = makeCreature(w.id, w.lvl);
      this.scene.launch('Battle', { foe: c, start: how, boss: w.boss, team, name: w.name, bg: this.map.battle || 'forest', key: w.key, dark: this.map.dark });
      this.scene.sleep();
    }));
  }
  // the battle is over
  back(r) {
    World.now = this; this.busy = null; this.punch = 0; this.grace = 2.4; this.awake = false; Pad.clear();
    const w = this.foe; this.foe = null;
    UI.mode('world'); this.fit(); this.camera(1); Snd.song(this.map.song); UI.crew(); UI.bag();
    if (r.how === 'lost') {                                // in a dungeon you wake up on its front steps, anywhere else in the church
      const D = !!this.map.delve, to = D ? this.mapId : 'church', at = D ? startOf(to) : { x: 400, y: 440 };
      this.busy = 'travel'; healTeam(); G.at = D ? placeAt(to, at.x, at.y) : null; saveGame(); G.flags.tumbled = true; Walks.load(to, () => this.scene.restart({ map: to, ...at })); return;
    }
    this.crewChanged();
    if (w && (r.how === 'friend' || r.how === 'beat')) {
      G.flags.wonOne = true;
      const s = SPECIES[w.id];
      if (w.key) G.defeatedThisVisit[w.key] = Date.now();
      if (w.boss) { G.flags['beat-' + w.id] = true; if (w.key === 'temple-flarewing') this.later(1100, () => this.kingChest()); const g = s.giant; if (g && !hasArmor(g.prize)) { G.flags['armor-' + g.prize] = true; this.later(1000, () => UI.armorNew(g.prize, () => this.goal(true))); } }
      if (r.how === 'beat') this.later(350, () => this.poof(w.x, w.y - 16, 8));
      w.destroy();
      this.later(500, () => { if (!s.blur) this.count('commonsBeaten', 1); if (w.id === 'purple') { G.counters.purpleBeaten = 1; this.quests(); } if (this.mapId === 'desert' || this.map.desert) this.count('desertBeaten', 1); this.goal(true); });
      const f = r.how === 'friend' && fruitOf(w.id); if (f) this.later(900, () => UI.powerNew(f));
    } else if (w) { w.stun = 3.2; if (w.st === 'pop') { w.st = 'loose'; w.touch = true; } w.met = true; }
    saveGame(); this.later(2600, () => this.giantNews());
    UI.iris('open', this.heroAt());
  }

  // ---------- what next? ----------
  goal(now) {
    this.goalT = 0.35;
    const g = Goals.now(); UI.goal(g);
    if (g.all && !G.flags.theEnd && !this.busy && !UI.open) { G.flags.theEnd = true; saveGame(); Snd.win(); this.hero.hop(230); this.crew.forEach(b => b.pup.hop(210)); this.paws(this.hero.x, this.hero.y - 50, 12); this.sparkle(this.hero.x, this.hero.y - 40, 40); this.later(1100, () => UI.theEnd()); }
    let t = Goals.heading(this.mapId, g);
    if (g.wild && g.map === this.mapId) { let b = null, bd = 1e9; this.wilds.forEach(w => { if (!w.gone && w.d < bd && !w.boss) { bd = w.d; b = w; } }); t = b ? { x: b.x, y: b.y, w: b } : null; }
    if (g.blur && g.map === this.mapId && t) {            // a rare Blur: the arrow brings you close, then it is up to you
      t = { x: t.x, y: t.y, vague: true };
      if (Math.hypot(t.x - this.hero.x, t.y - this.hero.y) < 420 && !G.flags['hint-' + g.blur]) { G.flags['hint-' + g.blur] = true; Snd.notice(); UI.toast('A rare Blur is close! ' + BLUR_HINT[g.blur], 'star', null, 8000); }
      if (napping(g.blur) && Math.hypot(t.x - this.hero.x, t.y - this.hero.y) < 300 && !(this.napSaid > this.clock)) { this.napSaid = this.clock + 20; UI.toast(SPECIES[g.blur].name + ' is still napping after that battle. It will be back soon!', 'rest', null, 5000); }
    }
    this.target = t; UI.mapGoal(t && t.x / this.map.w, t && t.y / this.map.h);
  }
  // in a dungeon the arrow leads you round the corners
  arrowIn(t, x, y, d) {
    const h = this.hero, o = this.way; if ((this.wayT -= 1) <= 0 || !o || o.t !== t || Math.hypot(o.x - h.x, o.y - h.y) < 26) { this.wayT = 8; this.way = Object.assign(this.wayTo(x, y), { t }); }
    const w = this.way, seen = this.onScreen(x, y, -30) && (w.lost || w.far < d * 1.45 + 90), a = Math.atan2(w.y - h.y, w.x - h.x), r = 66 + Math.sin(this.clock * 6) * 4;
    // you can see it, but is something standing in between? Then keep showing the way around (and count a little, so the arrow never flickers)
    this.clearT = clampN((this.clearT || 0) + (seen && (w.lost || Math.hypot(w.x - x, w.y - y) < 60) ? 1 : -1), 0, 20); const near = seen && this.clearT > 9;
    if (this.turn == null || !this.arrow.visible) this.turn = a; else { let q = a - this.turn; while (q > Math.PI) q -= 6.2832; while (q < -Math.PI) q += 6.2832; this.turn += q * 0.22; }
    this.arrow.setVisible(!near && d > 60); this.pin.setVisible(seen && !t.w && !t.vague && d > 70);
    this.arrow.setPosition(h.x + Math.cos(this.turn) * r, h.y - 30 + Math.sin(this.turn) * r).setRotation(this.turn).setScale(0.62); this.pin.setPosition(x, y - 78 + Math.sin(this.clock * 6) * 5).setScale(0.62);
  }
  arrows(dt, live) {
    const t = this.target, h = this.hero, on = !!t && (live || UI.open === 'talk') && !this.busy;
    if (!on) { this.arrow.setVisible(false); this.pin.setVisible(false); return; }
    const x = t.w ? t.w.x : t.x, y = t.w ? t.w.y : t.y, d = Math.hypot(x - h.x, y - h.y), sees = this.onScreen(x, y, -30);
    if (this.map.delve) return this.arrowIn(t, x, y, d);
    this.arrow.setVisible(!sees && d > 120); this.pin.setVisible(sees && !t.w && !t.vague && d > 70);
    if (!sees) { const a = Math.atan2(y - h.y, x - h.x), r = 66 + Math.sin(this.clock * 6) * 4; this.arrow.setPosition(h.x + Math.cos(a) * r, h.y - 30 + Math.sin(a) * r).setRotation(a).setScale(0.62); }
    else this.pin.setPosition(x, y - 78 + Math.sin(this.clock * 6) * 5).setScale(0.62);
  }

  // ---------- pretty things ----------
  ground(key) { const t = this.textures.get(key); t.setFilter(1); const im = this.add.image(0, 0, key).setOrigin(0).setDepth(-1000); im.setScale(this.map.w / im.width); return im; }
  label(x, y, text, color, size) { return this.add.text(x, y, text, { fontFamily: '"Lilita One", sans-serif', fontSize: Math.round((size || 15) * 3) + 'px', color: color || '#fff', stroke: '#0d1730', strokeThickness: 14 }).setOrigin(0.5).setScale(1 / 3).setDepth(6050); }
  tagFor(w) {
    const lead = firstAlive() || { lvl: 5 }, gap = w.lvl - lead.lvl;
    const t = this.label(0, 0, (w.rare ? w.name + '  ' : '') + 'Lv ' + w.lvl, ['#bdf5a8', '#fff0b0', '#ffc27d', '#ff9d8f'][ringFor(gap).step], this.textSize || 12); return t.setOrigin(0.5, 1);
  }
  float(x, y, text, color, big) { const t = this.label(x, y, text, color, (this.textSize || 12) * 1.25 * (big || 1)).setDepth(6500); const s = t.scale; t.setScale(s * 0.3); this.tweens.add({ targets: t, scale: s, duration: 160, ease: 'Back.out' }); this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 700, delay: 550, onComplete: () => t.destroy() }); }
  dust(x, y, s) { if (REDUCED) return; const im = this.add.image(x + rand(-4, 4), y - 2, 'puff').setDepth(y - 1).setAlpha(0.55).setScale(0.16 * (s || 1)).setTint(this.map.ground === 'sand' ? 0xf3dcab : 0xffffff); this.tweens.add({ targets: im, y: y - rand(7, 15), scale: 0.42 * (s || 1), alpha: 0, duration: 380, onComplete: () => im.destroy() }); }
  spark(x, y, tint) { const im = this.add.image(x, y, 'spark').setDepth(6000).setTint(tint || 0xffffff).setScale(rand(0.14, 0.3)); this.tweens.add({ targets: im, y: y - rand(8, 24), angle: 90, scale: 0, duration: rand(240, 460), onComplete: () => im.destroy() }); }
  poof(x, y, n, tint) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rand(-0.2, 0.2), r = rand(22, 44), im = this.add.image(x, y, 'puff').setDepth(6000).setTint(tint || 0xffffff).setScale(rand(0.25, 0.5)); this.tweens.add({ targets: im, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, scale: 0, duration: rand(280, 460), ease: 'Cubic.out', onComplete: () => im.destroy() }); } }
  fling(key, x, y, s) { const im = this.add.image(x, y, key).setDepth(6000).setScale(s || 1); this.tweens.add({ targets: im, x: x + rand(-34, 34), duration: 520 }); this.tweens.add({ targets: im, y: y - rand(26, 46), duration: 220, ease: 'Quad.out', yoyo: true, onComplete: () => im.destroy() }); }
  paws(x, y, n) { for (let i = 0; i < n; i++) { const im = this.add.image(x + rand(-26, 26), y + rand(-10, 14), 'paw').setDepth(6200).setScale(0); this.tweens.add({ targets: im, scale: rand(0.3, 0.6), duration: 200, delay: i * 60, ease: 'Back.out' }); this.tweens.add({ targets: im, y: y - rand(50, 100), alpha: 0, duration: 900, delay: 180 + i * 60, onComplete: () => im.destroy() }); } }
  sparkle(x, y, n) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), r = rand(20, 74), im = this.add.image(x, y, 'spark').setDepth(6200).setTint(pickOne([0xffe27a, 0xffffff, 0x7aa8ff, 0x9fe8ff])).setScale(rand(0.2, 0.5)); this.tweens.add({ targets: im, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r - 14, angle: 180, scale: 0, duration: rand(400, 800), ease: 'Cubic.out', onComplete: () => im.destroy() }); } }
  ghost(img) { const g = this.add.image(img.x, img.y, img.texture.key, img.frame.name).setOrigin(img.originX, img.originY).setScale(img.scaleX, img.scaleY).setRotation(img.rotation).setDepth(img.depth - 2).setAlpha(0.4).setTint(0x9fdcff); this.tweens.add({ targets: g, alpha: 0, duration: 230, onComplete: () => g.destroy() }); }
  emote(pup, kind, secs) { if (this.fx.some(f => f.pup === pup && f.kind === kind && f.t < 0.2)) return; this.fx.push({ pup, kind, t: 0, life: secs, im: this.add.image(pup.x, pup.top, 'emo-' + kind).setDepth(6100).setScale(0), dx: rand(-8, 8) }); }
  effects(dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i], k = (f.t += dt) / f.life, p = f.pup;
      if (k >= 1 || p.dead) { f.im.destroy(); this.fx.splice(i, 1); continue; }
      const pop = Math.min(1, f.t / 0.12), s = 24 / 96 * (pop < 1 ? pop * 1.25 : 1);
      if (f.kind === 'z') f.im.setPosition(p.x + 12 + k * 14, p.top - 2 - k * 26).setScale(s * (0.6 + k * 0.6)).setAlpha(1 - k * k);
      else if (f.kind === 'sweat') f.im.setPosition(p.x + f.dx * 1.6, p.top + 4 + k * 12).setScale(s * 0.7).setAlpha(1 - k * k);
      else if (f.kind === 'paw') f.im.setPosition(p.x + f.dx, p.top - 6 - k * 22).setScale(s * 0.9).setAlpha(1 - k * k);
      else f.im.setPosition(p.x, p.top - 13).setScale(s * 1.1).setAlpha(k > 0.8 ? (1 - k) * 5 : 1);
    }
    const v = this.view, h = this.hero;
    for (const t of this.trees) {
      const on = t.x > v.x0 - 70 && t.x < v.x1 + 70 && t.y > v.y0 - 60 && t.y < v.y1 + 90; t.img.visible = on; if (!on) continue;
      const hide = h.y < t.base && h.y > t.y - t.R * 1.1 && Math.abs(h.x - t.x) < t.R * 1.05, to = hide ? 0.38 : 1;
      t.img.alpha += (to - t.img.alpha) * Math.min(1, dt * 9);
    }
    for (const b of this.bushes) { if (b.wig > 0) b.wig = Math.max(0, b.wig - dt * 2.2); b.im.rotation = Math.sin(this.clock * 30) * 0.12 * Math.min(1, b.wig); b.im.setScale(1 + (b.full ? Math.sin(this.clock * 2 + b.x) * 0.012 : 0)); }
    for (const f of this.finds) f.im.setScale(0.42 + Math.sin(this.clock * 4 + f.s.x) * 0.16).setRotation(this.clock * 0.8);
    for (const p of this.drift) p.go(dt, v);
    for (const t of this.torches) { const f = 0.82 + Math.sin(this.clock * 9 + t.k) * 0.09 + Math.sin(this.clock * 23 + t.k * 3) * 0.06; t.im.setAlpha(f * t.a).setScale(t.s * (0.94 + f * 0.08)); }
    if (this.dark) {                          // the dark stays around you, or around the thing the camera is looking at
      const away = this.eye || Math.hypot(this.cx - h.x, this.cy - h.y) > 170 ? 1 : 0; this.gaze = (this.gaze || 0) + clampN(away - (this.gaze || 0), -dt * 5, dt * 5);
      this.dark.setPosition(h.x + (this.cx - h.x) * this.gaze, h.y - 20 + (this.cy - h.y + 20) * this.gaze);
    }
    if (this.halo) this.halo.setPosition(h.x, h.y - 24);
  }
  water(x, y, rx, ry, n) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), r = Math.sqrt(Math.random()), im = this.add.rectangle(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, rand(8, 20), 2, 0xffffff).setDepth(-900).setAlpha(0); this.tweens.add({ targets: im, alpha: 0.65, x: im.x + 10, duration: rand(900, 1700), delay: rand(0, 1800), yoyo: true, repeat: -1, repeatDelay: rand(400, 1600), ease: 'Sine.inOut' }); } }
  petals(key, n) { if (REDUCED) return; for (let i = 0; i < n; i++) { const im = this.add.image(0, 0, key).setDepth(6300).setScale(rand(0.7, 1.4)), o = { x: rand(0, 1), y: rand(0, 1), s: rand(22, 46), w: rand(0, 6) }; let first = true; this.drift.push({ go: (dt, v) => { if (first) { o.px = v.x0 + o.x * v.hw * 2; o.py = v.y0 + o.y * v.hh * 2; first = false; } o.py += o.s * dt; o.px += (Math.sin(this.clock * 1.3 + o.w) * 20 - 14) * dt; if (o.py > v.y1 + 12) o.py = v.y0 - 10; if (o.py < v.y0 - 14) o.py = v.y1 + 8; if (o.px < v.x0 - 12) o.px = v.x1 + 10; if (o.px > v.x1 + 14) o.px = v.x0 - 10; im.setPosition(o.px, o.py).setRotation(this.clock * 1.4 + o.w); } }); } }
  haze(n) { if (REDUCED) return; for (let i = 0; i < n; i++) { const im = this.add.image(0, 0, 'puff').setDepth(6300).setAlpha(rand(0.05, 0.1)).setTint(0xfff0cf).setScale(rand(5, 9), rand(1.2, 2.2)), o = { f: 1, x: rand(0, 1), y: rand(0, 1), s: rand(30, 80) }; this.drift.push({ go: (dt, v) => { const W = v.hw * 2 + 340; if (o.f) { o.px = v.x0 - 170 + o.x * W; o.py = v.y0 + o.y * v.hh * 2; o.f = 0; } o.px += o.s * dt; if (o.px > v.x1 + 170) { o.px = v.x0 - 165; o.py = v.y0 + Math.random() * v.hh * 2; } if (o.px < v.x0 - 175) o.px = v.x1 + 165; im.setPosition(o.px, o.py); } }); } }
  torch(x, y, s, a) { const im = this.add.image(x, y, 'glow').setDepth(5600).setBlendMode('ADD'); this.torches.push({ im, k: rand(0, 9), s: s || 1.05, a: a || 1 }); }
  // little lights that float around, on and off
  fireflies(n) { if (REDUCED) return; for (let i = 0; i < n; i++) { const im = this.add.image(0, 0, 'spark').setDepth(6300).setTint(0xe6ff9a), o = { x: rand(0.06, 0.94) * this.map.w, y: rand(0.12, 0.9) * this.map.h, a: rand(0, 6.28), w: rand(0, 6.28), s: rand(0.7, 1.4) }; this.drift.push({ go: () => { const t = this.clock * o.s; im.setPosition(o.x + Math.sin(t * 0.7 + o.a) * 46, o.y + Math.cos(t * 0.9 + o.w) * 30 - 30).setAlpha(Math.max(0, Math.sin(t * 1.9 + o.w)) * 0.9).setScale(0.13 + 0.05 * Math.sin(t * 3)); } }); } }
  rain(n) { if (REDUCED) return; for (let i = 0; i < n; i++) { const im = this.add.rectangle(0, 0, 2, rand(12, 22), 0xbfdcff).setDepth(6300).setAlpha(rand(0.18, 0.42)).setAngle(8), o = { x: rand(0, 1), y: rand(0, 1), s: rand(620, 860), f: 1 }; this.drift.push({ go: (dt, v) => { if (o.f) { o.px = v.x0 + o.x * v.hw * 2; o.py = v.y0 + o.y * v.hh * 2; o.f = 0; } o.py += o.s * dt; o.px -= o.s * 0.14 * dt; if (o.py > v.y1 + 20) { o.py = v.y0 - 20 - Math.random() * 60; o.px = v.x0 + Math.random() * (v.hw * 2 + 90); } if (o.py < v.y0 - 90) o.py = v.y1; if (o.px < v.x0 - 20) o.px += v.hw * 2 + 40; if (o.px > v.x1 + 100) o.px -= v.hw * 2 + 40; im.setPosition(o.px, o.py); } }); } }
  // fish that swim around and around under the water
  koi(P, n) {
    for (let i = 0; i < n; i++) {
      const im = this.add.image(0, 0, 'koi' + (i % 4 + 1)).setScale(2).setDepth(-895).setAlpha(0.92), o = { a: rand(0, 6.28), v: rand(0.16, 0.34) * (i % 2 ? 1 : -1), k: 0.3 + 0.5 * (i / n), w: rand(0, 6) };
      this.drift.push({ go: dt => { o.a += o.v * dt; const wob = Math.sin(this.clock * 0.9 + o.w) * 0.07, x = P.x + Math.cos(o.a) * P.rx * (o.k + wob), y = P.y + Math.sin(o.a) * P.ry * (o.k + wob); if (o.x != null) im.setRotation(Math.atan2(y - o.y, x - o.x) + Math.sin(this.clock * 9 + o.w) * 0.14); im.setPosition(x, y); o.x = x; o.y = y; } });
    }
  }
  darkness(strong) {
    if (!this.textures.exists('darkness')) {
      const S = 512, t = this.textures.createCanvas('darkness', S, S), c = t.getContext(), g = c.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, 212);
      g.addColorStop(0, 'rgba(8,5,22,0)'); g.addColorStop(0.5, 'rgba(8,5,22,0.5)'); g.addColorStop(1, 'rgba(8,5,22,0.86)'); c.fillStyle = g; c.fillRect(0, 0, S, S); t.refresh();
    }
    this.dark = this.add.image(0, 0, 'darkness').setDepth(5500).setScale(4.2).setAlpha(strong || 1); this.halo = this.add.image(0, 0, 'lamp').setDepth(5501).setBlendMode('ADD').setAlpha(0.5).setScale(1.5);
  }
  later(ms, fn) { return this.time.delayedCall(ms, fn); }
}
window.World = World;
