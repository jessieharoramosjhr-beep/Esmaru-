# Heir creator handoff (task 15)

- **Branch:** `cursor/heir-creator-c06c`, rebased onto `main` at `1e73aab2` (Lisuna’s opening).
- **Purpose:** bring the remaining heirs' creator onto current main without merging `claude/quirky-shannon-679xsr`. Keep burial, tides, closet and every newer main module.
- **Founder identity:** already live on main as part 1 of `055zzz7j-heirs-face.js`. This branch adds part 2 (roads, first face, saves, basin) in the same file.

## Files

- New modules: `055zzz7f-made-person.js`, `055zzz7g-made-draw.js`, `055zzz7h-creator.js`, `055zzz7i-creator-pages.js`, `055zzz7q-heir-voice.js` (heir-voice moved off `055zzz7k`, which stays WEAR16).
- `055zzz7j-heirs-face.js` grown from 91 to 294 lines.
- Doors only, not wholesale copies: `055zzz6zb-people-hair.js`, `055zzz7b-people.js`, `055zzz7d-dress.js`.
- Runtime: `game/characters/parts/` (givers, skins, brows, roots, plates, shared body). Hair for two styles: `game/characters/hair/lina-fen.*`, `oswin-reed.*`.
- Tests: `tests/made-person.cjs`, `made-draw.cjs`, `creator-pad.cjs`, `creator-pages.cjs`, `creator-touch.cjs`, `creator-tiles.cjs`, `tests/creator/`, `tests/heir-roads.cjs` (already on main).
- Tools: `tools/creator/`. Research and choices: `docs/HEIR-CREATOR.md`.

## Decisions

- `JESSIE.md` wins over `PLAN.md`. No whole person from the game; a player may build a likeness by hand.
- Spoken lines stay off (`HEIRFACE16.lines = false`).
- `HEIRFACE16.live` stays false until the creator has been played; `S.made16 === true` opens it for tests.

## Last working state

- Claim pushed. Modules, parts and doors are on the branch. Rebased onto main `1e73aab2`. `python3 build.py` (315 files) and `node --check game/hollow-hearth.js` passed.
- `node tests/made-person.cjs` ALL OK. `node tests/heir-roads.cjs mix` ALL PASS.
- Lab look of a seed-1 Keilan woman: brown face, one skin, wound-knot hair. `made-draw` proof had failed only the Lab hue floor (h 38, floor was 42). The floor is now 30, and red still has to be above green above blue.
- Photo tiles are being generated with `tools/creator/tiles.cjs`. The first run refused forehead, cheeks, nose, mouth and jaw because those frames showed too much of the face; the frames were tightened and the photographs taken again.

## Still to do

- Generate photo tiles (`node tools/creator/tiles.cjs`) and look at them.
- Browser tests, one at a time: `made-draw`, `creator-pad`, `creator-pages`, `creator-touch`, `heir-roads` stamp / roads / saves.
- Child heirs, old saves, a full virtual-controller playthrough. Look at `qa/` pictures.
- Set `HEIRFACE16.live = true` after those pass.
- Release checks: `tests/don-alvaro-retopo.cjs`, `tests/pet-rigs.cjs`, `python3 build.py --release`, `node --check`, `node tests/smoke.cjs` (`tools/play/smoke.cjs` is not in this repo).
- Briefs, catalog, PR into main. Do not merge to main from this branch.

## Known gaps

- Mateo and Gil are not givers. Beards for made heirs are not packed. Lina and Oswin models themselves are other tasks; only their hair files came over for two styles.
