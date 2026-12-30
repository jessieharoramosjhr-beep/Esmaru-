# The ash wolf: how it is made

Long-legged and grey, 66 cm at the shoulder: dog, she-wolf and cub on one body with 43 bones, the goat's plan (`../goat`), so the same tools and the same drawing carry it. What it is modelled on, with sources and gaps: `docs/animals/WOLVES.md`.

```
GOATTMP=/some/folder/wolf python3 -B tools/animals/wolf/export.py /some/folder/wolf/out     # 30 s
cp /some/folder/wolf/out/wolf* game/characters/animals/
python3 tools/astc/press.py animals/wolf                                                   # the pressed twins for phones
```
Python needs numpy, pillow, scipy, scikit-image, numba, trimesh, xatlas, fast-simplification.

| File | What it holds |
|---|---|
| `skeleton.py` | Where every bone lies. `GAPE`: from how far forward the mouth is cut open |
| `shape.py` | The flesh: deep narrow chest, long legs, paws, head and muzzle |
| `parts.py` | Ears, eyes, claws, and `teeth()`: incisors, canines, cheek teeth, tongue, the roof and the floor of the mouth |
| `fur.py` | The paint, hair by hair: `COATS` holds the colours. **The same numbers stand in `source/main/055zzzzzzzzzzz-wolf.js`; change both** |
| `coat.py` | The loose hair: ruff, back, cheeks, belly, the brush of the tail |
| `export.py` | Writes `wolf.json`, `wolf.bin` and the two pictures |
| `look_clay.py`, `../look_paint.py` | A look without the game |

**Good to know**
- **A mouth that opens wide needs cutting.** The goat's skin runs across the closed lips, and stretches like cloth when the jaw drops. With `GAPE` in the skeleton the shared export gives every point in front of it to one jaw or the other and takes the skin between them out. `teeth()` then fills the mouth. Both are used if they are there, so the next hunter (lynx, seal, rat) only needs the same two.
- Teeth stand in the flesh of the other jaw while the mouth is shut. Too long or too far out, a canine shows through the lower lip.
- No whiskers: drawn as cards they became a black tuft from two metres off.
- Keep the eye modest, and the dark ring round it narrow. Jessie, on the rabbit's first eye: "scarily huge".
