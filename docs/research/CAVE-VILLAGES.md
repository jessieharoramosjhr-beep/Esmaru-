# Little villages around the caves

Jessie, 1 January 2027: "you guys need to build little villages around the caves that you guys are building. But I want it to be cohesive, so I want you guys to work together when you guys build the houses there. It should be pretty easy. Just use like the builder book, um, and yeah, then just do the rest to make it look nice and have that realism and whatnot."

For every agent who works on a cave. Who builds round which one: row 99 of the [work sheet](../unfinished-work.md). How the houses themselves are built: [VILLAGE-REALISM.md](../VILLAGE-REALISM.md) and [HOUSES-OUTSIDE.md](HOUSES-OUTSIDE.md). The caves: [CAVES.md](../CAVES.md).

**[S]** has a source, **[G]** is the game's own inference. Everything below was read as a search summary on 1 January 2027, not in full: read the page before quoting it.

## What is known

- **Houses and caves side by side are real.** Tufia, on a headland of Gran Canaria's east coast, was lived in partly in caves and partly in houses of stone laid dry. [S] ([ULPGC](https://mdc.ulpgc.es/files/original/2003a9f73f8283731d52b551f480e2672bb9c697.pdf))
- **At Arguineguín**, on the coast of Gran Canaria, four caves that were lived in and one burial cave were dug beside a village of stone houses. [S] (in the same search; which of the papers it found says so is not confirmed)
- **At El Burrero** the protected ground takes in the caves beside the village and what was built on both sides of the ravine. [S] ([ULPGC](https://accedacris.ulpgc.es/bitstream/10553/22413/4/Poblado_prehisp%c3%a1nico_Burrero.pdf))
- **Outside a lava tube.** Round the Cueva de los Guanches at Icod, Tenerife, stand round and oval rings of low dry-stone wall, a few courses high, perhaps for herding. [S] ([the island's official gazette, 2005](https://www.gobiernodecanarias.org/boc/archivo/2005/124/pda/010.html))
- **On La Palma**, in the Barranco de Las Ovejas, the huts are round or oval with solid walls and a floor of beaten clay, and small natural caves that were lived in lie close by. [S] (same search; paper not confirmed)
- **Shape:** round huts with one opening, alone or built together, some against a rock, on ground that looks out over the land. [S] (del Arco and others, p. 14: [VILLAGE-REALISM.md](../VILLAGE-REALISM.md))

## What the villages are, in the game [G]

- **Few houses, close together:** three round a mouth, four where two mouths share a village, 15 m and more from middle to middle. Where there is no level ground for three within 64 m there is no village: two houses alone read as leftovers.
- **The cave was the best house.** The huts stand so that one sees the mouth from every door, and a worn path runs from each to it.
- **Who lived there: Originals.** The caves' people are the ancestors, and most of them are Pale by now (Jessie's plan of 16 December, [CAVES-PLAN.md](../CAVES-PLAN.md)). That is why so many Pale are at the mouths: they never left home. So when the story begins the villages are mostly empty. Roofs have gone first, then walls ([the order of decay](HOUSES-OUTSIDE.md#what-is-known)). One or two are still kept up by those Pale who remember. **This is our reading; Jessie has not said who lives there.**
  The game's own record in Lisuna's village (011, "Valle de la Ceniza") says it almost in so many words: "We marked the sick houses. At dusk, the missing stood outside their own doors."
- **No settlers' house** before the settlers' ship.
- **The same hand as Lisuna's village:** the build book's "Island Round House", with what stands round houses there. Nothing of a second kind.

## How it is built (1 January 2027)

`HH.hamlet16`, `source/main/055zzzzzzzzk9-hamlets.js`, for every cave mouth of the island, sea caves and time caves included, once when a new story begins (64 to 150 ms). In each village one house is whole and furnished, one has half its roof, the others are walls without one. They are houses of the same recipe as the three on Lisuna's way home (`HH.fourDoors16.kit`), so the rooms, the turf, the light and the collision know them. They are in the save (about 25 letters a house); a game begun before them has none.

Test: `node tests/cave-villages.cjs`, all good on the islands 905357006 (17 houses in five places), 774020238 (13) and 513465036 (9, and three mouths without room). Pictures: `qa/cave-villages/`.

**Found on the way:** a time cave whose mouth had one twig of a tree over it was left closed for the whole game (`tcCheck112` in `054i`); leaves are cleared now like earth.

Not built yet: the low rings for goats, and worn paths from the doors to the mouth.

## Gaps

- No measurements of huts on Tenerife were found (height, width).
- No source for how far from a mouth the huts stood.
- No source says which came first at any of these places, the cave or the houses.
