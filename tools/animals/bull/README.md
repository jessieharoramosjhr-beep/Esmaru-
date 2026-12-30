# The black bull, from bones to files

One command makes everything the game reads (about 30 seconds):

```
cd tools/animals/bull && python3 -B export.py ../../../game/characters/animals   # needs what the goat needs
```

It writes `bull.json`, `bull.bin`, `bull-paint.jpg` and `bull-coat.jpg`. The game side is `source/main/055zzzzzzzz-bull.js` (`BULL16`), on the
shared part `HERD16` in `055zzzzzzzx-goat.js`. What it is modelled on, with sources: `docs/animals/BULLS.md`. The files are laid out as the
goat's (`../goat/README.md`).

| File | What is the bull's own |
|---|---|
| `skeleton.py` | the same 43 bones in the same order, at two fifths of its size (.70 = the withers); the bone `beard` is the dewlap and hangs on the neck, the tail hangs. Bull, cow and calf |
| `shape.py` | the body: high shoulder, crest, heavy neck, dewlap, slim hind part, cloven hooves, purse |
| `parts.py` | horns of 70 cm: out, forward, in and up; ears, eye |
| `fur.py` | the paint: black, a pale line down the back, a pale ring round the muzzle, the bare black nose, curls on the forehead; cow and calf chestnut |
| `coat.py` | loose fur: 20,720 tufts, forehead curls, crest, fringe under the belly, the brush of the tail, heels |
| `export.py` | runs the goat's |
