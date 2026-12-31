# How a body moves: physics, anatomy and control, in numbers for the code

Jessie, 25 Dec 2026: "Make the movements extremly natural", "Research physics, gravity, anatomy", "The movements should also
have realism." This page joins three research notes (134 facts) with a second check of the numbers that matter most.
`docs/MOVEMENT.md` already holds stride lengths, time on the ground, running lean and knee bend, so they are not repeated.

**Tags.** [S] read at the source. [S, excerpt] read only in a search result: the paper sites are closed to this session, so no
paper was opened. [G] our own sum or guess, and from what. After a second search: *agreed*, a second source says the same;
*one source*, nothing else came back; *disputed*, sources differ and the row says what to use; *corrected*, our notes were
wrong; *new*, our notes had nothing. "Likely" after a link: the search gave the words, but which page they stood on is not certain.

**Sizes.** H is life-size height in metres (drawn height / 0.85). BW is body weight, g is 9.81 m/s2, angles are degrees from plumb,
a frame is 1/60 s. As drawn: distances x 0.85, walking speeds x 0.92 (same stride shape), times as written. Our notes disagreed on
times (one said x 0.92). People read a body as full size, so what it does by itself keeps life-size time, and what hangs on
the steps follows the step clock [G].

**Who was measured.** Mostly modern, healthy adults in laboratories. Nobody from the islands or the 1400s.

