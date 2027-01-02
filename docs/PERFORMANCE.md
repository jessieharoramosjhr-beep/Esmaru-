# How Esmaru stays smooth on a phone and a Chromebook

Work sheet 58. Jessie, 28 Dec 2026:
- "Can you make sure that the performance on iPhone 13 and 14 and Chromebook and like everything is like really good? … I
  want the game to run extremely smoothly. You should be able to play every mission from everything that we've done."
- "I can't even play the first supper without it like glitching out … it moves so slowly and you can't even move the
  camera without it like taking like 4 seconds like lagging."
- "The offline version of the game is also not up to date like at all." (That half is in [IPHONE.md](IPHONE.md).)

**What went wrong and how to keep it from coming back is in [PERFORMANCE-MISTAKES.md](PERFORMANCE-MISTAKES.md).** Read that first.

**[S]** = sourced, **[M]** = measured here, **[G]** = our inference. Gaps are named.

**Measured here means:** an iPhone 13, 14 or Chromebook profile in a test browser on a computer without a graphics chip.
Counts (things built, questions asked, triangles, memory) are the same as on a phone. Milliseconds are this computer's,
not a phone's. Nobody has yet measured a real iPhone with these changes.

## What made the supper stop

**[M]** Four things, all at once, in the first picture and again at every turn of the camera:

| What happened | How often at the supper | What it is now |
|---|---|---|
| The page asked the graphics chip a question and stood still until it had finished everything before | 148 to 176 times in every picture | 0 |
| Shaders (the small programs that paint skin, cloth, hair, rock) were built in the middle of play | 66 in the first pictures, more at each turn | sent ahead from the title and the film; whatever is left is built behind the dark |
| Clothes, trees, ground and rocks were made the first time they came into the picture | about 640 things | built behind the dark before the scene opens; 0 while turning all the way round |
| Every plant and tree of the island was asked how old, how tall and how worn it is | every one, in every picture | an answer holds half a second close by and about four seconds farther off |

**[M]** What one picture costs the processor at the supper, with drawing switched off: about 90 ms before, 20 to 27 ms
now. The rest is mostly people and their cloth.

## The parts

| Part | File | What it does | Off for a comparison |
|---|---|---|---|
| Graphics memory layer (`GLMEM16`) | `000-a-gl-memory.js` | Remembers what the page last told the chip, so asking it back never leaves the page; drops calls that change nothing. 14,000 remembered answers were compared with the chip's own: none was wrong | `?glmem=0` |
| Shader book (`SHADE16`) | `000-b-shader-book.js`, `game/story/shader-book.json` | The text of every shader the missions use, sent to the chip a few at a time while the title and film show. A device adds the ones it needed that the book lacks | `?book=0` |
| Building behind the dark (`HH.warm16`) | `055zzzzzzz-warm-up.js` | Before a mission's first picture, the lens turns through four sides until nothing new has to be made. Her evening stands still meanwhile. A thin gold line shows how far it is. At most 14 seconds | `?warm=0` |
| Remembered plants | `055zzzzz5`, `036`, `034` | See the table above. Not all at once when the hour turns: each plant has its own moment | |
| How it really ran (`HH.pace16`) | `055zzzzzzz4-how-it-ran.js` | Counts the pictures of every scene on the device itself and says it in Settings, "How smoothly it ran here": pictures a second, the slowest hundredth, the longest stop, how sharp the picture was and how long the dark lasted, for the last eight places. Kept on the device; nothing is sent. A photo of that line is the measurement nobody has yet | |
| Resolution governor | `055zzc-smooth-frame.js` | One long picture (a file coming in) no longer counts as a slow chip and drops the sharpness; two in a row do | |

## Pictures on the graphics chip (1.14.29)
**[M]** At the supper, iPhone 13 profile, after one full turn of the lens: 308 MB of pictures, of which **182 MB were never
drawn with**. An iPhone has no memory of its own for graphics; it all comes out of the 4 GB the whole phone shares.

| What lay there for nothing | MB | Why | Now |
|---|---|---|---|
| Mateo's skin, at a computer's size | 85 | The quality setting chose the size, so an iPhone on Balanced counted as a computer. He is loaded from the start, also where he isn't in the scene | What the device can hold decides |
| His clothes and their weaves | 42 | The same | The same |
| The relief of the hair Lisuna had before, and her dress of before | 27 | Loaded in case the new ones fail | Come when something first draws with them |

**Pressed pictures.** Beside each picture of a person's skin, of Lisuna's clothes, of the hands and of the folds in sewn
clothes lies a twin (`NAME.astz`) that goes to the chip as it is (ASTC, 8x8 blocks for skin, 6x6 where that isn't good
enough). A 1024 picture takes 0.34 MB there instead of 5.3, and nothing is unpacked while playing, which is a small stop
each time somebody new comes near. The download is about 1.5 times the JPG's.
- **[M]** The same frozen moment with the pressed pictures and with the JPGs, twice: 1.2 % and 9.4 % of the points differ
  (another seat and another light), nine in ten of them by one step of 255; 9 of 708,143 and 42 of 605,111 by eight or more, the
  most by 33. The faces look the same side by side.
- Made by `tools/astc/press.py`; used by `ASTC1500.image` (`000z`). Devices that can't read them get the JPG. `?pressed=0`
  in the address turns them off for a comparison.
- **After painting a picture anew, run `press.py` again.** Until then `build.py` leaves its twin out and says so.
- Weaves and hair stay JPGs: they pack several pictures into the three colours, and the blocks would smear them (28 to 34 dB
  against 40 and more for skin).
- **[G]** The hands that once turned black on Jessie's iPhone fit a phone short of memory, which hands over pictures that
  decoded to nothing (`055v`). Pressed ones aren't decoded at all.

## Freezes inside a scene (1.14.29)
**[M]** The whole supper, played with the controller as an iPhone 13, drawing switched off, Ralena's memory of the raid
included. Milliseconds of this computer's processor; what matters is the last three columns.

| Build | Half the pictures under | 99 of 100 under | Longest | Pictures over 0.1 s |
|---|---|---|---|---|
| 1.14.27 | 22 ms | 1,927 ms | 3,129 ms | 46 |
| 1.14.29 | 23 ms | 105 ms | 211 ms | 12 |

*Corrected 28 Dec: this row first said 108 and 325 ms. Those came from the side branch's build with the same changes; these are the
played-through numbers of the version that went out.*

**Why her memory stood still for three seconds a picture.** Nine people of the raid have no model of their own yet. A scene
asked for each of them at the finest detail (110,000 to 137,000 points, 7 to 9 MB, up to a third of a second to make),
however far off they stood. That is 70 MB where the budget was 40, so in every picture each one threw somebody else out,
and all nine were made again.

What was done, each on its own useful:
- **How finely somebody is made follows how large they are in the picture** (`HH.phoneFaces16`, `055zzzo`). The finest body only for a
  face that fills the picture, inside it, for longer than 0.7 s. **[M]** At a phone's size the middle one can't be told
  apart from it farther off than about 0.9 m; the plain one can, close by.
- **The budget never throws out somebody who is on the screen** (`051`): 64 MB, at most 112 MB, nobody used in the last 2.5 s.
- **Whoever is wholly covered by their own model and clothes keeps no old body** (`HH.unseen16`, `055zzzzzzx`; `?oldbodies=1`
  turns it off). It is made once for its measures and let go. What hangs on it (the outline a skirt swings from) stays.
  Seen again, somebody is drawn with whatever body of theirs is still in the list; with none, one person a picture is made.
- **People a scene is going to need are made behind the dark** (`phoneFaces16.ahead`, `HH.warm16`), and their clothes are cut in
  the first minutes, a thousandth or two a picture (`GARB16.early`). Ask for both where the scene is created
  (`meet()` in `055zzzl`).
