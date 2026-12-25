# Plan, engine first: a person made of parts

Design only. Nothing in the repo was changed, built or played for it. 25 Dec 2026.
Marks: **[M]** measured by me today in a scratch script (`engine-tmp/`), **[R]** read in the code, **[map]** from now.md, heirs.md, models.md or sims.md, **[G]** my design or a guess, **[?]** not checked yet.
Proof picture: `/tmp/claude-0/s/205418869059/scratchpad/team/creator/engine-tmp/guard.jpg` (plain test eyes, old painted hair roots; look at shape and skin only).

Jessie's words this obeys, newest first:
1. "Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"
2. "And then still be able to adjust the features and stretch them out to their liking like in the sims 4"
3. "reuse the hair styles, and facial features of all models in the game, interchangeably. Also different skin tones and yea basically level what have up tremendously"

---------------------------------------------------------------------------------------------------------------------

## 0. The idea in short

**A person is a recipe of about 400 bytes, `dna.face16`: whose eyes, whose nose, whose mouth, whose jaw, a skull mixed from 3 or 4 people, what was stretched, one skin tone, one hairstyle. One new module turns the recipe
into exactly the kind of entry the game already draws for its photoreal people.** Talking, blinking, blood, wet, hair movement, clothes and hands then work because they are the same code, not a copy.

Four things make it possible, all four tested today:

| Finding | Number |
|---|---|
| **One finished body becomes any body.** The coarse body the game already shapes (height, fat, muscle, starving, age) is carried over to the fine skin through the table the offline tool uses | 12 body pairs, women to men too: real difference 23 to 95 mm, left over .09 to .17 mm on average, under .5 mm anywhere below the collar, at most 6 mm in the smoothed band between neck and shoulder **[M]** |
| **Any head sits on any body** with a small neck table (243 loose points, 2,916 weights) | 6 heads on each of 4 bodies: no more folds than those heads have at home **[M]** |
| **Nobody whole.** A line of the person's own proportions is part of every recipe and grows when a face comes too near a real one | 1,500 random people and 1,220 "every part from the same person" cases, all ended at least 2.0 mm from each of the 11 heads tested **[M]** |
| **One skin, not patches.** Whole skin pictures mixed by part look like a quilt. One shared colour map, with only the pores and creases of each part, reads as one skin | seen by eye, first try against second **[M]** |

---------------------------------------------------------------------------------------------------------------------

## 1. The rule: never a whole person

In code, in one place (`MADE16.settle(recipe)`), run after every pick, every random mix, every child, every loaded recipe.

1. **Skull:** always 3 or 4 people, each between 12% and 45%. Picking a head shape from the photos gives that person 45% and no more.
2. **Anything the game makes** (first face, New mix, heirs, townsfolk): at most **2** features from one person, features from at least **4** people, and someone who gives 2 features gives nothing to the skull.
3. **Own proportions:** 14 lines (head width, height, depth; forehead height; chin height; jaw width; nose length and height; mouth width and height; eye spacing and height; brow height; cheekbones), drawn from the
   person's seed, each worth about .45 mm over the face, so all 14 speak and not only the skull. Nobody made is without them.
4. **Distance:** after best fit, over every third point of the front of the face, at least **2.0 mm** from every real head. For scale **[map]**: two real people differ by 3.2 mm on average, the same woman at two ages by 1.1.
   Too near: the own line turns away from that person and grows in steps of .08 mm, to 1.1 at most. If that runs into somebody else, the next line from the same seed is tried, up to 8.
   - Random people: 61 of 1,500 needed it. Every feature AND 45% of the skull from one person: bare .17 to .92 mm apart, after the rule 2.0 to 2.4 **[M]**.
   - Turning away alone was not enough: my first version got stuck on 1 face, between two people. With the second line none of 2,720 did; 30 needed it, 5 lines at most **[M]**.
   - Tested against 11 packed heads. Lina, Lisuna and Mateo were not among them and must join the check. Cost for each check: expected under 1 ms on a desktop [G, not timed].
5. **What the player sees when they pick everything from one person:** each pick is allowed, one at a time. The nose is that nose. The head, spacing and lengths settle over .4 s into someone else. In my pictures the result reads as a
   brother or sister, not as the person. No message, no refusal. Head height and depth count half as much as the other lines: at full, some test heads came out very long. The numbers above are with that in.
