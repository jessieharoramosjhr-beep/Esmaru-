# The village realism pass

**Status, 23 Dec 2026: approved by Jessie ("Ok do all of that") and being built.** Black sand, the plants, the ground and the
open sea are in the game; docs/HANDOFF-LIVE.md says what is left. This page holds what was found,
what was tried in a throwaway copy of the running game, and the order proposed. Branches:
`claude/intelligent-planck-7e918e` and `gameplay/first-light-landing`.

## What Jessie asked, 23 Dec 2026
- "Check the art brief, then level up the keilan village, anything show in the missions to make it look more cinematic
  (and consistent with story and direction) what do you think we should do? Let's discuss"
- "I'm thinking leveling up the plants, and homes, also the stones, the sky, and the grass and sand, as well as water, I'm
  going for realism"
- "Check the lighting system and level that up too, remember realism, and smart illusions"
- "Also level up the rotting corpse system", "And animations"
- "Remember it's black sand"
- "Also the cliffs and stones and natural terrains also need a level up, they need realism as well"
- 24 Dec: "Also, I want photorealism, not just realism." (The full standard opens the Reference Art brief.)

## Decided
- **The sand is black, on every beach.** Built on 23 December. What follows is how the pale sand got in.
  - **Where the pale sand came from:** Jessie asked for an island that blends the Caribbean and the Canaries. The 1495 page
    turned that into "the water clears to turquoise and light shell sand shows through the shallows" ([G]), and the line
    went into the Art Brief, the Game Bible and the Music Brief. The same Art Brief says "Not ... Caribbean beach tropics.
    This is the Atlantic, with black sand and cold water." Jessie's word settles it, and the pages are corrected.
  - **What goes with it:** turquoise shallows need a pale bed, so they go too. [G] The Caribbean side can stay in the
    forest and the seagrass.
  - **Gold sand** is only for the modern time cave. The Art Brief still listed golden dunes on the south coast.
  - It is still in the code:
    - `038`: `shelf119` writes the pale beds into `G119.C` blue; the ground shader's `chalk` colour and `shoal` tint draw them.
    - Also read by the atlas (`045`), swell (`055zzd`), surf volume (`055zzzb`) and walking speed (`038`).
    - `tests/lisuna-cinema-play.cjs` (about line 1781) counts pale and black sand cells, so change it when they go.
    - It shows in the missions: `qa/two-steps-out/09-the-third-day.png` and `12-low-water.png` have tan sand.
- **Realism, done with smart illusions.** Shadows from stand-in shapes, darkness baked into maps, one small tiling surface
  used many times. No heavy effects on phones.

## Measured in the running game
High quality, 1280×720, software renderer, `ISLAND_SEED=905357006`, day two.

| What | Result |
| --- | --- |
| Pale sand | 123 of 1,397 dry sand cells are clearly pale, 7 of them in the landing cove |
| Shadow casters | terrain, tree canopies, props, people, animals, the old dragon tree. **No houses** |
| Contact shadows | only in the High screen pass (`009`, `postLvl()` 2), and dropped when the frame governor steps down |
| House mesh | 753,144 points, 251,000 triangles, 28.7 MB, drawn every frame; the six Keilan houses are 480,345 of the points |
| Texture slots used | ground 11, houses 4, plants and props 3 or 4, people 6. Phones usually allow 16 |
| Haze | flat sheets; five of them cross the village's heights at 21.8, 30.7, 39.6, 48.5 and 57.4 m |

- **The hard line across tree trunks comes from those haze sheets.** With `FOG119.noSlices` on, the line goes.
- **The "fingerprint" swirl in the grass is a slip in the ground shader** (`038`, `g9grass`): each clump's blades are turned
  by a changing angle about the far corner of the map. Keeping one angle per clump (`float a=id*6.283;`) removes it.
- **The sun and moon are still drawn with pen rings and hatching** (`031`, `L116_SKYFS`), left from the old drawn look.
- **Fire light goes through walls:** `l116pts` has no blocking.
- **Bounce light is one warm colour for the whole island,** even over black sand.

