# Lisuna's act: the mission pass

Jessie, 18 Dec 2026: "Try to really level up Codex's work ... as much detail, if not more, than a GTA 6 mission ...
this character needs to feel emotional. The player needs to feel connected to it." And: "Research rockstar gameplay and
try to go past that standard."

- Research: [ROCKSTAR-STANDARD.md](ROCKSTAR-STANDARD.md).
- Playtest checklist: [MISSION-CRAFT.md](MISSION-CRAFT.md).
- The days as designed: [LISUNA-DAYS.md](LISUNA-DAYS.md).
- Work log: [LISUNA-HANDOFF.md](LISUNA-HANDOFF.md).

## 1. The audit: what was thin [G]

Codex's act has strong writing in its scenes. Between the scenes it went quiet. Screenshots in `qa/lisuna/` and a read of
055zzz6, 055zzzb and 055zzzc showed:

- **Silent walks.** The walks had no talk: a hint line in the objective box was the only voice. Asha's three path lines
  were hints too, one every 5.5 s.
- **A companion out of sight.** The companion walked 1.4 m behind Lisuna in her footsteps, so in the third-person view
  she was mostly out of shot.
- **Lisuna's mind went quiet.** Her inner voice existed only inside the scene panels, never while you played.
- **The fold looked unfinished.**
  - Oswin reads as an ordinary villager on a rock.
  - The fold wall is blob boulders.
  - A mallet floats in the air.
  - The night attack is a held pose.
- **One score.** A single score loop ran for the whole act.

## 2. Wave one, built 18 Dec: talk on the way (055zzze, HH.lisunaTalk) [G]

How each part goes past Rockstar is in ROCKSTAR-STANDARD.md section 2.

### Subtitles while you play

- **Who speaks:**
  - companions speak with a coloured name;
  - Lisuna's thoughts are in italics;
  - humming is shown as a stage direction.
- **No clicks between lines.**
- **Timing:** each line stays up for `1.4 + 0.062 × characters` seconds, between 2.4 and 7.5 s, with a small varied
  gap between lines.

### Earshot

- Within 7 m Asha talks.
- From 7 to 11 m she calls the line (marked "calling").
- Beyond 11 m the line is cut off mid-word, with a dash.
- Between lines, from 6 to 9 m, she calls "Lisuna! Wait for me."
- Past 9 m she calls "I'm taking the short way!". 055zzzc's fail-forward branch starts after 4 s.

### Why it stopped

