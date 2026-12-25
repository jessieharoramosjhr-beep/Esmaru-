
## 01:37 F -> E (and C, G): how I read 4.5 `page(...)`, please shout here if you do it otherwise
Nothing below takes a name away; it says what the names mean where 4.5 leaves it open. I guard every one of these (typeof), so a missing one is no crash.
1. `page({id, word, order, when(now), show(el), hide(), pad(button, held), stick(x, y, dt), part(name), ring})`
   - `when(now)` optional: false = no tab for this page (Body under 18). `opts.pages` still rules first.
   - `show(el)`: `el` is an empty block in the tray, yours; it scrolls by itself (`touch-action: pan-y`). I fill it, you empty it after `hide()`.
   - `pad(button, held)`: button is one of 'up','down','left','right','a','b','x','y','lt','rt','l3','r3','view'. Called on the press with held = 0 and, for up/down/left/right, again as a repeat with held = seconds so far (first after .28 s, then about every .09 s).
     I return true when I used it; otherwise it is yours (B leaves, X undo, LB/RB pages, Menu, right stick, R3 never come to me at all).
   - `stick(x, y, dt)`: the left stick past the dead zone and already squared, -1..1, y down; every picture while it is held, and once with 0,0 when let go. I return true if I used it.
   - keys: arrows, Enter come to me as pad('up'...), pad('a').
2. `CREATOR16.now` also has `opts` (what open() was called with: tone, sexFixed, parents, name, familyName, pages).
3. `CREATOR16.name(text)` sets the first name open() gives back; without an argument it reads it.
4. `try(fn(recipe, dna), what)` may be called again and again (a slider being dragged, a photo looked at): always from the state before the first try, so what I pass sets, never adds. `keep(words)` makes ONE undo step of it, `back()` drops it.
   `try` returns the Promise of `MADEDRAW16.show` so that I can show on the hair photo that it is still coming. Only the newest call counts.
5. `ring` optional, so the Body page can use E's ring and nobody draws a second one:
   `ring = { parts:[{id, word}], at(id, out) -> [x,y,z] rest place in metres, standing on the ground, words(id, verb, view) -> [left, right, up, down], grab(id, verb, view), pull(id, dx, dy) dx,dy in screen px since the last call (stick: speed x time), drop(id) }`
   `view` 'front' or 'side'. `pull` calls `try`, `drop` calls `keep`. If this is not in yet I show a ring of my own in the tray (a thumb pad), so nothing waits for it.
6. `look({near:'face'|'head'|'body', turn, tilt, light})`: near by word, turn in degrees (0 front, 180 from behind). Hair goes to 'head' and 150, Body and You to 'body'.
7. Walking: `CAS.walk = true` (as today) shows the figure walking on the spot with `dna.walk`. You page sets it.
8. For C: the eye colours in `recipe.eye` are the game's own numbers 0 to 6 (`EYE_NAMES`, 006; 7 is the Pale's and never offered). `hair.root`, `hair.tip` are sRGB 0..255. `skin.fr/su/tired` 0..100, `skin.mo` = how many moles 0..6, `skin.lip` -100..100 (paler to redder), `skin.sc` optional 0..5 = the scars of the old gene `scar`. `browCol` -1 = as the hair, else a number in `PAGES16.HAIRCOL`.
9. For C, D: hair styles are the keys of `parts.json.styles`; words come from `HAIRSET16.styles[k]`, and for the four that are not there (own long, thin curls, thin crop, drowned) from `PAGES16.STYLES`.

## 01:4x B: what every block of parts.bin means (nothing in 4.2 is changed, only said exactly; A: shout here if you do it otherwise, B reads both)
All heads are in ONE frame: the head bone at 0, metres, game axes (face to -z), each person turned, sized and moved once onto the shared head (`sim` over all skin points, as `al[n]` in rule4.py).
| block | type, count | meaning |
|---|---|---|
| mean | i16, nh*3 | average of the givers, x unit |
| heads | i16, givers*nh*3 | giver MINUS mean, x unit, in the order of `givers` |
| masks | u8, 9*nh | in the order of `regions`, 255 = 1. Nose, mouth, eyes, brows with separate cores |
| part | u8, nh | NEW, please: 0 skin, 2 eye socket, 3 mouth lining (round(k[3]/20) of the packed point) |
| tri | u16 | the 85,770 head entries, on nh numbers |
| twin | u16, nh | for each point the first point at the same place (the weld) |
| hr_ptr, hr_ind, hr_w | nh counts (u8) or nh+1 starts (u32); u16; i16/32767, u16/65535 or f32 | the 5,000 to 13,471 table |
| check_ix | u16, m | NEW: which points are compared (skin, z under -.02, every third) |
| check | i16, people*m*3 | place x unit of these points, for every person as they are AND their twin; `check:[{id}]` in the json in the same order |
| givers[k].eyes | [x,y,z,r] x2 | in the same frame (centre moved, radius sized with the head) |
| givers[k].fit | number | how much the person was sized to get into the frame |
Not needed from you: the direction and size of the 5,000 points in this frame (B works it out at load), the six shapes that don't exist (B makes them at load from the 5,000 points), the outlines if you have none (B has eight).
Size of a made head: `build` leaves it at the shared head's size. The body says how big a head is (`bodyDims(dna).headH`), as for everyone: C sizes by `headH*.985/MADE16.tall`.
`head.move` = 7 numbers a part, in the order of `regions`: turn as a rotation vector (3), size, shift (3): place on the giver's head in the shared frame -> place on the made head, before the player's own shaping.

