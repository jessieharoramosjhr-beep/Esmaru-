# Heir creator handoff (task 15)

- **Branch** `gameplay/heir-15`, based on 1.14.16 (`ae08b893`). The previous checkpoint is `cursor/heir-creator-c06c` at `1ba8bec7`.
- **27 Dec** The creator modules, data, tools and tests are together with the current game. The creator remains off by default. Build, syntax, made-person, heir-roads mix and 657 tile file checks passed here. The first pad run lacked WebGL. Retrying under SwiftShader. Continue with the items below.
- **Purpose:** bring the remaining heirs' creator onto current main without merging `claude/quirky-shannon-679xsr`. Keep burial, tides, closet and every newer main module.
- **Founder identity:** already live on main as part 1 of `055zzz7j-heirs-face.js`. This branch adds part 2 (roads, first face, saves, basin) in the same file.

## Current checks, 27 Dec

- Made-person, inheritance mix, page simulation, controller and touch simulations, founder fit and pet rigs passed. To run the page simulation install jsdom outside the game and run `node tests/heir-roads.cjs page`. The page covers 15, 17, adult, cancelling and hair at the basin.
- Rebuilt 104 photos with `node tools/creator/tiles.cjs face head forehead --shots 8`. Both views of every row passed. The earlier comparison missed small local differences by sampling only sixteen lines. Full 2×2 block coverage at display size and RMS comparison now check each angle. All 735 tile checks passed.
- Daughter and son each passed eight frames and reload. The old-save test repaired a daughter carrying founder marks and matched her again on a second load. The nine-year-old kept her parents after reloading and received the creator on turning eighteen. Dark Path showed the made face in the succession film.
- Fixed an inherited percentage in the bottom inset, a bar clipped by the game’s meter style and conflicting photo and marker classes. Navigating past the hair colour row now preserves the chosen colour. The isolated page kit passed 174 checks at three sizes.
- Retest pad from the title, phone touch targets, full controller play, draw modes, home, and First Light. Its scripted Crown notice follows the years screen and now has its own pad step. Different succession choices use fresh copies of the same world so the last succession film cannot obscure the next choice. Keep the creator gate closed until these pass.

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
