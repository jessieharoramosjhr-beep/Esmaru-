# The crawl from the landing (CRAWL16)

Module: `source/main/055zzzzz-landing-crawl.js`. Test: `tests/landing-crawl.cjs` (shots in `qa/landing-crawl/`).
Music: `docs/NIGHT-SCORE.md` (NIGHT16). Sounds: `game/audio/sfx/night/CREDITS.md`, `game/audio/voice/lisuna/CREDITS.md`.

Tags: **[S]** sourced, **[G]** a game inference from sourced facts.

## What Jessie asked for (22-23 Dec 2026)

- "I don't like the part when you have to sneak away. I feel like it's really confusing and I don't like it. And I would
  rather just like have it be like you use the joystick to get away, like actual like gameplay, the way that you do."
- "I want her to, like, literally, like, be on the ground, like, crawling away, like, scared as hell, like she's heard
  the stories."
- "I want her to be like scared, but also a little bit mad. Like she's heard the stories, she knows that it exists, but
  she never thought that it would happen to her."
- Music for the scene, and "special, like, sound effects or music specifically for when she sees the boat." "That scene
  should feel scary for the player."

## How it plays

1. **The tide line.** First person, standing. Aulinai's prints go into the water (or, if Lisuna lost her in the woods,
   the surf brought her out here). The tide cue builds; on its cut (12.5 s) the ship's lamps and a boat come up out of
   the dark, rowing in. The boat cue hits; a creak carries over the water. "They're here." (Keilan). The choice: *Get
   down* (A). If she does nothing, her legs fold by themselves at 10.5 s.
2. **The drop.** The view falls from standing to the sand, "Don't look. Don't look.", and turns from the sea to the
   trees. The crawl's music starts: a low bed and a tension layer.
3. **The crawl** (a leg of the island's travel system). Left stick, slowly; her eyes about a hand's breadth over the
   sand; her hands claw into view in turn; A does not jump and B or C cannot stand her up. The compass marker shows the
   trees. Each pull drags sand (a recorded hand in wet sand), her breath every few seconds, her heart under it all.
   - The boat comes in behind her, oars and creaks, and lands about 27 s after the lamps.
   - Ashore, Álvaro waits at the water and two rowers hold the bow; **Gil walks the beach with a lantern held up**,
     out and back and side to side. Its light is a pool of a few metres round him.
   - **Exposure:** a fast crawl is heard within about 10 m of them (a slow one is covered by the surf and the oars);
     moving where the lantern lights her, while Gil is looking her way, is seen fast; lying still lets it fade, unless
     the lantern is right on her. Gil looks left and right as he walks, so the light on her is readable: wait for him
     to look away or walk off.
   - **The call:** at 55% exposure Álvaro calls "¿Quién anda ahí?", Gil turns and comes towards the sound, her breath
     catches, a crossbow is cranked. She has a second to go still (a startled player lets go of the stick), then must
     not move 25 cm before 4.5 s are up. Then the light goes back down the beach: "Mama…".
   - **Caught:** moving while called, or the exposure reaching full. Álvaro: "¿Adónde vas?". The failed scene (Álvaro
     over her, reaching down; Gil holding the lantern on her): retry from the sand (the boat already rowing in); after
     three tries, a skip to the trees.
   - **Watching:** lying still, facing them, out of the light, for 4 s: she sees where they mean to take the boat. That
     is the warning she brings home (the old watch from behind the tree did the same).
   - Her lines come with the crawl: "They'll chain me." (with chains on the boat), "They took my brother and sister.",
     "They won't take me." (with the rage cue), "Ancestors…" when the light nearly has her, "Go. Go." near the trees.
4. **The trees.** Bark at her back, shaking; the safe cue; then the night's own choice (warn the households, or keep
   the trail secret), and the walk home starts where she reached the trees, to the run's music. The trees are picked
   on the path the walk home takes (055zzzb's `homeward`, which is re-planned where the ravine path drops further
   than she can climb back), 12-22 m of path up from the shore, under a tree's crown.

## Research

