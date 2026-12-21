# Animation and rigs

[Production library](README.md) · [Motion capture](mocap.md) · [Characters](characters.md)

Esmaru's runtime poses are embedded in ordered `source/main/` pieces, not a standalone animations folder. Keep load order intact; use the [source index](../../source/main/INDEX.md) and existing `poseBones:pose` hooks. Separate the rig/export source, captured numeric takes, procedural pose layers, cinematics and QA.

## Rigging, locomotion, movement and body pose

- [024-rig-97-0.js](../../source/main/024-rig-97-0.js)
- [025-charlab-96-debug-harness.js](../../source/main/025-charlab-96-debug-harness.js)
- [040-anim-v119.js](../../source/main/040-anim-v119.js)
- [055t-hands.js](../../source/main/055t-hands.js)
- [055v-body-hands.js](../../source/main/055v-body-hands.js)
- [055x-jump-and-crouch.js](../../source/main/055x-jump-and-crouch.js)
- [055z-sitting.js](../../source/main/055z-sitting.js)
- [055zb-catbody.js](../../source/main/055zb-catbody.js)
- [055zzh-supplied-bodies.js](../../source/main/055zzh-supplied-bodies.js)
- [055zzz1-body-controls.js](../../source/main/055zzz1-body-controls.js)
- [055zzz7-lisuna-body.js](../../source/main/055zzz7-lisuna-body.js)
- [055zzzh-close-combat.js](../../source/main/055zzzh-close-combat.js)
- [055zzzi-encounter-takes.js](../../source/main/055zzzi-encounter-takes.js)
- [055zzzn-wood-performance.js](../../source/main/055zzzn-wood-performance.js)

## Capture-driven pose data and consumers

- [055zh-pale-performance-data.js](../../source/main/055zh-pale-performance-data.js)
- [055zhb-face-take-data.js](../../source/main/055zhb-face-take-data.js)
- [055zhc-feeding-take-data.js](../../source/main/055zhc-feeding-take-data.js)
- [055zhd-bath-take-data.js](../../source/main/055zhd-bath-take-data.js)
- [055zi-pale-performance.js](../../source/main/055zi-pale-performance.js)
- [055zk-face-take.js](../../source/main/055zk-face-take.js)
- [055zkz-cave-watch.js](../../source/main/055zkz-cave-watch.js)
- [055zl-pale-feeding.js](../../source/main/055zl-pale-feeding.js)
- [055zn-river-bath.js](../../source/main/055zn-river-bath.js)

## Cinematics and story performance

- [032-cinema-v117-ships-sets-actors-acted-cutscenes-an.js](../../source/main/032-cinema-v117-ships-sets-actors-acted-cutscenes-an.js)
- [055zzz4-lisuna.js](../../source/main/055zzz4-lisuna.js)
- [055zzz5-lisuna-shore.js](../../source/main/055zzz5-lisuna-shore.js)
- [055zzz6-lisuna-night.js](../../source/main/055zzz6-lisuna-night.js)
- [055zzzf-lisuna-cinema.js](../../source/main/055zzzf-lisuna-cinema.js)
- [055zzzg-first-encounter.js](../../source/main/055zzzg-first-encounter.js)
- [055zzzi-encounter-takes.js](../../source/main/055zzzi-encounter-takes.js)
- [055zzzk-birthday.js](../../source/main/055zzzk-birthday.js)
- [055zzzl-ralena-memory.js](../../source/main/055zzzl-ralena-memory.js)
- [055zzzm-sisters-wood.js](../../source/main/055zzzm-sisters-wood.js)
- [055zzzn-wood-performance.js](../../source/main/055zzzn-wood-performance.js)
- [055zzzo-phone-faces.js](../../source/main/055zzzo-phone-faces.js)

## Rig and animation tools

- [bind_native.py](../../tools/lisuna/bind_native.py)
- [film.js](../../tools/lisuna/film.js)
- [render.cjs](../../tools/lisuna/render.cjs)
- [rig.py](../../tools/lisuna/rig.py)
- [export_mesh.py](../../tools/meshy-body/export_mesh.py)
- [fit_body.py](../../tools/meshy-body/fit_body.py)
- [qa_wrap.py](../../tools/meshy-body/qa_wrap.py)
- [.gitignore](../../tools/mocap/.gitignore)
- [build-bath-take.py](../../tools/mocap/build-bath-take.py)
- [build-face-take.py](../../tools/mocap/build-face-take.py)
- [build-feeding-takes.py](../../tools/mocap/build-feeding-takes.py)
- [requirements.txt](../../tools/mocap/requirements.txt)
- [retarget.py](../../tools/mocap/retarget.py)
- [track-face.py](../../tools/mocap/track-face.py)
- [track-hands.py](../../tools/mocap/track-hands.py)
- [track.py](../../tools/mocap/track.py)

## Review documentation

- [ENCOUNTER-MOTION.md](../../docs/ENCOUNTER-MOTION.md)
- [CINEMATIC-EMOTION.md](../../docs/CINEMATIC-EMOTION.md)
- [PALE-PERFORMANCE.md](../../docs/PALE-PERFORMANCE.md)
- [PALE-FACES.md](../../docs/PALE-FACES.md)
- [PALE-FEEDING.md](../../docs/PALE-FEEDING.md)
- [RIVER-BATHING.md](../../docs/RIVER-BATHING.md)

## Review

[Character lab](../../game/charlab.html) · [Pale performance lab](../../game/pale-lab.html) · [Lisuna cinema QA](../../qa/lisuna-cinema) · [Sisters woodland frames](../../qa/sisters-wood). Use the [test inventory](testing.md) and current handoff for scene-specific verification. [Motion capture](mocap.md) distinguishes measured takes from authored estimates.
