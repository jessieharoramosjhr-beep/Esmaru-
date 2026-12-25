# The heirs' creator, designed from the player's side

Plan only, 25 Dec 2026. Nothing was built, no browser was run, nothing in the repo was changed.
Rests on `JESSIE.md` (her newest words, which win), `now.md`, `heirs.md`, `models.md`, `sims.md` in this folder.
Marks: **[T]** measured for this plan with numpy on the real heads (scripts in `/tmp/claude-0/s/205418869059/scratchpad/plan-player-tmp/`: `near2.py`, `near3.py`, `near4.py`).
**[M]** measured in one of the maps. **[S]** seen in the code. **[G]** my proposal or a starting number: tune it by eye. **[Q]** Jessie decides.

---

## 0. The idea in ten lines

1. The heir is eighteen and washes at the basin by the door. The water goes still. There is a face in it, and it looks up at you.
2. That face is **a mix nobody else has**: two features from the mother, two from the father, the rest from several of our people, on a head averaged from four. It is never one person of ours.
3. The first screen has three choices: **This is me. Stir the water. Change something.** Somebody who wants to play is out in five seconds with a good face.
4. **Stir the water** is "surprise me". A hand breaks the surface, the ripples close, another face. The ripple also hides the moment the phone needs to make it.
5. **Change something** opens the face part by part. Each part has a row of **photos**: that feature, close up, from our own models. No names, never a whole face. Move onto a photo and the heir's own face changes at once.
6. Then you **pull** it: a ring sits beside the part on a thin thread. Drag the ring and the flesh follows. Pull, move, size, turn. From the front a nose goes wide and long; turn the head and the same pull goes forward and back.
7. On a pad there is **no cursor**: the D-pad walks from part to part, the left stick pulls. One finger, one thumb or a keyboard can do everything too.
8. One skin over it all, every saved hairstyle, four real lights, a face that breathes, blinks and speaks when asked.
9. Undo says what it undid. A strip keeps every face you left. Holding one button shows the face before. A closed tab loses nothing.
10. When it is done the people at the door answer **the face you made**: "That is my mouth. Be careful with it."

---

## 1. Who gets it, and when

| Road (`heirs.md` section 1) | Opens | First line on the water [G, Jessie to approve all lines] |
|---|---|---|
| Child heir, First Light, or a Pale founder (A, G, J) | on "Go on" of "N years later" (`hr3YearsOk`) | "Eighteen years. The water in the basin holds still long enough to show who they made." |
| Child heir, Dark Path (B, F) | on "Go on" of "What the years made" (`hr3madeOk`); if that panel does not come within 8 s of `darkPath:heir`, by itself | the same |
| Two hearths, any of these | same places | "Two hearths made this face. In the street they will look for one of them." |
| Kin after the ending (D) | after `completeHandover112`, kin branch | "Eighteen years ..." with their own age |
| "Play as" in the Family menu (I) | after `switchTo` if they are 18 or more; otherwise on that birthday | the same |
| New settler (C, E) | where `openCAS` opens now | "Weeks of salt and lamplight. Here is water that stands still." |
| New person of the boats | same | "Nobody on this shore has seen your mother's face. They will see this one." |
| New Keilan | same | "You have seen this face in the spring since you were small." |
| New Afro-Keilan | same | "Vaana Nasi knows this face. The town does not." |
| A Life on the Island (H), a new free world, Creative | same; Creative has no line | by people, as above |
| Mirror at home | stays `limited`: hair, beard, colour | none |

Rules
- **A child's face is not remade.** A child taken over from the Family menu gets the creator on the 18th birthday (041:1143). The one exception is road D, where the ending can hand the story to somebody of 16 or 17: they get Face, Skin and Hair, and no Body page.
- **Second line, always true to the mix:** "The mouth is your mother's. The brow is his." It names only parts still carried. If the mother was held in the house (`forced116`): "The mouth is your mother's. The brow is not." No romance wording anywhere.
- It asks nothing about blood, law or faith. Daughter or son comes from the opening question and is not asked again.
- It opens **after** the years panel and **before** the succession film, which waits while `inMenu` is true [S 043:255-262], so the film shows the face you made.
- **A day's grace [G]:** until the heir has slept once, the basin at home offers "Look again". After that people know the face; the mirror keeps hair and beard. [Q: may the whole face be changed later?]

---

## 2. The first ten seconds

