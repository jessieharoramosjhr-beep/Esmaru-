# Taking over, 26 December 2026, 16:15 UTC

Jessie, 26 Dec: "Wrap up and push to side branch with instructions for another agent to take over". This is that page. The page of 25 December follows below it and still holds for Oswin, the fold, Lina and the creator.

- **Branch:** `claude/quirky-shannon-679xsr`. The pieces below were built on `main` at `f9081ef` (Mateo's own sleeve in first person); none of them is on `main`. **`main` has moved since:** `b3a341b` (another session: the inside of the houses, the closet, captions only for what somebody says) and `5dbb20a` (the note on Diego's hand). Merging it into this branch clashes in `docs/HANDOFF-LIVE.md`, `055zzzc-lisuna-days.js`, `055zzzp-open-days.js`, `qa/true-light/skin-noon.jpg` and the built game. That merge has not been made.
- **Nothing is running.** Every maker was stopped at 15:50, and the last test ended at 17:01 UTC. No new feature was begun after that.
- **Never merge this branch into `main` as it is.** It holds six unfinished pieces, Oswin's leftovers and the `handoff/` folders. Ship one piece at a time (see "How to ship a piece").
- Jessie plays the live game from `main`, on a phone. Their standing go-ahead: "Continue, push each one to main when it's done". Finished means built, tested on the virtual controller, and its pictures looked at.

Read first: `CLAUDE.md`, the briefs in `docs/briefs/`, this page, `docs/HANDOFF-LIVE.md`, then the folder of the piece you take, in `handoff/2026-12-26/`.

## The six pieces at a glance

| # | Piece | Commit | Made on | In this branch's game? | State |
|---|---|---|---|---|---|
| 1 | Lisuna's hair length and cutting it for her dead | `a447e8a` | `f9081ef` | yes | plays through; **three pictures still fail** |
| 2 | Mateo's photoreal body, linen, body hair | `30539cf`, `b22acee` | `f9081ef` | yes | joined and tested; **not read by fresh eyes** |
| 3 | Living eyes and open mouths, for everybody | `13a93d0` | piece 2 | yes | seen in the lab; **tests pass; not looked at by night or by a fire** |
| 4 | Hands of their own (Diego's lost fingers, Inés's burn) | `2d9be63` | piece 2 | yes | **unfinished, one check fails** |
| 5 | The six crew heads; everybody's own measures; Gil's skeleton | `276a005` | `f9081ef` | yes | heads and measures done; **no bodies, no clothes** |
| 6 | Hesa and Tavi: new models, faces switched, gowns | `fe15533`, in a bundle | `9ba75c8` | **no** | played through; **not reviewed, not merged** |

