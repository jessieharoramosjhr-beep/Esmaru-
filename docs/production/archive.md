# Archive, storage and cleanup candidates

[Production library](README.md)

Snapshot 2026-12-21, main at `45dbebd59df23ed0a4ecc362581be53f85bbe76b`. Values are uncompressed Git tree blob sizes, not packed repository history, LFS payloads or download size. No files were deleted.

| Folder | Files | MB (decimal) |
|---|---:|---:|
| source | 245 | 349.45 |
| game | 465 | 242.79 |
| qa | 246 | 202.67 |
| docs | 97 | 93.25 |
| root | 12 | 4.39 |
| validation | 29 | 1.53 |
| tests | 121 | 1.05 |
| tools | 36 | 0.27 |
| .github | 1 | 0.00 |
| **Total** | **1252** | **895.41** |

## Cleanup review

| Candidate | MB | Recommendation |
|---|---:|---|
| [qa](../../qa) screenshots/contact sheets | 202.67 | Most promising review area. Retain handoff-linked images, baselines, regression evidence and approved shots. Archive identified obsolete captures only after approval. |
| [Esmaru-sound-update.zip](../../Esmaru-sound-update.zip) | 4.23 | Historical package; compare contents with current audio and preserve an archive before removal. Contents not inspected. |
| [source/characters](../../source/characters) | 306.81 | Valuable editable models, including distinct body-weight variants. No deletion recommendation. |
| [game/characters](../../game/characters) | 105.80 | Meshes, fallback and ASTC textures serve different devices. Keep until importer/exporter and runtime references are verified. |
| [game/audio](../../game/audio) | 102.17 | Review older collections only after checking manifests and live references. Keep attribution. |
| Identical content at distinct paths | 0.26 | Git already shares identical blobs; deleting the paths gives little Git object savings and can break URLs or builds. |

## Largest QA groups

| Path | MB |
|---|---:|
| [qa/lisuna-cinema](../../qa/lisuna-cinema) | 35.49 |
| [qa/lisuna](../../qa/lisuna) | 19.67 |
| [qa/sisters-wood](../../qa/sisters-wood) | 15.95 |
| [qa/alvaro-body](../../qa/alvaro-body) | 15.36 |
| [qa/caves-play](../../qa/caves-play) | 11.22 |
| [qa/first-touch](../../qa/first-touch) | 10.08 |
| [qa/pale-bite](../../qa/pale-bite) | 8.02 |
| [qa/hunger-body](../../qa/hunger-body) | 6.27 |
| [qa/alvaro-outfit](../../qa/alvaro-outfit) | 6.13 |
| [qa/alvaro-combat-voice](../../qa/alvaro-combat-voice) | 6.03 |
| [qa/dev-tools](../../qa/dev-tools) | 5.92 |
| [qa/caves-look](../../qa/caves-look) | 5.86 |

## Largest individual files

| Path | MB |
|---|---:|
| [source/characters/man-base/man-max-weight.blend](../../source/characters/man-base/man-max-weight.blend) | 31.23 |
| [docs/concepts/lisuna/Lisuna.blend](../../docs/concepts/lisuna/Lisuna.blend) | 31.04 |
| [source/flora/dragon-tree/Dragon_Tree.glb](../../source/flora/dragon-tree/Dragon_Tree.glb) | 29.26 |
| [source/characters/woman-base/woman-max-weight.blend](../../source/characters/woman-base/woman-max-weight.blend) | 27.69 |
| [source/characters/man-base/man-starved-mid.blend](../../source/characters/man-base/man-starved-mid.blend) | 27.53 |
| [source/characters/man-base/man-starved.blend](../../source/characters/man-base/man-starved.blend) | 22.83 |
| [source/characters/woman-base/woman-starved.blend](../../source/characters/woman-base/woman-starved.blend) | 20.99 |
| [source/characters/woman-base/woman-starved-mid.blend](../../source/characters/woman-base/woman-starved-mid.blend) | 20.67 |
| [source/characters/man-base/man-base.blend](../../source/characters/man-base/man-base.blend) | 15.87 |
| [source/characters/don-alvaro/outfit/medieval_outfit.fbx](../../source/characters/don-alvaro/outfit/medieval_outfit.fbx) | 10.91 |
| [source/characters/lolo/Lolo_Rigged.blend](../../source/characters/lolo/Lolo_Rigged.blend) | 10.66 |
| [game/hollow-hearth.js](../../game/hollow-hearth.js) | 10.52 |
| [source/characters/don-alvaro/Don_Alvaro_2K.glb](../../source/characters/don-alvaro/Don_Alvaro_2K.glb) | 10.35 |
| [source/characters/don-alvaro/hairpiece.glb](../../source/characters/don-alvaro/hairpiece.glb) | 10.34 |
| [source/characters/cheto/Cheto.glb](../../source/characters/cheto/Cheto.glb) | 10.26 |
| [docs/concepts/lisuna/Lisuna.glb](../../docs/concepts/lisuna/Lisuna.glb) | 10.10 |
| [source/characters/woman-base/woman-base.blend](../../source/characters/woman-base/woman-base.blend) | 9.64 |
| [source/characters/cheto/Cheto_Rigged.blend](../../source/characters/cheto/Cheto_Rigged.blend) | 9.46 |
| [source/characters/sofia/Sofia_Rigged.blend](../../source/characters/sofia/Sofia_Rigged.blend) | 9.16 |
| [docs/island/Esmaru-1440s-Island-Expansion-Brief.pdf](../../docs/island/Esmaru-1440s-Island-Expansion-Brief.pdf) | 8.50 |

