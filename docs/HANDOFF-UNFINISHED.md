# Taking over, 25 December 2026, 04:45 UTC

Jessie asked for everything unfinished to go to a side branch, with instructions for the next agent. This is that page. Nothing here is on `main`.

- **Branch:** `claude/quirky-shannon-679xsr`. `main` is still at `4ba966b` (the story note about Pale children).
- **Work has stopped.** Every maker and test run was stopped at about 04:40. Nothing is running anywhere.
- **What this branch adds to `main`:** Oswin Reed, built into the game (one fault left), and the folder `handoff/2026-12-25/` with every other piece as plain copies. **Nothing in that folder is loaded by the game.**
  Delete each part of it when its piece has gone in, and the folder before the last push to `main`.

Read first: `CLAUDE.md`, `docs/CLOTHING.md`, `docs/HANDOFF-LIVE.md`, the briefs in `docs/briefs/`, and `handoff/2026-12-25/team/CREW.md` and `team/creator/JESSIE.md` (Jessie's words on the crew and on the creator).

## The six crew heads (26 Dec 2026, 14:35): sculpted, not in the game yet

- **What is here:** the sources of the six heads (`tools/people/cast/{fray-tomas,battista,ines,arkaitz,samuel,diego}.py`), what they share (`tools/people/company.py`, `beards.py`), nine new hair styles (`tools/hair/styles/`), the changes to the shared tools and to four modules as a patch on `f9081ef` (`handoff/2026-12-26/crew/tools-and-code.patch`), and everything learned on the way (`handoff/2026-12-26/crew/NOTES-heads.md`). The built files are not here: they are made again from these with the steps in `tools/people/README.md`.
- **Seen:** all six in the character lab, front, three quarters, dusk, midday, moving, beside Mateo and Gil. No game test, no phone.
- **They stay out of the game** (`ONLY` in `055zzz7k`) until each has a body of the right height and new clothes: in the old clothes the new bodies come through the cloth.
- **Found on the way:** the saved measures of Gil, Fray Tomás and Battista have a trunk 65 mm longer and thighs 85 mm shorter than the skeleton the game gives them. Gil is live with that. Find out why before their bodies are made.
- **Next:** measures written out again; own heights and builds; a point of light in the eye, the shade of the upper lid, teeth and tongue in an open mouth, folds that go orange (shared, for everyone); then clothes, Diego first.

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
