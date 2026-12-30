# The wild animals: handover (work sheet row 95)

Written 30 Dec 2026, last changed 17:45 UTC, so that any agent can go on from here. Branch: `claude/tender-ramanujan-f7n1rm` (main 1.14.71 plus this work). **Rabbits and deer go out together as 1.14.72 when the test round below is clean.**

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
| **Rabbit, dune hare, kit** | **Finished in the branch, in the last test round.** Module `source/main/055zzzzzzzzz-rabbit.js` (`RABBIT16`), tools `tools/animals/rabbit` (README there), research `docs/animals/RABBITS.md`, tests `rabbit-look` (passed) and `rabbit-world` (19 lines passed, 2 failed through the test itself, corrected). |
| **Deer** | **Finished in the branch, in the last test round.** Module `source/main/055zzzzzzzzzz-deer.js` (`DEER16`), tools `tools/animals/deer` (README there), research [DEER.md](animals/DEER.md), tests `deer-look` (passed) and `deer-world` (parts 1 to 3 passed on a page kept open; 4 dead and skinned, 5 how the island sets them down: in the round). Old drawing taken out of 001, 011, 012 and 054f. |
| **Wolf** | Only research: [WOLVES.md](animals/WOLVES.md). |
| Others still built from simple pieces | moss lynx, hill pig, ship cat, ship rat, barrow rat, ground dove, blue reedhen, ash crane, night shearwater, bobo auk, bone owl, bonebreaker vulture, storm eagle, seal, stoneback tortoise, ember lizard, horned viper, lamp centipede. **Jessie asked "what else do you see": this list is the answer and has not been given yet.** |

## Next step 1: the test round, then the release
1. **Tests, on the game as built in the branch:** `deer-world` (`MAX_MS=1480000`), `rabbit-world` (`PARTS=1,2`), `story`, `eagle-eye` (`SEED=905357006`), `smooth-frame`, `dragon-tree`, `goat-world`, `bull-world`, `island-life`, `wild-arrivals`; `deer-look`, `rabbit-look`, `goat-look`, `bull-look`, `horse-look`, `skinning-closeup`, `carcass-closeup`, and because they use a deer `scent`, `weak-spots`, `eye-clues`, `aimed-blows`. Don't rebuild `game/` while one runs. Look at `qa/deer/world-*.jpg`.
2. **Done already:** shader book (0 missing), briefs, README, `docs/PERFORMANCE.md`, INDEX, pressed pictures. If a shader changes again: `node tools/animals/shaders-used.cjs <folder>`, then `node tools/perf/shader-book.cjs --renew …`, `--add …`, `--check …`.
3. **Sheet:** short notes in the rows this touches, a line in the completion log; row 95 stays open for the wolf and the others.
4. **Release** as the next free number (both headers say v1.14.72; change them if taken): `python3 build.py --release X.Y.Z` with `ESBUILD=<path to esbuild 0.25>` (without it the build fails), `python3 tools/catalog-repo.py`, commit, push the branch, merge `main` if it moved, fast-forward `main`, check with `git ls-remote`. Never force.
5. Send Jessie the pictures and the list of what is still built from simple pieces. **Tell them honestly: no wild deer ever lived on the Canaries, and no hares either.**

## Found on 30 Dec: the bodies drawn from further away were torn
Every animal made with `tools/animals/*/export.py` (horses, goats and bull too, live on main) had pale streaks over back and flanks from seven metres on: four in ten triangles of the lighter bodies reached from one piece of the painted picture to another. `tools/animals/coarser.py` makes these lists anew, inside the pieces and along the seams, with the same number of triangles; `export.py` now calls it at the end. Its `SAY=1` counts the torn ones: it must say next to none.

## Next step 2: the wolf, then the others
**First make the shaders of a dead animal shared.** `DEAD` and `FLESH` in `055zzzzzzzx-goat.js` have each animal's measures (`where`, `cut`, `meat`) written into their text, so every new animal brings four more large shaders into the book (139 now). Give those measures as uniforms instead: neck and head lines, leg heights, back line, meat colours. The living ones share theirs already.

Research first ([WOLVES.md](animals/WOLVES.md)); paws, a trot and a round pupil (the rabbit has the round pupil: `pupil` below 0). Then the list above.

## Good to know
- Research sites that refuse: www.wildlifeonline.me.uk is not among the hosts this environment allows (Jessie can add it in the environment's settings); Wikimedia answered "too many requests" on 30 Dec.
- `tests/photo-mission.cjs` ("a moment of the game stands still") and `tests/sward.cjs` (misses its limit by a hair) fail on `main` as well.
- The bull has not been timed on a real phone, nor tried from horseback.
- Left from before, not begun: row 89, 35 missions of row 75, the small faults of row 76.
