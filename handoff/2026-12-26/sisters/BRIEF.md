# NEWEST, 25 Dec 23:50, wins over everything below: THE SISTERS SWITCH FACES (Jessie)

Jessie, after seeing your pictures: "Switch their models, in the story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks".

- **Hesa** gets the face, skin, eyes, brows and hair that were made as Tavi: the long OVAL face, lighter brown, very full mouth, loose waves with a braid at each side tied behind.
- **Tavi** gets the face, skin, eyes, brows and hair that were made as Hesa: the broad ROUND face, deep brown, brows that nearly meet, the low bun with two bone pins.
- **What stays with each person:** name, age, castId, slug, voice, her own height and body (`people2/<slug>.json` and `shape()` in her cast file: Hesa the taller, Tavi the slighter, whom others carry), and her clothes (Hesa blue with apron and girdle; Tavi red, no apron, the PAPER in the left hem). So
  the gowns go on being sewn on the bodies they are being sewn on now. If Jessie wants the bodies switched as well, the lead says so here.
- **WHO DOES IT, and when: the JOINER, first thing, once.** The two makers finish what they are doing under the names as they are now, so nobody switches twice. How: in `tools/people/cast/hesa.py` and `tavi.py` exchange FACE, SKIN, full_lips, marks (and the helpers it calls), body, LOOK and HAIR, and keep each
  file's own `shape()`; rewrite both doc strings to match; mind what is tied to a body (heights in `marks` are face heights of the base; `body()` marks follow arm, elbow, wrist). Then `$S/sis/person.sh hesa` and `$S/sis/person.sh tavi`, one after the other. It is done when hesa.py says `style='waves-plaited-back'`,
  tone (123, 80, 52), and tavi.py says `style='low-bun'`, tone (98, 62, 39), and the lab shows it. Hesa's loose hair has to lie over HER gown and apron straps, Tavi's neck is bare now: check collar, nape and shoulders on both.
