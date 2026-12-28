# Lisuna and the first landing

**Latest work**  Read [the live handoff](LISUNA-OPEN-HANDOFF.md) for the birthday, Ralena and open days.

**Day 2 · The Sisters**  Start with [The Sisters](THE-SISTERS.md) on gameplay/first-light-landing. That handoff supersedes older branch pointers and timing below. [Script library](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts) holds the originals and review sheets.

For the latest walking, hillside and landing fixes, start at [the 1495 island handoff](ISLAND-1495.md#straight-walking-and-the-common--gameplayfirst-light-landing) and read through the last checkpoint. The [controller follow-up](CONTROLLER-FOLLOWUP.md) and earlier notes here cover previous builds.

See [First encounter](FIRST-ENCOUNTER.md) for the v11 scene, checkpoints and test status.

## First encounter update

The new mission is mandatory on gameplay/first-light-landing. Start with docs/FIRST-ENCOUNTER.md for the controller run, new side-branch checkpoints and open work. The older first-oar and day-three notes below describe the preceding act. Do not route day three directly to the ship. The new handoff takes precedence for the encounter.

## Handoff, 19 Dec 2026: read this first

Written by the Claude session that worked on Lisuna's act, the Pale infection and the docs library, so that any agent can
carry on if that session stops. Branches:
- `gameplay/first-light-landing` and `claude/kind-lamport-ep47pd` carry the same work.
- `docs/repository-organization` is the docs library. It has its own handoff: `docs/handoffs/REPOSITORY-ORGANIZATION.md`
  on that branch.
- `main` is at `a21063a`. **Jessie, 19 Dec: "If you happen to finish before, then just push the main."** Once the open
  items below are finished and pushed, fast-forward `main` to `gameplay/first-light-landing`. Never force it. Do not
  merge the docs branch into `main` or gameplay without asking Jessie.

### Set-up that is not in the repo
- **esbuild:** `build.py` needs it. Install it once outside the repo (`npm i esbuild` in a scratch folder), then run
  `ESBUILD=<that folder>/node_modules/.bin/esbuild python3 build.py` and `node --check game/hollow-hearth.js`.
- **Browser tests:**
  - Run them with `FULL=0` (the headless shell). Full Chromium clamps the frame time and the game clock barely moves.
  - Seed 905357006 is the one the shots are compared on.
  - Run one heavy browser test at a time, in the background. Look at every shot it writes to `qa/`.

### How to drive the pad (learned the hard way, 18 and 19 Dec)
- **Y:** a tap does the obvious action, and holding Y opens every action (`055zzz1`).
  - Below 12.5 fps the hold builds frame by frame (each frame counts for at most 0.08 s), so a fixed 0.9 s press is not a
    hold in the headless shell. Hold until `#pie` shows: see `padAct` in `tests/pale-bite-play.cjs`.
- **Aim first.** With nobody in the crosshair, a held Y opens the quest screen and pauses the game. Close any open screen
  with B, then check `inMenu||paused` is false.
- **The list:** it shows three actions a page; page on with "Something else". `__padChoose` only sees visible buttons.
- **A fight closes the Y list** (`fightNow111`). A Pale that bit someone, or someone newly risen, attacks the player.
- **Hold Y on a villager and they stop and turn to you** (`HEED16`, `055zzzd1-heed.js`, 19 Dec). **Written, NOT yet run
  on the pad.** Before this they walked on through the hold, and at low fps out of reach before the list opened. Test:
  `FULL=0 node tests/heed-play.cjs`. The Pale bite test no longer holds anyone still by hand; if HEED16 fails, put the
  staging back (it is in the a63417f version of `tests/pale-bite-play.cjs`).

### State of each piece
1. **The Pale infection (`055zzzd-the-bite.js`, `PALEBITE16`): on the side branch, in progress.** 16 of 18 controller checks pass. Taking blood from a killed bearer's body fails after an earlier cure in the same run, and so does the drink after it. Evidence and the next step are in item 6 below and in PALE-BITE.md. The test is `FULL=0 node tests/pale-bite-play.cjs`, about 12 minutes; the logic test is `node tests/pale-bite.cjs`.**
2. **The first strand's camera: fixed in code, not tested in the browser, NOT on the side branch.**
   - **Cause:** in `cine-strand.png` and `cine-no-answer.png` the lens stood inside Lisuna's own woven outfit (her
     supplied mesh is "Woven Warrior"). It was not a prop: `clearView` in 055zzzc checked terrain, trees, shrubs, houses
     and the wall, but not the cast.
   - **The change (two hunks in `source/main/055zzzc-lisuna-days.js`):**
     - In `clearView`, after the wall check, add
       `if(typeof C117!=='undefined'&&C117.cast)for(const c of C117.cast){if(Math.abs(c.x-x)<1.6&&Math.abs(c.z-z)<1.6&&Math.hypot(c.x-x,c.z-z)<1.6)return false;for(let u=.15;u<=.5;u+=.175){const px=x+(t.x-x)*u,pz=z+(t.z-z)*u;if(Math.abs(c.x-px)<.45&&Math.abs(c.z-pz)<.45)return false}}`.
     - In `strand()`, change the view distance from `3` to `Math.max(3,Math.hypot(x-P.x,z-P.z)*.5+2.2)`.
   - **To finish:**
     - Apply the change and build.
     - Run `PART=strand FULL=0 node tests/lisuna-cinema-play.cjs` and look at the new `qa/lisuna-cinema/cine-strand.png`
       and `cine-no-answer.png`: both of them should be in frame.
     - Rerun `PART=bite`, `PART=name` and `PART=hold`, because `clearView` serves every scene in the act.
     - Update CINEMATIC-EMOTION.md ("Seen in the screenshots and still to fix") and item 8 below, then commit and push.
