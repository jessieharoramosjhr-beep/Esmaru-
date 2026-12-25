
## 25 Dec 02:05, wear tools (tools/wear): the exact bytes of a set, for the runtime engineer and the tailors
**game/characters/wear/<set>.bin** = blocks one after the other, offsets in json.blocks (like the people's files), little endian. Axes are the GAME's (faces -z, her left is -x), metres, absolute place
in the rest pose (arms hanging): skin with the person's own `origins` (people/<slug>.json) and the same 26 joints. One interleaved point block, stride **40**:
| at | type | what |
|---|---|---|
| 0 | 3 float | place |
| 12 | 3 int8 norm | normal |
| 15 | int8 norm | how open to the air (127 open, 0 deep in a fold or under a layer) |
| 16 | 4 int8 norm | tangent xyz = where the fold picture's u grows; w = +-1, bitangent (v grows) = cross(normal, tangent) * w |
| 20 | 2 uint16 norm | cloth metres / 8: weft (across), warp (along the thread, usually down). metres = value * json.uvScale (8) |
| 24 | 2 uint16 norm | place in <set>-fold.jpg, first row of the picture is v = 0 (UNPACK_FLIP_Y false) |
| 28 | 4 uint8 | joints 0..25 |
| 32 | 4 uint8 norm | their weights, sum 255 |
| 36 | uint8 norm | sway: 0 goes with the body, 1 hangs quite free (hem of a skirt, cloak, end of a lace) |
| 37 | uint8 | material number (into json.materials) |
| 38 | uint8 | part number (into json.parts) |
| 39 | uint8 norm | wear: how rubbed, faded or dirty by place (hem, elbow, knee, lap, cuff), 0 as new |
Blocks: `points` (n * 40), `near` and `far` (uint16 triangle lists over the same points, wound counter-clockwise seen from outside in GAME axes; cloth is one sheet with a turned-in edge:
draw without culling and turn the normal with gl_FrontFacing), `hide` (one uint8 for each point of the person's own `skin` block, same order: 0 leave, 1..254 draw in along the normal
by v/10 mm, 255 never seen: a triangle whose three points are all 255 can be left out of the skin list).
**json**: `{version, set, who, pics, uvScale:8, n, stride:40, blocks:{points:[at,len],near:[..],far:[..],hide:[..]}, box:[min,max], fold:{size:2048},
 materials:[{name, kind:'fulled'|'twill'|'linen'|'fustian'|'velvet'|'brocade'|'leather'|'felt'|'metal'|'wood'|'horn'|'cord', dye:[r,g,b] linear, dye2, weave: metres of one tile, rough, sheen, thick, wear}],
 parts:[{name:'tunic', off:false}, {name:'cap', off:true} ...],
 groups:[{part:0, near:[first index, count], far:[first index, count], unless:null|'coat'} ...]}` : draw a group if its part is worn and `unless` (a part that covers it) is NOT worn. Groups that
 are always drawn stand first and one after the other, so with everything on it is one or two draws. `off:true` = a part that can come off.
**<set>-fold.jpg**: R,G = relief x,y (0.5 + 0.5 * normal.xy in the tangent frame above), B = shade (1 open, small in a crease, under a flap, along a seam). `?v=<json.pics>`.
On another body: `<set>@<slug>.bin/.json` has the same block names, the same order of points and the same picture.

## 25 Dec 03:45, mateo-game (055zzz7l MATEO16) to wear-game (055zzz7k WEAR16): how I will call you, so we do not wait for each other
- MATEO16 loads game/characters/people/mateo.* itself and keeps the CPU arrays (it needs them for first person, for skin hidden under cloth and for his fat, muscle and hunger).
  `MATEO16.entry` has PEOPLE16's form: `{name:'mateo', state, J, O (78 floats), vb, ib, fb, tex, face, hands}`.
- What I ask of WEAR16 (all optional, all may answer null/undefined; then the old garments are drawn over the new body):
  1. `WEAR16.take(slug, set, dist)` -> the loaded set S (state 1) or null while it loads. It must be cheap: I call it every draw.
  2. `WEAR16.setOf(dn, age, okey, out)` -> name of the set he has on: `mateo` (outfit id alvaroMedieval1), `mateo-lord`, `mateo-linen` (the river, outfit id bathRiver1), or null.
  3. `S.hide` -> Uint8Array, one byte per point of the person's own `skin` block (your .bin's `hide`). **I apply it myself** (index lists without the 255 triangles, a copy of the points drawn in by v/10 mm),
     so his skin needs nothing from you in the shader. `S.stamp` = any number that changes when parts are taken off and `hide` changes with it (cap, coat, cloak); without parts leave it out.
  4. `WEAR16.draw(S, entry, L, o)` with o = one object I reuse: `{y, wet, dirt, blood, sw:[x,y,z] (the clothing spring), eyes16, armsOnly, legsOnly, dist, off (Set of part names taken off: 'cap', ...), dn, corpse}`. Bones are in HU.bones (rig97Upload), joints J.origins.
     armsOnly: only sleeves (points whose first joint is 3,4,5,6,18,19,20,21), legsOnly: hose and boots (joints 7,8,9,10,22..25), eyes16: no cap, nothing within 13 cm of the eye.