Pieces 1 to 5 are joined here, and `game/hollow-hearth.js` is built from all of them. It opens on the title with no error. On the joined build (26 Dec, 16:02 to 16:21) `smooth-frame`, `eagle-eye`, `mateo-model lab`, `own-measures`, `alvaro-outfit` and `people-look lab` (with `main`'s list of people, without Oswin) all pass, and I looked at the pictures of the last four. `story`, `dragon-tree` and the hair's parts were not run on the joined build.

## How to ship a piece

1. `git fetch origin main && git checkout -B ship origin/main && git merge --no-commit --no-ff <commit>`. Pieces 3 and 4 stand on piece 2 and can only go after it.
2. `game/hollow-hearth.js` always clashes: take either side and run `python3 build.py`. Where source files clash, the answer already worked out is in this branch's join commits (`1f7b8b2` hair, `cb0712f` body, `67fbce4` eyes, `a84e09f` hands, `b11e7ab` crew): `git show cb0712f:source/main/055zzz7a-lead-skin.js`.
3. Run the tests named under the piece, then `story` (`SEED=905357006`), `eagle-eye`, `smooth-frame`, `dragon-tree`. Look at the pictures at full size.
4. Run the brief pages once: `python3 tools/briefs/lead_page.py <json>` (the file is named under each piece). Update `docs/HANDOFF-LIVE.md`.
5. Commit, push to `main` without force, check with `git ls-remote`. Then merge `main` into this branch and send Jessie pictures.

**Order I would take:** hair (closest, and it is what Jessie asked for in most detail), Mateo's body, eyes and mouths, the sisters, Gil's skeleton, hands, then the crew's bodies and clothes one person at a time.

## 1. Lisuna's hair length

- **What it does:** she can wear any style at the length she has. She cuts it only when one of her people dies or goes missing. Somebody asks her, and yes or no changes what follows. Rules: `docs/HAIR-AND-LOSS.md`. New modules `055zzz7f-hair-length.js` (HAIRLEN16) and `055zzz7u-hank.js` (HANK16, the handful of real hair she cuts).
- **Three pictures stop it from shipping** (a fresh reader's report, `handoff/2026-12-26/hair/REPORT-reader.md`):
  1. "All of it": the blade and the cut are hidden behind her fist and jaw. A mender had begun: `SHOTS`, `LENS` and `cutLens` in 055zzz7f stand the lens in front and further off, and the gap opens wider. **Not solved:** in the newest picture (`hair/pictures/mender-latest.jpg`) the blade is still behind her fist.
  2. "My hair" after dark: no lamp, so blue-black hair on black and orange skin. `see()` in 055zzz7f needs the warm fill the cut has.
  3. On an upright phone, whoever holds the end of the hair has no head in the picture. `twoUp` in `SHOTS` is meant to mend it. **Never looked at.**
- **Also seen, smaller:** grey roots and parting; ornaments beside the braids at 35 cm; "Pin the braid up" doesn't look pinned up; 8 cm hair is a block; a fin of hair after the shoulder cut; hair in her lap reads as part of the sash; the handful is lost at dusk; Ralena's white hair is too bright by lamp.
- **Tests** (`tests/hair-length.cjs`, by `PART`): all thirteen parts passed before the mender's edits, and `hair-set` too. After them, on 26 Dec at 16:00, on the piece by itself: `yes`, `saves` and `story` pass. The other eleven parts have not been run again.
- **Tools for close pictures of the cut:** `handoff/2026-12-26/hair/tools/` (`M.js`, `run.sh`, `sheet.py`).
- **Brief pages:** `handoff/2026-12-26/hair/update-2026-12-26d-hair-length.json`; add HANK16 to it and move it to `tools/briefs/`.
- **When it ships, tell Jessie:** the mourning customs behind it were seen only in search results, not read at the source.
- **A note for later, not to build now:** a close-up on "You cut it." (Jessie: "Or just write a note"). Ralena cuts her braid if Lisuna goes missing (Jessie said yes); not built.

## 2. Mateo's body

- Jessie: "Fix his body model (s) to fit that photo realism". The sheet to match is `docs/concepts/mateo/body-sheet.png`. **They were promised pictures of him beside the sheet when it goes live.** Before and after: `handoff/2026-12-26/body/before-after.jpg`; also `qa/mateo/body.jpg`, `linen.jpg`, `body-hair.jpg`.
- **Everything about how it is made and why:** `handoff/2026-12-26/body/JOIN.md` (written to go into `docs/HANDOFF-LIVE.md`; its TESTS, FAULTS and NEXT lines are filled from this page), `LEAD.md`, `NOTES.md`. Research: `docs/research/BODY-ANATOMY.md`. All of him in one go: `tools/people/mateo.sh`.
- **Tests on earlier builds of the day:** wear, eagle-eye, smooth-frame, mateo-model (lab and game), river-bath, own-sleeve, mateo-linen, hair-cuts all passed. On its last build (26 Dec, 16:01 to 16:30) `body-hair`, `story`, `mateo-body` (27 checks), `own-sleeve` and `mateo-model lab` pass. `alvaro-outfit` failed one line ("dirt 0 is drawn as 0.8"). The game was right and the test wrong: `hyg107Wash(P,'water')` only begins the bathing scene, and the stains go when it finishes. The line is corrected on this branch (not in `b22acee`: take `tests/alvaro-outfit.cjs` from here) and the whole test passes on the joined build (17 checks, 26 Dec).
- **Known faults:** small dark creases in his bare armpits with the arms at 150 to 180 degrees; a ragged edge over the shoulder blade behind; two or three red flecks under the right coat sleeve; coat sleeves crumple with the arms up.
- **To check, eyes:** at his reflection his eyes look narrower and paler, with less blue, on the joined build than on the body piece or on `main` (`handoff/2026-12-26/eyes/reflection-joined-body-main.jpg`, left to right: joined, body piece, `main`; small pictures, blown up, and his head is turned a little differently in each). It may be the new lids or only a blink. Look close up, at the reflection, before the eyes go to `main`.
- **Settled:** his reflection with the cap off showed the old supplied outfit once (14:51). After the mend of 15:06 (clothes are no longer let go while the game stands still) he has his own on there, seen on the joined build.
- **Not run:** `dragon-tree`, a phone, a real graphics card.
- **Next:** two fresh readers (one for the pictures, one for the code), mend what they find, `tools/briefs/update-2026-12-26-mateo-body.json`, ship, pictures to Jessie. Then his usual clothes, cut again from Jessie's drawing (`handoff/2026-12-26/clothes/BRIEF-mateo-usual-clothes.md`, `docs/concepts/mateo/outfit-sheet.png`).
- **Joined by hand, look at it:** hair and body both changed how dark hair takes the light (055zzz6za). Mateo's head (`uEye`) keeps the body's way, everybody else the hair's way. Nobody has looked at him by night and by a fire since.

## 3. Living eyes and mouths

- A point of light in the wet of the eye, the shade of the upper lid, whites that aren't white, a lower lid that rises in a smile, teeth and tongue in an open mouth, folds that don't go orange. For everybody with a new model. Research: `docs/research/EYES-AND-MOUTHS.md`. Pictures: `qa/eyes/`.
- **Seen:** clearly better on Mateo, Gil, Lisuna, Ralena, Asha and Toma at midday. The last edit (the squeeze of the lids in a smile) was not looked at.
- **Tests:** on 26 Dec at 16:10: `people-look near` and `true-light` (`PART=skin`) pass; on the joined build `mateo-model lab` passes with them in. `gil` not run.
- **Next:** Hesa and Tavi and the six have mouths packed another way (`mouth_dark`, `throat` in `tools/people/`); the people made earlier would need packing again for the same dark at the back of the mouth. Look at everybody at night and by the fire.

## 4. Hands of their own

- `055vb-own-hands.js` (OWNHANDS16), `docs/HANDS.md`, `docs/research/WORKING-HANDS.md`, pictures in `qa/own-hands/`. Diego's two missing fingers, Inés's burn, the friar's ink, Gil's haft, Battista's pale ring band, Samuel's herbs.
- **Fails:** `own-hands`: "a point still follows the lost finger" (a point of the skin still hangs on a bone Diego no longer has). `tests/hands.cjs` was stopped half way: run it.
- **Decided (Jessie, 26 Dec): "Keep Diego's fingers as is, we'll write story around that."** Don't reshape them or give them back (`docs/DIEGOS-HAND.md`). The failing check is about how the skin is tied to the bones underneath: mend it only if the hand looks the same afterwards.
- **To look at:** streaks on Diego's forearm.
- Since the six aren't in the game yet, only Gil shows any of this to a player.

## 5. The crew, and Gil's skeleton

- **Heads:** the six are sculpted (`tools/people/cast/`), nine new hair styles, sheets for each in `handoff/2026-12-26/crew/`. Jessie has seen the faces and was asked to say if any isn't right; **no answer yet**.
- **Measures:** `055zzz7v-own-measures.js` (OWNSIZE16) gives each their own height, bones and build from `dna.bones` and `dna.build`. **They stand in two places, always change both:** `game/story/cast.json` and `CAST_JSON112` in `029`. Report: `crew/REPORT-measures.md`; the table in `crew/measures.md` belongs in `docs/research/CASTILIAN-CREW.md`.
- **Gil is live with a wrong skeleton** (a race in `tools/people/dump.cjs`: trunk 65 mm too long, thighs 85 mm too short). That is mended here, and it can ship by itself. The same stretch is still live for Ivo, Toma, Willa, young Ralena, Aulinai and Oswin, not touched.
- **Tests:** `own-measures` passes; `gil` in its quick form fails one line only because the voice files were left out of that copy. Not run: story, eagle-eye, smooth-frame, dragon-tree. The six stay out of the game (`ONLY` in 055zzz7k) until they have clothes.
- **Next:** 1) Gil alone to `main`. 2) Bodies of the six at their new measures: hair, skin, body and pack all have to run again (`crew/tools/person.sh <slug>`), with Mateo's new skin tools (`crew/BRIEF-bodies.md`). 3) Clothes, one by one: Diego, Inés, Battista, Fray Tomás, Samuel, Arkaitz. 4) The figures seen from far off.

