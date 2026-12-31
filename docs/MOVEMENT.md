# Movement: walking, running, swimming, water, blows, the knife and the Pale Ones

Audit and research. Started 23 Dec 2026. Branch: `claude/kind-turing-ar6khu`. **Taking over? Start with `docs/MOVEMENT-HANDOFF.md` (25 Dec): state of every piece, what to do next.**
The rules of a moving body in numbers: `docs/BODY-PHYSICS.md`.

Jessie, 23 Dec: "Take a look at all the mocap videos that I recorded... I want you to level it up", "really level up the
walking and the running and also just like the pale one animations", "level up the punching animations and also the stabbing
animations... the animations for when you're like cutting the people open to offer to the pale ones... use that animation for
when you're eating people like for the cure", "a big one, improve the swimming... it's lacking the most", "Improve the water
physics as well", and "As soon as you finish with anything... push it to the side branch."

## Where each piece stands

| Piece | State |
|---|---|
| Audit of the animations | Done, below |
| Research: walking and running | Done, below |
| Walking and running | Built (`source/main/055zzzzzz1-stride.js`). See "How people walk and run now" |
| Skirts and tunics on the new legs | Built (`source/main/055zzzzzz2-cloth-on-legs.js`). See "Cloth on the legs" |
| Feet on the ground you see | Slopes work. Stairs still clip the step edges: known issues, below |
| Swimming, then the water | Not started |
| Pale Ones, punching, stabbing, cutting | Not started. Research in part: `docs/research/movement/` |
| How people stand | Built, not yet played: `source/main/055zzzzzz3-standing.js` |
| Walking camera on the mission walks | In work: `source/main/055zzzzzz4-shots.js` |

Nothing marked "not started" has been changed in the game.

## Other branches, checked 23 Dec
Jessie: "Also check for any other committed side branches." All 29 branches were compared with `main`.
- `gameplay/first-light-landing` (shared): finished work, the night's score, the crawl from the landing and its rig.
  **Merged into this branch**, so everything here is built on it. The crawl sets `A.legs` itself, so the new walk leaves
  it alone. Modules here are named `055zzzzza-...` onward so that they load after it.
- `claude/intelligent-planck-7e918e`: an unfinished, untested checkpoint of how the sea, sky, sand and rock *look*
  (`055zzzzz2-living-sea.js`, edits to `001`, `038`, `039`). It says "no geometry": it repaints the water pixel by pixel and
  moves nothing. **Not merged.** The water physics here must not edit the same lines: hook `HH.canoe18.waterBegin`, change
  only the vertex position in the water pass, and leave `vP` as it is (its shader tests `vP.y` against the sea level).