6. **Woman or man must be believable.** Without it, most of my test mixes looked like men. In what the game makes, skull, jaw and brows come from givers of the person's own sex, and the other parts more often than not. The player may pick
   anything. Tested, 600 women and 600 men from only 5 givers each: all at least 2.0 mm from every real head (149 needed the push), and two made faces differ by 3.1 mm on average, as much as strangers do **[M]**. More givers of each sex make
   this better, women first. A mix with more than 12 new folds (worst seen 21) is thrown away and drawn again.
7. While shaping by hand the rule does **not** move the face under the thumb. If a stretch heads back into a real person, the last bit gets heavy (step x .3 under 2.2 mm, x 0 at 2.0).
8. Mira and young Ralena count as one person. New people added to the game are added to the check by the tool, not by hand.

---------------------------------------------------------------------------------------------------------------------

## 2. The data

One optional field, saved inside the DNA the game already saves whole as JSON. Whole numbers only (hundredths), so it is small and the same on every phone.

```json
"face16": { "v":1, "seed":9182736,
  "skull":[["g07",42],["g02",33],["g11",25]],
  "parts":{"eyes":"g05","brows":"g02","nose":"g09","mouth":"g01","jaw":"g04","cheeks":"g07","ears":"g12"},
  "own":[30,-22,8,41,-35,12,20,-9,33,-28,15,-40,6,18],
  "sh":{"nose.w":12,"nose.up":-8,"eyes.tilt":[6,9]},
  "skin":{"m":62,"b":40,"u":2,"fine":"g07","spots":10,"lip":[48,-6],"flush":20,"marks":[["mole",412,530,3]]},
  "eye":[4,4], "browCol":-1,
  "hair":{"style":"tied-back","root":[31,20,14],"tip":[52,36,24],"grey":0},
  "beard":{"style":"short","len":40} }
```

- `g01`.. are fixed numbers in the parts file, only ever added to. No names in saves, on screen or in face codes.
- `sh`: shape name to amount; two numbers mean left and right differ. Undo stores the old recipe (400 bytes x 200 steps), one step for each gesture.
- **Body is not in here.** Height, fat, muscle and build stay in the old genes and `BODYCOMP16`, which hunger, work and age already move.
- Age is not in here either: lines and spots come from the person's real age (section 5).
- Points and pictures are never saved. They are made again at load and after a lost graphics context.
- **Both ways with the old genes:** each of our people has a list of named shapes (`tools/people/faces.py`), and `MHMAP` (010) says which old gene moves which shape. So Done also writes the nearest old genes (far drawing, under-16s,
  `LIN119`, old face codes), and any old person can be given a recipe (nearest giver for each part, then `settle`).

---------------------------------------------------------------------------------------------------------------------

## 3. The files, made once offline

New tools beside the old ones: `tools/people/parts.py`, `onebody.py`, `finegrain.py`, `tiles.py`, `roots.py`. They take every folder of `game/characters/people/`, so a new character joins by running them again.

**First step, the most important one: remake each giver young and bare.** `faces.py` and `skin.py` run again for each with age 25, no beard, no painted hair roots, no marks. Old lids, bags and folds then don't come along with "her eyes".
They become the "years" layer instead. The pictures of today do carry stubble and roots, and it shows in the proof picture.

| File in `game/characters/parts/` | What | Size |
|---|---|---|
| `heads.bin` | mean head, 13 givers as differences (13,471 points, .02 mm steps), triangles, uv, bone weights, **one** shared set of smiles and blinks (people differ there by a tenth [M]), 9 part masks, the stretch table `hR` (74,004 weights) | givers 81 KB each raw, 41 KB zipped [M]; about 2.1 MB in all, the same as one person's file today |
| `body.bin` | **one** finished body: 10,818 points before the wrist cut, table `BA` (28,483 weights), neck table, weights, triangles, far list, two uv layouts | about .55 MB [G] |
| `tone.jpg` | the shared colour map, 256 px: where a face is redder, darker, thinner. No person in it | about 15 KB [G] |
| `gNN-fine.jpg` | pores and creases only, grey, 1024 | 40 to 60 KB [G] |
| `gNN-bend.jpg` | relief and shine, as now | 130 to 230 KB (as today) |
| `gNN-brow.bin` | brow hairs, tied to skin points | about 60 KB [G] |
| `years-fine.jpg`, `years-bend.jpg` | lines, spots and folds of old age, once for all | about 250 KB [G] |
| `root-<style>.jpg` + 13,471 bytes | where hair of this style grows, 512 px | 20 to 40 KB [map] |
| `tiles-<part>.jpg` | the photos, section 8 | 60 to 90 KB for each part [G] |
| `beard-*.bin` | beards as styles of their own, taken out of today's hair files | 100 to 300 KB [G] |