| Time | What you see | What you hear | Under it |
|---|---|---|---|
| before | the "Play as ..." or years panel, being read | | its opening starts the download (section 12); nearly always finished before "Go on" |
| 0.0 | the panel goes, dark water, the edge of a clay basin | a hand leaves the water, drops | `CAS.on=true`, world not drawn |
| 0.4 | first line, low in the frame, Georgia type like the act cards | the drops slow | the mix is built behind the dark |
| 1.2 | the surface settles, a face in it, dim, looking down | | first bake done; if not, the water stays dark, 6 s at most |
| 2.0 | cut to the face: it lifts its eyes to you, one blink, a breath | morning: hens, wind, the sea far off | gaze and head pitch over 700 ms |
| 2.8 | second line | | |
| 4.0 | three choices along the bottom | | |

Any button, tap or key jumps to the choices. With Reduce motion on: a plain fade, no ripple, no push in.

**The three choices**
- **This is me** goes to the last page (section 9), not straight out, so nobody leaves by accident.
- **Stir the water** draws a new mix. The two parents keep their part in it, but which features they gave is drawn again.
- **Change something** brings the parts and the tray in from the edge.

If files do not come (6 s, or offline): the heir keeps the look they inherited, the story goes on, and "Look again" waits at the basin. The creator must never block the handover.

---

## 3. The screen

The picture fills the whole screen. There is no 44% panel any more. The projection is shifted sideways (off-centre lens), so the face sits in the middle of the free space and never behind the tray.

**Phone on its side (844 x 390):** face in the left 544 px, head and hair 300 px high. Tray 300 px on the right. Light bar 40 px at the top left. Whole-face bar 48 px along the bottom.
**Phone upright (390 x 844):** face in the top 500 px. Tray below: part strip 44, photos 112, word line 26, thumb pad 90, bar 52, then the safe area.
**Tablet, desktop, television:** tray 420 to 480 px on the right, photos three across. Text at least 26 px at 1080p.

```
+------------------------------------------------+-------------------+
| Door  Noon  Hearth  Moon   |  Smile Speak Blink |  NOSE             |
|                                                |  your own         |
|                 .-""""-.                       |  [Photos][Numbers]|
|               /          \                     |  +----+----+----+ |
|              |   o    o   |                    |  | as |dice| 1  | |
|              |     /      |-------( ring )     |  +----+----+----+ |
|               \   ----   /   Pull Move Size    |  | 2  | 3  | 4  | |
|                 '-.__.-'                       |  +----+----+----+ |
|                    ||                          |  long, a small    |
| [Stir the water] [Undo] [Before] [Faces]  [This is me]  bump       |
+------------------------------------------------+-------------------+
```

