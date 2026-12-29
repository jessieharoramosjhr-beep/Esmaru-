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

**Tied fast:** a belt (`S.belt`) presses, and thin linen still creeps out from under it. `S.hold(*pieces, off=mm, edge=None)` ties a narrow strip to the skin itself: each of its points stays on the spot it was put on, in
every pose, and `pack.py` gives it the weights of the skin beneath, so it follows a fat or a starved waist too. Use it for the strip a drawstring draws in and for a band under the knee, gathers sewn to its edge. For
gathers `edge='c-d'` holds only that edge. `S.fall = (friction, creases)`: before the last rest he shakes his legs once, so what has crept up them falls into rolls over the band. `solids.drawcord` is the cord you see, with its knot and two hanging ends.

**Gathers.** A net of 6 mm cannot fold as finely as linen drawn in on a thread. Four things stand in for that, each asked for by the set:
- `piece.gathers(edge, n, long, high, wide)`: small pleats drawn into the relief picture from that edge, none quite like the next. `crumple=(mm, cm)` on a piece: the sharp, crossing creases of linen that was wrung out and never ironed.
- `S.calm = [([(piece, edge) ...], cm, rounds)]`: evens out the heap of net along a gathered seam.
- `S.roll = (pieces, cm)`: the last hand's breadth above a band under the knee is laid as one roll that climbs out of the seam; where the cloth had sunk down onto the band the roll reaches further up, to where it hangs 3 cm above it. `S.lie = (part, metres, metres)` brings a frill in to the skin, and `S.ruffle = (pieces, metres, cm)` lays the
  frill above a drawstring by rule: it stands as high as it was cut, and its edge goes in and out in waves of about that many cm.
- `S.iron = pieces` evens out single triangles of the net that ended up turned over (they show as little dark tears), and `pack.py` does the same for its shorter lists (`lay_flat`).
- All of this happens after the cloth has hung. `python tools/wear/cut.py <set> after` does only this last part again on the settled cloth (seconds instead of minutes); then `bake.py` and `pack.py`.
- **How cloth comes to rest is partly luck.** The same breeches hung well once and with one leg twisted the next time, a fold in it that never opened; a hair's breadth in his body decides. So look at `drape.jpg`, and when it hangs well keep it: `python tools/wear/cut.py <set> keep` writes `sets/<set>-hung.npz`,
  and from then on `cut.py` starts from there and comes out the same every time. If the pattern or his shape has changed it says so and hangs the cloth anew; `new` asks for that. The last line of a fresh hanging says how much of the cloth looks inwards: .2 % is good, 2 % is a twisted leg. Kept so far: `mateo-linen`, `mateo-day`.

**Joints.** The clothes know 32: the game's 26, and elbow, hip and knee, left and right, each turned half way between its two bones (`HALF` in `body.py`, `halves` in `055zzz7k`). A skin that bends in those two steps (055zzz7q, `WH` in the
person's .npz) needs cloth that does too, or it comes out over a waistband when he sits. `pack.py` takes them over by itself, writes `half: 1` in the json, and `check.py` measures with them. A person without `WH` keeps the 26.
A person whose shoulders have joints of their own (`x_girdle` in the .npz, tools/people/shoulder) gives them to the cloth too: joints 32 to 51, ten a shoulder, left and right in turn. Shirt, doublet and coat then rise and gather with a
lifted arm as the skin under them does. Under a lifted arm four joints a point are not enough (hems came out torn, layers cut through each other), so round the shoulder a point has up to eight: four in
its 40 bytes, four more in the block `more` (joint and share, 8 bytes, only for points that have a shoulder's joint). `lift.py` lays the cloth for every way in `arms.json` (28 ways of holding the arms, read from the game itself, because its collar bones
hardly move and the tool's own poses were 5 to 35 degrees off) without folding it in on itself, and `fewer()` in `pack.py` fits the eight to that; points in one place, and layers that lie on each other, choose together. `arms.json` is a list of poses, joint -> its turning against the joint it hangs on, a rotation vector in degrees; it was made from the matrices the game gives its shader (`uJ`) in each pose. When the arms of the rig move otherwise, read them out again: the tool's own matrices from this file then differ from the game's by less than half a millimetre. The json gets `girdle` (for each of the ten: 1 if it goes more with the arm than with the chest, for a
view without those joints) and `sleeve` (bone 3 or 5 -> the points that are part of that arm though none of their bones says so, each as its distance from the one before). When the shoulder's shares in the .npz change, pack again: no new
drape is needed. In the shader the outer of two layers is reckoned a few millimetres nearer once the arm is up (`up`; `offBy` when the set is loaded).
What one sees in motion decides what is drawn: `under.seen()` looks at the doublet under the coat, and the shirt under the doublet, in all 28 ways. A shirt triangle nobody ever sees is left out; a doublet triangle is drawn only without the coat.

