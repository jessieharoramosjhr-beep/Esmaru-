# Repository organization handoff

Purpose: Jessie asked to organize the files, prevent agents missing creative information and create living Game Bible, language, art, scripts and other briefs. The organization branch starts from the latest gameplay/first-light-landing commit 2205c61; main has not been changed.

Current approach: keep existing source, runtime, asset and detailed document paths, since many are referenced in code, tests, build/export tools and handoffs. Add a unified topic library, living briefs, searchable text companions for supplied binary briefs, per-document maintenance rules and full file catalog. Do not duplicate authoritative facts; sources remain linked, and original files remain unchanged. This is documentation only.

Next: verify original brief bytes, source modules and runtime assets are unchanged; confirm links and every pre-existing tracked file is in the catalog; validate local README instructions and the branch diff. Push each coherent checkpoint and verify remote ref. Do not publish main or claim a gameplay test from a documentation check.

## First checkpoint — living briefs and full library

Created a root README and creative index; ten living briefs (including decisions); seven searchable archival source companions; scoped instructions for major folders; per-document maintenance notes and complete role/action catalog covering 1,148 tracked paths including new documents. The original PDF/DOCX files and all code, runtime paths, binaries and generated data are untouched. A static check of the staged tree found zero missing local link targets and exact catalog/path equality; git diff --cached --check passed. The staged changes are exclusively Markdown/text, no removed or renamed original paths. No game regression was run because the work does not change game assets or code. The original supplied briefs were opened and inspected before writing the current versions.

## Follow-up — keep future indexes accurate

The first checkpoint is pushed as 351fd55 on docs/repository-organization. Added a read-only documentation integrity checker (tools/check-docs.py), and made it part of the root documentation workflow. New catalog total: 1,149 files.

Verification: checker passes on 1,149 staged paths. A temporarily staged uncataloged file was correctly rejected (exit 1), then removed; the clean check passed again. No runtime/gameplay files changed.


## Checkpoint, 19 Dec 2026 — gameplay merged in

Branch docs/repository-organization. Merged gameplay/first-light-landing at 11ca403 (no rebase; merge commit 015ee3f). It brings the cinema layer, the talk on the way, the coursed fold wall, the first encounter and close combat, with their docs, tests, QA and the updated PDF/DOCX briefs.

- **Conflicts:** four, all a maintenance header beside new text (LISUNA-DAYS, LISUNA-HANDOFF, MISSION-CRAFT, briefs/README.txt). Both sides were kept.
- **Catalog:** 36 new paths, 1,185 in all.
- **Searchable briefs:** the six that changed were regenerated, each with its new SHA-256. Mainland Peoples is unchanged. Contributor labels are normalized as before. The PDF companions keep the layout text, so their diffs are larger than their real changes.
- **Statements corrected:** the briefs README, the index and the companions README had said that the supplied briefs never change. Gameplay updates them with new release sections, so the text now says to regenerate the companion whenever its original changes.
- **Verification:** `python3 tools/check-docs.py` passes. No game code changed on this branch.

**Not done yet (next agent):**
1. Merge gameplay/first-light-landing again once the Pale bite (055zzzd, `PALEBITE16`) lands there. Catalog the new paths: `source/main/055zzzd-the-bite.js`, `tests/pale-bite.cjs`, `tests/pale-bite-play.cjs`, `qa/pale-bite/*`. Then add the maintenance header to the five new docs: CINEMATIC-EMOTION, FIRST-ENCOUNTER, LISUNA-MISSION-PASS, PALE-BITE, ROCKSTAR-STANDARD.
2. Bring the living briefs up to date:
   - **DECISIONS:** the 18 Dec rows for the mission bar, raw emotion, the Pale infection (Jessie's rules) and the required first encounter, and the open Pale questions. The fever row still says "not yet implemented".
   - **GAME-BIBLE:** the infection paragraph, plus links to the new docs.
   - **STORY-SCRIPT:** Follow the Castilian (11A) between Three nights and the rewind, and the fever thread.
   - **GAMEPLAY-BRIEF:** the bite, the Y list, the missions, and the sidestep and counter.
   - **DEVELOPMENT-BRIEF:** the refs, and the status of the fever, which is now built.
3. Rerun the checker, push, and verify the remote ref. Do not merge into gameplay or main without Jessie.

## 20 December 2026 · Day 2 continuity

[S] Jessie supplied [The Sisters](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters) and confirmed the order, refuge and point of view. The editable guide now reflects gameplay through 5385eb5. Read the [current implementation handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/docs/THE-SISTERS.md) for the tests and review gates. The original Word file and its dialogue sheet live on script. Preserve those originals when updating this guide. No runtime changes or branch merge in this library update. Run python3 tools/check-docs.py after staging.
