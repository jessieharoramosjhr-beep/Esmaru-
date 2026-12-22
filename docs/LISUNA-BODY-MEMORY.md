# Lisuna's first three days: her hands, her body, the attack, the music and the quiet (22 Dec 2026)

Jessie asked for these on 22 Dec, from the list of ways to improve Lisuna's first three days: "Do two, three, four,
five, six" and "Build it as you play and test with the controller." This file covers idea 2 (less reading, more
doing with her hands) and idea 3 (Lisuna's body remembers what happened).

Claims are tagged **[S]** (sourced) or **[G]** (a game inference from sourced facts or canon).

## Idea 2: her hands (055zzzzh, HANDS16)

Four moments that were a line of text and a button are now done on the controller. While her hands work, the scene
shows no choices. The footer says what to do. Each stroke has a small sound and a light rumble (behind the Haptics
setting). Every gesture can also be finished by holding A, so a stick motion never locks anyone out of the story.

| Moment | Where | Gesture | What you see and hear |
| --- | --- | --- | --- |
| The ash | Day two, first light, "One set of feet" (the TRACK route) | Right stick side to side, six strokes | Lisuna kneels with her thumb on the print. Blown ash clears stroke by stroke, with a soft brush sound for each one. Then: "This one goes a thumb past it." |
| The cord | Day three, "Before first light" (the told route) | Left stick round twice (the ferry knot's two passes), then pull the stick back | Oren holds out his good wrist; he can't knot it one-handed. The rope runs from Oswin at the post out through the gap. A rasp for each quarter turn, a creak and a rumble on the pull. |
| The jar | Day two, the long way home (Lisuna carried the jar) | Hold A | She lowers the full jar to the stones by Asha's door: knees first, arm last. A thud on stone, then the water settles. Asha lifts it. |
| The drink | The same, if the jar came home three-quarters full | Hold A | Asha offers the first mouthful, as Aulinai always took it. Lisuna lifts the jar in both hands and drinks. Saved as `story.mouthful16`. |
| The bowl | Day three, the treeline, "Leave the bowl at the trees" | Hold A | She kneels and sets Oren's bowl on a surface root. A soft knock of wood on wood. |

- [S] Canon: the ferry knot is "two passes, then a pull" (Oswin's `knot16` in 055zzzc). Asha's jar and the first
  mouthful come from 055zzzc `home`, and the bowl on a root from 055zzzc `after`. Oren has one good wrist (the
  stained arm cloth, `band16`).
- [S] Jessie's direction: the mission pass, wave 4 (LISUNA-MISSION-PASS.md §3); CINEMATIC-EMOTION.md §3.8, feeling
  through the hands.
- [G] The gestures, their counts and timings, and three new lines:
  - "Ash has blown into the heel. I clear it with my thumb."
  - "Oren tests it against his wrist and nods."
  - "Cold. It tastes of the jar. Asha takes it back and doesn't drink. 'Now blame the hill.'"
  Jessie to check the lines.
- Saves: `story.knot16` and `story.mouthful16` are optional. Old saves load without them.
- Fixed on the way: in a scene with no choices, A or the stick threw an error (`choices[focus]` was undefined, 055zzz6
  `input`). Such a scene now ignores them.

## Idea 3: her body remembers (055zzzzi, AFTER16)

A pose layer for whoever wears Lisuna's body while her act is live, in play and in the scenes alike.

### Her hands shake after the fold and after the attack

- [S] Physiological tremor is a fine tremor of the hands and fingers at about 8 to 12 Hz. Fear, stress and adrenaline
  make it bigger and visible ("enhanced physiologic tremor"). Sources:
  - [AMBOSS, Tremor](https://www.amboss.com/us/knowledge/tremor);
  - [Wikipedia, Physiologic tremor](https://en.wikipedia.org/wiki/Physiologic_tremor), about 10 Hz;
  - [StatPearls, NBK499986](https://www.ncbi.nlm.nih.gov/books/NBK499986/): anxiety and stress worsen tremor, and
    adrenergic causes are excluded by reviewing medicines;
  - [Am Fam Physician 2003;68:1545](https://www.aafp.org/afp/2003/1015/p1545.html), already used for Ralena's reaching
    hand (docs/plans/RALENA-FLASHBACK.md).
- [G] Both forearms shake at two frequencies near 9.5 Hz, so the hands never move together. The size is 0.04 rad at
  full fright. The rig has no finger joints, so the forearm carries it.
- [G] How strong, and when:
  - the fold (seeing Oren feed Oswin): 0.55;
  - the attack: 1;
  - pulling Asha clear on the ferry call: 0.85.
  It fades with a 22 s time constant: about 7% is left after a minute.
- **Gap:** no source was found for how long a visible fright tremor lasts in a healthy young person. The minute is a
  game choice.

### She breathes hard after running

- [S] Heart rate falls fastest in the first one to two minutes after sprinting. In a repeated-sprint study it fell by
  about 49 beats a minute after one minute and about 62 after two
  ([PMC8424088, table 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC8424088/table/T4)).
- [S] Running breath locks to the stride, commonly one breath to two strides (Bramble & Carrier 1983, Science; as used
  for Ralena in 055zzzl).
- [G] Her own speed while she is played builds exertion (running fills it in about 14 s). It falls with a 35 s time
  constant once she slows. Her breath runs at 0.75 Hz while running, and at 0.25 to 0.75 Hz at rest by exertion.
  Shoulders and chest rise on the in-breath, and she leans a little forward while she is still blown.
- [G] When she stops after a hard run she catches her breath out loud, once per run, using her recorded clip
  (`combat_recover`, "[Catches her breath]", 055zzzj).
- **Gap:** no source was found for how fast breathing rate (rather than heart rate) settles after a sprint.

### The bitten arm

- [S] Guarding, holding and rubbing an injured part are recognised protective pain behaviours
  ([summary of a study on how observers judge them](https://www.nationalelfservice.net/musculoskeletal/musculoskeletal-pain/patients-who-display-protective-pain-behaviors-are-viewed-as-less-likely-to-return-to-work/);
  [a review of protective behaviour](https://pmc.ncbi.nlm.nih.gov/articles/PMC6728010)).
- [S] Canon: Lisuna hides the bite ("Hide your arm. Take Asha home."). CINEMATIC-EMOTION.md §3.3: "She favours the arm."
- [G] If Lisuna put her arm between them, for two minutes she holds that forearm to her chest with her other hand.
  After that she favours it for the rest of her act: it stays close and hardly swings.
- [G] Which arm: the left forearm, which leaves her right hand for the lamp and the jar.
- [G] A save loaded after the bite goes straight to favouring the arm.

## Idea 4: the attack at the peg (055zzzc `fold`, 'attack')

- The attack now moves. While nobody has stopped him, Oswin worries at Asha's arm, lunging and pulling back, and Asha
  is dragged with him.
- Once Oren has the rope round his chest, it yanks Oswin back toward the wall over about a second. The rope is drawn
  from Oren's hands to Oswin's chest, and Oren leans back to haul it.
- Two shots:
  - the wide decision, lower and closer than before (on 19 Dec it read as small figures in the brush);
  - once Oren has him, a close low shot on the three of them at the wall.
- Oren's lamp sits on the wall top by the gap, a small warm flame lighting their faces from below and the side.
- [S] Canon: the peg, the rope round Oswin's chest, "talking, talking, in the voice for the goats" (055zzzc).
  CINEMATIC-EMOTION.md §3.4: no music, close and low.
- [G] The lunge rhythm, the 1.15 s yank, the shot distances and the lamp.

## Idea 5: the music follows the moment (055zzzzj, SCORE16)

- Before, one loop played under the whole act: the Keilan hearth cue. Now each scene's mood picks one of the existing
  Keilan cues, and the music crossfades to it over about two seconds:

  | Mood | Cue |
  | --- | --- |
  | warm | hearth |
  | grief | grief |
  | fear | danger |
  | guard | danger, held lower |

- The worst moments get no music at all, and the next mood can't bring it back for 45 s:
  - after the bite ('The peg' as Oren comes, and 'One back');
  - while Dara says Oswin's true name;
  - the quiet morning and its card.
- 055zzz6 still decides how loud music may be at all (the setting, the chase, the quiet mix, Ralena's memory).
- [S] The cues are the game's own (audio/music/polished2; credits in culture1192-credits.txt). CINEMATIC-EMOTION.md
  §3.5 and §3.6.
- [G] The table, the levels and the 45 s.

## Idea 6: a quiet beat before Ralena speaks (055zzzzk, HH.lisunaMorning)

- On the third morning Lisuna doesn't go in yet. She sits on the step at first light (06:50).
- Oren's goats have come down off the rock by themselves and browse the thorn below the wall. Their heads go down into
  the thorn and come up again, and one bleats. They are built in two parts, so the head moves and nothing slides.
- For eight seconds there are no words, no music and no choice.
- Then a card, "What I didn't tell Mother", shows up to three things Lisuna keeps, worst first. Each comes from what
  the player did:

  | What happened | Line on the card |
  | --- | --- |
  | Bitten | "That it didn't hurt at first." |
  | Asha bitten | "His house name. Asha saying it over and over." |
  | The ferry call | "That he turned round when I called." |
  | Tied the cord | "That the knot at his waist was mine." |
  | Left the bowl | "Where the bowl is." |
  | Took Oren home | "What Oren said halfway down." |
  | The first mouthful | "That Asha gave me the first mouthful." |
  | The ash print | "That the heel in the ash didn't fit inside mine." |

- Then "Go in." leads to Ralena's scene, unchanged.
- If Oren was turned away on the open day, the text says nobody is with his goats. This matches Ralena's line that he
  walked past before light.
- [S] Goats prefer browse (shrubs and tree leaves) to grass:
  [Merck Veterinary Manual](https://www.merckvetmanual.com/management-and-nutrition/nutrition-goats/herbage-and-browse-usage-in-goats);
  [MLA factsheet 4](https://www.mla.com.au/globalassets/mla-corporate/extensions-training-and-tools/documents/fs04-understanding-goat-behaviour-and-handling-final.pdf).
- [G] Every line, the eight seconds, the staging. Jessie to check the card's lines.

## Tests

- `tests/lisuna-cinema-play.cjs` plays parts on their own on the pad:
  - `PART=ash`: the ash;
  - `PART=jar`: the jar and the drink;
  - `PART=bite`: the shaking and the held arm, and the rope;
  - `PART=name`: the bowl, the quiet morning, the silence and the card.
- `tests/lisuna-night.cjs` plays the whole act on the virtual Xbox pad:
  - the told route: the cord and the bowl;
  - `SECRET=1 JAR=1`: the jar and the drink;
  - `TRACK=1`: the ash.
  Each gesture must show no choices, build its progress stroke by stroke (checked mid-way), and finish.
- Screenshots:
  - `qa/lisuna/days-knot.png`, `days-bowl.png`;
  - `qa/lisuna-cinema/hands-ash.png`, `hands-ash-clear.png`, `hands-jar.png`, `hands-drink.png`, `cine-peg.png`,
    `cine-yank.png`, `quiet-morning.png`, `quiet-card.png`.
- Known: on island seed 905357006 the camera for the ash can only find room behind Lisuna, so her back hides her
  hand. Other seeds frame it side-on.
