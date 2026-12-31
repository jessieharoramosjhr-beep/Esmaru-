# The studio: the developers' photo mode

A photographer's studio inside the island, for the people who make the game: pictures, videos and new scenes, made with the game's own people, places and light. `HH.photo16` and the 24 files of `source/studio/`; nothing of it is loaded until it is opened. Players have a tool of their own, made from the same source: see "Photo mode, for players". The old Cinema mode (CM117, moving shots and reels) stays and is reached from it.

**The rule that goes with it** (Jessie, 30 Dec 2026): every pose made in the studio goes into its library, `game/studio/library.json`. The studio files them by itself whenever a shot is saved, taken or exported. Give each pose a name (`poseName`), commit the file, and look there before you make a new pose.

**Reference pictures are never game art.** Jessie's own pictures show what to aim for; they stay out of the game and out of this repository.

## Everything that was asked for

State: **built** (works, not tried on everything yet) · **tested** (played or shot, and looked at) · **next** (the loading screen shows the four Jessie chose on 30 Dec 2026: supper, prints and ship, three pairs of eyes, the knife; the other five will not be made, the old ones lie in `tools/photo/waiting/`) · **parked**.
Work and dates are in row 93 of [the work sheet](unfinished-work.md). Words in quotes are Jessie's, 30 Dec 2026.

### Camera
| What | State |
|---|---|
| Lens, zoom, focus, depth of field slider ("that would be really good, yeah") | tested in shots |
| "All the tools that a professional photographer would have": aperture, shutter, ISO, white balance, filters, film looks, grain, vignette, flare, tilt, level, histogram, bursts | built |
| "Zoom in, like, super, super far in" | built |
| "Change it from first person to third person or custom view" | built |
| Grid and framing guide | built |
| Camera spots and paths between them ("Yeah, I like that") | built |
| Photo button and record button, with the voices ("you should be able to record videos and take photos") | built |
| **Angles** page: small pictures from every place a photographer would try, more like the one chosen, and by hand ("you should be able to make the angle more dynamic") | tested in the supper and in the woods at night, phone upright and on its side |

### Light
| What | State |
|---|---|
| Sun and moon you can move, tied to the hour ("make it so that there's two lighting tools", "add it") | built |
| Studio lamps you drag: softbox, stage light, bulb and the rest; size, beam, reach, colour, people only or place only ("drag the lighting. Kind of like how you would in a photo shoot") | tested in shots |
| Three-point light in one press | built |
| One light for all: "make sure that everything that's in one photo gets lit in the same way". Skin, cloth, hair, rock, wood, plants and the sea take the same lamp the same way, and every lamp throws the shadow of everything | tested: one lamp on nine materials and on skin |
| Dark where things meet, so nothing looks laid on top of the picture | tested in shots |
| "Manually add light to wherever you want", and shadows: paint light, paint shade, rub out, light one spot, throw a shadow (leaves, a palm frond, a window, slats, a board) | built |
| **Shine**: "add lighting to the knife so it looks like it's shining", "like a Shiny tool". Brush shine on, a glint where one taps, polish a whole thing | tested on the knife |
| Lamps on the older bodies too (now only Lisuna, Mateo and everybody with a model of their own) | next |

### People
| What | State |
|---|---|
| Add anybody from the island | built |
| Pose any part of the body, fingers and toes included ("from any part of the body, like from the rig and the skeleton") | tested in shots; dragging by hand still to be tried on a phone |
| Expressions, and each muscle of the face by itself when zoomed in | built |
| The face moved by dragging on it, the mouth following a voice | built |
| Looks: the character customization tool ("connect the character customization tool to this as well") | built |
| New people on the spot, and the kid of two people | built |
| Wounds on people, with the blood running down and into their clothes | tested in a shot |
| Wounds on animals | next |
| Muscles on new people and kids | next |
| Older, upward only | parked ("doesn't seem like it's very important for this") |

### World
| What | State |
|---|---|
| Any time, place and weather; fog and wind | built |
| Tap the map to go there | built |
| Add plants, homes, animals, boats, any object by name; the build book opens from here | built |
| Move anything; raise, lower, smooth and paint the ground | built |
| Eraser: only what you circled goes ("not the whole object") | tested in shots |
| **Keep**: what was changed stays in the game | next |

