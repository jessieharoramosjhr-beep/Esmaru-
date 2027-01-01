# The yellow-legged gull (gaviota patiamarilla, *Larus michahellis atlantis*)

The birds over the island. Jessie, 31 Dec 2026, of the birds in our photographs of Canary beaches: "I keep seeing those birds everywhere. Make sure to build those. A good detail model and get that realism in." Those were the turnstones; this is the other one that stands and flies in nearly every picture of a shore there, and it takes the place of the two flocks of cubes that beat over the island without a pause until 1 January 2027. In the game: `source/main/055zzzzzzzzt2-gulls.js` (`HH.gull16`); the model: `tools/animals/gull/`; the test: `tests/gulls.cjs`.

**[S]** sourced, **[G]** inferred for the game, **[P]** counted or measured by us on dated photographs (iNaturalist, used for looking only: nothing of them is in the game). The papers were found by search and read as extracts, not opened page by page: where a number matters for more than this game, open the paper.

## Here, and when
- The form *atlantis* breeds on the Azores, Madeira and the Canaries; gulls of Madeira and the Canaries are often held to stand between it and the Mediterranean form, the darkest are on the Azores **[S]** ([Dutch Birding 2020](https://gull-research.org/papers/papers8/DB42_5_303-334_2020.pdf), [BirdForum](https://www.birdforum.net/opus/Larus_michahellis_atlantis)).
- It breeds on islands, islets and sea cliffs **[S]** ([ministry sheet](https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/conservacion-de-especies-amenazadas/Larus_cachinnans_michahellis_tcm30-195400.pdf)). About 7,000 pairs on the archipelago, Gran Canaria about 900 (2001) **[S]** ([Journal of Field Ornithology 2024](https://journal.afonet.org/vol95/iss3/art2/JFO-2024-500.pdf)); the islets north of Lanzarote grew from about 400 pairs in 1987 to nearly 1,000 in 2000 to 2002 **[S]** ([ULL](https://portalciencia.ull.es/documentos/63173b80af66e27e1a068f0e?lang=gl)). The growth is the 20th century's: rubbish and fishing waste **[G]**. So few in the game: twelve over the whole island.
- They stay: most ringed gulls of Gran Canaria were seen again within 50 km **[S]** (same study). Our 2,044 dated sightings, January to December: 149, 214, 208, 174, 80, 117, 175, 163, 121, 155, 226, 261 **[P]**: in every month, fewer in May, when people look less and the birds sit on eggs or chicks. In the game all year **[G]**.

## What it looks like
- 50 to 65 cm long, wings 120 to 158 cm across, 550 to 1,600 g **[S]** ([ministry](https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/publicaciones/especies/gaviota_patiamarilla_tcm30-100060.pdf), [Universidade de Vigo](https://oma.webs.uvigo.es/Natureza/Biodiversidade/CatalogoFaunaFlora/BiodiversidadeVigo/vigoaves/13.%20Larus%20michahellis.pdf)). For the islands alone: not found. Ours: 1.4 m across.
- Old birds: slate-grey back and wings, darker than a herring gull; black wing ends with a few white spots; white rear edge of the wing; yellow legs; deep yellow bill with a red spot on the lower half; pale eye in a red ring **[S]** (BirdForum) and **[P]** (650272029, 255682601, 706168393).
- From below: white lining, the grey of the flight feathers shines through, black ends; the feet lie back under the tail, soles up, webs to be seen **[P]** (356824377).
- First winter: brown and streaked, dark mask, black bill with a paler root, a dark band on the tail **[P]** (452704538, 247258879, 428197033). In four years it is grown **[G]** (from general knowledge of large gulls). In the game every feather changes for itself, so any age between can be had.
- **How it was measured [P]:** a grid laid over photograph 650272029, a grown bird on a shingle beach of the islands, seen from the side: .65 mm to the picture's dot, from the bill.

## How it flies
- Wings beat about 2.5 times a second, 1.8 to 3.3 in 83 counts on the herring gull, its near relative of the same size; faster when it lands **[S]** ([Condor 1948](https://sora.unm.edu/sites/default/files/journals/condor/v050n04/p0148-p0151.pdf)). For this species: not found. In the game 2.4 to 3.2.
- Herring gulls and lesser black-backed gulls soar when the air carries them and beat when it doesn't **[S]** ([PMC4992718](https://pmc.ncbi.nlm.nih.gov/articles/PMC4992718)). In the game wind against a slope rises (wind times slope, less with height), and where it rises faster than they sink they hang there and circle without a beat **[G]**.
- Speed through the air 8 to 14 m a second, sinking .42 m a second in a level glide, leaning up to 48 degrees **[G]** (from flight physics: the turn follows from the lean, `g tan(lean) / speed`). Measured speeds for gulls: a study has them ([Foula](https://typeset.io/pdf/flight-of-auks-alcidae-and-other-northern-seabirds-compared-1iec8flvm4.pdf)), the extract we read doesn't give the number.
- On the way up the hand folds and hangs, on the way down it is stretched and its feathers bend up; the head stays level while the body leans **[P]** and **[G]**.
- Not in the air by night or in a storm **[G]**.

## In the 1400s
- Black-headed gull bones were found at places of the first islanders on Fuerteventura **[S]** ([RTVC](https://rtvc.es/identifican-restos-de-aves-que-desaparecieron-de-canarias/)); shearwaters were eaten, with burnt and scraped bones to show it **[S]** ([Archaeofauna](https://revistas-new.uam.es/archaeofauna/article/download/8365/8756/18099)). Yellow-legged gull bones at such a place: no source found. Cliffs, fish and shearwater colonies were all there, so the game has the bird **[G]**.

## Gaps
Laying dates, food and measurements on the Canaries themselves; its speed and beat; its calls in numbers; how near people come; anything from the 1400s.

## How it is built, and how it stands (1 Jan 2027)
- The body, the feathers and their light are the turnstone's builder and shader (`tools/animals/turnstone`, `HH.turnstone16.glsl`) with a gull's shape and colours laid over them. **Who changes the turnstone's shader runs `tests/gulls.cjs` too:** the gull exchanges eight passages in it by their text and says so in `HH.gull16.err` when one is gone.
- Not done yet: standing on the rocks, landing and taking off, sitting on the water; the gulls of the missions (`gull16`, `gullSit16` in `055zzzzt` and `055zzzzzzz2`) are still the old simple shapes; nothing can hit one in the air.
- **Last working state:** `node tests/gulls.cjs` on island 905357006, a computer without a graphics chip: four simulated minutes, 28,800 looks, nobody nearer than 1.27 m to rock or sea, 2.98 beats a second, 46 % gliding, 7 % far inland; gone by night and in a storm; seen from the beach on the stick. Pictures in `qa/gulls/`.
- **The ten questions** (docs/PERFORMANCE-MISTAKES.md): the model, its three pictures and the program are made one a picture, once, in the first seconds on the island; twelve birds, at most three draws (and three in the water's mirror), 536 triangles for a bird beyond 36 m, 26,000 within 10 m; each thinks five times a second, in turn, by looks into the island's own list of heights; those beyond 130 m move every fourth picture; nothing new in the loops; nothing saved. .06 ms a step here. A real phone: not measured.
