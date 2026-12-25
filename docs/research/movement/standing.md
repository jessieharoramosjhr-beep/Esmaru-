# How people stand: research for idle animation

24 Dec 2026. Reading only: nothing in the repo was changed, built or run, and nothing here was checked on screen.

**Tags.** `[S, excerpt]` = a published source read only in search excerpts, because page fetches are blocked here (five hosts
refused); the tag is the link. `[S, repo]` = read in this repo at the line given. `[G]` = my inference. `[G, calc]` = my
arithmetic on sourced numbers. "Link likely" = the claim was in the results, but which page it came from is not certain.
Sizes are life size. People are drawn at 85% (`docs/MOVEMENT.md:105`): multiply cm by .85. Angles, times and shares of body
height stay as they are.

## 1. What to build first

1. **Take the push-out off standing arms, in both places.** [S, repo]
   - `source/main/023-visuals-v94.js:1305` `else{lz=Math.min(lz||0,-room);rz=Math.max(rz||0,room)}`
   - `source/main/055zzzzzs-stride.js:504` `else { A.lz = min(A.lz || 0, -R.room - .05 * r); A.rz = max(A.rz || 0, R.room + .05 * r); }`
   - `D.lisunaMesh` has its own branch just above each (`loose`, 023:1286 and stride:502).
   - The stride module switches the 023 copy off for the people it handles (stride:447), so fixing 023 alone changes little.
   - **Trap:** that `min`/`max` also hides two offsets that pull the arms IN: `POSE834.rest` `lz:.08,rz:-.08` (013:413) and
     `ARM78.out` .07 (011:6734: `G.lz+=ARM78.out*wl;G.rz-=ARM78.out*wr`). By the sign rule at 023:1224 that is inward, not out
     as FACTS.md says. Remove only the push and arms land about .15 rad inside the bind pose (bodies with `D.mbS` get `HMB.ab` = .12
     back out, 023:1343 and 011:299). Set the angle you want; don't leave the sum.
2. **Let clasped hands meet.** `POSE834.clasp` is `{la:.12,lf:.8,ra:.12,rf:.8,lz:.5,rz:-.5}` (013:413). The push-out overrides the
   two .5s but keeps the 46 degree elbow bend. By my arithmetic the wrists would roughly meet as written (counting from plumb,
   not from the bind pose); with the arms at 25 degrees they are about .8 m apart, forearms held up with nothing between them. It is picked 2 times in 5 for ordinary people
   (023:533), 2 in 3 for fear and hurt, 3 in 4 for grief (013:413). I think this, more than the resting arm, is what reads as
   "sticking up". [S, repo] for the values, [G, calc] for the gap.
3. **Resting arm:** upper arm about 8 degrees out from plumb (6 to 11), 0 forward, turned in 15 to 25 degrees, elbow bent 15 to 18
   (.27 to .32 rad); palm to the thigh, thumb forward, fingertips at mid-thigh. The turn-in channel exists: `o._ly` negative,
   `o._ry` positive (stride:507 uses it for running). Setting either also makes `freeArms16` return false (023:1234).
4. **Check it by width, not by angle.** Across both hanging arms a person should be about a third of their standing height
   (31 to 34%). Today's 25 degrees works out at 55 to 58% [G, calc]. This test works on any mesh, whatever its bind pose.
   Measure the arms, not a wide skirt or cloak.
5. **Stop pushing arms forward.** `ARM78.fwd` .2 plus the resting .04/.02 holds a standing upper arm 13 to 14 degrees forward. The
   measured value is 0. The stride module already fades ARM78 out as people walk (stride:441); it should be off at rest too.
6. **One weight value should drive tilt, sideways slide, free knee and spine,** changing about every 30 s, then staying put.
7. **One breath per person,** about 16 a minute. Three clocks run now (section 11).
8. **Leave the rate of looks alone;** it already matches the one count I found. Cut the small body fidgets.

## 2. The resting arm

