# Puts the page together: shell.html + the list of scripts = index.html
#   python3 tools/build.py          makes index.html (play at home)
#   python3 tools/build.py --page   also makes page.html (the copy for the share link on claude.ai)
import os, sys
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
JS = ['data', 'keep', 'fruits', 'nav', 'pixelmap', 'pixeldesert', 'dungeonplan', 'dungeonart', 'dungeons', 'giantart', 'walkdata', 'art', 'sound', 'puppet', 'input', 'battlecore', 'wild', 'maps', 'world', 'delve', 'ui', 'attacks', 'battle', 'main']
JS = [j for j in JS if os.path.exists(f'{B}/js/{j}.js')]
shell = open(f'{B}/shell.html').read()
tags = '\n'.join(['<script src="lib/phaser.min.js"></script>'] + [f'<script src="js/{j}.js"></script>' for j in JS])
open(f'{B}/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>BLURBOUND</title>
<link rel="icon" href="blurbound.ico">
<link rel="stylesheet" href="css/game.css">
</head>
<body>
{shell}<script>window.DROP_IN_ART = location.protocol.startsWith('http');</script>
{tags}
</body>
</html>
''')
if '--page' in sys.argv:
    open(f'{B}/page.html', 'w').write(f'''<title>Blurbound</title>
<link rel="artifact-thumbnail" href="thumb.jpg">
<meta name="claude:search" content="Blurbound is a creature-catching adventure game that runs in the browser on a phone or a computer. Walk as a small 3D figure through a church, a cherry blossom forest with red Japanese gates, a desert and three big dungeons with gold keys, treasure and secret rooms. Sneak up on wild critters, win battles by pressing when the rings close, make friends, and collect nine Spirit powers, one for each Fruit of the Spirit. Three optional giants, very hard to beat, wait behind doors that only open for a strong team.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="css/game.css">
{shell}{tags}
''')
print('built with', len(JS), 'scripts')