- A face loads `heads.bin`, `body.bin` and pictures of about 5 givers: **about 4 MB the first time**, then from the cache. Tiles load with their page.
- Offline checks fail the tool, not the game: folds against the giver, seam gap under .01 mm, no lid inside an eyeball, uv the same for all (it is, all 13 [M]).
- Lisuna and Mateo: Lisuna shares the head points [map], so she can join. Mateo's supplied head is another mesh and needs one careful offline fit; until then his features are not in the pack.

---------------------------------------------------------------------------------------------------------------------

## 4. From recipe to a person on screen

### 4.1 New modules (hooks and small doors, no rewrites)

| Module | Does |
|---|---|
| `source/main/055zzz7f-made-person.js` (`MADE16`) | loads the parts, `settle`, `random`, `child`, `fromGenes`, `build` (points), `bake` (pictures), hair fit, gives `PEOPLE16` an entry |
| `source/main/055zzz7g-creator.js` (`CREATOR16`) | screens, pad, touch, keys, camera, light, undo |
| `source/main/055zzz7h-heirs-face.js` (`HEIRFACE16`) | when it opens, Done, saving, children, the founder-stamp fix |

`HH.on` owner `claudeA`, `INDEX.md` rows, headers that name docs/HEIR-CREATOR.md. (`7c` and `7d` are taken by the clothes work.)

Doors, each a few lines in an existing module:

| Where | Change |
|---|---|
| `055zzz7b` PEOPLE16 `get`/`take` | a name starting `made:` asks `MADE16.entry(uid)` instead of fetching; `space()` counts it but frees the player last; `pale(e)` reads the recipe, not the hand colour (a fair settler would trip it today [R]) |
| same, draw | if the entry has its own buffer of places (`e.pb`), take aP and aN from there |
| `055zzz6zb` `fileOf(dn)` | returns `made:<uid>` when `dn.face16` exists, the player too, never the founder |
| `055zzz6za` STRAND16 | none: the fitted hair is put into `STRAND16.sets` as a ready entry [R: `set()` returns what is there] |
| `055zzz7d` GARB16 (not in the repo yet) | `start(e)` accepts a body handed over instead of fetching `<name>.bin`, and remakes when the body version changes |
| `055va` HANDSKIN | while dragging the tone set its colour value, fit again on release |

### 4.2 The points

```
D5   = sum of weight x named shape (5,000 points, game/mh-data.js, already loaded)
H    = sum of skull shares x givers                       13,471 points
for cheeks, jaw, ears, brows, eyes, nose, mouth:
    F = best turn, size (.88 to 1.14) and place of the giver's part, measured on the part's rim
    H = H + (F(giver) - H) x mask
H    = H + hR x D5 (own line + stretches + years), fading out over the last 28 mm above the neck seam
lids pushed off the eyeball, lips kept from crossing
B    = body + BA x ( arms(mhbShape(dna, age)) - arms(reference) )
neck = reference neck + table x ( move of the head rim, move of the body rim )
under clothes: B moves in along its normal by the garment cover mhbBuild already works out
```

- `arms()` (40 lines of person.py, brings each wrist onto its joint) is ported, so the sculpted hands fit [R].
- `J.origins`, `J.dims` come from `bodyDims`, as for everyone.
- Eyeballs, lashes, brow hairs, teeth and tongue ride on their part's fit. **The eyeball keeps its real size**; larger eyes open the lids.
- Joining points are shared, so there is no seam to hide: 0.0 mm [M].
- Points, uv, weights and smiles are the same for all made people, so they share **one** fixed buffer. Each person adds only place and normal: 390 KB against 1.17 MB for a packed person today.

### 4.3 The skin

