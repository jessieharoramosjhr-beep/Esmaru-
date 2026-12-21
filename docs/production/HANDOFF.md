# Repository organization handoff

Date: 2026-12-21. Work branch: `docs/production-navigation-2026-12-21`, based on main at `45dbebd59df23ed0a4ecc362581be53f85bbe76b`.

Purpose: give people and agents a discipline-first map of canonical files (characters, animation, mocap, story, audio, world, gameplay, QA and archives), exhaustive file inventory and cross-branch inventory. Preserve source/runtime paths because build, asset URLs, tests, capture privacy and handoffs depend on them.

Changes: root README, agent navigation, production guides, catalog generator, branch-only paths, storage audit. No gameplay, asset contents, exports, existing QA or history changed. Existing script and documentation branches remain untouched.

Validation: verify guide links against the resulting Git tree; verify pre-existing blob IDs except root AGENTS.md; check inventory coverage and reproducibility. No runtime change or gameplay certification. Update guides and inventory when staging new files; review cleanup candidates before deleting anything. Deeper path migration needs a separate checked change to import/export tools, tests, cache and runtime references.
