// The opening room: meet Kichu at the altar, then head out the door to the forest.

const CHURCH_OBSTACLES = [
  { x: 75,  y: 270, w: 160, h: 55 },  // left pews
  { x: 75,  y: 400, w: 160, h: 55 },
  { x: 565, y: 270, w: 160, h: 55 },  // right pews
  { x: 565, y: 400, w: 160, h: 55 },
  { x: 265, y: 130, w: 270, h: 100 }, // altar
  { x: 0,   y: 0,   w: 70,  h: GAME_H },   // walls
  { x: 730, y: 0,   w: 70,  h: GAME_H },
  { x: 0,   y: 0,   w: GAME_W, h: 60 },
  { x: 0,   y: 570, w: 310, h: 30 },  // bottom wall, door gap in middle
  { x: 490, y: 570, w: 310, h: 30 },
];

class ChurchScene extends Phaser.Scene {
  constructor() { super('Church'); }

  create() {
    const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'church');
    bg.setDisplaySize(GAME_W, GAME_H);

    // Light falling from the stained glass window onto the altar
    const beam = this.add.graphics().setDepth(3);
    beam.fillStyle(0xfff3b0, 0.20);
    beam.beginPath();
    beam.moveTo(355, 55); beam.lineTo(445, 55);
    beam.lineTo(530, 330); beam.lineTo(270, 330);
    beam.closePath(); beam.fillPath();
    this.tweens.add({ targets: beam, alpha: 0.55, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // Dust motes drifting in the light
    for (let i = 0; i < 10; i++) {
      const m = this.add.rectangle(
        Phaser.Math.Between(310, 490), Phaser.Math.Between(90, 320),
        3, 3, 0xfff8d8).setDepth(3).setAlpha(Phaser.Math.FloatBetween(0.15, 0.4));
      this.tweens.add({
        targets: m,
        y: m.y - Phaser.Math.Between(30, 70),
        x: m.x + Phaser.Math.Between(-20, 20),
        alpha: 0,
        duration: Phaser.Math.Between(4000, 8000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 3000),
      });
    }

    this.walls = this.physics.add.staticGroup();
    CHURCH_OBSTACLES.forEach(o => {
      const r = this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h, 0xff0000, 0);
      this.physics.add.existing(r, true);
      this.walls.add(r);
    });

    // Your hero
    const hero = HEROES[G.hero];
    this.player = spawnWalker(this, GAME_W / 2, 500, 'spr-' + G.hero, 52);
    this.player.setDepth(2).setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.walls);
    this.playerShadow = this.add.ellipse(GAME_W / 2, 524, 30, 9, 0x000000, 0.3).setDepth(1);
    this.playerTag = makeNameTag(this, hero.name, hero.color);

