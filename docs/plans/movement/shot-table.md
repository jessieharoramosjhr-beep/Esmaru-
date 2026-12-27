# Shot table: Lisuna's walks, taken from the story

24 Dec 2026. Read-only work: nothing in the repo was changed, nothing was run. Line numbers are those of commit f20f14d.

**File key** (`source/main/`; some numbers are shared by two files, these are the ones meant): 001 physics · 013 v83-1-light-and-dread · 031 narrative-v116 · 052 homes-in-a-day-v1-6 · 055zzz6 lisuna-night · 055zzzb island-night · 055zzzc lisuna-days · 055zzze lisuna-talk · 055zzzf lisuna-cinema · 055zzzg first-encounter · 055zzzzp village-day · 055zzzzz landing-crawl · 055zzzzz1 night-score · 055zzzzz3 night-eyes · 055zzzzz9 village-light · 055zzzzzc her-safe-house.

**Tags.** A quote with its file is what the document says. **[code]** = read in the code, not run. **[G]** = my inference.
**Every shot order below is [G].** *Script cue* = a "DIRECTOR Cxx" line in the Word scripts. Those describe the view as it was built in first person;
they are not the owner's decisions, except in Two Steps Out, The First Encounter and The Sisters.
★ = keep this shot when the player runs and there is time for only one or two.

---

## 1. Rules that bind every walk

`docs/CINEMATIC-PLAY.md`
- :113 "The camera stays wide for the world and goes close only when a face changes."
- :114 "**No bars on walks.** Bars mean the world is acting and you are watching. On a walk your hands are in charge."
- :115 "The attack under the fold and the walk to the treeline are **one take, with no cut**."
- :116 "**The free afternoon is the player's own.** No directed shots there."
- :117 "Fear never shows the threat before the player could know of it, and never hints at Aulinai's death."
- :118 "First person always stays available." :126 "**First person is one press away,** and the choice is remembered."
- :123-124 "Only on mission walks, for now: the legs of Lisuna's act that have somewhere to go. Not in the free stretches, the crawl from the landing (built to be seen through her own eyes), fights, aiming, swimming, climbing or the open island."
- :142-147 A shot lasts 5 s or more, usually 8 to 16. Next shot: other size, or 30 degrees away. Same side of the path unless a Behind or Ahead comes between. "No cut within a second of a sharp turn or at a bend, and none in the last metres before a meeting." "The way ahead stays in the picture, or is one step out of it. When she must follow someone, both of them are in it."

`docs/CINEMATIC-EMOTION.md`
- :177 "When a line hurts the listener, hold on the listener, not the speaker"
- :352 "walks are never pushed" (no slow zoom while she walks)
- :244 "no steering, places speak, nothing hunts her. Keep it that way, and never put a threat there." (the free afternoon)

`docs/NIGHT-EYES.md` (the owner said "Yes. All of it." on 23 Dec)
- :10 "hold back on cuts and let the music and sound design build the dread" · :24 "Her body and the way the left stick moves her never turn with a glance." · :88 "What broke it is never shown."

Briefs: Gameplay and Controller, "Through their eyes": "Keep the right stick in charge while walking, stalking and fighting." … "On return, give the player their bearings with the same doorway, face or bend in the trail." Reference Art: "no camera that lingers"; "Quiet dread, not jump scares". Development Notes: "Hold enough cool light in the shadows to see the path".

---

## 2. Walks that must stay in her eyes, stay one take, or take no shots

