// Overlay menus: HEROES (H), TEAM (T), QUESTS (Q).
// Each launches over a paused overworld scene and resumes it on close.

class OverlayBase extends Phaser.Scene {
  init(data) { this.from = (data && data.from) || 'Forest'; }

  frame(title, hint) {
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.78);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, 720, 530, 0x16213e, 0.97).setStrokeStyle(3, 0xf0c040);
    uiText(this, GAME_W / 2, 52, title, 22, '#f0c040').setOrigin(0.5, 0);
    uiText(this, GAME_W / 2, 84, hint, 11, '#888888').setOrigin(0.5, 0);
  }

  closeKeys(letter) {
    const close = () => { this.scene.stop(); this.scene.resume(this.from); };
    this.input.keyboard.on('keydown-' + letter, close);
    this.input.keyboard.on('keydown-ESC', close);
    return close;
  }

  // restart the underlying scene so hero/leader changes show immediately
  closeAndRefresh() {
    const caller = this.scene.get(this.from);
    const data = {};
    if (caller.player) { data.playerX = caller.player.x; data.playerY = caller.player.y; }
    this.scene.stop();
    caller.scene.stop();
    caller.scene.start(this.from, data);
  }
}

// ============================================================
class HeroScene extends OverlayBase {
  constructor() { super('Heroes'); }

  create() {
    this.frame('HEROES', 'LEFT/RIGHT pick · ENTER play as them · [ H ] close');
    this.idx = Math.max(0, Object.keys(HEROES).indexOf(G.hero));
    this.cards = [];
    this.feedback = uiText(this, GAME_W / 2, GAME_H - 70, '', 13, '#55efc4').setOrigin(0.5);
    this.draw();
    this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard.on('keydown-ENTER', () => this.pick());
    this.input.keyboard.on('keydown-SPACE', () => this.pick());
    this.closeKeys('H');
  }

  move(d) {
    const n = Object.keys(HEROES).length;
    this.idx = (this.idx + d + n) % n;
    this.draw();
  }

  draw() {
    this.cards.forEach(o => o.destroy());
    this.cards = [];
    const ids = Object.keys(HEROES);
    ids.forEach((id, i) => {
      const h = HEROES[id];
      const x = 116 + i * 142;
      const y = 270;
      const sel = i === this.idx;
      const unlocked = G.heroes.includes(id);
      const panel = this.add.rectangle(x, y, 128, 240, sel ? 0x0f3460 : 0x0d1530, 1)
        .setStrokeStyle(sel ? 3 : 1, sel ? 0xf0c040 : 0x33415e);
      this.cards.push(panel);
      const tok = this.add.image(x, y - 70, 'tok-hero-' + id).setDisplaySize(72, 72);
      this.cards.push(tok);
      this.cards.push(uiText(this, x, y - 22, h.name, h.name.length > 8 ? 10 : 13, h.color).setOrigin(0.5));
      // stat bars
      const stats = [['SPD', h.spd, 0x55efc4], ['ATK', h.atk, 0xff7675], ['DEF', h.def, 0x74b9ff]];
      stats.forEach(([label, val, col], si) => {
        const sy = y + 2 + si * 22;
        this.cards.push(uiText(this, x - 56, sy - 7, label, 9, '#aaaaaa'));
        this.cards.push(this.add.rectangle(x + 8, sy, 88, 7, 0x000000));
        this.cards.push(this.add.rectangle(x - 36 + 44 * (val / 100), sy, 88 * (val / 100), 7, col));
      });
      const a = ASSISTS[h.assist];
      this.cards.push(uiText(this, x, y + 74, a.name, 10, a.color).setOrigin(0.5));
      this.cards.push(this.add.text(x, y + 90, a.tip, {
        fontSize: '8px', fontFamily: FONT, color: '#999999',
        align: 'center', wordWrap: { width: 116 },
      }).setOrigin(0.5, 0));
      if (!unlocked) {
        this.cards.push(this.add.rectangle(x, y, 128, 240, 0x000000, 0.72));
        this.cards.push(uiText(this, x, y - 10, 'LOCKED', 13, '#ff7675').setOrigin(0.5));
        const q = Object.values(QUESTS).find(qq => qq.reward.hero === id);
        if (q) {
          this.cards.push(this.add.text(x, y + 10, 'quest:\n' + q.name, {
            fontSize: '9px', fontFamily: FONT, color: '#aaaaaa', align: 'center',
          }).setOrigin(0.5, 0));
        }
      }
      if (G.hero === id) {
        this.cards.push(uiText(this, x, y - 112, '* PLAYING *', 9, '#f0c040').setOrigin(0.5));
      }
    });
  }

  pick() {
    const id = Object.keys(HEROES)[this.idx];
    if (!G.heroes.includes(id)) {
      this.feedback.setText('Locked! Complete their quest first.');
      return;
    }
    G.hero = id;
    saveGame();
    this.closeAndRefresh();
  }
}

// ============================================================
class TeamScene extends OverlayBase {
  constructor() { super('Team'); }

