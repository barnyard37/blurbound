// The Undercroft - a dark dungeon beneath the ruins.
// Torch-lit stone halls, shadow critters, a treasure room,
// and the Master of Purple on his throne.

class DungeonScene extends Phaser.Scene {
  constructor() { super('Dungeon'); }

  create() {
    this.cameras.main.setBounds(0, 0, DUNGEON_W, DUNGEON_H);
    this.add.image(DUNGEON_W / 2, DUNGEON_H / 2, 'pixeldungeon').setScale(2);

    // Torches: sconce + flame + glow
    DUNGEON_TORCHES.forEach(t => {
      this.add.rectangle(t.x, t.y + 6, 6, 12, 0x6b4628).setDepth(6);
      const flame = this.add.circle(t.x, t.y - 2, 5, 0xffa040).setDepth(6);
      this.tweens.add({
        targets: flame, scaleX: 1.4, scaleY: 1.6, alpha: 0.7,
        duration: Phaser.Math.Between(220, 380), yoyo: true, repeat: -1,
      });
      const glow = this.add.circle(t.x, t.y, 85, 0xffa040, 0.10).setDepth(41).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: glow, alpha: 0.18, scale: 1.15,
        duration: Phaser.Math.Between(500, 800), yoyo: true, repeat: -1,
      });
    });

    // Graham (manual movement - the floor plan is the collision)
    const data = this.scene.settings.data || {};
    const startX = data.playerX || DUNGEON_STAIRS_UP.x + 60;
    const startY = data.playerY || DUNGEON_STAIRS_UP.y;
    const hero = HEROES[G.hero];
    this.player = this.add.image(startX, startY, 'spr-' + G.hero).setDepth(10);
    const ps = 52 / this.player.height;
    this.player.setScale(ps);
    this.player._baseSx = ps;
    this.player._baseSy = ps;
    this.playerShadow = this.add.ellipse(startX, startY + 24, 30, 9, 0x000000, 0.35).setDepth(4);
    this.playerTag = makeNameTag(this, hero.name, hero.color);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    if (G.team.length) {
      const lead = G.team[0];
      this.follower = this.add.image(startX - 24, startY + 16, walkerKey(lead.id)).setDepth(9);
      const fs = 32 / this.follower.height;
      this.follower.setScale(fs);
      this.follower._baseSx = fs;
      this.follower._baseSy = fs;
    }

    // Darkness follows the player; torch glows poke through above it
    this.darkness = this.add.image(startX, startY, 'darkness').setDepth(40);

    // Wild creatures
    this.wilds = [];
    DUNGEON_SPAWNS.forEach(sp => {
      if (sp.boss && (G.befriended[sp.id] || G.defeatedThisVisit[sp.id])) return;
      if (!sp.boss && Phaser.Math.Distance.Between(sp.x, sp.y, startX, startY) < 130) return;
      const s = SPECIES[sp.id];
      const size = sp.boss ? 56 : 30;
      const w = this.add.image(sp.x, sp.y, walkerKey(sp.id)).setDepth(5);
      const ws = size / w.height;
      w.setScale(ws);
      w._baseSx = ws;
      w._baseSy = ws;
      w.creature = makeCreature(sp.id, sp.lvl);
      w.uniqueId = sp.boss ? sp.id : null;
      w.tag = makeNameTag(this, s.name + ' L' + sp.lvl, s.color);
      w._baseKey = walkerKey(sp.id);
      w._po = Phaser.Math.Between(0, 149);
      w.tagOffset = size / 2 + 4;
      this.wilds.push(w);
      this.tweens.add({
        targets: w,
        x: sp.x + Phaser.Math.Between(-26, 26),
        y: sp.y + Phaser.Math.Between(-20, 20),
        duration: Phaser.Math.Between(1400, 2600),
        yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
      this.tweens.add({
        targets: w, angle: Phaser.Math.Between(5, 8),
        duration: Phaser.Math.Between(320, 450), yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
    });

    uiText(this, 12, 10, 'THE UNDERCROFT', 14, '#c77dff').setScrollFactor(0).setDepth(55);
    drawTeamUI(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    addOverlayKeys(this, 'Dungeon');

    this.battleStarting = false;
    this.hint = null;

    if (!data.playerX) {
      const tip = uiText(this, GAME_W / 2 - 230, 120,
        'It is dark down here... something rules these halls.', 14, '#c8b8e8')
        .setScrollFactor(0).setDepth(55);
      this.time.delayedCall(3500, () => {
        this.tweens.add({ targets: tip, alpha: 0, duration: 700, onComplete: () => tip.destroy() });
      });
    }
  }

  update(time, delta) {
    if (this.battleStarting) return;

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
    // per-axis collision against the floor plan
    if (dx && dungeonFloorAt(this.player.x + dx + Math.sign(dx) * 12, this.player.y + 14)) this.player.x += dx;
    if (dy && dungeonFloorAt(this.player.x, this.player.y + dy + Math.sign(dy) * 14)) this.player.y += dy;

    const moving = left || right || up || down;
    const pvx = (right ? 1 : 0) - (left ? 1 : 0);
    const pspeed = moving ? 190 : 0;
    walkAnim(this.player, moving, time, pvx * 210);
    stepWalker(this.player, 'spr-' + G.hero, moving, time, pspeed);
    // light visual y bob (safe here - manual movement, generous floor checks)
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

    // Encounters
    for (const w of this.wilds) {
      if (!w.active) continue;
      w.tag.setPosition(w.x, w.y - w.tagOffset);
      const wdx = w.x - (w._lx === undefined ? w.x : w._lx);
      const wspd = Math.abs(wdx) * 60;
      stepWalker(w, w._baseKey, true, time + w._po, wspd);
      if (w.shadow) updateWalkerShadow(w.shadow, true, wspd);
      w.y += Math.sin((time + (w._po || 0)) / 95) * 0.9; // tiny living bob on wandering critters
      if (wdx > 0.3) w.setFlipX(false); else if (wdx < -0.3) w.setFlipX(true);
      w._lx = w.x;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, w.x, w.y);
      if (d < 40) {
        if (!firstAlive()) {
          this.showHint('Your team is too tired to fight!', '#ff7675');
          return;
        }
        this.battleStarting = true;
        this.cameras.main.flash(300, 120, 60, 160);
        this.time.delayedCall(320, () => {
          this.scene.start('Battle', {
            enemy: w.creature,
            unique: w.uniqueId,
            returnScene: 'Dungeon',
            returnX: this.player.x, returnY: this.player.y,
          });
        });
        return;
      }
    }

    // Treasure chest (Stone Charm)
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, DUNGEON_CHEST.x, DUNGEON_CHEST.y) < 48) {
      if (!G.flags.dungeonChest) {
        this.showHint('[ SPACE ] Open the iron chest', '#f0c040');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          G.flags.dungeonChest = true;
          addItem('charm', 1);
          addItem('honey', 1);
          const t = uiText(this, this.player.x - 80, this.player.y - 50,
            '+ STONE CHARM, BLOSSOM HONEY!', 12, '#a29bfe').setDepth(45);
          this.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 1600, onComplete: () => t.destroy() });
        }
      } else {
        this.showHint('The iron chest sits empty.', '#aaaaaa');
      }
      return;
    }

    // Stairs back up
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, DUNGEON_STAIRS_UP.x, DUNGEON_STAIRS_UP.y) < 45) {
      this.showHint('[ SPACE ] Climb back to the ruins', '#f0c040');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.scene.start('Forest', { playerX: STAIRS.x, playerY: STAIRS.y + 50 });
      }
      return;
    }

    this.clearHint();
  }

  showHint(msg, color) {
    if (this.hint && this.hint.text === msg) return;
    this.clearHint();
    this.hint = this.add.text(GAME_W / 2, GAME_H - 26, msg, {
      fontSize: '14px', fontFamily: FONT, color: color,
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(60).setScrollFactor(0);
  }

  clearHint() {
    if (this.hint) { this.hint.destroy(); this.hint = null; }
  }
}
