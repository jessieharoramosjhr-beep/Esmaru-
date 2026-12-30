# Making her people: faces, skin, bodies

**Read who they are first** (Jessie, 24 Dec 2026: "look at the character briefs so you don't make mistakes like this again"): their row in
"The fifteen" in the Reference Art Brief and their card in `game/story/cast.json` (age, hair, build, what they always wear). Check the
finished model against both.

Offline tools. They turn who someone is in the story into the model the game loads from `game/characters/people/`. The hair is
grown by `tools/hair/people.py`. Everything rests on the public-domain base head and body in `tools/leads/base` (CC0) and on the
layout of Lisuna's own body, so one shader, one set of expressions and one set of hands fits everyone.

They need numpy, scipy, Pillow and Blender's `bpy`.

    node   tools/people/dump.cjs   dumps/ [slug ...]            # what the game itself makes of each person: size, bones, clothes
    python tools/people/template.py lisuna.npz dumps/mesh.json work/template.npz        # the shared body; a fourth word, `bare`, for a bare chest
    python tools/people/person.py   work/template.npz dumps/<slug>.json work/<slug>.npz # their head on it, their size, their bones
    python tools/hair/people.py     dumps/ hair/ work/ <slug>                           # their hair, and the shade it throws on their skin
    python tools/people/skin.py     lisuna.npz work/<slug>.npz <slug> work/<slug> dumps/ hair/   # the head's colour and relief
    python tools/people/body.py     work/<slug>.npz <slug> work/<slug> [form.npy]       # the skin below it, and what they wear under their clothes
    python tools/people/pack.py     lisuna.npz work/template.npz work/ dumps/ hair/ <slug>       # writes game/characters/people/<slug>.*
    cp hair/<slug>.json hair/<slug>.bin game/characters/hair/

For Mateo the three commands at the top of `mateo_body.py` stand in place of the `person.py` line: he stands on bones of his own.
**All of Mateo in one go** (his body, shoulders, skin, seven heads of hair, body hair, linen and day clothes, 25 minutes): `tools/people/mateo.sh`. Its head says what it needs and from which step to start after a change.
What is in `game/characters` for him is exactly what it makes (checked on 26 Dec 2026: pictures and points the same to the byte or to the last rounding).

`lisuna.npz` comes from `tools/leads/lisuna_body.py`. `pack.py` needs `MESHOPT` set to an installed `meshoptimizer` (npm).

**Small changes to a finished head.** `touch.py` moves what the cast file's `touch` moves (nose, the slope under the eyes); `last.py` gives the whole head its outline (`last` in the cast file: skull, cheeks, jaw, ears), with every move of the face, its slopes and its baked light. Both start from the untouched head and take a minute.
**Drawn lines.** When Jessie draws an outline over a photo: match the picture under the drawing to the photo (scale and place), fit one camera on the whole line and a few marks, and read off how far the bare head lies from the line. Two portraits rarely agree to the millimetre: take the middle.

