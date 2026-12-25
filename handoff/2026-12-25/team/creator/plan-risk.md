# The heir's creator, planned from what can go wrong (25 Dec 2026)

Angle: risks first, then three deliveries that are each finished and playable by themselves.
Marks: **[M]** measured today for this plan, **[R]** read in the code or in the four maps beside this file, **[P]** a proposal, still to be proven by the test named with it.
Nothing was built, no browser was opened and the repo was not touched. The [M] numbers come from small sums on the head points (scripts in `risk-tmp/`).

Jessie's rule that everything here serves (JESSIE.md): nobody ever gets a whole person. The game makes a random mix; the player picks eyes, nose, mouth, jaw and the rest by photo and can then push, pull and stretch them, as in The Sims 4.

---

## 1. The idea that removes most of the risk

**Shapes are mixed. The picture never is.**

- Everyone's new head has the same 13,470 points in the same order [R], so shapes mix cleanly.
- Pictures do not mix cleanly. In the map's own test picture, stubble travelled along with the ears and cheeks, and staring came from the plain eyeballs [R]. Old hairlines, age spots and the Pale colour would travel the same way.
- So colour comes from a few **skins that belong to nobody**, painted by the existing `tools/people/skin.py` without hair roots, brows, stubble or marks. One bake then lays on, in this order: skin tone, lips, brows, the roots of the chosen hairstyle, beard, freckles and scars.
- Result: one skin and one tone over the whole head. No patches, and nobody else's stubble, scars or hairline.

**Shapes come from young twins.** The givers are 19 to 86 years old, and an heir at 18 must not inherit an 81-year-old's lids. Each giver's cast file is run again through `person.py` at about 25, with the age settings down. The heir takes the bone, not the years. Years become their own control in delivery 2.

---

## 2. "Never a whole person", as a rule in code

Distance = average distance between two faces after the best fit, in mm. Two real members of the cast are about 3.2 mm apart [R].

### What today's sums showed [M]

Ten givers, their heads as they are now. The seven parts are eyes, brows, nose, mouth, cheeks, jaw and ears; the head shape is the eighth.

| Case (head shape from 4 other people) | Distance |
|---|---|
| Random mix, at most 2 of 7 parts from one person (300 faces) | to the nearest real person: least 1.48, middle 2.12 |
| Player picks 3 parts of one person | to that person: least 1.46, middle 2.13 |
| Player picks 5 parts | to that person: least 0.68, middle 1.49 |
| Player picks all 7 parts | to that person: least 0.45, middle 0.76 |

**Two obvious guards fail.** With all 7 parts from one person:
- blending every part down to 60 % still leaves 0.85 at worst;
- pushing only the skull away, as far as it goes, still leaves 0.81.

A likeness sits in how the features are arranged, not in the skull behind them.

**What works: move the arrangement.** Ten natural moves (face wide or narrow, long or short, eyes apart, eyes up, nose length, mouth up, jaw wide, cheekbones, oval or round, full or lean) are tried in quarter steps, always taking the one that helps most:
- all 80 faces with 4 to 7 parts of one person ended at 1.51 mm or more;
- a few triangles folded (at most 6) in 7 of those 80, so the guard now skips a step that folds;
- with that, the hardest case holds as well: **all 7 parts and the head shape from one person, an exact copy to begin with, ended at 1.58 mm or more in 20 of 20, with no new folds, in at most 8 steps.**

**Not proven yet: the eye.** The guard used at most two of the ten moves, sometimes at full. "The same person with a wider face" may pass the sum and still be recognised. So the guard must spread over at least three moves [P], and a sheet of real person beside guarded face decides, not the number.

### The rule [P]

1. **Random** (first face, "Another face", children, townspeople): at most 2 of the 7 parts from one person. The head shape is always 4 people, none above 40 %. The nearest real person is at least 1.5 mm away, else roll again.
2. **By hand:** every part, head shape included, can be picked from anyone, one at a time, and it looks like its photo. When the face comes within 1.5 mm of a real person, the arrangement moves: where the parts sit and how wide, long or full the face is. The part just picked is the last to be touched. It moves on release, over .4 s, so nothing jumps under the thumb.
3. The player's own shaping counts too: the check runs after every release.
4. A giver's skin, scars, marks, hair roots and name never come along.
5. **No names anywhere** on the screen, in tiles, tooltips or the share code.

**Must be redone with the young twins.** Taking the years away may bring the givers closer together. If so the 1.5 is set again, at half the middle distance between two twins.

---

## 3. How a face stays human

