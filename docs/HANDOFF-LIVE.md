# Live handoff: read this first if you are taking over

Branch: `gameplay/first-light-landing` (shared with Codex). Never force-push, never delete branches, and never touch `main`
unless Jessie asks. Rules: CLAUDE.md. Lisuna's act overview: docs/LISUNA-OPEN-HANDOFF.md ("Resume here", then the
"Hunting" section at the end).

## The lag, first part, 29 Dec: LIVE in 1.14.48
Work sheet row 58; next are rows 74 and 75. Everything measured: [PERFORMANCE.md](PERFORMANCE.md), "The island behind its loading picture, and people's bodies in steps".
- **Files:** `055zzzzzzzi` (`HH.warmIsland16`), `055zzzzzzzj-one-light` (`HH.oneLight16`, the black hands), `055zzzzzzzk-bodies-in-steps` (`HH.bodySteps16`), `055zzzzzzzm` (`HH.held16`), `000-a-gl-memory`. Switches to compare with: `?warm=0 ?bodysteps=0 ?hairsteps=0 ?held=0 ?glmem=0`.
- **Tests:** `warm-island`, `bodies-in-steps`, `held-plants`, `one-light`, `gl-memory`, `quiet-screen`, `start-and-save`. Run `held-plants` and `start-and-save` with nothing else going: they count in real time.
- **Checked by hand:** the skin of `055zzh` was merged with the neck of 86; 30 bodies come out with the same numbers as main's.
- **Known, not from this:** `unseen-bodies` fails on 1.14.47 too (hanging cloth moves while the test holds the clock still; row 76).
- **Not measured on a phone.** Waits for Jessie: a photo of Settings, "How smoothly it ran here", after the supper on the iPhone 13.

## How Lisuna walks, runs and falls, 29 Dec: LIVE in 1.14.46
Work sheet row 77. Everything about it, with sources and Jessie's words: [RUNNING.md](RUNNING.md).
- **Files:** `055zzzzzzz7` (`HH.effort16`), `055zzzzzzzj` (`HH.gait16`), `055zzzzzzzk` (`HH.footing16`); `055zzzb` (`follow`: read, slow, page), `055x` (`jc124Crouch`), `055zzz6za` (hair at night), `055zzzzz6` (`tumble`, drops), `055zzz6` (`low`).
- **Tests:** `node tests/her-gait.cjs`, `PART=ground` and `PART=roll node tests/her-gait.cjs`. Tests of other things keep the old way (`window.__runs16`, set by `tests/xbox-pad.cjs`); set `window.__walks16` before the game loads for the player's way.
- **Also mended:** where she waits for Asha at the spring, two other lines covered "Wait here until ..." (`055zzzzu`, `055zzzzzzg`).
- **Her voice in a fall** (1.14.47, `055zzzzzzzl`, `HH.fallVoice16`): Jessie's eight takes, cut to nine files; what plays when: RUNNING.md, "Her voice when she falls". Row 77 item (4).
- **Not tried** on a real phone or a real pad, and nobody but Jessie has heard the takes.
- **Next:** her recorded steps (`055zzzzzzz8`, parked on `claude/magical-goldberg-t1gneo`), hands on the steepest banks, and Jessie's word on Mateo and free play.

## Taking Aulinai home, 28 Dec: LIVE in 1.14.45
Work sheet row 59, built on `claude/magical-goldberg-t1gneo`. Jessie, 28 Dec: "You pick what you think is best for both, and begin, make a song to convey the emotion"; about the song: "Send me the music for approval before it's pushed to main", and that evening, asked which of two: "Let's just keep the codex one until we can fix this one". So the scene has Two Taps, and the cello song (task 57) is parked: [LAST-LINE-SONG.md](LAST-LINE-SONG.md).
- **What it does and where it comes from:** [GOING-HOME.md](GOING-HOME.md). The song: [Two Taps](GOING-HOME.md#two-taps).
- **Files:** `055zzzzzzz3-going-home.js` (the shared part), `055zzzzzzz4-going-home-played.js` (each scene), `tests/going-home.cjs` with its parts.
- **Tests:** PART=home, alone, shore, asha, save, sleeve all pass on the virtual pad, island 36366325; pictures in `qa/going-home`, looked at. Not played on a real phone or a real pad, and nobody has listened to the song in the game.
- **The clue's other half:** `055zzzzzzz5-red-sleeve.js`: Gil's left sleeve, sewn up with the wrong thread, on the mornings he comes for water; Lisuna's hand goes to the strip in her belt (PART=sleeve).
- **Lisuna's lost voice that evening** is built (`055zzzzzzzg-no-voice.js`); its seven lines (`asha_last_05` to `09`, `dara_last_02`, `lisuna_last_37`) were approved and recorded by Jessie on 28 Dec and **play in 1.14.45**: 055zzzzzzzg names the take of each line (`vo:`), 055zzze plays it, 055zzzzzzx holds the table of all 69. They are fetched as the walk starts. If you run ahead of Asha, her voice breaks off with her line. Her mouth stops when the recording does. Test: `node tests/lisuna-talk.cjs` and `PART=voice` of `tests/going-home.cjs`. Nobody but Jessie has listened to them in the game; Claude cannot hear.
- **The song is Two Taps now** (28 Dec, Jessie: "No it's should be on yours 59"): once, on the first way inland, whatever she chose. Rules: [GOING-HOME.md](GOING-HOME.md#two-taps).
- **Found by playing it on other islands, 28 Dec, and mended:** a cape stood straight up over a woman's head where the ground that is drawn is lower than the block under it (`032`, `isw117Bodies`: there is only air there now, for all hanging clothes); at the last stone the neighbours all left at once through the picture (a page turning does at once whatever still waits in `later()`, so what must wait is started inside its own beat); her hand did not reach the stone (now both knees, hand on the top one). The test checks all three. And on 83948794 Aulinai lies on a ledge with no sand within 24 m: "Bury her here." could never have been finished there. It is offered now only where she can walk to level black sand (`HH.goingHome16.sands`), and she sets off looking toward it. On 19072573 her own arm came up through Aulinai's skirt (`UNDER` in `055zzzzzzz3`: the arm under the knees goes 13 cm lower). And on every island nobody was really holding her in the scenes: she hung 40 cm out and too low, both of Lisuna's palms 8 cm short, her mother's hand in the air beside the head. Seen from outside she is now held against Lisuna's chest (`HIGH`, `NEAR`), Lisuna's fingers come round the far ribs, and her mother's palm is under the head (`MO`, `G.SIDE`); out of Lisuna's own eyes she stays where she was. Her mother looks for a place by the head that she can reach it from (`beside`: on 36366325 the ground rises there), and her hand stays down where there is none. The lens stood inside two neighbours when no angle was free: it has a middle step now (`strict` 2, 1, 0). The test checks the palms and the lens (`holds`).
- **Play every new scene on at least two more islands:** 36366325 showed none of these. `ISLAND_SEED=905357006`, `385149162` and `83948794` did.
- **Good to know:** a scene on the black sand at dusk is nearly black without a light of its own; Asha's lamp (`aulin`) is that light. `M.swept` in ROOTED16 (055zzzzzs) keeps a round patch free of plants for a scene. The stone skin (055zzzzz1) goes by the mesh's name: begin it with `rock82`.

## Aulinai runs to a flat shore, 28 Dec: 1.14.38
Jessie: "make sure that in the mission where lisuna runs after auilinai, make sure that aulinai always runs to a more flat area of the shores it keeps taking me to the cliffs."
- **Why it did:** `055zzza` chose her place by how far it lay from the canoe and by its open sea; nobody asked about the ground. On most islands it lay under a hillside and the way there followed the edge of a drop.
- **Now:** `HH.firstStrand` weighs how flat the shore is above the distance, and `way()` goes round everything that drops four blocks or more (used by `055zzzb` for the run itself). A story saved before the run gets the flat strand; one where she has already run keeps its own (`052`).
- **Test:** `node tests/flat-shore.cjs` (eight islands without a browser, 45 s; `MORE=20` for random ones), then `aulinai-ravine` on the pad: the whole run, to where she stops.
- **Held by a tree (found by `PART=alone`, 28 Dec):** Lisuna with three stones in her arms (task 59) walked at Aulinai with 4 cm of shoulder behind a pine trunk and stood still for as long as the stick was held. The slide past a corner (`jambSlide107`, 001) took sloping ground itself for a wall, so it never worked on a slope. `slopeSlide16` beside it does it there, for everybody and everywhere; ground too steep to climb still stops you. On three islands a shoulder against a tree held a walker about one time in three before, and now about one in eight hundred. `node tests/trunk-slide.cjs`, 30 s without a browser.
- **`aulinai-lead` plays the whole supper first**, then the run (4.42 m at the nearest on island 36366325, 1.14.40). It had three faults of its own, mended in `tests/lisuna-cinema-play.cjs`: a picture that took seconds of the supper's clock, a page read before it had turned, and a sentence looked for on the screen that is acted now, not printed.
- **From the supper on, in 1.14.40 (row 84):** 1.14.38 sent her to the flat strand and took the way round the cliffs from the houses, but at the end of the supper she stands in an opening of the woods, and from there she still took the shortest way. That opening was also chosen without asking where the strand lies: on 5 of 23 islands she ran back over the supper and straight through Lisuna. Both are `meeting16` in `055zzzb` now. `node tests/first-sight.cjs` (no browser, 30 s; `MORE=20 X=5` for random islands): 0 of 46.
- **Lisuna never catches her on the way, since 1.14.40.** Lisuna runs up to 8.9 m/s now and Aulinai only sped up from 3.5 m, so Lisuna came within 2.05 m in 1.14.35 and 2.85 m in 1.14.38 (island 549959343; the rule is 3.2). Now 5.61 m on island 36366325 and 5.47 m on 549959343. `want` in `055zzzb` follows Lisuna's real speed from 8 m on, and she runs the slant instead of square by square (`eased16`). `aulinai-ravine` fails under 3.2 m. **1.14.44:** one step of her path a picture was the most she could go, so with few pictures a second (a slow phone, the test browser) Lisuna still gained on her: 3.08 m in one of the whole evenings. She now goes the whole way of the picture, and `aulinai-ravine` also stands still once on the way and sprints at her.
- **The test queues of 28 Dec before 20:06 wrote "exit 0" for everything** (`$?` was read after `$(date)`): only the last line of each log counts from that time.

## Daylight photorealism, 28 Dec: GRASS BUILT (1.14.23), skin and hair PAUSED on a side branch
Jessie, 28 Dec: "fix the photorealism". Work sheet row 51. Skin, hair and outlines are on `gameplay/daylight-51`, not in the game: [DAYLIGHT-51.md](DAYLIGHT-51.md).
- **Grass:** `055zzzzzzw-sward.js` (SWARD16, `HH.sward16`) stands tufts round the lens; the leaf shader (`055zzzzz5`, `uPk9.w>0`) sinks them at the rim and lays their foot along the slope, which is packed in `iB.w`; the ground shader (`038`, just after `g9grass`) darkens the ground between them and breaks up the far field. Tune with `SWARD16.h`, `.w`, `.t`; `SWARD16.on=false` shows the ground without it. Sources, cost, gaps: `docs/VILLAGE-REALISM.md`, "Grass". Test: `tests/sward.cjs`, all pass, 28 Dec, pictures looked at. Not tried on a real phone.
- **Known:** the trodden earth in a goat pen shows a faint star-shaped swirl (its shader, `g9path`), seen in `qa/sward/2-the-other-way.jpg`.
- **Next:** skin close up by day (`055zzz7a`, `055zzzzzy-true-light.js`), then hair edges (`055zzz6z`, `6za`, `6zb`, `055zzz7e`). Her shape is settled: leave it.

## Seen, not told: the rest of Lisuna's act, 26 Dec: BUILT

Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying." Rules and the new spoken lines: `docs/LISUNA-DAYS.md` 15.
- **What it does:** 246 told passages in the pages of Lisuna's act are stage directions now. Hands go to things and people, eyes to what matters, the lens comes near and goes back. The choices come up when that has been seen (A brings them up sooner).
- **Files:** `055zzzzzzl-acted.js` (ACTED16, the engine and its words: its header lists them), `055zzzzzzm` (first night), `055zzzzzzn` (the days), `055zzzzzzo` (the days after). REACH16 (`055zzzzzzj`) puts the palms. The told text stays in the source as the
  key a page is found by, for its voices and for the tests. `HH.acted16.turnTo(text)` turns the page from outside; `.page` is the text of the one that is on.
- **Also changed for it:** where the homecoming lamp stands (`055zzzb`), its flame (`055zzzzz8`), lamplight on skin growing with nearness (`055zzz7a`), the doorstep tile (`000`), painted light at doors off where the real fires are (`013`, `034`), Oren's goat fold and the clay
  bowl (`055zzzzzzq-fold.js`).
- **Tests:** `LEG=lamp|search|dusk|rescue|escort|treeline PAGES=12 node tests/acted-pages.cjs`: every caption is speech, every told page is acted, every hand arrives, nothing throws. All six legs pass on the virtual pad, island 905357006, 27 Dec: lamp 12 pages (with 1.14.18 joined in), weaver, search, dusk, rescue, escort, treeline.
  Passed as well: `aulinai-ravine`, `cliff-watch`, `spoken-pages`, `landing-crawl`, `bowl-and-knot`, `lisuna-days`, `PART=settler bury`, `story`, `supper-ground`, `eagle-eye`, `dragon-tree`. Pictures: `qa/acted/`.
  `cliff-watch` and `spoken-pages` stop the sound (`AC.suspend()`) while a picture is made: where the processor draws, one picture outlasts a whole line. Not tried on a real phone or graphics card.
- **A test picture shows half-made clothes** until `GARB16.finish()` has been called: the sewn clothes (`055zzz7d`) are cut a little per frame, and a test draws few frames. Until they are ready the stand-in clothes show, with a dark blue patch where top and skirt part (27 Dec: an hour went into looking for a fault that is not in the game).
- **A scene in a real room, 27 Dec:** give the stage the room's own light, `{tod, grade:'none', amb:.18, sunF:.05, still16:true}`, and set `HH.rooms16.mine` each time it draws. With the usual fill for scenes (1.24) people inside are blue at night.
- **Two people and one thing (Asha and the cord, `055zzzb` 'weaver'):** the second person comes round to level ground within .92 m, and the lens is found again when they have moved. Asha has a small clay lamp of her own when Lisuna's lamp was lit, and none when it was dark: then she says she felt her way.
- **The first oar (`055zzzzzzu`, 27 Dec):** `HH.firstOar16.draw` is called by 055zzzb while the page with "Don Álvaro?" is told (`HH.acted16.page`), from the moment her thought reaches the oar. The page before it
  has the same title: it used to cut to the shore after 3.4 s. `HH.sheet16(d, nu, nv, f, colour, flip)` (055zzzzzzr) is 031's grid with the colour running smoothly from point to point: use it for cloth, hide and wood seen up close.
- **Anything put in a house's mesh (012, `islMesh82`) gets the look of stone.** What is not stone and stands by a house needs a mesh of its own (`door16things`, 055zzzzz7).
- **Kept written on purpose:** the reason under "Mission failed", goals and button hints. **Thoughts:** Jessie, later on 26 Dec: small voiced thoughts with captions are fine, never her describing the scene. **For Jessie:** three takes on the ship watch (`lisuna_watch_thought_01`, `_02`, `_04`) describe what the picture shows now; the ship-watch hints, the hunt's thoughts and one line of the plans menu are thoughts with no voice yet.
- **Good to know:** a scene that cuts to another place lets go of what the hands were on (over 4 m away). A name used twice, for a pose or a prop, replaces the other everywhere: `build.py` warns.
- **Good to know, 27 Dec:** in a scene she stands on the ground as it is drawn (`c117Cast` in `055zzzzzzl`): at the height of the game's own blocks her legs folded up under her. A lamp in somebody's hand is `S.carry(who, 'r', 'aulin16')`, and `HH.acted16.lit(x, y, z, r, c, i)` puts
  the scene's light at its flame. A stone somebody sits on goes through `055zzzzzzq` ('step16', drawn with the village's stones): a scene prop has no stone texture.

## Lisuna's closet, second wave, 26 Dec: BUILT

Jessie's answers of 25 Dec stand in `docs/CLOTHING.md` ("Blood on them", "When the cape is gone"): people ask about the blood and she can hide it; and once her father's cape is gone, "All of the above".
- **What it does:** each top and skirt keeps its own blood, on her and on its peg. Six people ask, and remember the answer. Water takes it out, better while it is fresh. Her mother finds what she hides. A cape comes back in three ways: Oren's, a sewn one, or her father's from the beach.
- **Files:** `055zzzzzzi-marks.js` (MARK16), `055zzzzzzp-marks-seen.js` (who asks), `055zzzzzzr-cape-back.js` (CAPEBACK16), `055zzzzzzs-stones.js` (where the drawn stones lie), hooks in `055zzzzzzg`, `055zzzp`, `055zzzc`, `055zzzy` (a goat over her shoulders bleeds down her back).
- **Pitfalls found:** in a scene of hers the player is the founder, so her blood is under another number (`HH.mark16.who()`). The stone register is empty until the first picture is drawn: look again when `HH.stones16.n` changes.
- **Good to know, 27 Dec:** the earth banked against a house reaches 6.9 m from its middle and only the house's own mesh knows it: `HH.mark16.foot(x, z)` gives the height to stand at. A lens with nowhere to stand falls back to behind her: `M.level` looks up to 10 m off for a place that has one.
- **A skirt with shelves (found 27 Dec, fixed for everyone who wears cloth):** single points of a skirt stood 15 to 20 cm out behind the wearer. `follow` in `055zzz7c-cloth-look.js` leaves out a bone whose share is under a thousandth. The bones are measured from the island's corner, so with a thousandth
- **A skirt that vanished (found 27 Dec by `keilan-clothes`, fixed for everyone; it was on `main` from 24 Dec):** `api.fit` in `055zzz7c-cloth-look.js` lays the slices measured on a person's own model over their present shape. When the height or the age had changed in between, there could be one row too many; the copy threw on every frame and the skirt was not drawn again. Ralena, one run in three on a busy machine, and every time her height changed. The slices are now read off at the same part of the body, and a fit that fails leaves the clothes on. The test makes her taller while she is dressed.
  missing a point 160 m away landed 16 cm nearer to it. The shares now always add up to one (`legs`). Anything else that weighs bones in world coordinates has to do the same.
- **Cloth in a round room:** the square blocks a house is built from reach in past the wall that is drawn. `HH.rooms16.holds(x, y, z)` says that somebody is inside such a room, and the cloth (032) then leaves the blocks out.
- **Tests:** `PART=marks|asked|found|given|sewn|takenback node tests/closet.cjs`. All six pass on the virtual pad, island 905357006, 27 Dec. Pictures: `qa/closet/`.
- **New spoken lines without a yes from Jessie, and with no recorded voice:** all in `docs/CLOTHING.md` and the two modules.

## Movement: walking, running, standing, swimming, wading, 27 Dec · 1.14.14

- **On `main`:** walking and running (`HH.stride16`, `HH.legcloth16`), how people stand (`HH.stand16`), swimming strokes (`HH.strokes16`) and wading (`HH.wading16`). Fires no longer flash the scene white (`037`: the light was multiplied by itself every frame).
- **Read `docs/MOVEMENT-HANDOFF.md`** for what Jessie asked, the state of each piece, the tests and the next steps.
- Tools: `docs/BODY-PHYSICS.md` (how a body moves, in numbers with sources), `tools/animation/painter/` (a pose in ten seconds, no browser), `tools/play/` (one running game driven by small scripts).
- **On the side branch `claude/kind-turing-ar6khu`, in work:** punches and the knife (`HH.blows16`), the mission walking camera (`HH.shots16`). Not started: the Pale Ones, preparing remains and eating for the cure.

## Mateo’s body and linen, 27 Dec · 1.14.13

[Release and test notes](finish-five.md) · [Mateo](../qa/model-sheets/Mateo-model-sheet.png) · [Lisuna](../qa/model-sheets/Lisuna-model-sheet.png). The runtime assets and build tools come from the isolated body patch. Keep Lisuna’s lifting code and the burial changes when integrating faces and hair. See the [work sheet](unfinished-work.md) for current owners.

## Every island gives Lisuna a landing, 26 Dec: 1.14.12

Jessie, 24 Dec 2026: "when I start the game, it starts as Mateo again ... we literally have the whole first 3 days as Lisuna." On some islands the coastal start found no place for the canoe and the beds, and the player was left in the village as Mateo.

- **Built:** `055zzzzzz5-every-landing.js` (LANDING16). 052 still tries its best ninety places by the old rules, so an island that worked keeps its landing. When none will do, the search goes on down the same list, then a camp on ground one can walk, any walkable shore, ground the crew levels, and last a start that cannot fail. Skipping the film still leaves her first night. An old heir setup cannot take over a new Story (`055zzz4`).
- **Tests, 26 Dec, on the landing branch from current main:** `every-landing` passed 17 scenarios; serial `story-start` kept Lisuna after B, Continue and a phone tap on seed 292410118; smoke opened The Story. Pictures: `qa/story-start/`. Notes: `docs/finish-five.md`.
- **This landing is task 03 alone.** Mateo’s body, eyes and mouths, and the mourning haircut stay on `gameplay/finish-five`.

## The Last Line: Lisuna finds Aulinai dead, 26 Dec: BUILT

Written with Jessie, 25 and 26 Dec 2026 (questions and answers: `docs/scripts/lisuna/open/the-last-line/README.md`; how it is staged: `docs/LISUNA-DAYS.md` 14). Only if the player was too late for her in the open days.
- **What the player does:** walks a beach, sees somebody lying there, runs (the pad only steers; A cries out), falls once, kneels, and taps A. How fast you tap is how loud she is. Loud enough and Ralena comes running; not loud enough and nobody does. Then
  acted beats and four choices: turn her hand over or not, tap the stone and wait, finish the song, carry her home, cover her or sit with her. Nothing on screen says that loudness matters.
- **Captions are only what somebody says.** Everything else is seen: the footprints that stop, the cord, the braid of Lisuna's own hair, the shut hand and the strip of red wool in it.
- **Files:** `055zzzzzze-last-line.js` (LAST16: the run, the fall, the taps, the voice), `055zzzzzzk-last-line-acted.js` (the acted beats and the lens), `055zzzzzzj-reach.js` (REACH16: any palm of anybody on a place in the world, `HH.reach16.each()` tells how far off
  each one is), `055zzzzzzd-last-things.js` (cord, braid, wool, stone, palm leaves, footprints). The ship lies about 92 m out while she is lying there unfound (`055zzzq`, `berth()`), and only moves while it cannot be seen to.
- **Tests:** `tests/last-line.cjs` with PART=loud, mid, low. All three pass on the virtual pad, 26 Dec, seed 905357006, pictures looked at (qa/last-line). loud and low were run on the build that was pushed; mid on the one before it (it shares every line with loud except how loud she is). She no longer sees her through a tree trunk (`sees()`).
- **How fast you tap is how loud she is (Jessie, 28 Dec: "the amount of times that you tap is supposed to affect how loud you are").** The words now come in order whatever you do; the speed picks how each is said, and it can change from one cry to the next. In `055zzzzzze`: `LOUD` and `level()`. Under about 1.4 taps a second is a whisper, up to 2 her own voice, up to 3 a shout (the boat hears), faster or held a scream. The last cry comes only when she has said all of it and is screaming; then Ralena comes. `HH.lastLine16.take` is the name of the recording that fits (`lisuna_last_05` whisper, `05b`, `05c`, `05d` scream). **Only the yelling changes** (Jessie, later on 28 Dec: "the yelling is supposed to get the moms attention if she's already there it should stay the same"): from the last cry on A does nothing, and everything said after the yelling has one recording, so the ten `w` files (her voice whole) are gone from the script and the game. Test: `PART=speeds`.
- **The voices (28 Dec, 1.14.25): `055zzzzzzx-last-voice.js`, `HH.lastVoice16`.** All 62 of Jessie's recordings are in `game/audio/voice/`. 45 can be heard. **Seventeen wait for scenes that are not built:** `lisuna_last_22`, `23`, `25` to `29`, and the ten the others say (Asha 4, neighbour 2, Dara, an elder, Oren and Ralena 1 each): carrying her home, the houses, the grave, Asha. The next words wait for the ones being said; tap faster or slower and she breaks off where her voice rests, or at once if it is two steps; mouths go with the sound in the acted part. A line with no file keeps its stand-in (`STAND`). To add files: put them in `game/audio/voice/WHO/`, run `voice_table.py`, build.
- **It sounds like that beach (28 Dec, 1.14.25): `055zzzzzzz1-open-air.js`, `HH.openAir16`, [Open-air sound](OPEN-AIR-SOUND.md).** The sea was silent there before. Now surf from its own side, more wind, few insects; a scream gets one faint answer from the cliff face that island really has, with no reverb behind it (Jessie on the first try: "like she's in a cave and not outside in the open"; changed in 1.14.26); no music while the scene lasts (`HearthSoundtrack.hush` and `SCORE16.silentUntil`), until task 57 is made. Jessie listened to a recording of the game's own output (28 Dec): "Ok perfect push to main".
- **Finding her (28 Dec, 1.14.25): `055zzzzzzz2-signs-down.js` (`HH.signs16`) and `055zzzzzzz-her-knot.js` (`HH.herKnot16`), [Following her](FOLLOWING-HER.md).** In Lisuna's free time: gulls, one line of bare feet, the cord on a rock, all picked out by the Eagle Eye (L3 + R3). The mission begins when she sees her, not before. "Aulinai's feet." is a small thought with no recording yet.
- **Where she lies (28 Dec).** Every game makes its own island, and on about one in six the nearest bare ground was a ledge up a cliff that nobody could walk to; on some she lay in grass. `lies()` now looks 18 m round the spot, wants black sand (`strand()`) and at least one straight walk of nine metres to her (`ways()`). Checked on six islands. `ISLAND_SEED=<number>` plays the same island again; the test prints the number.
- **Tests, 28 Dec, release 1.14.22:** speeds, loud, mid, low on island 905357006 and speeds, mid on 810153151 (the island where she used to lie on the ledge), speeds on 660060925; `story.cjs` and `smooth-frame.cjs`. All pass on the virtual pad. Not played on a real phone, and no new line has been recorded or heard.
- **She could be stood on and not found (fixed 28 Dec).** On island 19072573 she lies under a ledge and the scene never began, because all of her had to be in view. `finds()` in `055zzzzzze`: any part of her within 11 m, and nothing hides her within 4 m.
- **Tests, 28 Dec, release 1.14.25** on the virtual pad: `PART=signs` and `PART=knot` on islands 19072573 and 905357006, `mid`, `low`, `speeds` and `loud` on 905357006, `eagle-eye.cjs`, `smooth-frame.cjs`, `story.cjs`. All pass. (`loud` first failed because the test stopped tapping too soon: with the real recordings five screamed lines take about 28 seconds, so it now taps for as long as the scene asks.) After those runs only the place where she holds the cord changed, and `knot` was played again. Old saves: the two new fields (`strandKnot`, `strandTrail`) are optional; no old save was loaded to try it. **1.14.26** (the echo): `speeds` and `loud` again on 905357006, all pass; the rest was not run again, nothing else changed.
- **Ralena's hand (28 Dec, 1.14.31).** How far she bends to close the eyes comes from the ground under her: `bend()` and `mumAt()` in `055zzzzzzk`; why, in [Hands](HANDS.md). The test tries seven heights on whatever island it plays. Do not give her a fixed bend again.
- **Afterwards she is still there.** `stays()` in `055zzzzzze` keeps Aulinai where Lisuna left her while you are on that beach: eyes shut, head turned to the side Lisuna knelt on, under the cape or the palm leaves with a stone on every corner, one night older by the late leg. If she was carried home she is not there. `HH.lastLine16.covered` says what lies over her.
- **Good to know:** a person who came running turns round over about a third of a second of drawn frames. A test that draws two frames and takes a picture sees her chest still facing the way she ran.
- **Waiting for Jessie's yes:** the last line of the song, who Asha is in it, the red wool pointing at Gil (his mended sleeve is not on his model yet), and the new spoken lines (list in the README).
- **Not built:** at night the Pale do not hear her yet.

## She could not leave the supper table, 28 Dec: FIXED in 1.14.33 and 1.14.34

Jessie, 28 Dec 2026, with a recording from the phone: "when I start playing it won't let move I think it has to do with cinematic camera, also lisunas head won't show above her shoulders, the camera angles look amazing tho", "It's urgent I can't even play the game".
- **What it was.** She did walk: on the recording the compass turns and the diamond goes from 13 to 49 ft. The picture stayed at the table. ACTED16 (`055zzzzzzl`) puts a lens of its own on a page with `near`, over whatever the scene set, and keeps it until `close()`. "Two knocks" goes straight into `island.chase()`, and nobody closed it. The head: the supper (`055zzzk`) casts Lisuna with `eyes16`, a body without a head for her own eyes, and that lens looked at her from outside.
- **What it is now.** `onFoot()` in `055zzzb` closes the page at all three places where a walk begins. When the page's lens takes the picture, `eyes16` is taken off. And one rule at the end of `stage()` for every scene: a lens more than 1.6 m from her sees her whole. The angles at the mat are the same as before.
- **Why no test saw it.** The tests begin a scene in the middle, from a checkpoint; there the mat is another scene, which draws her whole, and they measured where she was and not where the picture was. `tests/first-steps.cjs` plays from the title with no test flag and looks at every picture. **Run it before anything of Lisuna's first night goes to `main`.**
- **The rest of that recording, FIXED in 1.14.34:** a crate where Ralena sits for eight seconds, and no captions, answers or pause button from the supper on, though the compass was there. It was one thing: **Clean view** was on (`S.clean118`, 035). Its rule hides everything on the page but a list, and `#secondKnock`, the dialog her whole act is played in, wasn't on it. The dark sheet went with it, so the place was seen being built (the crate is the settlers' own, put away for her days by `055zzzzz8`), and an invisible dialog gets no touches, so by touch she couldn't be moved at all. At 45.4 s of the recording the sheet and the pause button are there, and at 45.8 s, with the first picture, they go.
- **What it is now.** An open dialog is never hidden, by Clean view or by "Clear display" (029); the objective card and the rest still go, as they should. "Clean view is on · … to bring the display back" is shown inside the dialog, where it can be seen. It gets switched on by accident less: two thumbs landing together no longer count, only two fingers close to each other; and in her walks View did both things when held, now a tap changes the shots and a hold is Clean view. `CLEAN=1` (with `TOUCH=1` or on the pad) plays `tests/first-steps.cjs` that way.
- **Seen, not changed:** by touch a finger held down walks her and dragging it turns her head, so a finger pushed up, as one would to go forward, ends with her looking at the sky (`qa/clean-view/6-in-the-dark.jpg`). By hand it takes a push of a centimetre or more. `move()` and the shots' `steer()` read the same drag.
- **For whoever adds something to the page itself:** Clean view hides every child of `body` that isn't on its list. Try it with Clean view on.

