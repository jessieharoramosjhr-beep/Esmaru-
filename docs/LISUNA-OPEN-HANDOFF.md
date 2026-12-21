# Lisuna · live implementation handoff

Work on `gameplay/first-light-landing`. Local worktree /workspace/lisuna-days, local branch lisuna/open-days, upstream origin/gameplay/first-light-landing. Do not overwrite the older dirty checkout at /workspace/Esmaru-. For each completed step update this file, commit its files and push `git push origin HEAD:gameplay/first-light-landing`. Verify with git ls-remote. Fetch before pushing and preserve concurrent work. No force push.

[S] Jessie asks for Ralena’s memory first, then a verified fast-forward to main, then open days on the side branch. Starting from 6d7292a, which contains the new supper skip, phone faces, Aulinai chase, all delivered recordings and the approved [memory](plans/RALENA-FLASHBACK.md) and [open days](plans/LISUNA-OPEN-DAYS.md) instructions. On docs/repository-organization read the latest docs/briefs/current/GAMEPLAY-BRIEF.md "Sharp tongue" and DECISIONS.md. Keep that library separate.

[S] Avela died before Lisuna was born. A raider cut his throat. He never turned. Only Ralena sees this recollection. See LISUNA.md §1. Preserve the seven original cue offsets and the two separate ten-second skip holds. [G] Let the older sister’s double tap echo the safe signal taught at the table. A sudden release must read as a choice to protect the unborn child. Use the two supplied whispers. The broken edit and additional sound pass are unconfirmed.

## In progress

Implement the memory in 055zzzl and supper in 055zzzk. Verify run, struggle, release, warmth, whisper and response on both branches. Run node tests/ralena-memory.cjs and the real controller tests in tests/lisuna-cinema-play.cjs with PART=memory, wave, skip, CHROME=/usr/bin/chromium and ISLAND_SEED=905357006. Repeat on DEVICE=iphone one browser at a time. Check captures before release. Build with ESBUILD=/workspace/scratch/fix-audit/build/node_modules/.bin/esbuild python3 build.py then node --check game/hollow-hearth.js. Prior controller work already landed on main in 9c911c5.

After the memory release, start at §6 of the open days plan. Research shore parties, whistling and the pole before implementing them. Supper opens Day 1. Keep the 45-minute default, carry existing save speeds, open Day 2 and Day 3 from breakfast until Mateo. Family changes dialogue only. Keep the latest distinction between detection and fighting after a whistle.