**Skin under cloth.** `CLOSED = (low, high)`: closed all round between these heights, so no skin is drawn there. `SKIN_TO`: how far in from every edge it still is (22 mm; 8 for cloth that is tied on). There cloth and skin are both nets of flat triangles, and a corner of skin can stand out through a cuff or a collar, another one after each fresh draping: `clear()` in `pack.py` looks for them in every pose and lifts the cloth off, all layers together, by 4.5 mm at most. `PIT`: under the arms, the same for skin and doublet.
`S.press = [(lower, upper, metres)]` lays a lower garment that much deeper on the arms wherever an upper one covers it, so that a sleeve does not work out through the cap of a coat when the arm moves.
`behind` in the json = (low, high, side, back): behind, the skirts of a doublet are drawn only without the coat.

**In the set's json** (`JSON = {...}` in a set): `sweat`, `salt` (0..1); `see = [low, high, strength]` and `skin = [r, g, b]`: thin linen, soaked, lets that skin colour through a little between those two heights (metres,
standing) and only where it lies on the skin. Leave `see` out and the cloth is opaque, wet or dry. Never set it above the thigh.

**Measures** of the body, cm (`python tools/wear/body.py <slug>` prints them): H, neck, shoulder (between the shoulder joints), chest, waist, hip, thigh, knee, calf, shank (thin part above the ankle), ankle,
bicep, elbow, forearm, wrist, arm (shoulder point to wrist), front_len and back_len (neck point to waist over the chest and the back), and heights: waist_y, hip_y, chest_y, armpit_y, crotch_y, knee_y,
ankle_y, shoulder_y, neck_y. Write patterns with these and the same clothes can be cut for anybody.

**Cloth:** `Fabric(name, kind, dye=(r, g, b) in linear light, dye2=, wear=0..1, hem=cm, ...)`. Kinds bring weight (g/m2), thick (mm), bend (stiffness), shear, weave, rough, sheen; any of them can be given
instead. Extra for the light: mend, trans, salt (0..1). At most 12 materials in a set and four different woven pictures.
**Ease** that looks like life: fulled wool tunic chest + 12 to 16 cm, fitted doublet + 5 to 7, linen shirt + 18 to 30, hose thigh + 1, knee + 1, ankle + 2. The longest length wins: 2 cm too long in a hose or
sleeve gives the wrinkles of worn clothes.

## A woman's shift, gown and apron

`blocks.shift` (neckline drawn up on a band, full sleeves gathered into wristbands), `blocks.saya` (laced bodice without sleeves, four gores, deep folds behind) and `blocks.apron`; used by `sets/hesa-day.py` and
`sets/tavi-day.py`. What long skirts need:
- **Folds are there before it is sewn.** A piece with `folds=n` starts in n upright folds round the hips (`cut.py`, `skirted`); laid out flat round the waist it would stay flat, a bell without a fold. `folds=0, skirt=f`: what
  hangs in front of such a skirt (an apron) starts outside its folds.
- **The pieces stand edge to edge** round the ring before sewing (`piece.o['low']`, set by `saya`): cloth that overlaps then ends in a hard ridge at the seam.
- **`S.learn = height (cm)`**: the poses teach only what hangs below that height (the skirt); bodice and sleeves stay as they were sewn. The arms stay down while it learns. `S.slow = 130`: frames for each of these poses; a
  knee that comes up fast goes through a long skirt instead of lifting it. `S.wear = ()`: no wearing-in poses in the finer net. The learned weights are kept to the hips and legs and evened out over a hand's breadth (`pack.learned`),
  and the set's json gets `legs`, which switches on the skirt part of the shader (what is in front stays in front of the knee, arms press it in).
- **Nothing between breast and shin is drawn of her**: `CLOSED = (low, high)`, and `SLEEVES = (how far out from the middle, height of the shoulder)` for the arms in closed sleeves. The shift under the gown is drawn only
  `S.under` cm in from the gown's edge, and lies `S.under_by` metres beneath it.
- **Edges run in one line** (`cut.rims`): the last row of a net trembles, a stitched hem does not.
- **Armholes and pleats, after the sewing** (only with `S.learn`): `cut.armpits` draws in an armhole that gaped under a hanging arm; `cut.laps` opens pleats that
  fell over themselves below the hip, sideways only. A pleat that lies over itself tears open in dark slits as soon as the legs move.
- **What moves together** (`pack.py`, only with `S.learn`): cloth that lies folded on cloth shares weights and sway within 4.5 cm; the whole long skirt gives way
  to the legs, the back of it too, or a calf comes through in the run.
