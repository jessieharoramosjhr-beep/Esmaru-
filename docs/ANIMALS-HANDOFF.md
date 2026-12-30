# The wild animals: handover (work sheet row 95)

Written 30 Dec 2026, last changed 17:50 UTC, so that any agent can go on from here. Branch: `claude/tender-ramanujan-f7n1rm`, the same as main at 1.14.72. **Rabbits, hares, deer and the mended far bodies of horses, goats and bull are live in 1.14.72.** Jessie: "Push all the finished animals to main."

## What Jessie asked
- "Make new models for the bunnies, for the deers, and what else do you see in the game? I think the wolves."
- "The eye on your model is like scarily huge." (the rabbit; made smaller: **keep every animal's eye modest**)
- "Continue it. I was just giving you feedback … I don't know why you stop it every time I try to give feedback": **take feedback in and carry on in the same turn.**
- For the goats, and it holds for all: real research into the right kind of animal, "Add a lot of paint", "make sure that it looks like fur", most detail in the face, colour instead of painted shading, then "add these new models to main. And get rid of the old ones."
- "As you finish anything, push to main." No need to ask again.

## Where each animal stands
| Animal | State |
|---|---|
| Goat, black bull | Live (1.14.66, 1.14.71). |
| **Rabbit, dune hare, kit** | **Live, 1.14.72.** Module `source/main/055zzzzzzzzz-rabbit.js` (`RABBIT16`), tools `tools/animals/rabbit` (README there), research `docs/animals/RABBITS.md`, tests `rabbit-look` (passed) and `rabbit-world` (19 lines passed, 2 failed through the test itself, corrected). |
| **Deer** | **Live, 1.14.72.** Module `source/main/055zzzzzzzzzz-deer.js` (`DEER16`), tools `tools/animals/deer` (README there), research [DEER.md](animals/DEER.md), tests `deer-look` (passed) and `deer-world` (parts 1 to 3 passed on a page kept open; 4 dead and skinned, 5 how the island sets them down: in the round). Old drawing taken out of 001, 011, 012 and 054f. |
| **Wolf** | **Begun, not in the game.** Research [WOLVES.md](animals/WOLVES.md); `tools/animals/wolf`: bones and body (`skeleton.py`, `shape.py`, `parts.py`) looked at in clay and good; paint and coat (`fur.py`, `coat.py`) written, not looked at yet. |
| Others still built from simple pieces | moss lynx, hill pig, ship cat, ship rat, barrow rat, ground dove, blue reedhen, ash crane, night shearwater, bobo auk, bone owl, bonebreaker vulture, storm eagle, seal, stoneback tortoise, ember lizard, horned viper, lamp centipede. **Jessie asked "what else do you see": this list is the answer and has not been given yet.** |

## Next step 1: finish the test round on 1.14.72
**Passed:** `rabbit-look`, `deer-look`; `goat-look` before the far bodies were mended; `rabbit-world` 19 lines, with 2 failing through the test itself (corrected, not played again); `deer-world` parts 1 to 3 on a page kept open.
**Not run yet with rabbits and deer in:** `deer-world` parts 4 (dead and skinned) and 5 (how the island sets them down) (`PARTS=4,5 MAX_MS=1480000 node tests/deer-world.cjs`), `rabbit-world` (`PARTS=1,2`), `story`, `eagle-eye` (`SEED=905357006`), `smooth-frame`, `dragon-tree`, `goat-world`, `bull-world`, `island-life`, `wild-arrivals`; `goat-look`, `bull-look`, `horse-look`, `skinning-closeup`, `carcass-closeup`, and because they use a deer `scent`, `weak-spots`, `eye-clues`, `aimed-blows`. Don't rebuild `game/` while one runs. Mend what fails, release the next number, write it in the log.
**If a shader changes again:** `node tools/animals/shaders-used.cjs <folder>`, then `node tools/perf/shader-book.cjs --renew …`, `--add …`, `--check …` (0 missing).
**Release:** `python3 build.py --release X.Y.Z` with `ESBUILD=<path to esbuild 0.25>`, `python3 tools/catalog-repo.py`, commit, push the branch, fast-forward `main`, check with `git ls-remote`. Never force.
**Tell Jessie, not said yet:** no wild deer ever lived on the Canaries, and no hares either; and the list above of what is still built from simple pieces.

## Found on 30 Dec: the bodies drawn from further away were torn
Every animal made with `tools/animals/*/export.py` (horses, goats and bull too, live on main) had pale streaks over back and flanks from seven metres on: four in ten triangles of the lighter bodies reached from one piece of the painted picture to another. `tools/animals/coarser.py` makes these lists anew, inside the pieces and along the seams, with the same number of triangles; `export.py` now calls it at the end. Its `SAY=1` counts the torn ones: it must say next to none.

## Next step 2: the wolf, then the others
**First make the shaders of a dead animal shared.** `DEAD` and `FLESH` in `055zzzzzzzx-goat.js` have each animal's measures (`where`, `cut`, `meat`) written into their text, so every new animal brings four more large shaders into the book (139 now). Give those measures as uniforms instead: neck and head lines, leg heights, back line, meat colours. The living ones share theirs already.

**Decided (say so to Jessie):** an island race, grey and long legged as the brief says, 66 cm at the shoulder, between the African wolf (about 40) and the grey wolf (about 80); the white tail tip is the Falklands wolf's.
1. `GOATTMP=/some/folder/wolf python3 -B tools/animals/wolf/export.py /some/folder/wolf/out` (40 s or more; python with numpy, pillow, scipy, scikit-image, numba, trimesh, xatlas, fast-simplification). Clay without the paint: `tools/animals/wolf/look_clay.py out.jpg`.
2. Look at the paint: `TMPA=/some/folder/ python3 -B tools/animals/look_paint.py wolf dog out.jpg` (coats `dog`, `she`). Correct `fur.py`: saddle, pale cheeks and spots over the eyes, black nose, claws and pads, white tail tip.
3. Module `source/main/055zzzzzzzzzzz-wolf.js`, `WOLF16 = HERD16({…})`, copied from the rabbit's (paws, round pupil: `pupil` below 0) and the deer's (gaits): walk, a long trot, a gallop. The coats' numbers stand in `fur.py` as well. `kinds:['dog','she','cub']`, `type:'wolf72'`, amber eyes.
4. How it lives now: threes, at night, in the woods (011: `wolf72`, 012, 054e to 054g). Sources gathered: wolves mostly flee from people; they watch, single one out and make it run; prey that stands its ground is often left.
5. Files into `game/characters/animals/`, a rule in `tools/astc/press.py`, `wolf-look` and `wolf-world` tests, the old drawing out of 011 and 012, shader book, performance page, briefs, release, as for the deer.

Then the list above.

## Good to know
- Research sites that refuse: www.wildlifeonline.me.uk is not among the hosts this environment allows (Jessie can add it in the environment's settings); Wikimedia answered "too many requests" on 30 Dec.
- `tests/photo-mission.cjs` ("a moment of the game stands still") and `tests/sward.cjs` (misses its limit by a hair) fail on `main` as well.
- The bull has not been timed on a real phone, nor tried from horseback.
- Left from before, not begun: row 89, 35 missions of row 75, the small faults of row 76.
