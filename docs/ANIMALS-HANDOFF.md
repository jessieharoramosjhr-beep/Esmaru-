# The wild animals: handover (work sheet row 95)

Written 30 Dec 2026, last changed 18:32 UTC, so that any agent can go on from here. Branch: `claude/tender-ramanujan-f7n1rm`. **Rabbits, hares, deer and the mended far bodies of horses, goats and bull are live in 1.14.72. The ash wolf is made and played, on the branch, not released yet: section "The ash wolf" below says what is done and gives the steps to finish it.** Jessie: "Push all the finished animals to main."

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
| **Wolf** | **Made and played, on the branch, not released.** What is done and what is left: section "The ash wolf" below. |
| Others still built from simple pieces | moss lynx, hill pig, ship cat, ship rat, barrow rat, ground dove, blue reedhen, ash crane, night shearwater, bobo auk, bone owl, bonebreaker vulture, storm eagle, seal, stoneback tortoise, ember lizard, horned viper, lamp centipede. **Jessie asked "what else do you see": this list is the answer and has not been given yet.** |

## The ash wolf: what is done, and how to finish it
Jessie, 30 Dec: "then you can start the wolf" and "Add all the work that you did for the wolves to the tracker with instructions, please."

**What it is.** Grey, long legged, 66 cm at the shoulder, always three together; dog, she-wolf and cub. An island race of the game's own, between the African golden wolf and the grey wolf, with the white tail tip of the lost Falklands wolf. **No wild dog ever lived on the Canaries:** say so to Jessie, it is not to be told as Canarian history. Sources and gaps: [WOLVES.md](animals/WOLVES.md).

**Done (all on the branch):**
| Piece | Where |
|---|---|
| Bones, body, ears, eyes, claws, paint hair by hair, loose fur | `tools/animals/wolf` (README there) |
| A mouth that really opens: front teeth, canines, cheek teeth, tongue, roof and floor (`GAPE` in `skeleton.py`, `teeth()` in `parts.py`; the shared `tools/animals/goat/export.py` cuts the lips) | same folder |
| The finished files, pressed for phones too | `game/characters/animals/wolf*` |
| The module: gaits, lying, howl, snarl, snap, coats, skinning drawn off like a sleeve, and the pack | `source/main/055zzzzzzzzzzz-wolf.js` (`WOLF16`); small additions in `055zzzzzzzx-goat.js` (howling neck, opening jaw, narrowed eye) |
| The hand-built wolf taken out | `011`, `012`, `054f` |
| Tests on the controller | `tests/wolf-look.cjs`, `tests/wolf-world.cjs` |
| Pages for four briefs, written, not put in yet | `tools/briefs/update-2026-12-30f-the-wolf.json` |

**How the pack lives.** By day they lie together out of sight; within 26 m of somebody they get up, look, and are gone. By night they go in a line, howl one after the other, hunt what runs and is larger than a hare (it flees from them, not from her), and eat together. At night they look at her, then go round her, one always behind her back: stand and keep turning to them and they give up after about 40 seconds; run, or show your back too long, and one bites and springs away; a fire, a torch in the hand, company, or a death in the pack sends them off. Somebody near may say "Wolves. Stand still. Don’t run, and don’t show them your back."

**Played and passed:** `wolf-look` face, stand, walk, trot, run, moods. `wolf-world` 1 (their files come, they lie down together), 2 (they look and flee at 6.9 m/s, nobody bites by day), 3 (howl, line, hunt, meal), 4 (they circle and give up; she runs and is bitten; fire keeps them off). **Mended after that and not played again yet:** the death of one that doesn't lead now shakes the pack as well (last line of part 4); a warmer coat with fewer black hairs (forest shade had turned it blue).

**Left, in this order:**
1. `python3 build.py` (with `ESBUILD=<path to esbuild 0.25>`), then `node tests/wolf-look.cjs` and `PARTS=1,2,3,4,5 MAX_MS=1480000 node tests/wolf-world.cjs`; the island alone takes four minutes to load. Part 5 (dead on the ground, skinned to the end, the island sets down three, no old wolf in the code) has never been played. Look at every picture in `qa/wolf`: coat not blue and not speckled, no tooth through a closed lip, eye modest, the dead one lying flat.
2. Shader book: `node tools/animals/shaders-used.cjs <folder>`, then `node tools/perf/shader-book.cjs --add <folder>/iphone-used.json <folder>/chromebook-used.json`, then `--check` with the same two: 0 missing. It brings four new ones, 143 in all.
3. Cost: part 1 prints draws, triangles and milliseconds at 3, 6, 12, 20 and 40 m. Put them in `docs/PERFORMANCE.md` as for the deer.
4. Briefs: `python3 -B tools/briefs/lead_page.py tools/briefs/update-2026-12-30f-the-wolf.json` from the repository root (needs `qa/wolf/stand.jpg` and `moods.jpg`), look at the pages, one line in `docs/briefs/README.txt`.
5. `story`, `eagle-eye` (`SEED=905357006`), `smooth-frame`, `dragon-tree`, `deer-world`, `goat-world`, `island-life`.
6. Release 1.14.73: `python3 build.py --release 1.14.73`, `python3 tools/catalog-repo.py`, commit, push the branch, fast-forward `main`, check with `git ls-remote`. Then the completion log, and pictures to Jessie.

**Traps met:** on a computer without a graphics chip the animals' movement goes by the pictures drawn, one every few seconds: the tests turn the clock themselves (`live(n)`: `WOLF16.clock`, `frame()`, `draw()`). `tests/wild-arrivals.cjs` always serves the `game/` beside it, so a build elsewhere has to be tested from its own folder. Whiskers as cards became a black tuft, so there are none. **There is no recording of a wolf's growl:** a real cat's growl at half speed stands in; the howl is the game's own.

## Next step 1: finish the test round on 1.14.72
**Passed on 1.14.72:** `deer-look`, `rabbit-look`, `goat-look`, `bull-look`, `horse-look`, `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, `goat-world`; `deer-world` but for one line (the test stood too far off to skin; mended), `rabbit-world` 1 and 2 but for two lines (the test's clock stood still; mended).
**Still to play:** `bull-world`, `island-life`, `wild-arrivals`, `carcass-closeup`, `scent`, `weak-spots`, `eye-clues`, `aimed-blows`, and again `deer-world` (`PARTS=4`), `rabbit-world` (`PARTS=1,2`) and `skinning-closeup` (it ran out of its 25 minutes, the skinning itself runs; the test draws less now). Don't rebuild `game/` while one runs. Mend what fails, release the next number, write it in the log.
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