### Collision
| What | State |
|---|---|
| Added by hand "around like body parts, objects, stuff like that, ground", "not just walls" (World, **Solid**) | tested: a barrel, a torch, a block, a tree, an arm, the ground |
| See, move, shrink or take away what is there already; Keep writes it into the game | tested on the controller |
| Hands and feet that are dragged stop at skin, things and ground; arms that run through a body find their own way round it | tested at the supper |

### Freeze
| What | State |
|---|---|
| "Freeze any element": water, wind, clouds, rain, fire, animals, people; a switch each, Freeze all, a slider for the exact moment | tested: with everything frozen nothing in the picture moves; each switch alone stops only its own part |

### Scene and missions
| What | State |
|---|---|
| **Asked for on 31 Dec, for the makers only** (Jessie passed on what the agent of the village would want, then: "Do all of it."). In this order: | |
| 1. No minute of waiting after every change: "cutting that out so updates show straight away would be the biggest win" | built and tried: the open studio runs from `source/`; a change is laid in within a second, its shaders and models too; what cannot be laid in makes it start again by itself ([how](LIVE-CHANGES.md)); `tests/live-changes.cjs` |
| 2. "Tap anything in the game to see what it is and which file it comes from, with a button that flags it on the tracker" | built and tried: World, **What is this?** (`source/studio/19-what.js`). The picture is drawn once more and that point is looked at after every stroke: the last one that changed it is what is seen. In the built game `game/studio/where.json` says which stretch came from which file. Flags: "Seen in the game" on the work sheet, `tools/photo/flags.cjs`; `tests/makers-tools.cjs` |
| 3. "A workbench that shows one object on its own, up close, under different lighting, and updates live as it's changed" | built and tried: World, **Workbench** (`source/studio/21-bench.js`), eight lights, one sheet of them; `tools/photo/workbench.cjs NAME --watch` makes a new picture after every change; same test |
| 4. "A 'check this place' button that marks things floating in the air, holes in the ground and spots you can walk through" | built and tried: World, **Check this place** (`source/studio/23-check.js`, measuring in `22-floats.js`), `tools/photo/check-place.cjs`; same test |
| 5. "One sheet that shows the same view in every lighting and weather, and on a phone" | built and tried: World, **One sheet** (`source/studio/20-sheet.js`), sixteen pictures, four of them with a phone's settings and number of points; `tools/photo/sheet.cjs`; same test |
| Tap a spot and they walk there ("like The Sims where you like press a spot and they walk there", "customize it so they could run or like different stuff") | built and tried, 31 Dec: Scene builder, Walk ([how](NEW-SCENE.md)); the game's own walk along a way round what stands there; `tests/scene-walk.cjs` |
| Scene builder: moments, moves, voice lines, captions, ready-made beginnings ("create scenes like really, really fast") | built and tried: nine typed lines became a scene of 16 s in under half a second, with its cuts, its light and its captions ([how](NEW-SCENE.md)); `tests/new-scene.cjs` |
| Voice lines uploaded or recorded in the studio | built |
| Open it "even while playing inside of a mission"; the mission stands still and goes on where it was | tested in the supper, a walking mission and a film |
| "Skip through any part of the mission. Kind of like a video": a bar for scenes that play by themselves, a jump to each step of the parts you play, and a replay of the last stretch | tested (`tests/photo-mission.cjs`): bar, replay, film, any part of the story begun from the list |
| "Save that last minute", "even if you weren't actively trying to record", with its sound | built (Replay page: **Save as a video**), see "The last minute" |
| "Within the video [...] change the camera, the lighting": from any moment on, cut or glide | built (Replay page: **Change from here on**) |
| "If I catch a bug even, it's easier to catch it. Instead of having to recreate it" | built (Replay page: **Save for an agent**, `tools/photo/moment.cjs`) |

### Edit a scene that is in the game

Jessie, 30 Dec 2026: "Can the photo dev tool be used to edit existing scenes?" Yes: Replay, "Edit this scene". What is changed at a moment of the supper, of a page of her act or of a film is kept as a small entry and laid over
the scene whenever it plays; two taps take it away. How, for makers and for agents: [Change a scene](EDIT-A-SCENE.md).

