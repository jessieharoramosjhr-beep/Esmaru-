# Plants and trees

How the island’s plants move in the wind, and how they sow themselves. The species are the ones already in the game. Nothing here replaces the dragon tree, the Canary pine, the laurel, the sabina, the spurges, or the other native plants with something else.

**The ten flowers** have a page of their own: [docs/research/FLOWERS.md](research/FLOWERS.md): which month each blooms, what each looks like in bud, open, in seed and dry, how they shut in rain, and what feet, goats, wind and bees do to them (31 Dec 2026).

**The plant brief is `docs/briefs/Esmaru-v1.10-Plant-Brief.pdf`** (Jessie, 25 Dec 2026: "There should also be a plant brief"): what a plant must look like, how it is lit and how it moves, what each one is, and the atlas behind it. This file holds the research and the how.

Art direction for the twelve native organisms and six crops is the field atlas `docs/reference/Esmaru-Canary-Islands-Plant-Reference.pdf` (18 pages; also the back part of the plant brief). Its elevations, scales, palettes and wind notes are targets, not measurements. The PDF has no embedded photographs and no account details. It does name photographers in credits (for example Gerda Arendt, CC0, for the El Pinar pine). Those are citations, so the file is kept in the repo.

## Six plants of the shore and the wood behind it (31 Dec 2026)
Sea lettuce, salado, sea lavender and jara (`055zzzzzzzzk2-shore-plants`), tamarisk and faya (`055zzzzzzzzk3-shore-trees`), what they are good for (`055zzzzzzzzk5-plant-uses`) and how each tree looks when it is dead (`055zzzzzzzzk6-dead-trees`). Each goes through its year, drinks the rain, bends in the wind and is crushed by a foot like the flowers of the village. **Pines, tree heath and laurel no longer stand near the sea, on any shore.** Sources, months and gaps: [SHORE-AND-WOOD-PLANTS](research/SHORE-AND-WOOD-PLANTS.md). Trunks of wild palms and cardones stop a body where their bark and stems are (`055zzzzzzzzc2-wild-trunks`, FOOT: palm .35, cardón .55 of the drawn foot).

## The plants in the Build Book (1 Jan 2027, `055zzzzzzzzk8-plant-book`)
Page **Trees & Plants**: tarajal and faya among the island's trees, a shelf of shore and pine wood (sea lettuce, salado, sea lavender, jara), a shelf of the village's ten flowers, and the mallow and nettle that come behind a house.
- **Made a new plant? One line puts it in the book.** A low plant (a kind of `HH.flowers16.sp`): a line in `LOW` and its key in `SHELF`. A tree (a kind of `TSP`): a line in `TREES`, and its grown mesh in `GROWN`.
- **Its picture is the plant itself**, drawn once by the leaf shader in a light of its own, so it is the same by night. Nothing to draw by hand. The island's old trees have theirs this way too: they stood there as white squares.
- **Planted by hand** one, four or nine at a time, round one another as plants stand. Where each can live is asked of the ground: sea lettuce and sea lavender within 40 m of the sea, jara not within 12 m of it, village flowers on earth and not in sand [G, the metres; where each grows is S in the research pages]. What finds no place is not paid for.
- **After that it is one of the plants of `055zzzzzzzzk2`**: half size at first, grown after four days [G], then the year, wind, feet, picking. Kept in the save as `sown16`, 280 at most. It can be dug up again.
- Test: `node tests/plant-book.cjs`.

## Names, checked against the atlas

| Atlas | Game id | Mesh |
|---|---|---|
| Island pine, *Pinus canariensis* | `islpine` | `pine82` |
| Dragon tree, *Dracaena draco* | `dragon`, and `dragonold` for the one ancient tree | `drag82`, `dragold82` |
| Island palm, *Phoenix canariensis* | `palm` / `palm119` | `drag82palm` |
| Canary laurel, *Laurus novocanariensis* | `laurel` | `drag82laur` |
| Cardón, *Euphorbia canariensis* | `cardon` | `card119` |
| Sweet tabaiba, *Euphorbia balsamifera* | `tabaiba` | `tab119` (the mesh comment already says tabaiba dulce, not the bitter tabaiba) |
| Tree heath, *Erica arborea* | `heath` | `drag82heath` |
| Sabina, *Juniperus turbinata* | `sabina` / `sabina119` | `drag82sab` (the older source comment says *J. canariensis*; the atlas uses *J. turbinata*. Same plant in the game.) |
| Bracken, *Pteridium aquilinum* | `bracken` | `brack119` |
| Spiny rush, *Juncus acutus* | `rush` | `rush119` |
| Orchil, *Roccella canariensis* | `orchil` | `orch119` is the lichen, `orchrock16` its rock (`055zzzzzzzzk9`; drawn after photographs of *R. canariensis*, [ORCHIL](research/ORCHIL.md), 1 Jan 2027) |
| Red tajinaste, *Echium wildpretii* | `tajinaste` | `taj9` |
| Fig, vine, olive, wheat, cane | `fig`, `vine`, `olive`, `wheatc119`, `cane` | existing crop meshes |
| Almond | drawn only if an `alm1193` mesh is on screen | no wild spread |

## What the atlas changed

Wind used to be one gust plus a single bend. That bend has been replaced. See “Height, age and the ink” below for the gust that is in the game now. The species notes that follow are still why each plant is stiff or loose:

- Palm, bracken and wheat bend a lot, and they droop and spring back (recoil).
- Pine and heath keep a stiff trunk and a fast needle or twig flutter.
- Dragon tree and sabina move at the tips. The sabina’s lean is still the mesh, not the animation.
- Cardón and orchil stay almost still. A tiny tip deflection remains so a storm is not a freeze-frame.
- Laurel keeps a small branch flex, per-leaf flutter, a stronger waxy rim, and more backlight through the leaf.
- Sweet tabaiba’s leaves twitch less in summer, and since 23 Dec 2026 it drops them in the drought and stands nearly bare (see “How the plants are drawn now”).

The vertex shader layers trunk, branch, twig and leaf. A second leaf octave and falling needles or seeds run only at medium and high graphics quality (`S.quality` 1 and 2). Phone quality (`0`) keeps one flutter, a weaker backlight, and no falling needles. Until 23 Dec 2026 the atlas foliage hue was only mixed in lightly over inked meshes. The leaves now carry the atlas colours themselves.

New seedlings use the atlas belts, with a soft edge: windward pine about 1,150–2,050 m, leeward pine from about 850 m, laurel about 450–1,250 m on the wet side, cardón and sweet tabaiba about 0–320 m windward and 0–520 m leeward, red tajinaste about 1,650–2,100 m in the open, rush only on low wet ground. A seed in the middle of its belt is more likely to take than one on the rim. The forest that was already generated is not moved.

## Height, age and the ink

