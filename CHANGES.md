# 1.14.11 — Fixes on top of 1.14.10

- Falling toward deep water no longer counts as swimming until the feet are in it. The splash slowdown was applied every frame on the way down, so with real gravity a swimmer hung in the air beside a stone quay and never hauled out.
- Skipping to the heir's eighteenth year no longer fails when the city has no ship arrivals running (`hr3Ships` error in The Heir's Time).
- Taken-clothing support (1.14.8) only swaps in a copy of a person's look when their clothing really differs (the player, or someone stripped). Everyone else keeps their own identity, so the Pale capture and the river-bath preview in the character lab recognise them again.
- Home Screen app (iPhone): a file that downloaded fine is no longer thrown away when the offline cache is full. The service worker waited for its cache copy and, when the copy failed, returned an error instead of the file, which left the loading screen plain brown once the 1.14.8 character models filled the cache.
- The published game keeps its real version number: the Pages deploy re-stamps with the version in `game/sw.js` instead of a fixed 1.14.8.
- Mantecas wears his own supplied model (the Meshy "fluffy cream cat"), rigged to the same 37-joint cat skeleton as Cheto, so the captured cat poses, his gait and his plume move it. `tools/mantecas/prepare_model.py` puts the supplied model on the floor and centres it; `tools/cheto/export_model.py --pet mantecas` fits the rig from landmarks measured on his mesh and writes `game/characters/mantecas/`. Until it loads he keeps the one-piece body.
- Álvaro wears the supplied medieval outfit (Meshy: red doublet, open coat, hose, boots, belt with pouch and dagger, flat cap) on his own skeleton, as his everyday clothes in new games and in saves where he wore the starting tunic. `tools/alvaro/export_outfit.py` fits the static model to his body (landmark map, sleeves moved onto his arms, layers kept off the skin), weights it from the nearest body surface and bakes it to the game's rest pose. The coat skirt, doublet skirt, pouch and dagger swing with the same per-person clothing spring and breeze as every native garment, and the coat skirt follows the thigh on its side. Skin under the outfit sits just inside it, shaded as the cloth's under-layer.
- The cap is optional. At any water's edge (river, pool, sea), **Look at your reflection** shows him in the water. There he changes clothes (the medieval outfit, the bathing wrap, or anything else in his wardrobe: tailor's outfits, clothing taken from people), takes the cap off or puts it on (X), and turns the view around him to see every side (right stick / drag / A-D, LB/RB or wheel to zoom). The hair under the cap is hidden while it's worn. A guide says so the first time he reaches water. Saved as `alvaroWear1`. `tests/alvaro-outfit.cjs` plays it on the virtual Xbox controller.
- Controller: the A Life on the Island character sheet can be used on a pad. It is its own overlay, outside the title screen, so the D-pad kept moving through the title menu behind it and Begin could not be reached.
- Tests play through a virtual Xbox controller (`tests/xbox-pad.cjs`, read by the game through the standard Gamepad API): menus, panels and story answers are chosen with the D-pad and the face buttons the scene shows, not with clicks. Stone-check runs on First Light (the Empty Sandbox island has no stone works); time-caves expects the hidden caves of the current design (at most four) and lets the 2026 vision run until the black car, as designed, instead of expecting it to end in six seconds.
- Tests: the Xbox canoe test aims at the hull from the swimmer's eye height; the audio and sisters-story tests set the new-game world size so starting a game does not resize-and-reload under them; the audio test retries a footstep dropped in the first moment after a new game starts.

# 1.14.3 — Don Álvaro's supplied model and replacement hairpiece

- Use the author's full 2K body model and the replacement hairpiece from Don_Alvaro_Hair_Codex.zip for the founder. Preserve the supplied face, body proportions, UVs, texture maps and four skin weights; normalize height to 1.72 m and fit the hair to his scalp.
- Adapt the imported rig to existing game poses and provide a separate first-person arm mesh. Dirt, blood and bathing wetness reach the new material. NPC and heir appearances are preserved.
- Keep the original GLBs and reproducible exporters. Head/body study routes are `?charlab&alvaro` and `?charlab&alvaro=body`.
- The supplied body has no facial blendshapes: detailed face mocap requires a new facial rig for this mesh. Clothes/disguise work remain deferred. See `docs/ALVARO-APPEARANCE.md` for source details and controller validation.

# 1.14.1 — House services, reliable saves and free building rotation

- European house skins hide the complete construction geometry, including upper roofs on taller houses, so leftover voxel blocks no longer float above them.
- Build a house, then assign its indoor service through the Build Book or house panel: libraries, schools, the Stews and other existing services keep their staff, visitors, interiors, costs and effects. Occupied homes require a relocation choice. Outdoor facilities retain their existing placement.
- Both manual Save game buttons keep a durable world snapshot and its picture. Returning to a save restores live health, facing and actor poses as well as the existing world data. Storage failures keep the game open; Save and go to title waits for storage. The redundant corner menu button is hidden.
- Hold Xbox RB to rotate a building smoothly, release to retain its angle, and use Y to place it. Rotation survives blueprint and lot saves, and house meshes and construction cells share the chosen angle.
- Healthy canoes stay dry. Damage below 35% hull causes flooding and eventual sinking; patch and bail afloat, or use the Build Book to replace a sunk canoe. Fallen trunks support walking and offer timber-cutting and resting actions.

# 1.14.0 — Pale feeding, river bathing and natural body movement

- Feeding now plays the filmed crouch, reach, braced pull and tool studies through the existing consumption, trust and memory systems. A whole-body gift grants +75 trust on completion. Nearby autonomous meals and interrupted rescues are visible.
- The existing cut-flesh action produces bagged portions; cooking at a lit fire and raw/cooked gifts preserve their source, so repeated portions cannot duplicate a person's memories. Damage and movement cancel the appropriate actions.
- Blood/remains persist on the player and clothing until washing. Witnesses remember the suspicion and flee home; odor reuses Jessie's captured disgust. Work/travel dirt and blood reach clothing and first-person sleeves, and a full wash clears their stains.
- River bathing uses the supplied scrub reference, a back-only camera and Xbox RT/left-stick/tap-or-hold B controls. Full body coverage cleans the player; the four-day hygiene interval and fictional daily-bathing social responses connect to existing systems.
- Shoulder/elbow skin weights are preserved, forearm/wrist blends meet continuously, and bathing hands use body-relative contact with captured elbow guidance. Saved body proportions remain intact; wet highlights and smooth motion transitions improve the close-up. See `docs/PALE-FEEDING.md` and `docs/RIVER-BATHING.md` for capture limits, research and verification.

# 1.13.7 — A closer face performance (build `esmaru-1.13.7-202612121443`)

- **Lips, cheeks, eyes and brows from the new close-up.** IMG_2523 is tracked at 30 fps, including the side look, recognition, growing smile and its fade. Sixteen extra shapes separate the two sides of the mouth, cheeks and lips; each eye has its own gaze and blink. Resting gaze is calibrated so model bias does not become a downward stare.
- **Expressions are easier to see.** Lighter colour around the mouth and softer socket paint reveal the lips and eyes. Beardless masculine faces no longer receive a default beard tint.
- **A subtle performance adjustment.** One smile corner can arrive slightly late and the smile can linger. The studio has four face takes and a Reference timing checkbox. Smaller devices keep a 40-shape fallback. See `docs/PALE-FACES.md` for capture limits, rebuild steps and a proposed explanation rooted in remembered gestures.

# 1.13.6 — The Pale, performed by Jessie (build `esmaru-1.13.6-202612121417`)

- **Your performance is in the Pale Ones.** The watchful stance, sideways head tilts, stalking shoulders, growing grin, left and right rakes, and an occasional bow and surge come from Jessie's IMG_2510, IMG_2511 and IMG_2512. The face follows measured brows, eyelids, mouth and lip asymmetry; the hands follow their own individual finger tracks. Short transitions blend rather than snapping between takes.
- **The feet still follow the island.** Moving Pale Ones keep the live gait and terrain planting. Old sliding and backwards-knee quirks no longer override their walking legs. The AI still controls movement and damage timing. Carrying, hit reactions and death keep their existing poses; unfilmed attacks keep their body choreography.
- **A performance studio:** open `pale-lab.html` beside the game to choose a take, scrub it, and inspect the face, hands or full body. The wave and a distinct measured backward walk now appear in hostile encounters: approach, hesitate, wave or back away while facing you, then advance; some come straight in to attack. Timing and small head asymmetries are heightened from the natural reference.
- The capture is computed offline. The game ships only 619 baked frames and runs no camera or tracking model. Cropped or blurred features are estimates; missing hand/face observations fade toward neutral. Sources, coverage, limitations and rebuild steps are in `docs/PALE-PERFORMANCE.md`.

# 1.13.5 — Onto the boardwalk from the water; up the ruins (build `esmaru-1.13.5-202612120510`)

- **A boardwalk can be climbed from the water, and walked.** A road over the water is drawn as planks on piles, but a swimmer was treated as being under a bridge: the deck only accepts feet already within about 0.65 m of it, and the climb looked only chest-high through the empty space under the planks. On the test island the swimmer went straight under a deck 1.8 m above the water. Swimming or wading up to a boardwalk now hauls you onto the planks, and you walk along them. The same haul reaches a block pier, jetty or landing whose top sits above the chest. A bridge more than 2.55 m above the water still lets you swim underneath, and diving still passes under a low crossing. The stone quay was already climbable from the water and still is.
- **Ruins can be climbed by walking into them.** Generated ruins, dry-stone walls and terraces stopped a walk once the face was over about 1.1 m, because the automatic climb gave up there and only looked that high. Walking into the stone now steps, mantles or climbs it, up to a wall about 3 m, and you can go on along the top. A jump still climbs other walls as before.
- Saves are unchanged. Nothing extra is kept in memory beyond one set of the stone cells already on the island. Seawater, plant stings and the coastal hazards from 1.13.4 are unchanged.
- Checked on a First Light island (seed 777, 256 m), in an iPhone 14 landscape viewport with a controller: a swim onto the plank Ferry Road, a walk along it, a walk up a dry-stone wall, and the stone quay from the water. The on-screen stick stays hidden; the phone is played with a controller held sideways. Coastal hazards still pass `node tests/coast-hazards.cjs`. All five modes start.

# 1.13.4 — Seawater, plant stings, and the coast

- **Seawater is not drinking water.** A river, a well, and a rain collector still restore thirst as before. The sea, and a river mouth the tide has reached, gives almost no relief. For the next three quarters of a minute thirst falls faster, the thirst bar turns a salty blue-grey, and a salt-crystal icon counts down. Another gulp while that lasts costs a little health, and each gulp after that costs more. The view sways gently and stamina comes back more slowly. The line is: “Salt water. It only makes you thirstier.”
- **The plants already on the island can hurt.** No new species.
  - Cardón still scratches (−1). Its latex now burns for about twenty seconds, a point of health every few seconds, from walking into it or from cutting into it.
  - Spiny rush on wet ground or the shore pricks and slows you for a moment.
  - A young Canary palm, the short-trunked ones, pricks if you push into the crown or take dates from it. A tall palm does not.
  - Red tajinaste itches and takes a little stamina.
  - Sweet tabaiba sometimes snaps a branch while you gather. The sap stings. It does not cost health.
  - Darnel does nothing if you only walk through it. Eaten, or milled into bread, it makes you dizzy and spends a little stamina.
