# Movement: walking, running, swimming, water, blows, the knife and the Pale Ones

Task handoff, audit and research. Started 23 Dec 2026. Branch: `claude/kind-turing-ar6khu`.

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
| Walking and running | In progress (`source/main/055zzzzza-stride.js`) |
| Feet on the ground you see | In progress, same module |
| Swimming, then the water | Not started |
| Pale Ones, punching, stabbing, cutting | Not started |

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
- Cadence. Jessie's reference clip runs at 3.85 steps a second at a jog and 5.5 at a sprint. No human sprinter reaches 5.5; the
  top of the real range is about 4.5 to 5. The new law gives 3.2 steps a second at a jog and 4.6 at full sprint: the quick
  end of what a body can do, and the closest a real one gets to the clip.
- The stride grows with speed: 1.5 m at a stroll (1.3 m/s), 2.75 m at a jog, 3.8 m at full sprint.
- Total lean about 8 degrees at a jog and 12 at a sprint.
- A long skirt shortens the step and quickens it instead of drawing the legs smaller than the ground they cover.

## Next steps
1. Finish `055zzzzza-stride.js`: stride tables, feet that stay where they land and follow the slope, arms through the hip
   line, a real run, skirts, step sound and prints on the drawn footfall. Test: `tests/stride.cjs`.
2. Swimming and the water together, starting with why the swimmer sits below the drawn surface (suspected: the tide moves
   the drawn sea but not the swimmer).
3. Pale Ones, punching, stabbing, cutting and eating for the cure.
