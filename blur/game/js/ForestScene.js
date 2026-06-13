// The Blossom Forest: a big scrolling world.
// Rare Blurs (~20%) wander at fixed lairs; common critters (~80%) roam everywhere.
// Berry bushes and sparkle spots give items. Stairs in the ruins lead down
// to the Undercroft dungeon. The sparkle pond heals your team.

class ForestScene extends Phaser.Scene {
  constructor() { super('Forest'); }

  create() {
    this.physics.world.setBounds(0, 0, FOREST_W, FOREST_H);
    this.cameras.main.setBounds(0, 0, FOREST_W, FOREST_H);

    this.add.image(FOREST_W / 2, FOREST_H / 2, 'pixelforest').setScale(2);
    this.add.image(FOREST_W / 2, FOREST_H / 2, 'pixelforest-top').setScale(2).setDepth(20);

    // Solid things: trunks, ruins, river (except bridges)
    this.solids = this.physics.add.staticGroup();
    FOREST_TREES.forEach(t => {
      const rad = Math.round(12 * t.s);
      const r = this.add.rectangle(t.x, t.y + 22 * t.s, rad * 2, rad * 2, 0xff0000, 0);
      this.physics.add.existing(r, true);
      r.body.setCircle(rad);
      this.solids.add(r);
    });
    RUIN_WALLS.forEach(wll => {
      const r = this.add.rectangle(wll.x, wll.y, wll.w, wll.h, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });
    RUIN_PILLARS.forEach(p => {
      const r = this.add.rectangle(p.x, p.y, 22, 22, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });
    const crossBody = this.add.rectangle(RUIN_CROSS.x, RUIN_CROSS.y, 40, 60, 0xff0000, 0);
    this.physics.add.existing(crossBody, true);
    this.solids.add(crossBody);
    RIVER_RECTS.forEach(rr => {
      const r = this.add.rectangle(rr.x, rr.y, rr.w, rr.h, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });
    // village houses, farm fences, cliff edges, watchtower walls
    HOUSES.forEach(h => {
      const r = this.add.rectangle(h.x, h.y, 120, 96, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });
    FARM_FENCES.forEach(f => {
      const r = this.add.rectangle(f.x, f.y, Math.max(10, f.w), Math.max(10, f.h), 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });
    CLIFF_BLOCKS.concat(TOWER_BLOCKS).forEach(b => {
      const r = this.add.rectangle(b.x, b.y, b.w, b.h, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.solids.add(r);
    });

    // Graham
    const data = this.scene.settings.data || {};
    const startX = data.playerX || FOREST_W / 2;
    const startY = data.playerY || 100;
    const hero = HEROES[G.hero];
    this.player = spawnWalker(this, startX, startY, 'spr-' + G.hero, 52);
    this.player.setDepth(10).setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solids);
    this.playerShadow = this.add.ellipse(startX, startY + 24, 30, 9, 0x000000, 0.25).setDepth(4);
    this.playerTag = makeNameTag(this, hero.name, hero.color);
    this.lastPuff = 0;
    this._lastFollowerStep = 0;

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    if (G.team.length) {
      const lead = G.team[0];
      this.follower = this.add.image(this.player.x - 24, this.player.y + 16, walkerKey(lead.id)).setDepth(9);
      const fs = 32 / this.follower.height;
      this.follower.setScale(fs);
      this.follower._baseSx = fs;
      this.follower._baseSy = fs;
      this.followerShadow = this.add.ellipse(this.follower.x, this.follower.y + 15, 22, 7, 0x000000, 0.22).setDepth(4);
    }

    uiText(this, FOREST_W / 2 - 62, 26, '^ THE CHURCH ^', 12, '#f0c040');

    // Pond + sparkles
    this.pond = this.add.circle(POND.x, POND.y, 60, 0x74b9ff, 0);
    for (let i = 0; i < 8; i++) {
      const s = this.add.rectangle(
        POND.x + Phaser.Math.Between(-POND.rx + 24, POND.rx - 24),
        POND.y + Phaser.Math.Between(-POND.ry + 16, POND.ry - 16),
        4, 4, 0xffffff).setDepth(6).setAlpha(0);
      this.tweens.add({
        targets: s, alpha: 0.9,
        duration: Phaser.Math.Between(500, 900),
        yoyo: true, repeat: -1,
        delay: Phaser.Math.Between(0, 2200),
        repeatDelay: Phaser.Math.Between(400, 1600),
      });
    }

    // ---- Wild creatures ----
    this.wilds = [];

    // rare Blurs at their lairs (~20%)
    FOREST_SPAWNS.forEach(sp => {
      if (G.befriended[sp.id] || G.defeatedThisVisit[sp.id]) return;
      this.addWild(sp.id, sp.x, sp.y, sp.lvl, sp.id);
    });

    // common critters roaming (~80%)
    this.commonSpotOk = (x, y, px, py) => {
      if (isPath(x, y) || pondV(x, y) < 1.4 || inRuinsBox(x, y, 30)) return false;
      if (Math.abs(y - riverY(x)) < 80) return false;
      if (Math.abs(x - FOREST_W / 2) < 250 && y < 350) return false; // not at the church door
      if (Phaser.Math.Distance.Between(x, y, px, py) < 170) return false; // not on top of the player
      const cv = cliffV(x, y);
      if (cv > 0.8 && cv < 1.3) return false; // not in the cliff wall
      if (HOUSES.some(h => Math.abs(x - h.x) < 90 && Math.abs(y - h.y) < 80)) return false;
      if (Math.abs(x - TOWER.x) < 90 && Math.abs(y - TOWER.y) < 90) return false;
      return true;
    };
    let placed = 0;
    for (let i = 0; i < 400 && placed < 20; i++) {
      const x = Phaser.Math.Between(150, FOREST_W - 150);
      const y = Phaser.Math.Between(200, FOREST_H - 150);
      if (!this.commonSpotOk(x, y, startX, startY)) continue;
      const id = FOREST_COMMONS[Phaser.Math.Between(0, FOREST_COMMONS.length - 1)];
      this.addWild(id, x, y, Phaser.Math.Between(2, 5), null);
      placed++;
    }
    // fresh critters wander in every so often, so grinding never runs dry
    this.time.addEvent({ delay: 9000, loop: true, callback: () => {
      if (this.battleStarting || this.wilds.filter(w => w.active).length >= 26) return;
      for (let i = 0; i < 30; i++) {
        const x = Phaser.Math.Between(150, FOREST_W - 150);
        const y = Phaser.Math.Between(200, FOREST_H - 150);
        if (!this.commonSpotOk(x, y, this.player.x, this.player.y) ||
            Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < 350) continue;
        this.addWild(FOREST_COMMONS[Phaser.Math.Between(0, FOREST_COMMONS.length - 1)], x, y, Phaser.Math.Between(2, 5), null);
        break;
      }
    } });

    // ---- Item pickups ----
    this.pickedBushes = {};
    this.sparkles = [];
    const spots = Phaser.Utils.Array.Shuffle(ITEM_SPOTS.slice()).slice(0, 3);
    spots.forEach(sp => {
      const star = this.add.star(sp.x, sp.y, 5, 5, 10, 0xfff7ae).setDepth(6);
      this.tweens.add({ targets: star, alpha: 0.3, angle: 180, duration: 1200, yoyo: true, repeat: -1 });
      this.sparkles.push({ x: sp.x, y: sp.y, star, taken: false });
    });

    // Falling blossom petals (screen-space)
    const dropPetal = p => {
      p.setPosition(Phaser.Math.Between(0, GAME_W), -8);
      this.tweens.add({
        targets: p, y: GAME_H + 10,
        x: p.x + Phaser.Math.Between(-110, 110),
        angle: Phaser.Math.Between(120, 540),
        duration: Phaser.Math.Between(8000, 15000),
        onComplete: () => { if (p.active) dropPetal(p); },
      });
    };
    for (let i = 0; i < 14; i++) {
      const p = this.add.image(0, -20, 'petal').setDepth(30).setAlpha(0.85).setScrollFactor(0);
      this.time.delayedCall(i * 600, () => dropPetal(p));
    }

    // Screen-fixed UI
    uiText(this, 12, 10, 'BLOSSOM FOREST', 14, '#ff9ff3').setScrollFactor(0).setDepth(55);
    drawTeamUI(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    addOverlayKeys(this, 'Forest');

    this.battleStarting = false;
    this.hint = null;

    // Quest NPCs
    this.npcs = [];
    this.addNpc('rowan', 'ELDER ROWAN', '#b48a5c', 1100, 770, 'berryrun', [
      { text: 'ELDER ROWAN : Ah, a young adventurer! Our pantry is bare...', color: '#b48a5c' },
      { text: 'ELDER ROWAN : Bring in 6 BERRIES from the bushes around the forest.', color: '#b48a5c' },
      { text: 'ELDER ROWAN : My old friend FOXPOOL owes me a favor. Help us and he\'ll join you!', color: '#ff6b6b' },
      { text: '[ QUEST ACCEPTED: BERRY RUN - press Q to check quests ]', color: '#f0c040' },
    ]);
    this.addNpc('mae', 'FARMER MAE', '#3f9b58', 1370, 850, 'farmpests', [
      { text: 'FARMER MAE : These wild critters keep nibbling my crops!', color: '#3f9b58' },
      { text: 'FARMER MAE : Drive off 4 of them, would you? Battle any wild critter.', color: '#3f9b58' },
      { text: 'FARMER MAE : My cousin FORMAL JOEY said he\'d help whoever helps me.', color: '#7ec8e3' },
      { text: '[ QUEST ACCEPTED: FARM PESTS ]', color: '#f0c040' },
    ]);

    // Tiller's Training Farm — new boarding + paid slow training + rare ascension
    makeVillagerSprite(this, 'npc-tiller', '#8a6642');
    const tiller = this.add.image(1420, 970, 'npc-tiller').setDepth(5);
    tiller.setScale(44 / tiller.height);
    this.add.ellipse(1420, 990, 26, 9, 0x000000, 0.22).setDepth(4);
    makeNameTag(this, 'TILLER', '#8a6642').setPosition(1420, 932);
    this.tweens.add({ targets: tiller, y: 965, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.npcs.push({ x: 1420, y: 970, name: 'TILLER', color: '#8a6642', isFarm: true, sprite: tiller });

    if (!data.playerX) {
      const tip = uiText(this, GAME_W / 2 - 260, 120,
        'A village lies west, cliffs rise northeast, ruins crumble southeast...\nPress [ I ] for your bag. The east road leads to the next region!', 13, '#ffffff')
        .setScrollFactor(0).setDepth(55);
      this.time.delayedCall(4500, () => {
        this.tweens.add({ targets: tip, alpha: 0, duration: 700, onComplete: () => tip.destroy() });
      });
    }
  }

  addNpc(key, name, color, x, y, questId, introLines) {
    makeVillagerSprite(this, 'npc-' + key, color);
    const n = this.add.image(x, y, 'npc-' + key).setDepth(5);
    n.setScale(44 / n.height);
    this.add.ellipse(x, y + 20, 24, 8, 0x000000, 0.22).setDepth(4);
    makeNameTag(this, name, color).setPosition(x, y - 28);
    this.tweens.add({ targets: n, y: y - 3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.npcs.push({ x, y, name, color, questId, introLines, sprite: n });
  }

  talkTo(npc) {
    if (npc.isFarm) {
      this.battleStarting = true;
      runDialog(this, [
        { text: 'TILLER : Welcome to the ranch, traveler. I board Blurs and put them through proper training.', color: '#8a6642' },
        { text: 'TILLER : Berries pay for the feed and the work. Leave them with me a while — slow but steady gains.', color: '#8a6642' },
        { text: 'TILLER : Got a rare Star Seed or Heart Root? I can help a Blur reach legendary... even epic heights.', color: '#c77dff' },
      ], () => {
        this.battleStarting = false;
        if (!G.flags.metTiller) {
          G.flags.metTiller = true;
          addItem('starseed', 1);
          // first catalyst as welcome gift so players can try ascension immediately
        }
        this.scene.launch('Farm', { from: 'Forest' });
        this.scene.pause();
      });
      return;
    }

    this.battleStarting = true; // freeze while talking
    const q = QUESTS[npc.questId];
    const st = G.quests[npc.questId];
    let lines;
    if (!st || !st.accepted) {
      lines = npc.introLines;
    } else if (!st.done) {
      lines = [{ text: `${npc.name} : ${q.desc} (${questProgress(npc.questId)}/${q.need} so far!)`, color: npc.color }];
    } else {
      lines = [{ text: `${npc.name} : You did it! Thank you, hero!`, color: npc.color }];
    }
    runDialog(this, lines, () => {
      if (!st || !st.accepted) {
        G.quests[npc.questId] = { accepted: true, startAt: G.counters[q.counter] || 0, done: false };
        saveGame();
      }
      this.battleStarting = false;
    });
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
    this.tweens.add({
      targets: w,
      x: x + Phaser.Math.Between(-60, 60),
      y: y + Phaser.Math.Between(-45, 45),
      duration: Phaser.Math.Between(1400, 2600),
      yoyo: true, repeat: -1, ease: 'Sine.inOut',
      delay: Phaser.Math.Between(0, 800),
    });
    this.tweens.add({
      targets: w,
      angle: Phaser.Math.Between(5, 8),
      duration: Phaser.Math.Between(320, 450),
      yoyo: true, repeat: -1, ease: 'Sine.inOut',
      delay: Phaser.Math.Between(0, 300),
    });
  }

  startBattle(w) {
    this.battleStarting = true;
    this.cameras.main.flash(300, 255, 255, 255);
    this.time.delayedCall(320, () => {
      this.scene.start('Battle', {
        enemy: w.creature,
        unique: w.uniqueId,
        returnScene: 'Forest',
        returnX: this.player.x, returnY: this.player.y,
      });
    });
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
    if (moving && this.time.now - this.lastPuff > 155) {
      this.lastPuff = this.time.now;
      emitFootDust(this, this.player.x, this.player.y + 17, 0.58);
    }

    this.playerTag.setPosition(this.player.x, this.player.y - 30);
    this.playerShadow.setPosition(this.player.x, this.player.y + 24);
    if (this.follower) {
      this.follower.x = Phaser.Math.Linear(this.follower.x, this.player.x - 26, 0.1);
      this.follower.y = Phaser.Math.Linear(this.follower.y, this.player.y + 14, 0.1);
      const fvx = (this.follower.x - this.player.x) * -6; // rough direction for lean
      walkAnim(this.follower, moving, this.time.now + 200, fvx);
      stepWalker(this.follower, walkerKey(G.team[0].id), moving, this.time.now + 75, pspeed * 0.9);
      if (Math.abs(this.player.x - this.follower.x) > 8) this.follower.setFlipX(this.player.x < this.follower.x);
      this.followerShadow.setPosition(this.follower.x, this.follower.y + 15);
      updateWalkerShadow(this.followerShadow, moving, pspeed * 0.85);
      // follower leaves little dust puffs too when running
      if (moving && Math.abs(this.follower.x - this.player.x) > 14 && this.time.now - (this._lastFollowerStep || 0) > 210) {
        this._lastFollowerStep = this.time.now;
        emitFootDust(this, this.follower.x, this.follower.y + 13, 0.42);
      }
    }

    // Touch a wild creature -> battle
    for (const w of this.wilds) {
      if (!w.active) continue;
      w.tag.setPosition(w.x, w.y - w.tagOffset);
      w.shadow.setPosition(w.x, w.y + w.displayHeight * 0.46);
      const wdx = w.x - (w._lx === undefined ? w.x : w._lx);
      const wspd = Math.abs(wdx) * 55; // approximate from delta
      stepWalker(w, w._baseKey, true, this.time.now + w._po, wspd);
      updateWalkerShadow(w.shadow, true, wspd);
      if (wdx > 0.3) w.setFlipX(false); else if (wdx < -0.3) w.setFlipX(true);
      w._lx = w.x;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, w.x, w.y);
      if (d < 42) {
        if (!firstAlive()) {
          this.showHint('Your team is too tired! Rest at the pond or the church.', '#ff7675');
          return;
        }
        this.startBattle(w);
        return;
      }
    }

    // Quest NPCs + special farm
    for (const npc of this.npcs) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) < 50) {
        this.showHint(npc.isFarm ? '[ SPACE ] Visit Tiller\'s Farm' : '[ SPACE ] Talk to ' + npc.name, npc.color);
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.talkTo(npc);
        return;
      }
    }

    // Berry bushes
    for (const b of BERRY_SPOTS) {
      const key = b.x + ',' + b.y;
      if (this.pickedBushes[key]) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y) < 45) {
        this.showHint('[ SPACE ] Pick berries', '#ff7675');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          this.pickedBushes[key] = true;
          addItem('berry', 2);
          G.counters.berries = (G.counters.berries || 0) + 2;
          this.popText(b.x, b.y - 24, '+2 BERRY', '#ff7675');
          const banners = checkQuests();
          banners.forEach((msg, i) => {
            const t = uiText(this, GAME_W / 2, 160 + i * 24, msg, 14, '#f0c040')
              .setOrigin(0.5).setScrollFactor(0).setDepth(70);
            this.tweens.add({ targets: t, alpha: 0, delay: 3500, duration: 700, onComplete: () => t.destroy() });
          });
        }
        return;
      }
    }

    // One-time rare catalyst root inside the farm fields (slow power progression)
    if (!G.flags.farmRootTaken) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 1310, 1010) < 40) {
        this.showHint('[ SPACE ] Dig up the glowing root', '#c77dff');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          G.flags.farmRootTaken = true;
          addItem('heartroot', 1);
          this.popText(1310, 985, '+1 HEART ROOT (farm catalyst)', '#c77dff');
        }
        return;
      }
    }