- The tray can be put away (Tab, X on the tray, swipe): then only the face and the ring are left.
- Type: Georgia or Palatino for the story's lines, the system face for labels. Dark, warm, translucent; gold only for "chosen". Contrast 4.5 to 1.
- The chosen part is marked by **the ring, its thread and its name**. No colour is laid over the skin: it would spoil the judging of skin, and it keeps away from one of the patent's later claims (`sims.md` section 1).
- Hints name only the device in your hands (`bn()` for the pad's own button names).

---

## 4. Picking a feature by its photo

**Ten rows:** brows, eyes, nose, mouth, jaw, chin, cheeks, ears, forehead, head shape. Hair has its own page, eye colour sits under the eyes. JESSIE asks for at least eyes, nose, mouth, jaw.

**The photos** are real close-ups of our models in the game's own shader, all in the same doorway light, with their own skin, lashes and brows, hair tied off.
| Row | Cut out [G] | Views |
|---|---|---|
| Brow | 60 x 45 mm, one brow, cut at the lid | front, side |
| Eye | 46 x 34 mm, one eye, cut under the brow | front, side |
| Nose | 60 x 60 mm, from between the brows to the lip | three-quarter, side |
| Mouth | 68 x 50 mm | front, side |
| Jaw | 100 x 80 mm, from under the ear to under the lip | three-quarter, side |
| Chin | 60 x 50 mm | front, side |
| Cheek | 75 x 75 mm, from under the eye to the corner of the mouth | three-quarter, front |
| Ear | 60 x 80 mm | side, back three-quarter |
| Forehead | 110 x 70 mm, brow to hairline | front, side |
| Head shape | eight outlines on the averaged head, seen from behind the ear: round, long, square, heart, broad, high, narrow, deep. Nobody's | one |

- **No tile shows a person:** never an eye and a mouth together, never more than 30% of the face's points. The tool that takes them checks both and refuses the picture otherwise.
- **No names.** Each has a line that says what you see: "Short, broad, turns up a little." "Narrow, a bump high up, healed crooked." The same line is the screen reader's text. Written once by hand per tile, about 130 lines.
- **The photos turn with the head.** Past 40 degrees the row changes to the side view, so a bump can be seen as a bump.
- The first tiles are always: **as you came**, **the dice** (this part only), then **your mother's** and **your father's** for a child heir. Those two are rendered live, because the parent may be an old-style person (section 10).
- A feature from somebody over 45 carries the caption **"The bone, not the years."** The heir takes the shape; folds, spots and scars stay with the one who earned them.

**How it feels**
1. Rest on a tile (pad: 90 ms after the D-pad stops; mouse: 120 ms; touch: the tile snapped to the middle, or a tap). The flesh of the heir **moves** from the old nose to the new one in 260 ms. It never pops.
2. The skin follows in five small steps, only inside that part's rectangle of the picture.
3. A keeps it and the row stays open; LB and RB go to the next part. B puts the old one back. Going along the row without keeping leaves one undo step, not twenty.
4. **Your shaping stays.** If you had made the nose wider, the new nose is wider too, and "start this part again" sits beside it. (The Sims 4 throws the shaping away; players hate it, `sims.md` section 2.)
5. "How much" is the first line under Numbers: 0 to 100% of that feature. Default 100.

---

## 5. Never one of our people whole

Jessie: "never gives anyone a full character model but instead a random mix of features". Counted by **person**, not by file: Ralena at 50 and at 32 are one, Aulinai before and after are one. Distance = root mean square between two faces over the face points after the best fit. Two different people of ours: 3.2 mm apart on average [M].

**What the numbers say [T]** (ten people, seven regions, head averaged from four others)
| | nearest it came to that person | middle |
|---|---|---|
| 1 part of one person | 1.99 mm | 2.76 |
| 2 parts | 1.79 | 2.66 |
| 3 parts | 1.29 | 2.41 |
| 4 parts | 0.99 | 2.11 |
| all 7 | 0.35 | 0.74 |
So trouble begins at the fourth part. Reshaping only the head does not cure it: all seven with the head pushed by .3 still came to 0.59.

**The rule**
- **Any face the game makes** (first face, stir, dice, other heirs): at most **two** parts from one person, eyes and brows never from the same person, the averaged head leaves out anybody who gives two, and it is drawn again if the nearest real person is under **1.6 mm**. Tested: 300 seeds, nearest 1.61, middle 2.19, 4 redraws in all [T].
- **The player may pick any tile.** Up to three parts of one person count in full. From the fourth on, a part comes in at half, mixed with what was there. If the whole is still under **1.5 mm**, the head moves off along the heir's own four shapes (drawn once from their seed), a tenth at a time, then the late parts ease to .3.
  Tested on 100 worst cases (all seven parts from one person): 97 end at 1.5 mm or more, the head moves 1.2 mm on average and 4.8 at most, three end between 1.23 and 1.5 [T]. For those three the last-picked parts go on down to .15 (not tested).
- **It is said once, plainly:** "Nobody wears another's whole face. Some of this stays yours."
- The player's own shaping is never undone by the rule; only the head and the late parts move, over 300 ms.
- **No start from a person, no preset with a name, no "your mother's face".** A parent counts like anybody else: two parts at the start, three in full at most.
- The same check runs on Done and in the test, by number.

---

## 6. Shaping: the ring

**One ring, three verbs.** They are Jessie's own words turned into controls.
| Verb | Does | Touch, mouse | Pad | Keys |
|---|---|---|---|---|
| **Pull** | stretches the part | drag the ring | left stick | W A S D |
| **Move** | puts the whole part elsewhere | chip Move, then drag | LT held + left stick | Shift + W A S D |
| **Size and turn** | up and down: larger, smaller. Sideways: turns it | chip Size, then drag | RT held + left stick | Alt + W A S D |

- **The ring stands beside the face, not under the finger:** 72 px outside the outline at the height of the part, with a hair-thin thread to it. Your finger never hides what you are changing.
- **One to one.** The spot at the end of the thread moves exactly as far on screen as the ring does, at any distance and from any side. Then the ring slides back to rest (160 ms), so you can pull again.
- **The side you look from decides.** Front: a nose goes wide and long. Side: forward and back. Said once, the first time the head is turned past 40 degrees: "From the side, the same pull goes forward and back."
- **Four small arrows** round the ring say what each direction does right now: "wider", "longer". They are buttons too: a tap is one step, holding goes on.
- **The end is soft.** Value = L * tanh(u / L). The flesh lags, the thread goes taut and thinner, the pad gives one short low rumble (.12, 40 ms), a phone 8 ms. It never stops dead.
- **Both sides** move together; what is moved is the change, so the face keeps its small natural unevenness. **One side** is a switch.
- **A pull on a pad** is a speed: dead zone from the pad's own setting, then ((r - dz) / (1 - dz)) squared; the full range takes 1.6 s at the edge. A light push is the fine control, so no button is spent on "slow".
- **Small parts** (a button, never the zoom) swaps the 12 broad parts for the fine ones.
- **After you let go** of an eye or mouth, the face does one blink or presses its lips, 700 ms later, so you see the shape in motion.
- **Words with numbers:** "Nose, wider: 12". Somebody can write a face down and make it again.
- **Numbers** is the tray's second tab: every axis of the part as a row with minus, value, plus. Everything the ring does can be done there by single steps.

### The parts and their shapes
Shape names are those in `MH.T`, already in the game. "x" is sideways, "y" is up and down. Limits are starting numbers [G]; set them from the range of our own people plus a quarter, then by eye.
| Part | Pull x, front | Pull y | Pull x, side | Move | Turn | Size |
|---|---|---|---|---|---|---|
| Head | head-scale-horiz .45 | head-scale-vert .30 | head-back-scale-depth .45 | none | triangular / invertedtriangular .6 | the three scales together .25 |
| Forehead | forehead-temple .8 | forehead-scale-vert .35 | forehead-trans .55 | none | none | none |
| Brows | spacing * | eyebrows-trans up, down .8 | eyebrows-trans forward, back .5 | same | eyebrows-angle .7 | thickness of hairs and paint .6 to 1.4 |
| Eyes | width * | eye-height1 to 3 together .8 | eye-push1 .7 | eye-trans .8 | corner1 against corner2 .8 | eye-scale .35 (the ball keeps its size) |
| Cheekbones | cheek-bones .8 | cheek-trans .7 | cheek-bones, depth part * | cheek-trans | none | none |
| Cheeks | cheek-volume .8 | cheek-inner .6 | cheek-volume | none | none | cheek-volume |
| Nose | nose-scale-horiz 1 | nose-scale-vert .7 | nose-scale-depth .7 | nose-trans .8 | front: nose-trans-in, out .4 (crooked). Side: nose-point .5 | the three scales .5 |
| Mouth | mouth-scale-horiz 1 | both lip volumes .9 | mouth-scale-depth .6 | mouth-trans .6 | mouth-angles .8 | the three scales .6 |
| Jaw | chin-bones .7 | chin-jaw-drop .8 | chin-prognathism .6 | none | head-square / head-oval .6 | chin-bones |
| Chin | chin-width .7 | chin-height .35 | chin-prominent .7 | none | chin-triangle .8 | width and height |
| Ears | ear-wing .8 | ear-scale-vert .6 | ear-scale-depth .6 | ear-trans .3 | ear-rot .8 | ear-scale .6 |
| Neck | belongs to the body (section 8) | | | | | |
Small parts: upper lid (eye-height2, eyefold), lower lid (eye-bag, eye-height), inner corner (corner1, epicanthus), outer corner (corner2), nose root (nose-width1, nose-greek), bridge (nose-hump, nose-curve, nose-width2), tip (nose-point, point-width, volume), nostrils (nostrils-width, angle, flaring), base (nose-base, septumangle), upper lip, lower lip (height, volume, middle), cupid's bow, groove above the lip, mouth corner (dimples), lobe, ear rim (ear-flap), chin cleft, jaw corner. No pointed ears.
\* not in the set: about six shapes of our own, made offline on the 5,000 points by the same tool.

**The mathematics is one for every device.** Wanted screen move d (2 numbers), J = how far the part's anchor moves on screen for one unit of each of its shapes in that verb, s = each shape's normal spread:
`du = s*Jt * inverse(J*s*Jt + e*I) * d` (a 2 x 2 to invert, `sims.md` 9.3). The ring gives d in pixels, the stick gives it as a speed. So front and side need no table in code, and a pad and a finger cannot disagree.

**Why it can run at the speed of the finger [G, to be measured on a phone]:** when a part is chosen, its 3 to 8 shapes are turned once into moves on the fine head (.22 ms each here [M]). A drag step then only adds those few thousand points and works out the normals round them, in place of the whole head (1.3 ms here, 8 to 13 guessed on a phone [M]).

---

## 7. All the controls

### Pad
The face is the map: the D-pad walks it. Up past the hairline is the light bar, down past the chin is the bar for the whole face.
```
                 head
               forehead
        brow    (root)    brow
         eye              eye
  ear cheekbone  nose  cheekbone ear
        cheek   mouth    cheek
         jaw     chin     jaw
```
| Button | On the face | Photos open |
|---|---|---|
| D-pad | next part that way | along the photos |
| Left stick | pull | pull, too: try a nose and shape it without closing |
| LT, RT held | move; size and turn | same |
| Right stick | turns the person; look from above or below. It stays where you leave it | same |
| R3 | near, face, whole figure | same |
| A | open the photos | keep |
| B | close; from the bare face twice within 2.2 s: leave without keeping | put the old one back |
| X | small parts on or off | same |
| Y | undo; held .5 s: redo | same |
| LB, RB | page before, page after | part before, part after |
| View | tap: both sides or one side. Held: the face before | same |
| Menu | to the last page | same |
| L3 | **nothing, on purpose**: it gets pressed by accident while pulling, and it does two things at once today (`now.md` section 5) | |
D-pad neighbours are a fixed table for front and for side, checked by hand, so the same press always goes to the same place. `S.lefty` swaps the sticks.

### Touch
Tap a part (nearest of 12 or 18 markers within 40 px) or its name in the strip. Drag the ring. Drag anywhere else to turn. Two fingers zoom, always, and nothing else.
**One thumb:** the round pad in the tray is the same ring; the part strip, the arrows and the photos are all in reach. Targets 44 px, never under 24.

### Mouse and keyboard
Click a part, drag the ring, drag beside it to turn, wheel to zoom, rest on a photo to try it.
| Keys | |
|---|---|
| Arrows, Enter, Esc | walk, open or keep, back |
| W A S D, with Shift or Alt | pull, move, size and turn |
| Q, E | page or part before, after |
| Z, Shift+Z | undo, redo |
| C held | the face before |
| X, M | small parts; both sides or one |
| 1 to 4 | the lights |
| Tab, R | tray away; stir the water |

Every held control can be set to press once on, once off. Remapping goes through the game's own list. Nothing asks for quick presses, nothing is timed, no choice is told by colour alone.

---

## 8. The pages: Face, Skin, Hair, Body, You

Each page can be left and come back to. Nothing on one page resets another.

**Skin.** One field: light to deep across, olive to rosy down (table in `sims.md` 6.2, 12 columns and one step beyond each end, 5 rows). Finger or stick moves over it, the D-pad steps, the words say it: "middle, golden". Ten named stops, and "keep this tone".
- The field runs **from parent to parent and a little past**. A Keilan by both parents or by origin has the Keilan browns only, columns six on, every row: many browns, never white. Two hearths: from the lighter parent to the deepest Keilan brown. Settlers and people of the boats: the whole field, opening on their people. The Pale's pallor is not on it.
- Below it, each a photo row with an amount: freckles, sun, moles, a scar, tiredness under the eyes, colour of the lips. No "years" for an heir of eighteen.
- No tone is called better, and nothing hints at it. The heir's time reads skin on purpose (`heirs.md` 4.4), so `skinRGB` is always written.

**Hair.** Every saved style on anyone: the ten of `HAIRSET16`, Lisuna's own long hair, and the ones that so far exist on one head only. Photos show the style from behind and the side: no face.
- **What it says here** stands under the photo, from `HAIRSET16.styles[k].says`: "Cut to the skin with a stone blade. Mourning, or a punishment ..." It is a choice with a meaning, never a ban.
- A style is 1.6 to 2.8 MB, so it is fetched after 350 ms on its tile, and the old hair stays on until the new one is there.
- Then colour (roots, tips, grey), curl, length, beard as styles of their own. "Tie it back while I work" keeps hair out of the way on the Face page and is on by itself for ears, jaw and forehead.

**Body.** The same ring on shoulders, chest, waist, hips, seat, arms, forearms, thighs, calves, hands, feet, neck; height is the top of the head. It drives `BODYCOMP16`, no second system.
- It starts from the parents, as 055zzi does now. Bones and proportions are the player's. Fat and muscle are where the heir **begins**: "What you eat and carry will go on changing this."
- Always dressed, in what the household raised them in (`mix118`). Adults only on this page. Clothes stay with the chest at home.
- Walk: the nine there are, shown walking.

**You.** The whole figure in the doorway. A child heir's name stands as baptised; the first name can be changed, the family name cannot. New people choose from their people's names or write one: a real text field, with the letters panel of 048 for a pad. No `window.prompt`. Limit 32 letters: "Constanza de Lerma" is 18 and today's row cuts at 16.
Then: "People will know you by this face. Hair you can change at home." **This is me. Not yet.**

---

## 9. Mercy: undo, before, faces, drafts

- **Undo, redo:** 60 steps. One step is one gesture: a drag, a push of the stick until .4 s of rest, a visit to a photo row. Only what changed is kept. It says it: "Nose as it was", and the camera goes there.
- **Before:** held, the face as you came, in 120 ms, same angle, same light. "Set as before" makes the present face the new one to compare with.
- **Stir the water and what you touched:** any part you picked or pulled stays, and it says so: "The nose stays. You chose it." A part's pin can be let go; "All of it" stirs everything.
  The next face is at least 2 mm from the last three (two random starts are 2.7 mm apart in the middle, 1.05 at the nearest [T]).
- **Faces:** a strip of the last eight you stirred away. The commonest regret is "the one before was better".
- **Kept faces:** six places, with a small picture and a name you give or not. They can be worn by later heirs, new people and Creative, bent back into that person's skin range. Stored with the game's own store under `hh_faces16`, so a backup file carries them (055c, store.js keeps keys that start with hh).
- **A code** to copy and paste: `EF1-` and the recipe, about 300 letters.
- **The draft** is written 1 s after each change, and `P118.face16due` is set when the creator opens. If a phone kills the page, "Continue" comes back to the same face, half done. Without this the handover's own save, 1.5 s after the switch [S 041:1185], would skip the creator for good.
- **Start this part again**, and "Start again" for everything, which asks once.

---

## 10. How an heir carries the parents

- At the start: **two parts from the mother, two from the father**, drawn once from the heir's own seed; three from the pool of our people; the head averaged from four and then drawn halfway to the parents' width and length. Skin, eye and hair colour as `LIN119` decides now. Seen in twins, what runs in families is above all the cheekbones, the width of the face, the end of the nose, the lips and the inner corner of the eye (`sims.md` section 4): draw those first.
- **A parent with a model of their own** gives that model's part. **An old-style parent** (Teresa Lugo, most settlers, a villager) gives theirs too: the old sliders and our shapes are the same 1:1 list, `MHMAP` in 010:1172 [S]. So `noseW .7` becomes `nose-scale-horiz-incr .4` on the averaged nose. That is her mother's real nose, not a random one.
- **Mateo** needs his head laid on the shared mesh offline, as `faces.py` already does for Lisuna. Until then his parts come from his old sliders in cast.json.
- Choose a carried part and its name says so: "Mouth, your mother's". Change it and the line goes.
- `heirs.md` proposes a "your parents' face" to go back to. Under Jessie's newest words that is out: only single features.
- Parents set the start **once**. They never overwrite later work.
- The heir's own children: `LIN119.mix` gets the recipe, region by region, including what was pulled.

**It shows in the world.** One line each, from whoever knew the parents, chosen by what is still carried [G, drafts]:
| Who | When | Line |
|---|---|---|
| Mother | her mouth is carried | "That is my mouth. Be careful with it." |
| Mother | nothing of hers is left | "I look for myself in you and find my grandmother." |
| Gil | the jaw is the founder's | "You have his jaw. Don't lead with it the way he did." |
| Gil | nothing of the founder | "Not a thing of his on you. Some would call that luck." |
| An elder of the Keilan | eyes from the Keilan side | "The face is new. The eyes we have met." (Keilan first, from KEILAN72, with someone who knows the dictionary: sisun face, mave mouth, inu mother) |
| Anyone Keilan | hair cropped | "Who are you mourning?" |
| Fray Tomás | two hearths | "Two hearths in one face. The book has room for one." |

---

## 11. Camera, light, sound, life

- **The person turns, the light and the room stand still.** Today the light is glued to the camera, so shape cannot be read. When the person turns on the spot, light slides over cheek and nose the way a sculptor turns a head, and one still backdrop is enough.
- **The lens:** 1.4 m away, 20 degrees. Going nearer narrows the lens (to 9 degrees) and never brings the camera closer, so noses do not swell. Lashes and fine brows are held on here whatever the distance (they stop at 1.2 m on phones today).
- **Best view:** choosing a part turns the person there once (nose 35 degrees, ear 80, jaw 40 from a little below). Not if you turned them yourself in the last 4 s, never while you pull. It can be switched off.
- **Four lights,** each a blurred picture of a real place in the game with numbers to match, through the `L.lab` that `LEADSKIN16.lamp` already reads:
| | key | sun | ambient | Sound |
|---|---|---|---|---|
| Door (default): open shade, dark room behind | [.55, .45, -.70] | .35 | .62 | hens, wind, sea far off |
| Noon: the yard | [.25, .93, -.28] | 1.0 | .40 | still air, a goat bell |
| Hearth: night | [.40, -.10, -.90], flickering 6% | .55, warm | .16 | fire |
| Moon: the path | [-.45, .75, -.48], cold | .22 | .14 | night shearwaters |
  All numbers [G]. The face in the game must be the face here: test side by side.
- **Alive:** breathes, blinks, small shifts of weight, looks at you and sometimes away. While you shape the eyes they hold still. Chips: Smile, Speak, Frown, Blink, Sleep. At a word the face moves with the game's own talk animation.
- **Sound:** no menu clicks. Water for stirring, a wet thumb on clay, very low, while flesh moves, cloth and hair when they turn, a dull tap at a limit. Music: one long low chord in place of the menu tune now playing while `CAS.on` (017:212).

---

## 12. What the engine must do for it

### Modules (in `source/main/`, owner `claudeA`; the build joins files by name, so all three load after PEOPLE16, STRAND16 and HAIRSET16)
| File | Name | What |
|---|---|---|
| `055zzz7g-face-mix.js` | `FACEMIX16` | recipe in, person out: mix, pull, skin bake, hair fit, the never-whole rule, random, parents, near(). No screen, no input |
| `055zzz7h-creator.js` | `CREATOR16` | the pages, ring, tray, pad, touch, keys, undo, faces, camera, light, sound, words |
| `055zzz7i-heir-face.js` | `HEIRFACE16` | where it opens, the draft and the due mark, parents' looks kept, the fixes of section 13, `LIN119`, people's lines |

### The recipe: one optional field, `dna.face16`
```
{v:1, s:<seed>, k:[["g04",.35],["g11",.30],["g02",.20],["g07",.15]],        the averaged head
 p:{br:"m",ey:"g05",no:"f",mo:"m",ch:"g09",ja:"f",cn:"g02",ea:"g12"},        who gave each part; m, f = mother, father
 pa:{m:{...}, f:{...}},                                                      the parents' own shapes, when they have no model
 q:{no:80}, u:{12:18,13:-6}, l:{31:4},                                       how much; pulls in hundredths; the left side's own
 t:[<melanin>,<blood>], sk:{fr:20,su:30,mo:3}, ir:0,
 h:{st:"two-braids",c:1,g:0,cu:0,b:null}, pin:["no"], c:{m:["mo"],f:["ja"]}}
```
400 to 600 bytes. Never points or pictures: built again on load. Codes `g01...` come from a list that is only ever added to. Hair is **not** written into `dna.hair.style`, which other code tests against `HAIRS`.
The old sliders are filled in to match (`dna[k] = .5 + w/2`, MHMAP backwards), so far-off drawing, children and older builds still see roughly this person.

### Doors other modules must open
1. `PEOPLE16`: accept a made person as an entry of the usual form under `heir:<uid>`, always kept, never thrown out for room; place and normal in a small dynamic buffer of their own (216 KB).
2. `PEOPLEHAIR16.fileOf`: answer `heir:<uid>` for the player and the draft when `face16` is there (null for the player on purpose today).
3. `STRAND16` / `HAIRSET16`: put a style on any head by the 72 x 36 shift grid (`models.md` section 7).
4. `GARB16`: take points handed to it; today it fetches `<name>.bin` itself.
5. `LEADSKIN16.read`: take a pose from the creator (gaze, lids, smile).
6. `renderCAS` 010:1071, `casPad` 010:1097 and `openCAS`: pass to `CREATOR16` while it is on. `CAS.on`, `inMenu`, `paused`, the draft's negative `uid` and `casClose`'s putting back of the real one stay as they are.
7. The old `#cas` stays as the fall-back, for the mirror, and for old-style villagers in Creative, until this is proven.

### Made offline, once: `tools/creator/`
| Tool | Writes to `game/characters/creator/` | About |
|---|---|---|
| `parts.py` | `parts.json`, `parts.bin`: heads of all givers, 7 to 8 region weights, the 5,000-to-13,471 table, own shapes, brow and lash roots | .9 MB |
| `skins.sh` (skin.py without grooms) | bare-headed skins of the givers of 35 and under; stubble and marks as layers | 1.2 MB, only those needed are fetched |
| `roots.py` | a root mask and shade per hairstyle | 30 KB each |
| `body.py` | one woman's and one man's body, one fixed wrist cut, not drawn in under old clothes | 1.6 MB, one fetched |
| `tiles.cjs` | one photo sheet per row, 224 px tiles, two views, and `tiles.json` with the words; checks that no tile shows a face | 230 KB a sheet |
| `plates.cjs` | four backdrops 1024 x 512, blurred, and their light | 50 KB each |
| `near.py` | nothing: runs the rule of section 5 over 2,000 seeds and fails the build if it breaks | |
A new model joins by running these again. Nothing in the screen code names a person.

**First download:** parts, one body, three or four skins, two sheets, one plate, one hairstyle: about 5 MB. It starts when the "Play as" or years panel opens. The rest comes when its row is opened.

### Budgets on a phone [G until measured on a real one]
| | Aim |
|---|---|
| a drag step | under 4 ms, 60 pictures a second |
| a photo tried on: shape begins to move | under 100 ms |
| its skin settled | under 400 ms |
| stirring the water | under 450 ms, behind the ripple |
| pictures on the card | one 1024 set for the heir, "before" at 512, the world's other people freed: under 30 MB |
| each picture | allocates nothing |

---

## 13. To put right first, or no face will show

1. **[S/R] `switchTo` (005:452) leaves `FAM.castId112` and `trueName112`.** `ALVARO_KEEP` then very probably stamps the heir as Mateo. Clear both on `switchTo:after` unless it is the founder, and mend saves already marked. **Prove it in play before anything else.**
2. `dna.sex`, `dna.frame`, `FAM.sex` written together on Done, or a son is called Doña.
3. `dna.casMade=1`, `look1125='own'` on Done, so nothing repaints the heir. Never on the founder.
4. A small copy of both parents' looks in `P118` before the founder is taken out of the world (041:1178, 036:479).
5. Take out the timer `casFix` (044:355): it searches the page for the word "People" and presses buttons.
6. Checkpoint and save on Done: `casClose` does not save.
7. The panel's queue: keep `HR3.hold` true until the creator closes, then run the old "Go on".

---

## 14. Tests (`tests/`, one at a time, pictures in `qa/creator/`)

| Test | Checks |
|---|---|
| `creator-mix.cjs` | 500 stirred faces: no person over two parts, eyes and brows never one person, nearest 1.6 mm or more, new folds under 5; all parts of one person picked by hand for each giver: 1.5 mm or more. Same recipe twice: the same face |
| `creator-look.cjs` | every photo of a row on three heads, front and side, in noon light; deepest, middle, lightest skin in the four lights; Keilan heirs all brown by the measure of `people-look.cjs`; each part at both ends, then smile, speak, blink, sleep: no ball through a lid, no teeth through a lip; every hairstyle on the largest and smallest head |
| `creator-pad.cjs` | the whole job on the virtual pad: first face, walk to the nose, photo, pull, move, size, turn the head, side pull goes forward (the tip's depth changes, the width does not), undo, redo, before, stir with a pinned nose, hair, skin, name, done. No cursor on screen at any time |
| `creator-touch.cjs` | the same by finger at 390 x 844 and 844 x 390, and once more with taps only |
| `creator-heirs.cjs` | roads A, B, C, D, E, F, G, H, I and J: opens at the right moment and before the film; daughter and son; face, `castId`, sex words, blood, group and `uid` after Done; save, load, page killed half way, no network; old saves load |
| `creator-same.cjs` | the same face in the creator and beside the hearth: colour and outline within a set tolerance; thirty changes: memory level; drag step times written down |
Then `story.cjs`, `eagle-eye.cjs`, `smooth-frame.cjs`, `dragon-tree.cjs`, `people-look.cjs`, `hair-set.cjs`, `alvaro-body.cjs`. No page errors anywhere. Every contact sheet is looked at.

## 15. Order of work
1. Section 13, item 1, proven in play. 2. One loaded head pulled by the ring on a real phone: this decides the budgets. 3. `parts.py` and the mix, with the rule. 4. First screen and Stir the water, on roads A and B. 5. Photos and picking. 6. Bare skins and the skin field. 7. Hair on any head. 8. Undo, faces, draft. 9. Body and clothes. 10. All roads, lines, children, briefs (Game Bible, Gameplay and Controller, Reference Art), INDEX.md, `docs/CREATOR.md` with sources and gaps.
After step 5 it already does what Jessie asked for the face, and could be shown.

---

## 16. For Jessie, one at a time
1. **The patent.** EA holds a US patent on shaping a character by dragging it directly (US 10,275,947; `sims.md` section 1). A small studio took its own version out because of it. This design keeps away from it as far as we could read it: parts are chosen by stepping or by tapping a marker, never by zoom; you pull a ring beside the face, not the face. Whether that is enough is for a lawyer. The creator in the game today already lets you drag the face itself (042:721-831).
2. **Lina Fen's features:** offered to players, or kept for Lina? Left out until you say.
3. May the whole face be changed later, or only until the heir's first sleep?
4. The lines in sections 1 and 10, above all the one for a mother who was held.
5. Nearly all our photoreal people are Keilan. Until there are settlers with models of their own, a settler's child has only Mateo and the old sliders of the parents to look Castilian from. Which settlers come first?

## 17. Not checked
Real phones; the mixed face in the game's own shader; hair past the shoulders on other bodies; the ring's feel; the patent's full text; whether the parents' old sliders read well at close range; the rule's last step (.15). The heir will be photoreal beside a family that mostly is not yet: `FACEMIX16` can make them too, and should be next.
