// ============================================================
// PLACES. Each map says what it looks like, what is solid, who
// lives there and what you can do. World.js does the rest, so a
// new map is just one more entry in here.
// ============================================================

// ---- the people ----
const FOLK = {
  rowan:  { name: 'ELDER ROWAN', robe: '#b48a5c', quest: 'berryrun', intro: [
    ['rowan', 'Ah, a young adventurer! Our pantry is bare...'],
    ['rowan', 'Bring in 6 BERRIES from the bushes around the forest. Just run through a bush to pick it.'],
    ['rowan', 'My old friend FOXPOOL owes me a favor. Help us and FOXPOOL will join you!']],
    busy: 'Any luck with those berries?', done: 'You did it! Thank you, hero! The whole village is having pie.' },
  mae:    { name: 'FARMER MAE', robe: '#3f9b58', quest: 'farmpests', intro: [
    ['mae', 'These wild critters keep nibbling my crops!'],
    ['mae', 'Beat 4 of them for me. Or be kind and make friends with them, that works too!'],
    ['mae', 'My cousin FORMAL JOEY moved out to the desert. Say hi if you ever get that far!']],
    busy: 'Still nibbling! Sneak up on them, it gives you a head start.', done: 'My pumpkins are safe. You are a real friend!' },
  tiller: { name: 'TILLER', robe: '#8a6642' },
  lily:   { name: 'SISTER LILY', robe: '#2f4c8f', quest: 'lightbelow', intro: [
    ['lily', 'Every Blur carries a FRUIT OF THE SPIRIT. Be its friend, and you can use its power!'],
    ['lily', 'You will need them. Something dark stirs beneath the old ruins...'],
    ['lily', 'They call it the MASTER OF PURPLE. It locked itself behind a GREAT DOOR. Light the 3 old FIRE BOWLS and the door will open.'],
    ['lily', 'It is a big place down there! There is a healing spring right by the entrance.'],
    ['lily', 'DEADPOOL ROO has been itching for a fight. Win, and Roo is yours!']],
    busy: 'The stairs are inside the ruins, south and east. Take 3 friends, and light the 3 fire bowls. Be brave!', done: 'The light shines below once more. Bless you! And that GIANT DOOR by the spring? You never have to open it. But David was small, too...' },
  kai:    { name: 'NOMAD KAI', robe: '#d98a3c', quest: 'desertheat', intro: [
    ['kai', 'You crossed the dunes? Brave. The sun tests everyone.'],
    ['kai', 'Win 5 battles out here and I will know you are ready.'],
    ['kai', 'FORMAL JOEY waits in the temple shade. Joey respects the worthy.']],
    busy: 'The desert is watching you. Keep going!', done: 'You are a true desert walker now. Go well!' },
};

function sandTemple(n) { // half-buried temple: solid, except the way in
  n.box(TEMPLE_DOOR.x - 150, TEMPLE_DOOR.y - 140, TEMPLE_DOOR.x + 52, TEMPLE_DOOR.y + 96, (x, y) => !(Math.abs(x - TEMPLE_DOOR.x) < 28 && y > TEMPLE_DOOR.y + 10));
}
const ringSolid = (n, cx, cy, r0, r1, gap) => n.box(cx - r1, cy - r1, cx + r1, cy + r1, (x, y) => {
  const d = Math.hypot(x - cx, y - cy), a = (Math.atan2(y - cy, x - cx) * 180 / Math.PI + 360) % 360;
  return d > r0 && d < r1 && !(a > gap[0] && a < gap[1]);
});

