# Lisuna opening handoff

Continue on `gameplay/first-light-landing`. Read AGENTS.md, CLAUDE.md, LISUNA.md and LISUNA-FIRST-NIGHT.md. Push each working checkpoint to this branch. Leave unrelated QA captures alone. No Blender Bridge.

The checkpoint rule is in both root instruction files. It applies to all agents on branches containing that change.

## Current state

- Through d6a568f, the captured gait and shoulder carry changes passed movement and virtual Xbox checks. The carry screenshot uses a level test fixture. The Lisuna shots are from the generated campaign island.
- 8c3b6d6 adds travel, staging and storage. 055zzz6 now calls depart after the warning choice. Four playable walks lead to the lamp, Ralena, Asha and Ivo. Watch the landing starts the existing film at 0.8 speed. The lamp, trust, cord and post choices travel with shore18.lisuna. Aulinai's fate stays offscreen.
- The chapter calls island.checkpoint at the start of each walk, while the founder is restored. Loading should resume the pending leg. Test this with a real reload. Preserve the founder's spawn and inventory. In 055zzzb the trail uses the live movement loop. If navigation sticks on a generated island, log P and the marker before changing steering.
- Build, syntax and rig checks passed. The extended virtual pad run is in progress. Verify the new route, exposure and dialogue paths. Then connect the dawn objective to the path Lisuna took and let Ralena recall the player's decisions at first contact. Keep older saves and the pre-chapter skip working.

## Verification

Rebuild with `ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py` if esbuild is not on PATH. Check the generated bundle with `node --check game/hollow-hearth.js`. Run `node tests/low-run.cjs`, `node tests/lisuna-shore.cjs`, `node tests/lisuna-warning.cjs` and `node tests/first-strand.cjs`.

Run one Chromium test at a time from the repo root. Use `CHROME=/usr/bin/chromium node tests/lisuna-night.cjs` and repeat with SECRET=1 or LOST=1. GAIT=1 exercises low running. SHOTS=1 renders selected frames. Check the HUD, controller, retries and resume on generated islands. The browser test normally suppresses unrelated draws for software rendering. It passes through Gamepad API input and uses a position fixture for the later body discovery. Do not call it physical pad testing.

The Lamp Stays Lit is embedded in game/lisuna-opening.mp4. See tools/lisuna/score.py and LISUNA-OPENING.md. The video stream SHA-256 matched before and after. The new stereo score measured −20.6 LUFS integrated and −6.4 dB true peak. The first extended controller run reached the lamp but the forward stick selected the second reply on arrival. Latch the stick until neutral and rerun.

The arrival input now waits for a neutral stick before menu navigation. Syntax passed. The new run is pending. A held stick must never change the default dialogue answer as control switches to a scene. The test allows additional time on long randomly generated paths.

565c712 passed the full warning route by virtual controller from supper to the canoe, including all four new walks and the 0.8 playback rate. This checkpoint adds the six-second final cut, changes the first dawn objective in 052 to lookout, and stores order16 when Mateo answers Gil. 055h uses it at contact. Syntax passed. SECRET=1 RETURN_SHOTS=1 is testing the alternate route now. The test uses a positioning fixture to reach the dawn tracks and the optional later body. Check resume and new screenshots, especially randomized shore views. The film itself is skipped with B after the speed check.

## Current direction supersedes the earlier handoff timing

Lisuna's father was killed before she was born. Read LISUNA.md before writing scenes. The erroneous shared childhood memory is replaced with her question to Mother. The film already gives her uncertainty correctly. The vigil test checks this and both lookout answers.

The author chose several days with exploration between missions, the search leading to a household secretly feeding a turned loved one, and a choice to conceal it despite risk to another person. Split Mateo's history into triggered memories after this act. The alternate test reached the lamp but stalled near the home waypoint on one generated island. Fix steering, verify both branches, then update the handoff.

## Route recovery
[G] On the silent route Lisuna stalled near the home waypoint with neither hit flag set. The paused daytime actors no longer push her. Forward assist now tries a sidestep and jump after sustained obstruction. Y / E offers a short collision-checked step around a blocked cell after 2.5 seconds. The lamp sits on a stool to keep it in frame. Retest with SECRET=1 RETURN_SHOTS=1, then add the household and fragment tests.
