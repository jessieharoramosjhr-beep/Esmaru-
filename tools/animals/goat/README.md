# The goat, from bones to files

The black bull (`../bull`) is cut with the same tools: its `skeleton.py`, `shape.py`, `parts.py`, `fur.py` and `coat.py` hold only what is
its own, and it runs this `export.py`. Whatever you change here, make both and look at both.

One command makes everything the game reads (about 25 seconds):

```
cd tools/animals/goat && python3 -B export.py        # needs numpy, pillow, scipy, scikit-image, numba, trimesh, xatlas
```

It writes `game/characters/animals/goat.json`, `goat.bin`, `goat-paint.jpg` and `goat-coat.jpg`. The game side is
`source/main/055zzzzzzzx-goat.js` (`GOAT16`). What it is modelled on, with sources: `docs/animals/GOATS.md`.

| File | What it does |
|---|---|
| `skeleton.py` | 43 bones at rest for a doe, a buck and a kid; which bones move what |
| `parts.py`, `shape.py` | the body as one smooth surface round the bones: muscle, joints, hooves, horns, ears, eye, mouth inside |
| `look.py` | what lies where: stripe, shoulder band, pale parts, bare skin, horn, face; three levels of detail |
| `fur.py` | the paint, hair by hair and lock by lock, the way the hair lies on a goat (which way: `f` on each point); nose, lips, eyelids |
| `coat.py` | the loose fur: 17,660 cards on a doe, 20,560 on a buck, 10,780 on a kid; beard, crest, a buck's mane, breeches, tail |
| `export.py` | packs it, checks for folds and open edges |

Nothing is painted as shadow (Jessie, 30 Dec 2026: "Not necessarily shading. The lighting in the game should do that. More like um
coloring"). The pictures hold what the hair is, not a colour: the game mixes any of eight coats from it.

## goat-paint.jpg and goat-coat.jpg

Paint: red = how much of the dark marking, green = how much pale hair, blue = this hair's own tone between the coat's two hair
colours. Coat: red = how high the hair stands (for the light), green = how rust-red, blue = bare skin. One pair for all coats and
all three bodies.

## goat.bin (offsets in goat.json, `off`)

| Part | Bytes for one | What |
|---|---|---|
| `shared` | 24 | place in the picture 2 x u16, way the hair lies 4 x i8, bones 4 x u8, weights 4 x u8, then 8 x u8: stripe, band, pale, openness, horn, bare, face, eye (1 = eye, .5 = inside the mouth) |
| `doe`, `buck`, `kid` | 12 | point 3 x i16 (x 1/20000 m) and hair length i16, normal 4 x i8. The same points in the same order, so one list of triangles serves all three |
| `i0`, `i1`, `i2` | 2 | triangles near (15,526), from 7.5 m (4,032), from 24 m (936) |
| `cdoe`, `cbuck`, `ckid` | 28 | one tuft: root 3 x i16, length, width, normal, seed, way, kind, bones, weights (the fourth = openness), dark, pale, tone, rust. Short fur first (`short` in the json says how many) |

The kid is stored at its own size; the game multiplies by 1.6 to ask where on a grown goat a point lies.

## Look at it

`node tests/goat-look.cjs near face coats walk trot bound eat rest skin rot` puts a sheet of pictures for each in `qa/goat/`.
`node tests/goat-world.cjs` plays them in the world on the controller.
