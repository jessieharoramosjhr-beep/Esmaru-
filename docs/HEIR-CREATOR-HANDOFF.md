# Heir creator handoff (task 15)

- **Branch** `gameplay/heir-15`, based on 1.14.16 (`ae08b893`). The previous checkpoint is `cursor/heir-creator-c06c` at `1ba8bec7`.
- **27 Dec** The creator modules, data, tools and tests are together with the current game. The creator remains off by default. Build, syntax, made-person, heir-roads mix and 657 tile file checks passed here. The first pad run lacked WebGL. Retrying under SwiftShader. Continue with the items below.
- **Purpose:** bring the remaining heirs' creator onto current main without merging `claude/quirky-shannon-679xsr`. Keep burial, tides, closet and every newer main module.
- **Founder identity:** already live on main as part 1 of `055zzz7j-heirs-face.js`. This branch adds part 2 (roads, first face, saves, basin) in the same file.

## Checks on the current branch

- The simulated creator passed pad, touch, pages play and heir-roads page with jsdom. The pages simulation now loads the clothing fixture, page code and voice code. The simulation cannot check screen positions.
- In Chromium the first phone screen hid two buttons. The burn animation registers a global percentage named `--b`. It invalidated the creator’s length and moved the choices below the screen. The creator now has its own bottom inset. A 390 × 844 layout probe puts the last button at y 776–820. Rerun the complete browser tests including the controller timeout on the first choice.
- Browser tests use a single graphics queue. The first daughter test showed her own body in eight frames. The rest of the save and child checks, the lighting bake, world proof and controller run remain in progress. Do not open the live gate yet.

- 27 Dec, next run. The daughter remained herself in eight frames and after reload. The son kept his identity across reload too, but the sample ended after seven frames. The harness now waits for frames and closes the first context. An accelerated trial with world frames suppressed stalled on First Light, so keep drawing the handover. The creator gate remains closed while the routes run.
- The page integration check now covers age 15 (closed), 17 (no Body tab), cancellation and the basin. Those checks, founder retopology and both pet rigs pass. The controller still times out at the title in Chromium. The phone and isolated page suites need a rerun.
- Rebuilt 104 pictures with `node tools/creator/tiles.cjs face head forehead --shots 8`. Both views of all three rows pass exposure. The initial sparse comparison flagged eight close pairs across the set. Rerun the revised comparison at display size before release.

## Files

- New modules: `055zzz7f-made-person.js`, `055zzz7g-made-draw.js`, `055zzz7h-creator.js`, `055zzz7i-creator-pages.js`, `055zzz7s-heir-voice.js` (heir-voice moved off `055zzz7k` and `055zzz7q`: wear and body joints keep those numbers).
- `055zzz7j-heirs-face.js` grown from 91 to 294 lines.
- Doors only, not wholesale copies: `055zzz6zb-people-hair.js`, `055zzz7b-people.js`, `055zzz7d-dress.js`.
- Runtime: `game/characters/parts/` (givers, skins, brows, roots, plates, shared body). Hair for two styles: `game/characters/hair/lina-fen.*`, `oswin-reed.*`.
- Tests: `tests/made-person.cjs`, `made-draw.cjs`, `creator-pad.cjs`, `creator-pages.cjs`, `creator-touch.cjs`, `creator-tiles.cjs`, `tests/creator/`, `tests/heir-roads.cjs` (already on main).
- Tools: `tools/creator/`. Research and choices: `docs/HEIR-CREATOR.md`.

## Decisions

- `JESSIE.md` wins over `PLAN.md`. No whole person from the game; a player may build a likeness by hand.
- Spoken lines stay off (`HEIRFACE16.lines = false`).
- `HEIRFACE16.live` stays false until the creator has been played; `S.made16 === true` opens it for tests.

## Earlier checkpoint

- Claim pushed. Modules, parts and doors are on the branch. Rebased onto main `1a00e1e9`. Heir-voice is `055zzz7s`. `ESBUILD=... python3 build.py` (323 files) and `node --check game/hollow-hearth.js` passed.
- `node tests/made-person.cjs` ALL OK. `node tests/heir-roads.cjs mix` ALL PASS.
- `made-draw` proof ALL PASS after the lab holds one pose for the compared pictures: woman and man of parts, brown skin, nose pull inside 0.907, deep and light tone, switch off and on. Looked at `qa/creator/draw-proof.jpg`.
- Photo tiles exist and were looked at. Eyes, nose, mouth, hair, ears, brows, cheeks, jaw and chin can be told apart. Face, head and forehead sheets are still too dark to pick a shape from.
- Founder identity remains live on main as part 1 of `055zzz7j-heirs-face.js` (91 lines on main; this branch grows it to 294).

## Still to do

- Brighten the face, head and forehead photo sheets so a player can pick a shape.
- Browser tests, one at a time: remaining `made-draw` parts, `creator-pad`, `creator-pages`, `creator-touch`, `heir-roads` stamp / roads / saves.
- Child heirs, old saves, a full virtual-controller playthrough. Look at `qa/` pictures.
- Set `HEIRFACE16.live = true` after those pass.
- Release checks: `tests/don-alvaro-retopo.cjs`, `tests/pet-rigs.cjs`, `python3 build.py --release`, `node --check`, `node tools/play/smoke.cjs .`.
- Briefs, catalog, PR into main. Do not merge to main from this branch.

## Known gaps

- Mateo and Gil are not givers. Beards for made heirs are not packed. Lina and Oswin models themselves are other tasks; only their hair files came over for two styles.
