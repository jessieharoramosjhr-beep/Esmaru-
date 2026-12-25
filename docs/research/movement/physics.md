# Physics and gravity of a moving body: 44 facts for code (25 Dec 2026)

**Tags.** `[S, excerpt]` = a published source read only as a web search excerpt. No paper was opened: this session's network
settings refuse every paper site. `[G]` = my own sum or model, with what it is made from. "My sums" inside an [S, excerpt]
fact are [G]. "Recalled" = my general knowledge, not seen today: check it before quoting it.
**Units.** H = life-size body height in metres. Angles are from plumb unless said otherwise. BW = body weight. g = 9.81.
**Models.** The ragdoll is mine: 7 body parts, side view only, 65 kg, 1.65 m, joints with stops and light damping, ground
friction 0.6, no bounce. Checked against the one measured pair I had: a stiff backward fall lands the hips at 3.3 m/s in the
model (3.22 measured), a folded one at 1.2 to 1.6 (1.68 measured).

## A. Whole body: lean, balance, steps

1. **Start and stop lean** [S, excerpt]. A body speeds up or slows down only by tipping along the line of its push: lean =
   atan(a / g), forward to speed up, back to slow down, none at a steady pace.
   - 1, 2, 3, 4, 5, 6.4 m/s2 = 6, 12, 17, 22, 27, 33 degrees (my sums). 12 male sprinters: 6.42 +- 0.61 m/s2 right after the
     start, 9.46 +- 0.19 m/s after about 5 s. 8 medium sprinters: 5.77 (men), 4.75 (women). My sums from these: speed 2.7,
     4.7, 7.0, 8.8 m/s and lean 25, 18, 10, 2 degrees at 0.5, 1, 2, 4 s.
   - "the highest forward acceleration, reached immediately after the start, was 6.42+-0.61 m.s-2". di Prampero et al. 2005,
     https://cob.silverchair.com/jeb/article/208/14/2809/15645/Sprint-running-a-new-energetic-approach ; second group: https://www.physoc.org/?p=53082
   - Use: pitch the whole body about the feet from this step's real acceleration, smoothed over about one step; villagers under
     about 4 m/s2 [G]. Pose test: pressure point = centre of mass - its height x a / g, and it must lie between heel and toes
     (-0.05 to +0.20 m from the ankle at 1.65 m). Wrong: they glide off like trolleys, or lean with nothing pushing them.
2. **Lean in a curve** [S, excerpt]. The whole body leans in by atan(v^2 / (g r)).
   - 1.3 m/s on a 1 m radius 10 degrees, on 0.5 m 19; 3 m/s on 3 m 17; 4.4 on 5 m 22; 6.4 on 12 m 19; 8.8 on 20 m 22 (my sums).
     Check: 7 male sprinters on a 37.72 m bend, 14 and 11 degrees; the formula gives 12.3 at 9 m/s.
   - "mean body lateral lean angles of 14 deg and 11 deg at touchdown for the left and right steps". Churchill, Salo, Trewartha 2015,
     cited by Judson et al., https://shura.shu.ac.uk/25564/3/Judson-KinematicModificationsLower%28AM%29.pdf (sources disagree on which step leans more).
   - Use: roll about the feet, eased over one step. Wrong: a runner in a bend looks like a figure on a rail.
