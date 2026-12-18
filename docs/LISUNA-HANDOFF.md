# Lisuna opening handoff

## Start here

Continue on `gameplay/first-light-landing`. Read AGENTS.md and CLAUDE.md, then docs/LISUNA.md, LISUNA-FIRST-NIGHT.md, LISUNA-OPENING.md and THE-WEIGHT-OF-A-NAME.md before writing scenes. Check the branch against current main and preserve newer work. Never stage unrelated QA, especially qa/story. No Blender Bridge. Jessie wants small inline screenshots of actual gameplay.

**Route work in c358226** — [G] The island pathfinder in 002 allows drops of three but climbs of only one. Reversing the ravine and ridge routes could send Lisuna up a cliff. `walkableLeg` in 055zzzb now recalculates invalid return paths toward the same destination. Genuine progress past a new route cell resets the obstruction timer. Sliding against a wall no longer cancels help. Y / E takes one local recovery step per press. If a path cannot be found the original route and manual assistance remain. The old stall near x79.73 z226.5 had no recorded seed. Do not claim that exact map was retested. The controller log now records seed, route index, furthest cell, timer and upcoming heights.

Checked origin/main at `bfe4374`. Its five newer commits concern phone title, loading and QA. They have not been merged here. Preserve local QA edits when reconciling. Rebuild from source after integrating the new title modules.

**Lisuna's days (done this pass, branch `claude/kind-lamport-ep47pd`)** — After the first oar the button is now "Stay until first light". Her act goes on for two more days in `055zzzc-lisuna-days.js`: the bare prints lead to Oren's goat fold, where he feeds Oswin (turned); keep it or tell Dara; a free interval (no steering) in which the first strand can be found, unmarked; day three is played (walk Asha the long way, or lead Oswin to the treeline on a rope, retry and skip after three); Ralena answers; then "Three nights earlier, at the first landing · Mateo" plays Mateo's film as before. Later dialogue: Oren, Asha and Dara speak Keilan lines once Mateo's clock passes `firstArrival + 2`; Aulinai's body carries Lisuna's cape. Research, design and the questions for Jessie: docs/LISUNA-DAYS.md. The household (Oren and Oswin) is a proposal from canon, flagged for Jessie.

The checkpoint rule landed in `eb665b0` in both root instruction files. Every agent working from this branch must update this handoff in each checkpoint and push each coherent piece immediately to this side branch. Verify the remote hash. Keep main untouched. Use source/main and rebuild the bundle. Never hand-edit the generated bundle.

## Story constraints from Jessie [S]

- **Her father died before Lisuna was born.** A Castilian raider slit his throat. The Pale ate his body. He never turned. Ralena was pregnant, witnessed it and blocked it out. Lisuna never met him and believes he might have turned or been taken to Europe. No shared childhood memory or early reveal. Her twelve-year-old twin siblings were taken aboard a ship. Their fate remains unknown. See `066e580` and the test in tests/lisuna-vigil.cjs.
- Lisuna's story opens on her eighteenth birthday. Aulinai, her nineteen-year-old childhood friend, is starving. The Pale are still human, remember their lives and need human flesh. The Keilan view them as part of nature. A person sharing shelter with a Pale loved one must feed them regularly.
- Gil and other crew kill Aulinai after Lisuna leaves. Mateo is unaware. Only a player returning to the first strand can find her remains. No quest marker, omniscient reveal or living reunion after the landing. Preserve that discovery as the new days open up.
- Stay with Lisuna for a full first act over several days. Allow exploration between missions. Once a mission starts, finish it or retry, with a skip after repeated failures. This applies to both leads. Keep the player behind cover during the first landing. Álvaro sees her and lets her go. Being detected by the other men fails the mission.
- The next morning's search leads to a household secretly feeding a turned loved one. Let Lisuna conceal it at a real risk to someone else. Show the outcome in play and let later dialogue remember it.
- Mateo uses Don Álvaro's name. Play the outside narrator's backstory in short, slow fragments during his early missions after Lisuna's act. Keep Fernando's death out of the introduction. Do not conflate Fernando with the nobleman. Lisuna speaks personally. Current gameplay lines use English stand-ins for Keilan.

## Code map and playable state

