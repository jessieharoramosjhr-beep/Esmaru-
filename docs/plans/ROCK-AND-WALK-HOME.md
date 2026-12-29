# The rock, the menu and the walk home (task 73)

The main menu is Lisuna on her rock. Choosing The Story makes her get up and walk home, and that walk is the loading screen. When
the game needs time she stops, the wind blows, and she walks on. Then the next step is the player's, and [Four Doors](../scripts/lisuna/day-01/four-doors/README.md)
begins (task 71).

**Status, 29 December 2026: built, and live on `main` in 1.14.61** with 71, 72 and 61. Section 14 says what is where and what is left; the sections before it are the plan as it was made.

**The plan, 28 December 2026.** This plan replaces task 61. It was written from reading the code at 1.14.35; what is
marked [read] was seen in the code, [G] is a judgment, [P] is proposed and can be changed by Jessie. Nothing here has been run.

## 1. What Jessie decided, in her words

| About | Her words (28 Dec 2026) |
|---|---|
| The menu | "Level up this screen of the game" |
| The picture | "I want her to be sitting on a rock on the shore with the wind blowing on her hair" |
| Ideas a to g (section 9) | "I love these ideas" |
| The menu and the opening | "These two tasks could coincide", then "Yes I love it" |
| The loading | "her walking should be like the loading thing, but have it look natural" |
| Lag | "have her start out on the rock and it will play out how it does then the player picks the button then she gets up, starts walking, if it's starts lagging, she pauses naturally and the wind blow than she continues walking" |
| This task | "plan this out fully, give it a task number than I'll assign an agent" |

**She sees pictures before anything goes live.** There are three stops for that below. Do not go past one without her yes.

## 2. What the player sees

1. **The rock.** Last light. Black sand, the sea, the sun a hand above it. Lisuna sits with her back to us, small in the picture, hair in the wind.
   We never see her face. The name and three choices stand to one side and never cover her.
2. **They choose The Story.** The buttons go, then the name. She lifts her head as if she has just noticed the time. She looks over her
   shoulder toward home with her hair across her face, gets up, and brushes the sand off her skirt.
3. **She walks home.** Along the sand, over the rocks, small under the slope. No bar, no words, no spinner.
4. **If the game needs time, she stops.** She slows over two steps and stands. A gust comes in off the sea: hair, then skirt, then the grass
   behind her. When the game is ready to go on, the gust drops and she walks on.
5. **The cut.** On one of her footfalls, to the path above the shore, on the same foot at the same pace. The stick shows. The player has her.

The scene itself is written in the [script](../scripts/lisuna/day-01/four-doors/README.md), section 1, cues B00, B00a and B00b. If this page and the script
disagree about what is seen, the script is right. About how it is built, this page is right.

## 3. What stands in the way today

| What | Where [read] | Why it matters |
|---|---|---|
| **A new Story reloads the page** | `hhResize` and the `startGame` wrap in `009` (lines 561 to 563). The island's size is fixed when the page opens (`HH_WS`, `HH_WY` in `000-start`, line 239): 256 × 48 for somebody new, while a new Story is 320 × 80 | The picture dies, the sound goes to sleep, and an iPhone ends on "Tap to continue" (`index.html`, `__needTap16`) |
| **Making the island stops everything** | `startGame` in `001` (line 1000): `generate(seed)` runs in one go, then the town, then the ground piece by piece in 14 ms steps | A live Lisuna would freeze in the middle of a step, wind and all. A film goes on playing, because the browser draws it apart from the page [G, test it] |
| **The first pictures after a start are slow** | `docs/PERFORMANCE.md`, "The first fifteen seconds": one of 5 s, then 16 of more than 0.1 s (Chromebook profile) | The cut must wait for these too, not only for "loaded" |
| **A question sits in between** | `055zzr`: "Do you own slaves?" is asked on `startCampaign70` | It breaks the shot. Moved, see step 6 |
| **A painted loading picture covers every load** | `__bootCover16` in `index.html`, called by `loadingScreen` in `055zzzB` | It has to stay away for this one start and stay as it is for all others |
| **The old film** | `lisunaOpening()` in `055zzz4` plays right after The Story | Task 71 takes it out, not this one |

## 4. The one decision to make first

Measure before choosing, on a real iPhone 13: how long from The Story to the first smooth picture, and how long `generate()` holds the page.

