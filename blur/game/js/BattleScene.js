// Card-style turn-based battle.
// Each combatant is shown as a trading card: portrait, name, class,
// level, rarity border, HP (and XP for your creature).
// Actions: the creature's own skills, KINDNESS (befriend), and the BAG.

class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) {
    this.enemy = data.enemy;               // creature instance
    this.returnScene = data.returnScene || 'Forest';
    this.returnData = data.returnData || null; // extra data for the return scene (e.g. Crypt id)
    this.returnX = data.returnX;
    this.returnY = data.returnY;
    this.uniqueId = data.unique || null;   // blur id if this wild is one-of-a-kind
  }

  create() {
    this.active = firstAlive();
    this.charge = 1;
    this.enemyCalm = 0;
    this.guard = 0;
    this.enemyAtkDown = 0;
    this.lastCalm = false;
    this.busy = false;
    this.bagMode = false;
    this.assistUsed = false;
    this.heroAtkBuff = 0;
    this.dodge = 0;

    const eSpec = SPECIES[this.enemy.id];

    // Backdrop — pixel fight scenes per region (dungeon + desert art by Graham)
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x1a0a2e);
    const underground = this.returnScene === 'Dungeon' || this.returnScene === 'Crypt';
    const desert = this.returnScene === 'Desert';
    const bgKey = underground ? 'dungeonbg' : (desert ? 'desertbg' : 'forest');
    const bg = this.add.image(GAME_W / 2, GAME_H / 2, bgKey);
    // cover-fit: scale uniformly so the whole picture fills the screen
    // without squishing (edges crop instead of the image distorting)
    bg.setScale(Math.max(GAME_W / bg.width, GAME_H / bg.height));
    const pixelScene = underground || desert;
    bg.setAlpha(pixelScene ? 0.9 : 0.22);
    if (pixelScene) bg.texture.setFilter(Phaser.Textures.FilterMode.NEAREST); // keep pixels crisp

    // Cards
    this.enemyCard = this.makeCard(545, 30, this.enemy, false);
    this.playerCard = this.makeCard(15, 220, this.active, true);
    this.enemyCard.root.forEach(o => { o.x += 300; });
    this.tweens.add({ targets: this.enemyCard.root, x: '-=300', duration: 450, ease: 'Back.out' });

    // Message bar
    this.add.rectangle(530, 492, 510, 46, 0x16213e, 0.95).setStrokeStyle(2, 0xf0c040);
    this.msg = this.add.text(530, 492, '', {
      fontSize: '15px', fontFamily: FONT, color: '#ffffff', align: 'center',
      wordWrap: { width: 480 },
    }).setOrigin(0.5);

    // Menu area
    this.menuTexts = [];
    this.drawMenu();

    this.keys = this.input.keyboard.addKeys('ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN');

    // your hero stands by (token + shield note)
    const hero = HEROES[G.hero];
    this.add.image(300, 30, 'tok-hero-' + G.hero).setDisplaySize(40, 40);
    this.add.text(326, 16, hero.name + '\nshields ' + heroDefShield() + ' dmg', {
      fontSize: '10px', fontFamily: FONT, color: hero.color,
      stroke: '#000', strokeThickness: 2, lineSpacing: 2,
    });

    const opener = eSpec.boss ? 'rules this place!' : (eSpec.blur ? 'appeared!' : 'scurries out!');
    this.say(`A wild Lv${this.enemy.lvl} ${eSpec.name} ${opener}`);
  }

  // ---------- card rendering ----------
  portraitFor(id) {
    const s = SPECIES[id];
    return s.art || 'cri-' + id;  // any creature with real artwork shows it on the card
  }

  makeCard(x, y, creature, isPlayer) {
    const s = SPECIES[creature.id];
    const w = 240, h = 330;
    const root = [];
    const gfx = this.add.graphics();
    gfx.fillStyle(0x16213e, 0.97);
    gfx.fillRoundedRect(0, 0, w, h, 14);
    const r = (typeof getEffectiveRarity === 'function') ? getEffectiveRarity(creature) : s.rarity;
    gfx.lineStyle(4, RARITY_COLOR[r], 1);
    gfx.strokeRoundedRect(0, 0, w, h, 14);
    gfx.fillStyle(0x0f1830, 1);
    gfx.fillRoundedRect(10, 10, w - 20, 132, 8);
    gfx.setPosition(x, y);
    root.push(gfx);

    const portrait = this.add.image(x + w / 2, y + 76, this.portraitFor(creature.id));
    const scale = Math.min((w - 40) / portrait.width, 120 / portrait.height);
    portrait.setScale(scale);
    root.push(portrait);

    // name + level
    root.push(this.add.text(x + 14, y + 150, s.name, {
      fontSize: s.name.length > 12 ? '13px' : '16px', fontFamily: FONT, fontStyle: 'bold',
      color: s.color, stroke: '#000', strokeThickness: 3,
    }).setOrigin(0, 0.5));
    const lvl = this.add.text(x + w - 14, y + 150, 'Lv' + creature.lvl, {
      fontSize: '14px', fontFamily: FONT, fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(1, 0.5);
    root.push(lvl);

    // class chip + rarity
    root.push(this.add.rectangle(x + 48, y + 170, 76, 16, 0x0f3460).setStrokeStyle(1, 0xffffff, 0.25));
    root.push(this.add.text(x + 48, y + 170, s.cls.toUpperCase(), { fontSize: '10px', fontFamily: FONT, color: '#cfe3ff' }).setOrigin(0.5));
    root.push(this.add.text(x + w - 14, y + 170, RARITY_LABEL[r], {
      fontSize: '9px', fontFamily: FONT, color: '#' + RARITY_COLOR[r].toString(16).padStart(6, '0'),
    }).setOrigin(1, 0.5));

    // ATK / DEF / SPD mini-bars (the "blur data")
    const sb = statBlock(creature);
    const stat = (label, val, norm, col, row) => {
      const sy = y + 188 + row * 14;
      root.push(this.add.text(x + 14, sy, label, { fontSize: '9px', fontFamily: FONT, color: '#aaaaaa' }).setOrigin(0, 0.5));
      root.push(this.add.rectangle(x + 44, sy, 130, 7, 0x000000).setOrigin(0, 0.5));
      root.push(this.add.rectangle(x + 44, sy, 130 * Math.min(1, norm), 7, col).setOrigin(0, 0.5));
      root.push(this.add.text(x + w - 14, sy, '' + val, { fontSize: '9px', fontFamily: FONT, color: '#ffffff' }).setOrigin(1, 0.5));
    };
    stat('ATK', sb.atk, sb.atk / 38, 0xff7675, 0);
    stat('DEF', sb.def, sb.def / 130, 0x74b9ff, 1);
    stat('SPD', sb.spd, sb.spd / 110, 0x55efc4, 2);

    // type matchup line
    const strong = (TYPE_BEATS[s.cls] || []).join(' ') || '-';
    const weak = weakAgainst(s.cls).join(' ') || '-';
    root.push(this.add.text(x + 14, y + 236, 'STR ' + strong, { fontSize: '8px', fontFamily: FONT, color: '#55efc4' }).setOrigin(0, 0.5));
    root.push(this.add.text(x + 14, y + 248, 'WK  ' + weak, { fontSize: '8px', fontFamily: FONT, color: '#ff7675' }).setOrigin(0, 0.5));

    // HP bar
    root.push(this.add.rectangle(x + w / 2, y + 274, 210, 12, 0x000000));
    const bar = this.add.rectangle(x + 15, y + 274, 210, 12, 0x55efc4).setOrigin(0, 0.5);
    root.push(bar);
    const hpText = this.add.text(x + w / 2, y + 291, '', { fontSize: '11px', fontFamily: FONT, color: '#ffffff' }).setOrigin(0.5);
    root.push(hpText);

    let xpBar = null;
    if (isPlayer) {
      root.push(this.add.rectangle(x + w / 2, y + 304, 210, 4, 0x000000).setOrigin(0.5, 0));
      xpBar = this.add.rectangle(x + 15, y + 306, 210, 4, 0xa29bfe).setOrigin(0, 0.5);
      root.push(xpBar);
      root.push(this.add.text(x + w / 2, y + 314, 'XP', { fontSize: '7px', fontFamily: FONT, color: '#a29bfe' }).setOrigin(0.5, 0));
    } else {
      // enemy card: a line of blur lore
      root.push(this.add.text(x + w / 2, y + 305, s.desc, {
        fontSize: '8px', fontFamily: FONT, color: '#99a', align: 'center', wordWrap: { width: w - 28 },
      }).setOrigin(0.5, 0));
    }

    const card = { root, portrait, bar, hpText, lvl, xpBar, creature, x, y, w };
    this.refreshCard(card);
    return card;
  }

  refreshCard(card) {
    const c = card.creature;
    const max = (typeof maxHpFor === 'function') ? maxHpFor(c) : maxHpFor(c.id, c.lvl);
    const pct = Math.max(0, c.hp / max);
    card.bar.width = 210 * pct;
    card.bar.fillColor = pct > 0.5 ? 0x55efc4 : (pct > 0.2 ? 0xfdcb6e : 0xff7675);
    card.hpText.setText(Math.max(0, c.hp) + '/' + max + ' HP');
    card.lvl.setText('Lv' + c.lvl);
    if (card.xpBar) card.xpBar.width = 210 * Math.min(1, c.xp / xpNeeded(c.lvl));
  }

  // ---------- menu ----------
  drawMenu() {
    this.menuTexts.forEach(t => t.destroy());
    this.menuTexts = [];
    const mk = (i, label, tip, color) => {
      const x = 272 + (i % 4) * 133;
      const y = GAME_H - 72 + Math.floor(i / 4) * 38;
      this.menuTexts.push(this.add.text(x, y, label + (tip ? '\n' + tip : ''), {
        fontSize: '12px', fontFamily: FONT, color: color,
        stroke: '#000', strokeThickness: 3, lineSpacing: 2,
      }));
    };
    if (this.bagMode) {
      const usable = ['berry', 'bigberry', 'honey', 'bread'].filter(id => (G.inv[id] || 0) > 0);
      this.bagItems = usable;
      if (!usable.length) {
        mk(0, 'bag is empty...', '', '#888888');
      }
      usable.slice(0, 4).forEach((id, i) => {
        mk(i, `[${i + 1}] ${ITEMS[id].name} x${G.inv[id]}`, ITEMS[id].tip, ITEMS[id].color);
      });
      mk(5, '[5] BACK', '', '#aaaaaa');
    } else {
      const skills = SPECIES[this.active.id].skills;
      skills.forEach((sid, i) => {
        const sk = SKILLS[sid];
        mk(i, `[${i + 1}] ${sk.name}`, sk.tip || '', sk.color);
      });
      mk(3, '[4] KINDNESS', 'befriend it', '#55efc4');
      mk(4, '[5] BAG', 'use an item', '#fdcb6e');
      const a = ASSISTS[HEROES[G.hero].assist];
      if (this.assistUsed) mk(5, '[6] ' + a.name, 'already used', '#555555');
      else mk(5, '[6] ' + a.name, a.tip, a.color);
      mk(6, '[7] SWITCH', 'swap creature', '#a29bfe');
    }
  }

  say(text) { this.msg.setText(text); }

  update() {
    if (this.busy) return;
    const k = this.keys;
    if (this.bagMode) {
      if (Phaser.Input.Keyboard.JustDown(k.FIVE)) { this.bagMode = false; this.drawMenu(); return; }
      [k.ONE, k.TWO, k.THREE, k.FOUR].forEach((key, i) => {
        if (Phaser.Input.Keyboard.JustDown(key) && this.bagItems && this.bagItems[i]) {
          this.useItem(this.bagItems[i]);
        }
      });
      return;
    }
    const skills = SPECIES[this.active.id].skills;
    if (Phaser.Input.Keyboard.JustDown(k.ONE) && skills[0]) this.playerSkill(skills[0]);
    else if (Phaser.Input.Keyboard.JustDown(k.TWO) && skills[1]) this.playerSkill(skills[1]);
    else if (Phaser.Input.Keyboard.JustDown(k.THREE) && skills[2]) this.playerSkill(skills[2]);
    else if (Phaser.Input.Keyboard.JustDown(k.FOUR)) this.tryKindness();
    else if (Phaser.Input.Keyboard.JustDown(k.FIVE)) { this.bagMode = true; this.drawMenu(); }
    else if (Phaser.Input.Keyboard.JustDown(k.SIX)) this.heroAssist();
    else if (Phaser.Input.Keyboard.JustDown(k.SEVEN)) this.switchCreature();
  }

  heroAssist() {
    if (this.assistUsed) { this.say('Your hero already helped this battle!'); return; }
    this.busy = true;
    this.assistUsed = true;
    this.drawMenu();
    const hero = HEROES[G.hero];
    const a = ASSISTS[hero.assist];
    // hero leaps in
    const img = this.add.image(GAME_W / 2, GAME_H / 2 - 40, hero.art);
    const sc = Math.min(220 / img.width, 200 / img.height);
    img.setScale(sc).setAlpha(0);
    this.tweens.add({ targets: img, alpha: 1, y: img.y - 14, duration: 350, yoyo: true, hold: 700, onComplete: () => img.destroy() });

    if (hero.assist === 'inspire') {
      this.heroAtkBuff = 3;
      this.say(`${hero.name}: "You've got this!" Team attack +3 this battle!`);
    } else if (hero.assist === 'slash') {
      const dmg = Math.round(hero.atk / 6) + Phaser.Math.Between(0, 3);
      this.enemy.hp -= dmg;
      this.shake(this.enemyCard.portrait);
      this.refreshCard(this.enemyCard);
      this.say(`${hero.name} leaps in - DUAL SLASH! ${dmg} damage!`);
    } else if (hero.assist === 'tactics') {
      this.enemyAtkDown = Math.min(6, this.enemyAtkDown + 3);
      this.say(`${hero.name} reads the field - TACTICS! Enemy attack -3.`);
    } else if (hero.assist === 'dance') {
      this.dodge = 2;
      this.say(`${hero.name} leads the FOX TROT! Your creature will dodge the next 2 hits!`);
    } else if (hero.assist === 'pouch') {
      const pool = ['berry', 'berry', 'bigberry', 'honey'];
      const got = pool[Phaser.Math.Between(0, pool.length - 1)];
      addItem(got, 1);
      this.say(`${hero.name} digs in the pouch... found a ${ITEMS[got].name}!`);
    }
    this.time.delayedCall(1700, () => this.afterPlayer());
  }

  switchCreature() {
    const alive = G.team.filter(c => c.hp > 0 && c !== this.active);
    if (!alive.length) { this.say('No one else can fight!'); return; }
    this.busy = true;
    const idx = G.team.indexOf(this.active);
    let next = null;
    for (let i = 1; i <= G.team.length; i++) {
      const c = G.team[(idx + i) % G.team.length];
      if (c.hp > 0 && c !== this.active) { next = c; break; }
    }
    this.active = next;
    this.charge = 1;
    this.guard = 0;
    this.playerCard.root.forEach(o => o.destroy());
    this.playerCard = this.makeCard(15, 220, this.active, true);
    this.drawMenu();
    this.say(`Come back! Go, ${SPECIES[next.id].name}!`);
    this.time.delayedCall(1200, () => this.enemyTurn());
  }

  // ---------- player turn ----------
  playerSkill(sid) {
    this.busy = true;
    const sk = SKILLS[sid];
    const me = SPECIES[this.active.id];

    if (sk.fx === 'charge') {
      this.charge = Math.min(3, this.charge + 1);
      this.lastCalm = false;
      this.say(`${me.name} waits with PATIENCE... power builds! (next hit x${this.charge})`);
      return this.time.delayedCall(1300, () => this.afterPlayer());
    }
    if (sk.fx === 'calm') {
      if (this.lastCalm) {
        this.say(`It won't work twice in a row!`);
      } else {
        this.lastCalm = true;
        this.enemyCalm = 1;
        this.say(`${me.name} radiates PEACE... the enemy grows still.`);
      }
      return this.time.delayedCall(1300, () => this.afterPlayer());
    }
    if (sk.fx === 'guard') {
      this.guard = 2;
      this.lastCalm = false;
      this.say(`${me.name} HARDENS! Incoming hits are halved for 2 turns.`);
      return this.time.delayedCall(1300, () => this.afterPlayer());
    }

    // damaging skill
    this.lastCalm = false;
    const hits = sk.fx === 'twice' ? 2 : 1;
    const eff = typeEff(me.cls, SPECIES[this.enemy.id].cls);
    const crit = Math.random() < heroCritChance();
    const critMult = crit ? 2 : 1;
    let total = 0;
    for (let i = 0; i < hits; i++) {
      total += Math.max(1, Math.round(((atkFor(this.active) + this.heroAtkBuff) * (sk.power || 1) + Phaser.Math.Between(0, 2)) * this.charge * eff * heroDmgMult() * critMult));
    }
    const charged = this.charge > 1;
    this.charge = 1;
    this.enemy.hp -= total;
    this.shake(this.enemyCard.portrait);
    this.refreshCard(this.enemyCard);

    let line = `${me.name} uses ${sk.name}! ${total} damage${hits > 1 ? ' (x2 hits)' : ''}${charged ? ' - CHARGED!' : '!'}`;
    if (crit) line += ' ' + HEROES[G.hero].name + ' CRIT!';
    if (eff > 1) line += ' SUPER effective!';
    else if (eff < 1) line += ' ...not very effective.';
    if (sk.fx === 'leech') {
      const healAmt = Math.ceil(total / 2);
      this.active.hp = Math.min((typeof maxHpFor === 'function') ? maxHpFor(this.active) : maxHpFor(this.active.id, this.active.lvl), this.active.hp + healAmt);
      this.refreshCard(this.playerCard);
      line += ` Drained ${healAmt} HP!`;
    }
    if (sk.fx === 'stun' && this.enemy.hp > 0 && Math.random() < 0.35) {
      this.enemyCalm = 1;
      line += ` ${SPECIES[this.enemy.id].name} is stunned!`;
    }
    if (sk.fx === 'weaken' && this.enemy.hp > 0) {
      this.enemyAtkDown = Math.min(4, this.enemyAtkDown + 2);
      line += ` Its attack fell!`;
    }
    this.say(line);
    this.time.delayedCall(1400, () => this.afterPlayer());
  }

  tryKindness() {
    this.busy = true;
    const eSpec = SPECIES[this.enemy.id];
    const pct = this.enemy.hp / ((typeof maxHpFor === 'function') ? maxHpFor(this.enemy) : maxHpFor(this.enemy.id, this.enemy.lvl));
    if (pct > 0.45) {
      this.say(`You offer KINDNESS... but ${eSpec.name} is still too wild! Weaken it first.`);
      return this.time.delayedCall(1500, () => this.afterPlayer());
    }
    const chance = 0.5 + (0.45 - pct) + (eSpec.blur ? 0 : 0.15) + heroCatchBonus();
    if (Math.random() < chance) {
      if (G.team.length >= TEAM_MAX) {
        this.say(`${eSpec.name} wants to join... but your team is full! It waves goodbye.`);
        this.cameras.main.flash(300, 85, 239, 196);
        return this.time.delayedCall(2200, () => this.exitBattle());
      }
      addToTeam(this.enemy);
      const leveled = gainXp(this.active, this.enemy.lvl * 5);
      if (this.enemy.id === 'purple') { G.counters.purpleBeaten = 1; checkQuests(); }
      saveGame();
      this.say(`KINDNESS wins! ${eSpec.name} (Lv${this.enemy.lvl}) joined your team!${leveled ? ` ${SPECIES[this.active.id].name} leveled up!` : ''}`);
      this.cameras.main.flash(400, 85, 239, 196);
      this.tweens.add({
        targets: this.enemyCard.portrait,
        x: this.playerCard.x + 120, y: this.playerCard.y + 98,
        scale: this.enemyCard.portrait.scale * 0.5,
        duration: 900, ease: 'Sine.inOut',
      });
      if (this.uniqueId) G.befriended[this.uniqueId] = true;
      return this.time.delayedCall(2400, () => this.exitBattle());
    }
    this.say(`${eSpec.name} almost trusts you... not quite yet!`);
    this.time.delayedCall(1500, () => this.afterPlayer());
  }

  useItem(id) {
    const item = ITEMS[id];
    let used = false;
    if (item.fx === 'heal' || item.fx === 'fullheal') {
      const max = (typeof maxHpFor === 'function') ? maxHpFor(this.active) : maxHpFor(this.active.id, this.active.lvl);
      if (this.active.hp >= max) {
        this.say(`${SPECIES[this.active.id].name} is already at full HP!`);
      } else {
        const amt = item.fx === 'fullheal' ? max : item.amount;
        this.active.hp = Math.min(max, this.active.hp + amt);
        this.say(`${item.name}! ${SPECIES[this.active.id].name} recovers.`);
        used = true;
      }
    } else if (item.fx === 'revive') {
      const fainted = G.team.find(c => c.hp <= 0);
      if (!fainted) {
        this.say('No one needs reviving!');
      } else {
        fainted.hp = Math.ceil(((typeof maxHpFor === 'function') ? maxHpFor(fainted) : maxHpFor(fainted.id, fainted.lvl)) / 2);
        this.say(`${item.name}! ${SPECIES[fainted.id].name} is back on its feet!`);
        used = true;
      }
    }
    if (!used) return;
    this.busy = true;
    G.inv[id]--;
    saveGame();
    this.bagMode = false;
    this.refreshCard(this.playerCard);
    this.drawMenu();
    this.time.delayedCall(1300, () => this.enemyTurn());
  }

  // ---------- enemy turn ----------
  afterPlayer() {
    if (this.enemy.hp <= 0) return this.victory();
    this.enemyTurn();
  }

  enemyTurn() {
    const eSpec = SPECIES[this.enemy.id];
    if (this.enemyCalm > 0) {
      this.enemyCalm--;
      this.say(`${eSpec.name} is calm... it does nothing.`);
      return this.time.delayedCall(1300, () => this.yourMove());
    }
    // enemies always pick a damaging move
    const dmgSkills = eSpec.skills.filter(sid => SKILLS[sid].power);
    const sk = SKILLS[dmgSkills[Phaser.Math.Between(0, dmgSkills.length - 1)] || 'strike'];
    let line;
    if (this.dodge > 0) {
      this.dodge--;
      line = `Wild ${eSpec.name} uses ${sk.name}... but ${SPECIES[this.active.id].name} dances away! MISS!`;
      this.say(line);
      return this.time.delayedCall(1300, () => this.yourMove());
    }
    const hits = sk.fx === 'twice' ? 2 : 1;
    const eff = typeEff(eSpec.cls, SPECIES[this.active.id].cls);
    let total = 0;
    const atk = Math.max(1, atkFor(this.enemy) - this.enemyAtkDown);
    for (let i = 0; i < hits; i++) {
      total += Math.max(1, Math.round((atk * (sk.power || 1) + Phaser.Math.Between(0, 2)) * eff));
    }
    if (this.guard > 0) { total = Math.ceil(total / 2); this.guard--; }
    total = Math.max(1, total - heroDefShield() - (this.active.bonusDef || 0));
    this.active.hp = Math.max(0, this.active.hp - total);
    this.shake(this.playerCard.portrait);
    this.refreshCard(this.playerCard);
    line = `Wild ${eSpec.name} uses ${sk.name}! ${total} damage!`;
    if (eff > 1) line += ' It hurts a lot!';
    else if (eff < 1) line += ' Barely a scratch.';
    if (this.guard > 0) line += ' (hardened)';
    this.say(line);

    this.time.delayedCall(1300, () => {
      saveGame();
      if (this.active.hp <= 0) {
        this.say(`${SPECIES[this.active.id].name} is too tired to fight...`);
        this.playerCard.portrait.setAlpha(0.25);
        this.time.delayedCall(1400, () => this.swapOrLose());
      } else {
        this.yourMove();
      }
    });
  }

  yourMove() {
    this.busy = false;
    this.say('Your move!');
  }

  swapOrLose() {
    const next = firstAlive();
    if (next) {
      this.active = next;
      this.charge = 1;
      this.guard = 0;
      this.playerCard.root.forEach(o => o.destroy());
      this.playerCard = this.makeCard(15, 220, this.active, true);
      this.drawMenu();
      this.say(`Go, ${SPECIES[next.id].name}!`);
      this.time.delayedCall(1200, () => this.yourMove());
    } else {
      this.say('Your whole team needs rest... you hurry back to the church.');
      this.time.delayedCall(2000, () => {
        healTeam();
        this.scene.start('Church', { fromForest: true, healed: true });
      });
    }
  }

  // ---------- outcomes ----------
  victory() {
    const eSpec = SPECIES[this.enemy.id];
    let xp = Math.round(this.enemy.lvl * 9 * (eSpec.boss ? 1.5 : 1) * heroXpMult());
    const leveled = gainXp(this.active, xp);
    this.tweens.add({ targets: this.enemyCard.portrait, alpha: 0, duration: 700 });
    if (this.uniqueId) G.defeatedThisVisit[this.uniqueId] = true;

    let line = `${eSpec.name} scattered into mist... +${xp} XP!`;
    if (leveled) line += ` ${SPECIES[this.active.id].name} grew to Lv${this.active.lvl}!`;
    const roll = Math.random();
    if (eSpec.boss) { addItem('honey', 1); line += ' It dropped BLOSSOM HONEY!'; }
    else if (roll < 0.12) { addItem('bigberry', 1); line += ' Found a BIG BERRY!'; }
    else if (roll < 0.5) { addItem('berry', 1); line += ' Found a BERRY!'; }
    // quest hooks
    if (!eSpec.blur) G.counters.commonsBeaten = (G.counters.commonsBeaten || 0) + 1;
    if (this.enemy.id === 'purple') G.counters.purpleBeaten = 1;
    if (this.returnScene === 'Desert' || this.returnScene === 'Crypt') {
      G.counters.desertBeaten = (G.counters.desertBeaten || 0) + 1;
    }
    const banners = checkQuests();
    saveGame();
    this.refreshCard(this.playerCard);
    this.say(line);
    if (banners.length) {
      this.time.delayedCall(2000, () => this.say(banners.join('\n')));
      this.time.delayedCall(4400, () => this.exitBattle());
    } else {
      this.time.delayedCall(2400, () => this.exitBattle());
    }
  }

  exitBattle() {
    const d = Object.assign({ playerX: this.returnX, playerY: this.returnY }, this.returnData || {});
    this.scene.start(this.returnScene, d);
  }

  shake(img) {
    this.tweens.add({ targets: img, x: img.x + 12, duration: 50, yoyo: true, repeat: 3 });
  }
}
