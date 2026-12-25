# Lina's curls (style thin-curls): done, ready to ship

READ FIRST
- The new hair needs the new renderer. A game built without the changed `source/main/055zzz6za-strand-hair.js` draws the new Lina file as garbage
  (it knows neither the picture `curls.jpg` nor cards of kind 3). `/tmp/claude-0/s/205418869059/scratchpad/gM` as built before is such a game: rebuild from sources with the change.
- `game/characters/hair/lina-fen.*` in the repository is NOT regrown by me. `tools/hair/styles/thin-curls.py` is the new one, so the next
  `person.sh lina-fen dressed hair` gives the new hair on whatever head she has by then. What I looked at is in `/tmp/claude-0/s/205418869059/scratchpad/team/lina-fen/curls-hair/`.
- Repack her body after the hair is grown: the shade under the curls (`lina-fen-shade.npy`, read by tools/people/pack.py) is baked into her skin.
  My lab pictures still have the shade of her old hair, so the skin right at the hairline is lighter there than it will be.
- The HAIR line in tools/people/cast/lina-fen.py needs no change. I did not touch it.

## Source and file changes
source/main (one file): `055zzz6za-strand-hair.js`. Whole change against the committed file as a patch: `/tmp/claude-0/s/205418869059/scratchpad/team/lina-fen/curls-055zzz6za.patch`
1. Pictures by name: `picture(name)` with a map `pics`; no name = strands.jpg as before. A hair file with `"pic"` waits for its own picture.
2. `program(curl)`: two programs from the same text. The second has `#define CURL16`; every other head keeps the first, with the same arithmetic as before.
3. CURL16, vertex: cards (byte 255 in aG.w) turn on the ringlet's middle line to face the eye; the picture slides along as the angle changes.
4. CURL16, pixel: direction of the hair from the lower half of the picture, roundness of the ringlet, iron grey deepest in, light where hairs lie across it,
   own colour correction so white stays white and dark grey does not go blue.
5. `draw()`: binds the head's own picture; `uCard` set for curl heads only.
tools/hair: `ringlets.py` new. `styles/thin-curls.py` new (replaces the bands of the old one; same options look, tall, long, loose, full, bald).
  `strips.py`: `half` per point, kind CARD, optional `cov`. `groom.py`: `write(..., pic=None, cov=None, tight=0.)`, `half` in braid_far.
  `lisuna_styles.py` (already had somebody's uncommitted changes): 'half' in the list of names, and `write(..., **pic)` passes the rest on. Without it thin-curls stops on Lisuna.
game/characters/hair: `curls.jpg`, `curls-512.jpg` new.
Not done, for the lead: row for thin-curls in docs/research/HAIR-LOOK.md (it still says thin-crop is being made for Lina), INDEX.md note, briefs, a test in tests/.

## Method
Each ringlet is grown hair by hair in 3D (40 to 90 hairs winding together), photographed once from the front into `curls.jpg`: tone and depth, hair number, coverage above;
direction of each hair below. Eight columns of 12 x 48 mm: close, wide, loose, four short ones, two wisps, a mat, single hairs.
On the head: mats of small curls on the skin (grey shows between ringlets, not skin), ringlets lying close, round ones over them, a few standing, short ones and wisps at the
hairline, sparse wisps at the crown, a haze of single hairs, single hooked hairs where the skin begins. Ringlets about 6 to 9 mm wide, mostly 2.5 to 4 cm long, shorter at the hairline.

## Numbers
near 58,122 points, 51,268 triangles (limit 65,536); far 11,400 points; file 1,982 KB (her file now in the repository, written by an earlier run: 1,583 KB)
curls.jpg 1024 x 1024 754 KB; curls-512.jpg 202 KB. Phones hold one more 512 picture while a curly head has been seen (it is not freed again).

## Checked
- Lab, day: front, both three quarters, both sides, back, whole body, four close ups. No errors from PEOPLE16, PEOPLEHAIR16, STRAND16.
- Lab, moonlight and low side light (light set by hand). The real lamp light of the world was only seen in my own offline preview, never in the game.
- Phone picture (512) in the lab: holds.
- Far drawing against near, same view: 2 to 5 % lighter. Compared as two stills; the change-over at 9 m was not watched.
- Turning, 12 steps of 0.02 rad, time stopped, every 16 px patch followed: what is left over after movement is 0.21 of the contrast (Asha's smooth braids 0.11).
  In the preview a pure half pixel shift gives 0.29 and a turn of 0.02 gives 0.23: the turning cards add nothing beyond fine detail on pixels. Not watched as moving video.
- Old styles, grown with old and new tools: toma-fen, asha-wren, willa-reed, oren-clay, lisuna-slick-braid, lisuna-close-curls are byte for byte the same.
  temple-plaits, loose-long, cropped, short-curls, wound-knot, thin-crop not compared.
- Other heads: thin-curls grows on Asha (dark, full 1.5, bald 0: near 60,834, far 17,445), Oren, Toma, Lisuna. Only Asha was looked at in the lab.
- NOT checked: a real phone, frame time, wet or dirty curls, hats, wind, Lina's new head shape after this evening's changes.

## Pictures (/tmp/claude-0/s/205418869059/scratchpad/team/lina-fen/curls-pictures/)
day-all-round.jpg; near-far-night-lamp.jpg (row 1 near, row 2 far drawing, row 3 moonlight and low side light); turning.jpg; phone-picture-and-asha-dark.jpg;
crown-preview.jpg (offline preview from above, not the game; eyes and clothes are missing there)
near-far, turning are from one step before the final hairline; the rest is final.

## Still weak
- From 10 cm a painted hair is about 0.1 mm wide, somewhat thicker than a real one: threads show.
- The nape ends in small points rather than thinning into down.
- The crown is thin only when seen from above; from the front she has more hair than many women of 81. `full=.85` or `bald=1.3` should thin it (not tried).
- The far drawing is 11,400 points, a little over the 10,000 asked for (17,445 with full=1.5).
