# Lisuna's village, the art pass: handoff

Task 96 on [the work sheet](unfinished-work.md). Branch `claude/happy-thompson-z42r7k`. Place: part 1 on [the map](place-map/README.md), a circle of 44 m round 168, 168. What is remade here and also stands outside is replaced there too (Jessie, 30 Dec 2026).

| Piece | Files | State |
|---|---|---|
| Dragon trees | `055zzzzzzzzc-old-dragon-tree.js`, [DRAGON-TREE.md](research/DRAGON-TREE.md) | live, 1.14.73 |
| Pots, baskets, stones | `055zzzzzzzzd-loose-things.js`, [LOOSE-THINGS.md](research/LOOSE-THINGS.md), `tests/loose-things.cjs` | live, 1.14.76 |
| Everything drawn from flat boxes, the crate, and the two carved stones | `055zzzzzzzzf-carpentry.js`, [CASKS.md](research/CASKS.md), [CARVED-STONES.md](research/CARVED-STONES.md), `tests/carpentry.cjs` | with 1.14.79 |
| The ground round the houses, and walls that are solid where their stones are | `055zzzzzzzs-under-the-bank.js`, `012` (steps go into the earth, stepping stones lie on it), `055zzzzzl`, `038`, `tests/house-ground.cjs` | with 1.14.79 |
| Her eye by a wall | `cameraSolve104` in `025-charlab-96-debug-harness.js` | with 1.14.79 |
| Tools and weapons in the hand, first and third person | `055zzzzzzzzg-tools-in-hand.js`, [TOOLS.md](research/TOOLS.md), `tests/tools-in-hand.cjs` | with 1.14.79 |
| The fires: what they burn in, the flame, the ground round them, their shapes | `055zzzzzzzzh-fire-in-the-wood.js`, `055zzj-fire-look.js`, [FIRE.md](FIRE.md), `tests/fire-in-the-wood.cjs`, `tests/fire-look.cjs` | with 1.14.80 |
| The spring: shelf, pool, water, the ground dug out for it | `055zzzzzzzzi-spring.js`, [SPRINGS.md](research/SPRINGS.md), `tests/spring.cjs` | with 1.14.81 |
| The turf up to the wall of every stone house, gravel where the roof drips | `055zzzzzzzzj-turf-to-the-wall.js`, `012`, `055zzzzz7`, `055zzzzzzzs`, `055zzzzzzw`, [YARDS.md](research/YARDS.md), `tests/turf-to-the-wall.cjs` | with 1.14.82 |
| The ten flowers, seven models each; crushed underfoot, petals, bees, grazing, lavender on the clothes; every old clump on the island replaced | `055zzzzzzzzk-flowers.js`, `055zzzzzzzzl-flowers-live.js`, and small changes in `055zzzzz3`, `055zzzzz4`, `055zzzzz5` (own sheet, petals, `lie16`), `055zzzzz5b` (`more`), `055zzzzzzw` (`short`), `055zzzzzzzs` (`rocks16`), [FLOWERS.md](research/FLOWERS.md), `tests/flowers.cjs` | with 1.14.84 |
| Two trails a stride apart are one trail, no strip of grass between | `055zzv-worn-paths.js` (`joinNear`), [WORN-PATHS.md](WORN-PATHS.md), `tests/one-trail.cjs` | with 1.14.87 |
| The places where people work: hide, clay, net, rush, carving, wall, heap, quern, herbs, of real pieces on the slope; a bundle of rush that flies; field stones of the same rock as the houses | `055zzzzzzzzm-work-places.js`, `055zzzzzzzzd` (`also`, `rushes`), `055zzzzzzzzf` (rock, skin and earth in its surface), `012` (hand stone), [WORK-PLACES.md](research/WORK-PLACES.md), `tests/work-places.cjs` | with 1.14.89 |
| Dropped logs, stones, coal, ore, sticks, goods, and the logs on her shoulder: real shapes and weights | `055zzzzzzzzn-dropped-things.js` (`HH.drop16`), `001-physics.js` leaves its box out, [WORK-PLACES.md](research/WORK-PLACES.md), `tests/dropped-things.cjs` | with 1.14.89 |
| A heap by the door of a lived-in house: ash, limpet shells, a broken pot, bones | `055zzzzzzzzo-door-heaps.js` (`HH.heap16`), its surface in `055zzzzzzzzf-carpentry.js` (`mdSk16`), [YARDS.md](research/YARDS.md), `tests/door-heaps.cjs` | with 1.14.90 |
| Nettle and mallow behind the lived-in houses, where the ground is rich; a nettle stings bare skin, more on the legs she walks through it with, and the sting fades | `055zzzzzzzzk-flowers.js` (kinds and places), `055zzzzzzzzl-flowers-live.js` (`sting`), [YARDS.md](research/YARDS.md), [FLOWERS.md](research/FLOWERS.md), `tests/flowers.cjs` (`PART=corner`) | with 1.14.90 |
| Moss on the spring's stones: dark, in cushions, only where it is wet | `055zzzzzzzzi-spring.js`, `tests/spring.cjs` | with 1.14.90 |
| Each house its own: what stands at each wall, moss, soot, ochre; the Shuttered House with half a roof and the tally marks, the Empty House as a ruin with seven seats and six bowls | `055zzzzzzzzp-each-house.js` (`HH.each16`), hooks in `055zzzzz7-homes.js`, `012-v82`, `055zzzzz1-stone-skins.js`, `055zzzzzzh-rooms.js` (`OWN`, `OPEN`), [HOUSES-OUTSIDE.md](research/HOUSES-OUTSIDE.md), `tests/each-house.cjs` | with 1.14.91 |
| Weather that leaves marks: rain, wet ground, puddles, drying, drips, snow, the sound of it | `055zzzzzzzzq-weather-marks.js` (`HH.marks16`), `L116WET` in `031`, `pud16` and `sky16` in `038`, leaves and bark in `055zzzzz5-leaf-light.js`, the old cubes off in `007` | with 1.14.92 | `tests/weather-marks.cjs`; [what is known](research/WEATHER-MARKS.md); hold a weather with `HH.marks16.set(film, puddles, rain, snow)`, let go with `set(null)` |
| How people walk through the village: lines, turns, room for one another, no wading | `055zzzzzzzzr-among-people.js` (`HH.among16`), dear leaps in `findPath` (`002`) | with 1.14.93 | `tests/among-people.cjs`; [what is known](BODY-PHYSICS.md#people-among-people-31-dec-2026) |
| The goats' pen as a goro of dry stone | `055zzzzzzzzs-goat-pen.js` (`HH.pen16`), standing slots 40 to 60 in `055zzzzzzzzm` | with 1.14.95 | `tests/village-small.cjs`; [what is known](research/WORK-PLACES.md#the-goats-pen) |
| Slopes: soil among grass, ground cover drawn farther, field stones as dark as basalt | `g9grass` in `038`, `GC82` in `012`, `rock820-2` in `055zzzzz8` | with 1.14.95, whole island | cost of the farther cover: about a tenth more corners in the busiest view, no more pictures or draws |
| Pine bark, bracken, ochre on doorposts | `055zzzzz5-leaf-light.js`, `skHome` in `055zzzzz1` | with 1.14.95, whole island | [PLANTS.md](PLANTS.md) |
| What is tied to the sacred dragon tree: dyed thongs, on the wood with every model; its roots begin thin | `055zzzzzzzzc-old-dragon-tree.js`, `DRAGON_TREE.inst` in `055zzb` | with 1.14.95 | [DRAGON-TREE.md](research/DRAGON-TREE.md#what-is-tied-there-31-december-2026) |
| The ring of stone seats round the common fire, goatskins with the hair on, hewn ends on every log, pots built up by hand | `055zzzzzzzzt-fire-seats.js` (`HH.seats16`), `mdSk16` in `055zzzzzzzzf`, `lzSk16` and `shade` in `055zzzzzzzzd`, `055zzzzzzzzm` (`rad`), [WORK-PLACES.md](research/WORK-PLACES.md), [LOOSE-THINGS.md](research/LOOSE-THINGS.md), `tests/village-small.cjs` PART=seats | with 1.14.96 |
| A Keilan word for every plant and thing made here, 77 words, and 78 lines in which people use them | `055zzzzzzzzu-village-words.js` (`HH.vwords16`), `tools/keilan/`, [VILLAGE-WORDS.md](research/VILLAGE-WORDS.md), `tests/village-words.cjs` | with 1.14.96 |
| Shapes of the old island cleared when a new one is made | `055zzzzzzzy-solids.js`, `tests/story-after-story.cjs` | with 1.14.79 |
| Throwing stones | `055zzzzzzzze-throwing.js` | in the game but off (`?throw=on`), not tested |
| Finding what floats | `tools/place/floating.cjs` | works; the village is clean |
| The workbench; `--who .4,.35` says which code painted that point of the picture | `tools/place/bench.cjs` | works |

## How it is worked

1. Look at the place in [the studio](STUDIO-GUIDE.md) from fixed cameras, before and after.
2. `node tools/photo/shoot.cjs --page tools/place/floating.cjs` lists what touches nothing.
3. Research, build, collision with it, a test on the controller, pictures looked at, briefs, `main`.

## What to watch when you build something that stops a body

`HH.solid16.more.push(f)` lays shapes for what you built. `standOK` asks them while a story is being laid out: beds, parcels, people. So after any new shape run `node tests/story-after-story.cjs` (a minute, no browser). Tests of the story that name no `SEED` play on another island every time: give `SEED=905357006` when you compare two runs.

## Stones on a slope

Two sorts of stones lie about, and both hung in the air on slopes until 1.14.79. The larger loose ones (`SC82`, module 012) were seated in the slope, and then module 048, which wraps `gcValid82` later, put each back on top of the ground: a fix has to sit after the last module that writes the same value (now `055zzzzzzzs`). The small ones baked into the ground (000, `meshChunk`) were laid at the mean height of their square metre: on a slope that is up to half a metre off. Ask for the ground **where the thing lies**, not for its square. And where a rock face is carved the drawn ground lies lower than the land's corners say, so `055zzzzzzzs` lets each down once its piece of ground is finished: `HH.rooted16.at(x, z)` is the ground one sees. `PART=stones node tests/house-ground.cjs` looks at every one of both sorts near the village.

## Still to mend, seen in the pictures

- People's own boxes: staff, log and stool in villagers' hands (`b106Geo` in `025`), lances and clubs of 013, dropped tools and tool pictures in the menu.
- Far trees fade in and out as a dither grid (from below: black specks in the sky).
- A dark square patch on the path below the dragon tree, hard white and black patches on a stone near (193, 164), a dotted light line along the Potter's paving, a pale stone beside the mat near (160.5, 181).
- Grass blades growing through bowls; the terrace wall at (187, 145) regular as brick; white tiles on the stream (155, 135); tufts on roofs seen from above.
- Loose door frame and red tiled floor for a few frames until a room is made.
- Villagers' feet flat and orange; Hesa's head blocky from close by (before 1.14.94, look again).
- Not looked at yet: fog, wind and sound by ear, petals and bees, August, a real phone.
- No bug: a seated person's cape that stands up stiff. The cloth starts afresh after any picture slower than half a second, which happens on the test machine only; at full speed it falls within a second.

## Next

Part 1 of the map is walked and mended but for the list above. [PLACE-PASS.md](PLACE-PASS.md), the guide for the other places, is written, with `tools/place/walk.cjs`. Then throwing (written, off: `?throw=on`; test and arm pictures missing). Jessie plays the village on the phone next and gives this agent another part of the island.
