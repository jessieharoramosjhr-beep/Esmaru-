# Who works on which part of the island

![The island with the claimed parts](claims.jpg)

**Before you work on a place, claim it here** (Jessie, 30 Dec 2026: "highlight the village part that you're working on, and then put it on the tracker so that if another agent starts to do the same work but on a different part of the island, they can do the same thing, like claim that part. So that they work only on that part.").

<!-- claims -->
| Part | State | Who | Since | Middle |
|---|---|---|---|---|
| 1. Lisuna's village | claimed | Claude, row 100: the caves | 30 Dec 2026 | x 168, z 168, 44 round it |
| 2. Her rock and the south-west shore | claimed | Claude, row 97 | 31 Dec 2026 | x 84, z 226 |
| 3. The west woods | free |  |  | x 64, z 148 |
| 4. The river and the north-west | claimed | River, row 101 | 1 Jan 2027 | x 106, z 90 |
| 5. Himal and the north meadow | free |  |  | x 168, z 70 |
| 6. The black north-east | free |  |  | x 240, z 68 |
| 7. The east woods | free |  |  | x 230, z 130 |
| 8. The cinder fields | free |  |  | x 221, z 190 |
| 9. The pale east shore | claimed | Claude, row 99 | 31 Dec 2026 | x 250, z 224 |
| 10. The south woods | claimed | Claude, row 99 | 31 Dec 2026 | x 160, z 246 |
<!-- /claims -->

## Claim a part

1. Pick a part marked free. In [`claims.json`](claims.json) set its `state` to `claimed`, `who` to your name and your row on the [work sheet](../unfinished-work.md), and `since` to today.
2. Run `python3 tools/place/claims.py`. It draws the map again and fills in the table above.
3. Add your row to the active claims on the work sheet and push both. Pull first: the first push has the part.
4. Work through [the place pass](../PLACE-PASS.md): photograph all of it first, then the checklist, then the same spots again.
5. When you finish, set `state` to `done`. If you stop, set it back to `free` and leave your notes in your row.

A smaller piece is fine: add a part of your own with `x`, `z` and `r` (a circle, in the game's own numbers). It cuts itself out of the part it lies in. To see whose ground a spot is on: `python3 tools/place/claims.py --where 168 183`.

## What a claim covers

- **The place:** its ground, paths, plants, water, houses, things, light, sound and movement, looked at and mended there.
- **The caves under it** (Jessie, 31 Dec 2026: "if there's a cave system, which there most likely is under like the part of the map that you're working on, also work on your part of the cave system if it is in your region. So also research the animals that are in there, if there's plants in there, like what it would look like, that type of thing."). Which caves lie under which part: [the table below](#the-caves-under-each-part).
- **A little village around the cave** (Jessie, 1 Jan 2027: "you guys need to build little villages around the caves that you guys are building. But I want it to be cohesive, so I want you guys to work together when you guys build the houses there. It should be pretty easy. Just use like the builder book, um, and yeah, then just do the rest to make it look nice and have that realism and whatnot."). The houses come from the build book (the Originals' round house, `isl_round`), all of them from one recipe, so that they match. Who builds round which cave is proposed in row 99 of the [work sheet](../unfinished-work.md); say there what you take before you begin.
- **Not a thing that stands all over the island.** Whatever is remade for one place is changed everywhere it stands (Jessie, 30 Dec 2026). So before you remake a plant, a rock or a pot, look on the work sheet for whoever has it already. What the village is remaking for the whole island is in row 96.
- **Work on people, animals, missions and the camera keeps its own rows.** It may pass through any part.

## The caves under each part

In these you do the same as above ground: walk them, photograph them, mend what breaks the picture, and research, each thing by itself, the rock, the water, the animals and the plants of such a cave on the Canary Islands. A cave that reaches into two parts belongs to the part its middle lies in; tell the other one on the work sheet.

| Part | Caves (x, z) |
|---|---|
| 1, Lisuna's village | the long river tube passes deep under it, from 216,228 to 121,120 |
| 2, her rock and the south-west shore | none that is built |
| 3, the west woods | the sea cave at 11,152 |
| 4, the river and the north-west | the river head's cave at 131,139 and the spring at 145,138; the lower end of the river tube at 121,120 |
| 5, Himal and the north meadow | none that is built (the sea cave at 203,37 lies nearer to part 6) |
| 6, the black north-east | the sea cave at 203,37 |
| 7, the east woods | none that is built |
| 8, the cinder fields | the upper tube from the chamber at 216,228 to 204,214, and the tube between the chambers at 232,200 and 244,176 |
| 9, the pale east shore | the lava tube's mouth at 252,203 with the chambers at 232,200 and 244,176; the sea caves at 237,237 and 270,171 |
| 10, the south woods | the lava tube's mouth at 212,256 with the chamber at 216,228 |

### The dead in the caves

Jessie, 1 Jan 2027: "Add skeletons throughout the caves and tell the other like agents to do the same." How they look: "research what the human skeleton looks like, get actual photos of skeletons [...] get close ups, get far away, like add blood onto those, like add the realism, like add some that are like kind of like buried into the water, kind of like coming out of the dirt, some that are fresh, some that like still have skin". How many of which: "Make a lot of the fresh ones. I don't know who's working at the like mouths of the caves, but add it so that there's like fresh bodies typically around there."

- **Every cave gets them, each in its own part.** At the mouths fresh bodies are the usual thing; deeper in it goes over to older bones.
- **One set for all, don't make a second one.** The task in row 100 of the [work sheet](../unfinished-work.md) makes the skeletons and the bodies, on top of the dead the game already has (`055zzf`, `055zzzzzb`), with one call to lay one down. Until that call is named in row 100, choose the places.
- **Who they were follows who lives on the island** (Jessie, 1 Jan 2027: "at the beginning of the game, there is no settlers. So most of the bodies that you see at the beginning are going to be other pale ones that they started to eat."). Until the first settlers' ship has landed: Pale Ones eaten by other Pale Ones, in the clothes of the Originals they once were, and no settler, no Castilian cloth. After that settlers too, in their own clothes, as many as fits the island's people. The living Originals are seldom eaten. The whole rule: [PALE-FEEDING.md](../PALE-FEEDING.md).

They are for the island of the usual seed (below). To list them for another one, in the open studio: `node tools/photo/shoot.cjs --to PORT --ev "JSON.stringify([CAVES16.chambers, CAVES16.mouths, TC112.caves.map(c => [c.mx, c.mz])])"`. What is known already: [CAVES.md](../CAVES.md), [CAVES-PLAN.md](../CAVES-PLAN.md), [SEA-CAVES.md](../SEA-CAVES.md), [CAVE-DIALOGUE.md](../CAVE-DIALOGUE.md).

## Which island this is

Each new story grows its own island, so the shapes differ from game to game. This is island 905357006, the one the tests use (`ISLAND_SEED=905357006`), so that everyone means the same spot. The code is shared: what you mend here is mended on every island. When you finish a part, look at it on one other island too.

The picture is the map the game paints for itself. If the island's shape changes, run `node tools/place/island-map.cjs`, then `python3 tools/place/claims.py`.
