# The Eagle Eye: slowed world, clues you can hear, scent you can see

Plan and task handoff. Written 28 December 2026, task 63 in [the tracker](unfinished-work.md). **A plan only. Nothing is built, and nobody starts until Jessie says so** (Jessie, 28 Dec: "Ok now that we have a plan make a doc and put it in tracker don't start tho").

**[J]** Jessie's words or decision. **[P]** proposed by Claude, not confirmed by Jessie. **[S, by search]** sourced, read in the search engine's summary of the page and not on the page itself. **[G]** a game inference. **[code]** read in the code on 28 December.

## 1. What Jessie asked for
- [J] "Eagle eye should have its own fx and sounds, it should slow down all sounds including speaking, and make the sounds that are important clues to become more prominent"
- [J] "You should also be able to hear voices more prominently, footsteps, visual ui cues that indicate scent"
- [J] On being told what Battle Focus is (the world slowed to a third, a heartbeat, marking targets with the bow): "That is supposed to be the eagle eye lol". Read as: **they are one power, the Eagle Eye. Battle Focus stops being a separate thing.**

## 2. What is there today [code]
| | |
|---|---|
| The Eagle Eye | `055zjx-eagle-eye.js`, L3 + R3. 8 to 16 s by level, 40 to 80 m, costs the focus core. Marks Pale Ones, animals, people; plants from level II, tracks from III, hidden watchers from IV. |
| Lisuna's own Eye | `055zzzz-stalk-eye.js`, the same buttons in her open days. 10 to 14 s, 30 to 46 m, costs her focus. Prints and outlines, red and white. She says "I slow my breath. The ground tells me who walked on it." |
| Sound | The first has none of its own. Hers has one breath when it opens. The island goes on as before in both. |
| Time | Neither slows it. |
| Battle Focus | The bow and fighting (`010`). It already slows the world to about a third (`VB.slow = .3`), drains the colour, beats a heart, marks up to five targets for the bow and flashes red before a blow. Held R3 while locked on, V, or FOCUS on touch. A meter of its own, filled by hits. **It becomes the Eagle Eye in a fight.** |
| Smell | Every body has one, from its dirt and blood (`hyg107Smell` in `025`). Deer and rabbits run from a dirty player at a longer distance (`001`). The wind plays no part, and nothing is shown. |
| Wind | One real direction and strength for the whole island (`WEB16.W.dirFrom`, `.spd`, in `055zzd`). |

## 3. What the real world does
- **Slow motion is a feeling, not a power.** People dropped 31 m into a net read a fast flicker no better than on the ground, but remembered the fall as about a third longer than it was [S, by search: [Stetson, Fiesta and Eagleman 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2110887)]. The slowed world is therefore how it *feels* to attend, and a rule of the game [G].
- **People can follow a scent.** 21 of 32 followed a 10 m trail of chocolate oil across a field by nose, zigzagging as dogs do, and got better in a few days. They were better with both nostrils than with one [S, by search: [Porter and others, Nature Neuroscience 2007](https://link.springer.com/article/10.1038/nn1819), [the Psychological Society's digest](https://bps.org.uk/research-digest/humans-can-track-scents-dog)]. So a nose that learns with the Eye's levels is fair [G].
- **Scent is not a smooth cloud.** The wind tears it into threads with clean air between them. They stretch and mix further from the source, and there is scent for less of the time [S, by search: [plume study, PMC7224200](https://pmc.ncbi.nlm.nih.gov/articles/PMC7224200), [mice in a plume, PMC7872987](https://pmc.ncbi.nlm.nih.gov/articles/PMC7872987)].
- **Steps say who is walking.** People hear sex, size and weight in footsteps, mostly from how low or high they sound, and mood from how loud, fast and uneven they are [S, by search: [Turchet 2016](https://www.eecs.qmul.ac.uk/~josh/documents/2016/turchet%20-%202016.pdf), [Cunningham and McGregor 2024](https://link.springer.com/article/10.1007/s00779-024-01819-3)].
- **Red Dead Redemption 2** shows your own scent in green, blowing with the wind, and hunters are told to stay downwind. An animal standing still gives off its own scent at the end of its trail [S, by search: game guides such as [Red Bull](https://redbull.com/us-en/red-dead-redemption-2-hunting) and [Shacknews](https://www.shacknews.com/article/108167/complete-hunting-guide-red-dead-redemption-2)]. **We take** the wind and your own scent. **We leave** the bright colour: ours has to pass for a photograph.
- **Gaps.** No figure found for how far a goat, a deer or a person smells somebody in the wind. No study found on how well speech is understood when it is both slower and lower. Nothing found on how Red Dead's Eye treats sound. All three need looking up before the numbers are set.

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
| Speech | about 70%, a little lower | [P] At half speed a voice is a groan. |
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
6. **Scent.** Pooled wisps moved on the GPU, driven by `hyg107Smell`, the wind, the rain and the dead (`ROT16`). Then the wind in what animals and Pale Ones notice.
7. **Lisuna's Eye too,** then the briefs, `source/main/INDEX.md` and a release.

**Frame rules:** nothing new per frame, fixed pools for clues and wisps, nothing worked out for what is out of reach. Must hold on an iPhone 13.

**Tests to write:** `tests/eagle-senses.cjs` on the pad. The world and the sound slow by the same amount and both come back; a voice behind her is louder with the Eye open and comes from the right side; no clue without something there; wisps go where the wind goes; scent upwind of a deer scares it and downwind does not; story scenes are untouched; old saves load. With `eagle-eye`, `last-line` (`PART=signs`), `story`, `smooth-frame` and `place-sound`.

## 6. For Jessie to decide before anybody starts
1. About half speed when it is calm and a third in a fight, or a third always?
2. Speech at about 70% so the words can be followed, or as slow as everything else?
3. Does Lisuna get the fighting half too (the marks for the bow), or only the listening, tracking half?
4. Does your own scent warn animals and Pale Ones all the time, even with the Eye closed?
5. After the caves of task 60, or before them?