| Walk | Rule | Source |
|---|---|---|
| Crawl to the trees (`crawl16`) | **Eyes** | CINEMATIC-PLAY:124 "built to be seen through her own eyes" |
| The run after the ambush (`flight`) | **Eyes** | ISLAND-1495:43 **[S]** "The flight stays in first person under stick control at night. Look back at the ship, cross the ravine and see the village fire." |
| Two Steps Out (`steps16`) | **Eyes** | approved script, section 18: "Stay in Lisuna's eyes from the first cue to the last. Never change the user's FOV, turn the view for them or slow time." |
| First seconds of the Aulinai chase | **Eyes** | owner, 24 Dec, quoted in 055zzzzzc:10-11: "you start the chase, but the camera will turn the players head in the direction of the Shepards pole, and a button that says pick up" |
| Following the sisters in the wood (inside free time) | **Eyes** | owner's own script, C16: "Normal first-person view throughout"; also "never change user FOV; do not rotate without consent" |
| Ambush on Mateo; the Pale fight (played as Mateo) | **Eyes, as built** | CINEMATIC-PLAY:124 "fights, aiming"; 055zzzg:483 "The right stick owns every frame after it." |
| Get to Asha + the attack (`rescue`) | **One take** | CINEMATIC-EMOTION:187-188 "no cut from the moment Lisuna reaches the path to the moment Oren gets the rope round Oswin. The camera follows behind her shoulder and stays with her when Oswin turns." |
| The rope walk (`treeline`) | **One take** | CINEMATIC-PLAY:115 (see the disagreement below) |
| The naming at the tree (scene) | **One take** | CINEMATIC-EMOTION:189 "one slow move round Dara and Oswin, no cut. When Dara leans in, the camera stays with Lisuna" |
| Free legs `spring` `dusk` `night16` `hunt16` `later16` | **No shots** | CINEMATIC-PLAY:116, :123 |

### Where the documents disagree
1. **Treeline.** PLAY:115 makes the *walk* one take. EMOTION:189-192 makes only the *naming* one take, says "The rest of the act cuts", and its table (:301) puts the walk's camera "behind the lamp". I follow PLAY (newer, stricter): no cut on the walk.
2. **"No cuts" script cues.** The lamp, weaver, ridge and long-way scripts say "no cuts" for the walk. Shots on those walks replace the cue, so the scripts need a line when this is built.
3. **First person as the direction.** CONTROLLER:3 [S] "Current direction for gameplay is first person" and ISLAND-1495:31 [S] "Play through the character's eyes" are older than the owner's 23 Dec ask for "different shots as you walk through the world. Or, obviously the first person", on missions only. `flight` was named on its own, so it stays Eyes. The others need the old pages corrected.
4. **The night's dread.** On the same day the owner approved holding back on cuts in her first person at night. So the chase and the lamp walk get few, long shots [G].

---

## 3. What the code forces on the shots [code]

**Choosing the legs**
- `HH.islandNight.leg` gives `{id, free}` (055zzzb:823, 835). It is `null` on the chase *and* in scenes; tell them apart by the act's `mode==='chase'`, as 055zzzzz1:172-173 does. Use a whitelist: chase, `lamp`, `home`, `weaver`, `ridge`, `search`, `dara`, `escort`, `longway`, `rescue`, `treeline`, `homeward`, `escape`.
- `free` alone is not enough: `crawl16`, the ambush and `flight` are not marked free.

**Driving her inside a shot**
- She moves relative to `P.yaw` (001:165), and her drawn body faces `P.yaw` (055zzzb:376). Simplest [G]: turn `P.yaw` to the way she is pushed in the picture and send the push as `inp.mz`, with `inp.mx` 0. Sprint (`inp.mz>.72`, 055zzzb:674), the stuck help (:690), the print study (`inp.mz>.2`, 055zzzc:509) and the lamp at her hand (055zzzc:1116) then keep working.
- Asha's "You keep looking up at Oren's wall" also reads `P.yaw` (055zzze:276-279: under 45 m, within .4 rad, 1.6 s). In a shot, feed it the right stick's look, or it fires by accident or never.
- The compass strip is centred on `P.yaw` (013:808). In a shot it must turn with the camera or it contradicts the picture.
- The game already has a first / third person setting, `S.camera63` (038:799), which the kill camera and the fight camera also read (009:983, 039:404). Remember the choice for these walks under its own name, or those change with it [G].
- On fixed legs the marker is the route five cells ahead (055zzzb:731). Good test for "the way ahead stays in the picture".

**What only works in her eyes**
- Breath, glances, the narrowing and the twig all run from the first-person lens (055zzzzz3:146-152, 217-224). In a shot they stop, the twig's *sound* too. The twig exists only on the chase and the `lamp` walk (055zzzzz1:173). If shots run there, keep it sounding, without a cut toward it [G].

