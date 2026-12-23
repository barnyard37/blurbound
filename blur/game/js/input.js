// ============================================================
// CONTROLS. Keyboard, mouse and thumbs all end up here.
// Pad.vec() = which way you are pushing. Everything else is a
// "press" that goes to whoever is on top (menu > talking > game).
// ============================================================
const Pad = {
  held: new Set(), stick: { x: 0, y: 0 }, stack: [], touch: false,

  push(fn) { this.stack.push(fn); return () => { const i = this.stack.indexOf(fn); if (i >= 0) this.stack.splice(i, 1); }; },
  emit(act, extra) {
    const fn = this.stack[this.stack.length - 1];
    if (fn) fn(act, extra || {});
  },
  vec() {
    let x = (this.held.has('right') ? 1 : 0) - (this.held.has('left') ? 1 : 0) + this.stick.x;
    let y = (this.held.has('down') ? 1 : 0) - (this.held.has('up') ? 1 : 0) + this.stick.y;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y, len: Math.min(1, l) };
  },
  clear() { this.held.clear(); this.stick.x = this.stick.y = 0; },

  KEYS: {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'ok', Enter: 'ok', NumpadEnter: 'ok', KeyZ: 'ok', KeyE: 'ok', Escape: 'back', KeyX: 'back', Backspace: 'back',
    KeyI: 'bag', KeyT: 'team', KeyH: 'heroes', KeyQ: 'quests', KeyB: 'book', KeyM: 'mute', KeyF: 'farm', KeyP: 'menu',
  },
  init(root) {
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let act = this.KEYS[e.code];
      const num = /^(Digit|Numpad)([1-9])$/.exec(e.code);
      if (!act && num) act = 'num';
      if (!act) return;
      e.preventDefault();
      document.body.classList.add('keys');
      if (['up', 'down', 'left', 'right'].includes(act)) this.held.add(act);
      if (e.repeat && (act === 'ok' || act === 'back')) return;   // holding a button is not mashing it
      this.emit(act, { n: num ? +num[2] : 0, repeat: e.repeat });
    });
    window.addEventListener('keyup', e => { const a = this.KEYS[e.code]; if (a) this.held.delete(a); });
    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
    window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.setTouch(true); }, true);
    if (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches) this.setTouch(true);
    root.addEventListener('contextmenu', e => e.preventDefault());

    // thumb stick: put your thumb anywhere on its pad
    const pad = document.getElementById('stick'), nub = document.getElementById('nub');
    let id = null, ox = 0, oy = 0, dir = null;
    const R = 46;
    const set = (x, y) => {
      const l = Math.hypot(x, y), m = Math.min(1, l / R), k = l ? m / l : 0;
      this.stick.x = m < 0.18 ? 0 : x * k; this.stick.y = m < 0.18 ? 0 : y * k;
      nub.style.transform = `translate(${x * k * R * 0.9}px, ${y * k * R * 0.9}px)`;
      const d = m < 0.5 ? null : (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'));
      if (d !== dir) { dir = d; if (d) this.emit(d, { stick: true }); }
    };
    pad.addEventListener('pointerdown', e => {
      e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (err) {}
      const r = pad.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2;
      set(e.clientX - ox, e.clientY - oy); pad.classList.add('on');
    });
    pad.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX - ox, e.clientY - oy); });
    const up = e => { if (e.pointerId !== id) return; id = null; set(0, 0); pad.classList.remove('on'); };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
    document.getElementById('btnA').addEventListener('pointerdown', e => { e.preventDefault(); this.emit('ok', { touch: true }); });
  },
  setTouch(on) {
    if (this.touch === on) return;
    this.touch = on; document.body.classList.toggle('touch', on);
    if (window.UI) UI.layout();
  },
};