## 6. Hesa and Tavi

- **Get it:** `git fetch handoff/2026-12-26/sisters/sisters.bundle refs/tmp/sisters && git checkout -b sisters FETCH_HEAD`. It is a whole commit on `9ba75c8`. It is in a bundle because it couldn't be joined here without real work, and a careless join would have broken the sisters' gowns or Mateo's coat. (In a shallow clone run `git fetch --unshallow origin` first: the bundle needs `9ba75c8`.)
- **The faces are switched as Jessie asked:** Hesa has the long oval face, lighter brown, loose waves with side braids, blue gown and apron, taller. Tavi has the round face, deep brown, low bun, red gown, no apron, slighter. Each keeps her name, age, voice and height.
- **Tests on its own build:** two-steps-out, sisters-home-play, sisters-look, gil, people-look lab, mateo-model lab, wood-play, story, smooth-frame, eagle-eye, dragon-tree, hands, holding-house all passed. `sisters-story` ("listen" is hidden) and `controller-carry-bath-clothing` fail, and fail the same way without this piece.
- **The clashes:** with `main` alone, six text files (`docs/CLOTHING.md`, `docs/HANDOFF-LIVE.md`, `docs/research/CASTILIAN-DRESS.md`, `INDEX.md`, `tools/wear/pack.py`, `tools/wear/under.py`). **With Mateo's body there are about thirty more, most of them in the cloth's shader in `055zzz7k`**, listed word by word in `sisters/clashes-with-the-joined-branch.txt`. Merge `game/characters/wear/sets.json` as JSON.
- **So choose:** ship the sisters first, on `main` as it is (few clashes), and bring Mateo's body on top; or the other way round. Either way, both have to be looked at again: Mateo dressed, bathing and with his arms up, and the sisters walking, sitting on the ground and lying down.
- **Not done:** two fresh readers never reported. To look at: a calf through the skirt in walking, ripples over the seat, black slits near the hem, stiff hands. Then `tools/briefs/update-2026-12-26c-sisters.json` (in that commit).
- **After that:** Hesa's head cloth, and *What She Said* (`docs/scripts/mateo/ash-vale/what-she-said/`), which waits for Jessie's read. **Jessie reviews how Hesa is written before anything of hers is built.**

