# G, HEIRFACE16: every heir a person of their own, and the way to the water

## Files
- `source/main/055zzz7j-heirs-face.js` (HEIRFACE16). Two parts in one file. Part 1 (the founder's stamp) works alone, without any other module of the creator. Part 2 (roads, first face, Done, saves, basin, next generation, lines) opens nothing until `HEIRFACE16.live = true` or `S.made16 === true`.
- `tests/heir-roads.cjs`: `stamp` (daughter, son, oldsave), `roads` (roadA, roadB, others, life), `saves` (home), `mix` (no browser).
- `team/creator/out/lines-to-read.md`: every spoken line, a draft, off.

## How it works
**Part 1.** `switchTo:before` asks whether the one about to be played truly is the founder; `switchTo:after` gives the marks (`FAM.castId112`, `FAM.trueName112`) to the person who is played: none for a child. `dna.sex` and `FAM.sex` are written together. `extLoad:after` (98990, before ALVARO_KEEP asks at 99000) mends old saves once: wrong marks off, every number that was still his given back from the parents by the same seeded mix that drew the child at birth.

**Part 2.**
| Road | Who | How it is caught |
|---|---|---|
| A, G, J | child heir after First Light, title start, a Pale founder's child | "Go on" of the years panel (`hr3YearsOk`), before the film |
| B, F | child heir after the Dark Path, title start | "Go on" of "What the years made" (`hr3madeOk`); with nothing to tell, by itself after 8 s |
| D | a relative after the ending | after `completeHandover112` |
| C, E | a new person | where the old page opened (`openCAS`, full) |
| H | A Life on the Island | the same; the heir of Lerma, played by the game, is asked nothing |
| I | "Play as" | after `switchTo`, when no other road spoke up; under 18 it waits for the birthday |
| free world, Creative | the player's own person | where the old page opened |
| never | the founder, people of the cast, anyone under 16 | |

First face: `MADE16.random({sex, people, seed, parents})`: two features from the mother, two from the father, five from others, at least 2.0 mm from everybody whole. A parent gives what they really have: a made face its recipe, one of our people with a model their own features (looked up by a number, no name), anyone else the old sliders. Skin, eyes and hair colour as they were born (LIN119).
Done writes together: `face16`, both sexes, nearest old genes and colours, `casMade`, `look1125='own'`, `_v`, name, then a checkpoint and a save. Blood, faith, law, number, parents: untouched.
Until the first sleep the basin at home offers the whole face again; after it hair and beard. The old page at the mirror keeps clothes and walk.
Nothing holds up the story: 14 s for the page to appear, 3 s after it vanished, errors caught.

Saves (all optional): `dna.face16`; `P118.face16due {road,uid,day,wait}`; `P118.face16 {uid,day,done,slept,said}`; `P118.par16 {uid,m,f}` (a small copy of both parents' looks).

## Row for source/main/INDEX.md
| `055zzz7j-heirs-face.js` | HEIRFACE16: every heir is a person of their own (the founder's marks stay with the founder, old saves mended); the roads to the heirs' creator, the first face with two features of each parent, Done and saves, the basin at home until the first sleep, faces for the next generation, people's lines (off until read) |

## Text for docs/HEIR-CREATOR.md
### Whose child
- [S] In families the cheekbones, the breadth of the face, the end of the nose, the lips and the inner corner of the eye run on most clearly (sources in `sims.md` section 4). These are drawn first for the heir.
- [G] Two features from each parent, five from others; Jessie, 25 Dec 2026: "Mix with their parents in it".
- [G] The first face is dealt only plain hairstyles: no cut that means mourning or punishment, no old woman's curls. Those are for the player to choose.
- [G] The face may be changed until the heir's first sleep, after that only hair and beard (Jessie, 25 Dec 2026). An heir who was never given the page may have it once at the basin.
- [G] A mother who was held in the house: her features run on like anyone's, but no line speaks of the father as her husband.
### Every heir is somebody else than the founder
- The founder's marks are cleared whenever somebody else is played. Before 25 Dec 2026 every child heir was drawn, voiced and measured as Mateo within a second of taking over. Saves from that time are mended when they load.
- Gap: hair style, build and beard at birth were kept nowhere, so a mended heir gets those three drawn again from their own number (always the same).
