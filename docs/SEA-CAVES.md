# Sea caves: research notes for the time caves

The time caves are sea caves cut into the island's shore cliffs. This file records how real sea caves form and what the
rock, water, light and life inside them do, with sources, so that the art follows the evidence and not just the
reference photographs. Each section ends with what the game does with it (file: `source/main/054k-sea-caves-v1-12.js`).

Where a point rests on weak evidence (one anecdote, general physics that no source states for caves), it says so.

**Status.** The "In the game" notes are the plan the caves are built to. The headland round each cave is one rounded rock
surface made from the island's blocks, with no block steps. It contains the cliff, arch, gully, skylight and sand floor.
Checked in screenshots from outside, at the mouth and inside: the mouths are open, the beds and honeycomb show, the
floors are sand, the ladder rises through the skylight, and the eye adjusts going in. The water in the gully follows
the island's tide (`055j`).

Not yet checked by eye: the surge, the caustics, and the crabs and seals in the caves.

Known faults:
- some jagged dark edges where the cave rock meets the island's own ground;
- interior floors darker than in the photographs;
- the strata bands too even.

Still to do:
- the crab redrawn from the reference photos: small black young; adults with a dark patterned shell and crimson,
  orange-tipped legs; eight jointed legs and two claws; a sideways run with stops and bursts;
- the monk seal redrawn from the reference videos.
---

## 1. How a sea cave forms