## What the throwaway test did
Pictures: `qa/village-realism/2026-12-23-before-after.jpg`, `2026-12-23-cliffs.jpg` and `2026-12-23-needs-work.jpg`. The
code for the rock is at the end of this page. For whoever builds it:
1. **House shadows.** In `l116Casters`, for each house: a 20-sided cylinder (radius 4.75, 4.5 m tall, from 0.6 m below the
   floor) and an `ell81` dome (radii 4.95, 2.9, 4.95, centred 3.9 m above the floor). House centre is its corner + 4.5.
2. **Darkness where things meet the ground.** The ground map's alpha (`l116HeightTex`) is 255 on all land, so it can hold
   it for free: `1 - .62·exp(-distance from the wall / 1.25)`, the same for the old tree, half that for other trees. The
   ground shader multiplies sky fill and ambient by it, not the sun.
3. **Stone.** One 1024 px tiling basalt surface made by code (filtered noise: grain, pits, cracks, two lichens) and its
   relief map, wrapped from three sides by the wall's own smooth normals. Today the house shader lights each flat triangle.
   Stone, turf and wood were told apart by vertex colour.
4. **Ground.** Drier, patchy straw and olive, the swirl fixed, and the island's own grass tufts (`055zc`) let into the
   village. They stop 88 m from its centre today.
5. **Black sand.** No shell colour, a dark sea bed, and wet sand reflecting the picture the water already uses.
6. **The settlers' things taken out:** see the next section.
7. **Cliffs.** Lava flows laid one over another, each a hard band standing over a crumbling one, some bands baked red, dry
   grass where the rock turns up into a ledge, and a dark splash zone by the sea. The bands go into the light as well as the
   colour, so ledges catch the sun and shade what is under them.
8. **Boulders and beach stones** take the same rock. Beach stones become rounded cobbles lying in black sand. They are flat
   shapes outlined in black today.
9. **Haze** without the five flat sheets.

**Tried and dropped:** boulders stuck on the cliff face to break its outline. They looked like loose potatoes. The outline has
to come from the cliff itself.

Faults still in the test: the stone stretches at the corners of blocks, the ferns grow through the quern, and the pale
square flecks on the sand need to become fine grains.

## What breaks the story or the realism now
**Story and era**
- The settlers' founding kit stands in the common before any ship: iron-banded barrel, supply crate, torch with an iron
  collar, red flag on a pole, roofed masonry well (`foundTown()` in `002`, `placeWell70()` in `011`, the crate in `000`).
- An iron and glass lantern on Ralena's supper table (`c117Lantern`, used by `055zzzk`, `055zzzb`, `055zzzzq`).
- The spring where Lisuna drinks has no water.

**Cliffs and natural ground**
- Cliffs are smooth slopes with thin pen lines and pale stains drawn on them, stretched down the slope (`g9cliff`, `038`).
- Their outline is smooth: each metre of cliff is one flat face from top to foot (`natFaces`, `009`).
- Old block faces and square holes still show in the sea cliff at about 250, 212.
- The rock round the sea caves (`054k`) has its own look and doesn't match the cliff beside it.

**Bodies** (`ROT16`, looked at in all six stages side by side)
- The rules underneath are strong: stages by heat, animals, the sea, burial, reactions.
- The picture is weak: a hard black rectangle under each body, flies as black cubes, one tint over the whole body, and the
  "remains" stage is still a full, dressed body. Nothing shows where animals have eaten.

**Animation**
- The walk holds up. It is keyed from Jessie's own videos; eight phases on two villagers look right. Leave it alone.
- Hands don't meet what they work on: in two frames of Mira Vale at the quern, neither hand is on the peg.
- Not checked: starts, stops, turns, sitting down, and most work poses.

**Missions** (from existing captures)
- The peg at 19:15 is too dark and the figures are small.
- Dusk turns the old tree purple. Fireflies were pale squares until 23 Dec. They are small round lights now, and none comes
  within a step of the eye. **Gap:** no source was found that says flashing fireflies live in the Canaries.
- The sea shows a grey band and a stepped edge under a bright blue strip at the horizon.

