![Blurbound: Graham's characters in the cherry blossom forest](thumb.jpg)

# BLURBOUND

A creature-catching adventure. A game by Graham.

## Play it

- **Windows:** double-click `BLURBOUND.bat`. It needs Python, and it expects this folder to be
  `Desktop\blur\game`. If yours is somewhere else, change the path on the last line.
- **Anything else:** run `python3 serve.py` in this folder, then open http://localhost:8321

It works without internet.

**Where are my saved games?** When you play from this folder, they live in your browser. When you
play on claude.ai, they are also kept in your Claude account, so they follow you to every phone and
computer. The title page always tells you where they are.

## The rings

Press when the rings touch. How hard is that? It depends on the levels.

| The sign says | When |
|---|---|
| **EASY** rings, wide and slow | Your friend is 3 or more levels higher |
| **FAIR** rings | You are about the same level |
| **FAST** rings, thin and quick | The foe is 2 to 4 levels higher |
| **WILD** rings | The foe is 5 or more levels higher |

Every kind of creature has its own trick. Rock rings creep up slowly and then they SLAM. Water rings
sway like a wave. Each trick you meet goes on a list in the menu, under **More**.

Little hands? Turn on **Easy timing** in the menu, under **More**.

Only the friend who wins the battle gets the XP. So let everybody have a turn!

## The three giants

You never have to fight them. The story works fine without them. But the prizes...

| Giant | Where | The door opens at | The prize |
|---|---|---|---|
| Goliath | The Undercroft | TEAM LEVEL 12 | **Shield of Faith:** the first hit in every battle does nothing |
| Behemoth | The Buried Temple | TEAM LEVEL 16 | **Helmet of Salvation:** once in every battle, a friend who falls gets back up |
| Leviathan | Mesa Cave | TEAM LEVEL 20 | **Sword of the Spirit:** your whole team hits 20% harder |

Your TEAM LEVEL is your three strongest friends, averaged. A giant is the same level as its door.

| Your level | You win about |
|---|---|
| Same as the giant | 3 times out of 10 |
| 2 higher | 6 times out of 10 |
| 3 higher | 7 times out of 10 |
| 5 higher | 9 times out of 10 |

The "Your chances" lights show this before you start.

## Add your own drawing

The small creatures and the three giants are made by the computer. You can swap them for real
drawings:

1. Draw it on white paper. Everything has to touch: a spear that floats next to the hand gets lost.
   Take a photo, close up, so the paper fills the whole picture.
2. Name the photo after the creature, like `pip.png` or `pip.jpg`.
3. Put it in the `assets` folder and open the game again. The game cuts it out for you.

Names you can use: `pip`, `leaflet`, `pebblit`, `dewdrop`, `buzzlet`, `mossling`, `boneling`,
`gloomling`, `batling`, `emberling`, `dustnip`, `scarabling`, `pricklet`, `flarewing`, `miragepup`,
`impling`, `hornling`, `gargoylit`, and the giants `goliath`, `behemoth` and `leviathan`.

This works when you play from this folder at home. Your drawing walks as a paper cut-out. To make it
walk in 3D like Kichu, it needs a figure: see `tools/walk/make.py`.

## What is in the box

| File | What it does |
|---|---|
| `index.html` | The page you open. Made by `tools/build.py` from `shell.html`, so change `shell.html`, not this one. |
| `css/game.css` | How menus, buttons and signs look. |
| `js/data.js` | Every creature, giant, attack, item and quest. |
| `js/keep.js` | The Keeper. It makes sure no saved game gets lost. |
| `js/fruits.js` | The nine Spirit powers. |
| `js/battlecore.js` | The battle rules, with no pictures. The ring rules and tricks are here too. |
| `js/battle.js`, `js/attacks.js` | What a battle looks like. |
| `js/maps.js` | Every place: who lives there, what you can do, the story goals. |
| `js/world.js`, `js/nav.js` | Walking around, and not walking through walls. |
| `js/wild.js` | How each wild creature acts. |
| `js/pixelmap.js`, `js/pixeldesert.js` | Paint the cherry blossom forest and the desert. |
| `js/dungeons.js` | What is where in the dungeons and the giants' halls. Change a number, move a wall. |
| `js/dungeonplan.js`, `js/dungeonart.js` | Paint the dungeons and the things in them. |
| `js/giantart.js` | Paints the three giants. |
| `js/delve.js` | Dungeon rules: fire bowls, gold keys, doors, pots, secret walls, the little map. |
| `js/puppet.js`, `js/walkdata.js` | The 3D figures that walk and run. |
| `js/art.js` | Gets every picture ready. |
| `js/sound.js` | All sounds and songs, made by the computer. |
| `js/input.js`, `js/ui.js`, `js/main.js` | Keys and thumbs, words and menus, and the start. |
| `assets/cut/` | Graham's drawings, cut out and ready for the game. |
| `assets/walk/` | Every step of every 3D figure. Made by `tools/walk/make.py` out of Graham's drawings. |
| `lib/phaser.min.js` | Phaser 3.60.0, the game engine. |

**From the old game:** `js/*Scene.js`, `js/dialog.js` and `js/overlays.js`. The new game does not
load them. The old game itself is safe in this project's history:
[open the old game](https://github.com/barnyard37/blurbound/tree/7c7e71f10dc3939615560fa7a9f659104412213b/blur/game).

## Check it

Little robots play the game and tell you when something is wrong. They need
[Node](https://nodejs.org). The ones that open a browser also need `npm install playwright`.
Run them from the `tests` folder.

**Run them all:** `node all.js`

| Command | What it checks |
|---|---|
| `node maps.test.js` | Can you walk to everything? Do shut doors stay shut? |
| `node walks.js 60` | Thousands of pretend walks that follow the gold arrow. |
| `node gaps.js` | Gaps that look open but are too tight. Fine behind a barrel, bad on a walking line. |
| `node battles.js 500 boss` | Are the fights fair? (`even`, `blurs`, `starts`, `desert`, `boss`, `king`) |
| `node rings.js` | How many hits can you block? For quick and slow fingers, and every level gap. |
| `node tricks.js` | Takes a picture of every ring trick, step by step. |
| `node odds.js` | Your chances against each giant, out of thousands of pretend fights. |
| `node giants.js 2000 goliath` | The same, for all kinds of players and teams. |
| `node door.js goliath phone 12` | Walk to a giant's door at level 12, go in and pick three friends. |
| `node prize.js goliath pc win` | A whole giant fight. Also `lose`. |
| `node keeper.js 300` | Tries hard to lose a saved game: bad internet, closed windows, two screens at once. |
| `node play.js 4 580 mix` | A robot plays the whole story in a real browser. (`grownup`, `kid`, `beginner`) |
| `node arrow.js dungeon` | A robot that only goes where the arrow points. Also `temple`. |
| `node dungeons.js bowls` | Fire bowls and doors. Also `secrets` and `temple`. |
| `node lose.js dungeon` | Where do you wake up after losing? Also `temple`, `cave`, `forest`. |

Pictures they take land in `tests/shots/`.