| What goes wrong | What stops it | Proof |
|---|---|---|
| Mask: patches of colour, a visible rim | One nobody-skin, one tone, normals worked out again over the joined head | Contact sheet of 24 random faces, looked at by eye |
| Parts that don't belong together | A part is offered in a random mix only if it fits at .90 to 1.12 size and under 5 degrees turn. That holds for 80 to 90 % of pairs [M] | 95 % of 300 random faces stayed inside the cast's own proportions (half a deviation of slack) [M]; the other 5 % are rolled again |
| Staring, dead eyes | Real eyeballs at their real size, lids laid on the ball, breath, blinks, glances, a small smile while you work | Blink and smile sheet at every limit |
| Stretching into a monster | Each control ends softly at the cast's own lowest and highest plus 25 %. Wild shapes are left out (pointed ears, chin height at full, brows forward) | Sweep of every control at both ends: no new folds, lids and lips meet, teeth stay behind the lips |
| Wax: both halves the same | Mirroring copies the change, not the points, so the giver's small unevenness stays | Left and right differ by more than 0 in the saved face |
| Too smooth, "game skin" | Pores and bend map from the nobody-skin, light from the game itself, never a lamp fixed to the camera | Same face at noon, in shade and by the fire |
| An heir who looks 60 | Young twins | Sheet of 12 random 18-year-olds |
| Whitened Keilan | Brown range only for a Keilan heir (tone columns 6 to 13 of `sims.md`; 3 to 5 with one settler parent). The Pale colour is never offered to anyone | Tone test on face, arm and hand, as in `people-look.cjs` |

---

## 4. Modules and data

### New modules (`source/main`, a row each in `INDEX.md`, owner `claudeB`)

| File | Name | Does |
|---|---|---|
| `055zzz7f-face-mix.js` | `FACEMIX16` | Recipe in, a ready person out (the same shape of entry PEOPLE16 and STRAND16 already draw). Mix, shapes, bake, hair refit, the rule of section 2, random mix |
| `055zzz7g-heir-creator.js` | `HEIRCAS16` | The screen: parts, tiles, shaping, tone, hair, camera, light, input, undo, saving |

### Small doors in existing files (all [R], all needed)

| Where | Change |
|---|---|
| `055zzz6zb` `fileOf(dn)` | First line: someone with `face16` gets the name `mix:<uid>`. Today the player always gets `null`, so she never sees the new models at all |
| `055zzz7b` `get(name)` | First line: names starting `mix:` are made by FACEMIX16, not fetched. The entry is marked `keep` for the player, so she is never pushed out for a neighbour |
| `055ztb` `keep()` and `005` `switchTo` | **Founder stamp.** By reading, `switchTo` leaves `castId112` and `trueName112` in place, and `keep()` then marks the new heir as Mateo. Clear both, and take the wrong mark out of saves with `gen` 2 or more. Without this the new face is thrown away |
| `044` `casFix`, `043` L3 key | Not active while the new screen is open |

The old creator stays for every other use until delivery 3.

### Saved with the person: one optional field, 200 to 600 bytes

```
dna.face16 = { v:1, seed, body:'f-mid', skull:[[id,share] x4],
  eyes, brows, nose, mouth, cheeks, jaw, ears: id or [id,share],
  arr:[10 whole numbers],            // the arrangement of section 2
  sh:{ shape: -100..100 },           // the player's shaping
  skin, tone:[brown,warm], lip, iris, hair, hairCol, grey, beard, marks }
```

- Never points, never pictures. Everything is made again from it.
- `id` is a number in a table, not a name.
- On Done also write `skinRGB`, nearest `skin`, `frame`, `sex` and `FAM.sex` together, `casMade`, `build16`, and the nearest old hairstyle. Then the far model, the hands and old code agree.
- A save without the field loads as before. An unknown id falls back to that part from the seed.

### Made beforehand: `game/characters/parts/`

| Piece | Size | Made by |
|---|---|---|
| Young-twin heads, .02 mm steps | about 54 KB each zipped [R] | `tools/people/parts.py` (new) from the cast files |
| Part weights, shape table | 94 KB raw, 81 KB zipped [R] | same |
| Nobody-skins, 1024, 2 per sex in D1 | 70 to 170 KB each [R] | `skin.py`, new seeds |
| Nobody-bodies, 3 builds per sex | as one person each | `body.py`, one shared wrist cut |
| Brow layer and brow hairs per giver | to be measured | `skin.py` brow mask |
| Root mask and shade per hairstyle | 20 to 40 KB each [P] | `tools/hair/root_masks.py` (new) |
| Photo tiles | 350 to 600 KB in all [P] | `tools/creator/tiles.cjs` (new) |