- **From afar and on phones:** `lacing(..., afar='flat')` lays one flat strip where the crossed cord is too fine; `under.py` and `bake.py` test the light net
  with its own points, so that no gown shows through the apron.
- **`SOLIDFAR`**: the share of a shoe's, girdle's or lace's triangles that stays past five metres.
- **The skirt under the apron** is a group of its own, drawn only while the apron is off (`under.py`, `OVER`).
- **Traces of a life:** `letout=(cloth, cm)` a strip of unfaded cloth in the side seams, `seam_down=` a seam round a skirt that was cut down, `piece.line(..., 'fold')` an old hem let down; `solids.patch`, `solids.stitches`
  (hand stitches, `uneven=`), `solids.eyelets`, `solids.lacing(..., spiral=True)`; `piece.o['stiff'] = (x0, x1, y0, y1, bend)` something stiff sewn into the cloth (look where the cloth lies flat first: a stiff piece in a fold turns the hem up).
## A ragged edge on a packed set
`smooth.py <set> <part> <from height, m> <skin.npz>` makes a neckline finer and even and lays it on the skin again, without draping the set anew (the settlers' shirt and tunic, 28 Dec 2026). The skin the set was cut on is worked back out of the set itself:
`node tools/wear/skin.cjs m made.json`, then `smooth.py back made-man made.json skin.npz`. It writes a new number into `sets.json` by itself; after any other change to a packed set by hand run `smooth.py stamp <set>`, or whoever has played before keeps the old cloth.

## The bytes

As agreed in the notes: see the table in the header of `source/main/055zzz7k-wear.js` and `pack.py` (PT). Game axes (x and z turned against the people's .npz), rest pose, 40 bytes a point. A set with `girdle` has the block `more` too: 8 bytes (four joints, four shares) for each point with a joint above 31, in the order of the points; the four in `points` then share what those leave.

## The ship's company (28 Dec 2026)

`sets/fray-tomas-day.py`, `diego-day.py`, `ines-day.py`, `battista-day.py`, `samuel-day.py`, `arkaitz-day.py`. What they taught:
- **Lace the hose to the doublet** (`blocks.points`), always. In the coarse net a belt holds them; in the fine one they slid 5 to 8 cm down Arkaitz's, Battista's and Samuel's hips and left the belly bare. Look at the fine sheet, not only at the coarse one.
- **A gown on narrow shoulders is laced to the doublet** at the throat, the shoulders and the nape, or it slides off backwards.
- **`S.under = cm`**: how close to the edge of the upper cloth the lower one is already hidden. A shirt that comes through at the neck wants 1.2 to 1.6 instead of the usual width.
- **Do not let a part come off (`off=True`) unless the game takes it off.** The clothes under it are then kept whole, and come through it at the shoulders in every reach.
- **`S.even`** (`pack.py`): where weights are smoothed over a hood or cape. It was once called `calm` like something else in `cut.py`; the two broke each other.
- **`plates.py`**: a brigandine. The cloth of a doublet is drawn taut over what lies under it (`shell`), the plates stand a little out in relief, rivets in threes, a leather edge, buckled straps. `st.shell` switches it on; what lies well under it is not drawn.
- **At most 12 cloths in a set** (`MATS` in `055zzz7k-wear.js`; the shader has room for no more on every phone). With 13 the game says "Error: materials 13" and the person comes in their old clothes; `pack.py` stops now before that. The sole can share the belt's leather, a pouch the apron's linen.
- **What a set can say about what comes through** (all in metres or centimetres, tried in this order when a lower cloth shows through an upper one):
  - `S.ride`: the upper cloth is laid over the lower one again after it was drawn (doublets under gowns).
  - `S.under_by = m`: how far below the upper cloth the lower one is pressed; `S.under_rim = cm`: and how close to the edge that still holds (`cut.tuck`).
  - `S.deep = (m above the trunk, cm from the edge)`: skin and hose on the back of the thighs under a long skirt are not drawn; a stride brings them through otherwise (`bake.covered`).
  - `CLOSED = (from, to)`: heights at which a closed skirt hides the legs whole (Fray Tomás: his shin came through at a run).
  - `SLEEVES = (out, down)`: the skin at the armhole under a sleeve is not drawn (`pack.hidden`).
- **`solids.earring`**: a ring that hangs in the lobe (Battista, right ear).
- **A `kerchief` covers the hair** like a cap, hat, hood, coif or veil (`055zzz7k-wear.js`); a new kind of headgear has to be put on that list, or the hair grows through it.
- **Long skirts in the game:** the json gets `robe`; the shader pushes what hangs before a swinging leg forward.