3. **Fresh fold shots: not done.** Run `DAYS_SHOTS=1 FULL=0 node tests/lisuna-night.cjs` and look at each `qa/lisuna/days-*`
   shot. They should show the coursed wall and Oswin in the Pale look. The tracked `days-hands.png` and `days-heel.png`
   still show the old wall and should be replaced.
4. **Regressions for this wave: not run since the cinema push.** Run `tests/story.cjs`, `tests/eagle-eye.cjs`,
   `tests/smooth-frame.cjs` and `tests/dragon-tree.cjs` one at a time. `tests/fire-bite.cjs` fails 3 checks on `2205c61`
   too (item 9), so do not count those three against this work.
5. **The docs library (`docs/repository-organization`): checkpoint pushed at `7e6d7ff`.** Gameplay up to `11ca403` is merged
   in and the checker passes. The next steps are in that branch's handoff: merge again once the Pale bite is on gameplay,
   update the living briefs, and catalog the new paths.
6. **Still open from before:**
   - the peg at 19:15 is dark;
   - the mallet floats;
   - Codex's checks (eagle-eye, dragon-tree);
   - Jessie's open questions in PALE-BITE.md §6 and CINEMATIC-EMOTION.md §6.

### Work-in-progress checkpoint (19 Dec, later): on `claude/kind-lamport-ep47pd` only, untested

Pushed so nothing is lost; **gameplay/first-light-landing stays at a63417f, the last tested commit.** In this checkpoint,
none of it yet run in the browser:
- `HEED16` (`055zzzd1-heed.js`) and its test `tests/heed-play.cjs`; the hand staging removed from `tests/pale-bite-play.cjs`.
- The strand camera fix (the cast check in `clearView`, the longer strand view) is applied in `055zzzc`.
- The attack under the fold (`fold(h,'attack')` in `055zzzc`): the camera 2.8 m instead of 3.3, and one low warm side
  light for "19:15, last light". Check it in `qa/lisuna-cinema/cine-peg.png` with
  `ISLAND_SEED=905357006 FULL=0 PART=bite node tests/lisuna-cinema-play.cjs`.
- `tests/pale-bite-play.cjs` prints what *Take their blood* depends on at step 6 ("take needs", "after the miss").
  A run with that logging (`bite11`) was in progress at this checkpoint.
Next: run `tests/heed-play.cjs`, the cinema parts `strand` and `bite`, then `tests/pale-bite-play.cjs`; look at the
shots; fix; then push to both branches.

## Resume here

Work on `gameplay/first-light-landing`. On 18 Dec Jessie had main fast-forwarded to `a21063a`, and allowed agents to push to any branch (both `gameplay/first-light-landing` and `claude/kind-lamport-ep47pd` carry the same work). Check the remote again before integrating newer work. Only fast-forward main when Jessie asks.