- **Six hazards of this coast.** A heavier wave set, about every fifth or sixth wave, can knock you off an exposed basalt ledge or the end of a pier. Rip bands off the beach pull a swimmer out and spend stamina fast if you fight them straight on; swimming across the band lets you out. Long-spined urchins in rocky shallows puncture a bare foot and leave a limp. Climbing out onto wet basalt, cobbles, or barnacles scrapes you, and several scrapes in a row leave a sore that seeps. After a windy spell, a few Portuguese man o’ war drift on the windward shore; a touch burns health and stamina for a short time. In a sea cave, a bore running up the gully knocks you back, and a high tide can close a low exit until the water drops. The cave already draws the bore; the new marker is the warning and the tide level.
- **The HUD** is a short row of icons beside the stat bars (under them on a tall phone, in one row on a short landscape screen), at most six at once, with a timer on each. While one of these effects is on, the health, food, thirst and stamina bars come back even in the clean HUD, so the thirst bar can turn salty blue-grey and the health bar can flash. Damage flashes the edge of the health bar. A sore leaves a mark on that bar. Reduced motion skips the dizzy sway. Inland, the coast drawings are not submitted. Near the sea they are a handful of quads in one draw, fewer on a phone.
- **Old saves** have no `coast113` field and load with none of these effects. The save version is unchanged.
- Checked with `node tests/coast-hazards.cjs`, `node tests/smoke.cjs`, and `node check-assemblies.cjs`.

# 1.13.3 — A time cave at the head of the river; the 2026 city on the big island

- **The river rises from a time cave.** On new games the river no longer starts in an open meadow. Its head is now a half-ring of basalt cliff about 10 m high, as the barrancos of Tenerife and La Gomera end. A pool lies at the foot of the cliff, with a flat rock ledge to walk in on, and a fifth time cave opens in the headwall level with the pool. Beside the cave a waterfall runs the wrong way: it lifts off the pool, climbs the rock, goes over the lip and turns to mist, and the drops around its foot fall upward. It is a short walk from the village. Story hook: the six Castilians left behind (about 1445, not 1402 as first written: docs/THE-CALLING.md) followed the river to its end and went in, and one came back.
- **Sea-cave lighting.** The rock face above every cave mouth was lit as if it were inside the cave and read as a black slab. It is now lit as open air. The sun test for the cave rock also starts in the open, and the rock is measured again after the game clears headroom in the mouth at the start.
- **The 2026 vision fits the big island.**
  - **Streets:** they keep to a grade a car can climb and to the lie of the land. A stretch steeper than 16 %, or more than 2.2 m above or below the ground, is not laid. A stretch that meets no cross street and is too short to be a road is removed. Streets no longer run up the hills in broken pieces that end in the grass or stand on tall walls.
  - **Hillside houses:** they are Puerto Rico concrete houses. Each is painted a pastel colour and has a flat roof with a parapet and the black water tank. Where the hill falls away it stands on a concrete deck on columns. It has aluminium jalousie windows, iron bars on the lower windows and a door behind an iron gate. Some have steel bars standing on the roof for the next floor. They no longer stand in one another, on cliffs or by water, and you cannot walk through them.
  - **Miradors over water:** at the river cave, and at any sea cave where the mirador would stand in the sea, it is a concrete viewing deck at cave-floor height on columns, with a railing and a gap by the mouth to step down. At the river cave the deck keeps clear of the fall and opens onto the rock ledge. Before, the railing and the tourists stood in the water.
  - **No 1400s deadfall in 2026:** fallen trunks and dead snags from the island's trees are not drawn in the 2026 vision. They were drawn where the tree stood in the 1400s, so over the city's ground they hung in the air as huge logs.
- **No sea fog in the visions.** The vision read its sky with the island's sea-fog weather off, but drew its ground and everything else with the fog's bank, mist and shadow still set for today's sun. The fog is now off for everything drawn in a vision.
- **No underwater light over 2026.** A sea cave is walked into through the shallows and the river cave from its pool. When a vision opened with you standing in the water, the underwater effects (moving caustic light, tint) were drawn over the vision, and the hills of 2026 had the sea's caustics playing over them. A vision is now drawn as if you were on dry land.
- A person's face photo was bound on the same texture unit as one of the island ground's maps, so ground drawn after a person could read the face as its map. Face photos now have their own unit.
- Checked on a new sandbox world (seed 777, 320 m island): the 2026 vision at all five caves from eye level and from above, with no errors (31 hillside houses, all on dry ground; 1,138 m of street left unbuilt where the ground does not allow it). Walked into the river cave with a controller from 16 m out, through the pool, and the vision opened. All five modes start.
- Known: from some side angles a thin sliver of sky still shows beside the river cave's rock hood. It comes from the same sea-cave rock mesh as the flat facets at the other cave mouths, which are still to be fixed.

# 1.13.2 — The village by the river

- **The village no longer floats over the river.** On the bigger island the village stands about 11 m above the river, and the bank below it had become a rock wall 9-12 m high with the village on top. New games now have a real river valley: the land eases down to the floodplain over up to 34 m, and the ground between the village and the river is shaped into a walkable grassy slope. The village's own ground, the houses, lots, roads and the water are left as they are; trees on ground that moved are cleared, as at the village edge.
- New games use terrain version 5. Saved games keep the ground they were made with.
- Checked on a new sandbox world (seed 777) from the river bank where the wall was: the ground rises 18, 21, 22, 23, 25, 26, 28 m from the river to the village. All five modes start; walked with a controller.

# 1.13.1 — Real grass, Valle de la Ceniza, cats from life

- **The little grass triangles and flat flowers are gone.** They were the first grass in the game: every blade one flat triangle, every flower six flat triangles lying on the ground, all one colour. The small yellow squares on the grass are gone too (flowers painted into the ground as square cells), and so are the pale square specks (the lit blade tips were drawn on a square grid; they now follow the blades).
- **Grass tufts made of real blades** grow over open grass all over the island: thin, tapering, curving blades, each its own length, lean and shade, dark at the foot and lighter to the tip, some dry straw, and on some tufts seed stalks with their heads. They are the olive of the grass ground, so they sit in it rather than on it.
- **Wildflowers** grow in patches, not evenly: white daisies, yellow and violet heads held just above the grass on short bowed stems, with a rosette of leaves at the foot. They replace the tall pin-like flowers around the village.
- Tufts and flowers sway in the wind and part when you walk through them. The tufts and flowers where grass meets stone, sand and paths use the same new meshes, and the low creeping mats there are now cushions of small olive leaves instead of flat lime ovals. Drawn within about 46 m (32 m on Balanced, none on Performance); the village keeps its own denser scatter with a lighter tuft.
- **Ash Vale is Valle de la Ceniza** everywhere: the heading, the map, the places list, dialogue and the journal. Saves, settings and the worlds list made before this are converted when they load.
- **Cats from life** (from the cats branch): cats walk, eat, greet, sit, loaf and lounge the way the filmed reference cat does, blending from pose to pose, with a one-piece furred body over a real skeleton, slit pupils, blinking lids and a plume tail that curls. **Sitting:** your body sits on chairs, stools and hay bales in third person, timed from a filmed sit. **Stared at:** people react when you stare at them.
- Checked: all five modes start without errors; the meadow was looked at in First Light (seed 424242) from mid distance and close up; walked with a controller.

# 1.13.0 — The bigger island (build `esmaru-1.13.0-202612111433`)

