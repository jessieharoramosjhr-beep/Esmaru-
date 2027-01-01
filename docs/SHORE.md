# The shore: black sand, waves, and what grows there

Work sheet 97, begun 31 Dec 2026 on her rock and the south-west shore (part 2 of [the map](place-map/README.md)); it is the same on every shore of every island.
**[S]** sourced · **[G]** a game inference from sourced facts. Gaps are named at the end.

Jessie, 31 Dec 2026: "I really want you to level up the realism in that area." On the pale sand, its corduroy ripples, the brown blotches and the hard glassy edge without waves: "Okay, yeah, fix that."
On what grows: "I trust your recommendations. Take out anything and add anything." and "I would rather have quality over quantity because I want you to be able to like make it in different seasons. Um, and have it connected to the weather system as well, like the flowers are."
And: "if any of this work could apply to any other part of the shores, even if it's not on your part of the map, just go ahead and add that."

## The sand
- **[S]** The dark sand is broken basalt. On the south of Gran Canaria the middle grain is .16 to .20 mm (29 samples on 14 beaches), and several of those beaches are cobbles with sand only below the water; on Las Teresitas, Tenerife, the native
  grains are mostly black and deep red-brown, hardly rounded, weathered out of the rocks round the bay, and only the few white shell grains are round (ULPGC and University of Barcelona beach studies: [1](https://accedacris.ulpgc.es/bitstream/10553/553/1/4542.pdf), [2](https://accedacris.ulpgc.es/bitstream/10553/1328/1/4553.pdf), [3](https://revistes.ub.edu/index.php/ActaGeologica/article/download/2910/3115/3843)). *Read in the search digest of these papers; the papers themselves were not opened.*
- **[S]** From photographs of western black beaches (iNaturalist open data, seen side by side): dry in full sun it is a *warm dark grey*, about #625c56, not black; wet it is nearly black and shines. Close to, no two grains are alike:
  most are black glass and basalt, some ochre, some red with rust, a few olive green (olivine) and pale (shell). Photos 731940478, 566844347, 115630222, 280342563.
- **[S]** With the sun low, dry black sand stays even: bumps a hand wide with short, soft shadows, warm grey, no patches (photos 289739436, 731940478). **In the game (1 Jan 2027):** `g9black` lets the low sun work on small bumps (`s3`) and only a third on broad slopes, which the ground has itself;
  coloured grains are 3 mm like the rest and one in eleven. Before, patches a stride wide went from black to brown, and ochre crumbs of 7 mm made it look like gravel.
- **[S]** The stones lying on it are black, broken and angular, glossy when wet; crumbs of dried weed lie in broken lines, never in brown pools. Photo 731940478.
- **[G]** The brief's #49443c (dry) and #242321 (wet) are kept as the tone in soft light; the sun lifts it to what the photographs show.

## The waves
- **[S]** A wave breaks where the water is a little deeper than the wave is high: height to depth .78 for a lone wave (McCowan), at most .55 over a level bed (Nelson), more on steep beaches ([Breaker index](https://marinespecies.org/traits/wiki/Breaker_index); [Bosboom and Stive 5.2.5](https://geo.libretexts.org/Bookshelves/Oceanography/Coastal_Dynamics_(Bosboom_and_Stive)/05%3A_Coastal_hydrodynamics/5.02%3A_Wave_transformation/5.2.5%3A_Wave_breaking)).
- **[G]** On our steep little beaches it therefore breaks a few steps from the edge.
- **[S]** The water on the sand runs up and slides back like a stone thrown up a slope: the edge draws a parabola (Shen and Meyer 1963; [Hughes and Baldock 2004](https://data-ww3.ifremer.fr/BIB/Hugues_Baldock_JGR2004.pdf); [Swash zone dynamics](https://marinespecies.org/introduced/wiki/Swash_zone_dynamics)). On a real beach the way up is shorter than the way back, and coarse sand drinks part of what runs back.
- **[G]** So the foam is thickest at the front on the way up, and the shine sinks into the sand behind the water on the way back.
- **[G]** One comes every 6 to 9 seconds, higher and slower with the weather's swell (`WEB16.swellAt`); every fifth or so is a big one. Bays and river mouths lie quieter. Against a rock that goes straight down it does not break, it surges.

## How it is built
| Part | Where |
|---|---|
| The shore's map: the ground in 2 cm steps, metres to the low and the high water line, how open the place lies. It is the right half of the light's height map | `055zzzzz2b-the-shore.js` `lay`, `031` `l116Shore` |
| Beaches in one slope instead of quarter-metre steps, drawn and stood on alike | `055zzzzz2b` `naturalCornerY` |
| Waves with a back and a front: a net of half-metre squares round the camera | `055zzzzz2b` `weave`, `water`, `SHORE16_VERT` |
| The wave's foam and slope in the sea | `SHORE16_SEA` in `055zzzzz2` |
| The film, the damp strip, the weed line and the foam on the sand | `SHORE16_WASH` in `ground()` of `038` |
| The sand's colour and grains | `g9black` in `038` |

**For whoever writes a shader:** the height map is twice as wide now. Read it with `HN16(place.xz)`, never with `uL116Hn` and your own arithmetic. `HH.shore16.out(x,z)` tells how many metres you are out from this tide's edge (negative: inland), `HH.shore16.open(x,z)` how much of the sea reaches the place.
`HH.shore16.hold = 40.75` makes the wave stand still for a picture or a test; `null` lets it go.

**Mistakes made on the way, so nobody repeats them:** a pattern whose *size* depends on the depth multiplies the whole distance from the island's corner and draws combs of wire down every slope (the net of light on the bed); heights kept in one byte for the whole world are steps of 31 cm, and on a flat beach every step is a ring.

## What grows there [S], and what did not belong
- **[S]** The first belt above the sea is salt plants: sea lettuce (*Astydamia latifolia*), sea lavender (*Limonium pectinatum*), salado (*Schizogyne sericea*), uvilla de mar (*Tetraena fontanesii*); [MITECO habitat 1250](https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/espacios-protegidos/1250_tcm30-197002.pdf), [EUNIS F6.811](https://eunis.eea.europa.eu/habitats_codeEUNIS/F6.811/eunis2007), [Flora Canaria, the coast](https://floracanaria.com/canary_islands_flora/ecosystems/vegetacion_costera.html), [Salado blanco](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Salado_blanco). *Crithmum* on northern coasts.
- **[S]** On sand: *Traganum moquinii*, *Euphorbia paralias*, *Polygonum maritimum* ([EUNIS B1.323](https://eunis.eea.europa.eu/habitats_codeEUNIS/B1.323/eunis2007)).
- **[S]** Tamarisk (*Tamarix canariensis*), 5 to 6 m, thick dark fissured bark, reddish twigs, leaves like scales of 2 mm, whitish pink spikes of 4 to 5 cm: ravine mouths and the backs of beaches ([Jardín Canario](https://descargas.grancanaria.com/jardincanario/documentos/Juego_Jardin/Tamarix_canariensis.pdf), [La Gomera](https://www.lagomera.es/media/turismo/doc/Especies%20vegetales%20zonas%20ajardinadas/17_Tarajal.pdf), [EUNIS](https://eunis.eea.europa.eu/habitats/4950)).
- **[S]** The Canary pine grows from 200 to 500 m upward ([Frontiers in Forests and Global Change 2023](https://www.frontiersin.org/articles/10.3389/ffgc.2023.1303886), [EUFORGEN](https://www.euforgen.org/species/pinus-canariensis)), tree heath with the faya in the cloud belt. **They do not stand at the sea.** *Pines on high ground, not on beaches* is also our own art standard.
- Jessie's choice of few, done well: sea lettuce, salado, sea lavender and one tamarisk by her rock; in the forest the pink rockrose and the faya.

| Plant | What the photographs show (31 Dec: 40 each, from 20,000) |
|---|---|
| Sea lettuce | Low cushions 30 to 60 cm wide and up to 50 cm high; thick, glossy, blue-green to yellow-green leaves cut into blunt lobes with a pale rim; flat to round heads of tiny yellow balls, 5 to 12 cm; the seed turns ochre to rust; in summer the leaves yellow and fall, grey stalks and star-shaped dead heads stand on |
| Salado | A rounded bush of 40 cm to 1 m; silver-grey, thread-like leaves 3 to 5 cm, thicker and whiter the drier it is, greener after rain; bunches of small egg-yellow heads without rays; seed heads light brown fluff |
| Sea lavender | A cushion of spoon-shaped, grey-green, leathery leaves of 2 to 5 cm, red when it suffers; wiry forked stalks of 15 to 30 cm with one-sided combs of pink to lilac flowers; the dry calyces stay papery white for months |
| Tamarisk | Wider than high, branches from the ground, grey-green to blue-green haze of scale leaves, reddish brown twigs, trunks bent and dark; pink-white spikes; dead grey twigs inside and below |

## The old lava and the beach stones (31 Dec 2026)

**The old lava** (malpaís; two flows run down to this shore, `g119Flows`). Before, it was smooth red-brown with black blots. **Made again on 1 Jan 2027:** from eye height the blocks, cut clean, smooth and red-brown, were read as fallen leaves. Edges are eaten ragged now, the colour is a matt grey brown, the faces are pitted and wear grey lichen (photos 617185364, 469893486, 577299691).
- **[S]** Basalt flows of the rough kind (aa) wear a cover of loose, spiny, clinkery pieces that hides a dense inside; the ropy kind (pahoehoe) is smooth, billowed or ropy; one flow can go from ropy to rough, never the other way
  ([USGS](https://www.usgs.gov/news/volcano-watch-pahoehoe-and-aa-lava-flows), [National Park Service](https://www.nps.gov/articles/000/lava-flow-forms.htm); read in the search digest).
- **[S]** On the islands grey lichen comes first. On the flow of Arafo (Tenerife, 1705) *Stereocaulon vesuvianum* is plentiful today, and a "white liquid" seen on it in 1776 was probably this lichen
  ([Mediterranean Botany 2020](https://revistas.ucm.es/index.php/MBOT/article/download/68087/4564456554276/4564456594680); read in the search digest). It also helps break the lava up, measured on Lanzarote ([Stretch and Viles](https://www.heritagenetwork.ox.ac.uk/node/400406)).
- **[S, from a picture]** Malpaís on Tenerife with verode on it (iNaturalist photo 617185364): broken pieces from a fist to a head with faces and corners, charcoal to earth brown, about one in ten ochre; black holes between; blown brown dust
  where it is old. The mean of the heap in the sun is sRGB 91, 81, 73 and of the dusty ground 130, 112, 94.
- **[G]** One in thirty pieces red; how much lichen lies where; three sizes (5, 11 and 24 cm).
- *Not found:* a measured size range for the clinkers of a Canary flow.

**The beach stones** (callaos). Before, pale flat discs the size of a cushion lay far apart in black, like paving.
- **[S, from pictures]** iNaturalist 292575024, 565170178, 473412599, 242259182 (western islands): packed, the small ones filling the gaps of the big ones, from a walnut to a head; slate grey to black, some rust or liver red, a few pale. Between them
  black sand and grit.
- **[G]** A tenth of them red, one in twenty pale; three sizes (7, 14 and 30 cm).

**Where rock meets sand.** **[S]** Dry sand comes to rest at about 34 degrees. The carved rock's flat foot is therefore covered with sand and stones and only what is steeper is bare; and the sand lies level up to the foot of a cliff instead of
climbing it. How: `foot` and the corner rule in `055zzzzzl-crags.js`, the corner rule in `055zzzzz2b-the-shore.js`, `gSv` in `038`.

**No stones on a wall (1 Jan 2027).** Where soft ground runs up against carved rock its last triangle stands nearly upright, but the smoothed slope the light uses says level. So beach stones and sand climbed the rocks in pointed wedges, and rock that
did lie there was smeared downward. Now `rk16` in `038` asks the triangle itself (from the screen's derivatives): over about 45 degrees it is rock, drawn from the side it faces. It is worked out only where the face is steeper than 20 degrees. It counts for
every shore and every slope of the island. To see the slope a shader believes in, write `c=vec3(gNy,sk,gRkA)*.5;` before the sea bed's line in `ground()` and take a picture.

**Walking on it.** Feet, animals and things now stand on the rock as it is drawn (`055zzzzzs1-feet-on-the-rock.js`), not on the blocks under it. Test: `tests/feet-on-rock.cjs`.

## Pale sand (31 Dec 2026)
Jessie, on pictures of the dry sand above her rock: "That sand there looks golden. Is that supposed to be there? I know the Canary Islands has that now, but remember that was brought from the desert, so I'm not sure if that would be accurate." Then: "Okay, if there is pale sand, make sure to get pictures of that though. Don't just put golden sand. I don't want no generic. I want it to actually look like how it looks."

- **In Lisuna's time every beach of this island is black.** It was: nothing pale was laid there, the dry black sand was drawn twice as light as it should be and a little yellow, and the low sun did the rest. It is darker and grey now (`g9black` in 038), on every shore.
- **Brought from the desert [S]:** Las Teresitas on Tenerife. In 1973 about 270,000 tonnes from the Sahara (El Aaiun) were laid over coves of black sand and stones, and more later ([Wikipedia](https://en.wikipedia.org/wiki/Playa_de_Las_Teresitas), [Amusing Planet](https://www.amusingplanet.com/2023/06/playa-de-las-teresitas-european-beach.html), [Diario de Avisos](https://diariodeavisos.elespanol.com/2023/06/playa-de-las-teresitas-4/)). The figure is repeated everywhere and was not checked against a document.
- **Not brought from anywhere [S]:** the old, dry eastern islands have pale sand of their own, made in the sea: ground shells and red coralline algae. At Corralejo 82 % of the grains come from living things of the sea, 9 % are bits of older limestone, 9 % volcanic rock ([ULPGC](https://accedacris.ulpgc.es/handle/10553/120639?locale=en); fifty samples of the eastern beaches, same authors). [G] A young western island like this one has no such shelf and no such sand.
- **In the game** pale sand is therefore only in the time cave's 2026, a resort beach (`uG9Gold`, 054i). It was a plain orange yellow with long dunes. Now it is made after photographs taken at Las Teresitas (iNaturalist open data 625489966, 351750239, 135569732; to look at, never in the game): fine and even; pink beige when dry (about 206, 177, 153), orange brown when damp or in low sun (193, 147, 116); clear and amber grains with a few black; trodden, without ripples; the island's dark sand coming up through it in smears.
- **Not found:** how much of the old black sand shows through there today; a measured colour.

## Gaps
- No measured slope, berm or swash data for a western black beach were found; the shape is the island's own.
- No source in metres for how far down tree heath grows on a dry south-west coast.
- The month-by-month look of the four shore plants will be counted from the dates of the photographs, not from a flora.