- `055zzz4-lisuna.js` owns the opening films and input poll. `055zzz6-lisuna-night.js` owns supper, the pursuit, recognition or losing Aulinai, three surf crossings, watch, escape and warning. `055zzzb-island-night.js` stages actors on the generated island and calls the real movement, camera, marker and controller systems. The daytime simulation is paused during the opening.
- `8c3b6d6`, `8d981e5`, `565c712` add the return walks to the lamp, Ralena, Asha and Ivo. Controller selection requires a neutral stick after walking. Each depart saves a pending leg and story via island.checkpoint and shore18.nightSave. Preserve the founder's position, DNA and inventory through save and load. Lamp, trust, cord and post are stored in shore18.lisuna.
- `603f697` stages a six-second look from the cliff to the canoe. Currently the player chooses Follow the voice to start Mateo's film. In `052-homes-in-a-day-v1-6.js`, dawn sets watch16 before cargo. Mateo hides or reports tracks to Gil. This sets order16, affects Gil's regard and changes Ralena's response in `055h-first-contact.js`. Preserve old saves, skip and the two viewpoints.
- `f216466` addresses a silent-route stall near home around x156 z141 without hit flags. Frozen daytime actors no longer push the player during staged travel. Forward assist tries to sidestep and jump. After 2.5 seconds blocked, Y or E offers a short collision-checked step. The lamp now sits on a stool.
- `65b0f34` embeds The Lamp Stays Lit in game/lisuna-opening.mp4. The original video stream hash matched. The score measured −20.6 LUFS integrated and −6.4 dB true peak. See tools/lisuna/score.py. Movement, crouch, brawl and carry changes through `d6a568f` passed gait and virtual controller checks. Low running extrapolates from captured poses. See qa/lisuna/low-run.png and qa/shoulder-step.png.

## Suggested next checkpoints [G]

Items 2, 3 and 5 below are largely done by 055zzzc (see "Lisuna's days" above and docs/LISUNA-DAYS.md). What remains of them: the free interval still runs with the day simulation paused (villagers stand still); a Pale bite feeds no sickness yet; Oswin's door voice is not quieted after the treeline; and item 4 (Mateo's film cut into fragments) is untouched. Item 1's real reload is now covered for the first days leg (`DAYS_FROM=search`, below).

1. Verify the alternate path, then test a real browser reload mid-leg. For path stalls log the seed, P, route progress and marker. Inspect the lamp and cliff framing. Check the crouch exposure threshold and skip after three failures.
2. Extend depart and island.travel with a free interval after the vigil. Disable steering in free movement. Let the player manually start the next objective and pathfind from their current location. Handle gamepad, keyboard and touch. Preserve pending state on reload. Resolve the optional strand encounter while daytime simulation is suspended.
3. Stage the household at an accessible island home with a caretaker and a turned partner. Show a feeding and give the player evidence to interpret. A possible consequence of keeping silent is deciding whether to escort Asha past the house on day three. Persist the choice and risk, and give the other outcome equal attention. These details are proposals.
4. End Lisuna's act with an explicit return to the first landing from Mateo's perspective. Reconcile the time shift with Ralena's contact dialogue. Use the six-second beat boundaries in tools/lisuna/alvaro.js. One possible edit uses seconds 90–114 for the oars, 0–24 at the lookout, 24–48 after cargo, 48–72 at camp and 72–90 at the well. Preserve 0.8 playback, music, B skip and error fallback. Save milestone completion before showing each clip. Test repeat visits and loads.
5. Update tests/lisuna-night.cjs as the immediate Follow the voice transition changes. Test concealment, disclosure, loss, discovery, retry and skip. Capture small screenshots in the game and check them visually before committing.

## Verification

### Lisuna's days, second pass (branch `claude/kind-lamport-ep47pd`)

What changed after the first push of 055zzzc, and why:

