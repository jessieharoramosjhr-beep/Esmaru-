# How the photoreal people are made, and how to mix and stretch them

Read-only survey, 25 Dec 2026, for the heirs' creator. Everything marked **[checked]** was measured on the real files with numpy or node; **[read]** is from the code; **[est]** is a reckoning, not a measurement.
Files under `/home/user/Esmaru-/game/characters/people` and `/hair` were being remade by other work while this was read: trust the shapes and rules here, take sizes again at build time.
Proof scripts (scratch): `/tmp/claude-0/s/205418869059/scratchpad/team/creator/tmp/` (`mix.py` mixing, `pic.py` pictures, `hair.py` hair on other heads, `tg.py` shape targets, `mhd.py` targets the game already has, `lin.py` stretching against the full maker, `bench.js` times, `ring.py` neck seam, `last.py`, `lash.py`).
Proof picture: `/tmp/claude-0/s/205418869059/scratchpad/team/creator/models-mix.jpg` (each row: base person, up to three givers, then the mix from the front and turned; plain test light and plain eyeballs, not the game's shader).

## 0. The answer in short

1. **Yes: one head mesh for everybody.** All 13 packed people, and Lisuna, share the same head: points 0 to 13,470, same order, same triangles, same picture layout. A nose is the same point numbers and the same pixels on everyone. **[checked]**
2. **Features mix cleanly.** 7 parts x 110 pairs of people were swapped by weights: the given part is first laid on by a best fit (turn, size, place) over its rim. No visible seam; new folded triangles 0 on average for five parts (nose worst 4, cheeks worst 16). Without the fit it tears. **[checked]**
3. **The stretching data is already in the game.** `/home/user/Esmaru-/game/mh-data.js` (loaded today for the old heads) carries 286 head shapes, the same ones as `tools/leads/base/shape`, equal to .001 mm, on 5,000 points that include all 4,244 base points the fine head needs. **Nothing new to ship but one table**: 74,004 weights that turn the 5,000 points into the 13,471 (309 KB raw, 81 KB zipped). **[checked]**
4. **It is fast enough to do live in plain JS.** Here, on a busy core: shapes .02 to .06 ms, fine points .22, seven-part mix .30, normals .71, a whole hairstyle's 56,745 points .85. **[checked]** On a phone perhaps 6 to 10 times that, so 8 to 13 ms for a drag step without the hair **[est]**.
5. **A straight push equals the full maker** to .06 to .95 mm (worst point) for nose, mouth, eyes, cheeks, ears, head width, so the offline maker is not needed at run time. **[checked]**
6. **Any hairstyle fits any head live**, through the shared mesh: as good as hair grown on that head (3% of near points under the skin, against 4 to 10% for the ones grown there). Just moving and sizing it leaves 16 to 43% under. **[checked]**
7. **Skin tone** = the picture times (new tone / old tone) in linear light. It works on everybody, but lips, lid rims, brows and painted hair roots are absolute colours and need masks.
8. **What blocks it today: hair roots, shaved scalp and beard are painted into each skin picture.** The creator needs bare-headed skins (one offline run) and one small root mask per hairstyle.
9. **Bodies do not share one mesh** (two picture layouts, and the wrist cut renumbers points). Give the creator one woman's and one man's body made with a fixed cut.
10. **A face that is nobody's**: skull averaged from several people + parts from several; keep it at least 1.5 mm from every real one (section 3).
11. **Not mixable: Don Alvaro / Mateo** (a supplied mesh of his own). Lina's face is a special case: ask Jessie first (section 10).

---

## 1. What a packed person is

`game/characters/people/<slug>.json`, `.bin`, `-skin.jpg`, `-bend.jpg`, `-body.jpg`. Thirteen are packed: asha-wren, aulinai, aulinai-before, dara-wren, ivo-reed, lina-fen, mira-vale (Ralena, 50), oren-clay, oswin-reed, ralena-young, soren-moss, toma-fen, willa-reed. `PEOPLE16.own` switches on eleven (not aulinai-before, lina-fen).
Made offline: `tools/people/dump.cjs` (bones and body from the game) -> `person.py` (shape) -> `skin.py` (head pictures) -> `body.py` (body picture) -> `pack.py`. Hair separately in `tools/hair`.

### Bytes **[checked, mira-vale; the others within 2%]**
| part | bytes | what |
|---|---|---|
| skin | 1,215,840 | about 25,330 points x 48 |
| skinI / farI | 261,932 / 70,796 | full list (43,600 to 43,980 triangles) / light list (11,800) |
| eye, eyeI | 17,024 / 12,096 | 1,064 points x 16 |
| hair, hairI | 380,672 / 60,288 | lashes and brow hairs, 11,896 points x 32 |
| whole .bin | about 2.02 MB | |
| pictures, JPG 1024 x 1024 | 70 to 185, 130 to 230, 57 to 137 KB | skin, bend, body |

On the graphics card: buffers about 2 MB, hands, hair 1.6 to 2.7 MB; pictures 3 x 1024 with mips = 12.6 MB as RGB, 16.8 if the driver keeps RGBA; phones halve bend and body (6.3 to 8.4 MB). Room for 14 people, 7 on phones. The CPU keeps **no** copy of the points: the creator must fetch the .bin itself and keep them.

### Skin vertex, 48 bytes (`tools/leads/export.py`; attributes in 055zzz7a)
| at | type | what |
|---|---|---|
| 0 | 3 float | place, metres, standing on the ground at the person's own height |
| 12 | 3 int8 + 1 | normal; open sky (ao) |
| 16 | 2 uint16 | picture place. **v runs DOWN** (row = v x height): do not flip it |
| 20 / 24 | 4 + 4 uint8 | bones (26), weights |
| 28 | 12 int8 | expressions: blink yz, jaw yz, smile xyz, brow up y, brow in xy, pucker xz; times `J.morph[6]` metres |
| 40 | 4 uint8 | curvature / 250 per m, thinness, hair shade, part x 20 |
| 44 | 4 int8 | sky cone: direction, cosine of half its angle |

Part = round(k[3]/20): 0 skin, 1 body, 2 eye socket, 3 mouth lining, 5 teeth, 6 tongue. Game axes: the face looks to -z, her left is -x. The packer's own axes are flipped by [-1, 1, -1].

### Layout of the points **[checked, all 13]**
| points | count | same for all? |
|---|---|---|
| 0 to 13,470: head skin 12,315, sockets 672, mouth 484 | 13,471 (13,092 different places) | **yes: order, triangles, uv, parts** |
| 13,471 on: neck strip and body | 10,070 to 10,286 | no |
| the last 1,765: teeth 1,512, tongue 253 | 1,765 | yes, once their numbers are shifted by the body's count |

- The first `J.head` = 85,770 entries of skinI are the head (28,590 triangles). Entries below 13,471 are the same numbers in every file; teeth and tongue entries differ by one constant per person (N - 1,765).
- **Correction to `now.md` (0.3 and section 8):** it says each file numbers its head points its own way. Only teeth and tongue do; no map through the index list is needed.
- Differ on the head: places, normals, ao, k, cone. Nearly the same: weights (96%), bones (99%), expressions (mean .4 to .8 of 127). So: mix places, ao, k, cone and expressions; take weights and bones from the body's owner; work normals out again.
- Worked-out normals (weld, area-weighted sum) match the packed ones: middle .18 degrees, p99 .4 to 1.6 **[checked]**.
- The head's light list differs per person (made by meshoptimizer), but any one person's head part of farI fits every head, once teeth/tongue are shifted.

### Lisuna, Alvaro, the bare bases
- `/home/user/Esmaru-/game/characters/lisuna/lead.bin` (30,157 points) holds all 13,471 shared head points (found by uv; 99.7% in the same order), pictures 2048 and 1024. **Her face can join.** Her body is another mesh and her head has 213 more triangles at the neck.
- `game/characters/don-alvaro` is a supplied mesh (loose triangles, 25 floats a point, own picture layout). By point number he cannot be mixed. To offer his features someone must fit the shared head to him offline (as `faces.py` 'of' does for Lisuna).
- `woman-base`, `man-base` (used by `055zzh-supplied-bodies.js`): fat and starved body shapes for the OLD 4,524-point body, not faces.

### Bones and expressions
26 bones: `J.origins[26]`; head = 2, hands 19 / 21 (fingers folded in). Hands are drawn by HANDSKIN, fitted to the wrist ring: `HANDSKIN.fit({D,O,sex,sk,wr,ring})` from `J.hands`.
Six expression fields only (blink, jaw, smile, brow up, brow in, pucker) in `uM0`, `uM1`. The base has 52 (`tools/leads/base/face`).

---

## 2. Where eyes, lashes, brows and teeth sit

- **Eyeballs**: `J.eyes` = two centres and radii. The eye block is the same shape on everybody about its centre, in units of the radius (to .012 mm **[checked]**). So a new eye = same mesh, new centre and radius.
  Byte 12 (openness: how much the lids shade that spot) is ray-cast per person and differs much (mean 21 to 72 of 255). Take it from whoever gives the eyes; when lids are stretched, keep it (small error) or work it out again at Done.
  Iris is colour only: `uIrisA/B` (two linear colours, `J.iris`), radius .0062 m. Eye colour is a free choice.
- **Lids**: points within 4 mm of the ball were pushed out to it by person.py. A rigid move of eyes + lids together keeps the fit (after a swap 305 against 303 points within .2 mm of the ball **[checked]**). Stretching lids alone does not: afterwards push any lid point inside the ball back to its radius (loop over the eye region, about 1,600 points).
- **Lashes**: first 5,656 points (808 lashes of 7) of the hair block, the same lashes in the same order for all. Moved by the nearest head points only: mean .25 to .77 mm off the made ones; moved and turned with the lid: .26 to .59 **[checked]**. So carry the base's lashes: per lash its 6 nearest head points once at load, then move and turn.
- **Brow hairs**: the other 6,240 points. **A different set on every person**, drawn from their own brow picture. Brows are chosen as one person's set, carried by the same root rule. Colour is `J.tones` (6 numbers: lash rgb, brow rgb), free to change. The brow is ALSO painted in the skin picture under them, so hairs and picture must come from the same person.
- **Teeth, tongue**: one set, laid in by a straight map (`affine`) fitted to the base's own teeth points; 1.2 to 10.2 mm differences. Move them with the mouth part's fit.
- Drawn: eyes at all near ranges, lashes and brows within 2.6 m (1.2 on low).

---

## 3. Mixing parts of several people

### Recipe, as proven in `mix.py`
1. **Head frame.** Subtract the head bone `J.origins[2]` from every head (raw places differ by up to 133 mm, only because people differ in height).
2. **Region weights**, one number a point per part, from the shape targets themselves: how far that part's own move-and-scale shapes shift a point, against the furthest; `smoothstep(.06, .55, m)`; smoothed over the welded mesh 6 times at .6. Shapes used:
   - nose: nose-trans-out, nose-trans-forward, nose-scale-vert-incr
   - eyes: l/r eye-trans-out, eye-scale-incr, eye-trans-up; plus all socket points (part 2) at 1
   - mouth: mouth-trans-out, mouth-trans-forward, mouth-scale-horiz-incr; plus mouth lining (part 3) at 1
   - brows: eyebrows-trans-up, eyebrows-trans-forward
   - chin and jaw: chin-bones-incr, chin-prominent-incr, chin-width-incr, chin-triangle
   - cheeks: l/r cheek-volume-incr, cheek-bones-incr, cheek-trans-down
   - ears: l/r ear-trans-up, ear-trans-forward, ear-scale-incr
   Ship as 7 x 13,471 bytes (94 KB raw). The skull is what is left. The same weights drawn into the uv layout are the picture masks.
3. **Lay the part on**: best turn + one size + place from giver to the current face, weighted `exp(-((w-.35)/.25)^2)` (the rim). It came out at size .79 to 1.25, turn up to 7.4 degrees.
4. `P += (fit(giver) - P) * w`. Order: cheeks, chin, ears, brows, eyes, nose, mouth.
5. Eyeballs, lashes and openness go through the eyes' fit (radius times its size); teeth and tongue through the mouth's; brow hairs through the brows'.

### Results, all 110 ordered pairs of 11 people **[checked]**
| part | rim off, as is (mean / worst mm) | rim off, laid on | new folded triangles as is (worst) | laid on: mean / worst |
|---|---|---|---|---|
| nose | 12.3 / 31.5 | 2.5 / 4.5 | 21 | .04 / 4 |
| eyes | 14.2 / 35.2 | 3.2 / 5.3 | 49 | 0 / 0 |
| mouth | 10.9 / 26.5 | 2.9 / 4.8 | 36 | 0 / 0 |
| brows | 15.9 / 37.9 | 3.3 / 6.1 | 28 | 0 / 0 |
| chin | 10.8 / 21.5 | 4.4 / 7.3 | 14 | .01 / 1 |
| cheeks | 12.3 / 28.6 | 3.4 / 5.9 | 17 | .69 / 16 |
| ears | 14.3 / 28.8 | 4.7 / 8.4 | 3 | 0 / 0 |

Six faces made of eight people each: no fold that was not already in one of the eight. The heads as made have 10 to 22 such folded triangles themselves (inner lips, ears). "Rim off" is spread smoothly by the weights, so it is a slope, never a step. Cheeks are the weakest part (they border everything): give them the widest rim.

### Never a whole person (the rule in `JESSIE.md`, this folder, 25 Dec) **[checked, `near.py`]**
The shared mesh makes the rule easy to hold and to test by number: lay two faces on each other (best fit), take the root mean square distance over the face points.
- Two real people of the cast are 3.2 mm apart on average (nearest pair 1.0, Ralena at 50 and at 32 1.1, furthest 5.5).
- **The skull can be a mix as well**: a weighted average of several whole heads, each fitted to one frame first, is a clean head (12 folded triangles, as many as a real one), 1.4 to 3.2 mm from everybody. So the head under the parts need be nobody's.
- 60 random faces each way: skull mixed from four people + seven random parts: nearest real person 2.1 to 2.2 mm (middle), 1.4 at least; no new folds at all, whether 2, 3 or 7 parts of one person are allowed. With one person's own skull: 2.2, least 1.5, folds up to 6. So a mixed skull is also the cleaner base.
- **All seven parts of one person, even on the average skull: only .7 mm from him: that IS him.** So the rule must count parts, or measure this distance and push the skull and the free shapes until it is above about 1.5 mm. The distance costs under 1 ms.
- The same holds for the pictures: base skin = a mix in log light of several bare-headed skins, not one person's; marks, scars and wraps are one person's own story and should not come along (`marks()` in cast/*.py paints them into the skin: leave them out in the bare-headed run, or as a layer).
- Photo tiles for picking: a crop round one region's mask of a person drawn on a neutral skull shows the feature and nobody's face.

### The neck
The head meets the body at 125 points (122 places), the same numbers on everyone **[checked]**. A whole other head on a neck: 12.2 mm off as is, 3.0 mean and **14.9 worst** after a best fit. So the neck always belongs to the body: fade every mix and every stretch to nothing over the last 25 to 30 mm above the seam (person.py `even()` spreads what is left over the neck the same way). Shapes that would move the seam at full strength: head-scale-vert 18 mm, chin-height 20, head-trans 28, neck-* 9 to 12, head-scale-horiz 6, head-oval / round / angle under 1.

---

## 4. Mixing the pictures

- `skin.jpg`: colour, sRGB. `bend.jpg`: R, G slope in the picture's own frame, B roughness; the shader finds the frame from derivatives, so it is right on any shape. `body.jpg`: colour; its cloth wrap is told from skin by blue / red > .74 (turned round for the Pale).
- Every head picture was painted on Lisuna's anatomy in one layout, so lips fall on lips. Face about 3.3 to 5 px a mm at 1024. The seam between the face piece and the scalp piece is under the hair.
- **Mix in log light with the tone taken out**: `L = log(lin(picture)) - log(lin(J.tone))`; mix L by the masks; add `log(lin(new tone))`. How far two people's colours are off across a part's rim (mean over all pairs) **[checked]**:

| part | as is | tone out | tone out + one gain for the rim |
|---|---|---|---|
| nose | 108% | 13% | 13% |
| mouth | 110% | 19% | 14% |
| cheeks | 112% | 19% | 15% |
| chin | 106% | 22% | 13% |
| eyes | 120% | 29% | 30% |
| brows | 159% | 94% | 73% |
| ears | 177% | 126% | 75% |

  In the proof picture no seam shows. **Brows and ears are bad because their rims run over painted hair roots, not over skin**: bare-headed skins cure it.
- **Skin tone** by the same sum works from the darkest to the lightest here. Keep the tones Jessie has asked for: brown and golden Keilan, nobody pink or white by accident (skin.py's note, 24 Dec); measure hue, not only depth. Lips, wet lid rims, brows, roots and stubble are absolute colours: hold them out with a mask, or give lips their own tint.
- **Hair roots and beards are in the skin picture** (`tools/hair/roots.py`, painted by skin.py when it is given the grooms), and how much hair shades each point is in the vertices (k[2], from `<slug>-shade.npy`). In the proof one mix took stubble with the ears and cheeks. Needed offline:
  1. skin.py run once per person **without** its last two arguments (`<dumps> <grooms>`): a bare-headed skin; stubble also as a layer of its own.
  2. per hairstyle a root mask in the head layout (512 x 512, one channel, perhaps 20 to 40 KB [est]) and its shade as 13,471 bytes. Both fit every head, because the mesh and layout are shared.
- **Do it once on the GPU, not per frame**: draw into a 1024 x 1024 RGBA texture (sizes are powers of two, so mips work in WebGL1), one full pass per giver with that part's mask, then roots, beard and marks; the same for bend (mix plainly; no logs). 8 or so passes of two texture reads, a few ms on a phone [est]. Load one giver's pictures, bake, free, go on: peak = 2 baked + 2 being read, about 22 MB with mips, falling to the baked pair (11 MB). Masks: two RGBA 512 textures hold eight parts.
- 8-bit log light bands: do the sum in the shader from the sRGB pictures each time all choices change, rather than stacking bake on bake (start again from the sources; do not read back the last bake).
- `body.py` matched each body to its own head along the neck. So the neck strip of the head picture belongs to the body's owner, and one tone factor goes on both.
- **The Pale** (aulinai, oswin-reed): `PEOPLE16.pale`, decided from `J.hands.sk`, turns the cloth test round and changes the light. Their shapes can be given to anyone; their pictures, with tone .66 to .71 and drained lips, should not be givers of colour to a living person.

---

## 5. Stretching

### What the game already has **[checked]**
`game/mh-data.js` -> `MHD` -> `MH` (010:1170): `MH.pos` (5,000 points) and `MH.T[name] = {i: Uint16, o: Int16 x 3, s: scale}`, 344 targets: 286 head shapes, 24 macro (3 peoples x 2 sexes x baby, child, young, old), 34 expressions. `mhShape(dn, age)` adds them for the old head.
- The 5,000 are points of the same base head: `base_of` in template.npz gives their base numbers, equal to 5e-7. All 4,244 base points behind the fine head and neck are among them.
- 286 of the 290 shapes in `tools/leads/base/shape` (without macrodetails) are there; missing: neck/measure-neck-circ and measure-neck-height, both ways. All 286: 166,790 moved points, 1.33 MB raw, already in memory.

### The one table to ship
`hR` from template.npz with its columns renumbered to the 5,000: 13,471 rows, 74,004 weights, 1 to 11 a row (mean 5.5), all positive, sums 1. As a count byte, a uint16 number and an int16 weight: 309 KB, 81 KB zipped **[checked]** (337 different weights only, so one byte into a table would also do for most of it). `mhd.py` and `hR5000.npz` show how.

### Live
```
D5 = sum over sliders and grabs of w * MH.T[name]      (5,000 points, base units)
dP = s * (hR . D5) * [-1, 1, -1]                       (s = metres a base unit = headH*.985/(top-chin), about .0998 for mira-vale)
P  = mixed head + dP * neckFade                        then lids to the ball, normals, upload
```
Against the whole offline maker (mira-vale made again with the shape in her face) **[checked]**:
| pushed | moves at most | off: mean | p99 | worst |
|---|---|---|---|---|
| nose wide .6 | 1.97 mm | .001 | .03 | .06 |
| mouth wide .6 | 2.95 | .003 | .08 | .14 |
| eyes bigger .6 | 1.32 | .057 | .76 | .95 (the lids) |
| cheekbones 1 | 7.61 | 0 | 0 | .11 |
| ears out 1 | 13.07 | .003 | .08 | .23 |
| head wide .5 | 8.44 | .037 | .38 | .56 (at the neck); eyes 2.9 mm further apart each |

`chin-height` differs (12 mm) only because the maker sizes the head again from top to chin; live there is no such step and the chin simply gets longer. Head-size shapes also move the eye centres: move `J.eyes` by the mean of the base's eye points (`helper-l-eye`, `helper-r-eye`; 144 points) or by the socket points of the fine head.

### Grab and pull
A grab is a set of these shapes with signs, one set per part and direction (042:721-831 already maps 11 regions so for the old head, saved as `sc119`; see `now.md` section 6). Side to side = trans-in/out or scale-horiz, up and down = trans-up/down or scale-vert, in and out = scale-depth or trans-forward/backward; the smaller spots (tip, wing, corner, lobe) have shapes of their own (list in section 9). A mirror switch is easy: the l- and r- shapes are separate; other shapes are symmetric except trans-in/out of nose, mouth, neck and head, which shift the whole part sideways.
Which part the finger is on: ray against the head's 28,590 triangles (or the 7,600 light ones) on the CPU copy, then the largest of the seven region weights at that point.

### Ranges
Shapes were made for 0 to 1 and some are wild at 1 (chin-height 20 mm, ear pointed 23, brows forward 16, nose point down 15; forehead-nubian and forehead-scale-vert only move the crown, 37 to 58 mm). The people themselves use up to about 1. Going past 1 folds lips and lids. Photoreal faces: limit each to the range the cast uses in `tools/people/cast/*.py` FACE, widen by hand after looking. No `macro` in the sliders: they move everything, neck included; use them, if at all, for "more like a man / older" in the skull with the fade.

### If shapes were shipped on their own (asked; not needed)
At .02 mm: on the fine head 723,271 moved points = 5.8 MB as int16 with numbers; on the base points 202,842 = 1.62 MB (1.22 without macros), and .2 MB zipped as int8. So base points + the table is right either way. **[checked]**

### Times **[checked, node here, machine under load]**
| step | ms |
|---|---|
| 6 shapes on the 5,000 points / all 286 | .02 / .59 |
| 5,000 to 13,471 points | .22 |
| mix 7 parts from 7 heads | .30 (only when a part is changed) |
| normals of 25,838 triangles | .71 |
| hairstyle, 56,745 points | .85 |

Upload: only place + normal change, 16 of the 48 bytes. Split them off into a dynamic buffer of their own for the creator's person (13,471 x 16 = 216 KB a step) and leave the other 32 bytes static; in one 48-byte buffer it is 647 KB. Phone, a guess at 6 to 10 times slower: 8 to 13 ms a drag step; so do head points every step, hair every second or third, ao, cone, lashes' turn and pictures at release. **Measure on a real phone first.**

ao, cone and curvature are ray-cast offline. Mixed by the same weights they are right enough; after stretching, keep them (they change slowly). Working ao out again in the browser is seconds; not needed.

---

## 6. Bodies

- Two picture layouts, no common one: **dressed** (template.npz: asha, aulinai, dara, lina, mira, ralena-young, willa) and **bare to the waist** (template-bare.npz: ivo, oren, oswin, soren, toma). Before the wrist cut both have 16,220 triangles; 10,818 and 10,781 points.
- `wrists()` cuts the arms at the wrist joint + 5 mm, which makes new ring points and renumbers per person: bodies cannot be mixed point by point as packed.
- **Packed body points are not the true body**: `under_clothes()` (pack.py) draws the skin in by up to 28 mm under that person's OLD clothes. Anyone re-dressed or stripped shows a dent. The creator's bodies must be packed without it, or have it done for the new clothes.
- Source: the game's own 4,524-point body (`MB`, `mhbShape(dn, age)`, 011:300-323), made fine by the table `BA` (8,699 rows, 28,483 weights) + 509 neck points (`nR`, 2,226 weights), then arms(), ring weld, neck_blend, collar, soften, wrists.
- So **body sliders exist already**: 75 body targets (`MB.T`) and `BODYCOMP16` (055zzi) with ten masked regions (neck, shoulders, arms, chest, belly, waist, hips, buttocks, thighs, calves), fat and muscle each, inheritance from parents, and starvation. Do not build a second set.
- Two ways to reach the photoreal body:
  - **A, port**: ship BA, nR, weights and layout (under .6 MB raw [est]) and do `mhbShape -> BA -> arms -> weld -> soften` in JS when a body slider rests. True to every dna, height and age. The smoothing (some 100 passes round the neck) is the slow part: limit it to the neck points.
  - **B, baked moves**: run person.py offline for each region at full fat, full muscle, thin; keep the moves on one fixed body: about 10,000 points x 8 bytes = 80 KB each, some 20 to 30 of them, 1.6 to 2.4 MB [est]. Simple and fast live; heights and bone lengths need A or bone scaling.
  Advice: B for dragging, one woman's and one man's body, both cut at one fixed ring; A later.
- Height: people here run from 1.65 to 1.81 m; head height .195 to .241. `J.dims` and `J.origins` must follow the body, for hands, clothes, hair and poses.

### Clothes
`GARB16` (`/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/055zzz7d-dress.js`, not in the repo yet) measures whatever body it gets: `{P, J, W, T, n, O, K, spot}`, sliced over frames (2 ms a frame on low, 3 to 5 otherwise, 60 on arrival, 14 in the lab). But for a person with a model it **fetches `characters/people/<name>.bin`** (`start(e)`, line 736, `modelBody`), so a made-up person needs a door there: give it the creator's points directly, and a new key when the body changes. `CLOTH16`'s `ownBody(name, id, P)` has the same assumption. Clothes are made again after a drag, not during it.

---

## 7. Hair on any head

- `STRAND16.set(name)` loads `game/characters/hair/<name>.{json,bin}`; near list about 55,000 to 57,000 points, 24 bytes each: place 3 x uint16 in a box (`J.box`), openness, width, tangent, lock, normal, along, uv, guides. Hangs on the head bone (`J.origin`); 1 to 8 guide strands (`J.guides.rest`), bumpers `J.coll`, colours `J.look`. 1.6 to 2.7 MB a file. `o.col` overrides the colours, so hair colour, grey and white are free.
- `HAIRSET16` (055zzz7e): ten styles (slick-braid, two-braids, pinned-braid, wound-knot, temple-plaits, tied-back, loose-long, close-curls, short-curls, cropped), grown on **Lisuna's head only**, as `lisuna-<style>`. `dress(who, style)` needs a file `<who>-<style>`, so another head today means growing it offline, 2 MB per person and style. The cast's own: asha two-braids, aulinai temple-plaits, dara short-curls, ivo cropped, lina thin-curls, mira slick-braid, oren tied-back + beard, oswin drowned, ralena-young wound-knot, soren loose-long, toma close-curls, willa pinned-braid; so drowned, thin-curls, thin-crop exist only on their owners, and beards live inside the style file.

### Fitting live **[checked]** (Lisuna's slick-braid on six heads; share of near points more than .5 mm under the skin; mean error of the height above the skin)
| head | moved only | moved + sized | radius by direction | by the shared mesh | shift by direction, 72 x 36 |
|---|---|---|---|---|---|
| mira-vale | 18% | 16% / 2.1 mm | 3% / .5 | 3% / .2 | 3% / .2 |
| oren-clay | 86% | 43% / 8.1 | 5% / .9 | 3% / .4 | 3% / .5 |
| willa-reed | 7% | 24% / 3.8 | 4% / .7 | 3% / .3 | 3% / .4 |
| toma-fen | 65% | 43% / 6.4 | 5% / .6 | 3% / .4 | 4% / .5 |
| soren-moss | 11% | 37% / 5.8 | 4% / .8 | 3% / .4 | 3% / .4 |
| asha-wren | 82% | 23% / 4.0 | 3% / .6 | 3% / .3 | 3% / .4 |

On Lisuna herself 2%; hair grown on mira, oren, willa themselves 4, 10, 6%.

**Use the last column.** Middle and size of a head as `person.py skull()`: Lisuna C = (0, 1.502, .0143), K = .982; another head by comparing its skin points above y 1.5 of Lisuna's.
1. Once per head shape: for each of its outer head points, `shift = newPoint - ((LisunaPoint - C) * K'/K + C')`; average into a 72 x 36 grid of directions from C (keep only the outermost 6 mm at each direction, fill empty cells from their neighbours, blur a little). 2,592 x 3 numbers.
2. Once per hairstyle: each hair point's four grid cells and weights (from its direction).
3. Then `hair' = (hair - C) * K'/K + C' + shift(direction)`. .85 ms here for a whole style.
- New `J.box`, guides' rest and bumpers go through the same sum. Needs a CPU copy of the .bin (STRAND16 frees it after upload).
- Below the neck (braids, loose lengths): fade the shift out and move those points and bumpers by the difference of the shoulders instead (bones 1, 3, 5, 16, 17); not tested here, braids lying on chest or back must be looked at on a small and a broad body.
- Hairline: comes with the style and falls at the same place of the mesh, so it needs the style's root mask (section 4). Without it the scalp shows bare or the old hair's shadow shows.
- Beards must be taken out of the style files into styles of their own (jaw guide), fitted by the same sum.
- Cost of memory: one style, about 1.4 MB near + far on the card and as much on the CPU while in the creator; load one at a time.

---

## 8. Advice: how to build it

1. **Offline, once** (tools/people): `parts.py` writes one pack:
   heads: 11 or 12 people + Lisuna, on the welded or full head order, in the head frame, int16 at .02 mm: 79 KB each, about 54 KB zipped (12 of them about .65 MB) **[checked on 11: .54 MB for ten beside the first]**; ao, curvature, thinness, cone: about 70 KB each zipped (skip per head and mix from the base only, if bytes matter);
   the 7 region weights; hR; lash and brow root tables; bare-headed skins 1024 (70 to 170 KB each), stubble layers; a root mask and shade per hairstyle; one woman's and one man's body with a fixed wrist cut and without `under_clothes`.
   Head bend pictures are used as they are.
2. **`FACEMIX16`** (new module; owner one of the allowed names): recipe in, person out. Recipe, saved in the dna as one optional field, all numbers small: `{v, body, skull: [[slug, share] x 3 or 4], nose, eyes, mouth, brows, cheeks, chin, ears: slug, sh: {shape: weight}, tone, lip, iris, brow, hair, hairCol, beard, marks}`; about 200 to 600 bytes. **Never save points or pictures**: build again on load.
3. Give its result to PEOPLE16 as an entry of the same form as a loaded one (`J`, `vb`, `ib`, `fb`, `face`, `tex[3]`, `O`, `hands`; see get(), 055zzz7b), so skin, eyes, lashes, hands, light, injuries, the Pale and expressions all work without a second renderer. Never let `free()`'s room limit throw the player out.
4. Fit hair through STRAND16 with the shift grid; dress through GARB16 with the points handed over.
5. The same recipe can make the child from two parents (mix of recipes, not of points), siblings and townsfolk: a village of different real faces for no more pictures than are baked.
6. On phones bake at 512 for townsfolk, 1024 for the player only.

Order of work: hR + stretch on a loaded person (a day's proof on real hardware), then parts, then bare skins and tones, hair, body, clothes.

---

## 9. Every shape, by group (name, head points moved / furthest move in mm at full strength)

Left and right ones are written once "(l, r)". From `tools/leads/base/shape`; game names are `group/name` (`eyes/l-eye-scale-incr`). 306 files: cheek 16, chin 15, ears 44, eyebrows 6, eyes 68, forehead 8, head 27, mouth 44, neck 20, nose 42, macrodetails 12 (african, asian, caucasian x female, male x old, young) and 4 empty "universal" ones.

- **cheek** (8 names): cheek-bones-decr (l, r) 438/2.54; cheek-bones-incr (l, r) 318/7.98; cheek-inner-decr (l, r) 242/2.82; cheek-inner-incr (l, r) 512/8.08; cheek-trans-down (l, r) 830/6.5; cheek-trans-up (l, r) 426/7.56; cheek-volume-decr (l, r) 747/6.81; cheek-volume-incr (l, r) 1025/9.32
- **chin** (15 names): chin-bones-decr 918/8.38; chin-bones-incr 2598/13.78; chin-cleft-decr 167/3.4; chin-cleft-incr 241/3.45; chin-height-decr 1118/9.75; chin-height-incr 1359/20.19; chin-jaw-drop-decr 338/4.2; chin-jaw-drop-incr 294/5.55; chin-prognathism-decr 1864/7.78; chin-prognathism-incr 1372/6.9; chin-prominent-decr 810/8.96; chin-prominent-incr 538/11.72; chin-triangle 1709/8.47; chin-width-decr 712/5.03; chin-width-incr 971/11.73
- **ears** (22 names): ear-flap-decr (l, r) 1241/6.8; ear-flap-incr (l, r) 1375/16.35; ear-lobe-decr (l, r) 246/7; ear-lobe-incr (l, r) 193/9.45; ear-rot-backward (l, r) 1878/10.13; ear-rot-forward (l, r) 1964/7.76; ear-scale-decr (l, r) 2209/10.36; ear-scale-depth-decr (l, r) 1833/6.6; ear-scale-depth-incr (l, r) 1833/6.6; ear-scale-incr (l, r) 2226/10.68; ear-scale-vert-decr (l, r) 1815/8.57; ear-scale-vert-incr (l, r) 1815/8.57; ear-shape-pointed (l, r) 634/23.27; ear-shape-round (l, r) 1708/8.39; ear-shape-square (l, r) 1065/7.85; ear-shape-triangle (l, r) 1307/18.77; ear-trans-backward (l, r) 2182/9.85; ear-trans-down (l, r) 2126/19.7; ear-trans-forward (l, r) 2233/12.31; ear-trans-up (l, r) 2126/19.7; ear-wing-decr (l, r) 1599/11.83; ear-wing-incr (l, r) 1462/13
- **eyebrows** (6 names): eyebrows-angle-down 2085/9.06; eyebrows-angle-up 1296/7.96; eyebrows-trans-backward 804/4.44; eyebrows-trans-down 1415/8.27; eyebrows-trans-forward 1352/16.16; eyebrows-trans-up 1486/7.03
- **eyes** (34 names): eye-bag-decr (l, r) 198/1.79; eye-bag-height-decr (l, r) 512/5.96; eye-bag-height-incr (l, r) 534/6.76; eye-bag-in (l, r) 165/4.82; eye-bag-incr (l, r) 219/3.98; eye-bag-out (l, r) 320/4.35; eye-corner1-down (l, r) 598/2.07; eye-corner1-up (l, r) 542/1.8; eye-corner2-down (l, r) 646/2.46; eye-corner2-up (l, r) 646/2.46; eye-epicanthus-in (l, r) 347/3.01; eye-epicanthus-out (l, r) 419/7.75; eye-eyefold-angle-down (l, r) 232/2.2; eye-eyefold-angle-up (l, r) 224/2.82; eye-eyefold-concave (l, r) 113/5.95; eye-eyefold-convex (l, r) 180/1.2; eye-eyefold-down (l, r) 307/3.89; eye-eyefold-up (l, r) 169/2.07; eye-height1-decr (l, r) 442/1.53; eye-height1-incr (l, r) 678/2.96; eye-height2-decr (l, r) 1325/2.07; eye-height2-incr (l, r) 1073/2.86; eye-height3-decr (l, r) 847/2.17; eye-height3-incr (l, r) 1411/3.35; eye-push1-in (l, r) 954/3.76; eye-push1-out (l, r) 979/4.02; eye-push2-in (l, r) 801/2.76; eye-push2-out (l, r) 653/3.22; eye-scale-decr (l, r) 1629/3.72; eye-scale-incr (l, r) 1634/2.37; eye-trans-down (l, r) 1658/2.86; eye-trans-in (l, r) 1670/3.35; eye-trans-out (l, r) 1938/4.53; eye-trans-up (l, r) 1702/6.01
- **forehead** (8 names): forehead-nubian-decr 705/43.96; forehead-nubian-incr 727/58.07; forehead-scale-vert-decr 311/21.47; forehead-scale-vert-incr 317/37.33; forehead-temple-decr 512/7.98; forehead-temple-incr 1086/6.41; forehead-trans-backward 482/14.85; forehead-trans-forward 920/14.19
- **head** (27 names): head-age-decr 11871/5.38; head-age-incr 10162/3.23; head-angle-in 9422/15.57; head-angle-out 10265/25.02; head-back-scale-depth-decr 1186/26.72; head-back-scale-depth-incr 1240/29.39; head-diamond 2127/16.65; head-fat-decr 3068/7.32; head-fat-incr 3176/14.02; head-invertedtriangular 7212/7.89; head-oval 7530/12.78; head-rectangular 1920/14.38; head-round 7198/11.87; head-scale-depth-decr 11401/7.58; head-scale-depth-incr 11405/11.13; head-scale-horiz-decr 13269/16.75; head-scale-horiz-incr 13269/16.75; head-scale-vert-decr 13421/22.75; head-scale-vert-incr 13421/22.75; head-square 2186/10.87; head-trans-backward 13471/19.7; head-trans-down 13471/29.55; head-trans-forward 13471/29.55; head-trans-in 13471/19.7; head-trans-out 13471/19.7; head-trans-up 13471/29.55; head-triangular 2555/13.06
- **mouth** (44 names): mouth-angles-down 1836/4.24; mouth-angles-up 1696/5.22; mouth-cupidsbow-decr 198/0.98; mouth-cupidsbow-incr 454/3; mouth-cupidsbow-width-decr 531/1.78; mouth-cupidsbow-width-incr 418/2.17; mouth-dimples-in 248/2.22; mouth-dimples-out 300/1.82; mouth-laugh-lines-in 438/2.4; mouth-laugh-lines-out 398/3.63; mouth-lowerlip-ext-down 299/2.56; mouth-lowerlip-ext-up 371/3.78; mouth-lowerlip-height-decr 536/4.53; mouth-lowerlip-height-incr 340/6.01; mouth-lowerlip-middle-down 193/2.7; mouth-lowerlip-middle-up 281/4.93; mouth-lowerlip-volume-decr 318/2.28; mouth-lowerlip-volume-incr 598/4.72; mouth-lowerlip-width-decr 550/5.81; mouth-lowerlip-width-incr 732/4.04; mouth-philtrum-volume-decr 166/2.27; mouth-philtrum-volume-incr 111/2.49; mouth-scale-depth-decr 1834/3.94; mouth-scale-depth-incr 1821/2.96; mouth-scale-horiz-decr 2720/5.42; mouth-scale-horiz-incr 3112/4.93; mouth-scale-vert-decr 1870/3.45; mouth-scale-vert-incr 2900/4.04; mouth-trans-backward 2941/6.3; mouth-trans-down 2574/8.96; mouth-trans-forward 2818/10.15; mouth-trans-in 2566/5.91; mouth-trans-out 2940/5.91; mouth-trans-up 2301/6.38; mouth-upperlip-ext-down 616/1.87; mouth-upperlip-ext-up 484/3.25; mouth-upperlip-height-decr 826/3.45; mouth-upperlip-height-incr 914/2.36; mouth-upperlip-middle-down 461/2.27; mouth-upperlip-middle-up 562/3.55; mouth-upperlip-volume-decr 481/2.28; mouth-upperlip-volume-incr 677/2.92; mouth-upperlip-width-decr 804/3.05; mouth-upperlip-width-incr 2552/5.42
- **neck** (20 names): measure-neck-circ-decr 644/10.52; measure-neck-circ-incr 1448/10.52; measure-neck-height-decr 13471/29.55; measure-neck-height-incr 13471/29.55; neck-back-scale-depth-decr 459/18.15; neck-back-scale-depth-incr 348/11.81; neck-double-decr 422/13.76; neck-double-incr 529/13.02; neck-scale-depth-decr 1624/11.82; neck-scale-depth-incr 1624/11.82; neck-scale-horiz-decr 942/9.75; neck-scale-horiz-incr 1176/9.75; neck-scale-vert-decr 13471/37.43; neck-scale-vert-incr 13471/52.99; neck-trans-backward 2176/19.7; neck-trans-down 984/7.19; neck-trans-forward 1446/19.7; neck-trans-in 1009/9.85; neck-trans-out 874/9.85; neck-trans-up 452/9.85
- **nose** (42 names): nose-base-down 1379/4.83; nose-base-up 1291/4.04; nose-compression-compress 428/5.66; nose-compression-uncompress 167/2.69; nose-curve-concave 398/5.18; nose-curve-convex 305/6.55; nose-flaring-decr 672/3.18; nose-flaring-incr 686/4.54; nose-greek-decr 175/3.55; nose-greek-incr 269/3.35; nose-hump-decr 185/3.28; nose-hump-incr 1810/4.41; nose-nostrils-angle-down 858/4.93; nose-nostrils-angle-up 1000/4.28; nose-nostrils-width-decr 930/2.4; nose-nostrils-width-incr 1234/4.93; nose-point-down 523/15.16; nose-point-up 384/4.53; nose-point-width-decr 372/2.37; nose-point-width-incr 280/1.51; nose-scale-depth-decr 1609/11.62; nose-scale-depth-incr 1653/8.47; nose-scale-horiz-decr 1438/4.53; nose-scale-horiz-incr 2036/3.35; nose-scale-vert-decr 1515/7.58; nose-scale-vert-incr 1749/5.42; nose-septumangle-decr 1448/4.44; nose-septumangle-incr 1272/4.04; nose-trans-backward 2601/3.35; nose-trans-down 1810/3.64; nose-trans-forward 1979/5.81; nose-trans-in 2527/2.96; nose-trans-out 2527/2.96; nose-trans-up 2321/4.04; nose-volume-decr 275/7.59; nose-volume-incr 616/5.07; nose-width1-decr 312/1.8; nose-width1-incr 349/2.27; nose-width2-decr 271/2.27; nose-width2-incr 437/2.86; nose-width3-decr 1065/3.06; nose-width3-incr 1716/4.83
`tools/leads/base/face`: 52 expression shapes by the usual face-capture names (eyeBlinkLeft, jawOpen, mouthSmileLeft ...). `tools/leads/base/mask`: ears, eyelids, face, inside-mouth, lips pictures in the BASE's own layout, not the packed one.

---

## 10. Traps

1. Teeth and tongue come after the body in the point list: shift their numbers by the difference in N, or the mouth explodes.
2. `v` runs down in the packed uv. (Flipping it paints the gums on the forehead; it happened here.)
3. Subtract the head bone before mixing; then fit by the rim. As-is mixing folds up to 49 triangles.
4. Do not mix or stretch the last 25 to 30 mm above the neck seam.
5. Brow hairs differ in number order between people; only lashes match. Swap the brow set and the brow paint together.
6. Hair roots, scalp shade and stubble are in the pictures and in k[2]: a changed hairstyle without new roots shows the old hairline.
7. Packed bodies are dented under their old clothes; and cut at each person's own wrist.
8. The two body layouts have different pictures: a "bare" man's body picture on a "dressed" mesh is garbage.
9. The Pale test (`hands.sk`) decides shader and cloth test for the whole person: a very light tone picked in the creator could trip it. Set `pale` from the recipe, not from the colour. A strongly blue skin tint could pass for cloth (blue / red > .74), and a red wrap for skin.
10. Openness of the eyes is baked: keep it with the giver of the eyes.
11. `PEOPLEHAIR16.fileOf` returns null for the player (`FAM.dna`), 'orig.lisuna' and 'pc.founder' on purpose.
12. JPG pictures are loaded with `?v=J.pics`; the service worker keeps pictures by address: new files need new marks.
13. Two heads' `morph` scales differ a little: turn expression bytes into metres before mixing, or take them all from the base.
14. `MH.T` is only there after `mhInit()`; mh-data.js is 5.5 MB and already paid for.
15. Skinning: the light list per person; make the creator's from one fixed list.
16. **Lina**: the project's memory notes and task list say her face is modelled on Jessie's own. Leave her out of the parts until Jessie says yes. (From memory, not from the game files.) aulinai-before is Aulinai again; one of the two is enough.
17. Every part from one person gives that person back (.7 mm), even on a mixed skull: see section 3, "Never a whole person".

## 11. Not checked

Real phone times; the mix in the game's own shader and light; Lisuna's face in the mixing test (only her point order); braids on shoulders of other bodies; body sliders on the fine body; how long bare-headed skins take to paint; expressions at full strength on mixed faces (fields are nearly the same, so little risk); beards on other jaws.
Remembered, not read from the files: the wish that every saved hairstyle can be worn by any character, Lisuna included (memory note "reusable-hairstyles"), and the look rules (memory "photorealism-direction", "clothes-touch-the-skin").
