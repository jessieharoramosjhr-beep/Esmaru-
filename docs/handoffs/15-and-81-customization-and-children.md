# The new character customization, with bodies and children (rows 15 and 81): where it stands, 29 Dec 2026, 04:20 UTC

Set aside by Claude at Jessie's word (29 Dec, 03:54: "Okay, we'll wrap up the whole child system") for Halen Reed's model (row 88). **Not live.** All of it is in this branch, merged on 1.14.40 with
the crew and the raid people (rows 10 and 80). **This merged tree is built and parses, but nothing has been played on it**; the tests below ran on the creator alone, before the merge.

## What is there
- The creator (`CREATOR16`, `PAGES16`, `MADE16`, `MADEDRAW16`): faces out of our own models' features, 37 givers, 36 bodies in ten parts (`BODYPARTS16`), place and shape for each part (`BODYFORM16`, 41 forms), sliders,
  skin, eye and hair colours, 28 hairstyles for anyone, the hairline moved by hand.
- One layout everywhere: the pointer picks the part; hold A and the stick drags it, hold Y for size, hold X for shape.
- Children look like both parents: [CHILDREN.md](../CHILDREN.md). The likeness is thrown fresh for each child, two to seven of nine parts from either side.
- `node tools/creator/new.cjs`: a new character out of a short json.

## Tests
| Test | Result |
|---|---|
| `tests/children.cjs` | PASS: six children at 7, 14 and 24, both parents in each; pictures sent to Jessie |
| `tests/children-pad.cjs daughter` | PASS from birth to 14, then PASS from the water page on (`ONLY=water`). Not replayed since `WEAR16.rename` (her clothes stay on after the water) |
| `tests/children-pad.cjs son` | **Stops at 7.** He is drawn as ours, after 160 s (about one picture a second here; only the sewing was late). Then the walk ends 1.6 m from him and the game does not offer him to talk to (`d 1.64, t false`). Not known why: look whether something stands between them, or whether he counts as busy |
| `tests/creator-body-drag.cjs f` | PASS |
| `tests/creator-body-drag.cjs m place` | ran out of time after 27 PASS; again with a larger `MAX_MS` |
| `tests/creator-pad.cjs`, `creator-hairline.cjs` | changed to the new layout, no full clean run yet |
| `story`, `eagle-eye`, `smooth-frame`, `dragon-tree` and the clothes tests | not run on this |

## What is next, in this order
1. The son at 7, then the daughter's `ONLY=water` once more.
2. The picture sheet promised to Jessie: one feature swapped at a time on one face and one body.
3. Not looked at yet: babies under one, Keilan children's clothes, children in old saves, the step at 16, a phone.
4. Small faults in pictures: dark slit at the hip of the Castilian woman from behind, cuffs that stand off the wrist, a hole at the shoulder of a Keilan hide cape, a brown strap end behind the skirt, brown diamond near a man's armpit at noon.
5. All tests above, photos in a PDF to Jessie, then their yes before it is switched on in place of the old one.
6. Then remove MakeHuman code that is only there to be there. Ask Jessie before touching `tools/leads/base`: every realistic model starts from those files.
7. For the release: newest `main`, pressed twins for changed pictures (26 of the peoples' lost theirs), shader book, brief pages for the body forms and the children, INDEX rows, performance questions.

`hidePainted` (`026-talking-to-people-v104.js:423`) is called but defined nowhere, on `main` too.
