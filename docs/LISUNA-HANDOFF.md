# Lisuna opening handoff

Continue on `gameplay/first-light-landing`. Read AGENTS.md, CLAUDE.md, LISUNA.md and LISUNA-FIRST-NIGHT.md. Push each working checkpoint to this branch. Leave unrelated QA captures alone. No Blender Bridge.

The checkpoint rule is in both root instruction files. It applies to all agents on branches containing that change.

## Current state

- Through d6a568f, the captured gait and shoulder carry changes passed movement and virtual Xbox checks. The carry screenshot uses a level test fixture. The Lisuna shots are from the generated campaign island.
- 8c3b6d6 adds the travel and save helpers to 055zzzb and 052. They are not wired to choices yet. Start at end(warning) in 055zzz6. Keep the player in Lisuna's body after leaving cover. Route her to the homecoming lamp, Ralena, Asha and Ivo before offering the switch. Her friendship, desire to find her father and fear of the ship should affect the choices. Never announce Aulinai's fate.
- travel(id,goal,hint,done) accepts lamp, home, weaver or ridge. Set chase while it owns input. At arrival it restores founder DNA before done(exposed). Only save from dialogue after restore, via island.checkpoint({leg,story}). Read the pending checkpoint in play() and resume that leg. Preserve the founder's spawn. No inventory changes on a retry.
- Slow the existing narrated film and retain its music. Link the dawn objective to the path Lisuna just took and carry her decisions into first contact. Keep older saves and the pre-chapter skip working.

## Verification

Rebuild with `ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py` if esbuild is not on PATH. Check the generated bundle with `node --check game/hollow-hearth.js`. Run `node tests/low-run.cjs`, `node tests/lisuna-shore.cjs`, `node tests/lisuna-warning.cjs` and `node tests/first-strand.cjs`.

Run one Chromium test at a time from the repo root. Use `CHROME=/usr/bin/chromium node tests/lisuna-night.cjs` and repeat with SECRET=1 or LOST=1. GAIT=1 exercises low running. SHOTS=1 renders selected frames. Update the test after the warning choice for new legs. Check the HUD, controller, retries and resume on generated islands. The browser test normally suppresses unrelated draws for software rendering. It passes through Gamepad API input and uses a position fixture for the later body discovery. Do not call it physical pad testing.