**Every agent must read AGENTS.md and CLAUDE.md, update this handoff and push each completed piece immediately.** Use explicit file paths. Keep other people's QA out of the commit. Leave the two pre-merge stashes in place. The earlier engineering log is available via `git show a5ee48b:docs/LISUNA-HANDOFF.md`. Do not use Blender. Jessie wants small in-game screenshots.

Read [Lisuna](LISUNA.md), [the first night](LISUNA-FIRST-NIGHT.md), [the following days](LISUNA-DAYS.md), [Mateo](THE-WEIGHT-OF-A-NAME.md) and [mission research and playtest criteria](MISSION-CRAFT.md).

### Immediate work

1. Verify the recent five-part Mateo film in the campaign, starting with a real Continue from the search save. The last run before the fix timed out at the film when a static server ignored the seek. `57727e6` adds a seekable blob fallback and the actual video passed the standalone test. If a run fails, record seed, last prompt and whether the timeout was at the title, Continue or the film. The real Continue in track8 reached the search but restored the player at the wrong location. The latest 052 defers the start of the pending leg until 055zp has finished restoring the founder and actor poses. Unit tests passed, including superseded loads. Inspect /workspace/scratch/track9 for the new position log or use the command below.
2. Repeat the four general regressions in CLAUDE.md one at a time. With software graphics the moving title took 149 seconds against a 120-second limit before the first input. Story and Eagle Eye timed out there. The earlier run stopped before Smooth Frame and Dragon Tree completed. Use the existing plain title setting `menuWorld94:false` for the next attempt. Do not treat a timeout as a passing gameplay test.
3. Inspect the doorway again. Asha now visibly offers the jar and the lamp lights both faces, but Lisuna looked toward the lens in the last shot. Check eyelines, the angle of her wrists, and the same scene on another island. Actual controller hardware, phone touch, headphones and sustained frame rate still need review. The native rig was tested in software. A permanent T-pose was not reproduced on every device.
4. The free interval still pauses daytime villagers. Keep Keilan lines provisional until Jessie approves them and records Lisuna.
5. **Done 18 Dec:** the household was checked against canon and holds (LISUNA-DAYS.md section 11). Oswin's door voices fall quiet after the treeline (Jessie: the treeline counts, both doors; `quietOswin` in 055zzzc). Fixed the dropped second memory of the day (`remember68` dedupes by kind). Tested in `tests/lisuna-days.cjs` only (Node); no browser run of the quieting yet.
6. **The Pale bite (`PALEBITE16`, `055zzzd-the-bite.js`): built, on the side branches, controller run 16 of 18 (in progress).**
   Jessie's rules: turning is dying; the infection kills about 95% of the time; the cure is a bearer eaten whole and alive (corrected 22 Dec: the blood cure below was never Jessie's and is removed), which they
   give only to someone close (partner, child, friendship 50+) or which is taken from their body within three hours of
   death; anyone who dies infected, of anything, wakes Pale. Research, rules and open questions: [PALE-BITE.md](PALE-BITE.md);
   the Game Bible has the rules. On 19 Dec the controller run (`FULL=0 node tests/pale-bite-play.cjs`, seed 905357006) passed 16 of 18 checks with no page errors, every pad step through the pad: the fever, nursing (hold Y on the fevered person, *Nurse* on the first page), her death of it with the body and the cause, her rising at night from where she lay, one in twenty living, the bearer refusing when not close and giving a bowl when close, the bowl in the save, drinking it, and the player's death as the canon choice. **Two fail, still to fix:** after the player has been cured once in the run, a killed bearer's body does not offer *Take their blood* (neither on the pad nor by direct call), so the drink after it fails too. On 18 Dec, with no earlier cure, taking from the body passed. Next step: log `PALEBITE16.bite(P)`'s return, the player's course and `freshBearer` for the body in step 6 of the test, and fix whichever condition fails (check `q.role` and `cleared16` after a cure, and `c.ended` on the lost cure).
   Fixed while playing: the global was renamed from `BITE16` (055zzw's fire API owns that name) and 055zzzc calls
   `PALEBITE16.bite`; the bite's actions (Drink, Give, Ask, Take) and SICK16's Nurse for the bitten now lead the Y list,
   which pages three at a time and ran to nine pages; the test now holds Y and aims as a player does (a tap does the
   obvious action, a held Y with nobody in the crosshair opens the quest screen, which pauses the game, and below 12.5
   fps a hold builds frame by frame). Villagers did not stop when the player held Y on them, so at low fps they walked out
   of reach mid-hold; `HEED16` (`055zzzd1-heed.js`) is written to stop them and turn them to the player (not yet run). Open for
   Jessie: Keilan carriers always survive (so the real rate among Originals is nearer 64%); immune Originals shrug the
   bite off (Lisuna may roll immune); `feedLiving71` still turns a Pale back; whether the cured become bearers; the
   provisional Keilan lines.
7. **The mission pass Jessie asked for on 18 Dec** ("as much detail, if not more, than a GTA 6 mission ... the player needs to feel connected to it"; then "research rockstar gameplay and try to go past that standard"). Research: [ROCKSTAR-STANDARD.md](ROCKSTAR-STANDARD.md). Plan, lines and next waves: [LISUNA-MISSION-PASS.md](LISUNA-MISSION-PASS.md). **Wave one is built:** talk on every walk of her act (`055zzze-lisuna-talk.js`). It covers earshot and calling, cut-offs that remember why, closeness-gated lines with Asha beside Lisuna, three X prompts where silence counts, reactions, place thoughts (never at the strand), the rope walk, door and fire codas, memories and the speaking head. `tests/lisuna-talk.cjs` (Node) passed. `tests/lisuna-talk-play.cjs` (browser, pad) **passed on 18 Dec** on seed
905357006: the line, the prompt, the lie, walking beside her, calling and the cut, the resume, the door coda, no
errors. Fixed while playing: the escort leg ended before Asha's question could open, and the long way reached her door
with a question still open; one talk now carries across the join, and the door waits up to 9 s. Idle lines ("Are we
waiting for something?") no longer come in front of an answer she is owed. Next waves: the fold staging (Oswin's look, the wall, the mallet, the attack in motion), Lisuna's body, the score by beat, small hand actions, and Mateo-time Keilan lines about the walk.
8. **The cinema layer, 18 Dec (`055zzzf-lisuna-cinema.js`, HH.lisunaCinema), from Jessie's ask to "capture the raw
   emotion of the story using cinematic elements and story telling".** Research and the plan: [CINEMATIC-EMOTION.md](CINEMATIC-EMOTION.md)
   (§8 is what is built). Built and passed on the pad (`tests/lisuna-cinema-play.cjs`, `PART=bite|strand|name|hold`,
   seed 905357006, shots in `qa/lisuna-cinema/`) and in Node (`tests/lisuna-cinema.cjs`):
   - decision scenes push in;
   - reaction holds on the listener (Dara after "He asked for you" checked on the pad; Asha's door and Ralena's "I will
     move her name" in Node only);
   - the bite heard from inside, and the unheard true name;
   - hold A to put Lisuna's arm between them;
   - the rope rumbles the pad;
   - the knock with no answer on the first strand.
   In the same pass (055zzzc): the coursed dry-stone wall, Oswin in the Pale look, and Oswin's empty-handed knot at the
   treeline. Known issues seen in the shots:
   - the first strand's camera can land inside Lisuna's own woven outfit (`cine-strand.png`): the view search does not
     check the cast. A fix is written but not browser-tested; see the 19 Dec handoff at the top;
   - the peg at 19:15 is dark and its figures are small;
   - the mallet still floats.
   Next: fix those two shots; then the next steps in CINEMATIC-EMOTION.md §7 (shot lists and letterbox, Lisuna's hidden
   wound as pose layers, "What I didn't tell Mother", the goats at dawn, LB for Oren's hand, and the song and the lament
   once Jessie answers §6).
9. **The regression wave on 18 Dec, after the talk, cinema and wall changes (bundle without 055zzzd):** story,
   smooth-frame and the night route (`tests/lisuna-night.cjs`, supper to canoe) passed. `tests/fire-bite.cjs` failed 3
   checks, and it fails 3 on `2205c61` (before this work) too: both RT grip throws fail every time (the person moves
   0.06 m), and one of "a crew member pushed into the fire" or "the fish is roasted" fails at random. That is the
   throw (055zzx) and the fire (055zzw), not Lisuna's act, and still needs fixing. Not rerun this time: eagle-eye and
   dragon-tree. Earlier the same day, before these changes: story and smooth-frame passed. Eagle-eye timed out after "screen clear", in its own start loop, before its first check. Dragon-tree timed out at the 120 s title wait in wild-arrivals.cjs. Both are the software-graphics start-up stalls noted in item 2, not failed checks, but they have not been shown to pass. Re-run them one at a time.

## Story constraints from Jessie [S]

- **Her father died before Lisuna was born.** A Castilian raider slit his throat. The Pale ate his body. He never turned. Ralena was pregnant, witnessed it and blocked it out. Lisuna never met him and believes he might have turned or been taken to Europe. No shared childhood memory or early reveal. Her twelve-year-old twin siblings were taken aboard a ship. Their fate remains unknown. See `066e580` and the test in tests/lisuna-vigil.cjs.
- Lisuna's story opens on her eighteenth birthday. Aulinai, her nineteen-year-old childhood friend, is starving. The Pale are still human, remember their lives and need human flesh. The Keilan view them as part of nature. A person sharing shelter with a Pale loved one must feed them regularly.
- Gil and other crew kill Aulinai after Lisuna leaves. Mateo is unaware. Only a player returning to the first strand can find her remains. No quest marker, omniscient reveal or living reunion after the landing. Preserve that discovery as the new days open up.
- Stay with Lisuna for a full first act over several days. Allow exploration between missions. Once a mission starts, finish it or retry, with a skip after repeated failures. This applies to both leads. Keep the player behind cover during the first landing. Álvaro sees her and lets her go. Being detected by the other men fails the mission.
- The next morning's search leads to a household secretly feeding a turned loved one. Let Lisuna conceal it at a real risk to someone else. Show the outcome in play and let later dialogue remember it.
- Mateo uses Don Álvaro's name. Play the outside narrator's backstory in short, slow fragments during his early missions after Lisuna's act. Keep Fernando's death out of the introduction. Do not conflate Fernando with the nobleman. Lisuna speaks personally. Current gameplay lines use English stand-ins for Keilan.

## Playable route and code [G]

- Skipping the supper and the memory (Jessie, 20 Dec): hold Y for four seconds (`SKIP` in `055zzzk`; it was ten until Jessie, 28 Dec: "that just feels like too long. Make it like 4 or 5 seconds") at the table to cut to Ralena's memory, and hold again inside the memory to return to the table at her refusal. Keyboard: hold E, Space or Enter. Touch: hold the corner chip. A tap of Y still talks or eats. The question counts as asked, and `story.birthdaySkipped` is set (optional, so old saves load). The hold must be released between the two skips. Code: `skipInput` in 055zzzk, `skip()` in 055zzzl. Test: `CHROME=/usr/bin/chromium ISLAND_SEED=905357006 node tests/supper-skip.cjs` (virtual Xbox pad, passed: a short hold skips nothing, a 10 s hold reaches the memory, the second hold returns to the refusal, no page errors).
- Phone faces (Jessie, 20 Dec, iPhone 13: "scary"). Phone mode (051, `S.phone1202`) built every person at crowd detail .48, whose face mesh drops the eye and mouth shapes, so the supper guests showed white slits for eyes. `055zzzo-phone-faces.js` (PHONEFACE16) gives the nearest six people under 7 m the desktop close detail (1.3) through 051's `HU.singleActorDetail`. Everyone else keeps .48, and the 36-mesh / 40 MB budget still applies. Verified in iPhone 13 emulation (`DEVICE=iphone PART=birthday TABLE_ONLY=1 node tests/lisuna-cinema-play.cjs`, which now asserts four close faces at the table): irises and lids are back. Not yet checked on a real iPhone.
- Night one uses 055zzz6 and 055zzzb on the generated island. Supper, pursuit, surf crossings, watch, escape, lamp, warning, Asha, Ivo, first oar. The lamp, trust, cord and post change later responses. Use the last cell of the reversed ridge route when resuming the search. Its first cell is by the well. Preserve the founder's DNA, position and inventory in night saves.
- Day two uses 055zzzc. Crouch and stop by a bare print. `91fe9fb` lets Lisuna read the heel and tap a signal or leave it alone. At Oren's fold, the missing walker is Oswin, his turned partner and Dara's brother. `368737c` stages six timed shots. Right stick or drag looks around, left stick or A/D leans, B or C crouches, X interrupts, Y leaves. Feet stay planted. Watch the bandage to earn the more specific account to Dara. Leaning too far in view exposes Lisuna. The state records listen, sawCloth, fold and account.
- Conceal the feeding or tell Dara. Explore without steering between missions. On day three, telling leads to escorting Oswin to the trees. Concealment leads to walking Asha home. `5602442` and `81dbc80` let Lisuna take the jar. Above 2.65 m/s she spills water. At least 75% earns a first drink. Stay together or turn back when warned. More than four seconds beyond nine metres sends Asha under the fold.
- `ea56158` adds a risky third rescue if track is call. Pull before the reply and Lisuna takes the bite. Wait too long and Asha does. Pull while Oswin turns (1.25 to 3.8 seconds) and both escape, but Asha knows Lisuna kept the danger from her. Do not undo that breach of trust. Ralena reacts and the survivors remember when Mateo's clock catches up.
- `57727e6` uses 055zzz4 and 052. After the required encounter, dawn and the refuge, the film cuts back to Mateo on the ship (seconds 90–114). At the lookout, cargo, windbreak and first well, each new milestone advances one memory in order. The original music and 0.8 playback speed stay intact. Skip with B or Escape. Only new completed acts initialise shore18.memories16. Old saves already saw the full film.
- `dd6493d` adjusts shoulder order for the shore GLB in 055zzz5 and elbow clearance for the native rig in 023. `e24929c` adds level vessel grips in 031, a seat, receiving pose and a clearer inspection. `9e3ce3c` and `a5ee48b` use the rendered camera for positional sound. Check 008, 054 and 055zzzb. A four-call wildlife cap, rear filtering, occlusion and dialogue ducking keep cues audible. Dialogue is text until recorded.

## Verification and checkpoints

Build from source/main. Keep INDEX.md line counts current. This environment has esbuild under /tmp/buildtools. Use the local executable when installed. Run each browser command separately from the repository root.

```sh
ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py
node --check game/hollow-hearth.js
for t in lisuna-days lisuna-vigil lisuna-route lisuna-shore lisuna-warning first-strand low-run wild-voices; do node tests/$t.cjs || break; done
export CHROME=/usr/bin/chromium ISLAND_SEED=905357006
node tests/lisuna-audio.cjs
node tests/lisuna-film.cjs
node tests/lisuna-body.cjs
TRACK=1 node tests/lisuna-night.cjs
DAYS_FROM=search TRACK=1 LOST=1 CALL=1 node tests/lisuna-night.cjs
DAYS_FIXTURE=1 TRACK=1 SECRET=1 JAR=1 node tests/lisuna-night.cjs
git diff --check
git push origin HEAD:gameplay/first-light-landing
git ls-remote origin refs/heads/gameplay/first-light-landing
git rev-parse HEAD
```

Before pushing, stage the relevant code, tests, generated bundle, inspected captures and handoff and commit them together. Compare both hashes. Inspect qa/lisuna before including new screenshots.

**Evidence so far.** Focused tests passed for story branches, route, rig, gait, audio, film and wildlife. The native left elbow measured 18.5–20.1 cm below the shoulder across tested states. Offline stereo samples reversed channels when the camera turned. The virtual Xbox run on 905357006 passed supper to canoe before the split film. Separate morning fixtures passed the timed rescue, the jar with 98% water, and the corrected lookout through Dara. A fixture skips the preceding night. The controller harness uses positional fixtures for Mateo's lookout, cargo range and optional strand checks. It paints selected frames on software graphics. These runs do not certify release performance.

### Resumed lookout

The real reload run in track9 took control as orig.lisuna at the chosen lookout (103.5, 239.5) and reached Oren and Asha. A fresh fixture on the same seed had chosen a different dry cell. New openings persist shore18.lookout16 at the first save. Both perspectives reuse it unless submerged. Unit tests passed for reuse and submersion. The next DAYS_FROM=search run also compares the patch before and after reload. The last reloaded shot had vegetation over the heel despite Lisuna being visible. Keep the clear original inspection capture as the comparison.

### Following the bend

The restored search reached the fold and the jar but the abandonment test took the safe route on a bend. The 055zzzc walker was cutting through corners to catch Lisuna. Each companion now walks the recorded turns at their own speed, with a fixed 96-point buffer. Spacing also closes properly after a four-metre recovery step. The treeline group starts at separate marks, with a visible cord between Oren and Oswin and an arm brace as the line pulls taut. Node cases for bends, speed, ring wraparound, recovery, injury, retry and skip passed. Inspect the rope in motion and redo the abandonment and disclosure controller routes. An ordinary full-stick run may still let Asha catch up. The long-way turn requires her to be within 3.2 m before progress.

### Aulinai stays ahead (21 Dec, rubber band) · tested

Jessie: "I caught up to her way too fast" and "the player should not be able to catch up to the pale one".
Cause: in `055zzzb-island-night.js` `follow()`, Aulinai moved at a fixed 4.6 m/s and waited at the end of her route.
Now:
- She keeps about 9 m ahead: speed `clamp(4.6+(9-gap)*.7, 2.4, 8.2)`, and never less than Lisuna's own speed + 1.5
  inside 3.5 m.
- Past 13 m she stops and eases round to look back (`lookBack`); she moves on once Lisuna is inside 10 m (hysteresis,
  no flicker). While she waits, losing sight of her counts half as fast, and out of sight she walks back along her
  path until Lisuna can see her (`comeBack`).
- At the end of her route (`runner.done`) she waits; out of sight she comes back into view, and if Lisuna stops short
  for 2.5 s (a ledge) she walks the last steps to her. The meeting ("The smaller piece") starts at 3.1 m as before.
- Removed a per-frame `['x','y','z']` array. `trace().lead` = {v, i, limit, gap, lost, done, wait}.

Test `tests/aulinai-lead.cjs` (PART=wave, LEAD=1 in lisuna-cinema-play): run along her path (jump and Y step when
stuck), stand still, run to the end. Seed 905357006: PASS. Closest 7.19 m on the way, her top 5.88 m/s, Lisuna's
4.22 m/s (hunger and body cap the sprint here, real game behaviour), she waited, never lost, met at 3.10 m, no page
errors. Shots lead-sprint, lead-waits, lead-meet (untracked).
Known issue, not from this change: the meeting camera frames Lisuna's leg at the left edge and Aulinai small.
Not tested: iPhone emulation, touch drag.

### Aulinai was lost while Lisuna followed (22 Dec fix) · tested
Found replaying `tests/lisuna-night.cjs` on island seed 628957967: Lisuna trailed the marker and still lost Aulinai,
so the bread scene never came. Two causes in `055zzzb` `follow()`:
- More than 17 m lost her at once. Her own drift past the 13 m stop (she slowed at 2.2/s) carried her there while
  Lisuna followed the winding path: lost after 0.2 s out of sight, and she was in view again a second later.
- A bend hid her for 3 s while she ran 10 m ahead on the same path, and she was lost; then she vanished in plain sight
  6 m from Lisuna (a lost Aulinai leaves the cast).

Now:
- When she chooses to stop she brakes at 7/s (about a metre).
- Out of sight for 0.6 s, she stops and looks back, and `comeBack` steps her into view.
- In view and near (inside 13 m), or with Lisuna coming toward her, she is kept.
- Left waiting in view with Lisuna not coming, after about 6 s she gives up and runs on (`runner.gaveUp`, cleared if
  Lisuna gets inside 10 m in view). She is lost only once she is out of sight (blind over 3 s), or past 26 m.
- Standing still still loses her (the LOST route), but she runs off first instead of vanishing.

Test: seed 628957967, never lost in 396 samples, the farthest gap 15.2 m, the longest out of sight 1.2 s, and the
meeting at 3.06 m. `trace()` adds `blind` and `vis`; `CHASE_LOG=1` prints them each step in lisuna-night.cjs. Also
fixed in that test: at Dara's fold (open days) Lisuna now presses Y to wait for 05:35.
