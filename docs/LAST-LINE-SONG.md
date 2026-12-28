# I'll Bring the Light: the song of The Last Line

**Its own task: 57 on the [work sheet](unfinished-work.md), handed to Codex** (Jessie, 28 Dec 2026: "Make the song it's own task, stop right there so codex can take over"). **It does not go to main before Jessie's yes** ("Send me the music for approval before it's pushed to main"). Jessie passes the finished song back to Claude for the scene (task 59).

**28 Dec, 15:40: this cello song is not played any more.** The song of the scene is [Two Taps](GOING-HOME.md#two-taps) now. What follows is kept in case Jessie wants the cello back. The release hold still applies.

## Acoustic render

Jessie asked to resume the original cello score and keep Two Taps available too. Work from ca142c9 on music/last-line-57. Keep the scene and its playback on task 59 unchanged. Send one continuous listening file before release. The earlier handoff below records the starting point.

**2026-12-28 16:25 UTC** · From ca142c9 · Reopened the original cello arrangement. Read the handoff. Fetching the CC0 instruments, then fixing missing quiet strokes and checking the complete render.

**2026-12-28 16:28 UTC** · From b8745e1 · Reread the scene and score instructions. Fixed take lookup for both filenames. All 270 short recordings matched across 68 combinations. First complete mix running, then measure and listen.

### Reproduce the listening copy

[S] Read the [playable scene](../tools/scripts/missions/the-last-line.py) L02 and L06 and the [current playback](GOING-HOME.md#two-taps). Lisuna sings her goodbye alone on the beach. At the quern her call for her mother has become a whisper. The wall and the stones currently have no score. The old cue map below describes the arrangement, not a request to change the scene.

[G] Keep Aulinai close and a little warmer in the duet, shorten her room sound and let Lisuna carry on alone. Preserve the timing of the three calls and the empty space after them. The pieces should never overlap in gameplay.

The sample root contains the [Karoryfer cello](https://github.com/sfzinstruments/karoryfer-bigcat.cello/tree/6fd75fbfc1dbb3109bf26220ba1adea46188a18b) in `cello` and [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2) in `vsco`. This score only uses those two libraries. With NumPy, SciPy and FFmpeg installed, run from the repo root in a scratch destination.

```sh
python3 -I tools/music/render-last-line-acoustic.py "$SAMPLES" "$OUT"
python3 -I tests/last-line-acoustic.py "$SAMPLES" "$OUT"
```

The continuous file is `$SAMPLES/listen/Ill-Bring-the-Light.mp3`. The scratch output contains the two AAC cues and their manifest. The existing in-game recordings remain unchanged during review.

**2026-12-28 16:31 UTC** · From 0b47151 · First full 215.648 s render passed section, AAC and source checks. Corrected mono test to average both channels. Reduced the backing strings and knocks. Checking the second mix before sending one file for approval.

## Take over here
**What is asked.** The music is right, the sound is not: "It sounds good however the sounds sounds too electronic". So **keep every note, the order of the parts and the silences, and make it sound like a real cello in a real room.** Everything Jessie said before still holds: nothing like the Avatar score, and you feel Lisuna's pain for her best friend.

**Start from** branch `claude/magical-goldberg-t1gneo`, on a branch of your own. Claim 57 on the work sheet first and keep the row less than five minutes old. Leave `055zzzzzzz3` and `055zzzzzzz4` to Claude (task 59), except the two settings named under "Into the game".

**2026-12-28 17:29 UTC** · From c366738 · Claude took over (Jessie: "Task 57 is unfinished because codex ran out of tokens"). Rendered the second mix, 215.648 s, −17.4 LUFS, peak −1.8 dB; `tests/last-line-acoustic.py` passes (270 short bows, both cues, 106 source hashes, loudest at 128.5 s in the cry, quiet tail). Nine held notes measured with `how-alive.py`: loudness flickers 0.6 to 2.8 dB and each overtone wavers 2.3 to 5.0 dB (real players 0.9 to 2.4 and 2.6 to 5; the version Jessie called electronic 0.7 to 1.0 and 1.7 to 2.6). Four of them waver together by 0.57 to 0.70, more than real players' 0.20: the notes that open the first line, and one near the end. A new bow stroke inside the measured stretch would do that; not looked into. The limiter takes up to 5.8 dB off the scream, more than 1 dB for 1.4 s. **Nobody has listened to it: Claude can't.** Sent to Jessie at 2026-12-28 17:29. Next: Jessie's yes or no, and which song the scene has, this one or Two Taps.

**Original handoff before the acoustic fix**
- In the game on this branch: the second version, made by `tools/music/render-last-line.py`. It works. Listen to `game/audio/music/lastline/carry.m4a`, then `light.m4a`: that is what Jessie heard.
- `tools/music/render-last-line-acoustic.py`: the same notes with a new way of playing them. The original failure in the short strokes is resolved above.

**Why the second one sounds electronic (measured with `tools/music/how-alive.py`)**

| | Real players | Second version | The new way, single notes |
|---|---|---|---|
| Loudness flicker | 0.9 to 2.4 dB | 0.7 to 1.0 | 1.1 to 1.7 |
| Each overtone wavers by | 2.6 to 5 dB | 1.7 to 2.6 | 3.1 to 5.3 |
| Do they waver together (0 is each on its own) | 0.04 to 0.20 | 0.09 to 0.27 | 0.01 to 0.10 |

What caused it: every recorded note was evened out in loudness; the vibrato was a sine wave; notes glided into each other like a theremin; the cellos underneath were held like a synth pad; the "voice breaks" were pitch glitches made by the computer; and the room was made of noise.

**What the new script does instead**
- The recordings keep their own bow, start and lift-off. The same note said twice is two bows.
- The vibrato is the measured vibrato of real players (VSCO 2 violin).
- The finger goes to the next note. It slides only on the few marked sighs.
- A break in the voice is the bow coming off the string and a weaker stroke after it. A sob is short real strokes.
- The string sounds through the cello's own wood: knuckle knocks on this same cello, used as its resonance (`wood()`).
- Real sections (VSCO 2 cellos, violas, a solo bass) play under her in the lament, the climb and the scream.

**Next steps**
1. **Corrected on the cello branch.** [S] The [sample library](https://github.com/sfzinstruments/karoryfer-bigcat.cello/tree/6fd75fbfc1dbb3109bf26220ba1adea46188a18b/Samples/staccato) contains the quiet Eb and Gb takes. Some take numbers follow the dynamic directly, as in `Eb2_p1.wav`. The old pattern required an underscore. Read both spellings at the written dynamic.
2. Render to a scratch folder and balance it again. The levels in `RIDE` and of the players were set for the old sound. The scream stays the loudest moment, and her cello about 6 dB above what is under it in the lament and the climb.
3. **Listen to it.** Claude could not. If it still sounds made by a computer, say so to Jessie plainly: the honest next step is then a real cellist playing these notes, not a better script.
4. Send Jessie one file with the whole song, and wait for their yes.

**Samples** (all CC0 1.0), in one folder:
```
git clone --depth 1 https://github.com/sgossner/VSCO-2-CE vsco
git clone --depth 1 https://github.com/sgossner/VCSL vcsl
git clone --depth 1 https://github.com/sfzinstruments/karoryfer-bigcat.cello cello
```
Python needs numpy, scipy and ffmpeg.

**Into the game**
- Two files, these names: `game/audio/music/lastline/carry.m4a` (the walk) and `light.m4a` (the grave), with `manifest.json`. No music on the beach and none at the wall.
- If a part gets longer or shorter, change the seconds in `SECT` in `source/main/055zzzzzzz3-going-home.js` to the manifest's: `out` is the start of `lament`, `lament5` and `lament9`; `climb` is the start of `climb`; `over` is about 1.5 seconds after the scream ends. `LEVEL` beside it is how loud the song is.
- Then `python3 build.py` and `PART=home node tests/going-home.cjs`. It checks that the song starts at the lift, both jumps, and that `light` opens at the last stone.
- A song that comes as a finished recording works the same way: cut it in two at the grave and give the three times above.

## The song
Files: `game/audio/music/lastline/` · made by `tools/music/render-last-line.py` · where it is heard: [The Last Line](scripts/lisuna/open/the-last-line/README.md).

## What Jessie said about the first version (28 Dec 2026)
> "I don't approve only because I feel like it sounds too much like the Avatar soundtrack, and I also don't feel like it's sad enough for the moment. Like that is literally her childhood best friend that she should be emotional sad as hell. Like you should literally feel her pain for the music."

> "Which don't get me wrong, I love me some Avatar, but just like not in this scenario. Like I feel like I don't want to copy."

What was wrong with it: a breath flute and an ocarina leading, a running harp, horns, frame drums, a gong and a big wet hall, all growing to a triumph and ending on a bright F sharp. Grief does not triumph. **None of that is in this one, and none of it comes back.**

**About the second version (28 Dec 2026): "It sounds good however the sounds sounds too electronic".** The notes stay. The sound has to be a real cello in a real room.

## Where it plays
- **Never on the beach.** Nothing plays under her song there and nothing after it.
- `carry`: from the lift to the wall. `light`: from the last stone.

## What it is
**One cello, close and dry, played like a person crying.** No flute, harp, horn, choir, drum, gong or hall. The knocks are knuckles on the cello's own wood. Three soft cellos and a double bass come in under her only where she can't hold it any more.

- **Lisuna is the lead.** She plays the harvest song at the pitch Jessie's takes sing it (A3 to C4). She starts, can't, and starts again. She slides down into notes, shakes, sobs and breaks.
- **Aulinai is a second cello, and plays once.** The two of them play her hearth tune together. In the middle of a note, two bars before it comes home, she stops. She never plays again.
- **The answer that doesn't come.** The harvest song is a call and an answer. The places where Aulinai came in are left empty.
- **The scream is Lisuna's own.** Takes 07c (twice) and 10 from the beach, her calls of "Inu!" (Mom), were measured for pitch and loudness and are played on the string, raised to notes a cello has to strain for. Two sobs after them are takes 05d and 06.
- **No comfort.** At the grave her F sharp comes on *aulin*, the lamp, and sinks to F. Then Lisuna plays Aulinai's tune for her, alone, and can't play its last note. Two knocks. Nothing.

| From | Part | What happens |
|---|---|---|
| 0:00 | She lifts her | Two knocks. She starts to sing, twice, and can't |
| 0:08 | "Cut, cut" | Alone, almost no bow. Then nothing, where Aulinai comes in |
| 0:22 | "Tie, tie. I'm right beside you" | One low string under her. Two knocks. Nobody |
| 0:40 | The two of them | Aulinai's tune, together, warm |
| 0:58 | She stops | In the middle of a note. Lisuna goes on alone for a bar |
| 1:08 | The lament | The harvest song an octave up, over a ground that steps down and never comes home |
| 1:44 | "Carry, carry. The dark's coming" | The line that rises and stops |
| 2:03 | She screams for her mother | Three times. Silence. Two sobs |
| 2:18 | Spent | Falling by the smallest steps |
| 2:36 | The last line, at the grave | One string. The F sharp comes and will not stay |
| 3:09 | After | Aulinai's tune, without its last note. Two knocks |

**In play.** The walk is not always the same length. At the end of a phrase of the lament the game looks at how far it still is: a long way, and the lament comes round again; nearly home, and it goes on to the part that breaks (`steer()` in `055zzzzzzz3-going-home.js`).

## What it is built on
The papers below were read through search summaries and abstracts, not in full.
- **[S] Mourning songs of these islands made people weep.** Abreu Galindo (written about 1590 to 1602) says the old Canarians' songs were sorrowful, sad, amorous or funereal, "which we call *endechas*", and short; of the people of El Hierro, that they sang endechas "weeping bitterly". The first known here is the lament for Guillén Peraza, 1440s. ([ULPGC, study of the endechas](https://mdc.ulpgc.es/files/original/2644c9c908e20f4aa263c62d178267eefaa1de41.pdf), [ULPGC](https://mdc.ulpgc.es/files/original/ac6c7c64f22b81f5d20f31333e751aa50796939d.pdf), [RAE, *herreño*](https://www.rae.es/tdhle/herre%C3%B1o), [RAE, *endecha*](https://www.rae.es/tdhle/endecha))
- **Gap: no source found gives a melody for them.** This is not a rebuilt Canarian lament and must never be called one. Its tunes are ours.
- **[S] Grief and melancholy are two things in music.** Listeners call melancholy music sad, thoughtful and calm; grieving music gives them tension, unease, crying, distress and loss. ([Warrenburg](https://openaccess.library.uitm.edu.my/Record/doaj-aede9a69869446f58586ca0dc66d16e7/Details), [dissertation](https://mtosmt.org/docs/diss-index.php?id=573)) The first version was the first kind. This one has to be the second.
- **[S] A voice that breaks is heard as grief.** Paul and Huron found breaking voice goes with words about grief in country singing. ([abstract](https://openaccess.library.uitm.edu.my/Record/doaj-fea195e173dd4441bf9d244b909f1a73/Description)) In Urban's study of ritual wailing, sobbing is a chain of "cry breaks", with creaky voice beside it. ([Urban 1988](https://web.sas.upenn.edu/gurban/files/2024/03/Urban-Ritual-Wailing-in-Amerindian-Brazil-1988-62b18be1cfdd32b5.pdf), read through [Greene](https://www2.umbc.edu/eol/5/greene/Greene_3.htm))
- **[S] The falling bass is an old sign of lament** (Rosand on the descending tetrachord, Monteverdi's *Lamento della Ninfa*), with the weeping half-step above it. ([summary](https://en.wikipedia.org/wiki/Lament_bass), [topic page](https://topicos.uva.es/en/?p=682))
- **[S] Restraint and silence.** *The Last of Us* leans on "eloquent silence" and leaves in the human sounds others edit out. ([NME](https://www.nme.com/features/gaming-features/the-last-of-us-soundtrack-composer-gustavo-santaolalla-interview-3756841), [Awards Radar](https://awardsradar.com/2023/08/25/interview-the-last-of-us-composer-gustavo-santaolalla-talks-instruments-silence-and-what-he-was-waiting-for/)) We take the idea, not the sound: no guitar, no ronroco.
- **[S] What to stay away from.** The Avatar score blends a Na'vi chorus and elements of many world musics with a big orchestra. ([UCLA, Bryant](https://ethnomusicologyreview.ucla.edu/node/583), [Wikipedia](https://en.wikipedia.org/wiki/Avatar_(soundtrack)))
- **[S] Her tune** is Jessie's take `lisuna_last_17`, measured with Praat: A B C B, falling to D. That is D Dorian, the scale of the game's Keilan music. **[G]** Lines 1, 3 and 4 are written round it.

## Checked
- Every bow stroke of every player sounds the pitch written, screams and slides included, within a tenth of a semitone (71 strokes, tracked with Praat).
- Her cello is about 6 dB above everything under it in the lament and the climb, and 11 dB above it in the scream. Nothing in the song is louder than the scream.
- Loudness: -18.2 LUFS (`carry`), -25.9 (`light`). From the first line to the scream, about 14 dB. Between a sixth and a third of the opening is silence, and nearly half of the end.

These earlier measurements describe the second version. Jessie reviews the new recording separately.

Samples: a solo cello by Karoryfer and bigcat, played by Kamila Borowiak, and the double bass of VSCO 2 CE. Both CC0 1.0, listed with their hashes in the manifest. To render: put a clone of [karoryfer-bigcat.cello](https://github.com/sfzinstruments/karoryfer-bigcat.cello) in the samples folder as `cello`.
