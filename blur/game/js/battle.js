// ============================================================
// BATTLE. battlecore.js knows the rules, attacks.js knows how every
// attack looks, and this file puts them together on the screen.
// One turn:  you pick a move  ->  press when the ring closes  ->
//            it does what its bubble said  ->  press to BLOCK.
// ============================================================

// A big paper puppet standing on the battlefield
class Actor {
  constructor(sc, id, side) {
    this.sc = sc; this.side = side;                       // 1 = yours, looks right. -1 = theirs, looks left
    this.sh = sc.add.image(0, 0, 'shadow').setDepth(side > 0 ? 190 : 90);
    this.img = sc.add.image(0, 0, bigKey(id)).setOrigin(0.5, 0.985).setDepth(side > 0 ? 200 : 100);
    this.p = { x: 0, y: 0, up: 0, sx: 1, sy: 1, rot: 0, a: 1, turn: 0 }; this.face = 1; this.trail = null; this.t = rand(0, 9); this.pace = 2.4; this.deep = 0.018;
    this.size = 150; this.set(id);
  }
  set(id) { this.id = id; this.img.setTexture(bigKey(id)); this.flip = (ART.face[id] || 1) === this.side ? 1 : -1; this.fitTo(this.size); }
  fitTo(size, tall, wide) {
    this.size = size; if (tall) { this.tall = tall; this.wide = wide; } const k = clampN(worldHeight(this.id) / 54, 0.74, 1.3), h = Math.min(size * k, this.tall || 9999);
    this.base = Math.min(h / this.img.height, size * 1.12 / this.img.width, (this.wide || 9999) / this.img.width); this.h = this.img.height * this.base; this.w = this.img.width * this.base;
  }
  place(x, y) { this.hx = x; this.hy = y; this.p.x = x; this.p.y = y; }
  get cx() { return this.p.x; } get cy() { return this.p.y - this.p.up - this.h * 0.5; }
  draw(dt) {
    this.t += dt; const p = this.p, b = Math.sin(this.t * this.pace) * this.deep;
    this.img.setPosition(p.x, p.y - p.up).setScale(this.base * this.flip * this.face * Math.cos(p.turn) * p.sx * (1 - b * 0.6), this.base * p.sy * (1 + b)).setRotation(p.rot + Math.sin(this.t * this.pace * 0.5) * 0.012).setAlpha(p.a);
    const s = Math.max(0.4, 1 - p.up / 260); this.sh.setPosition(p.x, p.y + 2).setScale(this.w / 64 * 1.02 * s, this.w / 64 * 0.3 * s).setAlpha(0.42 * p.a * s);
  }
  flash(c) { this.img.setTintFill(c == null ? 0xffffff : c); this.sc.time.delayedCall(80, () => this.tint()); }
  tint(c) { if (c !== undefined) this.color = c; const k = this.over || this.color; if (k) this.img.setTint(k); else this.img.clearTint(); }
  paint(c, ms) { this.over = c; this.sc.later(90, () => this.tint()); this.sc.later(ms, () => { this.over = null; this.tint(); }); }   // frozen, soaked... for a moment
}

// How good is your timing? Every ring you play counts a little bit.
// The rings look at this number (skillRing in battlecore.js), and so do the giants (giantSize).
const Aim = {
  get now() { return G.flags.aim == null ? AIM_START : G.flags.aim; },
  add(err) {                                // 1 for a PERFECT, a half for a GOOD, nothing for a miss
    const e = PREF.easy ? 1.5 : 1, a = Math.abs(err), s = a <= 70 * e ? 1 : (a <= 160 * e ? 0.5 : 0), was = G.flags.rings || 0;
    G.flags.aim = +(this.now + (s - this.now) / (Math.min(70, 10 + was) + 1)).toFixed(4); G.flags.rings = Math.min(999, was + 1);
  },
  // a giant sizes you up ONE time. After that you can get better than it thinks!
  of(id) { const F = G.flags, k = 'size-' + id; if (F[k] == null && (F.rings || 0) >= 40) F[k] = this.now; return F[k] == null ? this.now : F[k]; },
};

// EASY, FAIR, FAST or WILD rings: that is the level gap between you and it
const RING_STEP = ['EASY', 'FAIR', 'FAST', 'WILD'], ringSign = k => `<span class="rs r${k}">${icon('ring')}${RING_STEP[k]}<em> RINGS</em></span>`;

const GRADE_WORD = { perfect: ['PERFECT!', '#ffd84a'], good: ['GOOD!', '#ffffff'] };

class Battle extends Phaser.Scene {
  constructor() { super('Battle'); }
  init(d) { this.o = d; }

  create() {
    Battle.now = this;
    const o = this.o; this.name = o.name || SPECIES[o.foe.id].name;
    this.tnow = 0; this.stamp = performance.now(); this.timing = null; this.streak = 0; this.turn = 0; this.rings = 0; this.lesson = !G.flags.learned; this.last = 0; this.pick = null; this.box = null; this.leaving = false;
    const id = o.foe.id; this.giant = SPECIES[id].giant || null; if (this.giant) { giantArt(this, id); giantStage(this, id); }
    this.team = o.team || G.team;             // against a giant only three of you fit in
    this.core = new BattleCore({ team: this.team, foe: o.foe, start: o.start, hero: G.hero, boss: o.boss, fruits: myFruits(), spirit: G.spirit, armor: myArmor(), aim: this.giant ? Aim.of(id) : Aim.now, plain: this.lesson || PREF.easy }); this.wasFull = this.core.ready; G.seen[o.foe.id] = true;
    this.bg = this.add.image(0, 0, o.bg).setDepth(-10); this.dim = this.add.rectangle(0, 0, 10, 10, 0x0a1224, 0.12).setOrigin(0).setDepth(-9);
    this.back = this.add.graphics().setDepth(80); this.fxG = this.add.graphics().setDepth(260); this.ringG = this.add.graphics().setDepth(400);
    this.a = new Actor(this, this.core.me.id, 1); this.b = new Actor(this, o.foe.id, -1); this.b.heavy = !!this.giant; this.calm(this.b);
    this.dom(); UI.mode('battle'); this.fit();
    this.a.p.x = -this.a.w; this.b.p.x = this.W + this.b.w;
    this.off = Pad.push((a, x) => this.key(a, x));
    this.events.once('shutdown', () => { if (this.off) this.off(); this.off = null; $('#fight').innerHTML = ''; Battle.now = null; });
    Snd.song(o.boss ? 'boss' : 'battle');
    UI.iris('open', { x: this.W * 0.6, y: this.A * 0.5 });
    this.run().catch(e => { console.error(e); this.leave('run'); });
  }

  calm(A) { const h = A.heavy, r = this.core.foeRest; A.pace = r ? (h ? 5 : 9) : (h ? 1.4 : 2.4); A.deep = r ? 0.04 : (h ? 0.022 : 0.018); }   // how it breathes

  // ---------- layout (1 step = 1 screen pixel) ----------
  fit() {
    const v = UI.view(), cam = this.cameras.main, ph = $('#panel') ? $('#panel').offsetHeight : 220;
    this.ph = ph; cam.setViewport(0, 0, Math.round(v.W * v.res), Math.round(v.H * v.res)); cam.setZoom(v.res); cam.centerOn(v.W / 2, v.H / 2);
    $('#fight').style.setProperty('--panel', ph + 'px'); this.res = v.res;
    const W = this.W = v.W, A = this.A = Math.max(150, v.H - ph), slim = this.slim = document.body.classList.contains('slim');
    $('#fight').classList.toggle('tight', A < 340);
    const k = Math.max(W / this.bg.width, (A + 14) / this.bg.height) * 1.05; this.bg.setScale(k).setOrigin(0.5, 1).setPosition(W / 2, A + 14 + this.bg.height * k * 0.02); this.bgx = W / 2;
    this.dim.setSize(W, v.H);
    const flat = this.flat = A < 270, big = flat ? A * 0.56 : Math.min(A * 0.5, W * 0.4, 330);
    this.a.place(W * (slim ? 0.27 : (flat ? 0.4 : 0.3)), A - (flat ? 34 : (slim ? 72 : 58))); const snug = slim && !flat && A < 340;
    this.b.place(W * (snug ? 0.79 : (slim ? 0.75 : (flat ? 0.78 : 0.69))), flat ? A - 46 : (slim ? Math.max(96, Math.min(A * 0.63, A - 124)) : A * 0.66));   // on phones the bubble goes under its feet
    const fc = $('#foeCard'), low = fc ? fc.offsetTop + fc.offsetHeight + 3 : 0, side = fc ? fc.offsetLeft + fc.offsetWidth : 0;   // keep your friend's face out from under the enemy card
    this.a.fitTo(big * 1.06, 9999, 9999); if (this.a.hx - this.a.w / 2 < side) this.a.fitTo(big * 1.06, Math.max(84, this.a.hy - low), 9999); this.b.fitTo(big * (this.core.boss ? 1.22 : 1), this.b.hy - (flat ? 10 : (snug ? 20 : 66)), slim ? W * (snug ? 0.4 : 0.47) : 9999);
    if (this.giant) {                       // as big as the screen allows
      const hy = flat ? A - 10 : (slim ? clampN(A * 0.7, 96, A - 112) : A * 0.88); this.b.place(W * (snug ? 0.73 : (slim ? 0.67 : (flat ? 0.79 : 0.7))), hy);
      this.b.fitTo(big * 1.65, hy - (flat ? 6 : (slim ? (snug ? 12 : low + 2) : 26)), W * (snug ? 0.5 : (slim ? 0.65 : (flat ? 0.34 : 0.44))));
    }
    // THE RING HAS ITS OWN HOME, in the middle. Always the same spot and the same size: when you hit, when you block and when you make a friend
    this.spot = { x: Math.round(W / 2), y: Math.round(A * 0.52), r: Math.round(clampN(Math.min(W * 0.155, A * 0.19), 40, 84)) };
    const mk = $('#marks'), card = $('#foeCard'); if (mk && flat) { mk.style.left = (this.a.hx + this.a.w * 0.5) + 'px'; mk.style.top = (this.a.hy - this.a.h * 0.6) + 'px'; } else if (mk) { mk.style.left = Math.max(10, this.a.hx - this.a.w * 0.55) + 'px'; mk.style.top = Math.max(card.offsetTop + card.offsetHeight + 7, this.a.hy - this.a.h - 26) + 'px'; }
  }