- **New games are made on a bigger, taller island.** The world is 320 m across instead of 256, and 80 m tall instead of 48. The land is about 54,000 m² against 34,000 before.
- **A volcanic massif.** One mountain stands on the side of the island away from the river, its summit about 48 m above the sea. It rises gently from the edge of Ash Vale, a slope you can still build on, and steeply near the top. Its flanks are ridged, not a smooth cone.
- **Barrancos.** Three ravines run from below the summit to the sea, narrow and V-shaped high up and wider lower down, with rocky beds; one forks.
- **Sea cliffs.** Where the massif meets the coast there are high cliffs of bare basalt with a strip of black beach at the foot, and gentler slopes between them.
- **The vale and the river side keep their shape**, so the hall, the quarters, the landing and Camino del Puerto are where you know them.
- **Steep ground is one surface.** Cliffs and ravine walls are steep continuous faces (about 70 degrees) instead of stacked stone steps: the ground is never made steeper than it can be drawn smoothly.
- **Rock is dark basalt** with ochre weathering, and the rounded beach stones (callao) at the shore and in the caves are dark basalt too. They were pale grey and read as paving.
- **Saves keep their island.** A game saved before 1.13 loads on the island it was made on, at 256 × 48. Only new games get the new island. Starting a new game reloads the page once to set the new size; the campaign you picked carries across (checked for First Light and the Heir's Time).
- The time caves are re-placed in the new island's cliffs. All four on the test island (seed 424242) were walked into with a controller and gave their vision.
- The island test link (`?island=320x80`, from 1.12.30) now gives one fixed result per run: after 30 seconds of play it measures the next 30 seconds and shows the median frame time, the 95th percentile and the frames over 50 ms. The panel sits at the top, under the compass.
- Still to come: islets and sea stacks, and building in the water by era.

# 1.12.33 — Grass, plants and light (build `esmaru-1.12.33-202612111143`)

- **Grass looks like a real sward now, the way the sand does.** Up close the ground is tussocks, each its own shade and tint (some yellower, some bluer). Between them are shadowed hollows with soil showing. Fine blades lie in each clump's own direction with lit tips, and dry straw is mixed in more as the summer goes on. The detail fades smoothly with distance, so far off it settles to an even colour with no shimmer. The greens are a little deeper and less yellow.
- **Every leaf has its own colour.** Leaves on trees and shrubs each take their own brightness and a slight tint (warmer or cooler), so a crown is no longer one flat green. Leaves on the inside of a crown sit in its shade.
- **The drawn look is off.** The ink outlines, shadow hatching, paper grain and paint filter laid over the picture are now off by default, and switched off once for existing settings, so the light, shadows, grass and plants carry the look. Settings > Drawn look turns it back on, and it is much softer than before: thinner, steadier outlines, light hatching, faint grain and a gentler paint filter. With it off, the game also skips a full-screen pass every frame.
- Tested with a controller (left stick walks) and in all five modes.

# 1.12.32 — The stray cobble strip in the vale is gone (build `esmaru-1.12.32-202612111113`)

- **The white cobble strip beside the hall is gone.** It was a straight 13 m line of cobble path the island laid down by itself when the vale was made, left over from the game's first concept. It wasn't built from the Build Book and led nowhere. New worlds no longer have it. In a saved world it is lifted once when the game loads, but only if all 13 squares are still there and untouched; a road you built across it stays.
- The flat stepping stones in front of the round house doors are part of each house's doorway and are kept.

# 1.12.30 — Island test link (build `esmaru-1.12.30-202612102005`)

- **A link for testing the bigger island on a phone.** Opening the game with `?island=320x80` after `index.html` starts a throwaway world 320 m wide and 80 m tall. Other sizes: width 256, 320 or 384, height 48, 64 or 80 (`?island=256x48` is today's island, for comparison). Your settings and controller setup are used as normal. Your saves are hidden and nothing is written to the device, so open the game without the link to get back to them.
- **Frame time readout.** In test mode a small panel at the bottom shows the median frame time, the 95th percentile and how many frames took over 50 ms during the last 10 seconds of play.
- The island's shape doesn't change yet: at 320 m the current generator spreads the same low island out. This link measures the cost of the bigger world before it's reshaped (island plan, step 1).

# 1.12.29 — Hidden caves, cave houses, captives kept at home, and the 2026 streets (build `esmaru-1.12.29-202612101824`)

- **The time caves are hidden now.** Three caves instead of eight, each a dark crack low in the island's own sea cliff, not a carved barrel of rock on the open shore. The surface around the mouth is the island's own cliff, so there are no torn shards, no sky through the roof (the mouth keeps two blocks of rock over it) and the red and ochre bands are rare. No cave sits near the town, the farms, the landing or the villages, and the palm that stood in one mouth is gone.
- **You can reach every cave on foot or by swimming.** A short shelf of sand runs up to each mouth. Swimming in to a shore that shelves under you, you now put your feet down and stand up on the step, and wade out, the way a person does. Before, a swimmer stopped dead against any step in the sea floor 1 m under the water. This applies to every shore, not just the caves.
- **Building over a cave shows.** A house built over a cave's tunnel keeps its own faces instead of being hidden by the cave rock. (Not yet checked on screen.)
- **A home built across a cave's mouth is the cave's way in.** It is the same building outside. Inside, the back wall has a rock-cut door into the cave, or a trapdoor in the floor if the house stands over the tunnel. Go out through it into the cave and come back in the same way. Carry someone in by the front door and throw them out of the back, unseen: the cave answers as it does at the mouth.
- **People can be kept inside homes.** Carry anyone into a home ("Carry them inside") and set them down in the room.
  - Someone bound is kept there. With a rope they are tied to the house post and the knots hold; without one the knots work loose, as they do outdoors, and they get out and run.
  - Someone unbound breaks free and runs out of the door; someone you carried with their consent sits down to rest.
  - A kept person stays in that house, is drawn bound in the room, is hidden from the street, and is still there after saving and loading.
  - Walk up to them in the room for: pick them up, untie them, and everything the game already offers for a captive (beat, feed, tie the feet, gag, and on the Dark Path the hostage choices: work in the house, mind the children, sit with them, let them go). On the Dark Path a bound adult set down in your house is taken as a hostage.
- Tested with a controller (Y to use, A to choose, B to leave) on the seed 424242 island: all three caves walked or swum into until the vision began, the cave house both ways, the carry in, the post, pick up and set down, the save, the throw.

## Streets and sidewalks

First released here (it was numbered 1.12.18 on its branch, before that number went to the hands).

- **Real streets, after the street brief and the reference photographs.** The 2026 city's grid is 40 m now, and every street is 16 m wide, in real measures: a 2.6 m sidewalk each side, a 2.2 m parking lane along each kerb and two 3.2 m traffic lanes. Before, a whole street was 6 m and two cars passing touched. Streets go only where a street could be built: not on the shore, not round a cave mouth and not up a cliff. Where one cannot go on, it ends at a kerb.
- **Graded like real streets.** A street no longer lies on the hillside. Its level runs smoothly along it, cut into the slope or built up over it, nearly level across with a slight crown, and every crossing is one flat level that both streets meet. Retaining walls stand where the island's ground is higher or lower than the street. Before, the paving followed the ground across as well as along, so cars on a slope leaned hard sideways and looked half sunk into the road.
- **The cars stand on the road you see.** The road was drawn as flat pieces between points 2 m apart, while each wheel took its height from the ground's curve. Wherever the ground bulged between those points, the tyres sank a few centimetres into the street. A depth offset on the street made it worse. Wheels, shoes and the SUV now stand on the drawn surface itself, and the offset is gone.
- **The surfaces are painted from where they are (no picture textures):**
  - charcoal asphalt with its aggregate, patches, cracks, polished wheel paths and oil down each lane;
  - a concrete gutter pan with storm drains before each corner, and manhole covers;
  - weathered concrete sidewalk slabs with their joints, cracks, stains, gum and fallen leaves;
  - a lighter kerb stone, painted yellow near the corners where parking is not allowed;
  - tree pits;
  - faded, cracked paint: double yellow centre lines, white parking lines, continental crosswalks, stop lines;
  - yellow tactile warning domes where the crosswalks meet the kerb.
- **American roads, Spanish signs (the way Puerto Rico is).**
  - **Furniture:** signals on mast arms over the lanes coming in; red octagon PARE signs at the four-way stops; street lights on steel poles; wooden utility poles with crossarms, a transformer here and there, and sagging wires; fire hydrants; green street-name blades; the island's laurels in the tree pits, with palms down some streets.
- **Traffic is driven, not slid along:**
  - each car keeps to its lane on the right and its distance from the car ahead, easing up and slowing smoothly (the intelligent driver model);
  - it stops for red and amber, queues and pulls away on green;
  - at a four-way stop it stops, waits its turn and goes when the crossing is clear;
  - a dead end is a U-turn;
  - it rides on 54m's springs, so it dips as it brakes, and its brake lamps light;
  - it stops for you if you stand in its lane, and the cars behind the black SUV queue behind it.
- **Parked cars** stand along both kerbs nose to tail, kept off the corners. The kerb is left clear round you and where the SUV will stop, so its men can get out and cross to you. You and they no longer walk through parked cars.
- **People walk the sidewalks.** They keep to one side, wait at the kerb, and cross on the walk signal, or at a four-way stop when no car is crossing.
- **Waking after the vision no longer drops you under the world.** The spot you woke on was chosen from the island's block heights, and where the drawn ground had no height there (a lot, a road, a pad), the game put you at the bottom of the map, where you could not move. It now picks a spot only where the drawn ground has a height close to the island's, and stands you on it.
- **The SUV's men reach you.** The test for rock in their way took the hillside above a street that is cut into the slope for a wall of rock, so they froze beside the car. Streets no longer count as rock, a step of up to 1.6 m can be climbed, a man stuck for two seconds climbs, and if the man meant to hold you starts out behind the car, the two swap.
- **Tavikeila's stone is stone, not blocks.** The hearth houses' basalt footing, the goat pen's dry-stone wall, the doorstep, the hanging thatch weights, the gofio quern and the clay pots were drawn as boxes. They are now rounded stones laid in rough courses, staggered and wrapped round the corners, with dark joints behind; the quern is two round millstones; the pots are round-bellied with a neck and a lip. The Castilian houses' cobble footings, wall stones and the plaza cobbles are rounded stones too. So are the well's piers and its trough.
- **The worn tracks are smooth.** The island's routes were stamped into the ground as path blocks, one grid cell at a time, so a track running at an angle was a staircase of sand squares. They are now drawn along the route's own smooth line, on the ground's height: packed, lighter earth in the middle, a frayed edge where the grass grows back, a little wider on the Camino Real. In a world that was already stamped, those cells go back to grass.

# 1.12.28 — People notice when you stare at them (build `esmaru-1.12.28-202612101709`)

- **Staring is noticed.** Keep your view on someone and, after a moment (longer when they are far off or busy talking),
  they turn their head to look back at you, holding your eye with a wary face. Timed from Jessie being stared at
  (IMG_2446): the look back takes about half a second and holds about two; then they look away, check on you again, look
  away for less time, and look back again.
- **Then they say something.** After about ten seconds a standing person turns to face you and asks what you want
  ("Can I help you?", "Do I know you?", "You're staring."). Someone who already likes you asks with a small smile
  instead. Keep staring and they tell you to stop, and their mood drops a little. Nothing else happens; no fights.
- Look away and they keep an eye on you for a moment, then go back to what they were doing. People walking only turn
  their heads. No one reacts during story scenes, conversations or fights, and the same person won't repeat the line
  for a minute and a half.

# 1.12.27 — Standing around, from Jessie's front-on video (went live with 1.12.28)

- **Glances hold.** A glance aside used to drift out and back in about a second and a half. Now, as in Jessie's video
  (IMG_2442), the head turns about 20 degrees in a third of a second, holds for 2 to 4 seconds, and comes back as quickly.
- **Looking over a shoulder.** Now and then someone standing alone looks right round behind them, the head about 70
  degrees with the chest turning a little, for 2 or 3 seconds. Nobody does this while talking, listening, working or
  carrying.
- **Resting on one leg.** When people settle their weight on one leg, the hips now tilt about 4 degrees, as in the video,
  and the shoulders stay level, so the free knee softens. Before, the tilt was smaller and the shoulders tipped with it.
- **Hands clasped in front** is now a common way to stand, as Jessie did for about a third of the clip; before, ordinary
  people stood that way only one time in six.
- The moments in the videos where Jessie pulls their trousers up were left out of all of these measurements.

# 1.12.26 — Turning on the spot, from Jessie's standing videos (build `esmaru-1.12.26-202612101642`)

- **People turn like people now.** Before, anyone standing still who turned spun round as one stiff piece, feet
  sliding in place. Now, measured from Jessie's standing videos (IMG_2437): the head goes first, up to about 35
  degrees ahead, then the shoulders, then the hips, and the feet take small steps, about one for every 50 degrees.
- **Timing.** A half-turn takes about 1.3 seconds: it speeds up, peaks around 130 degrees a second, and eases to a
  stop instead of snapping round at one speed, as in the video.
- This covers everyone: villagers, your sisters and your own character in third person. Walking turns are unchanged.

# 1.12.25 — Jumping, landing and crouching from Jessie's videos (build `esmaru-1.12.25-202612101540`)

- **Jumps move like a body now.** Before, a jump held one stiff pose the whole way, with the knees bent the wrong way, and
  the feet were stretched down to the ground even in mid-air. Now, from Jessie's jump video: the legs stretch and the arms
  swing up as you rise, the knees tuck at the top, and the legs reach down with the arms out for balance as you fall.
- **Running leaps.** Jump while running and it becomes a leap: one leg forward, the other kicked back, arms flung up and
  out, body upright, as in Jessie's leap.
- **Landing.** The knees give and the hips drop as you land, deepest about a tenth of a second in, back up within about
  0.4 seconds. Jessie's small hops dropped about 10 cm; a full game jump lands deeper, a running landing lighter. Big
  falls still use the parkour landing and roll.
- **Crouching.** Crouching was one still squat that slid across the ground. Now, from Jessie's two crouch videos: the
  body leans forward (about 25 degrees still, 40 walking), the head stays up to see ahead, the arms hang with bent
  elbows, and crouch-walking takes real steps, with the thighs swinging between about 30 and 75 degrees and the knees
  bending 60 to 115. The hips sit at the height the legs give, so the feet stay on the ground.
- **Running** was measured too (IMG_2434): the game's run already matches Jessie's closely (elbows about 65 degrees
  against 60 in the video, the same arm swing), so it is unchanged.
- Third-person body only; physics, controls and the first-person view are unchanged.

# 1.12.24 — Walking measured from Jessie's walk (build `esmaru-1.12.24-202612101515`)

- **Everyone walks more like a real person.** Jessie filmed their own walk: toward, away from and across the camera. The
  motion tracker read the knees, elbows, hips and shoulders, and the game's own walk was filmed in the character lab
  and measured the same way, so the two could be compared number for number.
- **Knees.** The swinging leg now folds about 45-50 degrees as it passes under the body (it stopped at about 30, so legs
  looked stiff), and the standing knee gives a little as the heel takes the weight. Running kicks the heel up higher behind.
- **Hips.** The hip over the planted foot now stays up and the swinging side dips, a little after the heel lands, the way
  real hips move. The old walk had it backwards. The tilt is about 3.5 degrees each way, as in Jessie's walk, and the
  shoulders follow at about three quarters.
- **Arms.** The arm swings a little further forward than back, and the elbow bends more as the arm comes forward
  (about 26 degrees on average, up to about 45), as in Jessie's walk.
- Same for the player, villagers, Originals and everyone else drawn with a body. Cadence and foot planting are unchanged.

# 1.12.23 — Sulks, winks, puffed cheeks, seething and snarls (build `esmaru-1.12.23-202612101425`)

- **Five more faces from Jessie's videos.**
  - **A sulk:** brows down, the chin pushing the lower lip up and out.
  - **A wink:** one eye shuts tight, the other half closes, and the cheek lifts with it.
  - **Puffed cheeks:** lips squeezed narrow, cheeks full of air.
  - **Seething:** lips pressed tight, brows down, nostrils flaring with each breath.
  - **A snarl on each side:** the upper lip lifts off the teeth on one side, that brow drops and the nose wrinkles.
- **Where they show.**
  - A friend who greets you with a wave, a nod or a tip of the hat sometimes winks, just once (about one person in three).
  - Someone winded blows out their cheeks, and a sigh puffs them a little.
  - A hurt child sulks; hurt grown-ups still look sad.
  - Someone angry with you seethes while you talk to them.
  - In a fight, every punch or swing comes with bared teeth, each fighter snarling on their own side.
- **A better pout for everyone.** The head's own "pout" shape actually rounded the lips open, like saying "oo". It's replaced by a real sulky pout with the lips shut. Every sad or sulking face uses it.
- **Nostril flare is measured better.** The tracker now watches the base of the nostril wings, which catches a flare far better. The earlier takes were all measured again with it: mad flares its nostrils a little more, and disgust much more.
- Under the hood, a mix-up in the measuring script was found and fixed before it reached the game.

# 1.12.22 — Disgust and skeptical (build `esmaru-1.12.22-202612101414`)

- **Two new faces from Jessie's video.**
  - **Disgust:** the nose wrinkles, the upper lip curls up off the teeth, the nostrils flare and the brows come down.
  - **Skeptical:** the brows knit and the eyes narrow, then one brow drops lower than the other, the "I don't believe you" look.
- **Where they show.** Someone scoffing at you now curls their lip in disgust (they used to look suspicious). Someone feeling sick wears a faint, queasy version of it. People who dislike you and stand close now look either suspicious or skeptical, depending on the person, so a crowd doesn't all wear the same glare.
- **These takes trained the new muscles.** Disgust is the first take to really show the curled lip, the flared nostrils and the nose wrinkle, so those muscles now come from Jessie's face rather than the game's guesses. The tracker also now catches nostril flare in the other takes: mad flares a little, as Jessie's did.

# 1.12.21 — More face muscles, furious and a real surprise (build `esmaru-1.12.21-202612100610`)

- **Faces have many more muscles.** The head everyone wears now uses 40 of its shapes instead of 16. New ones, area by area:
  - **Brows:** each brow can rise or drop on its own (the sceptical one-brow look), and the outer ends can lift.
  - **Eyes:** each eye can shut or narrow on its own (a wink, a one-eyed squint), and the upper lids can droop heavy when someone is tired, ill or grieving.
  - **Cheeks:** they lift up into the eyes in a real smile, and they can puff out or suck in. Dimples show, and the fold from nose to mouth deepens.
  - **Mouth and lips:** the upper lip can curl, the lower lip can pull down, the chin can push the lip up (the trembling chin of someone holding back tears), and the lips can part, pout or roll out.
  - **Nose:** the nostrils flare, and a snarl can be one-sided.
- **Lines on the skin move with the face.** Lines cross the forehead when the brows go up. Two furrows show between the brows in a frown, crow's feet appear at the eye corners in a real smile, and lines cross the top of the nose when it scrunches. They're faint on young faces and deeper on older ones.
- **Every face uses them, not only captured ones.** A big smile lifts the cheeks, dimples and creases. A hard frown presses the lips and pushes up the chin. Fear parts the lips and drops the lower lip. Rage flares the nostrils and curls the lip. Sorrow pouts. No face is perfectly even: each person lifts one brow, narrows one eye and curls one side of the lip a little more than the other.
- **Jessie's captured faces drive the new muscles too.** The tracker now also measures each brow and each eye separately, the cheek lift, the chin, the lower lip and how far the lips part. Jessie's happy face lifts the cheeks hard. Scared and sad push the chin up. Mad drops one brow lower than the other, as Jessie's did. The takes so far show little lip curl, pout or nostril flare, so those come from the face's own controls until there's a take that shows them.
- Phones that can't fit all the new shapes get as many as they can hold, and otherwise keep the faces they had.
- **Two kinds of anger.** Jessie filmed a fiercer take of mad: the brows come down about twice as far and the eyes glare. Both takes are kept. The first, colder one stays as **mad**, for someone angry with you (Willa about her trees). The new one is **furious**, for anyone actually fighting.
- **Surprised drops the jaw.** The new take drops the jaw and widens the eyes. Jessie's earlier take raised the brows without the jaw, so surprised now uses both: brows from the first take, jaw and eyes from the new one.
- The new video was filmed in the dark, so it was brightened before measuring, and each expression was measured against the blank face Jessie made just before it. A small fix too: an open mouth no longer reads as a slight smile, because the corners are now measured with the jaw's drop taken into account.

# 1.12.19 — Faces from Jessie's face (build `esmaru-1.12.19-202612100428`)

- **People's faces now come from Jessie's real expressions.** Jessie filmed their own face on a phone, holding friendly, happy, sad, suspicious, surprised, scared and mad, each starting from a blank face. Every frame was measured: how high the brows sit and how hard they pull together, how open the eyes and jaw are, how far the mouth corners lift or drop, how wide the mouth stretches. Those measurements now drive the faces in the game. Each expression is a short loop of the real take, so a face keeps Jessie's small natural movements instead of freezing.
- **Where they show.** Someone angry or fighting looks mad. Someone afraid, running away, surrendering or flinching looks scared. Hurt shows as sad, and grief or mourning as a deeper sad. A friend nearby, a wave or a nod gets a softer version of the friendly smile. Laughing is Jessie's big smile. Scoffing, or someone who dislikes you standing close, looks suspicious. Getting hit, being knocked out, sleeping and dying keep their own faces, and a speaking mouth keeps moving with its words.
- **The faces can do more.** The head everyone wears comes with 34 expression shapes, and the face only used 12. Four more are in: a broad smile that pulls the mouth corners up and back, pressed lips, the stretched mouth of fright, and a nose scrunch for anger. The squint and sneer the face already had, which only laughing and getting hit used, now work for every expression. These also follow the old controls, so every face gains them: a big smile shows teeth, a hard frown presses the lips, fright stretches the mouth.

# 1.12.18 — Real hands on everyone (build `esmaru-1.12.18-202612100152`)

- **The hands you see in third person are real hands now, on your body and on everyone else's.** Villagers, Originals, the crew and your own character all had a mitten: the four fingers moved together as one block, and up close one hand could look like a torn claw. The rig always had bones for every finger; the mesh just didn't use them. Now each body's hand is modelled the way the first-person hand is:
  - a palm that narrows to the wrist and widens to the knuckles, with the pads at the base of the thumb and little finger and a domed back;
  - four fingers of three bones each, with swollen knuckles, creases and pads, and a thumb that leaves the palm low and turns in;
  - short nails that follow the skin.
  - The sizes come from real hands, scaled to each person. The wrist is measured from each body's own forearm, so there is no seam.
- **Every finger moves on its own.** A relaxed hand hangs the way it does in Jessie's videos of a hand at the side: the middle joints bend more than the knuckles, the index is straightest and the little finger most curled, and the thumb rests slightly bent in front of the index. A grip wraps the handle with the thumb over it. A fist folds the fingers into the palm with the thumb across the first two fingers. A point keeps the index out. Open hands fan wide, with the thumb far out from the palm, as in Jessie's video of a hand opening. People who are talking gesture the way Jessie does in their third video: every couple of seconds a hand bursts open with the fingers fanned wide and a slight claw at the middle joints, then eases back. Each person has their own rhythm, and their two hands move out of step. Fear tenses the hand, and a broken guard leaves it half closed. The thumb angles were solved so the thumb lands where a real one does.
- **The fingers have weight, as in first person.** Within 24 m the fingers run on springs: when someone clenches a fist, the index closes first and the little finger last, with a slight overshoot before settling (about a third of a second). People farther away keep a still, relaxed hand, which saves work.
- **Every skin tone matches.** The hand takes its colour from the body's own skin. On deep skin the palm side is a little lighter, and the nails are pinkish brown.
- **No cost to speed or memory.** Each hand is built once per person when their body is built, and the graphics card moves it like the rest of the body. Each body is about 1% bigger than it was with the mitten.
- **Not changed:** which hand shape a person uses (relaxed, gripping, fighting and so on) is decided exactly as before.
- The character lab (`charlab.html`) has close-up hand views for checking: `hand`, `handL`, `handP` (palm), `handT` (thumb side) and `handB` (back).

# 1.12.17 — Cars on the ground (build `esmaru-1.12.17-202612100138`)

- **Cars sit on their wheels and springs, like real cars.** Worked from how cars are built: each wheel hangs on its own suspension and follows the ground under it, and the body (the sprung mass) rides above on springs and dampers. Both the black SUV and the city's cars now work this way:
  - **Every wheel stands on the ground right under it**, tilted to that ground, whatever the body is doing. Before, the four wheels were fixed to the body, so on uneven ground a wheel could float or sink.
  - **The body moves on its springs:** it bounces at about 1.3 times a second and settles within a cycle or so. Braking hard (three quarters of g) dips the SUV's nose about a degree and a half; when it stops, the nose rocks back past level and settles. Pulling away squats it a little. When the two men climb out on the right, that side sinks as their weight goes onto the sill, and the car rises about a centimetre once they are off.
  - **The tyres carry the weight:** each flattens by a couple of centimetres where it meets the road, with its sidewall bulging just above, and the front tyres flatten more while the car brakes and its weight moves forward.
  - **Contact shadows:** a small, nearly black shadow under each tyre where the rubber presses on the road, and the body's shadow is laid over the ground in a grid so it follows every rise and dip instead of cutting through them.
- **The city's cars are real cars now.** They were flat-shaded boxes drawn 10 cm above the road, with a flat disc painted on each side for a wheel. There are six kinds, each with its own real proportions (wheelbase and overhangs, ground clearance, belt and roof height, the rake of the windscreen and the tail, tyre size), each one smooth surface:
  - a family hatchback, a small city car, a compact crossover, a square-cut 4x4 with its spare wheel on the tailgate, a panel van and a double-cab pickup with an open bed;
  - wheel arches with rolled lips, bumpers, door mirrors, real tyres and alloy wheels that turn as they drive;
  - clear-coat paint in each car's colour, glass with its frames and B-pillar, headlamps with a lens and a daytime strip, tail lamps, a slim grille and an intake in the bumper, plate, sills, door shut lines and handles; no makes and no badges;
  - moving cars carry the road's small ride, a few millimetres of heave, pitch and roll; parked cars stand nose in or out of their bays.
- **Standing on the paving.** The city's roads and kerbs are laid 10 cm over the island's ground. The SUV stood on the ground under the paving, so its tyres sank into the road; the people walking in the city stood 10 cm above the ground wherever there was no paving. Cars and people now stand on whatever is there: the paving, a terrace or the bare ground.
- **The 2026 setting.** In the game's history the island was colonised and is part of the United States by 2026, and it is both, the way Puerto Rico is: American roads (yellow centre lines, white lane lines, US crosswalks and signals, utility poles, the traffic mix) with the signs in Spanish, in a Canary resort city. The code now says so; the streets are rebuilt to it next.

# 1.12.16 — Time caves (easter egg, part 1) (build `esmaru-1.12.16-202612100050`)

- **Eight time caves.** Each island has eight caves cut into its cliffs at fixed places for its seed. If the island has too few cliffs, a small basalt knoll is raised on open ground and the cave is cut into that. No cave sits in the founding vale, and trees in a cave's way are cleared. Inside, rough basalt bulges from the walls and roof, with drips. Near a cave, fog thickens, a pale mist drifts at the edges of sight, and a faint hum comes up. Walk deep inside and the cave gives a six second vision, usually of the spot you stand on, sometimes of somewhere else on the island. Then it hands you back where you were. Once the vision has shown, it will not show again until you leave the cave and come back.
- **Three times.** *Now (2026):* the modern city from the reference photographs of Canary cities, with slab towers with balcony bands, the twin grey towers, the round tower with its blue crown, seafront hotels, beach umbrellas, palms, roads, cars, buses, people with phones and suitcases, a turning crane and a plane. The buildings carry the vision's own sun: lit and shaded faces, dark undersides on balconies and rings, glass that reflects the sky, framed windows with sills and mullions, and shopfronts with doors, sign bands and striped awnings that shade the glass. The sea runs out to a hazy horizon. At night windows light up at random, shopfronts glow and street lamps throw warm pools on the ground. *Two million years ago:* pine and laurel woods, dragon trees, a giant tortoise and a giant lizard, and a smoking volcanic cone. *Far future:* you are swimming in open sea with the island gone, among dolphins, a whale and shearwaters.
- **A vision is its own place.** The island's sun shadows, night dread fog and sea-fog weather stay out of it, so a vision is never drowned by the weather you left behind.
- **Story unchanged.** Visions do not change the story or the inventory. The past and far-future visions do not change the time; the 2026 vision ends with the knockout below, which moves you, your clothes and the clock. The count of visions seen is saved (`timeCaves112`); old saves load unchanged.
- **The caves are sea caves.** They are cut by the waves into layered rock at the shore, after the reference photographs and what is known of real sea caves (docs/SEA-CAVES.md). The headland round each cave is one rounded rock surface made from the island's own ground, with no block steps. It has beds of dark basalt, yellow tuff worn into honeycomb and pale ignimbrite, with a red baked band under a lava flow. The sea's bands run up the rock as far as the surf reaches. The floor is sand, with fallen slabs and cobbles. Light comes from the mouth and a skylight with a ladder up through it, the sun only where it can reach, and the eye takes about a second to adjust going in. The swell runs into the gully in sets, booms and throws spray. Each cave is built the first time you come near it.
- **Gold sand only in 2026.** In the 1400s every sandy shore is black basalt sand with rounded stones. Before, the sand faded back to a pale golden tan a few blocks from the sea, and the flat sand blocks were pale yellow. The sea caves' floors are dark basalt sand too, and so is the sand the tide leaves in a ruined house. The dry grass by the sea is a darker, greener straw that keeps some green, because on screen it read as gold sand. The shallow seabed is grey volcanic sand. Gold sand and a pale sea floor appear only in the time caves' 2026, where the resort beaches have Saharan sand, shipped in since 1973.
- **Grass meets sand smoothly.** The edge between grass and sand no longer follows the block grid. Before, each block was coloured grass or sand as a whole, so the beach ended in a stepped line of square corners. The ground now reads a smoothly filtered map of where the sand lies, with an irregular, noise-shaped edge, and blends grass into sand across about a block. Sand blocks that sit in that edge show grass where the grass reaches over them, and the other way round. This works in every era; in 2026 the edge is gold sand. The sand footstep sound and the slower walk on soft sand now apply on every sand block, not only within four blocks of the sea.
- **The map shows the black sand.** The corner map and the full map painted sand pale gold, with a gold rim along every shore. They now paint the 1400s shore as the ground shows it: black basalt sand, grey rounded stones, and a white wash of surf at the water's edge. The map is painted from the same material map as the ground, so the two agree, and it repaints when that map is rebuilt.
- **No map in the far future.** While the time caves' far-future vision plays, the corner map is put away and not drawn, and the full map will not open. The 2026 vision and the past keep the corner map as before.
- **Rock crabs.** The red rock crab of the Canaries (*Grapsus adscensionis*), after the reference photographs. It has a flat, squarish shell, navy black on adults, crossed by fine wavy pale lines, red-purple at the front. It has eight long, flattened crimson legs in five jointed pieces with pale speckles and orange tips, two small red claws, and eyes on stalks. Young crabs are black all over; most crabs on a shore are young.
  - Every foot stands on the ground as it is drawn, the sea caves' rock included. A planted foot stays put until it steps, and the body sits level with the slope, with a soft shadow and a sun shadow.
  - Left alone, a crab scrapes algae off the rock with one claw, then the other, and shuffles along now and then.
  - Come near and it raises its body and eyes. Then it runs sideways in bursts of a fraction of a second with dead stops between, away from you and towards the sea.
- **The sea in the caves follows the tide.** The water in a cave's gully now rises and falls with the island's tide, so it meets the sea outside at every hour.
- **2026 is a walk, and it is short.** In the 2026 vision you can walk the city (WASD or the stick, sprint to run). Between 22 and 30 seconds in, a black three-row SUV comes down the nearest street on your side, brakes hard with its nose dipping and its brake lamps lit, and stops on the road beside you. If you see that car, you are out of time.
  - **The SUV** is one smooth model, not boxes: a rounded body with tumblehome glass, shut lines, a waist crease and a chrome strip, flush handles, roof rails, mirrors, a black grille with no badge (no maker), projector headlamps with running-light strips, ribbed tail lamps, fog lamps and a plate. It is glossy black paint that reflects the sky, the horizon and the sun. The wheels are six double-spoke alloys on real tyre profiles, with brake discs, callipers and wheel nuts; they turn as it drives and the front ones steer. The two right-hand doors swing open on hinges and show the seats. It casts a dark contact shadow and a sun shadow, and it stops only where all four wheels are on paving.
  - **The two men** step out of the open doors, cut after the reference sheet: black two-button suits, white shirts with cuffs showing, black satin ties, black shoes, a steel watch at the left cuff, dark glasses with a heavy top rim and a clear coiled earpiece from the ear into the collar. They are the game's own bodies of varied looks. They walk at you; if you keep away or run, they run, and 14 seconds into the chase they run faster than you can sprint. One cuts you off ahead while the other comes in from the side.
  - **The knockout.** The first man takes your arm from the side; your view turns to the other, who steps in front of you and swings, only from arm's length. If rock or a wall holds the second man up, the one holding you steps round and hits you himself. The two never stand inside each other, and neither walks into the cave rock; a man who is blocked steps round it. A white flash, the hit, a ringing in the ears, the view tips over and drops to the ground, and everything goes black.
  - **Waking.** You come to 5 to 9 hours later at a random dry, flat place on the island, well away from that cave and any other, dressed in modern clothes: the vision's 2026 outfits become your everyday, work, feast, cold and sleep clothes. The game says where you are.
  - **Nothing else is black.** Ordinary traffic in 2026 no longer comes in black or near-black; the darkest is a gunmetal grey.
- **2026 palms are the island's palms.** The city's palms (plazas, hotel terraces, the seafront) were a crude stand-in: two crossed flat cards for a trunk and sixteen flat triangles for a crown. They are now the island's own animated Canary palm, the same model that grows wild, swaying in the wind like it.
- **2026 shore without stepped paving.** The 2026 vision laid pale paving in 2 m squares round every cave mouth and along the top of the beach, and left out any square on a slope, so the shore ended in jagged stair-stepped patches. That paving is gone; the shore and the cave mouths show the ground's own smooth grass-to-sand blend. Roads are unchanged.
- **Every ground edge is ragged, not just the sand's.** The ground's map of materials holds one value per block. The sand's edge was already read through a jittered lookup and shaped by noise; rock, black volcanic grit, lava and pebble patches were not, so where they met grass or sand they ended in straight lines along the block grid. They now all use the same ragged edge, in every era.
- **Grass on the cave headlands.** The smooth rock surface round each sea cave was bare rock wherever it was not a flat grass top, so its gentle slopes above the cliff met the island's grass in a hard line. Where the rock lies back enough to hold soil, above the shore bands and outside the caves, it is now under turf, using the island ground's own grass colours and dryness, with a ragged edge to the bare rock.
- **Offerings to the caves.** Carry a body or a bound person into a time cave, or stand at its mouth facing in, and the carry menu offers *Give them to the cave*. You heave them into the dark; there is a pale flash and they are gone. A few seconds later the cave gives something back:
  - coins, two or three goods (iron, coal, rope, tonics, pelts, oil, arrows, ale, bread, meat, fish, a bow or a dagger), and now and then a grey-metal dagger no smith on the island could have made;
  - standing with whichever group (settlers, the island's people or the crown) thinks least of you, and some renown.
  - A living person brings more than a dead one. Each cave takes one person a day, and the more you have given in the last seven days the less each offering brings.
  - The cave will not take a child.
  - A living person given to a cave is gone for good: no body and no grave, and their family goes on looking. Anyone who sees it is frightened, thinks less of you and reports a killing to the law.
  - While you are carrying someone, or giving them, the cave shows no vision. Offerings are saved (`claudeA112of`).

# 1.12.15 — Willa's wood (build `esmaru-1.12.15-202612100036`)

- **Mending Willa's latch works with a controller, start to finish.** Jessie couldn't get it to work. Here is what was wrong:
  - The quest sent you to Gil, but pressing Y on Gil fell straight through into his landing board.
  - His "Buy 3 logs" was hidden behind "Something else".
  - Logs brought in by canoe go to the shared store, which the door didn't count.
  - The plain "Mend the latch" button at the door opened the night-lights panel.
  - The settlement chapter's card said "Bring three logs", but felling trees angers the households, and Willa speaks only Keilan.
- **The households keep the island's wood, so you ask them.** The Originals tell you not to cut their trees, so the quest no longer says "buy or fell". Willa will give you seasoned windfall from the stack under her eaves (two loads at most). Pressing Y on her offers "Ask Willa for wood for the latch".
  - If you can't speak Keilan yet, you can point at the broken latch, then at your empty hands, and she understands.
  - "Where may I gather wood myself?" teaches the customs.
- **Mending at the door:**
  - "Mend the latch · 3 logs" now counts the shared store too and takes the logs from there.
  - The old bare "Mend the latch" button, which actually opened the night lights, is now called "Light and watch".
- **Gil:**
  - "Buy 3 logs" is the first choice on his first page again.
  - Pressing Y on him puts the quest step first.
  - The same button press no longer also picks the scene's top answer, so nothing jumps ahead.
- **Pointing the way:** the objective, the map marker, the chapter card and the "Repair the existing home" panel all point to Willa (for wood) and then to her door (to mend). The marker only takes over when the chapter is on the repair step.
- **Willa notices where the wood came from:**
  - **Her own windfall:** she is pleased.
  - **Gil's or the store's logs:** she says the wood did not grow here and remembers it was the ship's timber. Gil's logs came off the boat, so selling them breaks no promise and he keeps selling.
  - **Logs cut on household land without leave:** she knows. "These came from our land", her friendship drops, and she remembers it.
- **Light skin looks light on the first-person hands.** Fair skin was coming out tan, because the colour boost meant for deep skin was also saturating pale skin and darkening its highlights. The boost now eases off on pale skin, and the darkening only touches true highlights. Deep skin tones are unchanged.

# 1.12.14 — Real hands (build `esmaru-1.12.14-202612091848`)

- **The first-person hands are real hands now, not mittens.** They used to be five boxes and balls. Each hand is now built fresh every frame, from Jessie's photos and videos of a real hand:
  - a palm with thickness and the pads at the base of the thumb and little finger, which cups round a handle;
  - knuckles that stand up on the back of the hand, with tendons running to them;
  - four fingers of three bones each, and a thumb that sits low on the palm and turns in;
  - creases at every bend, and short nails.
  - The sizes come from real hands, scaled to your character.
- **The hand holds what it holds.** Each finger closes joint by joint until it meets the handle, so there are no gaps and nothing passes through. The handles of the axe, sword, knife, mace, pick, club and staff are round now, a little thinner, so fingers can wrap them. From the palm side you see the fingertips come round with the nails showing, and the thumb over the top. Each finger's contact is measured on the drawn hand: every finger sits within a millimetre of the handle.
- **Nearer the eye, as a real hand is.** Hands sit about 42 cm from the eye instead of 53, so they look the right size on a phone.
- **Fists:**
  - The fingers fold into the palm and the thumb lies across the first two fingers, as in Jessie's fist photos.
  - The boxing guard comes up to mid-screen, about a third of a metre out, with the backs of the hands turned out, as in Jessie's boxing clip.
  - The elbow is placed from the shoulder and the wrist stays straight along the forearm, so a fist no longer bends over like a claw.
  - The jab and cross still drive straight through the middle and turn palm-down as they land. Hooks still swing across.
- **Picking something up** follows Jessie's clip of lifting a sock. The hand comes up relaxed, then opens and spreads late as it gets near. The fingertips touch first, then the thumb pinches against the first two fingers. On the way back the wrist lifts first and the fingers trail.
- **Swinging a tool:** the wrist cocks back as the arm drives down and snaps through as the arm stops, as in Jessie's brush clip. Hits still ring and settle.
- **Weight:** the fingers run on springs, index first and little finger last. They trail the wrist, the wrist trails the forearm, and everything settles. A tool comes up into the hand with a small overshoot and a re-grip. Poses blend instead of jumping.
- **The sleeve is cloth, and the arm never comes through it.** It is a tube with a rolled cuff, built round the forearm, and its loose cloth swings with the arm and settles. The gap between arm and sleeve is checked every frame: at least 1.2 mm everywhere.
- **Lit by the scene:**
  - The hands take the world's own sun or moon, sky and firelight.
  - A hand in shade stays in shade, and fingers cast sharp shadows on each other and on the handle.
  - Near a fire the firelight comes from the fire's side and fades in daylight.
  - Light shows red through the skin at the edge of a shadow.
- **Every skin tone works.** The hands were checked in all 13 skin tones in sun, shade, evening and night:
  - Nails follow the skin: pink over fair skin, pinkish brown over deep skin. Before, they were nearly white on everyone.
  - Palms are lighter on deep skin.
  - A soft sheen from the sky keeps deep skin's shape in shade.
  - The game's ink-shading filter drew pen strokes on anything dark near the camera, so it marked deep skin as shadow even in full sun. It no longer touches anything closer than about a metre: the hands, and a wall you are pressed against.
- **Not changed:** your body's hands seen in third person are drawn as before. If anything goes wrong drawing the new hands, the game falls back to the old ones and records the error in the bug catcher.
- **Installed copies update:** the cache name is `esmaru-v1.12.14-202612091848`.

# 1.12.13 — The sea's ruin, painted (build `esmaru-1.12.13-202612091507`)

- **A house the sea brought down is drawn like the island's ruins, not as bare blocks.** Jessie painted over the 1.12.12 picture to show how it should look. The ruin is now a model in the same hand-drawn style as the storybook houses and the old ruins, and in the look the house had before. A limewashed *casa terrera* keeps its grey-white lime and stone plinth. A house with a straw roof drops straw.
- **What you see in it:**
  - Walls broken off ragged, course by course. The plaster has fallen away in patches to show the stone underneath, with a dark band where the water stood. Stones stick out of the broken ends.
  - Door and window frames snapped, a lintel thrown outside. Rafters lean from the highest wall into the room.
  - A slab of curved roof tiles slid off them, with broken tile pieces, heaps of straw and a beam or two across the floor.
  - Heaps of stone and broken plaster inside, and some spilled on the landward side.
  - Wet sand on the floor with pools and seaweed. Driftwood, straw and weed lie along the high-water line nearby.
- **Nothing loose is a block any more.** In 1.12.12 the rubble, sand, beams and wrack were real blocks. Hidden under a drawing, they would have held you up in mid-air. Now only the walls left standing are blocks: they hold you up and keep the house's plan for rebuilding. Everything lying about is part of the drawing.
- **Rebuilding works as before.** Press Y at the marker to work on it or hire a crew. Once a few blocks are back, it shows as a building site that fills in as it rises. When it is done, the house and its furniture are back.
- **Ruins from 1.12.12 saves** clear their old rubble and sand blocks inside the house once, and are then drawn the new way. Rubble and driftwood blocks left outside the house stay where they are.
- **Installed copies update:** the cache name is `esmaru-v1.12.13-202612091507`.

# 1.12.12 — Beaches are dangerous to build on (build `esmaru-1.12.12-202612090816`)

- **The tide brings down houses built on the low beach.** 1.12.11 got this backwards: it stopped the tide touching roads and buildings on a lot. Only the ships' dock, a pier built to stand in the sea, is still left alone. A house laid out on the low beach (ground at the sea's level, where high water reaches) now floods at the big tides. The first tide that stands in it for half an hour spoils what is on its floor (hearth, beds, food); the next big tide brings it down. Small tides at the half moons do not reach it. Real houses take storm tides and years to go this way; the game does it in two big tides.
- **What is left looks like what the sea leaves.** The ruin is drawn from post-storm surveys of houses on open beaches. The sea-facing wall goes to a stub or the floor, and the sand under that side is scoured out into a pool. The side walls break off lower toward the sea, the back wall stands highest but never whole, and the corners stand longest. Nothing is left hanging: a post over the scour hole, or the wall above a window the sea blew in, comes down too. The roof is gone, with a piece of it fallen inside. Stone and plaster lie broken on the floor and spilled landward, because flood water washes the mud out of the joints. Overwash sand covers the floor, mostly by the breach, and the salt kills the grass. The timber and thatch that float are dropped along the high-water line as wrack, with a beam or two left across the floor. A ruin is drawn as its own blocks; before, the town's storybook model drew a tidy half-built house with scaffolding over it.
- **A ruin can be rebuilt.** It becomes a building site on its own plan, marked "· ruin". Press Y at its marker to work a shift, help for a while, hire a crew or bring materials; the town's builders rebuild the town's own houses. When it is done, the sand and rubble inside are cleared, the furniture goes back and the house is drawn as before. It is still on the low beach, so the big tides will come again. A house above the high-water line stands.
- **A crew hired in the first days at the landing now comes.** Until you meet the islanders, the landing company is kept at the camp, and hiring them changed nothing: you paid 52 coins and they sat at the windbreak while the site waited. The people you hire now go to the site and work it; the rest of the company keeps the camp.
- **Warnings.** The Build Book now lets you lay out a house on the low beach (only the sea itself is refused) and tells you: "Below the high-water line. The big tides will come into this casa terrera, and the second one brings it down." (with the name of whatever you are building) You are warned when the tide is coming up to your house only if that tide will actually reach the floor, not at the small tides.
- **Sources:** FEMA, *Coastal Construction Manual* resources and IS-285 (flood and wave damage, scour); FEMA and NOAA, *Building Performance Assessment: Hurricane Fran in North Carolina* (oceanfront houses undermined and broken up, debris carried inland); USGS on overwash and inundation regimes, high-water marks and hurricane wrack deposits; NPS, Cape Hatteras: threatened oceanfront structures (houses at Rodanthe falling onto the beach); NPS, *Ruins Stabilization in the Southwestern United States*, chapters 2 and 4 (water washes mud mortar out of masonry and walls slump); the UK government's flood-resilience physical testing report (appendix E) on masonry soaked by flood water.
- **Enable controller no longer covers the title menu on a phone.** It sits in the bottom-left corner, clear of the menu, in landscape and portrait.
- **Less throwaway memory while the island loads.** The plants made a new small list for every corner of every leaf; one is reused now. On the iPhone 13 kill crash: measured at iPhone 13 size, the killing itself costs little. Memory swings by about 130 MB because the world keeps loading around you, and the plant shapes are the largest part of that. This trims the plants' share; it is not yet a proven fix for the crash on the phone itself.
- **Test fix:** the sisters' story test no longer fails when social standing drifts by a few hundredths with game time while the scene plays. It still catches a repeated reward.
- **Installed copies update:** the cache name is `esmaru-v1.12.12-202612090816`.

# 1.12.11 — The Heir's Time, played on a phone (build `esmaru-1.12.11-202612090516`)

- **The heir no longer starts at the canoe like they just landed.** After First Light, the Heir's Time used to open a fresh island at the canoe landing, show the founder falling ill on the beach, pop up a box to name a baby and save "At the canoe landing". Now one card ("Eighteen years on") covers the setting-up, and the eighteen years build the family a *casa terrera* (the one-storey island house) in Ash Vale. The heir starts at its door, facing the vale, with their mother beside them, and their bed and "Sleep and save" are at home.
- **The founder's chapters stay in the founder's years.** The cure scenes with Samuel ("You are asking me to price them"), the Crown's hunting party, the night bargains and the chapter notebook's morning prompt waited on the day count, so the 18-year jump set them all off in the heir's first minutes. They no longer run in the heir's time.
- **Gil no longer sells the name the moment you arrive.** His deadline fell due in the jump. As on the Dark Path, he was paid in the founder's years, and the years panel says he is still here selling logs.
- **An heir raised in Ash Vale understands Keilan.** With both tongues or a Keilan parent, they know it from childhood; with Castilian in the book and market, they know the everyday words. Before, every Keilan line came out as "[you do not understand the sentence]".
- **Freeing credited to whoever did it.** When a Keilan hearth buys someone off the slaver's boat and frees them, the island no longer says "The new households will take that kindly: you freed Pedro" or raises your standing for it. A note says which hearth paid.
- **The buried stay buried.** People listed as buried in the years between could come back into the vale and argue about ale (Kellan Fen, for one). They stay in the ground now, and the dead say nothing.
- **Eighteen years on, not day one.** The crew have new lines ("I set your arm when you were six. You bit me."), not "Palos to here in eleven days". The canoe landing reads as the old landing, not "the ship has already left, no settlement yet". "The Crown is in power" now says what became of the founder's terms and that Ash Vale still speaks Keilan at the well and the fire. The founder's fever no longer leaves a "Low health" warning on the heir. The heir's first morning no longer brings a hiring crisis (the eighteen years had left the town's crisis clock long overdue), and the naming toast for the baby no longer shows a name the heir never had.
- **The sand was not sand.** The gold ground in the heir's time was the grass: the dry-season colour was a sandy gold, and the heir's time lands in late summer. Dry grass is now a dull olive straw, and summer dries it less.
- **The tide only takes what you put down.** It was taking the game's own dock, where the ships unload ("The tide took 7 blocks"). The dock, roads and buildings on a lot are left alone.
- **A Life on the Island:** your own person is no longer asked to name a curador "until you are twenty-five". That question is for the heir.
- **On a phone held sideways:** story panels taller than the screen lost their title and first lines off the top, and the corner ornament floated mid-panel. On short landscape screens the text and the choices now sit side by side, so the whole panel fits. The title menu now stays clear of the iPhone status bar (Continue was hidden under it) and scrolls instead of squashing its last rows together. Only one button looks chosen at a time (an old highlight stayed on an earlier button).
- **Installed copies update:** the cache name is `esmaru-v1.12.11-202612090516`.

# 1.12.10 — Two Voices: the sisters' performed score

- **Seven complete pieces.** Kept the small Keilan childhood tune and developed each theme into six eight-bar chapters, including a new reaching variation, quiet middle, fuller return and coda. Hesa and Tavi keep distinct voices; the captivity ending is withheld, the shared ending is earned, and the road theme reshapes the learned lute into their own pulse.
- **More expressive sound.** Soft breath attacks, warm struck wood, delayed vibrato and restrained bowed counterlines. Finished performances add phrase breathing, a close chamber and measured mastering, with quieter captivity and hearth pieces. All music is original modeled sound; historical notes distinguish period inspiration from invented Keilan repertoire and narrative musical coercion.
- **Listen to Two Voices.** The sisters' collection has all seven audio editions, an album sequence, seeking, volume and downloads. In the game, recordings use the existing music controls and one-track phone decode; the expressive live score remains available when a file cannot load. Audio caches on use.
- **Claude's 1.12.9 update is included:** graphics recovery, reduced house memory and Report a bug are preserved.
- **Installed copies update:** the cache name is `esmaru-v1.12.10-202612090351`.

# 1.12.9 — When the phone runs short, and a way to tell us (build `esmaru-1.12.9-202612090306`)

- **The blue screen after a killing on iPhone.** When an iPhone runs short of memory, Safari can take the 3D graphics away from the page. The game never rebuilt them, so the world disappeared behind the canvas's sky-blue backing colour while the text stayed, and the next heavy step (opening the Build Book) crashed the page back to the title. Now, the moment the graphics are lost, the game saves and reopens the same world by itself, tells you it did, and on a phone steps the graphics quality down one notch so it does not keep happening.
- **Less memory for the island houses.** The Keilan round houses and the other cached house shapes were kept as plain lists of numbers, about 70 MB on the First Light island. They are kept at half that size now.
- **Report a bug.** The game now keeps a record, on your device, of every error (with where it happened in the code), what happened just before it (scenes, fights, the Dark Path, menus, controller connects, failed saves, long freezes, lost graphics) and the last messages on screen. If the game dies while you are playing, the next start notices and offers to send what happened. "Report a bug" is in the pause menu and on the title screen: it shows the whole report, lets you add what you saw, and sends it as an issue on the game's GitHub page (opened ready to submit), through the share sheet, or by copying it. The report includes the controller check, the device and the game's state. It holds no names and no saves. For a controller problem it also shows what the new Home Screen controller recovery (1.12.7) did: whether the game is running as a Home Screen app, how many times it woke the controller and why.
- **Installed copies update:** the cache name is `esmaru-v1.12.9-202612090306`.

## 1.12.8 · The song before the kitchen

- Re-centred the sisters’ score on a small, childlike Keilan melody: five notes, repeated cells, a three-beat lilt and answering phrases.
- Made the Castilian influence imposed and audible in captivity: rigid lute attacks against the native rhythm and a cadence that interrupts their ending. Later versions keep a memory of it or reshape it by choice.
- Kept all seven story-linked arrangements and documented the difference between the fictional score and historical evidence.

## 1.12.7 · A Table of Their Own

- Continued Hesa and Tavi’s story through their separate plans, a physical walk and supper with the Moss family, and a new tune they choose how to share.
- Added paid daylight interpreting with Hesa, personal food/coin accounts, privacy from work, illness-related work refusal and witnessed copies of freedom; choices and accounts persist in saves.
- Wrote distinct childhood/household memories and optional mainland comparisons using historical sources, survivor interviews and clinical background. See `docs/research/captivity-and-survival.md` for evidence and period limits.
- Developed all five character themes into 32-bar arrangements and added two family/new-tune pieces, using modeled lute/breath voices and restrained percussion.
- Added Home Screen app controller recovery after foregrounding, BFCache restoration and trusted taps, preserving mappings and requiring held inputs to be released.

## 1.12.6 · Hesa and Tavi: Two voices

- Continued the sisters’ existing story with personal dialogue that remembers freedom, captivity, the Moss reunion and marriage circumstances; added conversations about them with Inés, Battista, Fray Tomás, Tobin and Soren.
- Hesa’s **Words Kept**: record three testimonies over separate days, with trust consequences for altering them and a correction path.
- Tavi’s **The Other Half**: hear each sister’s part, reunite them with their family, then listen with both nearby. One-time trust/vocabulary rewards and once-daily company.
- Added progress and navigation to the campaign book/story journal.
- Added five original character themes to the shared score, with individual phrases, an incomplete captivity arrangement and a completed home duet; preserved danger priority and existing mix controls.
- Rebuilt the playable bundle and versioned the offline cache. See `docs/research/two-sisters.md` and `tests/sisters-story.cjs`.

# 1.12.5 — The tide, the old houses, and a harder first meeting (build `esmaru-1.12.5-202612082352`)

- **The tide.** The sea now rises and falls twice a day, about 50 minutes later each day, with big tides at the new and full moon and small ones at the half moons, as on the north-east coast of Tenerife. At high water the sea floods the low beach; at low water it pulls back and bares the first step of the sea bed, and the rock pools can only be worked then. Anything you build or set down below the high-water line is warned about when you place it and again as the tide comes in. If the sea stands over it for half an hour it is washed away. The canoe and the wet band on the sand follow the water.
- **The sea runs to the horizon.** Far water used to fade into pale haze and then stop. It now fades into deep sea blue, and the sky below the horizon is drawn as open sea, so the coast looks out over water to a clean horizon line.
- **Black sand and callao.** The coves are black volcanic sand with banks of rounded dark stones, as the coast was in the 1490s. The golden sand of Las Teresitas was shipped in from the Sahara in 1973, so it is gone.
- **Each people looks like where it comes from.** Settlers, English and French people used to share one random pool (any skin from palest to darkest, any hair colour), and the Keilan were five shades of dark brown. Each person now gets the looks of their people, set from research into why people from different places look different (sunlight and skin, the northern light-eye and red-hair variants, coiled hair under a high sun, nose width and humid air, limb length and heat, and isolation). The Keilan, like the real Guanches who came from Amazigh North Africa, have olive-brown skin and mostly dark hair and brown eyes, with a fairer few. Castilians are olive with dark hair. Arkaitz the Basque is fairer, with light eyes. The English are fair, often freckled, with many light eyes and some red hair. The French sit between. Battista is Ligurian, Samuel Sephardic. The Granadans are olive to tan with dark, curly hair. The mainland peoples keep their very dark skin and coiled hair; the savanna Ndasaro and the Senegambians are tall and long-limbed, the forest Tálowe have the widest noses, and the Hirombe are shorter and sturdy. Everyone still has their own face within their people, grey and white hair stay, and children inherit from their parents. The research and sources are in `docs/research/peoples-appearance.md`.
- **The sledgehammer knocks down whole houses.** Aim it at a house you built, a town house, or one of the old Keilan round houses, and it asks first. It names who lives there; pulling down a lived-in house costs you with the Originals and is remembered. It also breaks the stonework of ruins and old walls, a few stones at a time, and you keep some cobble.
- **The Build Book with a controller.** A on an entry shows it; A again on the same entry uses it. Tools like the sledgehammer start at once; for plans and props the focus jumps to the button on the right page. With a hand tool out, Y uses the tool instead of the nearest Interact prompt.
- **First contact is a real conversation.** The first meeting in First Light is now five scenes. The Originals start with the slave raid seven summers ago (eleven people taken from this coast). Mira or Bram Vale explains why they speak Castilian: their father was sold in Seville and brought back as a ship's interpreter. Then comes whose ground this is (winter grazing, a shared spring, the captain's ceremony on the beach), then the terms of a guest, and then the parting. What you say changes how they stand with you. You can leave and come back to finish it.
- **Claiming land is no longer just a button.** Claiming a household's field now reads the paper aloud to them, and they answer it. If you go ahead, the family comes to stand on their field by day, pulls up your stakes, and blocks building there until you drive them off, send for a writ from the Crown, or withdraw.
- **Two sisters on the boat, coming home.** Hesa (24) and Tavi (21) land with the company. A ship from Lanzarote took them from this island's goat cliffs as children; they grew up in a kitchen among island captives, speak a rusty child's Keilan and a kitchen's Castilian, and dress as Castilians. The founder bought them in Seville to interpret without knowing which island they came from; they know it is home the first time they hear the Keilan speak, and Tobin and Soren Moss know them as the cousins and granddaughters who went missing. What happens depends on you. Freed (First Light): they teach you Keilan words, interpret after two days, and their family's reunion is joy; after it they sleep at their grandfather's fire and still work for the company by day. Held (Dark Path): they will not teach, you can force one to interpret for a day, Fray Tomás reads you the Pope's bull, and their family demands them back and comes for them in the night unless your door is barred. Calling one your wife makes everything harsher. A freed sister who trusts you can marry you before the friar and her grandfather's fire, making you kin to the Moss hearth; on the Dark Path one can marry you to free her sister, which the Keilan call a price, not a marriage. History checked: docs/research/two-sisters.md.
- **The claim when nobody can translate.** With no interpreter nearby, claiming a field used to turn into the gesture greeting, and if the owner stood five or six steps away nothing opened at all. The owner now comes up to you, and with no interpreter the charter is read in Castilian to people who cannot understand a word of it, as claims were read on these islands.
- **A killing no longer turns the screen black and white.** The first deaths still slow time and bring the card about who they were: who will wait up for them tonight, who will set out two bowls out of habit, the work nobody will do in the morning. Each killing after that weighs less: the slowing, the card and the music get shorter, until after four or five there is only the blood on your hands. Days without killing bring some of it back.
- **Camps and props stand on the ground.** On the smoothed ground, camp posts, beds and crates were drawn floating. Their legs now reach down to the ground drawn under them.
- **Fewer reloads to the main menu after a fight.** Every fight with an adult kept a full copy of the world for the Dark Path, and the copies were never let go until the story turned. On a phone with a large world this could run out of memory and Safari reloaded the page. Only the newest copy is kept now.
- **Installed copies update:** the cache name is `esmaru-v1.12.5-202612082352`.