## 1. The body: weights, limits, linked joints
Looks wrong when an arm hinges at the shoulder like a doll's, a neck screws round like a bottle cap, or a limp limb lifts as if empty.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Weight of each part, % of the body, men / women | head 6.9 / 6.7, trunk 43.5 / 42.6; each upper arm 2.7 / 2.6, forearm 1.6 / 1.4, hand 0.6 / 0.6, thigh 14.2 / 14.8, shin 4.3 / 4.8, foot 1.4 / 1.3 | [S] | [de Leva's table](https://github.com/demotu/BMC/blob/master/notebooks/BodySegmentParameters.ipynb) |
| Where that weight sits, from the part's upper end | upper arm 0.58 of its length, forearm 0.46, thigh 0.41 (women 0.36), shin 0.44. Whole body, standing: 0.56 H up [G, recalled] | [S] | same table |
| Children are not small adults | the head is a bigger share of the weight (12 to 15% at about 6 [G]), the thighs a smaller one: more head lag, quicker limbs | [S, excerpt] the trend | [thesis on small children](https://queensu.scholaris.ca/server/api/core/bitstreams/b2c18d97-9706-4c93-ad47-ee79f9929397/content) |
| How far the big joints go, ages 20 to 44, women / men | hip forward 134 / 130, hip back 18 / 17, knee 142 / 138, foot down 62 / 55, foot up 14 / 13 (35 to 40 on a loaded, bent knee, recalled). Ages 2 to 8: hip back 26 / 28. Ages 45 to 69: hip forward 131 / 127. So a long stride comes from tipping the pelvis, not from the hip | [S, excerpt] | [CDC](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) |
| Neck | turns 74 ± 8 to each side (20 adults; clinical tables say 60 or 80). Chin down 45 to 60, up 45, tilt 45. Every ten years: turn 3 to 4 less, down 2, up 3.3 | [S, excerpt] agreed | [X-ray study](https://pubmed.ncbi.nlm.nih.gov/28662932), [tables](https://www.physio-pedia.com/Range_of_Motion_Normative_Values), [age](https://pmc.ncbi.nlm.nih.gov/articles/PMC9967952) |
| Fastest a joint can go | wrist 2,865 deg/s, knee 1,627: 48 and 27 degrees a frame. Everyday effort stays under half [G] | [S, excerpt] 7 athletes | [Jessop and Pain 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260637) |
| Turning the head | the top joint, right under the skull, does half of the turn, 66%, or 73 ± 17%, by three studies, and tips 10 to 13 degrees the other way. Head bone two thirds, neck one third; lean the neck about 10 into a full turn and level the head [G] | [S, excerpt] disputed | [half](https://pubmed.ncbi.nlm.nih.gov/28662932), [66%](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149863) likely, 73%: page not certain |
| Raising the arm turns the shoulder blade | ball joint to blade 1.7 to 1, 2.3 to 1 (2.7 coming down) and 2.3 to 1 in three groups of living people. Almost none in the first 30 degrees, half of the movement from 90 to 120. Use blade = 0.36 x (lift - 12): 6, 17, 28, 39 at 30, 60, 90, 120 [G, fitted to the three] | [S, excerpt] corrected: we had 0.396 a degree from the start, from one computer model | [McClure](https://pages.uoregon.edu/biomech/obl/articles/2001_mcclure_jses2001.pdf), [Braman](https://experts.umn.edu/en/publications/in-vivo-assessment-of-scapulohumeral-rhythm-during-unconstrained-/), [Scibek](https://pubmed.ncbi.nlm.nih.gov/22720268/) |
| The same on a rig with one collarbone bone (A = lift) | up 0.0805 A + 0.00034 A^2, back 0.1085 A + 0.00021 A^2: 10 and 11 degrees at 90, 25 and 26 at 180. Made from that model, so take 0.8 to 1 of it, and take the same turn off the upper arm | [G] | [MyoArm model](https://pypi.org/project/myo-sim/) |
| Bending the knee | the shin turns inward by 0.3695 x - 0.1695 x^2 + 0.0252 x^3 (x = bend in radians): 6 degrees at 20, 11 at 40, 15 at 90. The kneecap faces forward for 20 degrees, then goes under the thigh: at 90 it has turned 72 and sits 61 mm back and 24 down | [S] one model of a man | [Rajagopal 2016](https://github.com/opensim-org/opensim-models/blob/master/Models/Rajagopal/Rajagopal2016.osim) |
| Forearm and foot | palm down to palm up moves the wrist 29 mm sideways; spread the twist evenly, none at the elbow, all of it at the wrist [G]. A foot that rolls 10 inward turns the shin 8 inward [G]. Toes fold along a line 35 off straight across | [S] the axes, one model each | the two models above |
| Sharing a bend along the back | no bone takes over 40% of a forward bend on a rig with two or three [G]. Two models spread it opposite ways, most at the bottom or most at the top | [S] disputed | [Pose2Sim](https://pypi.org/project/pose2sim/), myo-sim |

## 2. Standing, and being pushed
Looks wrong when everyone rocks on one sine, shoulders are mirror-level, or a shoved person takes it like a post.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Weight rests on one leg | in 79% of 1,810 stances watched in public; each lasts about 30 s, 93% under a minute | [S, excerpt] | [Smith 1953](https://actaorthop.org/actao/article/view/30890) |
| Small moves over half an hour | a quick fidget every 49 to 59 s, a real shift every 200 to 320 s. Old people make 4 times fewer big shifts | [S, excerpt] | [Duarte](https://journals.humankinetics.com/view/journals/mcj/3/1/article-p12.xml), [old people](https://pubmed.ncbi.nlm.nih.gov/21041088/) |
| Hips and chest | hips tilt 3.5 ± 1.7, the chest stays within 1 [G]. The hips slide over the standing foot: 4 cm for 75% of the weight, 7 for 90% [G, geometry] | [S, excerpt] | [2 hours of standing](https://www.pubmed.gov/38713086/) |
| Feet and sway | heels 17 cm apart, 14 degrees between the feet; each person keeps their own. Sway 3 mm from the middle, 9 mm/s: slow noise, not a sine | [S, excerpt] | [feet](https://data.zhenzhi.com/details/1/903011102), [sway](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170532) |
| Nobody stands level | right shoulder lower in 68% of 122 adults, right hip in 43%. No size found: 0 to 2 degrees, kept for life [G] | [S, excerpt] | [photo study](https://pubmed.ncbi.nlm.nih.gov/21807260/) |
| When a step is needed | when (centre of mass) + (its speed) x sqrt(leg / g) passes the edge of the feet. The root is 0.23 s at H 1.0, 0.27 at 1.3, 0.30 at 1.65, 0.31 at 1.8 [G] | [S, excerpt] | [Hof 2005](https://braceworks.ca/wp-content/uploads/2016/05/hof-condition-for-dynamic-stability.pdf) |
| Room before that, feet still, H 1.65 | 13 cm forward, 10 back, 11 to 12 sideways: 8, 6 and 7 degrees of lean | [G, foot size] | |
| A shove is a speed: force x time / body mass | backward: under 0.25 m/s the feet stay, to 0.6 one step, to 0.9 two or three, from 1.0 a fall. Forward 0.35, 1.0, 1.2, 1.5. Sideways 0.25, 0.6, 0.75, 1.0. At H 1.3 a fall backward from 0.75. 250 N for 0.25 s is 1 m/s on 65 kg, 1.8 on a child of 35 kg | [G, balance model] | |
| The body's answer | leg and trunk muscles after 73 to 110 ms. No weight shift: the foot leaves at once, so the body dips to that side [G]. Old people step later, and for a smaller push | [S, excerpt] one source for the times | [balance recovery](https://www.researchgate.net/publication/12822959_Biomechanical_influences_on_balance_recovery_by_stepping) likely, [no shift](https://experts.nau.edu/en/publications/anticipatory-postural-adjustments-and-the-latency-of-compensatory/), [age](https://doaj.org/article/ec2f968abd0d4f2aba5c1aea99cf6532) |

## 3. Hanging arms, hair and cloth
Looks wrong when arms stick out, stop dead with the feet or flutter, or when hair and hems keep time with the hips like cardboard.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Resting arm | 8 degrees out (6 to 11), not forward, elbow bent 15 to 18, palm to the thigh. A wide body pushes it out: asin((w + r - s) / L), w = half the clothed width at the elbow, r = half the elbow, s = half the shoulder width, L = upper arm: 12, 22, 27 degrees at w 20, 25, 28 cm | [S, excerpt] the angles; [G] the 8 and the formula | [pins in the bone](https://pmc.ncbi.nlm.nih.gov/articles/PMC4684907/), [CT scans](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013055/) |
| Resting hand | wrist 16 back; middle / end joints, index to little finger: 40/9, 49/14, 55/17, 47/22. Knuckles 35 to 45 [G] | [S, excerpt]; knuckles disputed (one text says 45 to 75) | [Lee and Jung 2014](https://www.tandfonline.com/doi/abs/10.1080/10803548.2014.11077038) |
| The wrist moves the fingers | for each degree the wrist goes back the knuckles close 0.30, middle joints 0.25 [G], end joints 0.16; dropping it opens them. Add it to the resting hand | [S, excerpt] direction agreed, sizes one source | [Su 2005](https://pesquisa.bvsalud.org/perinatal/resource/es/mdl-15836936), [overview](https://en.wikipedia.org/wiki/Tenodesis_grasp) |
| Own beat of a loose limb, there and back | arm 1.00 x sqrt(H) s, forearm 0.76, leg 1.13, shin 0.89. So an arm takes 1.32 s at H 1.75, 1.08 at 1.16. With 1, 3, 6 kg in a man's hand: 1.44, 1.53, 1.57 | [G, from the weights in 1] | |
| How fast it dies down | a dropped shin swings past rest by 41% of its drop, so a damping ratio of 0.27. Use 0.2 for arms; 0.3 for hair and 0.4 for cloth are guesses | [S, excerpt] one source, 21 people; the ratios [G] | [pendulum test](https://pmc.ncbi.nlm.nih.gov/articles/PMC4397198/) |
| A limp arm let go from level | reaches the side in 0.39 s (man), 0.32 (small child), never sooner | [G, same sum] | |
| Each part follows the one before | 0.05 to 0.1 s later, then overshoots once or twice and settles | [S] written for simple figures | Unity, craft-game-floors guide |
| Setting off, 0 to 1.3 m/s in 0.9 s | a fully loose arm hangs back 18 degrees at 0.7 s, then 9 forward at 1.4. Hair of 45 cm: 16, then 6. A cloak of 1 m: 13, then 3 | [G, damped pendulums, run twice] | |
| Stopping from 1.3 m/s in 0.6 s | arm 23 forward at 0.6 s, 12 back at 1.25; hair 22, 8; cloak 15, 4. From a run at 4.4 m/s in 1 s: 50, 24; 45, 14; 40, 10. Living arms are partly held: start at half [G] | [G, same] | |
| Beat of hair and cloth | 1.67 x sqrt(length in metres) s: 0.65 at 15 cm, 1.12 at 45 cm, 1.67 at 1 m | [G, hanging strand] | |
| Against the steps | at one swing a stride, hair tips come 90 to 110 degrees late and hems 135 to 145. At one swing a step both hardly move | [G, driven pendulums] | |
| Skirt in a turn | the hem of a 1 m skirt goes out 1 cm at 45 deg/s, 5 at 90, 30 at 180, and that is the most. Everyday turns make it trail and wrap, never flare | [G, no air drag] | |
| Head and flesh | the head nods on the neck at 3 Hz, damping 0.3 [G], after a hard stop, blow or landing. Firm muscle shivers 1 to 3 frames [G]; only loose flesh wobbles slowly | [S, excerpt] the 3 Hz, unsure | [head and neck](https://extrica.com/article/15341) |

## 4. Looking and turning
Looks wrong when the body turns like a statue on a plate, the whole skull aims at everything like an owl's, or eyes stay open through a big turn.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Small looks are eyes only | under 20 to 25 degrees the head hardly moves; the eyes do most up to 50; past 70 the head's share grows clearly. The chest joins past about 45 [G] | [S, excerpt] | [small looks](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847), [big looks](https://arxiv.org/pdf/2406.06300) |
| Order, when surprised | eyes 0.5 s after the signal, head 0.6, chest 0.7, first foot 1.1 (10 adults, up to 180 degrees). In small looks the head is only 20 to 40 ms behind the eyes | [S, excerpt] one source for the times; another study found the head first | [order](https://link.springer.com/doi/10.1007/s00221-008-1627-y), [head first](https://eprints.soton.ac.uk/365935) |
| When they know where to look | feet and chest start sooner, and the body turns more as one piece | [S, excerpt] | same study |
| Blink | with 97% of looks over 33 degrees, starting with the turn, not after it; some from 20 | [S, excerpt] | [Evinger 1994](https://link.springer.com/article/10.1007/BF00227203) |
| Speed of everyday turns | mean 43 ± 5 deg/s over a week (8 people), 1.9 s a turn. An about-turn while walking: 1.8 ± 0.3 s, peak 162 to 172 deg/s. On the spot, unhurried: 180 in 3.4 s | [S, excerpt] one source each, two more searches gave no second | [week](https://pmc.ncbi.nlm.nih.gov/articles/PMC4745985/), [about-turn](https://pmc.ncbi.nlm.nih.gov/articles/PMC2954632), [on the spot](https://pmc.ncbi.nlm.nih.gov/articles/PMC2649739) |
| Older walkers | 90, 180, 360 in 1.4, 2.4, 4.3 s. Turning slows steadily all through life | [S, excerpt] | [275 adults, 18 to 88](https://pmc.ncbi.nlm.nih.gov/articles/PMC10955671) for the trend |
| Fastest turn at speed v (m/s) | 205 / v deg/s with 20 degrees of lean, 325 / v with 30. Tightest circle at 20: 0.5 m at 1.3 m/s, 2.5 at 3, 5.4 at 4.4, 22 at 8.8. For anything sharper: brake, plant, turn, go | [G, Newton] | |
| Lean into a curve | atan(v^2 / (g r)): 10 degrees at 1.3 m/s on 1 m, 17 at 3 on 3 m, 22 at 4.4 on 5 m. Seven sprinters on a 37.7 m bend leaned 11 and 14; the formula says 12 | [S, excerpt] | [Churchill, in Judson](https://shura.shu.ac.uk/25564/3/Judson-KinematicModificationsLower%28AM%29.pdf) |

### People among people (31 Dec 2026)
| What | Number or rule | Tag | Source |
|---|---|---|---|
| When a walker changes course for another | only when they would pass closer than about 1 m; then early, and both share the work | [S, excerpt] two people crossing at right angles | [Olivier 2012](https://hal-univ-rennes1.archives-ouvertes.fr/hal-00759480), [several walkers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.02354/full) |
| Two people head-on | each must choose left or right, and slows down while choosing. The side is a habit of the place, not of the body | [S, excerpt] 40 people in a corridor | [Moussaid 2009](https://arxiv.org/pdf/0908.3131) |
| How far they swing out, and when | not read: the paper's own page could not be opened from here | gap | |
| The line somebody walks to a door or a goal | smooth and nearly the same every time, though the feet land elsewhere: a curve is planned, not steps | [S, excerpt] | [Hicheur and Pham](https://personal.ntu.edu.sg/cuong/docs/locotraj-stereotyped-cur.pdf) |
| Bends | slower in the bend, faster on the straight | [S, excerpt] | [Hicheur 2005](https://warwick.ac.uk/fac/cross_fac/zeeman_institute/staffv2/richardson/publications/hicheur05.pdf) |
| Which way the body faces | the way it walks: going sideways or backwards is for short moments only | [S, excerpt] | [Arechavaleta, in Pham's thesis](https://www.normalesup.org/~pham/docs/these.pdf) |

In the game (`055zzzzzzzzr-among-people.js`, `HH.among16`): course changes from 3.4 blocks away when the gap would be under .86 (just under a metre), a body turns at most 2.9 rad/s walking and 1.7 standing, and a walker who still faces away waits for the turn [G from the rows above and from section 4]. Everybody gives way to the same side when they meet exactly head-on: the Keilan's habit is ours to choose [G]. Along a path, laid or trodden bare, the straight line keeps to the path: without that rule people cut every bend across the grass (`tests/npc-paths.cjs` found it).

## 5. Starting, walking, running, stopping
Looks wrong when people glide off like trolleys, speed fades over a second (a moonwalk), a sprint ends in one stride, or walkers march in step.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Speeding up and slowing down | the whole body tips about the feet by atan(a / g), eased over one step: 6 degrees at 1 m/s2, 12 at 2, 17 at 3, 22 at 4, 30 at 5.7. None at a steady pace | [G, Newton] | |
| Before the first step | the hips slide about 2 cm (1 to 3) over the standing foot for 0.4 to 0.6 s [G], then the other heel lifts. The push under the feet first goes back 1.9 cm and sideways 2.0. A quicker start shortens this and pushes harder. The player cannot wait: lean on frame one, step after 0.15 to 0.25 s [G] | [S, excerpt] the push; the seconds were not found | [ages 20 to 79](https://pmc.ncbi.nlm.nih.gov/articles/PMC5546309/), [three speeds](https://hal.archives-ouvertes.fr/hal-00925400/file/Caderby2014_hal.pdf) |
| The first step | ends at about 90% of the pace. Full pace after 1, 2, or 3 to 5 steps: use 2 | [S, excerpt] new, disputed | [gait initiation](https://pmc.ncbi.nlm.nih.gov/articles/PMC5015477) likely |
| Comfortable pace, men / women, m/s | 20s 1.36 / 1.34, 30s 1.43 / 1.34, 40s 1.43 / 1.39, 50s 1.43 / 1.31, 60s 1.34 / 1.24, 70s 1.26 / 1.13, 80 on 0.97 / 0.94 | [S, excerpt] new, agreed (41 studies, 23,111 people) | [Bohannon 2011](https://pubmed.ncbi.nlm.nih.gov/21820535/), [its table](https://www.physicaltherapy.utoronto.ca/sites/default/files/assets/files/11walking-speed-age-and-sex-specific-normative-values-final.pdf) |
| Walk becomes run | where v^2 / (g x leg) = 0.5, about 2.0 m/s in adults: 1.6 at H 1.0, 1.8 at 1.3, 2.1 at 1.65, 2.2 at 1.8 [G]. Small children change gradually | [S, excerpt] agreed | [overview](https://en.wikipedia.org/wiki/Transition_from_walking_to_running), [children](https://pmc.ncbi.nlm.nih.gov/articles/PMC6224478) |
| Arm swing, walking | 24.6 ± 2.4 degrees at the shoulder, taken as the whole arc; more with speed, less with age. Our walk module's 0.25 rad each way at 1.3 m/s is 28, so it is close | [S, excerpt] new, one source for the size | [size](https://link.springer.com/article/10.1007/s11055-018-0647-8), [age and speed](https://pmc.ncbi.nlm.nih.gov/articles/PMC4549059) |
| The two arms differ | two people in three swing the left further; the other arm goes about 60% as far [G, from an index of 40]. 334 adults, mean age 69 | [S, excerpt] | [Killeen 2018](https://www.nature.com/articles/s41598-018-31151-9) |
| What drives the arms | the turning chest. They come after it, forearm last. Hold or load an arm and the chest must turn more | [S, excerpt] | [Pontzer 2009](https://pubmed.ncbi.nlm.nih.gov/19181900/) |
| No two strides alike | spread (SD) of the stride time 1.1% young, 1.7% old and steady, 5.3% old who fall. Another study has 49 ms (about 4.5%) and 106 ms (about 10%) for the last two. Use 1.5%, 3% old, 6% frail [G] | [S, excerpt] disputed | [Hausdorff 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2267927/), [2001](https://pubmed.ncbi.nlm.nih.gov/11494184) |
| Women and men | women tip and turn the pelvis and swing the arms more; men sway more in the chest. No degrees found: 1 to 2 [G] | [S, excerpt] | [Bruening 2015](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_1669835181) |
| Heavy people | steps 30% wider at any speed, and shorter; both feet down longer; slower by choice | [S, excerpt] | [overview](https://en.wikipedia.org/wiki/Obesity_and_walking) |
| Setting off in a sprint | 6.4 ± 0.6 m/s2 at once, 9.5 m/s after 5 s (male sprinters). Another group: 5.8 men, 4.8 women. Villagers under 4 [G] | [S, excerpt] agreed | [di Prampero 2005](https://cob.silverchair.com/jeb/article/208/14/2809/15645/Sprint-running-a-new-energetic-approach), [second](https://www.physoc.org/?p=53082) |
| Hardest braking | 5.7 to 6.3 m/s2 in matches, more than players speed up (4.4 to 4.7) | [S, excerpt] new | [Harper review](https://link.springer.com/doi/10.1007/s40279-021-01583-x) likely |
| Stopping a run | at 3 m/s2, from 3, 4.4, 6.4, 8.8 m/s: 1.5, 3.2, 6.8, 12.9 m and about 2, 3, 5, 9 steps. At 5: 0.9, 1.9, 4.1, 7.7 m and 1, 2, 3, 6 steps. Hips low, feet landing ahead, short quick steps | [G, v^2 / 2a] | |
| Stopping a walk | the last step takes out about 90% of the speed, then the other foot closes. One braking step from 1.3 m/s (0.3 to 0.4 s), two from 1.8, three from 2.5 [G] | [S, excerpt] second-hand, in a study of middle-aged and old people | [J Phys Ther Sci 2016](https://www.jstage.jst.go.jp/article/jpts/28/3/28_jpts-2015-943/_article/-char/en) likely |
| Slopes up to 10% | the ankle takes the slope, the standing spine stays plumb. Uphill the trunk and hips tip forward and strides lengthen; downhill they tip back, knees bend more, strides shorten. Our walk module shortens steps both ways | [S, excerpt] 8 people on a treadmill | [Leroux 2002](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_71417438) |
| Dry sand | a walk costs 1.6 to 2.5 times the work of hard ground: about half the speed for the same effort [G]. The foot sinks and slips back | [S, excerpt] | [Lejeune 1998](https://pubmed.ncbi.nlm.nih.gov/9622579/) |
| Wading | the feet carry 97% of the weight ankle-deep, 89 knee, 76 mid-thigh, 62 crotch, 49 navel, 33 breastbone. The water pushes back 24 N knee-deep, 39 mid-thigh, 63 waist at 0.7 m/s, 3.4 times that at 1.3. Lean into it 2 to 11 degrees; below the knee lift the foot clear | [G, volumes and drag] | |

## 6. Jumping, landing, falling
Looks wrong when a jump has no dip or floats at the top, every landing bends the same, a body falls at an even speed, or the trunk bounces.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Standing jump, men / women | 32 ± 5 / 24 ± 5 cm high after a dip of 31 / 25 cm; 0.81 / 0.75 s from the first dip to leaving the ground | [S, excerpt] one source, 14 and 14 people | [McMahon 2017](https://mdpi.com/2075-4663/5/1/8/htm) |
| In the air | 2 x sqrt(2h / g): 0.51 and 0.45 s for those jumps, 0.29 for a 10 cm hop [G]. Sideways speed never changes. Viewers spot a sideways error before one in height, and are stricter with people than with balls | [S, excerpt] | [Reitsma 2003](https://ri.cmu.edu/?p=8709), [2008](https://www.ri.cmu.edu/?p=10106) |
| Landing from 59 cm | knees bend 117 degrees in a soft landing, 77 in a stiff one. Peak push from the ground 3.5 BW from 30 cm, 4.3 from 45 | [S, excerpt] corrected: we had "over 90" | [DeVita and Skelly 1992](https://read.qxmd.com/read/1548984/effect-of-landing-stiffness-on-joint-kinetics-and-energetics-in-the-lower-extremity) |
| Landing by height | 0.3 m: falls 0.25 s, 2.4 m/s, knees 75 to 90. 0.6 m: 0.35 s, 3.4, 100. 1 m: 0.45 s, 4.4, 120. 1.5 m: 0.55 s, 5.4, full squat, hands down. 2 m: 0.64 s, 6.3, legs alone will not hold: hands, hip or roll. 3 m: 0.78 s, 7.7, injury. Braking takes 0.2 s from any height; hips bend as much as knees, the trunk tips 30 to 45, head and arms sink last | [G, squat geometry] | |
| Past this forward lean one step no longer saves you | young men 32.5, young women 30.7, older men 23.9, older women 16.2. The step must land 0.3 to 0.4 s after the body goes [G] | [S, excerpt] agreed | [men, 1997](https://biomed.gerontologyjournals.org/cgi/content/abstract/52/1/M8), [women, 1999](https://pubmed.ncbi.nlm.nih.gov/10026662/) |
| From losing balance to the ground | about 0.7 s when the floor is pulled away; 0.7 to 1.2 s in general. A stiff topple from 5, 10, 15 degrees: 1.2, 1.0, 0.85 s, over half of it in the first 20 degrees [G]. Slow start, fast end | [S, excerpt] agreed, both partly from one 1998 study | [review](https://frontiersin.org/articles/10.3389/fneur.2018.00986/full) likely, [range](https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927) |
| Hands in a fall | arm muscles wake at 120 to 126 ms; wrist and hips land 38 ms apart on average. Everyone awake does it, so hands that stay down mean stunned or dead | [S, excerpt] agreed on the 38 | [Hsiao and Robinovitch 1998](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/54943685) |
| How fast the hips land | 1.6 m/s at 10 cm above the landing and 1.2 at 5 cm, in 24 filmed falls of old people. 3.2 belongs to a stiff model body. Squatting on the way down took off up to 18% in tests (48% only in the model) | [S, excerpt] corrected: we took the model for a measurement | [filmed falls](https://journals.lib.sfu.ca/index.php/ugrs/article/view/2285), [squatting](https://www.scilit.net/publications/0b2fd55c4a9a3c2e853571067ac20a67) |
| What touches the ground | the hip in 95% of 2,388 filmed falls in care homes, the head in 35%. A third of sideways falls turn to land on the back | [S, excerpt] | [2022](https://link.springer.com/10.1186/s12877-022-03041-3), [turning](https://www.pubmed.gov/26252977/) |
| A limp body folds | knees go first: hips down 10 cm in 0.21 to 0.26 s, 30 cm in 0.32 to 0.42; it sits at 0.65 to 1.0 s and the head lands about 0.2 s later at 2.3 to 3.1 m/s. Killed while walking the head lands at 0.87 s, running at 0.58. A slack neck drops 45 degrees in 0.3 to 0.4 s | [G, our side-view ragdoll] | |
| A body does not bounce | bounce 0, friction 0.5 to 0.7. Only hand, foot and head slap once. All is still 0.3 s after the last part lands; it rolls 10 to 30 degrees to rest | [G] | |
| A faint | lasts 12 ± 4 s; uneven twitches in 90% of 42; eyes open and rolled up | [S, excerpt] | [Lempert 1994](https://pubmed.ncbi.nlm.nih.gov/8053660/) |

## 7. Lifting, carrying, dragging
Looks wrong when a boulder comes up like a cup, someone stands bolt upright under a sack, or a corpse glides behind at walking pace.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Bending forward | back to hip 1.9 in the first 30 degrees, 0.9 in the next, 0.4 after: bend 30 = 20 + 10, 60 = 34 + 26, 90 = 42 + 48, and all the way, 111 = 42 + 69. The back does less in old people, in women and in fast bends | [S, excerpt] agreed in shape; a review quotes 1.6, 1.1, 0.5 | [Esola 1996](https://pubmed.ncbi.nlm.nih.gov/9122766/) |
| Reaching the ground, H 1.65 | trunk from plumb with the hand at 15 cm: 104 degrees with knees at 10, 96 at 45, 82 at 75, 64 at 100, 45 at 120. Over 20% BW: knees past 75 and the load against the shins, or the balance is lost | [G, limb lengths] | |
| Strain comes first | muscles tighten 20 to 100 ms before the limb moves. A clenched jaw swells the cheek 2.8 mm; neck cords, forearm and jaw show 1 to 6 frames early [G]. Old people take 1.6 to 2.8 times as long to build the same force [G, from 39 to 64% less] | [S, excerpt] | [delay](https://researchportal.scu.edu.au/esploro/outputs/journalArticle/Electromechanical-delay-of-knee-extensors-the/991012821509302368), [age](https://epublications.marquette.edu/exsci_fac/203) likely, [jaw](https://pmc.ncbi.nlm.nih.gov/articles/PMC10960048) |
| Load on the back | nothing shows under 10% BW. One group of adults went from a slight lean back to 4.3 degrees forward at 30% BW; soldiers leaned 10 or more with 10.7 kg. Use 3, 5.5, 7, 8.5 degrees at 10, 20, 30, 40% [G, balance sum, ankles helping] | [S, excerpt] disputed | [4.3](https://ojs.ub.uni-konstanz.de/cpa/article/view/4891/4534) likely, [soldiers](https://pubmed.ncbi.nlm.nih.gov/20496244/) |
| Load in front | trunk back 4, 8, 10, 13 degrees at 10, 20, 30, 40% BW held 25 cm from the spine; 7, 12, 16, 19 at 40 cm. So pull it in, hips forward, short steps | [G, same sum] | |
| Load in one hand | trunk tips away 3, 6, 8, 10, 12 degrees at 5, 10, 15, 20, 30% BW; half that if the hips slide 1 to 3 cm [G, same sum]. Feet closer together; the loaded arm hangs plumb and nearly still | [S, excerpt] the direction | [Zhang 2010](https://ideas.repec.org/a/taf/gcmbxx/v13y2010i3p339-344.html) |
| Walking loaded | from about 20% BW slower, fewer steps a minute, both feet down longer, hips smoother. Step length: sources differ | [S, excerpt] disputed | [load and gait](https://pmc.ncbi.nlm.nih.gov/articles/PMC9180465/) |
| A thing in the hand | the same arc takes 1.4, 1.9, 2.5 times as long with 1, 3, 6 kg (man), 1.5, 2.1, 2.8 (woman), and 2.2 with an axe (1.5 kg head, 50 cm beyond the hand) | [G, from the weights in 1] | |
| Dragging a body | pull 30, 50, 70% of its weight at friction 0.3, 0.5, 0.7. By the armpits 14, 22, 32%, but the arms hold up 55%: 140 N and 36 kg for a body of 65 kg. Backward, hips low, short steps, stop and go | [G] | |

## 8. Reaching, holding, working with the hands
Looks wrong when every reach has one speed, the hand is a claw from the start, or one fist shape leaves air under the fingers.

| Rule | Number | Tag | Link |
|---|---|---|---|
| An unhurried reach | 10 cm 0.5 s, 30 cm 0.7, 50 cm 0.85, 70 cm 1.0, so peaks of 0.4, 0.8, 1.1, 1.3 m/s. Half the time if urgent, a third more if tired, old or cold | [G]: no table in three searches. Peak speed does rise in a straight line with distance [S, excerpt] | [distance](https://pmc.ncbi.nlm.nih.gov/articles/PMC3769166) |
| The hand opens on the way | widest at 60 to 70% of the reach (75 in a group of six), a little wider than the thing, later for bigger things | [S, excerpt] agreed | [PMC3566380](https://pmc.ncbi.nlm.nih.gov/articles/PMC3566380), [Jakobson](https://pubmed.ncbi.nlm.nih.gov/1769391/) |
| Fingers keep time | viewers see an error of 0.1 s: stay within 3 frames of the hand [G] | [S, excerpt] | [Jorg 2010](https://sciweavers.org/node/182194) |
| Closing on anything round | each joint bends 2 atan(a / (R + 8 mm)). R = radius; a = 10 mm at the end joint, middle bone - 10 at the middle joint, first bone minus that at the knuckle; at most 65, 100, 80. Take 3 to 6 mm off R for a living arm | [G, bones of the MyoArm hand] | |
| Middle finger, knuckle / middle / end | rope 20 mm 80/93/58, haft 35 mm 80/74/43, staff 50 mm 76/60/34, a wrist 60 mm 68/53/29, a forearm 85 mm 54/41/22, a stone 100 mm 48/36/20. The little finger's middle joint about 0.7 of that | [G]; the pattern fits scans of 10 men [S, excerpt] | [scans](https://pmc.ncbi.nlm.nih.gov/articles/PMC6339738) |
| Pressing and working hands | the hand presses all round, 2.3 times what a grip meter reads: flatten palm and pads. Manual workers grip 11% harder, with forearms 1 to 3 cm bigger round and hands wider and thicker, not longer | [S, excerpt] | [press](https://pmc.ncbi.nlm.nih.gov/articles/PMC9089462), [workers](https://bmcmusculoskeletdisord.biomedcentral.com/track/pdf/10.1186/s12891-018-1971-4) likely |
| Talking hands | the stroke starts 0.2 to 0.5 s before the word it pictures, and 0.36 s before the stressed word on average | [S, excerpt] | [gesture and speech](https://arxiv.org/pdf/2404.14952) |

## 9. Blows, fright and pain
Looks wrong when the fist slows into the face, all joints start and stop together like a door, the flinch comes on the frame of the blow, or the victim flies.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Order in a throw or a blow | hips fastest at 33% of the throw, chest 42, shoulder 87; the elbow opens fast in the last 60 ms. For a blow: hips, chest, upper arm, forearm, wrist, each 30 to 50 ms after the last [G] | [S, excerpt] baseball only | [shares](https://pmc.ncbi.nlm.nih.gov/articles/PMC10324285) likely, [elbow](https://ojs.ub.uni-konstanz.de/cpa/article/view/2228/2085) likely |
| Fastest at contact | 50 cm of strike takes 155 ms for a fist at 6.5 m/s, 110 at 9.1; 170 for a knife at 5.8, 100 at 10; all after a slower wind-up. Do not ease out before contact | [G, steady push] | |
| Fist speed | 6 to 12 m/s over many studies; lead straight 6.3 and 7.2 in two levels of boxer; Olympic men 9.1 ± 2.1 with 2.9 kg behind it. Experience made no difference in 31 boxers. Villagers 6 to 7 [G] | [S, excerpt] agreed, range widened | [Walilko 2005](https://pubmed.ncbi.nlm.nih.gov/16183766/), [lead straight](https://pmc.ncbi.nlm.nih.gov/articles/PMC9798280/), [31 boxers](https://mdpi.com/1424-8220/21/23/7882) |
| Knife speed at entry | mean 5.8 m/s (2.6 to 9.2, 17 people); 5 to 10 in a review; about 7 underarm, 10 overarm; men 8.6, women 6.6. The whole movement 0.6 to 1.1 s | [S, excerpt] agreed | [2025](https://link.springer.com/article/10.1007/s00414-025-03622-y), [review](https://koreascience.or.kr/article/JAKO202410943227554.pdf) |
| What the struck body does | punch: the head leaves at 3 to 4 m/s and turns 25 degrees in 2 frames, the chest follows 50 to 100 ms later, the whole body gets 0.2 to 0.4 m/s: a sway or one step. Knife: under 0.3 m/s, no throw; the victim folds from pain | [G, momentum] | |
| Contact timing | 150 ms off is accepted less than half the time, early as bad as late. Too hard is forgiven before too soft. Move the struck body from the contact frame itself, within 3 frames [G] | [S, excerpt] one source | [Hoyet 2012](https://people.rennes.inria.fr/Ludovic.Hoyet/Documents/Articles/Siggraph2012.pdf) |
| Fright | neck muscle at 54 ms, shoulder 69. What is seen, part by part, is in `docs/plans/RALENA-FLASHBACK.md` | [S, excerpt] 11 people | [2006](https://dx.doi.org/10.1007/s00221-006-0413-y) |
| Pain | arm muscles in under 100 ms, the hand is moving by 125 to 200; then the face, then the other hand goes to the hurt [G] | [S, excerpt] | [2006](https://www.jneurosci.org/content/26/13/3505) |

## 10. Breath, cold, fear, grief, exhaustion, age, wounds
Looks wrong when one shiver serves every stage, shoulders pump at rest, old age is slow motion, or a limp is unseen or a pantomime.

| Rule | Number | Tag | Link |
|---|---|---|---|
| Quiet and deep breath | 16 a minute; in to out 1 : 1.2 (men), 1 : 1.14 (women; 1 : 1.4 deep). Breastbone 4.3 mm forward, sides 1.2, back 1.7; a deep breath over 3 times that. Women move the belly less; the upper chest moves less with age | [S, excerpt] | [rate](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11896064/), [in and out](https://www.scilit.net/publications/cc8d61e7b9bf3361cd5c8034e5e97450), [depth](https://rc.rcjournal.com/content/57/9/1442) |
| Spent | up to about 62 a minute (top oarsmen): depth fills first, then the rate climbs. Hands on knees helps: the heart fell 53 beats in the first minute, 31 with hands on the head | [S, excerpt] one source each | [oarsmen](https://pubmed.ncbi.nlm.nih.gov/6618937/), [hands on knees](https://www.outsideonline.com/running/training/science/hands-on-knees-is-best-recovery-posture/?scope=anon) |
| Cold muscle | each degree C it loses takes 2% off strength, 2 to 3% off a sprint, 4% off a jump; quick movements suffer most. Hands are clumsy under 22 C at the skin, in trouble under 15 | [S, excerpt] new | [review](https://lup.lub.lu.se/search/files/9004893/Halder_Gao_Muscle_cooling_A_review_EUJSM.pdf) likely |
| Cold, by stages | shiver 4 to 8 Hz, stronger bursts 6 to 12 a minute. Core 33 C: staggers, stops caring. 30 to 32: shivering stops, and they are dying | [S, excerpt] | [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK545239/), [shiver](https://link.springer.com/doi/10.1007/s00421-019-04288-2) likely |
| Fear: still first | sway and heart rate drop. Fade sway and fidgets out in 0.3 s, hold the breath 0.5 to 2 s, only the eyes move; then run, fight or shake [G] | [S, excerpt] 50 women | [Roelofs 2010](https://journals.sagepub.com/doi/abs/10.1177/0956797610384746) |
| Fear: hurrying | quick short steps, arms bent, the movement in the forearms. Elbows 60 to 90, upper arms at the ribs [G] | [S, excerpt] disputed: one study found long, fast strides | [gait and feeling](https://www.sciencedirect.com/science/article/abs/pii/S0167945717304840) |
| Grief | slow, short steps, arms hanging, head bent, chest closed. Pace x 0.7, step x 0.8, arm swing x 0.4, head 10 to 20 down, upper back 5 to 10 rounder [G]. The body settles about 4 minutes after tears start | [S, excerpt] acted or induced; no angles | [survey](https://arxiv.org/pdf/2507.18026), [crying](https://digitalcommons.usf.edu/psy_facpub/1804) |
| Anger | longer steps, harder feet. Step x 1.1, arm swing x 1.3 [G] | [S, excerpt] | [review](https://arxiv.org/pdf/2003.11461) likely |
| Exhaustion | wider steps, knees that stay bent, trunk forward. At the end of their strength: steps 20 to 40% wider, knees and trunk 5 to 10 more, stride spread 3 to 5%, a scuffed foot [G] | [S, excerpt] no sizes | [tired legs](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11939146/) |
| Fever | shorter, slower, wider, stiff, head down; viewers pick out the sick by stiffness alone. All joint swings x 0.7 to 0.85, head 10 down [G] | [S, excerpt] 19 people | [2020](https://pubmed.ncbi.nlm.nih.gov/31785395/) |
| Drink | men turn the feet out, women set them wider. Slower, stride spread 4 to 6%, corrections that come late [G] | [S, excerpt] 100 people | [2022](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9637089/) |
| Old age | straight walking holds to about 65, turning does not. Getting set takes longer (the push under the feet peaks at 313 ms, 227 in the young): stretch the start of every push by half to double [G] and leave the middle alone. Pelvis and trunk move less | [S, excerpt]; whether the arms swing less is disputed | [getting set](https://pmc.ncbi.nlm.nih.gov/articles/PMC6690591), [pelvis](https://peerj.com/articles/9329) |
| Wounds | a sore heel is pressed less for as long as it hurts; the other changes fade within a minute. Under 5% difference between steps nobody sees. Limp: 10% for slight, 20 to 30 for bad, with less time on that leg [G] | [S, excerpt] | [pain](https://www.frontiersin.org/articles/10.3389/fnhum.2021.762450/full), [what is seen](https://digitalcommons.usf.edu/egr_facpub/68) |

## 11. Blending, and what gives fakery away
Looks wrong when a joint changes speed in one frame. Watch the first and the last half second of every move: that is where it shows.

| Rule | Number | Tag | Link |
|---|---|---|---|
| A move with an aim | x0 + (x1 - x0)(10u^3 - 15u^4 + 6u^5). Peak speed 1.875 x the mean; people reach at about 1.75. The cubic our code uses, 3u^2 - 2u^3, gives 1.5 and starts at full acceleration. For the same top speed give the new curve 1.25 times as long [G] | [S, excerpt] agreed; the 1.75 is second-hand | [Shadmehr and Wise](https://www.scribd.com/document/688690290/minimumjerk), [second](https://arxiv.org/pdf/2012.00453) |
| From one move to the next | never through a rest pose. Keep what is left over in each joint, and its speed, and let it die away (formula below) | [S, excerpt] the method; [G] the formula, none of 20,000 random cases overshot | [Bollo, GDC 2018](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions) |
| Parts that follow | a spring solved exactly (below). Arms and head overshoot 5 to 10% (damping ratio 0.7 to 0.6); eyes, and a hand that goes to a thing, never | [G] | |
| Length of a change | viewers cannot tell two lengths apart until they differ by about 0.25 s. Small shifts 0.15 to 0.25 s, standing to walking 0.3 to 0.5, sitting or kneeling 0.6 to 1.2 [G] | [S, excerpt] | [Wang and Bodenheimer 2004](http://www.vuse.vanderbilt.edu/~bobbyb/pubs/sca2004wb.html) |
| A standing foot | viewers see slips under 21 mm (18 as drawn): add them up over the whole stance. They would rather see the leg stretch a little. A moving camera hides some | [S, excerpt] one source | [Prazak 2011](https://diglib.eg.org/items/74844741-a900-4f91-886f-b89bf331cf98/full), [camera](https://core.ac.uk/works/153922345) |
| Twins and pairs | the same motion on two bodies is noticed whatever the bodies, so give each their own phase, rhythm and arms: two walkers 2% apart need 25 strides to drift half a stride [G]. Two people who talk often move at the same moments, each in their own way; with one of them feverish that stops | [S, excerpt]; page for the first not found | |
| Someone else's recording | fine for walking. In lifts, throws and blows it changes how viewers judge the effort: scale speed and lean to the body | [S, excerpt] | [Kenny 2019](https://www.biomotionlab.ca/Text/KennyEtAlTAP2019.pdf) |

```
left over   x0 > 0 (else flip the signs), v0 = min(v0, 0), T = min(T, -5 x0 / v0) if v0 < 0, a0 = max(0, (-8 v0 T - 20 x0) / T^2)
            A = -(a0 T^2 + 6 v0 T + 12 x0) / (2 T^5)   B = (3 a0 T^2 + 16 v0 T + 30 x0) / (2 T^4)
            C = -(3 a0 T^2 + 12 v0 T + 20 x0) / (2 T^3)   x(t) = A t^5 + B t^4 + C t^3 + a0 t^2 / 2 + v0 t + x0 while t < T
spring      y = 4.74 / (seconds to within 5%), j0 = x - goal, j1 = v + j0 y, e = exp(-y dt), x = goal + e (j0 + j1 dt), v = e (v - j1 y dt)
loose part  angle'' = -w^2 (sin(angle) + (a / g) cos(angle)) - 2 z w angle'   w = 2 pi / beat, z = damping, a = acceleration of where it hangs
load lean   0.6 atan(m d / (0.11 H M + m h))   m load, M body, d from the spine, h above the hips (back 0.20, 0.35; belly 0.25, 0.2; arms 0.40, 0.2 m)
```

## 12. Numbers to put in one place in the code
`PHYS16` is a free name (`BODY16` and `MOVE16` are taken). These are values to start from; lists in the tables are named, not copied.
`old` = 0 up to age 60, 1 from 80, straight between. `small` = sqrt(H / 1.75): 0.76 at 1.0 m, 0.86 at 1.3, 0.97 at 1.65. Every scaling with
`old`, and `women`, is [G].

```
g          = 9.81 m/s2            GRAVITY1145 in 001; never scaled
drawn      = 0.85                 distances x drawn, walking speeds x 0.92, times x 1
mass       = section 1, row 1     by sex; balance point 0.56 H
women      = 0.8                  against men: speed of blows, push, jump height (from 6.6 / 8.6, 4.8 / 5.8, 24 / 32)
pace       = section 5, row 4     m/s, by sex and decade; x 0.92 as drawn; states in section 10
runAt      = 0.5                  run from sqrt(0.5 g leg), with the leg as drawn
speedUp    = 4 m/s2               the most for villagers, 6 trained; x women; x (1 - 0.4 old)
brake      = 3 easy, 5.5 hard m/s2   x (1 - 0.4 old); whole-body lean = atan(a / g), eased over 1 step
firstStep  = 0.9                  share of the pace gained in the first step, and lost in the last
setOff     = 0.5 s and 2 cm       hips before heel; x 0.6 in a fright, x (1 + 0.4 old); the player 0.2 s in all
armSwing   = 25 deg               whole arc at 1.3 m/s; more with speed, x (1 - 0.3 old); the lesser arm x 0.6
strideSD   = 0.015                share of the stride time; 0.03 old, 0.06 frail
sides      = 0.01 to 0.04         left against right, fixed for each person; limp 0.10 to 0.30
edge       = 0.13, 0.10, 0.115 m  forward, back, sideways; x H / 1.65; step when passed, by sqrt(leg / g)
legsAnswer = 0.09 s               after a shove; x (1 + 0.4 old)
saveLean   = 31 deg               fades to 24 (men) and 16 (women) with old
turnLag    = 0, 0.1, 0.2, 0.6 s   eyes, head, chest, first foot; half for the last two when they know where
turn180    = 1.8 s walking        3.4 on the spot; x (1 + 0.3 old); peak speed 1.7 x the mean; never over 205 / v deg/s
neck       = 74 deg               3.5 less for every ten years past 20; 0.66 of it in the head bone
blinkAt    = 33 deg               look angle that brings a blink with it
blade      = 0.36 (lift - 12) deg the same for every body
backShare  = 0.66, 0.47, 0.29     the back's part of each 30 degrees of a bend; x (1 - 0.2 old)
beat       = 1.00, 0.76, 1.13, 0.89 s   arm, forearm, leg, shin; x sqrt(H); hair and cloth 1.67 x sqrt(length)
damp       = 0.2, 0.27, 0.3, 0.4  arm, shin, hair and head, cloth
lag        = 0.07 s               each hanging part behind the one before; x small
landBrake  = 0.2 s                any height; knee bend from section 6, less with age and stiffness
hipsFall   = 1.4 m/s              living or limp; 3.2 only for a stiff plank; bounce 0, friction 0.6
handsWake  = 0.12 s               x (1 + 0.4 old); never for the stunned or dead
reach      = 0.43 + 0.83 d s      d in metres; x 0.5 urgent, x 1.33 old, tired or cold; hand widest at 0.65 of it
heavyHand  = sqrt((I + m d^2) / I)  x the time of every swing; arm I = 0.53 kg m2 man, 0.33 woman, d = shoulder to load
fist       = 6.5 m/s              at contact, x women; knife 6, underarm 7, overarm 10; joints 0.04 s apart
hitSync    = 0.05 s               most between contact and the struck body's move; living answers from 0.05 to 0.13 s
oldPush    = 1 + 0.75 old         x the first third of every push
breath     = 16 a minute, 4.3 mm  to 60 a minute and x 3 when spent; children faster; in to out 1 : 1.2
cold       = 0.02, 0.04           strength, jump and quick moves lost for each degree C of muscle
slip       = 18 mm                most a standing foot may slide in one stance, as drawn
blend      = 0.2, 0.4, 0.9 s      small shift, setting off, sitting or kneeling
```

## 14. The Pale

The Pale are people with an illness of the brain. The nearest real ones are the prion diseases (kuru, CJD), with ataxia. Links: `docs/research/movement/pale-unfinished.md`. Used in `055zzzzzzd-pale-body.js` (`HH.paleBody16`) and, for the feet, `055zzzzzz1-stride.js`.

| What | Numbers | In the game |
|---|---|---|
| Feet wide apart | step width 18.4 cm against 11.6 cm in healthy people [S, Stolze 2002] | half as wide again walking, less so at a run |
| Every step different | step length varies 10.9 % against 5.5 %; stride time 5.5 % against 2.2 % [S, Stolze 2002; Buckley 2018] | each step's length and width drawn afresh, more than twice the usual spread |
| Kuru's own walk | "hesitant, wide-based, and staggering, with irregular placement of the feet and lurching to either side" [S, Alpers] | the trunk goes over the standing foot and is caught late |
| Trembling | head and trunk about 3 a second, small [S]; "kuru" is the Fore word for shivering | swells and dies away; never a constant buzz [G] |
| Reaching | the tremor is worst at the end of a reach, under 5 a second [S] | the raking hand shakes more the nearer it gets |
| Jumps and lapses | a muscle jumps for about 60 ms, or lets go for 50 to 200 ms [S] | one every 4 to 14 seconds, one limb at a time [G] |
| A start | neck 60 to 120 ms, arms 120 to 195, legs 145 to 395 [S]; fades when repeated | at a blow swung within 7 m |
| The head stays | people keep the head's pitch within 20 degrees whatever the body does [S, Pozzo 1990] | the body lurches, the face stays on you [G] |

No source was found for how people with ataxia run. The rush is a guess: the same feet, faster, less wide.

## 13. Not found
- **No paper was opened.** `pmc.ncbi.nlm.nih.gov`, `pubmed.ncbi.nlm.nih.gov` and `www.ebi.ac.uk` are outside this session's network
  settings. If they are allowed, read first the rows marked disputed, one source or likely.
- **Times:** the weight shift before a first step in healthy adults (only: shorter when quicker); when a saving step leaves the ground and lands;
  reaches of 10 to 70 cm; hips to hand inside a punch or stab; a heavy lift; how breathing settles after a run (four searches); how long people freeze.
- **Sizes:** joint angles in fear, grief, anger, fever, drink and tiredness; pelvis by sex; how far shoulders tilt; any measured swing of hair,
  skirt or cloak; lean for each step of load; knee bend from other heights than 59 cm; pace by depth of water; steps on sand; slopes over 10%.
- **People:** body-part weights at 6 and 12; joint ranges past 69; how hunger changes movement; walking with a hurt arm; lifelong bare feet.
- **Recalled, not seen:** limb lengths as shares of height (they feed our sums), the balance point at 0.56 H, the ankle's reach under load.
- A phone clip would settle most of the rest: stopping from a run, a real lift, dragging a person, a real shove, a cloak in a sharp turn.