- **Way A, a film over the loading. Start with this. [G]** She sits and gets up live. The cut to the first shore shot is the cut to a film,
  so nobody can see the change. The film is recorded out of the game with her real model, hair, dress, water and light. The island is made behind it.
  It cannot stutter because of the island, and it looks the same on every phone. It costs a download and it has to be made again if her looks change.
- **Way B, one island.** The menu's island is already the island of the next Story, with the rock on its real shore. There is nothing big left
  to make, and she can walk live. It is the better one if it works, and it touches how every game starts. Try it only if the first half day shows that
  what is left after The Story never holds the page for more than about 50 ms at a time.

Write the numbers and the choice at the end of this page. If it is B, the pauses, the shots and the rules below stay the same.

## 5. The steps

Push after each. Update row 73 in [the sheet](../unfinished-work.md) every time.

**Step 0. Claim and measure.** Take the title as it is now at 844 × 390 (four scenes). Time a new Story on a real iPhone and on the Chromebook
profile: total, the longest hold, the first smooth picture. Choose A or B.
*Done when* the numbers are in section 10.

**Step 1. No reload.** Somebody with no save opens the page at the size a new Story uses. The likely change is the default in `HH_WS` / `HH_WY` when
neither `hh_ws` nor a save exists [G]. Check that the menu's own world still works at 320 × 80, what that adds to opening the game, and that
old saves of every size still open (those may reload as today).
*Done when* a new player goes from the menu into a Story with no reload and the sound never stops.

**Step 2. The rock.** A new menu scene. Its island needs a stretch of black sand, one good rock, the open sea, and nothing else in the picture: no
village, no people, no posts, no props. Lisuna's own model and dress, seated (`055z` has sitting timed from Jessie's own clips), hair by `055zzz6z`, air by `wind117`.
Her cord is missing from her wrist and she rubs the place now and then. Sound only after the first touch: sea and wind.
*Done when* four pictures exist: iPhone 13, a 16:9 laptop, a tablet, and the smallest phone we support, and it costs no more than the village it replaces.
**STOP 1: pictures to Jessie.**

**Step 3. The menu around her.** Section 6.
**STOP 2: pictures to Jessie.** After her yes, steps 1 to 3 can go live by themselves; The Story then goes on as it does today.

**Step 4. She gets up, and the walk.** Getting up is live, about three seconds, and nothing heavy starts until she is standing. Then the walk and the pauses, section 7.
**STOP 3: a video of it to Jessie, once with a fast start and once with a slow one.**

**Step 5. The hand-over.** Section 8. Until task 71 is live, it cuts to where a new Story starts today, behind a switch (`?rock=1`). It becomes the way every new
Story starts on the day Four Doors goes live.

**Step 6. The question moves.** "Do you own slaves?" is asked where the story first shows Mateo, and no longer on The Story. Jessie was asked and said "Yes I love it".
The answer is spent when the campaign is made (`SISTERS16.take()` in `055l`, line 84), so the sisters have to be able to wait for it: until it is given, nothing that depends on it
may run, and it must be given before Lisuna meets them on day two. Test both answers all the way to that meeting. Old saves keep theirs.

**Step 7. With a save.** Continue comes first. Section 6 says which picture. Continue keeps the painted loading picture for now.

**Step 8. Prove it.** Section 11, then the regressions, the briefs, the handoff and the log.

## 6. The menu

| Rule | Detail |
|---|---|
| Order | Continue (only with a save), The Story, Settings. Under them in small text: Sandbox, How to play, Report a bug |
| Where | One narrow column on the side she is not on, no brown box behind it. At 844 × 390 it takes no more than a third of the width |
| Reading | Light letters straight on the picture, with the picture itself dark and quiet there. Every word readable at arm's length on an iPhone 13 |
| The paragraph | Gone. The picture says it |
| 1495, Valle de la Ceniza | Once at most, small, under The Story |
| The name | Its own lettering, painted, from the ochre band in the Keilan houses (`055zzzzzzh`). The same lettering returns at the end of Four Doors |
| Version line | Stays, in the form it has: `tests/title-iphone.cjs` reads it. Small, in a corner, on something dark |
| Nothing touched for 12 s | The menu fades and leaves her alone with the sea. Any button, key or touch brings it back, and that press does nothing else |
| Controller | Every choice reachable, the chosen one plain to see without a yellow frame |
| Movie mode (56) | Leave it a line of its own under The Story. Don't build it |
| Light | New player: last light. **[P]** With a save from Lisuna's days: the rock at night. Once Mateo has landed: the village, as today, with an empty place by the fire for somebody who died (idea d) |
| Oars | **[P]** With the night picture only: now and then one oar far off, a little closer when The Story is chosen. Never in the evening picture, because she would turn round |
| Live menu off | The painted picture as today, and The Story goes over black with the sea |