- **A body is made in a third less time or better** (`023`, `032`, `055v`, `055zzz7c`). `tools/perf/same-bodies.cjs` builds 21
  people at three details in two builds of the game and compares every number: all 84 the same.
- **An islander's body is made once** (`HH.sameBody16`, `055zzzzzzz6`). Bodies are filed under who, what they wear (everyday, work, cold,
  sleep) and how finely. Whoever wears hide and rush wears the same in all four, so when night fell over the supper everybody near was
  made again for nothing, up to a tenth of a second each. **[M]** 15 islanders, four kinds of clothes: not one number differs.
- `isBuffer` was asked of the chip whenever hair was drawn, and each answer waits for the chip. The memory layer (`000-a`) knows it.
- `innerHeight` was asked for every person in every picture; the browser lays the page out anew to answer. Once a second is enough.
- **Blood** (`055zzzzzg`) runs ten times a second on everybody who bleeds or is stained. It did so for all of them in the same
  picture: with five of the Pale feeding, up to a tenth of a second. Now whoever has waited longest is worked out, and a second person in
  the same picture only while the first cost little. Everybody still gets their ten times.

- **Clothes cut to somebody are kept five minutes** (`055zzz7d`, `055zzz7k`), not one: the memory lasts a minute and a half, and when the
  supper went on everybody had to be dressed anew. How many are kept no longer depends on `HU.res` either: inside a draw that number belongs to
  the person being drawn, so one figure far off made the room shrink to nine for all.
- **A stand-in keeps its look** (`asis16`, `055zzzzze`). A wound asks who somebody is with `dnaOf`, and that gives a villager the look of their
  people the first time. A scene's own person has no people on file, so Avela, Ralena's husband, became a Castilian as he was cut: pale, other hair,
  another build, and a new body in the worst moment. Mark an object made only to stand for somebody with `asis16: true`.

**Lessons, the first three from builds that never went out:**
- Letting an old body go also threw away the outline young Ralena's skirt hangs on, and she stood without one. If a thing is
  let go, look for everything else that was filed under its name. `tests/unseen-bodies.cjs` watches this now.
- Of two people who walked out of their models' reach at the same moment, the second would have been drawn with nothing for a second and
  a half. Every number of the test was right; the picture it saved showed clothes with nobody in them. Look at the pictures a test saves.
- A slip (`const k`, then `k *= …`) threw inside a guard, the guard switched the whole module off, and the picture was
  only a little darker. A guard has to be asked: tests check `.err === null` and `.on === true`. And the build
  now stops when a constant is assigned to (`build.py`, `assign-to-constant`).

## The open world (1.14.30)
**[M]** Ninety seconds on foot round the landing with the controller, Chromebook profile, drawing switched off. Milliseconds of this
computer's processor.

| Build | Half the pictures under | 9 of 10 under | 99 of 100 under | Longest | Pictures over 0.1 s |
|---|---|---|---|---|---|
| 1.14.29 | 19 ms | 41 ms | 210 ms | 468 ms | 40 |
| 1.14.30 | 17 ms | 26 ms | 61 ms | 286 ms | 9 |

Both on the same walk with the same tool, 28 Dec. Six of the nine that are left are somebody's body being made when they come near.

**Why it stuttered.** Things that belong to the whole island were worked out in one go whenever one thing on it had changed, and plants grow,
fires are lit and trees fall all the time: in ninety seconds the island counted 1,680 changes. Nine causes, each with its cure:

| What stopped the picture | How long, in one picture | Now | Off for a comparison |
|---|---|---|---|
| How open the sky is over each place, the height picture for the light, and the fog, for the whole island | 80 to 160 ms | A little in each picture, nearest first; only for what changed (`HH.slow16`, `055zzzzzzza`) | `?slowwork=old` |
| The road round the hall counted as new each time it was looked at | everything above, over again | An equal road stays the old one (the same) | |
| A sea cave, made when you came near | 270 to 420 ms | In steps while it is still out of sight, 2 to 3 ms a picture; the rock is the same, number for number (`049`, `054k`) | |
| The rock of the lava tubes, and the picture that lies on it | 140 to 374 ms | A little in every picture, 2 to 3 ms, the nearest first; the texture behind the loading screen. All 29 pieces and the texture are the same, number for number (`055zzs`); standing in a tube already, as when a save is read back there, it is made at once as before | |
| The painted map behind the corner map, whenever anything had changed | 80 to 166 ms | Painted only when something on it is another, a few rows a picture (`HH.mapRows16`, `055zzzzzzzc`) | `?maprows=old` |
| The ground, made a second time after every start: 204 pieces, 157 of them for nothing | 12 ms in each picture of the first minute | The world is tidied before the first piece is made; the rounds "to be safe" (`009`, `010`) take one piece every half second, the nearest first, and stop once sixteen in a row came out as they were (`HH.ground16`, `055zzzzzzze`) | `?groundonce=old` |
| The save every half minute | 75 to 122 ms | The same save, letter for letter. Packing the changed blocks, the dearest part of it, is about eight times quicker (`HH.quickSave16`, `055zzzzzzzf`); a whole save still takes 40 to 65 ms in one picture | `?quicksave=old` |
| Every body asked every tree on the island whether it stood inside its trunk (1,578 trees); the list of what can be done here was made three times where once is enough | 2 to 4 ms in every picture | Trees by squares of eight metres: a body asks three. The list is kept a tenth of a second (`HH.once16`, `055zzzzzzzb`) | `?askonce=old` |
| The page itself: rings, dark rim, card, compass and hints written anew in every picture, and five places that then asked how wide something is | styles worked out 5 times a picture (3.6 ms), sizes 4 times | Styles 3 times (1.9 ms), sizes 0.4 times. Written only when they are others (`HH.once16`, `HH.quietHud16`, `055zzzzzzzd`) | `?quiethud=old` |

**Every piece of ground is right the first time** (`tests/start-and-save.cjs` lays all 400 beside what they would be if they were made now, after the start and after a
save is read back). Two were not, and that was older than this work: a cliff's rock (`055zzzzzl`) takes in the ground up to nine metres past its own piece, but digging sent back
only the pieces within one, so between the two halves of a cliff stayed a slit of up to three centimetres. Now a piece whose ground changed asks the pieces round it, and whoever was
made from other cliffs than there are now is made again (`CRAG16.beside` counts them). The light on the ground is the third (1.14.48): at a piece's edge it asks the
ground two metres off, so a corner of the next piece could stay three hundredths too bright. A piece whose edge came out in another light asks the eight round it
(`HH.ground16.rim`), and only whoever is wrong is made again.

## The supper's ordinary picture (1.14.30)
**[M]** The whole supper with Ralena's memory in it, played with the controller as an iPhone 13 at thirty pictures a second, drawing switched off, on the same
computer:

| Build | Half the pictures under | 9 of 10 under | 99 of 100 under | Longest | Over 0.04 s | Over 0.1 s |
|---|---|---|---|---|---|---|
| 1.14.29 (9,931 pictures) | 20 ms | 36 ms | 65 ms | 319 ms | 622 | 27 |
| 1.14.30 (10,568 pictures) | 17 ms | 27 ms | 41 ms | 244 ms | 133 | 5 |

- **Cloth that hangs free** (`032`) was the dearest thing at the table, 5.3 of 27.7 ms for six people. Its lists are used again instead of made
  anew (300 made-up scenes: not one number differs), which spares the short stops for tidying memory. *Tried and taken out:* half as many steps for people
  who sit. In pictures side by side a hide skirt then stood out like a plank, because in a step twice as long gravity carries the cloth four times as far before
  the leg pushes it back.