- **The clock.** The game's hour is `phaseOf(tod)*24+6` (001, 002 `gameHour`): tod 0 is 06:00, 0.6 is 18:00, night is 0.6 to 1. The days had been written as if 0.25 were 06:00, so "Before first light" rendered at 10:26. All day-two and day-three beats now use real hours (see the 055zzzc header and docs/LISUNA-DAYS.md section 6). The night chapter had the same mismatch: "Before dawn", the walks to Asha and Ivo, the lookout and the first oar rendered between 10:00 and 17:30 (qa/lisuna/warning.png shows "Before dawn" in 17:24 light). In 055zzzb they now run 04:45 to 05:30. Supper (17:24), the pursuit (16:54) and the lamp walks (20:24) are unchanged.
- **Framing.** The fold two-shot is a wide side shot. Its lens must see the pair at the post and Lisuna's head, and it aims below them so they stand above the dialogue panel. Scene cameras keep clear of shrubs and huts (meshes the terrain line-of-sight test cannot see). A frozen villager standing where a scene is staged is hidden for that scene only. The fold must be level out to 3.6 m, so no built wall can hide it (seed 551257983 put it behind a voxel wall).
- **Free interval recovery.** In the free interval the stuck timer never ran, so a player pinned by an obstruction got no help. Now, if the stick pushes forward and she stays within 0.6 m of where she was for 2.5 s (displacement, not velocity: on seed 673548541 something with no wall hit, most likely a frozen villager, held her at x152 z154 while her velocity read 2 m/s), "Path blocked · Y / E to step around" offers one collision-checked step ahead, diagonally or to the side, never into water or over a drop. There is no auto-steering in the free interval. Verified on that seed: the prompt appeared twice, Y stepped her past, the run passed.
- **Houses and the halt two-shot.** The days' cameras had been kept off four homes' floor plans (`CAMP70.homes`, copied before `rebuildHouse81` grows each into a round house with a turf berm 5.35 m from its centre), so at Dara's door a roof filled a third of the frame. They now stay outside every round house's berm plus a metre (all of `VALE63.structures`); tests/lisuna-days.cjs fails without it (a lens 5.95 m from the centre). The night chapter's halt two-shot (the lamp, Asha, Ivo at the lookout) stood at a fixed side with no check; on seed 905357006 it was inside rock at the lamp and against a trunk at the lookout. `haltSide` in 055zzzb now picks, once per halt, the first of ten sides (the old one first) where the lens is in open air, sees both actors and looks through no trunk. On the replay the lamp lens had moved out of the rock but into a tree crown (drawn meshes, wider than the voxels), so `lisunaLensInTree` (055zzzb, also used by the days' cameras) keeps every scene lens 1.4 m from a trunk and out of a crown. The next replay showed the lamp lens was in fact inside a Canary palm's fronds on a slope (the red dots are dates) and the new lookout lens inside a cardón clump: both are flora-plan plants (`floraPlan119`, 036), not trees. The check now covers tall plants by kind (palm, dragon, juniper, cardón, tabaiba), with a radius round the foot and a band up to the plant's drawn height (`TALL119` × scale), and `lisunaGrowthBetween` keeps trunks and stems off the line to each actor. The halt shot tries each side at 1.9 m, then nearer, then further. The night test prints the chosen halt camera (`HH.islandNight.trace().halt`) at the lamp and the lookout. The replay's staging readout (`HH.lisunaDays.debug()`, printed by the night test) showed why Dara's shot still fell back over her shoulder: Lisuna came up a 2.3 m gap between two round houses whose berms nearly meet. Dara now comes out onto her doorstep and Lisuna stands 1.8 m out from the door on its line, so the side-on lens has the yard in front; if that ground is not dry and level, the old staging stays.
- **Treeline spot.** The group now stops 3 m short of the chosen tree, on ground level within a block over 2 m, with a weaker uphill preference. The old spot (8% of the way from the trunk, favouring height) put the group on steep faces where no camera position worked.
- **Facing.** An actor with yaw θ faces (−sin θ, −cos θ) (`c117Yaw` in 031). The first pass of 055zzzc had the sign the other way in several scenes: Asha and Lisuna stood back to back at the spring and at Asha's door, Dara stood behind Lisuna facing away, Oren sat 25 cm from Oswin facing away from him, the tied Oswin faced his own post, and at the treeline Oswin stood behind the group facing the fold. All are restaged face to face, with side-on two-shots whose lens must see both faces.
- **Reload test.** `DAYS_FROM=search` in tests/lisuna-night.cjs saves the first days checkpoint at supper, reloads the page, presses Continue on the virtual pad and plays the rest of the act from the resumed leg (about three minutes instead of twenty-five).

Results on this pass (all with no page errors):

