# Screen size and mission timing · 74 and 75

**74 is finished and live in 1.14.54** (29 Dec 2026). What it does and saves: [PERFORMANCE.md](PERFORMANCE.md), "People who are small in the picture". The two missions of 75, the birthday supper and Homeward, are live in 1.14.57; the last entry below says how to go on with the other 35.

Begun by Codex on `gameplay/distance-74` from main cab60b1, finished on `claude/tender-ramanujan-f7n1rm`. [Tracker](unfinished-work.md) · [Frame rules](PERFORMANCE-MISTAKES.md)

### 2026-12-29 16:05 UTC · [starting revision cab60b1](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/cab60b1)

Claimed 74 and two runs for 75. Port the distance rules onto the current body builder, test the supper and Homeward on both profiles, then isolate stalls. No tests yet.

## Frame review before implementation [G]

[S] The original [prototype](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) supplies the tuning and controller comparison. Main already reads the optional policy in the strand, hand, skin and cloth renderers. Slot 055zzzzzzz8 is free at cab60b1. Use the current staged body creation unchanged.

1–4. Choose existing geometry per visible part, using its projected size. A cut can change every choice at once. No geometry creation or queued work. Stagger distant cloth updates by person and leave settled cloth asleep.
5–8. Read the draw's lens and buffer height, no layout reads or GPU queries for state. Keep translation offsets as numbers on the existing cloth state. Undo the previous offset before a solver step. A repeated draw must not accumulate translations. The current view determines detail, independently of shared body resolution. Keep the existing 55 ms catch-up and reject large jumps.
9–10. Run one browser at a time. Compare equal camera views with the policy off and on, inspect the captures and log long frames on both device profiles. Software timings only.

### 2026-12-29 16:08 UTC · [starting revision 23ee2c3](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/23ee2c3)

Ported 74 to cab60b1. Build and syntax pass. Homeward baseline starting in Chromium. Next run tests/by-size.cjs and the cloth tests, then profile both missions. No device results yet.

## Reproduction

Use Node with Playwright and Chromium, esbuild on PATH, then `python3 build.py` and `node --check game/hollow-hearth.js`. Here `source /tmp/env74` selects system Chromium and a temporary esbuild. Run only one browser at a time.

- `node tests/by-size.cjs` compares the same supper views. Read the actual canvas sizes. The prototype used a private function and disabled the scaler, so it could not exercise the floor.
- `node tests/still-cloth.cjs`, then `PART=0/3 node tests/keilan-clothes.cjs` and repeat with 1/3 and 2/3.
- `DEVICE=iphone FROM=homeward WALK=1 SECS=70 node tools/perf/play.cjs` and `DEVICE=iphone FROM=supper SECS=300 node tools/perf/play.cjs`. Repeat with DEVICE=chromebook. Keep reports separate. Look for the AFTER THE DARK line and check the marks to confirm progress.
- Main cab60b1 Homeward, iPhone profile, 70 s, no page errors. After warmup 508 samples, median 48 ms, p99 453.1 ms, worst 833.7 ms, 119 above 100 ms. The host flagged high load. No speed claim from these numbers. The first profile also missed the CPU alignment marker, giving empty causes. Recheck attribution before optimizing.

### 2026-12-29 16:12 UTC · [starting revision 4b78727](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/4b78727)

Homeward baseline on iPhone profile finished with 0 page errors and 119 frames over 100 ms after loading on a busy host. Initial supper test underway. Rerun with corrected scaler access, then check clothing and both profiles. See handoff for commands.

The first comparison stopped at the private scaleCanvas() call after reaching the table. a01343c uses resize() with the actual floor and ceiling. Check for two distinct canvas sizes and all 12 pairs. The updated mission runner records the device, scene, start time, body and detail flags, and any cloth, body or save errors. If V8 did not sample the timing marker, use Chromium's NavigationStart for alignment and check it against the profile range. No release tag while testing.

### 2026-12-29 16:15 UTC · [starting revision a01343c](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/a01343c)