Set aside by Jessie ("I don't like these as much"), do not build: the subtitle changing to *Nuvetan*, a *kaisola* in a window, one of the Pale far off, her
whistle, the player's own hour, a rumble with the oar.

## 7. The walk

**The pieces.** Four walking shots, W1 to W4, and between them places where she can stop.

| Piece | Length | What it is |
|---|---|---|
| W1 | about 10 s | Off the rock and onto the sand. Her footprints begin |
| P1 | 4 to 6 s | She turns her face to the water and listens |
| W2 | about 14 s | Beside her, the sea beyond. The foam reaches her feet and she steps round it without looking |
| P2 | 4 to 6 s | She catches her hair and holds it out of her eyes |
| W3 | about 16 s | Behind her and closer, over the rocks, a hand on a boulder, thumb on her wrist |
| P3 | 4 to 6 s | She looks back at the rock |
| W4 | about 20 s | Far off, small under the slope, smoke above her |
| P4, G1, G2 | 5 s each | The last of the sand. She stands and looks at the sea. G1 and G2 are two different gusts that begin and end in the same stance, so they can follow each other for as long as it takes |
| T | about 2 s | She turns for home |

A P is played only when it is needed. Each begins on the last picture of the W before it and ends on the first picture of the W after it.

**How it chooses.** At the end of a W: ready means cut to the path. Nearly ready (about 6 s or less) means play the P. Far from ready means go straight on to the next W.
After W4 it is P4, then gusts until ready, then T, then the cut. Ready in the middle of a W: cut on the next footfall, never before her sixth step.

**While the page is held it cannot choose.** So never start `generate()` with less film ahead than the longest hold measured on that phone, plus two seconds. Keep that number on the device after
the first time. If a W would be too short, start the next one first.

**What makes it natural**

- Nothing loops and no step is used twice. Speed changes with the ground: slower on soft sand, longer on hard, short steps on the rocks.
- Feet press in and stay where they land. The prints stay behind her.
- Every stop is her own idea and takes two steps to happen. Never under about three seconds. She breathes, blinks, shifts her weight.
- One wind for everything in the picture: water, hair, skirt, grass, in that order as a gust comes in.
- She looks at the sea once, at the smoke once, at her feet on the rocks. She is late and she isn't rushing.
- If a stop looks like a frozen game to somebody who hasn't been told, it has failed.

**Making the film (way A)**

- Record it from the game a picture at a time, as `tools/lisuna/render.cjs` does for the old film, but from the 3D world: step the clock, take the canvas, hand it to ffmpeg.
- 30 pictures a second. About 2.2 to 1, so it fills an iPhone and can be cropped to 16:9; keep her inside the middle.
- No sound in it. Sea, wind and footsteps come from the game's own sound, which goes on through the cut. The film carries a list with the time of every footfall and which foot.
- Two `<video>` elements, one playing and one waiting on its first picture, so a change has no gap. Muted and `playsinline`.
- Size: all of it under 10 MB, and what is needed for the first twenty seconds under 3 MB [G]. The old film is 4.5 MB and goes when 71 is live. Add the files to the offline copy.
- The live rock and the first film picture meet on a cut to a new angle, so small differences don't show. Same sun, same dress, same wetness of the sand.
- Keep the recording script in `tools/lisuna/`, so it can be made again when her face, hair or dress changes.

## 8. The hand-over, and who owns what

**73 owns** everything from opening the game to her last footfall on the shore. **71 owns** everything from her first step on the path.

What 73 gives 71 at the cut: which foot, her pace, the hour, the wind and how far into a gust it is, and the sound still running. What 71 tells 73: ready or not, roughly how
long is left, and when a heavy part is coming. "Ready" means the island, her model, the three doors and the first six voice takes are in, and ten pictures in a row have been drawn behind
the film without a slow one.

The path starts at the same hour as the walk ends. Supper opens at `tod` .572, and the walk through Four Doors ends there.

