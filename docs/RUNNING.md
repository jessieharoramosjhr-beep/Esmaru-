# How Lisuna runs

Jessie, 28 Dec 2026: "she runs really fast which is good but there's no resistance from the ground, wind, hills, she just runs fast as hell and it sounds like Minecraft." Then: "her stamina levels should affect how she runs too, if it's low she can't run as fast as, starts panting, she'll run almost at a walking pace." And: "Look at how professional runners and the indigenous runners do it I feel like that could be her thing."

**What was wrong, measured.** 8.8 m/s on everything, up a slope of 1 in 4 too; her breath gone in 6 seconds and back in 4; every footstep one of a few recordings at one loudness.

[S] = from a source below. [G] = a game choice drawn from it. Pages marked *(summary)* could not be opened from here and were read as search summaries.

## What holds a runner back
| | What is known | In the game |
|---|---|---|
| **Hills** | [S] The energy of a metre run on a slope *i*: 155.4i⁵ − 30.4i⁴ − 43.3i³ + 46.3i² + 19.5i + 3.6 J/kg (Minetti and others 2002, [quoted here](https://cob.silverchair.com/jeb/article/221/15/jeb182303/19414/)). Up 1 in 10 costs about 1.7 times the flat, up 1 in 5 about 2.5 times; cheapest is down 1 in 5; steeper down costs more again, because you brake | `hillCost`. [G] She pays part of it in speed and part in breath |
| **Sand** | [S] Running on dry sand costs about 1.6 times firm ground ([Lejeune 1998](https://pubmed.ncbi.nlm.nih.gov/9622579/)); against grass 1.2 to 1.5 times (Pinnington and Dawson 2001, Binnie 2014, *summary*) | Loose black sand 1.55, picón 1.45, pebbles 1.40. **Gap:** no source for wet sand; [G] sand the sea has packed is firm |
| **Mud** | **Gap:** no figure found | [G] Earth in heavy rain up to 1.35 |
| **Wind** | [S] It grows with the square of the air's speed past you; about 8% of the energy at a 5,000 m pace in still air, 16% in a sprint ([Pugh 1970](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331759/), [1971](https://pubmed.ncbi.nlm.nih.gov/5532903/)) | `airCost`, with the island's own wind (`WEB16`), less in the lee. A wind from behind helps a little |
| **Breath** | [S] There is a pace that can be held and a store that is spent above it: 3.4 to 3.8 m/s for people who run for pleasure (Hunter 2023, *summary*). [S] Elite women sprint at 8.9 to 9.7 m/s | [G] She can hold 4.5 m/s, 5 in her rhythm, and touches 8.8 when fresh |

## Runners to learn from
- **The Rarámuri (Tarahumara)** of northern Mexico, the best studied. [S] Their long races are run at a steady jog, about 9.6 km/h on average, with much walking; the endurance comes from work, walking and dancing all their lives, and they are not born to it
  ([Lieberman, Mahaffey and others 2020](https://www.journals.uchicago.edu/doi/10.1086/708810), *summary*; [press account](https://phys.org/news/2020-07-tarahumara-culture.pdf)). The authors warn against the story of the "athletic savage". **So her running is written as something learnt, on goat paths, never as blood.**
- [S] Rarámuri women have a race of their own, throwing a hoop ahead with a stick and running after it in long skirts, for hours ([Google Arts & Culture](https://artsandculture.google.com), *summary*).
- **Feet.** [S] Rarámuri in thin sandals land on the middle or front of the foot far more often than those in modern shoes (40% middle, 30% front, 30% heel; in shoes 75% heel), and overstride less ([study](https://doaj.org/article/acdd48c279744b6cb6602c122c575594), *summary*). [S] People used to running barefoot take shorter, quicker steps (2.80 against 2.69 a second, *summary*).
- **Up and down.** [S] Uphill: quicker, shorter steps and hardly any flight. Downhill: longer steps and braking ([Vernillo 2017](https://pubmed.ncbi.nlm.nih.gov/27501719/), [review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12592170/)).
- **Breath and step.** [S] Runners tend to lock their breathing to their steps, most often one breath to two strides, and practised runners more so ([Daley 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3741319/), [review](https://pubmed.ncbi.nlm.nih.gov/26194932/)). Whether it saves energy is disputed.
- **The islands.** [S] Cadamosto, 1455, writes of Canary islanders going barefoot from rock to rock, leaping like goats; Espinosa, 1594, is quoted for people running down goats on steep, rocky ground (*summary*, the second from a secondary page). **Gap:** no source was found for women running there.
- **Tired.** [S] What tiredness does to posture differs from study to study ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7926175/)). [G] How she sinks is a choice, made to be read at a glance.

## Her way of running [G]
- **Her rhythm.** Hold an even pace for some seconds and she finds it: short, quick steps, upright and loose, one breath to two strides, quieter feet, and she can keep going. A sprint, a stop or a hard turn loses it. This is her thing: the fast way to get far is not to push.
- **Flat out** she is as fast as before, for about 40 seconds and not for 6.
- **Low on breath** her top speed falls all the time, without a step in it: about 4.6 m/s at a quarter, 2.2 when it is gone, which is hardly more than a walk, and she pants. Standing, she has it back in about 11 seconds.
- **The run after Aulinai** is made on fear: her own tiredness is left out of it, the hills and the sand are not.
- **Her step.** She took 7 steps a second flat out: a patter, and part of what sounded wrong. Her graceful walk and her people's manner of walking each shorten a step, and that went for running too. The aim is 5.6 steps a second flat out and 4 in her rhythm. **Not working yet (28 Dec, 19:34):** `HH.effort16.step` rises to 1.24, but on the pad the reach she runs by stays at .473 and she still takes 7 a second; the lengthening does not get from `F.step` (`055zzzzzz1`, `write`) to `GAIT104_T`'s `R`. Jessie's reference clips have 5.5 and 3.85 ([MOVEMENT.md](MOVEMENT.md)). These are quicker than a full-size runner's, because people are drawn at 85% of life size and run at full-size speeds.
- **Spent, she is too slow to be "running",** so tiredness has a measure of its own (`slog`): the sunk trunk, the dragging foot and the short step show at 2 m/s too.
- **Nobody else has it yet.** Mateo and everybody else run as before.

## What it does (seed 36366325, `tests/her-run.cjs`)
| | m/s |
|---|---|
| Level ground, fresh | 8.6 to 8.8 |
| Up 17% | 4.7 |
| Up 17%, out of breath | 1.6 |
| Loose black sand | 7.0 |
| Sand the sea has packed | 8.0 |
| Earth in heavy rain | 7.4 |
| Into the trade wind, into a storm | 7.9, 7.1 |
| Flat out until it is gone | 2.1 |

## Her steps
- [S] A foot that lands on the heel and one that lands on the front of the foot sound different ([study](https://pubmed.ncbi.nlm.nih.gov/34911076/)). [G] So a bare foot has a sound of its own under the sound of the ground.
- **All recordings, nothing made by a machine**, because Jessie has turned down electronic sounds twice: a bare foot (10 steps), running through tall grass (14), twigs (6), all by Joseph Sardin, CC0 ([credits](../game/audio/sfx/CREDITS.md)).
- Each step is the ground, the weight of a bare foot, grass at a run, now and then a twig, and a drag when she is tired or in loose sand. Loudness and pitch follow her speed, the hill, her tiredness and her rhythm; left and right are apart; a recording never comes back within four steps. **This sameness is what sounded like Minecraft.**
- The air she runs into is heard past her ears.

## Where it is
`source/main/055zzzzzzz7-her-run.js` (`HH.effort16`), `055zzzzzzz8-her-steps.js` (`HH.steps16`). `?run=old` in the address gives the old run back, to compare. Tests: `tests/her-run.cjs` (numbers, no browser, 10 s) and `tests/her-run-played.cjs` (the pad, pictures in `qa/her-run/`, every footfall).