## Built: the houses and the common (24 Dec 2026)
**Houses** (`055zzzzz7-homes.js`, hooks in `012`)
- [S] Dry unhewn stone, half sunk, beams and stone slabs under earth. The wall is laid the way a mason lays it: each block goes on the
  lowest open place, big ones span two, small ones fill the gaps. About 400 stones a house, tall stones at the door, one long stone
  over it. Every stone has its own piece of rock texture, so a crack never runs on into the next one.
- [S] slabs on the wall head and the ends of the beams; [G] a torn edge of sod with its soil showing, and the island's own grass on top.
- [G] The roof is 5.5 m at its middle (it was 7). The rooms inside were made again on 26 December: see "The rooms" below. In an old save the hidden earth of the tall
  roof is taken off when the save opens, only where nobody changed it.
- The sod round each wall runs down to the ground. Where the drop is over 1.3 m a stone face holds it.

**The common** (`055zzzzz8-the-common.js`)
- While the player is Lisuna in her own days, the settlers' barrel, torch, second fire, crate, flag and paper records are not there.
  (The churchyard with English headstones was hidden too until 25 December; a Keilan burial ground stands there now, for her as well: `docs/BURIAL.md`.) They are only hidden: the save keeps them, and they come back when her act ends.
- The village well is a spring, for her and for Mateo: a dark pool under a basalt ledge with water running into it.
  [G] all of it. A search summary says early settlements stood near natural springs, but the papers behind it could not be opened from
  this machine, so that is **not confirmed**. **Gap:** no source was found on how the islanders kept or lined a village spring.
