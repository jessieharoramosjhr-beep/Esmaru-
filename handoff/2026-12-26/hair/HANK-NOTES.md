# The handful, the lap, the lens of "My hair" and the grey: notes

26 December 2026. Tree: `$S/wL`. Nothing committed, staged or pushed.

## Done

1. **The handful of hair.** New module `source/main/055zzz7u-hank.js` (global `HANK16`). A rope worked by the clock (gravity, length, her skin, the ground, both fists), drawn as 760 thin ribbons
   (380 on phones) in 19 clumps with the hair light of her own head (`STRAND16.frag`). From her nape over the left shoulder on the skin, taut, into her left fist, out below the little finger, slack to the
   other person's fist, and the last of it hangs straight. Alone it hangs from her own fist. Both fists close on it (hand shape `hank`; the arms were fitted against her drawn bones).
   The blade goes in from one side; what it reached parts, draws back and fans; what is whole moves over and narrows; cut hairs fall. When it gives, the free part drops and what is on her head falls to its new length.
   Between the two people the slack opens into separate locks, each hanging by its own share (up to about 2.7 cm more in the middle): on a phone at dusk it read as a hose before that.
2. **In her lap and her hand.** Same hair, tied at one end, over her thighs and off them by its own weight; spread at the loose end; in her fist at the stones; beside the body; on the ground; on the branch.
   The lens of the lap page is nearer. With somebody beside her it stands a little further off, so that person keeps their head.
   On the ground the hair is drawn 5 cm nearer than it lies, because on a slope the rock drawn is higher than the height the game gives, and half of the lock was inside it.
3. **"My hair".** Its own lens in `055zzz7f` (`see`): head and shoulders, or as far as the style hangs; the side that shows most of it; clear air and light; her face never under the words or rows;
   right stick or a finger turns it; slow drift, off with Reduce motion. Upright phones: head and shoulders fill the upper half.
   Found on the way: the thong in the end of the pinned braid stood off it like wire. It now bends with the braid.
4. **The grey.** Two causes, both in the light, none in her colour. By night the last colour step of the picture takes a third of the colour out of dark things and adds blue. By day dark hair gave back too much of the sun, without colour.
   Mended in `055zzz6za` for all dark hair on a head, straight and curly. White and grey heads (`gh`, from the head's own grey, .15 to .5) and beards are left out.
5. **Docs.** `docs/HAIR-AND-LOSS.md`, `docs/HANDOFF-LIVE.md`, `source/main/INDEX.md`.

## Numbers

- Handful: 2.5 to 3 cm free without the loose hairs, 1.6 cm in a fist. It shows about 84 cm for a head of 61 cm: with the true length the other person's hand would be against her neck. In her lap at least 44 cm. Both are written down as licences.
- 62,582 corners, about 751 KB, and 366 KB of index. Two draws near (three with the cord), one far off. Freed about 1800 still frames after the last use. Nothing drawn or worked when no cut is on.
- The rope: 90 to 180 steps in one go took 4.9 ms (the cut) and 17 ms (the lap) on this loaded machine, the first time they ran. A frame takes one to three steps. No graphics chip was measured.
- Her hair at the crown, middle value, before and after (red to blue): noon (35,32,32) 1.09 to (41,33,28) 1.46; sunset (22,25,36) 0.61 to (20,18,21) 0.95; night (20,24,31) 0.65 to (19,18,21) 0.90.
  Asha: noon 1.14 to 1.62, night 0.69 to 1.13. Dara, night: 0.62 to 0.90.
  White heads (Ralena, Willa, Soren) run the same sums as before, by the way it is written. Taken again: noon, Ralena 1.237 and 1.235, Willa 1.241 and 1.238. By lamp two pictures of the same head differ by a few hundredths either way, with the order they are taken in, not with the light: the flame flickers.
- `grey.jpg`: 'before' and 'after' are the same build with the old and the new light, at the same spot.

## Tests

Final build (node --check clean). Logs in `tmpjs/reg/`, one line each in `tmpjs/q-log.txt`.

| Test | Result |
|---|---|
| `hair-length` who, days, sat, found, twice, grave | pass (`final-...`) |
| `hair-length` yes | failed once (`final-...-yes`): Kellan's line had not come after 12 s of real time, on a machine drawing less than one picture a second. Passed on the next run, 306 s (`last-...-yes`), with the wait at 40 s |
| `hair-length` no | pass (`last-...-no`) |
| `hair-length` unfound, strand, leaves, others | pass (`rest-...`); others passed twice (`again-...`) |
| `hair-set` | pass, 223 s |

Not run: `hair-length` saves; `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`.

Changed in `tests/hair-length.cjs`, none of the limits: the right-stick check draws pictures while it holds the stick (it measured a turn of 0 because nothing was drawn); the one-braid picture waits for the lens to settle; `near()` waits 40 s, not 12.

`hair-set` can fail by chance: "slick-braid moves as she runs", limit .40. Six times each: .16 to .37 with this work, .27 to .43 without it. It failed on an earlier build of this work at .51. Not loosened; written in `docs/HANDOFF-LIVE.md`.

Picture 40 (Mateo notices) came out black on the first run and right on the second, same build. The game does not keep its picture between frames, so a photograph can miss it. The one in `qa/hair-length/` is the good one.

## Not done, or still wrong

- At the stones the lock hangs almost straight and from three metres can be taken for a stick at a glance. It is waved and its end spreads, but that is all.
- On a steep slope she kneels beside a body with one knee in the air. That was so before, and is her pose, not the hair.
- `26-at-himal`: at the stones by night, from behind, the lock in her hand can hardly be seen.
- `53-mother-holds-it`: the frame cuts the crown of Ralena's head. Before, her head was out of the frame altogether.
- The hair on the ground has no shadow under it.
- `23-all-of-it`: there is a small dark round thing behind her left ear. It is not on her (the lab picture of the same moment has none), most likely a stone on the path. Not identified.
- By dusk and by lamp the handful is dark hair against dark leaves: true, but you have to look for it.
- On an upright phone the end of a long braid runs down behind the words. The help line under the cut wraps to two lines there.
- Past 42 m people wear the older hair (`055zzz6zb`). It was not looked at for the grey and not mended.
- Willa's shoulder shows through her cloak in a small patch by the seam. Not part of this.

## Not checked

- No phone and no real graphics chip: everything was drawn in software.
- The pages the physics comes from could not be opened (arxiv.org, pmc.ncbi.nlm.nih.gov and others are outside the allowed network). What they say was read in search results and is tagged [G].
- The movement was judged from stills one after another, not from a film at full speed.
