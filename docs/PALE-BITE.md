# The Pale infection: the bite, the dying and the cure

Module: `source/main/055zzzd-the-bite.js` (`PALEBITE16`). Tests: `tests/pale-bite.cjs` (logic) and
`tests/pale-bite-play.cjs` (in the game, on the virtual Xbox pad). Started 18 Dec 2026.

**Controller follow-up.** All 20 checks passed on 905357006 after the held-Y and cure changes. The six nursing and treatment inputs now require a pad selection. A fresh bite after a cure uses the existing player record. The test no longer edits away the first bite to reach the second. The choice to wake Pale still appears on death. See [the follow-up](CONTROLLER-FOLLOWUP.md) for scope.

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
  out of reach. `HEED16` (`055zzzd1-heed.js`, verified with tests/heed-play.cjs) stops the person in the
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
- **The cure (corrected 22 Dec):** "I never said nothing about blood. They have to eat the whole person … not just
  drink a little bit of blood." The cure is med71's own and the Game Bible's: a bearer, eaten whole and alive, before
  you turn ("The only cure is a person, eaten alive, before you turn", 011). The bearer dies of it, and the one who ate
  carries the cure from then on. A bearer already dead cures nothing.
  - What went wrong: on 18 Dec a line was recorded here as Jessie's, "They can make it if the cure give them some of their
    blood (which bffr will the really want to) so unless you're close to them or you kill them." It was read as a blood
    cure, and a bowl of blood was built (asked of a bearer, taken from a body, drunk). Jessie never said that. It was
    removed on 22 Dec. Anything about blood as a cure is wrong.
- **The fever:** "a fever that can kill", in stages over days, hooked into SICK16. The option Jessie picked said island care
  improves the odds but never makes it safe. **[G]** Care slows the course, which buys time to find a bearer, but it does
  not change the roll at the end. Without the cure, care alone still loses about 19 times in 20.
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
  - **Jessie, 22 Dec: "Have one set cure for the story and then have two random ones."** In a story campaign Lina Fen,
    the healer (81), always carries the cure, and the two drawn at landfall are drawn from everyone else (`setBearer`
    in 055zzzd; saved as `setBearer16`; tests `pale-bite.cjs` §12 and `pale-bite-play.cjs`). Jessie chose her from four
    (Lina, Asha Wren, Oren Clay, Ralena). **[G]** She fits: asked for a cure she says only "There may be. Certainty is
    not a medicine" (Game Bible), and the Bible says a bearer hides it, because being known for it is dangerous.;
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

- **A bearer, tied up, then eaten whole and alive** (med71's `feedLiving71`; the act is EAT16,
  `055zzzzm-eaten-alive.js`).
  - [S] Jessie, 22 Dec:
    - "They have to eat the whole person."
    - "you have to kill them to eat them. You can't just like interact and eat them."
    - "you have to eat them alive."
    - "Make it so that you have to tie them up and then you could eat them."
  - **Tied up first.** Only someone bound with rope (`hold63`) can be eaten. That means med71's "Bind hands · 1 rope", a
    timed task in the Y list, or 030's captive ties. Grabbing, carrying or holding someone captive without rope is not
    enough, and the offer does not appear.
    To tie someone they must be subdued first: knocked down, yielded, or grappled. A forced tie on someone standing fails
    ("They pull away. Grapple them first"). So the whole chain is fight, then tie, then eat. 033 makes every bind by the
    player a hogtie, on the ground.
  - **Then the choice.** "Consider feeding on X" comes into the Y list. med71's warning follows: they cannot get away, it
    will kill them, it will not be quick, and nobody can promise it cures.
  - **Then the act.** "Go through with it" plays the act instead of going straight to black:
    - You close in and crouch to them; they see it and plead (Castilian, or Keilan: *mana* "no", *inu* "mother").
    - The bite: a jolt on the pad, a grunt, a little dark spray. They scream, and anyone in earshot hears (a crime).
    - They thrash against the ropes, weaker each time; the pad pulses like a slowing heart; the view shakes.
    - They go still, the red takes the whole screen, and they are gone. med71 records them as consumed alive, and no body
      is left. The red clears on the empty ground.
    - Witnesses remember it and are afraid (a Keilan cries *nuvetan*, the Pale), it is murder if seen, and the companions
      judge it hard (COMP16, −30).
    - B on the pad stops it at any point before they go still. They live, bitten and still tied, and they remember it.
  - **The look, from Jessie's reference** (22 Dec, six frames, `docs/concepts/the-cure/the-cure-reference.jpg`):
    - In first person, both hands reach down and press on them. Whatever was in hand is put away for the act (the
      first pad run, 22 Dec, still showed an axe).
    - Only the compass and the act's own bars stay on screen: the button hints, quest card, minimap, hotbar and stats
      step aside while it plays.
    - The bottom of the screen shows "THE CURE" with a bar filling as you feed and "Feeding…" under it, a Fever bar at
      the left, and "B Stop" at the right.
    - A red vignette creeps in, the view blurs (not on phones), and the red takes the screen. It clears on the empty
      ground with "Cure complete".
    - [G] The Fever bar only drains if they really carry the cure. If they don't, it stays full, the line at the end is
      "They carried nothing", and a player who sees it isn't working can still press B and let them live.
  - **The outcome:**
    - If they carried the cure and you are infected, the course ends and you carry the cure from then on. A bearer is
      immune, so a new bite does not take.
    - If they did not, nothing is cured and they are dead all the same: "Whatever they were, they carried nothing."
  - While the player is bitten, *Consider feeding on* leads the Y list (it pages three at a time). The first time an
    infected player grabs someone, a hint says they must be tied up first.
