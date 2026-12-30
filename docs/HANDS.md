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

**28 Dec 2026 (1.14.35): the same hand in half the time.** It is built anew in every picture. The rings of the arm and the fingers now keep the sums that never change, and nothing is
allocated on the way: .71 ms instead of 1.36 on this computer. 3,570 hands were built both ways, every grip and pose; the largest difference is .00000012 (`tests/hands.cjs` and its parts).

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

## The black hands (28 Dec 2026, 1.14.48)
Jessie, 24 Dec 2026: *"for some reason, the hands are like black"*. It happened within a step of every round house, all the way round and in the doorway, and at the mouth of a cave: the game asked only whether
something solid was over that one square of ground, and gave the hand no daylight if there was. Hand, handle and sleeve now ask the same question as the people round her
([LIGHT.md](LIGHT.md#the-light-where-you-stand-28-dec-2026-onelight16-11436)). In a room they take the warmth of the fire off the walls, in a cave the sleeve no longer shines, and by night they are not blue.
Test: `tests/one-light.cjs`. Give anything new that is drawn before her eyes the light of `HH.oneLight16.own()` or `.lamp()`, never one of its own.

## Every joint by itself (30 Dec 2026, 1.14.71)
Jessie: "You should be able to move the knuckles, the wrist. You should be able to move the hand into any position", and "research hand anatomy, and find out how it moves". In the studio (People, **Hands**) every joint can be
pulled, or a moment of Jessie's own filmed hand taken as a start. `source/studio/06e-hands.js` holds the limits, `15-hands.js` the page. All papers here were read as search extracts.

| What | How far | Where from |
|---|---|---|
| Knuckles | about 86° index, 84 to 87° the others | **[S]** 390 hands, [PMC11436331](https://pmc.ncbi.nlm.nih.gov/articles/PMC11436331) |
| Middle joints | about 97° index down to 92° little | **[S]** the same |
| End joints | 82 to 85° | **[S]** the same |
| Bent back at the knuckle | the little finger most, 26 ± 6° | **[S]** [PMC4372184](https://pmc.ncbi.nlm.nih.gov/articles/PMC4372184), [PMC6558380](https://pmc.ncbi.nlm.nih.gov/articles/PMC6558380), [PMC9218764](https://pmc.ncbi.nlm.nih.gov/articles/PMC9218764) |
| Fingers apart | 25 to 30°, most with the fingers straight, hardly any in a fist | **[S]** Kenhub, "Metacarpophalangeal joints" |
| End joint with the middle joint | goes along with it, between a third and two thirds | **[S]** [PMC5167409](https://pmc.ncbi.nlm.nih.gov/articles/PMC5167409). In Jessie's film .53 to .65 |
| A finger takes its neighbour along | ring and little most, the index least | **[S]** [PMC3943934](https://pmc.ncbi.nlm.nih.gov/articles/PMC3943934), [PMC7367296](https://pmc.ncbi.nlm.nih.gov/articles/PMC7367296), [PMC4237861](https://pmc.ncbi.nlm.nih.gov/articles/PMC4237861). In the film middle, ring and little move together (.83 to .98), the index on its own (.44 to .75) |
| Root of the thumb | 76° to and fro, 43° out and in, 23° turning | **[S]** [PMC3653006](https://pmc.ncbi.nlm.nih.gov/articles/PMC3653006), [PMC8991865](https://pmc.ncbi.nlm.nih.gov/articles/PMC8991865) |
| Wrist | 74° to the palm, 66° back, 28° to the little finger, 19° to the thumb | **[S]** 120 adults, Synapse KoreaMed, article 1122791 |
| Wrist in daily work | bent back and to the thumb, or forward and to the little finger: "the dart thrower" | **[S]** [PMC3016043](https://pmc.ncbi.nlm.nih.gov/articles/PMC3016043), [PMC6104201](https://pmc.ncbi.nlm.nih.gov/articles/PMC6104201) |
| Wrist back closes the fingers, wrist forward opens them | a little, by itself | **[S]** [PMC6436119](https://pmc.ncbi.nlm.nih.gov/articles/PMC6436119) |
| The palm cups | the little finger's bone 10 to 15°, the ring's about 10° | **[S]** Radiopaedia, article 83565 |
| How fast | 300 to 450° a second at the fastest | measured in the film |
| The arm turned over | | **Gap:** no source found for the degrees; set by the film (58° to 95°) and by eye **[G]** |

**A fist round a handle** (the knife picture, `tools/photo/shots/knife-and-bone.json`), and what goes wrong **[G]**:
- The handle lies across the roots of the fingers, not in their tips: 9 cm from the wrist, not 11.
- Knuckles, middle joints and end joints about 70, 85 and 41°. The fingers lean towards each other when they close: index -9°, little +7° sideways. Spread as in an open hand, the index sticks out like a bump.
- The thumb lies along the handle or over the fingers. Pushed in behind the handle it leaves a hole between its root and the first knuckle: from the back of the hand that looks like a dent.
- The wrist is in line with the arm. With the arm at 50° down the blade then points level by itself.

## Tests
- `tests/photo-hands.cjs`: the hands page of the studio, pulled about with a real mouse. Pictures: `qa/photo/hands-*.png`.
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

## Close up (26 Dec 2026)
- **Nails are plates.** `plates()` in `tools/hands/bake-hand.py` lays five nails on the finished hand (width and length from a table of 18 men, see `docs/research/BODY-ANATOMY.md`, section D), with a small picture of their own in a free corner of
  the hand's picture. Everybody's hands have them near the camera, first person too; the light mesh has the old tone.
- **`--again`** keeps the sculpt and bakes only skin and nails anew (about 3 minutes; numpy, scipy, Pillow); **`--nails`** only the nails (under a minute).
- **The wrist** of a lead without hands of his own (Mateo) is shaped to the real edge of his forearm: `HANDSKIN.rim` reads that edge in 36 steps (how far out, which way it faces, how much of it goes with the hand) and `fit` takes the hand's wrist to it, so it
  bends as one piece. In the fold of a strongly bent wrist the skin darkens (`vK`). People whose own forearm carries the join (`share`: Lisuna and hers) are as they were.
- No light comes through a lead's hand any more: in the shade it glowed red.
- A clock that runs backwards (tests, photographs) no longer swings the wrists away: 055v starts them afresh.
- **First person (055t, everybody):** the skin of hand and forearm has patches of more and less brown and blood and fine crossed lines, and a finger throws no hard-edged shadow on the hand it grows out of. Mateo alone (`his16`)
  has the tone of his own hand and the hairs of his forearm and hand (`BODYHAIR16.arm`); an heir keeps his own tone and has no hairs yet.
- **Still short:** tendons and veins of the back are flatter in the shade than in life, and there are no creases that come and go with the grip.

## Reaching down to somebody on the ground (28 Dec 2026)
Jessie: "Fix ralenas hand". In The Last Line Ralena closes Aulinai's eyes. On some islands her hand stood open in the air behind her instead.
- **[S]** An arm held out to the side goes only about 45 degrees further back than the line of the shoulders ([Physiopedia, shoulder horizontal abduction](https://www.physio-pedia.com/Goniometry:_Shoulder_Horizontal_Abduction), after Norkin and White). It is hard to measure well: two people measuring the same shoulder often disagree ([Riddle and others, 1987](https://pubmed.ncbi.nlm.nih.gov/3575423/)).
- **[G]** So a hand is laid on something from above. When the back is flat and the shoulder is level with the face, the face is out to the side and slightly behind the arm, and there is no natural way there.
- **Cause:** she always bent by 1.30 rad. On island 4242 the sand under her was 24 cm lower than under Aulinai, so her shoulder ended 7 cm over the face, 14 cm short. On level sand it ended 30 cm over it, and the palm was still 4 cm off.
- **Measured, seven bends on each of two islands:** the palm is within 1.5 cm when the shoulder ends 31 to 49 cm above the head bone.
- **Now:** `bend()` in `source/main/055zzzzzzk-last-line-acted.js` works the bend out from the ground, so the shoulder ends 37 cm over the face. When bending less is not enough she comes up off her heels (`mup`).  Her other hand rests higher on her thigh the straighter her back is, and where the sand is much higher under her she kneels nearer (`mclose`).
- **The way back:** a hand sent straight from one place to the next goes through whoever is between. Taking Lisuna in her arms again, both hands went up through her face for half a second. Now they open beside her first and close from the sides. Look at the frames between two places, not only at the ends.
- **Gap:** no source was found for how far a kneeling person of 50 bends to reach the ground; the numbers are measured on the game's own body.

## Lisuna's own hands while you walk as her (28 December 2026)
- **What was wrong:** two gestures were written and never moved: her hand to the red strip in her belt when she sees Gil's sleeve, and her hand to her throat when her voice is gone. REACH16 only took people in a scene pose, and on her own feet she has none (`pose117` is null).
- **Why nobody saw it:** `PART=sleeve` asked how far off the palm was, and a hand that was never solved answered 0. It answers 9 metres now, until it is solved.
- **Now** (`055zzzzzzj-reach.js`): everybody a scene draws is taken, with or without a pose. On island 36366325 the palm ends 1.4 cm from the belt and 1.3 cm from the throat.
- **Seen from her own eyes:** the throat is out of sight, 32 cm under the lens. So the hand comes up 33 cm in front of it first, at the height of her chin, and then goes in. Before a gesture on her own feet is called done, look at it from her eyes.
- **Elbows near the face:** with a hand at the mouth the upper arm has to turn in (`out` about 1.1). At .35, right for a hand in the lap, the elbow went up behind her.
