# LIGHT: light in the shade and at night

**Start here if Jessie gave you "the lighting task".** Its name on the [work sheet](unfinished-work.md) is **LIGHT**. It has a name and not a number, because the number it had for an hour (53) is also the number of an older, finished task in another list. See the checkpoint log below for current status.

## Resume LIGHT

Paused at Jessie’s request on 28 December. The claim is released. Start on [gameplay/light-53](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/light-53) at or after 52bfbb5. Only the original claim reached main. Claim LIGHT again on the latest shared tracker before resuming.

1. Build with `python3 build.py`, then `node --check game/hollow-hearth.js`. Run `CHROME=/usr/bin/chromium node tests/light-in-shade.cjs` for the two lamp budgets and the slow-frame test. These passed at 52bfbb5.
2. Run `CHROME=/usr/bin/chromium SEED=905357006 PART=shade node tests/true-light.cjs` first, alone. Jessie stopped the rerun before any result. Before 52bfbb5 the measured cost was 7.61 ms against 6 ms. Verify that sweeps keep advancing as the world changes and retain the timing threshold. The last fix finishes pending sky rows and shadows before reading newer edits.
3. Recheck skin, fire, fog, sun and eye individually on the new build. Those five, story, eagle-eye, smooth-frame and dragon-tree passed on the earlier branch. Investigate the two earlier failures separately. Lisuna-night line 190 read the caption immediately while Aulinai’s line was scheduled at 2.9 seconds. Night-eyes line 148 timed out waiting for the caught glide.
4. Review the [comparisons](#fixed-camera-comparison--gameplaylight-53) with Jessie. Get clearer close shots of all three people in actual wall shadow and dense tree shade, plus dusk, night and a single lamp. The earlier wall shot caught sun and a branch obscured the tree shot. Check on a phone. Leave task 51 and the fear effects alone. No release has been made.

## What Jessie asked (28 Dec 2026)

> "Create a task in the tracker specifically for lighting. Like in shading and stuff like that. Like the lighting within the shades. 'Cause I feel like whenever it's nighttime or say the characters in shaded areas, the realism kind of goes away. So I want that to be its own task. And not just part of something else."

> "Either only work on that or stop working on it and work on what you were doing."

So: do only this until it is done. The look is photorealism: a still should be taken for a photograph ([CLAUDE.md](../CLAUDE.md), "The bar"; the Reference Art brief in [briefs](briefs/)).

**In it:** people and things under trees, beside walls and cliffs, indoors, at dusk, by moon and stars, by fire and lamp.
**Not in it:** skin's own grain and hair edges by day (51, another session), the night's grade and fog that build with her fear (41, branch `claude/night-look-41`: look at it first, it changes the same nights), the time caves (20).

## Read first

1. [LIGHT.md](LIGHT.md): how the island is lit, the research, what was mended and must not be mended back. "Skin in the light" above all.
2. [HANDOFF-LIVE.md](HANDOFF-LIVE.md), "True light".
3. [LEADS-LOOK.md](LEADS-LOOK.md): how skin takes light.

## What was found

Pictures: [her face in tree shade](../qa/light-in-shade/1-tree-shade-face.jpg), [her arm in tree shade](../qa/light-in-shade/2-tree-shade-arm.jpg), [her face with the sun on it](../qa/light-in-shade/3-sun-on-her-face.jpg).

**With the sun on her it works:** the shadow of her hair falls across her cheek, the skin has depth. **In tree shade it goes flat and orange.** Measured on those pictures (linear light, small patches, one picture each, so take them as a direction and not as exact):

| Patch | How bright | Red against blue | How much it varies inside the patch |
|---|---|---|---|
| Cheek, sun | .146 | 7.4 | .024 |
| Cheek, tree shade | .073 | 4.2 | .008 |
| Upper arm, tree shade | .072 | 6.6 | .003 |
| Shoulder, tree shade | .069 | 2.4 | .002 |
| Grass in the deep shade beside her | .005 | | |

- She is far brighter than the shaded grass beside her. Skin is lighter than grass, but not by that much.
- Her shaded arm is about as orange as her sunlit cheek. In open shade most light comes from the blue sky, so it should be cooler than in the sun **[S: LIGHT.md, "What the real thing does"]**.
- Across an arm or a shoulder the light hardly changes, so there is no form. In a photograph in shade the top is lit by the sky, the underside is darker and warmer, and where arm meets body, under the chin, under hair and inside clothes it goes dark.
- Night was **not** looked at again in this round. Older night pictures: `qa/true-light/4-night.jpg`, `look-land-night.jpg`.

**Suspicions, none proven:**
1. The sky's share on people is not cut down by the tree above them as much as it is on the ground (`l116open` against `lsHem`, `lsF`, `lsG` in `055zzz7a`).
2. The light from below (`lsG`) is strong and warm even when the ground there is itself in shade.
3. The opened eye (`TLIGHT16.M.ex`) lifts skin more than ground. It was mended once, on 26 Dec; check it again in deep shade.
4. In scenes, a simple stand-in body that throws people's shadows (`c117ActorShadow` in 031, the mesh `pcap`) may put a person in their own shadow. An earlier claim that no sun reached her was wrong: the meter was broken.

**Done beside this task on 28 December (session 58, `055zzz6zd`):** people without a model of their own, by lamp and by moon only. Two
faults: the share of sky a scene lets in (7 % in Ralena's memory) was taken off the lamps as well, so their skin was black as ink beside
clothes that glowed; and their skin turned mauve under a blue moon where the models' skin keeps its brown. In one spot, pose and light a
sister with the old body now measures 59.6, 37.3, 37.8 of 255 beside young Ralena's 63.2, 40, 35.3 (before: 30.5, 28.3, 41.4) **[measured
here]**. Models, daylight and shade are untouched, so everything above still stands. The sign that it is night is the floor of the light,
.1501 instead of .15: keep that number if you change the floor.

## Where the code is

| What | Where |
|---|---|
| Shade far off, open sky, fire shadows, haze, the eye | `055zzzzzy-true-light.js` (`HH.trueLight16`; values to try live in `TLIGHT16.M`) |
| The sums every lit thing shares | `031-narrative-v116.js`: `l116open`, `l116stand`, `l116pts`, `l116eye`, `l116air` |
| Skin, cloth and eyes on people | `055zzz7a-lead-skin.js`: `lsHem` (sky above, ground below), `lsSpec`, `lsSkin`, `lsCloth`, `lsOut` |
| Leaves in shade | `055zzzzz5-leaf-light.js` |
| Rooms | `055zzzzzzh`, `HH.rooms16` |
| Lamps and torches | `055zzz2`, `055zzzzz8` |

Session 51 is adding a few lines about the grain of skin in `055zzz7a`, in the branch that starts `else if(uKind<1.5){cl=`. Leave those lines; the light functions above them are yours.

## How to look

```sh
python3 build.py
LIVE=/tmp/look OUT=/tmp/look/pic- node tools/light/look-live.cjs
```

Make the folder first. The game starts once and then waits for small command files; the list is at the top of the tool. Stand the same person in sun, in tree shade, by a wall, indoors, at .48 (sunset) and .72 (night), and by a fire. Read a patch with `o.px`, so "too bright" becomes a number.

## Do it in this order

1. Claim **LIGHT** on the sheet and push the claim.
2. Take the "before" pictures: Lisuna, Mateo and one villager in each of the places above, at 4 hours. Look at them beside real photographs of brown skin in open shade, under trees, by moonlight and by one flame.
3. Research and write it into `docs/LIGHT.md` with links, tagged [S] or [G]: how much darker shade is than sun, its colour under leaves and beside a wall, how the eye sees by moon and by fire.
4. Find out which suspicion is true by switching one thing off at a time. Change nothing before that.
5. Fix the shade by day first, then dusk, then moon, then fire and indoors. One at a time, with the same pictures again after each.
6. Give the form back: sky from above, ground from below in the ground's own shaded colour, darkness in the folds.
7. Test, look at the pictures, update `LIGHT.md`, the handoff and the briefs, and push.

## Rules that will bite

- No second shadow map, no pass over the whole screen, no allocation in a frame; phones first ([CLAUDE.md](../CLAUDE.md) section 5).
- Picture slots 9 to 15 are taken. A new picture on a lit program in one of them turned everybody orange once.
- Don't "repair" flat light by making everything darker. Players must still see where they walk at night.
- Lisuna's shape is settled. Leave it.

## Done when

- The same person holds as a photograph in sun, tree shade, beside a wall, indoors, at dusk, by moon and by fire, in pictures Jessie has seen.
- `tests/true-light.cjs` passes with PART=shade, fire, sun, fog, eye and skin, and new checks compare skin with the ground beside it in shade and at night.
- `lisuna-night`, `night-eyes` (it stalled after the caught scene on 27 Dec, before this task), `story`, `eagle-eye`, `smooth-frame` and `dragon-tree` have been run and their results written down.

**2026-12-28 04:23 UTC** · gameplay/light-53 from e2ed9f0 · Claimed from 1.14.23. No tests yet. Capture baseline portraits and isolate sky, bounce and exposure.

**2026-12-28 04:26 UTC** · gameplay/light-53 from 523f3b7 · Build and syntax pass. Local server initially blocked, running baseline with Chromium and SwiftShader. Research in LIGHT.md. Next compare reflected light, exposure and scene shadows in a fixed pose.

**2026-12-28 04:30 UTC** · gameplay/light-53 from fc7834b · Reviewed task 41 and the three original portraits. Baseline browser has spent six minutes starting on two CPU cores. No shader edits yet. Next capture the fixed pose and test the minimum ambient term separately.

**2026-12-28 04:33 UTC** · gameplay/light-53 from 4d7881a · Bound ground reflection by the shaded sky and made the ambient minimum follow cover. Build, syntax and isolated WebGL comparison passed. Full portrait capture running. Next check flame occlusion and moonlight, then the controller suite.

**2026-12-28 04:37 UTC** · gameplay/light-53 from d2f1a8a · Build and syntax pass. New WebGL checks pass for 4 and 8 lamps including blocked hearths. Early screenshot timeouts. Retrying matched shade, night and fire frames with a longer wait. Remaining controller runs and portrait review pending.

**2026-12-28 04:41 UTC** · gameplay/light-53 from b1fd07e · Added overhead fill after dark portraits. WebGL checks, build and syntax pass. Early in-game shadow comparison captured with no GL error, hot reload hit a later material. Next check the final portraits, then the controller suite.

## Fixed camera comparison · gameplay/light-53

| | Original | Revised |
|---|---|---|
| Tree shade | [Before](../qa/light-in-shade/before-shade.jpg) | [After](../qa/light-in-shade/shade.jpg) |
| Moon | [Before](../qa/light-in-shade/before-night.jpg) | [After](../qa/light-in-shade/night.jpg) |
| Warm point light | [Before](../qa/light-in-shade/before-flame.jpg) | [After](../qa/light-in-shade/flame.jpg) |

[G] On seed 905357006, stand Lisuna at (185.1, 127.9), yaw −2.08, with the live tool's lens (1.32, .29, 1.39, .08, .8). Hours .16 and .72, with a light .85 east and 1.1 south for the last pair. The camera stays put while she breathes and the grass moves. The captures use a live shader reload in Chromium with SwiftShader at 480 × 288. The skin program reloaded before a newly loaded material interrupted the second swap. A subsequent reload applied all changes to all nine programs with no GL error. Use the rebuilt bundle to verify the whole scene.

[G] Nine-pixel squares about (238,185) on the cheek, (259,231) on the arm and (300,245) in the grass. Approximate linear luminance from RGB raised to 2.2, weighted .2126, .7152, .0722. These compare frames, not incident lux. The cheek went from RGB (55,37,27) to (47,34,32) in shade, visibly less orange. By moonlight the cheek stayed near (17,18,20) while the arm gained a little light. The face is still difficult to read under this tree.

| Light | Cheek before → after | Arm before → after | Grass before → after |
|---|---|---|---|
| Shade | .0178 → .0144 | .0160 → .0154 | .0073 → .0098 |
| Moon | .0029 → .0030 | .0029 → .0035 | .0015 → .0014 |
| Flame | .1428 → .1464 | .1619 → .1781 | .0094 → .0092 |

[S] Sources and [G] design choices are in [LIGHT.md](LIGHT.md#light--shade-and-night-28-december-2026). The isolated WebGL test holds pose and sky still and checks that the top is brighter than the underside, creases stay dark and the lamp does not shine through an opaque blocker or house wall. Run `CHROME=/usr/bin/chromium node tests/light-in-shade.cjs`. Neither a phone nor the physical controller has been tried.

**2026-12-28 04:43 UTC** · gameplay/light-53 from f6130f1 · Before and after portraits and measurements in handoff. Recompiled nine materials with no GL error. Capturing group shots next, then running regressions one at a time. Visual review still needed.

### Three people in the same light

The live tool placed Mateo, Lisuna and Mira Vale in the same frame. They use the founder, Lisuna and Mira character records. The line follows the slope, so their feet and heads are at different heights. These low-resolution frames check the direction and colour of light. A branch obscures part of the tree shot and the wall shot catches direct sunlight. A clearer wall-shadow comparison and close photographs for art review are still needed.

[Sun](../qa/light-in-shade/group-sun.jpg) · [Trees](../qa/light-in-shade/group-tree.jpg) · [Outside the house](../qa/light-in-shade/group-wall.jpg) · [Inside](../qa/light-in-shade/group-room.jpg) · [Dusk](../qa/light-in-shade/group-dusk.jpg) · [Night](../qa/light-in-shade/group-night.jpg) · [Firelight](../qa/light-in-shade/group-fire.jpg)

**2026-12-28 04:49 UTC** · gameplay/light-53 from 6ae6fc5 · Captured seven group views in Chromium with no GL error. Wall is lit, tree partly obscured. Serial controller tests starting with true-light shade. Review portraits and test results next.

**2026-12-28 04:52 UTC** · gameplay/light-53 from 7b32c91 · Build, shader probe and group captures done. Running shade since 04:48:21 UTC. Next, skin.

**2026-12-28 04:56 UTC** · gameplay/light-53 from 5d035ce · Build, shader probe and group captures done. Running shade since 04:48:21 UTC. Next, skin.

**2026-12-28 04:57 UTC** · gameplay/light-53 from 4b01552 · Build, shader probe and group captures done. Shade timed out before assertions. Running skin since 04:57:41 UTC. Next, fire.

**2026-12-28 04:58 UTC** · gameplay/light-53 from 550b2bb · Correction to 04:57. Shade hit its 560 s timeout after the menu cleared. A runner status bug reported a pass. Checking logs directly now. Skin running, then retry shade with a faster start.

**2026-12-28 05:01 UTC** · gameplay/light-53 from ca134cb · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Running shade since 04:59:26 UTC. Next, skin.

**2026-12-28 05:05 UTC** · gameplay/light-53 from eaefbb6 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Running shade since 04:59:26 UTC. Next, skin.

**2026-12-28 05:06 UTC** · gameplay/light-53 from f7724f2 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Unsuccessful shade. Running skin since 05:05:53 UTC. Next, fire.

**2026-12-28 05:08 UTC** · gameplay/light-53 from 94dcd93 · Shade matched 97.3% and 97.9%, but 10.77 ms exceeded 6 ms. Precomputed skyline samples and simplified canopy distances. Three synthetic comparisons byte-identical, build and syntax pass. Skin running, retry shade after the suite.

**2026-12-28 05:09 UTC** · gameplay/light-53 from bc99b0a · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Unsuccessful shade. Running skin since 05:05:53 UTC. Next, fire.

**2026-12-28 05:13 UTC** · gameplay/light-53 from 5558170 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Unsuccessful shade. Running skin since 05:05:53 UTC. Next, fire.

**2026-12-28 05:14 UTC** · gameplay/light-53 from f3ba0b6 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin. Unsuccessful shade. Running fire since 05:14:05 UTC. Next, fog.

**2026-12-28 05:18 UTC** · gameplay/light-53 from bf708a0 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin. Unsuccessful shade. Running fire since 05:14:05 UTC. Next, fog.

**2026-12-28 05:20 UTC** · gameplay/light-53 from ed3be59 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire. Unsuccessful shade. Running fog since 05:20:11 UTC. Next, sun.

**2026-12-28 05:22 UTC** · gameplay/light-53 from 6de7be9 · Skin passed 3990 draws, including 534 on character materials. Fire passed with 77% of added light blocked. Both screenshots checked, no page errors. Fog running, then sun. Retry shade timing after the skyline change.

**2026-12-28 05:23 UTC** · gameplay/light-53 from c83dba6 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire. Unsuccessful shade. Running fog since 05:20:11 UTC. Next, sun.

**2026-12-28 05:26 UTC** · gameplay/light-53 from 312bc7b · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire. Unsuccessful shade. Running fog since 05:20:11 UTC. Next, sun.

**2026-12-28 05:27 UTC** · gameplay/light-53 from 73fd7e1 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog. Unsuccessful shade. Running sun since 05:27:32 UTC. Next, eye.

**2026-12-28 05:31 UTC** · gameplay/light-53 from d9b660c · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog. Unsuccessful shade. Running sun since 05:27:32 UTC. Next, eye.

**2026-12-28 05:35 UTC** · gameplay/light-53 from 0fd1e9e · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog. Unsuccessful shade. Running sun since 05:27:32 UTC. Next, eye.

**2026-12-28 05:36 UTC** · gameplay/light-53 from 878a737 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun. Unsuccessful shade. Running eye since 05:35:03 UTC. Next, lisuna-night.

**2026-12-28 05:37 UTC** · gameplay/light-53 from 6325317 · Fog and low sun passed. Light remained local in fog, exposure 1.25 to 0.94 into sun, stick walk 1.1 m. No page errors. Eye running, then night checks. Retry shade performance at end.

**2026-12-28 05:38 UTC** · gameplay/light-53 from adf52a7 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun. Unsuccessful shade. Running eye since 05:35:03 UTC. Next, lisuna-night.

**2026-12-28 05:42 UTC** · gameplay/light-53 from 6f81eb5 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun. Unsuccessful shade. Running eye since 05:35:03 UTC. Next, lisuna-night.

**2026-12-28 05:43 UTC** · gameplay/light-53 from 0bd06df · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade. Running lisuna-night since 05:42:24 UTC. Next, night-eyes.

**2026-12-28 05:46 UTC** · gameplay/light-53 from f4beeba · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade. Running lisuna-night since 05:42:24 UTC. Next, night-eyes.

**2026-12-28 05:50 UTC** · gameplay/light-53 from 9c8e372 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade. Running lisuna-night since 05:42:24 UTC. Next, night-eyes.

**2026-12-28 05:51 UTC** · gameplay/light-53 from 4077a76 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade, lisuna-night. Running night-eyes since 05:50:45 UTC. Next, story.

**2026-12-28 05:54 UTC** · gameplay/light-53 from acc0e88 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade, lisuna-night. Running night-eyes since 05:50:45 UTC. Next, story.

**2026-12-28 05:58 UTC** · gameplay/light-53 from 642a037 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade, lisuna-night, night-eyes. Running story since 05:57:50 UTC. Next, eagle-eye.

**2026-12-28 06:01 UTC** · gameplay/light-53 from 8116f14 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye. Unsuccessful shade, lisuna-night, night-eyes. Running story since 05:57:50 UTC. Next, eagle-eye.

**2026-12-28 06:03 UTC** · gameplay/light-53 from 76a4ccb · Eye passed, 1.25 sun to 1.49 in shade, max step 0.010. Lisuna-night stopped at line 190 on an empty caption. Night-eyes passed crawl and call, timed out on caught glide at line 148. Story in progress, then eagle-eye.

**2026-12-28 06:04 UTC** · gameplay/light-53 from 168489b · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye, story. Unsuccessful shade, lisuna-night, night-eyes. Running eagle-eye since 06:04:02 UTC. Next, smooth-frame.

**2026-12-28 06:07 UTC** · gameplay/light-53 from 7892186 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye, story. Unsuccessful shade, lisuna-night, night-eyes. Running eagle-eye since 06:04:02 UTC. Next, smooth-frame.

**2026-12-28 06:09 UTC** · gameplay/light-53 from 965ee6d · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye, story, eagle-eye. Unsuccessful shade, lisuna-night, night-eyes. Running smooth-frame since 06:09:01 UTC. Next, dragon-tree.

**2026-12-28 06:12 UTC** · gameplay/light-53 from 2e3e9dd · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye, story, eagle-eye, smooth-frame. Unsuccessful shade, lisuna-night, night-eyes. Running dragon-tree since 06:12:31 UTC. Next, review and document results.

**2026-12-28 06:14 UTC** · gameplay/light-53 from 721974e · Story, eagle-eye and smooth-frame passed with no page errors. Checked the story, vision and frame screenshots. Dragon-tree running, followed by the optimized shade timing check. Night failures documented above.

**2026-12-28 06:15 UTC** · gameplay/light-53 from a33e314 · Build, shader and group shots done. Mesa run after a SwiftShader timeout. Passed skin, fire, fog, sun, eye, story, eagle-eye, smooth-frame. Unsuccessful shade, lisuna-night, night-eyes. Running dragon-tree since 06:12:31 UTC. Next, review and document results.

**2026-12-28 06:17 UTC** · gameplay/light-53 from 57bc0b9 · Dragon-tree passed with 7 near draws and no page errors. Optimized shade retry running. Main at 70118c5 carries only the initial claim. Next reconcile its latest briefs and tracker on the work branch.

### Integration and controller evidence

Merged main at 70118c5 into the work branch. Its only LIGHT change was the claim. The two lighting sources were unchanged on main. Rebuilt the bundle from 339 source files and put the LIGHT pages in front of the latest shared briefs. Kept main's newer general QA files where both branches had changed them. [Story, Eagle Eye and Smooth Frame evidence from this run](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/a33e314/qa) is available in the earlier checkpoint. The controller suite ran on seed 905357006 on the pre-merge branch, with Mesa llvmpipe and a virtual pad. The shared test launcher skipped menu background drawing until play. This is a software renderer, so the frame test cannot establish phone performance.

**2026-12-28 06:20 UTC** · gameplay/light-53 from eb54063 · Merged 70118c5 on work branch only, retained shared QA, reapplied brief pages and rebuilt. Bundle syntax passes. Optimized shade timing still running on the pre-merge build, then check merged shaders.

**2026-12-28 15:03 UTC** · gameplay/light-53 from de6b22f · Resumed after environment interruption. Verified de6b22f on GitHub. Optimized shade retry matched 97.3% and 97.9% but took 7.61 ms vs 6 ms. Next profile CPU cost and reconcile newer daylight changes.

### Resumed 28 December

The work branch now also incorporates 1e1f11c. The daylight edit to the face and the other session's lighting changes for older bodies remain intact. The new shared dragon tree pictures replace our earlier ones, which are [available here](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/eb54063/qa/dragon-tree). Results recorded before this merge belong to the previous build.

**2026-12-28 15:05 UTC** · gameplay/light-53 from 1c92a94 · Rebuilt on main 1e1f11c, kept later daylight and old-body changes and restored current shared QA. Running shade on the merged build with CPU timings, then verifying both lamp budgets.

**2026-12-28 15:09 UTC** · gameplay/light-53 from 9012aee · Found world edits repeatedly cancelling sky and shadow updates. Stopped the diagnostic run after 30 frames without a second sweep. New slow-frame regression failed before the fix and now passes. Both lamp budgets and build pass. Full island shade rerun active.

**2026-12-28 15:09 UTC** · gameplay/light-53 from 52bfbb5 · Paused by Jessie. Stopped the shade test before a result, released LIGHT and left restart instructions above. No gameplay edits pending.
