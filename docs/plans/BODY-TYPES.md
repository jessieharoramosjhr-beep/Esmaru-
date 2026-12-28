# Body types at the level of the new models

Jessie, 28 Dec 2026: "There's different body types in the game for like when you're skinny and when you're fat and stuff like that, but they were made kind of a long time ago. So can you level
those up and make sure that they have the realism that we're going for?" And, right after: "the models that are there are just like general and are supposed to be mostly for the player. And
yeah, for like the custom characters."

Then, of Lisuna: "Actually no make specific fat and skinny models for Lisuna fitting her body type".

**So it is for whoever is played and for everybody made in the creator, not for each named person on the island. Lisuna gets a fat and a skinny model of her own, sculpted from her own body,
not the general woman's laid over her.**

**State: claimed 28 Dec 2026 by Claude, `claude/serene-gauss-3elky8`. Lisuna's two weights have a first shape (`tools/leads/body_states.py`: heavy 88 kg, thin 41 kg, from her own 54); not in the game yet.** Research that this stands on: [BODY-SHAPE.md](../BODY-SHAPE.md) (where fat goes, hunger, what
starving does), `docs/research/BODY-ANATOMY.md`.

## What there is today (read in the code, 28 Dec)

| Who | What happens when they eat too much, starve or work | Where |
|---|---|---|
| Mateo | His new model has three sculpted states, laid over him once a night: fat (soft belly and breasts that sink, folds at the flanks), starved (ribs, collar bones, blades, hip bones), strong | `055zzp`, `layers` in his file, made by `tools/people/anatomy.py` |
| Lisuna | Energy, hunger and thirst are counted, but **her body keeps one shape** (being changed: see "What moves her weight") | `055zzz7`, `055zzzx` |
| Her family, Gil, the crew, everyone with a model of their own (`PEOPLE16`) | **One shape** | `055zzz7b` |
| Settlers, villagers, the old creator | The old bodies: ten regions swell and shrink (`BODYCOMP16`), towards the sculpts of December's start | `055zzh`, `055zzi` |
| The Pale Ones | The old bodies made thin | `055zzq`, task 79 |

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

## The general man and woman, looked at (28 Dec, 19:46)

The December shapes come from sculpts Jessie supplied on 15 and 16 December (`game/characters/man-base`, `woman-base`: lean, fat, half starved, starved), so **their mass stays**. Rendered on the creator's shared body, in plain skin and a side light:
- *Fat man:* the belly and thighs are right in size, but the surface is a balloon: no fold under the belly or at the flanks, chest without weight, no navel.
- *Starved man:* limbs and waist are right, but no ribs, no collar bones, no hip bones, no shoulder blades.
- *Faults in the old fit:* a false dent under the breastbone and three in the back, in both starved shapes. They come from where the sculpt was laid on the net, not from the sculpt. To be smoothed out.
- Mateo's own fine layer (at most 1 cm, `055zzp`) laid over it hardly shows: this body has 10,219 points, a third of his.

**Found at 19:48: the surface is all there, in Jessie's own files.** `source/characters/{man,woman}-base/*.blend` are the sculpts as supplied, 166,000 to 253,000 points each. In clay they show ribs, collar bones, hip bones and cords
on the starved man, a hanging belly, breasts with weight, flank rolls and a navel on the heavy one. December's fit pressed them onto the coarse body (`tools/meshy-body/fit_body.py`) and kept the mass only.

**So:** nothing is invented. The surface of Jessie's sculpts is baked into relief pictures laid out for the creator's shared body (heavy, half starved, starved, for a man and a woman), beside `bend-s1/2.jpg`, and mixed in by the same share as
the shape; what the net can carry (the belly's fold, the breast, the hip bones) moves the points themselves. The false dents go.

**First try, 19:52, offline, looked at:** the starved man has ribs, breastbone, hip bones and the hollow under the rib arch; the heavy one a hanging belly, a chest with weight and a navel. Same net, one relief picture of 1024. Jessie's
sculpts are fitted again at their full number of points (within about 1 mm), stood with the arms down, and every element of the picture takes the lean of the sculpt's surface against the net's. The sculpted linen and a finger's
width round it are left out. Next: the woman's two, the half-starved ones, then the step in the creator that mixes them in (`055zzz7g`, task 15's branch).

## The starved bodies go by a real skeleton (28 Dec, 20:25)

**[J]** "The thighs on the starved model need to be way skinnier ... You just be able to see like the bone type shit." "The hips look like it still has too much fat. Like you should be able to see the tailbone. You should be able to see
everything. Like look at the human like skeleton." "The starved woman's arms look buff as hell." "Research human anatomy further", "Woman's specifically so you can get the hips right". Jessie sent two plates: a modern chart of the skeleton
and an old engraving (A. Bell, plate 90) that looks like a woman's.

**How it is made.** A measured skeleton is set into the body, and the skin is drawn over it like a cloth: near every bone, hollow between them. Tools: `tools/people/starved/`. The skeleton is OpenSim's Rajagopal 2016 model (CC BY 3.0), used to
measure by; nothing of it goes into the game.

