# Set aside on 28 Dec 2026, 19:55 UTC, at Jessie's word

Jessie: "continue working on the models. Wrap up everything else. Like everything else that you're doing besides this needs to be stopped." So 63 and 82 (and the caves of 60) wait. Both are free to take.

## 63, weak spots and aimed blows (`63-weak-spots.patch`)
- **State:** finished and built as a release candidate; the whole of it with its pictures is commit `` on `claude/serene-gauss-3elky8`. It was taken out of the branch afterwards so that the models can go out without it.
- **Passed on that build:** `weak-spots`, `aimed-blows`, `eagle-eye`, `smooth-frame`, `story`, `dragon-tree`; `pole-and-flesh` on the build before. `body-controls` was stopped on the way with every line so far PASS.
- **Not passed:** `one-eye` failed twice because a Pale One was hidden behind the ground (the test's fault; mended with `tests/open-ground.cjs`, not run again).
- **To finish:** `git apply docs/handoffs/63-weak-spots.patch`, `python3 build.py --release <next free>`, run `one-eye` and `body-controls`, then the sheet, `docs/HANDOFF-LIVE.md` and `main`. The page for the briefs is in already (`tools/briefs/update-2026-12-28m-weak-spots.json`).
- **Then:** the scent (`055zzzzzzzl-scent.js.wip`: `tests/scent.cjs` failed only on "a deer 18 m downwind runs", mended, not run again) and the weak spots with Lisuna's pole and bone knife.

## 82, her weight goes by her days (`82-her-weight.patch`)
- **State:** written and built, **never played**. Made on commit `b7b764dc` (the crew's and the raid's models), so apply it after those are on `main`; `INDEX.md` may need its two rows put in by hand.
- **In it:** the day-book and her bodies (`055zzzzzzzn-lisuna-weight.js`), the barley jar (`055zzzzzzzo-from-the-jar.js`), Mateo's gallop no longer counted as his own sprint (`055zzj`), tests `lisuna-weight` and `PART=jar tests/closet.cjs`. Her bodies are `game/characters/lisuna/weight.bin` and `.json`.
- **The rule and its sources:** [BODY-TYPES.md](../plans/BODY-TYPES.md), "What moves her weight". The page for the briefs: `82-brief-page.json` (not laid in yet).
- **To finish:** apply, build, run the two tests, look at the pictures (hand at the jar and the mouth), the ten questions of PERFORMANCE-MISTAKES, release.
- **To tell Jessie then:** Lisuna can't ride a horse yet (the rule is ready); Mateo's plain walking doesn't count towards losing weight.
