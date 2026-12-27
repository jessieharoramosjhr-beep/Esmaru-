# How the nervous system moves a body, and why some animation looks fake

25 Dec 2026. Research only: nothing in the repo was touched, and nothing here was checked on screen.

**Tags.** [S] = I read the source. [S, excerpt] = I saw only a search excerpt (this session's network refuses every paper site). [G] = my inference
or sum; it says from what. "Search summary:" before a quote means the words are the search tool's, not the paper's. **Numbers marked [G] in a
"Use" line are starting points to tune by eye. Nobody measured them.** Sizes are life size; people are drawn at 85%.

## Facts, most useful first

1. **Speed curve of any aimed movement** [S, excerpt]. A hand, head or step that goes somewhere on purpose starts from rest, is fastest half-way and ends at rest, with no jump in speed or acceleration.
   Minimum-jerk curve: x = x0 + (x1 - x0)(10u^3 - 15u^4 + 6u^5), u = time / duration.
   - Numbers: peak speed 1.875 x the mean, at half time; cubic smoothstep (3u^2 - 2u^3) gives 1.5; measured reaches about 1.75. From the formula [G, sum]: peak acceleration 5.77 x distance / time^2 at 21% and 79% of the time; the first fifth of the time covers 5.8% of the way.
   - Words: Search summary: "ratio of peak to average speed as 1.875 for a minimum-jerk trajectory, versus 1.5 for minimum acceleration"; "measured reaching ratios are about 1.75, closest to minimum jerk"
   - Source: Shadmehr and Wise, supplement on minimum jerk (https://www.scribd.com/document/688690290/minimumjerk); Rosenbaum et al. 2001; model by Flash and Hogan 1985
   - Use: in place of linear blends and of the cubic, which jumps to full acceleration on frame one (3.7 m/s2 at once for 30 cm in 0.7 s, against 0.8 after one frame here [G, sum]). Wrong: limbs start and stop like a machine.
2. **Nothing in a body answers at once** [G]. No living answer to a blow, noise or touch starts before about 50 ms. Only the passive push of physics belongs on the contact frame.
   - Numbers, from facts 29 to 32: neck 54 ms, shoulder 69, legs and trunk after a jolt 73 to 110, arm after pain under 100, arms in a fall 120 to 126. At 60 frames a second: 3, 4, 4 to 7, up to 6, 7 to 8 frames. These are muscle times; the limb is seen to move a little later.
   - Use: on contact, move the body by impulse in the same frame; start the living answer 50 to 130 ms later, part by part. Wrong: a flinch on frame 0 looks rehearsed.
3. **Feet that slide** [S, excerpt]. Viewers see even a very small slip of a standing foot. Corrected feet were always preferred, and letting the leg lengthen a little was preferred to a more complex fix with inverse kinematics and smoothing.
   - Numbers: threshold under 21 mm in most conditions; about 18 mm as drawn [G, sum].
   - Words: "participants can perceive even very low levels of footsliding (<21mm in most conditions)"
   - Source: Prazak, Hoyet, O'Sullivan 2011, Perceptual evaluation of footskate cleanup (https://diglib.eg.org/items/74844741-a900-4f91-886f-b89bf331cf98/full)
   - Use: add up the slip over the whole time a foot stands, not per frame: our jog drifts up to 7 mm a frame while the foot rolls (docs/MOVEMENT.md), which passes the limit in 3 frames [G, sum]. A moving camera hides some of it (https://core.ac.uk/works/153922345). Wrong: people skate.
4. **Two people who hit, push or grab** [S, excerpt]. The answer must come close to the contact. Early is as bad as late. Too strong is forgiven more than too weak, and a wrong push direction is noticed.
   - Numbers: more than 150 ms off is accepted less than half the time.
   - Words: "timing errors of over 150ms were acceptable less than 50% of the time, with early or late reactions being equally perceptible"
   - Source: Hoyet, McDonnell, O'Sullivan 2012, Push it Real, ACM TOG 31(4):90 (https://people.rennes.inria.fr/Ludovic.Hoyet/Documents/Articles/Siggraph2012.pdf)
   - Use: drive the struck body from the contact frame itself, not from a clip's clock. 150 ms is 9 frames and already bad; aim for under 3 [G]. If unsure, push harder, along the line of the fist. Wrong: the victim dodges a blow that has not landed.
5. **Turning to face something** [S, excerpt]. For something unexpected the eyes go first, then the head, the chest, and last the feet. When people know where it is, chest and feet start sooner and the body turns more as one piece.
   - Numbers: start after the signal: eyes 0.5 s, head 0.6, trunk 0.7, first foot 1.1. So after the eyes: head +0.1 s, chest +0.2, foot +0.6 [G, sum]. 10 adults, turns up to 180 degrees.
   - Words: "elicited eye, head, trunk and foot movements at latencies ca. 0.5, 0.6, 0.7 and 1.1 s, respectively"
   - Source: Experimental Brain Research 2008, eye-to-foot coordination in yaw (https://link.springer.com/doi/10.1007/s00221-008-1627-y)
   - Use: give each layer its own start time and let heavier parts take longer. One study found the head first (https://eprints.soton.ac.uk/365935), so eyes and head may also leave together. Wrong: the body turns like a statue on a plate.
6. **How much the head joins a look** [S, excerpt]. Middle-sized looks are made mostly with the eyes. The head does much more only in big ones.
   - Numbers: 20 to 50 degrees, eyes dominate; above 70, the head's share grows clearly. People walking and handling things in a space shared with robots; how many was not shown.
   - Words: "eye movements dominated between 20 and 50 degrees, while more significant shifts above 70 degrees significantly increased head contributions"
   - Source: Human Gaze and Head Rotation during Navigation, Exploration and Object Manipulation, 2024 (https://arxiv.org/pdf/2406.06300)
   - Use: split the angle in look-at: mostly eyes up to about 50 degrees, then ease in the head, then the chest [G]. For small looks the head starts 20 to 40 ms after the eyes (idle-research.md, section 6). Wrong: people aim the whole skull at everything, like owls.
7. **Blink with a turn** [S, excerpt]. A big turn of eyes and head nearly always comes with a blink, and the lids start with the turn, not after it.
   - Numbers: 97% of looks larger than 33 degrees; such blinks appear from about 20. A faster head and a bigger turn make one likelier.
   - Words: "EMG occurred with 97% of saccadic gaze shifts larger than 33"; "typically began simultaneously with the initiation of head and/or eye movement"
   - Source: Evinger et al. 1994, Not looking while leaping (https://link.springer.com/article/10.1007/BF00227203); J Neurophysiol jn.00820.2004 for the 20 degrees
   - Use: fire a blink on the first frame of any look over 33 degrees, about half the time between 20 and 33 [G], on top of resting blinks. Wrong: eyes that stay open through a turn look like glass.
8. **Changing move without a blend** [S, excerpt]. Gears of War 4 dropped blended transitions. As I understand the method, it switches at once and lets the leftover difference in pose and speed die away on top.
   - Numbers: no time was in what I read. A leftover speed that points away from the target is set to zero, or the pose overshoots.
   - Words: "eliminated these blended transitions altogether and chose to instead handle motion transitions as a post-process with a technique called \"inertialization\""
   - Source: David Bollo, GDC 2018 (https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions); overshoot note, arXiv 2602.21702
   - Use: it suits poses written by code: one offset and one speed per joint, no second pose to work out. Wrong: joints that change speed in one frame, or a body that passes through a rest pose between two moves.
9. **The formula for that** [G]. Let the leftover x(t) fall to nothing on the quintic fixed by its start value, speed and acceleration, and by zero value, speed and acceleration at the end time T.
   - Numbers: take x0 > 0 (flip the signs if not) and v0 <= 0 (if not, v0 = 0). T = min(T, -5 x0 / v0) when v0 < 0. a0 = max(0, (-8 v0 T - 20 x0) / T^2). A = -(a0 T^2 + 6 v0 T + 12 x0) / (2 T^5). B = (3 a0 T^2 + 16 v0 T + 30 x0) / (2 T^4). C = -(3 a0 T^2 + 12 v0 T + 20 x0) / (2 T^3). x = A t^5 + B t^4 + C t^3 + a0 t^2 / 2 + v0 t + x0.
   - From: the method is Bollo's as I know it; I solved the coefficients from the end conditions and tried 20,000 random cases: never past the target, always at rest at the end. With v0 = 0 it is the minimum-jerk curve.
   - Use: one per joint angle, in a typed array, nothing allocated. Try T = 0.2 to 0.3 s for small changes, up to 0.5 for the whole body [G]. Wrong: a pop at every change of move.
10. **A spring for parts that follow** [G]. For look-at, shoulders, hair or a carried load use a damped spring solved exactly, so the frame rate cannot change it.
    - Numbers: critically damped, y per second: j0 = x - goal; j1 = v + j0 y; e = exp(-y dt); x = goal + e (j0 + j1 dt); v = e (v - j1 y dt). Within 5% of the goal after 4.74 / y: y = 15.8 for 0.3 s, 10.5 for 0.45 s, 7.9 for 0.6 s. To overshoot a little: damping ratio 0.7 gives 4.6%, 0.6 gives 9.5%, 0.5 gives 16%.
    - From: standard spring mathematics, worked out and checked by calculation here.
    - Use: arms and head after a stop: 5 to 10% overshoot [G]. None for eyes, or for a hand that goes to a thing. Wrong: rubber limbs, or every part stopping dead together.
11. **Before the first step** [S, excerpt]. The pressure under the feet first goes back and toward the foot that will leave. That sends the body forward and over the other foot. It always comes before the heel lifts.
    - Numbers: about 1.9 to 2.0 cm back (SD 1.0 to 1.5) and 2.0 cm toward the stepping foot (SD 1.2); people aged 20 to 79, little change with age.
    - Words: "swing heel-off is systematically preceded by APA"; Search summary: "about 1.9 to 2.0 cm backward ... about 2.0 cm laterally toward the swing leg (SD 1.2)"
    - Source: Anticipatory postural adjustment patterns during gait initiation across the adult lifespan (https://pmc.ncbi.nlm.nih.gov/articles/PMC5546309/); https://www.jove.com/t/64088
    - Use: pressure is not seen, the hips are: see fact 12. Wrong: a foot lifts while the weight is still on it, and the figure floats.
12. **What that does to the hips** [G]. They slide toward the leg that stays, and a little forward, before the stepping heel lifts.
    - Numbers: about 2 cm (1 to 3) over about half a second, reaching 0.1 m/s.
    - From: a 2 cm pressure shift that rises and falls over 0.4 to 0.6 s under a body whose centre is 0.9 m up. The half second is my assumption; no healthy-adult figure was found.
    - Use: calm starts: pelvis first, heel 0.4 to 0.6 s later. In a fright shorten it, do not drop it. The player cannot wait: lean on the first frame, first step after 0.15 to 0.25 s [G]. Wrong: people leave like a train.
13. **Rhythm of steps** [S, excerpt]. No two strides take the same time. Healthy walking varies very little; unsteady people vary much more.
    - Numbers: SD as a share of the mean stride time: 1.1% young, 1.7% old and steady, 5.3% old who fall; healthy old people doing a second task 2.97 +/- 1.47%. At this game's walk (0.95 s a stride): 10, 16 and 51 ms [G, sum].
    - Words: "higher in elderly fallers (5.3 %) than in elderly nonfallers (1.7%) and young (1.1%)"
    - Source: Hausdorff 2007, Gait dynamics, fractals and falls (https://pmc.ncbi.nlm.nih.gov/articles/PMC2267927/); group figures from a paper that cites Hausdorff, page not certain
    - Use: vary each stride by that much and let its length follow, so the body's speed stays even [G]. More for the sick, drunk, exhausted and very old. Another study gives 49 ms for steady old people, so methods differ. Wrong: a metronome.
14. **Two walkers drift apart slowly** [G]. Small differences in rhythm do not hide twins, so start people at different points of the stride.
    - Numbers: stride times that differ by 2% take 25 strides (about 24 s) to get half a stride apart; at 1%, 50 strides.
    - From: my sum.
    - Use: give each person a random phase, a rhythm of their own and their own arm swing. Wrong: soldiers, or one animation copied.
15. **The same motion on two people** [S, excerpt]. Viewers find it, and different body shapes do not hide it. Different motions do more for a crowd than different bodies.
    - Numbers: none in what I read.
    - Words: Search summary: "body shape diversity did not influence participants' ratings of motion clone detection, and motion variety had a greater impact on their perception of the crowd"
    - Source: a crowd study whose title, authors and link the search did not show. Find it before quoting it.
    - Use: vary what bodies do before how they look: phase, rhythm, posture, arms, glances. Wrong: a crowd of copies.
16. **Arms swing unevenly** [S, excerpt]. Most people swing one arm further, usually the left, whichever hand they use.
    - Numbers: 334 adults, mean age 68.6 +/- 5.9; left to right about 2 to 1; difference index 39.5 +/- 21.8. If the index is the gap as a share of the larger arm, the smaller arm swings about 60% as far [G].
    - Words: "left-dominant arm swing is the norm in healthy human walking irrespective of walking condition or handedness"
    - Source: Killeen et al. 2018, Sci Rep 8:12803 (https://www.nature.com/articles/s41598-018-31151-9)
    - Use: per person, two in three swing the left more; scale the other arm by 0.4 to 0.8 and keep it for good. Wrong: equal arms march.
17. **When uneven steps show** [S, excerpt]. Small differences between left and right, and even large changes of rhythm, still look normal. A limp must be clearly bigger to be read.
    - Numbers: under 5% difference in step time or length, small knee differences and 25% changes of rhythm went unnoticed. A simulated walker, not filmed people.
    - Words: "step time and step length asymmetries less than 5%, small knee location differences, and gait cadence changes of 25% do not result in a change in perception"
    - Source: Handzic and Reed 2015, Perception of gait patterns that deviate from normal (https://digitalcommons.usf.edu/egr_facpub/68)
    - Use: healthy people, a fixed 1 to 4% each. Limps, start at 10% for a slight one and 20 to 30% for a bad one, with less time on the hurt leg [G]. Wrong: a limp nobody sees, or a pantomime.
18. **Walking on something that hurts** [S, excerpt]. People press less on a painful heel for as long as it hurts. Other changes fade in about a minute.
    - Numbers: 16 healthy adults, 4 km/h, a painful shock at the ankle at every heel strike.
    - Words: "one minute after the onset of painful stimulation, perceived pain levels stabilized and the other gait adaptations returned to pre-stimulation values"
    - Source: Frontiers in Human Neuroscience 2021 (https://www.frontiersin.org/articles/10.3389/fnhum.2021.762450/full)
    - Use: a big, guarded limp in the first minute after a wound, then a smaller steady one with a light heel [G]. Wrong: the same limp from the first second to the last.
19. **Fear: walking** [S, excerpt]. Frightened people take quick, short steps with the arms bent and most of the movement in the forearms: a scurry.
    - Numbers: no angles found. Sources disagree on step length; one sensor study found longer, faster strides in fear.
    - Words: "Sad walkers moved their entire arms whilst fearful walkers primarily moved their lower arms throughout their gait."
    - Source: Not all is noticed: Kinematic cues of emotion-specific gait (https://www.sciencedirect.com/science/article/abs/pii/S0167945717304840)
    - Use: hurrying in fear: elbows bent 60 to 90 degrees, upper arms close to the ribs, steps short and fast, shoulders up [G]. Running for life is a full stride. Wrong: a frightened person with a loose, swinging walk.
20. **Fear: going still** [S, excerpt]. Faced with a threat people first go stiller, not shakier. The body sways less and the heart slows, more so in the more anxious.
    - Numbers: 50 women on a force plate, angry faces; trial by trial, a slower heart goes with less sway. No start or length in seconds found.
    - Words: Search summary: "Angry faces induced significant reductions in body sway compared with neutral and happy faces"
    - Source: Roelofs, Hagenaars, Stins 2010, Facing Freeze (https://journals.sagepub.com/doi/abs/10.1177/0956797610384746); https://www.nature.com/articles/s41598-021-90968-z
    - Use: on seeing danger fade sway and fidgets almost to nothing in about 0.3 s, hold the breath, let only the eyes move, for 0.5 to 2 s; then run, fight or shake [G]. Wrong: someone trembling and shuffling while they stare at it.
21. **Grief and sadness: walking** [S, excerpt]. Slow, short steps. The whole arm hangs and swings very little, the head is bent, the chest closed.
    - Numbers: none found in two searches. The studies used acted or induced sadness, not the bereaved.
    - Words: Search summary: "sad walkers had less arm swing than other emotional walkers"; "posture tends to be slouched, with head flexion and chest contraction"
    - Source: Emotion Recognition from Skeleton Data, survey, 2025 (https://arxiv.org/pdf/2507.18026); the gait study of fact 19
    - Use: a quiet layer: speed x 0.7, step x 0.8, arm swing x 0.4, head down 10 to 20 degrees, chest rounded 5 to 10, a longer wait before setting off [G]. Wrong: a mourner with a springy walk, or a theatrical stoop.
22. **Crying** [S, excerpt]. The heart speeds up at the first tears and soon settles, breathing gets slower, and the body is back to normal some minutes later.
    - Numbers: all effects gone about 4 minutes after the start (sad films, laboratory). In 197 women another study saw the heart slow just before the tears.
    - Words: Search summary: "heart rate rose at crying onset and then subsided quickly"; crying effects gone "by about 4 minutes after onset"
    - Source: Hendriks, Rottenberg, Vingerhoets 2007 (https://digitalcommons.usf.edu/psy_facpub/1804); https://pubmed.ncbi.nlm.nih.gov/31282699/
    - Use: over minutes: slower breaths with small catches, then emptiness and stillness [G]. The sob itself is in docs/plans/RALENA-FLASHBACK.md line 198. Wrong: shoulders pumping on a loop.
23. **Cold, stage by stage** [S, excerpt]. Cold takes the fingers first, then steady walking, then the will. Shivering stops when things get worse, not better.
    - Numbers: hand skin under 22 C clumsier, under 15 C critical. Core about 33 C: staggering, apathy. 32 C: stupor, shivering begins to cease. 30 to 32 C: it stops.
    - Words: "dexterity is reduced when the skin temperature of the hand falls below 22 C and becomes critical below 15 C"; "shivering typically ceases as core temperature falls to 30 C to 32 C"
    - Source: StatPearls, Hypothermia (https://www.ncbi.nlm.nih.gov/books/NBK545239/); US Army, Human Physiological Responses to Cold Stress, ch. 11; the hand figures probably from OSHwiki, Working in the cold
    - Use: fumbling hands and second tries, then stiff knees and short steps, stumbles, slurred lines, then stillness [G]. Someone who has stopped shivering is dying: let those who know say so. The shiver itself is in idle-research.md, section 8. Wrong: one shiver for every stage.
24. **Out of breath** [S, excerpt]. Spent people bend forward and prop the hands on the knees, and it helps: the heart slows faster and each breath is bigger.
    - Numbers: in the first minute the heart fell about 53 beats with hands on knees, 31 with hands on the head. 20 trained women after four 4-minute runs at 90 to 95% of top heart rate.
    - Words: Search summary: "heart rate fell by about 53 beats in the first minute, versus about 31 beats for HH"
    - Source: Michaelson et al. 2019, Western Washington University (https://www.outsideonline.com/running/training/science/hands-on-knees-is-best-recovery-posture/?scope=anon)
    - Use: a few steps to stop, then bend, hands above the knees, arms straight, back and shoulders moving with each breath, head hanging; up again in stages over 30 to 60 s [G]. With a staff, lean on that. Wrong: a sprint that ends in a calm pose.
25. **Tired legs** [S, excerpt]. They step wider, stay more bent at the knee while they carry, and the trunk tips forward. Step width and trunk movement vary more, as they do under a heavy load.
    - Numbers: no percentages. A review found wider steps in most studies; step length is mixed; tired legs disturb the walk more than general tiredness.
    - Words: "Most studies that were reviewed reported an increase in step width and a decrease in knee joint moments following fatigue."
    - Source: Effects of Experimentally Induced Lower Limb Muscle Fatigue on Healthy Adults' Gait (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11939146/); load and fatigue, https://www.sciencedirect.com/science/article/abs/pii/S0021929011001084
    - Use: at full exhaustion: steps 20 to 40% wider, knees 5 to 10 degrees more bent, trunk 5 to 10 forward, step noise 3 to 5%, a scuffed foot now and then [G]. Wrong: a tired person who walks like a fresh one, only slower.
26. **Fever and sickness: walking** [S, excerpt]. Sick people take shorter, slower, wider steps, hold arms and knees stiffer and keep the head down. The first step is slower and shorter too.
    - Numbers: 19 volunteers made ill with endotoxin, 2 ng/kg; no angles shown. From moving dots alone, viewers picked out the sick by stiffness and slowness, not by other signs.
    - Words: Search summary: "shorter, slower, and wider strides, showed less arm extension and less knee flexion, and walked with a more downward-tilting head"
    - Source: Biological motion during inflammation in humans, 2020 (https://pubmed.ncbi.nlm.nih.gov/31785395/); The Walking Sick, 2023
    - Use: stiffness first (all joint swings down 15 to 30%), then slowness, then the head down about 10 degrees [G]. Neighbours can see it before anyone says it. Wrong: a cough on a healthy walk.
27. **Sick people fall out of time with others** [S, excerpt]. Two people together often move at the same moments. With one of them sick, that was missing.
    - Numbers: none in the excerpt.
    - Words: "simultaneous movement was selectively absent in dyads with a LPS-injected individual"
    - Source: Sick and detached: Does experimental inflammation impact on movement synchrony in humans? (https://vufind-test.katalog.k.utb.cz/SummonRecord/FETCH-LOGICAL-c447t-bc6f4ee66d363c9d35ffdc1466994436c9e4a71bf2350cd70d79f66438e828743)
    - Use: in talking pairs let one person's nod or weight shift answer the other's now and then; switch it off when one is feverish [G]. Not twins: the same moment, a different movement. Wrong: two people talking whose bodies never answer each other.
28. **Old age** [S, excerpt]. Turning slows steadily with age. Straight walking holds until about 65 and drops faster after 85, through shorter steps and a slower rhythm. Getting ready takes longer and the first step is shorter.
    - Numbers: when bracing for a task, pressure under the feet peaked at 227 ms in the young and 313 in the old. Step width varies nearly 20% more at about 73 than in the young.
    - Words: Search summary: "turning speed declines linearly with age, while gait speed holds steady until about age 65"; "about 227 ms ... in young adults and about 313 ms in older adults"
    - Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10955671; https://pmc.ncbi.nlm.nih.gov/articles/PMC6690591; https://pmc.ncbi.nlm.nih.gov/articles/PMC3954907/; https://www.sciencedirect.com/science/article/abs/pii/S0966636203000882
    - Use: at 80, a turn is several small steps with head and chest more together, and there is a beat before each move [G]. At 50 the walk is hardly slower. Wrong: old age as slow motion.
29. **Startle at a noise** [S, excerpt]. The lids close first, then the neck, then the shoulders and on down the body. The hands come late. Legs join sooner in someone standing than sitting.
    - Numbers: muscle start in 11 healthy adults at 110 dB: neck 54 ms, shoulder 69. Shin and calf about 40 and 60 ms sooner standing than sitting.
    - Words: "sternocleidomastoid (SC) (patients 80 ms; controls 54 ms) and the deltoid (DE) muscles (patients 113 ms; controls 69 ms)"
    - Source: Exp Brain Res 2006 (https://dx.doi.org/10.1007/s00221-006-0413-y); Brown et al. 1991, Brain 114:1891 (https://www.neuroscience.ox.ac.uk/publications/369009/) and J Neurol Neurosurg Psychiatry 54:892
    - Use: these are muscles; the times it shows are in docs/plans/RALENA-FLASHBACK.md line 187 (lids 20 to 40 ms, head 60 to 120, shoulders 100 to 121, arms 125 to 195, legs 145 to 395). Wrong: the whole body jumps in one frame.
30. **Pulling back from pain** [S, excerpt]. The arm starts to pull back by reflex before the person decides to.
    - Numbers: muscles start in under 100 ms, at least 40 ms ahead of a willed pull; reflex waves at 50 to 90 and 90 to 150 ms; limb movement was measured from 125 to 200 ms. Painful electric shocks to the finger, not heat.
    - Words: "Latencies of EMG activity were <100 ms for most proximal and forearm muscles, and at least 40 ms prior to voluntary withdrawal movements."
    - Source: J Neurosci 2006, 26(13):3505 (https://www.jneurosci.org/content/26/13/3505); https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11329128/
    - Use: burn, thorn or blade: the hand leaves after about 8 frames, then face and head, then the other hand goes to the hurt [G]. Wrong: a cry while the hand is still in the fire.
31. **Shoved, or the ground moves** [S, excerpt]. Legs and trunk answer by themselves in about a tenth of a second.
    - Numbers: 73 to 110 ms to the first muscle activity, standing adults on a floor that jerks.
    - Words: "brief forward and backward surface perturbations on standing subjects produced leg and trunk muscle responses with 73- to 110-ms latencies"
    - Source: from the balance-recovery results; which page is not certain (https://www.researchgate.net/publication/12822959_Biomechanical_influences_on_balance_recovery_by_stepping is one of them)
    - Use: a shove carries chest and head first, ankles and hips catch it 5 to 8 frames later, then a step if that was not enough [G]. Wrong: a shoved person goes stiff, or slides without a step.
32. **Falling: the hands** [S, excerpt]. In a sudden fall from standing the arms wake after about an eighth of a second and the hands reach the ground in about two thirds.
    - Numbers: hands land after 550 to 800 ms, 680 on average (young adults). Biceps start at 120 +/- 18 ms, triceps at 126 +/- 17 (forward falls, another study).
    - Words: "hand impact with the ground generally occurs within 550 to 800 ms, with an average of 680 ms (Hsiao and Robinovitch, 1998)"
    - Source: Hsiao and Robinovitch 1998, cited in a later fall study; which page cites it, and which one gives the muscle times, is not certain (https://pmc.ncbi.nlm.nih.gov/articles/PMC10257944 is the likeliest for both)
    - Use: arms start 7 to 8 frames after balance goes and reach for the ground. A body that falls without reaching reads as unconscious or dead, so keep that for them [G]. Wrong: a waking person falls like a plank.
33. **Stab: speed** [S, excerpt]. A knife arrives fast. Overarm is faster than underarm.
    - Numbers: at the target 2.6 to 9.2 m/s, mean 5.8 (17 volunteers, near full effort); overarm about 10, underarm about 7; men 8.6, women 6.6 with the better hand; the whole movement 0.62 to 1.07 s.
    - Words: Search summary: "velocities of 2.6 to 9.2 m/s (mean 5.8 m/s), with energies of 7 to 103 J (mean 36 J)"
    - Source: Int J Legal Med 2025 (https://link.springer.com/article/10.1007/s00414-025-03622-y); https://www.jtraumainj.org/journal/view.php?doi=10.20408%2Fjti.2023.0057; https://arxiv.org/pdf/0811.3955; https://wires.onlinelibrary.wiley.com/doi/10.1002/wfs2.70012
    - Use: these are speeds at the target, so the hand must not slow down before it lands. Wrong: a knife that is placed, not driven.
34. **The fast part of a blow is short** [G]. Most of a blow is getting ready and getting back.
    - Numbers: to reach 5.8 m/s over 40 to 60 cm takes 140 to 210 ms (about 3 to 4 g); 10 m/s takes 80 to 120 ms.
    - From: my sum on the speeds of fact 33, with a steady push.
    - Use: 8 to 12 frames of strike, 5 to 7 for an overarm one, after a slower wind-up, fastest at contact. docs/MOVEMENT.md says our fist is slowest at contact: that is backwards. At 30 ticks a second it is only 3 to 6 ticks, so blend between ticks. Wrong: the fist floats to the face.
35. **Order in a throw** [S, excerpt]. The big near parts go first. Each part further out peaks later and faster.
    - Numbers: the elbow starts to straighten fast about 60 ms before release; shoulder and elbow are at their fastest 40 ms before it (baseball pitching).
    - Words: "Approximately 60 ms before release, the elbow joint action changed from flexion to extension"; "The linear velocities of the shoulder and elbow peaked 40 ms prior to release of the ball"
    - Source: ISBS conference archive, Konstanz, one of two papers (https://ojs.ub.uni-konstanz.de/cpa/article/view/2228/2085)
    - Use: hips, chest, upper arm, forearm, wrist, each 30 to 50 ms after the one before [G]; the same order for a punch or a stab, where no timing was found. Wrong: all joints start and stop together, like a door.
36. **Bodies in the air** [S, excerpt]. Viewers see a wrong sideways speed sooner than a wrong height, and extra speeding up sooner than slowing down. They are stricter with people than with balls, about gravity too.
    - Numbers: no thresholds in what I read.
    - Words: Search summary: "horizontal-velocity errors were easier to spot than vertical ones, and added acceleration was easier to catch than added deceleration"; "observers are more sensitive to manipulations of the coefficient of gravity when presented with human ballistic motion"
    - Source: Reitsma and Pollard 2003 (https://ri.cmu.edu/?p=8709); Reitsma, Andrews, Pollard 2008 (https://www.ri.cmu.edu/?p=10106); Disney Research (https://studios.disneyresearch.com/wp-content/uploads/2019/03/Perceptual-Evaluation-of-Motion-Editing-for-Realistic-Throwing-Animations-Paper.pdf)
    - Use: in the air keep the sideways speed constant and fall at 9.81 m/s2. Never slide a body in flight to hit a mark: correct it before take-off [G]. Wrong: a jump that steers, a fall that floats.
37. **Longer reach, faster hand** [S, excerpt]. For a longer reach people move faster, not only for longer. The first push lasts nearly the same time whatever the distance.
    - Numbers: peak hand speed rises in a straight line with distance (11 young adults, elbow movements). No table of times for 10 to 70 cm was found.
    - Words: Search summary: "peak tangential hand velocity scaled linearly with movement distance"
    - Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC3769166; https://pmc.ncbi.nlm.nih.gov/articles/PMC3606602
    - Use: starting times, unhurried [G]: 10 cm 0.5 s, 30 cm 0.7, 50 cm 0.85, 70 cm 1.0; with fact 1 they peak at 0.4, 0.8, 1.1 and 1.3 m/s. Half the time if urgent, a third more if tired, old or cold [G]. Wrong: every reach at one speed, or in one time.
38. **The hand opens on the way** [S, excerpt]. It is widest well before it arrives, a little wider than the thing, then closes onto it. For bigger things the widest point comes later.
    - Numbers: widest at about 60 to 70% of the reach, while the hand is already slowing.
    - Words: Search summary: "reached about 60-70% into the movement, after which the fingers close on the object"; "a little wider than the width of the target object"
    - Source: https://pubmed.ncbi.nlm.nih.gov/1769391/; https://pubmed.ncbi.nlm.nih.gov/11470412/; https://pmc.ncbi.nlm.nih.gov/articles/PMC3566380
    - Use: a second curve for the fingers that peaks at 0.65 of the reach and ends on contact. Wrong: a claw from the start, or a hand that snaps shut on arrival.
39. **Fingers in time with the body** [S, excerpt]. Fingers that are out of time are noticed. Wrong fingers change what people think is going on even when they rate the quality the same.
    - Numbers: errors of about 0.1 s can be seen, depending on the movement. Captured fingers rated best of four (captured, none, keyed by hand, random).
    - Words: Search summary: "Synchronization errors of about 0.1 s could be detected"
    - Source: Jorg, Hodgins, O'Sullivan 2010, The perception of finger motions (https://sciweavers.org/node/182194)
    - Use: keep finger changes within about 3 frames of what the hand does [G]. Wrong: mitten hands, or a grip that closes after the thing has moved.
40. **Hands and words** [S, excerpt]. A gesture that pictures a word starts its stroke before the word. A beat lands on or just before the stressed syllable.
    - Numbers: 200 to 500 ms before the word; on average 0.36 s before the sentence accent.
    - Words: "the stroke onset of representational gestures often precedes the onset of their lexical affiliate by approximately 200-500 ms"; "gesture strokes tend to precede sentence accent by 0.36 s on average"
    - Source: Leveraging Speech for Gesture Detection, 2024 (https://arxiv.org/pdf/2404.14952); https://www.researchgate.net/publication/260035197_The_interaction_of_pitch_accent_and_gesture_production_in_Italian_and_English
    - Use: mark the stressed word in each voice line, start the stroke 0.3 s before it, peak on it, hold, let the arm down [G]. Head nods differ: in French they peak after it. Wrong: hands that wave on a loop, or follow the word.
41. **How long a transition takes** [S, excerpt]. People cannot tell two transition lengths apart unless they differ by about a quarter of a second. A length worked out for each pair of moves beats one fixed length.
    - Numbers: just noticeable difference 7 to 8 frames (0.23 to 0.27 s if at 30 a second [G]); preferred to a fixed 10 frames; lengths used range from 0.03 to 2 s.
    - Words: Search summary: "just-noticeable difference for motion blends at roughly 7 to 8 frames"; "Participants preferred both over a fixed 10-frame blend"
    - Source: Wang and Bodenheimer 2004 (http://www.vuse.vanderbilt.edu/~bobbyb/pubs/sca2004wb.html), quoted in https://people.computing.clemson.edu/~sjoerg/docs/Joerg11_Dissertation.pdf
    - Use: let the time follow the size of the change: small shifts 0.15 to 0.25 s, standing to walking 0.3 to 0.5, sitting or kneeling 0.6 to 1.2 [G]. Do not fine-tune hundredths. Wrong: a snap, or a body that swims between two poses.
42. **Lags, leans and stops, one maker's values** [S]. A game-craft guide in Unity's skill set gives starting values.
    - Numbers: each hanging part lags the one before by 0.05 to 0.1 s; head turn toward a point of interest limited to about 60 degrees; on stopping the walk fades out over 0.3 s; lean about 8 degrees at full acceleration, 5 into turns.
    - Words: "each segment lags its parent's rotation by 0.05-0.1 s"; "on stop, blend gait amplitude to zero over 0.3 s"; "a hard stop at full pose is the giveaway"
    - Source: Unity, craft-game-floors guide, Character Motion (local copy, read in full)
    - Use: written for simple stylised figures: take the lags and the fade, leave its squash and stretch. A real lean follows the push: angle = atan(acceleration / 9.81), so 8 degrees means 1.4 m/s2 [G, sum]. Wrong: a walk that stops dead at full stride.
43. **Motion from another body** [S, excerpt]. Viewers can hardly say that a motion comes from a different body than the one shown, but it changes how they judge what the action did.
    - Numbers: none in what I read.
    - Words: Search summary: "observers were barely able to explicitly detect shape-motion inconsistency, though it had a systematic, action-specific effect on the perception of action outcomes"
    - Source: Kenny et al. 2019, Perceptual Effects of Inconsistency in Human Animations (https://www.biomotionlab.ca/Text/KennyEtAlTAP2019.pdf)
    - Use: one person's recording is fairly safe for walking about. For lifts, throws and blows scale speed, lean and effort to the body that does it [G]. Wrong: a thin girl throws with a soldier's weight.
44. **Drunk** [S, excerpt]. Drunk people widen their base: men turn the feet out more, women set them wider. Sway grows with drink; steps get shorter and slower.
    - Numbers: 100 young adults (50 women, 50 men) at 0.11% breath alcohol; sway rose with blood alcohol from 0.22 to 1.59 per mille. No percentages found.
    - Words: "males in forward gait increase their stability by increasing their foot rotation, while females increase their step width"
    - Source: Sci Rep 2022 (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9637089/); 1999 posturography (https://link.springer.com/content/pdf/10.1007/s004140050245.pdf)
    - Use: slower, wider, step noise 4 to 6%, slow sway, corrections that come late [G]. Wrong: a comic zigzag.
45. **Anger: walking** [S, excerpt]. Longer steps, more arm swing, feet put down harder.
    - Numbers: no sizes in the excerpts.
    - Words: "the angry gaits were relatively more heavyfooted than the other gaits, and proud and angry gaits had longer stride lengths than happy or sad gaits"
    - Source: a review of gait and emotion (https://arxiv.org/pdf/2003.11461 or https://ar5iv.labs.arxiv.org/html/1906.11884; the search did not show which)
    - Use: step x 1.1, arm swing x 1.3, harder footfall sound, trunk a little forward [G]. Wrong: an angry face on a calm body.

## Gaps

- **No paper was opened.** This session's network refuses PMC, PubMed, arXiv, Wikipedia and the publishers. Only fact 42 was read in full. Check an [S, excerpt] number before quoting it outside the team.
- **Budget:** 39 searches, over the "about 30" asked for.
- **Not searched, for that reason:** the two-thirds power law; how both hands work together; tremor size; how hunger changes movement; walking with a hurt arm. The repo has parts: tremor 8 to 12 Hz (docs/plans/RALENA-FLASHBACK.md line 194, docs/LISUNA-BODY-MEMORY.md), starvation (docs/BODY-SHAPE.md line 91), the held arm (docs/LISUNA-BODY-MEMORY.md, "The bitten arm").
- **From memory only, no source seen, check first:** along a curve speed goes with the cube root of the radius (half the radius, 79% of the speed); two hands that reach for two things start and land together; leg and back muscles start 50 to 100 ms before a quick arm raise.
- **Looked for and not found, movement:** times for reaches of 10 to 70 cm; how long the shift before a first step lasts in healthy adults; how many ms the legs lead a raised arm; arm swing in degrees and its variation from step to step; pelvis, trunk and wrist timing in a throw; any timing inside a punch.
- **Looked for and not found, people:** gestures per minute; how long people look at each other when talking; reaction to being touched or grabbed; when a saving step leaves the ground; how long freezing lasts, or freezing before an armed attacker.
- **Looked for and not found, states:** joint angles for fear, grief or anger (two searches); sob rate and grief posture; breaths per minute when spent; shiver size; muscle power lost per degree of cold; time on the hurt leg, lean and speed in a limp; percentages for drink; walking speed by decade.
- **Looked for and not found, animation:** how many kg of wrong weight viewers notice in a lift; the size of a gravity error they see; blend times or spring values from Gears of War or other shipped games.
- **Sources that disagree:** eyes or head first in a turn; short or long steps in fear; heart faster or slower before tears; how much steady old people vary (1.7% of the stride, or 49 ms).
- **Not repeated, already in idle-research.md:** stance length, fidgets, weight shifts, sway, breath, looks and blinks a minute, face touching, shiver rate.
- **Who was measured:** mostly modern, healthy adults in laboratories. Fear and sadness were acted, or raised with pictures, films or faces. As far as the excerpts show, nobody was measured in a real bereavement, attack or famine; and none of it is from the 1400s or the islands.
