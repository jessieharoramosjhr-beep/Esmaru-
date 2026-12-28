# Esmaru — Living development and handoff brief

**Reference snapshot: 18 December 2026.** Main was a21063a; gameplay/first-light-landing was 2205c61 (one commit beyond main). Always recheck current refs before work. This documentation branch may contain newer organization-only commits; do not describe them as deployed gameplay.

## Current priority

**28 Dec opening plan (not built):** [task 73](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/plans/ROCK-AND-WALK-HOME.md) is for Jessie to assign, with three review stops (rock, menu, fast/slow loading walk), followed by [Four Doors (71)](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/scripts/lisuna/day-01/four-doors/README.md). No unapproved implementation. Measure the real [iPhone 13 Home Screen app](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/IPHONE.md) from menu to smooth gameplay before choosing live or recorded walk; a Chromium phone layout is not hardware evidence. Use a separate test profile, never the active save. The status question must have a named trigger before Day 2; verify new-game both answers, save/reload before and after, and old answer persistence. Check the [current work sheet](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/unfinished-work.md) for claims: task 59 remains branch-tested, and 58 is assigned after 59 ships. Do not take either as housekeeping.

**27 Dec:** start at [Production library](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/production/README.md) and [Unfinished work](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/unfinished-work.md); check active claims before editing. [Story-start integration](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/finish-five.md#03--story-start) (1.14.12) fixed the no-valid-shore fallback as well as skipping the opening film; all 17 landing scenarios passed and the second integration passed virtual B, Continue and phone-layout start on seed 292410118. Older Mateo saves remain Mateo; no physical-device sign-off. Verify deployment and do not reset the user's save. Mission-walk framing is live from 1.14.16, with View returning to first person; this is not general third-person play. The separate Two Steps Out replay-to-title claim is not a retest of the paused leave-both/Soren issue.

### Historical checkpoint (18–19 Dec)

Read [LISUNA-HANDOFF.md](../../LISUNA-HANDOFF.md) in full. The docs branch carries the earlier gameplay checkpoint; do not assume every feature described here is in that checkout. Main contains the first encounter and Lisuna reaction release. The [gameplay controller follow-up](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/c6551da6abbd898e999bbc516bf79e7633fb82dc/docs/CONTROLLER-FOLLOWUP.md) covers the encounter from ambush to refuge and the old bite system’s two successive blood treatments (superseded by the 22 Dec cure correction) and death choice. Full campaign, actual Continue reloads, phone playback and physical-controller performance remain unverified.

- Repeat real Continue from search save, seed 905357006; verify position, first oar, split Mateo film, Asha abandonment and Dara disclosure. The fixture command does not replace a real Continue test. Follow exact handoff commands. If a run stalls, report seed, last prompt and location; do not count a timeout as pass.
- Inspect the rope in motion and Asha/Lisuna doorway eyelines. Free interval still pauses daytime villagers. New Keilan lines awaiting approval and recordings.
- Full regression: story, eagle-eye, smooth-frame, dragon-tree (one heavy browser test at a time). Keep old saves working. Actual iPhone/controller and sustained performance remain device checks.

## Repository working map

- [Root agent instructions](../../../AGENTS.md) and [existing development standards](../../../CLAUDE.md) govern all changes.
- [Readable source index](../../../source/main/INDEX.md), [source guide](../../../source/README.md), [runtime guide](../../../game/README.md). Main modules load in filename order. Build with python3 build.py and esbuild; check generated game/hollow-hearth.js. Never move/rename runtime or source paths casually.
- [Story data](../../../game/story/README.md), [tools](../../../tools/README.md), [test catalog](../../../tests/README.md), [QA](../../../qa/README.md), [validation](../../../validation/README.md).
- [Full file catalog](../../catalog/README.md), [release archive and active handoffs](../../handoffs/README.md), [Original development](../source-text/development.md), [DEV-TOOLS](../../DEV-TOOLS.md), [TEST-CRASH](../../TEST-CRASH.md), [IPHONE](../../IPHONE.md).

## Checkpoint rule

A handoff must name the branch, commit, objective, completed and unfinished changes, decisions and sources, exact commands, observed results (fixture vs real/browser/device), QA paths and next steps. As each coherent piece is finished, include its source, tests, affected living brief and handoff in the same commit and push the working branch; verify the ref. Keep unrelated edits out. Only fast-forward main when Jessie explicitly asks. Do not publish or claim a new playable release for a documentation-only change.

Maintenance: update this summary if priority/ref status changes and put task-specific evidence in its handoff. Update catalog entries when paths change. Read the appropriate creative brief before changing story, designs, language, gameplay or audio; no second canonical record in an unlinked file.
