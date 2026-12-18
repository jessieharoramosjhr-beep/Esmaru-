# Carrying, river bathing, clothing loot and supplied pet models

**Maintenance — [Art Brief](briefs/current/ART-BRIEF.md), [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md).** Map each separate feature to shared body/interaction, assets, source paths, tests and pose evidence. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

## Player interactions

- The carry controller registers LB as a held jump input and releases it when LB is released. Y still lowers the carried person or body.
- The action watchdog validates lifting and lowering against their actual owners. Lowering and burial use the carried body and drop spot, not a pickup target.
- Water wash actions enter the river scene before any legacy timed wash starts. RT scrubs and the left stick positions the hands. Tap or hold B to leave and restore the outfit worn before bathing; interruptions restore it too. Incomplete baths leave stains intact. Loading a save made while bathing restores the previous outfit.
- Unconscious adults expose physical actions through Y. Take their clothing, then choose to put it on or retain it in the existing wardrobe. Each person's outfit can be taken once. They remain in underclothes, including after saving and loading.
- Borrowed outfits preserve the player's face and body. Their source and ownership are saved. Witnesses, the original wearer and familiar people can recognize the player; a new outfit does not erase recorded crimes.
- Álvaro's imported body now draws native clothing surfaces on the same animated skeleton. Covered skin is hidden under garments; bathing exposes the supplied body without changing its proportions, hair or face.

## Supplied pets

| Game character | Supplied file | Runtime triangles |
| --- | --- | ---: |
| Cheto | `Mantecas_Optimized.glb` in `Mantecas_Codex.zip` | 30,000 |
| Sofia | `Meshy_AI_Tailless_Small_Dog_20261213_generate_low_poly.glb` | 13,560 |
| Lolo | `Scruffy_Tan_Dog_Optimized.glb` | 15,000 |

These files contained static meshes without skeletons or animation clips. `tools/cheto/export_model.py` now exports each mesh with a 37-joint skeleton and four normalized weights per vertex. Source GLBs, reusable rigged GLBs and Blender files are kept under `source/characters/<name>/`. The original UVs and available texture maps are retained. Sofia supplied a normal map but no colour texture; her existing grey coat supplies the base colour.

Cheto connects to the existing captured cat poses. The dogs use their existing canine stride phases, head tracking, rest, sitting and play behavior. Each skeleton has its own measured source landmarks and inverse bind transforms. Other animals retain their current models. No separately authored eyelid surfaces or facial morph targets were supplied; the exported rigs do not claim facial capture or baked animation clips.

Export again with:

```sh
blender -b -t 2 --python tools/cheto/export_model.py
blender -b -t 2 --python tools/cheto/export_model.py -- --pet sofia
blender -b -t 2 --python tools/cheto/export_model.py -- --pet lolo
```

## Validation

Build, JavaScript syntax and asset integrity checks pass. The fresh Xbox Gamepad API regression passes carrying, LB release, living/corpse lowering, clothing loot/equip, RT scrubbing, B redressing and finite rig poses. Each exported GLB has 37 joints with normalized finite weights. In-game captures confirm all three imported pet models render. The screenshot check also exposed and fixed non-power-of-two normal-map filtering and scalar/vector sunlight uniform collisions.


`tests/controller-carry-bath-clothing.cjs` uses a standard Xbox Gamepad API device, exercising the real Y/A interaction menus, LB release, living/corpse lowering, clothing loot/equip, RT scrubbing and B redressing. Fixtures arrange people and terrain. There is no physical controller attached to the Cloud computer.