**Sound**
- Surf, goats and taps pan and fade from the camera (055zzzb:57, 82). A cut turns the sound round. Never cut while she is told to listen.

**Faces**
- On walks Lisuna is cast with no `talk` and no `look` (055zzzb:376-377): her mouth stays shut on her own spoken lines. Ahead on a spoken line needs `HH.lisunaTalk.face('Lisuna', …)` passed in. Lines with no name are thoughts and need no mouth.
- Walking lines sit at the bottom centre, 15% up (055zzze:51). Keep faces and feet above the lowest quarter.
- A line lasts 2.4 to 7.5 s, with about 1 to 1.5 s between lines (055zzze:174, 194). Cut in those gaps. `HH.lisunaTalk.speaker` says who is talking.

**What the pictures show** (`qa/`, and the storyboard sheets inside the Word scripts, which are captures of the built game, not drawn shots)
- **Prints.** In the only picture of that walk (Bare Prints storyboard 1, a level view) they are faint rusty marks beside the grass. I could make them out only after brightening it. They are dark ash on dark ground; only the raised outer edge is paler (055zzzc:102). Test first that they read from the chosen lens.
- **Sea horizon.** A dark, hard-edged band lies between sea and sky, about half as bright as either (`qa/landing-crawl/1-lamps.png`, 24 Dec, with the new sea). Between two hills it looks like a slab hanging in the air (Cliff Watch storyboard 2-3). Every shot with the sea behind her will show it. I did not look for the cause.
- **Night walks** run from dim blue (`qa/landing-crawl/8-way-home.png`) to almost black (`qa/night-eyes/5-twig.png`), both 24 Dec. Only sea and sky are lighter than the ground. There, Far and Held must set her against sea, sky or a lamp [G].
- **Dawn and dusk** (ridge, treeline, the spring at 18:27): people stand out clearly against the sky. The best hours for Far and Beside.
- **Aulinai at 13 m** is about a tenth of the picture's height in first person (Follow Aulinai storyboard 3). A 45 degree lens 3 m behind Lisuna keeps her that size [G].
- **An older follow view** of the long way, 22 Dec (`qa/lisuna-talk/talk-beside.png`, `talk-calling.png`, `talk-line.png`): high and far back. With Asha level, both show, dark, from behind, no faces. When she drops back she is out of the picture. By the spring a well roof and a stone wall fill the front. So Behind must be low and close, and her lines need Beside or Ahead.
- **A lit doorway** reads warm from across the village green at dusk (`talk-calling.png`).

**Tests ready to reuse:** `lisunaLensRoom` (055zzzb:29), `lisunaGrowthBetween` (:44), `lisunaTrunkBetween` (:50), `haltSide` (:225), `clearView`/`view` (055zzzc:203, 236: at least 1.6 m off every body). `trail.lane16` hides cardón, tabaiba and bracken in an 8 m lane (055zzzg:14-22). `glideFrom`/`glide` (055zzzzz:433-437) join two views with no cut and measure the gap.

**Sizes [G].** Her eyes are at 1.27 m (055zzzb:289), so she stands about 1.4 m tall. To keep her 8% of the frame height, with the lens angle taken vertically as `camFovY` does: within about 24 m at 40 degrees, 32 m at 30. On a phone held upright, two people 9 m apart fit side on only from about 27 m, where she is 7%: use Behind there.

---

## 4. The legs

Metres for a 5 s shot: 7 at a gentle walk (1.4 m/s), 21 at the 4.2 m/s measured in the chase, 32 at a full sprint (6.4, 001:170). A push over .72 runs (055zzzb:674), except on legs with a `pace` under 1 (:698: `homeward`, `flight`, `crawl16`); under it she does 3.2 m/s at most, or 1.9 on `weaver` and `ridge` (:694-696). **Treat each progress mark as "not before", never as a timetable:** cut only when 5 s have passed and the next shot passes its tests, otherwise stay. `trace().length` (tests only, 055zzzb:817) gives each leg's real length; measure it first.