- **Angle.** Pins in the bones, relaxed standing: upper arm 11.0 ± 1.0 degrees from the trunk in 12 people without shoulder pain,
  15.0 ± 1.8 in 10 with it [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC4684907/).
- **CT scans of 79 healthy adults standing, arms at the sides** (medians, middle half): on the shoulder blade the upper arm is 4.5
  degrees out (0.9 to 7.8), turned in 9.0 (2.2 to 19.0) and 0.3 back; elbow bent 15.5 (13.2 to 18.1); forearm angled out 9.8
  (women 10.4, men 8.1); forearm turned 90.2 (79.6 to 99.4), which is palm to thigh. They were told to face the palms in
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013055/). Adding the blade's own 9.2 gives about 14 out and up to 38
  turned in from the trunk [G, calc].
- **A relaxed arm is not plumb.** Zeroing an angle sensor on it makes later arm angles read about 15 degrees low (40 people); the
  authors give no reason [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/39851325/).
- **Width is the tighter limit.** A big man (95th percentile, 1950s US Air Force) was 58 cm at the widest
  [S, excerpt](https://liftescalatorlibrary.org/paper_indexing/papers/00000059.pdf). The excerpt does not say the arms were counted;
  the size says they were [G]. Upper arms at 11 to 14 degrees with straight-hanging forearms come to 64 to 75 cm, too wide. At 8 degrees with
  the forearm turned in they come to 54 to 58. So aim for 8 and treat 11 as the ceiling [G, calc].
- **Where the hand lies:** then about 5 to 9 cm out from the side of the hip and 9 to 10 cm in front of the shoulder line, beside the front
  half of the thigh; 4 to 8 cm out as drawn [G, calc]. The same sum for 25
  degrees gives .24 to .27 m as drawn, in line with the measured .27.
- **Height:** knuckles at 41.7% of height in men, 42.2% in women
  [S, excerpt](https://ergocenter.ncsu.edu/wp-content/uploads/sites/358/2026/02/01-Anthropometry-Summary-Tables.pdf); fingertips at
  about 37.5% [S, excerpt](https://www.ergocenter.ncsu.edu/wp-content/uploads/sites/18/2017/09/Anthropometric-Summary-Data-Tables.pdf).
- **Palm:** toward the body, elbows a little bent, forearms slightly forward; stiff arms and palms facing back count as faults
  (Kendall, second-hand) [S, excerpt](https://orthofixar.com/?p=6586).
- **Carrying angle** in 600 people: men 10.97 ± 4.27, women 15.07 ± 4.95 degrees, larger on the dominant side
  [S, excerpt](https://link.springer.com/article/10.1007/s00276-003-0185-z). Other studies give 10 to 13 and 12 to 15
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC12156686). The rig has none. Leave it out: it swings the
  forearm outward, past what the width check allows [G, calc].
- **Fingers** curl more toward the little finger. Middle/end joints at rest: index 40/9, middle 49/14, ring 55/17, little 47/22
  degrees; the wrist rests about 16 back
  [S, excerpt](https://www.tandfonline.com/doi/pdf/10.1080/10803548.2014.11077038?role=button). The hand meshes are close
  (055v:290: 30/14, 38/18, 45/22, 49/24). Low priority.
- **Tired or sore arms** hang about 3.4 degrees more bent, worst after a day, gone in a week
  [S, excerpt, link likely](https://digitalcommons.wku.edu/ijesab/vol8/iss7/47).

## 3. Legs, hips and feet

- **Uneven is normal.** People watched unaware in queues, stations and street talk: 1,810 stances, 1,423 uneven (79%), weight almost
  all on one foot, that knee straighter, the other bent (Smith 1953)
  [S, excerpt](https://actaorthop.org/actao/article/view/30890). The scan is unclear on the number of people (250 or 750).
- **Hips:** over 2 h of standing (21 people) the pelvis tilted 3.5 ± 1.7 degrees and the low spine bent back 4.1 ± 1.6; 71% were uneven
  more than 90% of the time [S, excerpt](https://www.pubmed.gov/38713086/). So the chest stays within about a degree of level
  [G, calc]. A note on Jessie's own clip says the same: "tilts the hips about 4 degrees while the shoulders stay level" (023:475)
  [S, repo].
- **The strong opposite shoulder tilt is art:** contrapposto is described in sculpture
  [S, excerpt](https://www.getty.edu/education/k-12-learning/strike-a-pose-exploring-contrapposto). I found no measured
  shoulder angle for relaxed people. Keep it small.
- **Sideways slide** needed to load a foot = (its share of the weight − ½) × 17 cm: 75% takes 4 cm, 90% takes 7 cm; 3.6 and 5.8 as drawn
  [G, calc]. The hip over the standing leg is the high one, and it slides out over that foot.
- **Feet:** heel centres 17 cm apart, 14 degrees between the feet (about 7 each), 262 people aged 19 to 97, small age and sex differences, large
  personal ones [S, excerpt](https://data.zhenzhi.com/details/1/903011102). Give each person their own stance and keep it.
- **Old people do not clearly stand wider** when quiet: 17.7 ± 4.7 cm, range 10 to 28
  [S, excerpt](https://link.springer.com/10.1007/s00415-022-11144-5).

## 4. How often people move

- **Each stance lasts about 30 s;** 93% are under a minute (Smith, same link). Good fit: add three random waits averaging 10 s each,
  which gives 94%; share the stances 21% even, 39% left, 39% right [G, calc].
- **Standing 30 minutes, 10 young adults** (Duarte and Zatsiorsky 1999)
  [S, excerpt](https://journals.humankinetics.com/view/journals/mcj/3/1/article-p12.xml):

  | | Front to back | Side to side | What it is |
  | --- | --- | --- | --- |
  | Fidget | every 59 ± 15 s | every 49 ± 16 s | quick, returns to the same place |
  | Shift | every 316 ± 292 s, 17 ± 15 mm | every 199 ± 148 s, 22 ± 38 mm | a step to a new place |
  | Drift | every 319 ± 173 s | every 529 ± 333 s | slow, continuous |

- Load, vision, floor and shoe sole made no significant difference to these counts
  [S, excerpt](https://data.zhenzhi.com/details/1/908696673). Lab standing is calmer than street standing, so use Smith for people
  waiting and talking, Duarte for guards and watchers [G].
- **Old people shift less,** not more: 4 times fewer big transfers in 30 minutes
  [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/21041088/). Over 2 h shifts get more frequent and shorter
  [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/20737337/).

## 5. Sway and breath

- **Sway is almost invisible.** Pressure point 3.0 ± 0.8 mm from centre on average in the young, 3.5 ± 1.2 in the old
  [S, excerpt](https://www.redalyc.org/pdf/3010/301037990043.pdf); 9 mm/s
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170532); body turn up to about 1 degree, slower than 1 Hz
  [S, excerpt](https://dx.doi.org/10.1016/j.gaitpost.2004.05.005). It is irregular noise, not a sine
  [S, excerpt](https://bmclab.pesquisa.ufabc.edu.br/pubs/nl00.pdf).
- **Ankle and hip:** trunk and legs move together below about 1 Hz and opposite above it
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC2731554).
- **It still matters to feeling:** a character with natural captured sway was read as in more pain, and moved viewers more, than the same face on a
  still body [S, excerpt](https://www.nature.com/articles/s41598-021-91710-5).
- **Breath:** 15.8 a minute, middle half about 3.2 wide, 2,224 adults
  [S, excerpt](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11896064/); children 6 to 12, 14 to 22
  [S, excerpt](https://health.clevelandclinic.org/pediatric-vital-signs/).
- **Chest** moves 3 to 5 mm up and forward, 1 to 2 mm sideways; the belly only forward (5 seated people)
  [S, excerpt](https://core.ac.uk/display/8855411). Women use the ribs more, age shifts it to the belly
  [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/30967355/). Under clothes, quiet breath should barely show [G].
- **A sigh,** over 3 times a normal breath, comes 9 to 12 times an hour
  [S, excerpt](https://scilit.net/publications/8e3c942002f50fb1736cfad3f213681e). That one can show in the shoulders [G].

## 6. Eyes and head

- **People waiting for a bus** (9 people, 14.5 min): 142 gaze shifts, so 9.8 a minute [G, calc]. The ground was the top target, 25%, about 1.5 s a
  look; cars 0.9 s, shops 0.7 s. Lids close just before the head turns; walkers almost never look up
  [S, excerpt](https://secom.ru.is/publications/IVA2009b.pdf).
- **Eyes first:** the head follows 20 to 40 ms later and hardly moves for looks under 20 to 25 degrees
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847).
- **Jessie's own timing** (023:586 to 588): a glance turns the head about 20 degrees in a third of a second, holds 2 to 4 s and returns as fast; now and then
  they look round over a shoulder, head about 75 degrees, for 2 to 3 s [S, repo].
- **Blinks:** 17 a minute at rest, 26 talking, 4.5 reading [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/9399231/).

## 7. Age

- **Upper back:** curve normally 20 to 40 degrees; over 40 in 20 to 40% of people past 60 and 55% past 70
  [S, excerpt](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8268398/). Children go from 25 at age 7 to 38 at 19
  [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/19308494/).
- **From about 50** the neck curve, upper back and knee bend all increase, more in women
  [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC6402106). That is Ralena's age (a take is labelled "at 50",
  `docs/HANDOFF-LIVE.md:594`): a hint in the neck and upper back, not a stoop [G].
- **Head forward:** ear-to-neck angle 48.1 ± 6.5 degrees in older people [S, excerpt](https://core.ac.uk/works/18819944), 55.9 ± 2.8 in the young
  [S, excerpt](https://digitalcommons.wku.edu/ijesab/vol16/iss3/53). Separate studies.
- **Children** under 12 sway more [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC3090421/). In 65 minutes of sitting and playing the most
  restless third changed posture 53 times an hour, the least 11
  [S, excerpt, link likely](https://www.deakin.edu.au/about-deakin/news-and-media-releases/articles/fidget,-jiggle,-wriggle-and-writhe-for-health-benefits-deakin-study).

## 8. States

- **Fear makes people stiller, not shakier.** At a height sway gets smaller and faster, with a lean away from the edge
  [S, excerpt](https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2018.00789/full). Facing angry faces, sway and
  heart rate dropped (50 women)
  [S, excerpt](https://research.vu.nl/en/publications/facing-freeze-social-threat-induces-bodily-freeze-in-humans/). Whether fear raises
  the breathing rate was mixed in what I read; I kept no single source for it, so treat it as open.
- **Alert** [G]: weight even, knees soft, no fidgets, eyes moving and body not. No source for the whole pose.
- **Cold:** steady fine shiver at 4 to 8 Hz with stronger bursts 6 to 12 times a minute
  [S, excerpt, link likely](https://link.springer.com/doi/10.1007/s00421-019-04288-2), starting in the trunk, then the limbs
  [S, excerpt, link likely](https://ncbi.nlm.nih.gov/books/NBK232852). 30 minutes at −20 C lengthened sway by 22 to 29%
  [S, excerpt](https://eprints.chi.ac.uk/id/eprint/1374/). Curling up to cover skin is a standard response
  [S, excerpt, link likely](https://www.ncbi.nlm.nih.gov/books/NBK541107/); arms crossed on the chest only in a popular source
  [S, excerpt, weak](https://scienceinsights.org/which-actions-help-the-body-conserve-heat/).
- **Tired:** tired back muscles make sway faster and wider [S, excerpt](https://stacks.cdc.gov/view/cdc/185855). More frequent shifts, one hip
  slung out, arms more bent [G].
- **Sadness:** slumped, less arm swing, less head bob, more side sway, measured walking
  [S, excerpt](https://typeset.io/pdf/embodiment-of-sadness-and-depression-gait-patterns-11q6y2qsvq.pdf). **Grief:** drooping head, hands over
  eyes, mouth or forehead [S, excerpt](https://vbn.aau.dk/en/publications/the-body-in-grief).
- **Touching the face:** 23 times an hour (26 students, range 4 to 153) [S, excerpt](https://pubmed.ncbi.nlm.nih.gov/25637115/), about 4 s each
  [S, excerpt](https://www.nottingham.ac.uk/news/drivers-pick-rub-and-scratch-their-faces-nearly-30-times-an-hour-study-finds), more with bad
  feelings [S, excerpt](https://pmc.ncbi.nlm.nih.gov/articles/PMC6413902). So one every 2 to 3 minutes, not a loop.
- **Self-soothing:** asked to choose, nearly all of 159 people put one hand on the heart and one on the belly, and stress hormone fell
  [S, excerpt](https://doaj.org/article/bafdd50985024ec9bc8f831610a16e63).
- **Folded arms:** left on top 54%, right 42% [S, excerpt](https://en.wikipedia.org/wiki/Arm_folding). Fix it per person.

## 9. Loads, staff, bare feet

- **Bag on one strap** (10 girls, 20% of body weight): trunk leans away from the load
  [S, excerpt](https://ojs.ub.uni-konstanz.de/cpa/article/view/805/714); in 11 to 13 year olds the loaded shoulder also rises
  [S, excerpt, link likely](https://informahealthcare.com/doi/abs/10.1080/001401397187928).
- **Back load:** trunk leans forward from 10% of body weight
  [S, excerpt](https://research-portal.uws.ac.uk/en/publications/immediate-responses-to-backpack-carriage-on-postural-angles-in-yo/), head about 3.5
  degrees forward (14 pooled studies) [S, excerpt, link likely](https://content.iospress.com/articles/work/wor203088).
- **6 kg child in a side sling** (15 women, standing): upper back 6.4 degrees rounder, 5.3 more twist; sources disagree on which way. In front:
  more low-back arch [S, excerpt](https://arbor.bfh.ch/entities/publication/27fb3e87-acda-4b5b-b757-b6485d6ec921).
- **Resting on a stick is well recorded, but not here.** A Nuer man with one leg resting on the other, 1920s
  [S, excerpt](https://web.prm.ox.ac.uk/southernsudan/details/1998.346.347/index.html); a Ju/'hoansi man on one leg, leaning on a stick, 1952-53
  [S, excerpt](https://collections.peabody.harvard.edu/objects/details/778600).
- **Canaries:** the lanza was for moving over rough ground and working the flock
  [S, excerpt](https://rtvc.es/30-anos-de-las-jurrias/). A Spanish search found nothing on how shepherds rested on it. So no one-legged stance for the
  Keilan: hands stacked on the pole at chest height, weight on one leg, chin low when tired [G].
- **A stick steadies:** a light touch halves sway [S, excerpt](https://link.springer.com/article/10.1186/s12984-022-01067-7); a cane takes 6.5 to 7.7% of body
  weight in older people [S, excerpt](https://www.koreascience.or.kr/article/JAKO200016549673132.page). Slow the shifts of anyone on a staff [G].
- **Bare feet:** lifelong barefoot people have wider feet, a straighter big toe and a gap beside it
  [S, excerpt](https://link.springer.com/10.1038/s41598-021-98070-0). Nothing found on how they stand. In shoe-wearers bare feet sway slightly less than
  sandals (30 men) [S, excerpt, link likely](https://doaj.org/article/394ee9cfbea246ccb603ab9977f2e1d5): millimetres, not visible [G].

## 10. What game makers say

- **Avalanche** (Jon Maine): the idle is "a common position for all other motions to come from and go to", and "The enemy of animators creating idles
  is repetition". They add layers over one pose and blend relaxed into out of breath by time spent running
  [S, excerpt](https://www.gamesradar.com/deceptively-complex-art-doing-nothing-standing-around/).
- **Naughty Dog, Uncharted** (GDC 2008): movement, breathing and face are separate layers added to one pose; look-at is neck and spine IK plus an added layer
  [S, excerpt](https://media.gdcvault.com/gdc08/slides/S6169i1.pdf).
- **The Last of Us Part II:** every character has a heart rate that drives the breath
  [S, excerpt](https://gamesradar.com/the-last-of-us-2-working-heartbeat), which changes with activity, injury and stealth
  [S, excerpt](https://www.engadget.com/the-last-of-us-part-ii-sound-breakdown-175847688.html).
- **Guerrilla** (Aloy): idles chosen by priority: out of breath, then rain, then relaxed after no input
  [S, excerpt](https://80.lv/articles/animation-details-in-character-movements).
- **Red Dead Redemption 2:** I found no maker's account of its idles. A reviewer notes Arthur "stands still, shifts his weight, then stands still again"
  against the fidgety Marston [S, excerpt, not the maker](https://gamerant.com/red-dead-redemption-better-idle-animations-sequel-2/).
- **Rockstar on GTA 6:** "close to a thousand animation sets for ambient activities"
  [S, excerpt](https://www.techradar.com/gaming/there-are-close-to-a-thousand-animation-sets-for-ambient-activities-how-rockstars-gameplay-animation-makes-gta-6-a-fully-living-and-breathing-world-from-breathtaking-foot-chases-to-details-like-how-characters-open-a-door);
  sharing animation across body types needed new techniques and a dedicated team
  [S, excerpt](https://www.pcgamer.com/games/grand-theft-auto/gta-6-needed-a-dedicated-team-to-make-sure-all-its-different-body-types-could-share-animations-it-was-a-huge-team-effort/).
- **Ghost of Tsushima, Assassin's Creed:** nothing on how idles were built. Sucker Punch mentions Jin's "iconic" idle actions
  [S, excerpt](https://blog.playstation.com/2026/11/04/bringing-jin-sakai-back-to-life-for-ghost-of-yotei-most-wanted/); Ubisoft documents foot IK
  [S, excerpt](https://gdcvault.com/play/1023009/Fitting-the-World-A-Biomechanical).
- **Research on idles:** blend small posture noise with a personal balance shift, because a few clips repeat
  [S, excerpt](https://data.zhenzhi.com/details/1/910226093). Viewers cannot tell acted idles from candid ones, but can tell handmade from recorded
  [S, excerpt](https://arxiv.org/abs/2509.05023). **So Jessie could simply act the idles we need for a clip** [G].
- **Hands on the body** cannot be judged from the skeleton; the body's shape is needed [S, excerpt](https://arxiv.org/abs/2109.07431v1). Measure
  each mesh once and store its arm angle [G].

## 11. The code today against people

Values [S, repo], read and not run; rates and angles are my conversions.

| Thing | Code | People |
| --- | --- | --- |
| Arm out | pushed .085 to .34 rad past the bind pose; 25 degrees measured by the caller | 6 to 11 degrees |
| Arm forward | .24 left, .22 right (013:413 plus 011:6734) = 13 to 14 degrees | 0 |
| Elbow | .26/.20 plus .09/.08 (013:413, 023:627) = 20 and 16 degrees | 15 to 18; fine |
| Weight change | every 4 to 11 s (013:421), up to 4 degrees of hip roll with 023:478, 2 on average | about every 30 s, 3.5 degrees |
| Slow hip sine | `wsh=Math.sin(t*.33+u)*.045` (006:837): 2.6 degrees, 19 s loop | not something people do |
| Sideways slide | .6 of the sine of `A.wsh` (stride:497), about 2 cm; follows only the slow sine, not the weight change | same clock as the tilt |
| Small body fidgets | `shift` and `wrist` (023:592 to 595): about 5 a minute | about 1 a minute each way |
| Looks | about 8.6 a minute (same lines) | 9.8 a minute; keep |
| Breath | 16.2 (023:1309), 15.3 (013:421) and 13 (023:401) a minute together; `D.lisunaMesh` arms 18.1 | one, about 16 |
| Fear | breath 32.5 a minute (013:421) and a swinging head | stiller; rate evidence mixed |

## 12. Fit with the story

- **Lisuna's stages already have a proposed pose table** (`docs/plans/LISUNA-UNRAVELING.md:230-231`, marked [G] for Jessie to check): Fraying,
  "shoulders up, arms in"; Cold, "very still while standing; no idle fidgets". The idle system needs a switch that stops shifts and
  fidgets while breath and sway go on [G].
- **"Barefoot Keilan" is not uniform:** on Jessie's sheet "all fifteen wear sandals laced up the ankle" (`docs/CLOTHING.md:58`). Ask before animating bare toes.
- **Jessie stood with hands clasped about a third of the time** in their own clip (023:531), so repair the clasp; don't remove it [S, repo].
- **Tone:** stillness reads as serious. No pocket hands, watch checks or phone habits. No stock cowed pose for enslaved people: I found no source, and
  shouldn't invent one [G].

## 13. Table

| Parameter | Value and spread | Source | Tag |
| --- | --- | --- | --- |
| Upper arm out, pins in bone | 11.0 ± 1.0 deg (15.0 ± 1.8 with pain) | [PMC4684907](https://pmc.ncbi.nlm.nih.gov/articles/PMC4684907/) | S, excerpt |
| **Upper arm out, to build** | **8 deg (6 to 11) = .14 rad (.10 to .19)** | fitted to body width | G, calc |
| Width across hanging arms | 58 cm in a 95th percentile man | [Sorsa](https://liftescalatorlibrary.org/paper_indexing/papers/00000059.pdf) | S, excerpt |
| **Width, to check** | **31 to 34% of height** | from 58 cm | G, calc |
| Upper arm forward | −0.3 deg | [PMC9013055](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013055/) | S, excerpt |
| Upper arm turned in, on the blade | 9.0 deg (2.2 to 19.0) | same | S, excerpt |
| **Turned in, to build** | **15 to 25 deg = .26 to .44 rad** | fitted to width | G, calc |
| Elbow bend | 15.5 deg (13.2 to 18.1) = .27 rad (.23 to .32) | [PMC9013055](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013055/) | S, excerpt |
| Carrying angle | men 11.0 ± 4.3, women 15.1 ± 5.0 deg | [n = 600](https://link.springer.com/article/10.1007/s00276-003-0185-z) | S, excerpt |
| Forearm turn | 90 deg (80 to 99), palm to thigh | [PMC9013055](https://pmc.ncbi.nlm.nih.gov/articles/PMC9013055/) | S, excerpt |
| Finger curl, middle/end joint | 40/9, 49/14, 55/17, 47/22 deg | [Lee and Jung](https://www.tandfonline.com/doi/pdf/10.1080/10803548.2014.11077038?role=button) | S, excerpt |
| Hand centre out from hip side | 5 to 9 cm (4 to 8 drawn) | geometry | G, calc |
| Knuckle height | 41.7% men, 42.2% women | [NCSU](https://ergocenter.ncsu.edu/wp-content/uploads/sites/358/2026/02/01-Anthropometry-Summary-Tables.pdf) | S, excerpt |
| Uneven stances | 79% of 1,810 | [Smith 1953](https://actaorthop.org/actao/article/view/30890) | S, excerpt |
| Stance length | mean about 30 s, 93% under 60 s | same | S, excerpt |
| Hip tilt, long standing | 3.5 ± 1.7 deg | [38713086](https://www.pubmed.gov/38713086/) | S, excerpt |
| Spine bend back | 4.1 ± 1.6 deg | same | S, excerpt |
| Sideways slide | 4 cm at 75% on a foot, 7 cm at 90% | geometry | G, calc |
| Heel spacing | 17 cm; old 17.7 ± 4.7 (10 to 28) | [McIlroy](https://data.zhenzhi.com/details/1/903011102), [2022](https://link.springer.com/10.1007/s00415-022-11144-5) | S, excerpt |
| Toe-out | 14 deg between the feet | [McIlroy](https://data.zhenzhi.com/details/1/903011102) | S, excerpt |
| Fidgets | every 59 ± 15 s and 49 ± 16 s | [Duarte 1999](https://journals.humankinetics.com/view/journals/mcj/3/1/article-p12.xml) | S, excerpt |
| Shifts | every 316 ± 292 s and 199 ± 148 s | same | S, excerpt |
| Drifts | every 319 ± 173 s and 529 ± 333 s | same | S, excerpt |
| Sway, mean distance | 3.0 ± 0.8 mm young, 3.5 ± 1.2 old | [Redalyc](https://www.redalyc.org/pdf/3010/301037990043.pdf) | S, excerpt |
| Sway speed | 9.2 ± 1.6 (women), 9.2 ± 2 (men) mm/s | [PMC10170532](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170532) | S, excerpt |
| Breath rate | 15.8 a minute, middle half 3.2 wide | [KORA](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11896064/) | S, excerpt |
| Chest travel | 3 to 5 mm (5 seated people) | [De Groote](https://core.ac.uk/display/8855411) | S, excerpt |
| Sighs | 9 to 12 an hour | [Scilit](https://scilit.net/publications/8e3c942002f50fb1736cfad3f213681e), [Live Science](https://www.livescience.com/53953-origins-of-sighing-in-brain.html) | S, excerpt |
| Gaze shifts, waiting alone | 9.8 a minute; ground 25% | [Cafaro](https://secom.ru.is/publications/IVA2009b.pdf) | S, excerpt; rate G, calc |
| Eyes alone, then head | under 20 to 25 deg; head 20 to 40 ms later | [PMC3191847](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847) | S, excerpt |
| Blinks | 17 rest, 26 talking a minute | [9399231](https://pubmed.ncbi.nlm.nih.gov/9399231/) | S, excerpt |
| Upper back curve | 20 to 40 deg; over 40 in 55% past 70 | [PMC8268398](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8268398/) | S, excerpt |
| Face touches | 23 an hour (4 to 153) | [25637115](https://pubmed.ncbi.nlm.nih.gov/25637115/) | S, excerpt |
| Shiver | 4 to 8 Hz; bursts 6 to 12 a minute | [link likely](https://link.springer.com/doi/10.1007/s00421-019-04288-2) | S, excerpt |
| Weight on a cane | 6.5 to 7.7% of body weight | [Korea](https://www.koreascience.or.kr/article/JAKO200016549673132.page) | S, excerpt |

## 14. Gaps

**Not found:**
- a direct measure of hand-to-thigh distance, or knuckle-joint curl, in a relaxed hang;
- shoulder tilt or sideways hip slide in relaxed one-leg standing;
- how much the shoulders rise with quiet breath;
- degrees of lean for a load in one hand, on the head or on the hip;
- knee bend by decade; how often standing children fidget;
- how often standing people fold their arms, clasp their hands or touch their neck;
- how heat or alertness changes standing;
- how lifelong barefoot people stand;
- how Canarian shepherds rested on the lanza, or how anyone stood in the 1400s;
- makers' accounts of idles in Red Dead Redemption 2, Ghost of Tsushima or Assassin's Creed, or of hand IK for hands resting on the body;
- a maker's source for the term "idle breaks" (forum use only).

**Weak or unsettled:**
- No paper was opened. Tables, methods and what each ± means are unchecked.
- Nearly every number comes from modern, shod, mostly young adults in labs. None is from the period or the islands.
- Joint angles (11 to 14 degrees) and body width (58 cm) don't quite agree; 8 degrees is my compromise.
- My sums use standard body proportions from memory, not our meshes.

**Not checked in the repo:** each mesh's bind-pose arm angle; how any of this looks on screen; Jessie's clip IMG_2442 itself (only the code
comments about it); whether other pose hooks change arms while standing.