### Library
| What | State |
|---|---|
| Poses, lights, looks, faces and whole shots, usable by any scene | built |
| Reference picture laid over the shot (Photo tab) | built |
| One-tap export into the loading pictures | built |
| ~~Players get in with a cheat code~~ **Players do not get in** (Jessie, later on 30 Dec: "Make sure players can't access the dev tool it's too risky now that it can change actual game scenes"): only a device that was given Jessie's key, by a link once or typed (Settings, seven taps on the word "Settings"). The game holds only a one-way sum of the key; the developer tools in Settings no longer open the studio | tested as a player at a public address (`tests/studio-lock.cjs`) |
| The pages in the groups Camera, Light, People, World, Freeze, Scene, Library ("make sure to organize it all nicely") | built |

## Photo mode, for players

Jessie, 30 Dec 2026: "Seperate the dev tool and upgrade our photo tool in game with the tools in the dev tool but don't add the stuff that can actually change the game, just the photo stuff". Live from 1.14.75: pause menu, **Photo mode** (where Cinema mode stood), also in the pause menu of the story.

| Players have | Only the makers have |
|---|---|
| Camera: lens, depth of field, exposure, filters, films, darkroom, angles, a photo to match, camera spots, video | Things, plants, homes, animals; ground, eraser, solid, map |
| Light: sun and moon, studio lamps, painted light and shade, thrown shadows, shine | New people, kids, looks, wounds, things in the hand |
| People who are there, and themselves: pose, hands, face, where they look; anybody of the island added to the picture, as Cinema mode could | Scene builder, Replay, the last minute, jumping through missions |
| Weather, wind, season; freezing | The library in the repository, loading pictures, shots as files |
| Poses, lights and camera spots kept on their own device | Edits of scenes |

- **One source, two files.** `build.py` makes `game/studio/studio.js` (all of it) and `game/studio/photo.js`. Whole files are left out of the second (`MAKERS` in build.py), and whatever stands behind `if (MAKER)` is cut out of the rest: it is not hidden from players, it is not sent to them.
- **When you add a tool to the studio, decide which it is.** Whatever can change the land, a person, a scene, the story or a file goes behind `if (MAKER)` or into a file listed in `MAKERS`. In doubt: makers only. `node tests/photo-player.cjs` checks it.
- The world is what it was when Photo mode closes: nothing is saved while it is open, and a shot with land, homes or wounds written into it loses them (`S.fill`).
- The camera stays within 40 m of where the player stands (or 12 m beyond the scene's own camera): land further off would have to be built first, which a phone pays for.
- **While the title's island stands, nothing is written to the device** but what `KEPT94` in `023-visuals-v94.js` names (the settings, and the studio's key): a `localStorage.setItem` there is dropped without an error. The key was typed on the title, was accepted, and was gone at the next start; `tests/studio-lock.cjs b` found it. Whatever is set on the title and has to stay goes into that list, and reads itself back before it says so.
- It lives in a room of its own (`HH.studio16.photoRoom`), so it can lie beside the studio on a device with the key.

## Angles: what each one does to a picture

`source/studio/13-angles.js`, page Camera, Angles. **[S]** found in a source, **[G]** our own reading of it. Read on 30 Dec 2026, as abstracts and summaries, not the whole papers.

