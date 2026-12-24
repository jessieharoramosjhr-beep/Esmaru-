# Cooking at fires, and what meat carries (COOK16, THROW16)

Jessie asked for two things:
- "Make sure you can cook meat in the fires too, both camp and wild fire. You should be able to cook all meats,
  animal meats, human meat, pale one meat etc."
- "Eating raw pale one meat can infect you, however eating cooked pale one meat has a lot of healing properties."

Tags: **[S]** sourced, **[G]** a game inference from sourced facts, **[J]** Jessie's own design (game lore).

## Heat has to reach the centre
- **Safe temperatures.** USDA gives these minimum internal temperatures [S]:
  - whole cuts of beef, pork, lamb and veal: 145 °F (63 °C), then a 3-minute rest;
  - ground meat: 160 °F (71 °C);
  - all poultry: 165 °F (74 °C).

  Sources: [FSIS chart](https://www.fsis.usda.gov/es/node/3293), [USDA](https://www.usda.gov/node/14984),
  [USDA poultry](https://www.usda.gov/node/50541).
- **Looks lie.** Colour, firmness and juices are unreliable signs of doneness [S]
  ([USDA](https://www.usda.gov/node/50541)).
- **In game:**
  - A steady hearth or campfire cooks through if you wait.
  - A fierce, uneven fire (a burning house, a wildfire front) cooks faster, but often chars the outside while the
    centre stays raw: "black outside, red at the bone" [G].
  - Meat roasted over a burning house tastes of its smoke [G].

## What each animal carries
- **Trichina worms (trichinellosis).**
  - **Who carries them:** pigs and wild boar; the game's flesh-eaters (wolf, lynx), rats and seals are grouped with
    them [G]. Wild boar is a known source: a CDC MMWR report traced an Illinois outbreak to wild boar sausage [S].
  - **What kills them:** hunters are advised to cook game to 160 °F (71 °C) [S]. Curing, drying and smoking do not
    reliably kill the worms [S].
  - **The illness:** gut upset first, then fever, muscle aches and swelling around the eyes [S].

  Sources: [CDC](https://www.cdc.gov/trichinellosis/about/), [CDC MMWR](https://cdc.gov/mmwr/preview/mmwrhtml/mm6320a4.htm),
  [Virginia DoH](https://www.vdh.virginia.gov/epidemiology/epidemiology-fact-sheets/trichinellosis-trichinosis/).

  In game, 'worm': onset after about a day, then about six game days of aches and weakness, with stamina capped.
- **Birds** (poultry rule, 165 °F) [S]. **Reptiles**, the lizards and the tortoise, are grouped with them for gut
  fevers [G]. In game, 'gripe': onset after hours, then a day or so of cramps and thirst.
- **Fish:** a lower gut-fever risk when eaten raw [G].
- **Gap:** the exact infection rates per animal in 15th-century island herds. The game's odds are tuned, not measured.

## Fire kills animals, and others eat what it leaves
- **At the front:** raptors hunt along the advancing edge of a fire, taking animals flushed by the flames [S].
- **Afterwards:** bobcats, bears, coyotes and raccoons follow fires and scavenge the animals that died in them [S].
- **Firehawks:** some Australian raptors reportedly carry burning sticks to spread fire. The evidence is mostly
  eyewitness accounts [S, weak], and the game does not use it.

Sources: [ScienceAlert](https://sciencealert.com/while-other-animals-flee-fire-raptors-make-a-killing),
[USFWS](https://medium.com/usfws/wildlife-wildfire-how-nature-makes-the-most-of-fire-dca5ac3fb38e),
[Discover: wolves](https://www.discovermagazine.com/gray-wolves-may-use-active-wildfires-to-pursue-prey-while-avoiding-dangerous-fire-fronts-49805).

In game, a beast caught in FIRE16's flames dies as a carcass. Butchered, half its meat is already cooked, charred
and smoke-tainted [G].

## Human flesh
- **Cooking does not make it safe.**
  - **Kuru:** the Fore of Papua New Guinea caught this prion disease through funerary cannibalism. It fell away once the
    practice ended, though new cases kept appearing for decades because the incubation is so long [S].
  - **Prions and heat:** prions resist ordinary cooking and other inactivation [S].

  Sources: [NPR](https://www.npr.org/sections/thesalt/2016/09/06/482952588), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5319347),
  [National Academies](https://www.nap.edu/read/10598/chapter/4), [Utah Genetics](https://learn.genetics.utah.edu/content/basics/prions).
- **In game:**
  - The existing Pale exposure (`applyExposure71 'flesh'`, `055zl`) carries that danger whether the flesh is cooked
    or not.
  - Raw or seared flesh also risks a gut fever [G].
  - People who see it react: they remember it, they are afraid, the company disapproves, and you lose standing.

## Pale flesh [J]
- **What the lore says:** the Pale were people. Their flesh is cold and grey and does not bleed the way meat should.
  - **Raw:** it carries the Pale sickness into you (`SURV63.infection`).
  - **Cooked through:** the fire burns the sickness out, and what is left heals hard: health and stamina come back,
    bleeding stops, and you mend over the next hours.
  - **Seared** (raw at the bone): a little of both.
- **Where it comes from:** a knife or blade on a dead Pale One's body.
- **What people do:** witnesses still recoil.

## Fire and the body: thrown into a fire (THROW16)
- **Contact burns:** the damage depends on how hot the surface is and how long the skin touches it, on a curve from
  hours at about 44 °C down to about a second above 70 °C [S: Moritz & Henriques, 1947, *Studies of thermal injury*,
  Am J Pathol 23:695].
  - **Coals:** a wood fire's coals are hundreds of degrees, so even a brief landing in the fire burns deeply [G].
  - **Clothing:** catches and holds the burning against the body [G, see FIRE.md, people on fire].
- **In game:**
  - **Landing:** the body catches fire (FIRE16) and takes a large dose on contact. A burning house or wildfire is worse
    than a campfire.
  - **Afterwards:** what happens next follows the victim's fire know-how. Those who know drop and roll; the rest run
    burning.
  - **Law:** throwing someone in is an assault. If they burn to death, it is murder.
- **The reference strip:** Jessie's 16-frame strip is AI-made. It is used only for the beats and the timing (clinch,
  struggle round, heave, the backwards flight, the fire roaring up, the watcher). The bodies are the game's own rig,
  with no borrowed anatomy.

## Pale flesh put into water or food (24 Dec 2026)

Jessie asked whether the sickness travels in water. Her answer settles it: **[J]** "yes if it's put in water or food it's
flesh so". So dosing a jug, a pot or a bowl is not a new kind of transmission at all. It is med71's existing **flesh**
route, the same route as eating it off the bone, and that is why it changes nothing anywhere else: a Pale body lying in
a river still infects nobody, because only swallowing the flesh does.

What follows from that, and from **[J]** "only one person ingest it and turns (canon)":

- **One mouthful, one person.** A dosed vessel infects the FIRST person to swallow from it and is then spent. It cannot
  take a second. `DOSE16` (`source/main/055zzzzzp-dosed-food.js`) enforces it, and it is the cap on the whole of
  The Hungry Men (`docs/plans/LISUNA-POISON.md`).
- **Cooked through still ruins it.** The rule above holds: through the fire the sickness burns out and the flesh heals
  instead, so a portion cooked properly doses nobody and `DOSE16.mark` refuses it. Seared — "red at the bone" — still
  carries it, at about half the dose, exactly as `paleDose` already has it. **[J]** "not fully lol" is the instruction.
- **The immune take nothing** (med71's 30% at landfall), and children are never dosed.
- **Turning is still dying.** Whoever swallows it sickens over days, dies about nineteen times in twenty, and gets up six
  hours later at night. Nobody changes while they are alive.
- **It is the same sickness, so it shows the same way.** `055zzzd-the-bite.js`'s fever scan now reads a course taken by
  eating as well as one taken from a bite: the same stages, the same lines, the same roll.
- **Swallowed is faster than bitten** [S Jessie, 24 Dec: "yes ingestion is faster than a bite"]. A bite puts a trace
  into a wound; a mouthful puts the whole of it into the gut. A bitten villager takes med71's four days (24 h of
  incubation, 72 h of symptoms). A dosed one takes **about sixteen hours raw** — dosed at breakfast, dead by dark — and
  **about twenty-seven hours seared**, because red-at-the-bone is a smaller dose. So the door she picks changes the
  tempo as well as the man: the jug kills fastest and the half-cooked bowl takes a day longer. Everything else is
  unchanged: same stages, same lines, same nineteen in twenty, and up within six hours of dying.
- **[G]** A mark nobody took goes stale after three days: water is tipped out, a pot is scoured, meat goes off.


## Gaps
- **Guanche taboos around butchery:** a claim that the Guanche treated butchers as unclean was not found in the
  sources searched ([ULPGC](https://mdc.ulpgc.es/files/original/b83e2f4184a73235875b6255da55de1ff8e7a75d.pdf)
  covers post-conquest butchers only). Not used.
- **How the Guanche cooked meat:** Abreu Galindo describes goat meat boiled and roasted, eaten with gofio, milk and
  butter on Fuerteventura [S] ([eldiario.es](https://www.eldiario.es/canariasahora/patrimonio-canarias/aborigenes-canarios-cocinaban-tecnicas-culinarias-cocineros-estrellas-michelin_1_13293208.html)).
  The Keilan's cooking lines could use this later.
