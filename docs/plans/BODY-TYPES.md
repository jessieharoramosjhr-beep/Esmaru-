# Body types at the level of the new models

Jessie, 28 Dec 2026: "There's different body types in the game for like when you're skinny and when you're fat and stuff like that, but they were made kind of a long time ago. So can you level
those up and make sure that they have the realism that we're going for?" And, right after: "the models that are there are just like general and are supposed to be mostly for the player. And
yeah, for like the custom characters."

Then, of Lisuna: "Actually no make specific fat and skinny models for Lisuna fitting her body type".

**So it is for whoever is played and for everybody made in the creator, not for each named person on the island. Lisuna gets a fat and a skinny model of her own, sculpted from her own body,
not the general woman's laid over her.**

**State: claimed 28 Dec 2026 by Claude, `claude/serene-gauss-3elky8`. Plan only, nothing built.** Research that this stands on: [BODY-SHAPE.md](../BODY-SHAPE.md) (where fat goes, hunger, what
starving does), `docs/research/BODY-ANATOMY.md`.

## What there is today (read in the code, 28 Dec)

| Who | What happens when they eat too much, starve or work | Where |
|---|---|---|
| Mateo | His new model has three sculpted states, laid over him once a night: fat (soft belly and breasts that sink, folds at the flanks), starved (ribs, collar bones, blades, hip bones), strong | `055zzp`, `layers` in his file, made by `tools/people/anatomy.py` |
| Lisuna | Energy, hunger and thirst are counted, but **her body keeps one shape** | `055zzz7`, `055zzzx` |
| Her family, Gil, the crew, everyone with a model of their own (`PEOPLE16`) | **One shape** | `055zzz7b` |
| Settlers, villagers, the old creator | The old bodies: ten regions swell and shrink (`BODYCOMP16`), towards the sculpts of December's start | `055zzh`, `055zzi` |
| The Pale Ones | The old bodies made thin | `055zzq`, task 74 |

So the numbers (kilograms of fat and muscle, a famine's scar, inheritance) are good and stay. **What is old is the shape and the skin they lead to.**

## What to build

1. **One man's set and one woman's set of states: fat, starved, strong.** For the body that everybody made in the creator shares (`parts/one.bin`, `MADEDRAW16`, task 15's branch), which still follows
   the old December shapes. Mateo has his; they are the measure.
   **Lisuna first, and her own:** her frame, her shoulders and her height stay; where she gains and what she loses follow from the body she has (docs/LISUNA-BODY.md). Made people settle on the island too, so settlers get them for nothing.
   - *Fat, a woman:* hips, thighs, buttocks and the backs of the arms first, breasts, a soft lower belly later. *Fat, a man:* belly and flanks, chest; hips hardly **[S, BODY-SHAPE 1]**.
   - *Starved:* what Mateo has, and the face with it: hollow temples and cheeks, eyes deep in their sockets, cords in the neck, thin forearms with big wrists and knees, swollen ankles late **[S, Keys]**.
   - *Strong:* the work decides where. A herder's calves and thighs, a rower's back and forearms, no gym body **[G]**.
2. **Skin that tells it.** Fat: soft folds that cast a shadow and press together when they sit, dimples on thighs, pale stretch marks where it came fast. Starved: dull, dry, slack where a big belly was,
   veins and tendons. Drawn in the skin's shader from the same numbers, no pictures of their own.
3. **It moves.** A heavy belly swings and lags, a thin body does not (the existing flesh of `BODY-PHYSICS.md`). The walk and the breath already follow (`HUNGER16`).
4. **Clothes follow.** They already do for Mateo (`drape`): a belt under a belly, a tunic hanging off collar bones.
5. **Steps nobody sees.** Changed once a night, never while someone looks; twenty steps at most between lean and fat.

## Frame rules

The shape is laid once when it changes, never per picture; the layers are bytes a point (Mateo's cost is the measure); on a phone people further than close range use the light net with the same layers.
The ten questions of [PERFORMANCE-MISTAKES.md](../PERFORMANCE-MISTAKES.md) are answered before anything is pushed.

## How it is judged

Beside photographs, bare to the breeches, front, side, back and sitting: lean, heavy, starving, strong, a woman and a man of the creator's, and Lisuna. A sheet for Jessie before it goes live.

## Order

After 63 (weak spots), 10 (the crew) and 75 (the four of the raid). **Before 74:** the Pale Ones are starved people, and take this starved state. Task 15 (the creator) is another session's and not live: its files are read, not changed; the states go in as files of their own beside `one.bin`.

## What the skin does (searched 28 Dec 2026)

- **[S]** After a very large loss the collagen of the skin is thinner in both its layers and the elastic net is damaged: it stays slack. Biopsies of three groups,
  [PubMed 25671051](https://pubmed.ncbi.nlm.nih.gov/25671051/); bariatric patients, [PMC10899414](https://pmc.ncbi.nlm.nih.gov/articles/PMC10899414).
- **[S, weak]** What will tighten has done so after about half a year to a year at the new weight ([University of Rochester](https://www.urmc.rochester.edu/news/publications/health-matters/loose-skin-after-weight-loss)).
  **[G]** On the island's clock that is 16 to 32 days; about half of the slack stays for good.
- **[S]** Stretch marks begin raised and red or purple and fade over months or years to pale, thin, finely wrinkled lines ([StatPearls NBK436005](https://www.ncbi.nlm.nih.gov/books/NBK436005/)).
  In darker skin the fresh ones are often brown to black instead of red, and the old ones pale or skin-coloured
  ([PMC5418956](https://pmc.ncbi.nlm.nih.gov/articles/PMC5418956), [Arch Dermatol Res 2025](https://link.springer.com/article/10.1007/s00403-025-04050-z)).
  **[G]** So on Keilan, West African and Granadan skin: dark brown when fresh, then a little lighter than the skin; never white stripes.

## Gaps

- No source that measures month by month how skin tightens.