If something fails (a film that won't play, a start that stops), go to the painted loading picture and carry on. Never leave the player on the shore.

## 9. Everything task 61 already knew

Kept whole, so nothing is lost. Where it and this page differ, this page is newer.

> **Off hold, unclaimed.** Asked on 28 Dec whether 61 could start and be joined to the opening, Jessie said "Yes I love it" (before that: "Don't start yet"). Pictures still go to her before anything goes live. **Joined to 71** (Jessie, 28 Dec: "these two tasks could coincide"): the menu and the new opening are one shot, written in [Four Doors, section 1](../scripts/lisuna/day-01/four-doors/README.md). Ideas (a), (b), (c) and (e) below are step ④ of 71 and should be made by whoever builds that, or closely with them. The layout, (d), (f) and (g) stay here and don't wait for it. **One change to (a) for a new game [P]:** last light in place of night, so the sun on the rock is the sun on the path; night can stay for a menu with a save. The oar in (b) must not be loud enough that she ought to turn round. The picture Jessie wants: "I want her to be sitting on a rock on the shore with the wind blowing on her hair". Screenshots go to Jessie before it goes live. No game code written; only read: her hair already moves in the wind (`055zzz6z`, `wind117`), and the title's island has open shore on every side. Jessie, 28 Dec, with a phone screenshot of the title: "Level up this screen of the game", then "Put this in the tracker with notes and stop there". **Seen in the screenshot (750 × 342, sideways phone):** (1) the brown menu box takes about half the width and three quarters of the height, so it hides most of the village; (2) the name and the version line lie straight on trees, a wall and people, and the version line is hard to read; (3) "The Story" says 1495 and Valle de la Ceniza, and the paragraph under the buttons opens with 1495 again; "Sandbox" stands over a single button, "Empty Sandbox"; (4) in the picture: a pale block on the grass by the path (perhaps the pale cube of task 22), a white, washed-out figure in the smoke with no face to be seen, a thin post with a red tip, and flat light. **Where the code is:** the layout and its styles, with the small-phone rules in the last `@media` line, are `#m94` in `023-visuals-v94.js`; Continue and the Sandbox heading in `036` (`title1187`); the name and Empty Sandbox in `049`; the Story button and its paragraph in `055zz`; Report a bug and the crash card in `055r`; the version line and keeping the camera out of trees in `055zzzA`; the loading screen before it in `game/index.html` (`#boot110`) and `055zzzB`. The picture behind is a real village (seed 93093) filmed from four places, `MENU_SCENES_94` in `025` (`fields` is replaced in `026`), changing every 18 s, each with its own fixed hour and clear weather. **Jessie likes these (28 Dec: "I love these ideas"), nothing built:** (a) the picture is the first moment of the story: Lisuna on the shore at night, her back to us, hair in the wind, the dark reef beyond, no face; it takes the place of the village and of the paragraph; (b) only sea and wind, and now and then one oar far off, a little closer when The Story is highlighted (on iPhone no sound before the first tap); (c) no hard cut: the menu fades, she lifts her head, and that picture stays up while her opening loads (a new Story reloads the page, `__bootCover16`); (d) a title that remembers the save: day, who you play and where you left off on Continue, the village once you have landed, an empty place by the fire for someone who died; (e) lettering of its own for "Esmaru", carved or painted, from the painted band in the Keilan houses (`055zzzzzzh`); (f) the menu fades when nothing is touched and comes back at any button; (g) Continue, The Story and Settings first, the rest in small text under them. Start with (a) alone, since (b) and (c) need it, and measure it on an iPhone: night water and hair can cost more than the village does. **Set aside, do not build** (Jessie, 28 Dec, on a second round of ideas: "I don't like these as much"): the subtitle changing to *Nuvetan*, a *kaisola* in a window, one of the Pale far off, her whistle, the player's own hour, a rumble with the oar. **Also:** the stray props stay out of frame, and Movie mode (56) is planned to sit on this menu, so leave it a place. **Keep:** Continue first when there is a save, every button reachable on the pad, the version line in its form (`tests/title-iphone.cjs` reads it and The Story), and no added weight on phones (task 58). **Check first:** the screenshot says 1.14.27, 28 Dec 07:00, but main was at 1.14.26 at 07:18 UTC; find out which build that is. **Next:** claim it, take the four shots at 844 × 390 as they are now, then show Jessie one new layout before building the rest. **From 58 (28 Dec):** while the title shows, the shaders for the missions are sent to the chip (`000-b-shader-book.js`), so leave it some air; the loading picture in `index.html` waits for `__bootBusy16` from 1.14.36: keep that when you change it.

## 10. Numbers

To be filled in at step 0.

| | iPhone 13 | Chromebook profile |
|---|---|---|
| The Story to the first smooth picture | | |
| The longest hold | | |
| Opening the game at 256 × 48, and at 320 × 80 | | |
| Way chosen, and why | | |

## 11. It is done when

| Check | How |
|---|---|
| New player: menu, rock, walk, path. No reload, no bar, no message, no tap in the middle | `tests/rock-and-walk.cjs`, from a clean browser |
| The sound never stops from the first touch to the path | The same test listens |
| Loading held back 0, 5, 20 and 60 s: she goes straight on, stops once, stops more than once, and stands at the end | The same test, four runs, with videos looked at |
| The cut lands within 0.05 s of a footfall, same foot, ten starts in a row | Measured |
| The page held for the longest time measured: the film goes on | Real iPhone, filmed off the screen |
| Somebody who hasn't been told watches it and doesn't say it is loading | Jessie, or somebody she shows it to |
| Every choice on the pad, by touch and by keys; the fade gives the menu back | `tests/title-iphone.cjs`, updated |
| Continue, Sandbox, Settings and old saves of every size open as before | `story-start`, `first-touch`, `offline-copy`, `first-steps` |
| Both answers to the moved question lead to the right sisters on day two | A new test |
| Live menu off, no film, no sound, a hidden tab, a call coming in | One run each |
| The menu costs no more than the village did | `smooth-frame`, and the heat of a real phone after ten minutes |
| `story`, `eagle-eye`, `smooth-frame`, `dragon-tree` pass | |
| Jessie said yes at all three stops, and to the finished thing on her phone | Her words, in the sheet |

## 12. Where to look

`000-start` (island size) · `001` (`startGame`) · `009` (`hhResize`) · `023-visuals-v94` (`DEMO94`, the live menu and `#m94`) · `025` and `026` (`MENU_SCENES_94`) · `036` (Continue, the Sandbox heading) ·
`049` (the name, Empty Sandbox) · `055r` (Report a bug) · `055z` (sitting) · `055zz` (The Story button) · `055zzr` (the question) · `055zzz4` (the old film) · `055zzz6z` (hair) · `055zzz7` (her body) ·
`055zzzA` (version line, camera and trees) · `055zzzB` and `game/index.html` (loading pictures, first touch) · `000-b-shader-book` (shaders sent while the title shows: leave it air) ·
`docs/IPHONE.md` · `docs/PERFORMANCE-MISTAKES.md` · `docs/MOVEMENT.md` · `docs/research/HAIR-MOTION.md`

## 13. Agreed with Jessie on 29 December 2026

Jessie, after the voice recordings came in, about two changes to the script: "Let's do your suggested changes."

1. **Ivo shouts about 65 ft (20 m) from home,** as the lit door comes into view, not at 30 ft. From his shout to the end of line 09 is about 18 seconds of recorded voice; 30 ft is about 7 seconds of walking. She walks into the laughing.
2. **The player takes over about 260 ft (80 m) from home,** in the middle of a step and before the first door, so all three doors are walked, never watched. The last shots of the loading walk (bank, far, smoke) play only when a phone needs longer.

Both are written into the script (`tools/scripts/missions/four-doors.py` and the pages made from it).

**Nothing goes live before Jessie has seen a video of the whole thing, rock to front door, with the voices in it, and has said yes.**

## 14. Handoff

Branch `claude/peaceful-bohr-b2y8op`; the row for 73 in `docs/unfinished-work.md` has the newest state. Built so far:

| File | What it does |
|---|---|
| `055zzzzzzzm-her-shore.js` | Her rock and the worn path from it to the Reed House, on every story island, the same every time |
| `055zzzzzzzn-title-shore.js` | The title: she sits on the rock at sunset, on the new Story's own island |
| `055zzzzzzzo-walk-home.js` | She gets up and walks; that walk is the loading screen |
| `055zzzzzzzl-wind-hair.js` | The wind in her hair |
| `055zzzzzzzp-four-doors.js` | The fallen house, the tied house and Aulinai's house beside the path, with their doors. They stay in the world |
| `055zzzzzzzq-doors-walk.js` | Four Doors itself: from the step on which she is handed to the player to the black, the name of the game and supper. The voices, the captions, the knock |
| `055zzzk-birthday.js` | The two small cups at supper (72) |
| `055zzzzf-fallen-rest.js` | A fallen trunk turns or shortens to keep off a path people use every day |
| `055zzzzx-story-replay.js` | "Walk home" in the list of missions to play again |

**State, 29 December 2026, night: live in 1.14.61.** It plays in one piece from the menu to supper, with the voices and Jessie's two songs. Jessie saw the first video and said "it's honestly a really good start though. I love it", with three
things to change: her hair floated once she was up, she walked through banks and steps, and her stride should go by the ground. All three are done (`055zzzzzzzu`, `055zzzzzzzs`, and the legs of `HH.stride16`, which everybody has).

**What the looking found, and what was done:**

| Seen | Why | Done |
|---|---|---|
| She stood at the door with bent knees and her arms out | A physics step of almost no time marked her as in the air, and she was held still on it | `moveBody` in 001 |
| She hung in the air as she left the door | She walked while she turned, and the arc took her up on the foot of the wall | She turns on her feet first |
| A trunk lay across her path | Trees fall by chance and nobody asked the path | `FALLEN16.clear` |
| A trunk stood before the lens by the foam | The lens stands where the tree by her rock is | That tree is not drawn in that one shot, and comes back |
| The clay goat could not be seen from the way | It is as big as a hand | The ruin's shot is from the doorway: the goat near, she goes by behind it |
| Where the film ends the picture turned 25 degrees at once, and for a third of a second there were two of her | The game's own lens stands elsewhere than the film's. A slow turn between them was there at first but did nothing: **"reduce motion" is on for everybody unless they turn it off** (`DEF.reduce` in 000), and tests that turn it off do not see what players see | `HH.shots16.takeOver`: the game's lens starts where the film's stood and glides to its own place in 2.6 s, whatever that setting says |
| At the same moment she stopped dead until a thumb was on the stick | Nobody told her to go on | She walks on along the path for 5 s or until the thumb is there (`goes` in 055zzzzzzzq). "Hold Y" comes up 5 s later, not on the seam |
| Her hair was black in full sun, and in the film she had no shadow at all | 031 cast a stiff doll 1.75 m tall for each person of a scene, and her head stood in its chest; in the title its drawing was never made | `055zzzzzzzr`: the shadow of the body as it is drawn, for everybody in an acted scene |
| A bright green triangle by the door of home | Grass cells inside a house's wall kept the first flat picture of grass | 009 `natFaces` |
| A black hole in the grass beside Aulinai's house | The ring of earth round a stone house is hidden, and on a slope the fill under it was hidden too | `055zzzzzzzs`, for every stone house |
| A third of a second of black where the film hands her over, in one recording out of three | Near water the mirror is drawn inside the picture and ends with the same call; the "last picture" was sometimes taken there, from an empty screen | Nothing is taken while something else than the screen is drawn on, and a black one is taken again (`inside`, `dark` in 055zzzzzzzo). Test: `tests/no-black.cjs` |
| In the last shot of the film she swung round 100 degrees, her hair flying | The drawn body turns after her heading slowly (023), and a cut gave it a new heading | At a cut her body faces the way she goes (`feet`) |
| She rose stiff-haired, the hair standing off her back | Nothing pressed it down once she moved | `055zzzzzzzu`: weight and wind by hair lock; standing she gathers it and lays it over her right shoulder (from Jessie's own acted video; the video is not in the repository) |

**Found in WebKit (the engine of every iPhone browser) before it went live:** the island behind the menu was asked for while the phone's saves were still opening; it was put aside and forgotten, and the title stayed black for good. It waits for `EsmaruStore.ready` now (`tests/title-late-saves.cjs`). On touch a tap on Aulinai's door counts before and after the word for it is on the screen, as on a controller.

**For whoever writes a test:** `tests/xbox-pad.cjs` begins the Story the old short way (`__filmFirst16`), so forty tests of other things need not walk home first. Set `window.__rockFirst16 = 1` before it to have the opening as players do. In a filmed walk the stick points in the picture: at the tied door the lens looks at her face, and "down" is the door.

**"Do you own slaves?"** is asked in the boat at the end of the first night, where Mateo first appears (`tests/boat-question.cjs` passes, held and freed).

**Left for later:** the small cups at supper looked at from close by; her hand along the ruin's wall and lifting over the goat; sand falling from her hand (storyboard 4); a boulder or two by the path with her hand on it (7);
other islands walked to the end with the voices (the path itself is tested on six). **What the title shows once a game is under way** is work sheet row 90 and is being talked over with Jessie.