First by-size run reached supper then failed on private scaleCanvas. Corrected in a01343c. Rerun underway. Mission profiler now records active detail, internal errors and fallback clock alignment. Next read the 12 view pairs, then the sequential mission logs.

Run `node tests/by-size-policy.cjs` for deterministic threshold and skipped cloth frame checks. For a 17-position studio walk run `node tests/by-size-walk.cjs` after the controller and clothing runs. Inspect the strip in qa/by-size/walk.jpg for a sudden change or a missing body. Leave release tagging to integration on current main.

### 2026-12-29 16:17 UTC · [starting revision 8a3ea0d](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/8a3ea0d)

Policy test passes for device selection, zoom, repeated cloth draws, sitting and teleport. Corrected comparison is past the loading screen. Next inspect the paired images, run the mission and cloth checks serially and inspect the 8 to 12 metre walk.

### 2026-12-29 16:21 UTC · [starting revision 95dd353](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/95dd353)

Running supper view comparison. Latest output: 147s the dark lifts. Resume from the current test using docs/distance-74.md, then run Homeward iPhone.

### 2026-12-29 16:25 UTC · [starting revision 97b140e](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/97b140e)

Running supper view comparison. Latest output: 147s the dark lifts. Resume from the current test using docs/distance-74.md, then run Homeward iPhone.

### 2026-12-29 16:28 UTC · [starting revision fada304](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/fada304)

Running supper view comparison. Latest output: 147s the dark lifts. Resume from the current test using docs/distance-74.md, then run Homeward iPhone.

### 2026-12-29 16:32 UTC · [starting revision 0068c12](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/0068c12)

Running supper view comparison. Latest output: 147s the dark lifts. Resume from the current test using docs/distance-74.md, then run Homeward iPhone.

The full comparison reached the supper but exceeded 1,200 seconds on SwiftShader before it could return any images. The next run writes one image and result at a time. Timeout extended for software rendering, no changes to visual or triangle thresholds. Complete the queue one browser at a time, then rerun tests/by-size.cjs.

### 2026-12-29 16:34 UTC · [starting revision 9ce483f](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/9ce483f)

Supper comparison exceeded 20 minutes in software. Save each pair during the retry with a longer timeout. Homeward iPhone running, Chromebook next. Continue with both supper profiles, clothing checks and the paired rerun. No device claims.

### 2026-12-29 16:37 UTC · [starting revision b25166a](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/b25166a)

Homeward iPhone 70 s ran with both flags and zero errors. After loading 280 samples, 154 above 100 ms, p99 559 ms, worst 891 ms including leaf mesh creation. Host busy. Chromebook navigation timed out at 30 s. Retry with 180 s navigation allowance after the queued supper and clothing runs.

## Homeward follow-up [M]

The iPhone profile at 8a3ea0d shows leaf16Sort in the 891 ms frame, and rock and blur among the top self costs. [S] See 012 ib82Mesh, 055zzzzz5 leaf16Sort and 055zzzzzl rock. The plant builder copies the whole array to float32, partitions back to the JS array, then makes another float32 copy. The crag blur recomputes boundary offsets even on the contiguous inner axis.

[G] Build the final plant buffer in one stable partition. Preserve the original float32 classification. Specialise only the contiguous axis of the same five-tap blur, with identical edge replication and operation order. No extra shared scratch state, allocations per draw, GPU queries or jobs. These run once per new mesh, independent of clocks and repeated draws. Verify every value against the original before profiling again. Compare with ?mesh75=old.

### 2026-12-29 16:40 UTC · [starting revision cb3ca76](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/cb3ca76)

Task 75 Homeward mesh changes built. Identical results for 6 plant partitions and 18 terrain tests. Supper iPhone running on pre-mesh build. Next profile current code on both missions, check cloth and rerun by-size with saved images. See notes for first timeouts.

### 2026-12-29 16:44 UTC · [starting revision 508256e](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/508256e)

Running supper iPhone. Latest output: 390s {"at":[166.5,168.5],"who":24,"cast":3,"t":223.82,"leg":null,"mem":true}. Passed: Homeward iPhone. Inspect failures: supper view comparison, Homeward Chromebook. Resume from the current test using docs/distance-74.md, then run supper Chromebook.

