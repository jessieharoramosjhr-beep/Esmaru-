# The black bull (aurochs) of the game

Started 30 Dec 2026. Jessie: "start working on the bulls that we have in the game. You should be able to see information about them in the briefs, but also do your own research."

**[S]** has a source below. **[G]** is a game inference from sourced facts. Most of these were read as search extracts, not as whole papers; where that is so the source says "(extract)".

## 1. What the briefs ask for

- Reference Art brief: "Huge black wild bull, long forward horns"; a reference sheet with side view, front view and a charging pose beside a person, "an enormous wild bull with long forward curving horns and a pale stripe down the back".
- Skinning: on its back on the ground, a ring cut round each foot, the lower legs off, cuts down the legs and the belly, each side peeled until the hide lies flat under it like a sheet; cream fat in patches over dark red meat with silvery membrane. Three hides' worth, 14 meat.
- In the game now: `aurochs72` (011, 012, 054, 054f, 054g, 055), hand built from simple pieces.

## 2. The animal

| Part | What is known | For the model |
|---|---|---|
| **Height** | **[S]** Bulls 160 to 180 cm at the withers, some near 200; cows about 150. [1] The Prejlerup bull of Zealand stands about 190 cm as mounted. [2] | Bull 175 cm [G] |
| **Proportions** | **[S]** Legs longer and slimmer than in cattle: height at the withers nearly equal to the length of the trunk (1 : 1.02 to 1 : 1.14 by author and skeleton). [3] | Trunk 1.08 times the height [G] |
| **Shoulder** | **[S]** A large hump of muscle over long spines of the vertebrae; the hind part slim. [2] [3] | High, heavy front, light behind |
| **Head** | **[S]** Long and narrow against cattle. [4] A skull from the Tuchola Forest is 67 cm long over all. [12] | Long straight face |
| **Horns** | **[S]** Up to about 80 cm along the curve, 10 to 20 cm thick; out and up at the root, then forward and inward, then in and up; set at about 60 degrees to the face. [5] The Prejlerup bull's curve forward and strongly in. [2] | 70 cm, pale with dark tips [G] |
| **Colour** | **[S]** Bulls black or black-brown with a pale narrow stripe down the back and a pale ring round the muzzle; cows and calves chestnut. [4] | As described |
| **Weight** | About 700 to 1,000 kg in most popular accounts; higher figures are given for the largest. [5] No study was read for it. | Gap |

## 3. How it behaves

- **[S]** Schneeberger, in Gesner 1602: it does not flee a man who comes near and does him no harm; teased, it throws him into the air with its horns. It ate grass, and in autumn and winter twigs, leaves and acorns; it threw hay about with its horns. [6]
- **[S]** Hunted: fifteen small flint points from arrows lay with the Prejlerup bull. [2]
- **[S]** A bull's threat, as cattle handlers are taught it: first he shows himself broadside with his back arched, then the head goes
  down, he paws the ground and rubs or horns it. If the other backs off to about six metres (20 feet), it usually ends there. [11]
- **[S]** Pawing throws the earth back and over his back. Whoever leaves should keep him in sight and go slowly: turning and running invites being chased. [11] [13]
- **[S]** Snorting, bellowing and swinging the head come before a charge. [14]
  A study of wild-living bulls was looked for and not found.
- **[S]** What the horns do: among 1,239 people hurt by bulls' horns in the rings of Spain, Portugal and southern France (2012 to 2019) most wounds were in the thigh
  and groin, and a fifth of those had a large blood vessel torn; 0.48 % died, with surgeons at the ringside. [18] In an English trauma centre 73 % of the injuries by bulls
  were major trauma. [19] Bleeding in the head, broken skulls and necks come from the fall after the blow, not from the horn. [20]
- How high a bull throws a person: no study was found.
- **[G]** For the game: it stands its ground and shows itself side on, head low, before it charges. Whoever stops and backs away is let go.

## 4. How it moves

- **[S]** Cattle walk at about 1.2 m/s with a stride of about 1.68 m; a fore foot is on the ground 67 % of the stride and a hind foot 64 %. [7]
- **[S]** Chewing the cud: 60 to 70 jaw movements a minute, 40 to 85 at the outside. [15] An older measurement gives 55. [16]
- **[S]** Grazing: jaw movements cluster round 60 a minute. [17] Eating hay or concentrates in a stall is faster, 75 to 90. [16]
- No numbers were found for the trot or the gallop, in three searches. **[G]** The game takes them from the horse's gallop (stride and
  time on the ground against speed) scaled to a bull's legs, slower and shorter.

### In the game (`BULL16`, `source/main/055zzzzzzzz-bull.js`)

| What | Number | From |
|---|---|---|
| Undisturbed | grazes (only on grass: not on sand, stone, gravel or in the water), wanders, lies down to chew: most of the night, now and then by day | as cattle do [G] |
| Notices you | 13.5 m in the open; 3.2 m if you crouch out of its sight; nobody through a wall | [G] |
| Head up, stands | until you come nearer than 9 m, or 7 seconds | [G] |
| Broadside, back arched, a bellow | 2.8 s | [S] what he does, [G] how long |
| Head down, pawing, earth flying | up to 4.4 s; **as long as you go back it goes on waiting** | [S] / [G] |
| Lets you go | past 10 m | [S] six metres, more for an animal of this size [G] |
| Charges | nearer than 4.6 m, if you run within 8 m, if you hurt it, or when the pawing is over | [S] that running sets him off |
| The charge | 5.8 m/s; the last 4.4 m are a straight line, so stepping aside works; then it needs its length and more to stop and wheel round; three times at most | [G] |
| The horns | 45 of 100 (it was 22), and thrown about a metre into the air; the game's gentle first days halve it | [S] Schneeberger, [18] [19]; [G] the numbers |
| After the horns | He has made his point: he turns his back and goes, and nobody is gored twice who does not come after him. The first build stood over the fallen and took them again a few seconds later, three times, until they were dead | [G] |
| Horses | He keeps away from a herd, minds nobody who works among horses or sits on one, unless he is hurt or somebody comes within 4.6 m | [G]: a wild horse is won by standing still for minutes; `tests/horses-tame.cjs` found him killing the player there |

