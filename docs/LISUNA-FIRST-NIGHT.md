# Lisuna • A place at supper

[S] The author’s story and docs/LISUNA-OPENING.md establish the birthday, the hungry friend’s silence, the signal, the approach of the ship and Lisuna’s limited Castilian. Her mother knows more than Lisuna does. Keep the fates of her father, siblings and Aulinai out of this chapter.

[S] The [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#geometry) defines additive morph displacements before skinning. The [Apple face anchor reference](https://developer.apple.com/documentation/arkit/arfaceanchor/blendshapelocation) separates blink, jaw, brow and mouth movements. No performance capture or speech recording is supplied yet.

[G] The fitted head uses hand-authored landmark masks and paired expression controls. The eye surface and lip seam are painted, so shaded lids and mouth interiors accompany vertex deformation in game. Dialogue uses a temporary syllable envelope. No claim of phonetic sync.

## Playable opening

[G] Select The Story. A, B, Escape or a tap skips the first film and goes on to campaign setup. Every way out of the film begins Lisuna's act (Jessie, 23 Dec 2026: "when I start the game, it starts as Mateo again ... we literally have the whole first 3 days as Lisuna"; until then B dropped her whole act). To leave a stretch of it, use Skip checkpoint on the pause screen. The island loads after the sisters question. The opening checkpoint holds a pending mission. Loading it restarts supper. The final warning is saved at dawn, before normal gameplay as Mateo.

- Saving half the bread lets Lisuna offer it to Aulinai. Aulinai still knows their childhood rule for sharing but cannot eat it.
- Telling Ralena changes the parting words and the lamp at the return. Lying makes Lisuna’s mother wait without knowing where she went.
- Answering the two knocks slows the three surf windows. Whispering makes Aulinai recoil.
- B or C crouches. Each crossing while standing or moving in a lull costs one alert. Two alerts fail the section. Crawling trades time for certainty.
- Listening unseen and warning the households reveals the boat’s landing. Otherwise the warning mentions only the sail. Going home silently preserves Ivo’s account. The first understood meeting draws its opening words from this state.

## Performance direction

[G] English represents Keilan here. Preserve Aulinai’s silence, except for “You cut it.” The first line about the smaller piece starts as a complaint and ends in a smile. The same smile should almost return when she divides the bread. On “You remember,” let the first word out on an exhale. On the beach, “Mana” should be barely audible. The warning should come out quickly enough that Mother has to ask which beach. The lines in quotation marks are spoken, the rest are direction or internal narration.

## Later dialogue draft, outside the playable opening

[G] On the first return to the spring, a woman who came to fetch water has moved the teaching tablets into a dry niche. If Lisuna warned the households, the woman asks, “You saw them first. Where can the little boats come in?” If Lisuna stayed silent, she says, “Ivo counted the men. I need to know who counted the boats.”

[G] Lisuna can show her the second inlet if she learned it, admit she lost sight of the ship, or falsely name a farther beach. A false warning can buy Lisuna a private route home at the cost of drawing helpers away from the spring. Track the witness and what she heard, separately from faith or allegiance. Existing household dialogue should remember who came back with the tablets.

## The ravine and the first strand

[S] Author direction, see also LISUNA-OPENING.md. Lisuna follows her starving childhood friend Aulinai, nineteen. After Lisuna leaves, Aulinai rushes at the crew. Gil and the others kill her while Mateo is elsewhere. They move the boat. Nobody tells the player. The body is an optional discovery.

[J] Jessie, 25 Dec 2026: Aulinai gets one line out. She looks at Lisuna’s hair where it stops, and says “You cut it.” (*Si kesilka.*) What looks like rope round her other arm is Lisuna’s own braid, cut the day Aulinai went missing; Lisuna finds that out only at the first strand. See HAIR-AND-LOSS.md. Everything else about Aulinai stays silent.

[G] The actors use the cinema117 cast and the island renderer. Pursuit runs on an approach found with findPath. The player uses updatePlayer with terrain collision and the quest compass, chevrons and diamond. Push the stick or hold W to run. The marker freezes at the last sight of Aulinai if she gets away. Following the surf still leads to the beach. Losing her removes the bread and recognition exchange.

[G] From cover the right stick or a drag pans the view. The crew approaches in the cinema117 longboat. Álvaro notices Lisuna and directs Gil away. Stay low and keep watching the boat for four seconds after that to learn their next landing. Standing exposes her. The player can retreat but cannot charge the boat. Three failures at the crossing unlock an optional retreat without detailed knowledge.

[G] Mateo's cargo mission starts when unloading begins. Canceling the action returns to the last remaining load. The third interruption offers crew assistance. His first contact conversation requires an answer at each step. Map pins and ambient interactions remain optional.

[G] On island generation, select a separate walkable ocean shore near the canoe. The site is saved on shore18. The player has to approach it for the body to appear, then get within reach with a clear line of sight to see the description. There is no quest marker here. The native death system owns the remains, including handling and burial. Her date of death stays the landing day. The discovery text changes after two days. The killing is offscreen.

Run tests/lisuna-night.cjs with SECRET=1 for the noisy route, LOST=1 for losing Aulinai and retries, or SHOTS=1 to capture selected rendered frames. The shore check moves the player directly to the chosen location after the virtual Xbox run.

## Movement during pursuit

[S] The existing motion measurements use IMG_2428 and IMG_2431 for the low stance and IMG_2423 for knee and arm timing.

[G] Press B to crouch. Feather the left stick to sneak or push fully to run low. The faster stride extrapolates from the measured walks. Shoulder swing, knee recovery and footstep timing follow travel speed. Free arms get extra clearance at the waist. Deliberate contact poses such as grappling and carrying keep their own choreography.

Run `node tests/low-run.cjs` for elbow and wrist checks on both rigs. Set `GAIT=1` for the virtual controller run in `tests/lisuna-night.cjs`.

[S] The movement sources above describe separate stances. The existing fight clips in 039 use a positive left roll for outward motion, while the two imported rigs have the left shoulder at negative X. Compare the guard, cross and hook elbow positions in chest space before changing the choreography.

[G] Ease between the captured stances over roughly a quarter second, keeping the supporting leg under the body. Follow the same easing with the pursuit camera. The gameplay crouch flag still changes on press.

## Arm clearance in motion

[S] In 039 the guard and strike study records positive left roll as outward. In 040 the lift reference at 51.3–59.3 s supports the legs on the left shoulder and leaves the right hand free. The rig uses negative X for the left arm. Before correction the hook brought Álvaro's forearm to within about 2 mm of the torso axis in a chest-space sample. The running offsets also bent an elbow past straight during a lift.

[G] Convert the affected fighting clips once during registration. Keep the guard near the face and limit how far the hook and heavy swing wind back. During a shoulder carry the free hand follows the measured walking rhythm with a smaller swing. Lift and set-down clips control their own hip drop in third person.

The low-run test samples both rigs at 101 points in each combat or carry clip. It checks the projected elbow-to-wrist segment against a 19.5 cm radius around the torso axis. This is a regression check for gross crossings. It cannot detect every skin or clothing overlap.

## The lamp and the watch

[S] The author's direction keeps Lisuna playable beyond the first beach. LISUNA.md gives Ralena's work as keeper of names, Asha as a weaver, the lamp kept for people coming home and the restriction on speaking true names. The existing contact18 system places Ivo on the path above the second landing. The crew kill Aulinai out of sight. Her fate can only be discovered on a later visit to the first strand.

[G] Follow the route home with Lisuna, decide whether to keep the guide light, talk to Ralena about who is missing, then carry word to the weaver and reach Ivo before the rowers land. In the last stretch, use the cover of the slope. The two knocks belong to the girls. A reply from a lookout is no proof of Aulinai's fate. The player's choice about the light changes what the household can do for her.

## The first oar

[G] Hold the view at the second landing before offering the change of perspective. The film plays at 0.8 speed with pitch preservation. After the film the first thing Mateo must do is climb back to the watch. Ivo's presence changes the prints. Keeping the cord leaves an ochre thread. Mateo can conceal the tracks or order the men to stay back. Gil's regard, the campaign record and Ralena's response remember his decision. An older save without a completed vigil keeps its old landing.

## The eighteenth supper • current staging

[S] Jessie wants about four minutes of seated play. Optional conversations and food belong to the supper. On 25 December Jessie took the table out: “make them eat on the ground sitting cross cross”. Everyone sits cross-legged on goatskins round a rush mat (docs/SUPPER-ON-THE-GROUND.md). The neighbors leave until only Lisuna and Ralena remain. Lisuna asks what her father looked like. Ralena ends the discussion with “Enough, Lisuna. I’m not speaking about this.” Then “He left us.” Ralena is grieving. Her husband was killed before Lisuna was born. The memory belongs to Ralena alone. Lisuna can only hear the words, including the later slip about his capture.

[G] At the Reed House, use the right stick, arrows or a drag to look. Aim at a face, food or Aulinai’s bowl, then use A, Y, RT, Enter, E or the touch action. When Dara says “Lisuna. Open your hand.”, LT opens the left hand and RT the right (Q and E, or a tap on the words); after that Y eats one of the two crisp ends out of her palm. Conversations use English subtitles. The original bread decision follows at four minutes. After the knocks Aulinai appears alone. The second half of their familiar greeting comes late. Play the return to Lisuna’s view into the run without a confirmation.

## What Ralena sees

[S] Jessie asked for a playable camera during Ralena’s coastal memory, at night in fog. Her husband died before Lisuna’s birth. The Castilian cuts his throat. Ralena freezes, then runs toward him as starving Pale come in along the strand. Her sister and her sister’s husband pull her away. Her sister has since died. The event belongs to Ralena and the audience. Keep Lisuna’s uncertainty about her father. The source is the seven original performances in ralena-ptsd at f0cd69e and the story notes in LISUNA-HANDOFF.md.

[S] Jessie chose the order on 20 December. Lisuna asks about her father. Ralena goes quiet. The audience sees her memory. Only once the scene returns to supper does Ralena cut Lisuna off.

[G] Ralena recognizes the half smile. At 215 seconds Lisuna asks “What did my father look like, Mama?” Let the question hang. At 219.25 the words leave the screen and the music falls away. Ralena starts to raise her hand, then stops. At 223.82 the supper clock holds for the 82.05-second coastal memory. Match the raised hand when we return. It drops on “Enough, Lisuna. I’m not speaking about this.” Then “He left us.” Lisuna hears her mother’s refusal and never sees how her father died. Keep the original 240 seconds at the table.

[G] The close view conceals the wound behind the bodies. Costumes use the game’s own Keilan dress system in 012 and the Castilian plate in 047. The Pale wear the clothes of the people they were. Sister and brother-in-law exist only in the shot queue. Avoid recording deaths or spawning present-day relatives. No flashback dialogue is transmitted to Lisuna. The first landing remains on a separate timeline.