## Not started

- Mateo's usual clothes cut again; the lord's outfit (planned, not made).
- The boxes in the village: metre-wide crates (`BID.crate`) and a pale cube near the well look like toys beside the new people.
- The heirs' creator and Oswin: see the page of 25 December below. Everything made for Mateo and Gil has to go into the creator (`body/CREATOR-hair.md` for the body hair).
- Two files are still numbered `055zzz7k`: rename one when the creator goes in.

## Jessie's words that bind all of this

- "I want photorealism, not just realism." "Everybody should be a main character in their own way."
- Models are new. The old ones only show features. Read the character briefs first.
- Clothes touch the skin "the way real fabric would". Movement comes from weight and anatomy; arms don't stick up.
- None of the Keilan look white, and there are variations. Ralena is 50, white hair slicked into one braid. Aulinai is pale; keep her brown model for flashbacks.
- Mateo: attractive, masculine, lean, never a bodybuilder; dark wavy hair at every length; blue eyes that can pass for brown; a goatee at the start.
- Lisuna didn't cut her hair for the twins: "she never knew them". It was at her feet, and she cut it when Aulinai went missing, in the woods, where Aulinai found it.
- Himal is where the Keilan bury their dead. Churchyards are for settlers and converts only. Saying a Pale One's name isn't a cure.
- Save every hairstyle, used or not.
- The references for Lina's and Mateo's faces are private. They aren't in this repository; don't ask for them here or describe them.

## Waiting for Jessie (ask few at a time, offer the default)

- Does Mateo or his crew share the wish for Pale women? Build nothing from `docs/PALE-CHILDREN.md` before the answer.
- Is any of the six crew faces not right?
- Is there a road where Mateo really helps Hesa?
- Battista's spyglass is a century early (default: he shades his eyes with his hand; `dark-path-intro.json`, `029`, `031`). His earring has no source from the 1400s.
- Who asks Lisuna about her hair (default: Willa)? Whom did Ivo, Lina and Bram lose? Two dates for the last ship don't agree.
- Asha: two braids or loose waves? Oren's mended coat? Tobin heavy or wiry? A nose ring for Lina? Soren's grey eyes?

