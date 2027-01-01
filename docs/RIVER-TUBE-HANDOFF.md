# The caves under Lisuna's village: handoff

Work sheet row 100, branch `claude/happy-thompson-z42r7k`, since 31 December 2026. What is known of such caves and what is ours: [RIVER-TUBE.md](research/RIVER-TUBE.md), [THE-DEAD-IN-THE-CAVES.md](research/THE-DEAD-IN-THE-CAVES.md), [CAVE-VILLAGES.md](research/CAVE-VILLAGES.md). How caves are carved and drawn: [CAVES.md](CAVES.md).

**Area:** the long river tube from the chamber at 216, 228 down to 121, 120. The chamber and the mouth at 212, 256 belong to row 99, the river's head 131, 139, the spring 145, 138 and the lower end to part 4, how caves sound to row 60.

**What Jessie asked for:** what would be there, its plants, its animals, and the realism of the village (31 Dec); a small village of three or four houses in it; its own Pale Ones, of the water; skeletons throughout all the caves, from real photos, many of them fresh (1 Jan); the Pale eating each other as a last resort (a yes, 1 Jan).

## What stands where

| What | Where in the code | State |
|---|---|---|
| The rock: one smooth skin over the carved cells, lit only by what burns or falls in | `055zzs-cave-rock.js` (`CAVEROCK16`): `field`, `floorAt`, `dayAt`, `natural`; shade under things `uOc` | done |
| The hall beside the stream, its pool, the hole in its roof | `hall()` in `055zzr-caves.js`, **terrain 9, new games only** (`HH_TV` in `009`) | done |
| Daylight through the hole: patch of sun, beam, bounce, night | `055zzzzzzzzu-deep-dark.js` (`HH.deep16`, `DAY`, `TUNE`) | done |
| The rim of a hole and of every mouth: two skins cross there, this one and the island's | `055zzzzzk-cave-mouths.js` (`MOUTH16`, `uSky`), `throat` in `055zzs` | done; `MOUTH16.lining` must be `true` |
| Three homes and a fallen ring, hearth, jars | `055zzzzzzzzy-cave-homes.js` (`HH.caveHomes16`) | done |
| A torch that is a torch: bound pine, fire, its light | `tools-in-hand`, `TORCH16` | done; the burning brand without a torch is still a flame without wood |
| Skeletons: real proportions, five poses, dry, in soil, in the river, fresh | `055zzzzzzzzw-the-bones.js` (`HH.dead16.lay`), `055zzzzzzzzx-tube-dead.js`, `game/models/bones/`, `tools/caves/bones.py` | done; any cave may call `lay` |
| Roots, mats on the walls, cockroaches, shrimps | `055zzzzzzzzv-tube-life.js` | done; see below |
| The river's head cave | `055ze-river-head-cave.js` | mended where the stream passes |
| The water Pale | [`source/unfinished/055zzzzzzzzz-water-pale.js`](../source/unfinished/055zzzzzzzzz-water-pale.js) | **written, never yet seen or played**, not in the game; see below |
| The Pale eat each other | not built | after that; the rule is in [PALE-FEEDING.md](PALE-FEEDING.md) |

## The water Pale

Jessie, 31 Dec: "they're like gonna be like water pale ones. Like they're gonna be really good with swimming. Navigating dark spaces. Like they are gonna be crazy."

**What they are.** Five on a computer, three on a phone: one hangs in the hall's pool with only brow and eyes above the water, two sit in the homes, one goes up and down the stream, one squats on a bank. They are made at random like every Pale One (row 99's `PALEMADE16`), washed: no dust, little blood, flat wet hair, white eyes.
They hear and do not see. Water is louder than rock, running louder than walking, crouching nearly silent. They click their tongues and find whoever stands clear of the wall; whoever stands still with the back to the rock is not found. They go to where you were last heard. In the water 2.5 m a second, on land 1.9. A lit torch drives them under.

**Where it lies.** In `source/unfinished/`: the module; `055zzzzzz7-strokes.js`, the real file plus two ways to swim (`glide`, `hang`); `water-pale/pale-made.patch`, four lines for row 99's `055zzzzzzze-pale-made.js`. It does nothing until `PALEMADE16` and `HH.paleMouths16` are in the game.

**Next steps.**
1. When row 99's people are on `main`: `git apply source/unfinished/water-pale/pale-made.patch`, then the studio or the bench with `UNFINISHED=055zzzzzzzzz-water-pale.js,055zzzzzz7-strokes.js`.
2. Look at each: `hang` (are the eyes at the surface?), `glide` (feet and hands under water, 88 cm deep), the way from one to the other, getting up out of the water, the seats in the homes (`seatAt` uses `_ch.gap` and `_ch.r`).
3. Play: be heard, stand still, back to the rock, torch, a strike in the water and on land. The numbers in `listen` and `think` are guesses until then.
4. A controller test with pictures in `qa/water-pale/`, their few lines in Keilan through the checkers, the phone's three, then `git mv` to `source/main/`.

## Tests

**Use `SEED=905357006`.** On some other islands the tube nowhere runs under the river, and `caves-carve` then says "0 columns", which is no fault.

`SEED=905357006 node tests/river-tube.cjs` plays the hall on the controller (`PART=homes` or `PART=light` for a part), pictures in `qa/river-tube/`. `node tests/the-bones.cjs` shows the skeletons, pictures in `qa/the-bones/`.

## Traps

- **A new terrain is for new games only, and it must be final when it goes out.** A world that was begun with terrain 9 keeps the shape it had then.
- **The sun stands highest at `tod` .3, not .5;** the deepest night is .8.
- **`setB` refuses cells that were built.** Whoever takes an old wall away while the island is made writes the cell directly and adds it to `changed`.
- **The lining of a mouth is found by its very text:** if you change the first line of the terrain's shader in `055zzzz…`, look whether `MOUTH16.lining` is still `true`. When it was not, a black jagged sheet hung in every mouth.
- **What the island draws below the level of the sea is tinted like the sea.** So the seam between the two skins lies as high as it can.
- **Offers of the button know no height.** Underground it offered to burn the grass ten metres above; `below()` in `055zzk` stops that one. Others may remain.
- **Clay stands only on level floor:** `put` looks for a flat spot and leaves the thing out where there is none.

- **The cut of the lining at a land mouth:** at 2.9 m in, its pale end stood in the mouth like a pipe; at 5.2 the sky showed through from inside; 4.4 is between. Row 99 is rebuilding these mouths so that nothing has to be cut.
- **A torch test that fails at the burning down** usually means something else threw an error each tick. On 1 January it was the first supper, which found no place on some islands and stopped every clock (mended in `011`, `createSupper70`).

## Open

- The mouths at 212, 256 and 252, 203 from inside: the cliff's own skin is black beside the lit rock, with a hard edge. Row 99's `rim` mends it.

- Roots a little stiff; the rat's skull lies badly; no real stones among the painted gravel yet.
- Cockroaches and shrimps were not looked at close up since the light changed.
- Drips and the stream do not answer to rain yet.
- The seated skeleton's legs reach over the edge of the bank.
- The weight of single bones in the loose things has no source yet.
