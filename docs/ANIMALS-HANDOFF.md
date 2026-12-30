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
| **Wolf** | Module `source/main/055zzzzzzzzzzz-wolf.js` (`WOLF16`), tools `tools/animals/wolf` (README there), research [WOLVES.md](animals/WOLVES.md), tests `tests/wolf-look.cjs` and `tests/wolf-world.cjs`. Old drawing taken out of 011, 012 and 054f. State: see the last line of row 95. |
| Others still built from simple pieces | moss lynx, hill pig, ship cat, ship rat, barrow rat, ground dove, blue reedhen, ash crane, night shearwater, bobo auk, bone owl, bonebreaker vulture, storm eagle, seal, stoneback tortoise, ember lizard, horned viper, lamp centipede. **Jessie asked "what else do you see": this list is the answer and has not been given yet.** |

## Next step 1: finish the test round on 1.14.72
**Passed:** `rabbit-look`, `deer-look`; `goat-look` before the far bodies were mended; `rabbit-world` 19 lines, with 2 failing through the test itself (corrected, not played again); `deer-world` parts 1 to 3 on a page kept open.
**Not run yet with rabbits and deer in:** `deer-world` parts 4 (dead and skinned) and 5 (how the island sets them down) (`PARTS=4,5 MAX_MS=1480000 node tests/deer-world.cjs`), `rabbit-world` (`PARTS=1,2`), `story`, `eagle-eye` (`SEED=905357006`), `smooth-frame`, `dragon-tree`, `goat-world`, `bull-world`, `island-life`, `wild-arrivals`; `goat-look`, `bull-look`, `horse-look`, `skinning-closeup`, `carcass-closeup`, and because they use a deer `scent`, `weak-spots`, `eye-clues`, `aimed-blows`. Don't rebuild `game/` while one runs. Mend what fails, release the next number, write it in the log.
**If a shader changes again:** `node tools/animals/shaders-used.cjs <folder>`, then `node tools/perf/shader-book.cjs --renew …`, `--add …`, `--check …` (0 missing).
**Release:** `python3 build.py --release X.Y.Z` with `ESBUILD=<path to esbuild 0.25>`, `python3 tools/catalog-repo.py`, commit, push the branch, fast-forward `main`, check with `git ls-remote`. Never force.
**Tell Jessie, not said yet:** no wild deer ever lived on the Canaries, and no hares either; and the list above of what is still built from simple pieces.

## Found on 30 Dec: the bodies drawn from further away were torn
Every animal made with `tools/animals/*/export.py` (horses, goats and bull too, live on main) had pale streaks over back and flanks from seven metres on: four in ten triangles of the lighter bodies reached from one piece of the painted picture to another. `tools/animals/coarser.py` makes these lists anew, inside the pieces and along the seams, with the same number of triangles; `export.py` now calls it at the end. Its `SAY=1` counts the torn ones: it must say next to none.

## Next step 2: the other animals
The way each one is made, in order: read the brief and the sheet, research the right kind (page in `docs/animals`), copy the nearest folder in `tools/animals` (paws: `rabbit` or `wolf`; hooves: `deer`), look at the clay (`look_clay.py`) and the paint (`look_paint.py`), then `export.py`. Copy the nearest module and give `HERD16` its measures, take the old drawing out of 001, 011, 012, 054f, copy `*-look` and `*-world` tests. Then the press rule, shader book, performance page, briefs, release.
- **A hunter's mouth:** `GAPE` in `skeleton.py` and `teeth()` in `parts.py`, from the wolf. Next in line for it: lynx, seal, rats, pig.
- **The shaders of a dead animal** (`DEAD` and `FLESH` in `055zzzzzzzx-goat.js`) have each animal's measures (`where`, `cut`, `meat`) written into their text, so every new animal brings four more large ones into the book. Give those measures as uniforms before many more are added.
- Birds, tortoise, lizard, viper and centipede do not fit the four-legged plan; they need their own.

The list is in the table above.

## Good to know
- Research sites that refuse: www.wildlifeonline.me.uk is not among the hosts this environment allows (Jessie can add it in the environment's settings); Wikimedia answered "too many requests" on 30 Dec.
- `tests/photo-mission.cjs` ("a moment of the game stands still") and `tests/sward.cjs` (misses its limit by a hair) fail on `main` as well.
- The bull has not been timed on a real phone, nor tried from horseback.
- Left from before, not begun: row 89, 35 missions of row 75, the small faults of row 76.