- **What is remembered:** the reason for the cut-off ("ahead", "fold", "spill").
- **Coming back:** once Lisuna is within 4.5 m for a second, Asha says a line for that reason ("You didn't hear a word of
  that, did you.", "I was talking, Lisuna.", "Anyway.") and then the cut line again.
- **Cut twice:** the topic is dropped ("Never mind. It'll keep."), and that is saved.
- **Other speakers:** Oren and Dara simply say the line again.

### Closeness

- **Falling in beside you.** Keep Asha's pace (at most 1.2 × her speed) within 3.2 m, and she falls in level with
  Lisuna:
  - 0.78 m to whichever side is clear;
  - checked four times a second against walls and trunks (`coll`);
  - not checked per frame.
- **The deep lines** (the ferry knot, the ledger, the terraces, "if the woods sing back") come only while she walks level
  with you, after 4 s of it.
- **In front of her,** you hear the small talk only.

### Prompts: X, Enter or a tap

The prompt stays open for 5.2 s, with a draining bar. If it runs out, that is silence. Both answers are saved in
`story.talk16.asks`.

| Prompt | Answer (X) | Silence |
| --- | --- | --- |
| **why**: "Why are we going round by the stones?" | Lie: "The path under the fold is washed out." Asha: "Is it. I didn't hear any rain." | "That's a no. Or a not-yet. I can wait." |
| **aulinai** (beside her only): "I keep thinking I hear her on the terraces." | "Do you think she's still… herself?" Asha: the woods keep what they take, and "If you ever see her, don't sing to her. Not the last line. Promise me." | "You don't have to talk about her. I just miss the noise." |
| **wall** (stare at Oren's wall for 1.6 s): "You keep looking up at Oren's wall." | "The goats. I thought I heard the goats." | "…All right." Lisuna thinks: "She looked up at the wall too. Then she looked at me." |

### Reactions

- **Spilling the jar** (each 9% lost): "That's our water for tomorrow." When it is empty: "That was all of it."
- **Running while Asha carries the jar:** "I'm not running with this."
- **Creeping crouched:** "You look like a fox at a hen house."
- **Standing still:** "Are we waiting for something?", then "My arms, Lisuna."
- **On the rope walk, when the rope pulls tight**, Oren or Dara speaks: "Easy, easy, Osi. She's not leaving you." /
  "Slower, Lisuna. He can't keep your pace any more."

### What each walk says

| Walk | What you hear |
| --- | --- |
| The search | Four thoughts as she climbs: the outside edge of the foot; the heel too deep; uphill, away from the sea; the goats. |
| To Dara | She rehearses the evidential endings (-tha, -sen, -ka), what she saw, and the temptation: "It would be kinder to say he did." |
| The free afternoon | Places speak: her mother grinding, Oren's wall, the spring, Dara's knot, Asha's door, the ship from the lookout; after 70 s of nothing, the quiet. **Nothing at the first strand**, so Aulinai's body stays unhinted. |
| The long way | Asha's talk, the three prompts, and the dramatic irony of Dara's ferry knot while Oswin is behind the wall. |
| The run back | Three thoughts: "Too far. I let her get too far." |
| The rope walk | Oren talks to Oswin the whole way ("Watch the light, Osi"); Oswin hums the ferry call; Dara remembers being carried; Oren: **"I kept it dry, Osi. Every night. I kept it dry."** This answers Oswin's door line from S118. Dara, near the trees: "Whatever I say at the trees, you didn't hear it." |

### Consequence

- **Asha's door:**
  - The lie: "The path under the fold isn't washed out. I filled this jar from that side this morning."
  - The Aulinai answer: she will teach the harvest song, "Not the last line."
- **Ralena by the fire** (Asha safe, and the lie told): "You were always bad at it. That is the one thing about you I
  never worry about."
- **Asha's memories** (remember68, each with its own kind):
  - the lie;
  - the promise;
  - the staring at the wall.
- **The island's event:** event71 `lisunaTalk` records the answers, the cuts, the dropped topics and how much was heard.

### Bodies

- **Heads:** the speaker turns her head to Lisuna (`look117`, within ±0.85 rad), and so does a listener while Lisuna
  speaks. A pose that changes nothing else (`heed16`) lets a walking actor turn her head.
- **Jaw and hands** move with the line (`talk`).
- **On the rope walk,** Oren talks to Oswin, so he keeps his eyes on him.

### Saves and frames

- `talk16` rides in the night checkpoint. Old saves simply lack it.
- One element is built once. Text is written only when a line changes. Nothing is made per frame. The work runs only
  while one of her legs owns the clock.

### Tests

- `tests/lisuna-talk.cjs` (Node). Covers:
  - earshot, calling, cut and resume;
  - the dropped topic;
  - closeness;
  - the lie;
  - silence;
  - the reactions;
  - the head;
  - the codas and memories;
  - the rope walk;
  - the thoughts by place.
- `tests/lisuna-talk-play.cjs` (browser, on the pad, screenshots in `qa/lisuna-talk/`).
- `tests/lisuna-days.cjs` now stubs `coll` for the side check.

## 3. Next waves [G], in order

The feeling side of these waves (camera, sound from inside, hands) is in [CINEMATIC-EMOTION.md](CINEMATIC-EMOTION.md);
its §8 lists what is built.

1. **The fold, staged properly:**
   - **Done 18 Dec:** Oswin visibly Pale (`turnedDNA` on his cast DNA: chalk skin, the Pale eye, thin, bare top and
     loincloth, no cloak);
   - **Done 18 Dec:** a coursed dry-stone wall, not blobs (LISUNA-DAYS.md §3);
   - **Done 18 Dec:** Oswin ties the ferry knot with empty hands at the treeline (`knot16`);
   - the mallet in a hand (it still floats);
   - the attack as motion (lunge, grab, the rope round the chest), not a held pose;
   - eyelines.
2. **Lisuna's body:**
   - her hands shake after the fold and after the attack (a pose layer that fades over a minute);
   - the bitten arm held to her chest in the act itself;
   - her breath in the run back;
   - leaning into the slope on the climb.
3. **Score by beat:** crossfade the existing Keilan cues (hearth, grief, danger, hope) by beat, duck under lines, and
   drop to nothing for the bite. This needs the score handle from 055zzz6.
4. **Small interactive beats:**
   - wipe the ash off the print with a thumb;
   - set the jar down and pick it up;
   - tie the cord on Oren's wrist;
   - leave the bowl on the root by hand.
5. **Mateo's time:** Asha brings up the lie or the promise in Keilan once his clock passes those days (new phrases
   through `tools/keilan/check.cjs`, flagged for Jessie).

## 4. Open questions for Jessie

- **Asha's lines are new writing.** They draw on canon: Asha the singer, the last line, Dara's knot, the empty ledger,
  "Did you keep it dry?". Do they fit her voice?
- **"Osi" is a new pet name** Oren uses for Oswin. Keep it?
- **The lie is the only answer the X prompt offers** on the path question. Should there be a second answer (a
  half-truth)?
- **Are real score stems coming?** That would let the score follow the beat properly.