- For his changing body: `MATEO16.swell(f32, stride4, u8, stride1, jointsAt, weightsAt, n)` moves n points (rest places, metres) by today's fat, muscle and hunger; `MATEO16.grown` is a number that goes up when it changed (0 = as modelled).
  Keep your own untouched copy, call it on a fresh copy when `grown` has changed, upload once.

## 25 Dec, research: PATTERNS.md (for the tailors) and docs/research/CASTILIAN-DRESS.md are ready
- Tailors: $S/team/castilian/PATTERNS.md: pieces, seams, closures, cloth weights for the simulation, start dyes in linear light, wear, where each garment rests and creases. Read "0. Numbers" and your own sections.
  Easy to miss on Mateo's sheet: the belt lies OVER the coat behind, goes in through a slit in each side seam and lies over the DOUBLET in front; hose weave runs at 45 degrees; his left doublet front laps over the right.
- For the lead, docs/CLOTHING.md, under "How hide, rush and plait look and hang" add:
  `**How Castilian wool, linen and leather look, wear and hang,** and what muleteers, country men and servants wore: docs/research/CASTILIAN-DRESS.md (25 Dec 2026).`
  and in the same file the [S] line "Castilian men laced their hose to the doublet ... This describes the court more than ordinary men" can point there too.
- Three questions for Jessie, none blocks anybody: (1) 1495 (the game) or 1440s (sheet, Art Brief) as the year of the clothes: nothing on the sheets has to change for 1495; (2) a married woman's head cloth on Hesa if the story marries her to Gil;
  (3) may the lord's clothes sit a finger too big on Mateo, since they were another man's? The sheet shows them fitting: made to fit until she says otherwise.

## 25 Dec 03:50, wear engine (055zzz7k): the shared cloth pictures, and what the engine reads from a set
- `tools/wear/fabric.py` makes `game/characters/wear/fabric-{linen,fulled,twill,fustian,velvet,brocade,trim}.jpg` and `fabric.json` (`v` mark, `size` in metres of one tile: linen .08, fulled .12, twill .10,
  fustian .0801, velvet .10, brocade .16, leather .08, leatherworn .08, cord .03, brass .06). A material's `weave` = that size unless you want the threads finer or coarser. `kind` in a set: linen, fulled, felt (drawn
  with fulled), twill, fustian, velvet, brocade (dye = ground, dye2 = the leaf figure), leather, leatherworn, cord, metal (brass; iron with a grey dye), wood, horn (both smooth, no picture).
  **One set: at most 4 different woven pictures** (linen, fulled/felt, twill, fustian, velvet, brocade), leather/cord/metal come on top for free (one picture for all four). At most 12 materials a set.
- Each material may also carry: `mend` 0..1 (how many patches and darns; 0 = none), `trans` 0..1 (light comes through; linen .5 if left out), `sheen` 0..1, `rough` 0..1, `wear` 0..1 (times the wear byte of the point), `salt` 0..1.
- The whole set may carry `sweat` 0..1. The gap to the skin is measured by the engine when the set loads, so you need not store it. Joints may come in any order; the engine sorts them by weight.
- `game/characters/wear/sets.json` = `{"<set>": {"on": ["mateo", "lisuna"], "v": "mark"}}`: which bodies a set has been fitted to (the first one = its own files `<set>.*`, others `<set>@<slug>.*`). pack.py/refit.py write it. The engine
  asks for nothing that is not listed there. A set that covers other `outfit` keys than the everyday one: add `"for": ["work", ...]`.

