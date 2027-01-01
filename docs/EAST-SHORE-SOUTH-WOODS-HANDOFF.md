# The pale east shore and the south woods: handoff

Parts 9 and 10 of [the map](place-map/README.md), work sheet row 99, branch `claude/funny-franklin-6t8n4x`. How far it is this minute stands in that row; here is what there is, how it works and what is left.

## In the game since 1.14.98, and what is not (1 Jan 2027, 05:30 UTC)

Jessie, 1 Jan: "Stop all work right now. If it's unfinished, push it to the side branch that's in Maine. If it's finished, push it to the main gate." So what had passed its own test went into the game, and the rest to `source/unfinished/`, where players do not get it:

| Not in the game | File in `source/unfinished/` | What is missing |
|---|---|---|
| The plants of the dry coast | `055zzzzzzzzk7-dry-coast.js` | `dry-coast` PART=use,stop: last full run 7 failures. One Y press opened a list of two things and blocked what followed; the test now picks plants that are the one thing in reach, and has to be run again. Verode: once its button showed while a slope lay between her eye and the plant, so Y did nothing |
| The hare's-foot fern of the landward mouths | `055zzzzzzzzk7b-cave-fern.js` (needs the file above) | the whole picture goes black from about 1.5 m. The mesh has no bad numbers in any look; not looked at yet: her place in the rock when set down by script, the sheet, the field of view |
| Nobody is thrown out of a sea cave by a swell | `055zg-coast-hazards.js` | `dry-coast` PART=caves has to be run again |
| Brief pages for those plants | `dry-coast-brief-pages.json` | `lead_page.py` when they go into the game |

To go on: `python3 build.py --unfinished 055zzzzzzzzk7-dry-coast.js,055zzzzzzzzk7b-cave-fern.js,055zg-coast-hazards.js`, then `PART=use,stop node tests/dry-coast.cjs`.

## What there is

| What | Where | Test | Research |
|---|---|---|---|
| Young lava, cinders in the ground and on ledges, cinders one can pick up | `038` (`gCv`, `stl`), `055zzzzzzzzd` (`stone8`, `stone9`) | `loose-things` | [PICON](research/PICON.md) |
| **Not in the game:** sweet tabaiba, verode, white broom, driftwood: their year, their uses, their collision | `source/unfinished/055zzzzzzzzk7-dry-coast.js` | `dry-coast`, `plant-book` | [DRY-COAST](research/DRY-COAST.md) |
| Laurel bark, shoots at the foot, light through leaves | `055zzzzz4`, `055zzzzz5` | `shore-plants`, `plant-uses` | [SHORE-AND-WOOD-PLANTS](research/SHORE-AND-WOOD-PLANTS.md) |
| The mouths of the caves and the skin of the rock inside | `055zzs`, `055zzzzzk` (`CAVEROCK16.inward`) | `caves-look`, `caves-play` | [SEA-CAVE-MOUTHS](research/SEA-CAVE-MOUTHS.md) |
| Pale Ones made by the character customization | `055zzzzzzze-pale-made.js` (`HH.paleMade16`) | `pale-mouths`, `pale-bodies` | [PALE-SKIN](research/PALE-SKIN.md) |
| The Pale at the mouths and the dead they left | `055zzzzzzzzk8-pale-mouths.js` (`HH.paleMouths16`) | `pale-mouths` | [PALE-FEEDING](PALE-FEEDING.md) |
| Skeletons in the two tubes and three chambers | `055zzzzzzzzx2-tube-dead-south.js` (`HH.southDead16`) | `pale-mouths`, part bones | [THE-DEAD-IN-THE-CAVES](research/THE-DEAD-IN-THE-CAVES.md) |
| A little village by each mouth (new games) | `055zzzzzzzzk9-hamlets.js` (`HH.hamlet16`) | `cave-villages` | [CAVE-VILLAGES](research/CAVE-VILLAGES.md) |
| The spring, work places, seats, goat pen and door heap in the Build Book | `055zzzzzzzzt3-yard-book.js` (`HH.yardBook16`) | `yard-book` | [WORK-PLACES](research/WORK-PLACES.md), [YARDS](research/YARDS.md), [SPRINGS](research/SPRINGS.md) |

`hamlet16` and `paleMouths16` work from the list of cave mouths, so a new cave gets its village and its people without further work.

## Waits for Jessie

The Originals lived in the caves and in the little villages by the mouths before the sickness, and the Pale at the mouths are mostly they. That is our reading, not Jessie's word.

## Mistakes worth knowing

- A bush that stops a body took itself for a stone when it looked for its own footing: half of the tabaibas were never drawn and still stopped people. `shorePlants16.seating` is true while a footing is looked for; whatever adds collision to plants asks it.
- One twig over its mouth kept a time cave closed for a whole game (`054i`, leaves now count as soil).
- Photographed within a second of arriving, a cave looks full of holes: the far chambers are still being made. Give it ten seconds.
- **Plants stood elsewhere after a load (1 Jan 2027).** The earth heaped round houses is folded into the height map in the first second of play (030, `st116Settle`). Whatever is laid out from `terrainHeights` before that is laid out differently after a load. The shore plants are now sown once more when it is done. A test that loads inside the page has to call `HH.story116.settle()` itself, as a real load does.

## Left

- **The Pale at the mouths:** the hair is grey and shiny like a cap; some are cut off at the knees by the floor; clothes of the Castilians for them lie on `claude/serene-gauss-3elky8`; that they eat one another in play is made with row 100.
- **The villages:** goat rings, and paths worn from the doors to the mouth.
- **The tubes:** ferns at the mouths and insects in the rock ([CAVE-LIFE](research/CAVE-LIFE.md)); the inner wall of the tube is still big brown flakes.
- **Bats, in the game (1 Jan, 05:15):** `source/main/055zzzzzzzzv2-bats.js` (`HH.bats16`, `?bats=off`), `tests/bats.cjs` (17 of 17). Two to four places beyond the last of the Pale, one to three at each, nine at most. They hang, shiver awake in a light, fly and hunt at dusk; each has a face and shades the rock behind it (they stand in the list `HH.deep16.still`).
- **Waves and caves:** the heavy set of a swell (`055zg`, `coastSlow`) threw people out of the sea caves, because it asked for the height of the hill instead of theirs. Since 1 Jan it reaches four metres up a ledge at the most and nobody who has rock overhead. Test: `tests/dry-coast.cjs`, PART=caves. **The mend is not in the game:** it lies in `source/unfinished/055zg-coast-hazards.js`; `tests/coast-hazards` passes with it, `dry-coast` PART=caves was cut off before it could say so.
- **Seen on the walk:** a grey stretched slab near 180,258 and another at 205,232; pale planks at 277,195; hard-edged dark sand before the east mouth (253 to 262, 196 to 206) and a straight-cut cliff edge behind 265,199; something cream behind the laurel at 138,222; tamarisks with leaves too big at 12 to 15 m; bright green balls at 180,258; sand and white slivers at the cave at 270,171.
