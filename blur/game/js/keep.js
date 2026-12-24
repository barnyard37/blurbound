// ============================================================
// THE KEEPER. It looks after your saved games.
//   THE POCKET = this browser's own storage. Quick, but some apps
//                empty it when you close them. (Bye bye, save!)
//   THE SAFE   = your own Claude account. It is only there when the
//                game runs as a page on claude.ai. Nobody else can look
//                inside, and it follows you to every phone and computer.
// Every save goes in the pocket at once, and in the safe a moment later.
// The Keeper never throws a game away. Every save remembers its family
// tree (the "trail": which screens it was played on, and until when). So the
// Keeper can tell "the same game, but played further" from "two different
// games". Played the same game on two screens at the same time? You get both!
// ============================================================
const Keep = {
  dev: Math.random().toString(36).slice(2, 10),   // this screen, this visit
  state: 'pocket',     // 'looking' for the safe -> 'safe'. Or 'slow' (no answer yet), or 'pocket' (there is no safe here)
  on: 0,               // the game that is being played right now (0 = the title page)
  hold: false,         // true = do not save, a newer game is on its way in
  far: {},             // what is in the safe
  out: {},             // what is on its way to the safe right now
  notes: {},           // what was the same in the pocket AND in the safe, the last time we looked
  timer: {}, busy: {}, again: {}, sentAt: {}, fails: 0,
  stale: {},           // places where another screen may have put something new. Look first, then write!
  MOST: 9,             // three places to save, and some more in case two screens played the same game

  // ---------- the pocket ----------
  newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
  mine(s) {
    const raw = STORE.get(slotKey(s)); if (!raw) return null; let d; try { d = JSON.parse(raw); } catch (e) { return null; }
    if (!d || typeof d !== 'object') return null;
    if (!d.gid || !d.dev) { d.gid = d.gid || this.newId(); d.dev = 'old'; d.savedAt = d.savedAt || 1; const r = JSON.stringify(d); STORE.set(slotKey(s), r); return this.card(r, d); }   // a save from before there was a Keeper
    return this.card(raw, d);
  },
  // sig = a fingerprint of everything that matters. Only walked a few steps? Then it is still the same
  card(raw, d) { const t = JSON.stringify({ ...d, savedAt: 0, at: 0, dev: 0, gid: 0, trail: 0 }); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return { raw, d, at: d.savedAt || 1, gid: d.gid, dev: d.dev, trail: d.trail || {}, sig: t.length + '.' + h.toString(36) }; },
  jot(s, c) { if (c) this.notes[s] = c.gone ? c : { at: c.at, gid: c.gid, sig: c.sig }; else delete this.notes[s]; STORE.set('blurbound-notes', JSON.stringify(this.notes)); },
  // the family tree of a game that goes on from this save. (The 12 newest screens are plenty)
  grow(c) { const t = { ...c.trail }; if (c.dev) t[c.dev] = Math.max(t[c.dev] || 0, c.at); return Object.fromEntries(Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 12)); },
  // is everything that happened in game B also in game A?
  has(A, B) {
    if (A.gid !== B.gid) return false; if (A.dev === B.dev && A.at >= B.at) return true; const t = A.trail || {}, all = Object.values(t);
    return (t[B.dev] || 0) >= B.at || (all.length >= 12 && B.at < Math.min(...all));
  },
  list() { const L = [1, 2, 3]; for (let s = 4; s <= this.MOST; s++) if (STORE.get(slotKey(s))) L.push(s); return L; },

  // ---------- opening the safe ----------
  open() {
    try { this.notes = JSON.parse(STORE.get('blurbound-notes') || '{}') || {}; } catch (e) { this.notes = {}; }
    this.asked = new Promise(ok => { this._ok = ok; }); const C = window.claude;
    if (!C || typeof C.use !== 'function') return this.shut();
    this.state = 'looking'; setTimeout(() => { if (this.state === 'looking') { this.state = 'slow'; this.news(); } }, 10000);
    Promise.all([C.use('db'), C.use('user')]).then(async ([db, user]) => {
      const id = db && user ? await user.id() : null; if (!id || await user.can('data.write') === false) return this.shut();     // (somebody who may only look has no safe)
      this.box = db.collection('data/users/' + id);
      this.box.onSnapshot(q => { try { this.heard(q); } catch (e) { console.warn('Keeper', e); } }, () => this.shut());
    }).catch(() => this.shut());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.napped = Date.now(); if (this.on) this.flush(this.on); }
      else if (this.napped && Date.now() - this.napped > 15000) { this.doubt(); if (this.on) this.peek(this.on); }   // somebody may have played on another screen
    });
    window.addEventListener('pagehide', () => { if (this.on) this.flush(this.on); });
  },
  shut() { this.box = null; this.state = 'pocket'; this.news(); },
  news() { if (this.state !== 'looking') this._ok(); if (typeof UI !== 'undefined' && UI.keepNews) UI.keepNews(); },
  heard(q) {
    const now = {}; q.docs.forEach(d => { const m = /^slot-(\d)$/.exec(d.id); if (m) now[m[1]] = d.data(); else if (d.id === 'prefs') this.farPrefs = d.data(); });
    if (q.metadata.fromCache) {               // an old copy, not the real answer yet. Only good for filling holes
      if (this.state !== 'safe') { Object.keys(now).forEach(s => { if (!this.mine(+s) && now[s].save && !this.notes[s]) this.take(+s, now[s]); }); this.news(); }
      return;
    }
    // our own letters that are still on their way? Those are NOT in the safe yet
    if (q.metadata.hasPendingWrites) for (const s in now) { const o = this.out[s], n = now[s]; if (o && o.gid === n.gid && o.at === n.at && o.dev === n.dev) { if (this.far[s]) now[s] = this.far[s]; else delete now[s]; } }
    else this.stale = {};
    this.far = now; this.state = 'safe';
    for (let s = 1; s <= this.MOST; s++) this.settle(s);
    if (this.farPrefs && STORE.get('blurbound-prefs') == null && typeof usePrefs === 'function') usePrefs(this.farPrefs.set);
    this.news();
  },

  // ---------- who is right: the pocket or the safe? ----------
  settle(s) {
    if (this.state !== 'safe') return;
    const L = this.mine(s), R = this.far[s], N = this.notes[s];
    if (!L) { if (R && !R.gone) { if (N && N.gone && this.has(N, R)) this.write(s); else this.take(s, R); } else if (N) this.jot(s); return; }
    if (!R) return this.send(s);
    if (R.gid === L.gid && R.at === L.at && R.dev === L.dev) return this.jot(s, L);  // both the same. Good!
    if (this.has(L, R)) return this.send(s);                                                // the same game, and here it was played further
    if (this.has(R, L)) {                                                                   // the same game, and it was played further on another screen
      if (this.on !== s) return R.gone ? this.drop(s) : this.take(s, R);
      if (R.gone) return this.send(s);                                                      // erased over there, but you are playing it right now. Then it stays
      if (!this.calm()) return this.soon(s, 700);
      this.hold = true; return UI.goTitle(() => { this.take(s, R); this.hold = false; }, 'You played more of this game on another screen. Here it is!');
    }
    if (R.gone || (N && N.gone && this.has(N, R))) return this.send(s);                     // the old one was erased, and this is a new game
    const E = R.gid !== L.gid && (R.erased || {})[L.gid]; if (E && this.on !== s && this.has({ ...E, gid: L.gid }, L)) return this.take(s, R);     // you erased this one on another screen, and started a new game there
    this.both(s, R);
  },
  calm() { const w = typeof World !== 'undefined' && World.now; return !!w && w.sys.isActive() && !w.busy && (!UI.open || UI.open === 'menu'); },
  take(s, R) { try { if (!JSON.parse(R.save).team) return; } catch (e) { return; } STORE.set(slotKey(s), R.save); this.jot(s, this.mine(s)); },   // (never swap a good save for a broken one)
  drop(s) { STORE.del(slotKey(s)); this.jot(s); },
  // two screens, two different stories: the one from the safe keeps its place, this one moves to an empty place
  both(s, R) {
    if (this.move(s)) return this.take(s, R);
    if (this.mine(s).at > R.at) this.write(s); else if (this.on !== s) this.take(s, R);     // nine games already?! Then the newest one stays
  },
  // give the game in place s a new place and a new name
  move(s, d) {
    let f = 0; for (let n = 1; n <= this.MOST && !f; n++) if (n !== s && !STORE.get(slotKey(n)) && !(this.far[n] && !this.far[n].gone)) f = n; if (!f) return 0;
    d = { ...(d || this.mine(s).d), gid: this.newId(), dev: this.dev, trail: {} };
    STORE.set(slotKey(f), JSON.stringify(d)); this.jot(f); if (this.on === s) { this.on = G.slot = f; G.gid = d.gid; G.trail = {}; }
    this.two = true; if (this.state === 'safe') this.send(f); this.news(); return f;
  },
  // saveGame asks this first. Did another window of this same browser play here, too? Then do not write over it!
  mayWrite(s) { const P = this.mine(s); return !P || this.has({ gid: G.gid, dev: this.dev, at: G.savedAt || 0, trail: G.trail }, P); },

  // which games were erased from this place? (or they would come back from a screen that still has them)
  erased(s, alive) { const R = this.far[s], N = this.notes[s], e = { ...(R && R.erased) }; [R, N].forEach(q => { if (q && q.gone) e[q.gid] = { at: q.at, dev: q.dev || '', trail: q.trail || {} }; }); delete e[alive]; return Object.fromEntries(Object.entries(e).sort((a, b) => b[1].at - a[1].at).slice(0, 10)); },

  // ---------- putting it in the safe ----------
  touch(s) { if (this.state === 'safe') this.settle(s); },                                 // saveGame calls this
  soon(s, ms) { clearTimeout(this.timer[s]); this.timer[s] = setTimeout(() => { this.timer[s] = 0; this.settle(s); }, ms); },
  // something happened? Right away (kids close games fast!). Only walked around? Twice a minute is plenty
  send(s) {
    const L = this.mine(s), N = this.notes[s]; if (!L) return; const big = !N || N.gid !== L.gid || N.sig !== L.sig, wait = (big ? 1200 : 30000) - (Date.now() - (this.sentAt[s] || 0));
    if (wait > 0) return this.soon(s, wait); this.write(s);
  },
  async write(s) {
    if (!this.box || this.state !== 'safe') return false; if (this.busy[s]) { this.again[s] = true; return this.busy[s]; }
    if (this.stale[s]) return this.peek(s);
    const L = this.mine(s), N = this.notes[s], out = L ? { v: 1, save: L.raw, at: L.at, gid: L.gid, dev: L.dev, trail: L.trail, erased: this.erased(s, L.gid) } : (N && N.gone ? { v: 1, gone: true, at: N.at, gid: N.gid, dev: N.dev || this.dev, trail: N.trail || {}, erased: this.erased(s), was: N.was || '' } : null); if (!out) return false;
    clearTimeout(this.late); this.late = setTimeout(() => this.news(), 9000);                 // no answer? Then the title page says so
    this.sentAt[s] = Date.now(); this.out[s] = out; this.busy[s] = this.put('slot-' + s, out).then(ok => { this.busy[s] = null; delete this.out[s]; if (ok) { this.far[s] = out; this.jot(s, L || null); } if (this.again[s] || !ok) { this.again[s] = false; if (this.state === 'safe') this.soon(s, ok ? 300 : Math.min(60000, 1500 * 2 ** this.fails)); } this.news(); return ok; });
    return this.busy[s];
  },
  async put(id, d) {
    try { await this.box.doc(id).set(d); this.fails = 0; return true; } catch (e) {
      this.fails++; this.doubt(); const c = e && e.code; if (!['unavailable', 'resource_exhausted'].includes(c)) this.shut();      // the safe is not for us (a guest who may only look, or it is full)
      return false;
    }
  },
  doubt() { for (let s = 1; s <= this.MOST; s++) this.stale[s] = true; },
  // look in the safe before putting something in: did another screen play this game?
  async peek(s) {
    if (!this.box) return false;
    try { const q = await this.box.doc('slot-' + s).get(); if (q.metadata && (q.metadata.fromCache || q.metadata.hasPendingWrites)) throw 0; this.stale[s] = false; this.fails = 0; if (q.exists) this.far[s] = q.data(); else delete this.far[s]; this.settle(s); return true; } catch (e) { this.fails++; this.soon(s, Math.min(60000, 1500 * 2 ** this.fails)); return false; }
  },
  // right now, please! (the SAVE button, or the game goes away). Answers true when it is really in the safe
  async flush(s) {
    if (this.state !== 'safe') return false; clearTimeout(this.timer[s]); this.timer[s] = 0;
    for (let i = 0; i < 3; i++) { if (this.busy[s]) await this.busy[s]; const L = this.mine(s), N = this.notes[s]; if (!L || (N && N.gid === L.gid && N.at === L.at)) return !!L; if (this.stale[s]) { if (!await this.peek(s) || this.stale[s]) return false; continue; } if (!await this.write(s)) return false; }
    return false;
  },
  erase(s) { const L = this.mine(s); STORE.del(slotKey(s)); this.jot(s); if (!L) return; this.jot(s, { gone: true, at: Math.max(Date.now(), L.at + 1), gid: L.gid, dev: this.dev, trail: this.grow(L), was: L.raw }); this.write(s); },
  prefs(set) { if (this.state === 'safe') this.put('prefs', { v: 1, set }); },

  // ---------- where are my games? (for the title page) ----------
  // (it only says "safe" when every game really IS in the safe)
  get where() {
    const w = this.state === 'safe' && this.list().some(s => { const L = this.mine(s), N = this.notes[s]; return L && !(N && N.gid === L.gid && N.at === L.at); });
    const k = w ? (this.fails || Object.keys(this.out).some(s => Date.now() - this.sentAt[s] > 8000) ? 'slow' : 'sending') : this.state; return ['pocket', 'slow'].includes(k) && !STORE.works ? 'nowhere' : k;
  },
};