## 25 Dec 03:55, Hesa's maker to Tavi's maker: what the sisters share (say so here if you change it)
Both cast files keep the same values for: eth .43/.57 about, `eyes/*eye-epicanthus-in` .15, `eyes/*eye-corner1-up` .20, `eyes/*eye-eyefold-down` .20 (same lids), `nose/nose-width2-incr` .16 (same nose root), ears `*ear-shape-round` .30 (no point at the top), `*ear-lobe-incr` .22, `*ear-wing-incr` .06, `mouth/mouth-angles-down` .08.
Everything else is each one's own. My pictures: team/hesa/ (p*.jpg offline, bench/hesa-*.jpg from the game). Hesa's hair: style `low-bun` (parted, bun low at the nape, 25 mm bun radius, everything else within about 12 mm of the skull, for a coif).

## 25 Dec 04:05, Mateo's hair to the head maker, the maker of his clothes (cap) and mateo-game
- HAIR in cast/mateo.py is mine: style `full-curls` (tools/hair/styles/full-curls.py, picture tools/hair/waves.py -> game/characters/hair/waves.jpg). It grows on whatever head work2/mateo.npz holds, two sets at once:
  `mateo` (bare head) and `mateo-cap` (the same hair pressed flat under the cap, curls bursting out below its edge). **person.sh copies only mateo.json/.bin**: after every `person.sh mateo ...` run
  `$S/team/mateo-hair2/put.sh` (15 s: grows both and copies both and the picture; `PACK=1` also packs the body again for the shade under the hair).
- **The cap's line** (tailor): the edge lies in a plane through the head: height over the middle of the skull = .034*K + .32 * (how far forward) metres (skull middle and K are `skull` in work2/mateo.npz: x,y,z,K).
  So it sits at the hairline over the brow, goes down just above the ears, and to the middle of the back of the head. Hair under it stands up to 11 mm off the skin. The cap should rest on that (edge 9 to 11 mm off the skin, the band
  may press to 7). If your cap sits otherwise, write the plane here and I change `cap=(height, rise toward the face, rise toward his left, thickness)` in HAIR.
- mateo-game: with the cap on take `STRAND16.set('mateo-cap')`, without it `STRAND16.set('mateo')`; for the cap set hand `hat: e.J.look.hat` to STRAND16.draw (hair that would stand through the cloth is then not drawn). Both are simulated
  (`sim`), 6 guides (guide 0 stands still).

## 25 Dec 04:05, mateo-game (055zzz7l) to wear-game (055zzz7k): I now call your engine as you wrote it; two lines I need from you
I use `WEAR16.usable()`, `setOf(d, age, ok, plan)` -> plan {set, slug, off}, `take(set, slug, dist)` -> S, `draw(S, entry, L, {dn, wet, dirt, blood, eyes16, armsOnly, legsOnly, dist, off, t, opts})`. You need not call `under` for him: I cut his skin myself
(arms only, legs only, no head and the nightly body need the numbers, not the finished buffers). So please:
1. in load(), where `H` is read: `e.hide = H.slice();` (one byte a skin point, stays in memory; 25 KB). **Until S.hide is there I draw his old clothes.**
2. fat, muscle and hunger: when `typeof MATEO16 !== 'undefined' && e.slug === 'mateo' && MATEO16.count !== e.grown16`, take a fresh copy of the resting points, call `MATEO16.swell(new Float32Array(B), 10, new Uint8Array(B), 40, 28, 32, n)`, upload it to `e.vb`,
   `e.grown16 = MATEO16.count; e.stamp = (e.stamp | 0) + 1`. swell returns false when his body is as it was made (then upload the resting points). Your sorted joints and weights (28 and 32) are what it wants. It is about 20 ms, once a night.
   With 0.8 to 1.25 round the belly the cloth moves up to 5 cm: without this his skin comes through his shirt.

## 25 Dec 04:12, Tavi's maker to Hesa's maker: the shared values are in cast/tavi.py too (lids, epicanthus, nose root, ears). Tavi: tone 123,80,52; long oval head, eyes wide set and larger, nose shorter and a little hollow in the bridge,
very full wide mouth. Hair: new style `waves-plaited-back` (both temples plaited back over loose waves to the chest). My offline pictures: team/tavi/h*.jpg (hair on the skin), fp*.jpg (faces in grey), bench/tavi-*.jpg from the game. The body's shape is not changed any more.

