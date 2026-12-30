# The horse: how it is made

30 Dec 2026, work sheet 91. Research: [docs/animals/HORSES.md](../../../docs/animals/HORSES.md). In the game: `source/main/055zzzzzzzy-horse.js` (`HORSE16`).

```
cd tools/animals/horse
HORSETMP=/tmp python3 export.py            # everything, about 30 seconds: game/characters/animals/horse.bin, horse.json, horse-paint.jpg, horse-coat.jpg
HORSETMP=/tmp python3 export.py /tmp/o --quick     # coarse, into another folder, to try something
python3 preview.py /tmp/horse-all.npz out.jpg bay close   # looked at without the game
python3 ../../astc/press.py                # afterwards: the pressed twins of the two pictures (iPhones)
```
Needs numpy, scipy, numba, scikit-image, pillow, xatlas, bpy. Then `python3 build.py` and `node tests/horse-look.cjs`.

| File | What is in it |
|---|---|
| `skeleton.py` | The 45 bones at rest and the measures of the body. Places are x to its right, y up, f forward, in metres |
| `shape.py`, `clay.py` | The body as soft solids that melt into each other: bones, muscles and hollows by name. Change a muscle here |
| `parts.py` | Ears, eyes, lashes |
| `coat.py` | Which way the hair lies and how long it is; the loose short hair; mane, tail, forelock and fetlocks as locks that fell over the body once |
| `fur.py`, `paintlib.py` | The paint, hair by hair, colour only. `zones` says where dark points, pale places, soot and bare skin are |
| `tack.py` | Saddle, blanket, girth, stirrups, bags, bridle, harness and the wooden stand, laid on the body that is there, so they fit it; and what a saddle is made of and with: `bars`, `bow1`, `bow2` (the tree, piece by piece), `knife` (the two-handled shave), `needle`, `thread`, `straw`, `gauge` (the green stick) |
| `export.py` | Half a body made, thinned to three finenesses, unfolded, mirrored, weighted to the bones, packed |
| `look.py`, `preview.py` | To look without the game |

## The bytes

`horse.json`: `v` (goes behind every address, so an old copy is never used), `off` (each list: where it begins, how many), bones and joints, `seat`, `rein` (where the bit is), `tacklow` (how far the saddle's lowest edge hangs). Lengths are whole numbers times 14,000 to the metre.

| List | Bytes each | In it |
|---|---|---|
| `shared` | 24 | place on the picture (2 x 16 bit), how the hair lies (4 x 8), bones (4), weights (4), eight numbers on what is there: lid, eye, ear, hoof, ... |
| `riding`, `cob` | 12 | place (4 x 16 bit), outward (4 x 8). One plan and one list of triangles serve both bodies |
| `short`, `shortcob` | 28 | one loose hair each, drawn many at a time |
| `lriding`, `lcob` | 36 | the long locks, with the place they grow from, so that they can swing |
| `triding`, `tcob` | 24 | the tack |
| `i0` `i1` `i2` | 2 | the body's triangles: near, from 7 m, from 24 m |

## Rules

- No shade in the paint: the game's light does that (Jessie, 30 Dec).
- The horse is bare. Whoever draws it says what it wears (`saddle`, `blanket`, `bags`, `bridle`, `halter`, `harness`), and the saddle can stand by itself: `HORSE16.saddle({x, y, z, yaw, on: 'stand'})`.
- Photographs were measured and are not here: reference pictures show the look, they are not art of ours.
