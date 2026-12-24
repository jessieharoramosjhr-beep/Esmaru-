# The night's score: Lisuna's chase, the landing, the run home, and Ralena's memory

Branch `gameplay/first-light-landing`, 23 Dec 2026.
Code:
- `source/main/055zzzzz1-night-score.js` (MUSICPOOL16 and NIGHT16);
- `source/main/055zzzzj-lisuna-score.js` (SCORE16, now played through the pool).

Music: `game/audio/music/night/*.m4a` and `manifest.json`, rendered by `tools/music/render-night.py`.

## What Jessie asked for (23 Dec)
- "That scene should feel scary for the player."
- "She's literally seeing her missing friends running in the woods and than the men who stole and killed her people
  the music and everything should feel scary as hell."
- "All of it should feel scary but in its own way."
- "The suspense should build up, especially in the music and the way the game looks."
- "Use the existing keilan music as the base and make her her own music as well." Then "Level it up tho" and "Both":
  Lisuna and Aulinai each get a theme.
- For Ralena's flashback: "make the music reflective of the scene, it should make the player feel everything take them
  along that fucked up journey".

## The base: the Keilan music already in the game
- **[S] The Keilan profile.** In `game/soundtrack/hearth-roots.js`, `profiles.keilan`:
  - D is home, in three beats to the bar;
  - a breath lead with a bamboo answer;
  - low struck wood, open fifths and space.
- **[S] Measured from the recorded cues** (`game/audio/music/polished2/score-culture_keilan_*.m4a`, chroma by
  `tools/music/night-qa/chroma.py`):
  - the hearth cues (hearth, arrival, work, hope) put F sharp over D;
  - danger and grief put F over D.

  Loudness:

  | Cue | Loudness | Peak |
  |---|---|---|
  | hearth | -22.5 LUFS | -11.9 dBFS |
  | danger | -22.3 LUFS | -6.6 dBFS |
  | grief | -23.4 LUFS | -13.9 dBFS |

- **[G] The rule for the whole night:** home turns into danger the way the Keilan cues already do it. F sharp sinks to
  F, and when it is worst, E sinks to E flat.

## The three themes
- **Lisuna.** Her call from the opening film (`tools/lisuna/score.py`, the wind line: A G F E, F A C, G E D).
  - Minor at home.
  - Phrygian (E flat) in fear.
  - Dorian (B natural) when she runs for it.
- **Aulinai.** The Keilan hearth tune (`profiles.keilan.tunes[2]`, "One Bowl Left Open"): the song the last two
  children grew up with.
  - It is played on breath (flute, ocarina), because she has no voice now.
  - As a Pale its F sharp sags into F.
  - Under it come two knocks on wood, the second 360 ms after the first: "I'm here".
- **The men.** The descending Iberian bass D C B flat A in low brass.
  - It moves in two, an oar stroke a bar, against the Keilan three.

## The cues

| Cue | When | Length | Loudness | What it does |
|---|---|---|---|---|
| woods | the chase after Aulinai (island mode `chase`, no leg) | 45.96 s loop | -20.1 LUFS | 3/4 at 94 (the danger tempo); the meter stumbles (odd bars in three, even bars in two); her knocks from either side; the hearth tune back out of tune and far off; one dead bar; the village's own danger cue smeared behind the trees |
| ravine | Aulinai in the ravine (mode `friend`) | 57.6 s loop | -22.1 LUFS | 3/4 at 50 (the grief tempo); the hearth tune whole and in tune once on the flute; then the bowed psaltery takes it and its F sharp sinks |
| tide | her tracks end at the water | 13 s | -21.1 LUFS | rising dread, cut dead just before the lamps appear |
| boat | the lamps on the water | 18 s | -19.1 LUFS | the hit; the men's descent in low brass, rowing in two; her call crushed to E flat |
| crawl-bed, crawl-tension | the crawl (CRAWL16, 055zzzzz) | 48 s loop, two stems | -22.0 / -24.4 LUFS | the bed always; the tension raised with how close she is to being seen |
| rage | "They won't take me." | 19 s | -19.0 LUFS | cellos and basses drive her call in Phrygian; the horn over the top |
| sting-light | the lantern turns her way | 4.5 s | -18.3 LUFS | |
| sting-voice | the man calls out | 7 s | -22.0 LUFS | |
| sting-safe | the trees | 9 s | -22.1 LUFS | |
| run | the run home (the `lamp` leg) | 43.64 s loop | -19.1 LUFS | 3/4 at 132; odd bars in three, even in two; her call driving in the cellos; her theme in the horn, then all the strings; the men's descent behind her in the middle; the last section in Dorian |
| ralena-main, ralena-fight | Ralena's memory (055zzzl) | 92 s, two stems | -22.0 / -23.1 LUFS | on the memory's own clock (below) |
| ralena-letgo | she lets him go (B) | 42 s | -24.1 LUFS | one held note, faded by the game at 69 s |

