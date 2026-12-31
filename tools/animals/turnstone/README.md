# The ruddy turnstone, from numbers to files

```
cd tools/animals/turnstone && python3 -B export.py ../../../game/characters/animals     # numpy and Pillow; about a minute. --shape: only the models
```

It writes `turnstone.json`, `turnstone.bin` (three models), `turnstone-winter.jpg`, `turnstone-breeding.jpg` and `turnstone-relief.jpg`. The game side is `source/main/055zzzzzzzzt-turnstones.js` (`HH.turnstone16`). A bird does not fit the four-legged plan of the goat and the others, so it has its own bones, worked out on the graphics card: trunk, head on a neck that stretches, two legs that reach for their own footprints, a wing of three joints with every flight feather hung on it, a tail that fans. Sources and what was measured on photographs: `docs/research/TURNSTONES.md`. No photograph goes in.

| File | What |
|---|---|
| `shape.py` | the rings of the body (`BODY` is built, `LAID` is the grid the colours are written on), the folded wing's surface, where each of the wing's and shoulder's feathers lies |
| `paint.py` | every feather painted: 8,000 on the body, sixteen that the wing's leaves share, flight feathers, tail, bill, leg. Two dresses in one lay, and the relief with the order in which feathers change |
| `mesh.py` | the three models (29,000 / 2,500 / 360 triangles), each in three parts: only standing, always, only flying. The head of the file says what the 20 bytes of a corner are |
| `export.py` | the files |
