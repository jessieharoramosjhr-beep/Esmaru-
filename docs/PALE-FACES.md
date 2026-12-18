# Pale faces: capture, clarity and performance

**Maintenance — [Art Brief](briefs/current/ART-BRIEF.md).** Keep reference capture, face rig capability, adaptation and verification of each take separate. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

The Pale retain a recognizable face. The unsettling part is the timing of a familiar expression, the uneven arrival of a smile and the moment it outlasts recognition. Jessie's close-up supplies the natural movement; this pass preserves the take and adds a restrained performance option.

## IMG_2523

The 512×910, 30 fps clip is 22.233 seconds long. MediaPipe FaceLandmarker float16/1 returned a face on all 667 frames, with 478 landmarks, a head transform and 52 model coefficients (including neutral). These estimate visible action; they are not direct measurements of individual anatomical muscles. Detection does not establish perfect accuracy. The clip does not demonstrate every facial action: low puff, snarl or jaw coefficients are retained rather than replaced by invented strong expressions.

| Studio take | Source seconds | Purpose |
| --- | --- | --- |
| Face · complete take | 0–22.20 | Whole performance |
| Face · recognition | 0.80–7.00 | Side look, separate brows and first recognition |
| Face · smile | 6.30–12.30 | Mouth corners, cheeks, lips and held smile |
| Face · smile fades | 12.00–21.40 | Lip closure, gaze changes and widening eyes |

The game interpolates the baked 30 Hz coefficients. Video, model and raw landmarks remain outside the repository. Source/model checksums are recorded in `PALE_FACE_DATA`.

## Rig and clarity

The head grows from 40 to 56 expression shapes. Sixteen targets separate mouth corners, frowns, cheek lifts/volumes, lip presses and upper/lower lip movement. Bilateral targets are smoothly masked across the centre. Existing separate eyelid, squint and brow shapes receive the new take directly.

Each eye has its own gaze and blink controls. Resting gaze uses the front-facing neutral interval (3.5–5 seconds); blink/squint baselines use the 10th percentile of the take. This removes camera/model bias without erasing stronger changes. Mouth/jaw side movement, jaw advance and lip rolling have small local geometry controls. Pucker, funnel, stretch, shrug and opening map to related existing targets; some estimated channels share a rig control.

The shape texture grows to 4096 rows when supported. A device limited to 2048 uses the previous 40 shapes and bilateral mouth/cheek fallbacks. Older 24/16-shape fallbacks retain aggregate blink, brow, mouth and squint. No camera, inference or model download runs in gameplay.

The broad blood-colour wash around the mouth and socket paint are lighter so they do not obscure the expression. A beardless masculine face no longer receives the old default beard tint. Each character keeps their own facial proportions and identity.

### Phone rendering correction (1.13.8)

The reported iPhone screenshot showed missing eyes and broken facial surfaces with the current controls visible. A portrait configuration with the iPhone user agent reproduced it: the phone crowd budget forced `HU.res=.48`, replacing the studio's full head with the 1,800-vertex crowd surface. The studio now retains its requested 1.35 detail. Pale heads in gameplay retain at least the 9,600-vertex facial surface while their bodies keep the phone crowd detail; mesh count/memory limits still apply.

The shader also explicitly requests high precision for the numerical expression/bone textures and facial shading. Expression bytes use signed values centred at 128, so a neutral texel decodes to exactly zero instead of adding a small displacement for every active shape. Squared signed facial coordinates use multiplication: GLSL `pow(x, 2.)` is undefined when `x` is negative. These correct additional portability defects; desktop software rendering cannot establish the outcome on the user's Apple GPU.

The regression check reads the compiled lookup on the GPU at vertex-row boundaries and the final shape, verifying exact neutral and signed increments. A portrait iPhone configuration exercises the iOS canvas options, the 40-shape fallback and float bone textures, checks that the crowd budget remains enabled with a full-detail studio head, and verifies Pale eye geometry with the low-detail body. The studio displays its build version to distinguish updated previews.

## Original and heightened timing

**Reference timing** uses the baked take without horror timing adjustments. The default delays one mouth corner by 120 ms, lets a smile linger by up to 220 ms and increases its strength by 6%, within shape limits. Brows, gaze, blink, lips and cheeks otherwise keep captured timing. The close-up preview uses a neutral body for comparison. Gameplay maps smiles to grins/waves, and recognition/fading expressions to the other encounters; existing reaction/carry/death safety gates still apply.

## Proposed explanation in the fiction

Existing dialogue establishes carried voices/tongues and repeated fragments of ordinary life. Ruuvatan says, “I am ten people,” and that his mouth no longer remembers how to say his old name (`044-customize-v119-3.js`). This extends that material as a proposal, without adding a medical cause or overwriting dialogue:

> The sickness preserves familiar gestures but loosens the connection between feeling and expression. They remember how to welcome someone, but hunger interrupts the memory. A smile begins as recognition and becomes something else before it finishes.

More composed Pale can keep an expression together. Hunger makes that control slip: a delayed mouth corner, a greeting held too long, a face changing after the eyes recognize you. Faces can vary without being constantly grotesque.

## Reproduce and verify

Use `tools/mocap/requirements.txt`. `track-face.py` pins the model URL/checksum. Keep raw output private:

```sh
python tools/mocap/track-face.py /private/IMG_2523_compressed.mp4 /private/face_landmarker.task /private/2523-face.json
python tools/mocap/build-face-take.py /private/2523-face.json source/main/055zhb-face-take-data.js
ESBUILD=/path/to/esbuild python build.py
CHROMIUM_PATH=/usr/bin/chromium node tests/pale-performance.cjs
```

The browser check covers finite tracks, independent sides, reference timing, restricted enhancement, 56-shape rendering, captured-uniform reset, studio controls and a simulated 2048-texture phone fallback, alongside the prior body/encounter checks.