### Ralena's memory, on its clock
The memory's times are in `055zzzl` (0 = the memory starts).

| Time | Music |
|---|---|
| 0-3.86 | The hearth tune in D with its F sharp, flute and harp, warm. From 2.15 ("No. No...") it slows and sinks like a tape dying. The blade cuts it off. |
| 4.2-11.65 | Time slows: a pedal, the hearth tune heard backwards and far, then the Pale (glass and psaltery). |
| 11.65-25.4 | The run. The bass climbs a half step at a time under her. The fight stem swells with her push (the memory's `force`). |
| 25.4 | The grab. |
| 25.4-69 | Held: the pedal, and the men's descent far off every eight seconds. The fight stem rides her blows (`force` = her energy while she resists). If she lets him go, `ralena-letgo` rises and the fight stem drops. |
| 69-92 | The last look: the hearth tune alone, slow, in minor (F natural), stopping on E, while the D under it fades. |

## How the game plays them
### NIGHT16 (055zzzzz1)
- **Bed selection.**
  - 4 times a second it reads the island's mode and leg (`HH.islandNight`) and picks the bed: woods, ravine, run or
    none.
  - The crawl holds the night itself (`NIGHT16.hold('crawl16')`) and calls `bed('crawl')`, `layer('crawl-tension', g)`,
    `sting(...)`, `dip(...)` and `beat(...)`.
- **SCORE16 underneath.** While a night cue sounds, SCORE16's Keilan cue is given level 0 and fades out under it.
- **Ralena's memory.** The stems follow the memory's clock and are re-seeked only when they drift more than 0.25 s.
  - main: 0.45 while the family is shown (present), 1 otherwise.
  - fight: `force` x 1.15 from 11.65 s to 69 s, until she lets go.
- **The look builds with it.** One fixed dark edge layer (`#night16edge`); only its opacity changes.
  - Its dread: woods 0.30 rising to 0.48 over 45 s, ravine 0.14, run 0.26, crawl 0.30 or what the crawl sets.
  - It kicks with the crawl's heartbeat.
  - Its opacity is written only when it changes by 0.01.

### MUSICPOOL16 (055zzzzz1)
These are the iPhone facts it is built on:

- **[S] Volume.** iOS ignores a media element's volume set from script.
  - Apple, Safari HTML5 Audio and Video Guide, iOS-Specific Considerations: "the volume property is not settable in
    JavaScript. Reading the volume property always returns 1."
  - So before 23 Dec, SCORE16's cues all played at full level on an iPhone and never faded.
  - Now each element plays through `createMediaElementSource` into a Web Audio gain on the master bus.
- **[S] Gestures.** Media starts only from a user gesture.
  - A gamepad press is not one (WebKit bug 217675, docs/IPHONE.md).
  - An element that has played inside a gesture may play again later from script, with a new `src`.
- **[S] The pool pattern.** This is Howler.js's HTML5 audio pool (github.com/goldfire/howler.js: `html5PoolSize`,
  `_unlockAudio`, `_obtainHtml5Audio`, `_releaseHtml5Audio`).
  - The first touchend, click or key plays a 64-byte silence on 12 pooled elements.
  - A cue takes an unlocked element, sets its `src` and plays it whenever the story wants.
  - It gives the element back when it is done.