  create() {
    this.frame('YOUR TEAM', 'LEFT/RIGHT pick · ENTER make leader (walks with you, fights first) · [ T ] close');
    this.idx = 0;
    this.objs = [];
    this.draw();
    this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard.on('keydown-ENTER', () => this.lead());
    this.input.keyboard.on('keydown-SPACE', () => this.lead());
    this.closeKeys('T');
  }

  move(d) {
    const n = G.team.length;
    if (!n) return;
    this.idx = (this.idx + d + n) % n;
    this.draw();
  }

  draw() {
    this.objs.forEach(o => o.destroy());
    this.objs = [];
    if (!G.team.length) {
      this.objs.push(uiText(this, GAME_W / 2, 260, 'No creatures yet...', 14, '#888888').setOrigin(0.5));
      return;
    }
    G.team.forEach((c, i) => {
      const s = SPECIES[c.id];
      const x = 110 + i * 100;
      const y = 250;
      const sel = i === this.idx;
      const r = (typeof getEffectiveRarity === 'function') ? getEffectiveRarity(c) : s.rarity;
      this.objs.push(this.add.rectangle(x, y, 92, 200, sel ? 0x0f3460 : 0x0d1530, 1)
        .setStrokeStyle(sel ? 3 : 1, sel ? 0xf0c040 : RARITY_COLOR[r]));
      if (i === 0) this.objs.push(uiText(this, x, y - 116, '* LEADER *', 9, '#f0c040').setOrigin(0.5));
      const tok = this.add.image(x, y - 64, 'tok-' + c.id).setDisplaySize(56, 56);
      if (c.hp <= 0) tok.setTint(0x444444);
      this.objs.push(tok);
      const fuse = (typeof getFusionDisplay === 'function') ? getFusionDisplay(c) : '';
      this.objs.push(uiText(this, x, y - 28, (s.name + fuse).slice(0, 12), 10, s.color).setOrigin(0.5));
      this.objs.push(uiText(this, x, y - 12, 'Lv' + c.lvl + ' · ' + s.cls, 9, '#cfe3ff').setOrigin(0.5));
      const max = (typeof maxHpFor === 'function') ? maxHpFor(c) : maxHpFor(c.id, c.lvl);
      const pct = Math.max(0, c.hp / max);
      this.objs.push(this.add.rectangle(x, y + 6, 72, 7, 0x000000));
      this.objs.push(this.add.rectangle(x - 36 + 36 * pct, y + 6, 72 * pct, 7,
        pct > 0.5 ? 0x55efc4 : (pct > 0.2 ? 0xfdcb6e : 0xff7675)));
      this.objs.push(uiText(this, x, y + 18, c.hp + '/' + max, 8, '#cccccc').setOrigin(0.5));
      // strengths & weaknesses from the type chart
      const strong = (TYPE_BEATS[s.cls] || []).join(',') || '-';
      const weak = weakAgainst(s.cls).join(',') || '-';
      this.objs.push(this.add.text(x, y + 34, 'strong vs\n' + strong, {
        fontSize: '8px', fontFamily: FONT, color: '#55efc4', align: 'center',
      }).setOrigin(0.5, 0));
      this.objs.push(this.add.text(x, y + 62, 'weak vs\n' + weak, {
        fontSize: '8px', fontFamily: FONT, color: '#ff7675', align: 'center',
      }).setOrigin(0.5, 0));
      // skills
      this.objs.push(this.add.text(x, y + 88, s.skills.map(k => SKILLS[k].name).join('\n'), {
        fontSize: '8px', fontFamily: FONT, color: '#aaaaaa', align: 'center',
      }).setOrigin(0.5, 0));
    });
  }

  lead() {
    if (this.idx === 0 || !G.team.length) return;
    const [c] = G.team.splice(this.idx, 1);
    G.team.unshift(c);
    this.idx = 0;
    saveGame();
    this.closeAndRefresh();
  }
}

// ============================================================
class QuestScene extends OverlayBase {
  constructor() { super('Quests'); }

  create() {
    this.frame('QUESTS', '[ Q ] close');
    let y = 130;
    let any = false;
    Object.keys(QUESTS).forEach(id => {
      const q = QUESTS[id];
      const st = G.quests[id];
      if (!st || !st.accepted) return;
      any = true;
      const done = st.done;
      uiText(this, 90, y, (done ? '[DONE] ' : '> ') + q.name, 15, done ? '#55efc4' : '#f0c040');
      uiText(this, 110, y + 22, q.desc, 11, '#cccccc');
      uiText(this, 110, y + 40, 'from ' + q.giver + '  ·  reward: ' + q.rewardText, 10, '#888888');
      if (!done) {
        const p = questProgress(id);
        this.add.rectangle(560, y + 10, 160, 10, 0x000000);
        this.add.rectangle(480 + 80 * (p / q.need), y + 10, 160 * (p / q.need), 10, 0xf0c040);
        uiText(this, 640, y + 2, p + '/' + q.need, 11, '#ffffff');
      }
      y += 78;
    });
    if (!any) {
      uiText(this, GAME_W / 2, 240, 'No quests yet...', 15, '#888888').setOrigin(0.5);
      uiText(this, GAME_W / 2, 270, 'Talk to the villagers out west, and to Sister Lily in the church.', 12, '#aaaaaa').setOrigin(0.5);
    }
    this.closeKeys('Q');
  }
}
