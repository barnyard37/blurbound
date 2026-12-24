// ============================================================
// START HERE. Loads the pictures, then opens the title page.
// ============================================================
class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    this.load.setPath('assets/');
    this.load.on('progress', p => { if (p < 1) UI.loading('Unpacking the stickers... ' + Math.round(p * 100) + '%'); });
    ART.drawn.concat(cubeFolk()).forEach(id => { if (!/^npc-/.test(id)) this.load.image(bigKey(id), 'cut/' + id + '.webp'); this.load.image(smallKey(id), 'cut/' + id + '-s.webp'); });
    [['church', 'church-blue.jpg'], ['forest', 'forest.jpeg'], ['dungeonbg', 'dungeonbg.jpg'], ['desertbg', 'desertbg.jpg']].forEach(f => this.load.image(f[0], f[1]));
  }
  create() {
    // Drop-in art: put assets/<creature-id>.png (or .jpg / .jpeg) in the folder
    // and it takes the place of that computer-made critter.
    const go = () => Promise.all([document.fonts.load('20px "Lilita One"', 'Aa!?'), document.fonts.load('700 16px Fredoka', 'Aa')]).catch(() => {}).then(() => { makeAllArt(this); UI.loading(''); UI.title(); ['graham', 'npc-lily', 'kichu'].forEach(id => Walks.want(id)); });
    if (!window.DROP_IN_ART) return go();
    const ids = Object.keys(SPECIES).filter(id => !SPECIES[id].blur);
    Promise.all(ids.map(id => Promise.all(['png', 'jpg', 'jpeg'].map(x => fetch('assets/' + id + '.' + x, { method: 'HEAD' }).then(r => r.ok ? id + '.' + x : null).catch(() => null))).then(h => h.find(Boolean))))
      .then(found => { found = found.filter(Boolean); if (!found.length) return go(); found.forEach(f => { ART.mine[f.split('.')[0]] = true; this.load.image('art-' + f.split('.')[0], f); }); this.load.once('complete', go); this.load.start(); });
  }
}

// sound, music and easy timing
function usePrefs(txt) { try { const p = JSON.parse(txt || '{}'); if (p.on != null) Snd.on = p.on; if (p.tunes != null) Snd.tunes = p.tunes; PREF.easy = !!p.easy; if (txt) STORE.set('blurbound-prefs', txt); } catch (e) {} if (Snd.ctx) Snd.mix(); if ($('#spk') && $('#spk').innerHTML) UI.speaker(); }

let game = null;
function boot(kept) {
  const when = t => { try { return JSON.parse(t).savedAt || 0; } catch (e) { return 0; } };
  Object.keys(kept || {}).forEach(k => { const was = STORE.get(k); if (was == null || (/slot/.test(k) && when(kept[k]) > when(was))) STORE.set(k, kept[k]); });      // the page got a newer version while you played: nothing is lost
  migrateOldSave(); usePrefs(STORE.get('blurbound-prefs')); Keep.open();
  HAS_SCANS = !window.NO_SCANS;
  document.body.dataset.mode = 'title';
  Pad.init(document.getElementById('app')); UI.init(); UI.layout();
  const v = UI.view();
  game = new Phaser.Game({ autoFocus: false,
    type: Phaser.AUTO, parent: 'game', backgroundColor: '#0a1224', banner: false,
    scale: { mode: Phaser.Scale.NONE, width: Math.round(v.W * v.res), height: Math.round(v.H * v.res) },
    render: { antialias: true, roundPixels: false, powerPreference: 'high-performance' },
    loader: { imageLoadType: 'HTMLImageElement' },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false }, audio: { noAudio: true },
    scene: [Boot, World].concat(typeof Battle !== 'undefined' ? [Battle] : []),
  });
  game.events.once('ready', () => UI.layout());
  // phones only allow sound when a finger lifts OFF the screen, computers when it goes down
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(e => window.addEventListener(e, () => Snd.wake(), { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!Snd.ctx) return; if (document.hidden) Snd.rest(); else Snd.wake(); });
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => STORE.dump());
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
