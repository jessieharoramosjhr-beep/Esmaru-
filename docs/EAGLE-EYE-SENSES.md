# The Eagle Eye: slowed world, clues you can hear, scent you can see

Plan and task handoff. Written 28 December 2026, task 63 in [the tracker](unfinished-work.md). **Started 28 December on Jessie's yes** (it had been held: "Ok now that we have a plan make a doc and put it in tracker don't start tho"). What is built so far is in section 7.

**[J]** Jessie's words or decision. **[P]** proposed by Claude, not confirmed by Jessie. **[S, by search]** sourced, read in the search engine's summary of the page and not on the page itself. **[G]** a game inference. **[code]** read in the code on 28 December.

## 1. What Jessie asked for
- [J] "Eagle eye should have its own fx and sounds, it should slow down all sounds including speaking, and make the sounds that are important clues to become more prominent"
- [J] "You should also be able to hear voices more prominently, footsteps, visual ui cues that indicate scent"
- [J] On being told what Battle Focus is (the world slowed to a third, a heartbeat, marking targets with the bow): "That is supposed to be the eagle eye lol". Read as: **they are one power, the Eagle Eye. Battle Focus stops being a separate thing.**
- [J] "Add the enemies hearts, brains, weak spots that the player can aim at and hit, hitting it can bring the eagle eye up"
- [J] "Also the Shepards pole and the knifes and stuff like that should also have that aim where they could hair those spots" (read as "hit those spots")
- [J] "I want the Shepards pole to have different buttons for hitting, stabbing, and jumping, also I want their to be weak spots that would just knock them out or slow them down but not kill them, if you hit those you won't get penalized for killing enemies"
- [J] To the pole's buttons, the stopping spots and the three rules below: "Yes and also obviously hitting x in those knock out spots could still kill them"
- [J] On when: "Ok let's discuss the eagle eye then you can begin". Read as: settle this plan first, then build it, before the caves of task 60.

## 2. What is there today [code]
| | |
|---|---|
| The Eagle Eye | `055zjx-eagle-eye.js`, L3 + R3. 8 to 16 s by level, 40 to 80 m, costs the focus core. Marks Pale Ones, animals, people; plants from level II, tracks from III, hidden watchers from IV. |
| Lisuna's own Eye | `055zzzz-stalk-eye.js`, the same buttons in her open days. 10 to 14 s, 30 to 46 m, costs her focus. Prints and outlines, red and white. She says "I slow my breath. The ground tells me who walked on it." |
| Sound | The first has none of its own. Hers has one breath when it opens. The island goes on as before in both. |
| Time | Neither slows it. |
| Battle Focus | The bow and fighting (`010`). It already slows the world to about a third (`VB.slow = .3`), drains the colour, beats a heart, marks up to five targets for the bow and flashes red before a blow. Held R3 while locked on, V, or FOCUS on touch. A meter of its own, filled by hits. **It becomes the Eagle Eye in a fight.** |
| Aiming the bow | Two places only, head and chest (`partPt` in `010`). An arrow counts by its height on the body: above 82% is the head and hurts double, then chest, gut, leg (`cbArrowHit` in `007`, `008`). There is no heart: the middle of the chest is worth no more than its edge. |
| Aiming a pole or a blade | Not possible. A thrust goes to the chest if you look up a little and to the gut otherwise. A swing lands by chance on chest or arm, or head or chest (`cbZone` in `008`). |
| Wounds | Each is kept where it landed: head, neck, chest, gut, back, arm, leg (`HH.wounds16`), with its own bleeding, and a leg wound makes people limp. |
| Smell | Every body has one, from its dirt and blood (`hyg107Smell` in `025`). Deer and rabbits run from a dirty player at a longer distance (`001`). The wind plays no part, and nothing is shown. |
| Wind | One real direction and strength for the whole island (`WEB16.W.dirFrom`, `.spd`, in `055zzd`). |

