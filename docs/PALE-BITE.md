# The Pale infection: the bite, the dying and the blood

Module: `source/main/055zzzd-the-bite.js` (`PALEBITE16`). Tests: `tests/pale-bite.cjs` (logic) and
`tests/pale-bite-play.cjs` (in the game, on the virtual Xbox pad). Started 18 Dec 2026.

**Status, 19 Dec 2026: built and on the side branches; the controller run passes 16 of 18 (in progress).** On 19 Dec the controller run (`FULL=0 node tests/pale-bite-play.cjs`, seed 905357006) passed 16 of 18 checks with no page errors, every pad step through the pad: the fever, nursing (hold Y on the fevered person, *Nurse* on the first page), her death of it with the body and the cause, her rising at night from where she lay, one in twenty living, the bearer refusing when not close and giving a bowl when close, the bowl in the save, drinking it, and the player's death as the canon choice. **Two fail, still to fix:** after the player has been cured once in the run, a killed bearer's body does not offer *Take their blood* (neither on the pad nor by direct call), so the drink after it fails too. On 18 Dec, with no earlier cure, taking from the body passed. Next step: log `PALEBITE16.bite(P)`'s return, the player's course and `freshBearer` for the body in step 6 of the test, and fix whichever condition fails (check `q.role` and `cleared16` after a cure, and `c.ended` on the lost cure).

The global was first called `BITE16`, a name the fire module (`055zzw-fire-bites.js`) already uses for its burn API. It
is now `PALEBITE16`; the hook ids still read `bite16/...` and the save key is still `bite16`.

**How the controller run found its faults (kept for the next agent):**
- The test tapped Y. In this game a tap of Y does the obvious action (`055zzz1`), which on a Keilan villager opens the
  first-contact exchange; holding Y opens every action. Below 12.5 fps the hold builds frame by frame (each frame counts
  for at most 0.08 s, so a slow phone does not read a tap as a hold), so the test holds Y until the list opens, aims at
  the person or the body first (with nobody in the crosshair a held Y opens the quest screen, which pauses the game),
  and pages the list ("Something else", three actions a page).
- The list ran to nine pages beside a dying neighbour. The bite's actions (Drink, Give, Ask, Take) and SICK16's *Nurse*
  for someone fevered from a bite now lead it.
- A fight closes the Y list. The Pale that bit Toma, and Toma once risen, attack the player, so the test sends each one
  into the dark before the next step.
- Villagers did not stop when the player held Y on them, and at low fps the hold lasted long enough for them to walk
  out of reach. `HEED16` (`055zzzd1-heed.js`, written 19 Dec, not yet run on the pad) stops the person in the
  crosshair for the hold and turns them to the player, as people do when someone steps up to speak to them [G]. The
  test no longer holds anyone still by hand.
- SICK16 sends a fevered villager home, so a nurse has to reach them first; a death plays its fall before the body is laid,
  which takes real seconds; a bearer walks off between two asks. The test waits for each, as a player would.
- The player's death opens 044's canon choice and records nothing until the player picks, so the test checks the panel.

## 1. What Jessie decided, 18 Dec 2026 [S]

Jessie's words, from the session that continued Codex's Lisuna work:

- **The bite infects, and the bitten turn only at death:** "Infects; turn only at death."
- **Turning is dying:** "When you turn pale, that means that you did die."
- **Dying infected, of anything, makes you Pale:** "Dying with the infection should make you pale."
- **The odds:** "The infection should kill about 95 percent of the time."
- **The cure:** "They can make it if the cure give them some of their blood (which bffr will the really want to) so unless
  you're close to them or you kill them."
- **The fever:** "a fever that can kill", in stages over days, hooked into SICK16. The option Jessie picked said island care
  improves the odds but never makes it safe. Her later 95% figure and the blood cure settle how: **[G]** care slows the
  course, which buys time to reach a bearer, but it does not change the roll at the end. Without blood, care alone still
  loses about 19 times in 20.
- **Who:** "Everyone, player too."
- **Lisuna:** if she takes the bite, she "hides it; it can kill her".

## 2. Canon this builds on [S]

- **Game Bible v1.10:** "A sickness turns people into the Pale". "When you die infected, you choose (Jessie): wake as a
  Pale One, or let your grown child take up the story." The Pale need human flesh; bread does nothing.
- **med71/72, the bloom (011):**
  - infection courses, from exposure through incubation to symptoms;
  - routes: bite, cough, flesh, private;
  - roles assigned to Originals at landfall: immune 30%, carrier 25%, the rest susceptible;
  - care that slows a course by 65% while it lasts;
  - bearers: two Originals at landfall, inherited by half their children;
  - learning who is a bearer through a healer's three samples;
  - the old cure: "a person, eaten alive, before you turn";
  - hybrids who rise after death (`rise72`).
- **Jessie, 23 Nov (story campaign):** after any exposure the player has a day to find the cure, then is ill but never turned
  before the finale. That rule is kept.
- **SICK16 (055zzg):** wound rot, nursing (`cared16`), pose layers, keeping to bed, healer coverage.

## 3. Research

### Bites [S]

