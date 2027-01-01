# The pale east shore and the south woods: handoff

Parts 9 and 10 of [the map](place-map/README.md), work sheet row 99. Branch `claude/funny-franklin-6t8n4x`. Stopped on 1 January 2027, about 03:35 UTC, because Jessie said so: "tell all the agents to get to a good stopping point, and stop. Even if they're not finished, to just like put it on the tracker and we'll continue tomorrow."

## The state it is in

The branch is built. The game starts from it without page errors, and the new modules report none (`MOUTH16`, `CAVEROCK16`, `HH.loose16`, `HH.paleMouths16`, `HH.southDead16`, `HH.dead16`: `.err` empty).

**No test has been run on this state: not the new ones, not the regressions, nothing on the controller.** So none of the code is on `main`. What is said to look right below was looked at in single pictures of the running game.

The branch also holds row 100's cave work as of `a4361b999`, which is not on `main` yet either.

## Built and seen

| What | Where | Seen |
|---|---|---|
| The mouths at 212,256 and 252,203 run into the cliff: no black frame, no hole | `055zzs`, `055zzzzzk` (`CAVEROCK16.inward`) | good at both |
| Real cinders, black and rusted, among the painted ones | `055zzzzzzzzd` (`stone8`, `stone9`) | good at 222,236 |
| Cinders lie on the ledges of the rock that stands among them | `038` (`gCv`) | better; one pale tongue of rock at 221,238 still ends sharply |
| Laurel bark and the shoots at the foot | `055zzzzz5`, `055zzzzz4` | good close up |
| The cave houses' stone walls and floors | `055zzzzzzzzk9` | good at 205,220 and 238,168 |

## Built, not looked at

- Skeletons in the two tubes and three chambers: `055zzzzzzzzx2-tube-dead-south.js`. 18 were laid, none without a place, 0.6 ms for the slowest step. Counted, never photographed.
- The Pale Ones of the water: `person(d, { wet: 0..1 })` in `055zzzzzzze`. Row 100 wants to use it for the stream.
- The tube's rock going grey toward the light (`055zzs`). In the last picture of 212,256 the wall is still big brown flakes with bright edges, so it does little there.
- The three plants of the dry coast on their page in the build book.

## Known faults

- `tests/dry-coast.cjs`, part place: "0 looked at from close by, 0 not on the ground". The close check never sees a plant as standing (`stands(p)`, `q.ok[i]`).
- The Pale Ones at the mouths: one looked like a dark garment on stick legs at 252,203; some are cut off at the knees by the floor; the hair is grey and shiny like a cap. Castilian clothes for them are missing (they are on `claude/serene-gauss-3elky8`).
- The ground under the eaves of the cave houses is black in the shade. Not compared with Lisuna's village yet; `055zzzzz9-village-light.js` is the place to look.
- From the walk, still open: a grey stretched slab at about 180,258 and another at 205,232; pale planks at 277,195; hard-edged dark sand before the east mouth (253 to 262, 196 to 206); a straight-cut cliff edge behind 265,199; something cream behind the laurel at 138,222; tamarisks with leaves too big at 12 to 15 m; bright green balls at 180,258; sand and white slivers at the cave at 270,171.

## Next, in this order

1. Merge `origin/main` and, if it is out by then, row 100's work. In `055zzs` and `055zzzzzk` this branch's version of the land mouths wins; row 100 agreed. Their water Pale (`055zzzzzzzzz-water-pale.js`) need `055zzzzzzze` and `055zzzzzzzzk8` from here.
2. Build, then one at a time in the background: `node tests/cave-villages.cjs`, `node tests/pale-mouths.cjs` (parts who, day, dead, night, pad, bones, keep, look), `node tests/dry-coast.cjs`. Look at `qa/`.
3. `node tools/perf/shader-book.cjs` (`038`, `054k`, `055zzzzz5`, `055zzs`, `055zzzzzk`, `055zzzzzzze` changed), then the regressions of CLAUDE.md section 6 and the cave, plant and Pale tests.
4. What passes goes to `main`, piece by piece: dry coast plants and cinders first, they need nothing of row 100's.
5. Then the known faults above, bats and ferns for the tubes ([CAVE-LIFE.md](research/CAVE-LIFE.md)), after pictures beside the ones from before, the briefs, and the two parts to `done` on the map.

Research so far: [PICON](research/PICON.md) · [DRY-COAST](research/DRY-COAST.md) · [CAVE-LIFE](research/CAVE-LIFE.md) · [CAVE-VILLAGES](research/CAVE-VILLAGES.md) · [PALE-SKIN](research/PALE-SKIN.md) · [SHORE-AND-WOOD-PLANTS](research/SHORE-AND-WOOD-PLANTS.md) · [SEA-CAVE-MOUTHS](research/SEA-CAVE-MOUTHS.md).

## For Jessie to decide

Row 97's new plants are in the build book on `main`; the three of the dry coast are in it on this branch. Not in it: the spring, the work places, the heaps at the doors, the seats round a fire, the pens. Should they go in too?
