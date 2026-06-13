// Generic underground scene (used for the Buried Temple and the Mesa Cave).
// Config is passed in via scene data: { id, tex, W, H, floorAt, torches,
// spawns, stairsUp, exit:{scene,x,y}, chest:{x,y,flag,items,text}, title,
// color, altar }.
const CRYPTS = {};

class CryptScene extends Phaser.Scene {
  constructor() { super('Crypt'); }

  init(data) { this.cfg = CRYPTS[data.id]; this.entryData = data; }

  create() {
    const c = this.cfg;
    this.cameras.main.setBounds(0, 0, c.W, c.H);
    this.add.image(c.W / 2, c.H / 2, c.tex).setScale(2);

    c.torches.forEach(t => {
      this.add.rectangle(t.x, t.y + 6, 6, 12, 0x6b4628).setDepth(6);
      const flame = this.add.circle(t.x, t.y - 2, 5, 0xffb24a).setDepth(6);
      this.tweens.add({ targets: flame, scaleX: 1.4, scaleY: 1.6, alpha: 0.7, duration: Phaser.Math.Between(220, 380), yoyo: true, repeat: -1 });
      const glow = this.add.circle(t.x, t.y, 85, 0xffb24a, 0.10).setDepth(41).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: glow, alpha: 0.18, scale: 1.15, duration: Phaser.Math.Between(500, 800), yoyo: true, repeat: -1 });
    });

    // return where you stood after a battle (fixes the instant re-fight loop)
    const sx = this.entryData.playerX || c.stairsUp.x + 60;
    const sy = this.entryData.playerY || c.stairsUp.y;
    this.player = this.add.image(sx, sy, 'spr-' + G.hero).setDepth(10);
    const ps = 52 / this.player.height;
    this.player.setScale(ps);
    this.player._baseSx = ps;
    this.player._baseSy = ps;
    this.playerShadow = this.add.ellipse(sx, sy + 24, 30, 9, 0x000000, 0.35).setDepth(4);
    this.playerTag = makeNameTag(this, HEROES[G.hero].name, HEROES[G.hero].color);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    if (G.team.length) {
      this.follower = this.add.image(sx - 24, sy + 16, walkerKey(G.team[0].id)).setDepth(9);
      const fs = 32 / this.follower.height;
      this.follower.setScale(fs);
      this.follower._baseSx = fs;
      this.follower._baseSy = fs;
    }
    this.darkness = this.add.image(sx, sy, 'darkness').setDepth(40);

    this.wilds = [];
    c.spawns.forEach(sp => {
      const key = c.id + '-' + sp.id;
      if (sp.boss && (G.befriended[key] || G.defeatedThisVisit[key])) return;
      if (!sp.boss && Phaser.Math.Distance.Between(sp.x, sp.y, sx, sy) < 140) return; // not on top of the player
      const s = SPECIES[sp.id];
      const size = sp.boss ? 56 : 30;
      const w = this.add.image(sp.x, sp.y, walkerKey(sp.id)).setDepth(5);
      const ws = size / w.height;
      w.setScale(ws);
      w._baseSx = ws;
      w._baseSy = ws;
      w.creature = makeCreature(sp.id, sp.lvl);
      w.bossKey = sp.boss ? c.id + '-' + sp.id : null;
      w.tag = makeNameTag(this, s.name + ' L' + sp.lvl, s.color);
      w._baseKey = walkerKey(sp.id);
      w._po = Phaser.Math.Between(0, 149);
      w.tagOffset = size / 2 + 4;
      this.wilds.push(w);
      this.tweens.add({ targets: w, x: sp.x + Phaser.Math.Between(-26, 26), y: sp.y + Phaser.Math.Between(-20, 20), duration: Phaser.Math.Between(1400, 2600), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: w, angle: Phaser.Math.Between(5, 8), duration: Phaser.Math.Between(320, 450), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    uiText(this, 12, 10, c.title, 14, c.color).setScrollFactor(0).setDepth(55);
    drawTeamUI(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    addOverlayKeys(this, 'Crypt');
    this._overlayData = { id: c.id };
    this.battleStarting = false;
    this.hint = null;
  }

  update(time, delta) {
    if (this.battleStarting) return;
    const c = this.cfg;
    const speed = 210 * delta / 1000;
    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;
    let dx = (right ? speed : 0) - (left ? speed : 0);
    let dy = (down ? speed : 0) - (up ? speed : 0);
    if (dx && dy) { dx *= 0.707; dy *= 0.707; }
    if (dx < 0) this.player.setFlipX(true);
    else if (dx > 0) this.player.setFlipX(false);
    if (dx && c.floorAt(this.player.x + dx + Math.sign(dx) * 12, this.player.y + 14)) this.player.x += dx;
    if (dy && c.floorAt(this.player.x, this.player.y + dy + Math.sign(dy) * 14)) this.player.y += dy;

    const moving = left || right || up || down;
    const pvx = (right ? 1 : 0) - (left ? 1 : 0);
    const pspeed = moving ? 190 : 0;
    walkAnim(this.player, moving, time, pvx * 210);
    stepWalker(this.player, 'spr-' + G.hero, moving, time, pspeed);
    if (moving) this.player.y += Math.sin(time / 78) * 1.5;
    updateWalkerShadow(this.playerShadow, moving, pspeed);
    this.playerTag.setPosition(this.player.x, this.player.y - 30);
    this.playerShadow.setPosition(this.player.x, this.player.y + 24);
    this.darkness.setPosition(this.player.x, this.player.y);
    if (this.follower) {
      this.follower.x = Phaser.Math.Linear(this.follower.x, this.player.x - 26, 0.1);
      this.follower.y = Phaser.Math.Linear(this.follower.y, this.player.y + 14, 0.1);
      if (moving) this.follower.y += Math.sin((time + 180) / 82) * 1.1;
      const fvx = (this.follower.x - this.player.x) * -6;
      walkAnim(this.follower, moving, time + 200, fvx);
      stepWalker(this.follower, walkerKey(G.team[0].id), moving, time + 75, pspeed * 0.85);
      if (Math.abs(this.player.x - this.follower.x) > 8) this.follower.setFlipX(this.player.x < this.follower.x);
    }

    for (const w of this.wilds) {
      if (!w.active) continue;
      w.tag.setPosition(w.x, w.y - w.tagOffset);
      const wdx = w.x - (w._lx === undefined ? w.x : w._lx);
      const wspd = Math.abs(wdx) * 60;
      stepWalker(w, w._baseKey, true, time + w._po, wspd);
      if (w.shadow) updateWalkerShadow(w.shadow, true, wspd);
      w.y += Math.sin((time + (w._po || 0)) / 95) * 0.9;
      if (wdx > 0.3) w.setFlipX(false); else if (wdx < -0.3) w.setFlipX(true);
      w._lx = w.x;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, w.x, w.y) < 40) {
        if (!firstAlive()) { this.showHint('Your team is too tired to fight!', '#ff7675'); return; }
        this.battleStarting = true;
        this.cameras.main.flash(300, 120, 90, 40);
        this.time.delayedCall(320, () => this.scene.start('Battle', {
          enemy: w.creature, unique: w.bossKey, returnScene: 'Crypt', returnData: { id: c.id },
          returnX: this.player.x, returnY: this.player.y,
        }));
        return;
      }
    }

    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, c.chest.x, c.chest.y) < 48) {
      if (!G.flags[c.chest.flag]) {
        this.showHint('[ SPACE ] Open the chest', '#f0c040');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          G.flags[c.chest.flag] = true;
          let msg = '+';
          Object.keys(c.chest.items).forEach(it => { addItem(it, c.chest.items[it]); msg += ' ' + c.chest.items[it] + ' ' + ITEMS[it].name; });
          const t = uiText(this, this.player.x - 80, this.player.y - 50, msg + '!', 12, '#f0c040').setDepth(45);
          this.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 1600, onComplete: () => t.destroy() });
        }
      } else this.showHint('The chest sits empty.', '#aaaaaa');
      return;
    }

    if (c.altar && Phaser.Math.Distance.Between(this.player.x, this.player.y, c.altar.x, c.altar.y) < 50) {
      this.showHint(c.altar.text, '#9ad0e0');
      return;
    }

    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, c.stairsUp.x, c.stairsUp.y) < 45) {
      this.showHint('[ SPACE ] Climb back up', '#f0c040');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.scene.start(c.exit.scene, { playerX: c.exit.x, playerY: c.exit.y });
      }
      return;
    }
    this.clearHint();
  }

  showHint(msg, color) {
    if (this.hint && this.hint.text === msg) return;
    this.clearHint();
    this.hint = this.add.text(GAME_W / 2, GAME_H - 26, msg, { fontSize: '14px', fontFamily: FONT, color: color, stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(60).setScrollFactor(0);
  }
  clearHint() { if (this.hint) { this.hint.destroy(); this.hint = null; } }
}

// Crypt definitions (positions/levels from pixeldesert.js)
function registerCrypts() {
  CRYPTS.temple = {
    id: 'temple', tex: 'pixeltemple', W: TEMPLE_W, H: TEMPLE_H, floorAt: templeFloorAt,
    torches: TEMPLE_TORCHES, spawns: TEMPLE_SPAWNS, stairsUp: TEMPLE_STAIRS_UP,
    exit: { scene: 'Desert', x: TEMPLE_DOOR.x, y: TEMPLE_DOOR.y + 70 },
    chest: { x: TEMPLE_CHEST.x, y: TEMPLE_CHEST.y, flag: 'templeChest', items: { honey: 1, charm: 1, ironbark: 1 } },
    altar: { x: TEMPLE_ALTAR.x, y: TEMPLE_ALTAR.y, text: 'An old altar hums with a strange blue light...' },
    title: 'THE BURIED TEMPLE', color: '#e2c192',
  };
  CRYPTS.cave = {
    id: 'cave', tex: 'pixelcave', W: CAVE_W, H: CAVE_H, floorAt: caveFloorAt,
    torches: CAVE_TORCHES, spawns: CAVE_SPAWNS, stairsUp: CAVE_STAIRS_UP,
    exit: { scene: 'Desert', x: MESA_CAVE.x, y: MESA_CAVE.y + 50 },
    chest: { x: CAVE_CHEST.x, y: CAVE_CHEST.y, flag: 'caveChest', items: { bigberry: 2, joycandy: 1 } },
    title: 'MESA CAVE', color: '#c8b58a',
  };
}