### 2026-12-29 16:47 UTC · [starting revision 0ec06ad](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/0ec06ad)

Running supper Chromebook. Latest output: 39s title. Passed: Homeward iPhone, supper iPhone. Inspect failures: supper view comparison, Homeward Chromebook. Resume from the current test using docs/distance-74.md, then run still-cloth.

### 2026-12-29 16:59 UTC · taken over by Claude on `claude/tender-ramanujan-f7n1rm`

Jessie asked for 74 and then two missions of 75. Codex's last push was 16:47. Its commits are merged here and its branch is left as it was. The build from source is byte for byte Codex's build. `by-size-policy.cjs` and `mission-mesh.cjs` PASS (plant partition 3.06 → .86 ms, blur 1.05 → .35 ms, both in node, alone). Read through the cloth offset: `st.last` is the hips at the last step, for people who stand and people who sit, and a second drawing of the same picture adds nothing. `by-size.cjs` is running.

### 2026-12-29 17:03 UTC · the supper comparison is through

**Withdrawn 17:20: the pictures of this run prove nothing about clothes and hair.** Jessie saw them and asked "Why does their clothing look black?". The test left out `generateMipmap` while it was not painting (since a01343c), so every
texture made meanwhile stayed without its smaller copies: cloth was black and hair was missing, in both halves alike, and so they matched. The game itself is not black (`qa/still-cloth/still.jpg`, same table, same minute). The counts of
triangles hold; the shares of changed points do not. The test now paints with whole textures and counts those that are not. Being run again.

`tests/by-size.cjs` ALL PASS in about four minutes (one browser, nothing else running): all twelve views at two resolutions (1266x585 and 506x234). **1,409,011 triangles a picture instead of 1,822,030.** Visibly other points: .26 to .86 of a hundred. Brightness: at most .10 of 255. No page errors, and it is off on a computer.

Looked at `qa/by-size/`: faces, hands, hair and the table are the same to the eye. One difference: the rush skirt of the woman nearest the lens (`later.jpg`, bottom left) has a few more grey streaks across the lap. Being measured: what it costs to leave the nearest person's cloth in full.

`tests/keilan-clothes.cjs` opens the game as a computer, where the rule is off, so by itself it tests nothing of 74. New: `QUERY='&bysize=1'`.

### 2026-12-29 17:27 UTC · each part measured alone, on whole textures

The supper at a standstill, an iPhone's picture, thousands of triangles spared of 1,973 and points of a hundred that are visibly another colour ("left", where two equal drawings come out equal to the last point):

| Part, its limit | Sharpest (1266x585) | Coarsest (506x234) |
|---|---|---|
| every lock of hair, .0075 | 110, 0 % | 214, .04 % |
| the same, .0050 | 110, 0 % | 508, .1 %, but brow curls and part of the plait gone: **not taken** |
| soft edge of hair, .0060 | 64, 0 % | 183, 0 % |
| that edge over the outer layers only, .0016 | 181, .01 % | 181, .01 % |
| hands, .0022 | 49, 0 % | 61, 0 % |
| lashes and brows, .0030 | 10, 0 % | 40, 0 % |
| cloth, .0016 (as it came from the side branch) | 115, **2.78 %** | 131, **3.09 %** |
| cloth, .0040 | 4, 0 % | 131, 3.09 % |

So all of it stays as it was but cloth. **Decision:** in a scene cloth goes by size alone, .0085 (whoever sits at the same table keeps it at any sharpness), the coarsest sheet from .030; outside a scene the old distances stay and size can only add to them, so nobody gets more than before.

### 2026-12-29 17:36 UTC · the supper and the walk, on whole textures

