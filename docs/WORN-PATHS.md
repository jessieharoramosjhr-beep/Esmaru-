# Worn paths (WORN16, `source/main/055zzv-worn-paths.js`)

Jessie, 16 December: "the paths are intersections all ugly". Jessie sent four photos of what paths should look like:

1. a footpath trodden through long grass by a rail fence;
2. a wet red-earth track with grass closing in at its edges;
3. a two-rut track with a strip of grass down the middle;
4. a dirt track whose edges crumble into pebbles.

## What a path is
- **A path is ground worn bare, not laid material.** Trampling kills the plants on the tread and along its edges, and
  compacts the soil. Compacted soil takes in less water, so fewer seeds germinate and fewer seedlings survive, and the
  path stays bare [S: USDA Forest Service, trail impacts summary].
- **Width.** In 56 km of trails in Rocky Mountain National Park, the trodden tread averaged 89 cm wide [S: Earth Surface
  Dynamics 7, 115 (2016)]. Footpaths in game are 1 m wide.
- **What makes paths widen.** Trail width grows with slope, wetness and roughness, and with the logarithm of how many
  people use it. Plants more than about 2 m from the edge are often little affected [S: Dale & Weaver 1974, Montana].
  In game, the edge breaks up over about 0.6 of the path's half-width beyond its nominal edge, and the grass there is
  trampled and browner.
- **How grass edges look.** Plants are lost along the edges as well as on the tread, and shrubs close to the path thin
  out [S: CSIRO, South Australian woodland trails]. In game, the edge is ragged, with tufts creeping in.
- **The look, from Jessie's fourth photo.** Jessie (16 December): "it should look like the fourth photo, the others
  just happen to be in modern day". So the path is fine, sandy earth down the middle, with coarse gravel crowding its
  edges and crumbling out into the grass as loose stones. There are no wheel ruts, no grass strip between ruts and
  no lines.
- **The Meadow Path.** Jessie: "keep the grass and flowers on the side as a different type of path". It is the same
  earth with long grass and wildflower patches thick along both sides, like the path trodden through long grass in the
  first photo. Plants close to the tread are trampled, but those just beyond it grow on [S: Dale & Weaver; CSIRO].
- **The colour, from 23 December.** The earth is now dark, packed volcanic soil with ash and pressed basalt chips, to sit
  with the black sand and the island's rock [G]. The shape of the path, the gravel at its edges and the bare tread stay as
  Jessie asked. It is drawn by `g9path` in `038`. Tufts, flowers and shrubs no longer grow on worn ground (012, 055zzzzz5).
- **Puddles.** After rain, compacted low spots hold water, because compaction cuts infiltration [G, from the USDA
  compaction finding].
- **Crossings.** Where two paths meet, the ground is worn by both, so a crossing is one worn patch with no seam [G]. This
  is why the wear map takes the most worn value of every path at each point.

## Just the path (Jessie, 16 December, later)
- **What Jessie asked.** Shown the Meadow Path at eye level: "Literally something like this is all I want". Then:
  "without the green stuff on the outside just the path that look like that", and "a littler wider tho". Asked again,
  the Meadow Path keeps its grass and flowers as its own type. Ordinary footpaths and lanes are only the earth.
