# Characters and models

[Production library](README.md) · [Animation](animation.md) · [Voice](audio.md) · [People & culture](people-and-culture.md)

**Source → runtime → evidence.** Edit the source/model in its canonical home; the exported binary and textures belong to the running game. They are distinct files/purposes, not automatically redundant.

## In-game model sheets

[Mateo Arnal](../../qa/model-sheets/Mateo-model-sheet.png) · [Lisuna](../../qa/model-sheets/Lisuna-model-sheet.png) · [Original Mateo body concept](../concepts/mateo/body-sheet.png)

The 1.14.13 sheets show the game models in studio light. Both characters use the neutral idle animation, so hands and gaze can move between views. Mateo wears his linen breeches. Lisuna wears her island outfit.

To make new plates, set `CHROMIUM_PATH` to the browser executable and run `node tests/model-sheets.cjs`. Then run `python3 tools/people/model-sheets.py qa/model-sheets/frames qa/model-sheets` with ReportLab, Liberation fonts and Poppler installed. Adjust detail crops to the new pose before filing the finished plates. Keep working frames separate from the original concepts.

## Source and runtime files

| Character | Editable and reference | Runtime | Pipeline / review |
|---|---|---|---|
| Lisuna | [Fitted Blend, GLB and portraits](../../docs/concepts/lisuna) · [Woven Warrior](../../docs/concepts/lisuna-woven-warrior.blend) · [birthday outfit concept](../../docs/concepts/lisuna-birthday-outfit.png) · [original body and hair](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/character-sources) | [game mesh](../../game/characters/lisuna) · [rigged model](../../game/models/lisuna/Lisuna-rig.glb) | [rig/film tools](../../tools/lisuna) · [body QA](../../qa/lisuna-body) · [cinematic QA](../../qa/lisuna-cinema) |
| Don Álvaro (Mateo Arnal) | [his bible](../../docs/MATEO.md) · [model, hair and outfit](../../source/characters/don-alvaro) · [appearance notes](../../docs/ALVARO-APPEARANCE.md) | [runtime model and textures](../../game/characters/don-alvaro) | [exporter](../../tools/alvaro) · [import report](../../validation/alvaro) · [body QA](../../qa/alvaro-body) |
| Cheto | [source model](../../source/characters/cheto) | [runtime model](../../game/characters/cheto) | [import report / landmarks](../../validation/cheto) |
| Lolo | [source model](../../source/characters/lolo) | [runtime model](../../game/characters/lolo) | [import report / landmarks](../../validation/lolo) |
| Mantecas | [source model](../../source/characters/mantecas) | [runtime model](../../game/characters/mantecas) | [import report / landmarks](../../validation/mantecas) |
| Sofia | [source model](../../source/characters/sofia) | [runtime model](../../game/characters/sofia) | [import report / landmarks](../../validation/sofia) |
| Human bases | [man-base](../../source/characters/man-base) · [woman-base](../../source/characters/woman-base) | [man-base exports](../../game/characters/man-base) · [woman-base exports](../../game/characters/woman-base) | [body tools](../../tools/meshy-body) · [body shape](../../docs/BODY-SHAPE.md) · [supplied bodies QA](../../qa/supplied-bodies) |
| Hesa and Tavi | [body sources](../../tools/people/cast) · [hair](../../tools/hair/styles) · [clothes](../../tools/wear/sets) · [controller and art checks](../../tests/sisters-look.cjs) | The December 26 handoff supplied the meshes. Hesa uses waves-plaited-back and hesa-day, Tavi uses low-bun and tavi-day. Preserve both orig.two1125 IDs on scene actors. Rebuild pressed textures for both after replacing the exports. |
| Ralena, Hesa, Tavi and other story cast | [cast manifest](../../game/story/cast.json) · [script library](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts) · [Sisters story](../../docs/THE-SISTERS.md) · [Ralena plan](../../docs/plans/RALENA-FLASHBACK.md) | Character behavior and scene poses in `source/main/`; no separate authored model folder was found under these three names on main. | [Story scene cross-reference](story.md) |

## Character documentation

- [MATEO.md](../../docs/MATEO.md): Mateo's bible (who he is, how the game tells him, what is built)
- [ALVARO-APPEARANCE.md](../../docs/ALVARO-APPEARANCE.md)
- [BODY-SHAPE.md](../../docs/BODY-SHAPE.md)
- [CARRY-BATH-WARDROBE-PETS.md](../../docs/CARRY-BATH-WARDROBE-PETS.md)
- [LISUNA-DAYS.md](../../docs/LISUNA-DAYS.md)
- [LISUNA-FIRST-NIGHT.md](../../docs/LISUNA-FIRST-NIGHT.md)
- [LISUNA-HANDOFF.md](../../docs/LISUNA-HANDOFF.md)
- [LISUNA-MISSION-PASS.md](../../docs/LISUNA-MISSION-PASS.md)
- [LISUNA-OPEN-HANDOFF.md](../../docs/LISUNA-OPEN-HANDOFF.md)
- [LISUNA-OPENING.md](../../docs/LISUNA-OPENING.md)
- [LISUNA-PLAN.md](../../docs/LISUNA-PLAN.md)
- [LISUNA-VOICE-LINES-HANDOFF.md](../../docs/LISUNA-VOICE-LINES-HANDOFF.md)
- [LISUNA.md](../../docs/LISUNA.md)
- [PALE-FACES.md](../../docs/PALE-FACES.md)
- [don-alvaro-meshy-handoff.md](../../docs/don-alvaro-meshy-handoff.md)

## Raw originals vs fitted exports

The Lisuna originals on the script branch are separately preserved; check [the source manifest](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/script/docs/scripts/originals.md). Before making wardrobe changes, read [the fitted model notes](../../docs/concepts/lisuna/README.md). Avoid modifying files in `game/` without checking its source/export pipeline. Large source body variants encode distinct body states; do not prune just because names look similar.