- `by-size.cjs` ALL PASS (239 s): twelve pairs, at most .32 of a hundred points visibly other, 1,529,468 triangles a picture instead of 1,823,552, brightness within .02 of 255, no texture without its smaller copies. All looked at: the same faces, plaits, rushes and hands.
- `by-size-walk.cjs` ALL PASS (104 s; `HIGH=234` as well): Lisuna at most 1.4 of a hundred points, Asha Wren .2, Toma Fen .3, two equal drawings 0.
- **What looked like bare hips in the first strips of that walk was the test.** Cloth takes one step a picture, by `ISW117.frame`. The studio counts those with a clock of its own; inside the test's loop it stood still, and it ran between two drawings of the same moment. The loop
  counts now, and all drawings of a moment belong to one picture. What still shows under Toma's and Asha's belt is the hide that is painted on everybody's hips, not skin (`keilan-clothes` looks for skin there, walking and from behind, and finds none).
- In a scene only (`cine`) a rush stem gets fewer sides by size; outside one it stays as it was.
- Running now, one browser at a time: `story`, `smooth-frame`, `eagle-eye`, `dragon-tree`, `cliffs`, `still-cloth`, `keilan-clothes` (three parts, `QUERY='&bysize=1'`), `hands`. **Next:** `python3 build.py --release 1.14.54`, main, then the two missions of 75.

### 2026-12-29 18:15 UTC · 74 into main as 1.14.54

- All pass on the build before the merge: `story`, `smooth-frame`, `eagle-eye`, `dragon-tree`, `cliffs`, `hands` (as a computer), `still-cloth`, `keilan-clothes` in three parts with `QUERY='&bysize=1'`. Pictures looked at: everyone dressed, skirts at the belt.
- `by-size-walk.cjs` has a phone's own settings now (`quality` 1, and 0 for the lowest sharpness, where the game takes people's detail down as well). As a computer it said 9.8 of a hundred points for Asha Wren at 4 m: a computer keeps the finest cloth to 5.2 m, a phone there only to 1.6 m. With a
  phone's settings at most 1.6 (Lisuna at 3 m, lowest sharpness). It asks for fewer triangles over the walk, no longer from 8 m on: at the lowest sharpness distance alone had taken everything by then.
- Merged with main's 1.14.53 (legs on slopes, breath on hills); no file of theirs touches these.
- **75, next:** main's build before this one against this one, the supper (372 s) and Homeward (70 s, walking), iPhone 13 and Chromebook, alone on the machine, with `tools/perf/play.cjs`. Then mend the longest waits.

### 2026-12-29 18:45 UTC · 75: the supper and Homeward, what was mended

Played with `tools/perf/play.cjs` on 1.14.54, an iPhone 13 and a Chromebook. New: `MEMORY=1` holds Y at the supper, so a run begins with Ralena's memory and reaches the run after Aulinai in 128 seconds.

- **Found:** at the supper `HH.bodySteps16` worked without a rest, 41 % of all time. A probe on it showed one body, Lisuna's old one, handed over and lost every half second. **Mended:** `own` in `055zzzzzzzk`; `055zzzo` no longer gives her the one turn a picture has either.
- **Found:** in the memory Pale 2, Pale 3 and the brother-in-law were let go by the mesh budget of `051` and made again every three seconds. Not the budget's fault: `055zzzzzzx` asked for the 1.3 a scene begins with, `055zzzo` drew the .9. **Mended:** `HH.phoneFaces16.wanted`.
- **Mended as well:** `findPath(…, pause)` (002), `waySteps` (055zzza), `meetingSteps16` and `ahead16` (055zzzb), the timer's autosave picture (055d, `shotLater`), the boat's landing place and the search for the memory's strand (055zzzl).
- **iPhone, whole supper with the first of these:** 22 pictures over 40 ms instead of 213, half of them under 8.7 ms instead of 15.5. Homeward as an iPhone with all of them: longest 44 ms instead of 68, half under 5.6 instead of 7.7.
- `tests/first-sight.cjs` ALL PASS (eight islands: the same place and way, no piece over 6.4 ms). **Not run yet:** `tests/made-once.cjs` (new), `autosave`, `start-and-save`, `bodies-in-steps`, `unseen-bodies`, `supper-skip`, `aulinai-ravine`, `flat-shore`, the four regressions.
- Running: Homeward and the whole supper as a Chromebook, then the whole supper as an iPhone. **Next:** those tests, the shaders the book lacks (`tools/perf/shader-book.cjs --add`), the numbers into PERFORMANCE.md, release 1.14.55 to main.