# 1.12.4 — The heir's island is eighteen years on, and the controller reaches it (build `esmaru-1.12.4-202612081807`)

- **The Dark Path heir no longer starts at the landing.** Eighteen years on, the shore cargo still waited to be unloaded and first contact still watched from the trees. Every heir start (the Dark Path, A Life on the Island and First Light) now saves with the landing, first contact and the place at the fire lived, and loads that once, before the founder's fever and the handover. Worlds already in the heir's time pick it up the next time they are saved and loaded.
- **The heir questions work with a controller.** The panel sat above the title screen, so the d-pad kept moving through the title buttons underneath it. It now takes the d-pad and A like any menu. Checked with a controller through the whole start: title, every question, the years panels, the succession film (A skips it), Toma's question, then walking with the left stick.
- **Save points are in the pause menu again.** The pause menu Start and Escape open now is the newer hub, and the save points button had only been added to the old pause panel. It is in the hub now and opens the list of save points.
- The heir start could run twice when the save store was busy: the store's wait for writes now gives up after a few seconds (reads come from memory, so loading in the same page never needed it).
- **Installed copies update:** the cache name is `esmaru-v1.12.4-202612081807`.

# 1.12.3 — The Heir’s Time after First Light (build `esmaru-1.12.3-202612081559`)