| A blow | makes him turn on you; it doesn't lift or push a beast of this weight | [G] |
| Dead | falls on his side and lies on the ground as it is; if nobody saw him fall he is lying already | [G] |
| Skinned | on his back; the hide is laid out on the real ground and the grass under it is pressed flat (`HH.sward16.press`) | the briefs |

Played in `tests/bull-world.cjs` (the open island, on the controller) and looked at in `tests/bull-look.cjs` (the character room). Pictures: `qa/bull/`.

## 5. Were there cattle on the islands before the conquest?

- **[S]** The first cattle bones dated directly on the islands come from the Hospital de San Martin in Las Palmas, 15th to 18th century:
  after the conquest had begun. In what people ate before it, goats and sheep lead. [8] Others also say cattle came with the settlers
  in the late 15th century. [9] [10]
- So nothing read here puts cattle on the islands before the Europeans came. (An earlier version of this page called it disputed; the
  2023 paper had been read too quickly.)
- **No source was found for wild aurochs on the Canary Islands.** The black bull is a thing of the game's own island. The last aurochs died in Poland in 1627. [4]

## Gaps

- No whole paper on the skeleton was read; the proportions come from extracts.
- No sourced weight. No sourced trot or gallop.

## Sources

1. [Bayreuth: paper with aurochs body sizes](https://epub.uni-bayreuth.de/id/eprint/3177/1/eScholarship%20UC%20item%202cc00316.pdf) (extract)
2. [The Breeding-back Blog, 2020](https://breedingback.blogspot.com/2020/) and [Auerochse von Vig](https://second.wiki/wiki/auerochse_von_vig) (extracts)
3. [The Breeding-back Blog, Nov 2023: trunk length of the aurochs](https://breedingback.blogspot.com/2023/11/trunk-length-of-aurochs-and-mysterious.html), after van Vuure (extract)
4. [Wikipedia: Aurochs](https://en.wikipedia.org/wiki/Aurochs) (extract)
5. [Animals wiki: Aurochs](https://animals.fandom.com/wiki/Aurochs) and [artensterben.de](https://www.artensterben.de/en/aurochs/): popular pages, no papers (extracts)
6. [The Breeding-back Blog, June 2013](http://breedingback.blogspot.com/2013/06/wild-behaviour-in-cattle-and-horses.html), quoting [Anton Schneeberger](https://en.wikipedia.org/wiki/Anton_Schneeberger) (extract)
7. [Thieme: gait of cattle](https://www.thieme-connect.com/products/ejournals/pdf/10.15653/TPG-140517.pdf) (extract)
8. [International Journal of Historical Archaeology, 2023](https://link.springer.com/article/10.1007/s10761-023-00708-4) (extract)
9. [Fresno and others, Coloquios de Historia Canario-Americana](https://revistas.grancanaria.com/index.php/CHCA/article/download/10858/10437/13873) (extract)
10. [Oklahoma State: Canary Island cattle](https://breeds.okstate.edu/cattle/canary-island-cattle.html) (extract)
11. [University of California, Agricultural Labor Management: bull behaviour](https://nature.berkeley.edu/ucce50/ag-labor/7article/article29.htm) (extract)
12. [Morphometry of an aurochs skull from the Tuchola Forest, Acta Theriologica 35](https://rcin.org.pl/ibs//Content/11742/PDF/BI002_2613_Cz-40-2_Acta-T35-nr9-89-109_o.pdf) (extract; that the 67 cm belong to this paper is taken from a search summary)
13. [On Pasture, 2018: signs of aggression](https://onpasture.com/2018/04/02/be-safe-around-your-livestock-by-understanding-signs-of-aggression) (extract)
14. [ScienceInsights: what to do if a cow charges](https://scienceinsights.org/what-to-do-if-a-cow-charges-you-key-steps/): a popular page (extract)
15. [US patent 11,013,216: jaw movements while ruminating](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11013216) (extract)
16. [Balch 1958, British Journal of Nutrition: the act of eating in cattle](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/89401E25E2B0C99DF6A68730AB67D288/S0007114558000453a.pdf/observations-on-the-act-of-eating-in-cattle.pdf) (extract)
17. [Sensors 2025, 25(4), 1210: jaw movements while grazing](https://www.mdpi.com/1424-8220/25/4/1210) (extract)
18. [Reguera-Teba and others, Scientific Reports 2021: eight years of bullfighting injuries](https://www.nature.com/articles/s41598-021-94524-7) (extract)
19. [Cattle-related trauma, a five-year review in an adult major trauma centre, 2021](https://eld.bl.uk/catalog/100179801327_0x000001) (extract)
20. [Patterns and management of unprovoked bull attack injuries, a case series](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9883671/) (extract)
