# Clothes: cut, sewn, worn, packed

Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of interacting with the skin the way real fabric
would". So clothes are not painted on or pushed out of the skin any more. They are cut from pattern pieces like the real garment, sewn round that person's own body, hung on it by their weight,
belted, worn once (sitting, bending, lifting a knee and an arm, so the creases of worn cloth are in them) and only then made light enough for a phone.

    export WEAR_WORK=<a scratch folder>  WEAR_BODIES=<work2, the people's .npz>  MESHOPT=<node_modules/meshoptimizer>
    python tools/wear/cut.py  <set> quick   # half a minute of work: does it sew, does it fit. Pictures: $WEAR_WORK/<set>/place.jpg (before sewing), drape.jpg
    python tools/wear/cut.py  <set>         # the real one, with the finer net and the wearing: 4 to 10 minutes
    python tools/wear/bake.py <set>         # light net and <set>-fold.jpg
    python tools/wear/pack.py <set>         # game/characters/wear/<set>.*, then the table and the picture of twelve poses (pack.py <set> check: only those)
    python tools/wear/refit.py <set> <slug> # the same clothes cut again on another body: <set>@<slug>.*

`make.sh <set> [quick]` does all of it. Needs numpy, scipy, Pillow, g++ (the solver `cloth.cpp` is compiled the first time) and node with "meshoptimizer".

## Writing a set: `sets/<set>.py`

    from cut import Fabric
    import solids
    WHO = 'gil'                       # whose body
    # optional: FINE = .6 (cm, width of the triangles in the fine drape), NEAR = 11000, FAR = 3600 (triangles), JSON = {'sweat': .4}, FOR = ['work']

    def cut(S, B):
        red = Fabric('madder wool', 'fulled', dye=(.19, .045, .032), wear=.6, hem=2.0, weight=450)
        S.part('sayo')                                       # what follows can be taken off as one thing if off=True: S.part('cap', off=True)
        front = S.piece('front', red, [('hR', -30, 78), ('hL', 30, 78), (26, 95), ('uL', 27, 129), ...], on='torso', at=0, layer=2)
        l, r  = S.pair('sleeve', red, [...], on='arm', layer=2)          # drawn for the LEFT arm, the right one is its mirror
        S.sew(front['hL-uL'], back['uR-hR'])
        S.belt(B.waist_y - 3, 3.5)                           # draws the cloth in there
        S.solid(solids.belt, B.waist_y - 3, leather, 'sayo', metal=brass)       # the strap you see

**A piece** is an outline in cm seen from the outside, walked round once in either direction. `('name', x, y)` is a corner, `(x, y)` a point the line bends through softly between two corners.
The line between two corners following each other is an edge: `piece['a-b']`. The last corner joins the first. Two edges that are sewn are matched along their length, so a longer one is
gathered or eased into a shorter one (2 : 1 makes real gathers). Which end goes to which is found by itself; `turn=True` if it is wrong.
`S.sew(a, b, kind)`: how the seam looks: `'seam'` (pressed open, a ditch), `'felled'` and `'welt'` (with a row of stitches), `'plain'` (hardly seen); `hidden=True`: nothing.
`piece.line([(x, y), ...], kind)`: something that only shows in the relief: `'stitch'`, `'quilt'`, `'seam'`, `'fold'` (a ridge), `'cord'`, `'mend'`; `width=` mm, `height=` mm, `step=` mm, `smooth=True`.
Edges that are not sewn are hems: turned in `hem` cm and stitched (`raw=True` on the piece: neither).

**Where it stands before sewing** (`on=`), and what x and y mean there. x = 0 is at `at` degrees round the part, x grows towards the wearer's left on the front (on the back piece, `at=180`,
therefore towards the right):

| on | y | x = 0 and `at=0` |
|---|---|---|
| `torso` | cm above the ground up to the waist; higher up the length over the chest: neck point = `B.waist_y + B.front_len` (or `back_len`) | the front |
| `armL`, `armR` (pair: `arm`) | 0 at the point of the shoulder, downwards below 0, wrist at `-B.arm` | the outer side; on the left arm x > 0 is behind |
| `legL`, `legR` (pair: `leg`) | cm above the ground; above the crotch it goes round half of the hips | the outer side; on the left leg x > 0 is behind |
| `neck` | 0 at the root of the neck, upwards | the front |
| `head` | cm above the ground | the front |

All pieces of one part, one layer and one `on` share the way round, each as wide as it is at that height; so give panels an `at` that is the middle of their share. Anything else:
`where=f` on the piece, f(stand, U, piece) -> places in metres (see `cloak` in blocks.py).
**Layers:** 1 lies on the skin, 2 over it and so on; a higher one always stays outside a lower one on the same part of the body. What is right under another garment for good is not drawn
(`keep=True` on a piece: draw it anyway). A doublet well under a coat that can come off is drawn only while the coat is off (`under.py`, called by `pack.py`): it cannot come through when an arm is raised. `PIT = (low, high, how far from the middle, how far to the front)` in a set: at the sides and the back, between these heights, the skin is never drawn, because a garment that stays on is closed all round there, and what lies under the coat is drawn only without the coat.

**Measures** of the body, cm (`python tools/wear/body.py <slug>` prints them): H, neck, shoulder (between the shoulder joints), chest, waist, hip, thigh, knee, calf, shank (thin part above the ankle), ankle,
bicep, elbow, forearm, wrist, arm (shoulder point to wrist), front_len and back_len (neck point to waist over the chest and the back), and heights: waist_y, hip_y, chest_y, armpit_y, crotch_y, knee_y,
ankle_y, shoulder_y, neck_y. Write patterns with these and the same clothes can be cut for anybody.

**Cloth:** `Fabric(name, kind, dye=(r, g, b) in linear light, dye2=, wear=0..1, hem=cm, ...)`. Kinds bring weight (g/m2), thick (mm), bend (stiffness), shear, weave, rough, sheen; any of them can be given
instead. Extra for the light: mend, trans, salt (0..1). At most 12 materials in a set and four different woven pictures.
**Ease** that looks like life: fulled wool tunic chest + 12 to 16 cm, fitted doublet + 5 to 7, linen shirt + 18 to 30, hose thigh + 1, knee + 1, ankle + 2. The longest length wins: 2 cm too long in a hose or
sleeve gives the wrinkles of worn clothes.

## The bytes

As agreed in the notes: see the table in the header of `source/main/055zzz7k-wear.js` and `pack.py` (PT). Game axes (x and z turned against the people's .npz), rest pose, 40 bytes a point.