- **The Heir’s Time can follow First Light.** Starting The Heir’s Time now asks first which story came before. The Dark Path start is unchanged. After First Light, you choose what became of the terms with the Keilan (they held, or they wore thin), what was spoken in the town, and who the heir is. The founder’s first chapters are set as lived (the landing, first contact, the first account and the place at the fire), the founder dies of the coast fever, and First Light’s own handover runs: eighteen years, the ships, the burials, and you play as the child. The years panel tells what the terms and the tongues came to, and how the Keilan regard you follows from it.
- The years panel names the child who was still at the breast, instead of always saying “his daughter”.
- Building in an heir’s world no longer brings the First Light “unasked ground” scene meant for the first days.
- Save points and world saves made in The Heir’s Time are named “The Heir’s Time”, whichever story came before.
- **Installed copies update:** the cache name is `esmaru-v1.12.3-202612081559`.

# 1.12.2 — Crews that build, First Light that remembers, save points (build `esmaru-1.12.2-202612081535`)

- **Crews build.** A hired crew now really builds, at normal time and through the night, until the building is finished. Villagers who have to walk a long way to a site no longer give up when the path is long: they walk it in stages. Villagers busy with the story (the landing company, a guide or a scout) are not hired away from it.
- **First Light remembers what you do before you ask.** If you start building on the shore before you have met the Originals, or before the housing talks have begun, an Original comes to ask what you are doing. You can stop, offer bread, or carry on. Each choice changes how they stand with you, whether their people will work on your crews, and what is said when you do meet. Drawing water from a well in their village before you have spoken to anyone is noticed: by a witness on the spot, or the next day. Amends can be made with bread.
- **More room for saves.** Big saves and pictures now live in the browser's larger store (IndexedDB), compressed, instead of the small one. Existing saves move over on their own. The worlds screen shows how much space is used and can back every world up to a file and restore it.
- **Save points.** Every save by hand keeps a save point: the whole game at that moment, with a picture of it. The worlds screen and the pause menu list them, and choosing one takes you back to that moment (where you were is kept as a save point first). There are 15 save points across all worlds; when they are all used, saving asks you to overwrite one, delete one, or not keep a point this time. Save points and world saves are named after the story chapter you are in (First Light · A place at the fire, The Dark Path · …, The Heir’s Time, A Life on the Island) or, with no story, after the mode.
- **Killing someone no longer overloads the game.** The heavy minute after a death drew a full-screen SVG blood filter and a CSS filter over the 3D canvas every frame for a minute, which could run phones out of graphics memory and reload the page. The colour now drains inside the renderer, and the blood is drawn once as a picture. It looks the same. Only one decoded music track is kept in memory.
- **Installed copies update:** the cache name is `esmaru-v1.12.2-202612081535`.

