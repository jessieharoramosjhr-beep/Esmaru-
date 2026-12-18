# Cave plan: lava tubes, the cave river and the Pale's homes

**Maintenance — [World Research Brief](briefs/current/WORLD-RESEARCH-BRIEF.md), [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md), [Art Brief](briefs/current/ART-BRIEF.md).** Update cave geometry, access, atmosphere, research, actual implementation and tests separately. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

Asked for by Jessie, 16 Dec 2026. Research and sources are in `docs/CAVES.md`; this is the build plan, for Jessie to
approve before any code.

## What Jessie asked for
- An underground network beneath the island, where the Pale One ancestors live.
- The smart Pale build **normal houses from their past lives**, in the caves: a Keilan builds a Keilan home, a
  Castilian a Castilian house.
- The ancestors are mostly Pale by now. They keep what they knew as people, and they lived in caves then.
- Pale are dumb only from lack of food. They keep their memories but go dumb until they eat. This part is already
  built (PALE16, pushed 16 Dec).
- **An underground river runs beneath the island's river.**
- The caves look like Jessie's 12 lava-tube photos.

## The shape of it, in one picture
- **Level I, the entrance tubes.** Shallow lava tubes. Their mouths open in the barranco walls and at one or two
  skylights (*jameos*) on the massif slope. Feral Pale use them to reach the surface.
- **Level II, the chambers.** Two to four wide, dry chambers under the massif. This is where the smart Pale's homes
  stand.
- **Level III, the deep tube and the cave river.** The lowest tube follows the island's river from beneath and carries
  the cave river. The river comes out as the spring at the river-head cave, so the deep river is why the surface river
  runs.
- **[S] model:** Cueva del Viento on Tenerife has three stacked levels joined by accident, not by a planned stair. The
  levels here join the same way, through a collapsed floor, a steep rubble slope or a narrow side passage.

## Limits that shape the plan (from the code)
- New worlds are 320 × 80 × 320 with the sea at y=17. Only under the massif (summit 45 to 51 m) is there room for
  three levels. Elsewhere there are about 15 blocks of ground, so only Level I and the river tube reach there.
- Terrain is rebuilt from the seed, and the player's edits are replayed over it. **Caves go only into worlds made after
  this update** (terrain version 6). Old worlds keep their ground exactly as it is.
- A Keilan round house (`islMesh81`) is about 10 blocks across, so a chamber needs a floor of about 14 × 14 and about
  8 blocks of headroom.
- Underground darkness already works. Sunlight comes from the ground's height map, and torches spread their own
  light, so the tubes are dark and a torch lights them. No new lighting system is needed.
- Water does not flow in this engine; the river is placed water with a current. The cave river works the same way.
- The pathfinder already works in 3D, but where NPCs stand and walk to is chosen with `groundY` (the top of the
  ground). That needs a cave-aware version.

## Steps
Each step is its own commit, pushed to the side branch when it passes its test.

### 1. Carve the tubes (new module, CAVES16)
- **Layout from the seed.**
  - Chamber sites go under the massif's thickest rock.
  - Level I tubes run from the chambers out to mouths in the barranco walls.
  - The Level III tube follows `riverPts` from beneath, a few blocks down, and ends at the river-head pool.
- **Tube shape, after the photos.**
  - Round or flattened arches, 3 to 6 blocks wide and 2 to 4 tall.
  - One-block benches (ledges) along the walls.
  - A floor channel, piles of breakdown blocks, and the odd skylight where the roof is thin.
- **Keep-outs.**
  - At least 3 blocks of rock under the surface river bed and under any foundation.
  - Nothing within the village or the town sites.
  - The time caves and the river-head cave's own cells are left alone. They can meet a tube only through one side
    passage, so their visions and story still work.
  - No tube breaks out on the sea floor.
- **Cost:** carved once when the world is made, in the same pass as the time caves. There is nothing to save, because
  the tubes come from the seed.
