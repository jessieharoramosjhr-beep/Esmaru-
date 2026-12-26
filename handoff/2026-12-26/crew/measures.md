## Heights and measures (26 Dec 2026)

Tags: [S] sourced. [S, search] the figure stands in the extract a search engine gave of the source; the page itself could not be opened from here, so whoever quotes it further should look it up once. [G] our own inference or choice. [M] measured on our own models or in the game.

### What was wrong

- [M] Every grown body in the game but Mateo's (measured: 24 people of the cast and 3 villagers) stands on the sculpted man or woman (`055zzh`) whose **hip joint** lies too high: at 0.565 to 0.58 of the height in men, 0.54 to 0.55 in women; a person's is at 0.53. The skin is right (the crotch is at 0.48 with it and without it); it is the joint the leg turns on, and knee and waist with it. Clothes and models that were made on the body before it, with the hip at 0.53, are drawn out by 8 cm: longer legs, the trunk pushed up under the chin, a short neck.
- [M] Gil, Fray Tomás, Battista (and Ivo, Toma, Willa, young Ralena, Aulinai, Oswin) were dumped for their own models **before** the sculpted body had finished loading. `tools/people/dump.cjs` waited for the lab and not for it. The first few of each run got the old joints, everyone after them the new ones. The game itself had not changed: held back by hand, it gives the numbers in the dumps; let through, it gives the ones it draws today.

| metres | leg (sole to hip) | trunk (hip to shoulder) | thigh |
|---|---|---|---|
| Gil: dump of 25 Dec / the game with the sculpt held back | 0.9601 / 0.9601 | 0.4146 / 0.4146 | 0.4255 / 0.4255 |
| Gil: the game as it was | 1.0390 | 0.3457 | 0.5134 |
| Fray Tomás: dump / held back / as it was | 0.9349 / 0.9349 / 1.0140 | 0.4101 / 0.4101 / 0.3402 | 0.4106 / 0.4106 / 0.4996 |
| Battista: dump / held back / as it was | 0.9630 / 0.9630 / 1.0385 | 0.4120 / 0.4120 / 0.3463 | 0.4139 / 0.4139 / 0.4982 |

### What a body really measures