| In the studio | What it does | Where from |
|---|---|---|
| From below, From the grass | Somebody seen from below eye height is rated stronger and more active | **[S]** Kraft 1987, *Memory & Cognition* 15; Mandell and Shaw 1973, both as told in [Baranowski and Hecht 2018](https://experimental.psychologie.uni-mainz.de/files/2024/06/2018BaranowskiHecht_Camera_Angle.pdf). Not every study finds it, and from far below or above trust can fall as well |
| Looking down on them | Weak, passive, small | **[S]** the same |
| Nearer and wider / further and longer | A short lens stretches depth, a long one presses the land flat; a face looks rounder near by and flatter from afar | **[S]** [Cooper, Piazza and Banks 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC4114730) |
| A face from very near | Rated less trustworthy, less able and less attractive than the same face from further off, and nobody notices why. Good for a threat, wrong for somebody we should love: go further back with a longer lens | **[S]** [Bryan, Perona and Adolphs 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3448657); **[G]** the advice |
| Where they stand | Whoever looks to one side stands on the other side and has the picture before them. The page does this by itself | **[S]** Palmer, Gardner and Wickens 2008, *Spatial Vision*, as told by [their laboratory](https://palmerlab.berkeley.edu/spatial.html) |
| Light from the side | Brings out relief: skin, cloth, stone | **[S]** as craft: [B&H on texture](https://www.bhphotovideo.com/explora/photography/tips-and-solutions/lighting-to-photograph-textures) |
| Against the light | The front goes dark, the outline speaks | **[G]** a custom of the craft; no study looked for |
| Leaning | Unease. Known since the German silent films | **[G]** a custom of the craft. **Gap:** no experiment was found that measured it |

How it works: a camera is worked out from the side it looks from, how large the person is and where in the picture they stand; by hand only the angle changes. A place is offered only if the person can really be seen from it: the depth of what stands in between, then the same picture once without them. If a tree is in the way it tries the other side, then nearer with a wider lens. Dark pictures are shown lighter in the list, and the list says so.

## The face: which muscle moves what

`source/studio/06c-muscles.js`, page People, Face. The names follow the Facial Action Coding System (Ekman, Friesen 1978; Ekman, Friesen, Hager 2002), which gives every visible change of a face a number (action unit, AU). Read on 30 Dec 2026 as search summaries of the pages named; the pages themselves could not be opened from here, and neither could the manual.

| In the studio | Muscle and AU | Where from |
|---|---|---|
| Inner brow | frontalis, inner part, AU1 | **[S]** [excerpt of the manual, WPI](https://web.cs.wpi.edu/~matt/courses/cs563/talks/face_anim/ekman.html) |
| Brows pulled together | corrugator, AU4 | **[S]** [IEEE Technology Navigator](https://technav.ieee.org/topic/action-units/) |
| Cheek | orbicularis oculi, the outer ring, AU6 | **[S]** [table of human, chimpanzee and macaque faces, PMC2826128](https://pmc.ncbi.nlm.nih.gov/articles/PMC2826128) |
| Nose wrinkled | levator labii superioris alaeque nasi, AU9 | **[S]** the same |
| Upper lip | levator labii superioris, AU10 | **[S]** [table of faces in pain, PMC7347182](https://pmc.ncbi.nlm.nih.gov/articles/PMC7347182/table/pone.0235545.t001) |
| Corner up | zygomaticus major, AU12 | **[S]** the same |
| Corner down | depressor anguli oris, AU15 | **[S]** the same |
| Corner out | risorius, AU20 | **[S]** the same |
| Chin pushed up | mentalis, AU17 | **[S]** PMC2826128 |
| Outer brow AU2, lids AU5, AU7, AU43, corner in AU14, lower lip AU16, lips pressed AU23, AU24, jaw AU29, AU30, AU31, cheeks AU34, AU35, nostrils AU38, AU39 | as named in the studio | **Gap:** not confirmed from a source here |

FACS counts what is seen, not muscles: some action units take two muscles, and for a few no muscle is given. How far each pull goes, in millimetres, is set by eye on these heads **[G]**.

## Freeze: the field `still`

`shot.still` `{ at, later, water, wind, clouds, rain, fire, animals, people }`: `at` = the moment (ms) everything is held at; a part is `{ t, d }` when it is held by itself, `false` when it runs although the rest is held. `source/studio/05c-freeze.js` hands the frozen parts another clock; nothing of the game's own files is changed.

## Light: one for everything, and by hand

Page **Light, Lamps**. A new shot is lit by one set of rules; shots from before 30 Dec 2026 that should open as they were taken carry `oldLight: true`.

| Field of a shot | What it is |
|---|---|
| `shade` 0 to 2, `shadeR` metres | how dark it gets where things meet, and how far round. By itself in a picture that was set up; in a moment of play only once something is put in or lit by hand, or this is set (it needs other shaders, and opening from play took five times as long) |
| `lamp.shadow: false` | this lamp throws none (a soft fill). Leave it out: every lamp throws a shadow |
| `lamp.who` | only people or only the place. **Don't:** then the people look stuck on the picture |
| `strokes` | paint: `{ ev, r, c, who, pts }`. `ev` stops lighter or darker, `r` metres, `who` when it was painted on somebody or on what they hold, and it goes along with them |
| `strokes[].sh` | shine: white hot along the middle of the brush, and round it the thing's own marks come up |
| `strokes[].star`, `turn` | a glint: a hot point with six thin rays, `star` = their length as a share of the picture's height. It is drawn in the darkroom and only if the lens can see the point |
| things with `only: 'shadow'` | an unseen card in front of a lamp (gobo) |
| `nightEye` 0 to 1 | colours fade in the dark as they do for the eye; 0 for a camera |

**A blade that shines** (`tools/photo/shots/knife-and-bone.json`): one thin stroke from the guard to the tip along the upper edge, strength .5, 11 mm wide, gold; one glint on the tip, 7 % long; one low lamp from the side the edge is turned to. Brush it on the edge that faces the light, never on both.

## Solid: collision laid on by hand

Page **World, Solid**. *Lay it round what I tap*: an arm or a leg gets a round bar that moves with it, a thing a box or a bar as big as it is drawn, the ground a floor that lies on what one sees (a net of 25 cm). *Nothing should stop me here* is the other way: a place where the island's blocks stop somebody though nothing is there. Every shape has marks to drag: its middle, its ends, its sides.

**In the studio** a hand or foot that is dragged stops at these shapes, at everybody's skin and at the ground, and when it is let go the elbow or knee finds a way that goes through nothing. *Take them out of each other* does the same for everybody in the picture. The bodies are ovals round the bones with the measures the blood runs on (`HB` in `055zzzzzg`), the trunk swept from the lowest rib to the neck, because it bends there.

**In the game** `HH.solid16` (`source/main/055zzzzzzzy-solids.js`) puts the kept shapes into the one question every step asks (`bodyBlocked111`), into the height one stands at (`terrainSupport111`), and into the islanders' paths (`standOK`). Up to half a metre is stepped up on; along a slanted side one slides. With no shape on the island it costs one comparison; with thirty near, under a millionth of a second a step.

| Kept as | Where it is |
|---|---|
| a place (`seed`, `p`) | on that island only |
| `on: { prop: 'barrel' }` | round every barrel, on every island |
| `on: { cast }` or `{ uid }`, `bone` | on that person's body, wherever they are |

*Keep these in the game* makes them solid on this device at once and hands over `solids.json`. **To make them so for everybody, put that file at `game/studio/solids.json` and build**: `build.py` writes it into the game.

A shape: `{ k: 'ball' | 'rod' | 'box' | 'floor', p, r: [turn, lean, roll], s, open, on, name }`; `s` is [radius], [radius, length] or [width, height, depth]; a floor has `step, n, m, h`. In a shot they are `shot.solids`, measured in the shot.

## The last minute: a video, and a file for an agent
Whoever may use the studio (a device with Jessie's key, or an agent's own machine) has the last four minutes kept while they play, ten times a second. Nobody has to have been recording. Open the studio (pause menu, F8, or the small camera in a scene), page **Replay**:

- **Save as a video:** 15 s, 30 s, a minute or all of it, filmed with the camera and light one sees now. It takes as long as the moment lasted. The sound is the one that was heard, for the last 65 seconds.
- **A picture anywhere in it:** drag the bar, press the photo button. Everything of the studio works on that moment.
- **Change from here on:** from this moment another camera, other light, another hour, until the next change. "Glide there" lets the camera travel to it for two seconds instead of cutting. An ochre diamond on the bar marks each.
- **What went wrong:** errors and every wait longer than a quarter of a second, red on the bar and in a list; a tap goes there.
- **Save for an agent:** one file (`moment-….json`, one to a few MB) to give to whoever has to find the bug. Jessie sends it in the chat like a screenshot.

- **The game closed by itself:** every five seconds the last minute is also put away in the browser (0.2 ms of work each time on the test computer, not yet measured on a phone). If the game dies, the next start still has it: **Replay** then begins with "Save that minute for an agent". Up to the last five seconds before the end are missing, and there is no sound. Tried by killing the page: 33 seconds were still there.

**You were given such a file.** Do not try to make the bug happen again; open it:

```
node tools/photo/moment.cjs FILE                      what went wrong and when; second by second where the player was, how fast, on the ground or not, the longest wait, what was pressed
node tools/photo/moment.cjs FILE --sheet 12           twelve moments on one sheet
node tools/photo/moment.cjs FILE --at 41.5            the picture that was seen
node tools/photo/moment.cjs FILE --at 41.5 --around   the same moment from the front, both sides, behind and above
node tools/photo/moment.cjs FILE --at 41.5 --against ../old/game     before and after, side by side
```

For **before and after**, build the older version in a tree of its own (`git worktree add --detach /somewhere/old COMMIT`, `python3 build.py` in it) and give its `game` folder. The moment, the camera and the light are the same in both, so whatever differs is what was changed. A build from before this tool gets today's studio put into it.

What is in it: all 56 bones, face, clothes and hands of everybody who was drawn; every other creature within 70 m; the lens; hour and weather; the things and lights of a scene; the player's own numbers; buttons, keys, fingers; the problem report; the island as it would be saved. **It is somebody's game: keep the file and its pictures out of the repository** (`qa/photo/moments/` is ignored by git).

What is not in it: dust, sparks and blood in the air; what was built or dug during that minute (the island is as it was at the end); anything further than 70 m that is not a person.

## Taking a shot from the command line

```
node tools/photo/shoot.cjs --open 8917                                  # a studio that stays open (about a minute)
node tools/photo/shoot.cjs tools/photo/shots/supper.json --to 8917 -w 836 -n 3 -o /tmp/look    # a quick look
node tools/photo/shoot.cjs tools/photo/shots/supper.json --to 8917 -n 14 -o /tmp/final         # full size; files its poses in game/studio/library.json
node tools/photo/shoot.cjs --close 8917
```

`-n` is how many pictures are laid over one another: 2 or 3 to look, 12 or more for the real one (soft shadows, blur and edges become smooth). The camera waits until everybody's model, hair and clothes are there.

## A shot, field by field

One JSON object. Metres; the shot has its own place to stand on, `x` to the right, `y` up, `z` towards the lens (so what the lens sees has a negative `z`).

- **`place`** `{ x, z, y, yaw }`: where on the island. `yaw` in **radians**. With `y` high over the sea and `empty: true` (nobody and no animal of the island) it is an empty stage.
- **`cam`** `{ p, at, fov, focus, blur }` and the camera's own numbers (08-camera.js).
- **`hour`**, **`sky`** `{ top, hor, cloud, … }`, **`moon`** `{ az, el, full }`, **`amb`** (light from everywhere).
- **`key`** the sun or moon of the shot: `az` 0 = straight ahead, away from us; -90 = from the left; 180 = from behind us. `el` its height. `soft` how wide it looks.
- **`lamps`**: `kind, p, aim, c, i, r, size, inner, outer, shadow, who: 'people' | 'world', gloss`. **Only the first 8 count**: put the ones that matter first. In a night picture `.05` to `.7` is already a lot.
- **`people`**: `who, p, yaw` (degrees; 180 looks at us), `pose, turn` (any bone, degrees), `reach` (a hand or foot to a place: `p, of, fwd, face, pole`), `hands` (a named shape or 20 numbers), `face, eyes, nod, torso`; `erase` (balls cut out of the body and the clothes on it), `slim`, `bald`, `pallor` 0 to 1 (blood gone from the skin; below 0 the sun has been on it: browner), with `bald` it is one of the Pale: bare scalp, sunken eyes and cheeks; `bare: true` (the clothes sewn or cut for them stay off: for a close-up of an arm only), `grime` 0 to 1 (dirt, veins and dark nails on the hands), `noShade`.
- **`hair`** `[r, g, b, shine]`: how the sky lies in dark hair. **`skin`**: fine relief for close lenses. **`clock`**: the second of breath and sway everybody is caught at.
- **`things`**: `m` (a thing of the game) or `gen` (a shape made on the spot), `p, r, s, tint, a, add, em, on: { who, bone }`, `mat`.
  - `gen.kind`: sheet, pebble, stones, tube, ribbon, drape, lathe, blade, trunk, coil, plait, tassel, cord, knotcord, fringe, loaf, mat, fur, cave, grass, fern, flowers, pine, dragon.
  - `mat.k`: plain, sand, shore, stone, hair, weave, bark, bread, clay, wood, bone, metal, hide, liquid, fruit, meal, leaf, cloth. A bigger `sc` makes smaller features. `bark` with `extra[3]` = N is the bark of a Canary pine, N plates round the trunk. For a trunk right at the lens the plates are real: `gen { kind: 'trunk', slab: N, deep, arc: [from, to], yr: [from, to], long, jag, slant, soft, n, m }` with `extra[3]` = -1; give `arc` and `yr` only what the lens sees and put the points there (900 by 860 has clean edges, 540 by 820 has saw teeth). `sheet` with `ropes { gap, h, bend, wander, to }` is lava that ran like cloth. `weave` with `extra[2]` near 1 is even in colour.
  - Soft light in the air: `mat { k: 'plain', extra: [1, 0, power, 1] }`, `em: 1, add: true, a`.
- **`grade`** `{ ev, con, sat, gain, vig, burn }`.
- **`solids`**: shapes laid on by hand in this picture (see "Solid" above).
- **`still`** `{ at, later, water, wind, … }`: what stands still, and at which moment (see "Freeze" above).
- **`tape: true`**: the shot is a moment of what was just played. The people and things in it carry `tape` (which one of the game's they are) and `by` `[x, y, z, turn]`, how far they were moved by hand, so that this stays when the bar goes to another moment. Saved as a shot of its own, every pose is written out and `tape` is gone; `live` then holds the scene's own lights.
- **`dark: true`**: without the scene's own lights.

## What goes wrong easily

- **A finger that comes while the fine picture is being made.** The desk makes a slow, fine picture a moment after the last change. A tap or the shutter pressed in that second was lost; now the fine picture stops and the finger is heard (`WAIT`, `quit` in 09-desk.js). In a test, wait until `!HH.photo16.busy`, or set `HH.photoDesk16.fine = false`.
- **A switch that is never put back.** `055zzzzx-story-replay.js` set `busy` when a part of the story was begun and left it set, so from inside one part no other could be started. Whoever sets such a flag puts it back where the work ends, in the good case as well.
- **Opening twice.** Pressing F8 again while the studio was still coming in opened it twice, and the second time it noted "the game is paused" as the state to go back to. `open()` now hands back the opening that is already under way.
- **What was moved by hand in a mission is kept on the thing itself** (`by`, 05b-tape.js). It was only remembered beside it, and an undo, which makes everything anew, put people back where the tape had them: one undo took two steps.
- **The trunk is not one straight piece.** An oval round the lowest bone alone missed the chest of anybody who sits or leans forward, and an arm behind the neck counted as free.
- **A camera that is not a number.** One picture taken with it left the whole island black, because the game's own "eye" (`M.ex`, 055zzzzzy) eases from its last value and never came back from NaN. The studio now refuses such a camera, and the eye starts again.
- **A picture taken outside the desk's frame** needs `S.fitAt = [0, 0]` as well as `S.fit`: the desk shifts the picture into its frame, and small pictures came out aimed too low.
- **Somebody through whose eyes we look is not drawn,** so their bones are empty until `S.bake(i)`.

- **A thing that works only while a lamp is lit.** `bare` was first tied to the lamps' own switch and did nothing in the braid picture, which has none. A field of a shot must not depend on another field.
- **A body rolled by chance.** Somebody the story hasn't cast yet got a new body each time the studio opened, and an arm fitted in one session lay eight centimetres short in the next. Everybody in `roles` (01-shot.js) is now rolled from a fixed number.
- **A shape that throws itself out.** The store of made shapes keeps about eighty and drops the oldest: a new one has to be stamped the moment it is made. Pictures with more shapes than that lost their rocks and trees at full size only.
- More than eight lamps: the ninth and later are dropped without a word.
- Lamps, `pallor` and `bald` reach only people with a model of their own.
- Somebody's clothes are cut to their body a moment after the model has loaded. The camera waits for it; a picture taken another way must wait too (`GARB16.whole` stops counting).
- Two people who are the same person (`who`) share one skin: `pallor` on one is on both.
- **A wound written by hand** needs its side: on the trunk (`part: 0`) `th: 3.14` is the front and `th: 0` the back, `side` metres to the side, `y` metres above the hip. Tapping in the studio finds all three by itself. Until 30 Dec 2026 the blood of a wound at the front ran from the wrong side of the cut.
- An arm reaches about 0.35 m from the shoulder here. If a hand stops short of its place, move the body.
- **The grain of soft light moved on in the open view** (30 Dec 2026): it turns from picture to picture so that many laid over one another become smooth, but in the open view, one picture at a time, everything frozen shimmered. It moves on only while a picture is being taken (`QV[3]`, 03-light.js).
- **The low clouds between the hills drifted on while everything was frozen** (30 Dec 2026), and with them how far the sun's shadows reach: every shadow crept by part of a pixel. Found by writing down every number of the light while the picture stood still. They stand still with "Clouds and stars" now (`fog9Camera`, 05c-freeze.js).