Colour = `T(melanin, blood)` x shared colour map x fine grain of each part x (lips, flush, freckles, marks, hair roots, years).

- **Never mix whole skin pictures.** My first picture did: pale forehead, dark cheeks, other ears. The second took only what is finer than a fingertip from each part: one skin on every face [M, by eye].
- Bake 1, only when a part changes: grain and relief, one giver at a time, into 1024 targets. Decode, draw, free. Never more than one giver's pictures in memory. Spread over about 10 frames while the new shape is already there.
- Bake 2, one pass: the tone. While dragging at 512 with no mips, on release at 1024 with mips. The body picture gets the same tone in the same pass, so face, neck, chest and hands match.
- Both start from the sources each time, worked in linear light, with a little dither against bands.
- Memory once done: two 1024 pictures and one body picture, the same as a packed person.
- Tones **[map]**: 12 depths x 5 undertones, blood added on lips, nose, cheeks, ears, knuckles. For Keilan the range starts at the browns and never reaches white (Jessie's rule, from the memory notes); people of two hearths open between their parents.
- Done always writes `skinRGB` and the nearest old `skin` too: the heir's time reads them on purpose [map].

### 4.4 The hair

- Style's own points are turned, sized and shifted by a 72 x 36 grid of directions made from the old and the new skull [map: 3 to 4% of near points under the skin, native hair 4 to 10%]. Guides, collision shapes and roots move the same way, so
  the hair moves as before. Below the neck the shift fades out and the shoulder joints take over **[?]**.
- Colour comes from the recipe (`o.col` in STRAND16 already takes it [R]); the painted roots under it from `root-<style>`.
- Every style of everyone, for anyone, with the text it already carries (`HAIRSET16.styles[k].says`). Styles that exist only on their owner today (drowned, thin curls, thin crop) get their own file.
- Beards are chosen apart from hair, 16 and up.

### 4.5 What a frame costs

Times in node on a busy machine [map]; the phone column is **eight times that, a guess until proof 1**.

| Step | When | Desktop | Phone, guess |
|---|---|---|---|
| Shapes, fine points, 7 parts | pick or release | .6 ms | 5 ms |
| Normals | pick or release | .7 ms | 6 ms |
| Body, neck | body page | .4 ms [G] | 3 ms |
| Hair, 57,000 points | head shape changed | .9 ms | 7 ms, in 4 slices |
| Upload, 390 KB | pick or release | | [?] |
| **A drag, each frame** | while the thumb moves | **about 0** | **about 0** |

**A drag costs no points at all.** On grab, the two or three directions of this part are worked out once as differences and sent as extra attributes (4 more, 14 of the usual 16). Then each frame only sets three numbers in the shader:
`place = place + x*A + y*B`. The shapes add up linearly, so what you see while dragging is what you get on release, lids and exact normals aside. The heavy rebuild runs once, on release, in two or three frames.
Where a phone offers fewer than 14 attributes, points are rebuilt at 30 Hz instead.

In the world a made person costs what a packed one does, less memory. Nothing new per frame. On phones at most 2 made people in full (the player and one more), the rest as today; `PEOPLE16`'s own limits stay (7 on phones).
All arrays are made once at the largest size and used again.

---------------------------------------------------------------------------------------------------------------------

## 5. What has to keep working

| | How | State |
|---|---|---|
| Talking, blinking, feelings | `LS.read` goes by `dn.uid` and the shared smile set, scaled to the head | [R] should work untouched |
| Blood | the blood map patches the same skin shader and finds the person by `uid`. It is switched off in the creator's own view, so faces are clean there | [R] not seen |
| Wounds (`WOUND16`) | patches the old body only; whether packed people show them is open today, for everyone | **[?]** check first, not a creator fault |
| Wet, dirt, injury, sickness | same uniforms | [R] |
| Starving, fat, muscle, height, age | all in `mhbShape`, carried by the body table | [M] for shape |
| Clothes | old clothes are cut to the same coarse body, so they fit; new cloth through the GARB16 door | [?] |
| Hands, first person, own body below you | tone and wrist ring from the entry | [?] |
| Hats, hoods | same skull numbers as packed people | [?] |
| Growing old | the years layer: 0 to 30, a fifth at 40, half at 55, all at 75; shapes `head-age`, bags, lids and laugh lines with it. Rebuilt on a birthday, never in the middle of play | [G] |
| Children | below | [G] |
| Under 16 | drawn as today; the recipe waits and is there on the 16th birthday | |
| Far away, shadows, low quality | the old genes, written on Done | |

**Children of a made person** (`LIN119`, 043, gets one branch): each feature from mother or father, or a grandparent now and then as now; skull shares joined and cut back to 4; stretches halved toward the middle; tone between; then `settle`.
Lines, scars, dye and beard are not passed on. A parent with no recipe gets one from the old genes, so an heir really has the mother's eyes and the father's jaw, and still is not either of them.

---------------------------------------------------------------------------------------------------------------------

## 6. Saves

- Old saves load untouched: no `face16`, drawn as today. An heir from an old save is offered the creator **once** at the mirror ("Give this face its true likeness"); nobody's face changes unasked.
- An unknown giver, style or shape in a save: next best is used, the original text is kept in the save.
- While making: the draft sits in `localStorage`. A phone call or a crash loses nothing: "Go on with the face you were making?"
- On Done: `dna.frame`, `dna.sex`, `FAM.sex` together; `skinRGB` and `skin`; old genes; `casMade=1`; `_v++`; then `checkpoint63` and `saveGame(false)`, because `casClose` does not save [map].
- **To fix before anything else [map, R]:** `switchTo` (005:448) leaves `FAM.castId112` and `FAM.trueName112`, so `ALVARO_KEEP` (055ztb) stamps the heir as the founder within a second and he would be drawn as Mateo. I read both places
  again: nothing in `switchTo` clears them. `HEIRFACE16` clears them on `switchTo:after`. Prove it in play first.

---------------------------------------------------------------------------------------------------------------------

## 7. When it opens

| Road (heirs.md table) | Opens |
|---|---|
| A, G, J: child of the founder | after "Go on" (`hr3YearsOk`), before the film and the morning |
| B, F: Dark Path | after `hr3madeOk`; if that panel never comes, 4 s after the years card |
| D: kin at the ending | after the kin branch of `completeHandover112` |
| I: "Play as" while the founder lives | after `switchTo`, only from 16; younger heirs get it on their 16th birthday |
| C, E, H, new world, Creative | the calls that open the old one now open this one |
| Mirror | stays small: hair, beard, clothes. Never the face |

- Waits while `inMenu`, `.chapter70`, `CINE84.on` or `HR3.hold`. The film waits for it by itself and then shows the made face.
- A child of the founder opens on a face made from both parents (section 5), son or daughter as already chosen. A new person opens on a random mix.
- Skipping is one button. The heir is then that first face: also a mix, also saved as a recipe.
- Under 18: dressed, no bust or hip shaping. Under 13: no beard page.

---------------------------------------------------------------------------------------------------------------------

## 8. The screens

**View.** The face fills 60% of the screen, in the evening light of a doorway: one warm key, soft sky, dark behind. Alive: breathes, blinks, looks at the part you touch, says a few words when you press Speak. Buttons for Day, Fire, and
Wet, because skin has to hold in all three. World, tides and people stand still (`CAS.on` does that already).

**Pages:** Face, Skin, Hair, Body, Clothes, Name. LB and RB, or tabs.

### 8.1 Face page: photos and shaping together
- Below: **the photos of the chosen part**, one row, about 13. The big face changes as you move along the row; B puts back what was there.
- **How a photo is made** (`tiles.py`): the real model's own feature, remade young and bare, rendered close in the game's shader, from the angle that shows it best (nose and jaw three-quarter, ears side), cropped with a soft edge to the part's
  mask and nothing beyond. 192 px, 2x on a sharp screen. No name, no number that gives anyone away. One middle tone for all; the page tints them to the tone of the person being made, so you compare shape and not colour.
- Rows: **Eyes, Brows, Nose, Mouth, Jaw, Chin, Cheeks, Ears, Head shape**; Hair and Beard on their own page with the same photos.
  Chin apart from jaw needs one more mask than was tested; it is in `parts.py`'s list **[?]**.
- Beside the face: the part's name, four small arrows with what they do, and the round handle.
- Small buttons: **New mix**, **Only this part**, **Undo**, **Both sides / One side**, **Broad / Fine**, **Start this part again**.
- **New mix** keeps every part you locked (a small pin on the row).

### 8.2 Shaping
- Meaning follows the view: from the front sideways is width, from the side it is forward and back. Table 8.3 of sims.md is used as it stands (skull, forehead, brows, eyes, eye opening, bridge, tip, nostrils, cheekbones, cheeks, mouth, lips,
  jaw, chin, ears, neck, then the body).
- **Broad** has 9 parts; **Fine** adds upper and lower lid, corners, nostril, tip, cupid's bow, mouth corner, lobe, brow peak, under the chin.
- Reach: lowest to highest value among our people and a quarter more each way; eyes 8%. The end is soft (`L*tanh(u/L)`), it pushes back and never stops dead. A small bump in the pad there and at the starting value.
- On the body page the same hands: shoulders, chest, waist, hips, arms, legs, height, and fat and muscle through `BODYCOMP16`.

### 8.3 Controls

| | Pad | Touch | Keys and mouse |
|---|---|---|---|
| Next part on the face | D-pad, the way it lies | tap its marker or its name | arrows, or click the marker |
| Shape: sideways, up and down | left stick | drag the round handle beside the face, or the four arrow buttons | W A S D, or drag the handle |
| Shape: third direction and tilt | hold LT + left stick | the handle's outer ring | R and F, Z and C |
| Slowly | hold RT | two-step button Fine speed | hold Shift |
| Photos of this part | A, then D-pad left and right, A keep, B put back | swipe the row, tap | Enter, arrows, Enter or Esc |
| One side or both | Y | button | M |
| Start this part again | hold Y | hold the name | Backspace |
| Broad or Fine | L3 | button | V |
| Turn the head, nearer | right stick | one finger on the empty ground, two fingers | drag the ground, wheel |
| Front, three-quarter, side | R3 | button | 1 2 3 |
| New mix | View | button | N |
| Undo | X | button | Ctrl Z |
| Page | LB, RB | tabs | Q, E |
| Done | Menu | button | Ctrl Enter |
| Leave | B twice | button, asks once | Esc twice |

- X, View, Menu, LB, RB, B twice and R3 mean what they mean in the creator today [map]. L3 is bound twice today; here once.
- Every held button can be set to press on, press off. Everything a drag does, a tap does. Targets at least 44 px. `touch-action: none` on the view only, so the row still scrolls.
- Left stick: dead zone .18, squared, 1.6 s from end to end, 6 s with RT.

### 8.4 Words on the screen
- Title for a child: "Who you have become". For a new person: "Who are you?"
- Under it, once: "Every face here is a mix. Pick a feature, then pull it into shape."
- Buttons: "New mix", "Keep this part", "Undo", "Both sides", "One side", "Fine", "Start this part again", "Speak", "Day", "Fire", "Wet", "Done", "Leave it as it was".
- Arrows, by part: "wider / narrower", "higher / lower", "forward / back", "tilt". With a number: "Nose, width +12".
- Tones: depth and undertone in words ("deep brown, olive"), never food.
- At Done: "This is the face the island will know." "Yes" / "Not yet".

### 8.5 A caution
EA holds a patent on shaping a figure by pointing at it, where cursor and zoom choose the part (US 10,275,947, sims.md; not read by a lawyer). So here: no floating cursor, the part is chosen by stepping or by tapping a marker, zoom never chooses
anything, Broad and Fine is a button, and the pull is on a handle beside the face. **Jessie should know this before release.**

---------------------------------------------------------------------------------------------------------------------

## 9. Tests

| Test | Checks |
|---|---|
| `tests/made-person.cjs` (node, no browser) | 2,000 random recipes, 300 children, 1,200 "all from one": rule 1 to 4 hold, 2.0 mm kept, no NaN, folds at most 12 over the givers' own, same seed same face, recipe under 700 bytes, unknown giver survives |
| `tests/heir-creator.cjs` (virtual pad) | plays road A to the creator; steps to the nose by D-pad; takes the third photo and **the nose points really moved and the ears did not**; left stick widens it (width in mm goes up); X brings it back exactly; Y one side only; new tone changes face, chest and hands alike; another hairstyle; Menu; the film shows this person; save, load, same recipe and same points |
| `tests/heir-roads.cjs` | all ten roads: opens or rightly does not; the heir is never `pc.founder`; skipping works |
| `tests/heir-touch.cjs` | phone size, portrait and landscape: tap, handle, row scrolls, two fingers, nothing under 44 px, nothing off the screen |
| `tests/made-in-world.cjs` | the made person talks, blinks, bleeds, gets wet, starves, is 75, wears three outfits and four hairstyles, stands with six others; no page errors |
| `tests/made-budget.cjs` | no new arrays while dragging (heap flat over 300 frames), upload sizes, picture memory back to where it was after leaving |

- Sheets in `qa/heir-creator/`, looked at each time: 24 random people by day, fire and wet, front and side; each part from each giver on one face; soft ends of every shape; five tones of the same face; age 18, 40, 55, 75.
- **A sheet for Jessie to judge the rule:** real person beside "every part of them". Numbers can't say whether you'd still recognise someone.
- Then the wave's usual ones: `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, `hair-set`, `hair-strands`, `holding-house`, `lisuna-body`.
- **On a real iPhone** (`docs/IPHONE.md`): frame time while dragging, time from pick to picture, memory after ten faces.

---------------------------------------------------------------------------------------------------------------------

## 10. Order of building: proofs first

1. **Proof 1: is it fast and right on a phone?** One mixed head in the game's own shader through the `made:` door, one nose pulled with the shader drag. If the drag or 14 attributes fail, go to 30 Hz rebuilds now.
2. **Founder stamp**: play "Play as", see who the heir is drawn as, fix it.
3. `parts.py`, `finegrain.py`: givers young and bare. Look at all 13 beside each other. **Without this step nothing looks right.**
4. `MADE16` head, eyes, skin; test 1; the sheet of 24. Stop here until the faces hold as photographs.
5. Body, neck, hands, old clothes; the starving and the old.
6. Hair fit, roots, beards.
7. Creator: Face page with photos and shaping, pad first; then touch and keys; then the other pages.
8. Roads, Done, saves, children.
9. GARB16 door when that module is in; far use for townsfolk later.
10. `docs/HEIR-CREATOR.md` from the first day (handoff, research, [S] and [G]), dated lead pages in the art, gameplay, controller and heir briefs, `INDEX.md`.

The old creator stays behind a setting until step 8 has passed, then its face tabs go.

---------------------------------------------------------------------------------------------------------------------

## 11. Not known yet, and what could go wrong

1. **No phone has seen any of this.** All phone times are guesses.
2. **The mix has not been in the game's own shader.** My pictures are a plain drawing with test eyes.
3. **Is 2.0 mm enough?** By eye "all from one person" now reads as a close relative; in one of my two examples the likeness is still strong. If Jessie still sees the person: 2.4 mm, or a quarter of another giver in each part.
4. Strong stretches at several places at once were not tried together with the rule; soft ends and the fold check are the guard.
5. Photoreal depends on step 3. Pictures of today carry stubble, roots, old lids.
6. The band between neck and shoulder can be up to 6 mm off and is smoothed for the reference only; wide neck on narrow shoulders must be looked at in motion.
7. Hair on other shoulders and beards on other jaws are untested. Long braids may need their own rest pose for each build.
8. The clothes module it leans on is not in the repo yet; mixed dress still sits on the old body.
9. Wounds on photoreal people: unknown for everyone, not only here.
10. About 4 MB to load on first opening. On a slow line the old face shows with "Drawing your face..." until it is in.
11. Many people making extreme faces: soft ends help, and the choice is theirs.

**For Jessie**, only what can't be settled here:
- One of our faces is modelled on your own (memory note). May its features be in the pack? Until you say so they stay out.
- May the player change son or daughter in the creator, or does the choice before it stand? (Plan: it stands.)
- Keilan tones: hard limit at the browns for a Keilan heir, or only the starting range? (Plan: hard limit.)
- May a face be made again later in the game? (Plan: no; the mirror does hair, beard and clothes.)
- The patent in 8.5.

From the memory notes, not from the maps: Keilan are never white and their browns vary, every hairstyle is saved for anyone, everyone is to be photoreal, clothes touch the skin, and whose face one model is based on.
Scripts behind the numbers: `engine-tmp/guard.py`, `sexes.py` (the rule; `rule.py`, `rule2.py` are earlier tries), `body.py` (one body), `neck.py` (neck table), `size.py` (sizes), `look2.py` (the picture).
