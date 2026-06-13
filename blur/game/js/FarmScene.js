// Tiller's Training Farm overlay.
// Drop off blurs to free party slots, pay berries (and joycandy) for slow deliberate improvements.
// Rare catalysts (starseed, heartroot) enable big permanent boosts and rarity ascension toward legendary/epic.

class FarmScene extends Phaser.Scene {
  constructor() { super('Farm'); }

  init(data) {
    this.from = (data && data.from) || 'Forest';
  }

  create() {
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.82);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, 740, 540, 0x16213e, 0.98).setStrokeStyle(4, 0x7ec8a3);

    uiText(this, GAME_W / 2, 38, "TILLER'S TRAINING FARM", 22, '#7ec8a3').setOrigin(0.5);
    uiText(this, GAME_W / 2, 62, 'UP/DOWN: Select in active list   LEFT/RIGHT: Switch between YOUR TEAM ↔ BOARDED   ENTER/1-8: Act   F/ESC: Close', 10, '#888888').setOrigin(0.5);

    G.farmBoarded = G.farmBoarded || [];

    // Ascension progress on re-open (simulates time passing while you explore/battle)
    this.completedAscensions = [];
    (G.farmBoarded || []).forEach(c => {
      if (c.ascending) {
        c.ascensionTicks = (c.ascensionTicks || 0) + 1;
        if (c.ascensionTicks >= 2) {  // must leave and return to the farm at least once
          // complete the ascension now (apply the big changes)
          const s = SPECIES[c.id];
          c.bonusAtk = (c.bonusAtk || 0) + 3;
          c.bonusDef = (c.bonusDef || 0) + 2;
          const oldR = c.rarity || s.rarity;
          const order = ['common', 'uncommon', 'rare', 'legendary', 'epic'];
          const idx = order.indexOf(oldR);
          if (idx >= 0 && idx < order.length - 1) {
            const invested = (c.lvl >= 8) || (c.farmUses || 0) >= 2 || s.blur;
            if (invested) {
              c.rarity = order[idx + 1];
            }
          }
          c.hp = (typeof maxHpFor === 'function') ? maxHpFor(c) : c.hp;
          this.completedAscensions.push({ id: c.id, name: s.name, newR: c.rarity });
          delete c.ascending;
          delete c.ascensionTicks;
          c.justAscended = true;
        }
      }
    });

    this.teamIdx = 0;
    this.boardedIdx = 0;
    // Prefer boarded list if there are creatures waiting for you (fixes "couldn't shift over")
    this.mode = (G.farmBoarded && G.farmBoarded.length > 0) ? 'boarded' : 'team';

    let initialFeedback = '';
    if (this.completedAscensions && this.completedAscensions.length > 0) {
      const names = this.completedAscensions.map(x => x.name + (x.newR ? ' now ' + x.newR : '')).join(' & ');
      initialFeedback = 'Ascension finished while you were away: ' + names + '! Check the right list.';
    }
    this.feedback = uiText(this, GAME_W / 2, GAME_H - 48, initialFeedback, 13, '#55efc4').setOrigin(0.5);

    // Clear temporary "justAscended" markers after player has a chance to see them in the UI
    (G.farmBoarded || []).forEach(cc => { if (cc.justAscended) cc.justAscended = false; });
    (G.team || []).forEach(cc => { if (cc.justAscended) cc.justAscended = false; });

    this.objs = [];

    this.drawAll();

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.move(-1));
    kb.on('keydown-DOWN', () => this.move(1));
    kb.on('keydown-LEFT', () => this.switchMode(-1));
    kb.on('keydown-RIGHT', () => this.switchMode(1));
    kb.on('keydown-ENTER', () => this.act());
    kb.on('keydown-SPACE', () => this.act());

    // Direct action keys (easy to remember)
    kb.on('keydown-ONE', () => this.doAction(1));
    kb.on('keydown-TWO', () => this.doAction(2));
    kb.on('keydown-THREE', () => this.doAction(3));
    kb.on('keydown-FOUR', () => this.doAction(4));
    kb.on('keydown-FIVE', () => this.doAction(5));
    kb.on('keydown-SIX', () => this.doAction(6));

    const close = () => {
      // If team composition changed, restart the underlying scene so follower updates immediately
      const caller = this.scene.get(this.from);
      if (caller && caller.player) {
        const data = { playerX: caller.player.x, playerY: caller.player.y };
        this.scene.stop();
        caller.scene.stop();
        caller.scene.start(this.from, data);
      } else {
        this.scene.stop();
        this.scene.resume(this.from);
      }
    };
    kb.on('keydown-F', close);
    kb.on('keydown-ESC', close);
    kb.on('keydown-I', close); // allow usual bag close habit
  }

  getActiveList() {
    return this.mode === 'team' ? G.team : G.farmBoarded;
  }

  getActiveIdx() {
    return this.mode === 'team' ? this.teamIdx : this.boardedIdx;
  }

  setActiveIdx(v) {
    if (this.mode === 'team') this.teamIdx = v;
    else this.boardedIdx = v;
  }

  switchMode(d) {
    // Always try to flip focus between the two lists. This fixes the "couldn't shift over to the blurs I dropped off" problem.
    const hadTeam = G.team.length > 0;
    const hadBoard = (G.farmBoarded || []).length > 0;

    if (this.mode === 'team' && hadBoard) {
      this.mode = 'boarded';
    } else if (this.mode === 'boarded' && hadTeam) {
      this.mode = 'team';
    } else if (!hadTeam && hadBoard) {
      this.mode = 'boarded';
    } else if (hadTeam && !hadBoard) {
      this.mode = 'team';
    }
    this.drawAll();
  }

  move(d) {
    const list = this.getActiveList();
    if (!list.length) return;
    let i = this.getActiveIdx();
    i = (i + d + list.length) % list.length;
    this.setActiveIdx(i);
    this.drawAll();
  }

  drawAll() {
    this.objs.forEach(o => { if (o && o.destroy) o.destroy(); });
    this.objs = [];

    const teamActive = this.mode === 'team';
    const boardedActive = this.mode === 'boarded';

    // Clear column headers — makes it obvious which list is active
    const teamHeader = teamActive ? '► YOUR TEAM (active — use UP/DOWN)' : '  YOUR TEAM';
    const boardedHeader = boardedActive ? '► BOARDED AT FARM (active — use UP/DOWN)' : '  BOARDED AT FARM';
    this.objs.push(uiText(this, 130, 92, teamHeader, 12, teamActive ? '#f0c040' : '#666666'));
    this.objs.push(uiText(this, 530, 92, boardedHeader, 12, boardedActive ? '#7ec8a3' : '#666666'));

    // LEFT column — always visible
    if (!G.team.length) {
      this.objs.push(uiText(this, 130, 118, '(empty)', 11, '#555555'));
    } else {
      G.team.forEach((c, i) => {
        const sel = teamActive && i === this.teamIdx;
        const y = 115 + i * 48;
        const bg = sel ? 0x0f3460 : (teamActive ? 0x0d1530 : 0x080f1f);
        const stroke = sel ? 0x7ec8a3 : (teamActive ? 0x33415e : 0x1f2738);
        const panel = this.add.rectangle(130, y, 200, 42, bg, 1).setStrokeStyle(sel ? 3 : 1, stroke);
        this.objs.push(panel);

        const tok = this.add.image(92, y, 'tok-' + c.id).setDisplaySize(30, 30);
        if (c.hp <= 0) tok.setTint(0x444444);
        this.objs.push(tok);

        const s = SPECIES[c.id];
        const fuse = (typeof getFusionDisplay === 'function') ? getFusionDisplay(c) : '';
        this.objs.push(uiText(this, 118, y - 8, s.name + fuse, 10, s.color));

        const r = getEffectiveRarity(c);
        let info = `Lv${c.lvl} ${ (RARITY_LABEL[r]||r) }`;
        if (c.ascending) info = 'ASCENDING...';
        else if (c.justAscended) info = 'ASCENDED!';
        this.objs.push(uiText(this, 118, y + 6, info, 9, c.ascending ? '#c77dff' : '#aaaaaa'));
      });
    }

    // RIGHT column — always visible. This is the boarded list the user couldn't reach easily.
    if (!G.farmBoarded.length) {
      this.objs.push(uiText(this, 530, 118, '(no creatures boarded — board some from the left list)', 11, '#555555'));
    } else {
      G.farmBoarded.forEach((c, i) => {
        const sel = boardedActive && i === this.boardedIdx;
        const y = 115 + i * 48;
        const bg = sel ? 0x0f3460 : (boardedActive ? 0x0d1530 : 0x080f1f);
        const stroke = sel ? 0x7ec8a3 : (boardedActive ? 0x33415e : 0x1f2738);
        const panel = this.add.rectangle(530, y, 200, 42, bg, 1).setStrokeStyle(sel ? 3 : 1, stroke);
        this.objs.push(panel);

        const tok = this.add.image(492, y, 'tok-' + c.id).setDisplaySize(30, 30);
        if (c.hp <= 0) tok.setTint(0x444444);
        this.objs.push(tok);

        const s = SPECIES[c.id];
        const fuse = (typeof getFusionDisplay === 'function') ? getFusionDisplay(c) : '';
        this.objs.push(uiText(this, 518, y - 8, s.name + fuse, 10, s.color));

        const r = getEffectiveRarity(c);
        let info = `Lv${c.lvl} ${ (RARITY_LABEL[r]||r) }`;
        if (c.ascending) {
          const t = c.ascensionTicks || 0;
          info = `ASCENDING ${t}/2 ... (leave & return)`;
        } else if (c.justAscended) {
          info = 'ASCENDED!';
        }
        this.objs.push(uiText(this, 518, y + 6, info, 9, c.ascending ? '#c77dff' : '#aaaaaa'));
      });
    }

    // CENTER DETAILS + ACTIONS (for the currently active selection)
    const list = this.getActiveList();
    const idx = this.getActiveIdx();
    const c = list[idx];
    if (c) {
      const s = SPECIES[c.id];
      const cx = GAME_W / 2;
      const cy = 310;

      this.objs.push(this.add.rectangle(cx, cy, 280, 160, 0x0a1428, 1).setStrokeStyle(1, 0x556677));
      const tok = this.add.image(cx - 90, cy - 20, 'tok-' + c.id).setDisplaySize(64, 64);
      if (c.hp <= 0) tok.setTint(0x444444);
      this.objs.push(tok);

      const fuseLabel = (typeof getFusionDisplay === 'function') ? getFusionDisplay(c) : '';
      let displayName = s.name + fuseLabel;
      if (c.ascending) displayName += '  [IN ASCENSION]';
      this.objs.push(uiText(this, cx + 10, cy - 55, displayName, 15, s.color).setOrigin(0.5, 0));

      const r = getEffectiveRarity(c);
      this.objs.push(uiText(this, cx + 10, cy - 35, (RARITY_LABEL[r] || r) + '  ·  ' + s.cls, 10, '#cccccc').setOrigin(0.5, 0));

      const max = (typeof maxHpFor === 'function') ? maxHpFor(c) : maxHpFor(c.id, c.lvl);
      this.objs.push(uiText(this, cx + 10, cy - 12, `Lv ${c.lvl}   HP ${c.hp}/${max}`, 11, '#ffffff').setOrigin(0.5, 0));

      let extra = '';
      if (c.bonusAtk) extra += ` +${c.bonusAtk}ATK`;
      if (c.bonusDef) extra += ` +${c.bonusDef}DEF`;
      if (extra) this.objs.push(uiText(this, cx + 10, cy + 6, extra, 10, '#a29bfe').setOrigin(0.5, 0));

      this.objs.push(uiText(this, cx, cy + 28, 'Berries: ' + (G.inv.berry || 0) + '   Joy Candy: ' + (G.inv.joycandy || 0), 10, '#fdcb6e').setOrigin(0.5, 0));

      // Action list — now includes note about ascension being timed
      const ay = cy + 55;
      this.objs.push(uiText(this, cx - 130, ay,     '1 BOARD (move to farm)', 10, '#aaaaaa'));
      this.objs.push(uiText(this, cx - 130, ay + 14, '2 PICKUP (move to team)', 10, '#aaaaaa'));
      this.objs.push(uiText(this, cx + 10, ay,      '3 BASIC (4B)   4 POWER (9B+1J)', 10, '#7ec8a3'));
      this.objs.push(uiText(this, cx + 10, ay + 14, '5 FORTIFY (8B)   7 FUSE', 10, '#ff7675'));
      this.objs.push(uiText(this, cx - 130, ay + 28, '6 START ASCENSION (timed — not instant)', 10, '#c77dff'));
      this.objs.push(uiText(this, cx + 10, ay + 28, '8 CREATE ECHO (for Blurs)', 10, '#c77dff'));
    } else {
      this.objs.push(uiText(this, GAME_W / 2, 300, 'Use LEFT / RIGHT to switch focus between the two lists.', 12, '#888888').setOrigin(0.5));
      this.objs.push(uiText(this, GAME_W / 2, 322, 'Board creatures on the right to train or start ascension on them.', 11, '#666666').setOrigin(0.5));
    }

    // Helpful footer
    this.objs.push(uiText(this, GAME_W / 2, GAME_H - 72, 'Ascension now takes time: pay to START, then leave the farm and come back to see the results (visible in boarded list + later in Team/Inventory/Battle).', 9, '#555555').setOrigin(0.5));
  }

  act() {
    // Default act depends on mode: board or pickup
    const list = this.getActiveList();
    const idx = this.getActiveIdx();
    const c = list[idx];
    if (!c) return;

    if (this.mode === 'team') {
      this.doBoard();
    } else {
      this.doPickup();
    }
  }

  doAction(n) {
    if (n === 1) this.doBoard();
    else if (n === 2) this.doPickup();
    else if (n === 3) this.doTrain('basic');
    else if (n === 4) this.doTrain('power');
    else if (n === 5) this.doTrain('fortify');
    else if (n === 6) this.doAscend();   // now starts a timed process
    else if (n === 7) this.doFuse();
    else if (n === 8) this.doCreateEcho();
  }

  doBoard() {
    const idx = this.teamIdx;
    const ok = boardCreature(idx);
    if (!ok) {
      this.feedback.setText('Cannot board (full farm or no space).');
      return;
    }
    // adjust indices
    if (this.teamIdx >= G.team.length) this.teamIdx = Math.max(0, G.team.length - 1);
    this.mode = 'boarded';
    this.boardedIdx = Math.max(0, (G.farmBoarded || []).length - 1);
    this.feedback.setText('Boarded for training.');
    this.drawAll();
  }

  doPickup() {
    const idx = this.boardedIdx;
    const ok = pickupCreature(idx);
    if (!ok) {
      this.feedback.setText('Cannot pickup (team full or already max size).');
      return;
    }
    if (this.boardedIdx >= (G.farmBoarded || []).length) this.boardedIdx = Math.max(0, (G.farmBoarded || []).length - 1);
    this.mode = 'team';
    this.teamIdx = Math.max(0, G.team.length - 1);
    this.feedback.setText('Picked up from the farm.');
    this.drawAll();
  }

  doTrain(program) {
    const list = this.getActiveList();
    const c = list[this.getActiveIdx()];
    if (!c) return;
    const msg = farmTrain(c, program);
    this.feedback.setText(msg);
    this.drawAll();
  }

  doAscend() {
    // New timed ascension: pay now, creature must stay boarded, results appear when you return to the farm later.
    const list = this.getActiveList();
    let c = list[this.getActiveIdx()];
    if (!c) return;

    // Must be boarded to start a long ascension process
    if (!G.farmBoarded.includes(c)) {
      // auto-board it if possible
      const teamIdx = G.team.indexOf(c);
      if (teamIdx !== -1 && G.farmBoarded.length < 4) {
        G.team.splice(teamIdx, 1);
        G.farmBoarded.push(c);
        this.mode = 'boarded';
        this.boardedIdx = G.farmBoarded.length - 1;
        c = G.farmBoarded[this.boardedIdx];
      } else {
        this.feedback.setText('Ascension requires the creature to be boarded at the farm (max 4).');
        this.drawAll();
        return;
      }
    }

    if (c.ascending) {
      this.feedback.setText('This creature is already undergoing ascension. Come back later!');
      this.drawAll();
      return;
    }

    // Check catalyst + berries (same costs as before)
    let cat = null;
    if ((G.inv.starseed || 0) > 0) cat = 'starseed';
    else if ((G.inv.heartroot || 0) > 0) cat = 'heartroot';
    if (!cat) {
      this.feedback.setText('You need a Star Seed or Heart Root to begin ascension.');
      return;
    }
    if ((G.inv.berry || 0) < (FARM_COST.ascend || 25)) {
      this.feedback.setText('Ascension start costs ' + (FARM_COST.ascend || 25) + ' berries.');
      return;
    }

    // Pay and start the timer
    G.inv[cat]--;
    G.inv.berry -= (FARM_COST.ascend || 25);
    c.ascending = true;
    c.ascensionTicks = 0;
    c.farmUses = (c.farmUses || 0) + 1;

    this.feedback.setText('Ascension started for ' + SPECIES[c.id].name + '. Leave the farm, explore or battle, then return to witness the change.');
    this.drawAll();
  }

  doFuse() {
    const list = this.getActiveList();
    const c = list[this.getActiveIdx()];
    if (!c) return;

    const speciesId = c.id;
    const fusable = (typeof getFusableSpecies === 'function') ? getFusableSpecies() : [];
    if (!fusable.includes(speciesId)) {
      this.feedback.setText('You need at least two copies of this Blur to fuse.');
      return;
    }

    // Consume as many duplicates as possible in one fusion (supports "two or more")
    const result = (typeof performFusion === 'function') ? performFusion(speciesId, 999) : { success: false, msg: 'Fusion system not ready.' };
    this.feedback.setText(result.msg || '');

    // Re-select something sensible after the lists changed
    if (result.success) {
      if (this.mode === 'team' && this.teamIdx >= G.team.length) this.teamIdx = Math.max(0, G.team.length - 1);
      if (this.mode === 'boarded' && this.boardedIdx >= (G.farmBoarded || []).length) this.boardedIdx = Math.max(0, (G.farmBoarded || []).length - 1);
    }
    this.drawAll();
  }

  doCreateEcho() {
    const list = this.getActiveList();
    const c = list[this.getActiveIdx()];
    if (!c) return;

    const s = SPECIES[c.id];
    if (!s || !s.blur) {
      this.feedback.setText('Echoes are mainly for true Blurs (the rare drawn ones).');
      return;
    }

    const result = (typeof createFarmEcho === 'function') ? createFarmEcho(c.id) : { success: false, msg: 'Echo system not ready.' };
    this.feedback.setText(result.msg || '');

    if (result.success) {
      // Switch to boarded view so the new echo is visible
      this.mode = 'boarded';
      this.boardedIdx = Math.max(0, (G.farmBoarded || []).length - 1);
    }
    this.drawAll();
  }
}
