# Lisuna's body in first person (FIRSTBODY16)

Approved by Jessie on 22 Dec 2026, in the ideas for the first three days ("Days 2: her body in first person, sway and
breath when tired or hungry"). Before this, `docs/LISUNA-OPEN-HANDOFF.md` said: "the slump is not visible in first
person (no camera sway or breath yet)".

Module: `source/main/055zzzzr-first-body.js` (`HH.firstBody16`).
- `step()` keeps the body state on the game's logic: the open days' tick (055zzzp) calls it every frame, and it also
  steps AFTER16 (`AFTER16.update`, now exposed), so her breath keeps time even when few frames are drawn.
- `apply()` is called last in 055zzzb's `eyes()`, which builds the first-person view every frame while Lisuna walks in
  her island act. It only adds the offsets `step()` worked out.

## What it does
Her body was already tired and hungry on her rig in third person:
- `055zzzzi` AFTER16 builds an exertion level from her own running and gives her a breath phase (one breath to two
  strides while running, slowing to about 0.25 Hz as she recovers).
- `055zzzx` OPEN_BODY keeps her food in kcal (stages fed, hungry, empty, weak) and slumps her rig when empty or weak.

First person now shows the same body:

| What | When | What the view does |
| --- | --- | --- |
| Breath | Blown after running (AFTER16 exertion) | Rises and falls up to about 1 cm with each breath, with a small nod, on her breath's phase |
| Tired sway | Standing still while blown | Drifts slowly side to side (up to about 1.6 cm) and fore and aft, at two slow rates near 0.3 and 0.2 Hz |
| Head rush | Empty or weak: getting up from a crouch, or setting off at a run after standing more than 4 s | Dips and wobbles for 1.5 s. At most once every 25 s |
| Shaking legs | Weak, climbing | A fine shake in the step |
| Breathing, heard | Blown (exertion over about a fifth), running or standing | One recorded breath with each breath of the view, as the out-breath begins; louder the harder she is blown |

Weak from hunger, the same run tires her more: her exertion counts 1.25 times when empty and 1.6 times when weak, so
she breathes and sways more after the same run. This matches 055zzzx, where weak drops her stamina ceiling to 65.

Rested and hungry, the view stays still. Hunger shows as the head rush, the shaking legs, and how fast she tires.

It matches the thoughts 055zzzx already gives her: "The ground tilts when I stand up too fast" (empty), "My legs shake
on the slope" (weak).

## Research
- [S] Hard whole-body exercise increases postural sway once effort passes the lactate threshold. Global fatigue raised
  single-leg sway by about 47%, against about 10% for fatigue of one muscle group. Source: Paillard, "Effects of general
  and local fatigue on postural control: a review", Neuroscience and Biobehavioral Reviews 36 (2012) 162-176. I could
  not read the full text; these figures are as quoted by papers that cite it (for example
  https://pmc.ncbi.nlm.nih.gov/articles/PMC8418113/).
- [S] Through a breath, the spine and pelvis move to keep the head aligned over the pelvis, and the neck moves less
  with breathing than the rest of the chain. Sources: Frontiers in Physiology 2019,
  https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2019.00441/pdf, and the 2020 optoelectronic
  study at https://sam.ensam.eu/bitstream/10985/18615/3/IBHGC_EJAP_2020_CLAVEL.pdf.
- [S] Breathing moves the body's centre of pressure while standing, less when the breath is held. Source:
  https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5973601/.
- [S] In healthy young adults, lower blood glucose did not increase quiet-standing sway (it went slightly the other
  way). Source: NIOSH 2020, "The Effect of Blood Glucose on Quiet Standing Balance in Young Healthy Individuals",
  https://stacks.cdc.gov/view/cdc/223671.
- [S] Low blood sugar can bring dizziness, poor coordination, fatigue and a staggering gait. Source: review at
  https://pmc.ncbi.nlm.nih.gov/articles/PMC2864190.
- [S] Running breath locks to the stride, commonly one breath to two strides (Bramble & Carrier 1983, Science), as
  AFTER16 already uses.
- [G] Because the head is held steady, the view moves much less than the chest. Rested, I give it no breath motion at
  all; blown, at most about a centimetre.
- [G] Because hunger alone does not make a young person sway at rest, the hungry view stays still. The head rush on
  standing and the shaking legs on a climb come from the symptoms above, and fit her own thoughts in 055zzzx.
- [G] Every amplitude, rate and time above (1 cm, 1.6 cm, 1.5 s, 25 s, 4 s, the 1.25 and 1.6 weights) is a game choice.

Gap: no source found that measures how far the head moves in millimetres during hard breathing after a run, or the
sway of a fasting teenager after exercise. The game's amplitudes are judged by eye.

## Rules kept
- It only acts for Lisuna's first-person view in her island act (`a.who === 'Lisuna'` in 055zzzb's `eyes()`).
- The motion is off with Reduce Motion on (`S.reduce`). The breathing still plays (it is sound, not motion).
- A few multiplies a frame and no allocation; one buffer source per breath heard (about once a second).
- The breaths hold off for 4.5 s while her recorded catch of breath (AFTER16's `combat_recover`) plays.
- No new save fields: it reads AFTER16 and the open-day save's `body16`.

## Test
`ISLAND_SEED=905357006 PART=sway node tests/lisuna-cinema-play.cjs`. Played on the virtual Xbox pad on a Day 2 with
nothing eaten (weak). It checks that:
- rested, the view is still;
- setting off at a run after standing, the head rush plays;
- after a 9 s run in a wide circle (left stick forward, right stick a little to the side), standing, the view rises and
  falls with her breath and sways;
- up from a crouch (B, B), the head rush plays again;
- fed, up from a crouch is just standing up.

Result, 23 Dec (seed 905357006): PASS, no page errors.
- Rested: no breath, no sway.
- Setting off: head rush 1.
- After the run: exertion 1 (weak), breath up to 1.1 cm, sway up to 2.2 cm.
- Up from a crouch: head rush 2.
- Fed: no rush.
- Breathing heard: none while rested; 7 breaths by the time she stood blown, 27 over the whole test; the clip loaded.
- The climbing shake appeared during the run (0.4 cm) but the test does not assert it.

Screenshots (looked at): `qa/lisuna-cinema/sway-rush.png` (the view dipped while setting off) and
`qa/lisuna-cinema/sway-blown.png` (standing blown, looking out over the slope to the sea). A still cannot show the
motion; the traces are the evidence.

## The breathing sound
`game/audio/sfx/breath_blown.mp3` comes from "Female Breathing Heavily (2)" by OwlStorm, freesound 151215, CC0. It is
mono, high-passed at 90 Hz and normalized to -20 LUFS.
- It holds five breaths at 0.08, 0.90, 1.73, 2.52 and 3.37 s. Each is about 0.8 s: the out-breath, then the in-breath.
- The game plays one at a time and never the same one twice running.
- It is breath with little voice, so it does not stand in for her ElevenLabs voice.
- [G] The recording breathes at about 1.2 breaths a second. The view's breath runs at up to 0.75 a second (AFTER16), so
  there is a short pause after each in-breath. Only one breath plays per cycle, so they never overlap.

## Not built
- A take of Lisuna's own voice panting would replace the recording. It is listed in `docs/VOICE-LINES-WANTED.md` §4.