Change the hair and `pack.py` has to run again (the hair's shade is stored with the skin). Change the face and all of it does.
Change only the body: `mateo_body.py body`, `body.py`, `pack.py`, then `heads.py carry <npz> mateo` (his seven heads of hair keep one shade a point of him, so they must have as many points as he has), and every `mateo-*`
set of clothes through `tools/wear/pack.py` again: which skin a garment hides is written down point by point.

| File | What it holds |
| --- | --- |
| `cast/<name>.py` | **one file for each person**, with Jessie's words for them at the top: `FACE` (shape), `SKIN` and `marks` (tone, sun, age, freckles, brows, stubble, scars), `LOOK` (eyes, lashes), `HAIR` (a style from `tools/hair/styles`, the hairline, the colours) |
| `faces.py` | shapes the head: a mix of the base's grown heads and their own features |
| `skin.py` | paints the head: the painters for lines, spots, stubble and scars |
| `mateo_body.py` | Mateo's own body: the shared one set on his bones, then `anatomy.py` for all that shows, his neck run into the new jaw, and the open sky each point sees worked out anew (`light`) because the face under it changed |
| `anatomy.py` | a bare body by its anatomy ([BODY-ANATOMY.md](../../docs/research/BODY-ANATOMY.md)): the shared body made four times as fine, an even skin drawn over it to the sheet's measures, then muscles, bones, cords, toes and navel laid under it, each a line of numbers. It also hands out the lighter mesh, `form.npy` (what the light mesh cannot carry, for the relief picture), the weights with the joints between the bones (`HELP`; those of the shoulders are laid over by `shoulder/`), and how he looks fat, starved and strong. Another man's body is another set of `TRUNK`, `ARMS`, `LEGS` and muscle heights |
| `shoulder/` | the shoulders of a bare body with the arms lifted ([BODY-ANATOMY.md](../../docs/research/BODY-ANATOMY.md), "How it was made"). `truth.py` works out, once and slowly (about 40 s a pose, 29 poses), how flesh lies round collar bone, blade and arm in every way of holding the arm; `make.py` finds from it ten joints a shoulder, what each point of the skin hangs on and the table the game reads, and prints how many mm the skin was and is away from the truth in each pose; `sides.py` finds anew what each point of either side hangs on, for his right is not the left in a mirror, and nothing may move where the neck is joined to the head; `face.py` (used by `put.py`) keeps for each point how that changes along the skin, so that it is lit the way it faces; `put.py` lays it all into the person's `.npz` for `pack.py`; `shape.py` finds what is still missing and keeps it as a few shapes a shoulder, blended in by how the arm is held (`x_shape` in the `.npz`, the block `shape` in the `.bin`); `off.py` prints how high the skin stands off the truth in each pose; `see1.py`, `see2.py` draw it in clay. Set `SHOULDER_WORK` (a folder of its own) and `SHOULDER_NPZ` (his `mateo.npz` from `mateo_body.py`), run them in that order, then `pack.py` and `heads.py carry`. Where bones and muscles lie is in `girdle.py`, `lat.py` and at the top of `fair.py`. Run it again whenever `anatomy.py` changes his shoulders or the order of his points |
| `round.py` | round shoulders for a body that has not been through `shoulder/` (Halen Reed): half a minute, no simulation. In the poses he stands and walks in, each point near the joint is laid to its neighbours' surface and the mean of that is turned back to the resting body. Needed when the back of a shoulder shows a corner or dents with folded arms. Run it once after `grow.py`, then pack, body hair, clothes, press |
| `outline.py` | lays a finished body over his sheet and says in millimetres where the two outlines part, in all four views: `python tools/people/outline.py <npz> [picture]` |
| `mateo.sh` | everything of Mateo's from his numbers to the game's files, in the order it has to run |
| `sculpt.py` | the last hand on a finished head: `bones()` (cheekbone, hollow, jaw edge, chin, brow bone: where it runs, how much in mm, how wide), `lips()` (where they meet, to .1 mm), `lids()` (the opening of the eye from two drawn lines), `under_eyes()`, `blink()`, `ease()` |
| `nose.py` | a nose built from what stands under the skin of one ([NOSE-ANATOMY.md](../../docs/research/NOSE-ANATOMY.md)): bone, cartilage, tip, wings, column, nostrils. `PROUD` is Mateo's; `STRAIGHT`, the one before it, Jessie turned down (it looked operated). Another nose is another list of numbers |
| `body.py` | sun and dust, elbows, knees, feet, and the undyed goatskin everyone has on under their clothes, so nobody is ever undressed. Whoever has a `BODY` in their cast file is handed on to `paint_body.py` |
| `paint_body.py` | skin below the head painted finely, for whoever has `BODY` in `cast/<name>.py` (Mateo): colour, relief and shine at 2048 (`body.png`, `body-n.png`; `pack.py` writes them out at 2048 and 1024), and `hairmap.npz`, which says how many long hairs stand where, how long and which way they lie. `form.npy` is the relief `mateo_body.py` hands over (muscle, bone, tendon); without it the painter makes nipples, navel, toenails and foot tendons itself. Research: [BODY-ANATOMY.md](../../docs/research/BODY-ANATOMY.md), section B |
| `body_uv.py` | gives hips and thighs their fair share of the body's picture: they were squeezed seven to one, so nothing painted there could look like skin. `mateo_body.py` calls it |
| `pack.py` | eyes, lids and gaze; draws skin in under the game's clothes; two levels of detail; writes the files |
| `lod.mjs` | the lighter list of triangles for a few metres off (meshoptimizer). A body with shoulder joints is thinned with the arms down and up at once, so that a lifted shoulder is not boxy from a few metres off |
| `dump.cjs` | opens the game's character lab and writes out each person as the game builds them |

When a person speaks, `throat()` in `person.py` takes the skin under the chin along with the jaw (before, the jaw slid over a still throat), and `mouth_dark()` in `pack.py` shades the gums and the back of the mouth: no light gets in there.

Switches in `LOOK` and `SKIN` that only some have, so nobody else changes: `LOOK['sharp']` also writes the head's two pictures at 2048
(`<slug>-skin-2k.jpg`, `-bend-2k.jpg`; phones keep 1024) and shades the eyeballs in smaller steps; `LOOK['dry']` = 0 to 1, how much of the skin's own grease is gone (a weathered face
has no white gloss on lip and chin; Halen Reed .6); a beard's `over` = how much closer the drawn hairs stand over the lip than elsewhere; `LOOK['lash']` = length of the upper lashes, of the
lower ones, width, as shares of Lisuna's (a man's are shorter: long ones read as makeup); `SKIN['brow']['tail']` = how much thinner and lower the outer end
of the brow is; `stubble(zone=, shade=)` takes a beard zone and a shade of one's own.

