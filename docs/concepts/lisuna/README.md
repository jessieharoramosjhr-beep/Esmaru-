# Lisuna at eighteen

**Maintenance — [Art Brief](../../briefs/current/ART-BRIEF.md), [Story Script](../../briefs/current/STORY-SCRIPT.md).** Keep source assets, runtime exports, provenance and QA separate; older cameo/scale is not current native body. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](../../INDEX.md).

The source blend, static previews and docs/concepts/lisuna/Lisuna.glb (the T-pose source for tools/lisuna/rig.py; not shipped with the game) retain the fitted T-pose. The author supplied Balanced Form, Midnight Waves and lisuna-woven-warrior.blend. The costume uses the birthday concept as a projected texture. The torso was fitted under the garment and will need restoring from Balanced Form for other outfits. Scale is provisional at about 1.72 m including hair.

## Landing

The new Story loads game/models/lisuna/Lisuna-rig.glb only during the early landing. Look inland from the canoe along the route to the well. Lisuna watches nearer the crew than Ivo, who keeps his own warning and first-contact dialogue. Sustained eye contact or approaching within six blocks sends her back along the path. This is a brief appearance. She has no dialogue or player controls here. The save records her progress separately from Ivo.

The export keeps three meshes, 84,606 triangles and 20 joints. The eyes and lips are painted. Hands have wrist joints without individual finger animation. The skirt follows the hips and legs and the waves have a secondary joint. Check the armholes, side seams, hair and hem before adding new poses.

Run `python3 tools/lisuna/rig.py` at the repo root with NumPy and Pillow to regenerate the rigged file. Watch and Retreat loop using uniformly spaced keys. The game reader assumes the exporter’s mesh order, packed accessors, unsigned short indices and parent-first joint order. Run `node tests/lisuna-shore.cjs` to check the data and encounter lifecycle with a simulated route.