3. **Fastest turn at speed** [G, Newton's laws]. Turn rate = v / r; the lean limits it to g tan(lean) / v.
   - Limit in degrees a second: 205 / v at 20 degrees of lean, 325 / v at 30. At 1.3, 3, 4.4, 6.4, 8.8 m/s: 157, 68, 46, 32, 23 (20
     degrees). Tightest circle then: 0.5, 2.5, 5.4, 11.5, 21.7 m.
   - Use: cap yaw by speed; for a sharper turn brake, plant a foot, set off again. Wrong: a sprinter spins like a compass needle.
4. **Turning rates of people** [S, excerpt]. Everyday turns are slow, and only the middle is quick.
   - Daily life, 8 healthy controls, 7 days: 43.3 +- 4.8 deg/s on average, 1.91 s a turn. 180 degrees while walking: 1.79 +- 0.27 s,
     peak 162 +- 31 and 172 +- 30 deg/s in two groups that did not differ. On the spot, unhurried: 180 in 3.37 +- 0.26 s (53 deg/s).
     Older walkers: 90, 180, 360 in 1.42, 2.40, 4.34 s.
   - "Turn Mean Velocity (degrees/s) | 43.3 | 4.8"; "Peak Angular Velocity | 162.3 | 30.85 | 172.44 | 30.13"; "Turn duration (sec) | 3.37 +- 0.26".
     https://pmc.ncbi.nlm.nih.gov/articles/PMC4745985/ , PMC2954632, PMC2649739
   - Use: calm people 40 to 60 deg/s; about-turn 1.8 to 2.4 s, bell-shaped, peak near 170. Wrong: a turntable.
5. **When a step is needed** [S, excerpt]. The centre of mass plus its speed x sqrt(leg / g) must stay over the feet; if not, step
   to that point or past it.
   - Speed x 0.30 s at H 1.65 (0.27 at 1.3, 0.31 at 1.8; leg = 0.53 H). My sums, feet still, 1.65 m: room 13 cm forward, 10 back, 11 to
     12 sideways = 8 to 9, 6 to 7, 7 to 8 degrees of whole-body lean = 0.44, 0.34, 0.39 m/s. Recalled clinical norm: 8, 4.5, 8 degrees.
   - "the position of (the vertical projection of) the CoM plus its velocity times a factor sqrt(l/g) should be within the BoS". Hof,
     Gazendam, Sinke 2005, https://braceworks.ca/wp-content/uploads/2016/05/hof-condition-for-dynamic-stability.pdf
   - Use: work it out on the fixed step for anyone pushed, struck or stopping. Wrong: they take a shove like a post.
6. **A shove is a speed** [G, my balance model on fact 5]. Push x time / mass = the speed it gives.
   - H 1.65; step lands 0.42 s after the push; longest step 0.85 m forward, 0.55 back, 0.5 sideways (assumed). Backward: under 0.25
     m/s feet stay, 0.3 to 0.6 one step, 0.75 to 0.9 two or three, over 1.0 a fall. Forward: under 0.35 none, to 1.0 one, 1.2 two, 1.5 a
     fall. Sideways: under 0.25 none, to 0.6 one, 0.75 two, 1.0 a fall. H 1.3 falls back at 0.75. 250 N for 0.25 s = 0.96 m/s
     on 65 kg, 1.8 on a 35 kg child.
   - Use: pick sway, steps or fall from that speed; the one who shoves is pushed back by the same amount. Wrong: everyone
     staggers the same distance.
7. **How deep a lean one step can save** [S, excerpt].
   - Let go from a forward lean: young women 30.7 degrees, older men 23.9, older women 16.2. From about 18, all the young and 10 of 14
     older people needed one step, the other 4 more. My sum: from 30.7 degrees the body passes 45 in 0.30 s and 57 in 0.40 s, so the
     step, reaction included, lands within 0.3 to 0.4 s.
   - "(16.2 degrees vs 30.7 degrees, p < .001) or older men (16.2 degrees vs 23.9 degrees, p = .014)". Wojcik et al. 1999, https://pubmed.ncbi.nlm.nih.gov/10026662/
   - Use: past these angles play a fall. Old people: several short steps. Wrong: an 81-year-old recovers like an athlete.
8. **A rescue step has no wind-up** [S, excerpt]. A planned step first shifts weight to the standing leg; a rescue step often does not,
   so the body dips toward the lifted foot [G].
   - Healthy young adults pulled at the waist; no size given.
   - "compensatory stepping often occurs without an anticipatory postural adjustment (APA)".
     https://experts.nau.edu/en/publications/anticipatory-postural-adjustments-and-the-latency-of-compensatory/
   - Use: calm first step = shift, then lift; stumble = foot goes at once. Wrong: a startled person politely shifts weight first.
9. **Stopping from a walk** [S, excerpt]. The last step does nearly all the braking.
   - About 90% of the speed goes in the last step. My model: from 1.0 to 1.3 m/s one braking step (0.3 to 0.4 s, 0.1 to 0.2 m) and the
     other foot closes; from 1.8 two (0.7 s, 0.6 m); from 2.5 three (1.0 s, 1.3 m).
   - "the velocity of the center of gravity must be reduced by about 90% in the last step". Gait-stopping paper, link uncertain, likely
     https://link.springer.com/10.1186/s12877-025-06562-9
   - Use: keep the pace, then one firm step with a small lean back, then close. Wrong: fading speed over a second = moonwalk.
10. **Stopping from a run** [G, distance = v^2 / 2a].
    - Hard stop at 3 m/s2 (17 degrees back): from 3, 4.4, 6.4, 8.8 m/s takes 1.5, 3.2, 6.8, 12.9 m; 1.0, 1.5, 2.1, 2.9 s; about 2, 3, 5, 9
      steps. Panic at 5 m/s2 (27 degrees): 0.9, 1.9, 4.1, 7.7 m; about 1, 2, 3, 6 steps. Match studies call -3 m/s2 "high-intensity" [S, excerpt].
    - Use: lower the hips, lean back, feet land ahead, short quick steps. Wrong: a sprint that stops in one stride.

## B. Loose parts

11. **What hanging parts do when the body starts or stops** [G, damped pendulums]. They hang back when it starts, swing forward when it
    stops, and pass plumb once or twice.
    - Off to 1.3 m/s in 0.9 s: arm back 18 degrees at 0.7 s, forward 9 at 1.4, still by 2.8; hair (45 cm) 16, 6, still by 2.0; cloak (1 m) 13, 3,
      still by 2.0. Stop from 1.3 in 0.6 s: arm forward 23 at 0.6 s, back 12 at 1.25, still by 2.7; hair 22, 8, 1.9; cloak 15, 4, 1.9. Stop from
      a 4.4 m/s run in 1.0 s: arm forward 50, back 24; hair 45, 14; cloak 40, 10.
    - Use: angle'' = -w^2 (sin(angle) + (a/g) cos(angle)) - 2 z w angle', a = acceleration of the attach point, w = 2 pi / period, periods in
      12 and 14, z in 13. Wrong: arms and cloth freeze when the feet stop.
12. **Periods of relaxed limbs** [G, segment table of fact 32]. Period = k sqrt(H).
    - Straight arm 0.97 sqrt(H): 1.11, 1.25, 1.30 s at 1.3, 1.65, 1.8 m (0.8 Hz). Forearm from the elbow 0.77. Straight leg 1.13: 1.29, 1.45,
      1.52 s. Lower leg from the knee 0.91: 1.04, 1.17, 1.22 s. Arm bent 90 degrees: 10% quicker.
    - Use: any limp, tired, drunk or dead limb swings at this beat. Wrong: too quick looks like a puppet, too slow like water.
13. **How fast a relaxed swing dies** [S, excerpt]. A dropped lower leg swings past rest by about 40% of the drop.
    - 21 healthy people: relaxation index 1.41 +- 0.01 (the tiny spread looks odd). Another index uses 1.6 as its scale. My sums: damping ratio 0.27 and
      0.16; each full swing keeps 17 to 36%; 95% gone after 1.7 to 2.9 swings, about 2 to 3.5 s.
    - "healthy subjects (n=21) had a relaxation index of 1.41 +- 0.01". https://pmc.ncbi.nlm.nih.gov/articles/PMC4397198/
    - Use: 0.2 for a relaxed arm, 0.27 for a lower leg; about 0.3 hair and 0.4 cloth are my guesses. Wrong: under 0.1 it swings like a clock.
14. **Beat of hair and cloth** [G, a hanging strand of even weight]. Period = 1.67 sqrt(length).
    - 15, 30, 45, 60, 90, 120 cm: 0.65, 0.91, 1.12, 1.29, 1.58, 1.83 s.
    - Use: seed hair and cloak springs. In free fall nothing hangs: hair and skirt keep their place and the air lifts them.
      Wrong: long hair that flicks as fast as a fringe looks weightless.
15. **Hanging parts against the walk** [G, driven pendulums]. Moved slower than its beat a part follows; at its beat it swings widest, a
    quarter cycle late; faster, it goes the other way and small.
    - At stride rate (0.9 to 1.0 Hz): arm 120 to 140 degrees late, 45 cm hair 90 to 110, 1 m cloak 135 to 145. At step rate (1.9 Hz): 160 to
      170 degrees late and only 0.1 to 0.3 of the slow swing.
    - Use: hems and hair tips lag well behind the hips and stay almost still through each footfall. Wrong: a skirt that bobs in time with the hips
      looks like cardboard.
16. **Arm swing is mostly passive** [S, excerpt]. The turning trunk drives the arms, and the arms calm the trunk and head.
    - No figures in the excerpts. A 2004 model of two pendulums: the arm-to-leg rhythm changes near the arms' own beat (my sum: 0.8 Hz).
    - "trunk and shoulders behave like elastic linkages, with the arms damping torso and head rotation" (search summary). Pontzer et al. 2009,
      https://pubmed.ncbi.nlm.nih.gov/19181900/ ; Kubo and colleagues 2004, https://deepblue.lib.umich.edu/items/a60b8462-8243-4912-aa90-62c776aeaf23
    - Use: shoulders first, arm after, forearm after that; hold or load an arm and the trunk must twist more. Wrong: metronome arms on a still chest.
17. **Skirt flare in a turn** [G, tan(flare) = turn rate^2 x radius / g; no air drag, so an upper limit].
    - 1 m skirt on a 16 cm waist: 45 deg/s under 1 degree, 90 deg/s 3, 180 deg/s 19 (hem 32 cm out), 270 deg/s 54.
    - Use: everyday turns never flare a skirt; the cloth trails and wraps, then unwinds. Wrong: a dance twirl on a serious woman.
18. **Head on the neck** [S, excerpt]. It acts as a damped spring that overshoots a little.
    - Behaves so from 0.5 to 10 Hz, stiffer when tense, with an unchanged damping ratio. One head-neck value: 3.01 Hz (0.33 s).
    - "a second-order, underdamped, passive system between 0.5 and 10.0 Hz". https://asmedc.silverchair.com/biomechanical/article-pdf/125/4/533/5658442/533_1.pdf ;
      "Meyer et al. reported that the fundamental frequency is 3.01 Hz", https://extrica.com/article/15341 or /17457 (which is unsure)
    - Use: 3 Hz, damping about 0.3 [G], for nods after a landing, blow or hard stop. Wrong: a head welded to the chest.

## C. Size and gravity

19. **Time scales with the square root of size** [G, gravity]. Falls, swings and steps take a time that grows with sqrt(H).
    - Against 1.75 m: 0.76 at 1.0 m, 0.83 at 1.2, 0.86 at 1.3, 0.93 at 1.5, 0.97 at 1.65. At the same speed a small body works as if faster: x 1.32,
      1.21, 1.16, 1.08, 1.03. So 1.3 m/s feels to a 1.0 m child like 1.7 to an adult. Children of 1 to 5 stray from the rule [S, excerpt, PMC6224478].
    - Use: play clips made on an adult at 1 / that factor for small bodies. Wrong: a shrunken adult in slow motion instead of a child.
20. **When a walk becomes a run** [S, excerpt]. At speed^2 / (g x leg) of about 0.5, whatever the leg length.
    - My sums (leg 0.53 H): 1.6 m/s at 1.0 m, 1.8 at 1.2 to 1.3, 2.0 at 1.5, 2.1 at 1.65, 2.2 at 1.8.
    - "switch from walking to running at a Froude number of about 0.5, even when they have different leg lengths" (search summary). Kram, Domingo,
      Ferris 1997, https://cob.silverchair.com/jeb/article/200/4/821/7425/Effect-of-reduced-gravity-on-the-preferred-walk
    - Use: set each body's own switch; a child trots beside a brisk adult. Wrong: everyone breaks into a run at one speed.
21. **The 85% bodies** [G, docs/MOVEMENT.md says people are drawn at 85% of life size].
    - Feed drawn lengths and 9.81 into these formulas and every swing and topple runs 8% too quick (sqrt 0.85 = 0.92).
    - Use: life-size H (drawn / 0.85) for times and angles; multiply distances by 0.85. Drops from walls and cliffs keep 9.81 and world heights.
      Wrong: everyone reads as slightly small.

## D. Jump, drop, land

22. **A standing jump** [S, excerpt].
    - 14 men, 14 women, force plate: height 32.1 +- 5.1 and 24.3 +- 4.7 cm; whole movement before leaving the ground 0.812 +- 0.077 and 0.752 +- 0.136 s;
      dip 31.4 +- 5.9 and 25.1 +- 5.6 cm; push up 42.2 and 34.4 cm; top speed 2.67 and 2.32 m/s. My sums: 0.51 and 0.45 s in the air; the dip bends
      the knees about 100 degrees; a 10 cm hop lasts 0.29 s.
    - "jump height of 24.3 +- 4.7 cm for women and 32.1 +- 5.1 cm for men". McMahon, Rej, Comfort 2017, https://mdpi.com/2075-4663/5/1/8/htm
    - Use: show the dip; air time = 2 sqrt(2h / g). Wrong: a jump with no crouch, or a float at the top.
23. **Landing, measured** [S, excerpt].
    - "Soft" from 59 cm = knees past 90 degrees. Peak push 3.48 BW from 30 cm, 4.32 from 45. Running two-foot stop-and-jump: knees to 84.7
      degrees; one foot, 57.5.
    - "soft landing, defined as a knee flexion angle greater than 90 degrees after landing from a vertical height of 59 cm" (DeVita and Skelly,
      second-hand); PMC12124505; https://pmc.ncbi.nlm.nih.gov/articles/PMC3737885/
    - Use: anchors for 24. Wrong: straight legs on landing look like a dropped toy.
24. **Landing by drop height** [G, squat geometry at 1.65 m plus fact 23]. Braking takes about 0.2 s (0.17 to 0.25) from any height; higher drops
    bend deeper.
    - 0.3 m: falls 0.25 s, 2.4 m/s, knees 75 to 90. 0.6 m: 0.35 s, 3.4, about 100. 1 m: 0.45 s, 4.4, about 120. 1.5 m: 0.55 s, 5.4, full squat 135 and
      hands down. 2 m: 0.64 s, 6.3, legs alone would need 4.7 BW on average: hands, hip or roll. 3 m: 0.78 s, 7.7, injury. Hips bend about
      as much as knees; trunk tips 30 to 45. Fallen after 0.1, 0.2, 0.3, 0.5 s: 5, 20, 44, 123 cm.
    - Use: toes, heels, knees, hips, then trunk and arms sink last. Wrong: same bend from a step and from a roof; a slow, floaty dip.

## E. Falls and dead weight

25. **How long a fall takes** [S, excerpt].
    - 715 to 1200 ms from losing balance to the ground (second-hand). My sums, stiff body: time = 0.25 sqrt(H) acosh(90 / starting lean): at 1.65 m 1.18 s
      from 5 degrees, 0.96 from 10, 0.83 from 15; pushed at 0.5, 1.0, 1.5 m/s 0.91, 0.70, 0.57 s. H 1.3: x 0.89. Over half the time goes on the first 20 degrees.
    - "715 to 1200 ms between loss of balance and unintentional ground impact". Likely https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927 , citing Hsiao and Robinovitch
    - Use: slow start, fast end, always speeding up. Wrong: an even-speed fall reads as lying down.
26. **A limp body** [G, my ragdoll]. The knees go first; it folds in place, sits, tips over, and the head lands last.
    - Hips down 10 cm in 0.21 to 0.26 s, 30 cm in 0.32 to 0.42. From standing it mostly ends on its back: buttocks at 0.65 to 1.0 s (1.2 to 1.6 m/s; 1.3 s
      if it leaned forward first), head about 0.2 s later (2.3 to 3.1 m/s). Walking at 1.3: knees 0.40, head 0.87 s. Running at 3: knees 0.31, head 0.58 s. A stiff body lands
      head and shoulders at 4.6 to 5.3 m/s. A slack neck drops the head from 10 to 55 degrees in 0.3 to 0.4 s.
    - Use: knees and hips release together, trunk stays near upright for the first third of a second, arms trail. Wrong: a plank,
      or a body that lies down gently.
27. **Folding halves the blow** [S, excerpt].
    - Backward falls: hips land at 3.22 m/s, or 1.68 when the person squats on the way down.
    - "48 percent attenuation (from 3.22 to 1.68 m/s) in the downward velocity of the pelvis at impact". Backward-fall study returned with Hsiao and
      Robinovitch 1998; link uncertain.
    - Use: aware people sit into a backward fall; the stunned go down straight and hard. Wrong: both land the same.
28. **Hands in a fall** [S, excerpt]. Anyone conscious gets their hands down, at the same moment as the hips.
    - Wrist and hips land 38 ms apart on average; over 70% of hip-first falls within 50 ms. Even the slowest hand movements tested fitted in the
      time of a forward fall; older women start them later. My sum: tripped at walking speed, the body is 60 degrees over in about 0.5 s.
    - "impact their wrist at nearly the same instant as the pelvis (average time interval between contacts = 38 ms)". Hsiao and Robinovitch 1998, J Biomech 31:1-9,
      https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/54943685
    - Use: hands out within half a second. Hands that stay down say "unconscious or dead", so use that on purpose. Wrong: a living person falls on their face.
29. **What hits the ground** [S, excerpt].
    - 2,388 filmed falls of old people in care: hip or pelvis 0.95 (0.01), head 0.35 (0.01). Turning on the way down lowered injury, bracing with the arms did not.
    - "hip/pelvis (probability (standard error) = 0.95 (0.01)...), and least often to the head (0.35 (0.01))". BMC Geriatrics 2022, https://link.springer.com/10.1186/s12877-022-03041-3
    - Use: most falls go hip first with some twist; about one in three touches the head. Wrong: every fall flat on back or face.
30. **Why a body does not bounce** [G, landing speeds above].
    - Parts land one after another over 0.1 to 0.5 s. If a part kept 10, 20 or 30% of its speed, hips at 2.5 to 3.2 m/s would rise 0.3 to 0.5, 1 to 2, 3 to 5 cm.
      In my ragdoll all is usually still within 0.3 s of the last part landing.
    - Use: bounce 0, friction 0.5 to 0.7; only light ends (hand, foot, head) slap and settle once; the body rolls 10 to 30 degrees to a rest. Wrong: any
      second hop of the trunk reads as rubber.
31. **Fainting** [S, excerpt].
    - 42 full faints in healthy volunteers: 12.1 +- 4.4 s. Jerks in 38 of 42 (90%), irregular, in near and far muscles. Head turns, mouth movements or
      righting movements in 79%. Eyes stay open and first roll up. Posture is limp or stiff.
    - "the mean duration was about 12 seconds (12.1 +- 4.4)"; "38 of these 42 episodes (90%)". Lempert, Bauer, Schmidt 1994, https://pubmed.ncbi.nlm.nih.gov/8053660/
    - Use: fall, about 12 s with a few uneven twitches, eyes half open and up, then a dazed return. Wrong: eyes closed, asleep.
32. **What each part weighs** [S, excerpt].
    - % of mass, men / women. Seen: head 6.9 / 6.7, trunk 43.5 / 42.6, upper arm 2.7 / 2.6, forearm 1.6 / 1.4, women's thigh 14.8. Recalled from the same table:
      hand 0.6, thigh 14.2 (men), shank 4.3 / 4.8, foot 1.4 / 1.3; all parts add to 100. So an arm is 4.9 / 4.5, a leg 19.9 / 20.9. At 65 kg: head 4.5 kg,
      arm 3.2, leg 12.9, trunk 28.
    - "head 0.0694, trunk 0.4346, upper arm 0.0271, forearm 0.0162". de Leva 1996, https://ebm.ufabc.edu.br/wp-content/uploads/2013/12/Leva-1996.pdf
    - Use: work out the centre of mass of every pose; give a dead arm, leg or head its weight in the carrier's hands. Wrong: limp limbs lifted
      as if empty.
33. **Dragging the dead** [G, friction 0.3, 0.5, 0.7 assumed].
    - Flat, pulled level: 30, 50, 70% of the body's weight. Pulled up at 20 to 35 degrees: 29, 45, 58%. Lifted by the armpits: pull 14, 22, 32%, but hold up about 55%.
      A 65 kg body at 0.5: 320 N flat; by the armpits 140 N plus 36 kg in the arms.
    - Use: backward, hips low, short steps, move and stop; heels scrape, head lolls, arms trail. Wrong: a body that glides behind at
      walking pace.

## F. Blows

34. **A trained punch** [S, excerpt].
    - 7 Olympic boxers, 18 straight punches at a dummy's face: 9.14 +- 2.06 m/s, 3427 +- 811 N, effective mass 2.9 +- 2.0 kg; head 58 +- 13 g and 6343 +- 1789
      rad/s2. Heavier men hit harder through mass, not speed.
    - "3427 N (SD 811), with hand velocity of 9.14 m/s (SD 2.06) and effective punch mass of 2.9 kg (SD 2.0)". Walilko, Viano, Bir 2005, https://pubmed.ncbi.nlm.nih.gov/16183766/
    - Use: fastest at contact, 15 cm a frame at 60 fps; feet, hips and trunk go first to lend mass. Villagers perhaps 5 to 7 m/s [G]. Wrong: slowing
      into the face.
35. **What a punch does to the struck** [G, momentum on fact 34]. The head snaps, the trunk follows, the body barely travels.
    - 27 N s, contact about 12 ms. Head leaves at 3 to 4 m/s and turns 25 degrees in about 26 ms (2 frames); after a weaker blow (2 kg at 6.5 m/s, my guess) about 45 ms.
      Whole 70 kg body: 0.38 or 0.19 m/s: one step back, or only a sway.
    - Use: head at once, chest 50 to 100 ms later, knees last; the striker feels the same push back. Wrong: head and body move as
      one, or someone flies.
36. **A stab** [S, excerpt].
    - Knife at entry about 10 m/s overarm, 7 underarm. 6 men, 5 stabs a style: 66.5 to 67.1 J straight or underarm, 92.8 J overarm. My sums: 2 to 3 kg behind it,
      19 N s, so a 70 kg body gets under 0.3 m/s: no step, no throw.
    - "In overarm attacks, the knife speed upon entry is approximately 10 m/s whilst for underarm attacks it is closer to 7 m/s" (page uncertain);
      "straight stab and the underarm stab is almost the same (66.5-67.1 J), while the overarm stab reaches a much higher value (92.8 J)", https://ojs.cvut.cz/ojs/index.php/CTJ/article/view/8136/6484
    - Use: 12 to 17 cm a frame at 60 fps, stops when the fist meets the body. The victim folds from pain and reflex, not from the push. Wrong: stabbed people fly back.

## G. Loads

37. **Load on the back** [S, excerpt].
    - Below about 10% of body weight no clear change; past 10 to 15% head and trunk lean more; 10 degrees or more of trunk lean with 10.7 to 17.5 kg packs. My
      balance sums for 10, 20, 30, 40%: 5, 8 to 10, 11 to 13, 13 to 16 degrees if the trunk does it all; about 0.6 of that if the ankles share.
    - "a backpack weighing more than 10%-15% of body weight increased the head and trunk forward lean"; "trunk forward inclination (>=10 deg)".
      https://pmc.ncbi.nlm.nih.gov/articles/PMC9180465/ ; soldiers, likely https://www.tandfonline.com/doi/abs/10.1080/00140131003672015
    - Use: lean from load / body weight, eyes still level. Wrong: upright under a heavy sack = an empty sack.
38. **Load and the walk** [S, excerpt]. More time with both feet down; usually slower.
    - 20 kg (about 28% of body weight): lower speed, cadence and stride. 20%: slower, lower cadence, more double support. One soldier study found longer steps; a review
      calls stride length an open question. Excerpts give no sizes.
    - "cadence, gait speed, and stride length all decreased under the effect of extra load". https://pmc.ncbi.nlm.nih.gov/articles/PMC9180465/ , PMC13029918
    - Use: cut speed first, then lengthen the both-feet time; keep the hips smoother. Wrong: a loaded person bounces along.
39. **Load in one hand** [S, excerpt]. The trunk bends away from it, more with weight; feet closer together, legs slant to the free side.
    - 19 adults, dumbbells of 10 and 20% of body weight; no degrees given. My sums for 5, 10, 15, 20, 30%: 3 to 4, 6 to 7, 8 to 9, 10 to 11, 12 to 14 degrees by the trunk alone;
      half that if the hips slide 1 to 3 cm to the free side.
    - "The amplitude of trunk bend increased with load, accompanied by decreased stride width, progressively inclined legs towards unloaded side". Zhang et al. 2010,
      https://ideas.repec.org/a/taf/gcmbxx/v13y2010i3p339-344.html
    - Use: tilt, hip slide, free arm out; loaded arm plumb and nearly still. Wrong: a water jar swings like an empty hand.
40. **Load in front** [G, balance sums]. The trunk leans back, less when the load is hugged.
    - 10, 20, 30, 40% of body weight: 4, 8, 11, 14 degrees at 25 cm from the spine; 7, 13, 18, 23 at 40 cm (ankles sharing 0.4).
    - Use: hips forward, load on the belly, short steps. An adult body (80 to 100%) cannot be held far out: against the chest, over a shoulder, or dragged.
      Wrong: arms out straight with a heavy load.
41. **Lifting from the ground** [G, limb lengths at 1.65 m, arms hanging].
    - Trunk from plumb, grip at 15 cm: 104 degrees with knees at 10, 96 at 45, 82 at 75, 64 at 100, 45 at 120. Grip at 30 cm: 86, 78, 63, 43 for knees 10, 45, 75, 100. With 20 to 40% of body weight,
      only knees past about 75 and the load against the shins keep the balance over the feet. No lifting time was found.
    - Use: light things: stoop, knees 10 to 45. Heavy: knees 75 to 100, take the strain first, then rise. Wrong: a boulder picked up like a cup.

## H. Ground

42. **Slopes** [S, excerpt]. Walking up: trunk and pelvis tip forward, joints more bent, longer strides. Down: they tip back, more knee bend, shorter strides. Standing: trunk plumb.
    - 8 healthy adults, 0, 5, 10% grades; no degrees in the excerpt. My sum: the ankle takes the whole slope angle (10% = 6 degrees, 36% = 20).
    - "a progressive forward tilt of pelvis and trunk"; down: "a gradual decrease in stride length, a progressive backward tilt of trunk and pelvis". Leroux, Fung, Barbeau 2002,
      https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_71417438
    - Use: align feet and ankles to the ground, never the spine. Grades steeper than 10% were not covered. Wrong: people stand square to the hillside.
43. **Dry sand** [S, excerpt].
    - Walking costs 1.6 to 2.5 times the work and 2.1 to 2.7 times the energy at the same speed; running 1.15 times the work. My sum: at the same effort a walk drops to about half speed.
    - "Walking on sand requires 1.6-2.5 times more mechanical work than does walking on a hard surface at the same speed". Lejeune, Willems, Heglund 1998, https://pubmed.ncbi.nlm.nih.gov/9622579/
    - Use: slower, foot sinks and slips back at push-off, knees lift higher [G], tired sooner. Wrong: a brisk clean step on a beach.
44. **Shallow water** [S, excerpt]. Slower, shorter steps, knee and ankle more bent at foot strike.
    - My sums. Weight on the feet: 97% ankle-deep, 89 knee, 76 mid-thigh, 62 crotch, 49 navel, 33 breastbone. Drag at 0.7 m/s: 24 N knee-deep, 39 mid-thigh, 63 waist;
      it grows with speed squared (1.3 m/s: 82 N, 134, 216). Forward lean to push through: 2 degrees knee-deep, 11 waist-deep at 0.7 m/s, 21 at 1.0.
    - "reduced walking speed, stride length, step length and a support phase in water"; "knee flexion and ankle flexion occurred in water". Several, likely https://pmc.ncbi.nlm.nih.gov/articles/PMC4723164
    - Use: slow by depth; below the knee lift the foot clear, above it push through with a forward lean and arms held up. Wrong: a normal walk with legs under water.

## Not found, or weak
- **No paper was opened.** PMC, PubMed, arXiv, Europe PMC, Crossref, OpenAlex, CDC and the university sites are refused by this session's network settings. Allowing
  `pmc.ncbi.nlm.nih.gov` and `pubmed.ncbi.nlm.nih.gov` would let the [S, excerpt] numbers be checked and most gaps below be filled.
- 35 searches were used, a little over the 30 asked for.
- Not found: reaction, foot-off and foot-landing times of a rescue step; hand reaction and movement times in ms; a measured beat of a hanging arm; relaxed against tense neck; any
  measured swing of hair, skirt or cloak; best braking of a runner; steps to stop from a jog or sprint; time or measured angles of a heavy lift; trunk lean in degrees by load; sideways lean in
  degrees for one hand; force or speed of dragging a person; force of a shove; walking speed by water depth; step length, cadence or sinking on sand; trunk degrees on slopes; knee angle by drop height; what the arms add
  to a jump.
- **Cold and tiredness:** nothing found for any of these movements. Not searched on their own. Children only for size (19, 20).
- Weak: 715 to 1200 ms and the DeVita landing are second-hand. Links marked uncertain mean the search gave the words but not which page. The search tool sums up pages, so some "quotes" may be its wording.
- Hand, men's thigh, shank and foot weights, limb lengths and radii are recalled from the de Leva table. They add to 100%, and match the values I did see.
- The models assume friction, damping, step length and reaction time as stated. The ragdoll has no sideways fall and no separate left and right leg.
- All people measured were modern, mostly shod, healthy adults. Nothing is from the islands or the 1400s.
- A phone clip would settle what the literature did not: stopping from a run, a heavy lift, dragging a person, a real shove, a cloak in a sharp turn.
- Nothing here came from saved notes about the project's owner.
