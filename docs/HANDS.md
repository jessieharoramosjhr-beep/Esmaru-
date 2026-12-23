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
- Villagers' arms have few points near the wrist, and the arm's middle there sits more than a centimetre off the joint. On some men
  that left a step where arm and hand met. The forearm is now brought over the joint, a little at a time from the elbow down, and
  ends at a wrist of the right size: 1.22 times Jessie's for men and 1.15 for women, before each person's own build.
  - [S, extract] US Army measurements put the middle value at about 176 mm round for men and 154 mm for women (a
    [hand-size table](https://madegooddesigns.com/tools/hand-size-chart/) made from the public ANSUR II data; the official
    [report](https://apps.dtic.mil/sti/tr/pdf/ADA611869.pdf) was not opened). [G] Soldiers today stand in for islanders of the 1400s.
- A sleeve ends around the hand, as a cuff. It used to end inside it, and skin showed through in a jagged edge.

## Tests
- `tests/hands.cjs` (about a minute): the character lab. `PART=pad`: first person on the virtual Xbox controller. Pictures: `qa/hands/`.
- It checks that skin shows in every picture: a shader fault once left Mateo undrawn while every number still looked right.

## Gaps
- No source was found for the timings of gesture phases, for wrist-to-finger angles, or for how veins differ by sex.
- Children wear a scaled-down adult hand. A child's hand is shorter in the fingers and fuller; that is not modelled.
