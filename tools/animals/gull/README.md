# The yellow-legged gull

`gull.py` makes the game's gull from numbers, with the turnstone's builder next door. What it is based on: [docs/research/GULLS.md](../../../docs/research/GULLS.md).

```bash
cd tools/animals/gull && python3 -B gull.py ../../../game/characters/animals    # 20 seconds; --shape: only the models
```

Then raise the `?v=` in `M.load` of `source/main/055zzzzzzzzt2-gulls.js`, or a browser keeps the old bird. See it: `HH.gull16.set(0, { x, y, z, yaw, bank, beat, ph, young })` in the studio holds one still in any moment of its flight; `HH.gull16.still = false` lets them go.

On its feet: `set(0, { x, z, y: null, yaw, stand: 'look' })` (also `hunch`, `preen`, `step`, `tuck`, `cry`, `pick`; `at` = seconds into it); `land(0, x, z, 14, yaw)` starts it on its way down to a place, `leave(0)` sends it up; then `still = false` and `step(1 / 60)` as often as you like. `calm = true`: she and the others don't frighten it. `perch = 0`: none of them comes down.