## Burying somebody yourself, and lifting them, 25 and 26 Dec: BUILT

Jessie, 25 Dec 2026: "Add gameplay so that you have to pick the body up, bury them, find stones on the island to do the burial, and small word ceremony"; "it should look like like you're actually picking the person up from your point of view not arms on the screen"; "Make y to be to put them down peacefully and B to throw them disrespectfully". Research, gaps and what is made up: `docs/BURIAL.md`.
- **How it goes:** Y lifts them (own model, arms under the shoulders and knees), carry them to Himal, Y lays them down feet to the sea, three loose stones at a time, kneel and set them on edge round the body and then across it, the words, and whoever came remembers what was said. Settlers: a dug grave outside the wall, six stones and two sticks. By day somebody who knew them comes and carries too.
- **Files:** `055zzzzzzb-bury.js` (BURY16, `HH.bury16`; `plan()` gives every stone its place), `055zzzzzzc-lift.js` (LIFT16: `limb()` solves any arm to a point; REACH16 uses it), `055zzzzzzd-set-down.js` (DOWN16: Y lays them down and closes the eyes, B held throws them, let go early and they slip).
- **Shared, not parallel:** carrying is BODY63, the stones are the island's own loose stones, the grave is a person's record in CEM63 drawn by HIMAL16, rising is `rise72`, getting old is ROT16. New save fields are optional.
- **Tests:** `tests/bury.cjs`, PART=carry, build, words, settler, leave, look. All six pass on the pad, 26 Dec, seed 905357006, pictures looked at (qa/bury).
- **Y has two ways in.** On the pad Y goes to `interact111` (007), which runs whatever prompt is on the screen at that moment and opens the list of everything if that prompt is not an action yet; the key and the phone's button go to `doUse`. Burial listened only to `doUse`, so Y at the second stone opened the list when the prompt was a moment behind. `mineY()` now answers both. (An earlier commit, c5d3a91, blamed an animal in front of him. That was wrong: nothing was being looked at.)
- **Good to know:** drawing is what is slow in the test browser (about 1.5 s for one step with somebody in your arms), so the test draws one frame in six. A lift that "never ends" there is only waiting for its frames: `bodyTick63` ends it on its own clock. The game is first person only (`setCamera63` always says so), so the armful is made for your own eyes and for people seen beside you; the old third person view is not kept up.
- **Waiting for Jessie's yes:** the first night's watch by the grave, why the caves were left for Himal, the open rings, Oswin's ring, and the general burial script (`docs/scripts/open/feet-to-the-sea/`).
- **Not built:** a Pale One in the open who has heard their name from you should keep away from you.

## Inside the Keilan houses, and Lisuna's closet, 26 Dec: BUILT

Jessie, 26 Dec 2026, on the first picture of the closet: "Omg level up the inside of that house to fit our photo/hyper realism". Research and gaps: `docs/VILLAGE-REALISM.md`, "The rooms". The closet: `docs/CLOTHING.md`, "The closet in her house".
- **Rooms:** `055zzzzzzh-rooms.js` (ROOM16, `HH.rooms16`). One mesh a house, built in small steps as you come near, whole at once when you are nearly at the door. `takes(h)` says which houses are its own (whole ones; ruins keep the room of `012`).
  `ash(p)`, `bed(id)`, `door(p)` and `count(c)` tell the older modules what not to draw: the flame's old coal disc (`055zzj`), the old door (`040`), the bound family book (`034`), the old jars (`012`).
- **Closet:** `055zzzzzzg-closet.js` (CLOSET16, `HH.closet16`). Hooks in `055zzzp-open-days.js` (walking up to it), `055zzzc-lisuna-days.js` (its scenes, and the cape or palm leaves on the first strand), `055zzk-fire.js` (warmth), `055zzz7` (drawing on the pegs).
- **Light on people:** people inside a round house now take the room's light and not the sky's (`HH.rooms16.within`). (The sun out of doors was put back on them the same night by two of us at once; the version kept is
  `TLIGHT16.SLOT`, docs/LIGHT.md, "Skin in the light".)
- **Also found by walking about in there on the pad, and fixed:** in Lisuna's own chapter a shut door was a wall (her loop in `055zzzb` never ran the push of `027` or the swing of `040`; now it does, and the door falls to behind her);
  a home's firelight burned 1.6 m in front of the hearth, so the hearth stood in its way and threw a black column on the far wall by night (`055zzzzz9` puts it in the flame, and `055zzzzzy` no longer counts hearths as things that cast shade);
  sparks were centimetres wide and read as gold bars across a room (`055zzj`, now a few millimetres); the moon through the smoke hole was as strong as a lamp;
  a hearth now gives the same light whoever is awake (it swung between 0.28 and 1); moths round a flame had a nine-centimetre span and glowed (`022`); looking straight down, she saw into her own collar, so her head now tips forward with the look (`eyes()` in `055zzzb`).
- **Tests:** `tests/rooms.cjs`; `tests/closet.cjs` with PART=lesson, cold, knows (QUALITY=0 plays them on the phone's settings). Results on this build, 26 Dec, seed 905357006, virtual pad, pictures looked at: `rooms` pass, and pass on the phone's settings;
  `closet` lesson, cold and knows pass; `true-light` fire, shade and skin, `village-homes`, `people-look`, `story`, `eagle-eye`, `dragon-tree`, `supper-ground` light and sit, `lisuna-days`, `open-days` pass. `fire-look`: pass (it caught that on a slow machine every flame on a running burning person was born at one spot, so nothing trailed; they are born along the way they came now, `055zzj`). `smooth-frame`, alone: pass (run on this build before that one line in the flames).
- **What those tests caught, and is fixed:** while Ralena waited to show her the clothes, the closet's goal line wrote over every other prompt (it now only takes an empty one); a missing name in my own sparks change stopped the sparks (never pushed);
  a part that claimed to test "she already knows how" was really testing the lesson. There is a true way now: before the lesson, Y a step short of the pegs opens her things at once.
- **Captions are only what somebody says** (Jessie, 26 Dec 2026; CLAUDE.md section 3). The closet's narrated lines are gone: she and her mother talk, and alone she says nothing. Still narrated: most of Lisuna's act, about 240 passages by a rough count
  (`055zzzc` 90, `055zzz6-lisuna-night` 55, `055zzzzt` 53, `055zzzs` 18, `055zzzzz` 9, a few others). They are being worked through scene by scene: show it first, then take the words away.
- **The browser for tests:** start Chromium with `channel:'chromium'`. Playwright's plain `launch()` uses a cut-down one that keeps every finished picture it has not shown yet: 40 to 90 MB a second, 9 GB and killed on 26 Dec. In the full one
  the same scene stays level at about 1.2 GB, of which the game's own is about 285 MB (93 of script, 192 of buffers). `smoke`, `canoe-bail`, `supplied-bodies` and `boardwalk-ruins` still use the plain one.
- **Not built (next steps):** blood and dirt on each piece, washing, hiding, what people ask; the three ways back to a cape once it is gone (somebody gives theirs, she makes one from goat hides, she takes it off Aulinai's face).
- **Known:** frame time not measured on a real phone or graphics card. Round huts, the fire in the middle, mats and sleeping skins are read in full (museum of Tenerife, see VILLAGE-REALISM.md); the ochre and mortar papers only as excerpts, because `mdc.ulpgc.es` and `revistas.grancanaria.com` turn away automated readers.

## Lisuna's body and her clothes, 26 Dec: body and outfits built

Asked by Jessie, 25 and 26 Dec 2026 (their words are in docs/LISUNA-BODY.md and docs/CLOTHING.md, "Lisuna's clothes: things of her own").
- **Built:** a new body (triangle shape, thin waist, soft low belly, lean arms and legs, new skin), the old outfit taken in to it, a palm-leaf top, a goat-hide top, one short skirt with sash, knife and rope, worn in
  all six ways with the old pair. She starts in the palm leaves. The short skirt slides out over her lap when she sits, and falls into it when her knees are apart.
- **Fixed on the way:** her new hips closed her knees when she sat cross-legged (`d.out` in `055zzzzzw`). At the shore, "Cover her face" is done with palm leaves unless she is wearing her father's cape.
- **Tests, all passing.** After merging Mateo's beard: people-look, lisuna-clothes, beard. On the build just before that merge: lisuna-body, lisuna-days, supper-ground (sitting, light), story, eagle-eye, dragon-tree, and smooth-frame by itself. Hair, aulinai-look and the strand were last run before the seat and hem fixes. **Not looked at:** her own body seen from her eyes, climbing, being carried, lying dead, a phone.
- **Files:** `055zzzzzzf-her-clothes.js` (CLOTHES16), `055zzz7` and `055zzz7a` (small changes), `tools/leads/body_shape.py`, `body_paint.py`, `old_dress_fit.py`, `tools/people/lisuna_outfits.py`,
  `game/characters/lisuna/` (`lead.*`, `clothes.bin`, `body-skin*.jpg`, `wear.*`).
- **Next:** see the closet above. In the first strand scene the cape is "the one she always said made me look like a goat": it is her father's.
- **Careful:** a changed body needs its clothes cut again; a changed picture needs a new file name; nobody under eighteen is drawn in the new clothes.
- **Known:** the leaves are a little greener than in Jessie's picture; the coil of rope pokes up beside the sash; nothing measured on a real phone.

## What She Said: Hesa's bargain and the wedding, 25 Dec: SCRIPT ONLY, waiting for Jessie's read

- Jessie, 25 Dec: "in the story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks", and yes to the missing scene and the added lines.
- **Written:** `docs/scripts/mateo/ash-vale/what-she-said/` (mission file `tools/scripts/missions/what-she-said.py`). It closes the first of "the two missing scenes" in `docs/THE-SISTERS.md`. What is new and needs a yes is listed in its README.
- **Lines added to an older script:** Gil says why it is Hesa, and Battista and Inés see the coat on her knees (*What Did He Say*, V08.37b, V11.44b, V11.44c; Word file, dialogue sheet and sounded-out sheet).
- **Research:** `docs/research/two-sisters.md`, "Why Gil chose her" and "The marriage and the law". Search summaries only: the law text (UNAM) and the synod article (Dialnet) could not be opened from the build machine. **To do:** read both, and look for autistic writers on writing autistic characters, before building.
- **Checked:** the two Keilan lines with `tools/keilan/check.cjs`; the Word pages were rendered and looked at. Nothing in the game changed, so no game test was run.
- **Goes with it, being built:** Hesa and Tavi change faces, skin and hair (clothes and heights stay). See `docs/THE-SISTERS.md`.
- **Jessie, 26 Dec, "I like these ideas":** Mateo overhears that a real name opens Tavi's door, and that is how he takes her; Inés covers Hesa's hair for the wedding and it stays covered until Hesa takes the cloth off herself; once Gil is gone Hesa has the friar correct the page, then walks home, or goes to find Tavi if she was taken.
- **So these need:** the head cloth as a piece of its own for WEAR16, on Hesa in *What You Paid For* and *Four Men* as well; `heardTheName` saved here and read in *What You Paid For*; the Book's page kept as it was written.
- **Next:** Jessie reads the rest. Then *The Sisters: Free on Paper* has to be built first, then this, then *What You Paid For*.


## Himal, the Keilan burial ground, 25 Dec: BUILT

Sources and tags: `docs/BURIAL.md`. Story: `docs/THE-CALLING.md`, "Corrected by Jessie, 25 Dec 2026" and "How the Keilan bury their dead now".

- **What Jessie said, in order (25 Dec):** "that graveyard feels European"; "Save it for later tho just in case the keilan people convert"; "Or it's used by the settlers in building"; "It wouldn't make sense for their graves to be like in the middle of their town. I feel like there
  should be like a spot in specific where they would have it, and it would be like a sacred area to them."; "the pale ones live in the cave ... a lot of them are the ancestors, but because the pale ones are in the caves, they have to change the way that they bury their dead a little bit";
  "I don't think dead people can turn into pale ones, like you have to die with the infection"; "Saying their name also isn't like some magic "I'm me again" it kind of reminds them of their humanity but they are still pale and will just avoid you out of guilt or other emotions".
- **Built:** `055zzzzzz-himal.js` (HIMAL16). `seek` looks for the height by the sea once an island (away from the village, the caves, the landing and trees), `settle` moves the `graveyard` prop there, turns the plan to face the path and keeps it in the save (`himal16`). Old saves move on the first tick.
  Three old mounds, a dry-stone wall, a mound for each Keilan dead, settlers' heaps outside the wall, open rings for those who still walk (Oswin Reed's place is one), one worn path (cells of TREAD16), "Lay a stone", "Ask about the open rings / the old mounds", nothing may be built within 12 m.
  The churchyard is kept for settlers who build one and for conversion. 055zzf carries the Keilan's own dead to Himal, no longer to burial caves.
- **Story made up at Jessie's asking, no yes or no yet:** why the caves were left, the first night's watch, the open rings.
- **Tests (`tests/himal.cjs`, virtual Xbox controller), 25 Dec:** PART=place, look, play and turn: all four pass: place 12 checks, look (the pictures), play 17, turn 13. Played on the build before the last merge with main; story.cjs was played again after it.
- **What the tests found and what was mended:** the place kept the name Churchyard in some menus (the name field is `label`); "Who lies here?" was not offered at a mound, because 026 opens a register only at a churchyard's gate; the burial list by the way in was a plain box, now a goatskin leaf on a stone (`himal16leaf`).
- **Next, not built:** a Pale One out in the open who has heard their name from you should turn away, keep their distance and leave small things behind. Today only the door voices (033) and the treeline scene show it.

## Where things stand, 25 Dec (Jessie: "Finish up anything you were doing and left unfinished, push to main and you could wrap up there")

**Aulinai on the first strand, 25 Dec:** whoever finds her now finds her own model in her own torn dress (055zzza passes `storyWear16`), and her skin no longer comes through the dress when she is bent or carried (055zzz7a and 7b, `docs/CLOTHING.md`).
Tests after it: aulinai-look (23 checks), lisuna-cinema-play PART=strand (2), both with no failures.

Everything listed as BUILT below is on `main`: Gil, the supper on the ground, true light, and the plants. What is known and not solved stands under each. Next in Jessie's order, not started: caves,
terrain, sea and sky, the mission shots (see "Still to do, in the order planned" further down).

## Plants: the fern, the cardón that hurts, light, springs and dew, 25 Dec: BUILT

- Jessie, 25 Dec, of a screenshot of the fern: "that plant in specific was fucked before I saw the ss, fix it"; "Make sure the cacti actually looks like it would hurt, not just some cute aesthetic, I want realism on both look and feel";
  "Look at the art brief, I want hyper/photo realism"; "There should also be a plant brief"; "Make the sure the plants have the most realistic lighting, the best you can get, I'm talking lighting, shadow, physics, etc".
- **The plant brief:** `docs/briefs/Esmaru-v1.10-Plant-Brief.pdf`. Start there. The field atlas is its back part and stays in `docs/reference/` as well. Research and how it is made: `docs/PLANTS.md`, the four sections dated 25 December.
- **Built:** `bracken16`, `cardon16`, `spines16` (055zzzzz4), the spine cell (055zzzzz3), light through leaves above, wet leaves and bark (055zzzzz5), springs, rain and dew (`055zzzzz5b-plant-feel.js`), scratches on your own arms and Lisuna's
  (`055zzzzzx-spine-scratches.js`), darker ground under plants and one haze for everything that stands on the land (055zzzzzy), shafts of sun that fade in front of near things (014).
- **Decisions:** Lisuna's scratches are blood in her body's blood map (055zzzzzg), so they show in scenes and wash off; the founder's are drawn on the loose arms you see (055t). Neither is a new save field. The day's number `tod` is 0 at 06:00, not midnight.
- **Tests:** `tests/plant-feel.cjs`, `PART=fern|cardon|air|look`, on the virtual Xbox controller; pictures in `qa/plant-feel`.
- **Known:** no real phone or graphics card tried. The cardón was made again on 28 Dec, life size (`docs/PLANTS.md`, "The cardón, looked at again"). Only the eight plants nearest to you spring back; the rest move with the wind.

## True light: the lighting system for the whole game, 25 Dec: BUILT

- **Handed over, 28 Dec:** what is left, light in the shade and at night, is its own open task, LIGHT: [LIGHT-IN-SHADE.md](LIGHT-IN-SHADE.md).

- Jessie, 25 Dec: "Level up the lighting system in the game in general so we can get that hyper/photo realism"; "Make sure the lighting hits all the objects extremly well to capture the realism, the rocks, plants, homes, skin, etc";
  "Make sure the fog also gets that lighting update as well"; "Also the water, make sure the lighting looks extremely photo realistic on the water". Sources, what was wrong and what is built: `docs/LIGHT.md`.
- **Built:** TLIGHT16 (`055zzzzzy-true-light.js`): shade to the end of the view, open sky, shadows round fires, the eye. The sums every lit thing shares are in 031 (`l116far`, `l116open`, `l116stand`, `l116air`, `l116eye`, `l116x`).
  Mist 039, sun shafts 014, water 055zzzzz2 (light through waves, nets of light on a shallow bed, fire and lamp paths), leaves in shade 055zzzzz5, turf banks 055zzzzz1.
- **Decisions:** no pass over the screen and no second shadow map (phones); light is multiplied in the screen's own scale as before, so flames fall with about 1 over the distance; the old top-down shadow picture is no longer rebuilt.
- **To try values live:** `TLIGHT16.M` (`ex` the eye, `haze`, `dim`, `glow`, `roof`, `ms` its own cost). `TLIGHT16.M.on=false` turns it off.
- **Tests (`tests/true-light.cjs`), 25 Dec:** sun, shade, fog, fire and eye pass, each in a run of its own, on the build before the last merge with main. After the merge the pictures were taken again (PART=look), and smooth-frame.cjs passes alone. On a slow machine PART=look is too long for one run: use HOURS=dawn,noon,evening and HOURS=night.
- **Mended on the last day, so nobody mends it back:** (1) nobody threw a shadow by a fire in ordinary play: the table asked for `C117.depth`, which is 1 in every drawn frame; it asks for `C117.stage` and `CM117.on` now. (2) People a scene has put out of sight (`C117.hid`) throw none. (3) The player's shadow is as tall as their eyes are high. (4) The night mist swallowed firelight: `TLIGHT16.mist` lights it round the three nearest fires (014). (5) The glow in the haze (`l116air` in 031, and the sky's copy) had no end and made a disc at the lamp: it ends at six tenths of the fire's reach. (6) People, cloth and the hand no longer turn blue at night (`post`, 000).
- **Mended 26 Dec:** everybody with a model of their own stood out of doors flat and orange. The light's table lay in the texture slot where skins, eyes, clothes and leaves keep their relief picture; it has slot 15 to itself now. And the opened eye multiplied skin that was already bent for the screen. `docs/LIGHT.md`, "Skin in the light". `PART=skin node tests/true-light.cjs` looks at every draw and fails if it happens again.
- **If something looks wrong:** `TLIGHT16.M.on=false` in the console says whether this light is the cause.
- **Known:** the sun's glare at dawn is still wide. Calima (Saharan dust) is researched and not built. The time caves have their own dark look and were not relit. No real phone or graphics card tried.

## Supper on the ground, "Open your hand", and the lamp's light, 25 Dec: BUILT

- Jessie, 25 Dec: "In the first mission, the supper, take the table out and make them eat on the ground sitting cross cross"; "Also create animations for the open your hand part"; then, on seeing it: "the lighting on their
  clothes and the mat beneath them looks to bright, it should have shadows, lighting, physics, etc". What, why and sources: `docs/SUPPER-ON-THE-GROUND.md`.
