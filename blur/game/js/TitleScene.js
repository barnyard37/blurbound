// Start screen: pick a save slot (3 of them), erase a slot,
// or open the Character Guide webpage.

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    migrateOldSave();
    this.confirmErase = null; // slot number awaiting "you sure?" click

    const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'forest');
    bg.setDisplaySize(GAME_W, GAME_H);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x1a0a2e, 0.65);

    const title = this.add.text(GAME_W / 2, 95, 'BLURBOUND', {
      fontSize: '64px', fontFamily: FONT, fontStyle: 'bold', color: '#f0c040',
      stroke: '#000000', strokeThickness: 8,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: 88, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.add.text(GAME_W / 2, 148, 'CATCH · BATTLE · EXPLORE', {
      fontSize: '16px', fontFamily: FONT, color: '#ffffff',
      stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5);

    // Link to the Character Guide webpage
    const guideBg = this.add.rectangle(GAME_W / 2, 200, 420, 40, 0x16213e, 0.9)
      .setStrokeStyle(2, 0xc77dff).setInteractive({ useHandCursor: true });
    const guideTxt = this.add.text(GAME_W / 2, 200, '✦ MEET THE CHARACTERS [C] ✦', {
      fontSize: '16px', fontFamily: FONT, color: '#c77dff',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5);
    const openGuide = () => window.open('characters.html', '_blank');
    guideBg.on('pointerover', () => { guideBg.setFillStyle(0x2a2a5e, 0.95); guideTxt.setColor('#e3c4ff'); });
    guideBg.on('pointerout', () => { guideBg.setFillStyle(0x16213e, 0.9); guideTxt.setColor('#c77dff'); });
    guideBg.on('pointerdown', openGuide);
    this.input.keyboard.on('keydown-C', openGuide);

    // Save slots
    this.add.text(GAME_W / 2, 252, '— CHOOSE YOUR ADVENTURE —', {
      fontSize: '13px', fontFamily: FONT, color: '#aaaaaa',
    }).setOrigin(0.5);
    for (let s = 1; s <= SLOT_COUNT; s++) this.makeSlot(s, 250 + s * 64);

    this.add.text(GAME_W / 2, GAME_H - 48, 'CLICK A SLOT  or press 1 / 2 / 3', {
      fontSize: '13px', fontFamily: FONT, color: '#55efc4',
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5);
    this.add.text(GAME_W / 2, GAME_H - 24, 'A game by Graham', {
      fontSize: '12px', fontFamily: FONT, color: '#888888',
    }).setOrigin(0.5);

    // Kichu peeks in from the corner
    this.add.image(GAME_W - 80, GAME_H - 90, 'tok-kichu').setDisplaySize(110, 110);

    const keys = this.input.keyboard.addKeys('ONE,TWO,THREE');
    keys.ONE.on('down', () => this.choose(1));
    keys.TWO.on('down', () => this.choose(2));
    keys.THREE.on('down', () => this.choose(3));
  }

  makeSlot(slot, y) {
    const info = slotInfo(slot);
    const panel = this.add.rectangle(GAME_W / 2 - 20, y, 480, 54, 0x16213e, 0.92)
      .setStrokeStyle(2, info ? 0xf0c040 : 0x0f3460)
      .setInteractive({ useHandCursor: true });

    let label, color;
    if (info) {
      const n = info.team.length;
      label = `SLOT ${slot}  ·  CONTINUE  ·  ${n} CREATURE${n === 1 ? '' : 'S'}`;
      color = '#f0c040';
    } else {
      label = `SLOT ${slot}  ·  START NEW`;
      color = '#55efc4';
    }
    this.add.text(165, info ? y - 9 : y, label, {
      fontSize: '15px', fontFamily: FONT, color: color,
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0, 0.5);
    if (info && info.savedAt) {
      this.add.text(165, y + 13, 'saved ' + new Date(info.savedAt).toLocaleDateString(), {
        fontSize: '11px', fontFamily: FONT, color: '#999999',
      }).setOrigin(0, 0.5);
    }

    // Little team portraits on the right side of the panel
    if (info) {
      info.team.slice(0, 3).forEach((m, i) => {
        const id = m.id || m;
        if (this.textures.exists('tok-' + id)) {
          this.add.image(508 + i * 36, y, 'tok-' + id).setDisplaySize(30, 30);
        }
      });
      if (info.team.length > 3) {
        this.add.text(599, y, '+' + (info.team.length - 3), {
          fontSize: '13px', fontFamily: FONT, color: '#aaaaaa',
        }).setOrigin(0, 0.5);
      }
    }

    panel.on('pointerover', () => panel.setFillStyle(0x2a2a5e, 0.95));
    panel.on('pointerout', () => panel.setFillStyle(0x16213e, 0.92));
    panel.on('pointerdown', () => this.choose(slot));

    // Erase button for filled slots
    if (info) {
      const erase = this.add.text(GAME_W / 2 + 254, y, '✕', {
        fontSize: '20px', fontFamily: FONT, color: '#ff7675',
        stroke: '#000000', strokeThickness: 3,
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      erase.on('pointerover', () => erase.setScale(1.3));
      erase.on('pointerout', () => erase.setScale(1));
      erase.on('pointerdown', () => {
        if (this.confirmErase === slot) {
          clearSlot(slot);
          this.scene.restart();
        } else {
          this.confirmErase = slot;
          erase.setText('erase? ✕').setColor('#ff4444');
        }
      });
    }
  }

  choose(slot) {
    if (slotInfo(slot)) loadSlot(slot);
    else newGame(slot);
    this.scene.start('Church');
  }
}
