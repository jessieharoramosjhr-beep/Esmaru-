THE MEASURES, done 26 Dec, 15:40 UTC. Nothing committed or pushed. S = $S

**In short:** Gil's skeleton is now the one his own model and clothes were made on (0.00 mm off, before up to 79 mm). Nothing of his has to be sewn again. The six have their company heights, natural bones and their big masses. 22 others were checked and nobody changed.
**Still stale:** hair, skin, body and pack of the six belong to the old bodies. Their own models in this tree are stretched over the new bones until `person.sh <slug>` has run whole. That is best done after the fine shape of the next round.

## 1. Why the dumps differed (proven)
- It is a race in `tools/people/dump.cjs`, not fat, food, uid or `_v`. The tool waited for the lab, but not for the sculpted man and woman (055zzh), which load later.
- Gil, Tomás and Battista came first in that run and got the body without the sculpt; everyone after them got it with the sculpt.
- Both sets reproduced, in metres (leg / trunk / thigh):

| | Sculpt held back = the dump | Sculpt loaded = the game until now |
|---|---|---|
| Gil | .9601 / .4146 / .4255 | 1.0390 / .3457 / .5134 |
| Tomás | .9349 / .4101 / .4106 | 1.0140 / .3402 / .4996 |
| Battista | .9630 / .4120 / .4139 | 1.0385 / .3463 / .4982 |

- The game did not change in between: the sculpts are in history since fa0902f (22 Dec).
- **Same fault, still live, not touched:** Ivo, Toma, Willa, young Ralena, Aulinai (with aulinai-before) and Oswin also have natural dumps. The game stretches their models the same way.

## 2. What is natural
- The old dumps are. The hip joint is at .530 of the height in Drillis and Contini; Gil's dump has .530, the game had .575.
- It is the joint that lay too high, not the skin: the crotch is at the same height in both bodies.
- Every grown body measured except Mateo's has this: men .565 to .58, women .54 to .55.
- **Sources:** I had search extracts only, because the pages I tried to open were refused by this session's network. They are tagged [S, search] and should be looked up once.
- **Gap:** I found no body proportions for Castile in the 1400s and 1500s, only statures from graves (men about 164 to 169 cm).

## 3. What changed in $S/wCrew
- **New** `source/main/055zzz7v-own-measures.js` (OWNSIZE16): reads `dna.bones` (joints), `dna.build` (thickness) and `bodyV`. Shape and joints change together in `mhbShape`, so far figure, poses, holds and dumps share the same bones.
- `game/story/cast.json` and its copy in `029-city-law-v112.js`: only the dna of the seven. Always change both.
- `tools/people/dump.cjs` waits now.
- `cast/ines.py` and `cast/arkaitz.py`: the limb thinning is out of `shape()`, because the dna carries it now. Inés's throat pit went from .078 to .070.
- INDEX row, `tests/own-measures.cjs`, `qa/own-measures/company.jpg`, and `game/hollow-hearth.js` rebuilt (`node --check` passes).
- Outside the tree: `$S/crew/person.sh` reads `$S/crew/people3`.

Finished models, cm (before in brackets):

| | Height | Hip joint | Chest | Waist | Belly | Shoulders |
|---|---|---|---|---|---|---|
| Arkaitz | 180 (182) | .537 | 97 | 79 | 85 | 48 |
| Gil | 177 | .530 | 91 | 95 | 102 | 49 |
| Battista | 170 (178.5) | .520 | 107 (94) | 99.5 (76) | 101.5 | 50 |
| Samuel | 169 (177) | .538 | 87 | 77 | 83 | 42 (46) |
| Diego | 166 (176) | .522 | 100 | 80 | 85 | 48 |
| Tomás | 164 (177) | .518 | 98 | 96 | 102 | 46 |
| Inés | 163 (172) | .516 | 92 | 76 | 90.5 | 44 |

The full table with limbs is in measures.md. Most girths are our own choice from the sheets, not sourced.

## 4. Dumps and shapes
- `$S/crew/people3` has all 29 files: seven new, the rest copied. "shape" has run for all seven; the results are `$S/crew/m/<slug>.npz`.
- Gil's new .npz is the old one within 0.0002 mm.
- **Heads against before**, with the shift of the whole head taken off:
  - Skull, eyes, nose and mouth: within 0.65 mm.
  - Chin and jaw: within 1.5 mm, except about 12 of 13,000 points at the jaw corner of Arkaitz and Inés, which slid 2 to 10 mm along the skin. That looks like the tool that flattens folds. I compared both from below, before and after, and could not see it.
  - Under the chin and at the nape the skin follows the new, shorter neck: up to 8 mm.

## 5. Pictures (all looked at)
- `$S/crew/bodies/company-clay.jpg`: the seven and Mateo, front and side, a line every 10 cm.
- `$S/crew/bodies/company-20m.jpg`: black shapes at 20 m (70 px for Gil). From the side Gil, Tomás and Battista are clear. **From the front the bare shapes look much alike**, because the arms hang against the body in the rest pose. Clothes and stance will have to tell them apart.
- `$S/crew/bodies/gil-before-after.jpg`: Gil dressed, standing and walking, front and side. The neck is out of the collar again, and belt and knees sit where they belong.
- `$S/crew/bodies/gil-in-play.jpg`: from the pad test.
- `$S/crew/bodies/far-before-after.jpg`: all seven as the game draws them, the six in their old clothes. Ragged edges down the backs were there before.

## Checks
- **Everybody else:** the builds before and after are the same to the last number for 22 others. Among them are Lisuna, Mateo, Hesa, Tavi, Toma, Asha, three villagers and a child.
- **`own-measures.cjs`:** all passes. It includes an old save's dna: Inés gets her measures once and keeps name, face and clothes. A whole old save file was not loaded.
- **`gil.cjs` QUICK on the pad: 1 FAIL**, "voice combat_grabbed 404". The voice files are left out of this tree's checkout, so it is not from this change. Everything about Gil passes, including his hand on Lisuna.
- **Not run:** story, eagle-eye, smooth-frame, dragon-tree.

## Left
- Samuel's bend: the shape stands at 169 (171 straight, 168 as he stands). The rest belongs in his poses.
- Inés's wrists lie inside her hips in the rest pose.
- The step between neck and shoulder is as it was.
- Gil's arms are 6 to 7 cm short; left alone because his sleeves are sewn to them.
- Some hand-made scripts still name people2 (`view/stage.py`, `mend/`, `sd-tmp/`, `hairdo/`) and read the old bodies.
- To change a mass later: raise `bodyV`, or old saves keep the first numbers.

**For the docs:** `$S/crew/bodies/measures.md` goes into `docs/research/CASTILIAN-CREW.md`. Notes for the next maker are in `$S/crew/NOTES.md`, my tools in `$S/crew/bodies/tools/`. `$S/crew/bodies/before-npz` (32 MB) can go once nobody compares heads any more.