- [S, search] Shares of the height, Drillis and Contini (1966, a report of New York University), as Winter prints them (*Biomechanics and Motor Control of Human Movement*, fig. 4.1): knee 0.285, hip joint 0.530, shoulder joint 0.818, fingertips of a hanging arm 0.377. Upper arm 0.189, forearm 0.145, hand 0.128 ([O&P Library](https://www.oandplibrary.org/al/1972_01_001.asp), [the article](https://www.scribd.com/document/709908571/articulo-original-drillis-y-contini-1)).
- [S, search] American soldiers, ANSUR II (4082 men, 1986 women): middle height of men 175.5 cm, of women 162.6 ([explorer](https://ergoassessment.cam/ansur-2-data-explorer/)). Men: top of the shoulder 144.1 cm (spread 6.3), crotch 84.6 cm (4.7), which is 0.82 and 0.48 of the height ([paper](https://www.sciencedirect.com/science/article/am/pii/S0022437520300724) or the CDC report [224382](https://stacks.cdc.gov/view/cdc/224382); which of the two pages had the figures is not certain). Head and trunk 48.7 % of the height in men, so the hip at about 0.513 ([preprint](https://arxiv.org/pdf/2610.25187)).
- [G] A hip at 0.51 to 0.54 of the height is a person, 0.57 is not. **The proportions in the old dumps are the natural ones, the ones the game drew are not.**

Heights of people in Castile, from graves:

- [S, search] Uceda (Guadalajara), 13th and 14th century: men 164.3 cm, women 153.5. Ávila, San Nicolás, 10th to 14th century: men 164 to 176, women 152 to 165 ([Oppidum 18](https://oppidum.es/oppidum-18/opp18.10_dorado.et.al_caracterizacion.antropologica.pdf)).
- [S, search] San Baudelio de Berlanga (Soria), 12th and 13th century: men 168.9 or 166.4 cm, by two formulas ([1](https://www.researchgate.net/publication/351068518), [2](https://www.researchgate.net/publication/320077626)). Quintana (Álava): men about 165, women 155.5. Castile and León together: 164.6 and 152.9; the date is unclear ([SEAF 32](https://www.seaf.es/images/seaf/papers/vol32/revista%20seaf%2032%20mini.pdf)).
- [S, search] England, Middle Ages: men 170.5, women 158.6 ([York Osteoarchaeology](http://www.yorkosteoarch.co.uk/pdf/0406.pdf)).
- [G] So Fray Tomás (164), Diego (166), Samuel and Battista (169, 170) are ordinary men of their time, Gil (177) and Arkaitz (180) tall ones whom people remember, and Inés (163) is a tall woman, some 8 cm over the middle.

**Not found:** hip, shoulder or sitting heights of Castilians of the 1400s and 1500s; sitting height of Europeans of that time at all; girths of anyone then. The girths below are [G], from each one's sheet and age.

### What each one has now

In `game/story/cast.json`, `dna.bones` (joints, shares of the height), `dna.build` (how much wider and deeper than the shared shape) and `bodyV`; read by `055zzz7v-own-measures.js`. Far figure, clothes on it, poses, holds and own model stand on the same bones.

Finished models without hair (person.sh shape), centimetres, a tape round the skin [M]. In brackets what it was. Litres are about kilos.

| | Arkaitz | Gil | Battista | Samuel | Diego | Fray Tomás | Inés | (Mateo) |
|---|---|---|---|---|---|---|---|---|
| Height | 180 (182) | 177 (177) | 170 (178.5) | 169 (177) | 166 (176) | 164 (176.6) | 163 (172) | 171.4 |
| Hip joint, share | .537 (.573) | .530 (.530; in the game .575) | .520 (.528; .57) | .538 (.568) | .522 (.576) | .518 (.518; .565) | .516 (.542) | .543 |
| Knee | .298 | .290 | .284 | .292 | .285 | .280 | .281 | .289 |
| Shoulder joint | .803 | .799 | .800 | .793 | .804 | .783 | .795 | .825 |
| Fingertips | .374 (.451) | .414 (.414) | .391 (.408) | .377 (.457) | .375 (.461) | .380 (.414) | .380 (.449) | .430 |
| Shoulders across | 48.3 (48.0) | 49.2 (49.2) | 50.2 (47.5) | 42.2 (46.3) | 48.2 (47.4) | 45.7 (47.1) | 44.3 (41.8) | 48.7 |
| Neck | 38.3 | 35.7 | 40.4 | 39.1 | 40.5 | 39.5 | 32.5 | 37.6 |
| Chest | 97.0 (98.4) | 90.7 (90.7) | 107.0 (93.8) | 87.1 (92.5) | 100.0 (94.0) | 98.0 (94.4) | 91.9 (87.2) | 90.4 |
| Waist | 78.9 (74.8) | 95.4 (95.4) | 99.5 (76.3) | 77.2 (80.0) | 80.0 (77.4) | 96.0 (85.8) | 75.9 (63.4) | 67.2 |
| Belly, widest | 85.0 (82.2) | 101.8 (101.8) | 101.5 (87.3) | 82.8 (90.3) | 85.0 (87.6) | 102.3 (95.5) | 90.5 (97.2) | 79.9 |
| Hips | 92.0 (100.9) | 90.7 (90.7) | 101.1 (93.0) | 87.5 (108.8) | 90.0 (106.3) | 99.9 (98.1) | 99.0 (106.4) | 85.1 |
| Upper arm | 28.6 (24.8) | 24.6 (24.6) | 32.6 (29.2) | 24.7 (26.7) | 30.2 (27.6) | 29.2 (28.1) | 28.6 (20.9) | 35.1 |
| Forearm | 27.5 (26.5) | 23.9 (23.9) | 28.1 (24.9) | 22.9 (24.5) | 28.1 (25.4) | 24.7 (22.9) | 25.2 (22.5) | 27.7 |
| Wrist, where the hand is sewn on | 17.3 | 15.1 | 16.6 | 15.4 | 17.3 | 15.5 | 14.7 | 14.8 |
| Thigh | 54.0 (56.2) | 46.6 (46.6) | 59.5 (54.9) | 49.3 (60.6) | 50.7 (60.6) | 57.0 (55.7) | 58.2 (63.4) | 51.1 |
| Calf | 36.4 (38.5) | 32.4 (32.4) | 38.9 (36.7) | 32.6 (40.1) | 33.1 (40.2) | 34.1 (37.0) | 36.5 (38.9) | 38.2 |
| Foot, length | 27.2 | 26.1 | 25.6 | 25.4 | 25.6 | 24.6 | 23.8 | 26.4 |
| Litres | 68 (72) | 66 (66) | 81 (67) | 55 (74) | 64 (72) | 70 (70) | 61 (62) | 59 |

- [G] Samuel is 171 when he stands straight and 168 as he stands. The shape has half of it (169). The rest is a bend of the back and the head carried forward: that belongs in his poses and is not made yet.
- [M] Gil's arms are 6 to 7 cm shorter than people's (fingertips at 0.414, not 0.377), and so are those of most others in the game (0.41 to 0.43; Lisuna's are 0.39). Not changed in Gil: his sleeves are sewn to them.
- [M] The world draws everybody at 0.85 of these sizes (`HSC`, `009`), all alike, so nothing between people changes by it.