- Build, `node --check`, the six focused Node tests and tests/lisuna-days.cjs: PASS.
- `LOST=1 FULL=0 DAYS_SHOTS=1` full night then days (seed 330814727): PASS, `asha:'asha'`. qa/lisuna/days-attack.png checked.
- `SECRET=1 DAYS_FROM=search` real reload (seed 428272631): PASS, `asha:'safe'`.
- `DAYS_FROM=search` told route, real reload (seed 551257983): PASS before the framing and clock changes. The first rerun after them was killed by the container's memory limit (the browser reached 8.6 GB; the next rerun peaked at 2.6 GB at the same point). The rerun after that hit the free-interval obstruction described above.
- `DAYS_FROM=search` told route after the recovery fix (seed 551257983): PASS.
- `SECRET=1 DAYS_FROM=search` (seed 605666836): PASS, before the Dara, camera, treeline and recovery changes.
- `DAYS_FROM=search` told route (seed 673548541): PASS, then timed out at the free dusk leg after the Dara restage; PASS after the displacement recovery; PASS again after the treeline change (qa/lisuna/days-treeline.png checked).
- `LOST=1 DAYS_FROM=search`: the days passed, then `HH.shore18.unload()` refused because that seed's lookout is 43 m from the landing (unloading needs 23 m; not caused by the days). The test now moves Mateo onto the shore route within 20 m first, and prints why if unloading is still refused. PASS after the fixture.
- Screenshots checked: days-fold, days-peg, days-dara (over Dara's shoulder), days-spring, days-home, days-attack, days-dawn, days-treeline, days-three-nights.
- Regression wave: tests/story.cjs ALL PASS. tests/eagle-eye.cjs failed two checks on a random island where no dry direction was found (facing score below zero) and the deer stood in the sea (y = -1), so it was neither marked nor left prints; no page errors. The days code runs only inside HH.islandNight, which eagle-eye never starts. The rerun on another island: ALL PASS (6 prints, deer marked). tests/smooth-frame.cjs: ALL PASS. tests/dragon-tree.cjs: ALL PASS. No page errors in any of them. Their qa/ screenshots were restored, not committed.

From the repo root, use esbuild on PATH or set ESBUILD to its installed binary. This workspace uses `/tmp/buildtools/node_modules/.bin/esbuild`. Keep source/main/INDEX.md line counts current.

```sh
ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py
node --check game/hollow-hearth.js
node tests/lisuna-route.cjs
node tests/low-run.cjs
node tests/lisuna-vigil.cjs
node tests/lisuna-shore.cjs
node tests/lisuna-warning.cjs
node tests/first-strand.cjs
CHROME=/usr/bin/chromium node tests/lisuna-night.cjs
SECRET=1 RETURN_SHOTS=1 CHROME=/usr/bin/chromium node tests/lisuna-night.cjs
LOST=1 CHROME=/usr/bin/chromium node tests/lisuna-night.cjs
```

Run one browser test at a time. Set `ISLAND_SEED=925363252` to request the terrain from the latest silent route. The harness checks SEED after the world loads. This controls terrain, not every randomized detail. The seed override itself is syntax checked and awaits replay. Mateo’s dawn objective now asks him to check the tracks, since the player can only inspect evidence and answer Gil. GAIT=1 exercises low running. SHOTS=1 refreshes selected captures. The browser uses a virtual Xbox pad through the Gamepad API and suppresses unrelated software draws. It uses position fixtures for Mateo's lookout and the later body discovery. It checks the film speed then skips playback. This is not a physical controller test.

Build, syntax and all six focused Node tests passed. tests/lisuna-route.cjs runs the production pathfinder on a three-block cliff with and without a side stair. The earlier warning run at 565c712 passed from supper to the canoe, before the new dawn choice. The SECRET=1 RETURN_SHOTS=1 run reached the lamp and continued toward Ralena. Inspected qa/lisuna/lamp.png. Lisuna and the lamp are visible above the dialogue. Real reload and multi-seed coverage remain unverified.

### Lookout correction

The controller run on terrain seed 925363252 passed through the secret route, the lamp, Mother, Asha, Ivo, Mateo reporting tracks and optional body discovery with no page errors. The test uses position fixtures as described above. Inspection of the lookout screenshot showed that the first point twelve metres from the landing put both actors in water. The controller test alone had missed it.

[G] 052 now shares lookoutIndex with 055zzzb. It prefers four dry route cells and a level place to kneel, with the first dry point as fallback. On a map with no dry point at least 12 m from shore, the old arrival can still run without the tracks. Check this rare case. The browser test now asserts dry feet and equal coordinates for both perspectives. All six focused tests and build passed. Replaying the seed with screenshots now. Discard the earlier underwater view.