- `claude/quirky-shannon-679xsr`: documents only (the leads' look).
- `claude/fix-1.14.8`, `claude/fix-1.14.9`, `claude/fix-deploy-version`: their swimming fix is already in the game.
- The `cursor/*` branches, `script`, `docs/repository-organization`: older; nothing there touches this work.
- Every other branch has nothing that `main` lacks.

## What this is built from
The raw videos are not in the repository and were not reachable (they live outside it, see `docs/production/mocap.md`). The
work uses the motion already baked from them, the notes on each clip, and research. There is no recorded punch, stab or
swimming take; the only downward strike is IMG_2533. Clips that would help most if they are supplied again: gait 2416, 2417,
2423, 2574, 2580, 2581; the Pale body 2510 to 2512 and face 2523; feeding and tool hand 2530 to 2533.

## Audit: what falls short
Measured in the character lab with a fake clock, and in the real sea on the virtual controller.

**Running**
- The stride is fixed at 2.4 m from a jog up to 6.4 m/s, so the legs only spin faster: 3.6 steps a second at a jog
  (4.4 m/s), 5.3 at 6.4 m/s and 5.5 at full sprint (8.8 m/s).
- The trunk leans 25 to 30 degrees. Four separate layers each add a lean.
- The body never leaves the ground.

**Walking**
- Both hands stay ahead of the hips for the whole stride (90 to 239 mm) where a real arm swings past the hip.
- The hips rise and fall 44 to 77 mm and the thighs swing a fixed amount, so the planted foot slides at most speeds.
- In a long dress the legs are drawn at 55% of the stride while the body travels the whole of it, so both feet slide and the
  back leg pokes through the cloth.
- Wading and slope poses for ordinary walkers never ran: `pk119Terrain` writes to `A.legs`, which is null while walking, and
  the error is swallowed.
- Footstep sounds come every 2.1 m and prints every 0.68 m, neither tied to a drawn foot.

**Swimming** (checked in the real sea)
- Treading water, the swimmer hangs wholly below the drawn surface with the arms straight out to the sides.
- In the breaststroke the shins fold up toward the sky and there is no sideways whip kick.
- In the front crawl (sprint) half of each arm stroke is missing: `rig97Write` holds both arms at -0.52 rad or more, so the
  arm sticks at the hip and jumps forward.
- Cloth and hair stay rigid in the water.
- Surface speeds are 0.75 m/s (breaststroke) and 1.07 m/s (sprint), taken from Jessie's reference clip. They are realistic
  and stay.

**The water**
- The drawn sea is a flat sheet. Ripples are painted by the fragment shader; the surface never rises or falls.
- The swimmer, the canoe and the sea caves each have their own private wave formula, so none of them agree.
- No drag until the water reaches half a metre up the body.
- Nothing floats: no buoyancy was found for items, logs or the dead.

**Punches:** they land low, stop dead before each blow, and the fist is slowest at contact.
**Stabs:** the feet never move, the left arm sticks out, only the forearm pumps.
**Cutting for the Pale:** the hands never reach the body, and the player stands up and looks away near the end.
**Eating for the cure:** a plain crouch, no cutting.
**Pale Ones:** good standing still; no walk of their own.

## Research: walking and running
**[S]** sourced, **[G]** a game inference. The journal sites (PMC, PeerJ, Frontiers, MDPI) are blocked from this environment, so
the figures below were read in search results, not in the opened papers. Check them before quoting them elsewhere.

- [S] Runners lean the trunk 9.5 ± 2.9 degrees at 3.58 m/s (16 runners,
  [trunk flexion study, 2021](https://www.sciencedirect.com/science/article/pii/S0167945721000658)). Another definition on
  uneven ground gives 17.7 ± 4.2 ([J Exp Biol](https://journals.biologists.com/jeb/article/224/1/jeb228288/223358/)).
- [S] Endurance runners: 0.19 s on the ground, 0.15 s in the air ([PMC6742619](https://pmc.ncbi.nlm.nih.gov/articles/PMC6742619/)).
  Elite sprinters: 96 ± 7 ms on the ground, 124 ± 7 ms in the air ([PMC8008308](https://pmc.ncbi.nlm.nih.gov/articles/PMC8008308/)).
- [S] Ground time falls as speed rises, measured at 3.5, 5.2, 7.0 and 9.0 m/s: runners lengthen the step first and only then
  step faster ([Dorn, Schache and Pandy, 2012](https://journals.biologists.com/jeb/article/215/11/1944/10883/)).
- [S, secondary] A foot is on the ground for about 60% of a walking stride, 35% running, 20% sprinting. The knee bends 20 to 25
  degrees at footstrike, about 45 at mid-stance running, and swings through about 60 walking, 90 running, 105 to 130 sprinting
  (secondary sources citing Novacheck, 1998: [review](https://www.academia.edu/18821143/The_Anatomy_and_Biomechanics_of_Running)).
- [S] Walking, the centre of mass moves about 5 cm up and down and side to side ([PMC2816028](https://pmc.ncbi.nlm.nih.gov/articles/PMC2816028);
  the exact line was not confirmed).
- [S] Shoulders turn against the hips, arms against the legs ([overview](https://en.wikipedia.org/wiki/Arm_swing_in_human_locomotion)).
- Gaps: no table of hip angle and stride length by running speed was found, and no shoulder swing angles.

**Decisions [G]**
- One law gives stride and cadence for every size of body, from the speed and the leg **as it is drawn**. People in the world
  are drawn at 85% of life size, so their steps are shorter and quicker than a full-size body's at the same speed.
  Correction, 23 Dec: this page first gave 3.2 steps a second at a jog and 4.6 at a sprint. Those are full-size figures.

  | Speed | Drawn man: stride, steps a second | Full-size body |
  |---|---|---|
  | 0.9 m/s, a stroll | 1.04 m, 1.7 | 1.24 m, 1.5 |
  | 1.3 m/s, a walk | 1.24 m, 2.1 | 1.49 m, 1.8 |
  | 1.8 m/s, a hurry | 1.46 m, 2.5 | 1.75 m, 2.1 |
  | 4.4 m/s, a jog | 2.32 m, 3.8 | 2.75 m, 3.2 |
  | 8.8 m/s, a full sprint | 3.13 m, 5.6 | 3.83 m, 4.6 |

- That lands on Jessie's own clips, which run at 3.85 steps a second at a jog and 5.5 at a sprint.
- Lean is about 0.13 rad at a jog, 0.17 to 0.18 at a full sprint, and 2 to 5 degrees walking.
- A long skirt no longer shrinks the legs: they cover the ground they are drawn on, and the cloth goes over them.

## How people walk and run now (`055zzzzzz1-stride.js`, `HH.stride16`)
- **One stride is solved ahead of time** as a small table, for 13 stride lengths, walking and running, barefoot, in shoes and in
  boots. Walking rides over the standing leg with Jessie's own knee curve (IMG_2423). Running is a bounce with real time in
  the air.
- **A foot that lands stays where it landed.** The hips move over it, the leg is solved to reach it, the foot rolls from heel
  to toe, and it lies along the slope.
- **Setting off,** the foot that is further back goes first. **Stopping,** the foot in the air comes down, then the rear foot
  steps in under the body. Turning on the spot uses the same small steps.
- **Up and down hill** the steps shorten with the grade.
- **Footfalls drive** the step sound, the footprints and the first-person view, so they agree.
- Limps, drunkenness, age, loads, jumps, crouches, fights, the crawl and the story's own poses still have the last word: this
  writes the legs only when nothing else has.
- Beyond 24 m people use the tables without the ground solve. Nothing is allocated per frame.
- Settings, Walk, Classic brings back the old walk. The cloth over the legs stays as it is now either way.
- **A bug found on the way:** the "drawn on twos" film look was holding everyone but the player to 12 poses a second, whatever
  look was chosen. It now holds poses only when the drawn looks (ink, paint) are on (`014`).

## Uphill, downhill, across and round a bend (29 Dec 2026, `055zzzzzz1-stride.js`)
Jessie, of the walk home: "her walking style does look a little weird. Considering she's going, like, uphill ... the different directions that she walks, maybe try to, like, have the stride be according to that."
- **Uphill [S]:** hip, knee and ankle more bent as the foot comes down, pelvis and trunk progressively tilted forward, less pelvic drop ([Leroux, Fung and Barbeau 2002](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_71417438), Gait & Posture 15:64, grades of 5 and 10 %).
- **Downhill [S]:** less hip bend at contact, more knee bend while the weight comes on and late in stance, trunk and pelvis tilted back, a shorter stride, more pelvic drop (the same study; [related](https://pmc.ncbi.nlm.nih.gov/articles/PMC6842866)).
- **Across a slope [S]:** the two legs answer differently and the width of the step changes ([Dixon, McGill](https://escholarship.mcgill.ca/downloads/cc08hk281)).
- **What the game does [G]:** the grade is read under each foot as it lifts. Up: trunk and hips lean in (up to .27 rad), the swinging foot is lifted up to 9.5 cm more, steps shorten by up to 30 %, the arms swing a little more, the eyes stay level. Down: she leans back
  a little (.085), steps up to a third shorter, softer and lower hips, eyes on the ground where it is steep. Across: the pelvis rolls with the ground and the uphill knee works higher. Round a bend: head first, then chest, then the feet. On rough ground the feet land up to a fifth wider apart. Everybody walks with it, not only Lisuna.
- **A leg and the hill, the evening of 29 Dec.** Jessie, of a picture of the walk: "her leg is going through the hill. Realistically, a human leg would kind of like bend to like the left and it would kind of shift their weight and they would walk a little bit differently and it wouldn't just go through like that ... look at the skeleton. Look at how collision would work." Measured on her own skin, her feet were up to 96 mm in the earth on the way home, more than 15 mm deep in a quarter of all pictures.
  - **Across a slope [S, search summaries]:** the ankle on the uphill side turns outwards and the foot turns out, the one on the downhill side points further down (Damavandi and others 2016, running; [a walking study](https://pdfs.semanticscholar.org/1cf8/893013dd4a7b8dbf4a6caf7f2d51b478b1dc.pdf)); on a roof of 26° the feet come a third closer together and the steps get shorter ([Breloff](https://pmc.ncbi.nlm.nih.gov/articles/PMC9345412/)); it is like having one leg longer than the other. **Gaps:** no degrees for hip and knee, none for the lift of the foot.
  - **Now, for everybody [G, built on that]:** the sole feels the ground at heel, arch, ball, both edges and toes and lies on it. The foot looks for a place to stand up to 15 cm further or nearer, turns to the hill before it lands, and goes over what is in its way. The uphill knee bends more (25° against 17° on a slope of 1 in 2). An ankle turns 15° outwards and 30° inwards from the shin and no further. Uphill the foot lands further in front of the hips. On steps the hips rise with the leg that carries.
  - **Measured now** (`node tests/legs-and-ground.cjs`, 12 seconds): on slopes, across them, on bumps, along banks and at a run nothing is deeper than 18 mm, which is what a bare sole gives. On the way home .3% of pictures are over 15 mm.
  - **Running, 29 Dec:** the same for whoever runs: front of the foot and bent knee uphill, foot nearer under the body downhill, toes clear of the ground at the lift. What is known, what was wrong and what it is now: [RUNNING.md](RUNNING.md), "Running on slopes, falling at a run, and landing".
  - **Crouching, 29 Dec:** the same legs again, lower. Before, a crouch switched the footing off and her toes went 3 to 19 cm into the ground. What is known, what was wrong and what it is now: [RUNNING.md, "Low down"](RUNNING.md).
  - **Not solved to the end:** the steep stones before house doors (30 to 35 cm high, less than a foot deep): a moving foot still brushes an edge by about 3 cm for a picture or two, a shin by up to 5. Those steps are steeper than people build them.
- **Gaps:** the study's stride on a treadmill grows uphill, at the treadmill's speed; the shorter steps here are for free walking on steep, uneven ground and are not sourced. No source gave exact degrees, step width or arm swing by grade.

## One step up, in the middle of a walk (29 Dec 2026, `055zzzzzz1-stride.js`, `walkUp`)
**Before:** a bank or a step between .28 and .72 m stopped the walk, and the body was lifted onto it in about .35 s, however slowly one came. Lisuna, strolling home at 1.4 m/s, covered 1.2 m in that time: she darted.
- People who step over something while walking keep the length of their step and get slower, the more so the higher it is: in young adults the leading leg's speed fell from about 61 to 48 (a fifth) between a tenth and three tenths of
  the leg's length, with the step staying the same length [S, read as a search summary only: [obstacle table](https://pmc.ncbi.nlm.nih.gov/articles/PMC4905923/table/tbl_004)].
- The leading leg does the lifting: it raises the body by straightening on the higher ground [S, same: [curb study](https://www.purdue.edu/hhs/hk/Biomechanics-MotorBehavior/wp-content/uploads/2020/12/2020_CurbKineticSynergies_JOB.pdf)].
- **Gap:** no study found that measures one step of 30 to 70 cm up out of a steady walk.

**Now [G from the above]:** the step takes as long as its way does at the speed they came with, less six tenths of a per cent for each centimetre of height (a fifth slower at 36 cm). Up to .46 m the walking legs do it, foot by foot on the
ground that is there; above that the old lifted knee, in the same slower time. Whoever comes running goes up as before. Everybody who is played has it.

## A way through a scene (31 Dec 2026, `source/studio/07a-walk.js`, `HH.sceneWalk16`)
Jessie, of the first film of the scene builder: "it looks like instead of walking, she's like being dragged there like a ghost ... maybe add a tool where like kind of like The Sims where you like press a spot and they walk there. Or you could like customize it so they could run or like different stuff."
- **Why she glided.** Three causes, one behind the other: (1) the scene asked the game's walk for 24 pictures of a stride in one instant, and that walk goes on with time, so it gave the same standing body 24 times; (2) the solver for people who stand set both feet back under the hips in every picture; (3) the old foot lock (`rig106FootLock`) took a posed body whose place changes for a walking one and pinned its feet. A fourth kept the arms still: the layer that hangs the arms of somebody who stands had a time from later than the walk's own clock.
- **Now:** before a scene plays, the game's own walk is run along the way on a clock of its own and kept (30 pictures a second, 60 running; five metres take about 50 ms to make). The scene only reads it. A standing foot moves less than 3 cm, which is the ankle going over the sole.
- **Setting off [S, search summary]:** older work finds a steady walk after one or two steps, a review of 2016 says three to five ([one of these](https://pmc.ncbi.nlm.nih.gov/articles/PMC5378148)). **[G]** here: 1.3 m/s2 at a walk, so about two steps; 3 at a run.
- **Corners [S, search summary]:** people slow down where the way bends, by a power of the bend that depends on its shape ([Hicheur and others 2005](https://link.springer.com/article/10.1007/s00221-004-2122-8)); tight circles cost more strength and are walked slower ([PNAS, on what turning costs](https://mcgovern.mit.edu/wp-content/uploads/2022/09/pnas.2020327118.pdf)). **[G]** here: no faster than the square root of 2.1 times the radius, never under .55 m/s.
- **Turning on the spot [S, search summary]:** eyes and head go first, then the trunk, then the feet, in several steps ([Khobkhun and others 2021](https://knowledge.lancashire.ac.uk/id/eprint/37496/1/sensors-21-02827.pdf)). **[G]** here: what is more than 70 degrees off is turned before the first step, at about 170 degrees a second.
- **Hills [G, after Tobler's hiking function as remembered, no page opened]:** quickest a little downhill, slower the steeper it is, up or down.
- **Gaps:** none of these pages could be opened from the machine this was written on (31 Dec), only search summaries were read: look the numbers up before anybody builds on them. No source for how fast somebody sneaks or limps.
- **Paces and ways:** stroll .8, walk 1.25, hurry 1.9, run 3.5, sneak .75 m/s; their own way, tired, proud, light, graceful, swagger, wary, with a limp, badly hurt. Test: `tests/scene-walk.cjs`.

## Cloth on the legs (`055zzzzzz2-cloth-on-legs.js`, `HH.legcloth16`)
Full strides pushed the legs out through long dresses, and the short tunic already had holes in the old walk.
- In the people's vertex shader, hanging cloth asks how far each leg stands out past it, front and back, and rests on the
  furthest: the thigh, pulled tight over the knee, pulled over the heel behind, and hanging straight from there.
- Cloth turns about the waist as it is pushed, so it lifts and keeps its length instead of stretching.
- The same rule carries it over the lap when someone kneels, sits or crouches. People lying down and riders keep the old hold.
- Each person's leg thickness is measured once from their mesh. No new draw calls and no per-frame work on the CPU beyond two
  uniforms per person.
- **The foot, 28 Dec.** The heel stood out behind the ankle further than the old "heel" term (a disc round the ankle joint), so a heel kicked up
  in a run came through the back of a long dress. Now the heel (5.5 cm behind the ankle, 4 cm down the shin) and the toes (12 cm ahead, 5 cm
  down) hold the cloth too, square to the shin, and each is flat across for 4 cm either side of its middle, so it cannot slip between two
  columns of the skirt's points (that is why the first try, with round ones, still let it through). The sizes are **[G]**, from ordinary
  adult foot proportions; no source was looked up for them in this piece.
- **Known, not fixed (seen 28 Dec):** a thin pale line down the side of a running long dress, now and then. It shows with this
  shader switched off and with the waist fix off, so it was there before; a blend of front and back at the side did not remove it
  and was taken out again. Not yet found.
- **Not covered:** the leads' own meshes (Lisuna, Álvaro) have their own shaders. The Keilan wraps are simulated cloth (`032`) and
  were measured: no more cloth inside the body than with the old walk (worst 53 to 74 mm on 0.1% of points).

## Checks so far, 23 Dec
- Passed with the new walk (no browser needed): `low-run`, `gravity`, `encounter-motion`, `air-arms`, `close-combat`,
  `ground-combat`, `eaten-alive`, `vale-footing`.
- Measured in the running game on the virtual controller: a planted foot moves 0.1 mm a frame walking, and the ball of the foot
  drifts 0 to 7 mm a frame at a jog while the foot rolls. Planted feet stay still after stopping.
- **Not run yet:** `tests/stride.cjs` from start to finish, the browser tests for the systems touched (`controller-gravity`,
  `pale-performance`, `lisuna-body`, `hands`, `first-encounter`, `npc-paths`), and the four per-wave tests.

## Known issues, walking
- On stairs the ball of the foot still goes up to 125 mm into the step edge, and the hips drop too far going down.
- Going down steep ground the rear foot should leave sooner.
- A small dark patch under some men's belts (belly through the tunic top) was there before this work.

## Next steps
1. Stairs, and one ground lookup for the feet that matches what is drawn (roofs, stepping stones, worn steps).
2. Swimming and the water together, starting with why the swimmer sits below the drawn surface (suspected: the tide moves
   the drawn sea but not the swimmer).
3. Pale Ones, punching, stabbing, cutting and eating for the cure.