- The village fire stands in a ring of broken stones with ash and leaning logs. Loose field stones are cut along the planes rock breaks on.
- The lamp in Lisuna's home and on her mother's table is a clay cup with fat and a wick. [G], a guess. **Gap:** no source was found that
  says how a home on these islands was lit. **To check:** a search summary says that Diego Cuscoy's study of Tenerife's pottery (Museo
  Arqueológico de Tenerife, 1971) has the heading "Pocillos. ¿Lámparas?" (small cups, lamps with a question mark). The study could not be
  opened from this machine, so neither the heading nor what he says under it is confirmed. [S, excerpt] *Tea*, the other candidate, is
  the resinous heart of the old Canary pine ([RAE](https://www.rae.es/tdhle/tea)).

**The light** (`055zzzzz9-village-light.js`, hooks in `031`, night haze in `013`) [G, amounts judged by eye]
- The houses cast shadows by sun and moon. The ground is darker in the crook of a wall and round a trunk.
- By each door, 27 Dec 2026 (`055zzzzz7`): the cut through the bank has a cheek of dry stone on each side, its courses stepping down with the earth. It was two
  rows of round stones, one standing on the other in the air. The basket, the net bag of figs on its peg and the two pots are a mesh of their own: inside the
  house's mesh they got the look of stone. [G] that a home here kept these things outside its door.
- Firelight stops at a house wall and leaves by the door. A home's light stands at its hearth, not in the doorway.
- Shade is lit by the sky, about a third brighter than before, so a shaded bank is no longer nearly black at 15:24.
- Dusk is less violet, and far trees fade into the sky behind them instead of one flat colour.
- **The night haze is thinner on calm nights:** it used to close at 46 m every night. On a calm night it now
  begins at 56 m and closes at 110 m, and it still comes in to 24 m as dread and colonisation rise.
- **Still wrong:** low sun glares and turns the black sand reddish. The old tree lacks its fluted trunk. One smooth, upright
  egg-shaped stone still stands by the path.

## The rooms: the inside of the houses (26 Dec 2026)
Jessie, on the first picture of the closet in the Reed House: "Omg level up the inside of that house to fit our photo/hyper realism".
Built in `055zzzzzzh-rooms.js` (ROOM16). Ruins keep the older room from `012`.

**What is in it**
- **Walls:** clay put on by hand over the stones, with finger sweeps, drying cracks and straw in it, soot toward the roof, and places where it has come away
  and the stone shows. A band painted by hand in red ochre, white and black, worn where people lean. Three patterns, so homes differ: triangles, zigzag, chequer.
- **Floor:** trodden earth, polished from the door to the hearth, ash and charcoal round the fire. Nothing grows on it, nor in the doorway.
- **Roof from below:** crooked poles, brushwood laid across them, twigs hanging out, blackened by smoke toward the hole. Two trunks and a tie beam.
- **Door:** two posts, a head pole, and a leaf of six split boards tied to two bars. It turns on its hinge as the old one did.
- **Things:** hand-built pots with fire clouds, one on three stones by the hearth; baskets and mats of twined rush; beds of loose rushes, a mat and a goatskin
  with hair on it; firewood, a hand mill of two stones on a skin, a wooden bowl; herbs, figs, strips of meat and a skin bag hung on the beam.
- **The count of the house:** a goat hide with a red mark for each person, on a flat stone by the bed. It replaces the bound book with a ribbon that `034` drew
  in every home: these people had no bound books, and the game already says "the island hearths keep their own count, in marks". Settlers keep the book.
- **Light:** day comes in at the door and at the smoke hole and nowhere else. What each spot sees of the two is worked out once for each room, past the posts and
  jars. The sun's own patch on the floor is exact, and lights the room back. Shut the door and the room goes dark. People throw soft shadows away from the door.
  The fires are the island's own.

**Where it comes from.**

Read in full on 27 Dec: *Los guanches desde la arqueología* (M. C. del Arco, R. González Antón and others, Museo Arqueológico de Tenerife,
[PDF](https://www.museosdetenerife.org/assets/downloads/publication-4068eb78ea.pdf); pages are those of the file). It is about Tenerife.
- [S, p. 14] Most people lived in caves. Where there were houses they were **round huts of dry stone with one opening**, free-standing or built against a rock, alone or
  crowded together with shared walls, on ground that looks out over the land. The roof was of plants; none has survived. It must have been made watertight, with skins or
  with layers of clay and plants, as the old writers describe for Gran Canaria. So our round rooms and earth roofs stand.
- [S, p. 14] In the hut dug at Guargacho (8th century) **the fire was in the middle** and burned for a long time. Ours is in the middle too.
- [S, pp. 30–31] From the old writers: **skins to sleep under**, and **mats to lie on**. No mat has been found on Tenerife, and few plant fibres at all; Gran Canaria has many.
- [S, p. 15] In front of his door the king had a ring of stones where he and his people sat in the sun and talked, and everybody had one before their house, larger or
  smaller by their rank (Espinosa, 1594). **We have none.** A proposal, not built: row 48 of the [work sheet](unfinished-work.md); it waits for Jessie's yes.

The rest was read as search excerpts only. The papers are on `mdc.ulpgc.es` and `revistas.grancanaria.com`; our network lets us through since 27 Dec, but both sites turn away
automated readers, so **which paper says which is not confirmed**. Read them in a browser before quoting any of this as fact.
- [S, excerpt] Gran Canaria houses had floors of beaten earth, often with a coat of mortar, sometimes coloured with ochre; many keep remains of mortar and paint inside, with a red
  ochre dado round the side alcoves (Cueva Pintada:
  [1](https://mdc.ulpgc.es/files/original/8614631c42ce6d1b7557bd0a25a17b62cf41f4d1.pdf), [2](https://mdc.ulpgc.es/files/original/539ec0c80a2e2abb6e783f3d09c76fb764b5b7b5.pdf)).
- [S, excerpt] Round or oval outside, most often **cross-shaped** inside, roofed with slabs and branches under beaten earth
  ([El Agujero](https://mdc.ulpgc.es/files/original/2003a9f73f8283731d52b551f480e2672bb9c697.pdf)). **Ours are round inside.** That is the game's own plan from November, kept because
  everything that happens in the houses is placed on it.
- [S, excerpt] Red ochre was used on pots, small skin containers, clay figures and the inside walls of homes; geometric red painting on pots belongs to Gran Canaria
  ([1](https://revistas.grancanaria.com/index.php/CHCA/article/download/8944/8349/9560), [2](https://mdc.ulpgc.es/files/original/be5e166199b1c383a14e6216f038f780d24d7aa9.pdf)).
- [S, excerpt] Rush and palm were woven and twisted into cord; the first chroniclers wrote of the smell of meat hung in the houses of Fuerteventura
  ([1](https://revistas.grancanaria.com/index.php/CHCA/article/download/8595/7829/9040)).
- [G] The three patterns as a band at chest height, the soot, the brushwood seen from below, what hangs on the beam, the marks on the hide, every amount of light.
- **Gaps:** no source was found for a raised bed, for a door leaf or for the smoke hole.

**Cost** [measured without a graphics card, so sizes only]: about 220,000 points for a room, and under half of that (its shell) from 13 m off; nothing beyond 34 m. Built once in small
steps as somebody comes near, about half a second in all. On Performance: smaller pictures, half the hair, half the twigs, no smoke in the beam. **Not tried on a real phone.**

## Grass (28 Dec 2026)
Jessie, of the scenes by day still looking like a game: "fix the photorealism". The first thing that gave them away was the ground: a
flat picture of grass, the same green to the hill, with a tuft here and there.

**What is known**
- [S, excerpt] Where the summer is dry, annual grasses take over, the more so the harder the drought
  ([Clary 2008, 50 sites in Iberia](https://link.springer.com/doi/10.1007/s11258-007-9294-9)). [G] So a good part of what stands is dead straw,
  and more of it on the dry side of the island and late in the dry season.
- [S, excerpt] Grazing keeps a natural pasture shorter and leaves less of the ground covered; left alone it stands higher and keeps more dead
  stuff at the end of spring ([Sardinia](https://agris.fao.org/search/en/records/6472272477fd37171a72fd62)). [G] The village keeps goats: tufts
  of 8 to 25 cm in patches, bare earth between, taller where nobody goes.
- [S, excerpt] *Hyparrhenia hirta*, the tall grass of dry slopes (cerrillo), stands half a metre to a metre, and up to 1.8 m in flower
  ([Feedipedia](https://feedipedia.review.fao.org/node/25043)). The taller tufts already in the game are at the short end of that.
- **Gap:** no source was found for how tall or how thick grass stands in the Canaries themselves, month by month. All three pages above were
  read as search excerpts, not whole.

**What was built** (`055zzzzzzw-sward.js`, and the ground's own shader in `038`)
- Standing tufts all round you, 9 m each way, sinking into the ground picture at the edge so no ring shows. Each takes its colour and its
  share of straw from the same sums as the ground under it, bends under feet and in the wind, and is lit, shaded and wet like every plant.
- Its foot follows the slope. The first try drew every tuft on a level foot, and on a hill half of it was under the earth.
- Between the tufts the ground is darker, because it lies in their shade. Past them the ground picture breaks up into tufts a hand wide
  with straw tips, so the near field and the far one are the same field.
- 53,000 triangles and one draw for each of three shapes; a phone gets 5.5 m and about 12,000. Following you costs 0.04 ms a frame.
- **Not checked:** a real phone, and a machine with a graphics chip.

## The order proposed
Finish one place first, the common with Ralena's steps and the spring, at noon, golden hour and night. Then the landing
cove and its cliffs, where the black sand, the bodies and two missions meet. Then the other mission places.
1. **What breaks belief:** black sand, settlers' kit, lantern, spring water, inked sun, square fireflies, haze line.
2. **Light:** house shadows, ground contact, bounce by place, fire that walls block, door light on the ground, dusk colour.
3. **Surfaces:** stone, turf, bark, wood, wet and dry sand, cliffs and boulders. For the cliffs' outline, try the builder that
   already wraps the lava tubes' blocks in rock (`055zzs`) on the outside faces, with layers that tilt a little toward the
   sea, a few upright dykes, and fallen stone at the foot. Not tried yet.
4. **Plants:** the grass brought in, drier colours, fewer blob shrubs, denser at walls and thin on paths.
5. **Sea and sky:** horizon, broken foam, swell, night sea, real sun and moon.
6. **Bodies:** change part by part (belly, face, hands), clothes that sink, a soft stain that follows the ground and later
   feeds the grass, flies that lift when someone comes near, marks where animals fed, real bones at the end.
7. **Animation:** hands on things first, then starts, stops and turns, then weight and breath.
8. **Mission shots:** two to four per scene, lit for the hour, as `CINEMATIC-EMOTION.md` already asks.

## Sources
- [S, excerpt] A beach sample from Puerto de la Cruz, Tenerife: basaltic rock fragments, clinopyroxene, olivine and some
  magnetite; medium grains, 250 to 400 μm; "black, greenish", some shining, some dull
  ([FU Berlin](https://wikis.fu-berlin.de/x/nwz8Ug)). [G] So black sand sparkles faintly and leans green, never blue-grey.
- [S, excerpt] In shallow water the bottom's own brightness reaches the eye
  ([Oceanography, Mazel](https://tos.org/oceanography/assets/docs/14-3_mazel.pdf),
  [Bottom reflectance](https://espace.curtin.edu.au/handle/20.500.11937/16318)). [G] Turquoise needs a pale bed, so over
  black sand the shallows go to the dark teal already in `island/ART-STANDARDS.md` (#235a67). No source was found that
  compares the two sands directly.
- [S, excerpt] Cliffs: Los Gigantes shows thin basalt lava flows that dip about 5 to 15 degrees toward the sea, cut by upright
  dykes, with scoria cones between them ([Teno Massif notes](https://sites.google.com/site/carpebble/home/geology/tenerife/los-gigantes)).
  The red baked bands (almagre) are already in the Game Bible. **Gap:** today's search found no source for them.
- The open sea. [S, excerpt] "The sea in the distance is about the same color as the sky at a height of 20° to 30°, and darker
  than the sky immediately above the horizon" (after Minnaert, quoted in
  [US patent 6,512,846](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6512846)). [S, excerpt] The slopes of the
  waves grow with the wind: their mean square rises in a straight line with wind speed
  ([Cox and Munk 1954](https://data-ww3.ifremer.fr/BIB/Cox_Munk_JOSA1954.pdf)). [G] So the far sea takes the colour of the sky
  well above the horizon, and a rough sea spreads the sun's path wider. Our sum for the average slope is our own. **Gap:** both
  were read as search excerpts, not whole, and no source was read for the sun flattening at the horizon.
- Roofs. **No source says what shape they were.**
  - [S] Beams and stone slabs under a cake of clay (`ISLAND-PEOPLE-1495.md`, El Museo Canario).
  - [S, excerpt] At El Agujero on Gran Canaria the roofs are lost and "were probably made of wooden beams, branches, or sod";
    the walls are dry stone, double, packed with small stones
    ([Archaeology Magazine](https://archive.archaeology.org/online/features/canary/agujero.html)).
  - The Art Brief asks for a flat roof with earth and grass on it. The game has 7 m domes ("tall grassy domes", Jessie, 2 Nov).
  - [G] A low earth roof of about 5.5 m fits all of these better and should still clear the 4.8 m rooms inside. **Jessie said yes,
    23 Dec 2026.**
  - **Gap:** the 2020s paper with a proposed roof at La Fortaleza could not be opened from this machine
    ([PMC10897890](https://pmc.ncbi.nlm.nih.gov/articles/PMC10897890)).

## Not checked
- Nothing was run on a phone, and no frame time was measured. The renderer here has no graphics chip.
- No repo tests were run, because no game file changed.

## Test code for the rock
Tried in the running page only, on software rendering. Two pictures, 1024 px each: `uStA` (colour) and `uStN` (relief in red
and green, crevice darkness in blue). Names starting `g9` are the ground shader's own (`038`). `gRkA` is how much of the pixel
is rock: 1 on cliff faces (`vG.w`), and rising from slope .76 to .55 on steep ground. The new normal goes in just before the
sun is worked out. For things that move, use the thing's own coordinates and not the world's, or the rock swims over them.

```glsl
uniform sampler2D uStA,uStN;vec3 gRk=vec3(.2);float gRkA=0.,gRkAO=1.;
vec3 rkW(vec3 N){vec3 a=abs(N);a*=a;a*=a;return a/(a.x+a.y+a.z);}
vec3 rkT(highp vec3 q,vec3 an){return texture2D(uStA,q.zy).rgb*an.x+texture2D(uStA,q.xz).rgb*an.y+texture2D(uStA,q.xy).rgb*an.z;}
vec3 rkB(highp vec3 q,vec3 an,out float ao){vec3 x=texture2D(uStN,q.zy).rgb,y=texture2D(uStN,q.xz).rgb,z=texture2D(uStN,q.xy).rgb;ao=x.b*an.x+y.b*an.y+z.b*an.z;
 return vec3(0.,x.y*2.-1.,x.x*2.-1.)*an.x+vec3(y.x*2.-1.,0.,y.y*2.-1.)*an.y+vec3(z.x*2.-1.,z.y*2.-1.,0.)*an.z;}
/* lava flows laid one over another: hard rock standing proud over a crumbling band, some of it baked red */
vec3 rkCliff(highp vec3 w,vec3 N,float sea){vec3 an=rkW(N);float a1,a2;
 vec3 b1=rkB(w*vec3(.085,.055,.085),an,a1),b2=rkB(w*.36+vec3(.31,.17,.53),an,a2);vec3 t2=rkT(w*.36+vec3(.31,.17,.53),an);
 float wy=w.y+(g9f(w.xz*.05)-.5)*5.+(g9n(w.xz*.6)-.5)*.5+(a1-.8)*1.3,y=wy/2.9,L=floor(y),f=y-L,r=g9h(vec2(L,3.7)),r2=g9h(vec2(L,9.1)),rub=.1+.2*r;
 float hard=smoothstep(rub-.07,rub+.05,f+(a2-.75)*.18),lip=smoothstep(.78,.97,f)*hard;
 vec3 grey=mix(vec3(.15,.145,.14),vec3(.25,.235,.215),r2);vec3 rock=mix(grey,vec3(.31,.24,.165),smoothstep(.48,.82,g9f(w.xz*.11+w.y*.07))*.7);
 vec3 rub3=mix(vec3(.16,.135,.112),vec3(.28,.145,.09),step(.62,r));vec3 c=mix(rub3,rock,hard);
 c*=(.3+1.4*t2)*mix(.5,1.,a1)*mix(.55,1.,a2);c*=1.-.3*smoothstep(.55,.82,g9n(vec2((w.x+w.z)*1.6,w.y*.12)))*hard;
 vec3 n=N+b1*1.25+b2*.85;n.y+=.75*lip-.65*(1.-hard);n=normalize(n);
 float led=smoothstep(.52,.8,n.y)*smoothstep(.35,.6,g9n(w.xz*.55+7.))*smoothstep(sea+3.,sea+7.,w.y);c=mix(c,mix(vec3(.13,.15,.07),vec3(.3,.27,.14),g9n(w.xz*.9))*(.6+.8*t2.g),led*.85);
 float spray=1.-smoothstep(sea+.4,sea+2.4,w.y+(g9n(w.xz*.8)-.5)*1.2);c*=1.-.5*spray;
 gRkAO=mix(.42,1.,hard)*mix(.5,1.,a1)*mix(.6,1.,a2);gRk=c;return n;}
/* beach stones as rounded cobbles lying in black sand, lit from the sun's own side */
vec3 rkCob(highp vec3 w,float nr){vec3 o=vec3(.052,.049,.046);
 for(int k=0;k<2;k++){float s=k==0?4.6:1.75;highp vec2 p=w.xz*s+(k==0?13.7:0.);highp vec2 i=floor(p);vec2 f=fract(p);float bd=9.,id=0.;vec2 bv=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float q=g9h(i+g+7.1);vec2 d=g+vec2(g9h(i+g),g9h(i+g+19.7))*.66+.17-f;float an=q*6.28;vec2 e=vec2(d.x*cos(an)+d.y*sin(an),(d.y*cos(an)-d.x*sin(an))*1.35);float l=length(e)/(k==0?.5:(.2+.34*q));if(l<bd){bd=l;bv=d/(k==0?.5:(.2+.34*q));id=q;}}
  float in1=1.-smoothstep(.86,1.02,bd);if(in1>.01){float h=sqrt(max(0.,1.-min(bd,1.)*min(bd,1.)));vec3 n=normalize(vec3(-bv.x,.35+h,-bv.y));
   vec3 c=mix(vec3(.11,.108,.108),vec3(.27,.255,.24),id*id);c=mix(c,vec3(.27,.19,.12),step(.86,g9h(vec2(id*91.,3.)))*.6);c*=.6+.8*texture2D(uStA,w.xz*(k==0?1.1:.55)).g;
   float lt=clamp(dot(n,L116Ld)/max(L116Ld.y,.22),0.,2.);c*=mix(.62,.42+.62*lt,L116S)*(.45+.55*h);o=mix(o,c,in1);}
  else if(k==1)o*=mix(1.,.55,(1.-smoothstep(1.,1.5,bd))*nr);}
 return o;}
```

The two pictures, made from filtered noise (Python, numpy):

```python
# A tiling basalt surface made from filtered noise: colour multiplier + lichen (rgb), height (a); and a normal map.
# Scratch stand-in for a photo-scanned stone, only to test how one small tiling picture reads on the walls.
import numpy as np
from PIL import Image
N=1024;rng=np.random.default_rng(7)
fy=np.fft.fftfreq(N)[:,None]*N;fx=np.fft.rfftfreq(N)[None,:]*N;f=np.hypot(fx,fy);f[0,0]=1
def noise(beta,lo=1,hi=1e9):
    s=rng.normal(size=(N,N));F=np.fft.rfft2(s);F*=f**(-beta/2);F*=(f>=lo)*(f<=hi);n=np.fft.irfft2(F,s=(N,N));n-=n.mean();return n/n.std()
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
big=noise(3,1,10);mid=noise(2.2,4,60);fine=noise(1.4,40,400);grit=noise(.3,160,512)
pits=ss(1.5,2.3,noise(.2,60,150))*.8+ss(1.7,2.4,noise(.2,130,260))*.5
r=np.abs(noise(2.6,3,60));crack=(1-ss(0,.035,r))*ss(.1,1.1,noise(2.5,1,6))
r2=np.abs(noise(2.4,8,120));fine_crack=(1-ss(0,.03,r2))*ss(.4,1.3,noise(2.5,1,8))
h=.5*big+.55*mid+.22*fine+.07*grit-1.3*pits-1.4*crack-.6*fine_crack
hn=(h-h.min())/(h.max()-h.min())
tone=.5+.07*big+.075*mid+.055*fine+.035*grit-.2*pits-.26*crack-.12*fine_crack
warm=ss(.2,1.8,noise(2.6,1,14))
rgb=np.stack([tone*(1+.10*warm),tone*(1+.0*warm),tone*(1-.12*warm)],-1)
lp=noise(2.2,3,40)+.55*noise(1.2,40,240);li=ss(1.35,1.8,lp)
lp2=noise(2.2,4,40)+.6*noise(1.2,40,240);li2=ss(1.75,2.15,lp2)
g=(.86+.1*fine*.5)[...,None]
rgb=rgb*(1-li[...,None]*.72)+np.array([.80,.82,.74])*g*(li[...,None]*.72)
rgb=rgb*(1-li2[...,None]*.7)+np.array([.86,.62,.26])*g*(li2[...,None]*.7)
rgb=np.clip(rgb,0,1)
Image.fromarray((np.dstack([rgb,hn])*255).astype('uint8'),'RGBA').save('stoneA.png')
s=3.2;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*s;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*s
n=np.dstack([-dx,-dy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
ao=np.clip(1-.9*pits-.9*crack-.4*fine_crack+.1*mid,.25,1)
Image.fromarray((np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,ao])*255).astype('uint8'),'RGB').save('stoneN.png')
Image.fromarray((rgb*255).astype('uint8')).resize((512,512)).save('stone_preview.png')
```