| Leg | Code | Hour | Length | With her | Shots |
|---|---|---|---|---|---|
| chase (no id) | 055zzzb:538, 663 | 19:30 | table to shore; not measured, about 150 m [G] | Aulinai, about 9 m ahead | 3-4 |
| `crawl16` | 055zzzzz:535 | 19:48 | 12-22 m of path (LANDING-CRAWL:52) | alone | Eyes |
| `lamp` | 055zzz6:308 | 20:24 | first 53% of the way home, from the trees; about 60 m [G] | alone | 2-4 |
| `home` | 055zzz6:309 | 20:24 | the rest; about 70 m [G] | alone | 2-4 |
| `weaver` | 055zzz6:310 | 05:04 | 24 cells at most (055zzzb:586) | alone; Asha waits at the end | 1-2 |
| `ridge` | 055zzz6:311 | 05:29 | the rest of a 295-440 cell track (ISLAND-1495:47) | alone; Ivo at the end | a loop, 10 or more at a walk |
| `search` | 055zzzc:497 | 07:00 | lookout to fold; not measured | alone | 4+ |
| `dara` | 055zzzc:657 | 08:00 | fold to her door; the fold is 16-40 m from the village start (055zzzc:297); short | alone | 1-3 |
| `escort` + `longway` | 055zzzc:865 | 18:27, 18:54 | not measured; walked at Asha's 1.5 m/s (2.15 if Lisuna has the jar) | Asha | by line |
| `rescue` | 055zzzc:982 | 19:08 | not measured | alone | one take |
| `treeline` | 055zzzc:1104 | 05:42 | about 11-60 m (055zzzc:314-316) | Oswin, Oren, Dara behind | one take |
| `flight` | 055zzzg:870 | 21:56 | 91 and 183 cells measured | alone | Eyes |
| `homeward` | 055zzzg:870 | 08:42 | under 34 m as the crow flies (:262); 2.9 m/s at most | alone | 2-3 |
| `escape` | 055zzzg:870 | 08:42 | refuge 20-63 m from the house (:260) | past Ralena and Ivo | 2 |

Hours are worked out from `tod` with `phaseOf` (001:661).

---

## 5. The walks

### 5.1 Follow Aulinai: the chase
**Wants, feels.** Her friend has been missing for months and has just waved from the dark. Hope with dread under it. "You run as hard as you can after someone you love, and when you finally reach her you have to be the quietest you have ever been." (script)
**Walks.** From the birthday table, through the woods, down the ravine to above the water. Aulinai keeps about 9 m ahead, stops past 13 m and looks back, goes on inside 10 m (055zzzb:759). She is never caught (closest 7.19 m in one test run, LISUNA-HANDOFF:221).
**Must see.** Aulinai's pale shape between the trunks; the next turn. "Run after her. Keep her in sight." She is lost after 3 s hidden or past 26 m (:750), measured from Lisuna's body, not the camera (:737): a shot that hides Aulinai costs the player the chase unfairly.
**Lines.** None on the way, only running breath. The faces come at the ravine: "You remember." / "Aulinai, wait. I'm not afraid of you."
**Shots**

| From | Shot | Why |
|---|---|---|
| 0 | **Eyes ★** | The wave hands back in her eyes ("Release on the same transform", 055zzzb:667); script cue C01 "one take from her seat at the table to the trees". The head turn to the pole belongs here. |
| .1 | **Behind ★** | Low, at her shoulder, Aulinai small and pale ahead. EMOTION:292 "behind her shoulder, low". |
| .4 | Through | About 10 m off the path, leaves close; Aulinai crosses, then Lisuna. Only if both fit, else stay Behind. |
| .6 | **Behind ★** | To the end. The surf grows, the trees open. No cut in the last 10 m. |

No Ahead: it hides Aulinai. When Aulinai stops and looks back, do not cut; that look is the story ("She kept looking back to see if I was following."). If the lens loses her for 1.5 s, return to Behind, then Eyes.
**If she is lost:** goal "Find the coast", "Listen for the surf." Eyes or one Behind, no cuts, because she steers by ear.
**Fault next door:** the meeting shot at the end "frames Lisuna's leg at the left edge and Aulinai small" (LISUNA-HANDOFF:224).

