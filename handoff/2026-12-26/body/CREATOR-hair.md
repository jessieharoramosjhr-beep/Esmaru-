# For the creator of the heirs' time: body hair, skin details, states of the body

26 Dec 2026, helper D. Written for whoever builds `055zzz7g-made-draw.js` and `055zzz7i-creator-pages.js` (`handoff/2026-12-25/team/creator/PLAN.md` on the branch `claude/quirky-shannon-679xsr`).
It answers "Make sure that anything you build for him or for Gil is added to the character creations", and her answer 7 there: skin details, body shape and hair may not be dropped. **Built** = works today. **To do** = is still to be made.

## 1. Body hair
Where: page **Hair**, a row under the beard called "On the body". Men from 16; women from 16 with their own range. A person under 18 is never shown bare: for them only forearms and shins are shown on the page.

**The recipe**, optional like all of `dna.face16` (whole numbers, old saves without it are fine):
```
body: { kind:"middle", much:60, long:100, thick:100, tone:-1 }
```
| Field | What the player sees | What it does |
|---|---|---|
| `kind` | photos: none, forearms and shins only, breastbone and line, whole chest, chest and back | how much each of the eight places gets (table below) |
| `much` | "less to more", 0 to 100 | `BODYHAIR16.look(name, {much: n/100})`: fewer hairs are drawn, evenly everywhere. **Built** |
| `long` | "cropped to long", 30 to 160 | `look(name, {long: n/100})`. **Built** |
| `thick` | not shown; follows the hair of the head (60 to 130) | `look(name, {thick: n/100})`. **Built** |
| `tone` | -1: like the hair of the head | nine numbers: trunk, limbs, tips (red, green, blue each), in linear light; `look(name, {tones: [...]})`. **Built.** From the head's root colour in the recipe: each of `[r,g,b]/255` to the power 2.2; trunk x1.0, limbs x1.35, tips x2.6. Grey: the chest goes grey with the beard, arms and legs ten years later [G] |

The eight places a `kind` sets, as they stand in `tools/hair/body.py` (`WHO['where']`; Mateo is the first column):

| | Mateo | forearms, shins | breastbone, line | whole chest | chest and back |
|---|---|---|---|---|---|
| chest | 1.40 | 0 | .7 | 1.8 | 1.8 |
| belly | 1.75 | .15 | 1.2 | 1.8 | 1.8 |
| pit | .75 | .7 | .75 | .9 | 1.0 |
| back | .90 | 0 | .3 | .9 | 2.6 |
| upper | .80 | .3 | .5 | 1.0 | 1.6 |
| fore | 1.15 | .8 | 1.0 | 1.3 | 1.4 |
| thigh | .72 | .4 | .6 | .9 | 1.0 |
| shin | .92 | .8 | .9 | 1.1 | 1.2 |

Only the first column has been grown and looked at; the others are starting numbers [G].

**How it reaches a made person.** The hairs of a file are tied to the triangles of one body. PLAN.md section 2 makes every body out of **one finished body**, so one file per `kind` for that body serves everybody: `$B tools/hair/body.py <that body>` once per kind, four files of 100 to 400 KB, one in memory at a time.
Height, fat, muscle, hunger need nothing more: the hairs are set on the skin as it is at that moment (`build()` in 055zzz7r). **To do:** `take(name)` reads `<name>-bodyhair.bin`; give it an address per person (`entry.hairFile`), and let a finished body with other points refuse the file as it does now (`J.points`).
**To do:** a `kind` finer than whole files: the twelve parts are drawn one by one, so a number per part in `draw()` (`many`) could leave out the back or thin the chest without a new file.

First person: `BODYHAIR16.arm` puts hairs on the forearm and the back of the hand he sees himself. It is switched on for Mateo only (`his16` in 055t); for a made man with `kind` other than none pass his entry there.

What must not happen: hair on the Keilan as a mark of a people. They get the same row as everybody, starting at "forearms and shins only" or "none" [G: no source about the body hair of the people of the islands was looked for or found].

## 2. Skin details
| Detail | Where it is made | For the creator |
|---|---|---|
| moles, freckles | `BODY.moles`, `.freckles` in the person's cast file, painted by `tools/people/body_paint.py` | recipe `skin.mo`, `skin.fr`. Painted offline: **to do** as small marks laid over the skin at the bake in the browser (C's bake has a place for freckles, moles, scars) |
| sun and shirt line | `BODY.tan`, `.dust` | recipe `skin.su`: one picture "how brown this place gets" (neck, V, forearms, hands, feet) for the shared body, multiplied in. **To do** |
| scars | `BODY.scars`: limb, side, places along it, width, depth, paleness | three places and three ages to choose from on the Skin page; each has a story line. **To do** |
| veins, tendons, folds | `BODY.veins`, `.folds`, and `form.npy` (relief of the lean body) | not a control of their own: more with muscle and age, less with fat |
| hands | one sculpt for men, one for women, now with real nails (055uz, `tools/hands/bake-hand.py`) | nothing to choose at first. Later "working hands, fine hands" = the strength of the relief and dark nail edges. **To do** |
| the skin of hand and forearm in one tone | `HANDSKIN.fit({ sk, ring, rim })` | a made person passes the tone of his skin as `sk`; `rim` closes the wrist whatever the build. **Built** for a body that has no hands of its own |

A tone chosen on the Skin page has to go to four places at once, or the hands look borrowed: the body's picture, `sk` and `ring` of the hands, 055t (first person: `tones(...)`), and the body hair (above).

## 3. States of the body
These are not choices on a page; life makes them. The creator shows them only as "where the heir begins" (fat, strength) and must not break them:
- fat, starved, strong: `ALVARO_BODY` (055zzp) with the layers `L_fat`, `L_thin`, `L_strong` of the body file; hair, clothes and wounds follow. **Built** for Mateo's body.
- wet: darker, shining skin with drops (LEADSKIN16); body hair clumps and lies down. **Built.**
- dirty, bloody, dead: `dirt`, `blood` given to skin, hands and hair alike. **Built.**
- the hair of the body does not grow or get cut in play. **To do** if wanted: `long` could follow the weeks the way BEARD16 does.

## 4. To check when it is joined
- `tests/body-hair.cjs` with a made man in place of Mateo: every root within 12 mm of a point of his skin, fat and starved.
- a pale, a brown and a very dark skin: dark hair on dark skin must still show by its shine, not as grey dust.
- eight bodies side by side with `much` 0, 50, 100: nobody looks furry at two metres.