# 1.12.1 — Animal life, sounds and building shifts together (build `esmaru-1.12.1-202612081338`)

One release holding three lines of work that had been apart: the 1.12 recorded sounds, the 1.11.2 building shifts and plant life from `main`, and animal life 1.11 with its fixes.

- **Animal life:** ship cats, ship rats and rabbits arriving by era; real sizes, ages and families; island balance; pets and the four strays redrawn; staged skinning by each animal's real method, and what the carcass is used for.
- **Fixes:** sleeping on a controller reaches the morning instead of dropping to a menu. Castilian houses no longer get a second, old roof and empty window frames. Stone walls, terraces and ruins are drawn as rubble with ragged tops and broken ends instead of blocks. Path junctions and bends are drawn smooth, and a walked path carries straight on from the end of an old one.
- **One closing file:** the main script now closes in `source/main/056-close-and-service-worker.js`, loaded last, so plant life, recorded effects and animal life all run inside the game.
- **Installed copies update:** the cache name is `esmaru-v1.12.1-202612081338`.

# 1.12.0 — Recorded effects and menu feedback

- Add 50 researched, locally bundled recordings (102 slices, about 1.28 MB) for wildlife, movement, water, insects, material/weapon contact and menus. Individual source descriptions, licenses and historical limits are in `docs/AUDIO-RESEARCH.md` and `game/audio/sfx/MANIFEST.json`.
- Connect nearby cats, dogs, pigs, hens, donkeys and vocal wildlife to positioned audio. Rabbit movement and rat feeding have state/distance checks; nocturnal species stay time-gated. Unsupported/extinct exact voices are not invented.
- Terrain selects grass, stone, timber, sand, gravel/picón, mud, leaves and wading; quiet/crouched and sprinting contacts have different levels, with a separate grass running recording. Actual hand splashes support swim strokes; recorded sea bubbles support dives.
- Preserve weapon identity through combat events, separating soft-body, wood, pottery and metal contact. Add recorded woodworking, stone impacts and weapon swishes.
- Add separate quiet focus and selection sounds for pointer, keyboard and controller menus; deduplicate global/local click handlers. Respect master mute and work on the paused/title menus.
- Add two-at-a-time loading and a 12 MiB decoded-sample LRU; retain immediate existing fallbacks while samples load. No delayed replay of world actions. Precache the compact effects for offline play and update the PWA build tag.
- Restore readable soundscape source under `source/soundtrack/`, built by `build.py`; reproducible asset cuts and checksums live in `tools/`. Sound credits and research are linked from Sound balance in Settings.

