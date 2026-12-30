# Esmaru — Living art, character and animation brief

**Visual target:** lived-in, serious Atlantic colonial horror and survival; warmth of hearths against cold blue night, quiet dread, human faces and gestures, not exaggerated fantasy. Maintain the exact approved character designs. This is a design and asset source map, not a claim that all references are implemented.

**20 Dec 2026 · [The Sisters](STORY-SCRIPT.md)** [G] Hesa wears her hair in a bun with a blue kirtle and apron. Tavi has loose dark waves and madder wool. Both have linen sleeves. Use the saved women and Lisuna’s fitted model under the island light. The storyboard is staging reference. [Sources and decisions](DECISIONS.md)

## Island

- Volcanic basalt, black-sand beach, rounded callao cobbles, red/yellow ochre, barrancos, sea stacks and rugged lava tubes. Gold sand belongs to 2026, not fifteenth-century starting shores. Modern photos are geology/material references only; no modern paths, fences, roads, signs, rails or buildings.
- Coastal scrub/palm/dragon tree, northern trade-wind cloud belt and laurel, open upland Canary pine forest. Preserve historic places and established settlements/routes. [Island expansion](../../island/BRIEF.md), [art standards and palette](../../island/ART-STANDARDS.md), [photo references](../../island/PHOTO-BRIEF.md), [world brief](WORLD-RESEARCH-BRIEF.md).
- Materials: irregular wet surf and swell, pitted basalt, earthy stone, worn smoke-stained interiors, patched garments. No generic tropical resort, Viking, Celtic, Native American costume tropes, voxel, stylized anime or modern props as substitutes for supplied art direction.

## People, outfits, references

**26 Dec wardrobe checkpoint:** [Clothing](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/CLOTHING.md) is the canonical garment map. The palm top is now starting wear, with a goat-hide alternative, short skirt/sash, knife and rope. Six combinations and a closet are built; the original outfit is retained. Ralena’s lesson and discovering the closet independently passed virtual-pad checks, not physical-device review. Per-item dirt and blood, washing, hiding, questions and cape recovery remain unbuilt. Keep outfits nonsexualized, covered appropriately in motion and fitted to the body. [Live handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/HANDOFF-LIVE.md). Aulinai’s already built variation of the existing outfit is separate: dark hide, grey-gold palm, ochre, shells and opposite shoulder, with tears. Retain `aulinai-before` intact for possible flashbacks; no flashback is built.

- Keilan historic reference: goatskin tamarco, woven rush or palm, leather/sinew, clay, wood, shell and bone. Distinguish pre-contact island dress and buildings from post-contact introduced cloth, tools and styles. Use the original art brief for each garment, hearth, rank, work and age; distinguish historical evidence and fictional design.
- Castilian and later settlers: period garments and construction; distinguish class and occupation. Mainland cultures have different materials, attire, hairstyles and histories; do not make appearance determine personality or ability.
- **Lisuna:** supplied source assets Balanced Form, Midnight Waves and Woven Warrior, with birthday concept. Fitted static T-pose, source GLB and Blender models live in [concepts/lisuna](../../concepts/lisuna/README.md). Static concept scale/cameo notes are older. Current native playable body documented at 1.60 m; separate shore asset is game/models/lisuna/Lisuna-rig.glb. Check seams, armholes, hair, hem, eyes, mouth, grounded feet and her likeness; no facial or voice capture claim beyond actual evidence. [Character bible](../../LISUNA.md), [body tests](../../../tests/lisuna-body.cjs).
- **Don Álvaro / Mateo:** retain supplied body and hair, golden-brown color and beauty mark, preserve authored likeness. [Appearance record](../../ALVARO-APPEARANCE.md), [source models](../../../source/characters/don-alvaro), [runtime files](../../../game/characters/don-alvaro), [outfit history](../../don-alvaro-meshy-handoff.md). Distinguish face capture capabilities from mesh limitations and historical outfit notes.
- **Other residents and pets:** character sheets, age and relationships from [cast](../../../game/story/cast.json), original art and [peoples research](../../research/peoples-appearance.md). Source animals and supplied named pet models remain in source/characters; runtime exports in game/characters. Do not infer missing poses or source provenance.

## Pale look and movement

The Pale were humans of multiple origins. They are frightening because they are recognizable: hunger, eyes, marks, familiar work motions, quiet watch, voice and changing posture. Preserve body, clothes and identity, not a generic monster mesh. Use approved captured movement where available; hand-authored and retargeted poses labeled separately. [Performance](../../PALE-PERFORMANCE.md), [face capture](../../PALE-FACES.md), [feeding](../../PALE-FEEDING.md); [body composition](../../BODY-SHAPE.md).

## Production and review

**30 Dec visual workflow:** use the game's own [Studio](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/STUDIO-GUIDE.md) for visual checks and staging. Reuse and name poses in `game/studio/library.json`; inspect the same camera, hour and light before and after, not just the new picture. [Edit an existing scene](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/EDIT-A-SCENE.md) explains camera, lighting and pose overlays; check `game/studio/edits.json` before changing a scene. Reference images and saved player moments stay out of the repo. Coordinate physical changes with the [place claims map](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/place-map/README.md).

**Loading art:** four chosen images are live in 1.14.71 (supper, prints and ship, three pairs of eyes, the knife). Jessie canceled the remaining images. Hint at the story through objects, details and atmosphere instead of revealing the whole scene. [Work sheet, row 93](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/unfinished-work.md).

- Original visual bible: [Reference Art Brief](../Esmaru-v1.10-Reference-Art-Brief.docx) and its [searchable text](../source-text/reference-art.md); full images and source formatting remain in the Word file.
- [Island art refs](../../island/refs), [character concepts](../../concepts/README.md), [river motion](../../RIVER-BATHING.md), [carrying/bathing/wardrobe/pets](../../CARRY-BATH-WARDROBE-PETS.md), [source assets](../../../source/README.md), [QA screenshot catalog](../../catalog/qa.md).
- Keep exact author reference file, version, capture/asset date, status, intended use and license/provenance. For source and runtime model distinguish original from fitted/retargeted/baked output. Never overwrite the only source file or claim a procedural pose is mocap.
- Inspect actual game output across appropriate cameras, motion and lighting, with gameplay performance constraints. A concept, lab screenshot or single frame does not prove a full animation. Record test and limits.

Maintenance: update this brief and the character or environment's detailed asset card when the author changes a design. Keep original images and art references intact. Log model paths, processing/export tool, runtime target and verification. Place new images under the relevant concept/reference folder with a local README. Add source links to Story and Game Bible when design affects identity or lore.
