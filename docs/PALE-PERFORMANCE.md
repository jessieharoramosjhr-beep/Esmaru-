# The Pale, performed by Jessie

Jessie's three supplied December 12 phone videos now drive the Pale Ones' watchful stance, head tilts, stalking upper body, growing grin, left and right rakes, and an occasional bow and surge. The original characters keep their own bodies, clothes, voices and identities. The performance is retargeted onto those bodies.

Open `game/pale-lab.html` to review the eight body/gesture takes and four close-up face takes. Choose a take, change between the full body, face, hands and side cameras, pause or scrub its timeline. The wave now appears during some hostile encounters, with an added hesitation and a slower delivery.

See `PALE-FACES.md` for the newer IMG_2523 facial capture, separate side controls and Reference timing comparison.
See `PALE-FEEDING.md` for IMG_2530–2533, visible feeding, preparation, autonomous encounters, secondary effects and research sources.

## Sources and measurement

MediaPipe Holistic 0.10.21 runs offline at 15 samples per second, using pose/world landmarks, refined face landmarks and both 21-point hand tracks. Anatomical left and right are preserved. The original MP4s and raw tracking files remain outside the repository; only retargeted animation values are shipped. The movements supply natural anatomy; the timing, gaze and small head asymmetries are adapted for a stronger character performance.

| Take | Video | Source seconds | Samples | Face detected | Left / right hand detected |
| --- | --- | --- | ---: | ---: | ---: |
| Watch and tilt | IMG_2510 | 10.60–20.60 | 151 | 151 | 151 / 151 |
| Stalk | IMG_2511 | 2.40–10.20 | 118 | 118 | 118 / 118 |
| Backward steps | IMG_2511 | 3.40–9.40 | 91 | 91 | 91 / 91 |
| Growing grin | IMG_2511 | 13.50–21.50 | 120 | 120 | 120 / 120 |
| Left rake | IMG_2512 | 11.25–12.85 | 24 | 24 | 16 / 24 |
| Right rake | IMG_2512 | 13.25–14.85 | 24 | 24 | 24 / 13 |
| Bow and surge | IMG_2512 | 16.25–18.65 | 36 | 28 | 25 / 26 |
| Hand study | IMG_2511 | 21.80–25.40 | 55 | 55 | 53 / 55 |

Detection counts mean that landmarks were returned, not that every joint was accurate. Pose confidence is checked separately for the torso and each limb. Cropped or low-confidence legs use a soft neutral stance. The filmed setup, clothing adjustments and camera shutdown are excluded from the gameplay takes.

- Body: chest lean/turn/roll, head pitch/yaw/roll, shoulder angles and elbow bends, wrist hinge, hip roll, stationary knee bends and stance width. Arm fitting uses the game's `Ry * Rx * Rz` convention, solving both upper-arm and forearm direction.
- Face: mouth width/corner lift and opening, separate brow heights and eyelid closure, upper-lip asymmetry and nostril width. These are measured against each video's neutral segment, normalized for face size and head tilt, then mapped to the existing expression shapes. Cheek lift follows the measured grin; it is a rig adaptation, not an independently captured muscle.
- Hands: three bend values per finger plus knuckle spread, with a separate thumb flex/abduction mapping. Each hand drives its own twenty targets through the existing finger springs. Forearm axial twist is estimated by the arm solve; it is not calibrated palm-orientation capture.
- Missing samples interpolate near a valid observation; farther than 250 ms from a valid sample, the channel fades toward neutral over 200 ms. A short median/Gaussian filter reduces tracking spikes. Loops overlap their last 450 ms with their first frame; changes between takes blend over 240 ms.

This is monocular markerless capture. Depth, hidden fingers, fast blurred swipes and fine lip/nose motion are estimates, not calibrated multi-camera motion capture. The fastest swipe's unseen fingers relax smoothly instead of fabricating a confident claw pose. The compressed clips do not support exact individual finger contact or millimetre facial fidelity.

## Gameplay integration

`055zh-pale-performance-data.js` contains 619 frames of baked scalar tracks. `055zi-pale-performance.js` samples them before `drawHumanMesh`, applies facial controls before the uniforms are uploaded, and applies the body through `poseBones:pose` after the older Pale glitch poses. The hand mesh and rig have optional capture targets; ordinary human poses use the existing paths.

