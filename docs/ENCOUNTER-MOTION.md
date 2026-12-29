# First encounter performance notes

## From the three uploads to a strike

[S] IMG_2533, IMG_2532 and IMG_2530 match the SHA-256 values in 055zhc-feeding-take-data.js. The first is a crouched performance with a tool, the second is a close view of the grip and the third includes bracing, feeding and looking up. The source for the 15 Hz body and finger channels is tools/mocap/build-feeding-takes.py. Keep raw recordings and landmark files outside the game.

[G] In IMG_2533 the wrist rises at 3.30 s, pauses behind the head at roughly 3.50 and drops sharply to contact by 3.80. The first 200 ms of rebound are especially clear. The exported body clip begins at 4.00. In 055zzzi the eight wrist heights are hand keyed from the earlier filmed arc, including estimates through occlusion. Use their relative timing for the draw and snap. Follow with the change in lean, turn, shoulder and elbow sampled from prepareBody at 4.00–6.40. Mirror the tool side onto the rig's right hand. Keep the feet planted. Reduce the added trunk and head travel with reduced motion.

[G] The standing partner and ground height are different from the filmed solo take. Use 040's front and reverse poses as anchors. In the ravine take only one stroke and cue the other body on a confirmed hit. The chin follows the shoulder. The old paired dagger finish elsewhere keeps its own three hit markers. IMG_2532 supplies the overhead grip and IMG_2531 the other grip. Interpolate all 20 finger channels and limit the added wrist roll. The 2D image trajectory cannot position a weapon in this world. Check blade attachment, arm length, feet and the gap between the two actors from both sides before final camera approval.

## Capture inventory

[S] Review the comments and source maps in source/main, tools/mocap, PALE-PERFORMANCE.md, PALE-FACES.md and PALE-FEEDING.md. The game includes both measured channels and poses timed by eye from footage.

| Reference | Use in Esmaru |
| --- | --- |
| 2375, 2376 | Resting hands and fingers |
| 2397, 2399, 2401, 2405, 2413, 2415 | Facial expressions. Use the existing mad, scared and sad tracks on Lisuna and Ralena. Keep speech in charge of the mouth. |
| 2416, 2417, 2423 | Gait |
| 2425, 2428, 2431 | Jump and crouch references. Blend the existing airborne legs into the seated grip. |
| 2437, 2442, 2444, 2446, 2448, 2452, 2453 | Rest, pivot, sit and gaze references |
| 2484–2490 | Cat movement, outside this scene |
| 2510, 2511, 2512 | Watch, tilt, stalk, backstep, grin, alternating rakes and gestures. The ravine uses watch, stalk and the two rakes. |
| 2523 | Facial close-up at the watch in heightened mode with reduced motion off |
| 2530–2533 | Feeding and preparation. Preserve 2530 for the feeding sequence. The tool hand and body channels also serve the strike as described above. |
| 2573, 2574, 2575, 2578, 2580, 2581 | Bare and shod gait, kicks in first and third person. Use 055zy's kick for standing X. |
| 055zhd | Bath performance, separate from combat |
| 2742 | Drinking from a bowl with both hands (28 Dec 2026). Used for Lisuna's bowl of milk: [GOING-HOME.md](GOING-HOME.md#her-voice-that-evening). |
| 2659 | Gameplay camera reference |

[S] The three stunt boards and the running tackle clip supplied the order, contacts and tempo for the paired action. [G] The throws, mount, leg reap, alternating ground attacks, drops and shove use authored pairing. There is no two-person skeletal recording of this complete sequence.

## Checks

Run node tests/encounter-motion.cjs for the paired poses, response to changed recorded elbow data, grips, talk exclusions and Pale samples. Run node tests/first-encounter.cjs for a virtual pad through the chapter and PIN=1 node tests/first-encounter.cjs for the two tackles. See FIRST-ENCOUNTER.md for the latest run and open checks.

STRIKE=1 node tests/first-encounter.cjs loads the fight directly. In the staged heavy, the new controller check requires 0.65–1.04 m between the two root positions at contact, three points remaining on the Pale One and Lisuna restored after the fight. This measures the step and the damage. Check exact hand placement visually because stance, limb length and the slope can vary.