## 3. What the real world does
- **Slow motion is a feeling, not a power.** People dropped 31 m into a net read a fast flicker no better than on the ground, but remembered the fall as about a third longer than it was [S, by search: [Stetson, Fiesta and Eagleman 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2110887)]. The slowed world is therefore how it *feels* to attend, and a rule of the game [G].
- **People can follow a scent.** 21 of 32 followed a 10 m trail of chocolate oil across a field by nose, zigzagging as dogs do, and got better in a few days. They were better with both nostrils than with one [S, by search: [Porter and others, Nature Neuroscience 2007](https://link.springer.com/article/10.1038/nn1819), [the Psychological Society's digest](https://bps.org.uk/research-digest/humans-can-track-scents-dog)]. So a nose that learns with the Eye's levels is fair [G].
- **Scent is not a smooth cloud.** The wind tears it into threads with clean air between them. They stretch and mix further from the source, and there is scent for less of the time [S, by search: [plume study, PMC7224200](https://pmc.ncbi.nlm.nih.gov/articles/PMC7224200), [mice in a plume, PMC7872987](https://pmc.ncbi.nlm.nih.gov/articles/PMC7872987)].
- **Steps say who is walking.** People hear sex, size and weight in footsteps, mostly from how low or high they sound, and mood from how loud, fast and uneven they are [S, by search: [Turchet 2016](https://www.eecs.qmul.ac.uk/~josh/documents/2016/turchet%20-%202016.pdf), [Cunningham and McGregor 2024](https://link.springer.com/article/10.1007/s00779-024-01819-3)].
- **Red Dead Redemption 2** shows your own scent in green, blowing with the wind, and hunters are told to stay downwind. An animal standing still gives off its own scent at the end of its trail [S, by search: game guides such as [Red Bull](https://redbull.com/us-en/red-dead-redemption-2-hunting) and [Shacknews](https://www.shacknews.com/article/108167/complete-hunting-guide-red-dead-redemption-2)]. **We take** the wind and your own scent. **We leave** the bright colour: ours has to pass for a photograph.
- **A heart hit kills, but not at once.** A person whose heart is destroyed can still act for about 10 to 15 seconds on the oxygen left in the brain; only the brain or the upper spine stops somebody immediately [S, by search: [Police1, quoting the FBI's 1989 report on handgun wounds](https://www.police1.com/patrol-issues/articles/the-truth-about-handgun-knockdown-power-sbVbunukAUhf5IyX)]. It is about bullets; that a deep thrust or an arrow does the same is [G].
- **Arrows do go through skulls.** Bones from a medieval friary in Exeter show it [S, by search: [University of Exeter](https://news-archive.exeter.ac.uk/2020/may/title_794452_en.html)]. A longbow did that. That a lighter bow, or a glancing hit, slides off the bone is [G].
- **Red Dead Redemption 2** shows the deadliest places first (brain and heart), and at the last rank also lungs, neck, stomach, spine [S, by search: [Red Dead Wiki](https://reddead.fandom.com/wiki/Dead_Eye_Targeting)]. **We take** that it is learned in steps.
- **Goats live by the wind.** Feral goats often find food and detect predators by smell rather than sight, and prefer to graze facing into the wind [S, by search: [Agriculture Victoria](https://agriculture.vic.gov.au/biosecurity/pest-animals/established-pest-animal-species/goat-feral-or-wild)]. So a goat turns its nose to the wind, and the way to it is from downwind [G].
- **How far a deer smells a person** is only told by hunters: hundreds of yards, half a mile in a steady wind [hunters' articles, not studies: [Bowhunting.com](https://www.bowhunting.com/article/how-far-does-human-scent-travel/)]. Ridges, rocks and plants turn the wind in eddies [same]. Our distances are therefore [G], and shorter than theirs so that a hunt fits the island.
- **Slowed speech** was no easier to understand than speech as it was recorded in one study of hearing-impaired children [S, by search: [JSLHR 2002](https://pubs.asha.org/doi/full/10.1044/1092-4388(2002/083))]. So 80% is a matter of feel, and Jessie's ear chose it.
- **Gaps, looked for on 28 December and not found:** a measured distance at which a goat, a deer or a person smells somebody in the wind; a study of speech both slower and lower; how Red Dead's Eye treats sound.

## 4. The plan

### One power, two moods
[J] One Eagle Eye. How the two join is [P]:

| | Nobody is fighting | In a fight |
|---|---|---|
| World | about half speed | about a third, as Battle Focus is now |
| Feel | calm, one breath, a soft heart | the same heart, hard and close |
| Shows | voices, footsteps, scent, tracks | who is about to strike, and marks for the bow |
| You | look and aim at full speed | blows and aim at full speed |

- It moves from one to the other by itself when a fight starts or ends. It no longer closes when you strike.
- One set of buttons, L3 + R3, and one store of focus. Landing hits still fills it, sleep and food still restore it. The name Battle Focus, its meter, its FOCUS button and held R3 go.
- Everything Battle Focus does now stays: the five marks, the volley, the red flash, the slow kill camera.
- Old saves: whatever is in the old meter goes into the one store.

### Opening and closing [P]
- **In:** one breath. Over half a second the wind, sea, insects and birds slow, sink and go dull. A low, slow heart sits under them, and beats harder if a fight starts.
- **Out:** all of it rushes back to its own speed in about half a second.

### Time
| What | Speed | |
|---|---|---|
| All sound, speech included | slowed | [J] |
| The world you see | about half, a third in a fight | [P for the half; the third is what Battle Focus does now] If only the sound slows, feet land before they are heard and mouths don't match. |
| Speech | 80%, a little lower (95% of its pitch) | [J] chosen by ear from four clips, 28 Dec. |
| Mouths and captions | with the voice | [P] |
| Looking and aiming | full | [P] You are quicker than the world, not slowed with it. |
| Your walking | with the world, or a little faster | [P] To be tried on the pad. |
| How long the Eye lasts | its real seconds, as now | [P] |
| Story scenes and Jessie's recorded performances | normal | [P] |

### Clues you hear
- **Honest:** only what is really there and within the Eye's reach makes a sound, from its true direction. Nothing is invented. [P]
- **Three at most:** what is nearest, what you are tracking, what is coming for you. What you face comes first and the rest falls back. [P]
- **Voices** [J]: come forward from where they are, seen or not. Near, you catch the words. Further off, a murmur that tells how many and whether they are angry or afraid [P]. Walls still dull them (`HH.placeSound16`), so listening at a door is worth doing.
- **Footsteps** [J]: the ground, the weight and the pace of the one walking. A child running, a limp, a goat. [P]
- **Also** [P]: breathing, a branch, an animal feeding, gulls over a body, flies on the dead.
- **By level** [P]: further and fainter things as the Eye grows.

### Scent you see
- **Look** [P]: thin, broken wisps low on the wind, nearer to heat haze than to smoke, faint enough for a photograph. No bright colour and no icons.
- **Wind** [P]: a scent only reaches you when the wind brings it. Fresh is thick, old is thin and torn. Rain and water take it away.
- **What it is** [P]: told by how it moves and its faint tint. Blood low and heavy, smoke rising, sweat and animals trailing behind the body, the dead spreading wide.
- **Your own** [P]: you see it leave you. If it blows to the goat or the Pale One, they know. Go round, or wash first. This makes the wind count for animals and Pale Ones all the time, not only with the Eye open, so the hunt must be tried again afterwards.

### Weak spots: heart, brain and the rest
[J] They can be aimed at and hit, with the bow, the shepherd's pole, the knives and the like. Hitting one brings the Eagle Eye up. How is [P]:

- **Seen and heard.** With the Eye open, the heart of whoever is fighting you shows as a faint dark pulse inside the chest, in time with a heartbeat you can hear. The head, throat and the rest show as a slight warmth on the body as your aim comes near. No bright X-ray. A frightened or worn-out enemy's heart beats faster. Blood loss speeds it, then weakens it.
- **What a hit does:**

| Spot | What happens |
|---|---|
| Brain | Down at once. A blunt blow to the head stuns or knocks out. |
| Heart | They die, but may come on for a few seconds more. Hold them off. |
| Throat, inner thigh | Heavy bleeding, weaker by the second (`055zzzzzh`). |
| Lungs, belly | Short of breath, bent over, slow. Fatal later if nobody helps. |
| Weapon hand or arm | Drops the weapon or strikes weakly. |
| Knee | Falls or limps. |

- **What reaches what:**

| Weapon | Good for |
|---|---|
| Bow | All of them, if there is a clear line. |
| Shepherd's pole, point | Heart, throat, belly, thigh, from out of their reach. |
| Shepherd's pole, shaft | Head, weapon hand, knee. |
| Knife | Heart, throat, belly, thigh, but only up close: after a dodge, in a hold, or from behind. |
| Axe, club, stone, fists | Head, hand, knee. |

- **The pole's buttons** [J asked for three, and said yes to these]: **RT** hits with the shaft, **X** stabs with the point, **A** jumps, or crosses a gap with the pole as it does now. X is the kick without the pole, so there is no kick while it is in hand. The button is the choice between sparing and killing.
- **Spots that stop and do not kill** [J asked, and said yes to these]: the jaw knocks out; the pit of the stomach winds and doubles them over; the weapon hand drops the weapon; the knee or thigh makes them fall, or limp and unable to chase. With the Eye open these glow softly and steadily, with no beat. Only what kills beats.
- **The point is a point wherever it lands** [J]: X, or any blade or arrow, on a stopping spot can still kill, mostly by bleeding.
- **No penalty for killing** when somebody is only stopped [J]. With it [J said yes]:
  1. They wake and remember (`027`, grudges). Some come back angry, some remember that they were let live.
  2. A strong hit to the head (RT held) can still kill. A quick one knocks out.
  3. Attacking somebody peaceful is still a crime if it is seen, even if they live. Defending yourself is not.
  4. Somebody left lying whom a Pale One or the tide then finds is not counted as your kill. People who saw you leave them there remember.
- **Aiming a blow.** Locked on, a small move of the right stick chooses high, middle or low, and with the Eye open the exact spot. The blow, the arm and the wound all go there. With no aim given, blows land as they do now. The right stick turns the camera and R3 changes target today, so this has to be tried on the pad.
- **It must be earned.** A raised guard covers head and chest, thick hide or iron turns a weak blow, ribs can stop a knife, and people move. Openings come after they strike, miss, stumble or tire.
- **Bringing the Eye up.** A clean hit on a weak spot fills the focus. In a fight it also opens the Eye by itself for about two seconds, free, so one good hit sets up the next. It cannot chain for ever: the same person gives it once every few seconds.
- **Learned in steps.** Heart and brain first, the others with the Eye's levels.
- **Who shows them.** People fighting you, Pale Ones, and animals you hunt, so a clean shot is a quick death. Never people at peace, never children.
- **With care.** As `docs/WOUNDS.md` has it: no parts lost, no cry of triumph.

### The four ways it shows
- **Play:** hear somebody behind you before you see them; approach from downwind; wash before a hunt; listen at a door.
- **Movement:** a breath, the head turning a little to what is heard, the nose lifting to the wind.
- **Words:** one small thought the first time for each sense. New lines need Jessie's yes, then a recording.
- **Sound and look:** all of the above.

## 5. How it would be built, in order
1. **Look up the gaps** in section 3 and write them here.
2. **One Eye.** Battle Focus (`010`) and the Eagle Eye (`055zjx`) share one switch, one store and one meter on screen. On a keyboard V opens Battle Focus in the main game and her own Eye in Lisuna's days; it would open the one Eye everywhere.
3. **One slow clock.** `VB.slow` in the main frame (`001`) already slows the world. Battle Focus and the killcam write it, and `008` and `010` set it to 0, so it needs one owner that picks the slowest. Lisuna's days run their own frame (`lisunaOpening.poll` in `055zzz4`) and never see it: her Eye needs the same thing there.
4. **One slow place for sound.** Sounds start in about 25 modules, as recordings in memory, as `<audio>` players, and as notes made on the spot. Recordings and players can have their speed changed while they play; notes already set out in time cannot, so they are dulled and faded instead. Browser speech cannot change speed once it has begun. The module that already sees everything that goes to `master` (`055zzzzzzz3-place-sound.js`) is where this belongs. **This is the hard part.** Try it first on wind, one voice and one pair of feet.
5. **Voices and footsteps.** Clues picked four times a second from what the Eye already marks. Send Jessie a clip.
6. **Weak spots.** One list of places on the real skeleton, so they move with the body (`partPt` guesses from height and must go). One rule for where a blow landed, used by arrows and blades: it replaces the chance in `cbZone` when the player aims, and passes the place on to `HH.wounds16`. The arm must reach the spot (`055zzzzzz9-blows.js` already does this for punches to the face). Bow first, then the pole, then the knives.
7. **Scent.** Pooled wisps moved on the GPU, driven by `hyg107Smell`, the wind, the rain and the dead (`ROT16`). Then the wind in what animals and Pale Ones notice.
8. **Lisuna's Eye too,** then the briefs, `source/main/INDEX.md` and a release.

**Frame rules:** nothing new per frame, fixed pools for clues and wisps, nothing worked out for what is out of reach. Must hold on an iPhone 13.

**Tests to write:** `tests/eagle-senses.cjs` on the pad. The world and the sound slow by the same amount and both come back; a voice behind her is louder with the Eye open and comes from the right side; no clue without something there; wisps go where the wind goes; scent upwind of a deer scares it and downwind does not; story scenes are untouched; old saves load; an arrow, the pole's point and a knife aimed at the heart land there within a hand's breadth, on people who are moving; a guard stops them; the same hit off to the side does not count; a clean hit opens the Eye once. With `eagle-eye`, `last-line` (`PART=signs`), `story`, `smooth-frame` and `place-sound`.

## 6. For Jessie to decide before anybody starts
1. About half speed when it is calm and a third in a fight, or a third always?
2. Speech at about 70% so the words can be followed, or as slow as everything else?
3. Does Lisuna get all of the fighting half? Claude's pick, changed after the pole and knives were added: she gets the weak spots with her pole and her bone knife, and not the five marks for a volley of arrows.
4. Does your own scent warn animals and Pale Ones all the time, even with the Eye closed?
5. ~~After the caves of task 60, or before them?~~ Before them, as Claude reads "Ok let's discuss the eagle eye then you can begin".
6. Does a clean hit open the Eye by itself for a moment, or only fill it? Claude's pick: both.

**Settled 28 December.** Jessie was told Claude's picks and answered "Yes": 1, half when calm and a third in a fight; 2, 80%, chosen by Jessie from the clips in section 7; 3, Lisuna gets the weak spots with her pole and bone knife, not the volley; 4, yes; 5, before the caves; 6, both. The calm Eye lasts longer than now (about 14 s at the start), because at half speed 8 s shows only 4 s of what happens.

## 7. What is built
**In the game (28 December), steps 1 to 3:**
- **One Eye** (`055zzzzzzzg`, `HH.oneEye16`): Battle Focus is gone as a thing of its own. L3 + R3, V, or the EYE button that comes up in a fight for a mouse (on a phone the game is played with a controller). Half speed in calm, a third when somebody attacks, and back by itself 2.5 s after the last sign of the fight. 14 s at the start and 2 s more with each level; a fight spends them twice as fast. One store of focus, the third ring. In an old save the fuller of its two stores is kept.
- **The slowed sound** (`055zzzzzzzh`, `HH.eyeSound16`), clip 1's numbers. The island runs as slow as the world and goes dull, music falls to a fifth, speech goes at 80% from the same word, short sounds at 72% of their pitch, one breath, then the heart. A recorded voice from further off comes forward.
- **Others' steps** (`055zzzzzzzi`, `HH.eyeClues16`): three at most, from their true side, duller behind you or through a wall.
- **Lisuna's Eye** and her watch over the ship slow her days to half as well, with the same sound and steps.
- **Not there yet:** people murmuring in the distance (no recording of it exists), mouths moving at the slowed speed, scent, Lisuna's weak spots (her pole and her bone knife).

**In the game since 1.14.36 (28 December), step 6 and the pole:**
- **Weak spots** (`055zzzzzzzj`, `HH.weak16`). On people and Pale Ones every spot hangs on the body as it was last drawn: the joints are kept from the moment of drawing, so the mark follows a stoop, a lunge and a short man. On animals, and on somebody who was not drawn for a third of a second, it is a share of the height, a side and a depth. An arrow is followed through the body, not only to where it touches; a rib turns one from a bow hardly drawn. Heart: 3 to 6 seconds, and they may still come on; a deer runs and is found dead. Brain: down at once. Throat 7 to 10 s, inner thigh 11 to 16 s, belly 34 to 48 s and bent. [G] for all times.
- **Seen** with the Eye open: the heart, dark, in time with its beat. Spots that only stop glow steadily and do not beat. Only on somebody who fights you, on Pale Ones and on hunted animals; never on a child, never on people at peace.
- **A clean hit** fills the focus and opens the Eye for two seconds, for nothing; not again for a while.
- **Aimed blows** (`055zzzzzzzk`, `HH.aimed16`). A blow goes to the spot you look at, **in every fight, the Eye open or shut** [J] (28 December: "For the Shepards pole and knife I want the aiming and hitting those spots to be a general combat thing, however eagle eye will highlight those spots and slow them down so it's easier to get those spots"). With the Eye shut a blow may miss a spot by 1.6 times its size and still find it, with it open by 2.2 [G]. The pole: RT the shaft, X the point (held: the strong stab), A jumps or crosses. No kick with the pole in hand. Shaft, club, stone and fist stop at jaw, pit of the stomach, weapon hand, knee and thigh; quick blows of the shaft never kill, a strong one to the head does one time in three [G]. The point can kill anywhere it goes in. A knife finds heart or throat only on somebody held, staggered, turned away, or just after you slipped a blow.
- **Not drawn yet, and nobody can see it today:** from behind (the third-person view is shut since 039-sea; the game is first person) the player's hands hold swords, axes, daggers, maces, picks and bows only (`handTool63`, 014). Whoever opens that view again has to draw the pole there and give the body its two-handed guard and stab.
- **Two things that hid the marks, for whoever adds something to the screen** (28 December): once a fight has locked on, `039-sea-v119.js` hides every layer of the page it does not know (`body.br119>*{visibility:hidden}`), so a new layer has to say `body.br119 #mine i{visibility:visible}` itself; and a test has to ask what is *visible*, not what the module believes it shows. Second: a mark placed by a height table stood in the air above a stooping head.
- **An old gap closed on the way:** a Pale One or an animal without any strength left only fell at the next drop of blood. A clean shot in the head does not bleed long, so they could stand there at minus thirty. Now an arrow that takes the last of it ends it there.

**The clips** (28 December). **Jessie chose clip 1: "I like 1 it sounds good".** So speech goes at 80%, its pitch at 95%, and the rest of the mix stays as it is in the clip. `tools/audio/eagle-eye-clip.cjs` makes four from the game's own recordings: wind, insects, sea, somebody walking behind on the right, and Ivo from the front left ("I heard someone on the path..."). The world goes to half speed in .55 s and comes back in .45 s. Only the speech differs:

| Clip | Speed of speech | Pitch |
|---|---|---|
| 1 | 80% | 95% |
| 2 | 70% | 92% |
| 3 | 60% | 90% |
| 4 | 50%, slowed like a tape, as everything else | 50% |

The numbers in the mix, to start from in the game: the island through a 850 Hz low pass, a step at 72% of its pitch and about five times louder, one heartbeat every 1.35 s. Speech is stretched by overlapping 40 ms windows where they fit best (WSOLA), which the game can do once for a line when it is loaded. Levels were measured (voice about 10 to 14 dB over the island in the Eye).