### 5.2 A Light to Come Home To: the lamp walk
**Wants, feels.** Just out of the crawl, shaking, alone; the men are still down on the shore. She wants the small light above. At the lamp comfort turns: "From the sea you can follow our lamps all the way home."
**Walks.** Up the ravine from the trees. **Must see.** The path, and the flame, which is drawn only from 30 m (055zzzb:391). Nobody follows her: never hint that somebody does.
**Lines.** None. **Script cue** C01 "Dark, with a single small light above"; C02 "small in the frame, with the sea behind her".
**Shots:** 0 **Behind ★** (carry on from the last view of the crawl) · .35 Ahead (her face, the dark sea she will not look at) · .6 Far, from the lamp's side, only if the sea or sky is behind her · .8 **Behind ★** (the flame small ahead), no cut to the lamp.

### 5.3 Home
**Wants, feels.** To be inside. She carries the warning, or the secret, and the lamp she kept lit or pinched out. "It should feel safe for a second" (script).
**Walks.** Alone, lamp to the Reed House. **Must see.** The path between the houses, her own door. Nobody is drawn at the door until the scene [code]. The homes' fires are lit before the night starts (052:563) and shine out by the door (055zzzzz9:36), and the script's storyboard 3-5 shows the doorway warm, with light on the ground outside.
**Lines.** None. **Script cue** C03 "one warm doorway in the blue".
**Shots:** 0 Behind · .35 Held (she passes the first house) · .6 **Far ★** (small, the one warm door) · .85 **Behind ★** to the door. If she keeps the secret ("Get inside without waking the others."), make the Held a Through past a wall edge.

### 5.4 A Broken Thread: to Asha
**Wants, feels.** An answer about the ochre cord, or to be gone "before Mother wakes". "A quiet minute with a friend who can tell you are lying." (script)
**Walks.** Alone, 24 cells at most: 13 to 17 s at a walk, about 6 s at a run. Asha stands at the end and is drawn from the first step (055zzzb:394).
**Must see.** Asha between the trees; the houses she slips past. **Lines.** None on the way.
**Shots:** 0 Held (she comes out of the house, blue light; Through if she is sneaking) · .45 **Behind ★**, straight into the script's halt: "Over Lisuna's shoulder, among the trees." At a run: Behind only.

### 5.5 The Cliff Watch: the ridge
**Wants, feels.** Ivo may know who passed in the night. Asha's warning is in her ears: "A man on the water can count every head on that ridge."
**Walks.** Alone, the long coastal track: about 3 to 4 minutes at a walk, a little over one at a run. **Must see.** Path, sea between trunks, then Ivo (drawn from 28 m), the skyline, and her own height against it. In the last 14 m she must crouch and go slowly or she is seen (055zzzb:725-733).
**Lines.** None. **Script cue** C02 "The horizon drops out of sight when she crouches, and so does she."
**Shots:** a loop, one every 10 to 16 s, new places each time: Behind → Beside (sea beyond her) → Through → **Far ★** (from inland, alone between hill and sea) → Ahead → Behind.
From 28 m out: **Behind ★**, Ivo ahead. From 14 m: the same shot, sinking as she crouches so the horizon goes behind the edge. No cut from 28 m on.
The canoe is not drawn during her act (052:844), so a Far cannot give it away. Close, side on, if she stops for more than 4 s before the last 28 m.

### 5.6 Follow the Bare Prints
**Wants, feels.** To find Aulinai. "You follow hope up a hill and find somebody else's grief at the top." (script)
**Walks.** Alone, lookout to the fold. **Must see.** The prints: drawn only from 2 cells behind to 9 ahead, within 9 m of her (055zzzc:501-503). The slope. Then the wall.
**Do not spoil the wall.** From 26 m Oswin and Oren are already drawn inside it (055zzzc:499), and the wall is only about 1 m high: no Far and no high lens once she is within 30 m of the fold.
**Lines (thoughts, 055zzze:82-85)** at 0 "Outside edge of the foot. That's her. That's how she always walked." · .3 "The heel goes in too deep. She never weighed that much. Not even before." · .55 "Uphill. Away from the sea. She would never walk away from the sea." · .8 "Goats. I can smell the fold before I can see it."
**Shots**