    // Sparkle pickups
    for (const sp of this.sparkles) {
      if (sp.taken) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, sp.x, sp.y) < 40) {
        sp.taken = true;
        sp.star.destroy();
        const pool = ['bigberry', 'honey', 'bread'];
        const id = pool[Phaser.Math.Between(0, pool.length - 1)];
        addItem(id, 1);
        this.popText(sp.x, sp.y - 24, '+1 ' + ITEMS[id].name, ITEMS[id].color);
      }
    }

    // House doors
    for (const h of HOUSES) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, h.x, h.y + 58) < 36) {
        this.showHint('Knock knock... nobody seems to be home yet.', '#e8d8b8');
        return;
      }
    }

    // Signpost + the road east
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, SIGN.x, SIGN.y) < 55) {
      this.showHint('The sign reads: "SUNBAKED DESERT - EAST"', '#f0c040');
      if (this.player.x > DESERT_EXIT.x - 30 && Math.abs(this.player.y - DESERT_EXIT.y) < 60) { /* fallthrough */ }
      else return;
    }
    if (this.player.x > DESERT_EXIT.x - 25 && Math.abs(this.player.y - DESERT_EXIT.y) < 70) {
      this.showHint('[ SPACE ] Follow the road east to the Sunbaked Desert', '#fdcb6e');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.battleStarting = true;
        this.cameras.main.flash(400, 255, 240, 180);
        this.time.delayedCall(420, () => this.scene.start('Desert', { playerX: DESERT_ENTRY.x, playerY: DESERT_ENTRY.y }));
      }
      return;
    }

    // Stairs down to the Undercroft
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, STAIRS.x, STAIRS.y) < 48) {
      this.showHint('[ SPACE ] Descend into the Undercroft...', '#c77dff');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.scene.start('Dungeon');
      }
      return;
    }

    // The old chest
    const cd = Phaser.Math.Distance.Between(this.player.x, this.player.y, CHEST.x, CHEST.y);
    if (cd < 50) {
      if (!G.flags.chestOpened) {
        this.showHint('[ SPACE ] Open the old chest', '#f0c040');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.openChest();
      } else {
        this.showHint('The old chest sits empty.', '#aaaaaa');
      }
      return;
    }

    // The stone cross
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, RUIN_CROSS.x, RUIN_CROSS.y) < 70) {
      this.showHint('An old stone cross. It feels peaceful here.', '#c0c0ca');
      return;
    }

    // Heal pond
    const pd = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.pond.x, this.pond.y);
    if (pd < 215) {
      const hurt = G.team.some(c => c.hp < maxHpFor(c.id, c.lvl));
      if (hurt) {
        this.showHint('[ SPACE ] Let your team drink from the sparkle pond', '#74b9ff');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          healTeam();
          this.cameras.main.flash(400, 116, 185, 255);
          this.scene.restart({ playerX: this.player.x, playerY: this.player.y });
        }
      } else {
        this.showHint('The pond sparkles peacefully.', '#74b9ff');
      }
      return;
    }

    // Back to church
    if (this.player.y < 70 && Math.abs(this.player.x - FOREST_W / 2) < 130) {
      this.showHint('[ SPACE ] Go back inside the church', '#f0c040');
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        healTeam();
        this.scene.start('Church', { fromForest: true, healed: true });
      }
      return;
    }

    this.clearHint();
  }

  openChest() {
    this.battleStarting = true; // freeze movement during the dialog
    runDialog(this, [
      { text: 'The chest creaks open...', color: '#aaaaaa' },
      { text: 'Inside lies an old hand-drawn map. Far to the east... a desert shimmers.', color: '#f0c040' },
      { text: '[ You found 2 BIG BERRIES and SPIRIT BREAD! ]', color: '#55efc4' },
    ], () => {
      G.flags.chestOpened = true;
      addItem('bigberry', 2);
      addItem('bread', 1);
      this.scene.restart({ playerX: this.player.x, playerY: this.player.y + 30 });
    });
  }

  popText(x, y, msg, color) {
    const t = uiText(this, x - 30, y, msg, 12, color).setDepth(35);
    this.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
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
