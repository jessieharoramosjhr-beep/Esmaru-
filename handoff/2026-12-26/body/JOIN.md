## Mateo's body: photoreal in every state, 26 Dec: BUILT, not shipped yet

Asked by Jessie, 26 Dec 2026: "Fix his body model (s) to fit that photo realism". Earlier words that bind it: photorealism, "hold when you walk right up to it"; he is lean ("He looks like Arnold" was turned down); movements
natural; clothes fit and do not float; a new model, never the supplied one wrapped. What he is now, in short: `docs/MATEO.md`, section 4. Research with sources: `docs/research/BODY-ANATOMY.md` (shape and joints, skin, water, hair, hands on skin).

- **Where:** made side by side in five parts (body and shoulders, pictures of the skin, light and water, hairs and hands, linen and day clothes) and joined on `main` at f9081ef.
- **Files:** new `055zzz7q-body-joints.js` (BODYJOINT16), `055zzz7r-body-hair.js` (BODYHAIR16); changed `055zzz7l`, `055zzz7a`, `055zzz7k`, `055zzp`, `055zn`, `055zm`, `055t`, `055uz`, `055v`, `055va`, `055zzz6za`, `055zzz6zc`, `055zzzzzw`, and in `033` and `040` how his arms lie when they are bound;
  `game/characters/people/mateo*`, `skin-grain.jpg`, `game/characters/wear/mateo-*`, `game/characters/hands/*`; tools `tools/people/` (`mateo.sh`, `anatomy.py`, `paint_body.py`, `body_uv.py`, `outline.py`, `shoulder/`), `tools/hair/body.py`, `tools/hands/bake-hand.py`, `tools/wear/`.
- **Remake him:** `tools/people/mateo.sh [step]`, about 15 minutes from numbers to game files when the shoulders' poses are there already (half an hour more when not). What is in `game/characters` is what it makes, run on the joined sources. After a change of shape run it from step 1; of the skin's colour from step 3; of clothes step 5.
- **Decisions:**
  - Joints of the skin are put behind the 56 bones only while he is drawn (`BODYJOINT16.write`/`back`), so nothing else in the game sees them.
  - Shoulders: ten joints each, found from a soft body worked out in 29 ways of holding the arm. Four small shapes a shoulder press the skin together over a lifted arm. His sewn clothes hang on the same joints, so coat, doublet and shirt rise with the arm; under the old supplied garments the skin goes with the cloth.
  - The pictures of his skin come with him and stay: 87 MB in a computer's memory, 14 on a phone. Letting them go when he dresses would show as a jump when he undresses.
  - Washing: each hand washes the half of him across from it, the other rests. `touch()` measures his skin again whenever his body changes.
  - Blood, dirt: noise in places on the body, never by place in the world. Three old sine patterns (linen, hands) made a chequer that swam through him when he moved.
  - Hair and beard take `lsEye` now (`eye: 1`), the same colour of light as his skin: they stood navy blue by a fire and at dusk.
  - `tools/people/body_paint.py` was renamed `paint_body.py`: `tools/leads/body_paint.py` has the same name and was found first.
  - **How his clothes hang is kept** (`tools/wear/sets/mateo-*-hung.npz`): hung anew twice, the same breeches came out with a leg twisted or folded both times. `cut.py <set> new` hangs them again; look at `drape.jpg`, then `keep`.
  - Fixed on the way: outdoors he was always drawn 45 % dirty, and never indoors, whatever his state said (`055zm`; the default of `010` won). His own dirt and blood count now. **Everybody else still has that fault:** the hook `hygiene107:draw` in `025` loses in the same way.
  - Fixed on the way: his linen lay dry on the river while he washed; old garments fitted to an earlier shape of his body were never let go (up to 17 buffers after ten changes, now 4).
- **Tests:** see `docs/HANDOFF-UNFINISHED.md`, piece 2.
- **Known faults:** see `docs/HANDOFF-UNFINISHED.md`, piece 2.
- **Not tried:** a real phone, a real graphics card, a real controller.
- **Next:** see `docs/HANDOFF-UNFINISHED.md`, piece 2.