| From | Shot | Why |
|---|---|---|
| 0 | **Behind ★** | Raised and tilted down so the prints run ahead of her feet. |
| .3 | Held | Knee height, looking down at one deep print (they are flat: from ankle height they vanish [G]); her feet stop over it. Doubt. |
| .52 | **Far ★** | From uphill, the sea below and behind her: the picture of the .55 line. 8 s at most: no prints are readable. |
| .75 | **Behind ★** | Low, the wall top against the sky, to the end. |

If she stands still at a print, do not cut: after about 1.7 s the heel scene opens by itself (055zzzc:509-512).

### 5.7 The Ferry Knot: down to Dara (only if she tells)
**Wants, feels.** To tell it truly, to the one it will hurt most. She rehearses: seen, heard, worked out.
**Walks.** Alone, fold to the Potter's House, early sun, "the goats behind her, getting fainter". **Must see.** The door. The hint says "She will be at the door", but Dara is not drawn until the scene [code]: keep the empty door out of the picture, or cast her within 28 m.
**Lines (thoughts, 055zzze:87-90)** 0 "Only what I saw. Dara won't take anything else." · .2 "Seen, -tha. Heard, -sen. Worked out, -ka. Mother made me say them before I could say my own name." · .45 "I saw the bowl. I saw the cloth on Oren's arm, wet through. I saw Oswin eat." · .7 "He never asked for her. Nobody heard him ask for anything. It would be kinder to say he did."
**The face:** the .7 line. It is the lie she is about to choose or refuse.
**Shots:** 0 Behind (the village below) · .35 **Ahead ★**, held through the .7 line · .88 stay, or Beside. At a run: Ahead only.

### 5.8 Get to Asha: the run under the fold
**Wants, feels.** She left her friend behind, and the goats are screaming. Panic and guilt.
**Walks.** Alone, flat out, last light, to the path under the fold. **Must see.** The path and her footing, the wall ahead. Asha and Oswin are not drawn until the scene (`cast:walls`, 055zzzc:982).
**Lines (thoughts, 055zzze:112-114)** 0 "Too far. I let her get too far." · .35 "The goats. Why are the goats screaming." · .7 "Don't fall. If you fall she's alone with him."
**Shots: one take.** 0 to 1 **Behind ★**, low at her shoulder, a soft lag, no other shot, through the join and into the attack.
**The join is the work.** `attack()` moves her 1.18 m to one side and sets a new camera (055zzzc:984-995): today that is a cut. Glide from the last walking view into the scene's view, as the crawl does, and test the gap as `night-eyes.cjs` does (under .12).

### 5.9 The Long Way: walking Asha home (only if she keeps the secret)
**Wants, feels.** To keep Asha off the path under the wall without saying why. "company, then guilt" (EMOTION:298). Asha is 32, a singer, and does not know who is behind the wall.
**Walks.** Asha beside her, .78 m to the clear side, when Lisuna keeps her pace; 1.4 m behind when not (055zzzc:879-885). Past 6 m "falling behind"; past 9 m for 4 s Asha leaves (:886, 905-907).
**Must see.** Asha and the gap; the jar; the fold wall on the hill; the prompt. Behind cannot show a companion who has dropped back; earlier "she was mostly out of shot" (LISUNA-MISSION-PASS:18-19).
**The two legs are one walk** (055zzze:148): carry the shot across the join. Lines come by order and closeness, not progress, so **cut by who is speaking, only between lines, never while a question is open (5.2 s)**.

