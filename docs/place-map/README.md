# Who works on which part of the island

![The island with the claimed parts](claims.jpg)

**Before you work on a place, claim it here** (Jessie, 30 Dec 2026: "highlight the village part that you're working on, and then put it on the tracker so that if another agent starts to do the same work but on a different part of the island, they can do the same thing, like claim that part. So that they work only on that part.").

<!-- claims -->
| Part | State | Who | Since | Middle |
|---|---|---|---|---|
| 1. Lisuna's village | done | Claude, row 96 | 30 Dec 2026 | x 168, z 168, 44 round it |
| 2. Her rock and the south-west shore | claimed | Claude, row 97 | 31 Dec 2026 | x 84, z 226 |
| 3. The west woods | free |  |  | x 64, z 148 |
| 4. The river and the north-west | free |  |  | x 106, z 90 |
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
- **Not a thing that stands all over the island.** Whatever is remade for one place is changed everywhere it stands (Jessie, 30 Dec 2026). So before you remake a plant, a rock or a pot, look on the work sheet for whoever has it already. What the village is remaking for the whole island is in row 96.
- **Work on people, animals, missions and the camera keeps its own rows.** It may pass through any part.

## Which island this is

Each new story grows its own island, so the shapes differ from game to game. This is island 905357006, the one the tests use (`ISLAND_SEED=905357006`), so that everyone means the same spot. The code is shared: what you mend here is mended on every island. When you finish a part, look at it on one other island too.

The picture is the map the game paints for itself. If the island's shape changes, run `node tools/place/island-map.cjs`, then `python3 tools/place/claims.py`.
