# Unreleased — Time caves (easter egg, part 1)

- **Eight time caves.** Each island has eight caves cut into its cliffs at fixed places for its seed. If the island has too few cliffs, a small basalt knoll is raised on open ground and the cave is cut into that. No cave sits in the founding vale, and trees in a cave's way are cleared. Inside, rough basalt bulges from the walls and roof, with drips. Near a cave, fog thickens, a pale mist drifts at the edges of sight, and a faint hum comes up. Walk deep inside and the cave gives a six second vision, usually of the spot you stand on, sometimes of somewhere else on the island. Then it hands you back where you were. Once the vision has shown, it will not show again until you leave the cave and come back.
- **Three times.** *Now (2026):* the modern city from the reference photographs of Canary cities, with slab towers with balcony bands, the twin grey towers, the round tower with its blue crown, seafront hotels, beach umbrellas, palms, roads, cars, buses, people with phones and suitcases, a turning crane and a plane. The buildings carry the vision's own sun: lit and shaded faces, dark undersides on balconies and rings, glass that reflects the sky, framed windows with sills and mullions, and shopfronts with doors, sign bands and striped awnings that shade the glass. The sea runs out to a hazy horizon. At night windows light up at random, shopfronts glow and street lamps throw warm pools on the ground. *Two million years ago:* pine and laurel woods, dragon trees, a giant tortoise and a giant lizard, and a smoking volcanic cone. *Far future:* you are swimming in open sea with the island gone, among dolphins, a whale and shearwaters.
- **A vision is its own place.** The island's sun shadows, night dread fog and sea-fog weather stay out of it, so a vision is never drowned by the weather you left behind.
- **Story and mechanics unchanged.** Visions do not change the story, inventory or time. The count of visions seen is saved (`timeCaves112`); old saves load unchanged.
- **The caves are sea caves.** They are cut by the waves into layered rock at the shore, after the reference photographs and what is known of real sea caves (docs/SEA-CAVES.md). The headland round each cave is one rounded rock surface made from the island's own ground, with no block steps. It has beds of dark basalt, yellow tuff worn into honeycomb and pale ignimbrite, with a red baked band under a lava flow. The sea's bands run up the rock as far as the surf reaches. The floor is sand, with fallen slabs and cobbles. Light comes from the mouth and a skylight with a ladder up through it, the sun only where it can reach, and the eye takes about a second to adjust going in. The swell runs into the gully in sets, booms and throws spray. Each cave is built the first time you come near it.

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