## Exact identical blob groups

- 7048 bytes each: [game/audio/music/Gogodze-CC0-license.txt](../../game/audio/music/Gogodze-CC0-license.txt) · [game/audio/music/VCSL-CC0-license.txt](../../game/audio/music/VCSL-CC0-license.txt)
- 1151 bytes each: [game/audio/music/conscience12/CREDITS.txt](../../game/audio/music/conscience12/CREDITS.txt) · [game/audio/music/current/CREDITS.txt](../../game/audio/music/current/CREDITS.txt)
- 3227 bytes each: [game/canoe-motion.js](../../game/canoe-motion.js) · [source/canoe-motion.js](../../source/canoe-motion.js)
- 184 bytes each: [game/characters/mantecas/roughness.png](../../game/characters/mantecas/roughness.png) · [game/characters/sofia/roughness.png](../../game/characters/sofia/roughness.png)
- 11734 bytes each: [game/coast-hazards.js](../../game/coast-hazards.js) · [source/coast-hazards.js](../../source/coast-hazards.js)
- 155337 bytes each: [game/images/esmaru-cover-1.0.jpg](../../game/images/esmaru-cover-1.0.jpg) · [game/images/opening/13-title.jpg](../../game/images/opening/13-title.jpg)
- 7641 bytes each: [game/neighbourhood-stories.js](../../game/neighbourhood-stories.js) · [source/neighbourhood-stories.js](../../source/neighbourhood-stories.js)
- 25880 bytes each: [game/plant-life.js](../../game/plant-life.js) · [source/plant-life.js](../../source/plant-life.js)
- 205 bytes each: [game/play-esmaru-v1.html](../../game/play-esmaru-v1.html) · [game/play-esmaru-v110.html](../../game/play-esmaru-v110.html)
- 4486 bytes each: [game/sfx-bank.js](../../game/sfx-bank.js) · [source/sfx-bank.js](../../source/sfx-bank.js)
- 5425 bytes each: [game/sfx-catalog.js](../../game/sfx-catalog.js) · [source/sfx-catalog.js](../../source/sfx-catalog.js)
- 8072 bytes each: [game/store.js](../../game/store.js) · [source/store.js](../../source/store.js)
- 5209 bytes each: [qa/first-touch/story-01.png](../../qa/first-touch/story-01.png) · [qa/first-touch/story-03.png](../../qa/first-touch/story-03.png) · [qa/first-touch/story-04.png](../../qa/first-touch/story-04.png) · [qa/first-touch/story-05.png](../../qa/first-touch/story-05.png) · [qa/first-touch/story-06.png](../../qa/first-touch/story-06.png) · [qa/first-touch/story-07.png](../../qa/first-touch/story-07.png)

## Historical release packages and notes

- [README-v1.10.txt](../../README-v1.10.txt)
- [HANDOFF-Esmaru-v1.10.md](../../HANDOFF-Esmaru-v1.10.md)
- [MOBILE-AUDIO-HANDOFF.txt](../../MOBILE-AUDIO-HANDOFF.txt)
- [PACKAGE-CLEANUP.txt](../../PACKAGE-CLEANUP.txt)
- [Esmaru-sound-update.zip](../../Esmaru-sound-update.zip)
- [mobile-audio-manifest.json](../../mobile-audio-manifest.json)
- [source-baseline.json](../../source-baseline.json)

Keep historical paths until usage and retention are confirmed. Never rewrite Git history or delete branches to reclaim storage. The two tracked MP4s are runtime opening videos, not raw mocap; original capture footage intentionally stays private outside Git.