const startOf = id => ({ x: DUN[id].start[0] * SQ, y: DUN[id].start[1] * SQ });
const bigDungeon = (id, o, more) => ({
  name: DUN[id].title, w: DUN[id].w, h: DUN[id].h, song: id, ground: 'stone', bg: DUN[id].look.far, battle: 'dungeonbg', dark: true, tex: 'pixel' + id, delve: DUN[id], v: 2, start: startOf(id),
  exits: [{ to: o.out.to, x: (DUN[id].back[0] + DUN[id].back[2]) / 2 * SQ, y: DUN[id].back[1] * SQ }, ...(DUN[id].giant ? [{ to: DUN[id].giant.id, x: DUN[id].giant.x * SQ, y: DUN[id].giant.y * SQ + 20 }] : [])],
  who: () => [...DUN[id].critters.map(c => c[0]), o.boss && o.boss.id],
  walls(n) { Delve.walls(n, id); }, paint(W) { Delve.paint(W, id); }, setup(W) { Delve.setup(W, id, o); }, ...more,
});
// a giant's own place, behind a big door in one of the dungeons
const giantPlace = (id, home, song, hello) => bigDungeon(id, { out: { to: home, x: DUN[home].giant.x * SQ, y: DUN[home].giant.y * SQ + 70 }, boss: { id, lvl: SPECIES[id].giant.lvl }, finds: ['bigberry', 'bread', 'honey'], saw: 'saw-' + id, hello }, { battle: 'stage-' + id, song });
const here = id => !!(window.World && World.now && World.now.mapId === id);
// where am I? (v = which drawing of the map: after a rebuild you start at its front door)
const placeAt = (map, x, y) => ({ map, x: Math.round(x), y: Math.round(y), v: MAPS[map].v });

