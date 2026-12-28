# 51: skin, hair and outlines by daylight

**Paused on 28 December 2026, 04:25 UTC, because Jessie said "Stop everything you're doing and put it on the tracker now." Nobody has it. Claim 51 at the top of the [work sheet](unfinished-work.md) before you start.**

The code is on the side branch [`gameplay/daylight-51`](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/daylight-51), one commit on top of main at 1.14.23. **None of it is in the game yet.** The grass, the first part of 51, is live since 1.14.23.

## What Jessie asked (28 Dec 2026)

> "As for where you disagree, fix the photorealism. Her shape is fine. We're gonna leave it like that."

That was about the scenes by day that still look like a game: grass, skin and hair. Leave Lisuna's body shape alone. Light in the shade and at night is LIGHT, another agent's: do not change the light functions (`ls...`) here.

## What is on the branch

| Part | State | Where |
|---|---|---|
| **Skin** by day: fine grain at its true size (36 mm of skin, 53 repeats over her body picture), uneven shine, a little uneven colour | Works, looked at in the sun. Strength 1.9: at 3.6 she looked old and leathery | `055zzz7a-lead-skin.js` (`uBody16.z`), `055zzz7-lisuna-body.js` (`api.grain`). Off: `S.skin16 = false` |
| **Hair bends**: rows of points put between the old ones when a head of hair loads, so a lock no longer shows corners over the shoulder (28,558 points became 45,966 in 16 ms) | Works for locks. See the first failing check below | `055zzz6za-strand-hair.js`, `refine()`. All heads made of locks, not curls or beards |
| **Hair ends**: 120 short locks under the long ones stopped in a straight line 2 cm wide and showed as a square curtain at her neck. Now they end in points | Works | `tools/hair/tips.py` changed `game/characters/hair/lisuna.bin`; `lisuna.py` and `strips.py` now make them so (not run: it needs the body work file) |
| **Hair in the sun**: bands of shine, strand by strand, in place of an even dusty grey | Works, chosen from four versions side by side. It changes everybody whose hair is made of locks; only Lisuna was looked at | `055zzz6za-strand-hair.js`, the last lines of the shader |
| **Outlines without stairs** (FXAA) | Computers: looks better to the eye, **not proven**, see below. Phones: passes its checks, **never tried on a real phone** | New: `055zzzzzzy-edges.js` (`OUTLINE16`). Off: `S.edge16 = false`, phones only `S.edgePhone16 = false` |
| **Two misplaced plants** on some islands, task 54 | Written, not tested | `055zzzzzs-rooted-plants.js` |

**The find about phones:** on an iPhone the game has no edge smoothing at all. The browser's own is off since 1.3.1 to save memory, and phones skip the screen pass (`055zzc`). The branch adds one small pass there, at most nine reads a pixel and about 6 MB, that switches itself off when the game drops to 30 fps, cuts detail or runs on Performance. Jessie's rule is "no expensive shadows or post-processing on phones", so measure it on a real phone before it goes live.

## Tests

`node tests/edges.cjs`, on the virtual Xbox pad, seed 905357006: **12 pass, 2 fail.** Pictures in `qa/by-day/` on the branch.

1. **FAIL: the longest straight piece of hair is 56 mm, as before.** Probably the loose single hairs: they are two points wide and `refine()` leaves them out (`w > 2`). Not checked. Either refine them too or leave them out of the check.
2. **FAIL: hard steps on a computer, 14,394 against 8,865 with the old smoothing.** The count may be the wrong measure: the old pass blurs every edge a little, which lowers it, and leaves and grass fill it. By eye the new one is clearly better. Settle it properly: hold the clock still, draw the same picture with no smoothing, the old and the new, and once three times finer and averaged down, then see which is closest to that one. This was started and stopped, so there is no result.

**Not run on this code:** `story`, `smooth-frame`, `eagle-eye`, `dragon-tree`, `rooted-plants`, `people-look`, `lisuna-body`. `smooth-frame.cjs` line 52 expects no screen pass on phones, so it will fail until it is changed to expect .5.

## Next steps

1. Bring the branch up to main. LIGHT works in `055zzz7a-lead-skin.js` too: compare before joining.
2. Settle the two failing checks.
3. Look at the hair of the villagers who have locks (Asha, Aulinai, Willa, Mira, young Ralena) in sun and shade, and at Lisuna's arms in first person and her legs. In `6-walking.jpg` there is a smooth green patch without tufts just ahead of her: not looked into.
4. Run the tests above. Build with the next free release number (the branch is built as 1.14.24).
5. Update [LEADS-LOOK.md](LEADS-LOOK.md), [IPHONE.md](IPHONE.md) and the Reference Art brief, then main.

To look at her live: `tools/light/look-live.cjs`, instructions in its first lines. The sunniest place found on seed 905357006 is x 187.15, z 135.12, hour .16.
