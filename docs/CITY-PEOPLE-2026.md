# The people of the city of 2026

**Unfinished, not in the game:** it lies in [`source/unfinished/`](../source/unfinished/city-people/README.md), with what is missing.

Who stands at the rail and walks the pavement when a time cave shows the present (054i). Built on 1 January 2027, after Jessie: "make sure that the models in those screenshots that you sent me are the new models. Just create random people in the character customization."
Tags: **[S]** sourced, **[G]** our inference.

## Who they are

| Claim | Source |
|---|---|
| **[S]** About a quarter of the people who live in the Canary Islands were born outside Spain: 545,225, 24 %, on 1 January 2026. | [Diario de Avisos, February 2026](https://diariodeavisos.elespanol.com/2026/02/canarias-pierde-poblacion-extranjera/), a newspaper's report of the census figures |
| **[S]** The largest groups born abroad: Venezuela (3.7 % of everybody, 2024), then Cuba (2.8 %), Colombia (2.4 %) and Italy (1.9 %), 2025. | [ISTAC 2024](https://www.gobiernodecanarias.org/istac/.content/noticias/censos-poblacion-y-viviendas-canarias-noticia-2024.html), [ISTAC 2025](https://www.gobiernodecanarias.org/istac/.content/noticias/censos-poblacion-y-viviendas-canarias-noticia-2025.html) |
| **[S]** Visitors in April 2025: about 34 % from the United Kingdom, 17 % from Germany, 10 % from mainland Spain, of 1,497,079. | [Promotur / FRONTUR, April 2025](https://investigacion.turismodeislascanarias.com/sites/default/files/2025-06/Promotur_Frontur_abril_2025.pdf). One month only |
| **[S]** 16 to 31 % of the ancestry of today's people of Gran Canaria is that of the islands' first people. | [Rodríguez-Varela and others 2017](https://ui.adsabs.harvard.edu/abs/2017CBio...27E3396R) |
| **[G]** At the rail stand mostly visitors, on the pavement mostly people who live there: the weights in `VISITORS` and `LOCALS` (055zzzzzzzzz2) follow the figures above. Skin, eyes and hair are wide ranges for each, never a type. | |
| **[G]** They are a hand taller than people of the 1400s, and many carry more. | no figure looked up |

Not found, and so not claimed: how tall today's islanders are, how many dye their hair, what share of visitors wears what.

## How one is made

1. `tcModernDNA112` (054j) throws what somebody wears, as before; nobody gets what one of the last six has on.
2. `HH.city16.person` gives a head, nine parts, skin, eyes, hair and years with `MADE16.random`, the same call the character customization uses: always a mix of several of our own models, never one person's whole face.
3. `MADEDRAW16` (055zzz7g) draws the body.
4. `CITYWEAR16` (055zzzzzzzzz1) cuts the clothes on that body's own skin and `WEAR16` (055zzz7k) draws them as cloth. How it works stands at the top of the file.

They are made one at a time while she walks up to a time cave (within 46 m), eleven of them, five on a phone. Whoever is not whole yet when the cave opens is the old body of 054i for that visit. Afterwards they are let go.

## For whoever needs clothes of our own time, or a garment on a made body

`CITYWEAR16.make(dna, fine)` after `MADEDRAW16.show(dna)`. A garment is one function over the skin, above nought where cloth lies: see `top`, `bottoms`, `skirt`. Traps we fell into:

- **Joints lie wider than the middle of the leg** on these bodies: WEAR16's leg capsules, as thick as the leg, pushed a bulge into every shirt. They are off unless there is a skirt.
- **The shared skin picture has linen painted on it**, with scraps on arms and shins. On bare arms they look like holes. `bare()` paints them over in the person's own tone.
- **One triangle, one material.** A triangle whose corners have different materials mixes their numbers and turns black. Points are doubled where materials meet.
- **The island's light is off inside a vision.** `LEADSKIN16.lamp` then squares a very faint sky and the side in shade goes black: `HH.city16.SKY` lifts it while a vision runs.
- `Math.pow(Math.cos(Math.PI / 2), .72)` can be NaN: the cosine is a hair below nought.