| Beat (055zzze:74-110) | Shot | Hold on |
|---|---|---|
| If Lisuna took the jar: "You always did that for her. Carried the heavy end and let her win." | **Beside ★** | both, walking |
| "Why are we going the long way?" (or, without the jar and as the first line of the walk, "Why are we going round by the stones?") → "The path under the fold is washed out. The rain took the edge." / "Is it. I didn't hear any rain." | **Ahead ★**, two-shot | Lisuna: she is lying to a friend |
| "Dara still ties a ferry knot on the landing post every evening. In case." / thought "He's up there. Behind the wall. Oren has a peg through his rope." | Behind, three-quarter, wall on the hill beyond them | the wall |
| "She won't let anyone say he's dead…" / thought "Tell her. Tell her, and Dara will know before we reach the door." | Ahead | Lisuna |
| "You and Aulinai. I used to hear you both before I saw you. Two sets of feet and one laugh." | Beside, other side allowed after Ahead | both |
| "I keep thinking I hear her on the terraces." / "Do you think she's still… herself? Wherever she is." / "If you ever see her, don't sing to her. Not the last line. Promise me." | **Ahead ★** | Lisuna. If silent, "You don't have to talk about her. I just miss the noise." holds Asha |
| "My mother used to say: if the woods sing back, stop." | Far: two small figures under the trees | the woods |
| .78 of the second leg: "Nearly there. Don't look back at the wall." | Behind, to the door | no cut after .88 |

If Asha drops past 6 m: Ahead or Held from in front, so the player sees the gap. At the door (a scene): on "I filled this jar from that side this morning" the hold on Lisuna is already built (055zzzf:16).

### 5.10 Follow the Castilian (day three)
**Wants, feels.** To see what these men are, then to stop one. "They're taking our water." (script)
**Shadowing the water party** is inside free time: **no shots**. Script cue C05: "LIVE POV, crouching, about nine metres behind two men on the spring path." Must see: both men, which way they face, cover.
**The ambush**: 8 m behind Mateo, crouched. **Eyes, as built**; the aim reads `P.yaw`. Must see: his back, his lamp, the brush between them.
**The flight**: **Eyes [S].** Must see: the gap in the trees, the water, the ship behind (right stick), the fires. Six thoughts, from "Run! Don't look back." to "Mother cannot see me like this."

### 5.11 The Treeline: the rope walk (only if she tells)
**Wants, feels.** To walk a dead man to the trees kindly. "A funeral for somebody who is walking to it." "It isn't a horror scene. Nobody is afraid of him this morning." (script)
**Walks.** Lisuna in front with the lamp; in her footsteps Oswin 1.5 m, Oren on the rope 2.7 m, Dara 4.1 m (055zzzc:1120). Before first light. **Must see.** The path in lamplight, and the rope: over 2.1 m/s it tightens, and he sits down (:1121-1124).
**Lines (055zzze:116-123)** Oren "Here. Watch the light, Osi. That's it." · "You used to tell me I walked like a goat on a wall. Look at you now." · Oswin hums the ferry call · Dara "He carried me across the landing on his shoulders. I was older than you are." · Oren "I kept it dry, Osi. Every night. I kept it dry." · .75 Dara "Lisuna. Whatever I say at the trees, you didn't hear it." · hurrying: "Slower, Lisuna. He can't keep your pace any more."
**The face:** Oren on "I kept it dry" (EMOTION:176).
**Shots: one take, one side of the path, no cut, never through the group:**
0 **Behind ★** the whole line, about 6.5 m back: three backs, a rope, one small lamp (a normal 2 to 3 m Behind stands between Oswin and Oren) → .25 sliding level with Oren and Oswin (Beside) → .5 ahead and to the side: Lisuna and the lamp near, Oswin's eyes on the light, Oren and Dara behind (Ahead) → .85 settling Beside as the tree comes.
Tie the move to progress, not time. If the leg is under 20 m, Behind then Beside only. When the rope tightens, let the picture show Oren's heels.

### 5.12 The Third Morning
**No walk exists in the code**: a still scene on the step, then the fire (055zzzc:1179-1216). No walking shots.
Proposed, not built: Oren walked home at 06:20, "his goats come out of the fold on their own and follow the two of them down. Nobody speaks." (EMOTION:240), camera "wide, still" (:303). If built: Held and Far only.

### 5.13 Two Steps Out
**Eyes only**, owner-approved, first cue to last. Wants: across the bared rock before the sea returns; Tavi goes first, Hesa in her steps. Must see: the ledge, the pools, the lantern ("in view from the first step on the rock"), the far lip. Script: "no cut to the foot"; "Do not turn the player round."; "The game never moves in close, never frames it and never scores it."

