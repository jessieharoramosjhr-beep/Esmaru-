# The painter: look at a pose without a browser

Loads the built game (`game/hollow-hearth.js`) in plain Node with stand-in graphics, poses people in CharLab and paints them with their plain colours.
7 to 13 seconds a run. Pictures go to `<temporary folder>/esmaru-painter/` (or `OUT=<folder>`). `WT=<folder>` uses another checkout. Build first: `python3 build.py`.

| Command | What it paints |
|---|---|
| `node tools/animation/painter/gestures.cjs <who> <gesture,gesture or all or list> <views> <name>` | Everyday gestures, played from rest as the game does. Church, tavern and school poses as `srv:read`. `new` or `old` at the end switches the standing layer |
| `node tools/animation/painter/stances.cjs <who,who> <set,set> <views> <name>` | Ways of standing (`HH.stand16.SETS`) |
| `node tools/animation/painter/film.cjs <who> <from,to,...> <view> <name> [seconds] [pictures]` | A change from one stance to the next as a strip |
| `node tools/animation/painter/hand-directions.cjs <who> [sets]` | How far each hand is from the direction that was asked, in degrees |
| `node tools/animation/painter/swim.cjs <who> <breast,crawl,crawl!,tread,under,dolphin> <native 0/1> <views> <name> [pictures]` | The swimming strokes with the water's surface as a line, and how far each joint is over or under it |
| `node tools/animation/painter/face-outline.cjs` | Outline of face and neck, used for hands that touch the head |

Who: 1 woman, 2 broad man, 3 man, 4 lean man, 5 woman in a long dress, 6 elder, 7 Keilan man. Subject 0 paints badly here.
Views: front, side, right, back, quarter, quarterR, behindq. The people with models of their own are not loaded here: look at them in a browser.
`game.cjs` is the stand-in for the browser (also `ev(code)` inside the game's closure); `ras.cjs` is the painter.
