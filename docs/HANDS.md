# Hands

Every hand in the game is now one sculpted hand in two versions. Jessie, 23 Dec 2026: "Lisuna should also use the hand mocap
that I provided, and my hand animation"; "Well make them up too but use mine as well"; "use my hands on her body"; "improve
those hand animation too please"; "Not just motion but the way it looks"; "Also make a more masculine version of my hand for
playing as Mateo or male heir".

- **[S]** sourced; **[G]** a game inference. Most papers below were read only as search extracts, not opened in full. Where that
  is so it says "extract". Check the paper before leaning on a figure.

## Who wears which
| Body | Hand | Where |
|---|---|---|
| Lisuna | Jessie's (`f`), her own skin colour | `055zzz7` |
| Mateo, in his supplied body | masculine (`m`) | `055zt` |
| First person, Mateo or a male heir | masculine | `055t` |
| First person, a female heir | Jessie's | `055t` |
| Villagers, crew, Originals | by the person's sex, else by their frame | `055v` |

`BHANDS.sexOf(dna)` decides.

## The sculpt
- `tools/hands/bake-hand.py` builds it offline from Jessie's photos and videos: a solid shape (bones, pads, tendons, webbing,
  folds at the joints, nails), turned into a mesh with three levels of detail and a detail map. Output: `055uz-hand-mesh-data.js`
  and `game/characters/hands/f.jpg`, `m.jpg`. To bake again: `python3 tools/hands/bake-hand.py --preview DIR` (about 2½ minutes;
  needs numpy, scipy, scikit-image, Pillow).
- The masculine one is not Jessie's hand scaled up. It is broader for its length, with thicker fingers and end joints, a heavier
  thumb, squarer tips, flatter nails, and more tendon and vein.
  - [S, extract] One study's averages: breadth 86.6 mm for men and 76.2 mm for women; length 181.4 and 168.7; width at the index
    end joint 15.4 and 13.8; at the thumb 19.7 and 17.5. The likely papers are
    [PMC10308009](https://pmc.ncbi.nlm.nih.gov/articles/PMC10308009/table/T1) and
    [PMC9225906](https://pmc.ncbi.nlm.nih.gov/articles/PMC9225906/table/tab3); which of the two holds the table is not confirmed.
  - [G] The veins, squarer tips and flatter nails.
- `055va-hand-skin.js` fits it to a supplied body and draws it: the full hand with its map near the camera, a light one beyond.
- Villagers use the light mesh, inside their own body mesh, so they cost no extra draws.

## Motion
| What | Basis |
|---|---|
| Fingers move together in a few shapes, not one by one | [S, extract] the first two components explain over 80% of grasp shapes ([PMC6793309](https://pmc.ncbi.nlm.nih.gov/articles/PMC6793309), [PMC6540541](https://pmc.ncbi.nlm.nih.gov/articles/PMC6540541)) |
| A hand opens before it closes on something | [S, extract] widest at about 60 to 70% of the reach ([PMC3566380](https://pmc.ncbi.nlm.nih.gov/articles/PMC3566380)) |
| The end joint follows the middle joint | [S, extract] steady coupling in free movement ([PMC9541616](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9541616/)); the ratio used is [G] |
| Talking hands: get ready, stroke, hold, let go, then rest | [S, extract] gesture phases ([Cambridge](https://www.cambridge.org/core/product/137D7BAFEF659537E44E88469E8F447A)); the timings are [G] |
| Bending the wrist opens or closes the fingers a little | [G] |
| Tremor in cold, fear or strain | [G] |

- **Jessie's clips.** `IMG_2510` (watching), `2511` (stalking, stepping back, a grin, beckoning), `2512` (raking, surging), `2530`
  (reaching, pulling, bracing), `2531` and `2532` (tool grips), `2533` (a two-handed grip, then letting go). They play as movement
  around the pose, so they fit any scene.
- **A fault in how the clips were read is fixed.** The capture step stored the spread between the fingers backwards and gave the
  thumb a constant offset, so in play the fingers crossed as the hand opened. `captured()` in 055v corrects it; the clips are untouched.

## Joins at the wrist
- Villagers' hands hung from a joint about 3 cm below their real wrist, which made the wrist long and heavy. `bodyDims` now ends
  the forearm at the wrist, so ropes, bracelets and held things moved up with it.
- Lisuna's joint moved up 4 cm. Mateo's moved to the narrowest part of his mesh.

## The sleeve on the arm in first person (26 Dec 2026)
- **What was wrong.** The arm before your eyes came out of a plain tube of cloth rolled to the middle of the forearm, which a phone's screen cuts off. In his doublet Mateo looked bare-armed all through play, though its sleeve goes to the wrist with the shirt's linen under it (`docs/concepts/mateo/outfit-sheet.png`).
- **Now** the arm wears the set he has on, the same sewn cloth as from outside: folds, weave, buttons, damp, dirt and blood (OWNSLEEVE16, `055zzz7t-own-sleeve.js`). The set's joints are put on the forearm that 055t has just drawn; the elbow follows the forearm, the shoulder sits below and beside the eye. No new pictures or meshes; one more draw for each arm.
- Clothes without a sewn set (the peasant's tunic) keep the rolled sleeve. In the river and in his wrap the arm is bare.
- **The elbow after a fist fight.** A fist works out an elbow from the shoulder. It was kept when he took the axe up again, so the forearm pointed at the eye and filled the corner of the screen from then on. It is cleared now.
- **The linen at his wrists.** One pleat stood two centimetres off like a thorn, seen from outside too. `cuffs()` in `tools/wear/pack.py` lays such pleats down (a set asks for it with `CUFF`).

## Tests
- `tests/own-sleeve.cjs`: his sleeve in first person, played as Mateo on the pad. Pictures: `qa/own-sleeve/`.
- `tests/hands.cjs` (about a minute): the character lab. `PART=pad`: first person on the virtual Xbox controller. Pictures: `qa/hands/`.
- It checks that skin shows in every picture: a shader fault once left Mateo undrawn while every number still looked right.

## Gaps
- No source was found for the timings of gesture phases, for wrist-to-finger angles, or for how veins differ by sex.
- Children wear a scaled-down adult hand. A child's hand is shorter in the fingers and fuller; that is not modelled.

## Reaching up a rock face (25 Dec 2026)
The climb uses its own finger shape, `reach` in `FP` (`source/main/055v-body-hands.js`): fingers half open and spread over the stone, each a little
different, the thumb held away. It was set after reference photographs Jessie supplied of their own arms reaching up. The wrists lean back
(`w`) and part of the turn is taken in the shoulder (`turn` in the hand table, `source/main/055zzzzw-hand-motion.js`), so the forearm is never
asked to twist alone.
