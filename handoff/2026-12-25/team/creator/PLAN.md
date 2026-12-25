# The plan to build: a face for the heirs' time

25 Dec 2026. One plan out of three (`plan-player.md`, `plan-engine.md`, `plan-risk.md`). **Where this file and those differ, this file wins.** Nothing has been built yet; nothing in the repo was changed for it.
Marks: **[M]** measured, **[R]** read in the code, **[G]** a chosen starting number, tune it by eye, **[?]** not proven, with the step that proves it.

Jessie's words it obeys, newest first (`JESSIE.md`):
1. "Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"
2. "And then still be able to adjust the features and stretch them out to their liking like in the sims 4"
3. "reuse the hair styles, and facial features of all models in the game, interchangeably. Also different skin tones and yea basically level what have up tremendously"

---

## 1. What the player gets

The heir washes at a basin. The water goes still and a face looks up: **a mix nobody else has**. Three choices: **This is me. Stir the water. Change something.**
"Change something" opens the face part by part. Each part has a row of real close-ups of that feature from our models, without names and never a whole face. Move onto a photo and the heir's own face changes at once.
A ring stands beside the part on a thin thread. Pull it and the flesh follows: wider, longer, forward, larger, turned. Skin, hair, body and name have pages of their own.
Done, and the same photoreal person walks out of the door, talks, blinks, bleeds, ages, and is recognised by the people who knew the parents.

Under it: **a person is a recipe of about 500 bytes in one optional save field, `dna.face16`.** One module turns the recipe into points, another turns those into the same kind of entry `PEOPLE16` already draws. No second drawing system.

---

## 2. Settled: every place the three plans disagreed