A standing adult is `1.78 * 0.85` = 1.513 world units, and that body is about 1.70 m. So one world unit is about 1.12 m. Mature heights in `PlantLifeRules.LIFE` are the atlas ranges in those units: a full Canary pine about 22 m, a palm about 15 m, a dragon about 9 m, the one ancient dragon about 17 m, a forest laurel about 14 m, heath about 5.5 m and taller when old, sabina a few metres, cardón up to about 3 m. Within one age, each plant also draws a deterministic height, girth and crown, including runts and the odd giant. Girth is pulled in where a fatter trunk would sit on a house plot. The trees are not moved.

The old single sway (`h * h * uSway`, one sine for the whole mesh) is gone. The instanced shader now bends trunk, branch and twig on a gust made of three travelling waves, with a second leaf octave and palm-frond twist only at default and high quality. Young plants use a larger bend and a lower stiffness. Old plants are stiffer. Tip travel grows with the tree, so a tall pine leans through about the same angle as a shorter one.

Each age is its own mesh, not only a scale. Pine: a grassy tuft, a slim cone, a young tree, a high-crowned adult, an old gnarled tree with a fire scar. Dragon: a rosette with no trunk, one stem and one head, a first fork, the umbrella, then a heavier forked tree. The Icod tree stays the one ancient giant and does not die. Palm: a fountain of fronds, a short scarred trunk, then a tall trunk. Laurel and heath: a low many-stemmed shrub, then a tall coppice. Cardón: a few short columns, then a wide candelabra. Tajinaste: a rosette, a spike, a red spike, then a dead spike. The others (sabina, tabaiba, rush, bracken, fig, olive, vine, wheat, cane) change stem count, height and, for the vine, whether it has fruit.

A new world is already mixed. Age is `dayCount` minus a birth day stored on the plant. Old saves have no stand list; the first load assigns those birth days from the plant’s place, and the next save writes them in `plantLife11.stand`. The field is optional. Version stays 1, so an old save still loads. When a plant is older than its species allows it stands as a bare snag, then a fallen trunk, then it is gone and the logs are cleared so a seed can land. Heath and bracken turn over much faster than a dragon tree.

The ink is gone (23 Dec 2026). Jessie: "Remember the art direction. We are going for realism. These plants literally need to reflect that." The next section says how the plants are drawn instead.

The Anaga clip labelled as old-growth forest wind, from about 5:00 to 6:30, is a sunny village walk with a light breeze. It was not used as the cloud-forest wind.

## How the plants are drawn now (23 Dec 2026)

Modules `055zzzzz3-leaf-atlas`, `055zzzzz4-living-plants`, `055zzzzz5-leaf-light`. All twelve wild plants, the six crops, the grass tufts, flowers and shrubs, at all five ages.

