// Simple dialog box: shows lines one at a time. SPACE / ENTER / click advances.
// Timer-free: a real-time timestamp guard skips the press that opened the
// dialog, so a paused or hitching scene clock can never strand the listener.
function runDialog(scene, lines, onDone) {
  const overlay = scene.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.7)
    .setDepth(90).setScrollFactor(0).setInteractive();
  const box = scene.add.rectangle(GAME_W / 2, GAME_H - 90, GAME_W - 60, 110, 0x16213e, 0.95)
    .setDepth(91).setStrokeStyle(3, 0xf0c040).setScrollFactor(0);
  const textBox = scene.add.text(GAME_W / 2, GAME_H - 100, '', {
    fontSize: '16px', fontFamily: FONT, color: '#ffffff',
    align: 'center', wordWrap: { width: GAME_W - 120 },
  }).setOrigin(0.5).setDepth(92).setScrollFactor(0);
  const advance = scene.add.text(GAME_W / 2, GAME_H - 50, '[ SPACE / CLICK ]', {
    fontSize: '11px', fontFamily: FONT, color: '#888888',
  }).setOrigin(0.5).setDepth(92).setScrollFactor(0);
  scene.tweens.add({ targets: advance, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

  const openedAt = Date.now();
  let idx = 0;
  let done = false;

  const cleanup = () => {
    scene.input.keyboard.off('keydown-SPACE', advanceLine);
    scene.input.keyboard.off('keydown-ENTER', advanceLine);
    overlay.off('pointerdown', advanceLine);
    overlay.destroy(); box.destroy(); textBox.destroy(); advance.destroy();
  };

  const advanceLine = () => {
    // ignore the same press that opened the dialog (real-time, not scene clock)
    if (Date.now() - openedAt < 200) return;
    if (done) return;
    if (idx < lines.length) {
      textBox.setText(lines[idx].text).setColor(lines[idx].color || '#ffffff');
      idx++;
    } else {
      done = true;
      cleanup();
      if (onDone) onDone();
    }
  };

  // show the first line right away
  textBox.setText(lines[0].text).setColor(lines[0].color || '#ffffff');
  idx = 1;

  scene.input.keyboard.on('keydown-SPACE', advanceLine);
  scene.input.keyboard.on('keydown-ENTER', advanceLine);
  overlay.on('pointerdown', advanceLine);
}