The AI owns position and orientation. A new encounter planner varies between a direct attack and an approach with a pause/wave or backward steps before a fast advance. Only hostile, unoccupied husks with a clear view participate. Damage, carrying, reactions, raids, retreat, bright player lighting and close attack range interrupt or bypass this sequence. Backing away checks ground height, water and line of sight; actual collision physics still moves the entity. Forward movement keeps the live gait and terrain planting, discarding old slide/backwards-knee quirks. Backward movement uses the measured thigh/knee tracks and reach-based ground support, with root travel supplied by the AI. The actor still tracks a nearby target with its gaze. Rakes are retimed across the existing wind, strike and recovery phases, with their contact interval aligned to the current `.12 s` damage event. Damage, reach, cooldowns, steering and save formats are untouched. Unperformed overhead, lunge and double-claw attacks keep their original body choreography with captured facial/hand tension. Carrying, snatching, crying, evasions, retreat, hit reactions, knockouts and death retain their existing poses. Reduced-motion mode softens chest/head motion and omits the bow/surge idle.

No model, video, inference library, camera permission or network request is added to gameplay. Runtime state uses weak references and is not saved.

## Rebuild the capture

Use a separate Python environment and keep raw output in a private directory:

```sh
python -m venv /path/to/mocap-venv
/path/to/mocap-venv/bin/pip install -r tools/mocap/requirements.txt
/path/to/mocap-venv/bin/python tools/mocap/track.py /path/to/IMG_2510_compressed.mp4 /private/capture/2510.json
/path/to/mocap-venv/bin/python tools/mocap/track.py /path/to/IMG_2511_compressed.mp4 /private/capture/2511.json
/path/to/mocap-venv/bin/python tools/mocap/track.py /path/to/IMG_2512_compressed.mp4 /private/capture/2512.json
/path/to/mocap-venv/bin/python tools/mocap/retarget.py /private/capture source/main/055zh-pale-performance-data.js
ESBUILD=/path/to/esbuild python build.py
CHROMIUM_PATH=/usr/bin/chromium node tests/pale-performance.cjs
```

The retargeter writes a source SHA-256/coverage report beside the private tracking files. It expects these 512×910 portrait sources. A different performer, video layout or camera requires new neutral windows and reviewed takes.

## 1.14.10 performance direction

The wave should look almost reassuring until the Pale steps away. The pause before it varies from 0.68 to 1.06 seconds, selected once per encounter. In heightened mode, IMG_2523 runs through recognition at 5–6 seconds, the rising smile at 6–12.6 seconds and its release at 12.6–17.2 seconds as the character retreats. A short retreat can interrupt the release. Direct approaches skip this cue. Reduced motion and reference playback skip the new facial retiming.

The body blends between recorded clips over 240 ms while the facial track blends independently over 200 ms. A switch between two full captures keeps the previous performance visible throughout. For an existing standing stabbing reaction, use a recent captured upper body for the first 200 ms when available, then let the existing reaction take over. Bound the last knee drop by free-fall displacement from the 1.02 second key. Keep hit events and the ragdoll handoff on their original clocks. There is no new recorded stabbing take.

Ground displacement advances the walk cycle. In the air, horizontal momentum persists except for scripted traversal assistance and collisions. NPC free fall and the constrained ragdoll use 9.80665 m/s² before contact and damping. Route followers anticipate close crossings, easing their speed according to existing social relationships. They keep their assigned path.

### Research and interpretation

- [Facial asynchrony and uncanniness](https://pmc.ncbi.nlm.nih.gov/articles/PMC10714471/) found effects that varied with expression and actor. The existing delayed smile corner remains subtle. The new encounter cue lets the smile linger as the body retreats.
- [Temporal uncertainty during threat anticipation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7548695/) motivated varying the pause. Whether players find this unsettling still needs playtesting.
- [Pedestrian anticipation](https://pubmed.ncbi.nlm.nih.gov/25526171/) informed the crossing check. The game uses a one-second closest-approach estimate and bounded slowing. [Interpersonal distance research](https://pmc.ncbi.nlm.nih.gov/articles/PMC10836711/) informed the social cue. The clearance values and timing choices are design parameters.
- [NASA free fall](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/free-fall-without-air-resistance/) describes the constant-acceleration approximation for short falls.

## How they walk, 27 December 2026

The takes hold the chest, arms and face. The legs under them are now the shared walk (`055zzzzzz1-stride.js`), set wider and uneven, and `055zzzzzzd-pale-body.js` adds the sick body: tremor, lurch, muscle jumps, a start at something sudden, breath. The sources and the numbers are in `docs/BODY-PHYSICS.md`, section 14. Test: `tests/pale-walk.cjs`.

## First encounter

The unnamed observer uses the same recorded takes as the island population. 055zzzg requests a quiet IMG_2510 watch without the random grin or bow. IMG_2511 supplies the stalk as the gap closes. The first rake is left, the second right, from IMG_2512. A 640 ms wind and the first 120 ms of the strike lead to contact. The remaining strike and recovery play out unless interrupted. The movement and damage checks belong to the mission. A hit reaction or fall gives the rig back to the scene. This person is distinct from Oswin.