### 2026-12-29 19:05 UTC · 75: merged with 1.14.55, six stale shaders, tests running

- **Found:** the shader book still held the words the hair shaders had before 1.14.42. Every device built those six for nothing and the right ones in play. **Mended:** `shader-book.cjs --renew`, and `--add` for the rim of the walk. `--check` says none is missing for these two missions.
- Merged with main's 1.14.55 (running legs on slopes, landing); only the built game was in conflict and it is built again from source. This goes out as **1.14.57**.
- The whole supper as an iPhone with everything: 4 pictures over 40 ms (213 before), longest 73 ms (108), 99 of 100 under 16 ms (45). As a Chromebook before: 139 over 40 ms, longest 105; after is running.
- Plain Node tests pass: `first-sight`, `first-strand`, `flat-shore`, `lisuna-days`, `lisuna-shore`, `lisuna-cinema`, `ralena-memory`, `sisters-wood`, `sisters-music`, `mission-mesh`, `kill-memory`. **`lisuna-route` and `lens-plants` fail on 1.14.54 just the same** (a missing `drawAmbient` in the test's own
  stage; a young palm's fronds): not from here, not mended here.

### 2026-12-29 20:12 UTC · 75: a fault of its own found by the tests

- **`tests/autosave.cjs` found it:** the autosave that no longer draws a picture of its own kept none at all on a computer. `render:after` is heard for the reflection in the water first, with the canvas still empty. Phones draw no reflection, so the runs as an iPhone had not shown it. **Mended**
  (`shotStep` in `055d`): not for the reflection, once more when a copy came out empty, and after a menu is closed instead of never. Never was on main.
- Pass on the merged build: `start-and-save` (ALL PASS), `bodies-in-steps` (ALL PASS, 18 million numbers the same), `supper-skip`, `aulinai-ravine` (ALL PASS, pictures looked at). `made-once`: the check on the memory counted a neighbour who isn't in it; put right.
- `unseen-bodies` had stopped since 1.14.44 at 3,100 points that differ by one step of 255 in settling cloth, so nothing after it was looked at any more. It lets single steps through now.
- Running on the rebuilt game (`esmaru-1.14.57`): `autosave`, `unseen-bodies`, `story`, `smooth-frame`, `eagle-eye`, `dragon-tree`, `made-once`, and `made-once` on 1.14.54, where it has to fail. **Next:** read them, `python3 build.py --release` with the next free number, sheet, main.

### 2026-12-29 20:45 UTC · 75: the supper and Homeward into main as 1.14.57

- All pass on the build that goes out (`esmaru-1.14.57-202612292009`): `autosave`, `unseen-bodies` (all of it, for the first time since 1.14.44), `story`, `smooth-frame`, `eagle-eye`, `dragon-tree`, `made-once`. On the build before the mended autosave picture, which changed nothing else:
  `start-and-save`, `bodies-in-steps`, `supper-skip`, `aulinai-ravine`. The pictures were looked at.
- The numbers were taken on 1.14.54 and on this work merged with 1.14.55, alone on this computer. **Nothing of it has been timed on a real phone or Chromebook.**
- **Still long in the supper:** the save at the end of the meal, the first picture of the memory, one step of a body that is a single loop, the first picture of the run (41 to 79 ms, one of each in six minutes).
- **How to go on with the other 35:** `FROM=<mission> SECS=… DEVICE=iphone|chromebook OUT=… node tools/perf/play.cjs` alone on the machine, first the ones that were walked at 1.14.30 (Weaver, Rescue, Hunt, the night). Look first for work that never stops, not for the longest picture: half of all pictures
  at the supper were slow because of one body made over and over. Then `shader-book.cjs --check` with the `*-used.json` it leaves.
- Codex's branch and PR 19 are as they were left; everything of theirs is in main.
