# Performance mistakes we made, and how not to make them again

For every agent. Jessie, 28 Dec 2026: "As you fix performance bugs write notes for the agents on how to prevent these mistakes again".

**Read this before you write anything that runs while someone plays. When you fix a performance bug, add it here the same hour:** what was
wrong, how it showed, how to keep it from coming back. How each part works and all the numbers are in [PERFORMANCE.md](PERFORMANCE.md).

Everything below happened in this game. The times are a computer's, with an iPhone or Chromebook profile; a phone needs longer.
A picture has 16 ms if the game is to run at sixty a second, and 33 ms at thirty.

## Before you push: ten questions
1. **Does anything get made in play?** (a mesh, a texture, a body, a room, a list for the whole island) Then make it in small steps, before it can be seen. Section 1.
2. **What sets it off?** If the answer is "something changed", which something? Section 2.
3. **How many can want it in the same picture?** Try it after a cut, at nightfall, in a crowd. Section 3.
4. **Does it ever stop?** Watch it for a minute while nothing happens. The work has to go to nothing. Section 4. **And does what it made go away** when it is no longer needed? Section 8.
5. **Does it ask the graphics chip or the page a question?** Section 5.
6. **Does it make new objects in every picture?** Section 5.
7. **Does it depend on a shared value** that somebody else changes in the middle of a picture? Section 6.
8. **Is it right if a picture is drawn twice** (the water's mirror, a shadow, a portrait), if the clock stands still, and if it jumps? Section 6.
9. **Did you measure it alone on the machine, with the longest picture and not only the middle one?** Section 7.
10. **Did you look at the pictures the test saved?** Numbers have passed while people had no bodies. Section 7.

## 1. Making a whole thing the moment it comes into sight
This was the commonest one, and it is what Jessie felt as a freeze.

| What was made in one picture | How long it stopped |
|---|---|
| Nine people of the raid, over and over | 3.1 s a picture |
| Everything round the player at the first step onto the island | 5 s |
| A sea cave | .27 to .42 s |
| A person's body as they appeared in a mission | .15 to .43 s |
| A lava tube | .14 to .37 s |
| The room of a round house | .3 s |
| The hands and the hair of somebody seen *near* for the first time | .07 s and .1 s |
| The near shape of the old dragon tree (500 heads of leaves) | .1 s |
| A kind of made thing (cask, bed, boat's cargo: 101 kinds) the first time one was seen | .02 to .05 s each, several in one picture |

**Prevent it:**
- **Write the maker so that it can stop.** 055zzzzzzzzf makes a thing as a list of small steps (`M.steps`), begins when one is 40 m off, nearest first, also behind her, and spends 2 ms a picture on it (a phone 1.2; more where pictures are slow, so that it is still ready in time). The longest single step is 5 ms. `tests/carpentry.cjs` PART=cost walks every kind and fails when one step gets long.
- **The game draws with WebGL 1.** `gl.bufferSubData(target, at, data, from, length)` belongs to WebGL 2: here it writes nothing and reports nothing, so a mesh sent in slices stays empty and what it was made for is invisible (055zzzzzzzzf, found on 30 Dec in a picture, before it went live). Send `data.subarray(from, to)`. The tests had passed because they counted meshes and corners.
- Write it as steps from the start: a list of small jobs and a function that does them until 2 to 5 ms are used up, then goes on in the next picture. `HH.slow16` runs such work for the island; `HH.rooms16` (`055zzzzzzh`),
  the sea caves (`049`, `054k`) and the lava tubes (`055zzs`) are patterns to copy.
- Begin well before it can be seen (rooms at 34 m, ready 7 m before the door), nearest first.
- Until it is ready show what was there before (the shell, the plainer body). Never a hole.
- What a scene needs is asked for where the scene is created, not where it starts: `HH.phoneFaces16.ahead`, `GARB16.early`. Then it is made behind the dark (`HH.warm16`).
- **Whoever was in the picture a moment ago stays in it.** People who put on other clothes were gone for up to a third of a second while their new body was made. Show the old one until then. Waiting unseen is only for
  somebody who was not there yet, and far off.
- **Near is a second first time.** A person's body was there, and still the picture stopped once more at ten metres: their fine hands were fitted to their wrists, and their hair stood still for sixteen seconds of its own time to
  find out how it hangs, all in the picture in which they were first seen near. Look for `if (!x.made) x.made = …` inside anything that draws, and give it a way to be done beforehand.
- **Writing the list of small jobs is a job too.** The dragon tree's shape was cut into steps of 2 ms (`begin`, `step`, `send`, `done` in `055zzzzzzzzc`), and the picture still stopped for 11 ms: working out *which* steps there would be was one
  loop over the whole tree. That went into steps as well, and so did handing the finished shape to the graphics chip. Time every part of it, the first and the last too (30 Dec 2026, 1.14.73).
- A step has to be small in the worst case too. One of the forty steps of a body was still 120 ms, because it was one loop over everything.
- **One search for a way across the island is 25 to 100 ms** (`findPath` with 30,000 steps), and a scene asks for several. Give it `pause` as its last word (`{until}`): it lies down when the time is up and goes on where it was
  when it is asked again (`waySteps` in `055zzza`, `meetingSteps16` in `055zzzb`; the same way comes out, `tests/first-sight.cjs`).
- **Nothing of ours draws a picture for itself.** The autosave drew a whole one more for its small photograph, and read it back at once: 40 to 50 ms on top of the save, in the longest picture of the supper. The next picture that is drawn anyway
  will do (`HH.on('render:after')`), looked at a few pictures later, when the graphics chip is through with it, and turned into a JPEG with `toBlob`, beside the game (`shotLater` in `055d`).
  **`render:after` is heard for the reflection in the water too** (`L116.refl`), before the picture itself is there: the first try copied an empty canvas on every computer, while phones, which draw no reflection, were fine. A test that
  gives up after ten seconds would have called that a slow computer: count pictures, not seconds (`tests/autosave.cjs`).
- **Write a new mesh once, where it goes.** A plant's points were copied into a second list, sorted back into the first and copied a third time for the chip: 3.1 ms for 12,000 triangles instead of .9, in the picture in which it is first seen
  (`leaf16Sort`, `055zzzzz5`; 1.14.53). The same numbers in the same order, proven byte for byte: `tests/mission-mesh.cjs`, `?mesh75=old`.
- **Is there something to take it from already?** A second body was made for the measures alone while one with the very same measures lay in the list. Ask the list before you make anything.
- **The same result, proven.** Make it both ways and compare every number (`tools/perf/same-bodies.cjs`). A difference means something is shared between the steps (section 6).

- **A new thing to wait for has to be asked for beforehand as well** (29 Dec 2026). Nobody changes to their own body any more before the outline their skirt is cut round is there. It was right, but the question was first asked when they were
  first drawn, and asking is what fetches it: in Ralena's memory the old body stood in for one to three pictures, one was made for it on the spot (21 to 60 ms) and one more was made and thrown away. Asked beforehand it still said "nothing to wait for" about her,
  because on a phone 051 lets go of an outline while its owner is not in the picture, and a missing one counted as "not needed". So: whoever adds a condition to "ready" adds it to `early`/`ahead` too, and "I have nothing on this" is never the
  same answer as "it is ready". And somebody who walks or rows out of the reach of their own model needs the plain body by then: ask for both. `tests/made-once.cjs` counts all three.

- **The first kick was the dear one** (30 Dec, `055zzzzzzzzd`). A stone's or a pot's shape for the physics, and the meshes of its pieces, were made when it was first touched: up to 14.6 ms in that picture, and next to nothing ever after, so
  an average never showed it. They are now made one at a time, one every fourth picture, while the thing only stands near her (`ready()`). Anything that is made on first *use* has the same trap as what is made on first *sight*: list what the
  first use needs, and make it while she walks up to it. Measure the longest picture of the first use, not of the tenth.
- **What lies still has to cost nothing.** Four hundred things with physics are affordable because all but a few are asleep: no steps, no contacts, only drawing. Two traps: a round piece that rocks on one point never falls asleep (ours turned for twelve
  seconds; what touches at one point is slowed too now), and a sleeper does not see that its ground has gone (two sleepers a picture are looked at, not all of them).

## 2. "Something changed", so everything is done again
Plants grow, fires are lit, trees fall: the island counted 1,680 changes in ninety seconds. Sky, light, fog, map and roads of the whole island were worked out anew after any of them, 80 to 160 ms each time.

**Prevent it:**
- Never hang large work on `worldVer`. It rises about 19 times a second. Ask whether the thing you read is another: these columns, this row, this block.
- Compare what is in it, not whether it is a new object. The road round the hall was a new list with the same squares every time it was looked at.
- A name something is filed under holds only what changes the result. A body was filed under the kind of clothes (everyday, work, cold, sleep), so at nightfall everybody was made again in the very same clothes.
- **One question, one function.** The hunt said "kid" by a name (`kind16`), the drawing asked by size and age (`isKid111`). For one animal the two disagreed, and "is this still the same animal as in the last picture?" was answered no in every picture:
  its body was made anew sixty times a second, so it also never fell and never lay down (30 Dec 2026, the goats). Whatever decides that a thing has to be remade is asked in one place, and a thing that is remade more than once a minute should say so in its trace.
- **What is kept in a Float32Array comes back rounded.** The list of tree trunks kept each trunk's thickness so and asked "is it thicker now?". One thick trunk came back a hair thinner, by a rounding, every time: so all 1,400 trees of the
  island were laid out anew again and again, 1.4 s of 63 on a walk (30 Dec 2026, `055zzzzzzzb`). Compare with room to spare, and give what grows room to grow in. A list that is made anew says how often (`HH.once16.laid`), and a test counts it.
- A round "to be safe" is not free. It remade 157 pieces of ground out of 204 for nothing. Make it once in the right order, or let the round run slowly and stop once it finds nothing.
  It also hides mistakes: with the round gone, a corner of ground was found that nobody had told about digging two metres away. Ask how far each thing looks (light, cliffs, water) and send back everything within that, and only what comes out different.
  Look at every door it comes in by: the round was tamed in play, and the island's loading picture still made all 121 pieces round the player again.

- **A new nicety was on for everybody, and it needed every shader of the world built again** (30 Dec 2026, the studio, caught before it went out). Shade where things meet came on by itself in any picture with somebody in it, so also in a moment of play that was only opened to be looked at.
  Opening the studio in the middle of the supper took 92 s on the test computer instead of 17, and each of the small pictures of "Show me angles" several times as long. It showed only as a test that ran out of time; "the machine is busy" was the wrong guess. Now it takes 14 s.
  **Prevent it:** what needs other shaders comes on when somebody asks for it, or when there is something for it to do that was not there before. Before you ship, time the ordinary way in (open, and nothing else) against the version that is live, both alone on the machine.
  Many small tries in a row (`HH.photoLight16.quick`) do without the costly part.

## 3. All of them in the same picture
Every plant asked its age when the hour turned; five of the Pale bled in the same picture; four people wanted their clothes cut in one (.14 s).

**Prevent it:**
- Give each its own moment to ask again (from its number or place), or take one a picture, whoever has waited longest.
- **A budget in time covers all of them together,** not each one. "One a picture" is no budget when one takes .2 s.
- **A distance that follows the sharpness changes for everybody at once.** People have their fine model up to 22 m, and up to 10 m once the sharpness drops: five of them lost it in the same picture, and none had
  a plain body ready. Have both ready from the shorter distance on, and don't make anything anew for a step of the sharpness that changes nothing you can see.
- Try it with the most people the story ever puts together, after a cut, with nothing made yet.

## 4. Work that never comes to an end
- *A store smaller than what is on the screen.* Nine bodies needed 70 MB and the store held 40, so each threw another out and all nine were made again in every picture. **Never throw out what was used in the last seconds,**
  and count what the largest scene needs.
- *Made and thrown away.* A finished finer body was handed over by the ordinary way, which found the plainer one and used that. So it was lost and made again: 194 times for one woman in a few seconds, without any error, and the picture
  looked right. **Count what is made and what arrives.** A test should say "7 people, 9 bodies", not only "no stops".
  **It came back a day later, in the largest scene we have** (29 Dec, 1.14.54): Lisuna has a whole body of her own, so her old one is never in the list. The maker of bodies looked there, found none, made one in twelve pictures, handed it
  over, it was dropped, and half a second later it looked again: 53 times in 50 seconds, two fifths of everything the processor did all through the birthday supper. Its counter `lost` had shown it all along, and the test asked for it only
  on an island without her. **Whoever makes something for others checks that it arrived, and doesn't try again if it did not** (`own` in `055zzzzzzzk`). And ask the counter in the real scene too: `tests/made-once.cjs`.
- *Two parts that want different things.* In a scene one module asked for everybody at the finest detail (8 MB each), another chose by how large they stand in the picture and drew a plainer one. So the fine one was never used, was thrown out
  after two and a half seconds and was asked for again, three of the Pale in a circle, all through Ralena's memory of the raid. **What is asked for and what is drawn come from the same function** (`HH.phoneFaces16.wanted`).
- *Ready once is not ready now.* Aulinai's body was made behind the dark the supper opens with. Four minutes later the ten people of the memory had thrown it out, and she was made in the picture she steps out of the trees in (.11 s).
  **After a large scene ask again for what the next one needs** (`ahead16` in `055zzzb`).
- *Never at rest.* Cloth on people who sit jumped a centimetre in every picture, for a push left most of its speed behind. Anything that moves by forces needs friction and a point where it lies still, and still means no work.
- *A wait for something that will never come.* The studio waited before each picture until everybody was dressed, and counted people 18 m away too, for whom nothing is sewn at that distance: a full minute each time (30 Dec). **Whoever waits asks
  only for what is really on its way, and says what it waits for when the time runs out.**
- *A clock that runs on.* The birthday supper counts seconds by the clock and not by its pictures, so a minute of pause was a minute of supper nobody saw (30 Dec, 1.14.77). **Whatever counts real time sets its clock again when play goes on:**
  after the pause, the studio, Photo mode and a hidden tab (`act.chapter.rest()` in `055zzzzx`).
- *Asked too often.* The whole of her story was copied to read one field (`HH.shore18.state()`; use `view()`). The list of what can be done here was made three times a picture. The harbour was looked for along the whole shore twice a second.

**Prevent it:** switch on a counter for your new thing, stand still for a minute, and read it. It should be nought.
- **Sound nobody will hear is memory too.** A minute of decoded sound is 10 MB (44,100 numbers a second, four bytes each), whatever the file weighs. Álvaro's 52 lines were decoded at the first sound of any kind, so 25 of the 60 MB of
  sound on the title and in Lisuna's story were his, where nobody plays him. A voice is loaded when the person can speak (`his()` in `055zjv`), not when sound begins. How to count: wrap `decodeAudioData`, keep a `WeakRef` to each
  buffer with its address, and add up what is still alive, by folder.

## 5. Small things in every picture
- **Never ask the graphics chip** (`getParameter`, `isBuffer`, `getError`, `readPixels` and the like): the page waits until the chip has finished everything. 176 questions a picture made the first supper stop at every turn of the camera.
- **Never ask the page for a size** (`innerHeight`, `offsetWidth`, `getBoundingClientRect`, `getComputedStyle`) after writing to it, nor for every person. Keep the answer for a second, or ask before writing.
  Two small cards at the edge of the screen asked in every picture whether they lay over one another; as the page had just been written to, the browser laid all of it out again each time: 3 of every 100 milliseconds of a
  mission. Now they are asked when one of them changes (`055zzzzzzzd`).
- **Don't tell the graphics chip what it already knows.** Of some 5,500 calls in a picture 1,280 said the very same as before (a colour, a matrix, where the points lie). `000-a-gl-memory.js` keeps the last value and
  leaves the repeat out, for everybody. So use `gl` as it is; a copy of its functions taken before that file, or a second context, goes past it.
- **Write to the page only what is another.** And no style rule that asks the whole page a question (`:has(…)`): set a class when the answer changes.
- **Don't ask everything about everything.** Every body asked all 1,578 trees whether it stood in one; a boat's lane asked them 2,000 times in the picture a scene begins with (21 ms). File things by squares and ask the three that are near.
- **No new objects, lists or functions in a loop.** They don't cost much when made; they stop the game when they are cleared away. Keep lists of numbers (`Float32Array`) and use them again. The body's trunk got a third faster only by that.
- **The answer of the picture before is nearly always still right.** Every tree, bush, tuft and flower of the island was asked in every picture whether it is in view, how far off, how old and in which mesh: 3 to 4 ms, for the
  same answer thirty times a second. Look once with a view a little wider than the picture, keep the list, and look again after a step, a turn, a quarter of a second or a change (`HH.held16.hold`, `055zzzzzzzm`; give it any
  function that only puts plants into the lists).
- **Look only where there can be something.** The worth of the land looked for a road on 81 squares round each of its places, on an island with hardly a road. First mark where roads are, once, then look there.
- **One writer for one thing on the page.** Five modules wrote the card of the next goal one over the other, in every picture. If you must change what another module writes, change its text before it writes, or let both write into
  a value that goes on the page once (`055zzzzzzzd`).
- **What moves slowly isn't laid out anew in every picture** (30 Dec 2026). While the bull was skinned its hide, two thousand points, was worked out thirty times a second for a hand that moves a centimetre: 5.6 ms a picture.
  Round the measure it depends on to a step nobody can see (here 1 in 120) and make it anew only when that number changes (`kept` in `055zzzzzzzx`).
- **Look whether it is in view first.** 38 houses were drawn and up to 35 of them stood behind the player.
- **Metres don't say how large somebody is in the picture.** Hair, hands, lashes and hanging cloth chose their finest form by distance, with distances found on a computer's screen. A phone has half as many points up and down, so it was given
  far more than it can show. Ask how many metres one point of the picture covers (`HH.bySize16.point`, `055zzzzzzz8`; `?bysize=0`): it knows the lens and the sharpness too. **And measure each part alone:** hair, hands and lashes spared nearly all of it and
  nobody could tell; cloth spared the least and was the only one that showed.
- **Cloth that is worked out in every second picture has to go along in the one between,** or a walker's skirt hangs a step behind the legs. And what was added is taken off again before the next step, or it becomes speed (`carryBetweenSteps`, `055zzz7c`).
- **Before you make a rule for every point faster, count.** Skirts and capes got a rule for each point against each leg, three times a step and once more for every cell between them: 1.7 ms a picture for one person became 2.6. The first cure
  (ask only what is near) changed nothing, because nearly everything in a skirt is near a leg. Counting the calls showed the reason: of 6,600 a picture 1,630 went into the dear part, and most of those only because a thigh counted as wide as its
  thickest place all the way to the knee. With its own width at each height (`wide`), the other leg's half of the skirt left out and the net drawn closer it is 700, and 2.1 to 2.3 ms (`outward`, `legsIn`, `055zzz7c`; `?legs=0` for comparing).
- **Every new shader goes in the book** (`tools/perf/shader-book.cjs`), or it is built in the middle of play. **And so does every changed one:** the light of dusk came into the shader of all hair with 1.14.42, and the book kept the old words. It happened again with the low sun behind the hair (1.14.61; found and mended in 1.14.62, with the water's glow and the hair on bodies). So **before every push that touches a shader:** play the place with `tools/perf/play.cjs` (it leaves `*-used.json`; `tests/halen-look.cjs` does with `USED=/path/used.json`), then `node tools/perf/shader-book.cjs --check` on that file; it must say 0 missing. `--renew` carries over a change in the second half of a shader (the fragment part) only; a changed vertex part has to be replaced in the book's texts by hand or with a few lines of script.
  So from then to 1.14.54 every device built six shaders nobody used, and the right ones while somebody's hair came into sight (44 to 53 ms on the way home). After any change to a shader's words play once (`play.cjs`), then
  `--renew` with what it left (`*-used.json`), `--add` for what is really new, and `--check` until it says none. Since 1.14.63 `--renew` carries several changes at once,
  in both halves of a shader; the curl and beard variants of a hair shader that was largely rewritten still have to be looked at by hand.
  **And give `--renew` everything the visit used, then look at what it changed** (30 Dec 2026): fed only the one shader of the sewn clothes, it wrote that change into twenty-three other texts that merely looked alike, and those would all have been built in play.
- **The quality setting is not the device.** An iPhone on Balanced loaded pictures of a computer's size, 182 MB that were never seen. Ask `iosGpu131` or `deviceMemory`.
- **Something that moves by at most one step a picture is slower on a slow device.** Aulinai went to the next step of her path and threw away what was left of the picture's time; Lisuna's own walk is worked out in sixtieths and loses nothing. With 8 pictures a second Lisuna caught up with her (3.08 m, 1.14.40). Use up the whole time of the picture in a loop (`left` in `055zzzb`, 1.14.45), and play a chase once with few pictures a second.
- **What the graphics chip has, the page need not keep.** Every plant and stone (`ib82Mesh`, 012) stayed in the page's memory whole after it had been handed over, 211 of them, 36 to 42 MB on a phone, because three places ask where its corners are. The corners alone
  in two bytes a number (`m.P` times `m.k`) are 6 to 7 MB. After `bufferData` ask who still reads the list, and keep only what they read. How to see it: hold a `WeakRef` to every array over 16 KB with the line that made it, play, and count what is still alive.

## 6. Shared values
- **`HU.res` belongs to whoever is being drawn at that moment.** Read inside a draw it is not the device's quality; one figure far off made the store of clothes shrink for everybody.
- **A module that keeps something between two halves of one job** (set at the head, read at the trunk) must hand it to `HH.bodyKeep` (from 1.14.48), or the next person's value is taken. One person's hairline got onto another like that.
- **A picture may be drawn twice.** Each mirrored picture of the water made the sun's shadows a tenth shorter and never gave it back: from 44 m to ten centimetres in a minute at the shore. Whatever a second drawing changes, it puts back. Never write `x = x * .9` on something that outlives the picture.
- **The clock can stand still or jump** (a page that slept, a scene that holds time, a test). A fire whose time ran backwards filled with numbers that are none, and a lamp without a number paints everything it reaches black. Hold the time between two pictures to 0 at least and .05 s at most.
- **A step can last almost no time.** The fixed step leaves a rest, and that rest can be a millionth of a millionth of a second. Such a step moved a standing body down less than the skin
  it stands on, so it counted as in the air; a scene that held her still on that very step kept Lisuna in the jump pose at a door (29 Dec, `moveBody` in 001). Whoever asks "is it so *now*?" after a step
  asks as well: "was it so before, and can a step this short have changed it?" And a scene that holds a person still holds what was true of them a moment ago: look at them, standing, from the side.
- **A guard that catches an error hides it.** Keep it in `api.err`, and have the test ask `.err === null` and `.on === true`. A module that had switched itself off once looked like a gain in speed.
- **`try { … } catch` round something that is made in steps** also catches the signal "go on in the next picture". Let that one through: `if (e && e.stop) throw e`.
- **What is drawn has to be what is walked on** (29 Dec 2026, the opening). Banks and steps were drawn with smooth earth over them and walked on as blocks, so she waded through what one saw. When you draw ground, a bank or a step, give the same shape to
  `gy`/the feet, and put a wall in the collisions where the picture shows one.
- **A function that draws must not ask the ground through a wrapper that follows the drawing.** The ground under a bank asked for the ground, which asked the bank. Keep the ground as it was before you wrapped it, and ask that one.
- **`render:after` is also called for the mirror in the water,** with another picture bound and the screen still empty. A photograph of the screen taken then is black: the hand-over from film to play showed a black third of a second. Look whether a
  framebuffer is bound first (`tests/no-black.cjs`).
- **`Object.assign` reads a getter once.** What was "the lens now" became the lens at the moment of loading. Copy with `Object.defineProperties(to, Object.getOwnPropertyDescriptors(from))`, or hand over a function.
- **A body turns after its heading slowly.** At a cut in a film it still faces the way of the shot before, for a second. Set the body's own turn at the cut as well.
- **Cloth and hair begin stiff.** Draw a new scene for a few pictures before anybody sees it, or everybody's clothes drop into place in front of the player.
- **A scene with music of its own asks `HearthSoundtrack.hush`,** or two songs play at once.
- **A world asked for before the saves are open is put aside and may be forgotten** (`055c-save-store.js`). A phone opens them late, above all after a reload, and the new title stayed black for good. Before you start a world yourself wait for `EsmaruStore.ready`
  (`isReady()` says whether), and try it with saves that open four seconds late (`tests/title-late-saves.cjs`). In our own Chrome they are always in time, so nothing shows.
- **Try a touch scene on the glass and with a controller, one after the other.** A finger that walks her, and a scene that waits for a push of the stick, have to know of each other; so does a tap that comes before the word for it is on the screen.
- **When you let something go,** search for everything else filed under its name. An old body took the outline with it that a skirt hung on.
- **One clock, called from two places, runs twice as fast** (30 Dec 2026, the wild horses). 010's hook and the town's own tick (`extraTick` in 002) both called `wildTick`, so horses grazed, calmed down and took fright at double speed, and cost
  double, but only once there was a town: a test on empty land shows nothing. Before you hang something on a tick, search for its name: `grep -n "yourTick(" source/main/*.js` should find one call. If there are two, let the function answer nothing
  and do the work in the one place you own.
- **Give the graphics program back.** Whoever draws with a program of their own between the bodies calls `restoreProgE()` when they are done. The next one doesn't ask; a saddle blanket was drawn with the horse's program and lay as red streaks beside the
  player's hand (30 Dec).
- **What goes on with time cannot be asked many times in one instant** (31 Dec 2026). A scene asked the game's walk for 24 pictures of a stride in one go. The walk (`HH.stride16`), the layer for people who stand (`HH.stand16`) and the face (`NAT95.face`) each keep a clock for every person: it gave the same standing body 24 times, and Lisuna glided over the beach "like a ghost" (Jessie). Whoever needs a movement ahead of time runs it on a clock of its own, warms it up, takes those three states out and puts them back afterwards, and gives a new options object for every picture (what the last one wrote into it stays): `M.bake` in `source/studio/07a-walk.js`, 22 to 60 ms for a walk, once, not in every picture. **How to see it:** measure the feet, not the hips (`tests/scene-walk.cjs`: a foot that stands moves less than 3 cm).
- **"Already told" is remembered with the program that was told, not with its place** (31 Dec 2026). The studio saves work by sending a value to a graphics program only when it has changed. Each time it opens it makes those programs anew, and a new one starts with zeros: from the second opening on all hair was black, in the players' Photo mode too, since 1.14.75. Keep the program beside the value (`pr.hrp === pr.p`, `source/studio/06d-skin.js`). **How to catch it:** open, close, open, and look at the picture; for one wrong thing in the picture write down every value of its program in a good and in a bad picture and compare them (`gl.getActiveUniform`): it was found in a minute that way, after an hour of guessing.
- **A film's clock starts when its people are there, not when it is called** (30 Dec 2026). The first seconds of a scene ran while bodies and shaders were still being made: on a slow machine its first two lines were over before anybody was to be seen. `HH.studio16.play` holds the game's last picture until everybody stands there in their own body (9 s at most) and starts the clock then.

## 7. Measuring wrongly
We lost more time here than with any of the bugs.

**The quickest check, before and after your change:** `FROM=homeward SECS=70 WALK=1 node tools/perf/play.cjs` plays a mission with the controller as an iPhone (`DEVICE=chromebook` for the other) and names every long
picture, what it was doing, and every body made. Read its header first.
- **Look at the longest picture, the 99th of 100, and how many took over .1 s.** The middle one was 22 ms in the version that stood still for three seconds.
- **Play it with the controller, walking and turning,** a whole mission, after the dark has lifted. Standing still measures nothing.
- **Alone on the machine.** Two other browsers made everything 1.3 to 2 times slower. Compare only runs made in the same way, best one right after the other.
- **A computer without a graphics chip paints with the processor,** and the page waits for it for up to 31 seconds. That is not the game. Leave out drawing, `clear`, `generateMipmap`, `copyTexImage2D` and instanced drawing while you time (PERFORMANCE.md, "Measuring").
  Leave out all of them: a test that kept only the plants (instanced) painted on for minutes behind its own back, and the next page it opened waited three minutes and gave up.
- **A test paints only the pictures it looks at.** Ours for the light on her hands painted all six hundred steps up to a house and ran out of time after twenty minutes, twice. Switch the drawing calls off while she walks and on for the
  picture; draw that one twice, for the first fills what the second needs (`__blind` in `tests/step-clock.js`; from 1.14.48 `blind` in `tests/one-light.cjs`).
- **Let the game say when the dark has lifted, don't guess it.** Our own tool took the last long picture that named the warm-up among its seven dearest things. It was a second and a half early, and ten people made behind the
  dark, where nobody sees it, looked like ten stops in play. `tools/perf/play.cjs` asks `HH.warm16.busy` in every picture now (28 Dec).
- **Both builds, the same place, the same moment.** Two pictures of the shore turned out to be two different shores, and one comparison read the same picture twice and found "no difference".
- **A test that fails may be wrong itself.** Two of ours gave the game less time than a busy machine needs. Find out which before you change the game, and never make a test softer without saying why in it.
- **Count as well as time.** How many bodies, questions, new things and triangles is the same on every machine; milliseconds are not.
- **Test with the settings players have.** "Reduce motion" is on for everybody until they turn it off (`DEF.reduce` in 000), and our tests turn it off. A slow turn of the lens looked right in the test and did not
  exist for anybody who plays (29 Dec). Leave the settings alone, or test both ways.
- **A test may be measuring with the thing switched off.** `keilan-clothes` opens the game as a computer, where nothing of `HH.bySize16` is on: it would have passed whatever that did. Give such a test the switch in the address (`QUERY='&bysize=1'`), and let a
  test say whether the thing is on. In the same way a sharpness set by hand (`SMOOTH16.Z.s`) counts for nothing while `autoPerf` is off: ask for two sizes of the canvas.
- **A test that saves pictures never leaves out `generateMipmap` or `copyTexImage2D`,** not even while it is blind. A texture made meanwhile stays without its smaller copies for good, and the chip then paints cloth black and hair not at all. Both halves of our
  comparison were wrong in the same way, so they matched, and the test said ALL PASS over a supper of shorn people in black. Jessie saw it at once: "Why does their clothing look black?" (29 Dec 2026). Leaving them out is for timing only (`tools/perf/play.cjs`, where
  nobody looks). `tests/by-size.cjs` counts such textures now (`hollow`). And hold a test's picture beside the game's own (`qa/`) before you believe it: two halves that agree can both be wrong.
- **Two drawings of the same moment need every clock held,** not only `performance.now`. Cloth takes one step a picture by `ISW117.frame`; the body studio counts those with a clock of its own, so between two drawings the skirt went on and 37 of a hundred points
  differed with nothing changed. And inside the test's own loop it did not count at all: skirts took half their steps and slid off the hips, which looked like a fault of the game. Draw everything twice the same way first: that has to come out equal. And give the page the
  settings of the device it stands for (`quality`), or it compares with a form no phone ever had (`tests/by-size-walk.cjs`, 29 Dec).
- **Save each picture as soon as it is painted.** A comparison of twelve views ran out of its twenty minutes on a slow computer and left nothing behind.
- **A rule for moving is tried across the whole island, not on one slope and one wall** (29 Dec 2026). Hills that cost breath and drops that made a runner stumble each had a test, and all passed. On the island itself nearly every metre is a small hill or a small
  drop: running was 18 % slower, the bar was empty after two short runs, and the body fell into a landing pose 8 % of the time. Jessie felt it at once on an iPhone 13. `node tests/open-run.cjs` (10 s, no browser) runs sixty ways with the rules off and on; run
  it after anything that touches speed, breath, slopes, landings or crouching, and give a new rule a dead zone, so that ordinary ground costs nothing.
- **An iPhone's browser is WebKit, not Chrome.** Our iPhone profile is Chrome with an iPhone's name: another memory, another collector, another compiler. WebKit can be had here: `apt-get install webkit2gtk-driver xvfb`, then `WebKitWebDriver` drives `MiniBrowser`
  and `JSC_logGC=1` prints every collection. In it a walk through the island takes 1.8 GB at first and 2.3 GB after half a minute (without a graphics chip, so a good part is the painting; the live numbers and lists are 320 to 460 MB, 820 at the most while loading).
- **Say what was not measured.** Nothing here has been measured on a real iPhone or Chromebook. Settings, "How smoothly it ran here" tells it on the device.

- **A test that ends well has shown nothing if its pictures show something else** (30 Dec 2026). `carcass-closeup.cjs` said all was well, and all its pictures were of the character maker standing open over the world; `skinning-closeup.cjs` looked over the
  rabbit into the grass. Let a test turn the eye onto its thing itself, and let it fail when a picture is black (`shot` in `bull-world.cjs`).

- **Made is not seen.** A test for something drawn compares the picture with it and without it (`__sees()` in `tests/carpentry.cjs`: the middle of the picture, twice), or somebody looks at the picture it saved. A test that saves no picture, or a black one, must fail.

## 8. Holding too much, and throwing away too much
An iPhone gives one page about as much memory as it likes and says nothing; a page that asks for more is closed, and the player stands on the title. Jessie, iPhone 13, 30 Dec 2026: "When it kicks me out, it usually just takes me to the main
title screen again." The game rose from 440 to 890 MB in ten minutes, and to 1,190 for a moment (31 Dec, [PERFORMANCE.md](PERFORMANCE.md), "What an iPhone holds after ten minutes").

- *Made for six seconds, kept for the evening.* A look into another time in a cave makes the whole island a second time, 2,100 pieces and 90 MB. It was deleted only when another look needed the place. **Whoever makes something for one occasion writes, in the same hour,
  the line that takes it away when that is over** (`HH.putAway16`). Delete on the chip (`deleteBuffer`, `deleteTexture`) as well as in the page.
- *A new list each time.* `new Float32Array(...)` for every room, every plant, every search, every picture of a scene: over 300 MB in the first minute after Play, thrown away at once. The browser tidies up when it likes, and until then it all counts. **Keep one desk
  and use it again** (`DESK` in `055zzzzzzh`), empty it first, and put it away when nothing has needed it for a while. A list that doubles when it is full wastes up to half of itself: grow by a half.
- *A copy only to send it.* Many lists were copied into one so that they could go to the chip in one call. `GLMEM16.points` takes them one behind the other.
- *Four bytes for a number that needs one.* A direction and a colour look the same in one byte.
- *Once made, never given back.* A room, a body, a carved cave somebody saw once stays for good unless somebody says when it may go. Say it with a distance and a time, so that nobody who turns round finds it missing.

**Prevent it:** `WHO=1 SECS=330 node tools/perf/long-play.cjs` before and after, on the same way (`QUERY` for switches). It names who holds the memory and who makes the lists that are thrown away. The tidied line has to stop rising. And
play your occasion twice: what is held after the second time has to be what was held after the first (`tests/long-memory.cjs`).

## When you find a new one
Add it to the section it belongs to, in this form: what was wrong (with the number), how it showed, how to prevent it. Then:
1. a test that would have caught it, in `tests/`;
2. the numbers before and after in [PERFORMANCE.md](PERFORMANCE.md);
3. a switch in the address (`?name=old`) so the two can be compared later;
4. the work sheet and the briefs, as always.

## Phone detail and resolution (58, 1 Jan 2027)

[M] The 30 fps fallback waited for detail level 2 below 40 fps, but detail only changed above 27 ms. At 38–39 fps neither rule helped. Keep both phone gates at 25 ms and let brief fast frames drain the timer gradually. Quantize tests to 60 Hz so alternating intervals count. A trial from .60 to 1.50 multiplied the canvas area by 6.25 in one frame. Limit phone trials to .15 per step, compare against the floor cost throughout, and keep the retry delay. Run `TIMING_ONLY=1 node tests/smooth-frame.cjs` for the simulated checks. A pixel ratio is not a GPU time.

[M] On a paced phone a button poll may skip rendering. Counting every poll in Settings overstated smoothness. Count the outer frame once only when it rendered, and test alternating draws. The crowd pass allocated candidates and sorted everyone for 24 slots. Use bounded, stable selection and compare the actual ordered identities, including equal distances. A cold mesh can be released on the regular sweep after a minute, but protect recently used bodies across camera cuts. Avoid sorting clothes below the cache limit.

[G] A timer save can sort and encode voxel edits ahead of the write. Compare every pair at save time, since a player can replace one block without changing the edit count. Never delay a hide or checkpoint write. The test changes a block between preparation and the save.

[M] Every report of "Building the landscape" replaced the loading panel and ran the menu hooks again. Preserve the bar only for this stage on a phone. Check the panel is still attached and visible, discard the reference when the world starts, and test replacement after a disconnected bar. In the fixture 400 calls now create one panel. This count does not establish how long terrain generation takes on an iPhone.

[M] Weaver on the 1 Jan source profile requested 90 shader pairs. The shipped book lacked 47 of those requests. Shader status queries took 60.8% of sampled time on the busy software renderer, including animal programs. A shader that changes indirectly through a shared lighting helper can also invalidate the book. Check the actual pairs with `tools/perf/shader-book.cjs --check`, renew existing variants before adding new pairs, then compile and link every pair. Coverage does not guarantee a program finishes warming before its first draw.

`CHROME=/usr/bin/chromium node tools/perf/shader-book.cjs --link` checks all pairs, including variants outside the current mission. Five old pairs were already invalid when tried verbatim. Keep invalid pairs out of the preload list. Check other browser implementations on device too.

## Shader work and the recovery clock (58, 2 Jan 2027)

[M] The shipping list held 164 program pairs but only 284 distinct vertex and fragment stages. Link each program independently so uniforms and disposal remain local. Reuse stages within a warm-up batch only. If a pair is needed before the queue reaches it, cancel the queued build after successful on-demand linking. Stop polling when the queue drains and restart on new work. Check link status first and query individual compile errors only on failure. [S] [WebGL best practices on shader compilation](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#compile_shaders_and_link_programs_in_parallel).

[M] A 30 fps phone may still receive 60 callbacks. Counting a skipped draw as cheap CPU work made a 20 ms draw appear to fit the 12 ms recovery threshold. Only update the recovery estimate on a draw. Keep input polling independent. Test alternating callbacks, then drop the simulated draw cost to 7 ms to check recovery.
