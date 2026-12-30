# The deer: how it is made

A small red deer of the Barbary kind: stag, hind and calf on one body with 43 bones, the goat's plan (`../goat`), so the same tools and the same drawing carry it. What it is modelled on, with sources and gaps: `docs/animals/DEER.md`.

```
GOATTMP=/some/folder/deer python3 -B tools/animals/deer/export.py /some/folder/deer/out     # 40 s
cp /some/folder/deer/out/deer* game/characters/animals/
python3 tools/astc/press.py animals/deer                                                   # the pressed twins for phones
```
Python needs numpy, pillow, scipy, scikit-image, numba, trimesh, xatlas, fast-simplification.

| File | What it holds |
|---|---|
| `skeleton.py` | Where every bone lies. .70 is 1.10 m at the stag's withers |
| `shape.py` | The flesh: trunk, neck, legs, head, muzzle, the gland slit before the eye. The stag is modelled; hind and calf are drawn from it |
| `parts.py` | Ears, eyes, hooves, antlers (brow tine, middle tine, top fork; no second tine) |
| `fur.py` | The paint, hair by hair: `COATS` holds the colours. **The same numbers stand in `source/main/055zzzzzzzzzz-deer.js`; change both** |
| `coat.py` | The loose hair: the stag's mane, the rump, the brush on the hind shank |
| `export.py` | Writes `deer.json`, `deer.bin` and the two pictures |
| `look_clay.py`, `../look_paint.py` | A look without the game |

**Good to know**
- The antlers hang on the bone `horns`. The game makes that bone larger and smaller (`grow` in the module): none in spring, small on a young stag. Hind and calf have theirs folded away inside the skull.
- The calf's round white spots and the faint ones of the grown are not painted here: the drawing sets them in rows (`TINT` in `055zzzzzzzx-goat.js`), so that one picture serves all three.
- Keep the eye modest. Jessie, on the rabbit's first eye: "scarily huge".
