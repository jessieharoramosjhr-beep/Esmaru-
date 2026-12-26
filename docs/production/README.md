# Production library

[**Unfinished work and agent claims**](../unfinished-work.md) — Find open tasks, source branches, pending decisions and the latest checkpoint for each claim.

Use the discipline pages as **folders of entry points**, with links to the actual canonical files. They intentionally do not copy assets or relocate paths required by the game, build, tests or old handoffs.

| Production area | What you find |
|---|---|
| [Characters & model assets](characters.md) | Editable Blender/GLB/FBX, exported meshes, outfits, character docs |
| [Animation & rigs](animation.md) | Pose systems, skeletons, clips, scene performance, tests |
| [Motion capture & facial takes](mocap.md) | Capture tools, take data, review lab and privacy rules |
| [People & culture](people-and-culture.md) | The peoples, tongues, faith, customs, dress, how people see each other, the new peoples and the heir's time; canon briefs first |
| [Scripts, quests & cinematics](story.md) | Screenplays by character/day, scenes, story data, canon and handoffs |
| [Voice, music & sound](audio.md) | Voice lines, score, sound effects, recording research |
| [World, environments & art](world.md) | Island, maps, art, flora, fauna, research, visual standards |
| [Gameplay systems & controls](gameplay.md) | Controls, combat, systems design and implementation |
| [Engineering, builds & tools](engineering.md) | Source order, build, tools, deployment and generated files |
| [QA, tests & validation](testing.md) | Playtest scripts, screenshots, reports and reproduction |
| [Archives & storage](archive.md) | Storage audit, legacy releases, retention and safe cleanup |

- [Complete file inventory](inventory/README.md) — every indexed tracked path, including files not in a curated guide.
- [Branch map](BRANCHES.md) — one place to find work stored on a different branch; check the branch before opening or editing.
- [Work handoff](HANDOFF.md) — organization decisions, verification and remaining work.

## Filing rules for new work

| Kind of file | Canonical home / rule |
|---|---|
| Editable character model, rig, outfit, textures | `source/characters/<character>/`; retain original submissions in the script library as instructed by AGENTS.md. Existing Lisuna fitted concept files remain in `docs/concepts/lisuna/` because her exporter reads that location. |
| Runtime mesh, compressed textures, rig exports | Existing `game/characters/<character>/` or `game/models/<character>/` path; update exporters and all consumers before any path migration. |
| Raw mocap or private actor video/landmarks | Outside the public Git repository. Keep private capture data with the owner; link only approved derived take notes and processed animation data. |
| Mocap tracking/retargeting code | `tools/mocap/`; runtime take data and pose layers use `source/main/` in load order. |
| Screenplay, supplied story document, dialogue review | `script` branch, `docs/scripts/<perspective>/<day>/<scene>/`; follow the script-library README and original manifest; narrative implementation stays in the playable branch. |
| Design brief / research / scene handoff | Existing `docs/` topic, `docs/plans/` or `docs/research/`; curated current briefs are on the documentation branch. |
| Voice / music / SFX | `game/audio/voice/<character>/`, `game/audio/music/<collection>/`, `game/audio/sfx/`; keep credits and manifest together. |
| Game logic | `source/main/` ordered pieces; independent modules in `source/`; check `source/main/INDEX.md` and CLAUDE.md. |
| Test, screenshot, import report | `tests/<feature>.cjs`, `qa/<feature>/`, `validation/<character-or-feature>/`; keep useful baselines and evidence. |

Use lowercase kebab-case for new ordinary files/folders; preserve source asset filenames and utility conventions where tools require them. Use stable scene identifiers, never names like final-final. Don't duplicate originals to make a directory look complete. For branch-only assets, link to the existing branch rather than copying or merging unfinished gameplay. Stage the file, update the matching guide/handoff, run `python3 tools/catalog-repo.py`, then stage and commit the updated generated inventory. See [root agent instructions](../../AGENTS.md).
