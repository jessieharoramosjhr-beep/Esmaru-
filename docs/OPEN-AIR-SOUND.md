# How the shore sounds, and what a scream does out of doors

Jessie, 28 December 2026: "make the scene sound like where it's supposed to be. Like, make it sound like it's outside. Make it sound like it's echoing when she's yelling on the island."
Built for [The Last Line](scripts/lisuna/open/the-last-line/README.md); the shore part is heard everywhere on the island.
Code: `source/main/055zzzzzzz1-open-air.js` (`HH.openAir16`) and `ambTargets` in `source/soundtrack/hearth-soundscape.js`.

**[S]** sourced, **[G]** a game inference. Marked "by search": read in the search engine's summary of the page, not on the page itself, because this machine may not open it.

## What was wrong
- On the beach where Aulinai lies **the sea was silent.** The island only counted water within 7 m of the camera and less than 5 m below it. What played was insects .40, birds of the morning .26, leaves .24, wind .12 (measured in the browser, island 19072573).
- Two players of music ran under the scene, though the script says there is none: the island's score, and the act's own (`SCORE16`).
- The recordings played as they were made, close to a microphone, with one faint copy .38 s later as the only echo.

## What the real world does
- **[S, by search]** Outdoors a sound loses 6 dB each time the distance doubles, the high notes go first, and the ground takes the most between about 200 and 600 Hz ([SFU, Handbook for Acoustic Ecology](https://www.sfu.ca/sonic-studio-webdav/cmns/Handbook5/handbook/Sound_Propagation.html)).
- **[S, by search]** The ear holds a sound for about a tenth of a second. An echo is heard by itself only from something about 17 m away or more; nearer, it runs into the voice ([Jove, Echo](https://jove.com/science-education/14729/echo)).
- An echo takes the way there and back: twice the distance over 343 m a second. Plain physics, no page read for it.
- **[S, by search]** On La Gomera people whistled across the ravines because a whistle carries up to ten times as far as a shout ([Knowable](https://knowablemagazine.org/article/mind/2021/whistled-languages)). So a scream not reaching the houses is right.
- **Gaps.** No source was found for how loud surf is in the air at a given distance (what is published is measured under water), nor for how surf hides a voice. Those levels are [G].

## What the game does
| Part | How |
|---|---|
| The sea | Looked for along sixteen lines out to 48 m, twice a second. `strand` 0 to 1 says how near. The surf leads and comes from its own side; the wind is stronger; insects, leaves and wood birds fall to a fifth. |
| Her voice | No room under it (nothing below 135 Hz), 2.6 dB less round 370 Hz, a little less at the top. |
| The echo | Rays over this island's own ground find the faces that rise in front of her: up to five, each with its own delay, side and dullness. Two faces hand it on to each other, so a name comes back more than once. A whisper has no echo; her own voice only a trace; "Aulinai?" called across the beach a little; a shout and a scream all of it. |
| Time | **[G]** The island is drawn small, so the times are stretched 2.8 times: .18 to .87 s on the test island. |
| The sea and her | The sea draws back while she screams. When the last cry is over it is nearly silent for two seconds, and then the sea is all there is. |
| Gulls | The first scream puts them up. |
| Music | None from the moment she sees her until she gets up, and 45 s after. Music made for this is task 57 in [the tracker](unfinished-work.md). |

## Measured, 28 December, release 1.14.25
Recorded from the game's own output while the scene was played on the virtual pad (island 905357006):
- the sea alone about −39 dB, her screams about −18 to −23 dB; no music left in the picture of the sound;
- the echo by itself, drawn offline from three of Jessie's recordings: 4 to 6 dB under the scream at its loudest, and still there about a second after her voice has stopped, when the voice itself is gone in a tenth of that.

**Nobody has listened to it but the numbers.** Loudness and length are for Jessie's ear: `SENDS`, `STRETCH` and `.46` in `faces()` make the echo stronger, longer or weaker.