- **Found while trying it, mended in 1.14.35 (next section):** the clothes of people who sit never lay still, in any version before that. A push from the leg under it moves a
  point out and leaves four fifths of the push behind as speed (`isw117Bodies`, `032`), so what lay on a thigh kept bouncing off it.
- **Houses are drawn when they are in view** (`HH.houses16`, `055zzzzzzz5`; `?houses=all`): 3 to 24 of 38 instead of all, 27,000 to 532,000
  points instead of 656,000.
- **The corner map** rests while a scene hides it, and while nobody moves (`HH.smallMap16`, `055zzzzzzz9`; `?smallmap=old`). A harbour that is not
  built yet was looked for along the whole shore twice a second, 15 ms each time.
- **Asking how her story stands copied the whole of it** (`HH.shore18.state()`, several times a picture). To look at it use `HH.shore18.view()`; it is not
  to be written to.
- **Villagers a cut is going to show are made while the picture is dark** (`055zzzo`, `HH.warm16`), the sixteen nearest within 60 m on phones.
- **A child's shift has a lining** (`055zzz7d`): under it hips and thighs are painted in the colour of hide down to the knee, so a long step never
  shows a bare place. For everyone under 18.

## Rooms, clothes that lie still, and daylight (1.14.35)
**[M]** All on the same computer, drawing switched off where a time is given.

