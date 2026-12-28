# How the shore sounds, and what a scream does out of doors

Jessie, 28 December 2026: "make the scene sound like where it's supposed to be. Like, make it sound like it's outside. Make it sound like it's echoing when she's yelling on the island."
Built for [The Last Line](scripts/lisuna/open/the-last-line/README.md); the shore part is heard everywhere on the island.
Houses, and why the open has no room at all: [Place sound](PLACE-SOUND.md).
Code: `source/main/055zzzzzzz1-open-air.js` (`HH.openAir16`) and `ambTargets` in `source/soundtrack/hearth-soundscape.js`.

**[S]** sourced, **[G]** a game inference. Marked "by search": read in the search engine's summary of the page, not on the page itself, because this machine may not open it.

## What was wrong
- On the beach where Aulinai lies **the sea was silent.** The island only counted water within 7 m of the camera and less than 5 m below it. What played was insects .40, birds of the morning .26, leaves .24, wind .12 (measured in the browser, island 19072573).
- Two players of music ran under the scene, though the script says there is none: the island's score, and the act's own (`SCORE16`).
- The recordings played as they were made, close to a microphone, with one faint copy .38 s later as the only echo.

## The first version, and what was wrong with it
Jessie, 28 December, after listening to 1.14.25: "The echo sounds to dream like, like she's in a cave and not outside in the open."
It had five answers that fed each other, and a reverb of 1.9 s behind them, 4 dB under her voice. The sea also nearly went away while she screamed, which left her voice in an empty space.
That is how a cave sounds. **Rule for the whole game: outdoors there is no reverb tail. At most an echo, and only of a shout.**

## What the real world does
- **[S, by search]** Outdoors a sound loses 6 dB each time the distance doubles, the high notes go first, and the ground takes the most between about 200 and 600 Hz ([SFU, Handbook for Acoustic Ecology](https://www.sfu.ca/sonic-studio-webdav/cmns/Handbook5/handbook/Sound_Propagation.html)).
- **[S, by search]** The ear holds a sound for about a tenth of a second. An echo is heard by itself only from something about 17 m away or more; nearer, it runs into the voice ([Jove, Echo](https://jove.com/science-education/14729/echo)).
- An echo takes the way there and back: twice the distance over 343 m a second. Plain physics, no page read for it.
- **[S, by search]** On La Gomera people whistled across the ravines because a whistle carries up to ten times as far as a shout ([Knowable](https://knowablemagazine.org/article/mind/2021/whistled-languages)). So a scream not reaching the houses is right.
- **[S, by search]** Wide open land is the nearest thing in nature to a place with no reflections at all ([SFU, Tutorial for the Handbook](https://www.sfu.ca/sonic-studio/WSPDatabase/AnalysisDVD/Handbook%20Tutorial/Sound-Environment.html)). Woods do ring a little, off the trunks ([Microsoft Research, 2021](https://microsoft.com/en-us/research/uploads/prod/2021/10/A-fast-forest-reverberator-using-single-scattering-cylinders-MMSP-2021.pdf)).
- **[S, by search]** People who mix film sound say the same: outside there is no reverberation to speak of, and what makes a voice sit outdoors is the air and the place under it ([Creative COW](https://creativecow.net/forums/thread/exterior-reverb/)).
- **Gaps.** No source was found for how loud a cliff's echo is beside the voice that made it, for how loud surf is in the air at a given distance (what is published is measured under water), nor for how surf hides a voice. Those levels are [G].

## What the game does
| Part | How |
|---|---|
| The sea | Looked for along sixteen lines out to 48 m, twice a second. `strand` 0 to 1 says how near. The surf leads and comes from its own side; the wind is stronger; insects, leaves and wood birds fall to a fifth. |
| Her voice | No room under it (nothing below 135 Hz), 2.6 dB less round 370 Hz, a little less at the top. |
| The echo | Rays over this island's own ground find the faces that rise in front of her. The biggest one answers a scream **once**, thin and dull, .34 to .62 s later; a second one is only a trace. Between her voice and the answer there is nothing, because there are no walls and no roof. A whisper and her own voice never come back; a shout comes back at about half. |
| Time | **[G]** The island is drawn small, so the times are stretched 2.8 times: the first answer never sooner than .34 s, so it can't thicken her voice, and never later than .62. |
| The sea and her | The sea never goes away under her; it gives by a fifth while she screams. When the last cry is over it is all there is. |
| Gulls | The first scream puts them up. |
| Music | The ordinary scores stay quiet from discovery through Get up and while she stays on the beach. [Two Taps](AULINAI-MUSIC.md) plays once when she walks inland on the task 57 branch. |

## Measured, 28 December, release 1.14.26
Recorded from the game's own output while the scene was played on the virtual pad (island 905357006):
- the sea alone about −38 dB, her screams about −18 to −23 dB; no music left in the picture of the sound; between two words the sound falls straight back to the sea;
- the echo by itself, drawn offline from three of Jessie's recordings: 15 dB under the voice on the whole (13 to 16; the first version was 4), and gone .6 s after she stops (the first version took two seconds).

**Jessie listened to it, 28 December: "Ok perfect push to main".** `.17` (the answer) and `.055` (the trace) in `faces()`, and `SENDS`, make the echo stronger or weaker.