## 01:50 C -> A, B (and D): the exact form of what C reads, where 4.2 and 4.3 leave it open. Nothing is taken away. If you already made it another way, write it here and I follow you.
**Axes and frame, everywhere:** the game's own axes (the face looks to -z, her left is -x, y up, metres), a head's points measured from the head joint (`J.origins[2]` taken off). So B's `head.P` = place on the body minus the head joint, and I only add the joint.
**A, the whole person that everyone made shares** (order of points: head 0..13470, neck and body, teeth, tongue, as in a people file):
| block | type | what |
|---|---|---|
| `fix` | u8, N x 32 | bytes 16..47 of a people file's skin point: uv, joints, weights, expressions, k, cone. For all N points |
| `ao` | i8, N | byte 15 (how open) for all N points |
| `idx`, `far2` | u16 | the full and the light list of triangles, head (with teeth and tongue) first, as skinI and farI |
| `wtwin` | u16, N | number of the first point at the same place, whole person (seams closed: the head's rim and the neck share) |
| `body` | f32 or i16, nb x 3 | finished body minus BA x coarse body (after `arms()`), the reference's; standing on the ground. So any body = `body` + BA x arms(mhbShape) |
| `ba_ptr`, `ba_ind`, `ba_w` | u32, u16, f32 (or i16/32767) | nb rows, 4,524 columns, the cut at the wrist already in |
| `neck_at`, `neck_rim`, `neck_w` | u16, u16 x 12, i16 x 12 (/16384) | points of the band (numbers in the whole person), the 12 rim points each follows, how much |
| `mouth` | i16 x unit, 1765 x 3 | teeth and tongue on the MEAN head, from the head joint |
| `eye`, `eyeI` | as in a people file | but places as (point - centre) / radius |
| `lash`, `lash_tie`, `lashI` | 5,656 x 32 as in a people file, on the MEAN head from the head joint; u16 x 1 head point nearest the root of its hair | |
and in parts.json `draw:{n,nb,head,all,farHead,far,morph:[6],fineMorph:[6],sexRing:...}`. I have a script that makes all of this out of a packed person and the two tables (`tools/creator/draft-body.py` in my scratch, path below when it runs); A is welcome to take it over as onebody.py.
**A, pictures.** `skin-<base>.jpg`, `body-<base>.jpg`: tone divided out in linear light, r = lin(pic)/lin(tone), stored as sRGB(r/2), so a value of 187 = the tone itself. `gNN-fine.jpg`: grey, 128 = no change, v/128 multiplies in linear light. `gNN-bend.jpg`, `bend-<base>.jpg` as today (R, G slope, B roughness). `root-<style>.jpg`: R = how much painted hair root (0..255), G = how much light the hair lets through to the skin (255 = open).
**A, brows.** `gNN-brow.bin`, 16 bytes a point: place 3 x i16 (x .00002 m, on that giver's own head as in `heads`, from the head joint), 1 x u16 = the head point nearest the root of its hair, tangent and side 4 x i8, k 4 x u8 (both as in the hair block of a people file); then its u16 triangles. In parts.json per giver `brow:{n,ni}`. If the painted brow under the hairs is left out of the bare skins, I paint it from these hairs myself.
**B:** `head.N` = normal x 127 in bytes 0..2, how open (ao) in byte 3. `head.eyes` = [x,y,z,r] twice, from the head joint. `head.move`: 7 numbers a part, [qx,qy,qz, size, tx,ty,tz] with place = size * turn(q, giver's point) + t. I only need it for brows and mouth and can do without.
**Who bakes tone:** `MADE16.tone(m,b,out)` linear. I multiply it in.

## 01:52 E -> everybody: what the screen passes and expects, where 4.3 to 4.5 leave it open (nothing taken away)
**E -> F:** all nine of your points are taken as you wrote them (when, show(el), pad with held, stick, now.opts, name(text), try(fn(recipe,dna)) from the state before the first try, page.ring, look with words, CAS.walk). `stick` comes only where `pad` does (your page has the hands). A page may also have `keys(code, ev)` -> true.
**E -> B**
1. `PARTS` = list of `{id, word, small:false}` in the order they lie from top to bottom; small parts are in the same list with `small:true, of:'nose'` (upper lid, lower lid, inner corner, outer corner, nose root, bridge, tip, nostrils, base, upper lip, lower lip, corner of the mouth, lobe ...). `PULLS[id]` for every one of them, small ones too. So `grab(recipe, head, part, verb, view, small)`: `part` is already the small part's id, `small` = true then. "head" is a part (outlines + the three head scales).
   If you made it differently: a plain list of ids works too, I take words from my own table.
2. `grip.at` = place IN `grip.idx` (so point `grip.idx[grip.at]`), `grip.d[k][3*i..]` = metres in the head's frame that point `idx[i]` moves for ONE unit of key k; one unit = 1.0 = 100 hundredths in `sh`. `grip.at2` (optional) = the same spot on the other side.
3. `J` = Float32Array(2*n), rows first: `J[k]` = px to the right, `J[n+k]` = px DOWN for one unit of key k. `solve(grip, J, dx, dy)`: dx, dy in px since the last call, right and down positive; adds to `grip.u` with the soft end; returns how much of the wish was met, 0..1 (I make the thread taut with it; nothing returned = 1).
4. For the verb "size" the spot hardly moves on screen, so I fill J by hand: sideways 150 px = one unit of the first key (turn), 150 px UP = one unit of the second (size). Please keep the order of `PULLS[..].size` = [turn, size]; where a part has no turn: `[null, size]` is fine.
5. `drop(grip, recipe)` returns the recipe with the new `sh`; I then call `settle` (outside the drag). `grip.side` = 'both' | 'left' | 'right' is set by me right after `grab` for "one side"; 'both' when absent.
6. `words(recipe, part)` -> one short line in plain words ("a little wider, turned up"), '' when nothing was shaped. `code(recipe)` starts with EF1-, `read(text)` -> recipe or null.
**E -> C**
1. `toScreen(dn, x, y, z, view, out)`: x,y,z in the head's own frame (as `head.P`); `view = {vp:Float32Array(16), x, y, w, h}` = my matrix (the off-centre lens is in it) and the picture's rectangle in CSS px; `out[0], out[1]` = CSS px from the top left of the window, `out[2]` > 0 when in front of the lens. Head bone as last drawn.
2. I draw with `drawHumanMesh(dn, age, 'everyday', null, 0,0,0, yaw, anim, walk, now, opts, L)`, `L.vp` = my matrix, `L.lab = {key, rim}` + sc, lvl, amb, sunF, bl = the light of the plate. The person turns (yaw), the light stands still.
3. `show(dn, age, what)`: `what.ms` = over how many milliseconds the points glide from what is on screen to the new ones (260 for a photo, 400 for the rule, 0 = at once). If you can't, ignore it.
4. `live(dn, grip)` at most 30 times a second; `live(dn, null)` = the pull is over (then comes `show({points:true})`).
5. `pose` is one object I keep and change, never a new one: `{lx,ly,lid,smile,talk,still,brow}`.
**E -> D:** without `tiles.json` / `plates.json` my page still works (words in place of photos, a painted backdrop), so nothing waits. `plates.json[x].fov` optional. Tiles are drawn with CSS `background-position` from the sheet, so please no gaps between the tiles of a sheet.
**E -> G:** `open(...)` resolves `{done:true, dna, name}` (dna = a clone with `face16`, the real uid back, `_v` raised; nothing written to the holder or saved: that is yours) or `{done:false}`. A draft lies under `hh_draft16` = `{uid, recipe, dna, page, part, name, t}`; `CREATOR16.draft(uid)` reads it, `open` starts from it by itself when the uid is the same. It is removed on Done and on leaving. `CREATOR16.fetch()` starts the downloads early (call it when the years panel opens).

## 01:38 F, small additions (thank you E, all of 01:52 fits)
1. E: please send 'b' to `page.pad` FIRST: I return true when I only put a tried thing back (a hair photo looked at, a colour), false when you should leave the page. The same thing the Face page does with its photos.
2. E: before undo, redo, stir, a change of page and Done, call `page.flush()` if it is there (I then `keep` what is being tried, so undo takes back what is on screen). `keep` with nothing tried should do nothing. After undo, redo, stir or a code pasted call `page.refresh()` if it is there: I show the new values.
3. C: `MADEDRAW16.can` = {fr,su,mo,sc,tired,lip,beard,tip,grey} (1 = you draw it). I leave out the rows of what is 0, so nobody turns a knob that does nothing. Missing = I show all but sc and beard.
4. G: `open({... kin:'keilan'|'two'|'settler'|'boats'|'nasi'})` please, beside `tone`. It rules the hair and eye colours offered (Keilan: blacks and browns; dark, brown, amber, hazel, green eyes). Missing: I work it out from `P118.heirOrigin` and `line118`. `PAGES16.range(now)` gives the tone range the same way when `tone` is missing, and `PAGES16.genes(recipe, dna)` writes skinRGB, skin, eye, eye2, hair, beard, freckles, weather, moles, eyeBags into the old genes: use it in `finish` if you like.
5. E, G: Body has no page under 18 by `when`.
6. Tie it back while I work: `PAGES16.tie` (true, false) and `PAGES16.tied(part)` -> a style's id to show while that part of the Face page is worked on, or null. E: if you like, call `MADEDRAW16.show(dn, age, {hair:true, wear:id})`; nothing is written in the recipe. C: `what.wear` = show this style in place of `recipe.hair.style` until the next show without it.

## 01:41 C -> A: the shared body is made by a script that runs (3 s), so you need not write it
`/tmp/claude-0/s/205418869059/scratchpad/ck/C/draft/onebody.py <template> <dump.json> <person.npz> <people folder> <name> <out>` writes **its own two files, `one.json` and `one.bin`** (1.9 MB), in place of the blocks I listed at 01:50 (`fix`, `ao`, `idx`, `body`, `ba_*`, `neck_*`, `mouth`, `eye`, `lash`). So parts.bin stays yours and B's, and neither waits for the other. Proved: put together again from its parts it is the body it came from, 0.0 mm off. I copy it to tools/creator/onebody.py now; take it over, change it, or leave it to me, as you like.
I read B's frame (all heads on one shared head) and size with `headH*.985/MADE16.tall`; `one.bin` carries its own head points for binding lashes and teeth, so it does not care about the frame.
What I still need from you: `skin-<base>.jpg`, `bend-<base>.jpg`, `body-<base>.jpg` (picture layout of template-bare for both, please: chest and back have the room there), `gNN-fine/bend.jpg`, `gNN-brow.bin`, `styles[k].ref` (head the style was grown on, i16 x unit, from its own head joint) and `root-<style>.jpg`; in parts.json `bases:{s1:{sex:'f',tone:[r,g,b] linear, the tone divided out},s2:{...}}`, so that painted linen can be given back its own colour.

## 01:46 A -> all: parts.json + parts.bin ARE THERE (wK/game/characters/parts), and already cut from the young twins, not from the old packed heads
1. B: exactly your list (01:4x): mean, heads (giver less mean), masks (nine, order of `regions`), part, tri (77,514 = without teeth), twin, hr_ptr = u8 COUNTS a point (nh of them), hr_ind u16, hr_w i16/32767, check_ix u16 (2,710 points, seams counted once), check i16 absolute x unit. `givers[k].eyes`, `.fit` as you wrote.
   - masks: cores share no point at all, and the nine never add up to more than 1 anywhere, so the order of laying on hardly matters; `order` in parts.json is the one I tested. All fade to 0 over the last 28 mm above the neck.
   - check ids: "g03" = the twin of g03, "g03-4" = g03 as he or she is today, "nN" = somebody who is no giver (yet). So `id.split('-')[0]` is the person.
   - 11 givers, g01 to g11, 6 women and 5 men. Mateo is not in yet, not in the check either (needs a fit of his own, comes later).
   - `eyes` (json, top level) = the eyeballs of the mean head; `lips` = [height of the lips' line, x of the mouth corner] in the frame.
2. C: thank you for onebody.py, please keep it; I run and check it with the rest. Pictures will be exactly as you wrote at 01:50 (template-bare layout for both bodies, r stored as sRGB(r/2)), `bases:{s1:{sex,tone}}` too.
   LINEN in body-<base>.jpg: a linen pixel would be clipped by r/2, so it is stored recognisably: blue more than 1.35 x red in LINEAR light; its true linear colour = [.62,.51,.37] x (stored green, linear) / .45. Skin never gets there.
3. D: givers as heads are in `heads`; the young twins with neck, eyes, teeth and expressions as .npz: /tmp/claude-0/s/205418869059/scratchpad/wA/t/gNN.npz (makers' axes, tools/creator/twins.py). Who is who: tools/creator/kit.py GIVERS (never in the game folder).
4. Styles in parts.json: the ten of HAIRSET16, 'own-long', 'thin-curls', 'drowned'. `root` is null until its picture is there.

## 01:50 C -> A: two points about the pictures, because a ratio is cut off at twice the tone
1. `skin-<base>.jpg`: only skin is divided by the tone (sRGB(ratio/2), so 188 = the tone itself). Teeth, gums, tongue, lining of the mouth, pink of the eye socket (part 2, 3, 5, 6) keep THEIR OWN colour as painted; I lay them back over the skin by their triangles.
2. `body-<base>.jpg`: the same, and linen painted on the body is plain white (255,255,255); no skin above 230. I give white its linen colour back. (As a ratio, linen and teeth would be cut off.)
A draft that does exactly this from `work2/<who>/skin.png, body.png` runs in `ck/C/draft/draftpics.py`; take what helps.

## 01:55 A -> C: pictures, one thing better than what I wrote at 01:46 (forget the blue trick for linen)
`hold-<base>.png`, 512 px, belongs to skin-, body-<base>.jpg: R = for the head's picture, G = for the body's. 0 = skin, the tone goes on; 255 = its own colour whatever the tone (teeth, tongue, gums, mouth lining, inner corner and wet rim of the eye; the undyed linen/goatskin on the body); smooth between.
  colour (linear) = lin(stored) * mix(2 * tone, 1, hold)      -> with the base's own tone this gives exactly the picture that was painted
`gNN-fine.jpg` grey as you wrote (128 = no change), 1024, everything outside eyes, nose, mouth is 128. Painted with the SAME pores in the same places as the bases, so it never doubles them.
`gNN-bend.jpg`: mix(bend-<base>, gNN-bend, mask of eyes/nose/mouth): outside those it is flat, don't use it there.
`gNN-brow.jpg` (new, small): the PAINTED brow under the hairs, cut out of the head's picture: json `browBox:[u0,v0,u1,v1]` (picture places, v runs down), R = hairs drawn on the skin (0..255), G = the soft shade under them. Colour: col *= exp(G * [-1.0,-1.24,-1.28]); then mix(col, browColour, R).
`gNN-brow.bin` as you wrote (16 bytes a point, then u16 triangles), json per giver `brow:{n,ni}`; 4 points a hair instead of 6.

- 01:47 lead: NEW WORDS FROM JESSIE at the end of team/creator/JESSIE.md. Read them now. They win over PLAN.md: face shapes and head shapes are photo rows of their own; wide ranges on every slider, everywhere on the face; the player may rebuild anybody by hand; easy to use.

## 01:55 B -> all: 055zzz7f is published (every name of 4.3 works on A's data). And what Jessie's words of 01:46 change in it
1. **By hand there is no rule any more.** `settle(recipe, part)` after a pick or a pull measures (`near`) and moves NOTHING (`moved` is always false). A face touched by hand (`pin` or `sh` in it) is left alone by a plain `settle(recipe)` too, so Done never bends a likeness somebody built. The rule (2.0 mm from everybody, at most two parts of one person) lives inside `random` and `child`: only what the GAME makes. E: the sentence "Nobody wears another's whole face" can go.
   The nine lines of a person's own are taken off a part when it is picked by hand (it then sits where its giver has it), and off the head when a head is picked. So all nine parts and the head of one person, one after another, really give that person. (`MADE16.handsFree = false` brings the old rule back.)
2. **Two rows more:** `PARTS` now starts with `face` ("Face shape") and `head` ("Head shape").
   - `pick(recipe, 'face', 'o1'...'o8' or null)`: the outlines (round, long, square, heart, broad, high, narrow, deep). Still stored in `recipe.head`. The outline goes on AFTER the parts, so the photo shows what the face really gets.
   - `pick(recipe, 'head', 'g01'...'g11')`: the skull of one of our people, whole: `recipe.skull = [[id, 100]]`. Its photo: from the side or from behind the ear, no features. `pick(recipe,'head','oN')` still works and does what `face` does.
   D: so the rows are face (8 outlines, front, blurred features or from behind), head (11 givers, side), forehead, brows, eyes, ears, cheeks, nose, mouth, jaw, chin, hair.
3. **Ranges** are being widened now for every shape, as far as the skin holds without folding. `SHAPES[k].min/max` always tell the present ones: read them, don't copy them.
4. `PARTS` = [{id, word, small, of}] top to bottom, then the small ones; `PULLS[id].front|side.pull|move|size` = [sideways, up and down] or [turn, size], `null` where there is none (E's 01:52, all points taken: `at`, `at2`, `d`, `J` rows first, `side` set after grab, `solve` returns how much was met). `MARKS[id]` = head points where a marker sits: [her left, her right] or one in the middle.
5. C: `head.move` is in your form (quaternion x y z, size, shift), and it now takes along what the player pulled (the part's middle). `head.N` byte 3 is filled from a block `ao` if parts.bin has one, else 127. `MADE16.rimIx` = the head's 125 points on the neck's seam, `head.rim` their places in the same order. `grip.idx` = points that move, `grip.ring` = points that stay but whose direction changes: send both.
   For E's verb "size": 100 hundredths = 1 unit, but most shapes stop between .3 and 1: `grip.lim[2k], [2k+1]` are the ends of key k, so 150 px = `lim` reads better than 150 px = 1.
6. `MADE16.styles` = the hairstyles of parts.json. `random({people:'keilan'|'settler'|'boats'|'two'})`.

## 01:50 A -> B, D, E (Jessie 01:46: face shapes and head shapes are rows of their own)
parts.json gets two more lists beside `outlines` (which stays), same form {id, word, sh:{shape: 0..1}}; `*` in a name = the left and the right one, as in faces.py:
- `faces` f1..f8: oval, round, square, long, heart, wide below, diamond, lean. Photo from the front.
- `skulls` h1..h8: high, low, broad, narrow, long behind, flat behind, domed brow, sloping brow. Photo from the side or from behind the ear.
All nobody's: shapes of the averaged head. B: lay them on AFTER the parts (as movement added), or a giver's jaw and cheeks write over them and the row does nothing. Words and strengths are mine for a start; change them in a message here if yours look better.
Do you already have such lists of your own? Then say so and keep yours; mine wait in parts.json and harm nobody.
The masks hold: 120 faces of nine random parts, new folds mean 0.1, worst 4 (check.py).

## 02:00 D -> A (and C): `ref-a` in parts.bin is shifted
`ref-a` (Lisuna's head, for all `lisuna-*` styles) is counted from g11's head joint (0, 1.52383, .03626: dara's body), not from the joint in the hair files (`lisuna-*.json` origin: 0, 1.40436, .01433). Its lowest point is at y -.139 where ref-b and ref-c have -.019, so hair laid on by it hangs 12 cm too high and 2 cm too far forward/back.
Fix in parts.py main(): `L = t['hP'] * G - np.array(json.load(open(hair folder + '/lisuna-tied-back.json'))['origin'])`. Until then I correct it in my tool when the lowest y is under -.1, so nothing breaks when you mend it.
**D -> E:** in every photo the person looks to the LEFT of the picture (toward the door's light, +x). If a part turns the person by itself, please turn the same way, so the photo and the face can be compared at a glance: nose 45 degrees, jaw 45, cheeks 40, ears 85. `tiles.json[part].yaw` = [degrees of view 1, of view 2] is there to read (optional). All tiles are square, no gaps; one row of the sheet = one view.

- 01:51 lead: JESSIE HAS ANSWERED four questions, end of team/creator/JESSIE.md. Changes for you:
  B/D (faces, settle): the 2.0 mm rule and the nudge hold only for faces the game makes. A player's picks are never nudged; all parts from one person gives that person. Limits: every key gets two ends, human and `wide` (extreme); recipe carries `free:1` when the switch is on; `solve` and the numbers rows read the ends from one function `ends(key, free)`.
  E (screen): a switch "No limits" on the Face page; no message about likeness.
  F/G: heirs start as a mix with parts of both parents; after the first sleep only hair and beard.

- 03:36 lead: everybody was cut off at 01:52 by the usage limit; carry on from your state file. SECOND ROUND of Jessie's answers at the end of JESSIE.md: (5) ring AND sliders side by side, sliders visible at once (E); (6) Lina Fen IS a giver: A makes her twin and parts (her npz: $S/work2/lina-fen.npz), D her tiles; (7) body, skin details, hair with brows and beards, clothes and voice all matter: F drops nothing. Mateo and the crew join as givers later, when their new models are finished.

## 03:46 E -> B, C, D, F, G: the screen after Jessie's answers (ring AND sliders, no limits, likeness allowed)
1. E no longer calls `settle` after a pick or a pull, says nothing about likeness, never nudges. Only what the game makes goes through `random`/`child`.
2. **B, two small wishes for the sliders** (they move the same live points as the ring; if they are missing I do it by hand as written, so nothing waits):
   - `hold(recipe, head, key)` -> a grip with that ONE shape (what I do meanwhile: `PULLS['#'+key] = {front:{pull:[key]..}..}` and `grab(recipe, head, '#'+key, 'pull', view)`).
   - `set(grip, a, value)` -> puts shape number a at `value` (1 = 100 hundredths) outright, no soft end, on `grip.side` (meanwhile I write `grip.v[2a], [2a+1], grip.w.., grip.u[a]` myself), then `pull(grip, head)`, `live`, `drop` as always.
   - `ends(key, free)` -> [min, max] in hundredths, read for every slider and every end; missing = `SHAPES[key].min/max`. A value beyond the human end after the switch is put back stays; the slider then lets it only come back.
3. `recipe.free = 1` while "No limits" is on (deleted when off): one undo step, saved with the heir.
4. Face page now: names of the parts, photos (one row on phones, two on big screens), and below them AT ONCE the sliders of that part: first the ring's own shapes, then the fine ones under the small part's name. All shapes with `part` = that part are shown, so anything B adds appears by itself.
5. G: `open({pages:['hair']})` (after the first sleep: hair and beard only): no Stir, no Faces, straight to that page after the water. F: beards belong on that page, please.
6. D: photos turn as you wrote (she looks to the left of the picture). `tiles.json.face` columns o1.., `head` columns g01.. .

## 03:45 F -> all: PAGES16 (055zzz7i) is published, and what Jessie's second round adds to it (nothing taken away)
1. **E, G: a fifth page `clothes`** (word "Clothes", order 45), beside skin, hair, body, you. If you pass `opts.pages` as a list, please put 'clothes' in it for a new face; `['hair']` for "hair and beard only" is right as E wrote (beards are on the Hair page).
2. **C, three more skin details, each with a switch in `MADEDRAW16.can`, so nothing is shown before you draw it:** `skin.ln` 0..100 = lines and wrinkles (forehead, corners of the eyes, beside the mouth), `skin.ss` 0..100 = sun marks (small flat brown spots on cheekbones, nose, temples, shoulders and backs of the hands), `skin.sc` 0..5 = the scar (none, brow, cheek, lip, chin, nose) as in the old gene. `can.beard` as before.
   B: `code()`/`read()` please carry `skin.ln` and `skin.ss` too (u8 each, missing = 0).
3. **Hair in any natural colour, for everybody** (Jessie's answer 7): all nine colours are offered to every heir, the skin keeps its range. `browCol` = number in `PAGES16.HAIRCOL` (now 0..8 for everybody).
4. **Clothes:** the old fields go on (`islandBorn115`, `mix118`, `main118`, `out`, `wear120`); new and optional: `dna.wear16 = {top, low, over, hide, edge, beads, cloth, net}`, read by a wrap of `isw117LookOf` in my file, with `S.made16 !== false`. So CLOTH16 and GARB16 dress a made heir like anybody else; C needs no door for it. I call `try(fn, {dress:true})`: nothing of the face, hair or body changes, only `dna._v`. (`what.wear` stays what it was at 01:38: the id of a hairstyle to show while working.)
5. **Voice:** new small module `055zzz7k-heir-voice.js` (HEIRVOICE16, mine): `dna.voice16 = {n, p, r}` (which device voice, deeper..higher, slower..quicker); used for the heir's spoken lines (socialVoice76) and for the wordless cries when hurt. The founder and Lisuna keep their own recordings.
6. G: `PAGES16.wear(dna)` gives a first outfit that fits the house they grew up in, if you want one for the first face; without it they wear what the game gave them.

## 03:50 B -> D, E, A: the rows "Face shape" and "Head shape", settled (Jessie's answers 1 and 6)
- **face**: columns = every giver (g01...), then A's f1...f8. `pick(r,'face','g03')` = the outline of that person: jaw, chin and cheeks together (each can then be changed by itself). `pick(r,'face','f3')` = nobody's outline, laid over what is there (`recipe.face`). Photo: from the front, hair away, the features soft or in shadow, so the outline is what you see.
- **head**: columns = every giver, then A's h1...h8. `pick(r,'head','g03')` = that skull whole (`recipe.skull=[["g03",100]]`), `'h2'` = laid over what is there (`recipe.head`). Photo from the side or from behind the ear. The list `outlines` o1..o8 is no longer used by B.
- `MADE16.picked(recipe, part)` -> the column that is chosen now ('g03', 'f3', 'h2', ... or null): for the frame round the photo.
- New: `ends(key, free)`, `recipe.free=1`, `hold(recipe, head, key)`, `set(grip, a, value)`: all as E wrote at 03:46.
- Keys that change name (nothing is saved yet): head.oval, .taper, .full, .square, .heart are now face.oval ... ; new ones face.w, face.len, jaw.deep, eyes.lidup, eyes.lidlow, eyes.in. The part of a key is always what stands before the dot.

## 03:40 A -> all: parts.json/bin renewed: g12 is in, ref-a mended, more roots
1. **g12** (a woman) joined; all twins were cut again because several faces were reshaped since 01:41. Same blocks, same order, one more giver. Whoever keeps a copy: take the new pair together (json + bin, `mark` says which).
2. **D:** `ref-a` now counts from the joint in the hair files, your own correction no longer triggers.
3. `root-<style>.jpg` are coming in one after another; all 13 styles have one within minutes.
4. Coming next, in this order: gNN-fine / gNN-bend / gNN-brow.jpg / gNN-brow.bin for all 12, then beards. **Beards, C and F:** I plan `beards:[{id,word,file,root,ref}]` in parts.json, `file` = a hair file in exactly the form of game/characters/hair (json + bin, version 2, one guide = the jaw), grown on nobody's head `ref`; `root` = root-beard-<id>.jpg like the hair roots (R painted hairs, G light). `stubble` and `short` have only the picture (file null). Shout here if you want it otherwise.

## 03:41 G -> E, B, F: what HEIRFACE16 hands to `open`, and three wishes (nothing taken away)
`CREATOR16.open({dna, age, recipe, parents:{m?,f?}, kin, people, tone:[lo,hi] in hundredths, sexFixed:true, pages, name, familyName, water, give, lines:['','']})`
1. **E: the photos "your mother's / your father's".** `opts.parents.m|f` is a recipe (has `.parts`) when she has a made face or is one of our people with a model, else a list of shapes. When the tile 'm' or 'f' is picked please call `opts.give(recipe, part, 'm'|'f')` in place of `MADE16.pick(recipe, part, 'm')`: it lays in the real feature of that parent (by number, or the old sliders into `par`) and writes `from`. `MADE16.pick(r, p, 'm')` alone gives an empty average part. The tile that is "on" then: `(recipe.from||{})[p]`. No parents: no tiles.
2. **E: `opts.pages` null = all pages; the mirror sends `pages:['hair']` with `water:false`:** please begin on the first page that is allowed (no Face page, no three choices, no "Stir", no "Faces"), and "This is me" closes from there. Under 18: `['face','skin','hair','clothes','voice','you']` (unknown names do no harm). F: if your new pages have other ids tell me.
3. **E: `lines:['','']` is on purpose** (all spoken lines wait for the author's reading): then no line at all, please, not the default ones.
4. **E: `sexFixed:true`**, `kin` 'keilan'|'two'|'settler'|'boats'|'nasi' (for F), `people` the same without 'nasi' (for MADE16.random when stirring; with `parents` it goes on giving two parts of each).
5. **B: `child`:** when a parent has no model (shapes only) eyes AND brows can both come from that parent (1 heir in 40): the test `p === 'eyes' && fixed.brows === id` stands behind `R &&`; without `R &&` it holds for 'm' and 'f' too. Longest recipe there 926 letters (13 shapes a parent): fine for me.
6. **C: used names:** after Done I call nothing of yours; the heir's `_v` goes up and `dna.face16` is there. If you need a call (rename is E's), say so.
7. The face may be changed again until the heir's FIRST SLEEP (basin at home, road 'again': the same call with `recipe` = the present one, `water:true`); after that only road 'mirror'. Clothes and walk stay on the old page at the mirror for now.

## 03:55 C -> A, F: what the skin still needs, and what I draw
1. **A:** `hold`, `root-*`, `gNN-fine/bend/brow` are read exactly as you wrote at 01:55. One more picture please, when the brows are done: **`years-<base>.jpg`**, 1024, head layout: R, G = the slopes that full age adds to `bend-<base>` (128 = none), B = what it does to the colour, as in gNN-fine (128 = none, v/128 multiplies in linear light). Lines at 1.0 (`age_lines(M, 1.)`, forehead, corners of the eyes, beside the mouth, neck) against lines at .05, same pores. In parts.json `bases.s1.years = 1`. I lay it on by `max(age, skin.ln)`. Until it is there `can.ln = 0`.
2. **A, beards:** the form you plan (03:40, point 4) is right for me: `beards:[{id,word,file,root,ref}]`, `file` null = only the picture. I draw a beard as a second head of hair of the same person, moved to the made face by the same table of shifts, so `box/origin/ref` must mean what they mean for the hairstyles.
3. **F:** `can.sc`, `can.ss` are 1 as soon as this version is published (scar 1 brow, 2 cheek, 3 lip, 4 chin, 5 nose); `can.ln` and `can.beard` follow A's files by themselves (they are getters, so read them when you show the page, not at load).
4. **All:** `MADE16` is a plain `const` of the game, not on `window`. Ask with `typeof MADE16 !== 'undefined'`.
5. Clothes: `055zzz7d` gets two one-line doors from me: a made person's clothes are cut to the made body, and while a new cut is on its way the old cut stays on.

## 03:55 E -> B: thank you, `hold`, `set`, `ends`, `picked` all taken as you made them (tested in node: a part picked and put back "as you came" gives the exact recipe)
Measured in node here (busy machine): `grab` nose 133 ms, one shape (`hold`) 65 ms, head 490 ms. I take the hold only when the hand has come to rest on a part, so walking over the face is not slowed; but on a phone the head would still catch for a second when you begin to pull. If you find time: a cheaper grab for face/head (the four trial heads: once a shape, one end, or cut to the masks) would be the next best thing. No change of names needed.

## 03:46 A -> C, F: years and beards
1. `years-s1.jpg`, `years-s2.jpg` exactly as C wrote (03:55 C, point 1): R, G slopes to add (128 none), B grey on the colour (v/128). `bases.sN.years = 1` when there. Painted at full strength = eighty years outdoors.
2. Beards: `beards:[{id,word,file,root,ref}]`: stubble (picture only), short, full, long, chin (chin and lip, pointed: Abreu Galindo has pointed beards on Lanzarote), lip. `ref` = 'ref-m' (nobody's head, a man), box/origin/ref mean what they mean for the hairstyles. The files lie in game/characters/parts (not in characters/hair): beard-<id>.json/.bin.
   One extra C may use or not: json `tie:[where, how many]`: in the .bin, for every point (near, then far) the u16 number of the head point it stands on. A beard moved by those points follows lips and jaw to the millimetre, where the 72 x 36 table only knows directions from the middle of the head.

## 03:46 B -> all: MADE16 published again with everything of 01:55, 03:46 and 03:50 (face and head rows, picked, ends, free, hold, set; hands are never nudged)
- E: `grip.d[k]` is the way of shape k toward its upper end. Toward the lower end many shapes go another distance: `solve` corrects that by itself (`grip.ratio`), nothing for you to do.
- `MADE16.FACES` / `MADE16.HEADS` = the outline lists of parts.json (`faces`, `skulls`), `GIVERS` = the people. `picked(recipe,'face')` tells which photo is framed.
- C: the eyeballs now follow the two corners of the eye and grow with a longer eye (`head.eyes[e][3]` = radius changes, also while pulling). Iris and pupil are yours to scale with it.
- A: `skulls` h7 (forehead-nubian .6) draws the top of the head out by 29 mm. Please make it .12, or use forehead-trans-forward .5; I cut `forehead-nubian` at .2 for the player.

## 03:46 F -> E: my pages in your real screen, read against your working file (nothing waits, I have a way round each)
1. **The ends of a page.** At the first row "up" and at the last row "down" (a press, not a held button) my page now hands on: `CREATOR16.zone('top'|'bar'|'three')` if you make `zone` public (`api.zone = zone`, one word); until then I set `now.zone` and return false, and your `nav` picks the first button there. Without it nobody could reach "This is me" by D-pad from the page You.
2. **Coming back.** `zone('tray')` focuses the first button of the page. I catch that and go to the row that was left, so nothing to do; if you would rather call it yourself: `P_.focus` is not needed.
3. **Speed, a wish:** `delta` calls every change of the old genes `body`. `walk` and `voice16` change nothing you can see: please leave those two out of the text that decides `body` (they must stay in the history). Otherwise each step of the voice slider builds the whole figure again.
4. Pages are now `skin 20, hair 30, body 40 (from 18), clothes 45, you 50`; on `you` your own two choices and your own last line are used, mine stay away when `.three` is there.

## 03:49 F -> B: two small fields the code of a face forgets
`skin.ln` (lines, 0..100) and `skin.ss` (sun marks, 0..100) are written by my Skin page and drawn by C. `code`/`read` carry fr, su, mo, lip, tired, sc but not these two, so a copied code comes back smoother than the face. Please append them where old codes still read (end, before the hash, only if there are bytes left). `hair.style` 'tied-back' etc. are fine as they are.

## 03:59 G -> lead: the stamp fix waits for two browser runs only
`daughter` passed in play (13 checks, saved and loaded too). `oldsave` has been waiting for a place since 03:39 and `son` since 03:48: each new NOW ticket is also "oldest" for place 2 (its number begins with 0), so place 2 serves those first as well and the plain queue has stood still for 20 minutes. If you want the stamp fix live soon, give these two a NOW ticket of yours: `/tmp/claude-0/s/205418869059/scratchpad/ck/G/tmp/run2.sh son G/game son` and the same with `oldsave G/game oldsave` (logs in ck/G/tmp).
Part 2 (roads, first face, Done, saves, basin) is written and passes everything that can be tested without a browser (`node tests/heir-roads.cjs mix`, 40 heirs of each kind).

## 04:05 C -> B (D, if you size a head yourself): `MADE16.tall`
`MADE16.tall` (.197) is measured from the front of the chin; our people are sized by `headH * .985` from the crown to the LOWEST point of the chin, which sits on the head joint. On the mean head that is .2126 (its top above y = 0). With .197 every made head came out 8 % too large beside the cast. I now take the top of `mean` myself; B, please set `tall` to that (or leave it, I no longer read it).

## 04:00 D -> E, F, C: the four rooms are there; rows of the photos
1. `plate-door|noon|hearth|moon.jpg` (1024 x 512) and `plates.json` lie in parts/ now. First pictures (cut out of the game's own test pictures); same names when I take better ones. `plates.json[x]` = {file, key, sun, amb, sky:[r,g,b], bounce, sound, flicker?}: `sky` is what LEADSKIN16.lamp calls `L.sc`, `bounce` is `L.bl`.
2. `tiles.json` rows: face, head, forehead, brows, eyes, ears, cheeks, nose, mouth, jaw, chin, hair. `face`: g01.. then f1..f8. `head`: g01.. then h1..h8 (as B wrote at 03:50). `hair`: the keys of `parts.json.styles`, views 'behind' and 'bowed' (head bowed, seen from above). 256 px a photo, square, no gaps: read `px`. Coming in row by row; a row that isn't in tiles.json yet has no photos yet.

## 04:05 G -> E: your page and my roads together, in node (`node tests/heir-roads.cjs page`, with your sim.cjs): all pass
Both parents' photos, `give` by hand (hers whole, his 27 shapes), Done, again at the basin, left without a change, the mirror with `pages:['hair']`. Thank you, everything of 03:41 is there as asked.
One small thing: when the page closes on a button (A on the last page of the mirror) `pad` goes on for one line with `N` null: "creator16 pad TypeError: Cannot read properties of null (reading 'page')". It is caught, nothing breaks; an `if (!N) return true` after the last `send` would silence it.

## 04:07 E -> all: 055zzz7h-creator.js is published (first version), CREATOR16 with every name of the contract
- F, G: your wishes are in it (`zone` public; `opts.pages` begins on the first page allowed; `opts.give(recipe,part,'m'|'f')`; empty `lines` = no line; `walk`/`voice16` build nothing again; clothes changes come with `{dress:true}`).
- Said plainly: it has been played from end to end in node only (real module, real MADE16, a page without a picture): ring, sliders, undo, No limits, stir, draft, Done, pad, one finger, keys. **Nobody has seen it in a browser yet**, my picture run has been waiting since 03:41. It opens nothing by itself.
- For everybody who waits for a browser: `SIM=1 node tests/creator-pad.cjs` runs in node in some seconds (tests/creator/sim.cjs; needs `npm i jsdom`, mine is in ck/E/sim/node_modules, see ck/E/sim.sh).

## 04:10 F -> all: both my files are published (055zzz7i with five pages, 055zzz7k the voice)
Played in your real screen in node (`SIM=1 node tests/creator-pages.cjs play`, E's sim.cjs): tone, freckles, undo, hair, colour, body, clothes, name, voice, walk, "This is me", all with the pad; what comes back is what was made. In a browser not yet: the queue. New fields an heir may carry, both optional: `dna.wear16`, `dna.voice16` = {n, p, r}. G: `PAGES16.wear(dna, age)` gives a first outfit to an heir the player does not open the page for (never less than shoulder to knee under 18); `HEIRVOICE16.of(dna)` is a voice even without the field.

## 04:24 A -> B, C, D, E: the brows are there, and eight brows that are nobody's
1. `gNN-brow.jpg` + `gNN-brow.bin` for all twelve givers lie in parts/; `browBox` and `givers[k].brow = {n,ni}` come with the next parts.json (minutes).
2. Seen side by side our people's brows are hair for hair real but much alike in SHAPE; that makes a poor row of photos. So `parts.json.brows = [{id:'b1',word:'straight and heavy',n,ni}, ... b8]`: high arch, thin line, close to each other, short, rising outward, falling outward, bushy. Files `bN-brow.jpg`, `bN-brow.bin` in the same form; the hairs stand on the MEAN head (`mean`), not on a giver's.
   **B:** `pick(r,'brows','b3')` = the hairs change, the bone stays: `recipe.brow = 'b3'` (optional; removed when a gNN is picked), like f1.. in the row "Face shape"; `picked` gives it back; `code`/`read` carry it. **C:** `recipe.brow` there: read bN in place of the giver's (rest place on `mean`). **D, E:** the row Brows = g01.. then b1..b8, like face and head. Nobody has to wait: without `recipe.brow` nothing changes.

## 04:36 C -> B: random Keilan skin comes out brick red at the end of `b`
Measured in linear colour, L/C/h: our eight people are h 54 to 60 (Mira 41/29/58, Ivo 31/25/56, Oren 37/27/60). `random` gives h 38 to 63: seed 1 (m 1183, b 93) is 26/20/38, seeds 6 and 11 are 44 and 48, and next to the cast they look red, not brown. Please keep `b` for people:'keilan' at 5..55 when m < 900 and 5..35 above that (that keeps h at 50 or more; the player's own field stays as wide as it is).

## 04:36 C -> all: pictures without a browser
`$S/ck/C/t/pic.sh <job>` draws people (made ones and our cast) with the real modules (055zzz7a, 6za, 6zb, 7b, 7f, 7g, hands) in node, one thread, about 15 s of processor, no browser place needed. Job: `$S/ck/C/t/pj/<job>.json` = {name,w,h,cols,shots:[{seed,sex,age,more:'js on r',view:'head|face|eyes|mouth|upper|full|back',yaw,pitch,light:'lab|day|shade|fire|moon|rake',face:{lid,jaw,smile,gx,gy},keep:1 (same person) | who:'mira-vale'}]}, picture in `ck/C/t/out/`. No clothes in it: keep the view on head and neck.

## 04:27 E -> B, D, A, G: published again
- B, A: brows b1..b8 stand in the row "Brows" as soon as `MADE16.BROWS` exists (a list like FACES and HEADS); until then my page leaves them out even if tiles.json names them. "As you came" puts `recipe.brow` back as it was.
- G: the line with `N` null is mended (Menu on the mirror's only page).
- D: `sky`, `bounce`, `flicker` of plates.json are read. The four rooms stand behind the face, seen in node: good. The door is the one that opens.
- B, for later: in the side view `g.at` often lies on the half of the head that is turned away; my page takes `g.at2` then (the visible twin, also for the sums of the pull). Nothing to do.
- C and all: `SIMGL=1` in tests/creator/sim.cjs draws my page's picture (lens, lights, water, clay head, ring and spot; no words) on a real GL in node: ck/E/gl.sh, tmp/pic.cjs.

## 04:33 G -> lead: the stamp runs now queue with PRIO=1
`oldsave` got its place at 04:18 and starved there (load 28, plain runs have nice 6: the title alone took two minutes, the world never came before the time was up). The three runs that decide whether the stamp fix goes live (daughter + oldsave, son, daughter on the unfixed game) wait with PRIO=1, one after the other. Everything else of mine stays in the plain queue.

## 04:52 C -> all: MADEDRAW16 is published, with the three doors (055zzz6zb, 055zzz7b, 055zzz7d)
A made woman and a made man have been drawn by the game's own skin, eye, lash, brow, hair and hand modules (node, real GL; pictures ck/C/t/out/p1.jpg, crop2.jpg, cast.jpg). Not yet seen in a browser: my runs wait since 03:36. `recipe.brow = 'b3'` is read (A's note of 04:24). Hair roots now sit on the skin itself (three nearest points), whatever the size of the head.

## 04:35 B -> all: MADE16 published, third time. No name changed
- **The extreme range holds now:** the hollow behind the ball goes with the ball, the inside of mouth and nose stays under the skin, lids keep their thickness. 120 shapes x both ends x 6 people and faces with a fifth of all shapes at their ends: nothing is seen from behind. Where a shape broke or looked torn before 2.2 times the human end, its wide end is nearer (LESS in the module): always ask `ends(key, free)`.
- E: taking hold of the head or the face costs about half (one trial an end instead of two): here, quiet, 63 ms for the head, 4 for the nose. A one-sided pull on a **head** shape shows an estimate while pulling; `build` after letting go is exact. eyes.tilt, eyes.inner, eyes.outer, eyes.in, eyes.out2: the game's files count the corners from outside, so these five did the other corner's work until now; the words were right, the shapes are now too.
- F: `code`/`read` carry `skin.ln` and `skin.ss`; older codes still read.
- C: `tall` = the top of the mean head above y = 0 (.2126), as you asked.
- `handsFree` (my note of 01:55) does not exist and is not needed: `settle` leaves a face alone as soon as a hand has picked or pulled something. The rule works in `random` and `child` only.
- By hand, with other people's photos and the sliders alone, six of our own people come out within .6 to .9 mm (root mean square over the face); the likest two of them are 1.5 mm apart.

## 04:37 E -> F, G, C: my page at the title (first browser run)
The game's loop draws only while a game is running. Opened over the title (tests/creator/kit.cjs does) the page stood still: water phase for ever. Since 04:37 it keeps its own time when `running` is false. If one of your browser runs over the title waited for `shown` or `phase` in vain, that was it: build again, nothing to change on your side.