| What stopped or slowed the picture | Before | Now | Where |
|---|---|---|---|
| The room of a round house, made in one go when you came within 10.5 m of it | 299 to 326 ms in one picture | From 34 m off, nearest first, 3 to 7 ms a picture. The longest a picture waits for a room is 13 to 18 ms; it is ready 7 m before the door | `055zzzzzzh` (`HH.rooms16.waiting`, `make`) |
| The light in that room: what each place sees of the door and of the smoke hole | half of the room's time | Half as long, and the same number for number in 12 rooms of 12 | the same |
| Skirts, shawls and capes of people who sit | 6.2 ms in every picture at the first supper, and every place jumped 10 mm from one picture to the next | 1.5 ms, and .03 mm: they fall, come to rest and lie there ([CLOTHING.md](CLOTHING.md#how-clothes-lie-on-somebody-who-sits-28-dec-stillcloth16)) | `055zzzzzzzh`, `?stillcloth=old` |
| Shade and open sky for the whole island | 8 to 18 ms in one picture every six seconds, then 24 rows in every picture | A little in every picture, 1 ms on phones; only rows whose ground changed are looked at again | `055zzzzzy` |
| Style rules that ask the whole page a question (`:has(#menu:not(.hidden))`) | 1.4 ms in every picture | .65 ms: they ask for a class that is set when the answer changes | `055zzzzzzzg`, `?plainrules=old` |
| The first-person hands, built anew in every picture | 1.36 ms | .71 ms. 3,570 hands built both ways: the largest difference is .00000012 | `055t` |

**In a room the hearth shows from as far off as the room is drawn at all (34 m); the mill, the mats, the beds and the pots across from the door from 20 m.** All of it used to jump into the
picture at 13 m, seen through the open door.

**Found on the way, older than this work, mended:**
- *The sun's close shadows ran out near water on computers.* Each mirrored picture of the water shortened their reach by a tenth and never gave it back: from 44 m to ten centimetres within a
  minute at the shore (`039`). A Chromebook with little memory and every phone have no mirrored picture, so they never had this.
- *A fire whose clock ran backwards* (a page that slept) filled with numbers that are none, and a lamp without a number is black light for whatever it reaches. The clock only goes forward now
  (`055zzj`), and a lamp without a number is left out (`031`).

## The island behind its loading picture, and people's bodies in steps (1.14.48)
**The first seconds on the island (`HH.warmIsland16`, `055zzzzzzzi`; `?warm=0`).** **[M]** The loading picture went as soon as the land had its shape, and everything that stands on it was made in the
first picture of play. It now stays until shaders, ground, clothes, the view all the way round and whoever lives near are there, and until two pictures of play in a row came quickly; at most 16 seconds.
Her time stands still meanwhile. Chromebook profile, a saved island opened with "Continue", on this computer:

| | 1.14.30 | 1.14.48 |
|---|---|---|
| Longest picture in the first 5 s | 4,974 ms | 182 ms |
| 5 to 15 s: the middle picture | 48 ms | 21 ms |
| 5 to 15 s: the longest | 546 ms | 128 ms |
| 5 to 15 s: over a tenth of a second | 16 | 2 |
| After that: the middle picture, the longest | 26 ms, 134 ms | 14 ms, 62 ms |
| How long the loading picture stays because of it | | 10.7 s here; a device with a graphics chip needs less, not measured |

**People's bodies in steps (`HH.bodySteps16`, `055zzzzzzzk`; `?bodysteps=0`).** **[M]** The longest stops left in the missions of 1.14.30 were bodies made in one picture when somebody appeared: 426 ms once on the
way home, 150 to 350 ms eleven times more in five missions (iPhone profile). A body goes through some forty hands (its shape, the head, the trunk with its clothes, then the hosts of `buildHuman`), and
between any two of them it can now lie still until the next picture.

- *The same body.* What is needed to go on (`HMH`, `HMB`, `HHEAD`, the scalp and the hairline, and whatever a module puts into `HH.bodyKeep`) is kept with it, so others may be made in between. 32 bodies
  made in steps with other people in between, against the same 32 made in one go: 18,171,264 numbers, none different. The longest step of the finest body is 35 ms here (the whole body in one go: over 300).
- *The trunk itself is faster:* 58 → 42 ms for the plainest, 123 → 77 for the middle one, 321 → 213 for the finest (`011`, lists of numbers instead of lists of lists). 56,781,648 numbers, none different. The two sculpted
  bodies (`055zzh`) write each of their points once now, where it stays: another fifth to a quarter, 56,773,488 numbers, none different.
- *Who is drawn meanwhile:* with the plainer or finer body they have. Whoever was in the picture a moment ago and has other clothes on now keeps the old body until the new one is ready. Somebody who was not
  there yet and has none is left out for a few pictures; whoever lives within reach gets one while nobody sees them, so that is rare. When several come into the picture at once, the nearest is first
  and a picture gives up to four times the usual 5 ms.
- *Two bodies from seven metres on.* How far a person's fine model reaches (10 or 22 m) follows the sharpness and changes for everybody at once, so the plain body is there before it is needed.
- *Walking up to eight people* (`tests/bodies-in-steps.cjs`): 20 bodies made, all of them in steps, none for nothing, nobody gone from the picture. Waited for: at most 20 pictures at 56 m, 1 at 28 m, nobody nearer than twenty metres.
- *After a cut to people nobody has made yet:* the last of four was there after 25 pictures, the nearest after 3. Somebody with a model of their own that does not reach them in that picture gets the plainest body in one go: better than a hole.
- *In one go as before:* behind the dark before a scene, on a loading picture, in the creator, and for a figure a scene needs at once.
- **A module that keeps something between the two halves of a body** (a variable set at the head and read at the trunk) must say so: `HH.bodyKeep.push([() => mine, v => { mine = v; }])`. Without it the next person's value is
  taken; that is how the hairline of one person got onto another while this was written.

**Hands and hair of somebody seen near for the first time (`055zzz7b` `fitHands`, `055zzz6z` `more`; `?hairsteps=0`).** **[M]** Two more first times on the way home, each in one picture: the sculpted hands fitted to a person's
wrists (69 ms) and their hair settling (105 ms; both on a busy computer, about three times too long). The hands are fitted hand after hand once a person's measures are there and they come within eight metres of the reach of their model.
The hair settles 3 ms in every picture and lies as it was combed until then; behind the dark in one go. The result is the same to the last number (`tests/bodies-in-steps.cjs`, part 8).

**Fewer words to the graphics chip (`000-a-gl-memory.js`; `?glmem=0`).** **[M]** The way home as an iPhone, counted per picture: 5,470 calls, of which 1,280 said what the chip knew already (814 of 1,944 `uniform4f`, 145 of
1,711 `vertexAttribPointer`, 121 of 173 `uniform3fv`, 97 of 238 `uniform3f`). They are left out now. On this computer all these calls together take 7 of 100 milliseconds, so the gain here is small, .1 to .15 ms a picture; how much
it is on a phone is not measured. `tests/gl-memory.cjs` asks the chip itself, in the middle of play, whether every number and every place of points is what the game last asked for.

**The page is asked for its layout only when something on it changed (`055zzzzzzzd` part 4, `035` `hud1184`).** **[M]** 2.9 to 3.1 of 100 milliseconds of the way home went into one question asked in every picture: does the notice lie
over the small card. `tests/quiet-screen.cjs` 4b: they stand where they stood before, in five cases.

## Trees and plants kept from picture to picture, and two small things (1.14.48)
**Plants in view (`HH.held16`, `055zzzzzzzm`; `?held=0`).** **[M]** Every tree, bush, fern, tuft and flower of the island was asked in every picture whether it stands in it, how far off it is, how old it looks and which mesh that takes:
2.2 to 3.4 ms of the 15 to 17 ms a picture has on the way home. Now each of the ten functions that put plants into the lists is run with a view a little wider than the picture (ten degrees and a step), and what it finds is kept. In the
pictures after that only the kept ones are gone through. It looks again after a step, a turn, a quarter of a second, or at once when the season, the quality, a scene or a tree changed.

| 300 pictures of walking and turning (`tests/held-plants.cjs`) | Before | Now |
|---|---|---|
| Trees and plants, a picture | 4.5 and 3.9 ms | 2.2 and 2.2 ms |
| Plants sent to the chip | 72,271 | 42,404: a plant is asked by its own size, and those left out have no point in the picture |
| The same moment drawn both ways, three places, 921,600 points | | 0 to 41 points differ; 0 to 48 between two pictures drawn the same way |

- At the edge of sight (24 m for tufts and flowers, 34 m for low bushes, 58 m for stones, 97 m for far trees) one may come up to a step later than before: 185 of 72,271.
- Not kept: a tree that shivers, grows or falls, a plant that is being gathered, the view over the town.
- **A new function that only puts plants into the lists** goes through `HH.held16.hold(name, f, .8)`. One that paints, or that a scene moves about in every picture, does not.

**The worth of the land (`computeLandValue`, `002`).** **[M]** It looked for a road on 81 squares round each of 4,096 places. It marks where roads are first and looks only there: 4.2 → 1.9 ms, and 245,760 numbers over sixty made-up towns, none
different.

**The card of the next goal (`objectiveTick837`, `055zzzzzzzd` part 5).** Five modules wrote it one over the other in every picture, and each writing made the browser look at the page. It is worked out ten times a second now, its words are
gathered, and they go on the page once, when they are others (`tests/quiet-screen.cjs` 4c).

## People who are small in the picture (1.14.54)
**Detail by size, not by distance (`HH.bySize16`, `055zzzzzzz8`; `?bysize=0`, and `?bysize=1` for a computer).** Phones and Chromebooks only. **[M]** How fine somebody's hair, hands, lashes and clothes were drawn went by metres. But a phone that
has lowered its sharpness has 234 points from top to bottom where a computer has a thousand, and a lens that comes close makes somebody large who stands far off. `HH.bySize16.point(vp, distance)` says how many metres one point of the
picture covers there, from the lens and the height that is drawn; whatever is finer than a point can show is left out.

| Part | Limit, metres in one point | What happens beyond it |
|---|---|---|
| Hair, every lock | .0075 (`hair`) | the shorter list of locks |
| Its soft edge | .0060 (`soft`); from .0016 (`whole`) over the three outer layers only | |
| Hands | .0022 (`hand`) | the plain hand |
| Lashes and brows | .0030 (`fine`) | left out |
| Cloth, in a scene | .0085 (`cloth`), .030 (`sheet`); .0120 (`stems`) | the middle and the coarsest sheet; fewer sides to a rush stem |
| Cloth, outside a scene | the old distances stay, size can only add to them | |
| How often cloth moves | .010 (`sim`), .020 (`turns`), .045 (`lies`) | plainer steps, every second picture (it goes along with the hips in between), hanging still |

*The birthday supper, six views, at an iPhone's sharpest and coarsest picture (`tests/by-size.cjs`):* **1,529,000 triangles a picture instead of 1,824,000.** At the coarsest the views down the table go from about 1,890,000 to 1,525,000. Of a hundred
points at most .32 are visibly another colour, and the brightness is the same to .02 of 255. It has not been timed on a phone.
- **The limits were measured one by one** (table in [the handoff](distance-74.md)). All together hid that one of them, cloth at .0016, was behind nearly every point that changed (2.8 to 3.1 of a hundred), while hair, hands and lashes cost nothing
  that can be seen and spare more. Hair at .0050 would have spared another 290,000, but brow curls and part of a plait were gone: not taken.
- **A new limit is looked at, not only counted:** at the sharpest and the coarsest picture, faces and hair enlarged, on whole textures ([mistakes](PERFORMANCE-MISTAKES.md)).

## The whole supper and Homeward, played through (1.14.57)
**[M]** Work sheet 75. The birthday supper from the first bite over Ralena's memory of the raid to the run after Aulinai (372 seconds) and Homeward (70 seconds, walking and turning), as an iPhone 13 and as a Chromebook, with
`tools/perf/play.cjs`, alone on this computer. Before is 1.14.54. Thousandths of a second a picture, from the moment the dark has lifted; a phone needs more, by its own measure, but the same things.

| Played | Pictures | Half under | 9 of 10 under | 99 of 100 under | Longest | Over 40 |
|---|---|---|---|---|---|---|
| The supper, iPhone | 10448 → 10399 | 15.5 → **7.9** | 29.1 → **10.6** | 44.5 → **16.1** | 108 → **73** | 213 → **4** |
| The supper, Chromebook | 10720 → 10503 | 14.1 → **8.1** | 26.5 → **11.1** | 41.5 → **16.6** | 105 → **79** | 139 → **4** |
| Homeward, iPhone | 1787 → 1847 | 7.7 → **5.9** | 18.0 → **15.5** | 29.7 → **26.7** | 68 → **38** | 5 → **0** |
| Homeward, Chromebook | 1885 → 1877 | 7.6 → **4.7** | 15.9 → **13.4** | 28.5 → **25.4** | 59 → **45** | 4 → **2** |

Homeward as a Chromebook was timed before the shader book was put right, so its longest picture still has two shaders in it. Nobody has timed any of this on a real phone or Chromebook.

What it was, the dearest first:
- **Lisuna's old body, made and thrown away again without a rest** (`055zzzzzzzk`, `own`). She has a whole body of her own, so the old one is never in the list of bodies, and whoever looked for it there made it again: 53 times in 50 seconds.
  Two fifths of everything the processor did at the table, and most of its long pictures, for the memory it left lying about had to be tidied as well. Whoever is still not in the list after their body was handed over is not asked for again.
- **In a scene everybody was asked for at the finest detail** (`055zzzzzzx`), and drawn as large as they stand in the picture allows (`055zzzo`). So three of the Pale were made at 8 MB each, never drawn, let go after two and a half
  seconds, and asked for again, all through the memory. Both ask the same function now (`HH.phoneFaces16.wanted`), and in the whole memory **nobody is made any more**.
- **What the run after the supper needs is ready before it** (`ahead16`, `055zzzb`): where Aulinai stands and her way from there, two thousandths of a second a picture while the table still talks (46 ms at once before; the same places and
  ways on eight islands, `tests/first-sight.cjs`), and her body, asked for again when the memory is over, for its ten people have thrown it out by then. A search for a way (`findPath`) can lie down and go on in the next picture (`pause`).
- **The autosave no longer draws a picture of its own** (`shotLater`, `055d`). It copies the next one that is drawn anyway.
- **Whoever skips the supper at once** waited for the whole search for the strand of the memory in one picture (200 ms); it is looked for in the first seconds now (67 ms).
- The boat of the memory asked every tree of the island 2,000 times where it may land (21 ms); it asks the ones near it.
- **Six shaders of hair stood in the book with their old words** since 1.14.42 (the light of dusk on hair), and one of the walk was missing: every device built six for nothing and the right ones in the middle of play, 44 to 53 ms on the way
  home. `tools/perf/shader-book.cjs --renew` carries a change over to all variants.
- **Left, the four pictures over 40 ms in the whole supper:** the save at the end of the meal (73 to 79 ms, at a cut), the first picture of the memory (69 ms, at a cut as well), one step of a body that is a single loop (53 ms) and the first picture of the run
  (41 to 45 ms).

`tests/made-once.cjs` plays it and asks who was made, and whether twice.

## The goats (1.14.66)
**[M]** Work sheet 46. Walking and turning for 70 seconds from Ralena's spring with goats about, as an iPhone 13, with `tools/perf/play.cjs` (`FROM=spring SECS=70 WALK=1`), alone on this computer. Before is main with the old
hand-built goats (1.14.63). Thousandths of a second a picture, from the moment the dark has lifted; a phone needs more, by its own measure, but the same things.

| | Pictures | Half under | 9 of 10 under | 99 of 100 under | Longest | Over 40 |
|---|---|---|---|---|---|---|
| Walking from the spring | 1963 → 1831 | 7.9 → **6.9** | 15.3 → **13.6** | 27.3 → **26.4** | 61 → **54** | 4 → **3** |

Nobody has timed this on a real phone.

- **What a goat costs:** 15,500 triangles near, 4,000 from 7.5 m (4.5 m on a phone), 930 from 24 m (16 m); loose fur only to 10 m (6 m), thinner with the distance. Three goats close by: 9 draws, 66,000 triangles on a phone, 145,000 on a computer,
  half a thousandth to one thousandth of a second of script.
- **Its files (7 to 7.6 MB) are asked for before a goat is seen:** within 130 m, or 15 s after the first picture; they go to the chip a piece a picture. Its two pictures have pressed twins (`tools/astc/press.py`): 6 MB on the chip
  instead of 11, and ten decibels nearer to the original than the half-size pictures a phone would get. (The walk above was timed before the twins were there.) The old shapes were made at first sight, in one picture of
  72 to 101 thousandths.
- **The first try was slower than the old goats** (9.6 and 17.8 instead of 7.9 and 15.3), and it was not the goats: the list of tree trunks of `055zzzzzzzb` was laid out anew again and again for a rounding. See
  [Performance mistakes](PERFORMANCE-MISTAKES.md). Measure before and after with the same walk, or the wrong thing gets the blame.

## The black bull (1.14.71)
**[M]** Work sheet 92. As an iPhone 13, in the village, alone on this computer. He is made by the goat's maker, so everything said above for the goats holds for him; he is larger, so he keeps his finer body further off.

| Metres away | Draws | Triangles (body and loose hair) | Script, thousandths of a second |
|---|---|---|---|
| 3 | 3 | 77,000 | .2 to .4 |
| 6 | 3 | 71,000 | .2 |
| 13 | 3 | 45,000 | .2 |
| 20 and 32 | 1 | 4,000 | .2 |
| 50 | 1 | 940 | .3 |

- At most two stand together, and none in Lisuna's days. A computer draws 66,000 to 82,000 near.
- **His files:** 8 MB, asked for within 130 m; pressed twins for phones (`bull-paint.astz`, `bull-coat.astz`), 5 MB on the chip.
- **Skinning him** lays the hide out anew only when it has moved by a centimetre and a half, and the grass under it is worked out again only when the hide has moved: some hundred places, not the whole carpet.
- Nobody has timed this on a real phone.

## Rabbits and dune hares (1.14.72)
Work sheet 95. Made by the goat's maker, with every distance at .45 of the goat's, because they are small. **Worked out from the lists it draws,** not timed: the code is the goat's own, so the script time should be the goat's (.2 to .4 thousandths of a second each).

| Metres away | Draws | Triangles, computer | Triangles, a phone on low |
|---|---|---|---|
| .7 (in the hand) | 3 | 63,500 | 42,300 |
| 1.5 | 3 | 58,100 | 36,500 |
| 2.5 | 3 | 47,100 | 11,200 |
| 3.5 | 3, phone 1 | 23,300 | 3,700 |
| 6 | 1 | 3,700 | 3,700 |
| 12 and beyond | 1 | 870 | 870 |

- A rabbit that sees you runs at four to five metres, so it is nearly always one draw of 870 to 3,700 triangles. The dear distances are the hand and the knife.
- **How far a fine body reaches goes by the size of the animal** (`far` in its numbers): the same distances for a rabbit as for a goat would draw 13,700 triangles for an animal of twenty dots.
- Nobody has timed this on a real phone.

## The deer (1.14.72)
Work sheet 95. Made by the goat's maker, with every distance half as long again. **Worked out from the lists it draws,** not timed; in the character room its script took .3 of a thousandth of a second.

| Metres away | Draws | Triangles, computer | Triangles, a phone on low |
|---|---|---|---|
| 3 | 3 | 91,400 | 61,800 |
| 6 | 3 | 83,600 | 47,400 |
| 12 | 3 | 34,100 | 4,000 |
| 20 | 1 | 4,000 | 4,000 |
| 40 | 1 | 1,000 | 1,000 |

- It runs from a walker at eleven metres, so near ones are seen crouching, tied or dead. Three or four stand together.
- **Its spots cost no second program:** they are a branch in the colour all the animals share (`TINT`), taken only where the size of the patches is below nought.
- **The herd is looked through twice a second at most, and by one deer at a time** (`chk` in its mind starts at a random moment), never in every picture.
- Nobody has timed this on a real phone.

## Ten flowers (1.14.84)
Measured on this machine (SwiftShader), in the middle of the village in March: 96 near, 681 middle and 301 far plants in one picture.

| What | How it is kept cheap |
|---|---|
| Handing them over, all of it | 0.5 ms a picture, 0.12 ms of it for feet, springs, bees and what is crushed. Typed arrays; nothing new is made |
| Company round a plant | Worked out once for each place and each building of its piece of ground, 20 plants a picture, then kept |
| Who has been trodden on | A number in the plant's turn (`lie16`), not a second model, list or call. The crushed ones age once a second |
| Their sheet | Painted once with the game's own leaf sheet while the island is being made: 1.7 s here beside 1.7 s for the other. Half size on phones, where half as many flowers stand and none throws a shadow |
| Shadows | Only what stands within five metres, in the middle shape |
| Shader | The leaf light changed, so the shader book was renewed: `--renew`, then `--add`. A visit to First Light had missed 32 of 107 before |

## What an iPhone holds after ten minutes (1.14.88)
Work sheet 73. Jessie, iPhone 13: "It keeps kicking me out", and "it usually just takes me to the main title screen again". Safari ends a page that holds too much and opens it anew, and the page that opens is the title. **Not measured on a
real iPhone:** the numbers are what the game itself holds in Chrome as an iPhone 13 (its own numbers and lists, points and pictures on the chip, sound), with the drawing left out.

**[M]** The same way over the island twice on the same build, once with the old storage (`?small=0&putaway=0`) and once with the new, `tools/perf/long-play.cjs`, in MB after tidying:

| | title | on the island | 1 min | 2 min | 3 min | 4 min | 5 min | highest for a moment |
|---|---|---|---|---|---|---|---|---|
| before | 440 | 579 | 725 | 722 | 829 | 909 | 883 | 1,194 |
| 1.14.88 | 459 | 571 | 701 | 712 | 719 | 759 | 743 | 1,071 |

(A run of ten minutes before the change went on to 907 and stayed at 890.)

The finished build once more, five and a half minutes (31 Dec, 06:34 UTC): 494 on the title, 587 on the island, then 651, 649, 641, 642; highest for a moment 1,103. The walker took another way this time and stayed in the north of the island, so these numbers are not to be set beside the table; what they show is that nothing grows any more.

| What | Where | Off with |
|---|---|---|
| **Points kept small on the chip.** A place stays as exact as it was (four bytes a number), a direction and a colour take one byte a number, a place in a picture two. The memory layer packs them on their way and tells the chip how they lie, so no module that draws them had to change. A mesh with a number that does not fit stays as it was, by itself | `GLMEM16.points(gl, lists, step, what, use)` in `000-a`; ground, plants, trees, houses | `?small=0` |
| **Lists sent without a copy.** All houses of the village were copied into one list of 30 MB each time a house changed (four times in the first minute); now they go one behind the other | `hsSync` (006), the same `points` with several lists | |
| **One desk instead of a new one each time.** Laying out a room wrote on a list of 8 MB, then 17; the search for a way at the founding on ten of 15; every plant on one of its own; a look into another time on a new one in every picture (135 MB in six seconds) | `055zzzzzzh`, `055zzzzzzzm`, `055zzzzz5`, `054i` | |
| **What was made for one occasion goes when it is over.** A look into the past makes a second island of 2,100 to 2,300 pieces, 77 to 93 MB; it stayed until the game was closed | `HH.putAway16` (`055zzzzzzzzn`) | `?putaway=0` |
| **Rooms go back** half a minute after one has left them by 75 m, and are made again on the way home, before they can be seen | `055zzzzzzh` | |
| **If the phone closes the game all the same,** it opens again where it last saved and not on the title | `HH.backAgain16` (`055ra`), [IPHONE.md](IPHONE.md) | `?back=0` |

- **Nothing looks different.** `tools/perf/same-small.cjs` freezes a moment and draws it with the points packed and whole: on the shore 916 of 740,610 points differ, each by one step of 255; in the village, where firelight moves by itself, 99.7 of a
  hundred are within one step. `tests/gl-memory.cjs` reads the packed numbers back from the chip one by one.
- **Still the largest:** people's bodies (34 to 45 of them, 40 to 52 MB: skin and faces, left whole on purpose), leaves (39 MB: their numbers carry more than a direction, so they don't fit one byte), the page's own copies of the house models (44 MB), four
  lists of the whole island (31 MB).

## Rules for everything new
1. **Never ask the chip** (`getParameter`, `isEnabled`, `getUniform`, `getError`, `readPixels`, `checkFramebufferStatus`)
   while playing. The layer answers the common ones; the others still stop the game.
2. **A new or changed shader goes in the book.** Run the tour and make the book again (below). One that is missing still
   works, it is only built in the middle of play.
3. **Make it before it is seen.** What a scene needs should be in place when the dark lifts. If it is made on first
   sight, the warm-up finds it only if turning the lens shows it.
4. **An answer about something that does not change is kept,** not worked out in every picture. Give each thing its own
   moment to ask again, or they all ask in the same picture.
5. **Pictures (textures) for people are pressed** (`tools/astc/press.py`, see above). And what a device can hold is asked with
   `iosGpu131` or `deviceMemory`, not with the quality setting: an iPhone on Balanced is still a phone.
6. **A scene says beforehand whom it will need** (`HH.phoneFaces16.ahead`, `GARB16.early`), where it is created and not where it starts.
7. **What belongs to the whole island is worked out a little in every picture** (`HH.slow16`), nearest first, and only where something changed.
   `worldVer` rises about 19 times a second: never do anything large just because it is another.
8. **Write to the page only what is another,** and ask for sizes (`offsetWidth`, `getBoundingClientRect`, `getComputedStyle`) before writing, not after.
   Each write followed by a question makes the browser work out the page again.
9. **A round "to be safe" is not free.** Let it wait its turn (`HH.ground16.later`), and count how often it finds something.
10. **Send points with `GLMEM16.points`,** not with `bufferData(new Float32Array(...))`: it packs them, makes no copy, and takes several lists one behind the other. What was made for one occasion is deleted when it is over.
11. **Every push to main publishes the game.** Run `python build.py --release <version>` before the commit. The build tag
   changes only when the game's content does, so a push that changes only documents costs players nothing.

## Measuring
**What a test browser on a computer without a graphics chip gets wrong.** It paints with the processor and falls behind; the page then waits for it, up
to 31 seconds, and that looks like a stop of the game. Leaving out `drawArrays` and `drawElements` is not enough: also leave out `clear`, `generateMipmap`,
`copyTexImage2D`, `copyTexSubImage2D` and the instanced draws, or read only the processor's profile.
**Only while you time.** A test that saves or compares pictures must let `generateMipmap` and the copies through from the first picture on, or cloth comes out black and hair is missing (29 Dec, [mistakes](PERFORMANCE-MISTAKES.md)).

```
FROM=homeward SECS=70 WALK=1 node tools/perf/play.cjs      plays one mission (or the supper) with the controller: the long pictures and what each was doing
node tools/perf/tour.cjs                                   every mission of Settings → Story as an iPhone
DEVICE=chromebook MISSIONS=supper,lamp node tools/perf/tour.cjs
node tools/perf/shader-book.cjs <the tour's output folder> makes game/story/shader-book.json from what the tour saw
node tools/perf/shader-book.cjs --check used.json           what a single visit used and the book lacks; --add puts it in
GAME=game node tools/perf/same-picture.cjs                 one frozen moment, a part switched on and off: how many points differ
GAME=game OUT=a node tools/perf/same-bodies.cjs             every number of 21 people's bodies, to compare two builds
WHO=1 SECS=600 node tools/perf/long-play.cjs               runs all over the island as an iPhone 13: how much memory it holds, how high it goes, who holds it and who makes the peaks
```
On a real phone or Chromebook: play a scene, then Settings, "How smoothly it ran here".

For each mission the tour writes the longest first pictures, the processor's cost, draws, triangles, questions, graphics
memory, the shaders and a picture.

### Every mission before the warm-up (28 Dec, iPhone 13 profile) **[M]**
No mission had a page error, and none asks the chip anything while playing. "First picture" is how long the game stood
still when the scene opened.

| Mission | First picture, s | Processor, ms a picture | Draws | Triangles, thousands | Pictures, MB | Meshes, MB | Shaders built in play |
|---|---|---|---|---|---|---|---|
| supper | 12.7 | 103 | 419 | 1581 | 256 | 249 | 66 |
| supperReply16 | 13.1 | 88 | 253 | 758 | 272 | 223 | 68 |
| crawl16 | 7.0 | 37 | 64 | 280 | 270 | 204 | 46 |
| lamp | 10.6 | 50 | 197 | 510 | 276 | 209 | 51 |
| home | 10.4 | 63 | 196 | 483 | 264 | 206 | 52 |
| weaver | 13.1 | 144 | 366 | 939 | 265 | 227 | 73 |
| ridge | 10.9 | 71 | 245 | 509 | 264 | 207 | 54 |
| search | 9.0 | 56 | 300 | 701 | 264 | 209 | 51 |
| dara | 13.4 | 82 | 285 | 525 | 264 | 213 | 58 |
| spring | 13.1 | 75 | 299 | 587 | 296 | 240 | 64 |
| dusk | 12.2 | 100 | 403 | 933 | 277 | 239 | 80 |
| escort | 13.4 | 96 | 304 | 856 | 264 | 224 | 67 |
| rescue | 10.8 | 134 | 308 | 547 | 264 | 222 | 62 |
| night16 | 11.5 | 117 | 365 | 875 | 264 | 228 | 68 |
| treeline | 12.0 | 95 | 298 | 1039 | 260 | 234 | 64 |
| hunt16 | 10.9 | 122 | 373 | 666 | 296 | 243 | 68 |
| ambush | 9.8 | 69 | 287 | 640 | 265 | 212 | 63 |
| paleFight | 14.8 | 88 | 240 | 502 | 264 | 217 | 60 |
| flight | 9.8 | 73 | 202 | 496 | 264 | 207 | 59 |
| homeward | 13.1 | 105 | 292 | 491 | 264 | 214 | 58 |
| escape | 13.8 | 93 | 185 | 543 | 282 | 245 | 80 |

## Research
The pages themselves could not be opened from this machine (its network settings refuse them), so these are what the
search results say of them. Read the pages before building further on them.
- **[S]** Asking WebGL for its state or an error (`getError`, `getParameter`) can stop the page until the graphics process
  has caught up; keep the values yourself. [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- **[S]** `KHR_parallel_shader_compile` lets a page ask whether a shader is finished without waiting for it.
  [Khronos](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile)
- **[G]** An iPhone's graphics run in a process of their own, so each question costs a round trip there. That fits the
  supper's stalls, and it is why the questions went first.
- **Gap:** whether Safari on iOS 17 and later offers `KHR_parallel_shader_compile` was only seen in a mirrored support
  table. Without it the book still sends the shaders early, but cannot tell when one is done.
- **Gap:** how much graphics memory an iPhone 13 (4 GB) lets a web page use before closing it. Apple publishes no number.

## Still open
- Nine people of the raid, and others farther off in the story, have no model of their own yet. Their bodies are the dearest thing a
  scene can ask for, and the plainest to look at.
- The supper draws up to 2 million triangles: hair about 450,000; clothes 320,000 (half cut to the body, `GARB16`, half
  hanging free, `CLOTH16`); the houses 220,000; bodies 170,000; faces and hands about 200,000. The mat and the meal on it
  are only 32,000.
- The warm-up runs when a mission opens. Cuts to another place inside the act, and the ordinary loading screen, do not
  have it yet.
- The Chromebook profile has not had its tour.

## Handoff
Work sheet row 58. Branch `claude/kind-turing-ar6khu`; everything named under "The parts" is on main from 1.14.27 on.

**Decisions to keep**
- The graphics memory layer must not change the picture. `tools/perf/same-picture.cjs` draws one frozen moment of the
  supper with it on and off: of the 708,143 points that stand still, 5 differed (hanging cloth swings a little in every
  picture and is left out). Two pictures drawn the same way differ by as much, or more. *Corrected 28 Dec: this page said "0 of 329,160" for a few hours. That
  comparison could read the same picture twice, so it proved nothing.*
- Never render from the 32 ms timer of the supper (`pollSupper`): it exists only so a talk goes on while the page is busy.
- The offline copy keeps the old game whole until the new one is complete. Anything that shortens the wait must not break that.
- Settings rows are added with `HH.on('settingsScreen:after', …)`. Name the stage `settingsScreen#menu94`. Rows without a
  stage were silently never shown until 28 Dec (the corner map's switch and the cinematic one among them); that host is
  now open to them as well, but others are not. `HH.on` for something nobody hosts does nothing and says nothing.

**Tests**
| Test | What it shows |
|---|---|
| `tests/offline-copy.cjs` (`PART=update`, `settings`, `play`) | An update fetches only what changed; the two Settings rows with the controller; the supper played with no signal |
| `tests/title-iphone.cjs` | A new version arriving while the opening plays, little storage, and the start without a signal |
| `tests/audio.cjs` | Every recorded sound is in the copy |
| `tests/unseen-bodies.cjs` | Nobody is built twice and nothing is missing: the supper with old bodies let go and with all of them drawn is the same picture; hanging outlines come back after being thrown away; the raid with everybody dressed |
| `tests/slow-work.cjs` | The sky over each place, the light's height picture and the fog are the same made in one go and in steps; a road that is equal stays |
| `tests/asked-once.cjs` | 18,000 places: the same answer as by asking every tree; the lines on the screen say what they said |
| `tests/quiet-screen.cjs` | The painted map, point for point; rings and rim as before; how often the browser works out the page |
| `tests/start-and-save.cjs` | Every one of the 400 pieces of ground is right the first time; the save is the same, letter for letter |
| `tests/small-map.cjs` | The corner map rests and comes back |
| `tests/still-cloth.cjs` | Seated people's clothes lie still, keep out of the body, go with an arm and come back to the same folds; after a cut they lie in place in the first picture |
| `tests/rooms-in-steps.cjs` | No picture waits long for a room; the room is there before you are; the shell never gives way to nothing; the same light |
| `tests/held-plants.cjs` | Plants kept from picture to picture: none missing that could be seen, all where they stood, a felled tree gone at once, the same picture |
| `tests/by-size.cjs` | The supper from six places, sharp and coarse, drawn with everything and by size: triangles, points that are visibly another colour, brightness, and that no texture is without its smaller copies |
| `tests/by-size-walk.cjs` (`HIGH=234`) | Lisuna, a woman in rush and a man in a cloak walk from 2 to 12 metres away, each moment drawn both ways |
| `tests/by-size-policy.cjs` | Which device has it, the limits, and cloth that goes with the hips between two steps |
| `tests/plain-rules.cjs` | Seven states of the page look the same with the old rules and the new |
| `tests/made-once.cjs` | The supper, the raid memory and the run after it as an iPhone: nobody's body is made twice, none for nothing, none in the memory, none in one go when Aulinai comes |
| `tests/true-light.cjs` (`PART=reach`) | Close shadows keep their reach beside water; lights without numbers are left out |
| `node tools/perf/tour.cjs` | Every mission: first picture, processor cost, draws, memory |

**Not measured on a real phone or Chromebook.** The milliseconds above are a computer's.

**What is left** has its own numbers on the [work sheet](unfinished-work.md):
1. **75**: 35 of the 37 missions, played through as an iPhone 13 and as a Chromebook the way the supper and Homeward were, and the waits that are known: a whole save (.04 to .07 s every half minute), the town's round every
   three seconds (up to .065 s), one step of a body that is a single loop (up to .04 s), a change of sharpness.
2. **76**: small faults in the picture, seen while measuring.

## iPhone 13/14 follow-up

Task 58 · `perf/iphone-58` · 1 Jan 2027. Keep device measurements separate from simulated timing.

- 2027-01-01 23:14 UTC · Claimed. Reproduce the 38–39 fps detail gap and 6.25× pixel jump in 055zzc, then address memory, save stalls, crowded scenes and mission checks (#75, devices #30). No gameplay edits yet.

- 2027-01-01 23:17 UTC · After a3077a2, phone timing simulation passes 30, 36, 38, 39, 40, 45 and 60 fps. Largest canvas step 1.56× on 844×390. Build and syntax pass. Browser initially blocked from listening, rerun in progress. Next check saves and phone caches. No hardware timing.

- 2027-01-01 23:21 UTC · After 4e9c5c8, build, syntax and TIMING_ONLY checks pass for pacing, crowd order, cold mesh eviction, leaf uploads, save reuse and invalidation, and rendered-frame counts. Full browser test timed out at #secondKnock before assertions. Running #75 Weaver, Rescue, Hunt and Night probes. Next verify browser path, hardware remains #30.

- 2027-01-01 23:25 UTC · bee3519 built. One-name, founder and pet rig checks passed. Controller opening timed out, Weaver and Rescue hit the 160 s harness limit (Rescue still building terrain). Hunt and Night running with software compositing. Development brief updated. Next retry startup, then confirm hardware #30.

### Phone test procedure

[S] The controls are in `source/main/055zzc-smooth-frame.js` and the phone limits are in `051-resistance-v1-3.js`. [M] `TIMING_ONLY=1 node tests/smooth-frame.cjs` uses the controller source with 60 Hz time stamps. The 38 and 39 fps cases now reach detail level 2 and fallback. At 40, 45 and 60 they keep full detail. This assumes detail never improves the input interval. The test cannot measure the GPU. In actual play, lowering detail may restore speed before fallback is needed.

The regular sweep can discard bodies last used over 60 seconds ago above 40 MiB. The existing emergency limits still apply. Check a cut back to a crowd after one minute for rebuilds. In Settings, the counter now needs a render in the frame, including in the First Light input path. It measures game draws, not display presentation.

The phone timer prepares only the edited blocks within 0.3 seconds of a scheduled save. Any mismatch forces the original encoding path. Hide and manual saves remain synchronous. The extra pair list lives only until the write or cancellation. Check `HH.quickSave16.reused` and reload after placing or replacing a block just before the save. No save format changed.

For each device, play the same route in the same build, cold and after ten minutes, with automatic performance on. Record Settings → How smoothly it ran here for the supper, a village turn, the four walks in #75, and returning to the island. Track long pauses, sharpness, input response, reloads and lost progress separately. A browser simulation cannot verify heat, battery drain or Safari memory pressure.

- 2027-01-01 23:29 UTC · 14e6e53 plus phone loading panel reuse in 001. Build and 400-update fixture pass. Hunt timed out loading like Rescue. Night reached its mission at 59 s with the new panel and shader preloading disabled, so this is not a speed comparison. Awaiting profile and Weaver retry. Physical iPhones pending.

- 2027-01-01 23:32 UTC · bfdd1f3 built as 1.14.99 with Pages esbuild 0.25.12. Bundle syntax, timing and workload fixtures, one-name, founder and pet checks passed. Night reached 400 chunks and 15 counted frames before the time limit cut off profile export. Weaver retry running with shader preloading on. No device FPS claim.

- 2027-01-01 23:37 UTC · Weaver replay completed on the phone profile, zero page errors. Busy software renderer, 18 frames after warm-up, 17 over 100 ms. Shader book missing 47/90 requests. Renew and add covered all 90 but failed five other WebGL variants. Restored those pairs from e0ea78a. Rerunning all 169 links before release. Hardware checks remain #30.

[M] The Weaver run used `FROM=weaver SECS=16 WALK=1 node tools/perf/play.cjs` with installed Chromium and page opacity zero to avoid compositing. This tests the CPU path with drawing suppressed. It took 283 seconds here, including startup. After warm-up the median was 461 ms and longest 1003 ms on a busy software renderer. Of 90 shader requests 47 lacked an exact match in the shipped list. There were 65 runtime misses including warm-up timing and repeat requests. The profile attributed 60.8% of samples to getShaderParameter, particularly in animal setup. No phone time or speedup can be inferred.

[M] Follow-up to the Weaver profile. The old and refreshed versions of five unobserved pairs both failed to compile in Chromium WebGL. Their original vertex and fragment texts matched the previous release byte for byte when retested. Removed these five entries from the preload book only. The renderer still builds a program on demand on a miss. The final list contains 164 pairs, including every pair from the 90 requests in the trace. Check the entire book after any refresh with `CHROME=/usr/bin/chromium node tools/perf/shader-book.cjs --link`. Test other missions and physical devices separately. A matching entry still needs time to compile.

- 2027-01-01 23:40 UTC · 1.14.99 at 49f019c · WebGL 164/164 links passed, 0 of 90 Weaver requests missing. Release build with esbuild 0.25.12, bundle syntax, timing and workload fixtures, name, founder and pet checks passed. No post-refresh mission timing. Review on devices (#30) and repeat #75, including Rescue and Hunt. Claim released.

- 23:40 UTC · Review only on `perf/iphone-58`. Automatic approval review blocked the production push because the remaining hardware and mission checks are open and release permission was not explicit. No new gameplay deployed. Verify #30 and #75, obtain release approval and integrate the branch after checking current main.

- 2027-01-02 05:40 UTC · Second round authorized for main on 2 Jan. Recheck repeated shader compilation in Weaver and phone workload, then retest, release both rounds and verify the push. Device QA remains #30.

- 2027-01-02 05:43 UTC · 1.14.100 built on perf/iphone-58. Reuse shader stages, cancel queued copies, stop idle polling and sample actual draws for 60 fps recovery. Source fixtures pass (284 stage compiles instead of 328 for 164 programs, simulated heavy and light recovery). Bundle syntax, names, founder and pets pass. Phone-profile Weaver replay running, then WebGL and release checks.

### Second phone pass · 2 Jan 2027 · 1.14.100

Gameplay changes in [e13cc18](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/e13cc18b614d47545eb890261b8e472d21bae4cc), including the prior phone branch. Jessie requested both rounds on main. The WebGL loader now shares individual shader stages during a batch, leaves programs independent, skips a pending pair already linked successfully during play and stops the timer when the queue drains. The CPU recovery estimate now excludes polls without a render.

[M] Replayed the same seeded Weaver walk as on 1 Jan, with the same Chromium launcher, iPhone profile, simulated 30 Hz callbacks and suppressed drawing. Both servers reported busy hosts. The earlier profile predates the preload list refresh, so the comparison includes that change. The run lengths and frame samples differ. These are observations, not controlled speed measurements.

| Weaver observation | Before book refresh | 1.14.100 |
|---|---:|---:|
| Exact pairs absent from shipped book, out of 90 requests | 47 | 0 |
| Ready programs taken | 25 | 65 |
| Programs built on demand | 65 | 25 |
| Measured post-warm-up frames | 18 | 44 |
| Frames over 100 ms | 17 | 42 |
| Median / longest browser time in ms | 461 / 1003 | 321 / 975 |
| Page errors | 0 | 0 |

The 25 on-demand links include requests made before the book is available and repeat uses. In this replay 34 stage compilations were reused and zero queued pairs cancelled. In the separate full-book fixture with one forced early request, 164 distinct programs used 284 compile calls instead of 328 and one queued duplicate was cancelled. The fixture also checks new work after idle, failed shaders, and recovery with alternating paints and polls.

Reproduce with `TIMING_ONLY=1 node tests/smooth-frame.cjs`, `FROM=weaver WALK=1 SECS=16 node tools/perf/play.cjs`, then `node tools/perf/shader-book.cjs --check /tmp/esmaru-play/iphone-weaver-used.json` and `CHROME=/usr/bin/chromium node tools/perf/shader-book.cjs --link`. The replay still has substantial stalls here. Check garbage collection, plant scattering and character builds on hardware before changing scene detail. No iPhone hardware timing, full mission completion, heat or battery result. Follow-ups remain in #30 and #75.

- 2027-01-02 05:48 UTC · 1.14.100 ready for main. All 164 WebGL links, release tag checks, bundle syntax, timing fixtures, module names, founder and pet tests passed. Claim released.
