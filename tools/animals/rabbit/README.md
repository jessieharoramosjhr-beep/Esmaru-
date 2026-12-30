# The rabbit, its young and the dune hare, from bones to files

One command makes everything the game reads (about 20 seconds):

```
cd tools/animals/rabbit && python3 -B export.py ../../../game/characters/animals   # needs what the goat needs
```

It writes `rabbit.json`, `rabbit.bin`, `rabbit-paint.jpg` and `rabbit-coat.jpg`. The game side is `source/main/055zzzzzzzzz-rabbit.js` (`RABBIT16`), on the
shared part `HERD16` in `055zzzzzzzx-goat.js`. What it is modelled on, with sources: `docs/animals/RABBITS.md`. The files are laid out as the
goat's (`../goat/README.md`).

| File | What is the rabbit's own |
|---|---|
| `skeleton.py` | the same 43 bones in the same order, at four times life size (.56 = the hips); the bones `horns` and `beard` are free: `horns` carries the tip of the nose (`NOSE`). Rabbit, hare and young |
| `shape.py` | the body: round rump, deep haunch, long hind foot, soft paws, short round head, cheeks, split lip |
| `parts.py` | the ears, an open leaf rolled to a tube at the root; the eye |
| `fur.py` | the paint: banded hair, rusty nape, white belly, dark tips; `ears` paints both sides of the ear. The coats' numbers are the same as in `RABBIT16` |
| `coat.py` | loose fur: coat, face, fluff on breast and rump, the scut, whiskers and brow hairs (stiff, `k` = .498, which is 1 in the game) |
| `export.py` | runs the goat's |

Look at it: `node tests/rabbit-look.cjs` (character room), `node tests/rabbit-world.cjs` (the island).