- **Width.** The earth now reaches 1.45 times a footpath's half-width (about 1.45 m across for a 1 m footpath) and 1.2
  times a lane's (about 2.4 m for a 2 m lane). That sits a little over the 89 cm average tread measured in the Rocky
  Mountains, as a path that farm folk and animals share would be [G, from the Earth Surface Dynamics width figures and
  Dale & Weaver's finding that wetter, busier paths widen].
- **No green strips beside it.** The grass edge tufts (031) and the meadow tufts (055zc) no longer grow within the earth
  and 1.3 m beyond it on an ordinary path. Trampling thins plants along the edges as well as on the tread [S: CSIRO;
  Dale & Weaver], so the turf meets the earth directly.
- **Why the earth showed so faintly before.** The ground-detail shader (038) renames the base `ground()` to `ground0()`
  and lays its own grass over the result at 82 %, so the worn earth painted inside `ground0()` came through at only
  18 %. The earth is now applied last, after the 038 grass. Checked against Jessie's screenshot: 160, 153, 123 on
  screen against 160, 153, 123 in the screenshot.
- **The dark strips along every path were light, not colour.** A road is graded flat into the slope (009 `RF`), but
  three light terms still read the ground underneath:
  - the baked sun per vertex (`vSun`) saw the hidden voxel steps and the cut banks as lost sky, in 1 m steps across the
    bed (.62, .81, 1, 1, .81, .62 at one site);
  - the baked slope shade (`vShade`) darkened the small cut and fill banks;
  - the light patch's smooth-normal texture (031 `l116HeightTex`) was built from the ungraded terrain heights, so it
    shaded the old voxel steps as ripples across the flat bed.

  On graded ground the baked sun and slope shade now stay near full, and the normal texture is built from the graded
  surface and rebuilt when the road grade changes. Real cast shadows (trees, houses, hills) still come from the shadow
  map. The normal texture also stored height as h/48, from before the island grew to 80 m, so ground above 48 m lost
  its smooth normals. It now uses the world height.
- **The stripes that were left were old road dressing, not light.** The shots still showed crisp parallel stripes
  along lanes and a dark band beside footpaths. Traced with the shader's debug views and a dump of the lane's mesh:
  - the terrain mesh under the lane was evenly lit (baked sun .92, shade .95 to .96 on every vertex);
  - the stripes stayed with the 031 directional light switched off and with the sun at noon, and rebuilding the
    chunks did not change them.

  They came from 009 `roadExtras`, which still dressed every footpath and lane with:
  - two dark mud strips on each side (baked shade .44 and .62);
  - two wheel-rut strips down a lane;
  - a pale grit line down the middle of a footpath.

  The worn footpaths and lanes now skip that dressing. Bridges over wet ground, tunnels, retaining walls and the curbs
  of cobbled streets keep theirs.
- **The art standards it meets** (`docs/island/ART-STANDARDS.md`, the Reference Art Brief). It is not blocky, and it is
  painted earth in muted ochre and ash with loose field stone at the edges. There is nothing modern: no kerbs, ruts or
  painted lines.

## Two trails a stride apart are one (31 December)
Down to the square two trails ran side by side, half a metre to a metre of grass between them, where the road list has a lane and a footpath next to each other. From the ground it read as the green strip Jessie had ruled out on 16 December ("just the path").

- **What happens in the world.** People who walk side by side, pass one another or step round a puddle tread the ground between two lines as well. Trails that run together widen into one bare tread, and a strip of grass only stays where nobody has a reason to step [G, from the width and wetness findings above].
- **In the game** [G]. `joinNear` in `055zzv-worn-paths.js` goes over the wear map once, when it is made. Ground that is not worn, with worn ground on two opposite sides less than about a metre and a half apart, becomes worn as far as the weaker of the two. Two hundred and sixty-odd spots of the map changed on the story's island; it takes about 40 ms while the island is made and nothing in play. Where trails part, the wedge of grass between them stays.
- **Test:** `tests/one-trail.cjs` measures the longest strip left between two trails and looks at the way down to the square.

## Desire lines (TREAD16, `source/main/055zzy-desire-lines.js`)
Jessie, 16 December: "If villagers walk a path consistently, it will naturally appear on its own without player having
to set it." The Game Bible expects the same: by the heir's time "eighteen years of feet have worn them into the world …
as dirt paths".
- **Damage grows with the number of passes and depends on the plants.** In Cole's trampling experiments, 18 vegetation
  types in five mountain regions were walked 0 to 500 times and measured two weeks and one year later. Resistance
  depended mostly on the plants' stature, how erect they grow, and whether they were grasses, forbs or shrubs. Tufted
  and matted grasses were the most resistant, and erect forbs and ferns the least [S: Cole 1995, J. Appl. Ecol. 32].
  The standard protocol walks lanes 25, 75, 200 and 500 times [S: Cole & Bayfield 1993; later studies using it].
- **Bare soil comes last.** In the Leopold Institute's trampling of western Montana forest sites (up to 1,600 passes),
  trampling had to be very heavy before much bare mineral soil showed, unlike the plant loss and soil compaction that
  came first [S: Leopold Institute, University of Montana].
- **Impacts begin quickly** with the first use of an informal path [S: summary of trampling studies, "Desire path"].
- **Recovery** is a separate trait from resistance: in Cole's study a species' resistance and its resilience over the
  recovery year were negatively correlated [S: Cole 1995].
- **In game** [G, inside those findings]:
  - every 1 m cell counts footfalls: 2 for a person's pass, 1 for a goat or other herd beast's;
  - the grass thins at 25 person passes, is trampled brown at 75, and is bare earth at 200, using the protocol's own
    steps;
  - a bare line is drawn with the same earth as a laid path, narrower and with uneven edges;
  - each game day the count falls by 7 % to 27 %, faster where the living web's field is green and wet (WEB16) and slower
    on dry ground in the dry season, so an abandoned line greens over in about a season of the 32-day year;
  - the route search finds worn ground cheaper to walk (bare 0.68 of grass, against 0.5 to 0.65 for a laid path), so
    people drift onto a line and keep it worn.
- **Gaps.**
  - No source gives pass counts for Canary grassland or for the island's 1400s plant communities. The thresholds are
    borrowed from mountain grassland and forest experiments.
  - The recovery rates are not sourced as numbers. The one-year figures from Cole 1995 Part II could not be read in
    this session, and the rates are set so that a line fades within a season.
  - The 1,600-pass and 18-type figures come from search summaries of the papers; the full texts could not be opened.

## Soil colour on Tenerife
- **Red soils.** Northern Tenerife has a sequence from ferrallitic soils in the wettest zone to fersiallitic soils, which
  are red, moderately desaturated and slightly leached [S: Fernández Caldas et al. 1979, core.ac.uk].
- **Brown soils.** Ash falls rejuvenate older soils into surface andosols or brown andic soils, some under 9,000 years
  old, lying over older red tropical paleosols [S: Quantin et al., IRD].
- **Andosols** are the main volcanic soils of Tenerife, La Gomera and El Hierro [S: Fernández Caldas & Tejedor Salguero,
  ULPGC].
- **In game.** The worn earth is a sandy brown with darker gravel at its edges, after Jessie's photo. It is paler and
  dustier when dry and darker when wet [G].
- **Gap.** No source gives the colour of the earth on a 1400s path in a particular district. The shade is chosen within
  the red to brown range the sources describe.

## Sources
- USDA Forest Service, trail construction and maintenance, compaction effects:
  https://www.fs.usda.gov/eng/pubs/html/04231201/page11.htm
- Earth Surface Dynamics 7, 115 (2016), trail degradation in Rocky Mountain National Park:
  https://se.copernicus.org/articles/7/115/2016/
- Dale & Weaver (1974), *Trampling effects on vegetation of the trail corridors of north Rocky Mountain forests*:
  https://scholarworks.montana.edu/handle/1/16434
- CSIRO, *Australian Journal of Botany*, informal trails in woodland: https://publish.csiro.au/BT/BT15239
- Cole (1995), *Experimental trampling of vegetation*, J. Appl. Ecol. 32: 203–224 (USDA Forest Service record):
  https://research.fs.usda.gov/treesearch/23582
- Cole & Bayfield (1993), standard trampling protocol, cited in Pescott & Stewart, PeerJ 2:e360 (2014):
  https://peerj.com/articles/360
- Leopold Institute, trampling of western Montana forest sites: https://www.umt.edu/media/leopold/pubs/144.pdf
- Desire path summary: https://en.wikipedia.org/wiki/Desire_path
- Fernández Caldas et al. (1979), ancient soils of northern Tenerife: https://core.ac.uk/download/36031889.pdf
- Quantin et al., dating of Tenerife soils (IRD):
  https://horizon.documentation.ird.fr/exl-doc/pleins_textes/divers15-11/16340.pdf
- Fernández Caldas & Tejedor Salguero, andosols of the Canaries (ULPGC):
  https://mdc.ulpgc.es/files/original/286fc51768ea9e0c4d72379e0f0892600e287796.pdf