- **[G] Failures.** An element whose `play()` is refused is marked blocked and tried again on the next tap. It is not
  tried every frame.

## Why it is scary in this way
- **[S] Noise and abrupt shifts in horror scores.** Horror film scores use more nonlinear sounds than other genres:
  noise, abrupt frequency shifts, the way animal alarm calls do.
  - Source: Blumstein, Davitian & Kaye 2010, "Do film soundtracks contain nonlinear analogues to influence emotion?",
    Biology Letters 6:751-754.
  - Music with those added is heard as more arousing and more negative: Blumstein, Bryant & Kaye 2012, Biology Letters
    8:744-747.
  - [G] So: the glass and psaltery for the Pale, the bent F sharp, the smeared Keilan cue, the stings.
- **[S] Freezing under threat.** People freeze under social threat: body sway drops and the heart slows.
  - Roelofs, Hagenaars & Stins 2010, "Facing freeze: social threat induces bodily freeze in humans", Psychological
    Science 21:1575-1581.
  - Hagenaars, Oitzl & Roelofs 2014, "Updating freeze: aligning animal and human research", Neuroscience and
    Biobehavioral Reviews 47:165-176.
  - [G] So: the crawl's heart slows in the freeze test, and the woods has one dead bar.
- **[S] Tempo and silence.** Faster music raises heart rate and breathing, and a pause brings them below baseline.
  - Bernardi, Porta & Sleight 2006, Heart 92:445-452.
  - [G] So: the run at 132 and the hard cuts (the tide cue cut dead before the lamps).
- **[S] Adaptive game music.** Vertical layering (stems raised and lowered by game state) and horizontal resequencing
  (cues chosen by state) are the two standard tools.
  - Karen Collins, Game Sound (MIT Press, 2008).
  - Winifred Phillips, A Composer's Guide to Game Music (MIT Press, 2014).
  - [G] Here the crawl and the memory are layered; the woods, ravine and run are resequenced by the island's mode.

## Samples (all CC0 1.0)
- VS Chamber Orchestra 2, Community Edition (`github.com/sgossner/VSCO-2-CE`).
- Versilian Community Sample Library (`github.com/sgossner/VCSL`).
- The game's own `score-culture_keilan_danger.m4a`, quoted and warped.

`manifest.json` lists the SHA-256 of all 132 sample files used. To render again, clone the two libraries into
`<dir>/vsco` and `<dir>/vcsl`, then run:

```
python3 -I tools/music/render-night.py <dir>
```

The render is deterministic: the same samples give the same files.

## QA
`qa/night-score/spectrograms.png` holds a spectrogram of every cue (`tools/music/night-qa/sheet.py`; levels and the
loop seams by `levels.py`, modes by `chroma.py`). What it showed:
- the crawl-bed loop seam is +0.7 dB (it was +8.7 before the three-pass render);
- the woods dead bar is -24 dB with only the knocks;
- ralena-letgo is smooth from -25 to -30.

Chroma confirmed the design:
- ravine: first half D, A, F sharp; second half D, A, F, E flat;
- boat: second half E flat and E;
- run: the last section has B natural (Dorian);
- ralena: D, A, F sharp at 0-3.5 s and D, F, E at 70-88 s.

Browser smoke test (`tests/night-score.cjs`):
- the pool fills on the first click;
- the woods, the boat sting and both crawl stems play;
- the cues fade, and on close they go back to the pool;
- no page errors.

## Gaps and what is not done yet
- **Nothing measured on a real iPhone yet.** The pool follows Howler's pattern and Apple's guide.
- **[G] The levels (`GAIN` in 055zzzzz1) are by ear against the Keilan cues** (0.16 in scenes, 0.30 in chases).
- **The crawl (CRAWL16, 055zzzzz) still has to be built.** Until then the tide, boat, crawl, rage and sting cues are
  not heard in play.
- **Not used: the rage breath "lisuna_crawl_rage_01".** Jessie couldn't capture it.
