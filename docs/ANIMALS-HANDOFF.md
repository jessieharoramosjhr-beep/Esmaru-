# The wild animals: handover (work sheet row 95)

Written 30 Dec 2026, 17:15 UTC, so that any agent can go on from here. Branch: `claude/tender-ramanujan-f7n1rm` (main 1.14.71 plus this work; nothing of it is in the game on `main` yet).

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
| **Rabbit, dune hare, kit** | **Finished in the branch, not released.** Module `source/main/055zzzzzzzzz-rabbit.js` (`RABBIT16`), tools `tools/animals/rabbit` (README there), research `docs/animals/RABBITS.md`, tests `tests/rabbit-look.cjs` and `tests/rabbit-world.cjs`, pressed pictures done, old drawing taken out. Left: the list below. |
| **Deer** | **Shape, antlers, paint and coat made, not in the game.** `tools/animals/deer`, research [DEER.md](animals/DEER.md). Stag, hind and calf looked at in clay and in paint: good. No game module, no README, no tests yet. The files for the game are not committed: make them with the command below (40 s). |
| **Wolf** | Only research: [WOLVES.md](animals/WOLVES.md). |
| Others still built from simple pieces | moss lynx, hill pig, ship cat, ship rat, barrow rat, ground dove, blue reedhen, ash crane, night shearwater, bobo auk, bone owl, bonebreaker vulture, storm eagle, seal, stoneback tortoise, ember lizard, horned viper, lamp centipede. **Jessie asked "what else do you see": this list is the answer and has not been given yet.** |

## Next step 1: release the rabbits
1. **The full world test** `MAX_MS=1480000 node tests/rabbit-world.cjs` (about 15 to 25 minutes; `PARTS=1,2` plays parts). In its last run two lines failed, and both look like faults of the test, not of the rabbit:
   - "left to themselves they do several things": it watched for eight seconds only. Corrected (waits up to 45 s), not played again.
   - "it runs with its tail up": it asks for the gait after the picture is taken, when the hare may have slowed. Take the fastest gait seen while it runs.
   - Parts 3 (fight, young with its mother), 4 (dead, carried, skinned) and 5 (hare) passed on 30 Dec on a page kept open.
2. **Look at** `qa/rabbit/world-*.jpg`: run, hand, skinning, hare.
3. **Tests not yet run with the rabbits in:** `goat-look`, `bull-look`, `skinning-closeup`, `carcass-closeup`, `island-life`, `goat-world`, `bull-world`, `story`, `eagle-eye` (`SEED=905357006`), `smooth-frame`, `dragon-tree`, `wild-arrivals`. One browser at a time. `rabbit-look` passed. Don't rebuild `game/` while one runs.
4. **Shader book.** The shared maker's shaders changed for all herd animals (`055zzzzzzzx-goat.js`). `node tools/animals/shaders-used.cjs <folder>` writes `iphone-used.json` and `chromebook-used.json`; then `node tools/perf/shader-book.cjs --renew …`, `--add …`, and `--check …` must say 0 missing.
5. **Cost** as an iPhone 13 (`DEVICE=iphone`, as in `tests/goat-world.cjs`), and a rabbit section in `docs/PERFORMANCE.md` after "The black bull".
6. **Briefs:** a dated leading page in Reference Art, Game Bible, Gameplay and Controller and Development Notes with `tools/briefs/lead_page.py`; model `tools/briefs/update-2026-12-30c-the-black-bull.json`; a line in `docs/briefs/README.txt`.
7. **Sheet:** short notes in the rows this touches, a line in the completion log; row 95 stays open for deer and wolf.
8. **Release** as the next free number (the module's header says v1.14.72; change it if taken): `python3 build.py --release X.Y.Z` with `ESBUILD=<path to esbuild 0.25>` (without it the build fails), `python3 tools/catalog-repo.py`, commit, push the branch, merge `main` if it moved, fast-forward `main`, check with `git ls-remote`. Never force.
9. Send Jessie the pictures.

## Next step 2: the deer
- **Make the files:** `GOATTMP=/some/folder/deer python3 -B tools/animals/deer/export.py /some/folder/deer/out` (python with numpy, pillow, scipy, scikit-image, numba, trimesh, xatlas, fast-simplification), then copy `out/deer*` to `game/characters/animals/`. **Look without the game:** `tools/animals/deer/look_clay.py out.jpg [hind]`; `TMPA=/some/folder/ python3 -B tools/animals/look_paint.py deer stag out.jpg 0` (kinds 0 stag, 1 hind, 2 calf).
- **Module** `source/main/055zzzzzzzzzz-deer.js`, `DEER16 = HERD16({…})`, copied from the bull's (`055zzzzzzzz-bull.js`), which lists every number an animal needs: `type:'deer'`, `file:'deer'`, `kinds:['stag','hind','calf']`, coats `stag` and `hind` from `tools/animals/deer/fur.py` (the two must stay the same), `where`/`cut` (where trunk, neck, legs, ears and head lie on a dead one) measured on the deer's own bones (`tools/animals/deer/skeleton.py`), round-ended slit pupil, real shoulder height 1.10 m.
- **Who is what** (`e.q72`, set in 011): 1 hind, 2 young stag with small antlers, 3 the "fine stag". Calves `e.young111`. The antlers hang on the bone `horns`: a size for that bone (0 hides them in the skull, .62 young, 1 grown) gives young stags and the seasons.
- **Ideas not built:** faint white spots on grown ones, strong on calves (a small option in `TINT`); antlers cast in spring, in velvet in summer, clean from autumn; small herds that follow one hind and lie down to chew; one sees you, stands with its head up and looks; when one flees the rest go too; the roar in the rut (sound `deer` in `055-recorded-effects.js`). Wrap `wildWander110` and `wildFlee110` (011) as the rabbit's module does; a deer now flees at only 4.3 m/s (`MOBS.deer`, 001).
- **Old drawing to take out when it works:** 001 `MODELS.deer` (line 471), 011 the deer in `buildFauna72`, 012 lines 987–1008, 054f lines 304 and 367. Skinning stays `openhang` (054e, 054f).
- **Tests that use a deer:** `eagle-eye`, `scent`, `weak-spots`, `eye-clues`, `aimed-blows`. New ones to write: `deer-look`, `deer-world`, after the rabbit's.
- **Pressed pictures:** a rule for `animals/deer-` in `tools/astc/press.py`, then `python3 tools/astc/press.py animals/deer`.
- **Tell Jessie honestly: no wild deer ever lived on the Canaries, and no hares either.**

## Next step 3: the wolf, then the others
Research first ([WOLVES.md](animals/WOLVES.md)); paws, a trot and a round pupil (the rabbit has the round pupil: `pupil` below 0). Then the list above.

## Good to know
- Research sites that refuse: www.wildlifeonline.me.uk is not among the hosts this environment allows (Jessie can add it in the environment's settings); Wikimedia answered "too many requests" on 30 Dec.
- `tests/photo-mission.cjs` ("a moment of the game stands still") and `tests/sward.cjs` (misses its limit by a hair) fail on `main` as well.
- The bull has not been timed on a real phone, nor tried from horseback.
- Left from before, not begun: row 89, 35 missions of row 75, the small faults of row 76.
