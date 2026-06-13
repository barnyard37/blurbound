// Bag overlay: press I in the overworld.
// UP/DOWN pick an item, LEFT/RIGHT pick a team member, ENTER uses it.

class InventoryScene extends Phaser.Scene {
  constructor() { super('Inventory'); }

  init(data) {
    this.from = (data && data.from) || 'Forest';
  }

  create() {
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.78);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, 700, 520, 0x16213e, 0.97).setStrokeStyle(3, 0xf0c040);
    uiText(this, GAME_W / 2 - 36, 56, 'BAG', 24, '#f0c040');
    uiText(this, GAME_W / 2 - 230, 92, 'UP/DOWN item · LEFT/RIGHT teammate · ENTER use · [ I ] close', 12, '#888888');

    this.itemIdx = 0;
    this.memberIdx = 0;
    this.itemTexts = [];
    this.memberObjs = [];
    this.feedback = uiText(this, GAME_W / 2, 318, '', 13, '#55efc4').setOrigin(0.5);

    this.drawItems();
    this.drawTeam();

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.moveItem(-1));
    kb.on('keydown-DOWN', () => this.moveItem(1));
    kb.on('keydown-LEFT', () => this.moveMember(-1));
    kb.on('keydown-RIGHT', () => this.moveMember(1));
    kb.on('keydown-ENTER', () => this.useSelected());
    kb.on('keydown-SPACE', () => this.useSelected());
    const close = () => {
      this.scene.stop();
      this.scene.resume(this.from);
    };
    kb.on('keydown-I', close);
    kb.on('keydown-ESC', close);
  }

  itemList() {
    const cats = ['HEALING', 'BOOSTS', 'TREATS'];
    return Object.keys(ITEMS)
      .filter(id => (G.inv[id] || 0) > 0)
      .sort((a, b) => cats.indexOf(ITEMS[a].cat) - cats.indexOf(ITEMS[b].cat));
  }

  drawItems() {
    this.itemTexts.forEach(t => t.destroy());
    this.itemTexts = [];
    const list = this.itemList();
    if (!list.length) {
      this.itemTexts.push(uiText(this, 110, 140, 'Your bag is empty. Pick berries from bushes!', 14, '#888888'));
      return;
    }
    if (this.itemIdx >= list.length) this.itemIdx = list.length - 1;
    let y = 124;
    let lastCat = null;
    list.forEach((id, i) => {
      const item = ITEMS[id];
      if (item.cat !== lastCat) {
        lastCat = item.cat;
        this.itemTexts.push(uiText(this, 96, y, '— ' + item.cat + ' —', 11, '#666688'));
        y += 22;
      }
      const sel = i === this.itemIdx;
      this.itemTexts.push(uiText(this, 110, y,
        (sel ? '> ' : '  ') + item.name + '  x' + G.inv[id] + '   ' + item.tip,
        14, sel ? item.color : '#aaaaaa'));
      y += 28;
    });
  }

  drawTeam() {
    this.memberObjs.forEach(o => o.destroy());
    this.memberObjs = [];
    if (this.memberIdx >= G.team.length) this.memberIdx = 0;
    G.team.forEach((c, i) => {
      const x = 110 + i * 100;
      const y = 420;
      const sel = i === this.memberIdx;
      const panel = this.add.rectangle(x, y, 90, 130, sel ? 0x0f3460 : 0x0d1530, 1)
        .setStrokeStyle(sel ? 3 : 1, sel ? 0xf0c040 : 0x33415e);
      this.memberObjs.push(panel);
      const tok = this.add.image(x, y - 30, 'tok-' + c.id).setDisplaySize(48, 48);
      if (c.hp <= 0) tok.setTint(0x444444);
      this.memberObjs.push(tok);
      const s = SPECIES[c.id];
      const fuse = (typeof getFusionDisplay === 'function') ? getFusionDisplay(c) : '';
      this.memberObjs.push(uiText(this, x - 40, y + 2, (s.name + fuse).slice(0, 11), 10, s.color));
      this.memberObjs.push(uiText(this, x - 40, y + 18, 'Lv' + c.lvl + (c.bonusAtk ? ' +' + c.bonusAtk + 'atk' : ''), 10, '#ffffff'));
      const max = (typeof maxHpFor === 'function' && maxHpFor.length !== 2) ? maxHpFor(c) : maxHpFor(c.id, c.lvl);
      const pct = Math.max(0, c.hp / max);
      this.memberObjs.push(this.add.rectangle(x, y + 44, 70, 7, 0x000000));
      this.memberObjs.push(this.add.rectangle(x - 35 + 35 * pct, y + 44, 70 * pct, 7,
        pct > 0.5 ? 0x55efc4 : (pct > 0.2 ? 0xfdcb6e : 0xff7675)));
      this.memberObjs.push(uiText(this, x - 32, y + 52, c.hp + '/' + max, 9, '#cccccc'));
    });
  }

  moveItem(d) {
    const n = this.itemList().length;
    if (!n) return;
    this.itemIdx = (this.itemIdx + d + n) % n;
    this.drawItems();
  }

  moveMember(d) {
    const n = G.team.length;
    if (!n) return;
    this.memberIdx = (this.memberIdx + d + n) % n;
    this.drawTeam();
  }

  useSelected() {
    const list = this.itemList();
    const id = list[this.itemIdx];
    const c = G.team[this.memberIdx];
    if (!id || !c) return;
    const item = ITEMS[id];
    const s = SPECIES[c.id];
    const max = maxHpFor(c.id, c.lvl);
    let msg = null;

    if (item.fx === 'heal' || item.fx === 'fullheal') {
      if (c.hp <= 0) msg = s.name + ' has fainted - use SPIRIT BREAD!';
      else if (c.hp >= max) msg = s.name + ' is already at full HP!';
      else {
        c.hp = Math.min(max, c.hp + (item.fx === 'fullheal' ? max : item.amount));
        G.inv[id]--;
        msg = s.name + ' recovered!';
      }
    } else if (item.fx === 'revive') {
      if (c.hp > 0) msg = s.name + ' is still standing!';
      else {
        c.hp = Math.ceil(max / 2);
        G.inv[id]--;
        msg = s.name + ' is back on its feet!';
      }
    } else if (item.fx === 'charm') {
      c.bonusAtk = (c.bonusAtk || 0) + item.amount;
      G.inv[id]--;
      msg = s.name + ' feels stronger! +' + item.amount + ' attack, forever.';
    } else if (item.fx === 'defcharm') {
      if ((c.bonusDef || 0) >= 3) msg = s.name + ' is as tough as it gets!';
      else {
        c.bonusDef = (c.bonusDef || 0) + item.amount;
        G.inv[id]--;
        msg = s.name + ' toughens up! Takes ' + c.bonusDef + ' less damage, forever.';
      }
    } else if (item.fx === 'xp') {
      const leveled = gainXp(c, item.amount);
      G.inv[id]--;
      msg = s.name + ' munches happily! +' + item.amount + ' XP' + (leveled ? ' - LEVEL UP! Now Lv' + c.lvl : '') + '.';
    }

    saveGame();
    this.feedback.setText(msg || '');
    this.drawItems();
    this.drawTeam();
  }
}