# Esmaru changes

## 1.11.2 · Building shifts (build `esmaru-1.11.2-202612080422`)

- **Building shifts: with a crew, the crew supplies the materials.** On any building site (not only homes), in every survival world (all story modes, and Empty Sandbox with Creative off), Y offers a shift panel. An eight-hour shift fast-forwards the real world simulation the way sleeping does. Your hired crew works the shift with you at any hour: crew members far across the island meet you at the site, everyone walks out to fell trees or cut stone, and they haul it back and build. Each haul brings enough to keep pace with the shift's work, so a crew shift never needs materials from your bag. Felled trees and quarry pits stay in the world. While you work, villagers walking past no longer accuse you of following them or take offence at being stared at, and a scuffle between two villagers nearby no longer stops your shift; anyone actually fighting you, or any damage you take, still does. If there are no trees or stone within reach, the end-of-shift message says so. Outside your shifts the crew keeps its usual hours (6:30 to 18:00). Helping in normal time, or building by yourself, still uses real materials. Homes keep their one-game-day rule. Creative is unchanged.

## 1.11.0 · Plants (build `esmaru-1.11.0-202612072032`)

- **Each island plant moves like itself.** Dragon tree and cardón stay stiff. Pine needles and palm fronds take the gust. Laurel leaves flutter. Heath, rush and wheat whip. The bend is in the existing instanced shader, and it follows the wind and storms the game already has. People and animals still push through the low plants.
- **The woods sow themselves.** Pine on the wind, laurel and dragon and palm and sabina and fig by birds, cardón and tabaiba by bursting capsules, heath and tajinaste by dust, bracken by a short rhizome, darnel from the wheat. Seedlings are small at first and grow over game years. They will not take roads, buildings, fields, or ground you have cleared. Goats eat the palatable seedlings; a goat shut in the pen does not. Old saves have no `plantLife11` field and load unchanged.
- **Nothing from after 1492.** Prickly pear, agave, tree tobacco, fountain grass and eucalyptus are not in the game. Notes and sources: `docs/PLANTS.md`, `docs/INVASIVES.md`.
- **Installed copies update.** Cache name is `esmaru-v1.11.0-202612072032`.