**Order matters:** `body.py` matches the neck to the head's `skin.png` on disk. Run `skin.py` first and wait for it, or the body is matched to the last face
and a torn line shows round the throat.

**The body's fine grain.** `python tools/people/paint_body.py grain game/characters/people/skin-grain.jpg` makes the one small picture (36 mm of skin, it repeats) that every
finely painted body shares. Only needed again when the grain itself changes. The seam round the neck, colour and shine, is matched to `skin.png` and `skin-n.png`, so the rule above holds here too.

**Colour holds no light.** Never paint shine, or the shade under a muscle, into a body's picture: the program lights it. Patches bigger than 2 cm read as dirt from three metres (26 Dec), so they
are kept faint; what is wanted is points and patches under a centimetre.

**Known, not cured:** `K.stubble()` and `K.undercoat()` work out the short hairs (`M.ink`) but the painter draws only the shade between them. Mateo's file draws
them itself (`hairs_of_beard`); everybody else with a beard on the skin still has the shade only.

**Width.** The open world draws everybody 7 % narrower than they are made (`_hsc` in 006 and 009, from v25). Mateo's module undoes it for him, and `wide` in a person's `LOOK` does it for anybody in `055zzz7b`
(1 = as wide as made; Halen Reed). Everybody else was made and judged with it, so for them it stays until each is looked at again: with `wide=1` their faces come out 7 % broader.

**Eyes seen close (1.14.62, Halen Reed; all in `LOOK`, nothing changes for whoever has none of it).** `glint=1`: the upper half of the iris and the white by the nose lie in the lid's shade, no ring round the pupil, one catch light, a black pupil. `irisR`: radius of the iris in metres (.0062 if not given; a grown man's is .0056 to .0060, and .0062 looks like a doll's). `canthus.py` makes the inner corner of the eye, which everybody else still lacks: `build()` in a person's `face()`, `pink()` for its colours.

**A nose from drawn lines (1.14.62).** `nose.py` takes `below` in place of `rim` and `column`: points (out, forward, up) of the whole underside, laid as one sheet, so tip, column, sill and wings run into each other without a pinch; `moat` sets the wing off from the cheek. `dark(edge=(rim, skin round it))`: with 0 for the second, nothing outside the opening is darkened. `a['own']()` in `marks()` gives each point's place on the finished head (`a['at']` is taken back to the shared proportions).