## Things that cost time

- Pictures are drawn in software here: the first one takes one to two minutes. That isn't a fault. Run at most two or three browser tests at once on four cores.
- `story.cjs` needs `SEED=905357006`. `hair-set`, `lisuna-body` and `who-wakes` fail now and then on the live game too.
- `tests/people-look.cjs` on this branch still looks for Oswin, who is not in the game: that one line fails.
- Never `return` early in a vertex shader (`l116Patch` adds its line at the end of `main`). Never change the texts `uniform vec4 uGrain;` and ` c=mix(c,vec3(.135,.044,.064)` in 055zzz7a: 055zzz7d finds its place by them. Texture units 9 to 15 are taken (`docs/LIGHT.md`).
- `HH.on` takes only the owners listed in `CLAUDE.md`.
- The notes say `$S`: that was a scratch folder, and it is gone. What matters from it is in `handoff/2026-12-26/`. The people's working files (`.npz`, dumps) are made again with `tools/people/dump.cjs`, `mateo.sh` and `person.sh`; `tools/people/README.md` says what to install.
- `makehumancommunity/makehuman-assets` was refused to this session. We build without it: the base head and body are in `tools/leads/base`.
- Most research was read as search results only, because the pages could not be opened. The docs say where.

---

# Taking over, 25 December 2026, 04:45 UTC

Jessie asked for everything unfinished to go to a side branch, with instructions for the next agent. This is that page. Nothing here is on `main`.

- **Branch:** `claude/quirky-shannon-679xsr`. `main` is still at `4ba966b` (the story note about Pale children).
- **Work has stopped.** Every maker and test run was stopped at about 04:40. Nothing is running anywhere.
- **What this branch adds to `main`:** Oswin Reed, built into the game (one fault left), and the folder `handoff/2026-12-25/` with every other piece as plain copies. **Nothing in that folder is loaded by the game.**
  Delete each part of it when its piece has gone in, and the folder before the last push to `main`.

