// The Sunbaked Desert overworld: higher-level commons + the rare Blur Bichu,
// an oasis that heals, a mesa cave, the Buried Temple dungeon, Nomad Kai's quest,
// and the road west back to the forest.

class DesertScene extends Phaser.Scene {
  constructor() { super('Desert'); }

  create() {
    this.physics.world.setBounds(0, 0, DESERT_W, DESERT_H);
    this.cameras.main.setBounds(0, 0, DESERT_W, DESERT_H);
    this.add.image(DESERT_W / 2, DESERT_H / 2, 'pixeldesert').setScale(2);

    // mesas are solid
    this.solids = this.physics.add.staticGroup();
    DESERT_MESAS.forEach(m => {
      const r = this.add.rectangle(m.x, m.y, m.w, m.h, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });

    const data = this.scene.settings.data || {};
    const startX = data.playerX || DESERT_ENTRY.x;
    const startY = data.playerY || DESERT_ENTRY.y;
    const hero = HEROES[G.hero];
    this.player = spawnWalker(this, startX, startY, 'spr-' + G.hero, 52);
    this.player.setDepth(10).setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solids);
    this.playerShadow = this.add.ellipse(startX, startY + 24, 30, 9, 0x000000, 0.28).setDepth(4);
    this.playerTag = makeNameTag(this, hero.name, hero.color);
    this.lastPuff = 0;
    this._lastFollowerStep = 0;
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    if (G.team.length) {
      this.follower = this.add.image(this.player.x - 24, this.player.y + 16, walkerKey(G.team[0].id)).setDepth(9);
      const fs = 32 / this.follower.height;
      this.follower.setScale(fs);
      this.follower._baseSx = fs;
      this.follower._baseSy = fs;
      this.followerShadow = this.add.ellipse(this.follower.x, this.follower.y + 15, 22, 7, 0x000000, 0.22).setDepth(4);
    }

    // oasis heal sparkles
    this.oasis = this.add.circle(DESERT_OASIS.x, DESERT_OASIS.y, 60, 0x74b9ff, 0);
    for (let i = 0; i < 8; i++) {
      const s = this.add.rectangle(DESERT_OASIS.x + Phaser.Math.Between(-DESERT_OASIS.rx + 24, DESERT_OASIS.rx - 24),
        DESERT_OASIS.y + Phaser.Math.Between(-DESERT_OASIS.ry + 16, DESERT_OASIS.ry - 16), 4, 4, 0xffffff).setDepth(6).setAlpha(0);
      this.tweens.add({ targets: s, alpha: 0.9, duration: Phaser.Math.Between(500, 900), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2200), repeatDelay: Phaser.Math.Between(400, 1600) });
    }