**A woman's hips are not a man's made smaller.** The first try used his hip bones scaled down, and that was the fault. What the sources give:

- **[S]** Across the hip bones, women: 27.3 cm in the middle, 23.7 to 31.0 from the 5th to the 95th percentile ([ANSUR II explorer](https://ergoassessment.cam/ansur-2-data-explorer/), 1,986 women; read in a search extract).
- **[S]** Hip bone height about 191 mm in women and 217 in men; width of the wing 153.9 and 165.1 mm (3D CT, Egypt, [article](https://journals.nauss.edu.sa/index.php/AJFSFM/article/download/104/pdf/1021); search extract).
- **[S]** Sacrum in women shorter, broader and less curved ([OpenStax](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-3-the-pelvic-girdle-and-pelvis)); length 93 mm against 100 ([2021 CT study](https://link.springer.com/doi/10.1186/S41935-021-00227-5)).
- **[S]** Tailbone in women shorter and straighter: 4.0 cm against 4.4 along its curve ([112 CT scans, 2012](https://link.springer.com/article/10.1007%2Fs00586-012-2595-2)).
- **[S]** The arch under the pubic bone is over 80 degrees in women, under 70 in men, and the sit bones stand farther apart (OpenStax, above). A CT study measured 82.9 and 67.9 ([Iran](https://brieflands.com/articles/ijr-82368.pdf)).
- **[S]** Rib cage in women about a tenth smaller at the same height, narrower below, ribs sloping more ([Scientific Reports 2020](https://doi.org/10.1038/S41598-020-67664-5) and work it cites).
- **[S]** Shoulders: 36.7 cm in women, 41.1 in men ([NHANES, second-hand](https://fitnessvolt.com/average-shoulder-width/)).
- **[S]** The dimples above the seat are the rear corners of the hip bones, about at the second sacral vertebra ([PMC2100271](https://pmc.ncbi.nlm.nih.gov/articles/PMC2100271)).
- **[G]** Old plates stretch a woman's hips: in Bell's they are wider than her shoulders. So its *shape* is taken (wings, narrow waist, open arch) and the *size* comes from the measurements. Hers are now 29.6 cm across at the bone and 20.1 high.

**What starving does to it.**

- **[S]** About 41 % of the muscle of the limbs was lost in the Minnesota study ([PMC7400818](https://pmc.ncbi.nlm.nih.gov/articles/PMC7400818)).
- **[S]** Severe wasting: deep hollows between the ribs, the rim of the hip bone very prominent, shoulders squared and bony, kneecap standing out with sunken ground round it, a hollow inner thigh
  ([WMU](https://med.wmich.edu/sites/default/files/B6_3.pdf), [Abbott](https://static.abbottnutrition.com/cms-prod/anhi-2017.org/img/ANHI-Nutrition%20Focused%20Physical%20Exam%20NFPE-FINAL_tcm1423-175448.pdf),
  [Today's Dietitian](https://www.todaysdietitian.com/newarchives/0216p36.shtml)).
- **[S, weak]** Seat and thighs lose nearly all their fat and the skin over them hangs in folds ([Wikipedia: marasmus](https://en.wikipedia.com/wiki/Marasmus)). The folds are not made yet.
- **[G]** Thigh about 21 cm round in the middle, knee the widest part of the leg, breast gone flat so that the ribs show. No source found with centimetres for thighs.

**Gaps:** the full papers could not be opened from this session, so numbers marked "search extract" want checking at the source. Not found: distance between the front corners of the hip bones by sex, tilt of the pelvis in women, any source on how a
wasted seat looks in adults.

**Where it stands (28 Dec, 20:27).** Starved and half-starved man and woman: looked at in clay from three sides; hips, tailbone, spine, ribs, shoulder blades, arms and legs read. The half-starved ones are half way between Jessie's own
half-starved sculpts and the starved bodies, shape and relief alike, as the creator mixes them (`half.py`). Still a little crumpled: the lower back and the flank between ribs and hip. Nothing of this is in the game yet: next come the relief
pictures at 2048 and the shapes for the creator.

## Frame rules

The shape is laid once when it changes, never per picture; the layers are bytes a point (Mateo's cost is the measure); on a phone people further than close range use the light net with the same layers.
The ten questions of [PERFORMANCE-MISTAKES.md](../PERFORMANCE-MISTAKES.md) are answered before anything is pushed.

## How it is judged

Beside photographs, front, side, back and sitting: lean, heavy, starving, strong. Men in their breeches, women in their under-dress; Lisuna covered in every picture, as [LISUNA-BODY.md](../LISUNA-BODY.md) asks. A woman and a man of the creator's, and Lisuna. A sheet for Jessie before it goes live.

## Order

After 63 (weak spots), 10 (the crew) and 80 (the four of the raid). **Before 79:** the Pale Ones are starved people, and take this starved state. Task 15 (the creator) is another session's and not live: its files are read, not changed; the states go in as files of their own beside `one.bin`.

## In character customization

Jessie, 28 Dec 2026: "All of these things need to be added to the character customization so it can be used and make customization more dynamic".

Taken as everything made today for bodies and faces, except Lisuna's own two models, which are hers:

| Choice | Page | What the hand moves |
|---|---|---|
| **Weight** and **Strength**, on the new shapes | Body, Build | the sliders that are there (`fat`, `fit`) and the ring; they lay the new states over the made body instead of the December swelling |
| **Where it sits**: belly, hips, seat, thighs, arms, chest, neck | Body, each part | the sliders that are there (`rf`, `rm`) lay the same states region by region |
| **Marks of a life**: stretch marks, slack skin after a famine, how far veins and tendons stand out | Skin | new sliders, nothing on until chosen; what is lived afterwards adds to them |
| **The new people as givers**: the crew's six, Avela, Ralena's sister, her husband, the raider | Face, every row | eyes, nose, mouth, jaw and the rest, one feature at a time, no names, never a whole face |
| **Beards and stubble** | Hair | stubble by length as painted for the husband and the raider, beside the beards that are there |

Lisuna's two and Mateo's states are played, not chosen: food, hunger and work bring them.
The creator is task 15, another session's, not live yet. I hand over files and a note of how each is read; that session puts them on its pages, or I do once it is on `main`, whichever Jessie sees first.
Bones are chosen; fat and muscle are where the person begins, and life goes on changing them, as the page already says. Clothes stay out of it.

## Lisuna's two [J: her own body; the numbers G, from BODY-SHAPE 1 and LISUNA-BODY]

She is a triangle: narrow shoulders, wide hips, a lean waist, a little soft low on the belly, 1.60 m. That stays her shape at any weight.
- **Heavy:** it goes to hips, thighs and seat first and most, then the low belly and the backs of the arms, last the face (a softer jaw, fuller cheeks) and the upper back. The waist fills but is still the
  narrowest place; the shoulders hardly widen. Thighs meet, knees dimple, a soft fold under the belly when she sits.
- **Thin:** belly and chest go first, hips and thighs last, but the bone under them stays wide: hip bones stand out, the thighs part, the seat flattens. Collar bones, shoulder points, elbows, knees and wrists
  show; cheeks and temples hollow, the eyes look larger. Further on, starving: ribs, spine, cords in the neck.
- Her face stays hers and eighteen at every weight.

## What moves her weight [J]

Jessie, 28 Dec 2026: "Make it so that running and walking will make her lose weight, as well as eating regularly, however not running, or walking (like using horses) and excessively eating will make her gain weight".

A book of her day is kept while she is played (`055zzzzzzzn`), and when she sleeps it is closed, 1.2 kg a night at most:

| What she does | What it does to her | Source |
|---|---|---|
| Walks | An ordinary day on her feet (eight hours) takes what an ordinary day's food puts on | walking 3.5 METs, sitting 1.3 **[S, Compendium]**; the kilos **[G]** |
| Runs | An hour counts almost four times an hour walked, and more of it gives less and less | 9.8 METs **[S, Compendium]**; what the body spends rises with activity and then levels off **[S, [Pontzer 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4803033)]** (the model is debated) |
| Rides, sits, waits | Nothing comes off, however fast the horse goes | **[J]**; a real rider spends a little more than somebody sitting, left out |
| Eats regularly: three times or more, hours apart, never past full | What is over her own 54 kg comes off sooner | women on regular meals ate less and burned more after eating **[S, [Farshchi 2005](https://pubmed.ncbi.nlm.nih.gov/15640455/), ten women; [2004](https://pubmed.ncbi.nlm.nih.gov/15085170/)]** |
| Eats past full | All of it is stored | **[S, BODY-SHAPE 4]**; the rate **[G]** |
| Goes hungry, empty, weak | It comes off, down to 40 kg | **[S, Keys]**; the rate **[G]** |

A heavier body costs more to carry, a thin one less, so each way of living has a weight where it settles. Worked out over sixty nights **[G]**: walking with regular meals 54; running most of the day 49; riding and never past
full about 65; riding and gorging, as heavy as she gets.

**Food she can take herself** (`055zzzzzzzo`): before, each meal came once a day from somebody's work, so she could starve but never overeat. Now the barley jar in the Reed House is hers in her free hours: a handful is 160 kcal, she can go
on past full until her stomach is tight (900 kcal; it empties at 3 kcal a minute, **[S](https://pmc.ncbi.nlm.nih.gov/articles/PMC9667910/)** gives 1 to 4), and the jar has sixteen handfuls a day.

**Horses:** Lisuna can't ride yet. The rule is ready for the day she can: on a horse she counts as sitting, for weight, hunger and thirst.
**Mateo** has lived by the same rule since December (`055zzj`, HUNGER16): overeating and little movement make him fat; sprinting, climbing and fighting take it off; riding doesn't count as movement.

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