  // ---------- words and buttons ----------
  dom() {
    $('#fight').innerHTML = `<div id="foeCard"></div><div id="intent" class="off"></div><div id="marks"></div><div id="say" role="status" aria-live="polite"></div><div id="panel" class="wait"><div class="in"><div id="meCard"></div><div id="moves"></div><div id="extras"></div></div></div>`;
    this.cards(); this.buttons(); this.panelKeys = UI.focusKeys($('#panel'), () => {});
  }
  cards() {
    const c = this.core, f = c.foe, m = c.me;
    $('#foeCard').innerHTML = `<div class="nm">${esc(this.name)} <span class="lv">Lv ${f.lvl}</span>${kindChip(SPECIES[f.id].cls)}</div><span class="bar" id="fb"><b></b></span><div class="under">${c.giant ? '' : `<div id="trust" aria-label="Trust">${icon('paw').repeat(c.trustMax)}</div>`}${ringSign(c.ring.step)}</div>`;
    $('#meCard').innerHTML = `${face(m.id)}<div class="mid"><div class="nm">${esc(nameOf(m))} <span class="lv">Lv ${m.lvl}</span>${kindChip(SPECIES[m.id].cls)}</div><span class="bar" id="mb"><b></b></span></div><span class="hpn"></span><div id="stars" aria-label="Stars">${icon('star').repeat(STAR_MAX)}</div>`;
    this.seenTrust = c.trust; this.seenStars = c.stars; this.refresh();
  }
  refresh() {
    const c = this.core, m = c.me, mx = maxHpFor(m), set = (id, p) => { const e = $(id); if (!e) return; e.className = 'bar ' + (p > 0.5 ? '' : (p > 0.22 ? 'mid' : 'low')); e.firstChild.style.width = (p * 100).toFixed(1) + '%'; };
    if (!$('#foeCard')) return;
    set('#fb', c.foeHp / c.foeMax); set('#mb', m.hp / mx); $('#meCard .hpn').textContent = m.hp + '/' + mx;
    if ($('#trust')) [...$('#trust').children].forEach((e, i) => { e.classList.toggle('on', i < c.trust); if (i < c.trust && i >= this.seenTrust) { e.classList.remove('pop'); void e.getBoundingClientRect(); e.classList.add('pop'); } });
    [...$('#stars').children].forEach((e, i) => { e.classList.toggle('on', i < c.stars); if (i < c.stars && i >= this.seenStars) { e.classList.remove('pop'); void e.getBoundingClientRect(); e.classList.add('pop'); } });
    this.seenTrust = c.trust; this.seenStars = c.stars; G.spirit = c.spirit; if (c.ready && !this.wasFull) Snd.full(); this.wasFull = c.ready;
    const sp = $('#extras .spirit'); if (sp) { [...sp.querySelectorAll('i')].forEach((e, i) => e.classList.toggle('on', i < c.spirit)); sp.classList.toggle('full', c.ready); }
    $('#marks').innerHTML = [c.times > 1 && 'NEXT HIT x' + c.times, c.guard && { iron: 'IRON', ghost: 'GHOST', shield: 'SHIELD', wait: 'SAFE' }[c.guard], c.faith && 'GETS BACK UP', c.focus > 0 && 'SLOW TIME ' + c.focus, c.dodge > 0 && 'DODGE x' + c.dodge, c.boost > 1 && 'PUMPED'].filter(Boolean).map(t => `<span class="mark">${t}</span>`).join('') + (c.spooked ? '<span class="mark bad">SPOOKED</span>' : '') + [c.shieldOfFaith && 'shield', c.helmet && 'helmet'].filter(Boolean).map(k => `<span class="mark gear${ARMOR[k].light ? ' light' : ''}" style="--c:${ARMOR[k].color}" title="${ARMOR[k].name}">${icon(ARMOR[k].icon)}</span>`).join('');
    this.a.tint(c.guard === 'iron' ? 0xa9b8c9 : (c.guard === 'ghost' ? 0xbfe0ff : (c.spooked ? 0xb8b4ff : null))); this.b.tint(c.foeWeak > 0 ? 0xb9c0e6 : (c.foeGentle ? 0xccf2d2 : null));
  }
  bubble(show) {
    const e = $('#intent'), c = this.core; if (!e) return; if (!show) { e.classList.add('off'); return; }
    const k = c.foeStill > 0 ? 'still' : (c.foeDizzy > 0 ? 'dizzy' : c.intent), m = FOE_MOVES[k], d = m.power ? (c.guard || c.dodge > 0 ? 0 : Math.max(1, Math.round(c.foeEstimate(k)))) : null;
    e.className = k === 'big' ? 'big' : (m.power ? 'bad' : (['rest', 'dizzy', 'still'].includes(k) ? 'easy' : ''));
    e.innerHTML = icon(m.icon) + `<span>${m.name}</span>` + (d != null ? `<span class="n">${d}${m.rings.length > 1 ? 'x' + m.rings.length : ''}</span>` : '');
  }
  say(t) { const e = $('#say'); if (e) e.textContent = t || ''; }
  buttons() {
    const c = this.core, eff = c.eff(), as = ASSISTS[HEROES[G.hero].assist];
    $('#moves').innerHTML = SPECIES[c.me.id].skills.map((k, i) => {
      const s = SKILLS[k], d = s.power ? Math.max(1, Math.round(c.estimate(k, 'good'))) : 0;
      return `<button class="mv${s.light ? ' light' : ''}${c.canUse(k) ? '' : ' poor'}" style="--c:${s.color}" data-m="${k}" data-i="${i}"><b>${esc(s.name)} ${costOf(k)}${d ? `<span class="fit ${eff > 1 ? 'super' : (eff < 1 ? 'weak' : '')}">${eff > 1 ? 'SUPER ' : (eff < 1 ? 'weak ' : 'hits ')}${d}${s.hits ? 'x' + s.hits : ''}</span>` : ''}</b><small>${esc(s.tip)}</small></button>`;
    }).join('');
    const E = (id, cls, ic, t, off, n) => `<button class="ex ${cls}" data-e="${id}" data-i="${n - 1}" ${off ? 'disabled' : ''}>${ic}<span>${t}</span></button>`;
    $('#extras').innerHTML = E('spirit', 'spirit wide', icon('flame'), 'SPIRIT<u>' + '<i></i>'.repeat(SPIRIT_FULL) + '</u>', false, 4) + E('befriend', 'pal wide' + (c.tooProud ? ' poor' : ''), icon('paw'), c.tooProud ? 'TOO PROUD' : 'BEFRIEND', false, 5) + E('swap', '', icon('swap'), 'SWAP', c.swapped || !this.team.some(x => x !== c.me && x.hp > 0), 6) + E('bag', '', icon('bag'), c.giant ? 'BAG x' + c.snacks : 'BAG', !this.bagList().length, 7) + E('help', 'helper', face(G.hero), this.slim || document.body.classList.contains('mid') ? 'HELP' : esc(as.name), c.assistUsed, 8) + E('run', '', icon('run'), 'RUN', c.boss && !c.giant, 9);
    document.querySelectorAll('#moves [data-m]').forEach(b => { b.onclick = () => { if (!this.pick) return; const k = b.dataset.m; if (c.knowsTrick(k)) { Snd.nope(); this.say(this.name + ' is watching for that trick! Do something else first.'); return; } if (!c.canUse(k)) { Snd.nope(); this.say(SKILLS[k].name + ' needs ' + SKILLS[k].cost + (SKILLS[k].cost > 1 ? ' stars.' : ' star.') + ' ' + SKILLS[SPECIES[c.me.id].skills[0]].name + ' earns them!'); return; } this.last = +b.dataset.i; Snd.select(); this.pick({ t: 'move', id: k }); }; });
    document.querySelectorAll('#extras [data-e]').forEach(b => { b.onclick = () => { if (!this.pick) return; if (b.dataset.e === 'spirit' && !c.ready) { Snd.nope(); this.say('Your SPIRIT is not full yet. Good timing fills it up. PERFECT fills it fastest!'); return; } if (b.dataset.e === 'befriend' && c.giant) { Snd.nope(); this.say(this.name + ' never listens to anybody. This one you have to BEAT!'); return; } if (b.dataset.e === 'befriend' && c.tooProud) { Snd.nope(); this.say(this.name + ' is too proud! Get its health down to half first. Then it will listen.'); return; } this.last = +b.dataset.i; Snd.select(); this.pick({ t: b.dataset.e }); }; });
  }
  key(a, x) {
    if (this.timing) { if (a === 'ok') this.press(); return; }
    if (a === 'mute') return UI.toggleSound();
    if (this.box) return this.box(a, x);
    if (!this.pick) return;
    if (a === 'num') { const b = $(`#panel [data-i="${x.n - 1}"]`); if (b && !b.disabled) { b.focus(); b.click(); } return; }
    if (a === 'ok' && this.tnow < this.armed) return;      // still mashing from the last block? ignore it
    this.panelKeys(a, x);
  }
  choose() {
    return new Promise(res => {
      this.turn++; this.buttons(); if (Math.abs($('#panel').offsetHeight - this.ph) > 2) this.fit(); this.refresh(); this.bubble(true); this.say(this.hint()); this.armed = this.tnow + 260;
      const P = $('#panel'); P.classList.remove('wait');
      this.pick = x => { this.pick = null; P.classList.add('wait'); if (document.activeElement) document.activeElement.blur(); res(x); };
      if (!Pad.touch) UI.focusFirst(P, `[data-i="${this.last}"]:not([disabled])`);
    });
  }
  hint() {
    const c = this.core, n = this.name, me = nameOf(c.me);
    if (this.news) { const t = this.news; this.news = null; return t; }
    if (c.ready && !G.flags.spirited) return 'Your SPIRIT is full! Tap SPIRIT for a super power!';
    const basic = SKILLS[SPECIES[c.me.id].skills[0]].name;
    if (this.lesson) { const L = ['See the bubble? It shows what ' + n + ' will do next. Pick an attack!', basic + ' earns stars. Stars pay for the BIG attacks!', 'Or tap BEFRIEND! Fill all the paws and it joins your team.']; if (L[this.turn - 1]) return L[this.turn - 1]; }
    if (c.foeStill > 0) return n + ' is calm and still. It will not attack. Go for it!';
    if (c.foeDizzy > 0) return n + ' is dizzy! It will miss its turn. Go for it!';
    // does this friend know a move that answers what is coming? then say so
    const knows = fx => { const k = SPECIES[c.me.id].skills.find(q => SKILLS[q].fx === fx); return k && { k, name: SKILLS[k].name, cost: SKILLS[k].cost, can: c.canUse(k) }; }, stun = !c.stunWall && knows('stun'), wall = knows('guard') || knows('dodge');
    const fruit = (...l) => { const f = c.ready && l.find(q => c.canFruit(q)); return f && FRUITS[f].name; };
    if (c.intent === 'big' && !c.guard) {
      if (stun && stun.can) return 'Quick! ' + stun.name + ' stops that BIG HIT!';
      if (wall && wall.can) return 'Here it comes! ' + wall.name + ' stops all of it!';
      const f = fruit('peace', 'gentleness', 'faithfulness', 'goodness'); if (f) return 'BIG HIT coming! Your Spirit power ' + f + ' can stop it!';
      return 'Here it comes! Get ready to BLOCK that BIG HIT!';
    }
    if (c.giant && !c.guard) { const g = this.giantHint(); if (g) return g; }
    if (c.guard && FOE_MOVES[c.intent].power) return 'Its next attack will do nothing to you. Hit it now!';
    if (c.times > 1) return 'Your next attack hits x' + c.times + '! Use a big one!';
    if (c.me.hp < maxHpFor(c.me) * 0.35 && c.canFruit('love')) return nameOf(c.me) + ' is hurt. Your Spirit power LOVE heals everybody!';
    if (c.intent === 'charge' && stun && c.stars <= stun.cost) return 'It will charge up next. Save ' + stun.cost + ' stars for ' + stun.name + '!';
    if (c.foeShield) { const rock = SPECIES[c.me.id].skills.find(q => SKILLS[q].breaks); return rock ? 'Its shield is up! ' + SKILLS[rock].name + ' smashes right through!' : (fruit('goodness') ? 'Its shield is up! Your Spirit power GOODNESS breaks it!' : 'Its shield is up. Hits are tiny now. Save up, or win its trust!'); }
    if (c.ready) return c.stars <= 1 && c.canFruit('joy') ? 'Out of stars? Your Spirit power JOY fills them all!' : 'Your SPIRIT is full! Use a super power!';
    if (c.foeRest) return n + (c.giant ? ' is out of breath. Your hits do more now. GO!' : ' is tired. Hits do more now, and it trusts you faster!');
    if (c.intent === 'charge') return n + ' will charge up. Hit it hard, or get ready!';
    if (c.intent === 'bite') return 'Careful! SNEAK BITE waits... then SNAPS.';
    if (c.intent === 'shield') return n + ' will hide behind a shield next.';
    if (c.foeHp < c.foeMax * 0.5 && c.trust > 0) return n + ' is getting tired. BEFRIEND works better now!';
    return 'What will ' + me + ' do?';
  }
  // every giant has a weak spot. Find it!
  giantHint() {
    const c = this.core, n = this.name, S = SPECIES[c.me.id].skills, rock = S.find(q => SKILLS[q].breaks), stars = rock ? SKILLS[rock].cost : 0;
    if (c.foeShield && rock) return c.giant.eyes && c.stunWall <= 0 ? (c.canUse(rock) ? 'A PERFECT ' + SKILLS[rock].name + ' goes right between the eyes!' : 'Save ' + stars + ' stars for ' + SKILLS[rock].name + '. It smashes that shield!') : 'The shield is up! ' + SKILLS[rock].name + ' smashes right through!';
    if (c.foeShield && !(c.ready && c.canFruit('goodness'))) return 'The shield is up. Hits are tiny now. Earn some stars, or SWAP to a friend who can smash it!';
    if (c.intent === 'graze') return 'Grass makes it strong again! One PERFECT hit, and it drops its lunch!';
    if (c.intent === 'wave') return 'TIDAL WAVE hits your whole team! A good BLOCK keeps everybody dry.';
    if (c.intent === 'flurry') return 'Three hits in a row! Get ready to BLOCK, BLOCK, BLOCK!';
    if (this.turn === 1) return 'A real GIANT! Watch the bubble, and use everything you have!';
  }
  // a list that slides up: pick one, or go back
  list(title, opts, back) {
    return new Promise(res => {
      const d = document.createElement('div'); d.id = 'pickbox';
      d.innerHTML = `<h2>${esc(title)}</h2><div class="list">${opts.map((o, i) => `<button class="opt" data-n="${i}" ${o.off ? 'disabled' : ''}>${o.pic}<span><b>${esc(o.t)}${o.lv ? ` <span class="lv">Lv ${o.lv}</span>` : ''}</b><small>${o.d}</small></span></button>`).join('')}</div>${back ? '<button class="btn pale" data-n="-1">Back</button>' : ''}`;
      $('#fight').appendChild(d); const end = i => { this.box = null; d.remove(); Snd.select(); res(i < 0 ? null : opts[i]); };
      d.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => end(+b.dataset.n); }); this.box = UI.focusKeys(d, () => { if (back) end(-1); }); if (!Pad.touch) UI.focusFirst(d);
    });
  }

  // ---------- the turn ----------
  async run() {
    const c = this.core, o = this.o;
    await this.intro();
    if (o.start === 'ambush') { this.say(this.name + ' caught you! It goes first.'); this.bubble(true); await this.wait(650); await this.theirs(); }
    while (!c.over) {
      const act = await this.choose(), used = await this.mine(act);
      if (!used || c.over) continue;
      await this.theirs();
    }
    await this.finish(c.over);
  }
  async intro() {
    const { a, b } = this; if (this.giant) return this.giantIntro();
    this.to(a.p, { x: a.hx }, 420, 'Back.out'); this.to(b.p, { x: b.hx }, 420, 'Back.out'); await this.wait(330); Snd.land();
    this.squash(b); if (this.core.boss) { Snd.roar(); this.shake(0.012, 420); } else this.jump(b, 34, 260);
    const s = SPECIES[this.o.foe.id];
    this.say(this.core.boss ? this.name + '!' : (s.blur ? 'A rare Blur! It is ' : 'A wild ') + this.name + '!');
    if (this.o.start === 'surprise') { this.word(this.W / 2, this.A * 0.4, 'SURPRISE! +3 STARS', '#ffd84a', 1.25); this.dizzyStars = true; Snd.star(); }
    await this.wait(this.core.boss ? 900 : 560);
  }

  // BOOM... BOOM... BOOM...
  async giantIntro() {
    const { a, b } = this, id = this.o.foe.id, sea = id === 'leviathan'; this.to(a.p, { x: a.hx }, 420, 'Back.out'); await this.wait(430);
    if (sea) { b.p.x = b.hx; b.p.up = -b.h; b.p.a = 0; this.say('The water starts to bubble...'); for (let i = 0; i < 9; i++) this.later(i * 80, () => { this.bits('drop', b.hx + rand(-0.4, 0.4) * b.w, b.hy, 3, 0.45); if (i % 3 === 0) Snd.look('bubble'); }); await this.wait(720); Snd.look('tide'); this.to(b.p, { up: 0, a: 1 }, 520, 'Back.out'); this.bits('drop', b.hx, b.hy - 20, 26, 0.7); await this.wait(420); }
    else { this.say('The ground shakes...'); for (let i = 1; i <= 3; i++) { this.to(b.p, { x: this.W + b.w * 0.5 + (b.hx - this.W - b.w * 0.5) * i / 3 }, 230, 'Quad.inOut'); await this.wait(250); this.squash(b); this.quake(b, 0xd9c2a0); Snd.look('slam'); await this.wait(210); } }
    Snd.roar(); this.shake(0.018, 620); this.to(b.p, { sx: 1.08, sy: 1.08 }, 170, 'Quad.out', { yoyo: true, repeat: 1 }); this.word(this.W / 2, this.A * 0.36, this.name + '!', '#ffd84a', this.slim ? 2 : 2.5); this.wave(b.cx, b.cy, 0xffd84a, 2.2);
    this.say(this.core.foeShield ? this.name + ' is here! His shield is already up.' : this.name + ' is here!'); await this.wait(1100);
  }
  // down goes the giant! (Behemoth just takes a nap, and Leviathan swims home)
  async giantFalls() {
    const { a, b } = this, id = this.o.foe.id, n = this.name; this.kill(b); Snd.uhoh();
    if (id === 'leviathan') { this.say(n + ' has had enough. Down he goes, back to the deep!'); for (let i = 0; i < 12; i++) this.later(i * 70, () => this.bits('drop', b.hx + rand(-0.4, 0.4) * b.w, b.hy - 10, 3, 0.55)); this.to(b.p, { up: -b.h * 0.9, sx: 0.9 }, 1000, 'Quad.in'); this.to(b.p, { a: 0 }, 420, 'Quad.in', { delay: 560 }); await this.wait(900); Snd.look('tide'); }
    else {
      this.say(n + ' wobbles...'); for (const r of [0.09, -0.1, 0.13]) { this.to(b.p, { rot: r }, 210, 'Sine.inOut'); await this.wait(220); }
      this.say(id === 'goliath' ? 'TIMBER!' : n + ' sits down...'); this.to(b.p, id === 'goliath' ? { rot: 1.5, x: b.hx - b.h * 0.24 } : { sy: 0.72, sx: 1.1 }, 420, 'Quad.in'); await this.wait(410);
      Snd.look('stomp'); this.shake(0.03, 620); this.quake(b, 0xffffff); this.puffs(b.p.x, b.hy, 14, 0xe6d9c4); this.bits('rock', b.p.x, b.hy - 10, 12, 0.5); await this.wait(420);
      if (id === 'goliath') this.say('The giant is DOWN! Just like in the Bible.'); else { this.say(n + ' starts to snore. You win!'); [0, 260, 520].forEach(t => this.later(t, () => this.word(b.cx + rand(-30, 30), b.cy - b.h * 0.4, 'Zzz', '#d6e8ff', 1))); }
    }
    Snd.win(); this.jump(a, 60, 400); this.sparks(a.cx, a.cy, 30, 0xffd84a); await this.wait(300); this.jump(a, 60, 400); await this.wait(900);
  }

  async mine(act) {
    const c = this.core, { a, b } = this;
    if (act.t === 'move') { await this.useMove(act.id); return true; }
    if (act.t === 'spirit') return this.spirit();
    if (act.t === 'befriend') {
      this.bubble(false); this.say(this.lesson && !this.taught ? (Pad.touch ? 'Tap' : 'Press SPACE') + ' when the green ring closes!' : nameOf(c.me) + ' holds out a paw...'); this.jump(a, 30, 300);
      const r = await this.ring(c.ringTime(840), 'friend'), h = c.befriend(r.grade);
      if (h.n > 0) { this.grade(b, r.grade); await this.warm(h.n); this.say(c.over ? '' : pickOne(['It trusts you more!', 'It gives you a nod.', 'It steps closer...'])); } else { Snd.nope(); this.word(b.cx, b.cy - b.h * 0.4, r.early ? 'TOO EARLY' : 'TOO LATE', '#c9d6ea', 0.8); this.say(this.name + ' looks away. Try again!'); }
      this.refresh(); await this.wait(420); return true;
    }
    if (act.t === 'swap') {
      const o = await this.list('Who comes in? (free, once a turn)', this.team.filter(x => x !== c.me).map(x => this.friendOption(x)), true);
      if (!o) return false; await this.swapTo(o.c); return false;
    }
    if (act.t === 'help') { await this.helper(); this.refresh(); return false; }
    if (act.t === 'run') { this.bubble(false); this.say(c.giant ? 'You run for it! ' + this.name + ' laughs so hard that the ground shakes.' : 'You got away!'); Snd.whoosh(); if (c.giant) { Snd.roar(); this.shake(0.01, 380); } a.flip *= -1; this.to(a.p, { x: -a.w * 1.5 }, 380, 'Quad.in'); await this.wait(420); this.leave('run'); return new Promise(() => {}); }
    if (act.t === 'bag') {
      const o = await this.list('What do you need?', this.bagList(), true); if (!o) return false;
      this.bubble(false); G.inv[o.id]--; c.snacks--;
      if (o.go === 'feed') { const n = c.heal(c.me, ITEMS[o.id].fx === 'fullheal' ? 9999 : ITEMS[o.id].amount); c.endMyTurn(); this.healed(a, n); this.say('Yum! ' + nameOf(c.me) + ' feels better.'); }
      else if (o.go === 'wake') { o.c.hp = Math.ceil(maxHpFor(o.c) / 2); c.endMyTurn(); Snd.heal(); this.sparks(a.cx, a.cy, 20); this.say(nameOf(o.c) + ' is awake again!'); }
      else { const im = this.add.image(a.cx, a.cy, 'berry').setDepth(300).setScale(1.5); this.arc(im, a.cx, a.cy, b.cx, b.cy, 380, 0.5); await this.wait(390); im.destroy(); this.squash(b); Snd.pick(); const r = c.treat(o.id); this.say(this.name + ' munches happily!' + (c.full ? ' It is full now.' : '')); await this.warm(r.n); }
      this.refresh(); saveGame(); await this.wait(480); return true;
    }
    return false;
  }
  friendOption(x) {
    const w = matchWords(x, this.core.foe), k = ringFor(this.core.foe.lvl - x.lvl).step;
    return { c: x, pic: face(x.id), t: nameOf(x), lv: x.lvl, d: `${x.hp <= 0 ? 'Worn out' : (w.length ? '' : 'Even match')}${x.hp > 0 ? w.map(q => `<span class="${q[0]}">${q[1]}</span>`).join('') + ringSign(k) : ''}${hpBar(x)}`, off: x.hp <= 0 };
  }
  bagList() {
    const c = this.core, m = c.me, L = []; if (c.snacks <= 0) return L;
    ['berry', 'bigberry', 'honey'].forEach(id => { if (!(G.inv[id] > 0)) return; const it = ITEMS[id], left = ' (x' + G.inv[id] + ')';
      if (!c.full && !c.tooProud) L.push({ id, go: 'treat', pic: itemIcon(id), t: 'Give it a treat', d: esc(it.name) + left + ': <span class="good">+' + { berry: 1, bigberry: 2, honey: 3 }[id] + ' trust' + '</span>' });
      if (m.hp < maxHpFor(m)) L.push({ id, go: 'feed', pic: itemIcon(id), t: 'Feed ' + nameOf(m), d: esc(it.name) + left + ': <span class="good">' + (it.fx === 'fullheal' ? 'all better' : '+' + it.amount + ' health') + '</span>' }); });
    if (G.inv.bread > 0) this.team.filter(x => x.hp <= 0).forEach(x => L.push({ id: 'bread', go: 'wake', c: x, pic: face(x.id), t: 'Wake up ' + nameOf(x), d: 'Spirit bread (x' + G.inv.bread + ')' }));
    return L;
  }
  async swapTo(x) {
    const { a } = this, c = this.core; this.to(a.p, { x: -a.w }, 200, 'Quad.in'); Snd.whoosh(); await this.wait(210);
    c.swap(x); a.set(x.id); a.img.setRotation(0); a.p.a = 1; a.p.y = a.hy; a.p.rot = 0; a.p.sx = a.p.sy = 1; this.cards(); this.to(a.p, { x: a.hx }, 260, 'Back.out'); await this.wait(230); Snd.land(); this.squash(a); this.say('Go, ' + nameOf(x) + '!'); await this.wait(260);
  }

  async useMove(id) {
    const c = this.core, s = SKILLS[id], { a, b } = this, p = c.begin(id), look = LOOKS[s.look], col = colorOf(s.color), gs = [];
    this.bubble(false); this.refresh();
    this.say(this.lesson && this.rings < 2 && p.power ? (Pad.touch ? 'Tap' : 'Press SPACE') + ' when the rings TOUCH!' : nameOf(c.me) + ' uses ' + s.name + '!');
    if (p.power) {
      for (let i = 0; i < p.rings.length; i++) {
        look.go(this, a, b, this.pace(p.rings[i]), i, false, col); if (i === 0) Snd.wind(s.look);
        const r = await this.ring(p.rings[i], 'hit'); gs.push(r.grade);
        const h = c.hit(id, r.grade); this.land(b, h, r, 1); look.hit(this, a, b, col, i); Snd.look(s.look); this.refresh();
        await this.wait(r.grade === 'perfect' ? 210 : 150); if (h.dead) break;
      }
      this.goHome(a);
    } else { this.squash(a); this.jump(a, 24, 260); await this.wait(200); }
    await this.show(c.finish(id, gs)); this.refresh(); await this.wait(p.power ? 190 : 420);
  }

  async theirs() {
    const c = this.core, { a, b } = this, t = c.foeTurn(), m = FOE_MOVES[t.move], n = this.name, gs = [];
    this.bubble(false); this.dizzyStars = false; this.refresh();
    if (!m.power) {
      if (t.move === 'still') { this.say(n + ' is calm and still. It does not attack.'); Snd.heal(); this.wave(b.cx, b.cy, 0x7fc0ff, 1.3); }
      if (t.move === 'dizzy') { this.say(n + ' is too dizzy to move!'); this.dizzyStars = true; Snd.dizzy(); this.to(b.p, { rot: 0.14 }, 160, 'Sine.inOut', { yoyo: true, repeat: 1 }); }
      if (t.move === 'charge') { this.say(n + ' is charging up! Something BIG is next!'); Snd.charge(); this.to(b.p, { sx: 1.1, sy: 0.9 }, 80, 'Sine.inOut', { yoyo: true, repeat: 4 }); }
      if (t.move === 'shield') { this.say(n + ' hides behind a shield!'); Snd.shieldUp(); this.squash(b); }
      if (t.move === 'rest') { this.say(n + ' is out of breath. Now is your chance!'); b.pace = this.giant ? 5 : 9; b.deep = 0.04; }
      if (t.move === 'graze') { this.say(n + ' eats a whole field of grass!'); this.to(b.p, { rot: -0.16 }, 200, 'Quad.out', { yoyo: true, hold: 260 }); [120, 300, 480].forEach(q => this.later(q, () => { Snd.step('grass', true); this.bits('thorn', b.cx - b.w * 0.34, b.hy - b.h * 0.2, 4, 0.55); })); }
      if (t.move === 'spit') { this.say('Your PERFECT hit made it drop its lunch!'); Snd.crack(); this.word(b.cx, b.cy, 'OOPS!', '#a8f0b0', 1.4); this.bits('thorn', b.cx - b.w * 0.34, b.hy - b.h * 0.3, 12, 0.7); this.to(b.p, { sx: 0.94, sy: 1.05 }, 90, 'Sine.inOut', { yoyo: true, repeat: 1 }); }
      await this.wait(620);
    } else {
      const own = foeSkill(c.foe.id, t.move), kind = own ? own.look : FOE_LOOK[t.move], look = LOOKS[kind], col = own ? colorOf(own.color) : 0x6f55dc;
      this.say(t.auto ? n + ' attacks!' : (this.lesson && !this.taught ? 'Now BLOCK! Press when the blue ring closes!' : n + ' ' + { hit: own && 'uses ' + own.name + '!', double: own ? 'uses ' + own.name + ' two times!' : 'hits two times!', flurry: own ? 'uses ' + own.name + ' THREE times!' : 'hits three times!', bash: 'comes at you with that shield!', stomp: 'lifts one giant foot...', wave: 'calls up a TIDAL WAVE!', big: own && 'uses ' + own.name + ' with ALL its might!', sip: 'wants a sip of your energy!', bubble: 'blows a bubble!', spook: 'tries to spook you!', bite: 'sneaks... wait for it...', pulse: 'sends out a pulse!' }[t.move])); this.taught = true;
      await this.wait(170);
      for (let i = 0; i < t.rings.length; i++) {
        const ms = t.auto ? 560 : this.pace(t.rings[i]); look.go(this, b, a, ms, i, t.trick === 'stop', col); if (i === 0) Snd.wind(kind);
        let r = { grade: 'perfect' }; if (t.auto) await this.wait(ms); else r = await this.ring(t.rings[i], 'block', i ? null : t.trick);
        gs.push(r.grade); const h = c.foeHit(r.grade); if (t.auto !== 'dodge') { look.hit(this, b, a, col, i); if (r.grade !== 'perfect') Snd.look(kind); } this.blockLand(a, h, r, t); if (h.up) await this.backUp(h.up); this.refresh(); await this.wait(r.grade === 'perfect' ? 190 : 170); if (h.down) break;
      }
      this.goHome(b); await this.wait(120); a.p.a = 1; if (t.trick && !G.flags['ring-' + t.trick]) { G.flags['ring-' + t.trick] = true; this.news = TRICKS[t.trick].tip; }      // a new trick! The message box tells you how it works
    }
    await this.show(c.foeEnd(gs)); this.calm(b); this.dizzyStars = c.foeDizzy > 0; this.refresh();
    if (c.me.hp <= 0) {
      Snd.uhoh(); this.say(nameOf(c.me) + ' needs a rest.'); this.to(a.p, { rot: -1.35, a: 0.55 }, 360, 'Quad.in'); await this.wait(640);
      const left = this.team.filter(x => x.hp > 0); if (!left.length) return;
      const o = left.length === 1 ? { c: left[0] } : await this.list('Who goes in next?', left.map(x => this.friendOption(x)), false);
      await this.swapTo(o.c); c.swapped = false;
    }
    if (this.turn >= 1 && this.lesson && this.rings >= 3) G.flags.learned = true;
  }

  // ---------- little things that happen after a move ----------
  async show(ev) {
    const { a, b } = this, c = this.core;
    for (const e of ev) {
      if (e.t === 'stars') { Snd.star(); this.refresh(); }
      else if (e.t === 'guard') { this.say(nameOf(c.me) + ' turns hard as iron!'); Snd.shieldUp(); this.wave(a.cx, a.cy, 0xc3d3e6, 1.1); this.refresh(); }
      else if (e.t === 'ghost') { this.say(nameOf(c.me) + ' fades like a ghost...'); Snd.whoosh(); this.to(a.p, { a: 0.45 }, 200); this.puffs(a.cx, a.cy, 5, 0x9fc4ff); this.refresh(); }
      else if (e.t === 'trust') await this.warm(e.n);
      else if (e.t === 'stun' && e.eyes) { this.dizzyStars = true; Snd.dizzy(); this.later(80, () => Snd.win()); this.word(this.W / 2, this.A * 0.3, 'RIGHT BETWEEN THE EYES!', '#ffd84a', 1.35); this.say('Just like David! ' + this.name + ' sees stars' + (e.lost ? ', and the BIG hit is gone!' : '.')); this.to(b.p, { rot: 0.2 }, 200, 'Sine.inOut', { yoyo: true, repeat: 1 }); await this.wait(900); }
      else if (e.t === 'stun') { this.dizzyStars = true; Snd.dizzy(); this.word(b.cx, b.p.y - b.h - 8, 'DIZZY!', '#fff0a8', 0.95); if (e.lost) this.say('Its BIG hit is gone!'); await this.wait(260); }
      else if (e.t === 'nostun') this.say(e.why === 'missed' ? 'Close! Hit the ring to make it dizzy.' : 'It is used to that trick for now.');
      else if (e.t === 'weaken') { this.word(b.cx, b.p.y - b.h - 8, 'WEAKER!', '#c3ccff', 0.85); await this.wait(180); }
      else if (e.t === 'burn') { this.word(b.cx, b.p.y - b.h - 8, 'BURNING!', '#ffb08a', 0.85); await this.wait(180); }
      else if (e.t === 'heal') { if (e.n > 0) { this.healed(a, e.n); await this.wait(200); } }
      else if (e.t === 'pop') { Snd.crack(); this.word(a.cx, a.cy - a.h * 0.5, 'POP! -1 STAR', '#bfe6ff', 0.85); this.refresh(); await this.wait(260); }
      else if (e.t === 'spooked') { this.word(a.cx, a.cy - a.h * 0.5, 'SPOOKED!', '#c3ccff', 0.9); this.refresh(); await this.wait(260); }
      else if (e.t === 'foeheal') { this.word(b.cx, b.cy, '+' + e.n, '#a8f0b0', 0.9); this.refresh(); await this.wait(240); }
      else if (e.t === 'burned') { b.flash(0xff8a4c); Snd.hit('good'); this.word(b.cx, b.cy, '-' + e.n, '#ffb08a', 0.9); this.refresh(); await this.wait(300); }
      else if (e.t === 'angry') { this.angry = true; Snd.roar(); this.shake(0.014, 600); this.say(this.giant ? 'Half way there! But now ' + this.name + ' IS FURIOUS!' : this.name + ' IS ANGRY! But now it will listen to you, too!'); if (this.giant && G.flags['size-' + c.foe.id] == null) c.lookAgain(Aim.now); this.to(b.p, { sx: 1.18, sy: 1.18 }, 180, 'Quad.out', { yoyo: true, repeat: 1 }); this.boom(b.cx, b.cy, 2.4, 0x9a5cff); this.wave(b.cx, b.cy, 0xc9a8ff, 2); await this.wait(1150); }
    }
  }
  async warm(n) { if (!n) return; const { b } = this; for (let i = 0; i < Math.min(4, n); i++) { Snd.heart(this.core.trust - n + i); this.paw(b.cx + rand(-b.w * 0.3, b.w * 0.3), b.cy - b.h * 0.2); await this.wait(110); } this.jump(b, 26, 240); this.refresh(); await this.wait(160); }
  // FAITHFULNESS (or the HELMET OF SALVATION): knocked down... and right back up
  async backUp(how) {
    const { a } = this; this.to(a.p, { rot: -1.2, a: 0.7 }, 260, 'Quad.in'); Snd.uhoh(); await this.wait(420);
    Snd.power(); this.wave(a.cx, a.cy, 0xbfe0ff, 1.8); this.to(a.p, { rot: 0, a: 1 }, 260, 'Back.out'); this.word(a.cx, a.cy - a.h * 0.5, 'BACK UP!', '#ffd84a', 1.3); this.sparks(a.cx, a.cy, 24, 0xbfe0ff); this.say((how === 'helmet' ? 'The HELMET OF SALVATION! ' : '') + nameOf(this.core.me) + ' gets right back up!'); this.refresh(); await this.wait(how === 'helmet' ? 980 : 620);
  }

  // ---------- SPIRIT POWERS ----------
  // 1. pick one of the nine    2. the big moment    3. it happens on the field
  async spirit() {
    const c = this.core, f = await this.board(); if (!f) return false;
    G.flags.spirited = true; this.bubble(false); await this.superMoment(f);
    const r = c.useFruit(f); this.refresh(); await this.fruitShow(f, r); this.refresh(); saveGame(); return !!r.ends;
  }
  board() {
    return new Promise(res => {
      const c = this.core, d = document.createElement('div'); d.id = 'board';
      d.innerHTML = `<header><h2>${icon('flame', 'gold')}<span>Pick a Spirit power!${c.giant ? ' <small>Each one works ONE time here.</small>' : ''}</span></h2><button class="btn pale" data-f="">Back</button></header><div class="grid">${FRUIT_ORDER.map(f => { const F = FRUITS[f], has = c.fruits.includes(f); return `<button class="fruit${has ? '' : ' locked'}${F.light ? ' light' : ''}" style="--c:${F.color}" data-f="${f}" ${c.canFruit(f) ? '' : 'disabled'}><span class="tile">${icon(has ? F.icon : 'lock')}</span><span class="w"><b>${F.name}</b><small>${!has ? (G.seen[F.blur] ? esc(SPECIES[F.blur].name) + ' has it' : 'Not found yet') : (c.canFruit(f) ? F.does : (c.usedUp(f) ? 'Used up for today' : 'It is too proud'))}</small></span></button>`; }).join('')}</div>`;
      $('#fight').appendChild(d); this.say(''); const end = f => { this.box = null; d.remove(); Snd.select(); res(f); }, keys = UI.focusKeys(d, () => end(null));
      d.querySelectorAll('button').forEach(b => { b.onclick = () => end(b.dataset.f || null); });
      this.box = (a, x) => { if (a !== 'num') return keys(a, x); const b = d.querySelectorAll('.fruit')[x.n - 1]; if (b && !b.disabled) b.click(); }; if (!Pad.touch) UI.focusFirst(d, '.fruit:not([disabled])');
    });
  }
  // the whole screen lights up. The first time it stays long enough to read the verse. Tap to go on.
  superMoment(f) {
    const F = FRUITS[f], first = !G.flags['fruit-' + f], d = document.createElement('div'); G.flags['fruit-' + f] = true;
    d.id = 'super'; if (F.light) d.className = 'light'; d.style.setProperty('--c', F.color); d.style.setProperty('--n', F.name.length + 1);
    d.innerHTML = `<i class="rays"></i><div class="mid"><span class="tile">${icon(F.icon)}</span><b>${F.name}!</b><p>${esc(F.lesson)}<small>${F.where}</small></p></div>`;
    $('#fight').appendChild(d); this.say(''); Snd.power(); this.shake(0.007, 280);
    return new Promise(res => {
      const born = this.tnow; let done = false;
      const end = () => { if (done) return; done = true; this.box = null; d.classList.add('bye'); setTimeout(() => d.remove(), 200); res(); }, skip = () => { if (this.tnow - born > 380) end(); };
      d.onpointerdown = skip; this.box = a => { if (a === 'ok' || a === 'back') skip(); }; this.later(first ? 3600 : 1350, end);
    });
  }
  async fruitShow(f, r) {
    const { a, b } = this, n = this.name, me = nameOf(this.core.me), over = (A, t, c, s) => this.word(A.cx, A.cy - A.h * 0.5, t, c, s || 1.15), waves = (A, c, k) => [0, 170, 340].forEach(t => this.later(t, () => this.wave(A.cx, A.cy, c, k)));
    if (f === 'love') { this.say('LOVE heals the whole team!'); Snd.heal(); waves(a, 0xff6a5a, 1.7); this.sparks(a.cx, a.cy, 26, 0xa8f0b0); this.jump(a, 40, 320); over(a, r.n > 0 ? '+' + r.n : 'ALL BETTER!', '#a8f0b0', 1.35); }
    if (f === 'joy') { this.say('JOY! All your stars are full. Now use your biggest attack!'); for (let i = 0; i < Math.max(1, r.n); i++) this.later(i * 80, () => Snd.star()); this.rays(a.cx, a.cy, 0xffd84a, 12, 1.3); this.sparks(a.cx, a.cy, 28, 0xffd84a); this.jump(a, 54, 340); over(a, r.n > 1 ? '+' + r.n + ' STARS!' : 'STARS FULL!', '#ffd84a', 1.25); }
    if (f === 'peace') { this.say(r.lost ? 'The BIG HIT is gone! ' + n + ' skips 2 turns.' : n + ' calms down. It skips 2 turns!'); Snd.heal(); b.pace = 1; waves(b, 0x7fc0ff, 1.8); over(b, 'PEACEFUL', '#bfe0ff'); }
    if (f === 'patience') { this.say(me + ' waits for the right moment. The next attack hits x3!'); Snd.charge(); waves(a, 0x9a7bff, 1.5); this.to(a.p, { sx: 1.08, sy: 0.92 }, 300, 'Sine.inOut', { yoyo: true }); over(a, 'NEXT HIT x3!', '#d9ccff'); }
    if (f === 'kindness') { this.say(me + ' shares a snack. ' + n + ' trusts you more!'); this.wave(b.cx, b.cy, 0x22d8ac, 1.5); over(b, '+' + r.n + ' TRUST!', '#8ff5d8', 1.2); await this.warm(r.n); }
    if (f === 'goodness') {
      this.say(r.dark ? 'The light beats the dark!' : 'A blast of light!');
      [[0xffd84a, 1.7, 0.55], [0xfff3c4, 1.15, 0.9], [0xffffff, 0.6, 1]].forEach((q, i) => { const L = this.add.rectangle(b.cx, -20, b.w * q[1], b.hy + 34, q[0], q[2]).setOrigin(0.5, 0).setDepth(292 + i).setScale(0, 1); this.tweens.add({ targets: L, scaleX: 1, duration: 110, ease: 'Quad.out' }); this.tweens.add({ targets: L, scaleX: 0, alpha: 0, duration: 260, delay: 420, onComplete: () => L.destroy() }); });
      await this.wait(120); b.flash(); Snd.hit('perfect', true); this.boom(b.cx, b.cy, 2, 0xffe27a); this.rays(b.cx, b.cy, 0xffffff, 14, 1.6); this.sparks(b.cx, b.cy, 28, 0xffe27a); this.quake(b, 0xffe27a); this.shake(0.013, 320); if (!REDUCED) this.cameras.main.flash(140, 255, 246, 210); this.knock(b, 40);
      this.word(b.cx + b.w * 0.3, b.cy, '-' + r.dmg, '#ffd84a', 1.7); if (r.broke) { Snd.crack(); this.word(b.cx, b.cy + b.h * 0.34, 'SHIELD SMASHED!', '#ffe27a', 0.95); } else if (r.lost) this.word(b.cx, b.cy + b.h * 0.34, 'NO MORE BIG HIT!', '#ffe27a', 0.95);
    }
    if (f === 'faithfulness') { this.say('Nobody stays down today!'); Snd.shieldUp(); this.rays(a.cx, a.cy, 0xbfd8ff, 12, 1.3); this.wave(a.cx, a.cy, 0xffd84a, 1.7); this.squash(a); over(a, 'SHIELD UP!', '#bfe0ff'); }
    if (f === 'gentleness') { this.say((r.lost ? 'The BIG HIT is gone! ' : '') + n + ' calms down. Its hits are softer now.'); Snd.heal(); waves(b, 0x6fdc8c, 1.6); over(b, 'SOFTER HITS!', '#a8f0b0'); }
    if (f === 'selfcontrol') { this.say('Time slows down. Now the rings are easy to hit!'); Snd.tone(520, 0.9, { to: 130, type: 'sawtooth', vol: 0.12 }); [0, 260, 520].forEach(t => this.later(t, () => this.wave(this.W / 2, this.A * 0.5, 0xff9a4c, 2.6))); over(a, 'SLOW TIME!', '#ffb98a'); }
    await this.wait(f === 'kindness' ? 380 : 860);
  }
  healed(A, n) { Snd.heal(); this.word(A.cx, A.cy, '+' + n, '#a8f0b0', 1.05); this.sparks(A.cx, A.cy, 12, 0xa8f0b0); this.refresh(); }

  async helper() {
    const c = this.core, id = G.hero, as = ASSISTS[HEROES[id].assist], { a, b } = this, r = c.assist();
    const im = this.add.image(-120, this.A * 0.98, bigKey(id)).setOrigin(0.5, 1).setDepth(300), sc = Math.min(this.A * 0.72, 380) / im.height, q = { x: -120, sy: 1 }; im.setScale(sc * (ART.face[id] || 1), sc);
    this.bubble(false); this.say(HEROES[id].name + ': ' + as.name + '!'); Snd.whoosh(); this.tweens.add({ targets: im, x: this.W * (this.flat ? 0.58 : 0.5), duration: 260, ease: 'Back.out' }); await this.wait(330);
    this.tweens.add({ targets: im, scaleY: sc * 0.88, duration: 90, yoyo: true, repeat: 1 }); await this.wait(200);
    if (r.t === 'slash') { this.tweens.add({ targets: im, x: b.cx - 40, duration: 130, ease: 'Quad.in' }); await this.wait(130); this.slashes(b); this.land(b, { dmg: r.dmg, eff: 1 }, { grade: 'perfect' }, 1.2); await this.wait(280); }
    if (r.t === 'inspire') { Snd.levelUp(); this.sparks(a.cx, a.cy, 24); this.word(a.cx, a.cy - a.h * 0.4, '+2 STARS!', '#ffd84a', 1); await this.wait(420); }
    if (r.t === 'dance') { Snd.item(); this.jump(a, 40, 300); this.word(a.cx, a.cy - a.h * 0.4, 'READY TO DODGE!', '#a8f0e0', 0.9); await this.wait(420); }
    if (r.t === 'tactics') { Snd.shieldUp(); this.word(b.cx, b.cy, 'SOFTER HITS!', '#bfe6ff', 0.95); await this.wait(420); }
    if (r.t === 'pouch') { this.healed(a, r.n); addItem(r.item, 1); this.say('Found a ' + ITEMS[r.item].name + ' in the pouch!'); await this.wait(620); }
    this.refresh(); this.tweens.add({ targets: im, x: -180, duration: 240, ease: 'Quad.in', onComplete: () => im.destroy() }); await this.wait(220); if (this.core.over) return;
  }

  // ---------- the timing ring ----------
  pace(ms) { return ms * (this.lesson && this.rings < 4 ? 1.35 : 1) * (PREF.easy ? 1.3 : 1) * (this.core.focus > 0 ? 1.6 : 1); }
  clock() { return this.tnow + Math.min(60, performance.now() - this.stamp); }
  // How wide and how fast it is comes from the LEVEL GAP (ringFor in battlecore.js). trick: see TRICKS
  ring(ms, kind, trick) {
    ms = this.pace(ms); this.rings++; const T = TRICKS[trick] || null, slow = this.core.focus > 0;
    const e = (PREF.easy ? 1.5 : 1) * (slow ? 1.9 : 1), k = this.giant ? 0 : Math.min(3, this.streak), w = this.core.target, t = document.createElement('div');   // missed a few? then the ring is kinder. (Giants are not)
    t.id = 'tap'; t.className = kind + (T ? ' trick' : ''); t.innerHTML = `<span>${T ? T.word : { hit: 'HIT!', block: 'BLOCK!', friend: 'NOW!' }[kind]}${Pad.touch ? '' : '<small>click anywhere</small>'}</span>`;
    t.addEventListener('pointerdown', ev => { ev.preventDefault(); this.press(); }); $('#fight').appendChild(t); if (T) Snd.trick();
    return new Promise(res => { this.timing = { t0: this.tnow, T: this.tnow + ms, ms, kind, trick: T, perf: (w.perfect + k * 10) * e, good: (w.good + k * 20) * e, plain: kind !== 'friend' && !slow && !T, res, el: t, got: null }; });
  }
  press() {
    const t = this.timing; if (!t || t.got) return;
    if (t.kind !== 'block' && this.clock() - t.t0 < Math.min(250, (t.ms - t.good) / 2)) return;   // the 2nd click of a double-click on the attack: that was not for the ring
    const err = this.clock() - t.T, a = Math.abs(err); t.got = a <= t.perf ? 'perfect' : (a <= t.good ? 'good' : 'miss'); t.early = err < 0; t.err = err; t.at = this.clock();
    if (t.got === 'miss') Snd.nope();
  }
  tickRing() {
    const t = this.timing, g = this.ringG; g.clear(); if (!t) return;
    const now = this.tnow; if (!t.got && now > t.T + t.good) { t.got = 'miss'; t.early = false; }
    if (t.got && now >= t.T) { this.timing = null; t.el.remove(); this.streak = t.got === 'miss' ? this.streak + 1 : 0; if (t.plain) Aim.add(t.err == null ? 999 : t.err); t.res({ grade: t.got, early: t.early, err: t.err }); return; }
    // way = how far the ring has come: 0 = far away, 1 = it touches the white one. A trick bends the way, but never the end
    const T = t.trick, slot = Math.min(0.4, t.good / t.ms), way = u => (u >= 1 ? u : (T ? T.at(u, slot) : u)), far = 1.9, { x, y, r: r0 } = this.spot, R = q => (T && T.inside ? Math.max(3, r0 * q) : Math.max(8, r0 * (1 + far * (1 - q))));
    const u = ((t.got ? t.at || t.T : now) - t.t0) / t.ms, r = R(way(u)), edge = R(way(1 - slot)), see = T && T.see && !t.got ? T.see(u) : 1;
    const col = T ? 0xff7a3d : { hit: 0xffc32b, block: 0x3d9bff, friend: 0x22d8ac }[t.kind], near = Math.abs(now - t.T) < t.perf, c = t.got === 'miss' ? 0x8a98b0 : (near ? 0xffffff : col);
    // the lit part: press while the ring is in there, and it counts
    if (edge > r0) { g.fillStyle(col, 0.22); g.fillCircle(x, y, edge); } else { g.lineStyle(r0 - edge, col, 0.34); g.strokeCircle(x, y, (r0 + edge) / 2); } g.lineStyle(2, 0xffffff, 0.75); g.strokeCircle(x, y, edge);
    g.lineStyle(11, 0x0d1730, 1); g.strokeCircle(x, y, r0); g.lineStyle(6, 0xffffff, 1); g.strokeCircle(x, y, r0); if (see <= 0.01) return;
    g.lineStyle(near ? 15 : 12, 0x0d1730, see); g.strokeCircle(x, y, r); g.lineStyle(near ? 10 : 7, c, see); g.strokeCircle(x, y, r);
    if (T) for (let i = 0, m = Math.min(1, r / 40); i < 6; i++) { const a = i * Math.PI / 3 + now / 300, kx = x + Math.cos(a) * r, ky = y + Math.sin(a) * r; g.fillStyle(0x0d1730, see); g.fillCircle(kx, ky, 9 * m); g.fillStyle(c, see); g.fillCircle(kx, ky, 6 * m); }      // knobs = careful, this ring plays a trick!
  }
  grade(A, g, r) { if (GRADE_WORD[g]) this.word(A.cx, A.cy - A.h * 0.55, GRADE_WORD[g][0], GRADE_WORD[g][1], g === 'perfect' ? 1.15 : 0.9); else if (r) this.word(A.cx, A.cy - A.h * 0.55, r.early ? 'TOO EARLY' : 'TOO LATE', '#c9d6ea', 0.75); }

  // your hit lands
  land(B, h, r, big) {
    const g = r.grade; Snd.hit(g, g === 'perfect' || h.eff > 1); this.grade(B, g, r); B.flash();
    this.boom(B.cx, B.cy, (g === 'perfect' ? 1.15 : 0.85) * (big || 1), g === 'perfect' ? 0xffd84a : 0xffffff); this.sparks(B.cx, B.cy, g === 'perfect' ? 16 : 7);
    if (h.blocked) { Snd.shieldUp(); this.word(B.cx, B.cy + B.h * 0.32, 'SHIELD!', '#bfe6ff', 0.8); } if (h.broke) { Snd.crack(); this.word(B.cx, B.cy + B.h * 0.32, 'SHIELD SMASHED!', '#ffd84a', 0.9); this.sparks(B.cx, B.cy, 22, 0x9fdcff); }
    this.word(B.cx + B.w * 0.3, B.cy, '-' + h.dmg, h.crit ? '#ffd84a' : (h.eff > 1 ? '#ffe27a' : '#ffffff'), (g === 'perfect' ? 1.5 : 1.2) * (h.crit ? 1.25 : 1)); if (h.eff > 1 && !h.blocked) this.later(120, () => this.word(B.cx, B.cy + B.h * 0.3, 'SUPER!', '#ffe27a', 0.95)); if (h.crit) this.later(60, () => this.word(B.cx, B.cy - B.h * 0.2, 'DOUBLE!', '#ffd84a', 1));
    this.shake(g === 'perfect' ? 0.009 : 0.004, g === 'perfect' ? 200 : 120); this.knock(B, g === 'perfect' ? 34 : 18); this.stop(g === 'perfect' ? 100 : 45);
  }
  // its hit lands (or you block it!)
  blockLand(A, h, r, t) {
    const g = r.grade;
    if (h.saved) { Snd.shieldUp(); Snd.shine(2); this.rays(A.cx, A.cy, 0x9fc4ff, 12, 1.4); this.wave(A.cx, A.cy, 0xffd84a, 1.6); this.sparks(A.cx, A.cy, 18, 0xbfe0ff); this.word(A.cx, A.cy - A.h * 0.5, 'SHIELD OF FAITH!', '#9fc4ff', 1.15); this.knock(this.b, 20); this.stop(80); return; }
    if (t.auto === 'dodge') { Snd.whoosh(); this.to(A.p, { x: A.hx - A.w * 0.6 }, 110, 'Quad.out', { yoyo: true }); this.word(A.cx, A.cy - A.h * 0.5, 'DODGED!', '#a8f0e0', 1); return; }
    if (g === 'perfect') { Snd.block('perfect'); this.boom(A.cx + A.w * 0.3, A.cy, 1.1, 0x9fdcff); this.sparks(A.cx + A.w * 0.3, A.cy, 14, 0xbfe6ff); this.word(A.cx, A.cy - A.h * 0.5, t.auto ? 'NO DAMAGE!' : 'BLOCKED! +1 STAR', '#9fe0ff', t.auto ? 1 : 1.05); this.knock(this.b, 26); this.stop(80); return; }
    if (g === 'good') { Snd.block('good'); this.word(A.cx, A.cy - A.h * 0.5, 'GOOD BLOCK', '#ffffff', 0.9); this.knock(A, 12); this.shake(0.003, 110); } else { Snd.ouch(); A.flash(0xff6b5e); this.boom(A.cx, A.cy, 1.25, 0xff8d7e); this.grade(A, null, r); this.knock(A, 34); this.shake(0.011, 220); this.stop(70); }
    this.word(A.cx + A.w * 0.28, A.cy, '-' + h.dmg, g === 'good' ? '#ffffff' : '#ff9d8f', g === 'good' ? 1 : 1.35);
    if (h.hung) this.later(160, () => { Snd.star(); this.word(A.cx, A.cy + A.h * 0.2, 'HANGS ON!', '#ffd84a', 1.05); });
    if (h.splash) this.later(220, () => this.word(A.cx, A.cy + A.h * 0.34, 'TEAM SPLASH! -' + h.splash, '#9fd4ff', 0.85));
  }

  // ---------- moving things ----------
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  later(ms, f) { this.time.delayedCall(ms, f); }
  to(o, v, ms, ease, x) { return this.tweens.add(Object.assign({ targets: o, duration: ms, ease: ease || 'Quad.out' }, v, x)); }
  kill(A) { this.tweens.killTweensOf(A.p); A.p.sx = A.p.sy = 1; A.p.rot = A.p.turn = 0; }
  lunge(A, B, ms, again, fake) {   // gets there exactly when the ring closes
    this.kill(A); const gx = B.hx - A.side * (B.w * 0.42 + A.w * 0.2), gy = A.hy + (B.hy - A.hy) * 0.72, back = again ? 0.42 : 0.52, w = fake ? 0.74 : back;
    if (again) this.to(A.p, { x: A.p.x - A.side * 54, up: 14 }, ms * w, 'Quad.out'); else this.to(A.p, { x: A.hx - A.side * 26, sx: 1.12, sy: 0.84, up: 0, y: A.hy }, ms * w, 'Quad.out');
    this.to(A.p, { x: gx, y: gy, sx: 0.94, sy: 1.08, rot: A.side * 0.16 }, ms * (1 - w), 'Quad.in', { delay: ms * w }); this.to(A.p, { up: B.h * 0.2 }, ms * (1 - w) * 0.5, 'Quad.out', { delay: ms * w, yoyo: true });
  }
  goHome(A) { this.kill(A); A.face = 1; A.trail = null; if (A.heavy) { const far = Math.abs(A.p.x - A.hx) + A.p.up > 30; this.to(A.p, { x: A.hx, y: A.hy, a: 1, up: 0 }, 330, 'Quad.inOut', { onComplete: () => { if (far) { this.squash(A); this.quake(A, 0xd9c2a0); } } }); return; } this.to(A.p, { x: A.hx, y: A.hy, a: 1 }, 240, 'Quad.inOut'); this.to(A.p, { up: Math.max(26, A.p.up * 0.9) }, 110, 'Quad.out', { onComplete: () => this.to(A.p, { up: 0 }, 130, 'Quad.in', { onComplete: () => this.squash(A) }) }); }
  squash(A) { this.to(A.p, A.heavy ? { sx: 1.05, sy: 0.95 } : { sx: 1.12, sy: 0.88 }, 70, 'Quad.out', { yoyo: true }); }
  jump(A, h, ms) { this.to(A.p, { up: h }, ms / 2, 'Quad.out', { yoyo: true, onComplete: () => this.squash(A) }); }
  knock(A, d) { this.tweens.killTweensOf(A.p); const h = A.heavy; if (h) d *= 0.45; A.p.turn = 0; A.p.sx = h ? 0.95 : 0.86; A.p.sy = h ? 1.04 : 1.12; A.p.rot = -A.side * (h ? 0.05 : 0.1); A.p.up = 0; A.p.x = (A === this.b || A.p.x === A.hx ? A.hx : A.p.x) - A.side * d; this.to(A.p, { x: A.hx, y: A.hy, sx: 1, sy: 1, rot: 0 }, 300, 'Back.out'); }
  // hold still for a blink, right when the hit looks the biggest
  stop(ms) { if (REDUCED) return; this.later(64, () => { this.tweens.timeScale = 0.02; this.later(ms, () => { this.tweens.timeScale = 1; }); }); }
  shake(k, ms) { if (!REDUCED) this.cameras.main.shake(ms, k); }
  arc(im, x0, y0, x1, y1, ms, h, delay, spin, turn) { const o = { k: 0 }; im.setPosition(x0, y0); this.tweens.add({ targets: o, k: 1, duration: ms, delay: delay || 0, onUpdate: () => { const k = o.k; im.setPosition(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h * Math.abs(x1 - x0) * 0.5); im.rotation = (turn || 0) + k * (spin || 0); } }); }
  // lean back... and let go
  aim(A, ms) { this.kill(A); this.to(A.p, { x: A.hx - A.side * 20, y: A.hy, up: 0, sx: 1.1, sy: 0.88 }, ms * 0.45, 'Quad.out'); this.to(A.p, { x: A.hx + A.side * 24, sx: 0.96, sy: 1.06 }, ms * 0.14, 'Quad.in', { delay: ms * 0.45 }); this.to(A.p, { x: A.hx, sx: 1, sy: 1 }, 220, 'Quad.out', { delay: ms * 0.7 }); }
  throwAt(f, A, B, ms) {
    this.aim(A, ms); const im = this.pic(f.key, A.cx, A.cy, 0), s = f.s * this.u; this.tweens.add({ targets: im, scale: s, duration: ms * 0.4, ease: 'Back.out' }); if (A.side < 0) im.setFlipX(true);
    this.arc(im, A.hx + A.side * A.w * 0.3, A.hy - A.h * 0.72, B.hx, B.hy - B.h * 0.5, ms * 0.5, f.arc, ms * 0.5, f.spin * A.side, (f.turn || 0) * A.side); this.later(ms + 24, () => im.destroy());
    if (f.trail) for (let i = 0; i < 9; i++) this.later(ms * (0.5 + i * 0.05), () => { if (im.active) this.sparks(im.x, im.y, 1, f.trail); });
  }
  // a whole bunch of little ones, and the last one lands with the ring
  volley(key, A, B, ms, n) {
    this.aim(A, ms); const x0 = A.hx + A.side * A.w * 0.3;
    for (let i = 0; i < n; i++) { const y0 = A.hy - A.h * (0.45 + 0.1 * i), y1 = B.hy - B.h * (0.3 + 0.4 * i / Math.max(1, n - 1)), m = this.pic(key, x0, y0, 0).setRotation(Math.atan2(y1 - y0, B.hx - x0)), end = ms - (n - 1 - i) * 34; this.tweens.add({ targets: m, scale: 1.15 * this.u, duration: ms * 0.25, delay: i * 25, ease: 'Back.out' }); this.tweens.add({ targets: m, x: B.hx, y: y1, duration: ms * 0.34, delay: end - ms * 0.34, ease: 'Quad.in' }); this.later(end + 16, () => m.destroy()); }
  }
  stream(key, A, B, ms, n) { for (let i = 0; i < n; i++) this.later(ms * 0.58 + i * 15, () => { const m = this.pic(key, 0, 0, rand(0.55, 1) * this.u); this.arc(m, A.hx + A.side * A.w * 0.32, A.hy - A.h * 0.66, B.hx + rand(-14, 14), B.hy - B.h * rand(0.38, 0.62), ms * 0.42, 0.16, 0, 0, 1.4 * A.side); this.later(ms * 0.42 + 16, () => m.destroy()); }); }
  // so fast that you only see where it was
  dashThrough(A, B, ms, i) {
    const S = A.side, rest = ms * (i ? 0.34 : 0.52), x0 = i ? A.p.x : A.hx - S * 30, end = i % 2 ? A.hx : clampN(B.hx + S * (B.w * 0.5 + A.w * 0.6), -A.w * 0.2, this.W + A.w * 0.2), run = (ms - rest) * Math.abs(end - x0) / Math.max(24, Math.abs(B.hx - x0));
    this.kill(A); this.to(A.p, { x: x0, up: 0, sx: 1.16, sy: 0.82 }, rest * 0.9, 'Quad.out'); this.later(rest, () => { A.trail = 0x8cc8ff; }); this.to(A.p, { x: end, y: B.hy + 14, sx: 1.14, sy: 0.92, rot: (i % 2 ? -S : S) * 0.12 }, run, 'Linear', { delay: rest, onComplete: () => { A.trail = null; A.face = i % 2 ? 1 : -1; } });
  }
  // jump right off the top of the screen, and come down on its head
  drop(A, B, ms) {
    this.kill(A); this.to(A.p, { up: 0, sx: 1.18, sy: 0.78 }, ms * 0.16, 'Quad.out'); this.to(A.p, { up: this.A + A.h, sx: 0.86, sy: 1.16 }, ms * 0.3, 'Quad.in', { delay: ms * 0.16 });
    this.later(ms * 0.55, () => { A.p.x = B.hx - A.side * 8; A.p.y = B.hy + 6; A.face = 1; A.trail = 0xffe45c; }); this.to(A.p, { up: B.h * 0.5 }, ms * 0.36, 'Quad.in', { delay: ms * 0.64 });
  }
  bolt(B, k) { const im = this.pic('bolt', B.cx + (k ? B.w * k * (Math.random() < 0.5 ? -1 : 1) : 0), B.cy, 1).setOrigin(0.5, 0.95); im.setScale(B.h / (k ? 130 : 80), (B.cy + 60) / im.height); this.tweens.add({ targets: im, alpha: 0, duration: 240, delay: 60, onComplete: () => im.destroy() }); if (!REDUCED && !k) this.cameras.main.flash(90, 255, 250, 200); }

  // ---------- pieces of an attack (attacks.js picks which) ----------
  get u() { return clampN(this.b.size / 210, 0.55, 1.3); }
  pic(key, x, y, s, tint) { const m = this.add.image(x, y, key).setDepth(296).setScale(s == null ? 1 : s); if (tint != null) m.setTint(tint); return m; }
  claws(B, c, n, side, k) {
    const h = B.h * 0.74 * (k || 1) / 150, gap = 36 * this.u * (k || 1);
    for (let i = 0; i < n; i++) [[c, 1.7, 1.14], [0xffffff, 0.85, 1]].forEach((q, j) => {
      const o = i - (n - 1) / 2, m = this.pic('claw', B.cx + o * gap, B.cy + o * 9 * side, 1, q[0]).setRotation(0.55 * side).setScale(q[1] * this.u * side, 0).setDepth(296 + j);
      this.tweens.add({ targets: m, scaleY: h * q[2], duration: 75, delay: i * 28, ease: 'Quad.out' }); this.tweens.add({ targets: m, alpha: 0, scaleX: 0, duration: 190, delay: 150 + i * 28, onComplete: () => m.destroy() });
    });
  }
  rays(x, y, c, n, k) { const u = this.u * (k || 1); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(-0.14, 0.14), r = 52 * u, m = this.add.rectangle(x + Math.cos(a) * r, y + Math.sin(a) * r, rand(38, 84) * u, 8 * u, c).setOrigin(0, 0.5).setRotation(a).setDepth(294).setScale(0, 1); this.tweens.add({ targets: m, scaleX: 1, duration: 70, ease: 'Quad.out' }); this.tweens.add({ targets: m, x: x + Math.cos(a) * r * 2.4, y: y + Math.sin(a) * r * 2.4, scaleX: 0, duration: 190, delay: 80, onComplete: () => m.destroy() }); } }
  wave(x, y, c, k) { const m = this.add.circle(x, y, 96 * this.u * (k || 1)).setStrokeStyle(11, c, 1).setDepth(293).setScale(0.2); this.tweens.add({ targets: m, scale: 1, duration: 330, ease: 'Quad.out' }); this.tweens.add({ targets: m, alpha: 0, duration: 200, delay: 140, onComplete: () => m.destroy() }); }
  quake(B, c) { const m = this.add.ellipse(B.p.x, B.hy, B.w * 2.1, B.w * 0.56).setStrokeStyle(10, c, 1).setDepth(92).setScale(0.2); this.tweens.add({ targets: m, scale: 1, alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => m.destroy() }); this.puffs(B.p.x, B.hy, 6, 0xe8e2d4); this.shake(0.009, 200); }
  bits(key, x, y, n, s) { for (let i = 0; i < n; i++) { const u = this.u, m = this.pic(key, x, y, s * u * rand(0.7, 1.25)), vx = rand(-180, 180) * u, vy = rand(-230, -70) * u, spin = rand(-8, 8), o = { k: 0 }; this.tweens.add({ targets: o, k: 1, duration: rand(430, 640), onUpdate: () => m.setPosition(x + vx * o.k, y + vy * o.k + 330 * u * o.k * o.k).setRotation(spin * o.k).setAlpha(o.k > 0.7 ? (1 - o.k) / 0.3 : 1), onComplete: () => m.destroy() }); } }
  puffs(x, y, n, c) { for (let i = 0; i < n; i++) { const m = this.pic('smoke', x + rand(-40, 40) * this.u, y + rand(-14, 8), 0.2, c).setAlpha(0.85); this.tweens.add({ targets: m, x: m.x + rand(-60, 60) * this.u, y: m.y - rand(14, 60) * this.u, scale: rand(0.6, 1.1) * this.u, alpha: 0, duration: rand(380, 620), ease: 'Quad.out', onComplete: () => m.destroy() }); } }
  boom(x, y, s, tint) { const im = this.add.image(x, y, 'boom').setDepth(290).setTint(tint).setScale(0.2).setRotation(rand(0, 6)); s *= clampN(this.b.size / 210, 0.6, 1.3); this.tweens.add({ targets: im, scale: s, duration: 90, ease: 'Quad.out' }); this.tweens.add({ targets: im, alpha: 0, scale: s * 1.25, duration: 170, delay: 90, onComplete: () => im.destroy() }); }
  sparks(x, y, n, tint) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), r = rand(40, 130) * clampN(this.b.size / 210, 0.6, 1.3), im = this.add.image(x, y, 'spark').setDepth(295).setTint(tint || pickOne([0xffd84a, 0xffffff, 0x7fd0ff])).setScale(rand(0.3, 0.8)); this.tweens.add({ targets: im, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, angle: 200, scale: 0, duration: rand(280, 560), ease: 'Cubic.out', onComplete: () => im.destroy() }); } }
  slashes(B) { for (let i = 0; i < 3; i++) { const g = this.add.rectangle(B.cx + (i - 1) * 34, B.cy, 12, B.h * 0.9, 0xffffff).setDepth(296).setRotation(0.6).setScale(1, 0); this.tweens.add({ targets: g, scaleY: 1, duration: 80, delay: i * 45 }); this.tweens.add({ targets: g, alpha: 0, duration: 160, delay: 130 + i * 45, onComplete: () => g.destroy() }); } }
  paw(x, y) { const im = this.add.image(x, y, 'paw').setDepth(300).setScale(0); this.tweens.add({ targets: im, scale: 1.1, duration: 160, ease: 'Back.out' }); this.tweens.add({ targets: im, y: y - 90, x: x + rand(-30, 30), alpha: 0, duration: 800, delay: 160, onComplete: () => im.destroy() }); }
  word(x, y, text, color, s) {
    const size = (this.slim ? 23 : 30) * (s || 1), t = this.add.text(0, 0, text, { fontFamily: '"Lilita One", sans-serif', fontSize: size + 'px', color, stroke: '#0d1730', strokeThickness: Math.max(6, size * 0.26), resolution: Math.max(1, Math.ceil(this.res)) }).setOrigin(0.5).setDepth(500);
    t.setPosition(clampN(x, t.width / 2 + 4, this.W - t.width / 2 - 4), Math.max(t.height / 2 + 4, y)).setScale(0.3); this.tweens.add({ targets: t, scale: 1, duration: 150, ease: 'Back.out' }); this.tweens.add({ targets: t, y: t.y - 34, alpha: 0, duration: 420, delay: 560, onComplete: () => t.destroy() }); return t;
  }

  update(time, ms) {
    const dt = Math.min(0.05, ms / 1000); this.tnow += dt * 1000; this.stamp = performance.now();
    this.a.draw(dt); this.b.draw(dt); this.tickRing(); if (this.leaving) return;
    if ((this.ghostT = (this.ghostT || 0) - dt) <= 0) { this.ghostT = 0.024; [this.a, this.b].forEach(A => { if (!A.trail) return; const i = A.img, g = this.add.image(i.x, i.y, i.texture.key).setOrigin(i.originX, i.originY).setScale(i.scaleX, i.scaleY).setRotation(i.rotation).setDepth(i.depth - 1).setAlpha(0.5).setTint(A.trail); this.tweens.add({ targets: g, alpha: 0, duration: 230, onComplete: () => g.destroy() }); }); }
    const c = this.core, b = this.b, a = this.a, T = this.tnow / 1000, g = this.fxG, k = this.back; g.clear(); k.clear();
    if (c.foeShield) { const s = 1 + Math.sin(T * 5) * 0.02; g.fillStyle(0x7fc4ff, 0.26); g.fillEllipse(b.cx, b.cy, b.w * 1.35 * s, b.h * 1.25 * s); g.lineStyle(7, 0x0d1730, 0.9); g.strokeEllipse(b.cx, b.cy, b.w * 1.35 * s, b.h * 1.25 * s); g.lineStyle(4, 0xd9f1ff, 1); g.strokeEllipse(b.cx, b.cy, b.w * 1.35 * s, b.h * 1.25 * s); }
    if (c.foeCharged || this.angry) { const col = c.foeCharged ? 0xff7a3c : 0xb35cff; for (let i = 3; i > 0; i--) { k.fillStyle(col, 0.1 + 0.03 * Math.sin(T * 9)); k.fillEllipse(b.cx, b.cy, b.w * (1 + i * 0.2), b.h * (0.95 + i * 0.16)); } if (Math.random() < dt * 16) this.sparks(b.cx + rand(-b.w / 2, b.w / 2), b.p.y - rand(0, b.h), 1, col); }
    const bigger = 1 + Math.sin(T * 5) * 0.02, bowl = (A, col, line) => { g.fillStyle(col, 0.2); g.fillEllipse(A.cx, A.cy, A.w * 1.4 * bigger, A.h * 1.2 * bigger); g.lineStyle(7, 0x0d1730, 0.9); g.strokeEllipse(A.cx, A.cy, A.w * 1.4 * bigger, A.h * 1.2 * bigger); g.lineStyle(4, line, 1); g.strokeEllipse(A.cx, A.cy, A.w * 1.4 * bigger, A.h * 1.2 * bigger); };
    if (c.guard === 'shield') bowl(a, 0x9fc4ff, 0xffd84a); if (c.guard === 'wait') bowl(a, 0x9a7bff, 0xd9ccff);
    if (c.foeStill > 0) { k.fillStyle(0x3d9bff, 0.2 + 0.05 * Math.sin(T * 3)); k.fillEllipse(b.cx, b.cy, b.w * 1.5, b.h * 1.25); }
    if (c.times > 1 || c.boost > 1) { k.fillStyle(0xffd84a, 0.16 + 0.06 * Math.sin(T * 7)); k.fillEllipse(a.cx, a.cy, a.w * 1.35, a.h * 1.2); if (Math.random() < dt * 8) this.sparks(a.cx + rand(-a.w / 2, a.w / 2), a.p.y - rand(0, a.h), 1, 0xffd84a); }
    if (c.foeBurn > 0 && Math.random() < dt * 14) this.sparks(b.cx + rand(-b.w / 3, b.w / 3), b.cy + rand(-b.h / 3, b.h / 3), 1, 0xff8a4c);
    if (this.dizzyStars) for (let i = 0; i < 3; i++) { const q = T * 5 + i * 2.09; g.fillStyle(0x0d1730, 1); g.fillCircle(b.cx + Math.cos(q) * b.w * 0.36, b.p.y - b.h * 1.0 + Math.sin(q) * 11, 9); g.fillStyle(0xffd84a, 1); g.fillCircle(b.cx + Math.cos(q) * b.w * 0.36, b.p.y - b.h * 1.0 + Math.sin(q) * 11, 6); }
    this.bg.x = this.bgx - (a.p.x - a.hx) * 0.02;
    const e = $('#intent'); if (e && !e.classList.contains('off')) {
      const w = e.offsetWidth / 2, h = e.offsetHeight, card = $('#foeCard'), cr = card.offsetLeft + card.offsetWidth + 8, cb = card.offsetTop + card.offsetHeight + 8; let x = clampN(b.hx, w + 8, this.W - w - 8), y = Math.max(h + 8, b.hy - b.h - 16);
      const under = !this.flat && this.slim && b.hy + h + 14 < this.A - 62; e.classList.toggle('under', under); e.classList.toggle('side', this.flat); if (under) y = b.hy + h + 14; else if (this.flat) { x = Math.max(cr + w, b.hx - b.w / 2 - w - 10); y = Math.max(h + 10, b.hy - b.h * 0.62); } else if (y - h < cb && x - w < cr) { if (cr + w * 2 + 6 <= this.W) x = cr + w; else y = cb + h; }
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--tail', clampN(b.hx - x, 24 - w, w - 24) + 'px');
    }
  }

  // ---------- the end ----------
  async finish(how) {
    const { a, b } = this, c = this.core, foe = this.o.foe, s = SPECIES[foe.id], n = this.name; this.bubble(false); G.flags.learned = true; this.dizzyStars = false; this.angry = false;
    if (how === 'friend') {
      Snd.friend(); this.say(n + ' wants to be your friend!'); this.kill(b); this.jump(b, 60, 380); for (let i = 0; i < 12; i++) this.later(i * 60, () => this.paw(b.cx + rand(-70, 70), b.cy + rand(-60, 40))); await this.wait(760);
      b.flip *= 1; this.to(b.p, { x: a.hx + a.w * 0.9, y: a.hy - 6 }, 420, 'Quad.inOut'); this.jump(a, 40, 340); await this.wait(560);
    } else if (how === 'beat' && this.giant) await this.giantFalls();
    else if (how === 'beat') { this.say(n + ' runs home to rest!'); this.kill(b); this.to(b.p, { up: 70, rot: 1.2 }, 260, 'Quad.out'); await this.wait(240); this.boom(b.cx, b.cy, 1.8, 0xffffff); this.sparks(b.cx, b.cy, 30); this.to(b.p, { a: 0, sx: 0.2, sy: 0.2 }, 180); Snd.win(); this.jump(a, 54, 380); await this.wait(620); }
    else { Snd.lose(); this.say('Everybody is worn out...'); await this.wait(900); }
    const was = new Map(G.team.map(x => [x, x.xp / xpNeeded(x.lvl) * 100])), gain = how === 'lost' && !this.giant ? [] : c.rewards(how), left = xpNeeded; let title, text = '', pic = foe.id;
    if (how === 'friend') {
      foe.hp = maxHpFor(foe); title = n + ' is your friend!';
      if (addToTeam(foe)) text = 'Welcome to the team!'; else if (G.farmBoarded.length < FARM_MAX || s.blur) { G.farmBoarded.push(foe); if (s.blur) G.befriended[foe.id] = true; text = 'Your team is full, so ' + n + ' waits for you at Tiller\'s ranch.'; } else { addItem('bigberry', 1); text = 'The ranch is full! ' + n + ' gives you a BIG BERRY and waves goodbye.'; }
    } else if (how === 'beat' && this.giant) {
      const first = !G.flags['armor-' + this.giant.prize], drop = first ? 'starseed' : 'honey'; addItem(drop, 1);
      title = 'You beat ' + n + '!'; text = first ? 'The giant was guarding something very old... and now it is YOURS! (You also found a ' + ITEMS[drop].name + '.)' : 'Again! You found a ' + ITEMS[drop].name + '.';
    } else if (how === 'lost' && this.giant) {
      const pc = Math.max(1, Math.round(c.brave * 100)); title = pc >= 80 ? 'SO close!' : (pc >= 50 ? 'Great fight!' : 'Brave try!'); pic = c.me.id;
      text = 'You took away ' + pc + '% of ' + n + "'s health! Everyone who fought learned something. Grow a level or two, and your chances get much better!";
    } else if (how === 'beat') {
      title = nameOf(c.me) + ' won!'; pic = c.me.id; const roll = Math.random(), drop = c.boss ? ['honey', 1] : (s.blur ? ['bigberry', 1] : (roll < 0.14 ? ['bigberry', 1] : (roll < 0.62 ? ['berry', 2] : null)));
      if (drop) { addItem(drop[0], drop[1]); text = n + ' dropped ' + drop[1] + ' ' + plural(ITEMS[drop[0]].name, drop[1]) + '!'; } if (s.blur) text += ' It goes home for a nap. Next time, win its trust and it joins you!';
    } else { title = 'Time for a nap'; text = World.now && World.now.map.delve ? 'Your friends carry you back to the front steps. Everybody feels better!' : 'You all wake up at the church, feeling much better.'; pic = c.me.id; }
    saveGame(); this.say('');
    const d = document.createElement('div'); d.id = 'result';
    const hint = how !== 'lost' && G.team.length > 1 && (G.flags.winHint || 0) < 3; if (hint) G.flags.winHint = (G.flags.winHint || 0) + 1;
    const row = g => `<div class="${g.up ? 'up' : ''}">${face(g.c.id)}<b>${esc(nameOf(g.c))} <span class="lv">Lv ${g.c.lvl}</span></b><i>${g.up ? 'LEVEL UP!' : ''}</i><span class="bar xpb"><b data-w="${clampN(g.c.xp / left(g.c.lvl) * 100, 0, 100)}" style="width:${g.up ? 0 : was.get(g.c)}%"></b></span><em>+${g.amt} XP</em></div>`;
    d.innerHTML = `<div class="res"><img class="big" src="${ART.mine[pic] || SPECIES[pic].giant ? ART.url[pic] : 'assets/cut/' + pic + '.webp'}" alt=""><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${gain.length ? `<div class="gain">${gain.map(row).join('')}</div>` : ''}${hint ? '<p class="hint">The winner gets the XP. Let a small friend win, and it grows fast!</p>' : ''}<button class="btn">${how === 'lost' ? (this.giant ? 'Back on our feet!' : 'Good morning!') : 'Keep going'}</button></div>`;
    $('#fight').appendChild(d); setTimeout(() => d.querySelectorAll('[data-w]').forEach(e => { e.style.width = e.dataset.w + '%'; }), 120); if (gain.some(g => g.up)) setTimeout(() => Snd.levelUp(), 350);
    await new Promise(res => { const born = this.tnow, end = () => { if (this.tnow - born < 420) return; this.box = null; Snd.select(); res(); }; $('.btn', d).onclick = end; this.box = a2 => { if (a2 === 'ok' || a2 === 'back') end(); }; if (!Pad.touch) UI.focusFirst(d); });
    this.leave(how);
  }
  leave(how) {
    if (this.leaving) return; this.leaving = true; saveGame();
    UI.iris('close', { x: this.W / 2, y: this.A * 0.6 }, () => { const m = this.scene; m.stop(); m.wake('World', { how }); });
  }
}
window.Battle = Battle;
