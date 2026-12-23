# BLURBOUND

A creature-catching adventure. A game by Graham.

## Play it

- **Windows:** double-click `BLURBOUND.bat`. It needs Python, and it expects this folder to be
  `Desktop\blur\game`. If yours is somewhere else, change the path on the last line.
- **Anything else:** run `python3 serve.py` in this folder, then open http://localhost:8321

It works without internet. Saved games live in your browser.

## Add your own drawing

Some small creatures are still made by the computer. You can swap them for real drawings:

1. Draw it on white paper and take a photo, close up, so the paper fills the whole picture.
2. Name the photo after the creature, like `pip.png` or `pip.jpg`.
3. Put it in the `assets` folder and open the game again. The game cuts it out for you.

Names you can use: `pip`, `leaflet`, `pebblit`, `dewdrop`, `buzzlet`, `mossling`, `boneling`,
`gloomling`, `batling`, `emberling`, `dustnip`, `scarabling`, `pricklet`, `flarewing`, `miragepup`,
`impling`, `hornling`, `gargoylit`.

This works when you play from this folder at home.

## What is in the box

| File | What it does |
|---|---|
| `index.html` | The page you open. Made by `tools/build.py` from `shell.html`, so change `shell.html`, not this one. |
| `css/game.css` | How menus, buttons and signs look. |
| `js/data.js` | Every creature, attack, item and quest. |
| `js/fruits.js` | The nine Spirit powers. |
| `js/battlecore.js` | The battle rules, with no pictures. |
| `js/battle.js`, `js/attacks.js` | What a battle looks like. |
| `js/maps.js` | Every place: who lives there, what you can do, the story goals. |
| `js/world.js`, `js/nav.js` | Walking around, and not walking through walls. |
| `js/wild.js` | How each wild creature acts. |
| `js/pixelmap.js`, `js/pixeldesert.js` | Paint the cherry blossom forest and the desert. |
| `js/dungeons.js` | What is where in the three dungeons. Change a number, move a wall. |
| `js/dungeonplan.js`, `js/dungeonart.js` | Paint the dungeons and the things in them. |
| `js/delve.js` | Dungeon rules: fire bowls, gold keys, doors, pots, secret walls, the little map. |
| `js/art.js`, `js/puppet.js` | Graham's drawings as paper cut-outs that hop when they walk. |
| `js/sound.js` | All sounds and songs, made by the computer. |
| `js/input.js`, `js/ui.js`, `js/main.js` | Keys and thumbs, words and menus, and the start. |
| `assets/cut/` | Graham's drawings, cut out and ready for the game. |
| `lib/phaser.min.js` | Phaser 3.60.0, the game engine. |

**From the old game:** `js/*Scene.js`, `js/dialog.js` and `js/overlays.js`. The new game does not
load them. The old game itself is safe on the `main` branch.

## Check it

These need [Node](https://nodejs.org). The ones that open a browser also need
`npm install playwright`. Run them from the `tests` folder.

| Command | What it checks |
|---|---|
| `node maps.test.js` | Can you walk to everything? Do shut doors stay shut? |
| `node walks.js 60` | Thousands of pretend walks that follow the gold arrow. |
| `node gaps.js` | Gaps that look open but are too tight. Fine behind a barrel, bad on a walking line. |
| `node battles.js 500 boss` | Are the fights fair? (`even`, `blurs`, `starts`, `desert`, `boss`, `king`) |
| `node play.js 4 580 mix` | A robot plays the whole story in a real browser. |
| `node arrow.js dungeon` | A robot that only goes where the arrow points. Also `temple`. |
| `node dungeons.js bowls` | Fire bowls and doors. Also `secrets` and `temple`. |
| `node lose.js dungeon` | Where do you wake up after losing? Also `temple`, `cave`, `forest`. |

Pictures they take land in `tests/shots/`.
