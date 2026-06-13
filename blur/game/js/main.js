const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_W,
    height: GAME_H,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false },
  },
  scene: [BootScene, TitleScene, ChurchScene, ForestScene, DesertScene, DungeonScene, CryptScene, BattleScene, InventoryScene, HeroScene, TeamScene, QuestScene, FarmScene],
};

const game = new Phaser.Game(config);
game.events.once('ready', () => {
  const canvas = document.querySelector('canvas');
  if (canvas) { canvas.setAttribute('tabindex', '0'); canvas.focus(); }
});