**Brows by their own lines (1.14.62).** `SKIN['brow']` may hold `line`: how far out, lower edge, upper edge, in metres on the shared head; `{1: [...], -1: [...]}` gives each side its own. `inside` = how much of that height the hairs start in; `thin` = from where on the lower half opens into single hairs; `more` = loose hairs round it (how many, from, to, beside which edge or at which height, how far off it, which way they lie at both ends, how long, how strong); `lit` = the same for hairs that catch the light, in the colour `lit_as`. Draw the edges on the photo first and lay the same lines over the game's picture: a brow that looks too thick is mostly one whose upper edge is a millimetre too high.

**The same tilt before the same colour (1.14.62).** Six degrees more or less nod moves the mouth 3 mm against the nose in a picture and turns the skin over the eye into shade. Find how the picture holds the head (`cm.py` of Halen's work does it by the painted brows and lips), turn the game's head to that, and only then compare or correct.

**Too dark to paint light (1.14.62).** If a place needs paint near white to look like the photo, the shape is wrong, not the paint: it gets no light. Shade in the game is warm, so such places glow orange. Move the skin first (`full_lid()` in `cast/halen-reed.py`), then measure the colour.

**Colours from a photo (1.14.62).** Not by eye and not patch against patch: lay the finished head on the photo with its own lens (`photofit.py` keeps the poses in `cast/<name>-fit.npz`), find how the game's picture holds the head (turn and move it until painted brows, eyes and beard lie on those in the picture), then compare each point of skin with itself. Leave out hair, eyes and lips. Take colour from the photo whole, light and dark only in part and never a shape. Write it as named places with numbers (`TONES` in `cast/halen-reed.py`), light him again, measure again: two rounds were enough. `LOOK` may say `wings` (light through the wings of the nose, as a share), and a fourth number in `lash` (mm by which the lower lashes start below the edge of the lid).

**A frown (1.14.62).** The shared field for the inner ends of the brows was made for sorrow; played backwards it only slants them, so the game stops it at a fifth, and nobody can frown. `frown=1` in `LOOK` gives a field of one's own (`frown()` in `pack.py`) and the folds that come with it (`lsFold` in `055zzz7a`: between the brows, across the root of the nose, under the eyes; brows up: the forehead). It was measured on one man's portrait: look at the next one before trusting it. Try faces with `window.__gaze`-like overrides of `LEADSKIN16.read`: calm, `browIn -1`, `browIn 1`, `brow 1`, laughing, blinking.

**A smile (1.14.62).** `smile.py`: whoever has `SMILE_AT` in `cast/<name>.py` smiles that smile instead of the shared one: places on the resting face and how far they go, mm from the middle between the eyes, plus how far the lids close (`lids`) and how much further one side goes (`lean`). `python3 tools/people/smile.py <person.npz> <slug>` prints where the places end up. Get them off a picture: find its camera from what a smile leaves alone (corners of the eyes, root of the nose, chin, jaw), then take every other place back onto the resting face. Put `smile=<share>` into `LOOK` too: by how much the smile alone closes the eye (blinks and laughs then stop where the lids meet), and it switches the folds on (`lsSmile` in `055zzz7a`, drawn on Halen's lines; somebody with other folds needs their own).

To put someone in the game: their file in `cast/` with a hairstyle from the set, then their slug in `OWN`
of `055zzz6zb-people-hair.js` and `055zzz7b-people.js` (and in `CAST` there if they are in Lisuna's first days).

Looks follow, in this order: what Jessie says, their pictures (`docs/concepts`), `game/story/cast.json`, the briefs. Ages and
clothes are never changed here.

Pictures are kept by address on players' devices (`game/sw.js`). `pack.py` writes a mark of the pictures (`pics`) into the person's `.json` and
the game asks for `<name>-skin.jpg?v=<pics>`, so a repainted person reaches everyone at once.

## Somebody from pictures (29 Dec 2026, Halen Reed)

- **`photofit.py`** puts a head, a neck and a body onto points read off photographs from the front, half turned and from the side, and says how many millimetres are left. The points of one person lie beside their cast file (`cast/halen-reed-fit.npz`). A side picture is hardly ever quite from the side: its angle is fitted too.
- **Compare the same view at the same size, laid over each other, for the body as well as the face.** Jessie: "You need to match that more closely, the way that you did with the face."
- **`beards.py`** paints a beard hair by hair (`bold=`: how thick a painted hair is; too many thin ones turn a moustache grey). **`company.py`**: lips, creases and brow hairs, for each person their own (made for the ship's company, used for Halen too).
- Order: skin, then body, then pack. `mateo_body.py` stands a man on Mateo's bones and muscles with his own widths.

**Paint without light in it (1.14.62).** Colours measured on a photo carry the photo's shade. Painted on, the game shades them again. `unlit()` in `cast/halen-reed.py` runs after everything measured and before the beard: light and dark wider than a freckle come back to `UNLIT` (.42) of themselves in the logarithm, hue stays. To check a face, look at its picture with no light at all, laid out from the front: if the sides of the nose are half as bright as the cheeks, the paint is shading. The whole skin needs the same thought: a colour read off a photo is skin times light, so paint it darker than it reads (Halen: a fifth in linear light, his face a third) and compare in the running game by day. A mark that should be seen as colour, like the purple under his eyes, is set as a target against the cheek after `unlit()` (`rings()`); a wrinkle goes into the head (`carve()`) and the relief, never into the colour. `LOOK` may also have `clean` (0 to 1: how much of the game's dirt stays off), `fill` (light from in front, 0 to 1) and `rest` (smile, brows, inner brows when nothing moves the face); without them nothing changes.

## A body made larger

29 Dec 2026, Halen Reed: "His body looks like a kid", "Make him as tall as you could reasonably make him", "Make sure his body matches his face". A finished person is not made again for that (an hour); `grow.py` takes the finished body and makes it larger in half a minute.

    LIGHT=1 python tools/people/grow.py <slug> <dump.json> <dump-out.json> <body.npz> <out.npz> [<bare.npz> <out.npz>]
    # then paint_body, pack.py, tools/hair/body.py; tools/wear/carry.py <slug before> <slug> <sets>; bake.py and pack.py there; tools/astc/press.py

- **Read the numbers with a tape first**: chest, waist, upper arm, forearm, wrist, thigh, calf, against real people of that age, height and work. A body matched to one picture can still have a boy's waist.
- The cast file says how: `HIGH` (heights before and after), breadth of trunk, legs and arms, `strength()`, `neck()`, `GIRTH` (`cast/halen-reed.py`).
- **Joints hold minus for forward, the skin holds plus.** Mixed up, the forearms stood 2.7 cm behind the hands. Teeth, tongue, eyes and skull are kept apart from the skin and must rise with it.
- **Clothes come along** (`tools/wear/carry.py`): nothing is cut or hung again, so a drape that came out well is kept. The set keeps the measures it was cut to (`CUT`).
- **A neck comes from a body that has a good one.** `graft.py` takes it over point by point (all our people share one net), sets it between this person's own jaw and chest without a step, and lets the cast file say what is the person's own: how wide (`NECK_SIDE`), how deep, and the muscles on it (`NECK_CORD`, `NECK_CORD2`, `NECK_SPOT`). The giver is named with `NECK_FROM=<body.npz>`; Mateo's is a good man's neck. Two bands from behind the ears to the pit of the neck and to the collar bone, an Adam's apple, a hollow above the collar bone, upright sides to a finger under the chin and only there the one muscle out to the shoulders. A smooth thick one reads as fat, a deeply carved one as lumps. Don't take a neck off a made picture: [HALEN.md](../../docs/HALEN.md), "His neck".
- **Posture is part of the body.** `upright()` (`BACK_IN`, `HEAD_BACK` in the cast file) takes a round upper back in and sets the head over the shoulders; `ARMS_ON` (in `tall()`) hangs the arms further forward, joints and all; eyes, teeth, skull and the head's hair go along (the hair's own file is shifted by the same amount, `box`, `guides.rest` and the head's colliders). Look at the whole person from all four sides. `LOOK throat=1` keeps more triangles at neck and shoulders in the list drawn from 1.7 m on.
- **`BODY['hue']`**: what else the upper arm, forearm, leg and foot are in the logarithm of linear light, read off the person's own sheets against the face. Never a shade.
- Look at hands, mouth, neck and hems afterwards, then at the whole figure in play.
