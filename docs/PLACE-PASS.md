# A place pass: how one part of the island is brought up to a photograph

For every agent who takes a part of [the map](place-map/README.md). Lisuna's village was the first; this is what it took, in the order that worked, with the mistakes that cost hours. Jessie, 30 Dec 2026: "create like a checklist to look out for [...] so that it's easier for the other agents as they do the same work."

Most of the island is already made. **Walk it, look, and mend what breaks the picture.** Something that can be saved gets levelled up; only what cannot be saved is made anew (Jessie: "If it's something that you could just add on to or like level up, then do that. But if it's unsavable, just make a new one.").

## What counts as a photograph here
A thing passes when all five are true:
1. **From five metres** a still could be taken for a photograph: nothing repeats, nothing is drawn with a ruler, no colour is brighter than its neighbours under the same light.
2. **From half a metre** it still holds: grain, edges, dirt where dirt collects, the underside too.
3. **It touches.** It sits in the ground or on something, and the ground knows it: worn, bare, damp, littered.
4. **It answers:** wind, rain, a foot, a kick, the season, the fire's light, each in its own way.
5. **It belongs:** made as people on these islands made it in the 1400s, of what grew and lay there. If nobody had a saw, no wood shows a saw's circles.

## The order of work
1. **Claim it** on [the map](place-map/README.md) and on [the work sheet](unfinished-work.md).
2. **Read** the story of the place in the briefs, and who lives and works there.
3. **Photograph all of it before you touch anything** (`tools/place/walk.cjs`, below). Keep the folder: the same spots are taken again at the end.
   **The caves under your part belong to it** (Jessie, 31 Dec 2026: "if there's a cave system, which there most likely is under like the part of the map that you're working on, also work on your part of the cave system if it is in your region. So also research the animals that are in there, if there's plants in there, like what it would look like, that type of thing."). Which ones they are: [the caves under each part](place-map/README.md#the-caves-under-each-part). Photograph them now too, from the mouth to the far end, by daylight at the mouth and with a torch inside. The dead lie in them too, fresh ones at the mouths, older bones deeper in (Jessie, 1 Jan 2027): [what goes where](place-map/README.md#the-dead-in-the-caves).
4. **Go through the checklist** with the sheets in front of you and write down what you see, with its x and z. Order it by how often a player sees it, not by how interesting it is.
5. **For each thing: pictures and research about that very thing first** (Jessie, 31 Dec 2026: "if you're working on something specific, make sure to look at how it would have been done at that time", "Don't waste your time just doing general research"). Several real photographs: near, far, other light, other season. Then its page in `docs/research/`, [S] and [G] marked, the gaps named.
6. **Find who already builds it.** Tap it in the studio ("What is this?"), or `grep` for its name. Level that builder up; a second one beside it is how things end up standing inside each other.
7. **Build it with its collision and its own physics in the same hour.** A pot breaks, a basket flies and bends, a stone seat stops you and can be stepped up on, a net gives way.
8. **Change it everywhere it stands on the island,** not only in your part (Jessie, 30 Dec 2026).
9. **Look, on every side,** in noon, dusk and rain, near and far. Then the test on the controller, then the regressions, then `main`. One thing at a time; do not save them up.
10. **At the end** the same spots again beside the old ones, the claim set to `done`, what is left written into your row.

## The checklist
What to look at, and what it turned out to be in the village. Expect the same faults elsewhere: they come from the same code.

| Look at | What was wrong in the village | What to ask |
|---|---|---|
| **Ground** | A hill bare and spotted from afar; dark strips and square patches; a strip of grass down the middle of paths no cart ever drove | Does it change with slope, shade and wear? Same colour near and far? |
| **Paths** | Lips that stopped her feet; steps that hung in the air | Walk every one on the pad, both ways, without jumping. Bare trodden earth, gravel at the edges, no wheel ruts |
| **Stones** | Two builders laid them, both left them hanging on slopes; field stones white as rags | Do they sit in the ground at the very spot where they lie? |
| **Trees and bark** | Bark as black lines on orange, roots cut off like boards, things tied two metres from the trunk | Half a metre from the trunk; the foot; from below |
| **Plants** | Many kinds, none good near by | Few kinds, each in bud, open, over and dry, moved by wind, pressed flat by a foot and slowly up again ([FLOWERS.md](research/FLOWERS.md)) |
| **Buildings** | Six houses out of one recipe, the same two pots at every door ([HOUSES-OUTSIDE.md](research/HOUSES-OUTSIDE.md)); a ring of flat green bank round each | Who lives here, and what lies at their door because of it? |
| **Things people use** | Boxes of one colour where people work, each in an invisible block; sawn stumps round a fire on an island without saws; a pen of sticks like in northern Europe | How was this made here, then? Is there wear where hands and feet go? |
| **Signs of living** | No heap by any door, nothing half finished | A hide being scraped, chips under the block, ash thrown behind the house ([WORK-PLACES.md](research/WORK-PLACES.md)) |
| **Water** | The spring was round stones about a black disc with grass growing through the water, and nothing that stopped a foot ([SPRINGS.md](research/SPRINGS.md)) | Where does it come from, where does it run, what grows at its edge? Does it follow the rain? |
| **Fire and light** | No ash, charred wood or glowing coals under the flame ([FIRE.md](FIRE.md)) | What does it burn in? At dusk: faces, ground and walls near it |
| **Weather** | Rain fell as thick bars, snow as cubes, and neither changed what it fell on ([WEATHER-MARKS.md](research/WEATHER-MARKS.md)) | Before, during and an hour after: dark, shining, puddles, drying from the high spots down |
| **Sound** | A voice sounded the same in a house as on a hill ([PLACE-SOUND.md](PLACE-SOUND.md)) | Stand still with your eyes shut: can you tell where you are? |
| **Movement** | People walked along a grid with a right-angle turn at every corner, spun round three times as fast as a body can, and went through each other ([BODY-PHYSICS.md](BODY-PHYSICS.md)) | Watch one person for two minutes |
| **Collision** | Walls that were not solid where their stones are drawn, invisible blocks round small things | Walk into every wall and up on everything low |
| **Distance** | Things popping in or vanishing at the edge of the eye | Walk backwards away from it, then turn past it |

## The tools
```
node tools/place/bench.cjs --open 8940                                        the game, open for looking; two to four minutes to start, then about three seconds a look
node tools/place/walk.cjs --to 8940 --at 168,168 -r 44 --out /tmp/before      the whole part from fixed spots, on sheets of twelve
node tools/place/walk.cjs --to 8940 --against /tmp/before --out /tmp/after    the same spots again, old beside new
node tools/place/bench.cjs --to 8940 --stand X,Z,YAW,PITCH --hour .42 --out a.jpg      one spot
node tools/place/bench.cjs --to 8940 --who .4,.35                             which code painted that point of the picture
node tools/place/bench.cjs --close 8940                                       always close it
```
And from [the studio](STUDIO-GUIDE.md): one thing alone in every light (`workbench.cjs`), one view in every weather and on a phone (`sheet.cjs`), what floats, gapes or is walked through (`check-place.cjs`), everything that touches nothing within a radius (`tools/place/floating.cjs`). Use the island of the story, `SEED=905357006`, so that everybody means the same spot.

## Where to hook in
- **A place where work is done, a pen, a ring of seats:** one kind in `HH.work16` (`055zzzzzzzzm`): it finds level ground, lays the bare earth, stops bodies, keeps bushes out, builds near and far models a little at a time. Two short modules to copy from: `055zzzzzzzzs` (the goats' pen) and `055zzzzzzzzt` (the seats).
- **A small thing that can be kicked, tipped or broken:** one kind in `HH.loose16` (`055zzzzzzzzd`), with its weight, how it rolls and whether it breaks.
- **The skin of a made thing** (wood, hide, clay, straw): `mdSk16` in `055zzzzzzzzf`. It is chosen by the relation between red, green and blue, so a colour is also an instruction: use a colour that is already in use for that material.
- **Something solid that is not a block:** `HH.solid16.more`.

## Traps
**Seeing**
- **Made is not seen.** The code ran, the numbers were right, and the picture showed a wagon wheel on a log. Look at every picture, and check that it is of the build you just made.
- A picture on a slow machine lies about cloth: capes stand up when a frame takes half a second. That is not in the game.
- From above everything looks fine. Stand where a player stands.

**Placing**
- The ground one sees is not the ground of the square: ask `HH.rooted16.at(x, z)` for the exact spot, or `terrainPoint111`.
- Modules run in the order of their names and wrap each other. A height you mend must be mended after the last module that writes it.
- A model needs its position noted for every level of detail, or the far one stands somewhere else.
- The size used for "is it behind the eye" must be as wide as the thing. Two ruins vanished when one stood inside them.

**Bodies**
- She steps up on what is .28 to .72 high, climbs up to 1.08, and walks over anything lower. Choose heights for a reason.
- After anything that stops a body, count whether the villagers still get where they are going (`tests/npc-paths.cjs`).
- New shapes are also asked while a story is laid out: run `node tests/story-after-story.cjs`.

**Drawing**
- The ground's shader reads sixteen pictures, all an iPhone allows. Nothing more can be added there: use numbers instead.
- A corner's colour is kept in 255 steps. In a dark colour, a fine difference is lost.
- A new or changed shader goes into the shader book, or it is compiled in the middle of play: `node tools/perf/shader-book.cjs`.
- Before anything that runs in play: [the ten questions](PERFORMANCE-MISTAKES.md).

**Testing**
- Wait for the thing, never for a number of seconds.
- Without a `SEED` every run is another island.
- A test that stops with time-out has not passed: run what it did not reach by itself.
- **Not finished? Still push it to `main`, in [`source/unfinished/`](../source/unfinished/README.md)**, where the others see it and the players do not. Finished: `source/main/`, and it is live (Jessie, 1 Jan 2027).
- **On `main` is not yet live.** A push publishes the page by a workflow, and that can fail in silence: on 31 December every push of all agents for 78 minutes never reached a player, because the build's name was broken. After a push to `main` look: `gh api "repos/{owner}/{repo}/actions/runs?per_page=3"` must say `success` for your commit. `build.py --release` takes the number alone (`1.14.96`).

## Done when
- [ ] The before and after sheets are looked at, spot by spot, and nothing in them pulls the eye.
- [ ] `check-place.cjs` lists nothing that is not explained.
- [ ] Every path is walked on the controller; every wall walked into.
- [ ] Noon, dusk, night with fire, rain, and an hour after rain are looked at.
- [ ] Whatever was remade is remade everywhere on the island.
- [ ] Research, `INDEX.md`, briefs, work sheet and the neighbours' rows are up to date.
- [ ] Your part on the map says `done`.