### The crawl
- [S] The low crawl gives the lowest silhouette of any way of moving; it is used where cover is under about 30 cm high
  and being seen would mean being stopped, and it is the slowest way to move. US Army FM 21-75, *Combat Skills of the
  Soldier* (1984), ch. 3, superseded by FM 3-21.75 (2008), and the soldier's manual task "Move under direct fire"
  (STP 21-1-SMCT). [FM 3-21.75 at the FAS archive](https://irp.fas.org/doddir/army/fm3-21-75.pdf);
  [the task summary](https://www.armystudyguide.com/content/SMCT_CTT_Tasks/Skill_Level_1/0713260502-sl1-move-under.shtml).
- [G] Lisuna has no drill; she crawls the way anyone does when terrified: belly down, chest and head up just enough to
  see, the arms reaching and pulling in turn, the knee coming up on the pulling side. Pace about 0.4 of a walk.
- [G] Her eyes at about 0.33 m over the sand (propped on her forearms), which is why the dark beach and the lamps fill
  the view.

### Freezing
- [S] Under threat people freeze: body sway drops and the heart slows (fear bradycardia), the defensive state
  animals show when a predator may not yet have seen them. Roelofs, Hagenaars & Stins (2010), "Facing freeze: social
  threat induces bodily freeze in humans", *Psychological Science* 21(11):1575-1581; Hagenaars, Oitzl & Roelofs (2014),
  "Updating freeze: aligning animal and human research", *Neuroscience & Biobehavioral Reviews* 47:165-176.
- [G] So when the man calls, the game asks the player to do what her body does: be still. Her heartbeat slows to one
  every 1.1 s (from 0.5-0.8 s while crawling), the view narrows a little, the music drops away under the voice.

### The lantern
- [S] Lanterns of the time held a candle (tallow, more rarely a small oil lamp) behind thin scraped horn panes, to be
  carried by hand or hung; the horn scatters the light, so a lantern gives a dim glow to see one's way by, not a beam.
  [Store norske leksikon, "hornlykt"](https://snl.no/hornlykt); a reconstruction of a Tudor horn lanthorn found it
  "a glow for finding one's way in the dark" ([notes](https://www.geocities.ws/wolfram_von_taus/Research/Research_Lanthorn.htm),
  a re-enactor's source, weaker).
- [G] So the danger is the pool of light round the man who carries it (5.5 m in the game), and he has to walk the
  beach to search it. An earlier draft swept a beam across the sand from the boat; that was not real and is gone.
- Gap: no measured light output for a 15th-century horn lantern was found.

### The crossbow
- [S] Heavy steel crossbows of the 15th century were spanned with a cranequin, a rack-and-pinion winder hooked to the
  stock and turned by a crank, then taken off to shoot; spanning was slow (about two shots a minute is the usual figure,
  from secondary sources). [The Met collection, a cranequin](https://www.metmuseum.org/art/collection/search/33739);
  Payne-Gallwey, *The Crossbow* (1903), [archive.org](https://archive.org/details/Book_of_the_Crossbow_The_by_Sir_Ralph_Payne-Galloway).
- [G] The click of the crank being wound while she lies still is the sound of the threat taking aim (a recorded large
  ratchet stands in for it).
- Gap: whether a cranequin-spanned bow would be in a landing party's boat in 1495 is a guess; crossbowmen were common in
  Castilian forces of the conquest, but this exact kit is not sourced.

### Why she is this afraid
- [S] Canary Islanders were captured in raids and sold as slaves through the 15th century, before and during the
  conquest; the documentation is richest for the markets of Valencia and Seville (c. 1450-1530) and for sales on to
  Italy. Rocío Jiménez Díaz (2026), on the capture, transfer and sale of Canary Islanders, *Rechtsgeschichte*
  ([rg.lhlt.mpg.de](https://rg.lhlt.mpg.de/index.php/rg/article/download/1998/1963/3793)); Alberto Quartapelle (2021),
  "El comercio de los esclavos canarios en Italia a finales del siglo XV", ULL
  ([riull.ull.es](https://riull.ull.es/xmlui/handle/915/23551)); Manuel Lobo Cabrera on Las Palmas and the cabalgadas
  ([mdc.ulpgc.es](https://mdc.ulpgc.es/files/original/d63fd09005ab433098fc74d435c66aee7daf4b59.pdf)).
- [S, game canon] Her twin siblings, a boy and a girl, were taken at twelve, before she was born (docs/LISUNA.md). So "They took
  my brother and sister" and "They'll chain me" are her stories becoming real, which is where the anger comes from.
- Written with care: no one is shown chained or hurt in this scene; the threat is heard (chains on the boat, the
  crank, the shouts) and felt (the light, her heart), not staged as spectacle.

## Games studied
- [G] *The Last of Us Part II* and *Alien: Isolation*: hiding works because the threat's search pattern is readable
  (where the light is, where the voice comes from) and stillness is a real choice with its own tension, not a pause.
  Taken here: Gil's search walks a readable out-and-back pattern, the light is the only thing that sees, and holding
  still while called is the scene's climax.
- [G] *Red Dead Redemption 2*: failure costs the moment, not the evening. Taken here: a retry starts on the sand with
  the boat already in, and three failures offer a skip.

## Save
- Checkpoint leg `crawl16` (at the tide line). An old save never has it.
- `story.crawl16 = {observed, held, fails, at, skipped?}` (optional). `at` is where she reached the trees: the walk home
  (the `lamp` leg) starts there (`island.travel(..., from)`, 055zzzb).

## Tuning ([G], in the module)
| Number | Value |
|---|---|
| Crawl pace | 0.42 of her crouched walk |
| Heard while crawling | 0.5 × near² × speed² per s, near = 1 − distance to the nearest man/10 m, speed as a fraction of her fastest crawl |
| Seen moving in the light | 1.6 × lit × (0.35 + 0.65 × speed) per s, lit = pool² × facing, pool = 1 − distance to Gil/5.5 m, facing = 1 straight ahead of him to 0 at about 105° |
| Still | 0.6 × lit − 0.3 per s |
| The call | at 0.55; 3 s cool-down at the start, 5 s after a call |
| Holding still | 4.5 s; the first second to let go of the stick, then moving 25 cm is caught |
| Reaching the trees | within 3 m of the goal across the ground, once 80% of the path is behind her (the goal can sit up a bank) |
| Gil's search | 2 to 9 m up the beach from the landing, 5 m either side, at 0.35 m/s; he looks ±0.5 rad as he walks |
| Boat lands | 27 s after the lamps |
| Watching | 4 s still, facing them, out of the light |

## Her body in first person (measured, 23 Dec)
The first test showed no hands. A probe read the drawn rig's bone positions on a frame (wrapping `drawHumanMesh` and
reading `HU.bones`: 2 head, 3/5 shoulders, 4/6 elbows, 19/21 hands) and put them through the frame's view-projection:
- The camera was 0.2 m ahead of her eyes, among her forearms: the hips sat 0.78 m behind P, and eyes() puts a crouched
  lens 0.205 m ahead of P, with the head joint 0.43 m ahead of the hips.
- That lens ahead of P also went inside a fallen log she crawled into (P stops at the log; the lens didn't). Now the
  crawl brings the lens back over P (`pinBack16`, 055zzzb) and the hips sit 0.475 m behind P, so the lens is at her
  eyes and inside her collision.
- Her arms were spread: on this rig `lz` below zero and `rz` above zero swing the arms out. Now 0.12 the other way.
- The body stood on the bare ground under her hips (`c117Gy`) while the camera follows her own floor (`P.y`, which can
  be a rock or a root): on one island the body was half a metre under the camera. Now the body is placed from the
  camera: once eyes() has put the lens, `seat()` puts the actor 0.49 m behind it and 0.32 m under it, the eye point
  measured on the drawn rig in this pose. Tipping her along a slope (the root pitch `P0[1]`) was tried on a 33-degree
  bank and dropped at first: the drawn body moved half a metre off the measured eye point. The crawl rig (below) now
  tips her and then moves the whole drawn body so her head is back at the lens.
- The rig's directions, measured: a positive `T1` raises the chest; `la` swings the arm forward (with this chest,
  la − 2.87 rad from level); `lf` curls the forearm up from the upper arm.
- Result: the reaching hand lands about 15-20 cm ahead of her eyes and 14 cm to the side; with the view tipped down
  (pitch −0.42 when the crawl starts) each hand reaches into the lower corner in turn. `tests/landing-crawl.cjs` checks
  both hands come on screen (shots `4b-left-hand`, `4c-right-hand`).

## The crawl rig: her hands and knees on the sand (CRAWLRIG16, 23 Dec)
Module: `source/main/055zzzzz2-crawl-rig.js`, a pass after the rig is written for the crawl pose only.

**The brief.** Jessie, 23 Dec, pasted notes on crawl rigs. The notes ask for an IK skeleton combined with procedural
ground detection, "so the character's limbs adapt to uneven terrain rather than clipping into the floor". They name:
- two-bone IK for each arm and leg, with world-space targets;
- raycast ground snapping under each limb;
- a step when a limb drifts too far from its rest spot;
- opposite limbs paired, with phase offsets;
- the pelvis height eased from the planted limbs;
- the spine and head aimed on their own;
- light enough for the web and phones.

Then "doable".

**What we take from them, and how:**
- **Two-bone IK, solved exactly.** Each arm is solved in the clavicle's own frame from the rig's own bone lengths: the
  elbow angle from the reach (law of cosines), then the swing and spread that point the arm at the hand. This is the
  same method as the rig's planted-foot solve (`rig106FootLock`, 025), and exact for two bones, so no CCD iterations.
- **Ground by height lookups, not raycasts.** The terrain is a height field: `c117Gy(x, z)` is the drawn surface at a
  point, exact and cheaper than a ray. About ten lookups a frame: each hand's target, each knee, each ankle, the hips.
- **The step rule.** A hand stays where it landed while she pulls herself up to it. Once it is a stride behind where
  she would reach to, it steps: one hand at a time, the one furthest behind first, so the hands take turns. A swing
  takes 0.3 s and lifts the hand about 14 cm clear of the sand: up and forward first, down onto the sand last, so the
  reach shows in the lower view before the hand lands. No step while she holds still for the light: her hands
  stay pressed into the sand.
- **Opposite limbs.** [S] FM 21-75's high crawl pairs them, "your right elbow and left knee, then your left elbow and
  right knee". Its low crawl pulls a leg forward as the arms push forward, then pushes with that leg as the arms pull.
  (Paraphrased from the manual's chapter 3; the FAS copy linked under Research could not be re-read from this
  session.) [G] Here the knee across from the reaching hand draws up as that hand swings, and pushes back out as she
  pulls on the hand. Her chest and hips sway with the same beat: the pose's stroke comes from the rig.
- **The drawn-up leg opens out along the sand.** [G] Drawn straight up under her, a bent knee kicks the foot into the
  air (the first probe showed exactly that). So the hip opens, the knee slides up beside her, and the knee turns out so
  the shin lies on its inner side with the foot down: the frog-legged low crawl in the manuals' pictures. A leg that
  pushes lies straight back, knee and ankle on the sand, toes dug in.
- **The pelvis on the sand.** Her head is held at the camera (first person). The hips are held a hand's breadth over the
  sand behind it by feedback on the body's pitch: each frame the drawn hip is measured against the sand under it and the
  pitch moves to close the gap. It settles in about a quarter of a second at any frame rate. So the body lies along a
  slope, head up the bank or down it.
- **Spine and head.** In first person the head is the camera's, so "aiming" it is the player's look. The chest and head
  keep the pose's own raise.
- **Her eyes stay low.** Her floor (`P.y`) is the highest ground under her whole footprint, up to half a metre over the
  sand on a steep bank, and the camera followed it there. Her hands then hung short of the ground. Now the crawl keeps
  her eyes at most 0.21 m over the sand under them or just ahead (055zzzzz `lower()`). At 0.27 m the planted hands sat
  at the bottom edge of the view or under it (on this rig her arms are short); at 0.21 m they land a good way into the
  lower view, and her eyes are nearer the "hand's breadth over the sand" of the scene.
- **Sound.** The sand-drag sound plays as each hand lands, so the pull you see is the pull you hear (055zzzzz used to
  play it every half metre).
- **Hand shapes.** Planted fingers dig in (055zzzzw's 'claw'). A swinging hand is half open. Both keep a tremor.
- **Her body turns with her view.** 023 turns every body after its heading on a spring, head first, the way a person
  turns on the spot (`nat95State`). Lying down in first person, that left her body behind her view while she turned
  (a probe, 23 Dec: 0.8 to 1.7 rad behind during a fast spin), and the hands, placed by her view, reached across it.
  The rig holds her crawling body to her view; the hands stepping round after her are the turn.
- **The shoulder reaches too.** [S] At the breastbone the collarbone swings forward and back about 35° in all, its
  shoulder end moving forward as it protracts (Kenhub, "Sternoclavicular joint",
  https://www.kenhub.com/en/library/anatomy/sternoclavicular-joint; GPnotebook, "Sternoclavicular joint anatomy:
  movements", https://gpnotebook.com/en-GB/pages/musculoskeletal-medicine/sternoclavicular-joint-anatomy/movements;
  the figure as quoted in web search results; neither page could be opened from this session, so check it there).
  [G] So a long reach carries the shoulder forward. Her hands reach 6 cm further than the arm alone. When a hand is past
  the arm's length, the collarbone turns about its breastbone end toward it, up to 0.4 rad (23°, inside that range), and
  settles back as she pulls up to the hand. In first person this puts a landing hand further into the view.
- **Across a bank she lies along it.** [G] Lying across a slope, both shoulders rest about as high over the sand. Her
  chest now rolls (the pose's twist down the spine) until they do, by the same kind of feedback as the tilt, up to
  0.45 rad. On the test beach the ground rises steeply to her left in places (about 30°); without the roll her left shoulder sat
  2.5 cm off the sand there and the right 17 cm.
- **Found and fixed: the pose stopped halfway.** A body that is not walking comes to the pose with no leg angles (006
  leaves them empty). The crawl pose wrote into them, failed there, and 031 runs poses inside a silent catch. So from the
  first crawl on, her drawn-up knees, the rig's tilt and roll, and switching off the standing-foot solve never reached the
  body; the tilt feedback just ran into its limit. The pose now brings its own leg angles (set up once).
- **Her hips along a bank: tried, turned off.** On island 114137314 the path runs along a steep bank, and a knee drawn
  up and out on the uphill side sinks 0.30 m into the sand: with the hips level, a leg opened 66° to the side can only
  lift its knee about 0.17 m. The rig's root has no roll about her length when she lies face down, so a pass that turns
  the whole body about the pelvis's long axis was tried (by feedback until both hip joints sit as high over the sand).
  On that bank it ran to its 0.6 rad limit and lifted the other leg 0.56 m off the sand with its shin pointing up, so it
  is off (`HROLL = 0` in 055zzzzz2) until the legs' solves are checked against a rolled pelvis.
- **Reaching from where she is now.** The hands are aimed from her shoulders, kept as offsets from where she is and
  which way she faces. So a body that was not drawn for a while (a long frame, or a test that draws only for its
  shots) still reaches from where she is, not from where she was. The first test run caught this: her left hand
  reached back to her face.

**Measured on island 905357006** (`tests/landing-crawl.cjs`, 23 Dec, after the pose fix; the test machine draws under
one frame a second, so the game steps are 0.1 s):
- Planted wrists sit 0.01-0.03 m over the sand (target 0.045, the palm's thickness under the wrist). A swinging hand
  rises to about 0.17 m.
- The hands take turns: 2 and 2 steps, then 4 and 3 on another run; 5 to 7 hands landed in about 45 drawn frames.
- Knees sit 0.06-0.08 m over the sand, ankles 0.05-0.15 m (the drawn-up leg's foot is higher). The hip joint sits
  0.13 m (target 0.13). Her body points within 0.04-0.08 rad of where she looks.
- Her eyes sit 0.15 m over the sand at the foot of the test bank (at most 0.21 m anywhere).
- On the test path the ground rises steeply to her left (about 30°). The chest rolls 0.3-0.45 rad to lie along it: both
  shoulders 0.08-0.09 m over the sand (before the roll, 0.025 m and 0.17 m). The downhill shoulder reaches forward up to
  0.4 rad.
- In first person, held mid-reach: the left palm at (-0.41, -0.41) on screen, the right palm at (0.30, -0.93), both in
  view (`4b-left-hand`, `4c-right-hand`). Crawling: the left palm was in view in 10-11 of about 50 drawn frames, the
  right in 4 (its sand is lower). Before the eyes came down to 0.21 m and the swing lifted early: left 2, right 0.
- On this body the arm from shoulder to wrist is 0.31 m, so a hand lands about 0.2 m ahead of its shoulder.
- No page errors and no rig errors.

**Cost.** One body; about eighty 4×4 matrix products and fourteen height lookups a frame while she crawls, nothing
otherwise. Nothing is allocated per frame.

## Gaps and next steps
- The crawl pose is built by hand on the rig (no mocap yet). If Jessie records a crawl, replace `C117_POSE.crawl16`.
- The crawl rig's hands land on the drawn terrain (`c117Gy`), not on rocks, roots or logs placed on it: over a prop they
  sink into it. The body's tilt is clamped (-0.8 to 0.6 rad from the pose); past that, on a cliff-steep bank, the hips
  leave the sand.
- When she turns on the spot, the planted hands stay put and step round after her one at a time. A fast turn can leave
  a hand behind her for a moment.
- The hips don't roll with a bank (a roll was tried and is off, above), so on a steep bank (island 114137314) the knee
  of a leg drawn up on the uphill side sinks into the sand (0.30 m), and `tests/landing-crawl.cjs` fails its knee check
  there. A real crawl also rolls the hips a little toward the drawn-up leg.
- Where the sand falls away on one side (a bank), the hand on that side reaches down below the view, as it would. On the
  test path along the foot of a bank the right hand shows in 4 of about 50 frames, the left in 10.
- Where the path climbs over something she can't crawl over, the HUD's "Path blocked · Y / E to step around" (055zzzb)
  takes her past, as on the walks. A route chosen to avoid such places would be better.
- On this rig her arms are short (0.31 m shoulder to wrist; with the shoulder's reach a hand lands about 0.36 m ahead of
  its shoulder), so a planted hand is only a little ahead of her eyes and shows at the bottom of the view; the reaching
  hand shows best. Looking up (right stick) takes them out of view, as it would.
- Not tested on a real iPhone; the sounds go through Web Audio and the music through MUSICPOOL16 (docs/NIGHT-SCORE.md).
- No rage line yet ("I won't let them"): Jessie could not capture it.