- [G] The beats, timings, lines and poses are the game's own. There is no real-world source for this; it is kept short,
  and the red hides the rest.
- Only Jessie's rule: no bowl, no asking a bearer, no taking blood from the dead (all removed 22 Dec).
- Tests:
  - `tests/eaten-alive.cjs` (logic) PASS.
  - `tests/pale-bite-play.cjs` plays it on the pad: binding, the choice, the act, no body, cured.

## 5. What we take from other games

- **RDR2:** a wound and a death persist in the world. The body stays where they died, and the rising happens where it lay.
- **BG3:** failing forward. A death from the infection is not a reload. The player's death is the canon choice to wake Pale
  or hand the story to the heir.
- **Bite-means-death zombie stories:** we keep the dread, but leave a human, costly way out. The cure is a person who has to
  choose you, or be killed for you.

## 6. Taken by eating, not by a bite (24 Dec 2026)

Jessie: **[J]** "if it's put in water or food it's flesh so". A course can now start by swallowing Pale flesh — in a water
jug, a pot or a cooked portion — and when it does it is **the same sickness, not a second one**: the same incubation and
symptoms, the same fever shown the same way, and the same roll of about nineteen in twenty at the end. The only change in
this module is one line in the fever scan, which used to look only for `route === 'bite'` and now reads `'flesh'` too.
The dosing itself lives in `DOSE16` (`source/main/055zzzzzp-dosed-food.js`), the design in
`docs/plans/LISUNA-POISON.md`, and the cooking rule in `docs/COOKING.md`.

**It is faster than a bite** [S Jessie, 24 Dec: "yes ingestion is faster than a bite"]. A bite leaves a trace in a
wound and takes med71's four days; a mouthful goes straight into the gut and takes about sixteen hours raw or
twenty-seven seared. `DOSE16` wraps `courseTimes72` for a flesh course it started, and leaves every other course,
the player's included, exactly as it was.

A dosed vessel infects exactly one person, the first to drink or eat from it: **[J]** "only one person ingest it and turns
(canon)". The 95% is untouched.

## 7. Open questions for Jessie

- **Keilan carriers.** Should Originals with the carrier role (25%) also face the 95%? Today they are sick and always
  survive, as carriers. That makes the real death rate among infected Originals nearer 64%. When they do die, they now wake
  Pale.
- **Immune Originals (30%) resist infection entirely,** a Pale bite included. So Lisuna or Asha may roll immune, and her
  bite stays only a wound. Is that right for the story?
- **A Pale curing back to life.** Eating a bearer alive still turns a Pale eater back into a villager (`feedLiving71`). If
  turning is dying, should that stop? It is untouched for now.
- **Does a cured person become a bearer?** The old flesh cure passes the bearer line to the eater. Blood does not, for now.
- **The provisional Keilan lines:** *Kosla vosasa aaka*, *Vosa nomontha*, *Nen vosa ma nomontha*, *Ta nuveruu*.