- **Human bites infect often, and the infection shows late.**
  - An emergency medicine review puts infection as high as 47% for human bites not treated with antibiotics.
    [EMRA, "Fight bites and other human bite injuries"](https://emra.org/emresident/article/fight-bites-and-other-human-bite-injuries)
  - People who come in more than 12 hours after a bite usually already show a developing infection.
    [Australian Prescriber, "Management of bite injuries"](https://www.nps.org.au/australian-prescriber/articles/management-of-bite-injuries)
- **The infections are polymicrobial,** with aerobes and anaerobes. *Eikenella corrodens* is typical of human bites and of
  chronic infection and abscess.
  - Source: the same reviews, as summarised by a search. The Brook figures (10 to 20% *Eikenella*, over 50% anaerobes) were
    seen only in that summary, not read in full.
- **[G] So a Pale bite** (a human mouth, a deep tear) starts as a hot, tight wound. It shows as a festering fever after half
  a day to a day: red lines, chills, delirium. That is wound rot in SICK16's terms.

### Island wound care in the 1400s [S]

- **Abreu Galindo (1602), quoted by the Museos de Tenerife:** when they felt pain, the Guanches cut themselves with flints,
  burned themselves with fire, and anointed themselves with livestock butter, which was held to be medicinal. Butter, goat's
  milk and bone marrow were the animal remedies.
  [Martín and Rodríguez-Maffiotte, "La medicina guanche"](https://www.museosdetenerife.org/blog/articulo-de-divulgacion-la-medicina-guanche-por-mercedes-martin-y-conrado-rodriguez-maffiotte/)
- **Viera, quoted by GEVIC:** wounds were cauterised with rush roots soaked in boiling goat butter, and mocán honey was given
  for chest pains and diarrhoea.
  [GEVIC, "Mortalidad y prácticas médicas"](https://www.gevic.net/info/contenidos/mostrar_contenidos.php?idcat=2&idcap=10&idcon=2101)
- **Espinosa:** tabonas (obsidian flakes) were used to bleed and to cut.
  [Vegueta 2, ULPGC](https://revistavegueta.ulpgc.es/ojs/index.php/revistavegueta/article/download/122/246/)

### Gaps

- No case-fatality figure for infected wounds in the 15th century was found.
- Celsus on bites (*De Medicina* 5.27) could not be checked: the host is blocked from this session.
- The chroniclers say little about which diseases the islanders had.
- 95% is Jessie's figure for a fictional infection. It is not a medical claim.

## 4. How it plays [G unless marked]

### The bite

- A bite from an infectious Pale starts a course through med71's own bite route. Story bites (Asha or Lisuna under the
  fold) come through `PALEBITE16.bite` once Mateo's clock reaches that night.
- **Course lengths:**
  - NPCs keep med71's 24 hours of incubation and 72 of symptoms.
  - The player's bite now runs 12 hours plus 60, where med71 had 2 plus 6. Jessie said days.
  - The story campaign keeps Jessie's 23 Nov rule.

### The fever, shown

| | What you see |
| --- | --- |
| Gameplay | The infected keep to bed when it worsens. *Nurse* (SICK16) slows the course for eight hours, as a poultice does. |
| Animation | The bitten forearm is held against the chest. Fever shivers come at the height of it. |
| Dialogue | A line at the bite and a line at the fever. Lisuna hides hers ("It's nothing. A goat caught me on the wall."). Islanders say *Kosla vosasa aaka*. |
| The player | A toast at each stage. The skin pales (TURN_LOOK72). At the height, a quick, uneven pulse in two low knocks, captioned. |

### The end of the course

- A roll decides. About 95% die of it, and care does not change the odds.
- **NPCs who die:**
  - get a real death: `villagerDies`, the record, the body, and the household's reaction ("Bar the door tonight", *Ta
    nuveruu*, *Veesa ma kaala*);
  - wake Pale at night, six hours on, from the body or the grave (`rise72`).
- **The player** dies and gets the canon choice.
- **The 5% who live** are clear of it, and can be infected again.

### Dying infected, of anything

- Marks the record to rise. This includes carriers, because they carry it.
- A child's latent course stays as it was.

### The cure

- **Asking:** near a bearer you know about (the samples), while someone is infected: *Ask them for some of their blood*.
  - A bearer gives only to someone close: partner, their own child, or friendship of 50 or more. They say *Vosa nomontha*.
  - Otherwise they refuse with *Nen vosa ma nomontha* and a reason ("If they learn what my blood does, they'll bleed me
    dry"). Asking costs 5 regard and is remembered. One answer a day.
- **Taking:** a bearer's body gives blood for three hours after death: *Take their blood*. Witnesses cost standing.
- **Using it:** the bowl keeps for six hours. *Drink* it yourself or *Give* it to someone infected nearby. The course clears,
  and both people remember.

## 5. What we take from other games

- **RDR2:** a wound and a death persist in the world. The body stays where they died, and the rising happens where it lay.
- **BG3:** failing forward. A death from the infection is not a reload. The player's death is the canon choice to wake Pale
  or hand the story to the heir.
- **Bite-means-death zombie stories:** we keep the dread, but leave a human, costly way out. The cure is a person who has to
  choose you, or be killed for you.

## 6. Open questions for Jessie

- **Keilan carriers.** Should Originals with the carrier role (25%) also face the 95%? Today they are sick and always
  survive, as carriers. That makes the real death rate among infected Originals nearer 64%. When they do die, they now wake
  Pale.
- **Immune Originals (30%) resist infection entirely,** a Pale bite included. So Lisuna or Asha may roll immune, and her
  bite stays only a wound. Is that right for the story?
- **A Pale curing back to life.** Eating a bearer alive still turns a Pale eater back into a villager (`feedLiving71`). If
  turning is dying, should that stop? It is untouched for now.
- **Does a cured person become a bearer?** The old flesh cure passes the bearer line to the eater. Blood does not, for now.
- **The provisional Keilan lines:** *Kosla vosasa aaka*, *Vosa nomontha*, *Nen vosa ma nomontha*, *Ta nuveruu*.