## 1.10.2 · Faster start (build tag `esmaru-1.10.2-…`)

- **First visit uses about 40% less data.** Measured on a fresh browser: the server sent 14.8 MB before, 8.6 MB now. The offline install used to download the two biggest game files a second time (`cache: 'reload'`); it now reuses the copies the page just downloaded and only re-checks everything else.
- **Faster to the title screen.** The 13 opening-story pictures (780 KB) now download just after the title screen appears instead of competing with the game files during startup (title needs 5.5 MB instead of 6.3 MB). If First Light is started immediately, they start downloading straight away.
- **Installed copies now update.** The offline copy only refreshes when the build tag changes, so the earlier loading-screen change never reached home-screen installs. `python build.py --release 1.10.2` now stamps a new tag everywhere; do this for every published change.
- **Removed 53 KB of code that could never run.** 55 functions had been completely rewritten later in the file without the rewrite ever calling the earlier version. Each was removed only after three checks agreed: code analysis showed nothing could reach it; a recording of the game running all five modes showed it never ran; and its final rewrite always takes effect at load. Each emptied function keeps a one-line note saying where the working version lives. Kept on purpose: `toast`, `panel70` and four others whose early versions do run during loading, nine whose rewrites only happen in some situations (mostly sound fallbacks), and nine that other code holds on to.
- **One-command test:** `node tests/smoke.cjs` starts the game in a real browser in all five modes and fails on any error.

- **Loading screen.** While the game downloads (about 6 MB on a first visit), players see one of four new island pictures (`game/images/loading/`, chosen at random; only that one downloads) with the title and a moving bar. After 8 seconds it explains that the first visit is the slow one; after a minute it suggests reloading. It fades out when the title menu or the "can't run 3D" message appears.

## 1.10.1 · Tidy (build `esmaru-1.10.1-tidy1`)

No gameplay changes. Saves are untouched.

- **One start page.** `game/index.html` is the game. `play-esmaru-v1.html` and `play-esmaru-v110.html` are now tiny redirects to it (they were full duplicate copies). The installed-app start page is `index.html`.
- **Removed 14 old redirect pages** (`play-esmaru-v13.html` … `v191`, `play-v1204` … `v1207`). Bookmarks to those old version links will no longer open the game.
- **Smaller install on phones.** The offline cache no longer pre-downloads the soundtrack listening/research pages or the photo-face library (`vendor/face-*`, about 1 MB). The face library still loads and caches the first time someone uses "Make me from a photo".
- **Phone audio integrated.** The smaller mobile audio is in `game/audio/`; `soundtrack/recorded-manifest.js` is regenerated from `audio/music/current/manifest.json` (only hashes/encoding notes changed; same files and playlist).
- **New cache name** `esmaru-v1.10.1-tidy1`, so installed copies drop old cached files (including original-quality music) and pick up the above.

To build: `npm i -g esbuild` (or set `ESBUILD`), then `python build.py`.