**Photo tiles.** Each part is rendered in the game's own skin and light on the same nobody-head in one middle brown, 160 px, cropped to the part: eyes with brows cut off, nose from lid to lip, mouth from nostril to chin. Never two parts of one giver in a crop, never a whole face.

**Givers at the start [P]:** the packed adults, one per person. Aulinai and Oswin give shape only. Lina-fen stays out of the givers until Jessie says yes. Nessa, Tobin, Lisuna and Mateo come in delivery 3, because their models are still being made or need a fit first.

---

## 5. Three deliveries

### Delivery 1: "A face of your own"

**Finished means:** a player whose heir takes over makes a face that is nobody else's, sees it in the world, saves, and finds it again.

**First step, with a stop rule.** One mixed head, drawn for the player by the game's own shader, with the bake. If that is not standing after two rounds, the way in changes: the mix is exported as an ordinary person file and loaded by the existing code. The screen is not started before one of the two works.

In it:
- Founder stamp fixed, sex and frame saved together.
- Opens from "Go on" when an heir takes over (`hr3YearsOk`; also when that panel is skipped), before the succession film. A timer opens the film if the screen fails, so nobody is ever stuck.
- A random mix is there first. Never an empty or default face.
- Photo tiles for eyes, brows, nose, mouth, cheeks, jaw, ears and head shape.
- Every part can be moved and stretched: sideways, up and down, in and out, bigger, turned. About 26 shapes under it, live while you hold the stick.
- Skin tone field, eye colour.
- The ten saved hairstyles on anyone, with colour and grey, fitted to the new head.
- Three builds per sex. The clothes she already has are cut to it through the existing `build16`.
- Undo, "Another face", Done, Leave.

**Cut in this order if the day runs short:** turning a part, grey hair, the third build. Never cut: random start, tiles, shaping, tone, hair, saving.

**Reused:** PEOPLE16 drawing, LEADSKIN16 skin, STRAND16 and HAIRSET16 hair, the shapes in `mh-data.js`, `renderCAS` camera, `build16` clothes, `person.py`, `skin.py`, `body.py`.

**Machine time [P]:** a whole person takes about 2.5 minutes in the tools and a lab picture 30 s [R]. Eleven twins, four skins and six bodies are under an hour. One full pass of the tests is one to two hours at up to 10 minutes each. That leaves room in a day for several rounds of looking and fixing, which is where the time really goes.

### Delivery 2: "Down to the corner of the eye"

**Finished means:** Jessie's Sims 4 sentence is true for face and body.

- Fine parts: each lid, eye corners, nostrils, tip, wings, each lip, cupid's bow, lobes, brow ends, jaw corners.
- Touch: drag the handle and the skin follows the finger. The shapes that move that spot are solved for together, with a soft end.
- One side or both.
- Body: shoulders, chest, waist, hips, arms, legs, height, through the existing body shapes. The fine body follows as a difference on top of its build. **Stop rule:** at most 2 mm off the same body made by the tools. If it is worse, sizes stay between the three builds.
- Years, beard, freckles, moles, scars.
- Light: shade, noon, hearth, moon. Compare with before. Forty steps of undo.
- Tiles re-rendered on the heir's own face.

### Delivery 3: "Blood shows"

**Finished means:** the family looks like a family, and the same rule makes everyone.

- An heir's starting face mixes the parents' features (parents get recipes), plus one or two parts from further back. The rule of section 2 still holds, so a child is never a copy of a parent.
- Brothers, sisters and new townspeople come from the same maker, with a smaller bake on phones.
- Life on the Island uses this screen. A mirror at home opens hair and beard only.
- People notice: "You have your mother's mouth." Only said when it is true in the recipe.
- More givers and hairstyles. The new fitted clothes, once that work is finished.

---

## 6. Controls

No cursor to steer. You step to a part, then shape it.

| Do | Pad | Touch | Mouse and keys |
|---|---|---|---|
| Choose a part | D-pad, to the nearest part as you see the face | Tap the part or its name | Click, arrow keys |
| Shape sideways, up, down | Left stick | Drag the round handle beside the face, or minus and plus | Drag the handle |
| In, out, turn | LT + left stick | Second handle | Q, E |
| Finer | RT held, quarter speed | Slow drag | Shift |
| Photos of this part | A; then D-pad, A takes, B back | Tap "Photos" | Enter |
| One side, both sides | X | Button | M |
| Undo; this part again | Y; hold Y | Button; hold | Ctrl+Z; hold Z |
| Turn the head | Right stick; press for front, three-quarter, side | One finger beside the face | Drag beside the face |
| Closer | R3 held + left stick up | Two fingers | Wheel |
| Pages: Face, Skin, Hair, Body | LB, RB | Tabs | Tab, 1 to 4 |
| Another face | View | Button | R |
| Done; leave | Menu; B twice | Buttons | Ctrl+Enter; Esc twice |

