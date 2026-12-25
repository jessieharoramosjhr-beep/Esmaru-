# The moment she fails (MOMENT16, `055zzzzzt-the-moment.js`)

Jessie, 24 Dec 2026: "When she fails a mission, I want it to be like a kind of like a close up of her face and the reaction. Of like her getting caught basically, and it should be like dynamic. It should be different each time. Depending on how she gets caught, if she's getting killed, like how she fails the mission." Then: "It should be a cinematic, dramatic, slow motion reaction".

Tags: **[S]** from a source, **[G]** a game choice. Most of the study pages could not be opened from the build machine, so those facts come from search summaries and say so.

## What happens
Every "Mission failed" page of Lisuna's act opens on her face before any words are shown.

1. The world drops to about a third of its speed within half a second. Black bars close in, the edges go soft, the island's sound falls away.
2. What has happened crosses her face. Her heart and her breath are all you hear, with one of her own cries under them, slowed a little.
3. After about four seconds the words and the choices rise: "Mission failed" in the middle of the screen, the options in the bottom right corner, plain text with no bar or box (`055zzzzzu`, WORDS16). **A**, Enter or a tap brings them at once; the next press chooses. A press that lands just as they rise does not count as a choice, so nobody retries by accident. If you fail the same thing again, they come sooner each time.
4. Choosing puts sound and speed back at once.

## Five kinds, told apart by the page's own words

| Kind | When | What you see |
|---|---|---|
| Spotted | A light or a man's look finds her | Her eyes get there first, then her head. She stops breathing. |
| Caught | A hand has her | His hand is in her hair or on her shoulder. She is pulled, she fights it, then she looks at him. |
| Struck | A bolt or a blade | The breath goes out of her. Then she is on the ground, and it gets further away. |
| Fallen | The sea, or the rock | On her side, wet or bruised. She coughs and opens her eyes, sometimes on a man's boots. |
| Late | It happened to somebody else | She sees it, and there is nothing she can do. |

She is where the mission left her: on her feet, on her knees, or on her elbows in the sand.

**Different each time.** Each kind is put together from separate openings, middles and ends (two or three of each), a choice of three to five ways of filming it, which side the lens is on, how far she has turned, and the way the camera drifts. None of those parts is one she has just used, so the same failure does not repeat itself. Her blinks and the small movements under the acting come from the faces Jessie filmed (055w).

**No spectacle.** Nobody is shown striking her and no new wound is drawn. What you see is her face. She keeps the dirt and blood she already had, and a fall leaves a little more.

## What it rests on

**Fear in a face**
- [S] Surprise raises the brows and the upper lids and drops the jaw. Fear adds the brows drawn together and the lips stretched back, and it is recognised worst from the brows alone, so the mouth has to act too ([study of fear and surprise](https://pmc.ncbi.nlm.nih.gov/articles/PMC11851943), search summary).
- [S] For something seen, the eyes leave first and the head follows. For something heard, the head can start first, and the order can change when the thing is expected ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847); [study](https://sites.pitt.edu/~neg8/rajimages/pdf/2001-3295.pdf), search summaries). So a light is met with the eyes, and one opening of "caught" starts with the head.
- [S] In a startle the neck answers earliest, then muscles further from the brainstem ([Oxford](https://www.neuroscience.ox.ac.uk/publications/369009/), search summary). One "spotted" opening is a flinch: lids shut, head down into the shoulders, then the eyes open.

**Slow motion**
- [S] People who fell 31 metres into a net judged their own fall 36% longer than it was, yet could not see any faster while falling. Time does not slow down in fear; it is remembered as longer ([Stetson, Fiesta and Eagleman, 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2110887), search summary). So this is her memory of the instant, and it is why it is slow.
- [S] Slow motion alone calms the people watching it: slower breathing, smaller pupils ([PLoS ONE, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6014633), search summary). Music raises them again, and slow pictures let the eye wander ([Hammerschmidt and Wöllner, 2018](https://bop.unibe.ch/JEMR/article/download/4129/4129-Hammerschmidt-final-submission/15546), search summary). So the sound carries the fear here: her heart, her breath, a low drop at the first instant, and nothing else.

**The camera**
- [S] The closer the shot and the less there is around the face, the faster people read the feeling on it ([Cornell, on film stills](https://news.cornell.edu/node/285439), search summary). So the lens is long and close, and everything behind her is dark and soft.
- [S] What Rockstar does: the slow-motion deaths in Red Dead Redemption 2 are put together on the spot, "intelligent", framed by what you did ([interview, reported here](https://gamingbolt.com/red-dead-redemption-2-features-intelligent-slow-motion-deaths)). **What we take:** the moment is assembled from what really happened. **What we do differently:** theirs is about the person you hit. This is about what it costs her.

**[G]** The timings, the lens lengths, which face goes with which moment, how many heartbeats, and how loud.

**Gaps.** No study was found that measures a real face at the moment of capture, for good reason. No clean figure in milliseconds was found for how far the eyes lead the head. None was found that tests slow motion with only a heartbeat under it.

## Accessibility
- **Reduce motion** (Settings): no slow motion, no moving camera, no trembling. A still close-up with the words beside it from the start.
- **Volume at 0:** nothing plays. Haptics off: no rumble. Rumble is one short pulse at the start.
- The words can always be brought up at once, and nothing has to be done in time.

## Her voice
Until new takes arrive she uses the nearest cries she already has, played a little slower. The eight takes wanted are in `docs/VOICE-LINES-WANTED.md`, section 10. To add one: put the file in `game/audio/voice/lisuna/` and its name and speed in `TAKES` in the module, for example `caught: [['fail_caught_01', 1], ['fail_caught_02', 1]]`. With takes in place the older cries are no longer used for that kind.

## For whoever builds next
- A new failure page needs nothing: any page of her act titled "Mission failed" starts it. If the words do not match a line in `TELLS`, it plays as "spotted". Add a pattern there when that is wrong; `tests/the-moment.cjs` lists every failure text in the game and the kind it must be.
- It runs on Lisuna's act only. Mateo's failed landing (`052`) keeps its own page, and the founder has none.
- `MOMENT16.force = 'struck'` plays one kind whatever the words say. `MOMENT16.freeze = 1.2` holds her at that second, for pictures.
- Poses: `moment16` (her) and `moment16b` (the man). His hand is brought to her by moving him until the drawn hand is where it should be, so it holds at any height.
- **The lens** is placed for where her face will point through the shot, not where it points now. It is refused behind a wall, a trunk or a rise in the ground, behind or inside a person, or with the man who holds her on the near side. Anyone else who stands within about two metres of her steps back behind it. Under a wide crown the shared plant rule (`lisunaLensRoom`) would refuse every place round her, so there it is left out.
- **On a slope** she lies along it with her face downhill, and as high as the ground under her head. Laid any other way, her face ends up inside the sand.
- **Light:** by night one warm light from the side away from the lens, the moon high behind her hair, a little from the lens. By day the sun is taken down on her and a soft light comes from the same side and from the lens, so her face is not dark against a bright sky. No grey grade: it takes the brown out of her skin.
- **Focus:** on computers everything behind her goes soft through the game's own depth of field (`dofState831`). Phones get only the dark edges.
- **The page's own `frame` is wrapped with an accessor**, not a plain function: `055zzz7b` holds a scene in the dark until its faces are in and then puts the page's own `frame` back, which would drop a wrapper without a word. The first run on the controller found that one press both brought the words and chose.