- `window.__caves16()` reports the layout and why any piece was skipped, the same pattern as `__rh113`.
- **Terrain 7 (16 Dec, found by playing on the pad):**
  - The problem: on version 6, the first mouth of the test island opened where a barranco wall still fell 3 blocks per
    block. So the mouth hung 8 m up a cliff, Álvaro could not walk in, and the stepped wall read as huge flat triangles
    up close.
  - New games now:
    - prefer mouths whose first five blocks outside step down at most one block per block;
    - lay a breakdown apron under any steep mouth: rock heaped from the mouth's own roof fall, six blocks out and
      three wide.
  - Further down the same tube, a breakdown block on the walking line and rock left at head height where the floor
    stepped down shut the way. In version 7:
    - breakdown lies against the walls;
    - a section never floors over space another section already opened;
    - a last pass keeps 2 blocks of headroom, a block and a half wide, along every dry tube's walking line.
  - Version 6 worlds keep their caves as carved.
  - Talus at tube entrances is a game inference from the tube's own breakdown [G]. The apron's size is a game choice.

### 2. The look and sound
- **Walls.** A cave surface pass in the style of the sea caves (054k), baked once per chunk. It gives the glazed,
  lumpy rock its colours: dark grey, rust, ochre, a purple-blue sheen, and pale mineral crusts, from noise.
- **Lava stalactites.** Instanced drips on the ceilings, one draw call per chunk, culled when off screen.
- **Ropy floors.** Pahoehoe folds in the floor as a texture and normal pattern, not blocks.
- **Skylights.** A shaft of daylight and dust motes, using the existing light and particle pools.
- **Sound.**
  - Water drips.
  - A low hum of the river that grows nearer Level III.
  - An echo on footsteps: a cheap delay plus a low-pass filter, no reverb engine.
  - Pale voices carrying from the chambers.
- **Phones:** no new shadows or post-processing. Decorations are skipped beyond 40 m and when the player is above
  ground.

### 3. The cave river
- Placed water in the Level III channel, with a current that pushes the player along it, like the surface river.
- **It comes out at the river-head cave.** The pool there gains an underwater opening, so a swimmer can go up the cave
  river from the spring.
- **Gameplay.**
  - Fresh water underground.
  - The current can carry a weak swimmer away.
  - A sump (the roof meets the water) has to be swum through holding breath, using the existing drowning rules.
  - Wet in a cold cave means MORTAL16 cold loss.
- **Gap:** no source was found for the air temperature inside Canary lava tubes. Until one is found, cave air is a
  steady, cool value [G].

### 4. The Pale's homes
- **Who builds.** Only speaking and whole Pale, and only while fed. A starving Pale goes feral and stops building.
- **What they build.** The home they lived in, judged from the record of who they were (their old home and whether
  they were Keilan, from their identity and DNA; the exact field is still to confirm in the code):
  - a **Keilan** Pale builds the Keilan round stone house (`islMesh81`), set against the chamber wall, the way real
    cave dwellers built into the rock [S: Gran Canaria cave dwellings];
  - a **Castilian** Pale builds the family house of their old village (`makeFamilyHouse`) in the rock. History has no
    parallel for this; it is the game's horror [G].
- **Built over nights.** A home goes up night by night: footings, then walls, then roof, then hearth. Progress is
  faster with more whole Pale in the chamber and only on nights they are fed. Each stage is visible.
- **What's inside.** A hearth whose fire lights the chamber (the glow is visible far down the tube), a bed of skins,
  and **things from the old life**:
  - Things go missing from the living relative's house in the village, using the existing kin homes (`CAMP70.kin`),
    and turn up here: a shawl, a cup, a child's toy.
  - The family notices the loss, and the record (`event71`) logs it, so finding the item underground connects back.
- **Abandoned homes.** If the chamber's Pale starve or are killed, the hearth goes cold and dust settles.
- **Save:** an optional `caves16 {homes, found}` field. Old saves load without it.

### 5. Pale life underground
- **Where they go.**
  - Feral Pale haunt Level I and come up at night through the mouths. The existing cave spawns start in the tubes
    instead of any dark, roofed spot.
  - Speaking and whole Pale sleep in their homes by day and go out at night to hunt or to visit kin. The kin visits
    that already walk to a relative's door now start from a cave mouth.