const MAPS = {
  // ------------------------------------------------------------
  church: {
    name: 'The Church', w: 800, h: 600, song: 'church', ground: 'stone', bg: '#130c1e', small: true,
    start: { x: 400, y: 452 }, who: () => ['npc-lily', !G.metKichu && 'kichu'],
    exits: [{ to: 'forest', x: 400, y: 560 }],
    walls(n) {
      n.fill((x, y) => !((x > 116 && x < 684 && y > 244 && y < 500) || (x > 366 && x < 442 && y > 480) || (x > 336 && x < 466 && y > 196 && y < 300)));
      [[180, 306, 88, 50], [624, 306, 88, 50], [206, 452, 140, 76], [600, 452, 136, 76], [288, 236, 80, 92], [526, 236, 60, 92]].forEach(r => n.rect(...r));
    },
    paint(W) {
      W.add.image(400, 300, 'church').setDisplaySize(800, 600).setDepth(-1000);
      const beam = W.add.image(400, 40, 'beam').setOrigin(0.5, 0).setDisplaySize(330, 400).setDepth(5000).setBlendMode('ADD');
      W.tweens.add({ targets: beam, alpha: 0.55, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      for (let i = 0; i < 14; i++) {
        const m = W.add.image(rand(310, 490), rand(130, 380), 'puff').setDepth(5001).setScale(0.09).setAlpha(rand(0.2, 0.6));
        W.tweens.add({ targets: m, y: m.y - rand(40, 90), x: m.x + rand(-24, 24), alpha: 0, duration: rand(4000, 8000), repeat: -1, delay: rand(0, 3000) });
      }
    },
    setup(W) {
      W.exit({ x0: 360, y0: 548, x1: 446, y1: 600, to: 'forest', x: 2000, y: 104, when: () => G.metKichu, why: 'The door is heavy... maybe say hi to that creature first?' });
      if (!G.metKichu) {
        const k = new Puppet(W, smallKey('kichu'), 58, 400, 262);
        W.props.push(k); k.happy = 1.6;
        W.spot({ x: 400, y: 262, r: 92, verb: 'SAY HI', label: 'Say hello', who: 'kichu', mark: k, run: () => W.talk([
          [null, 'A small dust devil spins in front of the altar...'],
          ['kichu', '...ki...chu...'],
          ['graham', 'Is that... a Blur?'],
          ['kichu', '*holds up a rock proudly*'],
          ['graham', 'You want to come with me?'],
          ['kichu', 'KI-CHU!!'],
        ], () => {
          G.metKichu = true; G.seen.kichu = true;
          const c = makeCreature('kichu', 5); addToTeam(c);
          Snd.friend(); W.paws(400, 220, 10); W.done(k);
          W.crewChanged(400, 262);
          UI.toast('KICHU joined your team!', 'paw', 'kichu');
          W.talk([['graham', 'There are more Blurs in the forest out back. Let\'s go find them all!']], () => UI.powerNew('joy'));
        }) });
      } else W.folk('lily', 292, 384);
      if (G.metKichu && G.team.some(c => c.hp < maxHpFor(c))) { healTeam(); W.later(600, () => { Snd.heal(); W.sparkle(W.hero.x, W.hero.y - 30, 16); UI.toast('Everyone had a nap. All healed up!', 'heal'); UI.crew(); }); }
      if (!G.metKichu) W.later(700, () => UI.banner('You wake up in a church...', 'Something is wiggling by the altar'));
    },
  },

  // ------------------------------------------------------------
  forest: {
    name: 'Blossom Forest', w: FOREST_W, h: FOREST_H, song: 'forest', ground: 'grass', bg: '#2f6b3c', battle: 'forest', wildMax: 9,
    start: { x: 2000, y: 104 }, commons: FOREST_COMMONS, tex: 'pixelforest',
    who: () => ['npc-rowan', 'npc-mae', 'npc-tiller', ...FOREST_SPAWNS.map(s => s.id).filter(id => !G.befriended[id])],
    exits: [{ to: 'church', x: 2000, y: 40 }, { to: 'dungeon', x: STAIRS.x, y: STAIRS.y }, { to: 'desert', x: 3960, y: 1400 }],
    wildLevel: (x, y) => clampN(Math.round(1.6 + Math.hypot(x - 2000, y - 60) / 560 + rand(-0.8, 0.8)), 2, 8),
    wildOk: (x, y) => !(isPath(x, y) || pondV(x, y) < 1.3 || inRuinsBox(x, y, 20) || Math.abs(y - riverY(x)) < 70 || (Math.abs(x - 2000) < 260 && y < 330) || (x > FARM.x0 && x < FARM.x1 && y > FARM.y0 && y < FARM.y1)),
    walls(n) {
      n.border(16);
      FOREST_TREES.forEach(t => n.circle(t.x, t.y + 27 * t.s, 11 * t.s));
      RUIN_WALLS.forEach(b => n.rect(b.x, b.y, b.w, b.h));
      RUIN_PILLARS.forEach(p => n.rect(p.x, p.y, 22, 22));
      n.rect(RUIN_CROSS.x, RUIN_CROSS.y + 22, 18, 28);
      HOUSES.forEach(h => n.box(h.x - 61, h.y - 48, h.x + 61, h.y + 44));
      FARM_FENCES.forEach(f => n.rect(f.x, f.y, f.w, f.h));
      TORII.forEach(t => [-1, 1].forEach(k => n.circle(t.x + k * TORII_POST, t.y - 6, 8)));
      LANTERNS.forEach(l => n.circle(l.x, l.y - 6, 8));
      n.fill((x, y) => (Math.abs(y - riverY(x)) < 38 && !onBridge(x)) || pondV(x, y) < 1.0);
      n.fill((x, y) => { const v = cliffV(x, y); return v > 0.93 && v < 1.13 && !(Math.abs(x - 3250) < 30 && y > CLIFF.y); });
      ringSolid(n, TOWER.x, TOWER.y, TOWER.r - 10, TOWER.r + 9, [185, 235]);
      n.rect(CHEST.x, CHEST.y, 22, 14); n.rect(SIGN.x, SIGN.y + 22, 8, 10);
    },
    paint(W) {
      W.ground('pixelforest');
      // every treetop is its own picture, so you can walk in front of AND behind trees
      const tex = W.textures.get('pixelforest-top'); tex.setFilter(1);
      W.trees = FOREST_TREES.map((t, i) => {
        const R = 37 * t.s, x0 = t.x - R - 8, x1 = t.x + R + 8, y0 = t.y - R * 1.3 - 8, y1 = t.y + R * 0.8 + 8;
        const f = 'tree' + i, fx = Math.max(0, Math.floor(x0 / 2)), fy = Math.max(0, Math.floor(y0 / 2)), fw = Math.ceil((x1 - x0) / 2), fh = Math.ceil((y1 - y0) / 2);
        if (!tex.has(f)) tex.add(f, 0, fx, fy, fw, fh);
        const img = W.add.image(fx * 2, fy * 2, 'pixelforest-top', f).setOrigin(0).setScale(2).setDepth(t.y + 30 * t.s);
        return { img, x: t.x, y: t.y, base: t.y + 30 * t.s, R };
      });
      TORII.forEach(t => W.add.image(t.x, t.y, 'torii').setOrigin(0.5, 1).setScale(2).setDepth(t.y - 2));
      LANTERNS.forEach(l => { W.add.image(l.x, l.y, 'lantern').setOrigin(0.5, 1).setScale(2).setDepth(l.y - 2); W.torch(l.x, l.y - 34, 0.3, 0.42); });
      W.add.image(POND.x, POND.y + 10, 'torii').setOrigin(0.5, 0).setScale(2.3, -1.1).setAlpha(0.22).setDepth(-890); W.add.image(POND.x, POND.y + 12, 'torii').setOrigin(0.5, 1).setScale(2.3).setDepth(POND.y);
      W.koi(POND, 7);
      W.water(POND.x, POND.y, POND.rx - 26, POND.ry - 18, 10);
      W.petals('petal', 16);
      W.label(2000, 34, '^ THE CHURCH ^', '#ffe08a');
    },
    setup(W) {
      W.exit({ x0: 1890, y0: 0, x1: 2110, y1: 62, to: 'church', x: 404, y: 520 });
      W.exit({ x0: STAIRS.x - 16, y0: STAIRS.y - 12, x1: STAIRS.x + 16, y1: STAIRS.y + 14, to: 'dungeon', ...startOf('dungeon') });
      W.exit({ x0: 3946, y0: 1330, x1: 4000, y1: 1470, to: 'desert', x: DESERT_ENTRY.x, y: DESERT_ENTRY.y });
      W.folk('rowan', 1100, 770); W.folk('mae', 1370, 850); W.folk('tiller', 1420, 970);
      BERRY_SPOTS.forEach((b, i) => W.bush('f' + i, b.x, b.y, 24, 17, true));
      W.treasures('forest', ITEM_SPOTS, ['bigberry', 'honey', 'bread'], 3);
      HOUSES.forEach((h, i) => W.spot({ x: h.x, y: h.y + 58, r: 34, verb: 'KNOCK', label: 'Knock on the door', run: () => { Snd.tone(160, 0.08, { type: 'square' }); Snd.tone(160, 0.08, { type: 'square', at: 0.18 }); W.talk([[null, ['Knock knock... nobody seems to be home yet.', 'Knock knock... you hear somebody snoring.', 'Knock knock... a voice yells "WE ALREADY HAVE A CAT!"'][i % 3]]]); } }));
      W.spot({ x: SIGN.x, y: SIGN.y + 30, r: 50, verb: 'READ', label: 'Read the sign', run: () => W.talk([[null, 'The sign says: "SUNBAKED DESERT - EAST. Bring friends. Bring snacks."']]) });
      W.spot({ x: RUIN_CROSS.x, y: RUIN_CROSS.y + 40, r: 46, verb: 'LOOK', label: 'Look at the old cross', run: () => W.talk([[null, 'An old stone cross. It feels peaceful here.']]) });
      W.spot({ x: 1310, y: 1010, r: 40, verb: 'DIG', label: 'Dig up the glowing root', glow: true, when: () => !G.flags.farmRootTaken, run: () => { G.flags.farmRootTaken = true; W.give({ heartroot: 1 }, 1310, 1000); } });
      W.chest(CHEST, 'chestOpened', { bigberry: 2, bread: 1 }, [[null, 'The chest creaks open...'], [null, 'Inside lies an old hand-drawn map. Far to the east... a desert shimmers.']]);
      W.pool(POND.x, POND.y, POND.rx, POND.ry, 'Splash! The sparkle pond healed everyone.');
      FOREST_SPAWNS.forEach(s => W.rare(s));
      if (!G.flags.sawForest) { G.flags.sawForest = true; W.later(700, () => UI.banner('Blossom Forest', Pad.touch ? 'Push the round pad to run. Tap POUNCE to pounce!' : 'Hold a direction to run. Press SPACE to pounce!')); }
    },
  },

  // ------------------------------------------------------------
  desert: {
    name: 'Sunbaked Desert', w: DESERT_W, h: DESERT_H, song: 'desert', ground: 'sand', bg: '#d8b878', battle: 'desertbg', wildMax: 9,
    start: DESERT_ENTRY, commons: DESERT_COMMONS, tex: 'pixeldesert',
    who: () => ['npc-kai', ...DESERT_SPAWNS.map(s => s.id).filter(id => !G.befriended[id])],
    exits: [{ to: 'forest', x: 40, y: 1300 }, { to: 'temple', x: TEMPLE_DOOR.x, y: TEMPLE_DOOR.y + 40 }, { to: 'cave', x: MESA_CAVE.x, y: MESA_CAVE.y + 10 }],
    wildLevel: (x, y) => clampN(Math.round(7 + Math.hypot(x - 150, y - 1300) / 800 + rand(-0.9, 0.9)), 7, 12),
    wildOk: (x, y) => !(desertTrail(x, y) || desertOasisV(x, y) < 1.5 || inMesa(x, y, 14)),
    walls(n) {
      n.border(16);
      DESERT_MESAS.forEach(m => n.rect(m.x, m.y, m.w, m.h));
      DESERT_CACTI.forEach(k => n.circle(k.x, k.y - 2, 7));
      n.fill((x, y) => desertOasisV(x, y) < 0.98);
      [[870, 1290], [1130, 1278], [1000, 1460]].forEach(p => n.circle(p[0], p[1] - 3, 6));
      sandTemple(n); n.rect(SIGN_WEST.x, SIGN_WEST.y + 22, 8, 10);
    },
    paint(W) { W.ground('pixeldesert'); W.water(DESERT_OASIS.x, DESERT_OASIS.y, DESERT_OASIS.rx - 26, DESERT_OASIS.ry - 18, 9); W.haze(9); },
    setup(W) {
      W.exit({ x0: 0, y0: 1180, x1: 52, y1: 1420, to: 'forest', x: 3880, y: 1402 });
      W.exit({ x0: TEMPLE_DOOR.x - 24, y0: TEMPLE_DOOR.y + 6, x1: TEMPLE_DOOR.x + 24, y1: TEMPLE_DOOR.y + 46, to: 'temple', ...startOf('temple') });
      W.exit({ x0: MESA_CAVE.x - 17, y0: MESA_CAVE.y - 4, x1: MESA_CAVE.x + 17, y1: MESA_CAVE.y + 24, to: 'cave', ...startOf('cave') });
      W.folk('kai', 1130, 1380);
      DESERT_BERRY.forEach((b, i) => W.bush('d' + i, b.x, b.y, 0, 0, false));
      W.treasures('desert', DESERT_ITEMS, ['bigberry', 'honey', 'ironbark', 'joycandy'], 3);
      W.spot({ x: SIGN_WEST.x, y: SIGN_WEST.y + 30, r: 46, verb: 'READ', label: 'Read the sign', run: () => W.talk([[null, 'The sign says: "BLOSSOM FOREST - WEST. It is cooler there."']]) });
      W.pool(DESERT_OASIS.x, DESERT_OASIS.y, DESERT_OASIS.rx, DESERT_OASIS.ry, 'Ahhh! The oasis healed everyone.');
      DESERT_SPAWNS.forEach(s => W.rare(s));
      if (!G.flags.sawDesert) { G.flags.sawDesert = true; W.later(700, () => UI.banner('Sunbaked Desert', 'Tougher creatures live out here')); }
    },
  },

  // ------------------------------------------------------------
  // the three big dungeons: rooms in dungeons.js, rules in delve.js
  dungeon: bigDungeon('dungeon', {
    out: { to: 'forest', x: STAIRS.x + 4, y: STAIRS.y + 60 }, boss: { id: 'purple', lvl: 12 }, finds: ['bigberry', 'honey', 'bread'],
    saw: 'sawUndercroft', hello: 'Light 3 old fire bowls to open the great door',
  }),
  temple: bigDungeon('temple', {
    out: { to: 'desert', x: TEMPLE_DOOR.x, y: TEMPLE_DOOR.y + 128 }, boss: { id: 'flarewing', lvl: 18, key: 'temple-flarewing', name: 'KING FLAREWING' }, finds: ['bigberry', 'honey', 'joycandy'],
    saw: 'sawTemple', hello: 'Find 3 gold keys. Somebody big sleeps in the middle...',
  }, { desert: true }),
  cave: bigDungeon('cave', {
    out: { to: 'desert', x: MESA_CAVE.x, y: MESA_CAVE.y + 66 }, finds: ['bigberry', 'honey', 'ironbark'], saw: 'sawCave', hello: 'An old mine, full of blue crystals... and one very big surprise',
  }, { desert: true }),
  goliath: giantPlace('goliath', 'dungeon', 'boss', 'Somebody VERY big is waiting by the brook. Get ready first!'),
  behemoth: giantPlace('behemoth', 'temple', 'boss', 'Look at the size of those footprints... Get ready first!'),
  leviathan: giantPlace('leviathan', 'cave', 'boss', 'Something moves under the black water. Get ready first!'),
};
// where is the giant? At its door, or (when the door is open) inside
const giantAt = id => { const map = Object.keys(DUN).find(k => DUN[k].giant && DUN[k].giant.id === id), g = DUN[map].giant; return G.flags['door-' + id] ? { map: id, x: DUN[id].boss[0] * SQ, y: DUN[id].boss[1] * SQ + 60, vague: true } : { map, x: g.x * SQ, y: g.y * SQ + 26 }; };

// ============================================================
// WHAT SHOULD I DO NEXT? One clear goal at a time, always with
// a place to walk to.
// ============================================================
const BLURS = ['kichu', 'chu', 'clif', 'glider', 'zip', 'shadowmouse', 'purple', 'bichu'];
const BLUR_HOME = Object.assign({ purple: { map: 'dungeon', x: DUN.dungeon.boss[0] * SQ, y: DUN.dungeon.boss[1] * SQ } },
  Object.fromEntries(FOREST_SPAWNS.map(s => [s.id, { map: 'forest', x: s.x, y: s.y }])), Object.fromEntries(DESERT_SPAWNS.map(s => [s.id, { map: 'desert', x: s.x, y: s.y }])));
const BLUR_HINT = {
  kichu: 'Waits by the altar in the church.',
  chu: 'Shy! Runs away, but gets tired fast. Chase it, then pounce. West of the church road.',
  clif: 'Pretends to be a boulder. Look for a rock that blinks, in the middle of the forest.',
  glider: 'Circles above the trees in the northeast. Wait for it to land and recharge.',
  zip: 'Runs laps by the east road. Too fast to chase! Wait until it is out of breath.',
  shadowmouse: 'Creeps up near the ruins when you look away. Turn your back... then turn around!',
  purple: 'Rules the Undercroft, under the ruins. Light 3 fire bowls to get in, and bring 3 friends.',
  bichu: 'You will see three by the desert oasis. Only the real one has a shadow.',
};

const Goals = {
  now() {
    const q = id => G.quests[id] || {}, at = (map, x, y) => ({ map, x, y });
    const g = GIANTS.find(here); if (g && !G.flags['beat-' + g]) return { text: 'Face ' + SPECIES[g].name + ', if you dare!', ...giantAt(g) };      // you are in a giant's valley
    if (!G.metKichu) return { text: 'Say hi to the little cat by the altar', ...at('church', 400, 262) };
    if (!q('berryrun').accepted) return { text: 'Visit Elder Rowan in the village', ...at('forest', 1100, 770) };
    if (!q('berryrun').done) {
      let best = null, bd = 1e9; const w = window.World && World.now;
      if (w && w.mapId === 'forest') w.bushes.forEach(b => { if (b.full) { const d = Math.hypot(b.x - w.hero.x, b.y - w.hero.y); if (d < bd) { bd = d; best = b; } } });
      return { text: 'Pick berries for Rowan', n: questProgress('berryrun'), need: 6, ...(best ? at('forest', best.x, best.y) : at('forest', 1600, 1100)) };
    }
    if (!q('farmpests').accepted) return { text: 'See Farmer Mae at the farm', ...at('forest', 1370, 850) };
    if (!q('farmpests').done) return { text: 'Beat or befriend wild critters', n: questProgress('farmpests'), need: 4, wild: true, ...at('forest', 1500, 1300) };
    if (!q('lightbelow').accepted) return { text: 'Talk to Sister Lily in the church', ...at('church', 292, 384) };
    if (!q('lightbelow').done) {
      // the stars of the show first: meet the rare Blurs, then train a bit, then the boss
      const want = ['chu', 'clif', 'glider', 'zip', 'shadowmouse'], have = 1 + want.filter(b => G.befriended[b]).length;
      if (have < 3) { const id = want.find(b => !G.befriended[b] && !napping(b)) || want.find(b => !G.befriended[b]); return { text: 'Make friends with a rare Blur', n: have, need: 3, blur: id, ...BLUR_HOME[id] }; }
      if (G.team.length < 3) return { text: 'Make friends! Get a team of 3', n: G.team.length, need: 3, wild: true, ...at('forest', 1900, 1100) };
      if (teamLevel() < 6) return { text: 'Win battles! Get to TEAM LEVEL 6', n: teamLevel(), need: 6, wild: true, ...at('forest', 2600, 2300) };
      if (!Delve.open('great')) { const b = Delve.nearest(DUN.dungeon.bowls.filter(k => !G.flags[k[0]])); return { text: here('dungeon') ? 'Light the 3 old fire bowls' : 'Light the 3 old fire bowls under the ruins', n: Delve.lit(), need: 3, ...at('dungeon', b[1] * SQ, (b[2] + 0.4) * SQ) }; }
      return { text: 'Face the Master of Purple in the throne room', ...BLUR_HOME.purple };
    }
    if (!q('desertheat').accepted) return { text: 'Take the east road and find Nomad Kai', ...at('desert', 1130, 1380) };
    if (!q('desertheat').done) return { text: 'Win battles in the desert', n: questProgress('desertheat'), need: 5, wild: true, ...at('desert', 1500, 1100) };
    const left = BLURS.filter(id => !G.befriended[id]);
    if (left.length) { const id = left.find(b => !napping(b)) || left[0]; return { text: 'Befriend the last Blurs', blur: id, n: BLURS.length - left.length, need: BLURS.length, ...(BLUR_HOME[id] || at('church', 400, 262)) }; }
    if (!G.flags['beat-flarewing']) {                        // one last secret for the very best
      if (Delve.open('gold')) return { text: 'Wake up the king of the Buried Temple!', all: true, ...at('temple', DUN.temple.boss[0] * SQ, DUN.temple.boss[1] * SQ) };
      const T = DUN.temple, left = T.keys.filter(k => !G.flags[k[0]]); if (!left.length) return { text: here('temple') ? 'Open the great gold door' : 'Open the great gold door in the Buried Temple', all: true, ...at('temple', 48 * SQ, 49.6 * SQ) };
      const k = Delve.nearest(left); return { text: here('temple') ? 'Find the 3 gold keys' : 'Find 3 gold keys in the Buried Temple', n: Delve.keys(), need: 3, all: true, ...(k[3] === 'pot' ? at('temple', 86.6 * SQ, 11 * SQ) : at('temple', k[1] * SQ, k[2] * SQ)) };
    }
    const big = GIANTS.filter(g => !G.flags['beat-' + g]);   // the story is done. This is just for fun!
    if (big.length) { const d = SPECIES[big[0]].giant.door, t = teamLevel(); return t < d && !G.flags['door-' + big[0]] ? { text: 'Extra: a giant door opens at TEAM LEVEL ' + d, n: t, need: d, all: true, ...giantAt(big[0]) } : { text: 'Extra: beat the 3 giants behind the big doors', n: GIANTS.length - big.length, need: GIANTS.length, all: true, ...giantAt(big[0]) }; }
    return { text: 'You found every Blur, and beat every giant! You are BLURBOUND!', all: true };
  },
  // which way to walk from here (through doors, if the goal is on another map)
  heading(mapId, g) {
    if (!g || !g.map) return null;
    if (g.map === mapId) return { x: g.x, y: g.y, vague: g.vague };
    const seen = { [mapId]: null }, q = [mapId];
    while (q.length) {
      const m = q.shift();
      for (const e of MAPS[m].exits) if (!(e.to in seen)) {
        seen[e.to] = seen[m] || e;
        if (e.to === g.map) return { x: seen[e.to].x, y: seen[e.to].y, door: true };
        q.push(e.to);
      }
    }
    return null;
  },
};