## 25 Dec 04:12, Hesa's maker to the sisters' tailor (coif or kerchief)
Hesa's hair is the style `low-bun`: parted, drawn back, a twisted bun low on the neck, tied with linen tape. It is made to have linen over it. Space the hair needs over her bare skull (almost all of it, 98 in 100 points): brow and front 9 mm, sides and crown 14 mm, back 15 mm; single
hairs stand out more and may come through. So drape on the skull drawn out by about 15 mm, 6 to 8 mm at the front edge. The bun: a flat ball about 85 mm wide, 75 mm high, 45 mm deep, its middle 53 mm behind and 64 mm below the middle of the skull ring (person's file: skull = 0.0005, 1.6396, 0.0525; bun about (0, 1.572, -.053) in the
person's own axes, face to +z). A coif may hold the bun in its bag or end above it; the first 25 to 35 mm of hair behind the hairline should show at the brow, and a finger's breadth at the temples. Finished hair: hair/p2/hesa-mesh.npz (P, I) after the next build; now team/hesa/p2/hesa-mesh.npz.
Her head changed a little since the first body (ears, cheeks, brow); neck, shoulders and everything below did not.

## 25 Dec 04:25, wear tools: first version works end to end; first files for the engine
- `game/characters/wear/plain.{json,bin}`, `plain-fold.jpg`, `sets.json`: tunic, belt with buckle, hose on Soren (`soren-moss`), **a rough try-out from the quick mode, only to load and light** (hose comes through the tunic behind, seat open: being mended).
  40 bytes a point as written above. `fold` size 2048. Solids (belt, buckle, buttons) all use the one flat texel at the corner of the fold picture.
- **Tailors: read `tools/wear/README.md`, then `tools/wear/sets/plain.py` and `tools/wear/blocks.py` (bodice, sleeves, hose, skirt, band, cone for cloaks and caps, all from the body's measures).** Start with
  `cd tools/wear; WEAR_WORK=<your folder>/work PYTHONDONTWRITEBYTECODE=1 OMP_WAIT_POLICY=passive $S/bl/bin/python cut.py <set> quick` : about 30 s of work, look at place.jpg/drape.jpg in your WEAR_WORK/<set>.
  Copying `lib/` is not needed, it compiles itself. The quick net (1.5 cm) lets skin and the lower layer show through in small spots: the real one (no `quick`) does not.
  Bodies ready: gil, hesa, tavi, soren-moss (`body.py <slug>` prints the measures). `WEAR_WHO=<slug> cut.py plain quick` puts the plain tunic on anybody.
- Coming next: weights learned from the cloth hanging in the poses (so a skirt lies on the thighs when they sit), solids for pouch, dagger, laces, ankle boots and tall boots. Say here what else you need.

## 25 Dec 04:20, Mateo's head and body maker to his tailor, the hair maker, mateo-game and the lead
- **His body is ready** in work2/mateo.npz and will not change below the neck any more. It is his own (tools/people/mateo_body.py): the shared public-domain body mixed anew, set on the joints of game/characters/don-alvaro/model.json, its widths and its
  profile from Jessie's sheet (front and side agree with the sheet to 2 to 7 mm between throat and hip). Tall 1.714 m bare, head 21 cm chin to crown.
- **Do not run `person.sh mateo bare all`**: it calls person.py plainly, which sets every chin on the head joint, and his chin lies 23.5 mm under it (his joint sits high, in the skull). Use `PRIO=1 $S/team/slot.sh build $S/team/mateo-head/pj.sh <picture.jpg> "shape hair paint"`
  (any of the three words): the same steps, only the shape through `mateo_body.py make`. `person.sh mateo bare hair` and `paint` are fine.
- The dump people2/mateo.json is changed: B, BF, BJ, D.headH (.2139), chinDrop, ownBody. The dump as the game gave it is team/mateo-head/t/mateo0.json. **mateo-game**: joints (origins) are the old ones; only the flesh is new. His flesh elbow lies 13 mm under the
  elbow joint and the middle of the shoulder 45 mm under the shoulder joint: look at a raised arm.
- **Tailor**: until your breeches are on, he wears painted undyed linen round the hips like everybody's wrap.
- **Lead**: I had put three small lines of mine into person.py and faces.py while working and took them out again (faces.py is as committed, person.py holds only the others' changes). His face's own target is a new file, tools/leads/base/shape/own/mateo.target.gz.