- **One sheet of leaves, drawn by code.** When the game loads it paints one 2048 × 1024 sheet of real leaf and twig shapes: needles in threes, palm leaflets, sword leaves, laurel sprays, heath bells, fern fronds and so on, with a second, seasonal state beside each. No photograph goes into it, as the atlas asks. If the sheet cannot be made, the old meshes come back.
- **One sheet of bark.** Pine plates and furrows, twisted fibre (heath, juniper, olive), smooth skin (cardón, fig, laurel), and the diamond scars a palm frond leaves.
- **Shapes grown, not stacked.** The ends of the branches are placed first and the wood is forked back from them to the trunk, so every limb carries its share of the crown. A near tree is 1,500 to 9,000 triangles where the old ones were 14,000 to 30,000, with two lighter shapes further off.
- **Light through and across leaves.** Leaves let the sun through, shine at a low angle, and are darker inside the crown. Shadows on the ground are the leaves' own shapes, at the age you see, and move with them.
- **The year.** Fig and vine are bare in winter, almond flowers on bare wood, tabaiba drops its leaves in the summer drought, heath is white with bells from late winter, bracken goes russet, laurel and pine put out pale new growth in spring.
- **The pine's bark is a pattern of red-brown and buff** (31 Dec 2026, bark part of `055zzzzz5-leaf-light.js`). [S] Very thick, scaly, fissured, patterned red-brown and buff ([Gymnosperm Database](https://www.conifers.org/pi/pin/canariensis.htm)). It was one orange to a plate with black cracks of one width between, like paving. Now each plate is thin flakes, weathered grey-buff outside and cinnamon where one came off, drawn out along the trunk; the furrows are brown and now wide, now closed. No new picture is read: the same sheet of bark at other sizes. **Not found:** how large the plates are at which age.
- **The dragon trees are built from how the plant grows** (30 Dec 2026, `055zzzzzzzzc-old-dragon-tree.js`, [research](research/DRAGON-TREE.md)). The old tree in Lisuna's village is no longer a scan: aerial roots fused into a trunk, nine limbs, 500 rosettes at the ends of five more orders of forks. Every other dragon tree on the island has the same bark (ringed and brown when young, silver when old) and near you every leaf is a blade. What stops you is measured from the same skeleton that is drawn.
- **Feet on the ground.** The trees came from the block world and stood about a metre too low, so every root flare and fallen trunk was under the grass. A tree's foot is now where the drawn ground is, trunks run on into the soil, and grown pines, laurels, figs, olives and dragon trees stand on visible roots.
- **A felled tree falls as itself.** It used to turn into a brown lump as it went over.
- **Seen through Lisuna's eyes a plant stays put.** The follow camera hides a bush it is inside; her own eyes no longer do. Only the leaves against the lens thin out.
- **The berry bush** (`mocan16`) was three green lumps baked into the ground. It is drawn as a young mocán, *Visnea mocanera*. [S, excerpt] Its berries go green, red, then black, and were eaten on Gran Canaria, Tenerife and El Hierro ([RAE historical dictionary, mocán](https://www.rae.es/tdhle/moc%C3%A1n)). It is really a small tree of 6 to 8 m ([ULPGC study](https://mdc.ulpgc.es/files/original/a5b962757dd65b0034cf665ae00242343d6cd217.pdf)). [G] That the game's berry bush is a young one, and its height.
- **Trodden ground stays bare.** Tufts, flowers and shrubs no longer grow on the worn paths. The paths are dark volcanic earth with basalt chips, and the grass is drier, with soil showing where it is thin.

### How the shapes were measured

Only search excerpts could be read for these, so each is [S, excerpt].

| Plant | What the shape was built from | Not found |
|---|---|---|
| Palm | Up to 100 arching leaves up to 15 ft ([NC State](https://plants.ces.ncsu.edu/plants/phoenix-canariensis)); about 200 leaflets a side, 20–30 cm, set in a V ([NParks](https://www.nparks.gov.sg/florafaunaweb/flora/2/6/2662)); trunk 2–3 ft across with diamond scars ([UF/IFAS](https://ask.ifas.ufl.edu/publication/st439)) | |
| Dragon tree | Sword leaves to 60 cm in rosettes at the branch ends ([RHS](https://www.rhs.org.uk/plants/6092/dracaena-draco/details)); trunk ridged by leaf scars ([San Diego Zoo](https://animals.sandiegozoo.org/node/453)); old trunks are bundles of aerial roots ([Krawczyszyn 2014](https://link.springer.com/article/10.1007/s00468-014-0987-0)) | More in [the dragon tree page](research/DRAGON-TREE.md) |
| Pine | Needles in threes, 15–30 cm, drooping when long; thick, plated, fissured red-brown bark ([Gymnosperm Database copy](https://www-archiv.fdm.uni-hamburg.de/b-online/earle/pi/pin/canar.htm)) | Cone length |
| Laurel | Leaves 5–18 × 3–8 cm, new ones light, old ones dark and shiny; ash-grey or chestnut bark with lichen ([Macaronesian Biodiversity](https://www.macaronesian.org/en/show/laurel-loro-laurus-novocanariensis)) | |
| Heath | Leaves 3–7 mm in whorls of 3–4, white bells late winter to spring ([Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/erica/erica-arborea/)) | Flowering months on the islands |
| Juniper | 6–8 m, trunk sometimes leaning from constant wind ([Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Sabina_Canaria)) | Cone size |
| Cardón | Stems 5–6 cm thick, four to six edges ([La Gomera](https://www.lagomera.es/media/turismo/doc/Especies%20vegetales%20zonas%20ajardinadas/21_cardon-canario.pdf)); spines on the corners ([ULL](https://www.ull.es/centros/jardin-flora-canaria/euphorbia-canariensis/)), in pairs, 5 to 14 mm (see "A cardón that hurts") | |
| Tabaiba | 60 cm to 1 m, leaves up to 4 cm in false rosettes, dropped in drought, mostly in summer ([Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Tabaiba_blanca)) | |
| Tajinaste | Dense tapering spike 1–3 m, long silvery rosette leaves, dies after flowering ([Flora of New Zealand](https://floraseries.landcareresearch.co.nz/taxa/a6171a05-e6b1-4fcc-9fa0-3f8700b2c87f)) | How the stalk dries |
| Rush | Stems 60–100 cm × 1.5–5 mm, very stiff; compact red-brown heads ([NZPCN](https://nzpcn.org.nz/flora/species/juncus-acutus)) | |

Leaves seen far off keep their real cover because each smaller copy of the sheet has its edges rescaled to match the first ([Castaño](https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/)).

### How they move

[G] throughout; the rates still come from the wind table below. One wind drives the leaves and the shadows they throw. A gust is three waves travelling with the wind. The trunk leans least, limbs follow a moment later, sprays swing about their own stalk, and leaves flutter fastest. Palm fronds and fern fronds also twist along the rib. Every rate is a whole number of turns in the ten minutes the shader clock runs, so nothing jumps when it starts again. With drawn motion switched off the plants hold still.

## The fern (25 Dec 2026)

Jessie, of a screenshot: "that plant in specific was fucked before I saw the ss, fix it", "I was referring to the fern". They were right. The small fern planted round the homes (`fern820`) had one coarse shape at every distance, so beside you it was seven flat paper combs on sticks, in mint green.

- **What a bracken is.** [S] Fronds come up one by one from a root that creeps, on stiff upright stalks, straw to brown; the blade is a broad triangle, cut two or three times over and bent back until it lies almost level, 14 to 60 in tall ([Missouri Dept. of Conservation](https://mdc.mo.gov/discover-nature/field-guide/bracken)). [S, search summary] The side branches leave the rib at nearly a right angle (Tryon 1941). **Gap:** how large the lowest pair is against the rest.
- **What is drawn** (`bracken16`, 055zzzzz4). Separate stalks from scattered feet, each running on into its rib; nine pairs of side branches close by, each a small feathered leaf that hangs a little, with light between them; one or two still rolled; last year's fronds lying brown underneath. Three shapes by distance, for the wild ones and for the ones by the homes.
- **Colour.** The atlas's swatches, darker in the shade of the leaf than they were: the old mint came from a gain of 1.6 on every plant that did not set its own.

## A cardón that hurts (25 Dec 2026, `055zzzzzx-spine-scratches`)

Jessie: "Make sure the cacti actually looks like it would hurt, not just some cute aesthetic, I want realism on both look and feel." The spines had been paint on a smooth green pipe.

It is not a cactus, and the 1400s island had none: the prickly pear came from the Americas after 1500. A cardón is a spurge, and it hurts in two ways.

- **The spines.** [S] 5 to 14 mm ([Wikipedia](https://en.wikipedia.org/wiki/Euphorbia_canariensis)); in pairs, straight or curved like a cow's horn, dark and shining, in rows down the corners, whose edges are brown and hard ([Cactus Art](https://cactus-art.biz/schede/EUPHORBIA/Euphorbia_canariensis/Euphorbia_canariensis/Euphorbia_canariensis.htm)). Close by, every edge you can see carries real ones that stand out of the outline. They stand up to about 1.5 cm out here, at the top of that range. The atlas's pale swatch is an old, dry spine; young ones are nearly black, so about one in six is drawn pale.
- **The body.** Hollow faces between brown edges, arms that sweep up out of the foot with no elbow, old scars, a corky foot, an arm here and there dead and grey.
- **The milk.** [S, of spurges] it burns the skin like a chemical, with redness and blisters, and the eyes are the worst place ([StatPearls](https://www.statpearls.com/point-of-care/139322), [case reports](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2712704/)). **Gap:** no case report found for this species in that search.
- **What it does to you.** Push into one and your own forearms show it: two scratches side by side where a pair dragged, small holes where they went in, beads of blood, white milk that dries off, and the skin under it going red. It mounts up if you keep doing it and heals over about three days [G]. Cutting one for its milk marks you too. The cry, the flinch, the pulse in the pad and the burning were there already ("When a plant hurts Lisuna").

## The cardón, looked at again (28 Dec 2026)

Jessie, 28 Dec 2026: "fix the cardón". The one of 25 December had good spines on the wrong plant: a dozen fat arms round a thin foot, one shade of lime. It is a stand of stems, and the photograph the repository already has shows it well (`docs/island/refs/07-cardon-scrub.jpg`, for looking only, never a texture).

**What the plant is**
- [S] Not a cactus: *Euphorbia canariensis*, a spurge with milky, poisonous sap ([La Gomera's sheet of planted species](https://www.lagomera.es/media/turismo/doc/Especies%20vegetales%20zonas%20ajardinadas/21_cardon-canario.pdf), [Wikipedia](https://en.wikipedia.org/wiki/Euphorbia_canariensis)).
- [S] Stems 5 to 6 cm across with five edges, though four or six occur (La Gomera's sheet). Another source has mostly four, up to 8 cm, slightly spiralled ([LLIFLE](https://llifle.com/Encyclopedia/SUCCULENTS/Family/Euphorbiaceae/15754/Euphorbia_canariensis)).
- [S] They branch from the base and hardly at all above it, more than 150 from one old plant ([World of Succulents](https://worldofsucculents.com/euphorbia-canariensis/)); 400 to 500 in the greatest ([EcuRed](https://www.ecured.cu/Euphorbia_canariensis)).
- [S] 2 to 4 m tall on a woody base ([MITECO](https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/inventarios-nacionales/iect_euphorbia_canariensis_tcm30-164143.pdf)); an old one can cover 50 to 100 m² (La Gomera's sheet).
- [photograph] Every stem leaves low, leans out, then stands up straight. New ends are yellow-green, old stems grey-green with pale bark patches, the feet corky. Dead stems stay standing among the live ones.

**What was changed** (`cardon16`, `spines16` and `limb16` in 055zzzzz4, the cardón's part of the bark shader in 055zzzzz5)
- 16 to 104 stems by age, 6 to 7 cm across, mostly four hollow faces, one in ten with five, turned a little as they rise. **They were drawn about twice as thick as life; they are life size now.**
- A broad foot, low new stems at the rim, side arms on about half the stems, blunt ends, about one in twelve dead, brown and without spines, broken pieces on the ground.
- Colour by age along the stem: grey-green below, yellow-green at the end, bark patches, dark marks where each pair of spines sits, a hard brown edge.
- [G] How many stems at each age, how many are dead, the size of the patches.

**Gaps.** The figures above come from search summaries of those pages; the pages themselves could not be opened from here. No source was found for how far apart the pairs of spines sit: the photograph was used.

**Cost.** 80,000 to 119,000 corners for a full-grown one within a few steps, 12,000 to 16,000 farther off, 1,920 far away. Not measured on a real phone.

## Light, shadow, weight and water (25 Dec 2026, `055zzzzz5b-plant-feel`)

Jessie: "Make the sure the plants have the most realistic lighting, the best you can get, I'm talking lighting, shadow, physics, etc".

- **Light through leaves above.** What stands in the shade of leaves is not in the shade of a wall. [S] Leaves pass more green than other visible light (search summary over [Jacquemoud and Ustin](https://sites.bu.edu/cliveg/files/2023/10/leaf-optics-jacquemoud-ustin.pdf) and [Gates 1965](https://forestwatch.sr.unh.edu/pdfs/Gatesetal_1965.pdf)). [G] About a tenth of the sun reaches the leaves under them, green and yellow. **Gap:** no figure for these species.
- **Dark ground under a plant.** Every crown and every bush keeps some sky off the ground beneath it, so none stands on evenly lit earth. It goes into the open-sky picture of 055zzzzzy, so grass, rock and sand all get it at no cost.
- **Weight.** The eight soft plants nearest to you are springs. Whoever walks through drags the plant along; when they are past it swings back, overshoots and settles, and its shadow with it. [S] With leaves on, a tree swings slower and takes longer to settle ([Jackson and others 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6597771)). [G] the rate and damping of each kind. A cardón gives nothing.
- **Rain and dew.** Wet leaves are darker and shine; close by the water stands in beads that each catch the sun, and a spray dips where a drop strikes. [S] A film of water lowers what leaves throw back over the whole visible range (a study of water films on canopies, from a search summary; which of its results held it could not be checked). [S] Dew can last up to six hours after sunrise (a review of dew and the heat of leaves, from the same kind of summary). Here it comes before sunrise on still, clear mornings, on low plants, and is gone by about ten.
- **Far off.** The land hazed out between about 50 and 165 m and everything standing on it between 40 and 78, so homes, boulders and trees were white cut-outs before a clear hill. They now fade with the ground. Trees stop being drawn sooner, so over the last few metres they thin out a grain at a time.

Test: `tests/plant-feel.cjs` on the virtual pad (`PART=fern|cardon|air|look`); pictures in `qa/plant-feel/`.

## Where the foot goes (24 Dec 2026, `055zzzzzs-rooted-plants`)

Jessie, 24 Dec 2026: "A lot of the plants I noticed are like floating everywhere and it just looks like wrong."

**What was wrong.** Grass, flowers, wild plants and trees stood on a guess of the ground: the block heights, smoothed. The ground you see is another surface. It is rounded, eaten back at a cliff's edge and cut round the cave mouths. Measured on one island (seed 905357006), 4,267 of about 32,000 plants hung more than 15 cm in the air, some of them over the sea, and 131 of 1,421 trees stood partly over a drop.

**What it does now.** When a piece of ground is built, its real surface is written down every 25 cm, read from the triangles that are drawn. Every plant passes through one function on its way to the screen, and there its foot is put on that surface.
- A tuft or a flower sits a little deeper where the ground slopes, and does not grow on a wall, in the sea, or on ground that has not been drawn yet.
- A tree at a brink stands back from it, by less than a metre, so its roots are in the ground.
- A fallen trunk is laid along the same surface.
- A tuft goes down with the ground when you dig it away.
- Only the drawn foot moves. Where each plant grows, its name, its age and what you can gather are as before.

**What it rests on** (search summaries; the pages themselves were not opened):
- [S] On steep ground, downy oaks grow more of their side roots uphill, and those roots seem to do much of the holding ([Di Iorio and others, 2005](https://agris.fao.org/search/ar/records/65df417d63b8185d9cabc282)). Other studies find roots growing both up and down the slope, where the same species on flat ground is even all round ([Chiatante and others, 2002](https://agris.fao.org/search/en/records/65df08fe0f3e94b9e5d4369b)). The studies do not agree on which side matters more. Either way a tree is held by ground on more than one side of it, which is why none stands with its foot over a drop here.
- [S] On cliffs, soil gathers on ledges and in cracks, and plants with stems and roots keep to those pockets ([granite cliffs, Michigan](https://mnfi.anr.msu.edu/communities/description/10706/granite-cliff); [cliffs of the Shawangunks, Keeling and O'Connell 2018](https://hawksites.newpaltz.edu/keelinge/files/2023/08/Keeling-OConnell-2018.pdf)).
- [S] In the Canaries the bare faces belong to plants that live in fissures, such as the bejeques (*Aeonium*) ([Flora de Canarias](https://floracanaria.com/canary_islands_flora/ecosystems/vegetacion_rupicola.html); [EUNIS](https://eunis.eea.europa.eu/habitats/23120)).
- [G] The angles used (a tuft stops at about 60 degrees, a shrub at 69), how deep a foot goes, and how far a tree steps back.
- **Gap:** no study was found that measures how steep a slope each of these species can hold.
- **Not built:** bejeques in the cracks of the cliffs. They are what should be growing on those faces.

**Known limits.** Roof turf and roof flowers stand on the roofs, not the ground, and are left where they were.

Test: `tests/rooted-plants.cjs`, on the virtual pad, measures every plant on the island against the drawn ground; pictures in `qa/rooted-plants/`.

## What falls (24 Dec 2026, `055zzzzzm-falling-leaves`)
- In a wind the nearest pine drops old brown needles, still in threes, and a laurel drops single leaves. They ride the gust, turn, land and lie there for
  about a minute. Before, small upright boxes fell and vanished on the ground.
- [S] Canary pine needles come in threes, 15 to 30 cm (the Gymnosperm Database copy in "Sources").
- [S, search summary only] Falling particles tend to turn their largest side down ([APS Physics, 2024](https://physics.aps.org/articles/v17/9)).
- [G] How fast they come down (1.3 m/s for needles, 0.9 for a leaf), how many, and how long they lie.
- **Gaps:** no study was found of when this pine sheds, or of how fast its needles fall. A palm drops nothing here: its dead fronds stay on as a skirt [G].

## When a plant hurts Lisuna

Jessie, 23 Dec 2026: "make sure that like [Lisuna]'s voice lines are wired to when she gets hurt on the plants, because I feel like I never hear her like make any noise whenever she like scrapes herself." The mechanic had never reached her: the spines, scratches and falls belonged to the founder's own loop, which does not run in her act. `055zzzzz6-lisuna-hurt.js` (`HH.hurt16`) gives her the same rules (055zg) and her own recordings.

- **Cardón:** she cries out at the spines, says it is bad as the milk starts to burn, then breathes through it. A hint warns her not to touch her eyes. A grown clump is a wall of stems, so she can lean into its edge and no further.
- **Rushes and young palms:** a wince, slower steps, and a groan if she keeps wading round in them.
- **Falls:** a grunt, a cry or a bad hurt by height. Her health stops at 30, so a plant or a drop never ends the chapter.
- **Pacing:** at least 4.5 seconds between cries, and never the same clip twice running. She makes no sound in the crawl from the landing.
- **Afterwards:** once, Mother sees blood on her skin, and Ivo points at the spines in her shins.
- The founder's own marks and Mateo's voice are untouched by hers.

What it rests on, all [S, excerpt]:
- Cardón milk is caustic and sticky, and burns to the front of the eye are frequent in the islands, with cases treated at a Tenerife hospital. A folk remedy is the juice of *Aeonium lindleyi*, which clots the milk so it can be taken off (a document in the ULPGC repository; which of five search results held it could not be checked).
- The skin around was protected with olive oil or goat's milk ([MITECO](https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/inventarios-nacionales/iect_euphorbia_canariensis_tcm30-164143.pdf)).
- Water alone does not clear spurge sap ([Poison Control](https://poison.org/articles/keep-away-from-spurge-sap-222)); it brings burning, redness and blisters, and the eyes are the worst place ([StatPearls](https://www.statpearls.com/point-of-care/139322)).
- **Gap:** how long the skin goes on burning. The game's twenty seconds is [G]. None of these pages could be opened.
- **Not built:** Aeonium juice or goat's milk as something she can learn that ends the burn.

Test: `tests/lisuna-hurt.cjs`, on the virtual pad; pictures in `qa/lisuna-hurt/`.

## What the atlas asked for that this pass did not do

- Fog, dripping laurel, and a second laurisilva species mix. The atlas says a laurel stand is not only *Laurus*.
- Irrigation hardware, modern trellises, American cacti and agaves. They were already out, and they stay out.
- Baking the reference photographs into textures. The atlas says viewing them is not a license to do that. Palettes are a tint only.
- Almond as a spreading crop. The atlas says to check the island date before treating it as established in 1449, so it still does not sow itself. Sugar cane still does not leave the field. The atlas dates a Gran Canaria push to 1483.

Photo and video links that opened are listed with the comparison shots. Search-page links are queries, not clips, and were not treated as footage.

The numbers the game actually uses live in `source/plant-life.js` (`PlantLifeRules`). `source/main/054-plant-life.js` applies them. A game year is 32 days, the same calendar the existing tree seasons use (`treeSeason`).

Research on introductions, grazing and what must not appear before 1492 is in [INVASIVES.md](INVASIVES.md).

## Wind

Every island plant is already an instanced mesh. The vertex shader bends it. There is no per-plant object on the CPU. Once a frame, while that mesh is drawn, the game sets four numbers: how fast it rocks, how hard a gust grabs it, how much the leaves flutter, and how stiff the trunk is. Tip travel is `amp × wind`. `windNow()` is the game’s existing wind: a calm base, plus gusts, plus rain and storm. A storm therefore bends everything more, and a stiff plant still bends less than a soft one.

The bend is stronger toward the tip (`pow(height, exp)`). A high exponent means the trunk barely moves and only the top gives. A low exponent means the whole plant whips. The lean is down the trade wind, toward the south-west, which is the same wind the sabina meshes were already built leaning away from.

People and animals already push through low plants. That code is unchanged: the player, the nearest villagers and the nearest animals bend rush, bracken, tabaiba, heath and grass. Dragon tree and cardón do not part (their push is effectively zero). Cardón still scratches the player if you walk into it.

Settler broadleaf crowns (oak, beech, apple, poplar, Scots pine) share one mesh, so they share one sway. Birch and willow use the whippy hanging-leaf mesh (`leafW`, sway 2.4). Spruce uses the stiff cone (sway 0.34). Branches sway a little (0.16). Trunks do not. That is as far as those shared meshes can go without a new vertex format.

`amp` is metres of tip travel when `windNow()` is 1. Calm weather is about 0.3–0.5, a storm about 1.2–1.6.

| Plant | Why it moves like this | freq | gust | flutter | exp | amp |
|---|---|---:|---:|---:|---:|---:|
| Dragon tree | A massive succulent trunk. Sword leaves only chatter. Sympodial forks after flowering do not whip. | 0.42 | 0.28 | 0.012 | 3.3 | 0.09 |
| Ancient dragon | Heavier again. The famous old trees barely rock. | 0.28 | 0.16 | 0.006 | 3.7 | 0.045 |
| Canary pine | Stiff trunk, long needles in threes that stream in a gust. The wing of the seed is adnate, but that is dispersal, not sway. | 0.78 | 1.65 | 0.085 | 1.65 | 0.32 |
| Canary palm | The crown is a head of leaf stalks. Fronds arch and the leaflets flutter. The scarred trunk does not. | 0.58 | 1.40 | 0.13 | 1.40 | 0.58 |
| Sabina | Already grown bent by the trade wind. Scale-leaves shiver. The wood does not straighten. | 0.38 | 0.32 | 0.012 | 2.9 | 0.05 |
| Laurel | Coppice stems give a little. Glossy lance leaves flutter. Not a whip. | 0.95 | 1.05 | 0.07 | 1.85 | 0.16 |
| Tree heath | Fine plumes on many thin stems. They flick. | 1.50 | 1.35 | 0.075 | 1.40 | 0.22 |
| Cardón | A candelabra of upright stems full of caustic latex. It does not sway. Spines do not flutter. | 0.22 | 0.10 | 0 | 3.9 | 0.012 |
| Sweet tabaiba | Low woody dome. A small shiver in the rosettes. | 0.80 | 0.50 | 0.018 | 2.35 | 0.05 |
| Spiny rush | Stiff culms that whip from the tussock and spring back. | 1.75 | 1.70 | 0.02 | 1.15 | 0.16 |
| Bracken | Fronds on thin stalks. They bend flat and flutter. In winter the game draws them russet and, for spread plants, smaller. | 1.20 | 1.45 | 0.055 | 1.45 | 0.12 |
| Orchil | Lichen on a rock. Still. | — | 0 | 0 | — | 0 |
| Tajinaste | A stiff spike. The stalk leans. The leaf rosette does not flap like a palm. | 0.65 | 0.70 | 0.02 | 2.05 | 0.07 |
| Fig | Broad leaves that flap. The grey limbs move less. | 0.82 | 1.15 | 0.09 | 1.70 | 0.15 |
| Olive | Small hard leaves shimmer more than the tree bends. | 0.70 | 0.55 | 0.04 | 2.25 | 0.10 |
| Vine | Tied to its stake. Leaves flutter. The cane barely travels. | 0.85 | 0.40 | 0.065 | 2.55 | 0.05 |
| Wheat and darnel | Culms and heads nod. They share the wheat mesh, so they share this motion. | 1.85 | 1.75 | 0.035 | 1.12 | 0.22 |
| Sugar cane | Tall jointed stems. Leaves stream. It does not leave the field. | 1.05 | 1.35 | 0.07 | 1.55 | 0.26 |
| Cabbage / onion | A tight head, and soft leaves. Little travel. | 0.50 / 1.05 | low | low | stiff / medium | 0.02 / 0.06 |
| Shrub, broom, grass | Low cover. Grass and broom flick. Shrubs rock as a lump. | 0.9–1.7 | 0.7–1.5 | small | 1.2–1.9 | 0.05–0.10 |

Sources for the shapes, not for these exact shader numbers (the numbers are a game fit to those shapes): see the species table below. Reduce-motion does not freeze this. The existing “drawn motion” switch does: if `S.motion84` is off, amplitude is zero.

## What each species does

“Mature” below means the adult mesh has grown to full scale. The game has no separate seedling sculpture, so a seedling is a small copy of the adult. Real trees of timber size take longer than these spans. That limit is stated again at the bottom.

Distances are in the game’s metres (a person is about two metres tall). Most seeds land toward the short end of the range (`pow` on the random number). Five tries a day, and only if the season weight allows it. Caps stop a species filling the island.

| Species | Real plant | Dispersal in the game | Growth to full scale | Where a seed may land |
|---|---|---|---|---|
| Canary pine `islpine` | *Pinus canariensis*. Winged seeds, the wing stuck to the seed (adnate). In genetic studies, mean dispersal about 60 m in a dense stand and hundreds of metres in an open one. Seedlings keep a juvenile habit for years. Wet provenances keep closed cones (serotiny). | Wind, 6–55 m, mostly nearer. Best in autumn. | Seedling 1.5 y, sapling 5 y, full scale 10 y. Cap 28. | About 650–2050 m equivalent altitude. Not in deep shade, not on roads, roofs, fields or held clearings. Goats take the seedlings. |
| Laurel `laurel` | *Laurus novocanariensis*. Black drupes, eaten by birds in the laurel forest, including the laurel pigeons. Coppices from the stool. Needs the wet trade-wind belt. | Birds, 4–22 m. Autumn and winter. | 1 y, 3 y, about 6 y. Cap 24. | Wet mid-slopes (about 350–1350 m). Shade is allowed. Open dry ground is not. Highly palatable: goats stop regeneration. |
| Tree heath `heath` | *Erica arborea*. Dust seeds on the wind. It is the pioneer that fills cut laurel (fayal-brezal) and the high ridges. | Wind, 4–36 m. Spring and summer. | About 5 months, 1.3 y, 2.5 y. Cap 22. | Mid to high ground, not under a closed crown. Goats browse it, less than laurel. |
| Dragon tree `dragon` | *Dracaena draco*. Orange berries. Blackbirds can swallow them; the white-tailed pigeon can move viable seeds. Wild trees are close to gone where goats reach the seedlings. In gardens, first flowering is often 9–19 years and a young trunk may add about a quarter-metre a year; wild trees are slower. After flowering the tip is replaced and the crown forks. | Birds, 4–18 m. Late summer and autumn. | Still a seedling at 3 y, a sapling at 7.5 y, a young tree at 15 y (scale 0.85, not the ancient tree). Cap 8. | Dry and middle ground up to about 850 m, not inside closed wet laurel. Very sensitive to goats. |
| Ancient dragon | The one great tree (El Drago’s role). It does not become a second ancient tree. Its berries follow the dragon-tree rule. | — | — | — |
| Canary palm `palm` | *Phoenix canariensis*. Dates fall under the crown. Birds move some. A seedling is a stemless rosette for years; the game can only scale the adult mesh. | Dates, 2–16 m, mostly under the parent. Autumn. | 2 y, about 6 y, 12.5 y. Cap 10. | Ravines, the coast, and other damp low ground, below about 650 m. |
| Sabina `sabina` | *Juniperus canariensis* (often treated as *J. turbinata* subsp. *canariensis*). Fleshy cones, moved by birds. Trunks on windy slopes are trained horizontal. | Birds, 3–20 m. Autumn. | 2 y, 6 y, 12.5 y. Cap 12. | Dry thermophilous belt, about 20–950 m, not the wet forest. |
| Cardón `cardon` | *Euphorbia canariensis*. Three-part capsules burst in the heat and throw seeds a few metres. Caustic latex. Goats leave it, and other plants hide in it. | Burst, 1.2–8 m. Summer. | 2.5 y, 7.5 y, about 16 y. Cap 16. | Dry low ground, open, not the wet belt. Almost ungrazed. |
| Sweet tabaiba `tabaiba` | *Euphorbia balsamifera*. Capsules can throw seed on the order of 20 m; wild pigeons also take seed. Latex was chewed; it is much less armed than cardón. | Burst, 1.5–14 m. Summer. | 1.3 y, about 4 y, about 8 y. Cap 20. | Coastal and low dry scrub, up to about 800 m. Goats only nip it. |
| Spiny rush `rush` | *Juncus acutus*. A sharp tussock of wet ground and the shore. Tiny seeds move on wind and water. | 1–12 m. Most of the year. | A few months to full scale. Cap 14. | Ravines, coast, or plainly wet ground. |
| Bracken `bracken` | *Pteridium aquilinum*. Spreads by rhizomes into clearings. Fronds die back in the dry season and winter. Stock avoid it. | 1.2–5.5 m, like a rhizome, not a spore crossing the island. Spring. | Weeks, then a smaller winter frond. Cap 24. | Wet mid-slopes, in the edge of the wood, not in a closed crown and not on a path. |
| Tajinaste `tajinaste` | *Echium* of the high and middle slopes (the red spike is the high one). Dust seeds. Goats eat the rosettes, which is why many wild spikes are on cliffs. | Wind, 2–18 m. Spring. | About 3 months, 1.3 y, 3 y. Cap 12. | Open slopes about 500–2200 m. Not under trees. |
| Fig `fig` | *Ficus carica*. Already on the islands with the indigenous Amazigh settlers, centuries before 1440, not a 1492 arrival. Birds move the fruit. | Birds, 4–24 m, from fig trees the game has already placed (yards in the heir’s time). | About 1.3 y, 4 y, 7.5 y. Cap 10. | Warm slopes below about 800 m. Not into closed wet laurel. |
| Olive `olive` | The settlers’ grove olive. (The wild acebuche is a different, native olive; the game’s olive is the planted one.) Birds move the fruit slowly. | 3–16 m, only from olive trees already planted. Autumn. | 1.5 y, about 4 y, about 9 y. Cap 8. | Thermophilous ground, not the wet laurel. |
| Vine `vine` | Brought by the European colonists (the vineyard story on the real islands follows the first settlers; sugar came slightly later). It does not invade forest. | 1.5–7 m from existing vines, and only onto disturbed ground. | Months to a full vine. Cap 8. | Field edges and paths. Not closed canopy. |
| Darnel `darnel` | *Lolium temulentum*, the classic weed of wheat seed. It rides in the grain and then drops beside the plot. It is an annual. | 0.6–6 m from wheat, onto the edge of the plot or a path, not onto the wheat itself. Spring. Dies after 26 days. Cap 36. | A few days to a head. | Disturbed ground only. Goats eat it. |
| Orchil | *Roccella canariensis*, the sea-cliff dye lichen. | Does not spread in this system. It is too slow and too stuck to rock. | — | Placed by the existing flora plan only. |

Goats (`goat72`) lower the chance a palatable seed lands, and they can eat a seedling or sapling that is already up (at most three plants a day, so a herd does not delete the forest in one frame). Cardón and tabaiba barely notice. Laurel, dragon tree and pine do. A goat that is shut in the existing pen, and not out with the herd, only affects the inside of that pen. Rabbits and hares count only within 48 m of a colony building: they are a European arrival, not part of the indigenous herds. Pigs and boar disturb a smaller circle.

Clearing: stand next to a plant this system grew and press the clear button (or Y, when you are not already gathering). That patch refuses the same kind of recruit for eight game years. Felling a tree holds 5.5 m around the stump for four years, so the spread system does not immediately fill the gap. Planting a sapling with the existing tree tool lifts a hold on that spot. Roads, doorways, building plots, floors and crop cells are refused on every try. The existing flora plan is untouched, so an old forest does not rearrange itself.

The save field is `plantLife11`. It is optional. An old save has no such field and loads as an island with no extra recruits and no holds. Records whose species is not in the table are dropped, which is what keeps American plants out even if a save is hand-edited.

`PLANTLIFE.grow(days)` runs the daily rolls without moving the story clock. It is for a time-lapse. Ordinary play advances with `dayCount`, at most two ecology days per frame if time jumped, so a long sleep does not stall a frame and does catch up.

## Sources

- Navascués, Emerson et al., high seed dispersal of *Pinus canariensis* (dense stand ~60 m, open stand much further; adnate wing). Forest Systems, 2015. https://doi.org/10.5424/fs/2015241-06351
- Climent, López, González Martínez, Gil. The Canary pine’s long juvenile phase and serotiny. *Ecosistemas*. https://revistaecosistemas.net/index.php/ecosistemas/article/download/447/430/859
- González-Castro, Pérez-Pérez, and colleagues. Seed dispersal of wild *Dracaena draco*: blackbird, blackcap, white-tailed pigeon. *Frontiers in Ecology and Evolution*, 2019. https://doi.org/10.3389/fevo.2019.00039
- Krawczyszyn and Krawczyszyn. *Dracaena draco* in cultivation: about 0.26 m/year and first flowering at 9–19 years depending on sun. *Trees*, 2016. https://doi.org/10.1007/s00468-015-1307-z
- Sympodial branching after the terminal flower: Tomlinson and Zimmermann, summarised in “The Growth of Dracaena draco”. https://doi.org/10.5962/p.324713
- *Euphorbia balsamifera* capsules thrown on the order of 20 m, and pigeons: Gobierno de Canarias school sheet, and Otto, Fernández-Palacios and colleagues, Vieraea 2003, on cardón and tabaiba on El Hierro. https://www3.gobiernodecanarias.org/medusa/mediateca/ecoescuela/?attachment_id=6100 and https://dialnet.unirioja.es/servlet/oaiart?codigo=2222823
- *Euphorbia canariensis* bursting capsules, and cardón as a spiny shelter from stock: Flora de Canarias, species and cardonal-tabaibal pages. https://www.floracanaria.com/canary_islands_flora/species/euphorbiaceae/Euphorbia_canariensis.html and https://www.floracanaria.com/canary_islands_flora/ecosystems/cardonal_tabaibal.html
- Herbivores (goat, rabbit, barbary sheep) suppressing seedlings, including in pine forest and summit scrub: Irl and colleagues, exclosures on La Palma, and the legume sowing study in Caldera de Taburiente. https://www.biogeo.uni-bayreuth.de/biogeo/en/pub/vp/detail.php?id_obj=109854
- Laurel forest structure, and sugar and vines as the colonial crops that replaced it: Wildpret de la Torre and Martín Osorio, *Tropics* 6, 1997. https://www.jstage.jst.go.jp/article/tropics/6/4/6_4_371/_pdf
- Indigenous crop package (barley, durum wheat, lentil, bean, pea, fig) and goats, sheep, pigs: Morales and colleagues, *Vegetation History and Archaeobotany*, 2023. https://doi.org/10.1007/s00334-023-00920-6

The shader amplitudes are not field measurements. They are chosen so a dragon tree reads as stiff, a palm as a crown of fronds, a pine as needles in a gust, and a cardón as still, using the forms in those sources and in the meshes already in the game (flora v119, “drawn from life”).

## Fallen trunks lie on the ground (22 Dec, 055zzzzf FALLEN16)

A dead tree that has fallen (phase `fallen`, mesh `fall11`) was one straight, level log, as long as the tree was tall,
kept at its stump's height for its whole length. On a slope the far end hung in the air. In Lisuna's treeline scene
(seed 501758608) a 20.6 m trunk ran out level over a hollow at eye height and read as a dark bar floating across the
valley; a second one further off made a paler bar.

What the real thing does:
- [S] A trunk on flat ground touches the soil along its whole length. On steep or rough ground it touches only in places,
  across or along the contour (USDA Forest Service, Pacific Northwest Research Station, GTR-164).
  https://www.fs.usda.gov/pnw/pubs/gtr164.pdf
- [S] Logs settle into the soil under their own weight before they decay much, gaining ground contact ("Surface Covering of Downed
  Logs: Drivers of a Neglected Process in Dead Wood Ecology"). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2951364/
- [S] Logs slide on very steep slopes, above about 35 degrees, mostly when wet (deadwood hazard modelling, Natural
  Hazards and Earth System Sciences 26, 4843, 2026).
  https://nhess.copernicus.org/articles/26/4843/2026/nhess-26-4843-2026.pdf

What the game does now:
- [G] Each fallen trunk tries the 16 directions around the one it fell in, nearest first, and lies along the one where it
  rests longest. On a slope that usually means across it, along the contour.
- [G] A trunk may bridge a dip between two supports (up to 6 m with up to 1.2 m of air under it) and keep a free end of up
  to 2.5 m. Up to a quarter of its thickness of air (0.15 to 0.4 m) still counts as lying on the ground.
- [G] Where no direction lets the whole trunk rest, only the part that rests is shown, as if it broke where it hit.
  A trunk that meets a bank stops against it.
- The drawn trunk and its shadow share the same direction and length.

Gaps: no source found for where a falling trunk breaks on uneven ground, or for how often trunks end up across the slope
rather than down it. The instanced shaders take only a yaw, so a trunk cannot tilt down a slope; the broken-off part is not
drawn lying lower down. Tested by `tests/fallen-rest.cjs` (fake terrain) and the treeline shot in
`tests/lisuna-night.cjs` (`qa/lisuna/days-treeline.png`).

## Known limits

- Every age has its own shape since 23 Dec 2026, but a plant changes from one age to the next in a step, not gradually.
- A cut timber lying on the ground (055zo) still blocks the way along the old line, which can differ from the way the trunk is drawn.
- “Full scale” is faster than a real timber tree or a wild dragon tree. The 15-year dragon is a young tree, not the ancient one.
- Canary pine’s long-distance tail (hundreds of metres in open country) is shortened to 55 m so one tree cannot pepper the whole map. Serotiny and fire germination are not simulated.
- Laurel pigeons are not separate animal agents. Bird dispersal is a random landing in habitat, not a bird you can watch carry a fruit.
- Scots pine, oak, beech, birch, spruce, willow, poplar and apple do not sow themselves. They stay the colony trees the game already drew. Apple has no cheap mesh of its own for a wild sapling.
- Sugar cane, onion and cabbage do not escape their beds. Cane’s real damage was the wood cut to boil it, which the story already plays when the laurel is granted to the mill. This pass does not add a second deforestation model.
- Orchil does not spread.
- Castor (*Ricinus*), bramble, and any American plant are not spawned. Reasons are in INVASIVES.md.
- Ecology runs at most twice a frame. A multi-year sleep catches up over later frames. `PLANTLIFE.grow` is the way to see a long span in one go.
- At most 160 recruits, and a per-species cap. Past that, nothing new lands until something is cleared, eaten or (for darnel) dies.
- Grazing uses goats, penned goats, pigs, boar, and rabbits near a colony. It does not model sheep as a separate mesh if the game has not spawned one, and it does not build new fence geometry. The pen that already exists is the fence.

## What was tested

Rule tests, with no graphics: `node tests/plant-life.cjs`. They check habitat, goat pressure (laurel seedlings fail where cardón does not), pine seed travelling further than a cardón capsule, growth stages, summer versus winter for cardón, the wind table (dragon stiffer and quieter than pine, palm looser than sabina), the excluded American species, and that a save without the new field — and a save that names prickly pear — does not create those plants.

The browser pass is a real WebGL load of Empty Sandbox, seed `123456789`, in headless Chrome with SwiftShader (the same kind of software GL the project’s smoke test asks for). This machine has no fast GPU. A frame here takes several seconds, so each sample is only three or four frames and the reading is coarse. Default settings: quality 1, view distance 1. The world has 1210 trees. The forest camera stood in the densest patch (184, 200): 146 trees within 40 m, 402 within 80 m. The settlement camera stood by the hall (141, 146) with 16 or 17 living people and animals within 40 m.

| Scene | Before, median frame | After, median frame |
|---|---:|---:|
| Dense forest | 5400 ms | 5450 ms |
| Settlement | 4800 ms | 4816 ms |

The forest means were 5481 ms before and 5493 ms after. The slowest forest frame was about 7.0 s both times. On this sample the first shader change does not move the frame time by more than the noise. The spread pass is not in those frames: it runs on the day change, at most twice a frame, and the timed scenes had not grown a crop of recruits yet (`shader: true`, `plants: 0`, no page errors).

The atlas retune (layered sway, backlight, a light palette tint, and needle fall only above phone quality) was timed the same way, in the same forest, after giving each graphics tier twelve seconds to settle. Software GL on this machine stalled, so most tiers produced only one or two frames in the six-second sample. The new shader compiled (`shader: true`, no page error).

| Graphics quality | Canvas | Before, median | After, median |
|---|---|---:|---:|
| 0, phone | about 600×340 before, 921×518 after | 2650 ms | 2120 ms |
| 1, default | 1088×612 before, 921×518 after | 2070 ms | 4680 ms |
| 2, high | 1280×720 | 6350 ms (one frame) | 4030 ms |

An earlier warm sample at high quality, before this retune, also showed a median of 17 ms across 39 short frames, with a few stalls. The same scene later sat in the multi-second band. These medians are the cost of a stalled software renderer, not a phone. They do not show a new, steady tax from the extra leaf octave. Phone quality still skips that octave and the falling needles.

After the timing, the same world was asked to run 12 game years of sowing (`PLANTLIFE.grow`). It placed 70 young plants and then stopped at the caps: bracken 24, heath 16, rush 14, laurel 5, Canary pine 4, sabina 4, tabaiba 2, dragon tree 1. That mix matches the rules. Pine is common as adults but rarely recruits under a closed crown. Dragon tree is slow and scarce. Cardón, palm, fig, olive, vine and darnel placed none in that particular 12 years. Cardón and palm need open dry ground or a wet ravine, and most rolls miss. Fig, olive, vine and darnel have no parents in a fresh sandbox: their parents are the heir-time yards and fields, which this sandbox had not built. Those rules are covered by `tests/plant-life.cjs`, not by this world.

Not done: the five-mode smoke browser (`node tests/smoke.cjs` wants Playwright’s own Chromium, which is not installed here; the game was opened in system Chrome instead), a phone, and a play-through long enough for a real in-game year without `grow`. `grow` advances the plant calendar only. It does not fast-forward the story.

## Álvaro brushing against spines

- [S] The plant atlas above identifies the cardón, palm and rush. The recorded
  Spanish lines are listed in [the voice credits](../game/audio/voice/alvaro/CREDITS.md).
- [G] A patch of spines gets one reaction. Thirty-five seconds clear separates
  patches, covering the existing 30-second cardón scratch interval. Alternate
  short, unaddressed exclamations with breaths. Reserve threats for encounters
  and leave the injury scale in charge of simultaneous blows. Timing and
  performance are game choices.