- **Built:** SUPPERMAT16 (`055zzzzzw-on-the-ground.js`: sitting, getting up, hands put somewhere exact, laps, the mat and what lies on it, the lamp's baked shadows) and the scene itself (`055zzzk-birthday.js`: who sits where, who does
  what on which line, eating from the hand, Lisuna's two fists; LT / RT opens one, Y eats an end). Lisuna gets up from the ground into the run (`055zzzb`).
- **Light round a small flame:** `LEADSKIN16.near` (055zzz7a) gives skin, hair, hands and cloth the bodies that stand in each other's light. Null everywhere but at this supper. Any scene round a lamp or a small fire can use it: see `api.body`, `api.palm` in 055zzzzzw.
- **Getting up** (Jessie: "make sure the animations for when they're getting up looks amazing and natural"): two real ways, `SUPPERMAT16.ways` cross and kneel, one for each guest and one for Lisuna's own eyes. Use them for anyone who gets up from the ground.
- **Cloth:** somebody on the ground has skirts and capes that sag and lie on it (`follow(..., floor)` in 055zzz7c).
- **Voices:** no take was recorded again. Ivo's Keilan says "under", never "table"; its English caption is now "Slide me a piece, down low. I'll drop the whole thing."
- **Tests on the virtual Xbox controller, seen by 25 Dec:** `supper-ground.cjs` parts sit, rise, rise2, light, hands2, eat, gone and phone all pass; part ends passes every line. `only-words-supper`, `supper-controller`,
  `supper-skip3`, `keilan-look`, `eagle-eye`, `dragon-tree` pass; `lisuna-cinema-play` parts birthday and memory finish clean; `avela` finishes clean.
- **Tests (`tests/supper-ground.cjs`), 25 Dec:** dish passes (10 checks) and the getting up passes (8), on the build before the last merge with main.
- **Not done:** on a phone Asha's rush skirt stands out round her a little stiffly (`qa/supper-ground/phone-lying.jpg`).
- **Known:** in a slow browser the supper's clock runs ahead of the spoken lines; the hands hang on the lines, so the order holds. No real phone or graphics card tried. Asha tying the cord on Lisuna's wrist ("Give me your wrist") is still only words.

## Mateo's own model, clothes, hair and goatee, 25 Dec: BUILT

- Jessie, 25 Dec: "I want you to make new character models ... Like, don't actually use the model as a base"; "make him look good/attractive"; "Why does he look so big whenever he has clothes on?"; "Give him dark hair actually"; "Give him a goatee,
  at the start of the game, it's his way of rebelling as he does". Everything Jessie decided about his looks: `docs/MATEO.md`, section 1. What is sourced and what is a guess: `docs/research/CASTILIAN-FACES.md`.
- **Built:** `055zzz7l` MATEO16 (body, face that moves, eyes, hands), `055zzz6zc` BEARDLOOK16 (a beard at any length, cut from hairs grown on his own face), `055zzz7m` TAILOR16 (the old wardrobe taken in to his body), his own clothes from the outfit sheet
  (`mateo-day`, WEAR16), hair `dark-waves` (Jessie: "too curly in that one compared to all the other styles tone it down make it wavy"; the curled cut stays as `dark-curls`). His arms hang 3 to 9 degrees from his side instead of 25 to 28 (`023` takes the room
  his arm needs from his own body, `armRoom16`). Gil and the others still hold theirs too far out.
- **Why he looked huge:** `docs/CLOTHING.md`, "Why he looked huge in clothes".
- **He steps ashore in his usual clothes** (`docs/concepts/mateo/outfit-sheet.png`). The lord's clothes are planned (`docs/research/CASTILIAN-DRESS.md`), not made.
- **Story text changed with it:** "clean shaven" is out of `game/story/cast.json` (and its copy in `029`).
- **Blood and wounds** now show on the bare skin of everyone with a model of their own (`docs/WOUNDS.md`), and on him.
- **Looking down at himself, barefoot by the water** (first person): chest, belly, linen, legs and feet, his whole body a hand's breadth behind his eyes. It was two legs that ended open at the hips (`055zy`, `whole`).
- **His clothes come with him:** his body waits until `mateo-day` is loaded, so nobody sees the old brocade first (`clothes()` in 055zzz7l).
- **Everyone's neck:** the oil of a face now fades out under the chin and behind the jaw (`vOl` in 055zzz7a). It used to stop at the seam between the head's skin and the body's, which showed as a wet streak below the ear.
- **Remake him:** order in `tools/people/README.md`, with the three commands at the top of `tools/people/mateo_body.py` in place of `person.py`; hair `tools/hair/people.py` (`mateo`, `mateo+beard:goatee`); clothes `tools/wear` (`mateo-day`). The clothes and hair must be made again whenever his body changes.
- **Tests:** `tests/mateo-model.cjs lab|game`, `tests/beard-look.cjs`, `tests/wounds-models.cjs`.
- **Run on this version and passed (25 Dec, software drawing on a busy machine):** `mateo-model` lab and game, `beard-look`, `wounds-models`, `alvaro-outfit`, `river-bath`, `gil`, `people-look`, `story`, `smooth-frame`, `lisuna-body`, `eagle-eye` (the first try stopped on a screenshot that took longer than 30 seconds; the second passed), `dragon-tree`.
- **Two tests that sometimes fail, on the version before this one too:** `hair-set` ("slick-braid moves as she runs", measured .26, .43, .46 and .48 against a limit of .40: the lab turns her a hundred degrees between two pictures and the braid is thrown as far as
  the frames allow) and `lisuna-body` ("left hand is the colour of its forearm", decided by nine picture points on a moving hand). Neither was loosened. **To do:** turn her over several frames, and take the colours from more points. In the same pictures her slick braid goes through the back of the dress after that sudden turn.
- **His beard in play:** BEARD16, the next section (live since 26 Dec). His hair grows with the days too: HAIRGROW16, two sections down.
- **Under the cap he wears the same waves** (`mateo-cap`): whoever changes his hair grows both files again, `tools/hair/people.py ... mateo` writes the two together.
- **The doublet no longer comes through the coat** behind the shoulder when he raises an arm or takes something in both hands: `tools/wear/under.py` sets apart what the coat covers, and it is drawn only while the coat is off (`unless` in the set's json). Looked at close up after he went live, a red patch still stood under a lifted arm: there the doublet's folds lie outside the coat's while the arm hangs, and 293 points of his skin were never marked as covered. A set can now name that band (`PIT`, tools/wear/README.md); row 8 of the lab test measures it: 5 and 12 percent red before, none now. Still open: with both arms high above his head the ends of the coat's short sleeves cut raggedly into the red ones.
- **Known:** the green and red of his clothes come out paler than on the drawing; no real phone tried.

## Mateo's beard in play, 25 and 26 Dec: LIVE on `main`

- Jessie, 25 Dec: "And make different beard lengths for gameplay"; three concept pictures Jessie picked for the shapes (boxed; moustache and tuft; pointed); "Give him a goatee, at the start of the game, it's his way of rebelling as he does".
- **Built:** BEARD16 (`source/main/055zzz7n-beard.js`): growth by the game's days, shaving at the water stroke by stroke, Gil's razor scene, what people make of it, wet and cold, a hand on his jaw when he stands idle. How it works, the research and its gaps, and the small
  things made up here for Jessie to keep or change: `docs/MATEO.md`, section 10. Brief pages: `tools/briefs/update-2026-12-25-beard.json`.
- **It drives the look** (BEARDLOOK16, `055zzz6zc`): `BEARD16.mm(e)` (0 to 80 mm, the longest of it), `BEARD16.shape()` ('natural', 'boxed', 'tuft', 'point') and `BEARD16.parts(e)` (lip, chin and cheeks in mm where they differ, else null). The goatee is a 'natural' beard with short cheeks.
  To look at a length: `BEARD16.force = {mm, shape, parts}`, or `&beard=30&shape=natural&parts=12,15,2.4` in the lab's address.
- **He lands with the goatee** (7, 10 and 2.4 mm), and so does a save from before this. While he keeps a shape he trims it himself; when its days are over it grows on from the length it had, so its length never jumps. An hour set back by a scene never shortens it. While Lisuna is played his face waits.
- **Changed on the way:** `055zy-alvaro-outfit.js` takes rows and pages from other modules (`extra`, `page`), its panel is plain words in the bottom right corner without a box, and `bare` takes the cap off for a moment. On a phone held upright his face stands above the words, on its side beside them, in two columns.
  `padMode()` says 'reflect' while the panel is open; that goes together with the mend of 25 Dec in `055zzz1` (the section on the controller at his reflection).
- **"Ask Gil for a shave" and "About the beard"** open the second page of what he can do with somebody (`onPageTwo`). At the end of the list they were four pages down.
- **How the hands work:** one two-bone reach after `rig97Write`, for his own knife, Gil's razor and the idle touch. Goals are in the head's frame (`STROKE`, `gilAim`, `idleTick`); the blade's edge is held to the skin. Checked on the new head. Whoever changes his head or hands should look at these again.
- **A nick is not a wound to hold:** 055zzzzzf puts a hand to any head wound for 150 seconds, so his arm hung half raised after a shave. The nick sets `hs` (let go sooner), and the test watches for it.
- **Saves:** `beard16`, optional. The clock comes back after every module has read its part of a save, so the length is kept until the clock runs (`settle`).
- **A nick sits where the blade was.** `HH.wounds16.add` scatters a blow over the head, and a slip on the cheek could end on his ear; `nick()` now sets the place itself, and it bleeds as a `graze` (tenths of a millilitre), not as a flesh wound.
- **Swimming wets it.** Afloat his eyes are over the water, so `P.headWater` is false; `SW119.swim` counts too.
- `tests/beard-look.cjs` also draws the goatee and other beards with uneven lengths.
- **Tests (software drawing, on a busy machine):**
  - `tests/beard.cjs`: ALL PASS, 72 checks, no page errors (about 10 minutes). In 3,000 calm shaves about 4 % draw blood, cold and dark about 46 %, everything against him about 87 %. Growth never moves more than 0.18 mm in an hour. Pictures: `qa/beard/play.jpg`, `qa/beard/lengths.jpg`.
  - `tests/beard-look.cjs`: ALL PASS, 16 checks, the goatee and three uneven beards with it. `tests/eagle-eye.cjs`: ALL PASS, 19 checks. These two and `beard.cjs` ran on the newest merge (Himal, true light, the plants, the supper).
  - One merge earlier: `tests/mateo-model.cjs lab`, `tests/alvaro-outfit.cjs` (its bath check skipped itself: not standing in water there) and `tests/dragon-tree.cjs`: ALL PASS. `tests/smooth-frame.cjs`: 12 pass, one line fails, "redraw the sun shadow lazily (NaN drawn, NaN skipped)"; it failed before the beard too (the test's own time limit; mended 26 Dec).
  - In the running game, by small scripts and looked at: growth over 14 days, Lisuna straight after him (bare face, no beard row, his length waits), death with a long beard, cap on and off, other outfits, wet, salted and bloody, lowest quality, a phone's screen upright and on its side.
  - `tests/story.cjs` ALL PASS on the live build, 26 Dec. `tests/gil.cjs` ALL PASS on it too (15).
  - **Not tried:** a real phone, a real controller, a real graphics card, a real finger on the glass. The scraping sounds were never listened to. A shave takes about a second a stroke; nobody has judged the feel of it.
- **Seen, not from the beard, not mended:** a scene opened from the list of actions shows the pad's gold ring round its words until the next press. When the days of a moustache and tuft are over it turns into a natural beard with bare cheeks, another file, so its form changes at a glance.
- **Next:** 1. apply the brief pages (`tools/briefs/lead_page.py`); 2. lip, chin and cheeks cut each to a length the player picks, as in the game Jessie named; 3. a barber on the island, and shaving for other men; 4. HAIRGROW16.
- **After the last merge** (26 Dec): parts 1 to 3 of `tests/beard.cjs` run again on the version that went live, 37 checks pass; title screen opened.
- **Seen while testing, not from the beard, and mended on 26 Dec:** his and Gil's skin was yellow and flat by day after the merge with the true light (see True light, above). `qa/beard/play.jpg` was taken again after it.

## His own sleeve in first person, and the dyes of his clothes, 26 Dec: LIVE on `main`

- **Why:** the arm before the player's eyes was a rolled tube, so Mateo looked bare-armed in his doublet all through play. Found while checking his clothes; no words of Jessie's about it.
- **Built:** OWNSLEEVE16 (`source/main/055zzz7t-own-sleeve.js`), asked by `drawJob0` in `055t-hands.js`. It draws the arms of the set he wears (WEAR16) on the forearm 055t has just made. How it works: `docs/HANDS.md`.
- **Mended with it:** the forearm that pointed at the eye after every fist fight (055t kept the fist's elbow for the tool); a pleat of the wrist's linen that stood off like a thorn (`cuffs()` in `tools/wear/pack.py`; in the live file only those 126 points were moved);
  the coat's shoulder piece cutting through the sleeve at full reach (`some()` in `055zzz7k-wear.js`).
- **The dyes** of `mateo-day` are measured on `docs/concepts/mateo/outfit-sheet.png`: each cloth's light against that of the linen beside it. The red was more than twice too light, the coat too green, hose and cap grey.
- **Tests, 26 Dec:** `tests/own-sleeve.cjs` (new, First Light on the pad), `alvaro-outfit`, `smooth-frame` and `mateo-model` lab rows 2, 4, 8: ALL PASS. `hands` PART=pad: PASS (its way into the story and two waits were out of date: mended). No real phone tried.
- **Known:** the cloth lies too smooth on his arms, the coat's edges are ragged, the pouch is too big, a faint ring shows on the breast of the doublet. **Next:** cut the whole outfit again from the drawing, on his new body (in work on the side), and the lord's clothes after it.
- `055zzz7t` follows the clothes he has on in the river and in his wrap (bare arm) and falls back to the rolled sleeve for clothes without a sewn set.

## Mateo's hair grows, 25 and 26 Dec: LIVE on `main`

- Jessie, 25 Dec: "Look at red dead 2 beard growing system and try to do something like that"; "do the ones in the other photos I sent, that way there's a hair growth system in the game"; "Use the research on Castilian hair, and his hair texture to build this";
  "If it's short though most curly hair will just look straight keep that in mind"; "tone it down make it wavy".
- **Built:** HAIRGROW16 (`source/main/055zzz7o-hair-grows.js`): how long it is, by the game's days, and which of seven heads of hair is drawn for it. HAIRCUT16 (`055zzz7p-hair-cuts.js`): "Your hair" at still water (tie, let down, rinse, butter, three locks with a
  knife), Gil's shears, goat butter, what the crew, the settlers and the Keilan make of it. How it works and what is made up: `docs/MATEO.md`, section 11. Research: `docs/research/CASTILIAN-FACES.md`, 4.10 and 4.11.
- **The question "Who?"** goes with `docs/HAIR-AND-LOSS.md`: the Keilan cut theirs for somebody lost. While he shares no words with them (`HH.contact18.canUnderstand`) it is `Hain?` and gestures; every other remark of theirs waits until they do. A scene for people without a common
  language needs an id that begins with `contact18-`, or 052 puts its own first meeting in its place.
- **It stands on the beard:** the water's panel (`ALVARO_WEAR.extra`), the hands and the blade (`scene.job` in BEARD16), and Gil's log (`BEARD16.seat`). Whoever changes 055zzz7n looks at `tests/hair-cuts.cjs` too.
- **Every length is a head of hair of its own**, open and under the cap (`tools/hair/styles`: `shorn`, `shear-crop`, `short-waves`, `dark-waves`, `collar-curls`, `shoulder-curls`, `tied-curls`), any of them wearable by anybody. Between two of them every lock is drawn shorter (`shorten`
  in 055zzz6za; `least` in a hair's json keeps the shortest hairs). `tools/people/heads.py` packs the shade each throws on his head and the shorn skin.
- **Saves:** `hair16`, optional. An older save starts with the fifteen centimetres he lands with.
- **Tests (software drawing, on a busy machine):**
  - `hair-grows` ALL PASS (7) and `hair-cuts` ALL PASS (56 checks, played on the pad: water, knife, butter, tie, Gil's shears, the settlers' and the Keilan's questions), both on this version, 26 Dec. `beard` ALL PASS (72 checks) on the same build.
  - The standing checks on the live build (71f7c14), 26 Dec: `story` 18, `eagle-eye` 19, `smooth-frame` 13, `dragon-tree`, `people-look supper`, `gil` 15: ALL PASS. No real phone tried.
  - **Two waits were too short where the processor draws** and failed one run in three for no fault of the game. The first picture of the island holds the page for 70 to 110 seconds there (behind the title, and again at supper), most of it in the software renderer: `tests/wild-arrivals.cjs` and `tests/people-look.cjs` now wait up to 300 seconds, and the shadow step of `tests/smooth-frame.cjs` 180 (its "NaN" was a step that had not come back yet). How long that first picture takes on a real phone is not measured; the game makes its drawing programs one after another there, so it is worth looking at.
- **Next:** 1. the same for the crew and the settlers, whose hair does not grow; 2. lines recorded; 3. a barber on the island.

## Every heir is a person of their own, 25 Dec: BUILT

- **The fault:** whoever took over from the founder kept his marks, so after a second an eighteen-year-old daughter was drawn with her father's body and face, spoke with his voice, and his numbers were written over hers in the save.
- **The mend:** `055zzz7j-heirs-face.js` (HEIRFACE16). The marks go with the person who is played, and a son is no longer greeted as Doña. An old save is mended once when it loads: everything that is still his number is drawn
  again from the parents by the same seeded mix as at birth (LIN119).
- **What cannot come back in an old save:** hair style, build, beard and how broad or slight they are were never written down at birth. They are drawn again from the person's own number: the right sex, always the same, not the very numbers of birth.
- **Two small faults met on the way, mended:** drawing a finger or the mouse across Álvaro's reflection threw an error and never turned him (`055zy`, `drag` was a constant), and the day the islanders hold back bread failed (`002`,
  `stockAdd` was a constant that `011` replaces). The first is checked in `tests/alvaro-outfit.cjs`; the second only by reading the code.
- **Test:** `node tests/heir-roads.cjs daughter son oldsave` (each about four minutes; they can run side by side, two at once). `daughter` leaves its world in the temp folder and `oldsave` starts from it if it is there. The other parts
  of that file (`roads`, `saves`, `page`, `mix`, `trueold`) belong to the character creator, which is **not built here**: they need its files and stop or skip without them.
- **Next:** this is the first piece of the heirs' character creator (Jessie, 25 Dec). The rest lies in `handoff/2026-12-25/creator` on `claude/quirky-shannon-679xsr`, not on `main`.

## The controller at his reflection and in the river, 25 Dec: MENDED

- **The fault:** the walking layout (`055zzz1`, BODYPAD16) went on remapping the pad while the reflection was open: RB made him step aside instead of bringing the view closer, and X never took the cap off.
- **The mend:** `world()` in `055zzz1` says no while `ALVARO_WEAR.active` or `RIVER_BATH.active`. **Any new screen that reads the pad inside `padTick` and is not a menu has to be named there.**
- **Test:** `tests/alvaro-outfit.cjs`, all of it on the controller.

## Aulinai's new model, and Lisuna's dress in her own colours, 25 Dec: BUILT

- Jessie, 25 Dec: "Have her wear the Same outfit as [Lisuna] but in Different color"; "Make sure the colors still make sense, and she has slight variations, and tears that lisuna doesn't have". 24 Dec: "make sure aulinai has
  pale skin"; "Keep the brown model too just in case we do flashbacks".
- **Built:** her own pale face, body and hair (`aulinai` in `OWN` of 055zzz7b and 055zzz6zb, hair `temple-plaits`), and the dress (`tools/people/dress.py`, drawn by `SEWN` in 055zzz7b). What she wears, why those colours and where the tears are:
  `docs/CLOTHING.md`, "Aulinai's dress". GARB16 makes only the cord and the braid at her wrists (`PEOPLE16.sewn(name)`).
- **The first time she is seen** (`reveal16` and `greeting16` in 055zzzb): the hand now comes up beside her head. It used to rise in front of her face, and the light hung at the lens like a flash, so her skin was one flat white. The light is now a moon,
  high and to one side. Her other arm hangs beside her; left to the idle it swung in through the skirt.
- **The old skirt no longer flashes.** Whoever takes a new pose gets new hanging clothes in the middle of that very drawing (032, `isw117State`), so the first picture still had the old skirt in it, for one frame on a fast machine and more on a slow one.
  055zzz7d now takes it out as it is made. The check for it in `tests/aulinai-look.cjs` fails on the build before ("skirt, tie, tie") and passes on this one.
- **For a flashback:** set `dn.before16 = true` on her: the brown model (`aulinai-before`), the dress whole, the cord but no braid. No scene uses it yet.
- **Also changed:** `uPale16` in 055zzz7a: skin as pale as hers was lit as linen on arms and legs. Dirt and blood on everyone who has this light now come in patches of every size, fixed to the skin, instead of a grid.
- **Two faults a review found before it went live, both fixed:** every story shot draws her with `pale` and in a pose. `pale` skipped GARB16, so on the shore and in the ravine her old clothes were drawn over the dress and neither cord nor braid was
  there; someone in a pose keeps their hanging clothes under another key (`uid:act`), so the old skirt came through. Now a sewn dress decides it alone, also with Cloth and hair on "Still". The Pale without a name in the story keep their rags.
- **The light on both dresses** no longer follows the wearer's jaw (055zzz7b and 055zzz7: the dress was marked as the inside of a mouth). She loads during supper (`LATER`), and gives up her place on a phone once she has been seen.
- **Remake the dress:** `OUT=/some/folder python3 tools/people/dress.py aulinai` (needs numpy, scipy, Pillow; node with meshoptimizer for the far version). Again whenever her body changes.
- **Tests:** `tests/aulinai-look.cjs` (files, both Aulinais beside Lisuna, near and far, two of her story poses drawn as one of the Pale, cloth set to Still, a missing file). `tests/aulinai-ravine.cjs` plays "Follow Aulinai" on the pad from the edge of the light to "You cut it." and looks at what is drawn on her (about four minutes). Pictures: `qa/aulinai-look/`.
- **Run on this build, 25 Dec, all passing:** `aulinai-look`, `aulinai-ravine`, `story`, `lisuna-body`, `eagle-eye`, `lisuna-night` (supper to canoe), `keilan-clothes` for
  all but one point: when Willa runs, stooped, the test's lowest three places on the chest lie on her bare belly under the band. Her chest is covered (looked at), and it is the same in the version before. Run just before the last small changes (her greeting, that light, the old skirt), also passing:
  `lisuna-days`, `PART=strand lisuna-cinema-play`, `people-look`, `dragon-tree`, `smooth-frame`. On a busy machine `story` can time out on its very last check, the title; that page was opened by itself and is right.
- **`story`, "dry, stationary start", can fail on some islands (1.1 to 1.4 m off the landing spot):** it is not a slide. The test goes on pressing A for a moment after he is ashore, and A before a ledge climbs it (he stood one block higher, on flat ground).
- **Known:** past 22 m (10 m on phones) the old body and a plain version of the clothes are drawn. No real phone tried. Lisuna's own dress still smears at the hips and shoulder, because one photograph from the front covers every side; the same tool could paint
  it again. Not done, not asked for.

## "You cut it.", and the braid on Aulinai's arm, 25 Dec: BUILT

- Jessie, 25 Dec: "I like the you cut it line add it to the script, and yes to her wearing the braid". Before that: Lisuna's hair "was at her feet and she cut it when aluinai went missing". The whole idea of hair as loss, what is
  decided and what is only planned: `docs/HAIR-AND-LOSS.md`. **Read it before touching anyone's hair length.**
- **Built:** the ravine (`055zzz6`, `cutIt()`): one more page, "Hold still.", then Aulinai says "You cut it." The first strand (`055zzzc`, `braid()`): "Turn her other hand over." The third morning mentions it without naming it, and only if she saw it. `story.strandBraid` is new and optional.
- **Corrected the same day** (Jessie: "She cut her hair in the woods and alunai found it"): the braid was not left at Aulinai's door, which had been a guess [G]. The first strand now says "It’s mine. I cut
  it in the woods, and left it where it fell. She found it." That she left it where it fell, on the day Aulinai went missing, is still [G]. The story docs, the voice script's note, the Language brief and the
  Game Bible say the same.
  Her arm (`055zzz7d`, `cuffs()`, `w.wrist`, right arm): a real three-strand plait, five turns, with loose hairs; `ribbon` takes `thin` (thinner towards its end).
- **Voice script:** `aulinai_ravine_cut_01`, "Si kesilka." (checked right), in `docs/scripts/lisuna/day-01/follow-aulinai/`. Not recorded. When it is: a row in the takes of `055zzzzy-supper-voices.js`, and the count of 59 in its tests goes up.
- **Tests:** `tests/lisuna-days.cjs`, `tests/aulinai-ravine.cjs` (plays to the line on the pad), `tests/aulinai-lead.cjs` (the same after the whole supper; on a busy machine it can stop at the memory's timing check, before her part), `PART=strand` of `tests/lisuna-cinema-play.cjs`.
- **Not built:** the close-up of Lisuna's hair on "You cut it." (Jessie, 25 Dec: "a cinematic close up shot of lisuna hair as she says, you cut it", "Or just write a note"; written as shot C04b and in `docs/HAIR-AND-LOSS.md`). Lisuna's hair length, the question whether she will cut it, the others cutting theirs. Being designed by the crew agent (branch `claude/quirky-shannon-679xsr`).

## Gil's model, hair and sewn clothes, 25 Dec: BUILT

- Jessie, 25 Dec: "Can you finish just his model that way that part of the mission doesn't look weird?"; "Work on his model and work on his clothing ... to the same caliber that the [Keilan] people are"; "Make Gil skinny
  from not eating but still stocky with a beer belly from over drinking". **Gil is done here. Mateo, Hesa, Tavi and the rest of the crew stay with the crew agent** (branch `claude/quirky-shannon-679xsr`, `handoff/2026-12-25`).
- **Built from that handover:** its tailor's tools (`tools/wear`), WEAR16 (`055zzz7k-wear.js`, newest version, unchanged but for the cap and the colour of patches) and its people tools. When the crew agent merges: keep both sides.
- **New or changed here:** `tools/people/cast/gil.py` (gaunt limbs and face, wide frame, belly, wine flush), `tools/hair/styles/forward-crop.py` (crop and beard; `calm` in `groom.py` and `strips.py` keeps neighbouring hairs close in colour),
  `tools/wear/sets/gil-day.py` (his clothes), `solids.cap` (a felted cap for any head), `cut.py` `tuck` (an under layer never pokes through an upper one), `pack.py` (skin behind a neck slit is kept), `bake.py` (a loop that overwrote its own data).
  `WEAR16.hat` / `api.capped`: the cap cuts the hair at its edge and replaces the old hat of `031`. His hand in the caught shot now lies over her shoulder (`055zzzzzt`, `HIM.roll`).
- **Remake him:** `person.py`, then hair, `skin.py`, `body.py`, `pack.py` (order in `tools/people/README` and the handover's `team/person.sh`); after `pack.py` put `hands.work = .42` back into `game/characters/people/gil.json`. Then `cut.py gil-day`,
  `bake.py`, `pack.py` in `tools/wear` (about four minutes together). The clothes must be cut again whenever his body changes; colours, cap, belt and purse only need the last two.
- **What went wrong on the way, so nobody repeats it:** seams were joined the wrong way round when the net was made finer, so gores and cuffs fell off (fixed in `cut.py`, which now says how many it turned); hose slid off thin hips
  (a laced waist); cutting through sitting and bending let cloth creep through thin limbs, so he is cut standing only (`LEARN = False`, `S.skip`). `cut.py` stops by itself if a garment has come off.
- **Never half dressed:** `ONLY` in `055zzz7k-wear.js` lists people whose old clothes don't fit their new body: they get both at once or neither. Add every new person there.
- **Docs:** `docs/CLOTHING.md` ("Gil's clothes, cut and sewn"), `docs/research/DRINK-AND-HUNGER.md`, `docs/research/CASTILIAN-DRESS.md`.
- **The caught shot:** on a slope the ground code (024) planted his feet on the rock below her, up to 25 cm too low, and his hand came off her. In that shot only he now stands at her height (`noGround118`), and he bends down when she kneels (`STOOP`).
- **Tests on the virtual controller, 25 Dec:** `gil.cjs` (new: his files, the crawl and the catch on the stick, sixteen pictures, a phone, clothes on and off), `the-moment`, `landing-crawl`, `story`, `eagle-eye`, `dragon-tree` and `people-look` all pass, `smooth-frame` alone on the machine too. `story`,
  `landing-crawl`, `eagle-eye`, `dragon-tree` and `people-look` ran just before the last touches (his pose in the caught shot, the colour of shade and boots); `gil` ran on the final build. Pictures: `qa/gil`.
- **Known:** no real phone or graphics card tried. Past 22 m (10 m on phones) his old body and clothes are drawn, so he changes at that distance.
- **Found on the way, not from this work:** `tests/keilan-clothes.cjs` fails for willa-reed (a strip of skin at the left hip when she runs or kneels). It fails the same on `main` before Gil (4ba966b). For whoever has the Keilan's clothes (GARB16).
- **Next for whoever gives the rest of the crew their models:** 1. a cast file like `tools/people/cast/gil.py`; 2. a pattern like `tools/wear/sets/gil-day.py`; 3. their name in `WHO` and `ONLY` of 055zzz7k-wear.js, `OWN` of 055zzz7b and 055zzz6zb;
  4. a copy of `tests/gil.cjs` for them.

## Castilian men and the children of the Pale, 25 Dec: STORY NOTE, NOT BUILT

- Jessie, 25 Dec: the Castilian men are more likely to have Pale children, because they are obsessed with women who look like the island's women but white. Written down in `docs/PALE-CHILDREN.md`
  (what it means, lines not crossed, what it touches in `011`, `044`, `045`, proposals waiting for Jessie). The Game Bible opens with it.
- **Next, only once Jessie answers the proposals:** period sources, then the higher chance for Castilian men (`BOND72.conceive`, `kg9LureOdds`) and the lines.

## The Keilan's clothes, real hide and rush cut to each body, 25 Dec: BUILT

- Jessie, 24 Dec: "Just work on all of the clothes for the her people in general"; "it looks like it's floating closely around their bodies instead of interacting with the skin the way real fabric would".
- **Built:** CLOTH16 (`055zzz7c-cloth-look.js`, material and everything that hangs) and GARB16 (`055zzz7d-dress.js`, everything that lies on the body). Rules and what is left: `docs/CLOTHING.md`,
  "The Keilan's clothes since 25 Dec"; material research `docs/research/CLOTH-MATERIALS.md`. Tiles: `tools/cloth/tiles.py` makes `game/characters/cloth/`. Two one-line changes in `011` and `055zzh` keep the
  over-garments out of the old body's skin cover (`q.over16`).
- **Tests on the virtual Xbox controller:** on the build that shipped, `tests/people-look.cjs` supper and lab ALL PASS. On the same clothes one merge earlier (before the words beside the canoe and at supper came in from `main`):
  `tests/keilan-clothes.cjs` (all fifteen but Oswin, a child of nine and one of fifteen, five poses, front and back), `tests/keilan-look.cjs`, `tests/story.cjs`, `tests/eagle-eye.cjs`, `tests/dragon-tree.cjs`, `tests/smooth-frame.cjs`
  and `tests/wounds.cjs` ALL PASS. Pictures looked at: `qa/keilan-clothes/`, `qa/people-look/`, `qa/keilan-look/`. Blood on the new clothes was looked at in the lab (`qa/keilan-clothes/blood.jpg`): it soaks and runs. No real phone tried.
- **Known, being fixed next:** blood and wounds land on the clothes but not yet on the bare skin of the people with new models.
- **Next:** the faults named in `docs/CLOTHING.md`, then the villagers one by one, Lisuna's own outfit, the other Castilians (Mateo and Gil are done).

## Lamp light on brown skin, the words beside the canoe and at supper, 25 Dec: BUILT

- **Lamp light:** the night colour that keeps brown skin brown under the moon (LEADSKIN16, 055zzz7a, "Brown skin stays brown by moonlight") was also added where a warm lamp lights her, and Lisuna came out orange in every
  close-up of a failure at night (055zzzzzt). It now fades as more of the light on her is a warm lamp or fire, judged for the whole face so there is no edge across a cheek [G]. Moonlight without a lamp is unchanged.
- **Beside the canoe:** the framed bar "100% hull · Y Canoe" (052, `#canoe18hud`) is plain text in the bottom right corner, above the prompt; for fingers it stays in the middle, clear of the buttons on the glass (`fingers16` on `<html>`).
- **The supper table** (055zzzk): the three replies to her mother were showing all through supper, on top of "Talk to Ralena", because the layout forced them visible after the scene had hidden them. Whatever a scene marks
  `hidden` now stays hidden, in every scene WORDS16 dresses. "Hold Y · Skip supper" is plain text too. The empty dark pill at the bottom of the screen (`#padHints` with nothing in it) is gone.
- **An early press:** a press in the moment "Mission failed" appears must not choose (055zzzzzt). One frame that hung longer than 480 ms let it through; it now needs three looks at the pad as well.
- **Tests:** on the virtual Xbox controller. On the build that shipped: `tests/only-words-supper.cjs` (new: round the table, the memory skipped by holding Y, her mother's question answered with Y, phone sizes), `tests/only-words.cjs`,
  `tests/story.cjs` and `tests/smooth-frame.cjs` (alone) ALL PASS. One build earlier, before the supper's style rules: `tests/only-words-mateo.cjs` (now also beside the canoe), `tests/the-moment.cjs`, `tests/landing-ways.cjs` ALL PASS;
  `tests/people-look.cjs` ALL PASS with the same skin. Pictures looked at: `qa/only-words/`, `qa/the-moment/sheet.jpg`, `qa/people-look/`. The three replies were seen in a picture one build earlier; since then a soft shade was put behind them, which was
  measured but not pictured (the browser takes the picture too late).
- **Seen once and not again:** story missed its question with three browsers at once (the crew stood where they should; the player never left the canoe), and landing-ways was shot by the crossbow on the climb. Both passed when run again.

## Only words on the picture, 24 Dec: BUILT

- Jessie, 24 Dec, about the dark bar and boxed options under a scene: "Can you remove this part of the ui from all parts of the game, I feel like it takes away from the cinematic, realism feeling, I would prefer for the
  option to be shown on the bottom right corner"; "I want for the mission failed to be in shown in the middle of the screen, and then the options to be on the bottom right corner, test with controller"; "But only text not
  a whole ui box".
- **Built:** `055zzzzzu-only-words.js` (WORDS16, `HH.words16`). One style sheet and a little code over what was there; no element, class or text the other modules or tests read is gone.
  Lisuna's scenes (055zzz6), Mateo's scenes and talks (scene69 / lis78) and his "Mission failed" page (052), talks indoors (#dlg), the choice on the way in (dp111), the birthday table (055zzzk),
  the strips behind spoken lines (055zzzg, 055zzzzq), the card of actions on a person or a thing (#pie), and short panels opened in the world (`panel70`: the canoe, the landing; class `ask16`), and the bar beside the canoe (`#canoe18hud`, 25 Dec).
  Long pages (pause, journal, bag, trade, replay, any panel with fields, lists, pictures or more than 330 letters) are menus and are unchanged.
- **Also fixed:** "Questions…" inside a talk (041) opened the old boxed card on top of the talk with the pad still on the talk under it; it is a list of the talk now. D-pad down never reached Mateo's answers (048 keeps it for the Build Book everywhere); it does now.
- **For new scenes:** put a page up with `scene(...)`, `playStoryScene69` or `say` as before and it looks like this by itself. Do not add a panel, a bar or a box behind words or choices in a scene.
- **Pitfalls it met:** (1) `bn(0)` says X in Lisuna's act, because her fighting controls put the kick there; a page reads the A under the thumb, so it is named A. (2) `036` lifts and `040` shrinks Mateo's words to clear the old
  ring of answers; both are switched off here, since words and answers now stand side by side. (3) The hint "Choose A / Enter Act" is hidden, but any other footer text is an instruction and stays.
- **Tests:** played on the virtual Xbox controller, on the build that shipped: `tests/only-words.cjs` ALL PASS (her real third failure at the landing, the D-pad through the options, A, the page after it, phone sizes) and
  `tests/only-words-mateo.cjs` ALL PASS (a talk, "Questions…", the action card, the canoe panel, his failed page, a talk indoors, the choice on the way in). They measure where the words stand and that nothing behind them is
  filled or framed. Pictures looked at: `qa/only-words/`. Same build: the-moment, landing-crawl, clear-of-the-roots, smooth-frame (alone) pass. On this work over 8af5ff0, not re-run after the last merges: story, eagle-eye, dragon-tree,
  lisuna-cinema-play, lisuna-days pass. **Not passing:** `sisters-story` (needs `CHROMIUM_PATH=/opt/pw-browsers/chromium` here) stops at `choose('listen')`, the button stays hidden; plain main at 2517e05 stops at the same place.
  `tests/the-moment.cjs` waited for a clock that only moves on drawn frames; it now draws them.
- **Not done:** the hint boxes at the top left and the pause menus keep their frames. No phone or real graphics card tried (phone sizes were, in the test browser).

## Clear of the roots, 24 Dec: BUILT

- **Found in the pictures** of Mateo's opening (`qa/story/2-what-we-came-for.png`): the whole shot was bark. Fray Tomás stood inside a dragon tree at the landing. People are placed and walk by the trunk the plant record
  keeps (`_rad`, .44 m); since 23 Dec a grown dragon tree is drawn with a foot of over a metre and roots beyond it.
- **Built:** `055zzzzzv-clear-of-the-roots.js` (CLEAR16, `HH.clear16`): anyone idle inside a drawn foot steps out to open ground. Nobody in a scene, task, bed or fight is moved. No collision changed, so the player can still walk
  into the outer roots.
- **Tests:** `tests/clear-of-the-roots.cjs` ALL PASS on the build that shipped. Pictures looked at: `qa/clear-of-the-roots/`: he can be seen, with the trunk beside him.

## The moment she fails, 24 Dec: BUILT

- Jessie, 24 Dec: "When she fails a mission, I want it to be like a kind of like a close up of her face and the reaction ... different each time. Depending on how she gets caught", then "It should be a
  cinematic, dramatic, slow motion reaction, any voice over you need from eleven labs?"
- **Built:** `055zzzzzt-the-moment.js` (MOMENT16, `HH.moment16`). Every page of her act titled "Mission failed" opens on her face in slow motion; the words rise after it, or at once on A; the next A chooses.
  Five kinds (spotted, caught, struck, fallen, late), told apart by the page's words (`TELLS`). Design, research and how to extend it: `docs/THE-MOMENT.md`.
- **Voice takes wanted from Jessie:** `docs/VOICE-LINES-WANTED.md`, section 10 (eight of Lisuna's, two optional shouts). When a file is in, add its name to `TAKES`. Until then her nearest cries play, slowed.
- **Pitfalls it met:** (1) `055zzz7b` puts a page's own `frame` back once its faces are in, which silently drops a plain wrapper round `HH.firstNight.play().frame`; this module uses an accessor. (2) `nat95State` (023) turns
  every body after its yaw on a spring, so on a cut the chest keeps unwinding for over a second: set `bodyYaw`/`headYaw` to the yaw for a posed actor. (3) Under a wide crown `lisunaLensRoom` refuses every place near her; that rule is skipped there.
  (4) A body laid flat on a slope ends with its face in the sand: she lies along the slope, facing down it.
- **Tests (only what was seen to finish):** `tests/the-moment.cjs` ALL PASS (279 s; `ONLY=texts` runs the word check alone in a second). Pictures looked at: `qa/the-moment/sheet.jpg`, `qa/landing-crawl/6-caught.png`. On the build over ff2f010, passed: `landing-crawl`, `whistle`, `water-party`, `lisuna-days`, `lisuna-cinema-play`, `ralena-memory`, `story`, `story-start`, `eagle-eye`, `dragon-tree`. On the build over a6f10bf, passed: `smooth-frame`, alone on the machine; the others were not run again there (that merge only brought hair and people models). **Not passing:** `two-steps-out`. All four parts in one run: `again` and `tavi` pass, `night` and `left` time out. Alone, `night` passes; `left` times out at line 145 (Soren, "left them on the rocks") and plain main (ff2f010) times out at the same line, so it was there before. No phone or real graphics card tried.
- **Not done:** Mateo's failure pages (`052`, "Mission failed · The landing") do not have it.
- Free module name: `055zzzzzw-`.

## Plants stand on the ground, 24 Dec: BUILT

- Jessie, 24 Dec: "I want you to fix how the plants are. A lot of the plants I noticed are like floating everywhere and it just looks like wrong."
- **Cause:** plants were stood on the block heights, smoothed, while the ground that is drawn is rounded, eaten back at cliffs and cut round the cave mouths.
  On island 905357006, 4,267 of about 32,000 plants hung more than 15 cm in the air, and 131 of 1,421 trees stood partly over a drop.
- **Built:** `055zzzzzs-rooted-plants.js` (ROOT16, `HH.rooted16`): reads the drawn triangles of each chunk once and puts every plant's foot on them inside `ib82Add` and
  `l116Add`. Research and limits: `docs/PLANTS.md`, "Where the foot goes". The seating code that `055zzzzzk` and `055zzzzzl` each had for themselves is gone; `055zzzzf` lays
  fallen trunks on the same surface; a heath's stems are now drawn at every distance.
- **For whoever builds next:** anything planted on the ground through `ib82Add` is seated by its mesh name (`LIST` in the module). A new plant mesh needs its name there; a thing that
  stands on a roof, a table or a boat must not match, or must be drawn inside `keep()`. For the height of the drawn ground use `HH.rooted16.at(x,z)`.
- **Tests:** `tests/rooted-plants.cjs` (new; pictures `qa/rooted-plants/`) measures every plant on the island against the drawn ground. Island 905357006: 4 of 31,719 plants
  sit more than 15 cm up and no tree does. `rooted-plants`, `story` and `story-start` pass on this exact build. On the same piece over the main of an hour before (a35e843): `village-homes`,
  `smooth-frame` (run alone), `dragon-tree`, `eagle-eye`. One step earlier: `cliffs`. No phone and no real graphics card was tried.
- **Not built:** bejeques (*Aeonium*) in the cracks of the cliffs, which is what grows on those faces in the Canaries.

## A new Story starts as Lisuna, 24 Dec: FIXED

- Jessie, 23 Dec: "There's a bug that now when I start the game, it starts as Mateo again ... we literally have the whole first 3 days as Lisuna."
- **Cause:** the opening film had two buttons. "Skip intro · B / Esc" dropped the film and, with it, her whole act, and landed as Mateo. Now there is one, "Skip film · A / B",
  and every way out of the film (A, B, Esc, a tap) starts her first night (`055zzz4-lisuna.js`).
- **Test:** `tests/story-start.cjs` (pictures `qa/story-start/`): B on the virtual pad, then the game closed and opened again with Continue, then a tap on a phone-sized screen. Passes on
  this build. Tests about Mateo ask for his landing with `pad.asMateo(page)` (`tests/xbox-pad.cjs`); nothing in the game sets that.
- **Not fixed yet:** on some islands no landing is found (`choose()` in 052 returns nothing) and the player is left in the village as Mateo. A story begun as Mateo before this fix stays his.

## Movement, swimming and water, 23 Dec: IN PROGRESS
- Branch `claude/kind-turing-ar6khu` (its own side branch, started from `795f5ab`). Jessie, 23 Dec: level up walking,
  running, swimming, the water, the Pale Ones, punching, stabbing and the cutting, and push each piece as it is finished.
- Everything is in `docs/MOVEMENT.md`: the audit of what falls short, the research, the decisions and where each piece
  stands.
- **Built:** walking, running, setting off, stopping and turning on real footfalls (`055zzzzzz1-stride.js`, `HH.stride16`),
  and skirts and tunics that lie on the legs (`055zzzzzz2-cloth-on-legs.js`, `HH.legcloth16`). Small edits: `001` reads the
  walk's own head bob; `014` holds poses on twos only in the drawn looks.
- **Checked:** eight tests that need no browser pass, and the walk was measured and photographed in the running game.
  **Not run yet:** `tests/stride.cjs` from start to finish, the browser tests for these systems, the per-wave tests.
- **Cinematic walks (Jessie, 23 Dec: like Until Dawn, for the scenes in the missions only, for now):** research and design in
  `docs/CINEMATIC-PLAY.md`. No camera code yet.
- **Still open:** stairs, swimming, the water, the Pale Ones, punching, stabbing, cutting and eating for the cure.

## Cliffs, cave mouths and falling leaves, 24 Dec: BUILT. The rest of the cave and terrain work: NOT BUILT

- Jessie, 24 Dec: "finish the cave, cliff and terrain work", "photo realism not just realism". Then the floating plants and the failure close-ups came first,
  so what is left of this piece is listed below for whoever goes on.
- **Built:** `055zzzzzl-crags.js` (CRAG16: cliffs and steep hillsides are one closed rock surface), `055zzzzzk-cave-mouths.js` (MOUTH16: the lava tubes'
  mouths), `055zzzzzm-falling-leaves.js` (LITTER16). Research and how it is made: `docs/CLIFFS.md`, `docs/PLANTS.md` ("What falls").
- **Fixed on the way:** black boxes in the hillsides (bare block faces beside leaves and trunks); trees buried by a levelled plot; rock in shade that was
  black at noon (`rkCliff`, 038).
- **Tests on main plus this piece, 24 Dec:** `cliffs` passes on this exact build. On the build one step earlier (before the new character models came
  in): `cliffs`, `caves-play`, `story`, `dragon-tree` and `eagle-eye` pass, all on the fixed island (`SEED=905357006`). Before that, on the same rock: `caves-look`, `landing-ways` and
  `smooth-frame`.
  - `tests/cliffs.cjs` (new; pictures `qa/cliffs/`) also fails if the game wrote anything in its own problem log. That check found a real fault: the boulders were asked for
    under a name that does not exist (`rock82`; the shapes are `rock820` to `rock822`), and it stopped the drawing of the small scattered things near a cave mouth.
- No phone and no real graphics card was tried. The pictures were judged with the finishing pass kept on.
- **Seen in the test's pictures and not touched:** a flat grey slab beside the way into the second mouth, and a green plot edge that cuts straight across a slope (`qa/cliffs/cliff-3`).
- `tests/caves-play.cjs`: "and he lands again" now counts frames. Without a graphics card the chamber draws about one picture a second (the same on untouched main), so a
  jump takes longer than the 20 seconds it was given.
- **Still to do, in the order planned:**
  1. *Sea caves:* nearly black at midday (`scExpo112` in 054k opens to 2.3; about 3.4 and more bounce light was the plan), a flat slab over the mouth of cave 0,
     jagged dark edges where the cave meets the island, layers too even, a stretched pebble slab near mouth 2, floating stones in the river cave.
  2. *The way into the time caves:* today a white flash (`tcTick112`, 054i). Plan: the cave's own fog (`TC112.rk`, `tcFogU112`) closes until nothing is seen, the
     other time is built inside it, and it opens again; the same in reverse, with sound. Free module name: `055zzzzzw-`.
  3. *Cuts Jessie approved on 23 Dec (docs/THE-CALLING.md), still in the game:* the random draw in `tcStart112`, the car chase and punch (054m), the coins, goods and
     standing paid for people given to the cave (`ofGift112`, 054n). In their place: people given to it come home weeks later, hungry, to your door.
  4. *Terrain:* black sand looks reddish and patterned at low sun; glare at golden hour; a hard dashed shadow line; orange crates on the landing beach and a plain
     crate on the common; a hard line between deep blue and teal water; egg-shaped stones near 162,169 and 170,165; the grass pattern changing along a hard
     diagonal near 182,167; dark rectangles near 204,259; a checkered floor patch near 176,153; foam with hard edges on the night beach; a bare tree standing in the
     sea off Ralena's strand. Coordinates are for island 905357006.
  5. *Mission shots:* two to four composed shots a scene. A first try is `055zzzzzc-shots.js` on `claude/intelligent-planck-7e918e`, never run.
  6. *Sea and sky.*
  7. *First Light sometimes starts without a landing* on a random island (see "Avela's death", tests).

## The rest of her people, every hairstyle on Lisuna, and the new clothes, 24 Dec: BEING MADE
- Jessie, 24 Dec: "make the clothes for the people that are unfinished first ... Just work on all of the clothes for the her people in general", "save any
  hairstyle, like, even if I don't end up using it", "make a young version of her for the flashback" (done), "Don't stop, do all of this work at the same time."
- **Live on `main`:** the hairstyles as a saved set (`tools/hair/styles/`, `python3 tools/hair/people.py` lists them), Ralena's white braid, young Ralena, brown skin by
  moonlight, and a supper that opens on a finished place. **Willa Reed** (24 Dec, late): old, white braid wound at the nape with her bone shawl pin. **Soren Moss** (24 Dec, late): 86, long loose white hair with a thin plait, full white beard, the deepest lines of anyone.
  **Toma Fen** (24 Dec, late): 32, broad gentle face, tight curls, short beard, the clay cuff's hand (clothes and cuffs came on 25 Dec, see above).
  **Ten hairstyles on Lisuna's own head** (24 Dec, late): `HAIRSET16.wear('two-braids')`, buttons in `charlab.html?lisuna`; her story hair is unchanged (`055zzz7e-hair-set.js`, tests/hair-set.cjs).
- **Being made, side by side, not in the game yet:** models for Amara, Lina, Kellan, Bram, Nessa and Tobin (`tools/people/cast/`,
  `game/characters/people/`, `game/characters/hair/`) (the clothes are live since 25 Dec: the section above). Mateo is done (first section of this file).
  Each goes to `main` as soon as it is done.
- **To put a finished person in the game:** their files, their name in `OWN` in `055zzz6zb` and `055zzz7b`, in `WHO` in `tests/people-look.cjs`, a row in
  `docs/research/PEOPLE-LOOK.md`, a brief page; read their card in `game/story/cast.json` and "The fifteen" first, and look at them in the game.
- **Then, in this order:** the new clothes on Aulinai and Oswin, on the others without new models until today, on the five who had them, on the villagers; children covered from
  shoulder to knee (`docs/CLOTHING.md`); then Castilian clothes; then any outfit on Lisuna and on Álvaro.
- **Questions waiting for Jessie:** Asha's two braids (card) or loose waves (sheet)? Oren's "mended coat always on": put it on him? Tobin heavy (brief) or wiry (card)?

## New models: Lisuna, Ralena, Asha, Oren, Dara and Ivo, 24 Dec: BUILT
- Branch `claude/quirky-shannon-679xsr`, pushed to `main` when done. Jessie: "I want photorealism, not just realism", "the characters
  in the mission should look just as good as the main character. Everybody should be a main character in their own way", "It looks like
  a bad tv wig", "make sure that the pink on her lips is like on all of her lip".
- One light for all of them: LEADSKIN16 (`055zzz7a`): skin, eyes, lashes, teeth, hands. The nearest fires and lamps light them from
  their own side. World shadows fall on them.
- Lisuna: a new head joined to the supplied body, arms brought to size, new skin (golden brown), pink over the whole of both lips, long
  hair close to the top of her head and down both sides of her face. `docs/LEADS-LOOK.md`.
- Her people: one model each, on her topology: face, skin, eyes, neck, arms, feet, Jessie's sculpted hands, and hair of their own
  (`055zzz7b`, `055zzz6zb`). Their clothes are cut to these bodies since 25 Dec (see above). Nobody is ever undressed under them: everyone wears undyed goatskin.
  How a person is made: `tools/people/README.md`. Why each looks as they do: `docs/research/PEOPLE-LOOK.md`.
- Ralena is old, with white hair and brows (Jessie: "Ralena is supposed to be old, give her white hair"). Her card in `game/story/cast.json` said
  "middle-aged, greying" and is corrected; its age still says 50, the age Jessie recorded her at. In her memory of the raid she is
  thirty-two and dark, with a model of her own (`ralena-young`): the same bones, dark brows, dark hair in the loose knot of Jessie's memory board.
- Before making or changing anyone: read their row in "The fifteen" (Reference Art Brief) and their card in `cast.json`, and check the
  finished model against both (Jessie: "look at the character briefs so you don't make mistakes like this again").
- They load during the opening film. If they are late, the supper stays dark a moment longer (nine seconds at most), so nobody
  changes face in front of her. Everyone else is loaded as she walks: whoever has a model and is within 46 m (26 on phones), nearest first, fourteen at most (seven on phones,
  about 90 MB), the farthest making way (`near`, `space` in `055zzz7b`; test `people-look near`). The dark also waits for the place: the first pictures used to show raw blocks in the house walls and a crate over
  Ralena's seat, because the ground near the camera was still being built (`hold` in `055zzz7b`; `PEOPLE16.first` says how many pictures it took). Past 22 m (10 m on phones), for the long dead, or if a file never comes, the old body is drawn.
- Hair: STRAND16 (`055zzz6za`), grown offline by `tools/hair`, moved by HAIR16 as before. `docs/research/HAIR-LOOK.md`.
- Tests: `tests/people-look.cjs` (new), `tests/keilan-look.cjs`, `tests/lisuna-body.cjs`, `tests/hands.cjs`, `tests/hair-strands.cjs`.
- Light on skin: past the light of a lit cheek on Jessie's own sheet, more light adds much less (`lsSkin`), so a low sun at the supper table
  no longer turns brown faces pale. Check any new light with `tests/people-look.cjs supper` and look at the first picture.
- Next, in this order (nothing below is started unless it says so):
  1. Clothes (Jessie: "work on the clothes first and then finish the rest of her people", "make the clothes for the people that are
     unfinished first"): shared pieces that fit any body, in real goatskin, rush and plait (`docs/CLOTHING.md`; `tools/cloth/tiles.py`
     makes the tiles, nothing in the game uses them yet). Order: Aulinai, Oswin, Amara, Willa, Lina, Kellan, Soren, Bram, Toma, Nessa,
     Tobin, then the five who have new models, then the villagers.
  2. The rest of her people's models, in that same order, one push each. Jessie, later the same day: "do all of this work at the same time".
  3. Polish on these six: the pale speck at the corner of the mouth, bodies a little more orange than faces, Dara's angular curls, the
     ends of Oren's beard, a pale streak on his forearm.
  4. Mateo: done on 25 Dec (first section of this file).
- Seen, not looked into: (a) in the first seconds of the supper on a slow machine, house walls and a crate can show as raw blocks while the
  world loads; (b) `tests/story.cjs` on the merged build stopped passing at "dry, stationary start": on that island the founder slides 1.4 m
  down a steep bank (grade .70) at the canoe; the rest of that run was not finished; (c) `tests/smooth-frame.cjs` gives "NaN" at its lazy
  shadow step because the page takes longer than the test's 20 seconds here, so that step is unproven, not failed; (d) Hesa and Tavi stand
  in Lisuna's village in settlers' gowns before any ship.
- Ralena's hair is settled: white, slicked straight back into one long braid (Jessie: "slick back and in the braid. I really like that").
  Hairstyles are a set anyone can wear, one file each in `tools/hair/styles/`. Jessie: "save any hairstyle, like, even if I don't end up using it", also for Lisuna. Never delete one.
- Everyone with a model has one file of their own, `tools/people/cast/<name>.py`: face, skin, eyes, hair.
- Still to ask Jessie: Asha in two braids (cast list, as built) or loose waves (sheet)? Oren's "mended coat always on": he is drawn bare-chested.

## The Keilan are brown, and differ from each other, 24 Dec: BUILT
- Branch `claude/quirky-shannon-679xsr`, pushed to `main` when done. Jessie: "Make sure none of these people look white. They're
  literally from the Canary Islands, or they're based off of people from there, so it wouldn't make sense that they would be white",
  and later: "There should be variations".
- Why they looked white: `055k` gave every islander a light skin, one in ten a fair one with blond hair, over the skin the cast file
  gives the named people too. In Lisuna's days its sweep never ran at all (`tick:after` is not called there), so islanders without a
  file kept whatever `randomDNA` had drawn, any skin and any hair colour. And the body shader (`010`) laid one broad white shine on
  every skin, which washed brown arms and chests out to tan beside a brown face.
- Now: depth (L49 to L23 in CIELAB) and undertone (olive and golden to red-brown) vary on their own, dark hair, mostly dark eyes and
  about a quarter hazel, amber or green. The named cast have exactly the skin of `game/story/cast.json`; Kellan keeps his olive one
  (Jessie: "Leave it"). Hesa and Tavi look like sisters. Older saves are put right when they load.
- The sweep also runs from `render:before`, and `dnaOf` gives a look the first time anybody is asked for, so nobody is drawn without one.
- The light: `BROWN16` in `055k`, through `BODYGL16`. It adds no varying (the body shader is at the eight a phone must have).
  Pale skins, and the supplied bodies with their own shaders (Lisuna, Mateo), are untouched.
- Also brown now: the character maker's Keilan looks (`043`), the colour stories (`045`), the fallback heir (`034`). The Pale Ones keep
  Jessie's own chalk design, and **Aulinai is one of them**: she had been made ashen brown here by mistake. Jessie, 24 Dec: "make sure aulinai has pale skin".
  Now a quarter her own brown and the rest chalk, as `turnedDNA` (`011`) does it, in `052`, `055zzza` and `055zzzb`.
- Jessie, 24 Dec: "Keep the brown model too just in case we do flashbacks". Her brown face is kept as a version of its own, `aulinai-before`
  (`tools/people/cast/aulinai-before.py`, `game/characters/people/`, `game/characters/hair/`); it goes in with her new model.
- Test: `tests/keilan-look.cjs` (rows of five by day, at dusk and at night in `qa/keilan-look`).
- Seen in the pictures, not changed: Hesa and Tavi wear long white settlers' gowns in Lisuna's days, before any ship.

## Avela's death in Ralena's memory, 24 Dec: BUILT

- Jessie, 24 Dec: "make sure that in the scene that Avela dies that you can see the blood mechanics shown"; "You should be able to see the man who
  killed avela rowing away as the pale ones come". Record: `docs/plans/RALENA-FLASHBACK.md` ("The blood", "He rows away"), research in `docs/WOUNDS.md`.
- **Blood:** `055zzzzzj-avela.js` (AVELA16) opens one real wound at 3.98 s; the shared blood modules do the rest on the scene's own clock
  (`BLEED16.given`, `HH.wounds16.mem`). Nothing of it is saved or left.
- **The man who rows away:** in `055zzzl-ralena-memory.js`: `berth()` finds water deep enough beside the strand, `lane()` is his way, `boat(t)` draws the
  boat, oars and lantern from the clock alone, pose `oars16`. Read it as `m.skiff`. If no water is deep enough he walks on along the shore as before.
- **Two shots added:** 'sand' (9.5 to 11.55 s) and 'oars' (26.9 to 29.4 s). The strand is now chosen so that she can see him lying there.
- **Fixed for the whole game on the way:**
  - The night and dawn mist (014, VX84) was measured to the sea floor: the bed's hills showed as pale shapes through black water, and the last of the sea was
    a hard black band. It is measured to the water now and thins into the low sky. Only seen where the finishing pass runs (not on phones, and not when the
    game has turned it off to keep its speed: set `DR.level=0` before you judge a picture).
  - Cloth on anyone lying on a slope rests on the ground you see (032), not on the hidden blocks.
  - A drop meeting gently rising ground no longer counts as hitting a wall, which drew straight red lines (055zzzzzh, 055zzzzzi).
  - Face down on a wound, blood goes into the ground and does not spray (055zzzzzh).
- **Tests:** `tests/avela.cjs` (new; pictures `qa/avela/`), `tests/ralena-memory.cjs` (boat checks added).
- **Tests run on main plus this piece, 24 Dec:** `avela` all 24 checks pass, `ralena-memory` 8 of 8, `lisuna-cinema-play` passes, `story` and `dragon-tree` pass,
  `eagle-eye` passes on the fixed island (`SEED=905357006`). `wounds` passes too (it finished just after the push).
  - `smooth-frame` passes. One of its checks ("phones redraw the sun shadow lazily") reads NaN when four browsers share the machine; it did so on untouched
    main too.
  - `eagle-eye` failed twice on random islands: there was no canoe landing, and First Light left the player in the village with the notebook open
    (most likely `choose()` in 052 found no landing place; not proven). The landing code is not part of this piece. A new player can meet it. **Not fixed.**
- No phone and no real graphics card was tried. The pictures were judged with the finishing pass kept on.
- **Next:** the cliffs' real rock (055zzzzzl), cave mouths, falling leaves, then the light in the sea caves, the way into the time caves, and the approved cuts
  (random visions, the car chase, coins for people).

## The landing: crawl, run, swim or climb, 24 Dec: BUILT
- Branch `claude/quirky-shannon-679xsr`, pushed to `main` when done (Jessie's standing go-ahead of 23 Dec). Jessie: "I definitely
  want it to be where you crawl away but the spawn points of the shore are random so you should also be able to swim, run, and
  climb (let's pretend the clifs are climbable, I mean they are but not intentionally)".
- `055zzzzz` starts on her belly as before; B / C gets her up, the sea takes her swimming, A at a rock face climbs. Seen like that
  it is a chase with a way out. How it plays, the numbers, the research and its gaps: `docs/LANDING-CRAWL.md`, "Four ways off the
  beach".
- New module `055zzzzz4-cliff-climb.js` (CLIFF16), on for this scene only. Turning it on for the whole island is Jessie's call.
- `055zzzb` `travel(..., from)`: a start well off the path home now gets a path to it instead of being put back on the beach.
- `023` takes an optional `o.roll16` (the forearms turned over); `055zzzzw` sets it from a pose's `roll`.
- Two faults in the shared water code, fixed for the player everywhere, not only in this scene:
  - `001` `moveBody` switched from the drawn slope to the blocks under it as soon as the feet were half a metre deep. Wading in
    threw her back about 0.8 m, over and over, and swimming back in stopped dead half a metre off the sand. The player now keeps
    the drawn slope in the water; animals and other people are unchanged.
  - `038` counted a swimmer's head as under water while it was in the same block as the surface, so she used up her breath
    floating with her face out. It now asks the water's own surface. It also asks the drawn slope how deep it is, so feet on a
    steep bank are standing.
- She slides past what only catches her shoulder (`slip()` in `055zzzzz`), and past 26 m the dark hides her from both men. Both
  came out of runs that got stuck on open beach (islands 905357006 and 114137314).
- Found on the way, NOT changed for the open world: `carrySpeed78()` under 1 stops any sprint (001, 043), and `055zzj` multiplies it
  by the body's own speed, so a founder who is a little thin (.97) or fat (.96) can never sprint, although running is meant to
  be how he loses weight. The landing scene works round it for her.
- Gil (`gilWalk`, `pursue`, `open` in `055zzzzz`): he used to step down a ledge on his way to a sound and then stand beside her for
  ever (island 606549722), and in a chase he never moved at all (`turnT` was undefined, so his place became NaN). He now steers round
  things, only goes down what he can step up again, keeps a short trail and walks back along it. `trace()` shows `gil` and `gilTrail`.
- Being noticed fades slowly while she crawls from 12 m off. It used to stand still, so far down a beach the dark never hid her.
- The trees she is making for are always on dry land now: on some islands the point fell in the sea (`geometry()` in `055zzzzz`).
- Tests: `tests/landing-ways.cjs` (run, swim, climb, limits; TRACE=1 prints each step), `tests/landing-crawl.cjs` (B now gets her up),
  `tests/night-eyes.cjs`, `tests/lisuna-night.cjs` (supper to canoe on seed 398148222). All pass on 24 Dec.
- **Fixed, 24 Dec, late:** on some islands the ravine fight (Lisuna's ambush, Mateo and the Pale) was laid along a strip a stride wide on a steep bank. She slid
  off it on her way in and nothing she pressed reached him. `locate()` in `055zzzg` now also wants level ground 1.1 m to each side of the line
  (a finer search if the first finds none; the old rule only as the last resort). Checked with `ISLAND_SEED=847347741 node tests/first-encounter.cjs`.
- **Fixed, 24 Dec, near midnight:** by moonlight Lisuna's brown skin came out grey-pink, or blue in the ravine. The game's night colour step takes a third of the colour out of
  dark things and tints the rest blue. `lsOut()` and `lsSkin()` in `055zzz7a` now give brown skin more of its own colour by night, less by a fire. The Pale (Aulinai) keep theirs.
- **Fixed, 25 Dec, just past midnight: her arms, and the climb.** Jessie on the first pictures of the climb: "The arms looks disgusting". Three causes, all fixed:
  the elbow's hinge sat 4.5 cm in front of the middle of her arm (`origins` 4, 6, 18, 20 in `characters/lisuna/lead.json`, `ELBOW_Z` in `tools/leads/export.py`; nobody else's is off by
  more than 1.1 cm); a forearm that turned over was squeezed to half its width (`055zzz7a`, the vertex shader, for everyone with a new body); and the whole turn was asked of the
  forearm (now the upper arm turns too: `turn` beside `roll` in `HANDMOTION16.table`). In first person the lens sits at her drawn eyes (`EYE` in `055zzzzz4`), so both hands show on the rock.
- Known: drops thrown up swimming are too white at night.

## The Hungry Men: the mechanics, 24 Dec: BUILT. The mission: NOT BUILT

- Branch `claude/epic-ritchie-1iyrqa`. Jessie, 24 Dec: "Also work on that Shepards pole and any gameplay necessary for
  this mission, don't build the mission but just mechanics needed that we don't have yet." So the mission is deliberately
  not built, and the script was written first, as she asked.
- **Design record:** `docs/plans/LISUNA-POISON.md` (her decisions in her words, the three doors, what killing each man
  costs the story, and four open questions for her). **Research:** `docs/SHEPHERDS-POLE.md`.
- **Script package:** `docs/scripts/lisuna/open/the-hungry-men/` — Word script, README, dialogue sheet and ElevenLabs
  sheet, 53 takes to record and 9 optional. It now carries the cave sequence: Oren Clay takes her down, she follows him
  through a system he knows far too well, a pack of feral Pale is the player's first real Pale fight, and his shame
  when she asks how he knows is the whole of what she learns. Two doors off Oren — ask him for cardon and owe him a favour, or go down with him — one per playthrough, and skipping the caves is charged later in untaught Pale combat and a colder Oren. 42 Keilan lines check RIGHT, 2 LOOK, none WRONG. The Castilian is given in real spelling with a sounded-out table under it,
  one paste per line. Mission file: `tools/scripts/missions/the-hungry-men.py`.
- **New modules:** `055zzzzzn-shepherds-pole.js` (POLE16), `055zzzzzo-bone-blade.js` (BONE16),
  `055zzzzzp-dosed-food.js` (DOSE16). One line changed in `055zzzd-the-bite.js` so a course taken by eating shows the
  same fever as one taken from a bite.
- **Tests:** `node tests/pole-and-flesh.cjs` — 17 checks, passing. `tests/pale-bite.cjs` and `tests/eaten-alive.cjs`
  still pass. `python3 build.py` and `node --check game/hollow-hearth.js` clean.
- **Known not done, do this next:**
  1. **The controller run.** Nothing here has been played on the virtual Xbox pad and there are no screenshots in `qa/`.
     The pole especially: `look()`'s ground walk is tuned against a stubbed terrain, not against the real island, so the
     crossing and descent limits will want moving once a person has jumped a real barranco with it.
  0. **The saves of all four modules were broken and the controller run found it (24 Dec).** POLE16, DOSE16, KIT16 and
     SAFE16 all kept their record on `story.<name>`. **There is no `story` global in this codebase** - every `story` is
     a function-local (`const story = W.story || copy(shore()?.lisuna) || {}` in `055zzzzo`, `const story = () =>
     HH.lisunaDays?.live?.()?.story` in `055zzzzc`), so each write threw a ReferenceError that the modules' own
     `try/catch` swallowed, and every read came back empty. Nothing looked wrong: no page error, no module error, and
     every stub test passed, because the stubs supplied a `story` object the game does not have. It only showed when the
     game was played - the pole's spot never stuck, so the Pick up prompt never appeared. Each module now keeps its
     record in its own closure and carries it in the save through the `extSave`/`extLoad` hooks it already had.
     DOSE16's intel read now comes off the shore record, `HH.shore18.state().lisuna.prep16.intel`, where `055zzzzo`
     really keeps it. **If you add a module here, do not reach for `story`.**
  2. **The pole and the knife are now in her hands** (KIT16, `055zzzzzq-lisuna-kit.js`, 24 Dec): given once whenever the
     player is Lisuna, on the hotbar, used like any other weapon. **Not yet confirmed in a running game** — KIT16 asks
     whose part is being played with `HH.whoWakes16.awake` and `HH.shore18.state().lisuna.leg`, copying 055zzzzx's own
     test, and that pairing has only been exercised against stubs. The first build of it used
     `HH.lisunaDays.live()`, which is wrong twice over and is worth knowing about if something similar is written
     again: it is not set until a scripted leg of her days has run, and it is never set back to null, so she would
     start empty-handed and Mateo would later be handed her knife. If the pad run shows the kit not arriving, this
     predicate is the first place to look. `DOSE16.mark`/`taste`/`whoTakes` are still waiting for
     the mission, which is the only part deliberately unbuilt.
  3. The pole has no third-person animation of its own: it draws in first person and carries on the back, and a thrust
     uses the sword class's existing motion.
  4. The open questions at the end of `docs/plans/LISUNA-POISON.md` are for Jessie, not for the next agent. The first
     one is answered: 24 Dec, "Yes the intel she picks up" — the intel she gathers decides whether the man she aimed at
     is the one who swallows it, one piece per door, built into `DOSE16.whoTakes`.
- **Brief leading pages:** `tools/briefs/update-2026-12-24-hungry-men.json`, applied to the Bible, the Gameplay and
  Controller brief, the Language brief, the Reference Art brief and the Development Notes.

## Wounds, blood and the dead, 24 Dec: BUILT
- Jessie, 24 Dec: wounds "should be reflective of how they died, it should show where they got hit and how, like in red dead 2"; "I want
  the blood stains to stay in the environment as realistically as they would in real life"; "I want the blood to accurately stain everyone's
  clothing like blood would, using said physics, and gravity". Research, sources and what is a guess: `docs/WOUNDS.md`.
- **Modules** (all on the shared hooks, rows in `source/main/INDEX.md`): `055zzzzzb-bodies` (the dead), `055zzzzze-wounds` (every wound as a
  mark), `055zzzzzf-wound-motion` (hand on the wound, the limp, how they go down), `055zzzzzg-blood-maps` (blood on each person),
  `055zzzzzh-bleeding` (vessels, heartbeat, drops, ground, touch, feeding), `055zzzzzi-blood-on-things` (trunks, boulders, banks, walls).
  Small edits in 010 (`BODYGL16` strings for the body shader), 055zzf, 055zzzzb and 055zl.
- **Add a wound:** `HH.wounds16.add(person, zone, [fx, fz], kind, how bad 0..1, {h, right, a})`. Everything else follows from it.
  A wound's angle has its front at plus or minus pi; the blood maps have the front at 0: `HH.blood16.front(w.th)` turns one into the other.
- **Watch out:** during Lisuna's own scenes the main tick does not run, so blood is stepped from `render:before` there. A villager's body is
  built a few at a time, so a wound on somebody not drawn yet shows a moment later.
- **For the agent on characters and hands:** nothing about faces, clothes or first-person hands was restyled. The hand shader (055t) only
  gained a blood layer, put in from 055zzzzzg by its text; if that shader is rewritten, keep the line that starts `vec3 V=normalize(-vP)`.
- **Not tried:** a real phone. **No source found** for blood on basalt, black sand or laurel bark: those times are guesses, marked [G].
- **Tests**, island 905357006, software renderer, on the build that has `main` 7c066b9 in it unless said otherwise:
  - All pass: `wounds` (20 checks), `houses-check`, `village-homes`, `bowl-and-knot`, `lisuna-hurt`, `lisuna-cinema-play`, `eaten-alive`,
    `water-party`, `vale-footing`, `pole-and-flesh`, `story`, `eagle-eye`,
    `smooth-frame`, `dragon-tree`, `body-controls`, `pale-performance`, `lisuna-days`.
  - `lisuna-night` stopped at "Dara has to know": that choice is now said out loud before the answer (voice wave of 24 Dec) and the test did not
    wait for her. The test waits now, and the run goes on
    past that line. **Not yet seen through to its end** on this build: run it alone, it takes over 14 minutes here.
  - Fail in the same way on `main` without this work: `the-dead` (a body on the summer coast ends as leather, the test wants bones), `pale-voice`
    and `supper-voices` (timing in the software renderer).
  - `controller-carry-bath-clothing` stops before it starts: it waits for the words "First Light" on the title screen, which now offers The
    Story. Not a fault in the game; the test wants bringing up to date.
- **For the agent on clothes:** the captive's pale shirt pokes through the brown bodice in ragged patches (`qa/wounds/3-eaten-alive.png`). It was
  there before the blood, and is left alone.

## Three missions speak: the lamp and Ralena, Asha and the cord, the cliff watch, 23 Dec: BUILT
- Branch `gameplay/first-light-landing`. Jessie sent the takes and said: "As soon as you wire those in, just push that to main".
- 30 takes under `game/audio/voice/` (gil, ivo, lisuna, asha, ralena-ptsd). Tables with lengths are in each folder's CREDITS.md / README.md.
- `055zzzzy` has "spoken pages": rows in `TAKES` and `PAGES`. A page is its takes in order with the silences between them;
  each paragraph fades up as its voice starts; `ASK` choices are said out loud before the answer; thoughts and the remembered
  line move no mouth; the page follows the audio clock, so a dropped frame can't put them apart. Muted play keeps the old timings.
- `055zzzb`: every speaker's mouth follows the take (`says16`; Ralena's never moved in this scene before); Lisuna catches
  Ivo's hand (`catch16`/`handUp16`); the first oar pushes in on her, then cuts to the shore on Gil's "¿Don Álvaro?" and Mateo turns.
- Fixed on the way: the pause menu's Skip checkpoint stood her on the same spot as Asha or Ivo.
- Tests: `tests/spoken-pages.cjs` (ROUTE=0..4), `tests/cliff-watch.cjs` (WARNING, CORD, MUTE), `supper-voices.cjs`, `lisuna-night.cjs`:
  all pass on
  island 905357006, 24 Dec. A 95 ms tap could fall between two slow frames in `lisuna-night.cjs`; the test now presses again.
  Pictures in `qa/spoken-pages/` and `qa/cliff-watch/`.
- To voice another mission: put the files in place, add rows to `TAKES` and `PAGES`, call `pages.warm('name')` on the way there,
  mark the lines `recorded` in `tools/scripts/missions/` and run `tools/scripts/voice_script.py`.
- The night's fireflies showed as flat squares close to the lens; they are out of sight while a held picture is on screen.
- Castilian sounded out (Jessie, 23 Dec: "For the Castilian lines, can you also sound them out phonetically?"):
  `tools/scripts/castilian_sound.py`. `voice_script.py` adds it to a mission's sheet and Word file; scripts without a sheet
  have a `castilian-sounds.md` (`--sheets` remakes them). Modern Castile, not checked by a Spanish speaker yet.
- Then, the same evening: Follow the Bare Prints (Oren's 10) and The Ferry Knot (Dara 5, Lisuna 2). A line over the wall lasts
  as long as its voice; text after a voice waits for it. `tests/bowl-and-knot.cjs` (ROUTE=0..3, MUTE): all pass, 24 Dec. Pictures in
  `qa/bowl-and-knot/`.
- Framing (`055zzzb`): at home the two kneel in the middle of the door path with the lens out along it (`homeSide()`; the third
  morning uses it too), neighbours close by are left out; Lisuna steps up level with Asha on the slope.
- PAUSED at Jessie's word (24 Dec, "then you could stop for now"): village hunger, Lisuna's hands, swimming out of the water,
  Two Steps Out's later days. That work is unfinished and partly untested, and is NOT in `main` or the shared branch. It is kept on
  the branch `claude/two-steps-out-wip`; its voice files are older than these, so take this branch's versions when merging.
- 24 Dec: Oswin's two lines and Lisuna's "Dara has to know. He's her brother." are in (`oswin_bowl_01/02`, `lisuna_bowl_01`), so
  every spoken line of Follow the Bare Prints plays. Routes 0 to 3 and muted pass on island 905357006.
- New Keilan word, Jessie 24 Dec ("Make a word for bitch yes"): **nesara**. It is what Lisuna already mutters
  (`lisuna_mutter_bitch_01`, "Tah neh-shah-rah"), spelled with Keilan's sounds. In `tools/keilan/additions.json`, the game's dictionary
  (`055zzzzy` WORDS) and her line in Where Have You Been ("Ne te nesara ma silontha"), which is not recorded yet.
- Next: The Long Way.

## A script and a voice sheet for every mission, 23 Dec: WRITTEN, VOICES COMING IN
- Branch `gameplay/first-light-landing`. Jessie: "Just format what's already made into the scripts like how we have it", with
  the ElevenLabs lines in Keilan, then "get the scripts formatted for the other missions ... separate it so that I can do
  the voiceovers on separate occasions."
- `docs/scripts/README.md` lists them. Each mission is a file in `tools/scripts/missions/`; `tools/scripts/voice_script.py NAME`
  writes its Word script, `elevenlabs.md`, `dialogue.md` and `README.md`. `tools/scripts/say.py` spells Keilan out by sound and
  matches all 56 recorded supper lines.
- Rules: the English is the game's own, word for word. Nothing is invented; the Keilan and the acting notes are new. Every
  line goes through `tools/keilan/check.cjs --sentences`. No new Keilan words without Jessie.
- `tools/keilan/grammar.cjs` learned plain synonyms (girl, strand, boat, sail, whoever, stop, move), so good lines pass.
- No game code changed. Voices are not hooked up; each README says how.
- Every mission in the Story list (055zzzzx) now has one, fourteen in this batch. Sent to Jessie to record.
- `voice_script.py` stops on a line whose English isn't in `source/main` (`joined` marks one the game assembles) and on a
  line never placed in the script. Checked: both Keilan tests pass; every Word file converted to PDF with no lost text.
- Open for Jessie: which name Asha calls Oswin in Get to Asha; Oren's "Osi" is also the word for "but"; voices for Oren,
  Oswin, Amara, Elin, Gil and Battista. (24 Dec: Oren, Oswin and Gil have voices now.)
- Next: when takes arrive, put them in `game/audio/voice/<name>/` under the file names in the sheets and hook them up as each
  README says. The Third Morning must first be split into one page per speech. Mateo's side has only four scripts.

## Her eyes at night: a cinematic first person, 23 Dec (task #68): BUILT
- Branch `gameplay/first-light-landing`. Jessie, 23 Dec: "Is there any way to make it feel cinematic in first person?",
  then "Yes. All of it." to: breath and a crawl bob, a narrow view with a soft edge, short head turns toward something in
  the woods, no cuts. Then "research, build, and play at the same time, testing with controller".
- Read `docs/NIGHT-EYES.md` (research with [S]/[G], what each part does, the gaps).
- Files:
  - `source/main/055zzzzz3-night-eyes.js` (NIGHTEYES16, new): breath, strokes, held breath and pulse, the breath out,
    glances, the narrowing and the twigs in the woods.
  - `055zzzzz-landing-crawl.js`: glances on the call, the lantern's light, the keel and the chains; the breath let go
    on release; the trees and caught scenes glide from her last view (`glide` in its trace).
  - `055zzzzz2-crawl-rig.js`: a hip roll along a bank was tried and is OFF (`HROLL = 0`): on the steep bank of island
    114137314 it lifted the other leg 0.56 m off the sand. The knee there still sinks 0.30 m into the bank, and
    `tests/landing-crawl.cjs` fails its knee check on that island (it passes on 905357006). Next step for whoever
    picks it up: check `solve`/`turn` in `leg()` against a rolled root, then turn HROLL back on.
  - `tests/night-eyes.cjs` (new), `qa/night-eyes/`.
- Decisions:
  - The player never loses the pad (Half-Life 2's rule). A glance is at most about 30° and gives way to the right stick.
  - Reduce Motion turns off the motion, the glances and the narrowing.
  - The night's halts (the lamp, Asha, Ivo) keep their two-shots.
- Tests: `tests/night-eyes.cjs` PASSES on island 905357006 (23 Dec), on the virtual pad with Reduce Motion off:
  - the crawl: 5 strokes, the view's breath 5.3 mm at 0.35 Hz;
  - called: her eyes 0.6 rad toward the voice while `P.yaw` stayed put, breath held (0.15 mm), a pulse, the breath out;
  - caught and the trees: `glide.gap` 0 (no cut), from a view 1.5 s old on this slow machine;
  - the walk home: a twig pulled her eyes 0.5 rad, and the right stick took them back;
  - Reduce Motion: no glance; no page errors.
  The shots are in `qa/night-eyes/`.
- `main` fast-forwarded to `ce7e3d0` on Jessie's word (23 Dec: "Push any committed side branch to main. If it's
  finished"); "Publish game" run 51392975047 passed. `tests/story.cjs` passed on that build first. Other sessions'
  branches were left out, as their own handoffs mark them in progress or not finished: `claude/kind-turing-ar6khu`
  (movement), `claude/quirky-shannon-679xsr` (the leads' look), `claude/intelligent-planck-7e918e` (real surfaces).
- Next: the other regressions (eagle-eye, smooth-frame, dragon-tree, lisuna-night, night-score, story-replay), then
  the hip roll (above).

## The night's score and the crawl from the landing, 23 Dec (tasks #63, #64, #65): BUILT
- Branch `gameplay/first-light-landing`. Jessie, 22-23 Dec: the sneak away from the landing was confusing; "be on the
  ground, like, crawling away, like, scared as hell, like she's heard the stories", scared "but also a little bit mad";
  music for the woods, the boat, the crawl and the run, "scary as hell", built on the Keilan tune, with themes for Lisuna
  and Aulinai; Ralena's flashback scored to the scene.
- **The score** (pushed in e353fc5): `055zzzzz1-night-score.js` (MUSICPOOL16, NIGHT16), cues rendered by
  `tools/music/render-night.py` into `game/audio/music/night/`. Design, research and gaps: `docs/NIGHT-SCORE.md`. Test
  `tests/night-score.cjs` (PART=woods, PART=memory): PASS, no page errors.
- **The crawl** (this section's new work): `055zzzzz-landing-crawl.js` (HH.landingCrawl16) replaces the three timed
  covers (`cross()` in 055zzz6 stays as the fallback when there is no beach site or the trees are under 6 m away).
  How it plays, research ([S] FM 21-75 low crawl, freezing studies, horn lanterns, the cranequin, the slave raids),
  games studied, save, tuning and gaps: `docs/LANDING-CRAWL.md`.
  - Small hooks: `055zzz6` `crawl(resume)` and the 'crawl16' resume; `055zzzb` `travel(..., from)` (the walk home starts
    where she reached the trees), `travelTo` `noJump`, and `HH.islandNight.leg` / `skipLeg()` from outside the act;
    `055zzzzx` lists "Crawl to the trees" in The Second Knock and allows its skip.
  - Sounds: Jessie's ten crawl takes (`game/audio/voice/lisuna/lisuna_crawl_*.mp3`, credits in that folder) and nine
    CC0 Freesound recordings cut to `game/audio/sfx/night/` (credits there).
  - Save: leg `crawl16`, `story.crawl16` (both optional; old saves never have them).
- First person: the probe that found why her hands didn't show (camera ahead of her eyes, arms spread, body on the bare
  ground under a camera on a rock, a lens that went inside a log) is written up in `docs/LANDING-CRAWL.md`, "Her body in
  first person". `055zzzb` gained `pinBack16` (the lens back over P) for it, and the crawl now places her body from
  the lens (`seat()` in 055zzzzz: the actor 0.49 m behind and 0.32 m under it, measured on the rig), so the camera and
  the body can't part on a slope or a rock. She reaches the trees at the path's end, or within 3 m of it once 80% of
  the path is behind her (the goal can sit up a bank she can't crawl up).
- Tests: `tests/landing-crawl.cjs` (new; prints the island seed, `ISLAND_SEED` replays one): PASS on islands 905357006 and 114137314 (a steep bank where the path climbs 8 m), both hands on screen, no page errors.
  `tests/lisuna-night.cjs` now goes through the crawl (A to get down, then the leg is skipped) where it used to time the
  three covers: NOT RE-RUN YET after the crawl went in (next step).
- Known issues and next steps:
  - The route to the trees is the ravine path back up; where it climbs over something, the HUD's "Path blocked · Y / E
    to step around" (055zzzb) gets her past, as on the walks. The test bot does the same.
  - Aulinai's movements ("level up the pale friend's movements"): waiting on Jessie's answer about wordless sounds.
  - Not tried on a real iPhone.
  - The crawl rig (Jessie, 23 Dec, "doable", task #67): `055zzzzz2-crawl-rig.js` (CRAWLRIG16), written up in
    `docs/LANDING-CRAWL.md`. `tests/landing-crawl.cjs` PASSES on island 905357006 (23 Dec): the hands take turns
    landing (wrists 0.01-0.03 m over the sand), hips 0.13 m, knees 0.06-0.08 m, her body within 0.08 rad of her view,
    both palms come into view in first person (held mid-reach, and 10 and 4 of about 50 frames while crawling), no page
    errors. Island 114137314 (the steep bank) NOT re-run yet with the rig.
    Found and fixed on the way: since the first crawl, `C117_POSE.crawl16` threw at its first leg line (a standing body
    has `A.legs` null; 031 runs poses in a silent catch), so the knees, the body's tilt and the rig's pitch never reached
    the body. The pose now brings its own leg angles. Other poses that start with `if(!A.legs) return` (055zzk fire,
    055zzm cook-at-fire, 055zzn into-the-fire, 055zzzzm eaten-alive) skip a standing body the same way: worth a look by
    their owners.
    Her eyes now sit at most 0.21 m over the sand (055zzzzz `lower()`, was 0.27), so the planted hands land in the lower
    view; the swing lifts early and lands late, so a reach shows before the hand lands.
  - Briefs: `tools/briefs/update-2026-12-23i.json` applied 23 Dec (the night's score, the crawl and its rig).

## The village realism pass, 23 Dec: PLANTS, SAND, LISUNA'S HURTS, HOUSES AND VILLAGE LIGHT BUILT; CLIFFS, CAVES, SKY AND SHOTS TO COME
- Work branch `claude/intelligent-planck-7e918e`; finished pieces also go to `gameplay/first-light-landing` and `main`
  (Jessie, 23 Dec: "as soon as you finish anything, just push it to main"). Jessie approved the whole plan in
  `docs/VILLAGE-REALISM.md` ("Ok do all of that").
- **Built:**
  - Every plant in the plant brief, with roots, seasons, wind and shadows: `docs/PLANTS.md`, "How the plants are drawn now".
    Modules 055zzzzz3-leaf-atlas, 055zzzzz4-living-plants, 055zzzzz5-leaf-light; small edits in 012 and 036.
  - Black sand on every beach, darker shallows, drier grass, dark paths: 038, 055zzzzz-real-surfaces, 055zzzzz2-living-sea.
  - Lisuna cries out when plants, rocks and falls hurt her: 055zzzzz6-lisuna-hurt, `tests/lisuna-hurt.cjs`.
  - Faults fixed: trees stood about a metre too low; the shadow map (slot 6) was overwritten by window and face textures; a
    plant vanished when Lisuna's own eyes were inside it.
  - The houses, 24 Dec: broken dry stone, jambs and lintels, turf roofs about 5.5 m high, banks that meet the ground:
    `055zzzzz7-homes`. The settlers' barrel, torch, crate, flag and well are out of the common in Lisuna's days and come back when her act
    ends: `055zzzzz8-the-common`. Houses cast shadows, walls stop firelight, dusk is no longer purple: `055zzzzz9-village-light`.
    Test `tests/village-homes.cjs`, pictures `qa/homes/`, brief pages `tools/briefs/update-2026-12-24b.json`.
- **The caves and the Pale:** the approved rule is in `docs/THE-CALLING.md`. Nothing in the cave code has changed yet.
- **Known faults:** low sun glares and turns the black sand reddish; the river cave has floating stones and stretched rock; `054k` still copies the old grass colours; a
  cut timber (055zo) blocks along a different line than it is drawn on.
- **Not tried:** a real phone, and speed against the old build.
- **Next, in order:** cliffs and cave mouths (started 24 Dec), sea caves and the time cave animations,
  sea and sky at low sun, mission shots. Hands and mocap belong to another agent, and
  so do the voice-over lines.
- **Tests, 24 Dec 2026, island 905357006.** Long runs, on the build just before the last small touches (finer fireflies, grass
  strokes, roof turf, the petting fix) and before the voiced missions were merged in: `story`, `smooth-frame`, `eagle-eye`,
  `dragon-tree` pass with no page errors.
  - On the final plant build before the merge: `lisuna-hurt`, `lisuna-body`, `lisuna-reactions`, `lisuna-cinema`, `lisuna-shore`,
    `landing-crawl`, `worn-paths`, `plant-voice`, `plant-life`, `lens-plants`, `fallen-rest`, `coast-hazards`, `keilan-check`,
    `keilan-sentences` pass. `lisuna-audio` passes with `CHROME=/opt/pw-browsers/chromium` (it looks for /usr/bin/chromium).
  - On the build with the better palm and everything on `main` up to c2dcefa: `story`, `smooth-frame`, `plant-life`, `dragon-tree`,
    `night-score`, `bowl-and-knot`, `alvaro-life-voice`, `night-eyes`, `lisuna-days` pass, no page errors. `eagle-eye` ran out of its ten
    minutes on a busy machine; with the houses and wounds on top it passes in 290 s.
  - Not passing, and not passing on `main` c2dcefa without this work either (same machine, same hour): `pale-voice` (the thorn, the bad wound, its
    subtitle, the two rings, the meeting) and `supper-voices` (a take starts later than the test allows; its author has it passing, see the 23 Dec section).
  - **The palm** (24 Dec): rooted base, uneven girth, worn leaf scars, fuller crown, an old skirt of dead fronds.
  - **Speed** (software renderer, so only for comparing): the island now draws about 1.7 million triangles in a view where it drew 3.0 to
    3.3 million. The old and new builds were not timed under the same load; a real phone has not been tried.
- **Fixed while testing:** a stray could never be petted outside the town, because "Look for tracks" was always on offer there and
  Pet only showed when nothing else was (`027`).
- **Brief pages:** `tools/briefs/update-2026-12-24-plants.json`, applied 24 Dec. Pictures in `qa/plants/`.

## The supper voices and Ralena's hearth hum, 23 Dec (task #60): BUILT
- Branch `gameplay/first-light-landing`. Jessie, 23 Dec: "read the README in docs/scripts/lisuna/day-01/a-place-at-supper
  and hook up the voices." All 57 takes play at A Place at Supper and after the table.
- New module `055zzzzy-supper-voices.js` (HH.supperVoice16). The README's twelve points, how each was done, research and
  gaps: `docs/SUPPER-VOICES.md`. Small hooks (each commented with 055zzzzy):
  - `055zzzk-birthday.js`: `say()` holds the caption for the take; `step()` calls `tick(time)` and `hold(dt)` (the
    breath after the memory); a scripted line now waits for the one before it (`who===-1`, except the question, so the
    clock pinned at 215 can't deadlock); `stage()` sets each guest's jaw from `jaw(i)`; `close()`/`finishMeal()` stop;
    `trace()` adds `until` and `voice`.
  - `055zzz6-lisuna-night.js`: `scene()` calls `scene(text)` (a quoted line plays with its page); choices with a quoted
    answer are wrapped to call `pick(label)` (pad, tap or key); `exit()` stops.
  - Lisuna's cues move 14 to 16 s and 62 to 62.5 s by editing `HH.birthday16.script` at load.
  - The 16 supper Keilan words go into `KEILAN72.lexicon` and `LEX72` at load (tier 2).
- Ralena's hearth hum (055zzzzv): Jessie's two new takes of her at 50, `game/audio/voice/ralena-ptsd/14-ralena-hearth-hum.mp3`
  (7.3 s) and `-b.mp3` (12.4 s), play one after the other in place of `08-ralena-hum` x3 (the fallback). `B.takes` in the
  trace says how many played. `docs/BITE-NIGHT.md`, the folder README and `docs/VOICE-LINES-WANTED.md` §5 updated.
- Tests: `tests/supper-voices.cjs` (new, PART=voices in lisuna-cinema-play.cjs, `ISLAND_SEED=905357006`): PASS, no page
  errors. Ivo heard in his take with his mouth moving (jaw 0.3-0.4); captions held for the take; Lisuna waits for Ivo's
  take (16 s cue); pressing A over Dara fades her and Ralena answers (jaw 0.8-1.2); a hidden tab stops the voice and it
  resumes mid-take; nothing plays in the memory; back at the table the clock holds 2.8 s for the breath, then "Enough,
  Lisuna."; "He left us."; "Ena, inu." on Y; after the table Ralena 09, Lisuna 15, Ralena 10, Lisuna 17; the 16 words
  are in LEX72; at most 12 buffers. Shots `qa/lisuna-cinema/voices-*.png` viewed. `tests/supper-controller.cjs` (node,
  no voices): PASS. In the harness a frame can take 2-3 s (it paints on request), so the test allows for that.
- Not done: Ralena 09/10 after the table drive no mouth (those pages do not show her face up close); Lisuna 17/18 play as
  the chase starts rather than before it.

## Story replay and the mission pause, 23 Dec (tasks #58 and #59): BUILT
- Branch `gameplay/first-light-landing`. Jessie, 23 Dec: Settings → Story lists the chapters and missions so any can be
  replayed "for fun (it won't give them new stats…) but also to test the missions easier"; and in a mission the pause
  menu offers "restart checkpoint or skip checkpoint if you've failed multiple times… only during missions".
- New module `055zzzzx-story-replay.js` (HH.story16). Design, research (RDR2 Progress → Story, GTA V Replay Mission and
  its skip after three fails, GTA 6 restart checkpoint), gaps: `docs/STORY-REPLAY.md`.
  - Settings has a Story button everywhere Settings opens (title, founder's pause, Lisuna's pause): 9 chapters, 18
    missions of Lisuna's act in story order (the crawl, Crawl to the trees, is the 18th), named by the act's own goal
    text.
  - LOCKED UNTIL PLAYED (task #61; Jessie, 23 Dec: "Locked until you've played"): a mission opens once her own story
    reaches it (the supper at the act's start, the rest at their checkpoints through `HH.shore18.nightSave`). A replay
    opens nothing. A locked mission is a dim dashed button reading "Locked" with no name (no spoilers), and the pad
    skips it. Stories from before the lock are read once from slots 1-6 (in her act: up to its leg; act over: all).
    Kept in `localStorage` `hh_story16_played`; `HH.story16.played(id)` / `mark(id)`. The `.btn` fade-in animation
    overrides inline opacity, so the dimming is by colour and border. Tests: `tests/story-replay.cjs` PASS (4 open, 14
    locked, a replay opens nothing); `tests/lisuna-night.cjs` asserts each leg it reaches is open (not yet run).
  - ALL STORY MISSIONS (task #62, in progress; Jessie: "yes all story missions"): the first encounter's walks after the
    fight are listed (Find somewhere safe; a new chapter The Third Night: Return to Ralena, Leave the village unseen),
    10 chapters and 21 missions; `tests/story-replay-more.cjs` PASS (flight, homeward, escape). Next: Mateo's chapter
    (lookout and cargo can be staged from a finished act's result through `HH.firstNight.stage`; later stages need the
    world built), then Two Steps Out and her later days (`HH.whoWakes16`, `HH.twoSteps16`).
  - A replay runs in hidden slot 7 (SLOTS stays 6) on a new island, staged with `HH.firstNight.stage` the way the tests
    stage legs. `firstEmpty` answers 7 only while a replay starts (startCampaign70, and 005's startGame gate after
    009's resize reload). `hh_last` is put back after every slot-7 write; the player's slots and save points are never
    written. Leave wipes every slot-7 key (save, `_auto`, `_pt*`, shots, meta, points, autos, `hh_story16[7]`).
  - Her act had no pause (Start and Escape did nothing). Now Start, Escape, or a round button on coarse pointers opens
    `#pause16` inside `#secondKnock`: Resume, Restart checkpoint (mission only), Skip checkpoint (after 3 tries at the
    same checkpoint; a try is a "Mission failed" scene or a Restart; only on the walks in `SKIP`), Settings, Save and go
    to title (replay: Leave the replay). Frozen while open: the act's poll is not called (`lisunaOpening.poll` is now an
    accessor), `AC` is held suspended (sound players call `audioInit()` from timers, so the menu tick re-suspends), and
    the `<audio>` elements her act started (the 055zzz6 score, islandMix16 beds) are paused until Resume
    (`HTMLMediaElement.prototype.play` is wrapped to track them, only during her act).
  - Restart: `slotKey(n)+'_cp16'` is copied at act start and at each new checkpoint leg; Restart writes it back and
    reloads through `hh_auto`. Skip: 055zzzb's new `skipLeg()` ends the walk the way an unseen arrival does, so the
    leg's own arrival scene and choices still play.
  - A replay ends at the next checkpoint outside the mission (escort includes longway) or at the act's end: Mission
    complete, Play it again (back to `slotKey(7)+'_start16'`) or Leave the replay.
  - Later days (whoWakes16) get the pause without the two mission buttons.
- Not in it yet (said plainly to Jessie, not built): Mateo / First Light, Two Steps Out, later16, flight / homeward /
  escape legs are not listed and get no Restart/Skip.
- Open question for Jessie: should missions a player hasn't reached be locked? For now they are open to everyone (for
  testing), always in the hidden slot.
- Test: `node tests/story-replay.cjs` PASS, no page errors: title → Settings → Story on the pad (9 chapters, 17
  missions), Reach the homecoming light in slot 7 with the player's save, `hh_last` and world entry unchanged, Start
  pauses (no Skip yet, she does not move, audio suspended), Settings and Story inside her act (Replaying now) and back,
  Restart (tries 1), Skip after 3 → the Kaisola lamp scene, "Pinch out the wick" → Mission complete, Leave → title, no
  slot-7 keys left. Shots: `qa/story-replay/*.png`.
- Briefs: `tools/briefs/update-2026-12-23f.json` applied to all 8 (README line (6)). The other session's
  `update-2026-12-23e.json` (Two Steps Out and the hands) is committed but not applied; running it later puts its
  page in front of this one (lead_page.py only checks the first page, so do not run 23f again).
- Regressions: `node tests/first-encounter.cjs` PASS (ambush through refuge, founder restored); `SEED=905357006 node
  tests/story.cjs` ALL PASS, no page errors. Without SEED, story.cjs makes a random island: one run had no reachable
  coastal landing, so 052 fell back to the village start and every landing check failed (not this change; run it with
  SEED). `ISLAND_SEED=905357006 node tests/supper-skip.cjs` PASS (the Y hold through the supper and the memory, no
  page errors). `node tests/dev-tools.cjs`: all 26 checks up to the two-day wait PASS (Settings and its Developer tools
  switch on the pad, the hub, the panel, go-to, the map, the wait to 13:00); stopped during the two-day wait, which
  takes about 30 minutes under SwiftShader and does not touch this change. Not run this time: eagle-eye, smooth-frame,
  dragon-tree.
- Fixed while testing: the resize reload put the replay in the first empty slot (slot 2) instead of 7; the audio woke
  under the pause, and the score (a plain audio element) played on under it; the pad had no focus in Settings inside the act (it now starts on Story; Done, the main button, is at
  the foot of the panel).

## Keilan checker reads whole sentences, 22 Dec: BUILT
- Jessie: "Update the checker to know if a sentence is right as well." `tools/keilan/grammar.cjs`, used by `check.cjs`. Give it the
  English too: `node tools/keilan/check.cjs "Keilan. | English."` Answers RIGHT, LOOK, WRONG or CAN'T TELL. Rules, sources and limits:
  `docs/KEILAN-CHECKER.md`.
- `extract.py` was broken and is fixed; the word list grew by 87 roots the briefs and the game already had, each with a kind.
- Tests: `node tests/keilan-sentences.cjs` (136 canon sentences, 23 broken on purpose) and `node tests/keilan-check.cjs` pass. No game
  code changed, so no game tests were run.
- The three supper lines it found (`lisuna_supper_04`, `ralena_supper_08`, `ralena_supper_09`) were recorded again by Jessie the same day and are
  replaced in the repo. All 57 supper lines pass. The word ensukeske (stupid) is approved, for The Sisters.

## The birthday supper's voices, 22 Dec: ALL RECORDED, NOT WIRED, READY FOR AN AGENT
- Start here: `docs/scripts/lisuna/day-01/a-place-at-supper/README.md`. It has the script, a sheet matching all 57 takes to
  their lines, and what to watch for when hooking them up. Jessie asked for this to be left to another agent.
- Takes: Lisuna 20, Ralena 13, Asha 10, Ivo 7, Dara 7, in their folders under `game/audio/voice/`, as supplied.
- No code changed, so no game tests were run. Checked: every file matches what Jessie sent, every link resolves, lengths and
  loudness measured. Nobody has listened to them in the scene yet.
- Next: wire `say()` in 055zzzk and the first scenes of 055zzz6, then run the supper tests named in the README.
- The 16 new Keilan words are approved by Jessie and in `tools/keilan` (`node tests/keilan-check.cjs` passes). Not yet in the
  game's own `KEILAN72` list.
- Waiting on Jessie: five takes flagged for a listen.

## The hands, 23 Dec: BUILT, regression run still to do
- Branches `claude/gallant-lovelace-8ewby0` and `gameplay/first-light-landing`. Everything about them: `docs/HANDS.md`.
- Jessie: use my hands on Lisuna's body; use my mocap and make up new motion too; improve how they move and how they look; a more
  masculine version for Mateo or a male heir.
- One sculpted hand in two versions (`tools/hands/bake-hand.py` -> `055uz`), worn by Lisuna (`055zzz7`) and Mateo (`055zt`) through
  `055va` HANDSKIN, by every native body (`055v`), and in first person (`055t`). What the hands do in each story pose: `055zzzzw`.
- Also fixed: Jessie's captured finger spread was read backwards; villagers' wrists sat 3 cm too low; seven poses in
  055zzzzq/055zzzzt shared names with older ones and replaced them (renamed); Tavi's face filled the screen while she was carried.
- Looked at so far: still pictures and short strips in the character lab, first-person sword, axe, bow, fists and reach, the carry.
- Not done: the regression run (`lisuna-body`, `lisuna-life`, `encounter-motion`, `fire-hands`, `pale-performance`, the Mateo
  tests), frame rate on a phone, Lisuna's held things checked one by one after her wrist joint moved, a hand test of its own.
- Known: Lisuna's skirt opens like a tube when she sits or kneels, seen from the front (older fault, not from this work).

## Two Steps Out and the days after it, 23 Dec: BUILT
- Branches `claude/gallant-lovelace-8ewby0` and `gameplay/first-light-landing`. Jessie approved the script on 22 Dec.
- Full handoff: `docs/plans/TWO-STEPS-OUT-BUILD.md` (what each choice leads to, tests, what is waiting for Jessie).
- Modules: `055zzzzo-who-wakes.js` (X for Mateo, B for Lisuna at night), `055zzzzq-two-steps-out.js` (the night Hesa dies),
  `055zzzzt-the-days-after.js` (everything that follows). One optional record: `CAMP70.twoSteps16`.
- For every mission: anyone who dies and isn't picked up is left to rot (ROT16 `mission16`, 055zzf).
- Fixed for the whole game: bodies lost their decay on every reload; the sea was painted in coloured bands near caves and
  people; wading up a bank out of the water needed a jump. The waterline is smooth and rip currents look like rip currents
  (055j, 038, 055zg); the lantern no longer comes almost twice as fast; Soren waits where someone can sit down beside him.
- Test: `tests/two-steps-out.cjs`, on the pad. `PART=night|left|again|tavi`, one at a time.

## The second night: the bite dream and Ralena's hum, 23 Dec (task #53, "Days 5"): BUILT
- Branch `gameplay/first-light-landing`. Jessie approved it 22 Dec (item 7): "Night: a broken-sleep dream after the
  bite, and Ralena humming at the hearth."
- New module `055zzzzv-bite-night.js` (HH.biteNight16). Design, research, gaps: `docs/BITE-NIGHT.md`.
  - The night after Oswin bites (`story.asha` `lisuna` or `asha`), her sleep breaks: the bite comes back in KILLMEM16's
    dream look (now shared as `HH.killMemory16.look`): the gap in the fold's wall at dusk, the jar, his head turning to
    her (`face16`), then the worst second three times, longer each time. Her eyes; over her right shoulder for the
    bite; from outside at bands 2-3. Her scream from the bite is the one sound past the muffle.
  - Awake at home (02:00), at the family's hearth from the birthday supper (`HH.birthday16.clearing`, the supper's
    fire spot): through Lisuna's eyes from her mat, Ralena ("Mira Vale") kneels at the embers with her back to her,
    feeding them (`feed16`) and humming (`08-ralena-hum`, 3 times). The muffle opens and the colour comes back with the
    hum (`look.lift`, 2.2 s). Focus -12, "Lie down again."
  - Awake away (more than 12 m from `L.start`): no fire, no hum, focus -25, "Wait for first light."
  - One dream a night: that night the bite comes instead of a kill (KILLMEM16 dreams it later).
  - Hooks: wraps `HH.killMemory16.night` (Plans in `night16`) and `.morning` (the step at first light). 055zzzc now puts
    `oswin` in `live`. Save: `story.bite16` (optional). Scene titles Asleep/Awake keep the score silent.
- Test: `ISLAND_SEED=905357006 FULL=0 PART=bitenight node tests/lisuna-cinema-play.cjs` PASS, no page errors: the
  dream at home (6 pieces, his face in the turn, over her shoulder for the bite, her scream once), awake at the hearth
  through her eyes (lens 0.38 m up), the hum and the muffle opening, focus -12; the same night away (no hum, -25); no
  second dream at home at 07:30. Shots: qa/lisuna-cinema/bite-dream-gap.png, bite-dream-turn.png, bite-dream-worst.png, bite-hearth.png,
  bite-alone.png.
- Fixed while testing: the turn showed his back (the scene's own -1.5 rad turns him away from her spot; now he turns
  toward her by the short way); the bite shot was mostly her hair (now behind her right shoulder, low); at the door
  stone the lens sat among the wall stones and then Ralena knelt on them (now the supper's clearing, open for 2 m).
- Also fixed (a bug noticed, not mine): `tests/story.cjs` failed "speaker above the choices" (Gil's head out of the top
  of the frame, 1.2 m from the lens) after the push-in of the over-the-shoulder shot. 011 `shotAt78` now applies the
  crown rule from `close_them` to `ots_them` too. story.cjs ALL PASS after it (that run framed Fray Tomás at 2.1 m, so
  the close Gil case was not re-seen; the rule keeps the crown inside 80% of the half-height by construction).
- Lines (waking, home, away) are Claude's, waiting on Jessie. A take of Ralena humming at 50 is on
  `docs/VOICE-LINES-WANTED.md` §5.

## Water and wild food, 23 Dec (task #52, "Days 4"): BUILT
- Branch `gameplay/first-light-landing`. Jessie approved it 22 Dec: "she gets thirsty and drinks at the spring. She can
  gather wild food or steal from the shore party, and day two's evening gets a meal."
- The day-two supper already existed (055zzzy tells it on the third morning from her hunting), so nothing adds a second
  meal: the wild food and the biscuit go into that supper.
- New module `055zzzzu-water-food.js` (HH.waterFood16). Design, research, gaps: `docs/WATER-FOOD.md`.
  - Thirst in litres (`prep16.body16.water`, optional), on the game clock by METs and WEB16 heat. Thirsty 0.5 L;
    parched 1 L (stamina ceiling 85%); dry 2 L (65%). Thirst also makes 055zzzzr's breath and sway heavier.
  - Y at the spring: she kneels (the view leans forward and down, never into walls) and scoops until full. Not while
    the water party is at the spring. Meals give water; Ralena at the quern: "Ela ithe, kivo."
  - Y at bracken digs the root (4 s); Y at a palm picks dates in season (WEB16 spring and summer). Each plant once a day.
  - The water party's bundle: "Take a ship's biscuit". Very hungry, she eats it (thirstier); otherwise it goes home.
  - The third-morning supper adds the fern root, the dates and the biscuit (Ralena: "Don't bring their bread into
    this house again.").
  - Hooks: 055zzzx (meal, pass, offer wrapped), 055zzzp (start, drain, tick after the water party's tracking, never
    over an open meeting), 055zzzzr (lens, weight), 055zzzt (the biscuit), 055zzzy (supper wrapped).
- Test: `ISLAND_SEED=905357006 PART=drink node tests/lisuna-cinema-play.cjs` PASS, no page errors: parched with
  stamina capped at 85; biscuit kept; 4 scoops to full and the stamina back; a root dug; dates picked; running costs
  water; the supper has all three. Shots: qa/lisuna-cinema/drink-bundle.png, drink-spring.png, dig-fern.png.
- Fixed while testing: her prompts took Y from the water party's bundle (now after its tracking); her last thought hid
  a new prompt for 5 s (a prompt now clears it); the forward lean could push the camera into the well housing and
  crash the page (now only into open air).
- Known: qa/lisuna-cinema/dig-fern.png doesn't show the fern she digs (the bracken draws elsewhere; check its size and
  the lens at 1.1 m). Left out of the brief.
- Known: the spring has no water drawn in the world (it never had; the place line about Aulinai plays there). A stone
  basin there would be new art: not built, waiting on Jessie.

## Whistles heard everywhere, 23 Dec (task #51, "Days 3"): BUILT
- Branch `gameplay/first-light-landing`. Jessie approved it 22 Dec: "anyone in range hears her whistle, not just near the
  water party, and Mateo reacts to it on day three".
- New module `055zzzzs-whistle-heard.js` (HH.whistleHeard16). Design, research and gaps: `docs/WHISTLE-HEARD.md`.
  - Village: Keilan in the open within 90 m by day look up toward her. Anyone walking (not at work) stops and turns to
    it. Her thought says so.
  - Ship watch: whistled on the cliff in view of the deck, the man at the rail looks straight up. Low and still, she is
    missed; standing, she is seen ("Mission failed").
  - Day three: in the approach, Mateo turns to the sound and listens for 6 s («¿Quién anda ahí?»). Far off and still,
    he gives up («Nada. El viento.»); close in his sight, he sees her.
- Small hooks in 055zzzw (`heard`, `blow`), 055zzzzp (`holds`), 055zzzq (`hear`) and 055zzzg (the `ear`; D-pad right
  / H in the approach).
- Tests:
  - `WHISTLE=1 node tests/first-encounter.cjs` PASS, no page errors.
  - `ISLAND_SEED=905357006 PART=heard node tests/lisuna-cinema-play.cjs` PASS, no page errors (10 Keilan heard by the
    houses; Ralena looks up from the quern; the ship watch looks up).
  - Shots: qa/lisuna-cinema/heard-village.png, heard-watch-seen.png, qa/lisuna/encounter-whistle-seen.png.
- Not built: answering whistles from Keilan other than Ivo and Asha. Nobody asked for them.

## Her body in first person, 23 Dec (task #50, "Days 2"): BUILT
- Branch `gameplay/first-light-landing`. Jessie approved it 22 Dec: "her body in first person (sway and breath when
  tired or hungry)".
- New module `055zzzzr-first-body.js` (HH.firstBody16). Design, research and gaps: `docs/FIRST-BODY.md`.
  - Breath: blown after running (AFTER16), the view rises and falls with each breath.
  - Tired sway: standing while blown, the view sways while she gets her breath back.
  - Head rush: empty or weak, rising from a crouch or setting off after standing, the view dips and wobbles.
  - Shaking legs: weak and climbing, a fine shake in the step.
  - Breathing heard: while she is blown, one recorded breath per breath of the view (`audio/sfx/breath_blown.mp3`,
    OwlStorm, freesound 151215, CC0; five breaths played one at a time).
  - Weak work counts 1.6 times toward her exertion. Rested and hungry, the view stays still.
- Hooks:
  - `step()` runs on the open days' logic tick (055zzzp) and steps `AFTER16.update` (now exposed in 055zzzzi).
  - `apply()` is called last in 055zzzb's `eyes()`.
  - The motion is off with Reduce Motion; the breathing still plays. No allocation per frame, no new save fields.
- Test: `ISLAND_SEED=905357006 PART=sway node tests/lisuna-cinema-play.cjs` PASS, no page errors.
  - Note: this harness turns Reduce Motion on, so the test turns it off.
  - Shots: qa/lisuna-cinema/sway-rush.png and sway-blown.png.
- Not built:
  - A take of Lisuna's own voice panting, to replace the recording. Asked for in `docs/VOICE-LINES-WANTED.md` §4.
  - The climbing shake is seen in the trace but not asserted.
## The free afternoon wakes up, 22 Dec (task #44): BUILT, PART=afternoon PASSES (docs/VILLAGE-DAY.md)
- Jessie's ideas 1 and 3 (approved): the village no longer stands frozen in Lisuna's free time, and the places her
  thoughts name are true when she gets there. Module `source/main/055zzzzp-village-day.js` (HH.village16), hooked
  from 055zzzp (tick and start) and 055zzzc (draw in the act's cast).
- Why it was frozen: her act owns the frame, so the main tick never ran; and only townTick refills `pathBudget`, so
  only three routes were ever found. Now the open days step villagers within 70 m on her clock and refill the budget.
- Day two (spring/dusk legs): Ralena (Mira Vale) kneels at a drawn quern by the house, heard (new
  `game/audio/sfx/quern.mp3`, neilg CC BY 4.0, credited), until "Grind grain with Mother" is done; Oren at the fold
  wall; Dara at her door with the ferry knot on her post (kept) or bare post (told); Asha grinds at her door; the
  spring is heard; a third of the others stay home in daylight.
- Test: `CHROME=/usr/bin/chromium ISLAND_SEED=905357006 PART=afternoon node tests/lisuna-cinema-play.cjs`. Shots in
  `qa/lisuna-cinema/afternoon-*.png`. Note for anyone writing camera probes in her act: this harness only renders on
  a screenshot, so `camEx/camEz` and anything drawn are stale between shots. Aim from P, not the camera.
- Not built yet (§4, approved): ship talk between villagers, goats moved to the caves, food hidden; day three (doors
  shut, lookouts on the ridges).

## Voice lines wanted, 22 Dec: docs/VOICE-LINES-WANTED.md
- The one list of ElevenLabs takes the game is waiting for (Lisuna waking from a kill memory; Ralena's eight supper
  lines and a breath; the EAT16 short set). Jessie sends the files in chat; name, place and wire them, then strike them.

## Kill memories, 22 Dec: BUILT AND TESTED (docs/KILL-MEMORY.md)
- Jessie: every kill comes back in Lisuna's dreams, animals too, from the start; the dreams twist and turn colder as she
  loses herself, but never stop. Plus: broken pieces, one loud sound, her eyes then outside, day flashes, lost rest.
- Module `source/main/055zzzzn-kill-memory.js` (HH.killMemory16). Hooks added: 055zzzp (recorder tick in the open days;
  "Sleep until morning" plays a dream first), 055zzzc `quiet()` (third morning, if no sleep that night), 055zzzzj (score
  silent for "Asleep" and "Awake"). Everything else is in the module; the as-built detail is in docs/KILL-MEMORY.md.
- Tests: `node tests/kill-memory.cjs` PASS; `ISLAND_SEED=905357006 FULL=0 PART=dream node tests/lisuna-cinema-play.cjs`
  PASS (goat stoned and finished on the pad, sleep, dream through her eyes, wake line, focus −25, the day flash, then a
  person dreamt from outside at Silvu, −8), no page errors. The stone throw is chance-based; the test allows ten.
- Found and fixed while testing: her act runs in a modal dialog (#secondKnock, the top layer), so overlays must be
  inside it; the main `tick:after` does not run during her act; animal heights can sit under the terrain.
- Briefs: a second 22 Dec page in all eight (`tools/briefs/update-2026-12-22b.json`). lead_page.py fixed for a Word
  brief it has already led once (it took a picture paragraph as the note template).
- Not done: dreams for sleep in the main game (SLEEP65). The lines are Claude's, waiting on Jessie.
- Regression: `ISLAND_SEED=905357006 node tests/lisuna-night.cjs` PASS (the test now leaves out `belly16`, the supper
  observation 055zzzk saves, which it was wrongly comparing as a night choice).
- Queued after it (approved 22 Dec, tasks "Days 1-8"): the free afternoon's places speak; her body in first person;
  whistles heard everywhere; water and wild food; the night (bite dream, Ralena's hum); trade up close; the watch at
  the landing (Tavi and Hesa); the shepherd's pole in the three days.

## The Keilan screams, 22 Dec (Jessie: "Here's the woman scream", "Here's the male one and what I put")
- `game/audio/voice/eat16/eat_f_scream_01.mp3` (7.6 s, "Ne remus") and `eat_m_scream_02.mp3` (15.2 s, "Remus! Temes
  talo, remus!"), with Jessie's ElevenLabs prompts in docs/EAT16-VOICE-LINES.md "Recorded and in the game".
- EAT16 plays them for Keilan victims only, levelled to match; captions follow each take; **the struggle now lasts as
  long as the take** (`ST.x`, up to 12 s more), because the 4 s act cut the words off. Jessie can ask for the old length.
- `tests/eaten-alive.cjs` PASS (Castilian woman, Keilan woman, Keilan man on the long take). The pad test eats Ivo Reed
  on the short take, so the long take has been checked by the logic test only. Run 16 PASSED every step, no page errors.

## The briefs, 22 Dec (Jessie: "Any work that you're doing needs to be updated in all of the briefs")
- Every file in `docs/briefs/` opens with a page dated 22 December. It covers the work since the last brief update on
  19 Dec (Codex, ea293b2): the cure, tying before eating, the cries, losing herself, the open days and hunting, Ralena's
  memory, the pole and the autosave. The Bible's old blood-cure page is corrected in place; README.txt has a paragraph.
- **How to update them next time:** write `tools/briefs/update-YYYY-MM-DD.json` (one entry per brief: a title, short
  sections, optional images and in-place fixes), then run `python3 tools/briefs/lead_page.py <that file>` from the repo
  root. Try it first on copies with `BRIEFS_DIR=<a scratch folder>`. A brief already led by that update is skipped.
  PDFs get a page in the briefs' design (teal band, gold label, rust headings); the Word files get a Heading 1 section.
- **Rule from Jessie:** any work done goes into the briefs as well, not only into `docs/`.

## Crafting, 22 Dec (design written; building starts with the pole)
- Jessie: "How can we level up the crafting, both mechanically and aesthetically", then "Start writing a document on
  this. Call it crafting", then "That one pole that they use to, like, jump from cliffs... should be an important stuff
  to craft. And it should also be a weapon."
- The design and the research are in `docs/CRAFTING.md` (copy of the Claude doc "Crafting", which Jessie comments on).
- Sourced: the Tenerife museum's "Los guanches desde la arqueología" has shepherds' poles 2.5 to 3 m long with goat-horn
  tips, for getting about on the slopes, and shorter two-pointed throwing staves (the *banot*).
- First build when Jessie says go: the obsidian flake, then the pole (make it, leap with it, fight with it), on the pad.
- The environment now allows the ULL, ULPGC, Tenerife museum, RAE and Journal of Lithic Studies sites (Jessie approved).
  mdc.ulpgc.es still answers 403 to scripts; accedacris pages are a JavaScript app.

- **Models, 22 Dec: Meshy is signed in and works here** (Jessie signed in after first saying "keep doing it the way we
  have", once it was clear it runs in this cloud session). Run it with `NODE_USE_ENV_PROXY=1 npm exec --yes
  --package=meshy-cli@0.4.0 -- meshy …`; the session is saved in `/root/.config/meshy/` (this container only; a new
  container needs a new sign-in). Balance at sign-in: 627 credits. Estimate for the shepherd's pole (text to a
  textured model): 30 credits, not yet spent; waiting for Jessie's yes. Animation stays made in our own code.

## Decision, 22 Dec: we stay on our own engine

Jessie: "Let's just continue to build on our own engine then."
- Unreal was considered and set aside: a full rebuild of the 227 modules, and it doesn't play from a link on the iPhone
  and Chromebook. The UE 5.9 browser export is experimental and uses the phone renderer. Agents can't run the Unreal
  editor from the cloud machine, and Epic's Unreal Engine Skills plugin for Claude Code needs the editor on a strong
  local PC.
- Raise the look inside our engine instead: Blender glTF models (as with the dragon tree), Jessie's mocap clips, faces.
- Making the engine reusable for other games (an engine/ and game split, data files, a browser editor) was offered as a
  plan, not started. Jessie hasn't asked for it yet.

## Two corrections from Jessie, 22 Dec

- **The Pale cure is eating the whole person, never blood.** Jessie: "I never said nothing about blood. They have to eat
  the whole person." The blood cure in `055zzzd` (a bowl asked of a bearer, taken from a body, drunk) was built on 18 Dec
  from a misread line. It is removed.
  - The cure is med71's own: a bearer, held, eaten whole and alive (`feedLiving71`, "Consider feeding on" in the Y
    list). It now closes the bite's course, and while the player is bitten that action leads the Y list.
  - The eater carries the cure afterwards (immune), so a new bite does not take.
  - Docs: PALE-BITE.md §1 and "The cure", LISUNA-DAYS.md, LISUNA-HANDOFF.md, INDEX.
  - Tests: `tests/pale-bite.cjs` PASS. `tests/pale-bite-play.cjs` was rewritten for it (steps 5 and 6) and has not been run
    on the pad yet.
- **22 Dec, later:** Jessie's first recorded scream is in EAT16 (a man's, at the bite; `tests/eaten-alive.cjs` checks it
  plays and that B cuts it). The shepherd's pole was made with Meshy, as two poles: horn tip (Keilan, from the start) and
  silver iron tip (after trading with the Castilians; Jessie: stronger and lasts longer). Files in `game/models/craft/`,
  details in `docs/CRAFTING.md` ("The model"). Nothing draws them yet.
- **Who carries the cure (Jessie, 22 Dec):** "one set cure for the story and then two random ones". Lina Fen, the
  healer, always carries it in a story campaign; med71's two drawn at landfall come from everyone else (055zzzd
  `setBearer`, saved as `setBearer16`). Logic test passes, and pad run 13 shows it in the game: Lina Fen ('story'),
  plus Soren Moss and Dara Wren drawn at random (seed 905357006).
- **EAT16 voice lines, 22 Dec:** `docs/EAT16-VOICE-LINES.md` (Jessie records them in ElevenLabs). Jessie: most people
  have no children, and calling for a mother was odd; read the story and the briefs. The Keilan lines now come from the
  Language Brief canon (the nunuli in the hearth prayer, the curse "Si tamoki ma nuveon"), and EAT16's captions too.
- **The Game Bible's cure page is fixed (22 Dec):** "The cure is a bearer's blood" (18 Dec) now reads as the cure eaten
  whole and alive, in place, and the 22 December leading page says it first.
- **EAT16 status, 22 Dec (latest):** `tests/eaten-alive.cjs` passes. `tests/pale-bite-play.cjs` (seed 905357006):
  - Runs 12 and 13 passed every step with no page errors; run 13 also checks the set bearer in the game (Lina Fen
    'story', plus Soren Moss and Dara Wren at random).
  - Run 13's frames still showed the core rings (#hud119) and the Bloodied notice (#hyg108) over the act, and run 14's a
    gather prompt (#gath119, "Take tabaiba gum"). All hide now while the act runs, and the test checks what is visible.
  - Run 14 failed the nursing step: Toma Fen walks home with the fever (SICK16 civicWant, correct) and the test's aim gave
    up after 8 frames on someone walking. The aim now tracks for 40 frames. Run 15 checks both; see the next commit.
- **To eat someone, they must be tied up first, and the eating plays out** (EAT16, `055zzzzm-eaten-alive.js`). Jessie:
  "you have to eat them alive", "Make it so that you have to tie them up and then you could eat them."
  - Only a person bound with rope can be eaten.
  - The act follows Jessie's six-frame reference (`docs/concepts/the-cure/`): first-person hands on them, "THE CURE" bar
    with "Feeding…", a Fever bar that drains only if they carry the cure, "B Stop", the red creeping in until it takes the
    screen, then the empty ground and "Cure complete". B stops it before they go still.
  - The old path (med71's panel, then a 3 s black screen) never fed on the pad on 22 Dec: the bearer lived. EAT16 calls
    feedLiving71 itself.
  - Docs: PALE-BITE.md "The cure". Tests: `tests/eaten-alive.cjs` PASS; `tests/pale-bite-play.cjs` rewritten to bind and
    eat on the pad. See its result below.
- **What reaches the dead is what matters in their culture.** New module `055zzzzl-names-belong.js` (NAMES16).
  - The Keilan are reached by the true name (033, unchanged).
  - A dead Castilian, English or French settler can still be quieted at the door, but by prayer for the soul (the
    Paternóster, the promised masses), with 033's odds and risks.
  - Docs: LISUNA-DAYS.md §13. Test: `tests/names-belong.cjs` PASS. Not played on the pad at a door yet.

## The first three days, ideas 2 to 6 (22 Dec, Jessie: "Do two, three, four, and five, six", "Build it as you play and test with the controller")

Full write-up, research and the card's lines: docs/LISUNA-BODY-MEMORY.md. Every piece was played on the virtual Xbox pad.
- **2. Her hands** (`055zzzzh`, HANDS16). Five beats are now played rather than read:
  - the ash off the heel print (right stick side to side);
  - the cord on Oren's wrist (left stick round twice, then pull);
  - Asha's jar set down, and the first mouthful (hold A);
  - the bowl on the root (hold A).

  A scene with no choices now ignores A and the stick (055zzz6 `input`; before, it threw).
- **3. Her body remembers** (`055zzzzi`, AFTER16):
  - a fright tremor after the fold, the attack and the ferry call;
  - breath after running;
  - the bitten forearm held, then favoured.
- **4. The attack at the peg** (055zzzc `fold`):
  - Oswin lunges at Asha's arm, and the rope yanks him back;
  - a close low shot once Oren has him;
  - Oren's lamp on the wall.
- **5. The music** (`055zzzzj`, SCORE16): mood picks the Keilan cue. It goes silent after the bite, during Dara's
  naming and through the quiet morning.
- **6. The quiet morning** (`055zzzzk`, HH.lisunaMorning): the step, the goats at first light, eight silent seconds,
  then "What I didn't tell Mother", before Ralena's scene.
- **Tests:**

  | Test | Result |
  | --- | --- |
  | lisuna-night.cjs, told route (seed 501758608, DAYS_FIXTURE=1), the cord and the bowl on the pad | PASS "Xbox supper to canoe" |
  | lisuna-cinema-play.cjs `PART=jar` (seed 905357006) | PASS |
  | lisuna-cinema-play.cjs `PART=ash` | PASS |
  | lisuna-cinema-play.cjs `PART=bite`: shaking 0.995 and the arm held | PASS |
  | lisuna-cinema-play.cjs `PART=name`: the bowl, the morning (2 goats, silent), the card "Where the bowl is." | PASS |

  The pad helper is `tests/hands-pad.cjs`.
- **Also fixed:** Oswin stayed kneeling at the treeline after the text said he had walked into the trees. He is now gone
  once the choice is made (055zzzc `edge`).
- **Not looked at yet:** the cord scene was restaged after the told-route run (the lens was behind Lisuna, her back
  hid the knot). Lisuna and Oren now stand side-on a step outside the gap with the lens outside, and days-knot.png
  must be retaken (lisuna-night told route, seed 501758608, DAYS_FIXTURE=1 DAYS_SHOTS=1).
- **Known:** on seed 905357006 the ash shot can only find room behind Lisuna. Not rerun yet: story, eagle-eye,
  smooth-frame, dragon-tree, and the lisuna-night SECRET/LOST routes after these changes.
- **Next:** idea 1, wake up the free afternoon (docs/plans/LISUNA-OPEN-DAYS.md §4).

## Bugs fixed 22 Dec (Jessie: "If you notice any bugs, even if it's not something that you did, still fix it")

- **Aulinai lost in the ravine chase** while Lisuna followed the marker (055zzzb). Fixed and committed in 88743cd;
  details in docs/LISUNA-HANDOFF.md, "Aulinai was lost while Lisuna followed".
- **Stale tests** after open days, the encounter and the unravelling (lisuna-night, gravity, lisuna-reactions): updated
  in 88743cd. lisuna-night now also leaves out the newer story records (encounter, prep16, unravel16, ralena16,
  supperReply16, ravine16) from its comparison of the night's own choices, and checks the encounter finished.
- **Dark bars floating across the treeline** (qa/lisuna/days-treeline.png, seed 501758608, DAYS_FIXTURE=1): fallen
  dead trees (plant life 054, mesh fall11) were one level log as long as the tree was tall, kept at the stump's height
  for its whole length. On a slope a 20.6 m trunk hung over a hollow at Lisuna's eye height. New module
  `source/main/055zzzzf-fallen-rest.js` (FALLEN16) turns each trunk to the direction where it rests (16 tried) and shows
  only the part that rests where none holds it all; trunk and shadow (l116Add) agree. Research and gaps: docs/PLANTS.md,
  "Fallen trunks lie on the ground". Test: tests/fallen-rest.cjs PASS.
  - How it was found, for the next bug like it: the fog, both shadow maps, the worn-path map, the G119 ground and a stale
    chunk mesh were each ruled out by switching them off in the same frame. What settled it: drawing the frame in the
    terrain's position-debug colours (`window.__dbgP=1`; the bar stayed dark, so it was not ground), then reading the bar
    pixel back after every draw call of one frame (the scene draws into an off-screen target first: read that, not the
    screen), which named the 60-vertex instanced mesh drawn by `drawTreesI` → `ib82Flush`.
  - Not done: a trunk cannot tilt down a slope (the instanced shaders take only a yaw), and the broken-off part is not
    drawn lower down.
- **On main:** Jessie asked; main fast-forwarded to 83f6cd7 (the three fixes) on 22 Dec, "Publish game" succeeded.
- **Verification:** tests/fallen-rest.cjs PASS. tests/lisuna-night.cjs on seed 501758608 with DAYS_FIXTURE=1
  DAYS_SHOTS=1: "PASS Xbox supper to canoe" (the hunt16 walk and the encounter pad included), no page errors; the new
  qa/lisuna/days-treeline.png has no bars (looked at). Not rerun this round: story, eagle-eye, smooth-frame,
  dragon-tree, DEVICE=iphone, and PART=wave LEAD=1 (Aulinai's lead) in lisuna-cinema-play.
- **Story lens inside a young palm** (qa/lisuna/days-dawn.png, "Before first light"): the lens stood 2.78 m from a
  wild Canary palm that plant life draws young (palmS2); the lens check (055zzzb lisunaLensRoom, LENS_KIND16) took it
  for a grown palm with its crown from 6.7 m up and tested only the stem, so the fronds swayed across the shot and hid
  Oren and the fold. New module `source/main/055zzzzg-lens-drawn-plants.js` (LENSPLANT16) also measures each plant and
  plant-life tree as drawn (its stage mesh's own vertices, scaled). Test: tests/lens-plants.cjs PASS. Same seed: the
  lens now stands 6.7 m from the palm and the shot shows the fold, Oren and Oswin clearly (looked at).

Jessie asked for three things on 21 Dec, all to be worked on at the same time:

## 1. Hunting (source/main/055zzzy-open-hunt.js, HH.openHunt16): wired; PART=stones gets as far as the delivery

Jessie: "make it so that she has to get food, and that's how they're gonna eat. If she kills an animal she doesn't eat,
or just leaves it there, that's how it introduces that system" (the people system, docs/plans/ISLAND-PEOPLE.md).

The module header holds the design and sources. What it does:
- **The animals:** on Day 2 (open-day legs 'spring' and 'dusk') a band of three guaniles grazes a steep slope found by
  `findSlope`, 60–120 m from home. Up to three ember lizards bask on raised rocks near home (`findRocks`), between 9:30
  and 17:30. All state lives on the entities and in `prep16.hunt16`.
- **Throwing:** hold LT (KeyG) to aim; the nearest animal within 14° and 32 m is picked and marked with a ring. RT (KeyF)
  throws one stone, in a ballistic arc at V=21 m/s. The error grows with low focus, hunger stage, the target's speed, her
  own movement and distance.
- **The goats react:** a goat looks up at 20 m and bolts at 12 m (half that when crouched, more when she sprints). It smells
  her within 45 m if she is upwind (WEB16.W wind). After three scares the band goes up the cliff for the day.
- **A hit goat:**
  - It is stunned when its hp reaches 0, or 30% of the time anyway; otherwise it is lamed and runs on three legs.
  - A stunned goat gets up again after 22 s, so she must reach it: Y = "Finish it" (kneel).
  - A lamed goat that gets away is recorded as st 'lost'.
- **The kill:**
  - **Carry:** tap Y to shoulder it. Walking slows (leg.pace .7 for a goat, .85 for a kid) and carrying costs MET carry 7.
  - **Dress it:** hold Y for 3 s. The guts stay (offal prop) and the meat comes with her in the hide (bundle prop).
  - **Deliver:** Y at home gives it to Mother. She says "Keremi thunsiltha. Kehi, kivo.", and the people view moves:
    Ralena respect +1, Oren +1, and Willa's hearth warmth +.3.
- **A kill left:** when she walks 40 m from a kill, her thought says so (the first time: "Someone will find it. On this
  island, someone always finds it."). Guirres circle after 1 game hour in daylight and come down after 2.5 h. The carcass
  shrinks (eaten111).
- **The third morning:** `HH.openHunt16.supper(prep16)` writes what the house ate, and feeds her body
  (MEALS.supper16 = 900 / 650 / 220 / 120 kcal). It also says who found what was left:
  - a goat: Oren, in Keilan, "Keremi thunsilsen. Tolesaali molilsen. Hensi?"; Oren respect −1.5 and trust −.5, spread to
    his house;
  - a lizard: Tobin, respect −.5;
  - a lost wounded goat: Oren, respect −.5.
  `remember()` writes remember68 notes and event71('hunt16').
- **Saves (optional fields):** `prep16.hunt16 = {kills:[{kind,x,y,z,h,st,meat?}],told:{},site,rocks,bandGone}` and
  `prep16.people16.op[name] = [warmth, trust, respect]`.

Wiring (done, in the working tree, built):
- **055zzzp:** `quarry` is started, ticked (it returns true when it used Y), offered in the Plans menu ("Go up after the
  wild goats"), and returned.
- **055zzzc:** `open?.quarry?.draw()` in cast(h); the supper text before the bread on the third morning; and
  `HH.openHunt16?.remember(story.prep16,note)`.
- **055zzzx:** the body tick takes any MET key as `busy` (it passes 'carry').

Test:
`ISLAND_SEED=905357006 FULL=0 PART=stones node tests/lisuna-cinema-play.cjs`, run alone, in the background, about
5–10 minutes. It goes: stand downwind at 15 m, aim, throw, finish, shoulder, walk loaded, deliver, a lizard killed and
left, guirres, supper. It saves `qa/lisuna-cinema/stones-*.png`; look at them. If it fails:
- Read the log lines ('throw N', 'carrying', 'delivered:').
- Throws missing: check the aim pose and launch.
- Hint texts not matching: another open-day system may be writing `leg.hint` after the hunt's tick.

Test history:
- Run 1: hit and stunned at once, but the thought hid "Finish it". Fixed: thoughts never hide a Y prompt.
- Run 2: the goats were in a pine wood, so trunks blocked every line. Fixed: guaniles keep to open crags (no more than
  3 trees within 14 m), and stones stop at trunks and crowns (lisunaLensRoom).
- Run 3: kill, finish, shoulder and the loaded walk (3.05 m/s, no sprint) passed. At the door the mill prompt won.
  Fixed: the mill steps aside while she carries a kill.
- Run 4: in progress. If it passes, look at qa/lisuna-cinema/stones-*.png.

Not done yet:
- the regression runs PART=goats, body, whistle and pool, plus tests/open-body.cjs;
- the INDEX row still says "NOT WIRED": update it after the test passes.

## 2. The unravelling (docs/plans/LISUNA-UNRAVELING.md): DONE, committed (design only; 8 questions for Jessie at its end)

Jessie, by voice: a system about Lisuna losing herself and her people watching it happen. Only seeds in Kaisola (a kill
left is the first crack). It starts properly when she kills Castilians. It can be reversed until she betrays her people;
after that there is no way back. If the file exists, check it against CLAUDE.md doc rules and commit it. If it is missing,
write it from these points.

## 3. The stalking Eagle Eye for Lisuna (source/main/055zzzz-stalk-eye.js, HH.stalkEye16): built, wired, PART=eye PASSES

**State, 21 Dec late:** `PART=eye` passes with no page errors, including the new colour checks (white goats; red at
`wild` .7 after two lost lame goats; her thought). Slot freshness now counts drawn frames (`rf`), not ticks, so a slow
paint does not drop people from the table; slots start expired (`seen:-1e9`).
**Earlier, 21 Dec evening:** `PART=eye` passed with no page errors. Oren is outlined white at 8 m
(qa/lisuna-cinema/eye-oren.png). The goats leave red prints up the slope (eye-goats.png); a goat behind the rise is not
outlined, which is correct. The too-tired refusal works. Two bugs were fixed:
1. People are read from `C117.cast` (the list the cinema draws), not by wrapping `c117Cast`: many callers push to the
   list directly.
2. The overlay is drawn and the cast read inside a wrapper on `render()`. The open day's tick runs inside the stage,
   before this frame's cast exists.

Test trap: tests/lisuna-cinema-play.cjs replaces `render` so it paints only when `window.__paint` is set (software GL).
Anything that reads the camera (`mVP`) or the cast must `await paint()` first, or it sees zeros and an empty list.
`HH.stalkEye16.why()` lists each animal in range with the terrain height over the sight line and the trunk test.
**Colours changed, 21 Dec late (Jessie, voice call; LISUNA-UNRAVELING §8 item 6):** animals are now WHITE by default
(her connection with nature) and blend toward red as her killing turns wanton. `wanton(p)` reads the hunt's own record
(`prep16.hunt16.kills`): a kill she walked away from (`told['left'+i]`) adds .5 (a lizard .25), a lame one lost .35, a
fourth kill or more inside six hours .25; each fades over 48 game-hours; meat entries and kills carried home, dressed
or delivered add nothing. Eleven precomputed colour steps (`TINT`), read once a second while the eye is open; no
per-frame strings. At .5 or more she thinks "The goats burn in my eyes now, like the strangers do." once (`eye16.wild`,
cleared below .2). `HH.openHunt16.clock` is now exported for this. `trace()` shows `wild` and `beast`. Her own people
turning red when she kills them is **not built**: she cannot kill her own people until later chapters, so there is
nothing to read. Whether they turn all at once or person by person is still Jessie's to decide.
Next for the eye: a true silhouette outline (an inverted hull on the GPU) in place of the capsule; elder lessons;
night eyes; food slowing the drain.

**Design recorded 21 Dec, not built (Jessie: "all the new ideas, just update the documents and leave it alone"):**
docs/plans/LATE-STORY-ROUTES.md (the middle chapter, the route with the Castilians, the resistance route, Mateo's
mission to take Lisuna, the heir); LISUNA-UNRAVELING §8 items 5 (Ralena's escalating confrontations and the hidden
~50-kill threshold), 9 and 10 (open questions); MATEO.md §5 and §9 items 7–8; LISUNA-OPEN-DAYS §2 (the attempt on
Mateo is the big planned mission). Do not build any of it until Jessie decides.

Research is done (docs/plans/STALKING-EYE-SOURCES.md). The stimulant berry was rejected on the evidence: Ephedra
fragilis is native and has red cones, but no stimulant has been measured in the fruit and the islanders did not use it.
What is built:
- **Fuel:** the eye costs p.focus. Each use without a rest costs a tenth more.
- **Refill:** standing still brings focus back at 10 an hour, and an hour of rest resets the cost chain. Sleep fills it
  through 055zzzp's wait.
- **Levels:** practice (seeing things) raises range from 30 to 46 m and duration from 10 to 14 s.
- **Prints:** recorded every 0.4 s, into a Float32Array ring of 480, from c117Cast calls (people) and from lisuna16 ents
  (animals).
- **Outlines:** a hollow glowing capsule on a 2D canvas above #gl, for things in sight (checked against terrain and
  trunks, four times a second).
- **Colours:** red for animals, the Castilians and the Pale; white for her people (the KEI name set).

Still to do from the research:
- the elder's lessons (a Keilan herder or hunter teaches one lesson a season);
- night eyes (seeing further away from firelight);
- slower drain after gofio with milk;
- the mocán tree as a late-campaign planting payoff;
- ale must not refill Lisuna (it is a Castilian good).

The original notes follow:

Jessie:
- "see the footprints of animals or enemies in red, family or neutral npcs in white, and if she sees them they'll also be
  outlined in those colours."
- Its fuel: a stimulant berry "if it works; if it doesn't, don't use it". Otherwise something accurate that levels her
  eye up or refills it.

A helper agent is writing docs/plans/STALKING-EYE-SOURCES.md with a recommendation. Ephedra (red cones) is the berry
lead; it is kept only if the evidence holds.

What exists now:
- 055zjx-eagle-eye.js (EAGLE1) is the founder's eye. It draws DOM marks over a muted canvas (CSS filter on #gl, so colour
  drawn in WebGL gets washed out; marks must be drawn above the canvas).
- Lisuna only uses it at the cliff watch (055zzzq), spending p.focus.
- No outline shader exists anywhere. The human program (huProg in 006) has uColor.

Build plan, not started:
- **Module:** a new `source/main/055zzzz-stalk-eye.js`. L3+R3 anywhere in her open days opens it, costing p.focus.
- **Prints:** record positions every 0.5 s into a typed-array ring:
  - quarry goats, round-up goats and the Castilians (water party and whistle men) in red;
  - her people (cast actors drawn through c117Cast in her island) in white.
  Draw the prints on a 2D overlay canvas above #gl, so the filter can't wash them out, as small foreshortened ellipses
  that fade with age.
- **Outlines:** for things in line of sight, a glow outline. A real one needs a GPU inverted-hull pass (the human and
  fauna draws again, slightly inflated, back faces, flat colour, drawn after the filter or with the filter off while the
  eye is open). A cheap first version is a projected capsule stroke on the overlay.
- **Fuel:** from the research doc.
- **Test:** add PART=eye to tests/lisuna-cinema-play.cjs.

## Losing herself (UNRAVEL16) and the trade screens, 21 Dec late: BUILT, PART=unravel PASSES

Jessie: "No, do all of it" (the stages, the Ash routes, need, selling, Keilan sharing); selling "Both". The trade screens
follow Jessie's design image (docs/reference/trade-ui-codex.png). The design and what was built are in
docs/plans/LISUNA-UNRAVELING.md §6b. Selling is in docs/LISUNA-OPEN-HANDOFF.md, "Hunting". The scene script is
docs/scripts/lisuna/day-02/the-trade/ (README beats and branches, dialogue sheet), written like The Sisters.
- **Files:**
  - `source/main/055zzzzc-unravel.js` (new, HH.unravel16);
  - `source/main/055zzzzd-trade.js` (new, HH.trade16);
  - 055zzzy (the trade screens at each door, partial bundles, coin, refusal, ask for supplies, Diego at the landing,
    `say`, the aim hook, the hint fix, trace fields);
  - 055zzzz (`wanton` now asks UNRAVEL16, kin red);
  - tests/lisuna-cinema-play.cjs `PART=unravel`.
- **Test:** PART=unravel passes with no page errors.
  - It covers: Kosvu from a left goat; Dara (cord, no haggling); the Castilians (haggle, coin, part kept); Keilan
    sharing at home (ask for supplies); the supper lines; Humen with aim and shaking; Olsamel; Loska; kin red.
  - Screenshots looked at: `qa/lisuna-cinema/trade-dara.png`, `trade-castilian.png`, `trade-hearth.png` and the
    `unravel-*.png` cards.
  - Fixed on the way: the screens and cards were dropped from the page by her act's scenes (they now re-attach);
    her thought caption overlapped the trader's line (it now hides while a screen is open).
- **Next steps:**
  1. Jessie reads the trade script. Then build the landing branches (C1 to C6: Tavi and Hesa at the watch, by
     `story.wood`) and the new memories.
  2. The over-the-shoulder trade camera from the design; the view now looks at the ground over the carried goat.
- **Later:**
  - live witnesses to a sale (now told only in the supper);
  - Cold and Unkept pose layers;
  - the broken-sleep dream (in her act's second night: built 23 Dec, 055zzzzv; SLEEP65 in the main game still not);
  - the village going quiet;
  - Ralena's hum (heard at the hearth on the second night, 055zzzzv; stopping after the betrayal still not built).

## Ralena's flashback, level 3, 22 Dec: BUILT (see docs/plans/RALENA-FLASHBACK.md "Level 3")

- **Struggle and choice:** A taps (W, touch tap) with a rumble per tap. From 29 s, "Tap A · Save him" or
  "B · Let him go" (S on keyboard, two touch buttons). He dies either way. `story.ralena16` = fought/yielded.
- **Remembered later:** the night after supper (055zzz6) and the third morning (055zzzc) each have a line for each
  choice. All [G]: Jessie to check the wording.
- **Cinema:** handheld kick on heartbeats, a dolly zoom in the run, tunnel-vision edges, muffled voices while she
  fights, the hotspot in slow motion. No ear-ring: it is a gunfire convention.
- **Continuity:** the raider walks off into the fog (no longer vanishes); one night from the start (the lamplit opening
  replaces the afternoon light); the canoe and a clay oil lamp stay on the sand.
- **Sound, all CC0:** sand steps, wash steps, a recorded heartbeat (BigSoundBank), leather creak (Freesound), fists.
  Credited in game/audio/sfx/CREDITS.md and MANIFEST.json, reproducible from tools/audio-sources.json, cached by sw.js.
- **Environment:** a personal cloud environment "esmaru-" now allows bigsoundbank.com, freesound.org,
  cdn.freesound.org and opengameart.org.
- **Bug fixed:** inputs on a step where the voice clock stood still were dropped, which could lose a single B press.
  They are now latched.
- **Tests:** `tests/ralena-memory.cjs`, `tests/lisuna-days.cjs`, `tests/lisuna-talk.cjs` and
  `tests/supper-controller.cjs` (its stale stub repaired) all PASS. PART=memory: see the commit message for the run.
- **Movement and staging (built):** feet follow the ground (no sliding); the run moves with the stick in slow motion
  and arrives on its mark; the struggle staged from Jessie's reference board (lunge and reach, the hold from behind,
  the arm pulled back, tugs, faces); a steady retreat after letting go; two new shots (over the shoulder, the faces).
- **Lisuna's arms (built):** the jump layer (055x) threw both arms up and out whenever a foot lost the ground for a
  moment on rough terrain (at running speed, the leap pose: the "T pose" Jessie kept seeing). Now the running arms
  carry on unless the drop lasts over 0.2 s, and the leap's arms belong to a jump the player made. Test:
  `tests/air-arms.cjs`. The jump layer's per-frame objects are now pooled.
- **Lisuna's hair (built):** below the ears it trails her head on a spring, bounces with her steps, drifts, and hangs
  toward the ground when she bends (055zzz7 vertex shader, one spring per person). Test: `tests/lisuna-body.cjs`.
- **Lisuna's hair as strands (built, 22 Dec, Jessie: "research how actual hair flows"):** HAIR16 (055zzz6z) simulates
  seven guide strands from her hair mesh; 055zzz7 bends every hair vertex with its two nearest guides. Research and every
  choice: `docs/research/HAIR-MOTION.md`. Tests: `tests/hair-strands.cjs` (standing, running, a stop, bending, a head
  turn, wind, collisions, 30/60 fps, cuts, no allocation) PASS; `tests/lisuna-body.cjs` PASS (strands on, turn lag,
  stays out of her body; shots qa/lisuna-body/9-hair-turn.png and 10-hair-run.png). In the lab she runs sideways to
  her facing, so the run shot shows her hair swinging out to the side. Setting `S.hair16 = false` turns the strands off.
  Not yet looked at in the story scenes (the opening, the supper, the canoe).
- **Ralena's body (built, 22 Dec, Jessie: "improve animations for Ralena too"):** Ralena is Lisuna's mother; the
  flashback is hers. A layer on her memory body (055zzzl `ralenaBody`, hooks claudeA-ralena16-snap at 8990 and
  claudeA-ralena16-body at 9100, keyed to uid 991700, off during the canoe prelude): she freezes and holds her breath
  before "No. No...", flinches at the blade (head, then shoulders, arms, knees, on measured startle delays), gasps
  before each line, breathes with her stride while running, her hands shake at 8.6-11.3 Hz after the blade and after
  letting go, and she sobs (four catches, one long breath out) on her last line. The witnessing pose now fades into the
  run and the run into the struggle (it snapped about 1 rad in one frame before). At the supper (055zzzk) she goes still
  at Lisuna's question and her breath and hands shake for about ten seconds after the memory. Research:
  `docs/plans/RALENA-FLASHBACK.md` "Her body". Tests: ralena-memory "PASS Ralena's body", supper-controller "PASS
  Ralena at the table" PASS. Browser: PART=memory PASS (fought route, no page errors, shots in qa/lisuna-cinema);
  supper-skip PASS on the new build; PART=birthday TABLE_ONLY PASS. The startle is off-frame in the blade shot (the camera
  is on the killing); it was checked by numbers only. Not run this round: smooth-frame, story, iPhone.
- **Mouths and eyes (built, 22 Dec, Jessie: "I like the new ideas, add those"):** In Ralena's memory (055zzzl) the
  speaker's jaw (Ralena, her sister, her sister's husband) follows the loudness of their own recording, measured once
  per line, 0.1 s ahead, corrected for the face's jaw easing (`HH.ralenaMemory.mouth`). At the supper (055zzzk,
  `HH.birthday16.eyes`) the guests watch whoever talks, glance at the fire or their bowl, the speaker looks away as a
  line starts and at Lisuna as it ends, eyes first and head after, blinks at about 24 a minute (listeners blink as a
  line ends), and Ralena does not blink while frozen at Lisuna's question. Research: `docs/plans/RALENA-FLASHBACK.md`
  "Mouths and eyes". Tests: ralena-memory "PASS Ralena's mouth", supper-controller "PASS eyes at the table",
  lisuna-cinema-play PART=birthday logs "eyes at the table". Asked of Jessie (ElevenLabs, 22 Dec): Ralena's eight
  supper lines and a shaky breath after the memory; with those her mouth can follow her voice at the table too.
- **Four more for Ralena's memory (built, 22 Dec, Jessie said yes to the voice-call ideas):** after she lets go the
  surf returns, then the night insects (amb/night-insects.mp3), then the voices clear; if she never lets go, surf and
  insects return at the last look. Her reaching arm shakes while they hold her (no finger joints in the rig), and a
  swallowed line that straightened that elbow is fixed. New shot `freeze` (1.15 s to the blade): her face, the camera
  creeping in; a jolt at the blade. The colour drains to 40% as she gives in or at the last look (canvas filter, not
  on phones; the sea fog greys everywhere). Research and gaps: `docs/plans/RALENA-FLASHBACK.md` "Four more".
  Tests 22 Dec: ralena-memory (8 PASS), supper-controller (3 PASS), PART=memory PASS both routes (let go; RESIST=1),
  PART=birthday TABLE_ONLY PASS (heads follow their eyes frame by frame), no page errors. Shots looked at:
  memory-witness, memory-freeze (new), memory-reach, memory-last (grey). Not run this round: smooth-frame, story,
  DEVICE=iphone. Lisuna's hair in her daytime scenes (days-* shots) not yet re-shot with the strands.
- **Tests run 22 Dec (commit 26cd4ea):** ralena-memory, air-arms, supper-controller, lisuna-days, lisuna-talk,
  lisuna-body, low-run and smooth-frame all PASS; PART=memory PASS both ways (let go, and RESIST=1), no page errors.
  Two small changes came after the last browser run (Ralena no longer flagged chase16; her reach stays aimed during a
  heave); the unit tests cover them. Not run this round: DEVICE=iphone QUICK REVIEW, story.cjs, eagle-eye.cjs.
- **Pose lab (scratch, not in the repo):** the struggle trio can be posed in `?charlab` by wrapping drawHumanMesh
  through `__fix111.ev` and setting `HH.ralenaMemory.gesture` (force, heave, rest). Rig signs: lz > 0 brings the left
  arm in, rz < 0 the right.
- **Open for Jessie:** the four "remembers the choice" lines and the belly thought are [G], awaiting their OK.

## Ralena's flashback, level 2, 22 Dec: BUILT (see docs/plans/RALENA-FLASHBACK.md "Level 2")

Jessie: "keep leveling up the Ralena flashback scene". This builds the three proposals still open in the plan.
- **It comes back broken (055zzzl):**
  - The blade cuts back in once (38.9 s, closer and louder).
  - The present cuts in once, drawn by 055zzzk: Lisuna's face from Ralena's seat, 2.75 s after she lets go, or at
    64.9 s if she fights to the end.
  - Each cut darkens the edges (one overlay) and draws the fog in.
- **Sound:** steps on shingle, an audible heartbeat, one blade sound, the surf falling away when the Pale come, and
  the supper fire in and out. The voices duck under the blade cut.
- **Ties to the night:**
  - Ralena's hand goes to her stomach at "Veiso si."
  - If the player watched, `story.belly16` is saved, and Lisuna thinks of it at home the next afternoon (about 15:00).
- **Research:** Ehlers & Clark 2000; Holmes, Grey & Young 2005 (hotspots). Sources are in the plan.
- **Tests:**
  - `tests/ralena-memory.cjs` PASSES, including the sound graph.
  - `tests/lisuna-talk.cjs` ALL PASS.
  - PART=memory (desktop, fought route) PASSES: flashes at 33.4 s and 39.0 s, all four sounds, no page errors.
  - Shots: qa/lisuna-cinema/memory-present.png, memory-blade-again.png and birthday-belly.png.
- **Not yet run:** DEVICE=iphone and RESIST=1 replays of PART=memory with these changes.
- **Open:** Jessie to check the morning thought's wording.

## Lisuna's voice in the opening film, 22 Dec: BUILT, tests/lisuna-opening-voice.cjs PASSES

- **What it is:** Jessie's 20 ElevenLabs takes (Keilan) are in `game/lisuna-opening.mp4`, under the English captions.
  - Takes: `tools/lisuna/voice/` (not deployed).
  - Cue sheet: `docs/scripts/lisuna/day-01/the-second-knock/elevenlabs.md`.
- **What changed:**
  - `tools/lisuna/score.py` measures the takes, makes each card as long as its line (at least 5 s), maps the old score
    onto the new cards, mixes her voice with the score stepping back, and writes `tools/lisuna/opening-cuts.json`.
  - `film.js` reads the cards; `render.cjs` passes them in.
  - The film is 93.9 s (was 66).
- **The game code is unchanged:** 055zzz4 plays the film to its end, whatever its length.
- **Tests:**
  - `tests/lisuna-opening-voice.cjs` PASSES: every take is heard where its caption is (correlation 0.65 to 0.99),
    the film's length matches, and in the game it plays with sound, B skips, and the end hands over. No page errors.
  - `tests/lisuna-film.cjs` (Mateo's film) passes.
- **Rebuild:** docs/LISUNA-OPENING.md.
- **Open:** *ilmilmatavi* ("fifty", take 03a) still awaits Jessie's approval.

## Autosave that survives the game closing, 22 Dec: BUILT, PART=save PASSES

Jessie: "add checkpoints that autosave because the game will kind of close a lot and I'll lose progress. It kind of
already does that, but make it better."
- **Already there:**
  - The founder's world saves every 25 s, and on hide and pagehide (`bgSave`, 007).
  - Lisuna's act saves at story checkpoints; her open days every 45 s and at plans (055zzzp).
- **New:** `source/main/055zzzze-autosave.js` (HH.autosave16).
  - Lisuna's act saves the moment the game is hidden, frozen (Chrome freezes and discards background tabs on
    low-memory Chromebooks) or closed, through her own checkpoint. The checkpoint swaps the founder back in.
  - A plain world save during her act (`bgSave` on hide) goes to her checkpoint instead. It used to call `saveGame`
    straight, which writes `P` and the body as they are, so it could store Lisuna's position over the founder's.
  - Her open days also save 1.5 s after a kill, a delivery, a sale, a refused trade or a stage card.
    - Hooks: 055zzzy `keep()`, 055zzzzc `judge`.
    - The open days hand over their `save()` on every frame (055zzzp).
  - The founder's world also saves on Chrome's `freeze` event.
- **Test:** `PART=save` in tests/lisuna-cinema-play.cjs passes with no page errors. It checks: the kill is in the save;
  hiding saves where she stood (within 1.5 m); the founder's saved `P` never changes; the world save is routed.
- **Not covered:** a crash while the page is visible and in front (iOS ending it for memory) sends no event. That case
  relies on the 45 s timer and the event saves.

## Performance on iPhone 13/14 and old Chromebooks, 22 Dec: STARTED, UNTESTED

Jessie: "make sure performance is amazing on iPhone 13 and 14 and chromebooks even the old ass ones."
- **Already there:** iPhones and Chromebooks with 4 GB or less, or 4 cores or less, start in phone mode (051).
- **New, not yet run to the end:** `PART=perf` in tests/lisuna-cinema-play.cjs.
  - It stages her Day 2, runs the real render loop, slows the CPU (THROTTLE; 6× on `DEVICE=chromebook`, 2× on
    `DEVICE=iphone`), and walks and looks around for SECS seconds.
  - It writes frame milliseconds (p50, p90, p99, max) and the top functions by self time to `qa/perf/<device>-x<rate>.json`.
  - The first Chromebook run was stopped before it finished.
- **Seen in code:** the cinema layer that draws her island (`c117Put`, `c117TRS` in 031) makes a new object and new
  matrices for every item, every frame. The rot flies add more. Pool them if the profile shows it.
- **Next:** run `DEVICE=chromebook PART=perf`, then `DEVICE=iphone PART=perf`. Fix the top costs and measure again.

## Animals rot (21 Dec late): built, PART=rot PASSES

From the voice call ("extending the full rotting to animals": "Yes"). `source/main/055zzzzb-animal-rot.js`,
`HH.animalRot16`.
- **What it does:** any `carcass72` ent (goat, kid, lizard, any animal) gets an adapter record (`e.rot16a`) and is
  aged by ROT16's own `decay()` and `lookOf()`, once a real second. The coat is tinted from that look (green, dark,
  bone, or leather if dry), the bloat swells it, and the remains sink. Goats tint through `GOATCOAT82` as well as
  `FCOAT72`, both restored after each draw.
- **Marks:** in the main world the stain and flies go through `drawProps:filter` like ROT16's. In Lisuna's island
  they go through the cinema layer (`c117Marks()`, called from 055zzzy's `draw`), and the stain is tilted to the
  slope. The instanced box stood up on end there.
- **Lisuna's island does not run the main tick.** The pass also runs from a `render()` wrapper when the tick has not run
  for 2 s.
- **Hunt links (055zzzy):**
  - `corpse()` and `kill()` set `e.k16` to the kill record, and the rot is saved on it (`kills[i].rot16=[add,dry]`,
    optional).
  - `rotCheck()` gives one thought per stage within 14 m, flags `told['rot'+i+stage]`.
  - `debug().kill(e,how)` was added for tests.
- **Test:** `PART=rot` kills a goat, walks off, steps days with `ROT16.decay`, stands 2.7 m off (past the pick-up
  reach) and checks the stages, the drawn count, the flies, the thought and the record. Screenshots:
  `qa/lisuna-cinema/rot-{bloat,active,remains}.png` (looked at: the goat darkens, then greys to bone; the stain lies
  flat).
- **Regression on 21 Dec:** PART=eye, PART=stones and smooth-frame.cjs all pass, with no page errors. The eye test's
  `standBy` now also tries 16 m and 12 m, after one run found no clear 22 m spot.
- **Not done:**
  - no witness reactions to a rotting animal yet (the ROT16 "found and told" path is for people only);
  - guirres do not visibly feed on it.

## Hunt, 21 Dec evening: PART=stones passes in full

`PART=stones` passes with no page errors: stone a goat, finish, shoulder, deliver, supper, then a lizard hit, left, and
the "someone always finds it" thought. Fixes:
- **Swept hits.** Stones are tested along each substep's path. A lizard is aimed at .06 m up and hit within .12 m.
- **Hold timing.** A hold counts at most .05 s per frame, so one slow frame (a phone hitch, a test screenshot) cannot
  turn a tap into a hold that starts dressing the goat.
- **The lizard test stands on a clear side.** A rock lip between her hand and the lizard stops the stone; that is
  correct play.
- **`HH.openHunt16.trace().shot`** gives the nearest pass to the target, why the stone stopped, and the target's
  height.

"Clock stuck" flake (line ~283, before any part's steps): explained and fixed on 21 Dec late. On software GL the first
frames after staging can stall while meshes and shaders build, so the clock had not moved within the fixed 0.4 s. The
test now waits up to 20 s for it to move; a truly stuck clock still fails. After the fix, PART=stones and PART=eye both
passed first time. One earlier run also missed the "Finish it" press with the goats already running; it did not repeat.
