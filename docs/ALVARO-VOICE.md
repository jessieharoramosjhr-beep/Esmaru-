# Álvaro's voice while you play him

**Maintenance — [Audio Brief](briefs/current/AUDIO-BRIEF.md), [Language Brief](briefs/current/LANGUAGE-BRIEF.md).** Keep recordings, lines, language/meaning, performance direction, exact source and cue bindings aligned. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

All of Álvaro's recorded lines go through one voice, `PALE_VOICE` (`055zjv`). It plays one line at a time, at one
volume, under the mute and the subtitles. Each line rests after it is said, so it stays rare enough to mean something.
His lines play only while the player is Álvaro, the founder. His heir, or a player who has woken as a Pale One, has
other voices.

| Module | Lines |
|---|---|
| `055zjv` | Pale encounters, hurt grunts, low health, stamina |
| `055zzo` | Combat taunts, screams on fire and at death's door |
| `055zzj` | Hunger lines |
| `055zzt` | Everyday lines and thorn lines (`ALVARO_LIFE16`), this page |

## Everyday lines (Jessie's recordings, 16 Dec)

Every line comes from a real event in the world, never from a timer.

| Trigger | Line (direction) | File | What fires it |
|---|---|---|---|
| Petting an animal | «Ven aquí, pequeño.» (unexpectedly gentle) | `alvaro_pet_01` | Any **Pet** choice in the action menu: strays (`027`) and animals you have tamed (`054d`). |
| Waking up exhausted | «No he dormido una mierda.» (groggy, irritated) | `alvaro_woke_01` | A real sleep ends (`finishSleep65`) after less than 4 h, or is broken off before 6 h. A wait does not count. |
| Entering a dark cave | «No veo un carajo.» (uneasy) | `alvaro_dark_01` | He stands under natural rock with no sky and no lit block, with no torch or lantern in hand. Said once each time he goes in, and again only after 25 s back outside. |
| An enemy blocks his attack | «¡Quedaos quieto, cabrón!» (aggressive) | `alvaro_blocked_01` | His blow is blocked or parried by a person or a Pale One (`fireCombatHit102` with `blocked`). Two times in three. |
| Falling from a height | «¡Ah, coño!» (panicked) | `alvaro_fall_01` | In the air, falling fast, over a drop that will hurt him (`landingDamage1145`) but not kill him. A fall that kills gets the scream (`055zzo`). |
| Drinking water | «Ah… mucho mejor.» (relieved) | `alvaro_drink_01` | `drink()` when his thirst was below 55. |
| Discovering a corpse | «¿Pero qué mierda…?» (disturbed) | `alvaro_corpse_01` | A body (ROT16's body props) within 7 m and in front of him, the first time he sees it. Not right after a fight, so not the man he just killed. |
| An unexplained noise | «¿Qué coño ha sido eso?» (alert) | `alvaro_noise_01` | At night or under rock, a Pale One watching or creeping 6–18 m behind him now and then disturbs a stone or gravel. The sound plays where it stands, and he says the line. Other systems call `ALVARO_LIFE16.heard(x, y, z, what)` for their own unexplained sounds; the planned falling stones in the caves are one. |
| Escaping combat | «Por poco…» (breathless) | `alvaro_escape_01` | He was in a fight and lost more than 4 health, and the foe is still alive and still after him. He has put more than 16 m between them for 3 s. |

**[G] Design notes:**
- The noise line has a real source: a Pale One behind him, which he cannot see. That makes the line a warning the
  player can learn to read, not a scare from nowhere. It fits the brief's "quiet dread".
- The dark line needs no light in hand. A lantern is the answer to it, which ties it to the caves (`055zzr`, `055zzs`)
  and to carrying light.

## Thorns, plants and scratches (Jessie's recordings, 16 Dec)

Jessie: "these are reaction lines thorns, plants and scratches … right now it just screams ah mierda … it should play all".

| Line (direction) | File |
|---|---|
| «¡La madre que lo parió!» (brief pain, annoyed) | `alvaro_thorn_madre_01` |
| «¡Hasta las plantas de esta isla me quieren matar!» (angry) | `alvaro_thorn_island_01` |
| «Maldita planta.» (annoyed) | `alvaro_thorn_plant_01` |
| «¡Ahhh! ¡Hijo de puta!» (sharp cry) | `alvaro_thorn_cry_01` |
| «Malditas espinas.» (irritated, muttering) | `alvaro_thorn_spines_01` |
| «Sss… ah» (clenched teeth, sharp inhale; sent after the first five) | `alvaro_thorn_hiss_01` |

**What hurts:**
- **The cardón** (*Euphorbia canariensis*).
  - [S] Its stems carry short paired spines, 5–14 mm, along the ribs.
  - [S] Damaged tissue gives a caustic white latex that irritates skin and is dangerous to the eyes and mouth. Growers
    advise gloves and eye protection.
  - Sources: [Wikipedia, Euphorbia canariensis](https://en.wikipedia.org/wiki/Euphorbia_canariensis);
    [LLIFLE](https://llifle.com/Encyclopedia/SUCCULENTS/Family/Euphorbiaceae/15754/Euphorbia_canariensis);
    [University of Arizona arboretum](https://apps.cals.arizona.edu/arboretum/taxon.aspx?id=1103).
  - In the game, the scratch already existed (`036`, `tick119`): standing in a cardón costs 1 health at most every 30 s,
    with a toast about the spines and the milk.
- **The Canary palm** (*Phoenix canariensis*).
  - [S] The lowest leaflets of each frond are modified into long, very sharp spines on the lower petiole. They often
    injure the workers who handle the fronds.
  - Sources: [UF/IFAS ST439](https://edis.ifas.ufl.edu/publication/ST439);
    [NC State Extension](https://plants.ces.ncsu.edu/plants/phoenix-canariensis).
  - In the game, the coast-hazard rules (`055zg`, `game/coast-hazards.js`) already prick him for 0.55 health when he
    pushes through a young palm or picks its dates.
- **The rest of `055zg`'s plants:** the spiny rush on wet ground, cutting a cardón (its milk burns), the red tajinaste's
  itch, and the sap of a snapped tabaiba branch.
- [G] Every one of these hurts now plays a thorn line. The small ones (rush, itch, sap) speak at most once in 20 s,
  and not every time, so walking through rushes doesn't become a stream of swearing. Darnel is poison, not a plant
  hurt, and stays silent here.

**How a line is picked [G]:**
- Every plant hurt plays one of the six, from all six.
- The same line never plays twice running. A line not yet heard this session is four times as likely, so all six come
  up early in play.
- Weights by what happened:
  - a scratch leans to the annoyed lines;
  - a palm spine in the hand leans to the sharp cry;
  - a second plant hurt within five minutes brings «¡Hasta las plantas…!», though not twice within two minutes.
- The plant line takes the place of the plain hurt grunt (`055zjv`). That grunt was the «¡Ah, mierda!» Jessie heard.
- The cause was mostly the cardón's milk, not the spines. 055zg's burn takes a whole point of health at a time for
  about 20 s after the scratch, and the hurt watcher answered every point with the grunt.
- While a plant burn or sting is on him, a light hurt now counts as the plant: no grunt. Now and then, not within 12 s
  of the last, a burn tick gets one of the thorn lines instead.

**Gaps:**
- Other spiny island plants, the bramble (*Rubus*) at the laurel-forest edges and the *Launaea* scrub, are not in the
  flora yet. When they are added through `055zg`'s rules, they speak on their own; any other source can call
  `ALVARO_LIFE16.plantHurt('scratch' | 'stab', what)`.

## Lines in Jessie's table with no recording yet

Each one already has a natural hook. Each can be wired the same way once it is recorded.
- Inventory full
- Locked door
- Lock picked
- Caught stealing
- Weapon breaks
- Nearly drowning
- Cold water
- Chopping wood
- Lifting a heavy object
- Starting a fire
- The fire goes out
- Missing an attack
- Chasing a fleeing NPC
- Someone knocks at night (`KNOCK16`)
- Spoiled food
- An NPC refuses an order

## Test

`tests/alvaro-life-voice.cjs` runs each trigger on the virtual Xbox controller, with the negative cases alongside:
- a full night says nothing;
- not thirsty says nothing;
- blocked by an animal says nothing;
- the same body seen twice gets the line once;
- a lantern in the cave says nothing.

Screenshots go in `qa/alvaro-life-voice/`.