- Waves attack a cliff where the rock is weakest: along **joints, faults and bedding planes**. Water and the air it
  traps are forced into cracks; the compressed air widens them, and stones thrown by the waves grind them out. A cave
  grows inward along the line of weakness. ([Wikipedia: Sea cave](https://en.wikipedia.org/wiki/Sea_cave);
  [NPS: Sea or littoral caves](https://www.nps.gov/subjects/caves/sea-or-littoral-caves.htm);
  [Britannica: Sea cave](https://www.britannica.com/science/sea-cave))
- Two caves meeting through a headland make an **arch**; when the arch's roof falls, the seaward pillar left
  standing is a **stack**. (Same sources.)
- The roof fails slab by slab along the bedding, so roofs are **stepped and flat** in layered rock, and the floor
  carries **angular, tabular blocks** fallen from it.
- A roof hole lets light (and spray) in: a **skylight**, or, where the sea still reaches under it, a **blowhole**
  (below).

**In the game:** caves sit at the foot of the shore cliff with the sand floor just above the sea; a narrow gully
reaches the sea on one side in some caves; some have a skylight at the back. A cave with no cliff deep enough becomes
an arch through a stack. Fallen blocks are tabular slabs of the bed they came from.

## 2. The rock: Canary geology

- **Corrected 31 Dec 2026:** the next line holds for some coasts of the real islands, not for this one. The island's cliffs are dark basalt with rusty clinker between the flows, and the caves' mouths are cut into that same rock now, not into a pale one of their own ([research/SEA-CAVE-MOUTHS.md](research/SEA-CAVE-MOUTHS.md)).
- Canary sea cliffs are mostly **yellow-brown palagonite tuff and pale ignimbrite interbedded with dark basalt
  flows**. ([Diversity of volcanic geoheritage in the Canary Islands](https://www.researchgate.net/publication/344403463_Diversity_of_Volcanic_Geoheritage_in_the_Canary_Islands_Spain))
- The beds wear at different rates (**differential erosion**). Hard basalt stands out as ledges and overhangs and
  breaks along vertical cooling joints. Soft tuff is cut back into recesses and alcoves. This is general geomorphology
  that the photographs bear out; the source above lists the rock types, not the erosion rates.

**In the game:** the beds are one shared function in the geometry and in the shader, so a bed's shape and its colour
agree. Basalt beds are dark grey-brown, stand proud and carry vertical joints. Tuff beds are yellow-ochre, are cut
back and carry the honeycomb. Ignimbrite beds are pale cream with flecks of pumice. Bed thickness varies.

## 3. Wall surfaces: plucked above, polished below

- Above the reach of the surf, waves and air pressure pull the rock out **piece by piece along its cracks**
  (quarrying, or plucking): the walls are **irregular, angular and chunky**.
- Inside the surf zone, cobbles swirled by the waves **grind the rock smooth and rounded**, and the floor there is
  **cobbles**. Walls scoured by boulders are **bare of life**.
  ([MarLIN: barren or boulder-scoured littoral cave walls and floors](https://www.marlin.ac.uk/habitats/detail/1074/barren_andor_boulder-scoured_littoral_cave_walls_and_floors);
  [Wikipedia: Sea cave](https://en.wikipedia.org/wiki/Sea_cave))

**In the game:** the wall relief is faceted and broken above about 2 m over the sea; below that it is smoothed, and
rounded grey cobbles lie on the floor where the sea reaches. Both are real geometry, lit by the sun, not painted on.

## 4. Honeycomb and tafoni

- **Honeycomb weathering** is a close network of small pits, usually **under about 2 cm**. **Tafoni** are the same
  process at large scale: hollows from decimetres to metres, often with a harder rim (case hardening).
  ([Wikipedia: Honeycomb weathering](https://en.wikipedia.org/wiki/Honeycomb_weathering);
  [Wikipedia: Tafoni](https://en.wikipedia.org/wiki/Tafoni))
- The main driver is **salt weathering**: sea spray dries in the pores and the salt crystals split the grains off.
  Tafoni are common in soft, porous rock near the sea, which on the Canary coast means **tuff**.

**In the game:** the honeycomb appears only in tuff beds, in patches. Each pit is lit as a hollow, so it is shadowed
under its upper rim and lit on its floor, and the light changes with the hour. Larger alcoves are cut into the
geometry. A faint salt bloom (white crust) lies on the rock above the spray line.

## 5. Bands on the rock: the shore's zonation

From the water up, the rocky shore is banded by how long each level stays wet:

1. **Algae**, lowest. Red crusts (pink coralline algae) and red seaweeds, with brown seaweeds (fucoids) only in the
   light at the mouth.
2. **Barnacles and limpets.**
3. **A black band**: the lichen *Verrucaria* (*Hydropunctaria*) *maura*, like a tar stain, marking the top of the
   spray. ([Te Ara: Coastal shoreline](https://teara.govt.nz/en/coastal-shoreline/page-2);
   [NOAA ShoreZone biobands: VER](https://alaskafisheries.noaa.gov/mapping/DataDictionary/BioBand/BioBands_VER.htm))
4. Above the black band, on sunny rock, **orange lichens** (*Caloplaca marina* in the "orange belt", *Xanthoria* above
   it), then **grey lichens** (*Ramalina*) highest, where spray is light. On shaded rock the orange belt is replaced by
   a "leaden-grey". ([MarLIN: Yellow and grey lichens on supralittoral rock](https://www.marlin.ac.uk/habitats/detail/96/yellow_and_grey_lichens_on_supralittoral_rock))

The bands are **wider and higher on exposed coasts**, where spray reaches further. (Same sources.) The lichen sources
are British and Atlantic European; the Canaries have their own species, but the pattern of bands is the same along
the Atlantic shore.

**Orchil.** The grey tufted lichen *Roccella* grows on Canary sea cliffs. It was **harvested on the Canaries by the
early 1400s** for purple dye; the best grew on cliff faces, so gathering it was dangerous. In the late 15th century the
Crown made it a monopoly; it was the islands' first wild export under that regime.
([Australian National Botanic Gardens: lichens and dyeing](https://anbg.gov.au/lichen/lichens-people-dyeing.html);
[Wikipedia: Roccella tinctoria](https://en.wikipedia.org/wiki/Roccella_tinctoria);
[Ethnolichenology](https://en.wikipedia.org/wiki/Ethnolichenology)). The claim that orchil drew Béthencourt's 1402
expedition is unsourced on Wikipedia and is not used. What it looks like, where it hangs and what it was worth: [ORCHIL](research/ORCHIL.md) (1 Jan 2027). The kind of these islands is brown as well as grey.

**In the game:** the rock shader draws the bands by height over the sea: red crust and dark wet rock at the foot,
barnacle speckle, the black lichen band with a ragged top edge, then orange lichen in patches on sunny outer faces
and grey tufts of orchil higher on the cliff. Inside the cave, the bands of living things fade with the light.

## 6. Life inside the cave

- **Light falls from the mouth inward, and life falls with it.** Species richness, cover and biomass drop from the
  entrance to the back. ([Frontiers in Marine Science 2016: light as a limiting factor in littoral caves](https://www.frontiersin.org/articles/10.3389/fmars.2016.00018);
  [Sponge diversity gradients in marine caves of the eastern Mediterranean](https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/sponge-diversity-gradients-in-marine-caves-of-the-eastern-mediterranean/4E16C942CE15F3007D1D6A5CFE4C1AC0))
- **Brown seaweeds stay at the entrance.** Red algae, especially encrusting coralline reds, go deepest; their pigment
  (phycoerythrin) uses the blue-green light left in the cave. (Frontiers 2016.)
- **Walls in the surge but not scoured** carry sponges, hydroids, sea squirts and shade-tolerant red algae.
  **Barnacles, anemones and tube worms** sit on the lower and middle walls. ([JNCC biotope description](https://mhc.jncc.gov.uk/biotopes/jnccmncr00001516);
  [MarLIN habitat 101](https://marlin.ac.uk/habitats/detail/101))
- **Red rock crab** (*Grapsus adscensionis*): lives out of the water in the **splash zone**, commonest on **cliffs and
  rough rock**, moves up and down with the tide, grazes algae at low tide. Most are **black**; the red form is larger
  and scarce. ([Journal of Shellfish Research 2014: abundance of Grapsus adscensionis in the Canaries](https://bioone.org/journals/journal-of-shellfish-research/volume-33/issue-3/035.033.0313/Variability-in-the-Abundance-of-the-Rock-Crab-Grapsus-adscensionis/10.2983/035.033.0313.full))
- **Limpets** on the rocks; on Lobos islet they are now in a poor state from collecting.
  ([ULPGC: intertidal of Lobos](https://accedacris.ulpgc.es/handle/10553/49771))
- **Mediterranean monk seal** (the game's "sea wolf"): counted in a **1341** inventory of the islands; Portuguese
  sailors found **many** in the 15th century. Before the 20th century it hauled out and pupped **on open beaches**;
  hunted, it **retreated into sea caves**, where it now hauls out and breeds. Storms that drive the sea into the caves
  kill many pups. ([Wikipedia: Mediterranean monk seal](https://en.wikipedia.org/wiki/Mediterranean_monk_seal);
  [Oryx: The Mediterranean monk seal](https://resolve.cambridge.org/core/journals/oryx/article/mediterranean-monk-seal/489937B4EBE5258445CAE8D7CB74FF39);
  [NOAA Fisheries: Mediterranean monk seal](https://fisheries.noaa.gov/species/mediterranean-monk-seal))

**In the game:** red rock crabs (mostly black, the odd red one) sit on the rock and sand of the cave mouths and
scuttle sideways away from the player. Limpets are bedded on the wet rock at the foot of the walls. The seals follow
the history: in the Originals' time they lie on open beaches; once the colony is hunting them, the few left haul out
inside a sea cave; in the heir's time there are none.

## 7. Water in the cave

- **Swell.** Off the Canaries the northern swell has an annual average peak period of about **9.5 s** at one Tenerife
  site, more often October to March; long-period southern swells can pass 20 s. Waves come in groups, a bigger one every
  few. ([Characterization of sea storms along the coast of Tenerife](https://climaat.angra.uac.pt/documentos/PDF/Characterization%20of%20sea%20storms%20along%20the%20coast%20of%20Tenerife-the%20Canary%20Islands.pdf);
  [Southern-hemisphere swells in the Canaries](https://riull.ull.es/xmlui/handle/915/37734))
- **Surge.** In a narrow gully a wave runs in as a bore of white water, slams into the end, throws spray up and drains
  back with streaks of foam. A shallow-water wave travels at about √(g·depth): about 3 m/s in 1 m of water (standard
  physics).
- **Blowholes (bufaderos).** Where the sea enters a cave under a hole in its roof, each wave squeezes the trapped air;
  as the wave falls back the air re-expands and **snorts out spray** through the hole. Canary examples: El Bufadero de
  La Garita (Gran Canaria), Los Silos and Teno (Tenerife).
  ([Wikipedia: Sea cave](https://en.wikipedia.org/wiki/Sea_cave);
  [Waymarking: El Bufadero de La Garita](https://waymarking.com/waymarks/wm1011Z_El_Bufadero_de_La_Garita_La_Garita_Gran_Canaria_Espaa);
  [Blowhole (geology)](https://wikiwand.com/en/articles/Blowhole_(geology)))
- **Booming.** Sea caves boom: deep thuds as a wave seals the mouth and compresses the air. One field recordist reports
  peaks **at or below 20 Hz** ([Freesound: Philip Goddard](https://freesound.org/people/Philip_Goddard/sounds/686019)),
  which is an anecdote, not a measurement. Helmholtz resonance of the cave's air volume is a plausible mechanism; it is
  proposed for air movement in land caves ([USGS: Martian cave air-movement via Helmholtz resonance](https://pubs.usgs.gov/publication/70191418)),
  not shown for sea caves.

**In the game:** the swell runs on a ~9.5 s period in groups, with every fifth or sixth wave larger. In a cave with a
gully, each wave runs up it as a foaming bore, slams into the end under the roof, throws spray and drains back; the
big ones boom, a low thud felt more than heard, with the hiss of the spray after it. The caves here have dry sand
floors, so none is a true blowhole yet: that needs a cave the sea enters under its roof hole.

## 8. Light in the cave, and why it looks the way it does

- **It comes from the openings.** Inside, nearly all light enters through the mouth and any skylight. A wall facing the
  mouth is lit; a wall facing the back is dark. Light falls off quickly inward, as the opening covers less of the sky
  seen from each point. This is standard lighting physics (irradiance from an opening).
- **Sun reaches only where it can.** Direct sun lands inside only along lines through an opening: a patch on the floor
  under the skylight, or a slant across the mouth when the sun is low over the sea. Everything else is lit only by the
  sky and by bounced light.
- **Bounced light.** Sunlit sand at the mouth throws a warm light up onto the roof just inside.
- **Blue light from the water.** In the Blue Grotto on Capri, sunlight entering through an opening under the water
  passes up through the sea and lights the cave from below with blue; the colour is optics, not minerals.
  ([Wikipedia: Blue Grotto](https://en.wikipedia.org/wiki/Blue_Grotto_(Capri));
  [IFLScience: Capri's sea cave glows blue](https://www.iflscience.com/capris-sea-cave-glows-brilliantly-blue-thanks-to-its-weird-geology-68863))
  The light is blue because water absorbs red light far more strongly than blue. That is general physics; the sources
  above do not state it.
- **Dancing light (caustics).** A rippled water surface acts as many moving lenses and mirrors. The light it refracts
  or reflects gathers into bright lines that shift with the waves, always sharp.
  ([Wikipedia: Caustic (optics)](https://www.wikipedia.org/wiki/Caustic_(optics));
  [Atmospheric Optics: seabed caustic patterns](https://atoptics.co.uk/fz776.htm)). On a cave roof over sunlit
  water the reflected caustics play across the rock. No source found describes this in caves specifically; it is the
  same physics.

**In the game:** each point of the rock knows how much of the openings it sees and in which direction (worked out
when the cave is built). The sky light comes from there, so the cave darkens inward and walls facing out are lighter.
Whether the sun reaches each point is traced through the rock and re-traced as the sun moves, so sun falls only where
it can get in. Sunlit sand bounces warm light onto the roof near the mouth. Over the gully, the water throws
blue-green light up on the walls and roof with moving caustic lines. Shafts of sun stand in the skylight with dust
drifting in them.

---

## Sources

- https://en.wikipedia.org/wiki/Sea_cave
- https://www.nps.gov/subjects/caves/sea-or-littoral-caves.htm
- https://www.britannica.com/science/sea-cave
- https://www.researchgate.net/publication/344403463_Diversity_of_Volcanic_Geoheritage_in_the_Canary_Islands_Spain
- https://en.wikipedia.org/wiki/Honeycomb_weathering
- https://en.wikipedia.org/wiki/Tafoni
- https://www.marlin.ac.uk/habitats/detail/1074/barren_andor_boulder-scoured_littoral_cave_walls_and_floors
- https://marlin.ac.uk/habitats/detail/101
- https://mhc.jncc.gov.uk/biotopes/jnccmncr00001516
- https://teara.govt.nz/en/coastal-shoreline/page-2
- https://alaskafisheries.noaa.gov/mapping/DataDictionary/BioBand/BioBands_VER.htm
- https://www.marlin.ac.uk/habitats/detail/96/yellow_and_grey_lichens_on_supralittoral_rock
- https://anbg.gov.au/lichen/lichens-people-dyeing.html
- https://en.wikipedia.org/wiki/Roccella_tinctoria
- https://en.wikipedia.org/wiki/Ethnolichenology
- https://www.frontiersin.org/articles/10.3389/fmars.2016.00018
- https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/sponge-diversity-gradients-in-marine-caves-of-the-eastern-mediterranean/4E16C942CE15F3007D1D6A5CFE4C1AC0
- https://bioone.org/journals/journal-of-shellfish-research/volume-33/issue-3/035.033.0313/Variability-in-the-Abundance-of-the-Rock-Crab-Grapsus-adscensionis/10.2983/035.033.0313.full
- https://accedacris.ulpgc.es/handle/10553/49771
- https://en.wikipedia.org/wiki/Mediterranean_monk_seal
- https://resolve.cambridge.org/core/journals/oryx/article/mediterranean-monk-seal/489937B4EBE5258445CAE8D7CB74FF39
- https://fisheries.noaa.gov/species/mediterranean-monk-seal
- https://climaat.angra.uac.pt/documentos/PDF/Characterization%20of%20sea%20storms%20along%20the%20coast%20of%20Tenerife-the%20Canary%20Islands.pdf
- https://riull.ull.es/xmlui/handle/915/37734
- https://waymarking.com/waymarks/wm1011Z_El_Bufadero_de_La_Garita_La_Garita_Gran_Canaria_Espaa
- https://wikiwand.com/en/articles/Blowhole_(geology)
- https://freesound.org/people/Philip_Goddard/sounds/686019
- https://pubs.usgs.gov/publication/70191418
- https://en.wikipedia.org/wiki/Blue_Grotto_(Capri)
- https://www.iflscience.com/capris-sea-cave-glows-brilliantly-blue-thanks-to-its-weird-geology-68863
- https://www.wikipedia.org/wiki/Caustic_(optics)
- https://atoptics.co.uk/fz776.htm

## The return wave and the night watch

- [S] The surge and spray references above describe the run in, impact and
  outflow. See the game's cap on mobile passes in the reference art brief.
- [G] After the impact a lower crest runs back down the channel, stretching
  broken foam out behind it. It reuses the surge clock, spray cue and mesh.
  The return speed and height are staged, not measured in Anaga.
- [G] The Pale are fictional. A pair shelter on the dry side of a sea cave
  when the hollows are active. Their quiet watch is a story beat. It makes
  no claim about historical islanders. Keep the route past them clear.
- [G] A human earns a place here by feeding the same turned spouse, child
  or close friend on three separate days, never leaving more than 48 game
  hours between meals. Friendship uses the company's threshold of 30 before
  turning. This is separate from a visit to the woodland Quiet Hearth.
  The place lapses if the person dies or the care stops. No credit passes to
  a different player character. Older saves can begin a new run of care.
- [S] The Reference Art Brief, “Tools and things in a house”, specifies
  rush mats and coil-built vessels with red ochre decoration.
- [G] Two fraying mats and two empty bowls tucked into the watch shelf
  suggest habitual use. These are fictional set dressing. Their vertices
  follow the ladder and shore props in the same buffer. Draw that tail
  only for the active watch, outside the time visions.
