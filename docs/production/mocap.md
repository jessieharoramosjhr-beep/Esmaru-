# Motion capture and facial performance

[Production library](README.md) · [Animation](animation.md)

## Capture pipeline

1. Private source footage and raw landmark JSON live **outside the public repository**. Do not upload consenting performers' private footage or full landmark tracks. Existing capture notes identify references by source ID; the presence of a source ID does not mean the video is in Git.
2. Track body, face and hands with [tools/mocap](../../tools/mocap). Read the tool docstrings and install the pinned [requirements.txt](../../tools/mocap/requirements.txt) in an isolated environment.
3. Retarget/bake reviewed, trimmed numerical takes to the rig. Keep [source/main](../../source/main) filenames and load order.
4. Review pose/anatomy, expression, hand contacts and timing in [Pale lab](../../game/pale-lab.html), [character lab](../../game/charlab.html) or the relevant scene, then run the associated test and review images.

| Track | Capture or baking code | Derived game data / animation |
|---|---|---|
| Body + hands | [track.py](../../tools/mocap/track.py) · [track-hands.py](../../tools/mocap/track-hands.py) · [retarget.py](../../tools/mocap/retarget.py) | [055zh-pale-performance-data.js](../../source/main/055zh-pale-performance-data.js) · [055zi-pale-performance.js](../../source/main/055zi-pale-performance.js) |
| Face | [track-face.py](../../tools/mocap/track-face.py) · [build-face-take.py](../../tools/mocap/build-face-take.py) | [055zhb-face-take-data.js](../../source/main/055zhb-face-take-data.js) · [055zk-face-take.js](../../source/main/055zk-face-take.js) |
| Feeding | [build-feeding-takes.py](../../tools/mocap/build-feeding-takes.py) | [055zhc-feeding-take-data.js](../../source/main/055zhc-feeding-take-data.js) · [055zl-pale-feeding.js](../../source/main/055zl-pale-feeding.js) |
| Bathing | [build-bath-take.py](../../tools/mocap/build-bath-take.py) | [055zhd-bath-take-data.js](../../source/main/055zhd-bath-take-data.js) · [055zn-river-bath.js](../../source/main/055zn-river-bath.js) |
| First encounter, woodland | [capture inventory and authoring notes](../../docs/ENCOUNTER-MOTION.md) | [055zzzi-encounter-takes.js](../../source/main/055zzzi-encounter-takes.js) · [055zzzn-wood-performance.js](../../source/main/055zzzn-wood-performance.js) |

## Reviewed take logs

- [PALE-PERFORMANCE.md](../../docs/PALE-PERFORMANCE.md)
- [PALE-FACES.md](../../docs/PALE-FACES.md)
- [PALE-FEEDING.md](../../docs/PALE-FEEDING.md)
- [ENCOUNTER-MOTION.md](../../docs/ENCOUNTER-MOTION.md)
- [CINEMATIC-EMOTION.md](../../docs/CINEMATIC-EMOTION.md)

## Tests

- [encounter-motion.cjs](../../tests/encounter-motion.cjs)
- [lisuna-cinema-play.cjs](../../tests/lisuna-cinema-play.cjs)
- [lisuna-cinema.cjs](../../tests/lisuna-cinema.cjs)
- [pale-bite-play.cjs](../../tests/pale-bite-play.cjs)
- [pale-bite.cjs](../../tests/pale-bite.cjs)
- [pale-performance.cjs](../../tests/pale-performance.cjs)
- [river-bath.cjs](../../tests/river-bath.cjs)
- [sisters-wood-play.cjs](../../tests/sisters-wood-play.cjs)
- [sisters-wood.cjs](../../tests/sisters-wood.cjs)

The two tracked MP4s are runtime opening videos, not the raw mocap library. For new source footage keep an owner-controlled private directory, record the capture ID and derived take filename in the appropriate performance log, and share only review-approved derived results.

## Hands: one known fault in the captured data
`retarget.py` stores the spread between the fingers backwards (they cross as the hand opens) and gives the thumb a constant
offset. The data already in the game keeps those numbers; `captured()` in `source/main/055v-body-hands.js` corrects them in play.
If the tool is ever fixed, bake the clips again and take the correction out in the same change, or they will be corrected twice.
Which clip is used where: [HANDS.md](../HANDS.md).