### 5.14 The Hungry Men (**not built**; the script waits for the owner's read)
**Wants, feels.** To know what the men eat, then to do something that cannot be undone.
**The path:** script C01 "Over her shoulder, low, the two men small ahead of her on the path." = Behind. It opens inside free time, where no directed shots are allowed (CINEMATIC-PLAY:116): ask the owner first.
**The cave:** behind Oren, who leads ("she is following, not leading"): both in frame, Behind. C03 "Low and wide at the entrance, the dark taking the bottom third of the frame. Hold on it a beat too long." = Held. C04 the shaft of light: "Wide, still, and held" (Reference Art) = Far.
**Lines with a face:** Oren "Stay at my back. Watch the ground. Don't talk."; "Don't tell anyone. Don't tell your mother."; Lisuna "I carried it down. I didn't look at it."
"Hold the shot on him, not on her." / "do not cut to Lisuna's face until after the line" (script). The fight: Eyes, by the rule on fights.

### 5.15 Free afternoon and the other free legs
**No directed shots.** Walks between Mother's quern, the fold wall, the spring, Dara's door, Asha's door; thoughts only. Must see: the village at its own day. The first strand stays silent and is "an optional return, never a waypoint" (LISUNA-OPEN-HANDOFF).

### 5.16 Two walks the task did not name
**`homeward`** (morning after, limping, knife in hand). Feels: she cannot be seen, and must be. Thoughts (055zzzg:45-47): 0 "What am I going to tell her? She'll ask where I was. She'll see my face." · .33 "I should have gone home. I should have listened." · .67 "But someone had to do something."
Shots: 0 **Ahead ★** (the line is about her face) · .35 Far (alone in the daylight) · .7 **Beside ★** to the door: she wipes her face in the last 5 m (055zzzg:873).
**`escape`** (past Ralena, crouched). Must see: Ralena and Ivo, their facing, the 7 m where standing up is seen (055zzzg:896). Shots: 0 **Behind ★**, low, no cut until she is past · then Far, alone: "I just need to be somewhere quiet."

---

## 6. Found on the way: the pole at the start of the chase [code, not run]
The owner's head turn to the shepherd's pole (055zzzzzc) looks unable to work in the real chase:
1. It waits on `tick:filter`, and the main tick does not run during her act: `if(lisunaOpening.poll){last=ts;lisunaOpening.poll();return;}` stands before the only `tick(dt)` call (001:1052-1053; 055zzzzp:19 says the same).
2. It turns her **away** from the pole: `Math.atan2(R.x - P.x, R.z - P.z)`, while "the yaw that faces a person" is `Math.atan2(-dx, -dz)` (031:1238). Its test starts at yaw pi, already facing the pole, and accepts 0.
`docs/SHEPHERDS-POLE.md` says the test "tests the mechanic, not the scene".

## 7. Not found, or could not check
- Real lengths of the chase, `lamp`, `home`, `search`, `dara`, `escort`, `longway`, `rescue`, `homeward`, `escape`: no record; needs the game running. My metres come from the landing's siting rule (161 m preferred, ISLAND-1495:47).
- How any of these shots look; how dark each walk is, beyond the pictures named above. By file name, no pictures of the walks `dara` and `rescue`, or of the rope walk between fold and tree.
- No document gives a shot-by-shot plan for any walk; the Word scripts have a view cue for each.
- `docs/briefs/Esmaru-v1.10-Playtest-Screenshots.pdf` (50 MB) was not opened. The hour differs: the lamp script says "before dawn", the game plays it at 20:24.

## 8. Questions for the owner
1. Shots by default with first person on the button, or the reverse? (CINEMATIC-PLAY:168, still open)
2. Ahead and Close show Lisuna's face for the first time while walking. From the memory notes, 24 Dec: "yes, I do want her to look realistic, but you don't even really see her face. In the first 3 stories." Is that something to change with these shots, or to keep?
3. The rope walk: one take all the way, or only the naming?
