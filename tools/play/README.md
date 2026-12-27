# One running game, driven by small scripts

- `PORT=7801 SEED=7 node tools/play/live.cjs` starts the real game on the virtual Xbox controller and says `READY on 7801` after two to four minutes. `MODE='First Light'` is the Story as Mateo. It runs the build as it was when the page loaded.
- `curl -s --data-binary @script.js http://127.0.0.1:7801/` runs a script in it. A script may use `page`, `G(code)` and `J(expression)` (inside the game's closure), `step(frames, code, hz)`, `axis(a, v)`, `down(button, on)`, `log(...)`, `store` (kept between scripts), `errors`, `fs`, `path`.
- `tests/step-clock.js` is loaded for you: `window.__hold()` stops the clock, `__step(n)` moves it on exactly, `__blind(true)` switches drawing off so that seconds of play go fast.
- Set `DR.level=0` before judging a picture. To put the camera somewhere, replace `cinematicFrame69` (see `tests/standing.cjs`).
- Stop it by its own process number. At most two browsers at once on four cores.

`smoke.cjs <repository> [picture.jpg]`: does this build start? The Story, Lisuna awake, a push on the stick, no page errors.

`shots/`: the tools the walking camera (`HH.shots16`) was made with. Send `lib.js` first; it puts a player who steers by the picture and a filming loop into `store`
(`store.to('dara')` jumps to a walk, `store.film({name, ...})` makes a contact sheet in `<temporary folder>/esmaru-shots/<name>/`). `relib.js`, `tight.js` and `probe.js` ask why the lens had no room.
They were working tools: read them before use.

## `in-live.js`: a test inside the game that is already open

Starting the game takes about three minutes on a small machine. While a test in `tests/` is being repaired it can run in the game `live.cjs` has open:

    (echo "const TEST='standing.cjs',ARGS=[];"; cat tools/play/in-live.js) | curl -s --data-binary @- http://localhost:7801

Lines also go to `/tmp/in-live.log` as they come. What one run leaves in the page is still there for the next (a villager still angry, a player still squared up), so the result that counts is the test's own run from a fresh start.