- At 24 the oval face must not look younger than her sister's: if it does, a little less child in it (`head/head-age-decr`), a little more in Tavi's.
- **Whose eyes choose:** it is Gil who picks Hesa for her looks. Nothing in light, camera, pose or text may say that the game thinks one of them beautiful and the other plain. Both are made with the same care. The lighter one is not "the pretty one" in any text of ours.
- Every text that describes them (docs/THE-SISTERS.md, docs/research/two-sisters.md, docs/research/CASTILIAN-DRESS.md line on bun and waves, docs/research/PEOPLE-LOOK.md, the briefs' JSON, comments, test rows) says it the new way round, with Jessie's words.

# Hesa and Tavi: their new models and their own clothes, into the game

Tree: `$S/wSis` (a git worktree, detached, on the newest `main` with Mateo's model). S=$S. Never touch another tree (`w*`, `by`, `hg`, `hl`, `cx`...). Do not commit, do not push: the lead does.
Read CLAUDE.md's rules (they are in your context). No model identifiers, no personal details, no `__pycache__`, nothing out of `$S/ref*`, `$S/lm` in the tree.

## What Jessie asked (25 Dec 2026, their words; Jessie is "they")
- "I want you to make new character models or new 3D models for the way that you made for Lizuna's people and for Lizuna as well. But just use them as like the basis to how they're gonna look. Like, don't actually use the model as a base because those look like shit. But like, use like the features and stuff like that."
- "Start leveling up their clothing as well. Start with Mateo, Gil, Hesa and Tavi first"
- "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of interacting with the skin the way real fabric would."
- "I want photorealism, not just realism." "the characters in the mission should look just as good as the main character. Everybody should be a main character in their own way."
- None of the Keilan look white: features as well as skin. "There should be variations." Arms never stick up or out: "extremly natural".
- The art brief: "Hesa and Tavi look like sisters."

## Who they are (docs/THE-SISTERS.md, docs/research/two-sisters.md)
Sisters, islanders, granddaughters of Soren Moss, taken by a ship at ten and seven, fourteen years servants in Castilian houses, now back on the men's ship. **Hesa** 24, taller, deep brown, broad round face, brows that nearly meet, hair in a low bun; watchful, she looks at hands
and mouths more than at eyes; she is autistic and nobody has a word for it; never blank or sad because of it. **Tavi** 21, slighter, lighter brown, long oval face, wide-set tired eyes, very full mouth, long dark waves; quicker, more open. Written with care: their clothes say "of a good
house", never "in chains", never pity, never pretty for the player. Nobody is ever drawn undressed; no breast shows through linen.

## What exists already (last night's work, never seen in the game)
- `/home/user/Esmaru-/handoff/2026-12-25/people-and-crew/files/tools/people/cast/{hesa,tavi}.py`, `.../tools/hair/styles/{low-bun,waves-plaited-back}.py`: faces settled, skin, marks, hair. Copy them into the tree. The tools have moved on since (skin.py, faces.py, pack.py, 055zzz7a): what no longer fits is adapted, not the tools.
- Their bodies: `/home/user/Esmaru-/handoff/2026-12-25/bodies/{hesa,tavi}.npz`. Their state notes: `$S/team/hesa/STATE.md`, `$S/team/tavi/STATE.md`; offline pictures there (`h2.jpg`, `f1.jpg`, `f2.jpg`): look at them first.
- The game's old people: `$S/people2/{hesa,tavi}.json` (dumped: size, bones, clothes; big files, never print them).
- Gown patterns, dyes, wear, order of dressing: `/home/user/Esmaru-/handoff/2026-12-25/team/castilian/PATTERNS.md`, sections 0, 10, 11 (Hesa blue with apron and leather girdle; Tavi red, no apron, the PAPER sewn into the left hem). Research: `docs/research/CASTILIAN-DRESS.md` section 5 to 8.
- The clothes engine is built: `source/main/055zzz7k-wear.js` (WEAR16) already looks for the sets `hesa-day` and `tavi-day` (`WHO`). Tools: `tools/wear/README.md`; worked examples `tools/wear/sets/{gil-day,mateo-day,try-gown}.py`.
- How a person of the crew came in: `gil` in `OWN` of 055zzz7b and 055zzz6zb, `slug()` in 055zzz6zb (castId), `ONLY` in 055zzz7k, `tests/gil.cjs`. Hesa's castId is `orig.two1125-hesa`, Tavi's `orig.two1125-tavi`: slugs `hesa` and `tavi`.

## The machine
Four cores, 16 GB, shared with other helpers. **At most one browser and one `skin.py`/`cut.py` of yours at a time.** `. $S/sis/env.sh` first in every shell call (sets B, ESBUILD, MESHOPT, WEAR_WORK, WEAR_BODIES...; goes into the tree). Build: `python3 build.py`, then `node --check game/hollow-hearth.js`.
Put long commands in the background and poll them; a call may last ten minutes at most. Do not rebuild while a browser test of the other helper runs in this tree: ask the file `$S/sis/busy` (write your name into it while a browser runs, delete it after).
Keep a state file `$S/sis/<your part>.md` up to date (what is done, what is next), so another can take over.

## Decided on the way (the lead, 25 Dec 23:10)
- Both bodies take natural hips (113 and 101 cm) through `shape()` in the cast files: `$S/sis/HIPS-for-the-models.md`. The old model's hips are not carried over. The game's bodies and the bodies the gowns are sewn on must be the same.


## NEW ON MAIN, 26 Dec 00:10 (written by the lead; read this before you call your piece done)
`origin/main` is now `bf254c2` (another of Jessie's sessions). Do NOT move your tree to it: the lead does that when you end. What changed, so nothing you write goes against it:
- Shared files changed there: 055zzz7a, 7b, 7c, 7d, 055zzza-aulinai, 055zzzk-birthday, 055zzz7-lisuna-body, 031, 014, 023, INDEX.md, docs/HANDOFF-LIVE.md. Keep your own changes in them small and in one place, and list each one in your report (file, line, why), so they can be carried over.
- Light: TLIGHT16 (055zzzzzy) now sets shade, fire shadows and the eye for the whole game. Your pictures will come out a little different there.
- **Himal is the Keilan burial ground** (docs/BURIAL.md on main; HIMAL16, 055zzzzzz): on high ground above the sea, outside the village. The Keilan carry their own dead there. A churchyard is only for settlers, or if the Keilan convert. Never write "churchyard", "cemetery" or "headstone" in a Keilan line or cue about their own dead.
- **Jessie, 25 Dec:** "I don't think dead people can turn into pale ones, like you have to die with the infection"; "Saying their name also isn't like some magic "I'm me again" it kind of reminds them of their humanity but they are still pale". So nobody brings a Pale One back by a name, by hair or by a braid.
- Open rings of stone at Himal stand for family who still walk in the caves (story made there, no yes from Jessie yet). Keeping hair long for someone who turned Pale is the same thought; do not lean on the rings in a line.
- main = 71f7c14 (26 Dec, 02:17): skin light mended, Lisuna's new body and clothes, Mateo's growing hair. Merge that before you hand over.

## The gowns: what to look for when joined
- (lead, 26 Dec 02:32, from `gown/t2.jpg` and `gown/live/x1.jpg`) The folds and the weight are right now. Still to see and mend before it is done: (1) Hesa's calf stands through the skirt at the back in walk 7, 11, 17, 19 and in run 11 to 19 (the cloth behind has to give way to the heel as it does in front of the knee, and nothing under the skirt is drawn where the skirt covers it); (2) small waves like water across the seat in run 11, 15, 17: cloth lying on the body does not flutter, only what hangs free below the hip; (3) thin black slits along seams near the hem (Tavi run 11, 15, 21); (4) both hands stand out stiffly with spread fingers in the walk. Look at them once more in the wind and going downhill.
- LEAD, 04:55: `tools/wear/pack.py` on `main` gets a function `cuffs()` (called in `write` only when a set has `CUFF = '<cloth>'`) for linen that sticks out at a wrist. Merge it with your changes to pack.py; the gowns' shift sleeves may use it.

**LEAD, 06:10, 26 Dec: `main` moved to `f9081ef`** (first-person sleeve; it is live). What touches you: `tools/wear/pack.py` has `cuffs()` (a set may name `CUFF`), the dyes in `tools/wear/sets/mateo-day.py` and `game/characters/wear/mateo-day.json` are new (keep them when the set is packed again), `055zzz7k-wear.js` `some()` leaves out a group another covers when only the arms are drawn, `055t-hands.js` has the own-sleeve hooks and drops a fist's kept elbow, new module `055zzz7t-own-sleeve.js`, new test `tests/own-sleeve.cjs`, `tests/hands.cjs` PART=pad starts through `wild-arrivals.cjs`. Merge `origin/main` into your tree before the final hand-over; build again; take main's QA pictures on a conflict.