| Question | Decision | Why |
|---|---|---|
| Modules | five, `055zzz7f` to `055zzz7j`, names in section 4 | 7c and 7d are taken by the clothes work; 7f to 7j are free [R] |
| Entry name, folder, tools | `made:<uid>`, `game/characters/parts/`, `tools/creator/` | one word everywhere |
| How far from a real person | **2.0 mm** | Holds with the young twins as givers: checked against 23 faces (12 people as they are, 11 of their twins) in every version tried today: 500 random and 700 "everything from one person", none under 2.0 [M, `lead-tmp/rule.py` to `rule4.py`] |
| How the face moves away | **the head and the places move, never the part you picked**: the head's own width, height, depth and forehead go on *before* the parts are laid on it; nose, mouth, eyes and brows then only shift as a whole | The engine plan's way (all lines on the finished face) bent the picked parts: eyes by .65 mm, where two people's eyes differ by 1.3 [M, `rule3.py`]. This way every part keeps its photo's shape within .12 mm, and "everything from one person" still ends at 2.0 or more, 100 of 100 [M, `rule4.py`] |
| Player's plan: a fourth part of one person at half strength | **dropped** | no longer needed, and "you get what the photo shows" is simpler |
| Is 2.0 enough to the eye? | **Not settled by a number.** In `engine-tmp/guard.jpg` one of two examples still looks like a close relative of the giver | A sheet of "real person beside everything picked from them" is looked at in every round. Too alike: raise to 2.4 |
| Skin | **pictures of people are never mixed.** One skin that belongs to nobody (a woman's and a man's), tone multiplied in; on top only the fine creases of the part's giver, around eyes, nose and mouth | whole pictures mixed look like a quilt, with stubble on the ears [seen in `guard.jpg`] |
| Givers | **young twins**: every giver remade at 25, without beard, hair roots, brows on the skin, marks | possible with today's tools: age 25 in the cast file, age shapes off, `skin.py` without grooms [R]. An heir of 18 gets the bone, not the years |
| Head shape row | **eight outlines of the averaged head** (round, long, square, heart, broad, high, narrow, deep), photographed from behind the ear, nobody's | a head from one person is capped at 45%, so its photo would lie; an outline gives what it shows. **Forehead** is a real part with photos |
| Body | **one finished body becomes any body** through the table (engine's way) | under .5 mm off below the collar [M]. Risk plan's three builds "cut through `build16`" does not work: `build16` is only a flag [R]. Old clothes are cut to the same coarse body, so they fit |
| Dragging | **points on the processor**, only the touched part, at 30 steps a second, blended between | the graphics-chip way needs a second skin shader and leaves the shading wrong while you pull, just when you judge shape. The whole chain takes 1.2 ms here [M, again today]; one part is a fraction of it |
| Pad | A photos, X undo, **Y small parts**, View one side / before, LT move, RT size and turn, L3 nothing | section 6. X, Menu, LB/RB, B twice keep what they mean in today's creator |
| Shaping after a new photo | **stays** (wider stays wider) | The Sims 4 throws it away and players hate it |
| Saved faces | the rule runs when a face is made or changed, **never on load** | otherwise a new cast member would shift faces people already have |
| New clothes module (`GARB16`) | a door later, never a condition | it isn't in the repo yet |

---

## 3. The rule: never a whole person (lives in one function, `MADE16.settle`)

1. **What the game makes** (first face, stir, children, townspeople): at most 2 parts from one person, so at least 5 people in every face; eyes and brows never from the same person. The head is the average of 3 or 4 people, 12 to 45% each; whoever gives 2 parts gives nothing to the head.
   Head, jaw, chin and brows come from people of the heir's own sex, except what is carried from a parent.
2. **By hand:** any photo, any number of them from anyone, one at a time. No refusal, no message each time. The first time the face has to move, one sentence: **"Nobody wears another's whole face. Some of this stays yours."**
3. **Nine lines of the person's own**, drawn from their seed, each worth about .45 mm over the face, in every made face:

   | Line (shape pair in `MH.T`) | at full strength, mm over the face [M] | how it is used |
   |---|---|---|
   | head-scale-horiz; -vert and -depth (these two count half) | 6.0; 8.1, 10.6 | on the averaged head, before any part is laid on it |
   | forehead-scale-vert | 1.5 | the same |
   | nose-trans, mouth-trans, eye-trans up and down | 1.7, 2.6, 2.9 | the whole part shifts, nothing in it changes |
   | eye-trans in and out | 2.2 | each eye with its ball shifts, equal and opposite |
   | eyebrows-trans up and down | 1.0 | the whole part shifts |
4. **Distance:** root mean square after the best turn, shift and size, over every third point of the front of the face (skin points with z under -.02). Checked against every person as they are **and** their twin, Lina, Lisuna and Mateo included even while they are not givers. Under 2.0 mm: turn the nine lines away from that person, grow them by .08 up to 1.1, no line above .55 of its shape, and lay the parts on again; stuck between two people: next lines from the same seed, up to 8 times (5 was the most needed). Working model, to port as it is: `lead-tmp/rule4.py`.
   **The parts' masks must not cover each other's middle.** Today's do: 40% of the nose is overwritten by mouth and eyes, most of the cheeks by jaw and nose [M]. A makes nine masks whose cores are separate.
5. More than 12 new folds (2 of 100 random faces today), or a part that fits only outside .88 to 1.14 in size: the game draws again. A player's pick is allowed and tidied.
6. Runs after every pick, stir, release of the ring, and on Done. Never while the thumb is down, never on load. The move takes .4 s. The player's own shaping is never undone by it.
7. No name of a giver anywhere: screen, screen reader, save, share code, file of photos. No "start from ...", no presets.

---

## 4. The contract between the packages

Everyone builds against this from the first hour. **A change to it is agreed with the lead first, and written here.**

### 4.1 The recipe, `dna.face16` (whole numbers, optional, 400 to 700 bytes)
```
{ v:1, seed:9182736,
  skull:[["g07",42],["g02",33],["g11",25]], head:"o2",           head: an outline, or absent
  parts:{brows,eyes,nose,mouth,jaw,chin,cheeks,ears,forehead},   each "gNN", or "m" / "f": a parent without a model
  par:{m:{"nose.w":40}, f:{}},                                   only for "m" / "f": that parent's own shapes, in hundredths
  much:{nose:80},                                                how much of the part, default 100
  from:{mouth:"m",jaw:"f"},                                      parts still carried from a parent, for words and lines
  own:[9 numbers], sh:{"nose.w":12,"eyes.tilt":[6,9]},          shaping in hundredths; two numbers = left, right
  skin:{m:780,b:40,base:"s1",fr:20,su:30,mo:3,lip:0,tired:0}, eye:[4,4], browCol:-1,
  hair:{style:"tied-back",root:[31,20,14],tip:[52,36,24],grey:0}, beard:{style:"short",len:40},
  pin:["nose"] }
```
`g01...` are numbers in `parts.json`, only ever added to. `skin.m` = column x 100 of the table in `sims.md` 6.2 (100 to 1300), `b` = 0 olive to 100 rosy. Points and pictures are never saved. Unknown code: next best is shown, the text in the save is kept.
Body stays in the old genes and `BODYCOMP16`. Age comes from the person. Used from the 16th birthday on.

### 4.2 `game/characters/parts/parts.json` + `parts.bin` (made by A, read by B, C, E)
```
{ v, mark, nh:13471, unit:.00002, limit:200, maxFolds:12,
  givers:[{id,sex,eyes:[[x,y,z,r],[x,y,z,r]],iris,fit}],          order never changes
  regions:["brows","eyes","nose","mouth","jaw","chin","cheeks","ears","forehead"],
  check:[{id}],  outlines:[{id:"o1",word:"round",sh:{...}}],
  styles:{"tied-back":{file:"lisuna-tied-back",root:"root-tied-back.jpg",ref:"<block>"}},  beards:[...],
  blocks:{mean,heads,masks,hr_ptr,hr_ind,hr_w,tri,twin,uv,joints,weights,morphs,far,check,neck,ba_ptr,ba_ind,ba_w,body...:[offset,count,"i16"|"u16"|"f32"|"u8"|"i8"]} }
```
`mark` goes on every address as `?v=`, or the offline cache keeps old files. Pictures beside it: `skin-<base>.jpg`, `bend-<base>.jpg`, `body-<base>.jpg` (tone already divided out), `gNN-fine.jpg`, `gNN-bend.jpg`, `gNN-brow.bin`, `root-<style>.jpg`, `beard-*.bin`, `years-*.jpg`, `tiles-<part>.jpg` + `tiles.json`, `plate-*.jpg`.

### 4.3 `MADE16`, `055zzz7f` (B). Pure arithmetic: no page, no graphics, runs in node
```
load(fetchBytes) -> Promise;  ready;  PARTS;  SHAPES;  PULLS;  GIVERS;  OUTLINES
SHAPES["nose.w"] = {part:"nose", lo:[names], hi:[names], min:-90, max:100, less:"narrower", more:"wider", small:false}
PULLS.nose = {front:{pull:["nose.w","nose.len"],move:[...],size:["nose.turn","nose.size"]}, side:{...}}
random({sex,people,seed,keep,pin,parents,also}) -> recipe        also: recipes this face must keep away from
child(recipeM, recipeF, {sex,seed,mShapes,fShapes}) -> recipe
genesToShapes(dna) -> {"nose.w":40,...};   shapesToGenes(recipe, dna)      MHMAP (010:1172), both ways
pick(recipe, part, id) -> recipe;  settle(recipe, lastPart) -> {recipe,moved,near};  near(recipe) -> mm;  mend(recipe) -> recipe
newHead() -> head;  build(recipe, age, head)
   head = {P:Float32Array(40413), N:Int8Array(53884), eyes:[4 numbers x2], move:Float32Array(9*7), rim:Float32Array, folds}
grab(recipe, head, part, verb, view, small) -> grip = {keys:[..],n,idx:Uint16Array,ring:Uint16Array,d:[Float32Array..],at,u:Float32Array}
solve(grip, J, dx, dy);  pull(grip, head);  drop(grip, recipe) -> recipe
tone(m,b,out) -> [r,g,b] linear;  words(recipe, part);  code(recipe);  read(text)
```
`J` = how far the grip's point `at` moves on screen (px) for one unit of each key, 2 x keys, filled by E with `MADEDRAW16.toScreen`. `solve` is `du = s*Jt * inverse(J*s*Jt + e*I) * d`, then the soft end `L * tanh(u/L)`. The same call serves stick (speed x time), finger and mouse. Arrays are made once in `newHead` and `grab`; `solve`, `pull` make nothing new.

### 4.4 `MADEDRAW16`, `055zzz7g` (C)
```
name(dn) -> "made:<uid>";  wants(dn, age) -> true when face16 is there, 16 or older, S.made16 !== false, files usable
entry(name) -> an entry of PEOPLE16's own form;  free(name);  rename(fromUid, toUid)
show(dn, age, {points,skin,hair,body}) -> Promise          brings what is named up to date with dn.face16; old picture stays until the new one is whole
head(dn) -> the live head (4.3);  live(dn, grip)            sends touched points while pulling
tone(dn, m, b)                                             quick small bake while the finger is down
toScreen(dn, x, y, z, view, out)                           rest place on the head -> px;  ready(dn);  ms{}
pose = null | {lx,ly,lid,smile,talk,still}                 what the face does while the creator is open
```
Doors C opens, one or two lines each, **all of them C's to edit, nobody else's**:
| File | Door |
|---|---|
| `055zzz6zb` `fileOf(dn, age)` | after the founder and Pale lines, **before** the `FAM.dna` line: `if (MADEDRAW16.wants(dn, age)) return MADEDRAW16.name(dn)`. The two callers pass the age |
| `055zzz7b` `get`, `take`, `weigh`, `free`, `space`, `pale` | names starting `made:` go to `MADEDRAW16`; the player's own is never thrown out; `pale` is 0 for them |
| `055zzz7b` draw | place and normal from `e.pb` (16 bytes a point) when it is there, everything else from the shared buffer |
| `055zzz7a` `read` | uses `MADEDRAW16.pose` when it is set |
| `055zzz7e` `dress(dn, style)` | a made person: write the recipe's style and `show(...{hair})` |
| `055va` | hand colour follows the tone |
| `055zzz7d` later | takes the body from `entry.body()` in place of `<name>.bin` |

`STRAND16` needs no door: a finished entry put into `STRAND16.sets` is used as it is [R]. Hair and body must be ready in the same frame, or the old person is drawn [R].

### 4.5 `CREATOR16`, `055zzz7h` (E)
```
open({dna, age, lines:[first,second], recipe, parents, tone:[from,to], sexFixed, pages:["face","skin","hair","body","you"], name, familyName, water:true}) -> Promise<{done, dna, name}>
now -> {dna, recipe, age, page, part, view};   close(done)
page({id, word, order, show(el), hide(), pad(button, held), part(name)})      how F adds pages
change(words, fn(recipe, dna), {points,skin,hair,body})                       one undo step
try(fn, what) / keep(words) / back()                                          a photo or colour tried on, kept, or put back
look({turn, tilt, near, light});  say(text);  row(el, items, on)               the shared photo row, pad and touch included
```
It sets `CAS.on`, `CAS.draft`, `CAS.opts={limited:true,creator16:true}` itself and wraps `renderCAS`, `casPad`, `casClose`. `limited` also keeps today's L3 handler (043:1179) quiet [R]. The draft's `uid` is a **negative number**, never text (text turns the old face to NaN).

### 4.6 `HEIRFACE16`, `055zzz7j` (G)
```
open(road, holder) -> Promise;  start(dna, parents) -> recipe;  due();  carried(dna) -> [{part,from}];  finish(holder, dna, name)
```

### 4.7 Photos (made by D, read by E and F)
`tiles.json`: `{nose:{file:"tiles-nose.jpg",px:224,views:["quarter","side"],order:["g01",...],say:{g01:"Short, broad, turns up a little."}}, ... , hair:{...}, head:{...}}`. Rows are views, columns are `order`.
`plates.json`: `{door:{file,key:[.55,.45,-.70],sun:.35,amb:.62,sound:"..."},noon,hearth,moon}`.

### 4.8 Day one
So that seven people can start together: **A's first job is a rough `parts.json/bin` in the final form, cut from today's packed heads** (old lids, stubble and all). `tmp/mix.py`, `engine-tmp/body.py`, `neck.py` already compute nearly everything in it. B, C, D work on that until the twins come. E and F work against `tests/creator/stand-in.js` (E's file): the same function names, one packed person drawn, numbers that change. G starts with the founder stamp, which needs nobody.

---

## 5. The seven packages

Every package: `HH.on` owner `claudeA`; module header with what, why, research (`docs/HEIR-CREATOR.md`); nothing new made per frame; no names of real people or of givers in anything shipped; own files only. Each hands the lead its `INDEX.md` row, its page for the docs and its list of what is untested.
**Browser tests one at a time for everyone:** `flock /tmp/esmaru-browser.lock node tests/...`, in the background.

### A. The givers: `tools/creator/`, `game/characters/parts/` (not the tiles and plates)
**Owns** `tools/creator/{parts.py,twins.py,skins.sh,roots.py,onebody.py,beards.py,check.py,README.md}`, all files of 4.2 except D's.
**Does**, in this order
1. The rough pack (4.8).
2. **Twins**: `faces.make` at 25, age shapes off (`head-age`, eye bags, lid fold down, laugh lines, double chin, drooping corners halved; list in `lead-tmp/twins.py`). Ten givers at the start, five women, five men, one per person (young Ralena counts as Mira). Aulinai and Oswin give bones, never their pallor. Lisuna joins as soon as she passes the check: she shares the points. Mateo needs one careful offline fit onto the shared head, next in line, because he is the only Castilian giver. Lina stays out until Jessie says yes; Nessa and Tobin when their models exist.
3. **Bare skins**: `skin.py` without grooms, own seeds, one woman and one man to start (`s1`, `s2`), tone divided out, `under_clothes` off, one wrist cut for all. Then `gNN-fine` and `gNN-bend` for eyes, nose, mouth.
4. **Hair**: for each saved style the root mask and the head it was grown on, for the fit. All ten of `HAIRSET16`, Lisuna's own, and the styles that so far sit on one head only.
5. One body with its table and neck table. Later: beards out of the hair files, the years layer.

**Done when** all givers stand side by side at 25, bare, and none looks old, bearded or patched; `check.py` passes: same uv for all, seam under .01 mm, nine masks with separate cores, no lid in an eyeball, folds no more than at home, no givers' names in anything A adds (the hair files keep the addresses they have; those are never shown).
**Tested by** `python3 tools/creator/check.py`. **Looked at**: `qa/creator/twins.jpg` (each person beside the twin, front and side), `skins.jpg` (bare skins at three tones).
**Note**: twins stand a little closer together than the people do: 2.97 mm on average against 3.14, least .91 [M]. The rule still holds.

### B. The face maker: `055zzz7f-made-person.js`
**Owns** that file and `tests/made-person.cjs`.
**Does** all of 4.3 and section 3: mix by region with the best fit on the part's rim, the nine own lines, shaping, tidying (lids off the ball, lips not crossing, chin off the neck), random, children, old genes both ways, grab and pull, tone table, words, code (`EF1-...`).
The table of parts and shapes is `plan-player.md` section 6 with its limits; the ranges are then set from our own people plus a quarter. The six shapes that don't exist (marked * there) are made from the 5,000 points and kept in `parts.bin`.
Every shape the ring can use has a word pair: "wider / narrower". The whole face mirrors the **change**, not the points, so nobody is the same left and right.
**Done when** the node test passes: 2,000 random faces, 300 children, every giver with 4 to 9 parts picked and then all of them; at least 2.0 mm from everyone in `check`; a picked part keeps its photo's shape within .15 mm after the best fit, whatever `settle` does; the same recipe gives the same face; recipe under 700 bytes; unknown codes survive; `solve` puts the point where it was asked within 5% inside the limits; 300 pulls make no garbage.
**Tested by** `node tests/made-person.cjs` (no browser). **Looked at**: `qa/creator/rule.jpg`, drawn plainly: each real person beside "everything picked from them", and 24 random faces.

### C. Into the picture: `055zzz7g-made-draw.js` and the doors
**Owns** that file, the doors in 4.4, `tests/made-draw.cjs`.
**First, the proof with a stop rule**: one mixed head from the rough pack, drawn **for the player**, by the game's own shader, with one nose pulled. **If it does not stand after two rounds, change the way in**: build the person's whole 48-byte buffer from the recipe and hand `PEOPLE16` an ordinary entry, at the cost of 1.2 MB sent on every release. The other packages don't notice.
**Then**
- Points: shared fixed buffer for everyone made, 216 KB of place and normal per head, body by the table from `mhbShape(dna, age)`, neck band, wrists, eyeballs at their real size, lashes and brow hairs riding on their part.
- Skin bake, in linear light, in this order: nobody's skin x tone, creases of the part's giver around eyes, nose, mouth, lips, blood in the cheeks, brows, **roots of the hair worn**, beard, freckles, moles, scars, years. While a finger is on the tone: 512, no small copies; on release 1024. One giver's pictures in memory at a time.
- Hair on any head: the 72 x 36 grid of `models.md` section 7, from the style's own head to this one; guides and bumpers move the same way; below the neck the shift fades and the shoulders carry it [?].
- Growing old, fat, thin, starved, wet, dirty, hurt: same uniforms and same coarse body as everyone.

**Done when** a made man and a made woman stand by the hearth beside Mira and nobody could say who was made here; they talk, blink, get wet, starve, turn 75, wear three old outfits and all hairstyles; hands, neck and face are one tone; switching `S.made16=false` gives the old person back; 30 changes in a row leave memory where it was.
**Tested by** `tests/made-draw.cjs proof|world|hair|memory`. **Looked at**: `qa/creator/draw-*.jpg` (day, shade, fire, moon; front, side; largest and smallest head with every style; smallest and broadest body with braids).
**Merging**: other work has open changes in `6za`, `6zb`, `7a`, `7b` right now. The doors go in last, by hand, on the newest version of those files, then `people-look`, `hair-set`, `lisuna-body` run again.

### D. The photos and the light: `tiles`, `plates`
**Owns** `tools/creator/{tiles.cjs,plates.cjs}`, `game/characters/parts/tiles*`, `plates*`, `tests/creator-tiles.cjs`.
**Does**
- One sheet a row: brows, eyes, nose, mouth, jaw, chin, cheeks, ears, forehead, head outlines, hair. Crops and views as in the table of `plan-player.md` section 4 (nose and jaw from three-quarter and side, ears from the side, hair from behind).
- Taken with the game's own shader, in doorway light, from the giver's **young twin in nobody's skin**, one middle brown for all, so you compare shape and get what you saw. Pores, lashes and real light: a photograph, not an icon.
- **The tool refuses a picture** that shows an eye and a mouth together, or more than 30% of the face.
- A line for each, in plain words, saying what you see: "Narrow, a bump high up, healed crooked." About 130. Somebody over 45 gets "The bone, not the years." No names, no praise, nothing that calls a tone or a nose better.
- Four backdrops, 1024 x 512, out of focus, from real places in the game: door, noon yard, hearth, moonlit path, with their light numbers (`plan-player.md` section 11).

**Done when** all rows are there for all givers, every picture is sharp at 2x, and somebody who knows the cast can't name anyone from a tile at a glance.
**Tested by** `tests/creator-tiles.cjs` (every giver and view has a picture and a line, sizes under 250 KB a sheet, the refusal works, no name in a sheet, a line or a file name). **Looked at**: each sheet, and each tile beside the face it produces.
Starts at once on today's heads with the existing lab; runs again when the twins come.

### E. The screen and the ring: `055zzz7h-creator.js`
**Owns** that file, `tests/creator-pad.cjs`, `tests/creator-touch.cjs`, `tests/creator/stand-in.js`.
**Does**
- The opening in the water and the three choices; Stir with ripple; first and second line (`plan-player.md` 2). Any button skips. If files don't come in 6 s: the heir keeps the inherited look, the story goes on.
- The picture over the whole screen, face in the middle of the free space, the tray at the side or below (sizes in `plan-player.md` 3). The person turns; light and backdrop stand still. Going nearer narrows the lens, so noses don't swell.
- The Face page: parts, photo row, ring with thread, Pull / Move / Size and turn, small parts, both sides or one, numbers as rows with minus and plus, "How much", "Start this part again".
- Undo and redo in words, 60 steps, one per gesture; "before" while held; the last eight stirred faces; six kept faces in `hh_faces16`; the code to copy; a draft one second after each change.
- Alive: breath, blinks, glances, still eyes while you shape, one blink after an eye was changed. Sound: water, a thumb on wet clay, a dull tap at the end of a pull.
- Reduce motion, no timed input, every hold can be a press, nothing told by colour alone, targets 44 px, text 26 px at 1080p, off-screen text for screen readers.

**Done when** the whole face can be made with only a pad, only one finger, only taps, and only keys; the ring's thread end follows the hand one to one; undo brings back the exact recipe; no pointer or cursor is ever on screen with a pad; a killed page opens again on the same face.
**Tested by** `creator-pad.cjs` (walk to the nose, third photo: **nose points moved, ears did not**; pull wider: width in mm grows; turn the head, same pull: the tip comes forward and the width stays; undo, redo, before, stir with a pinned nose, done) and `creator-touch.cjs` at 390 x 844 and 844 x 390. **Looked at**: `qa/creator/screen-*.jpg`, phone, tablet, television.

### F. Skin, hair, body, you: `055zzz7i-creator-pages.js`
**Owns** that file and `tests/creator-pages.cjs`. Adds its pages through `CREATOR16.page`, nothing else.
**Does**
- **Skin**: one field, light to deep and olive to rosy, stepping by D-pad, words beside it ("deep, red-brown"), never food, never "fair" as praise. The heir's range: **Keilan heirs have only the browns (columns 6 to 13), many of them, never white**; two hearths from the lighter parent to the deepest Keilan brown; settlers and people of the boats the whole field. The Pale's pallor is on nobody's field. Then freckles, sun, moles, a scar, tiredness, lips; eye colour.
- **Hair**: every saved style on anyone, photo from behind, the text the style already carries (`HAIRSET16.styles[k].says`), colour at roots and tips, grey, brows; a style is fetched after 350 ms on its photo and the old one stays until it is whole; one style in memory at a time. "Tie it back while I work." Beards from 16, when A has them.
- **Body**: the same ring on shoulders, chest, waist, hips, seat, arms, thighs, calves, neck and height, driving `BODYCOMP16` and the old genes. No second system. Fat and muscle are where the heir begins; life goes on changing them. Always dressed. Under 18: no Body page.
- **You**: the whole figure in the doorway, nine walks, the name in a real text field (32 letters, the letters panel of 048 for a pad), the family name fixed for a child of the story. "People will know you by this face. Hair you can change at home." This is me / Not yet.

**Done when** every page works on pad, touch and keys, nothing on one page resets another, and a new tone shows the same on face, chest and hands.
**Tested by** `creator-pages.cjs`, with skin measured as in `people-look.cjs`. **Looked at**: five tones in four lights, every style on three heads, eight bodies.

### G. The heirs: `055zzz7j-heirs-face.js`
**Owns** that file and `tests/heir-roads.cjs`. Edits no old module: `HH.on('switchTo:after')`, and wraps around `panel70`, `openCAS`, `LIN119.mix`.
**First, alone, before anything else: the founder's stamp.** `switchTo` (005:448) leaves `FAM.castId112='pc.founder'` and `trueName112`, so `ALVARO_KEEP` (055ztb) marks every child heir as Mateo within a second. Confirmed by reading [R], **to be proven in play first**. Clear both after `switchTo` unless it is the founder; take the wrong mark out of saves of generation 2 and later.
**Then**
- Opening, by road (`heirs.md` section 1): child heirs on "Go on" of the years panel (`hr3YearsOk`) or of "What the years made" (`hr3madeOk`; by itself 8 s after `darkPath:heir` if that panel stays away); kin after the ending; "Play as" from 18, otherwise on the 18th birthday; new people, Life on the Island and Creative where `openCAS` opens now. Keep `HR3.hold` until the screen closes. It opens **before** the succession film, so the film shows the made face. **Nothing here may block the story**: a timer goes on without it.
- The start: two parts from the mother, two from the father, five from others, then `settle`. An old-style parent gives his or her real features through `genesToShapes`. A small copy of both parents' looks goes into `P118` before the founder leaves the world.
- Done writes together: `face16`, `sex`, `frame`, `FAM.sex`, `skinRGB`, nearest `skin`, nearest old genes and hair, `casMade=1`, `look1125='own'`, `_v`; then `checkpoint63` and `saveGame(false)`, because `casClose` doesn't save [R]. Never on the founder. Blood, faith, law and group are not touched.
- `P118.face16due` while it is open. Until the heir first sleeps, the basin at home offers "Look again". After that hair and beard only.
- Old saves: drawn as before; an heir from one is offered the creator once at the mirror.
- Next: children, brothers and sisters, townspeople through `MADE16.child`; and **the people at the door answer the face**, only when it is true in the recipe (drafts in `plan-player.md` 10; the Keilan in their own language first, from the dictionary; for a held mother no word of romance). Jessie reads all lines before they go in.

**Done when** on all ten roads it opens or rightly doesn't, the heir is never drawn as Mateo, daughter and son keep the right words, skipping works, no network works, a page killed half way comes back, and an old save loads.
**Tested by** `tests/heir-roads.cjs stamp|roads|saves|lines` on the virtual pad.

### The lead
Holds this file, `source/main/INDEX.md`, `docs/HEIR-CREATOR.md`, the briefs, `tests/heirs-creator.cjs` (the whole way on the pad: an heir takes over, water, nose by photo, stretched, tone, hair, Done, film, hearth, save, load, the same face), the regression runs and going live.
First hour: move the research of `sims.md`, `models.md`, `heirs.md` and the tables this plan points to into `docs/HEIR-CREATOR.md` with [S] and [G] and the gaps, because this folder is scratch and can vanish.

---

## 6. The controls, for everybody

| | Pad, on the face | Pad, photos open | Touch | Mouse and keys |
|---|---|---|---|---|
| Choose a part | D-pad, the way it lies on the face (fixed table) | LB, RB | tap its marker or its name | click, arrows |
| Photos | A opens | D-pad along, A keeps, B puts back | swipe the row, tap | Enter, arrows, Esc |
| Pull | left stick | left stick too | drag the ring | drag the ring, W A S D |
| Move the whole part | hold LT + stick | same | chip Move, drag | Shift + W A S D |
| Size and turn | hold RT + stick | same | chip Size, drag | Alt + W A S D |
| Turn the person | right stick, stays where you leave it | same | drag beside the face | drag beside it |
| Near, face, whole | R3 | same | two fingers | wheel |
| Small parts | Y | same | button | X |
| Both sides or one; face before | View; hold View | same | buttons | M; hold C |
| Undo; redo | X; hold X | same | buttons | Z; Shift Z |
| Page | LB, RB | | tabs | Q, E |
| Stir the water | button in the bar, D-pad down past the chin | | button | R |
| To the last page; leave | Menu; B twice | B closes the row | buttons | Ctrl Enter; Esc twice |
| Lights | bar at the top, D-pad up past the hair | | bar | 1 to 4 |

L3 does nothing on purpose: it gets pressed by accident while pulling. Dead zone from the pad's own setting, speed grows with the square, whole range in 1.6 s. A short low rumble at the soft end.
**Kept clear of the EA patent as far as we can read it** (US 10,275,947, `sims.md` 1): no cursor on the face, a part is chosen by stepping or by its marker, zoom never chooses, small parts is a button, and you pull a ring beside the face, not the face.

---

## 7. Speed and memory

| | Aim on a phone [G] | Known |
|---|---|---|
| a step while pulling | under 4 ms; over 8 ms: every second step, blended | whole head 1.2 ms in node here [M]; **no phone has been measured** |
| photo to first movement of the face | under 100 ms | |
| its skin settled | under 400 ms | |
| Stir | under 450 ms, behind the ripple | |
| first download | about 5 MB, starts when the years panel opens | the rest when its row opens |
| memory for the heir | about what one packed person takes | shared fixed buffer; people of the world are freed while it is open |

World not drawn while open. Pixel ratio 1.5 at most. `touch-action: none` on the picture only, so the rows still scroll. Buffers and pictures freed on leaving. A line of times (`?creatortimes`) shows on the screen, so Jessie's own phone can give the real numbers.

---

## 8. The order things go live

Work goes to the side branch as each piece is done, with its docs. To `main` when its gate is passed: by the memory notes (23 Dec) Jessie has already said finished work goes there at once; the lead confirms that still stands.

| | Goes live | Gate | Needs |
|---|---|---|---|
| **0** | The founder's stamp fixed. Every heir is somebody else than Mateo, with today's creator | `heir-roads stamp`, a daughter and a son, old save mended; `story`, `alvaro-body` | G |
| **0b** | Parts, maker, drawing, screens as they get done, **switched off** (`S.made16` off, nothing opens) | the game plays exactly as before; regression set | A to F |
| **1** | **A face of your own**: child heirs on roads A and B. Water, random mix, photos for every part, pull, move, size and turn, tone, eye colour, all hairstyles, undo, draft, Done, the photoreal heir in the world | `heirs-creator`, `creator-pad`, `creator-touch`, `made-draw`, `made-person`; the sheets below looked at; memory level | A 1 to 5, B, C, D, E, F (Skin, Hair), G |
| **2** | **Everyone who starts anew**: all roads, Creative, Life on the Island; Body and You pages; kept faces and code; four lights; "Look again" | `heir-roads` all ten, `creator-pages` | E, F, G |
| **3** | **Years and marks**: beards, freckles to scars, growing old with the years layer; Mateo and Lisuna as givers | sheets at 18, 40, 55, 75 | A, C, F |
| **4** | **Blood shows**: children, brothers and sisters, townspeople made the same way, people's lines, hair at the mirror, new clothes through the `GARB16` door | `heir-roads lines`, `smooth-frame` with a full street | G, C |

If delivery 1 runs long, drop in this order: kept faces, scars and moles, turning a part, the second pair of skins. **Never drop**: the random start, photos, the ring, tones, hair, saving.
The old creator stays behind a setting and as the fall-back until step 2 has been played; then its face pages go.

**Before anything is called finished, somebody looks, big, at:** 24 random faces by day, shade, fire and moon; each real person beside "everything picked from them"; one nose on three faces; every shape at both ends, then blink, smile, speak; deepest, middle and lightest tone on face, chest, hand; every hairstyle on the largest and smallest head; the made heir beside the cast by the hearth. The question each time: would you take it for a photograph, and is it one person?

Regression each time: `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, `people-look`, `hair-set`, `lisuna-body`, `alvaro-body`, `holding-house`. Briefs with a dated leading page: Reference Art, Gameplay and Controller, Game Bible, Development Notes.

---

## 9. What can still sink it, and who finds out first

| Risk | Found by | Then |
|---|---|---|
| The player can't be drawn by the new path | C, first proof | the ordinary-person way in (package C) |
| Twins don't look like photographs, or all alike | A, `twins.jpg` | more grain from the giver; more women first |
| 2.0 mm still reads as the real person | B, `rule.jpg`, then Jessie | 2.4 mm |
| Hair below the neck on other shoulders | C, `hair` | those lengths ride on the shoulders; until it holds, loose lengths stay at the head's own size |
| Neck band on narrow shoulders (up to 6 mm smoothed) | C, in motion | widen the band |
| Two teams in the same files | lead | doors last, on the newest version |
| Too slow or too full on a real phone | `?creatortimes` on Jessie's phone | steps halved, one 512 picture for the body |
| A settler's child has few Castilian faces to draw from: nearly all givers are Keilan | already known | parents' own features through their old genes, Mateo as giver; more settlers with models later |
| Photoreal heir beside a family that isn't yet | delivery 1, by eye | delivery 4 makes them with the same maker |

---

## 10. Only Jessie can answer (work goes on with the default)

1. **The patent.** EA holds a US patent on shaping a face by grabbing it directly. We build a ring beside the face and step from part to part, which stays clear of it as far as we can read; no lawyer has looked. Is that all right to release? **Default: yes, built this way, and no direct grabbing.**
2. **May players pick Lina Fen's features?** **Default: no, they stay out until you say yes.**
3. **May the whole face be changed again later in the heir's life?** **Default: only until the heir's first sleep. After that, hair and beard at the mirror.**

Settled without asking, from words already given: Keilan heirs keep to the browns; daughter or son stays as chosen before; no names of givers; no start from a person. Dialogue lines wait for Jessie's reading when they land.

---

## 11. Checked for this plan, and not checked

**Checked**: `switchTo` and the founder's stamp (reading); a ready entry in `STRAND16.sets` is used; the doors in 6zb and 7b are one or two lines; `hr3YearsOk` can be caught by wrapping `panel70`; `build16` cuts nothing; twins and bare skins are possible with today's tools; the rule at 2.0 mm with twins, and with every picked part keeping its shape; times in node; free module numbers; `dna.face16` is not used by anything.
**Not checked**: any phone; a mixed face in the game's own shader; fine creases from different givers beside each other in that shader; nine parts in place of the seven that were measured (B measures again); Lisuna's and Mateo's distance; long hair on other shoulders; the feel of the ring; the patent's full text.
Scripts of this plan: `lead-tmp/twins.py`, `rule.py` to `rule4.py`; **`rule4.py` is the one to build from** (run with `scratchpad/bl/bin/python`). A turns them into `tools/creator/`.
From the memory notes, not from the code: Keilan never look white and differ from one another; every hairstyle is kept for anyone; photoreal for everyone; clothes rest on the skin; Lina's features need a yes; finished work goes to `main` at once.
