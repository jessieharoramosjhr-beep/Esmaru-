# Caves under the island: lava tubes, cave homes and the underground river

**Maintenance — [World Research Brief](briefs/current/WORLD-RESEARCH-BRIEF.md), [Art Brief](briefs/current/ART-BRIEF.md).** Preserve geology and historical sources and clearly label fictional cave layouts. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

This is the research for the underground (planned with Jessie, 16 Dec). The Pale keep what they knew as people; the
ancestors, most of them Pale by now, lived in caves when they were human, so the smart ones rebuild the homes of their
past lives in the caves: Keilan homes for Keilan, Castilian houses for Castilians. An underground river runs under the
island's river.

Tags: **[S]** sourced, **[G]** a game inference from sourced facts. Gaps are named at the end.

## 1. Lava tubes
- **[S] Cueva del Viento (Icod de los Vinos, Tenerife)** formed about 27,000 years ago in basaltic lava from the first
  eruptive phase of Pico Viejo, beside Teide. About 17 to 18.5 km are surveyed, the longest lava-tube system in Europe.
  Its galleries lie on **three superimposed levels**, which formed one after another and connect by accident.
  ([Wikipedia](https://en.wikipedia.org/wiki/Cueva_del_Viento); [cuevadelviento.net](https://cuevadelviento.net/?p=716);
  [Tenerife tourism brochure](https://issuu.com/turismotenerife/docs/cueva_del_viento);
  [MDPI Diversity 13(6):226](https://mdpi.com/1424-2818/13/6/226), on its cave fauna: about 190 species.)
  - **[G]** So three stacked levels under the massif have a real model on the islands. In the game they are tubes at
    different depths joined where a floor or wall gave way, not a planned staircase.
- **[S]** Its main galleries are described as fairly large and easy to pass (MDPI above); about 438 m separate the
  upper and lower ends of the system.
- **What Jessie's reference photos show** (16 Dec, 12 photos of lava tubes; kept with the session uploads, not in the
  repo because they are not ours to publish). This is the look to build:
  - tubes about 1.5 to 3 times a person's height and a few people wide: round or flattened arches, sometimes a wide,
    low chamber;
  - **lava stalactites** ("lava teeth"): short drips hanging from the ceiling in dense patches;
  - glazed, lumpy walls in dark grey, rust, ochre and a purple-blue sheen, with pale mineral crusts;
  - **benches**: lava shelves running along both walls at different heights, the marks of falling lava levels;
  - floors of ropy, folded lava (pahoehoe) or rubble, often with a central channel;
  - **breakdown**: blocks fallen from the roof, piled in places;
  - **skylights** where the roof has fallen in (a *jameo*), letting in a shaft of daylight;
  - side passages, and a tube opening into another below.
- **[G] In voxels:** tubes 3 to 6 blocks wide and 2 to 4 tall; benches as one-block ledges; stalactites and pahoehoe as
  surface texture and small props on the cave mesh (the sea-caves surface pass, 054k), not as separate blocks.

## 2. Cave homes of the islanders
- **[S] Gran Canaria is central to cave architecture.** People excavated and adapted caves as dwellings, doing most of
  the building themselves and needing help mainly with the digging
  ([Santana Rodríguez et al., Almogaren XLII 2011, ULPGC](https://accedacris.ulpgc.es/handle/10553/58715)).
- **[S] Cueva Pintada (Gáldar)** is the largest cave complex in the Canaries: a whole underground village with
  dwellings, granaries, burial areas and painted chambers
  ([Gran Canaria heritage](https://www.grancanaria.com/turismo/en/culture/heritage/archaeological-heritage);
  [Archaeology Magazine](https://archive.archaeology.org/online/features/canary/galdar2.html)).
- **[S] Dry-stone houses.** Outside the caves, Canarians built houses of stones stacked without mortar, with double
  walls packed with small stones and cross-shaped rooms; roofs were probably beams, branches or sod
  ([Archaeology Magazine, El Agujero](https://archive.archaeology.org/online/features/canary/agujero.html)).
- **[S]** Burial in caves: see `docs/CANARY-YEAR.md` (Cenobio de Valerón, embalming).
- **[G] In the game:** a Keilan Pale builds the Keilan home it knew, set into the chamber, using the existing Keilan
  home pieces. A Castilian Pale builds a Castilian house in the rock. There is no history for that; it is the game's
  horror, a house from the village in the dark.

## 3. Water under a volcanic island
- **[S] Most water in the Canaries is underground.** Rain soaks into the volcanic rock and is held back by **dykes**
  (walls of solid rock cutting through the porous lava), which dam fresh groundwater inland and raise the water table
  in steps ([El Hierro and La Gomera, 2023, Zenodo](https://zenodo.org/record/8176950);
  [Izquierdo et al. 2011, Estudios Geológicos](https://estudiosgeol.revistas.csic.es/index.php/estudiosgeol/article/download/814/845/835)).
- **[S] Springs (*nacientes*)** carried this water out before the islands were drilled: on Tenerife about 700 l/s came
  from natural springs before 20th-century galleries took far more
  ([Plan Hidrológico de Tenerife](https://www.aguastenerife.org/images/pdf/planhidrologico/memoria04.pdf);
  [ULPGC, hidrogeología y terrenos volcánicos](https://accedacris.ulpgc.es/bitstream/10553/56893/1/Hidrogeologia%20y%20terrenos%20volcanicos.pdf)).
  - The galleries (*galerías*, water-mining tunnels) are modern and must not appear in the 1400s.
- **[G] The underground river.** Jessie wants a cave river under the island's river. On a real island a lava tube or a
  fracture can carry water that a dyke has dammed. So in the game the cave river runs in the deepest level, along a
  dyke beneath the surface river, and comes out as the spring at the river-head cave (055ze) that feeds the river
  above. That links the two rivers as cause and effect: the deep river is why the surface river runs in the dry
  season.

## 4. Fitting it into the island (from the code)
- New worlds are 320 x 80 x 320 with sea at y=17 (`000:227`), so only under the massif (summit 45 to 51 m above the
  sea, `055za`) is there room for three levels. Elsewhere there are about 15 blocks below ground.
- Terrain is rebuilt from the seed and the player's edits are replayed (`001:975-995`), so tunnels go only into worlds
  made after the update (a new terrain version); old worlds keep their ground.
- The pathfinder is already 3D (`002:380`), but spawn points and walk targets use the top of the ground (`groundY`),
  so NPCs need a cave-aware way to choose where to stand.

## Gaps
- No source was found on closing a cave mouth with a dry-stone wall; it is common in later Canarian cave houses but
  was not confirmed for the 1400s.
- The Cueva del Viento length and ranking come from tourism, press and caving-club sources; no peer-reviewed survey of
  its dimensions was read.
- No source describes water running in a Canarian lava tube under a river; the underground river is [G].
