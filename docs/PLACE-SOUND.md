# Every place has its own sound: houses and open ground

Jessie, 28 December 2026: "Is there a way for the world to naturally have fx in certain parts of the world, like if you're in a cave it'll sound like it, if you're outside it'll sound like it, if you're in the house", then "start doing the sound thing, start with in the home and outside in the open".
Task 60 in [the tracker](unfinished-work.md). Code: `source/main/055zzzzzzz3-place-sound.js` (`HH.placeSound16`) and `source/soundtrack/hearth-soundscape.js`. Test: `tests/place-sound.cjs`. The shore and the echo of a scream: [Open-air sound](OPEN-AIR-SOUND.md).

**[S]** sourced, **[G]** a game inference. "By search": read in the search engine's summary of the page, not on the page itself.

## What was wrong
- A voice, a step and a blow sounded the same in a house as on a hill.
- Inside a Keilan house the birds, the wind and the sea went on as if there were no walls.
- The island's soundscape had a reverb of 1.7 s on it at all times, out of doors too. That is a cave.

## What the real world does
- **[S]** Sabine's rule: how long a room rings is .161 times its volume, over all the sound its surfaces take. An open window takes everything that reaches it ([by search: arXiv 2111.01900, lecture notes on room acoustics](https://arxiv.org/pdf/2111.01900)).
- **[S, by search]** Bare earth walls take next to no sound, and keep the outside out well ([raw earth building in Colombia, Porto 2016](https://documentacion.sea-acustica.es/publicaciones/Oporto16/104.pdf)).
- **[S, by search]** Reed takes a lot: more than half at 500 Hz once the layer is over about 8.5 cm ([Sound absorption properties of reed](https://www.academia.edu/14248244/SOUND_ABSORPTION_PROPERTIES_OF_REED)); straw and reed over nine tenths of the middle and high notes ([Sustainable acoustic absorbers from the biomass](https://www.researchgate.net/publication/251448266_Sustainable_acoustic_absorbers_from_the_biomass)).
- **[S, by search]** Through a door, the loudness follows how much of it is open: ten times the logarithm of the open part ([Dynamic Portal Occlusion, arXiv 2107.11548](https://arxiv.org/pdf/2107.11548), a paper about games).
- **[S, by search]** Out of doors there is no reverberation to speak of ([Open-air sound](OPEN-AIR-SOUND.md)).
- **Gaps.** Nobody was found to have measured a round stone house with a roof of branches and earth, nor how much sound skins, mats and people take in one. Nothing was found on how Red Dead Redemption 2 does its doors and rooms. The low figures for earth walls disagree between studies of different blocks; the game uses the low ones.

## What the game does
| Part | How |
|---|---|
| Where you are | Four times a second it spreads from you through the free space at head height until it meets walls, a door or the sky, on the island's own blocks. So it works for every house: Keilan, Castilian and any the player builds. It measures from the floor, so standing on the bed changes nothing. |
| In a room | Voices, steps and blows come back off the walls, 13 dB under the sound itself **[G]**. How long is Sabine's rule on that room. |
| The outside, from inside | Birds, wind, rain, sea, thunder, animals and people out there come in by the door, and a little through the walls. Quieter and duller toward the back, and more so with the door shut. Never silent: danger must still be heard. |
| Rain | Drips and drums on the roof over you. |
| In the open | No room. The reverb is not even connected. |
| Not touched | Music, menus, dreams and memories, and what is in Lisuna's own head. Caves keep the sound they had until their piece of this task. |

## Measured, 28 December, on the pad in Lisuna's house (island 905357006)
| Where | A low note from outside | A high one |
|---|---|---|
| In the open | 0 dB | 0 dB |
| In the doorway | -2 dB | -2 dB |
| By the back wall, door open | -12 dB | -14 dB |
| By the back wall, door shut | -20 dB | -51 dB |

- Her house: 35 m² of floor, .49 s. A plank house of the same kind .63 s, a stone one .96 s.
- A knock in the house: what the room gives back is 20 dB under it a tenth of a second later, and gone after .3 s. In the open: nothing.
- One look takes about .05 ms.

**Jessie has not listened to it yet.** `level` in `HH.placeSound16` makes the room stronger or weaker; `.11` and `850` in `apply()` are how loud and how clear a shut door lets the island in.

## Next, in Jessie's order
1. Caves: narrow tubes tight, big chambers long and deep.
2. The rest: a faint echo of a yell in ravines, soft woods, dull under water, and somebody talking inside a house heard muffled from outside.
