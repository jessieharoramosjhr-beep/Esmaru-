# Don Álvaro — Meshy body integration prototype

**Maintenance — [Art Brief](briefs/current/ART-BRIEF.md), [Development Brief](briefs/current/DEVELOPMENT-BRIEF.md).** Mark prototype/legacy evidence; current appearance and source export supersede older assumptions. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

This earlier silhouette prototype is superseded for the visible founder by the supplied full body and hairpiece. See [current integration notes](ALVARO-APPEARANCE.md). It remains a loading/error fallback and is skipped once `ALVARO_MESH.ready` is true.

Source: user's Meshy_AI_Character_Reference_Sheet_20261213_generate.fbx. Original: 497,893 vertices and 995,786 triangles, no skeletal deformers detected. The uploaded mesh was decimated locally to 12,000 vertices / 24,000 triangles (OBJ), but neither binary source nor OBJ has been transferred to this branch.

This branch contains a source-measured torso/arm silhouette fit applied to the existing MakeHuman body, not a replacement mesh. It deliberately preserves the original topology, joint positions, facial seam, hair, garments and skin/eye/hair DNA, and targets only the canonical male founder. No changes to heirs or other NPCs are intended. The canonical skin is [0.66, 0.50, 0.36], short hair color index 0, eye index 3 and no beard (CAST_SPEC112).

Local isolated test: `node tests/don-alvaro-retopo.cjs` passed with a synthetic mesh; syntax check passed. No actual game build, character lab render, animation test or phone test was performed. This branch is source-only and the playable bundle has not been rebuilt.

Remaining work for the requested full mesh replacement:
- Import optimized Meshy asset; remove its head and modern clothing geometry as appropriate, preserve the actual body surface.
- Register against native MakeHuman shoulder/elbow/wrist/hip/knee/ankle landmarks and exact neck seam. Transfer native skin weights, preserving the engine's two-influence, 56-bone representation; preserve native facial mesh, hair, expressions and game palette.
- Reconcile exposed skin, clothes generation and first-person arms; ensure any unsupported source region uses the native body.
- Rebuild with python build.py (esbuild required). Test character lab closeups, walking, crouching, swimming, combat, clothing changes, save/reload, founder-only scope, and iPhone performance before merging.
