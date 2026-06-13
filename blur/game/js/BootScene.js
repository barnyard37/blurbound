// Loads all art, builds round overworld tokens, then shows the title

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const bar = this.add.rectangle(GAME_W / 2, GAME_H / 2, 10, 18, 0xf0c040);
    this.load.on('progress', p => { bar.width = 400 * p; });
    uiText(this, GAME_W / 2 - 90, GAME_H / 2 + 24, 'LOADING BLURBOUND...', 14, '#f0c040');

    this.load.setPath('assets/');
    this.load.image('graham', 'graham.jpeg');
    this.load.image('foxpool', 'foxpool.jpeg');
    this.load.image('roo', 'roo.jpeg');
    this.load.image('joey', 'joey.jpeg');
    this.load.image('foxtrot', 'foxtrot.jpeg');
    this.load.image('kichu', 'kichu.jpg');
    this.load.image('blurform', 'blurform.jpg');
    this.load.image('chu', 'chu.jpeg');
    this.load.image('glider', 'glider.jpeg');
    this.load.image('zip', 'zip.jpeg');
    this.load.image('shadowmouse', 'shadowmouse.jpeg');
    this.load.image('clif', 'clif.jpeg');
    this.load.image('purple', 'purple.jpeg');
    this.load.image('bichu', 'bichu.jpeg');
    this.load.image('church', 'church.jpg');
    this.load.image('forest', 'forest.jpeg');
    this.load.image('dungeonbg', 'dungeonbg.jpg');
    this.load.image('desertbg', 'desertbg.jpg');
  }

  create() {
    // Drop-in artwork: if assets/<creature-id>.jpeg/.jpg/.png exists for any
    // generated creature (bad guys, commons), it replaces the generated sprite
    // automatically — just add the file and reload.
    const candidates = Object.keys(SPECIES).filter(id => !SPECIES[id].blur);
    const exts = ['jpeg', 'jpg', 'png'];
    Promise.all(candidates.map(id =>
      Promise.all(exts.map(ext =>
        fetch('assets/' + id + '.' + ext, { method: 'HEAD' })
          .then(r => r.ok ? id + '.' + ext : null).catch(() => null)
      )).then(hits => hits.find(Boolean) || null)
    )).then(found => {
      const files = found.filter(Boolean);
      if (!files.length) { this.buildAll(); return; }
      files.forEach(f => this.load.image('art-' + f.split('.')[0], 'assets/' + f));
      this.load.once('complete', () => {
        files.forEach(f => {
          const id = f.split('.')[0];
          SPECIES[id].art = 'art-' + id;            // battle cards show the full drawing
          makeWalkerSprite(this, 'art-' + id, 'cri-' + id, 44, { tol: 110 }); // walker cut-out
        });
        this.buildAll();
      });
      this.load.start();
    });
  }

  buildAll() {
    buildPixelForest(this);
    buildDungeon(this);
    buildDesert(this);
    buildTemple(this);
    buildCave(this);
    registerCrypts();

    // Little generated pixel critters (the common creatures)
    Object.keys(SPECIES).forEach(id => {
      const s = SPECIES[id];
      if (s.critter) makeCritterSprite(this, 'cri-' + id, s.critter.pal, s.critter.seed, s.critter.deco);
    });

    // Round tokens for UI chips (team strip, save slots, bag)
    makeCircleTexture(this, 'graham', 'tok-graham', 96, 0.16, '#ffd700');
    Object.keys(SPECIES).forEach(id => {
      const s = SPECIES[id];
      const srcKey = s.blur ? s.art : 'cri-' + id;
      makeCircleTexture(this, srcKey, 'tok-' + id, 96, s.focusY != null ? s.focusY : 0.5, s.color);
    });

    // Full-body cut-out walking sprites for the Blurs + Graham.
    // Per-character settings tuned to each drawing's background.
    const sprCfg = {
      kichu:       { h: 48, tol: 90 },                 // white cat on pale paper
      chu:         { h: 44 },
      glider:      { h: 44 },
      zip:         { h: 56, tol: 50 },                 // white rabbit on white paper
      shadowmouse: { h: 44, chromaAll: true },         // scribbles trap white pockets
      clif:        { h: 44 },
      purple:      { h: 50, tol: 90 },
      bichu:       { h: 44, tol: 70 },
    };
    makeWalkerSprite(this, 'graham', 'spr-graham', 56);
    Object.keys(SPECIES).forEach(id => {
      const s = SPECIES[id];
      if (!s.blur) return;
      const c = sprCfg[id] || {};
      makeWalkerSprite(this, s.art, 'spr-' + id, c.h || 24, c);
    });

    // Hero walkers + hero tokens (their drawings have busy sky backgrounds)
    const heroCfg = {
      foxpool: { h: 56, tol: 130 },
      roo:     { h: 56, tol: 125 },
      joey:    { h: 56, tol: 88 },
      foxtrot: { h: 56, tol: 110 },
    };
    Object.keys(HEROES).forEach(id => {
      const h = HEROES[id];
      if (id !== 'graham') makeWalkerSprite(this, h.art, 'spr-' + id, (heroCfg[id] || {}).h || 56, heroCfg[id] || {});
      makeCircleTexture(this, h.art, 'tok-hero-' + id, 96, h.focusY, h.color);
    });

    // 2-frame walking animation for every hero and creature
    Object.keys(HEROES).forEach(id => makeWalkFrames(this, 'spr-' + id));
    Object.keys(SPECIES).forEach(id => makeWalkFrames(this, SPECIES[id].blur ? 'spr-' + id : 'cri-' + id));

    // Keep pixel art crisp when the canvas scales up to fill the window
    ['church', 'pixelforest', 'pixelforest-top', 'pixeldungeon', 'petal'].forEach(k => {
      if (this.textures.exists(k)) this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
    });
    this.scene.start('Title');
  }
}