    // wild creatures
    this.wilds = [];
    DESERT_SPAWNS.forEach(sp => {
      if (G.befriended[sp.id] || G.defeatedThisVisit[sp.id]) return;
      this.addWild(sp.id, sp.x, sp.y, sp.lvl, sp.id);
    });
    let placed = 0;
    for (let i = 0; i < 400 && placed < 20; i++) {
      const x = Phaser.Math.Between(220, DESERT_W - 220);
      const y = Phaser.Math.Between(220, DESERT_H - 220);
      if (desertTrail(x, y) || desertOasisV(x, y) < 1.5 || inMesa(x, y, 20)) continue;
      if (Phaser.Math.Distance.Between(x, y, startX, startY) < 200) continue;
      const id = DESERT_COMMONS[Phaser.Math.Between(0, DESERT_COMMONS.length - 1)];
      this.addWild(id, x, y, Phaser.Math.Between(7, 11), null);
      placed++;
    }
    // fresh critters wander in every so often, so grinding never runs dry
    this.time.addEvent({ delay: 9000, loop: true, callback: () => {
      if (this.battleStarting || this.wilds.filter(w => w.active).length >= 24) return;
      for (let i = 0; i < 30; i++) {
        const x = Phaser.Math.Between(220, DESERT_W - 220);
        const y = Phaser.Math.Between(220, DESERT_H - 220);
        if (desertTrail(x, y) || desertOasisV(x, y) < 1.5 || inMesa(x, y, 20)) continue;
        if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < 350) continue;
        this.addWild(DESERT_COMMONS[Phaser.Math.Between(0, DESERT_COMMONS.length - 1)], x, y, Phaser.Math.Between(7, 11), null);
        break;
      }
    } });

    // berry (cactus fruit) + item sparkles
    this.picked = {};
    this.sparkles = [];
    Phaser.Utils.Array.Shuffle(DESERT_ITEMS.slice()).slice(0, 3).forEach(sp => {
      const star = this.add.star(sp.x, sp.y, 5, 5, 10, 0xfff7ae).setDepth(6);
      this.tweens.add({ targets: star, alpha: 0.3, angle: 180, duration: 1200, yoyo: true, repeat: -1 });
      this.sparkles.push({ x: sp.x, y: sp.y, star, taken: false });
    });

    // Nomad Kai (desert quest giver) at the oasis
    this.npcs = [];
    makeVillagerSprite(this, 'npc-kai', '#d98a3c');
    const n = this.add.image(1130, 1380, 'npc-kai').setDepth(5);
    n.setScale(44 / n.height);
    this.add.ellipse(1130, 1400, 24, 8, 0x000000, 0.22).setDepth(4);
    makeNameTag(this, 'NOMAD KAI', '#d98a3c').setPosition(1130, 1352);
    this.tweens.add({ targets: n, y: 1377, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.npcs.push({ x: 1130, y: 1380, name: 'NOMAD KAI', color: '#d98a3c', questId: 'desertheat', sprite: n,
      introLines: [
        { text: 'NOMAD KAI : You crossed the dunes? Brave. The sun tests everyone.', color: '#d98a3c' },
        { text: 'NOMAD KAI : Win 5 battles out here and I will know you are ready.', color: '#d98a3c' },
        { text: 'NOMAD KAI : FORMAL JOEY waits in the temple shade - he respects the worthy.', color: '#7ec8e3' },
        { text: '[ QUEST ACCEPTED: DESERT TRIALS ]', color: '#f0c040' },
      ] });

    // heat haze shimmer
    for (let i = 0; i < 10; i++) {
      const h = this.add.rectangle(0, 0, 40, 2, 0xfff4d0, 0.05).setScrollFactor(0).setDepth(31);
      const reset = () => { h.setPosition(Phaser.Math.Between(0, GAME_W), Phaser.Math.Between(120, GAME_H - 80)); this.tweens.add({ targets: h, alpha: 0.12, scaleX: 2, duration: Phaser.Math.Between(1400, 2600), yoyo: true, onComplete: reset }); };
      this.time.delayedCall(i * 300, reset);
    }

    uiText(this, 12, 10, 'SUNBAKED DESERT', 14, '#e8842c').setScrollFactor(0).setDepth(55);
    drawTeamUI(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    addOverlayKeys(this, 'Desert');
    this.battleStarting = false;
    this.hint = null;

    if (!data.playerX) {
      const tip = uiText(this, GAME_W / 2 - 250, 120,
        'The SUNBAKED DESERT - tougher creatures roam here.\nFind the oasis to rest, a cave in the mesas, and a buried temple east.', 13, '#ffffff')
        .setScrollFactor(0).setDepth(55);
      this.time.delayedCall(4500, () => this.tweens.add({ targets: tip, alpha: 0, duration: 700, onComplete: () => tip.destroy() }));
    }
  }

  addWild(id, x, y, lvl, uniqueId) {
    const s = SPECIES[id];
    const size = s.boss ? 52 : (s.blur ? 40 : 30);
    const w = spawnWalker(this, x, y, walkerKey(id), size);
    w.setDepth(5);
    w.creature = makeCreature(id, lvl);
    w.uniqueId = uniqueId;
    w.shadow = this.add.ellipse(x, y + size * 0.46, size * 0.62, 8, 0x000000, 0.22).setDepth(4);
    w.tag = makeNameTag(this, s.name + ' L' + lvl, s.color);
    w.tagOffset = size / 2 + 4;
    w._baseKey = walkerKey(id);
    w._po = Phaser.Math.Between(0, 149);
    this.wilds.push(w);
    this.tweens.add({ targets: w, x: x + Phaser.Math.Between(-60, 60), y: y + Phaser.Math.Between(-45, 45), duration: Phaser.Math.Between(1400, 2600), yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: Phaser.Math.Between(0, 800) });
    this.tweens.add({ targets: w, angle: Phaser.Math.Between(5, 8), duration: Phaser.Math.Between(320, 450), yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: Phaser.Math.Between(0, 300) });
  }

  talkTo(npc) {
    this.battleStarting = true;
    const q = QUESTS[npc.questId], st = G.quests[npc.questId];
    let lines;
    if (!st || !st.accepted) lines = npc.introLines;
    else if (!st.done) lines = [{ text: `${npc.name} : ${q.desc} (${questProgress(npc.questId)}/${q.need})`, color: npc.color }];
    else lines = [{ text: `${npc.name} : You are a true desert walker now. Go well!`, color: npc.color }];
    runDialog(this, lines, () => {
      if (!st || !st.accepted) { G.quests[npc.questId] = { accepted: true, startAt: G.counters[q.counter] || 0, done: false }; saveGame(); }
      this.battleStarting = false;
    });
  }

  startBattle(w) {
    this.battleStarting = true;
    this.cameras.main.flash(300, 255, 240, 180);
    this.time.delayedCall(320, () => this.scene.start('Battle', {
      enemy: w.creature, unique: w.uniqueId, returnScene: 'Desert',
      returnX: this.player.x, returnY: this.player.y,
    }));
  }

  update() {
    if (this.battleStarting) return;
    const speed = 230;
    const body = this.player.body;
    body.setVelocity(0);
    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;
    if (left) body.setVelocityX(-speed);
    if (right) body.setVelocityX(speed);
    if (up) body.setVelocityY(-speed);
    if (down) body.setVelocityY(speed);
    if ((left || right) && (up || down)) body.velocity.normalize().scale(speed);
    if (left && !right) this.player.setFlipX(true);
    else if (right && !left) this.player.setFlipX(false);

    const moving = left || right || up || down;
    const pvx = this.player.body ? this.player.body.velocity.x : 0;
    const pspeed = this.player.body ? this.player.body.velocity.length() : (moving ? 230 : 0);
    walkAnim(this.player, moving, this.time.now, pvx);
    stepWalker(this.player, 'spr-' + G.hero, moving, this.time.now, pspeed);
    updateWalkerShadow(this.playerShadow, moving, pspeed);
    if (moving && this.time.now - this.lastPuff > 145) {
      this.lastPuff = this.time.now;
      emitFootDust(this, this.player.x, this.player.y + 17, 0.62);
    }
    this.playerTag.setPosition(this.player.x, this.player.y - 30);
    this.playerShadow.setPosition(this.player.x, this.player.y + 24);
    if (this.follower) {
      this.follower.x = Phaser.Math.Linear(this.follower.x, this.player.x - 26, 0.1);
      this.follower.y = Phaser.Math.Linear(this.follower.y, this.player.y + 14, 0.1);
      const fvx = (this.follower.x - this.player.x) * -6;
      walkAnim(this.follower, moving, this.time.now + 200, fvx);
      stepWalker(this.follower, walkerKey(G.team[0].id), moving, this.time.now + 75, pspeed * 0.9);
      if (Math.abs(this.player.x - this.follower.x) > 8) this.follower.setFlipX(this.player.x < this.follower.x);
      this.followerShadow.setPosition(this.follower.x, this.follower.y + 15);
      updateWalkerShadow(this.followerShadow, moving, pspeed * 0.85);
      if (moving && Math.abs(this.follower.x - this.player.x) > 14 && this.time.now - (this._lastFollowerStep || 0) > 210) {
        this._lastFollowerStep = this.time.now;
        emitFootDust(this, this.follower.x, this.follower.y + 13, 0.4);
      }
    }

    for (const w of this.wilds) {
      if (!w.active) continue;
      w.tag.setPosition(w.x, w.y - w.tagOffset);
      w.shadow.setPosition(w.x, w.y + w.displayHeight * 0.46);
      const wdx = w.x - (w._lx === undefined ? w.x : w._lx);
      const wspd = Math.abs(wdx) * 55;
      stepWalker(w, w._baseKey, true, this.time.now + w._po, wspd);
      updateWalkerShadow(w.shadow, true, wspd);
      if (wdx > 0.3) w.setFlipX(false); else if (wdx < -0.3) w.setFlipX(true);
      w._lx = w.x;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, w.x, w.y) < 42) {
        if (!firstAlive()) { this.showHint('Your team is too tired! Rest at the oasis.', '#ff7675'); return; }
        this.startBattle(w);
        return;
      }
    }

    for (const npc of this.npcs) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) < 50) {
        this.showHint('[ SPACE ] Talk to ' + npc.name, npc.color);
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.talkTo(npc);
        return;
      }
    }

    for (const b of DESERT_BERRY) {
      const key = b.x + ',' + b.y;
      if (this.picked[key]) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y) < 45) {
        this.showHint('[ SPACE ] Gather cactus fruit', '#ff7675');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          this.picked[key] = true;
          addItem('berry', 2);
          this.popText(b.x, b.y - 24, '+2 BERRY', '#ff7675');
        }
        return;
      }
    }
    for (const sp of this.sparkles) {
      if (sp.taken) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, sp.x, sp.y) < 40) {
        sp.taken = true; sp.star.destroy();
        const pool = ['bigberry', 'honey', 'ironbark', 'joycandy'];
        const id = pool[Phaser.Math.Between(0, pool.length - 1)];
        addItem(id, 1);
        this.popText(sp.x, sp.y - 24, '+1 ' + ITEMS[id].name, ITEMS[id].color);
      }
    }

    // temple door -> dungeon
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, TEMPLE_DOOR.x, TEMPLE_DOOR.y) < 50) {
      this.showHint('[ SPACE ] Enter the Buried Temple', '#e2c192');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.scene.start('Crypt', { id: 'temple' });
      return;
    }
    // mesa cave -> cave
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, MESA_CAVE.x, MESA_CAVE.y) < 46) {
      this.showHint('[ SPACE ] Enter the Mesa Cave', '#c8b58a');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.scene.start('Crypt', { id: 'cave' });
      return;
    }
    // oasis heal
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.oasis.x, this.oasis.y) < 150) {
      const hurt = G.team.some(c => c.hp < maxHpFor(c.id, c.lvl));
      if (hurt) {
        this.showHint('[ SPACE ] Rest your team at the oasis', '#74b9ff');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          healTeam();
          this.cameras.main.flash(400, 116, 185, 255);
          this.scene.restart({ playerX: this.player.x, playerY: this.player.y });
        }
      } else this.showHint('The oasis water is cool and clear.', '#74b9ff');
      return;
    }
    // west sign -> back to forest
    if (this.player.x < SIGN_WEST.x + 30 && Math.abs(this.player.y - SIGN_WEST.y) < 90) {
      this.showHint('[ SPACE ] Take the road back to the forest', '#55efc4');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.scene.start('Forest', { playerX: DESERT_EXIT.x - 80, playerY: DESERT_EXIT.y });
      }
      return;
    }
    this.clearHint();
  }

  popText(x, y, msg, color) {
    const t = uiText(this, x - 30, y, msg, 12, color).setDepth(35);
    this.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
  }
  showHint(msg, color) {
    if (this.hint && this.hint.text === msg) return;
    this.clearHint();
    this.hint = this.add.text(GAME_W / 2, GAME_H - 26, msg, { fontSize: '14px', fontFamily: FONT, color: color, stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(60).setScrollFactor(0);
  }
  clearHint() { if (this.hint) { this.hint.destroy(); this.hint = null; } }
}