    uiText(this, 12, 10, 'THE CHURCH', 14, '#f0c040');
    drawTeamUI(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.inDialog = false;
    addOverlayKeys(this, 'Church');

    // Sister Lily (quest giver) appears once Kichu is met
    if (G.metKichu) {
      makeVillagerSprite(this, 'npc-lily', '#c8b8e8');
      this.lily = this.add.image(190, 330, 'npc-lily').setDepth(2);
      this.lily.setScale(44 / this.lily.height);
      makeNameTag(this, 'SISTER LILY', '#c8b8e8').setPosition(190, 302);
      this.tweens.add({ targets: this.lily, y: 327, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    // Kichu at the altar (until met)
    if (!G.metKichu) {
      this.kichuSprite = this.add.image(GAME_W / 2, 260, 'spr-kichu').setDepth(2);
      this.kichuSprite.setScale(44 / this.kichuSprite.height);
      this.tweens.add({ targets: this.kichuSprite, y: 250, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.kichuName = uiText(this, GAME_W / 2 - 24, 218, 'KICHU', 12, '#00cec9');

      const intro = uiText(this, GAME_W / 2 - 200, 330, 'You wake up in the church...\nSomething stirs near the altar.', 15, '#ffffff')
        .setDepth(5);
      this.time.delayedCall(3000, () => {
        this.tweens.add({ targets: intro, alpha: 0, duration: 800, onComplete: () => intro.destroy() });
      });
    } else if (G.team.length) {
      // Your lead creature follows you
      this.follower = this.add.image(this.player.x - 24, this.player.y + 16, walkerKey(G.team[0].id)).setDepth(1);
      const fs = 32 / this.follower.height;
      this.follower.setScale(fs);
      this.follower._baseSx = fs;
      this.follower._baseSy = fs;
    }

    // Coming back from the forest? Stand by the door.
    const data = this.scene.settings.data || {};
    if (data.fromForest) this.player.setPosition(GAME_W / 2, 540);
    if (data.healed) {
      const msg = uiText(this, GAME_W / 2 - 190, 320, 'Your Blurs rest in the church... fully healed!', 15, '#55efc4').setDepth(5);
      this.time.delayedCall(2500, () => {
        this.tweens.add({ targets: msg, alpha: 0, duration: 600, onComplete: () => msg.destroy() });
      });
    }

    this.hint = null;
  }

  meetKichu() {
    this.inDialog = true;
    runDialog(this, [
      { text: '??? : A small dust devil spins before the altar...', color: '#aaaaaa' },
      { text: 'KICHU : ...ki...chu...', color: '#00cec9' },
      { text: 'GRAHAM : Is that... a Blur?', color: '#f0c040' },
      { text: 'KICHU : *holds up a rock proudly*', color: '#00cec9' },
      { text: 'GRAHAM : You want to come with me?', color: '#f0c040' },
      { text: '[ KICHU joined your team! It travels in your shadow. ]', color: '#55efc4' },
      { text: 'GRAHAM : I hear there are more Blurs in the forest out back. Let\'s go!', color: '#f0c040' },
    ], () => {
      G.metKichu = true;
      addToTeam(makeCreature('kichu', 5));
      this.inDialog = false;
      this.scene.restart();
    });
  }

  update() {
    if (this.inDialog) return;

    const speed = 200;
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
    const pspeed = this.player.body ? this.player.body.velocity.length() : (moving ? 200 : 0);
    walkAnim(this.player, moving, this.time.now, pvx);
    stepWalker(this.player, 'spr-' + G.hero, moving, this.time.now, pspeed);
    updateWalkerShadow(this.playerShadow, moving, pspeed);
    this.playerTag.setPosition(this.player.x, this.player.y - 32);
    this.playerShadow.setPosition(this.player.x, this.player.y + 24);
    if (this.follower) {
      this.follower.x = Phaser.Math.Linear(this.follower.x, this.player.x - 24, 0.1);
      this.follower.y = Phaser.Math.Linear(this.follower.y, this.player.y + 16, 0.1);
      const fvx = (this.follower.x - this.player.x) * -6;
      walkAnim(this.follower, moving, this.time.now + 200, fvx);
      stepWalker(this.follower, walkerKey(G.team[0].id), moving, this.time.now + 75, pspeed * 0.9);
      if (Math.abs(this.player.x - this.follower.x) > 8) this.follower.setFlipX(this.player.x < this.follower.x);
    }

    // Sister Lily
    if (this.lily) {
      const ld = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.lily.x, this.lily.y);
      if (ld < 60) {
        this.showHint('[ SPACE ] Talk to Sister Lily', '#c8b8e8');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          this.inDialog = true;
          const st = G.quests.lightbelow;
          let lines;
          if (!st || !st.accepted) {
            lines = [
              { text: 'SISTER LILY : Something dark stirs beneath the old ruins...', color: '#c8b8e8' },
              { text: 'SISTER LILY : They call it the MASTER OF PURPLE. Face it with courage.', color: '#c77dff' },
              { text: 'SISTER LILY : DEADPOOL ROO has been itching for a fight. Win, and he\'s yours.', color: '#e84393' },
              { text: '[ QUEST ACCEPTED: LIGHT BELOW ]', color: '#f0c040' },
            ];
          } else if (!st.done) {
            lines = [{ text: 'SISTER LILY : The stairs lie inside the ruins, southeast. Be brave!', color: '#c8b8e8' }];
          } else {
            lines = [{ text: 'SISTER LILY : The light shines below once more. Bless you!', color: '#c8b8e8' }];
          }
          runDialog(this, lines, () => {
            if (!st || !st.accepted) {
              G.quests.lightbelow = { accepted: true, startAt: G.counters.purpleBeaten || 0, done: false };
              saveGame();
            }
            this.inDialog = false;
          });
        }
        return;
      }
    }

    // Meet Kichu
    if (!G.metKichu && this.kichuSprite) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.kichuSprite.x, this.kichuSprite.y);
      if (d < 80) {
        this.showHint('[ SPACE ] Say hello to Kichu', '#00cec9');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.meetKichu();
      } else this.clearHint();
    }

    // South door -> forest
    if (this.player.y > 545 && this.player.x > 320 && this.player.x < 480) {
      if (G.metKichu) {
        this.showHint('[ SPACE ] Leave for the Blossom Forest', '#55efc4');
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
          G.defeatedThisVisit = {};
          this.scene.start('Forest');
        }
      } else {
        this.showHint('The door is heavy... maybe meet that creature first?', '#aaaaaa');
      }
    } else if (G.metKichu || !this.kichuSprite) {
      this.clearHint();
    }
  }

  showHint(msg, color) {
    if (this.hint && this.hint.text === msg) return;
    this.clearHint();
    this.hint = this.add.text(GAME_W / 2, GAME_H - 26, msg, {
      fontSize: '14px', fontFamily: FONT, color: color,
      stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(60);
  }

  clearHint() {
    if (this.hint) { this.hint.destroy(); this.hint = null; }
  }
}