- **Food drives it** (PALE16's rule). Food runs short underground, so the hungry come up. A chamber with no food dims:
  its Pale slip, the building stops, and they come up feral. Feeding a chamber's Pale keeps them themselves.
- **Navigation.** A cave-aware way to find the floor (`floorAt(x, y, z)`) is used for cave targets. The 3D pathfinder
  does the rest.
- **Cost.** Pale underground and far from the player run on the slow fixed step. Their drawing and collisions are
  skipped when out of range, as for everyone else.

### 6. What the player does there
- **Needs:** a torch or lantern. The dark is real, and Pale see better in it.
- **Risks:**
  - falling through a skylight or down a rubble slope (fall damage);
  - getting lost (the map only shows tubes the player has walked);
  - the cave river's current;
  - a chamber full of Pale.
- **Finding a home.**
  - Walking into a Castilian house in the dark, with a hearth lit, shows Álvaro whose house it was.
  - The record and the witnesses (`remember68`, `event71`) remember who entered and what they took.
  - Taking a stolen item back to the family moves their approval.
- **Choices, and what follows.**
  - Leave food: trust grows (the existing bond system).
  - Take things: the Pale notice.
  - Burn a home: the Pale who lived there turn hostile and remember.
  - Bring others down: the crew and villagers react, and some refuse.
  - Failure moves the story on (lost, hurt, driven out) instead of forcing a reload.
- **Dialogue.**
  - Álvaro: entering, the first chamber, the first house he recognises, the river.
  - Crew and villagers: reactions and refusals.
  - **Keilan:** warnings about the caves of the ancestors in their own language, through KEILAN72. This needs the
    words from Jessie, or approval of phrases built from the existing vocabulary.

### 7. Tests (virtual Xbox controller; screenshots in `qa/`, checked by eye)
- `tests/caves-carve.cjs`:
  - the same seed gives the same tubes;
  - terrain version 6 only, and an old save loads with its ground unchanged;
  - the keep-outs hold (river bed roof, foundations, time caves);
  - all three levels are reachable from a mouth.
- `tests/caves-walk.cjs`, on the pad:
  - walk in from a barranco mouth with a torch, down to Level II and on to the cave river, and up the spring;
  - screenshots of dark versus torchlight, a skylight, a chamber and the river;
  - no page errors, and frame time within the smooth-frame budget.
- `tests/pale-homes.cjs`:
  - a fed whole Keilan Pale and a fed whole Castilian Pale each build their home over nights;
  - starving them stops the building and leaves the home cold;
  - an item missing from the kin home turns up in the cave home;
  - the find is logged.
- Regressions, one at a time:
  - story, eagle-eye, smooth-frame, dragon-tree;
  - time caves, river-head cave, sea caves, pale-bodies, pale-performance.

## Order of work
1. Carving and `caves-carve.cjs`.
2. Look and sound, then `caves-walk.cjs`.
3. The cave river.
4. Pale homes and `pale-homes.cjs`.
5. Pale life underground.
6. Player choices and dialogue.
7. Regressions.

Each step is pushed to the side branch as it passes. The clothes-fitting work (CLOTHFIT16) waits until the caves are
done, unless Jessie says otherwise.

## Jessie's answers (16 Dec) and what the Game Bible already says
- **Answers.** New worlds only. Keilan lines are written from the language brief. Burning a Pale home is allowed, and
  the Pale's lasting hatred is the cost. The Castilian Pale house is my call: a poorer version of the village family
  house, built from what they carried down. That is easier to build and truer to Pale who scavenge.
- **Added by Jessie.**
  - A tunnel map that unlocks as you walk. It is its own underground layer of the map: only the tubes you have walked
    are drawn, by level, with the mouths you have found.
  - Becoming Pale. It is in the game (Game Bible, 119.5): when you die infected you choose to wake as a Pale One or
    pass the story on (`beginPalePlayer71`). In campaign mode turning goes there; outside it, turning still ends at a
    checkpoint. I will check which happens in the current One Story start and make waking Pale reachable there.
- **The Hollows (Game Bible, 119.5) stay as they are, and the caves join them.**
  - The **Quiet Hearth** (*Keila Silvu*) is where the speaking Pale copy village life and get it wrong.
  - The **Rookery** (*Humensa*, "in the dark") is where the feral ones sleep.
  - The engine burns any Pale who is outside in daylight. **So the caves are where the Pale go by day**: feral Pale
    sleep in Level I near the mouths (the Rookery's way down), and speaking Pale walk from the Quiet Hearth to the
    nearest mouth at dawn.
  - **The halls of the ancestors.** In the Level II chambers, the whole Pale, who remember properly, build their past
    homes right, where the Quiet Hearth gets them wrong. Ruuvatan (Íñigo de Varela, a Palos sailor who has eaten ten
    or more) is the first to build a Castilian house underground.
  - The hollows already move deeper when the colony grows toward them; with caves, the last move is underground.
- **A Pale player** shelters in the caves by day, can enter the halls without being attacked once the Quiet Hearth has
  welcomed them, and can build a past-life home there like any whole Pale.
- **The Keilan names** follow the brief's sound rules (m n t k s h v l r th; open syllables or a final n, l or s): the
  caves are the ancestors' place, and the lines use *nunuli* (grandparents), *nuvetanli* (the Pale, "those who came
  home") and the evidence endings.

## The art brief's standards, applied to the caves
From `docs/briefs/Esmaru-v1.10-Reference-Art-Brief.docx` (read 16 Dec). The first carve pass breaks the never list: the
chamber screenshot (`qa/caves/1-chamber-dark.png`) is a blocky stone box. Step 2 exists to fix that, and nothing ships
looking like that.
- **"Not blocky, voxel, Minecraft."**
  - The blocks stay underneath for physics.
  - What you see is a rock shell: a smooth surface fitted over the inside of the carved volume, pushed in and out by
    noise into bulges, ropy folds, the benches and the hanging lava drips. It is baked once into static buffers, one per
    chunk, culled by distance and by chunk.
  - The time caves already cover their blocks this way (`tcDress112`, 054i). The shell sits a little inside the air, so
    the block faces behind it are hidden.
- **"Painted realism, muted earth colours, real weight and wear."**
  - The palette comes from the brief's island colours and Jessie's tube photos: basalt black and grey walls, rust and
    red-ochre bands where the lava oxidised, a yellow-ochre floor, a glazed sheen on the roof, and white and orange
    lichen only near mouths and skylights where light reaches.
  - The colour is baked into vertex colours. No textures, so it costs nothing per frame.
- **"Night: hearth orange inside, moonlit blue outside, almost no other light"** and "warm hearth light against cold
  blue dark".
  - Deep in the tubes it is black.
  - The only light is a torch, a Pale home's hearth, or a cold blue-grey shaft under a skylight. There is no ambient
    fill to make it readable.
  - The fog goes dark blue-black, not grey.
- **"Quiet dread, not jump scares."**
  - A figure at the edge of the torchlight; drips; one's own echo; crying that stops.
  - A Pale home is lit and lived in, and that is the horror ("frightening because they are almost familiar").
- **Pale homes and the Pale in the halls:**
  - always of mixed origin, islanders and settlers both;
  - some copy a work motion with empty hands (washing a bowl, tying a knot);
  - a Keilan home is a sunken round house of field stone and earth with no glass, timber framing or thatch;
  - a Castilian home is square stone, wool and iron.
- **The Pale stay as the brief describes them:** chalk skin, ochre and soot bands and handprints, dirt up the shins, rags
  of what they wore. Their weight follows their minds (PALE16).
- **The brief also lists burial caves and cave houses among the island's places.** The halls may hold Keilan dead laid in
  their skins on the benches, written with care, not as spectacle (CLAUDE.md §4).
- **Every look step is checked against these lines** in the `qa/caves/` contact sheets before it is committed.

## Decisions for Jessie (answered above)
1. **Old worlds:** caves only in new worlds (recommended, because carving into an old world can cut through what
   players built), or try to add them to old worlds where nothing has been built?
2. **Keilan cave warnings:** send the lines in the Keilan language, or should I build them from the existing
   vocabulary for you to check?
3. **Burning a Pale home:** allowed, with the Pale's lasting hatred as the cost? (The plan assumes yes.)
4. **Castilian Pale houses:** the same family house as in the village, or a poorer version built from what they could
   carry down?
