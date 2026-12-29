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

Change the hair and `pack.py` has to run again (the hair's shade is stored with the skin). Change the face and all of it does.
Change only the body: `mateo_body.py body`, `body.py`, `pack.py`, then `heads.py carry <npz> mateo` (his seven heads of hair keep one shade a point of him, so they must have as many points as he has), and every `mateo-*`
set of clothes through `tools/wear/pack.py` again: which skin a garment hides is written down point by point.

| File | What it holds |
| --- | --- |
| `cast/<name>.py` | **one file for each person**, with Jessie's words for them at the top: `FACE` (shape), `SKIN` and `marks` (tone, sun, age, freckles, brows, stubble, scars), `LOOK` (eyes, lashes), `HAIR` (a style from `tools/hair/styles`, the hairline, the colours) |
| `faces.py` | shapes the head: a mix of the base's grown heads and their own features |
| `lids.py` | shut eyes stay shut: lifts the closed upper lid over an eyeball rounder or a slit longer than the base's. `person.py` calls it for everyone it makes; `python tools/people/lids.py work/<slug>.npz` says how much of the eye still shows at each part of a blink (mm2). Asha, made before it, still shows 30 mm2 of white in a full blink |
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
(`<slug>-skin-2k.jpg`, `-bend-2k.jpg`; phones keep 1024) and shades the eyeballs in smaller steps; `LOOK['lash']` = length of the upper lashes, of the
lower ones, width, as shares of Lisuna's (a man's are shorter: long ones read as makeup); `SKIN['brow']['tail']` = how much thinner and lower the outer end
of the brow is; `stubble(zone=, shade=)` takes a beard zone and a shade of one's own; `SKIN['even']` (0 to 1) = how much calmer the skin of neck, chest and arms is
than everyone's, its shine above all (on deep brown skin every patch of it showed as scales). `HAIR['gown']` (metres) lets long hair hang on the person's own body and that
much sewn cloth, not on the thick clothes of the game's old body: for whoever has a set of `tools/wear`. Once
their day clothes are cut (`game/characters/wear/<slug>-day`) that cloth itself is measured instead, point by point (`groom.worn_off`), and the number is only for before. Cut the clothes again,
and `hair` and `pack` have to run again.

Made for everyone since 26 Dec 2026: `person.throat()` keeps the edge where head meets body still when the face moves (the jaw pulled it 7 mm off the body and a broken line opened across the
throat in speech), and `pack.mouth_dark()` lets hardly any light in past the lips (the tongue was a flat pink wall). Whoever was made before needs `person.py` and `pack.py` again to have them.

**Order matters:** `body.py` matches the neck to the head's `skin.png` on disk. Run `skin.py` first and wait for it, or the body is matched to the last face
and a torn line shows round the throat.

**The body's fine grain.** `python tools/people/paint_body.py grain game/characters/people/skin-grain.jpg` makes the one small picture (36 mm of skin, it repeats) that every
finely painted body shares. Only needed again when the grain itself changes. The seam round the neck, colour and shine, is matched to `skin.png` and `skin-n.png`, so the rule above holds here too.

**Colour holds no light.** Never paint shine, or the shade under a muscle, into a body's picture: the program lights it. Patches bigger than 2 cm read as dirt from three metres (26 Dec), so they
are kept faint; what is wanted is points and patches under a centimetre.

**Known, not cured:** `K.stubble()` and `K.undercoat()` work out the short hairs (`M.ink`) but the painter draws only the shade between them. Mateo's file draws
them itself (`hairs_of_beard`); everybody else with a beard on the skin still has the shade only.

**Width.** The open world draws everybody 7 % narrower than they are made (`_hsc` in 006 and 009, from v25). Mateo's module undoes it for him. Everybody else was
made and judged with it, so for them it stays until each is looked at again.

To put someone in the game: their file in `cast/` with a hairstyle from the set, then their slug in `OWN`
of `055zzz6zb-people-hair.js` and `055zzz7b-people.js` (and in `CAST` there if they are in Lisuna's first days). `HANG` in 055zzz7b: whose arms hang from the shoulders of the body they have now, the
room measured on their own skin when the model loads; everyone else's still stand off from the thick clothes of the old one.

Looks follow, in this order: what Jessie says, their pictures (`docs/concepts`), `game/story/cast.json`, the briefs. Ages and
clothes are never changed here.

Pictures are kept by address on players' devices (`game/sw.js`). `pack.py` writes a mark of the pictures (`pics`) into the person's `.json` and
the game asks for `<name>-skin.jpg?v=<pics>`, so a repainted person reaches everyone at once.

## Somebody from pictures (29 Dec 2026, Halen Reed)

- **`photofit.py`** puts a head, a neck and a body onto points read off photographs from the front, half turned and from the side, and says how many millimetres are left. The points of one person lie beside their cast file (`cast/halen-reed-fit.npz`). A side picture is hardly ever quite from the side: its angle is fitted too.
- **Compare the same view at the same size, laid over each other, for the body as well as the face.** Jessie: "You need to match that more closely, the way that you did with the face."
- **`beards.py`** paints a beard hair by hair (`bold=`: how thick a painted hair is; too many thin ones turn a moustache grey). **`company.py`**: lips, creases and brow hairs, for each person their own (made for the ship's company, used for Halen too).
- Order: skin, then body, then pack. `mateo_body.py` stands a man on Mateo's bones and muscles with his own widths.