- Stick: dead zone .18, speed rises with the square, whole range in 1.6 s, 6 s with RT. Light rumble at the soft end.
- Touch targets at least 44 px. Where a button has both a tap and a hold, .4 s tells them apart.
- The name is typed in a field on the screen, not in a browser window.

**Words on screen:** "Whose child are you?" / "Eyes" "Brows" "Nose" "Mouth" "Cheeks" "Jaw" "Ears" "Head" / "Photos" / "Both sides" "One side" / "Another face" / "This part again" / "This is me". Hair keeps the names it already has. Near a limit: "That is as far as bone goes."

**Patent, Jessie must know.** EA holds US 10,275,947 on shaping a face directly with the pointer, where zoom decides how fine you grab. It probably runs into 2035 (date not checked), and Paralives dropped its version because of it [R, `sims.md`]. This design keeps away from that: parts are named and stepped to, zoom changes nothing, and the handle sits beside the face. That is a design choice, not legal advice.

---

## 7. Speed and memory

- A shaping step cost 1.3 ms and a hair refit .85 ms in node here [R]. A phone is guessed at 8 to 13 ms and **has not been measured**. If over 8 ms, shape every second step and blend between.
- Hair refits on release, the bake runs once per change, never per frame.
- No allocation while dragging: one 216 KB buffer, fixed work arrays.
- One hairstyle loaded at a time (1.6 to 2.4 MB each), the last one freed.
- The world behind the screen is not drawn. Pixel ratio stays capped at 1.5.
- Everything made is freed and rebuilt from the recipe, as PEOPLE16 already does.

---

## 8. Tests

| Test | Proves |
|---|---|
| `tests/face-mix.cjs` (node, no browser) | 5,000 seeds: the rule of section 2, no folds, limits. Every giver with 4 to 7 parts picked, then all 7 with the head shape. The same recipe gives the same face |
| `tests/heir-creator.cjs` (virtual Xbox pad) | An heir takes over; the screen opens; **not Mateo**; random face; nose by photo; stretched; tone; hair; Done; the same face in the world; save, reload, same face. Name, blood and family unchanged. No page errors |
| same, `touch` | The whole job with taps and drags only, at phone size |
| same, `sheets` | Pictures looked at by eye: 24 random faces; each giver beside "everything picked from them"; one nose on three faces; darkest, middle, lightest tone on face, arm and hand; ten hairstyles on the largest and smallest head; blink, smile and speech at the limits |
| same, `memory` | 30 changes in a row: no growth in buffers and textures |
| Old saves | One made before the field, one heir already stamped as Mateo |
| Standing set | `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, `people-look`, `holding-house`, `alvaro-body` |

One browser test at a time. Pictures in `qa/heir-creator/`. A handoff in `docs/`, and a dated leading page in each brief it touches.

---

## 9. Left out on purpose

- Ready-made faces, names of givers, "make me look like".
- Mixing pictures between people.
- A free soft brush. It makes monsters, and it is where the patents lie.
- Photo of a real face into this screen.
- Body shaping and beards in delivery 1.
- The Pale colour. Any wording that makes lighter sound better.
- Chest and hip shaping under 18. Everyone stays dressed at every age.
- Faith, law and standing. The creator shapes a body, the story does the rest.
- The unfinished clothes work of the other team. Delivery 1 must not wait for it.

---

## 10. What could still sink it

1. **The way into the drawing code.** The player has never been drawn by the new path. Hence the first step with a stop rule.
2. **Other hands in the same files.** People, hair and skin modules differ between the working copies right now. The doors are one line each and go in last, on the newest version.
3. **Twins too alike**, so 1.5 mm is out of reach. Measured first; the number moves, the rule stays.
4. **Old clothes on new builds.** The skin was drawn in under each person's own clothes. Bodies are packed for the clothes heirs really wear, and every outfit is photographed.
5. **A phone too slow or too full.** Measured on a real phone before delivery 1 is called done. A virtual one does not count.
6. **Right in numbers, wrong to the eye.** 1.5 mm says "not the same points". It does not say "nobody would recognise them", nor "beautiful". The sheets decide.

## 11. Questions for Jessie

1. Knowing about the EA patent, is stepping to a part and shaping it with a stick or handle right?
2. May Lina's features be picked by players?
3. Is the brown range for a Keilan heir a hard limit, or only where it starts?
4. May son or daughter be changed on this screen, or is that settled by birth?
5. Can a face be changed later in life, or only hair and beard?