Read first: `CLAUDE.md`, `docs/CLOTHING.md`, `docs/HANDOFF-LIVE.md`, the briefs in `docs/briefs/`, and `handoff/2026-12-25/team/CREW.md` and `team/creator/JESSIE.md` (Jessie's words on the crew and on the creator).

## Since then (25 December, evening)

- **On `main` now:** Gil (`881a678`), Aulinai in Lisuna's outfit and "You cut it." (`88258cf`). Next to go there: the heirs, then Mateo. This branch has taken `main` in.
- **Oswin has to be put back in.** His changes to `055zzz7b-people.js` and `055zzz6zb-people-hair.js` made Pale skin in one way, Aulinai's on `main` make it in another, and both name the same switch (`uPale16`), so the
  skin's program would not compile with both. This branch now has `main`'s two files. His model, hair, tests and texts are still here. To bring him back, read `git diff 4ba966b 9ac0957 -- source/main/055zzz7b-people.js
  source/main/055zzz6zb-people-hair.js`: `oswin-reed` in both `OWN` lists and in `LATER`, `PALE16` in `fileOf` and `slug`, the neck's limits (`poseBones:pose@people16-neck`), the build for Aulinai (`settle`), and the grey light
  on chalk skin, which has to be fitted to `main`'s `uPale16` in `055zzz7a`. Until then he is drawn with the old body, and `tests/people-look.cjs` on this branch, which looks for him, fails.

## What Jessie wants now, in their words

- "Continue, push each one to main when it's done" (25 Dec). One piece at a time, each tested and looked at. Unfinished work stays off `main`.
- "I want photorealism, not just realism." "Everybody should be a main character in their own way."
- "Make sure none of these people look white." Check nose, lips, cheekbones, jaw, eyes and hair, not only skin. Aulinai and Oswin are Pale: chalk skin, the same features. "There should be variations."
- Clothes must rest on the skin "the way real fabric would". Movement: "extremly natural", from physics, gravity and anatomy.
- Mateo, Gil, Hesa and Tavi are **brand-new models**. The old ones only show what they look like; never load, wrap or bake from them. Mateo steps ashore in "his usual clothes".
- Never give a player one whole existing face in the creator unless they pick every part themselves.

## How the folder is laid out

| Folder | What it is | Made on |
|---|---|---|
| `fold/` | Oren's goat fold in real stone | `4ba966b` |
| `blood/` | blood and wounds on bare skin | `aa41670` |
| `creator/` | the heirs' character creator | `aa41670` |
| `people-and-crew/` | reshaped Keilan faces, Aulinai, Lina, Mateo, Gil, Hesa, Tavi, the clothes engine | `4ba966b` |
| `team/` | the makers' notes; `*/STATE.md` ends with each one's last step | |
| `scenes/` | scripts that open a scene and take pictures | |
| `bodies/` | the four built bodies (`mateo-newer-eyes.npz` has the better eyes) | |

In each piece, `files/` holds full copies at their real paths, `changes.patch` the edits to files that already existed, `BASE` the commit it was made on. `newest/` holds a maker's own working copy, **newer than `files/`**: use it where both exist.
Several pieces change the same modules (`055zzz6za`, `6zb`, `7a`, `7b`, `7c`, `7d`): apply the patches one piece at a time, never copy those files over.

The notes say `$S`. That was a scratch folder that is gone: `$S/team` is `handoff/2026-12-25/team`, `$S/work2` is `bodies`, `$S/crew/<x>/src` and `$S/ck/<letter>/src` are the `newest/` folders. `slot.sh` only shared one small machine between makers; run the command after it directly.

## 1. Oswin Reed: nearly ready, already in this branch

- **Done:** face, body, hair, chalk skin, a neck that stops at 40 degrees, and on the rope he moves as in Jessie's filmed "watch and tilt". See his section in `docs/HANDOFF-LIVE.md`.
- **The fault that holds him back:** at the treeline a stiff pleated sheet, the colour of his loincloth, sticks out about a metre behind his hips (`scenes/oswin-treeline-fault.jpg`). It has not been checked whether `main` shows it too.
  - Ruled out by measuring in the scene: his bones (all in place), the hanging cloth of `032` (he has none), CLOTH16 (switched off, still there), solid blocks (switched off, still there; the ground is flat). GARB16 skips anyone drawn as Pale.
  - **Next:** `NODE_PATH=$(npm root -g) node handoff/2026-12-25/scenes/oswin-draws.cjs <game folder> treeline osD`. It leaves out each thing drawn on him in turn and takes a picture. It started but gave no result. The scripts need their `OUT` path and the path to `tests/xbox-pad.cjs` set at the top.
  - The game only draws during a picture in these scripts, so measure after a `shot()`.
- **Then:** make `qa/people-look/oswin.jpg` (his brief pages need it), run `tools/briefs/lead_page.py` with `tools/briefs/update-2026-12-25-oswin.json`, write the results into his handoff section, push to `main`.
- **Tests, virtual Xbox controller:** `people-look` lab and supper, `keilan-look`, `story`, `eagle-eye`, `dragon-tree`, `smooth-frame` ALL PASS. `smooth-frame` first failed one line because the machine was too slow to answer; the second run passed. All of them ran **before** the last one-line change (`ph:pal.anim||0` in `055zzzc`), which only his treeline pictures have covered.

## 2. The fold's stone: built, not yet seen in the game

- `055zzzzzw-fold-stone.js` (FOLD16): wall laid stone on stone, boulder seat, stripped post, clay bowl, hide bandage. It builds and passes `node --check`. Only an offline preview was looked at.
- Small flaws: one cap stone stands up like an egg, light shows through some low joints, a flap at the bandage.
- **Next:** build; `scenes/foldlab.cjs` for numbers and errors; `scenes/oswin.cjs <game> fold` for pictures. The bowl also appears at supper, in Ralena's memory, at the mothers' stone, the tide pools and the first encounter: look at each. Then make `qa/fold/fold.jpg`, run the brief page (`update-2026-12-25-fold.json`), add a HANDOFF-LIVE section.

## 3. Blood and wounds on bare skin: works in the lab, not signed off

- Toma's wounds and blood are in his skin. Not run through: Oren, Ralena, Lisuna. Not looked at: elbows, night, the Pale, the dead.
- `tests/wounds-models.cjs` now takes a name (`toma-fen`, `oren-clay`, `mira-vale`, `lisuna`), one short run each, with the clock held still. **That version has not been run.** The older one left 49 red dots after washing, probably breathing between two pictures.
- `people-and-crew/newest/mateo-wounds/` has the same four modules as used for Mateo.
- **Next:** the four runs, look at the sheets, put them together as `qa/wounds/on-skin.jpg`, merge onto `main`, brief page (`update-2026-12-25-blood-skin.json`).

## 4. Faces that read as European, reshaped

- Ralena old and young, Willa, Soren, Aulinai pale and brown (`aulinai-before`, for flashbacks; keep it). Willa and Soren were called "nearly" by the checkers; Willa has a red patch under one eye. The last builds and pictures were waiting for a turn.
- **Next:** build each with `tools/people/person.py`, look in the lab by day and night, ship one by one. Aulinai needs her name in the `OWN` lists of `055zzz6zb` and `055zzz7b`, and `slug()` must send `dn.before16` to `aulinai-before`.

## 5. Lina Fen

- Her face follows a reference Jessie supplied, slim and grown old. **That reference is private: it is not in this repository, and must not be described or asked for here.** Hair: short, white, curly (`thin-curls`); the last version is final but was not yet seen in the lab.
- `team/lina-fen/curls.md` lists what ships with it. The row for the cast list is in `team/rows.json`, text for the look document in `team/people-look-lina.patch`.

## 6. Mateo, Gil, Hesa, Tavi: models and clothes

- Bodies are final in shape. Mateo's head has new eyes (`bodies/mateo-newer-eyes.npz`, not yet painted). Gil needs a full build and pictures; his hands need dirt in the creases (line in `team/gil/STATE.md`). Hesa and Tavi look right offline and have not been seen in the game.
- Mateo's look: dark brown curls to ear and nape, blue eyes, straight dark brows, beauty mark on his **right** cheek, warm olive skin. Sheets: `docs/concepts/mateo/body-sheet.png` and `character-sheet.png`. "Stylized, low-poly" on the sheet is overruled by photorealism. `docs/MATEO.md` still says left cheek and golden hair: correct it.
- Clothes: engine `055zzz7k-wear.js` and tools `tools/wear/`; the tailors had only begun. Mateo's module is `055zzz7l-mateo.js`, test `tests/mateo-model.cjs` (no finished run). Research: `docs/research/CASTILIAN-DRESS.md`, in `people-and-crew/files/`.
- **Two files are called `055zzz7k`** (`wear` and `heir-voice` from the creator): rename one.
- After these four: Fray Tomás, Battista, Inés, Arkaitz, Samuel, Diego.
  - 26 Dec: who the six are and how each looks is decided ([research/CASTILIAN-CREW.md](research/CASTILIAN-CREW.md)); one working sheet for each, with a first draft of the face file, the clothes layer by layer and the build order, is in `handoff/2026-12-26/crew/` (`COMPANY.md` first). **Nothing is built yet.** The heads are being sculpted now; then their own heights and bodies, then clothes: Diego, Inés, Battista, Fray Tomás, Samuel, Arkaitz. For Jessie to decide: friar bearded (default, as in the picture) or shaved; Battista's spyglass is a century early (default: a hand over his eyes).

## 7. The heirs' character creator

- Order: `team/creator/JESSIE.md` beats `PLAN.md`. Each maker's last step: `team/creator/state/A.md` to `G.md`.
- **Ship first, by itself:** an heir could carry the founder's stamp and be drawn as him. The cure is part 1 of `creator/newest/G/055zzz7j-heirs-face.js`; the daughter's test passed, `oldsave`, `son` and `before-daughter` (which must fail without the cure) had not finished.
- After that: the parts switched off, then child heirs, then everyone new. No whole play-through on the controller has been done.

## Waiting for Jessie

- Does Mateo or his crew share the wish for Pale women, or only other settlers? And the proposals in `docs/PALE-CHILDREN.md`. Build nothing there before the answer.
- Asha: two braids or loose waves? Oren's mended coat? Tobin heavy or wiry? A nose ring in bone or shell for Lina? Soren's eyes?

## Not started

Amara, Kellan, Bram, Nessa and Tobin's models; real clothes for Oswin, Aulinai and Lina on their own bodies; villagers; a real phone has not been tried for any of this.
