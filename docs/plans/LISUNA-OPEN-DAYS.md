# Lisuna's three open days: build spec for Codex

**Status: APPROVED by Jessie, 21 Dec 2026, all of it** ("I love it all ... All of it, all of it"). Not built yet.
Jessie asked for Codex to build it. Discussion copy: the Claude doc "Esmaru: Lisuna's three open days".
Claims are tagged [S] (sourced: repo docs or Jessie) or [G] (game inference). Follow CLAUDE.md throughout: research
first, one connected system, show it in gameplay, animation, dialogue and sound, frame rules, controller tests, old
saves load.

Jessie's ask [S]: "what can lisuna do in the three days that could be fun and interesting gameplay that goes with the
story, it should be open world like gta 6".

## 1. The three days today [S]

Only about 90 minutes of game time (Day 2, 15:00–16:30) is free; the rest is guided missions on a fixed clock.
Sources: docs/LISUNA-DAYS.md, docs/THE-SISTERS.md, docs/FIRST-ENCOUNTER.md. Code: 055zzz6 (night), 055zzzb (island
staging, `travelTo`, free interval), 055zzzc (days two and three), 055zzzg (first encounter, the attempt on Mateo).

| Day | Story beats now | Free time now |
| --- | --- | --- |
| 1 | Birthday supper (17:24) and Ralena's memory; the knocks; following Aulinai; the ship and the first landing; walks to Asha and Ivo before dawn | None |
| 2 | Bare prints from the cliff watch (06:40); Oren's fold (07:15): keep the secret or tell Dara (08:00); if kept, walking Asha home at dusk (18:10–19:15) | 15:00–16:30: places speak, The Sisters, the unmarked first strand |
| 3 | If told: the rope walk and the treeline (05:35–06:05). Both routes: Ralena after sunrise, then the attempt on Mateo and the first encounter | None |

## 2. The core rule: three days of prep for Mateo [S approved, design G]

- Open the island between story beats on all three days. Story beats keep their clock; between them the player roams,
  and the next beat's start shows as a marker only (as the free interval does now).
- Everything Lisuna does feeds her attempt on Mateo on Day 3, like GTA heist setup missions:
  - **knows:** intel from the ship watch and the shore parties;
  - **carries:** items taken from the shore parties;
  - **helpers:** who stands with her (family work, whistles, trust);
  - **heat:** who saw her steal, spy or lie; whether the crew is watching the cliffs.
- No prep is required. Nothing done still leads to the attempt, with less to work with (fail forward).
- Save shape [G]: one optional object on the story save, e.g. `story.prep16 = {intel:{}, items:[], helpers:{},
  heat:0, seen:[], flags:{}}`. Every field optional; old saves load with none of it.
- 055zzzg reads `prep16` at the attempt: intel unlocks approach routes and timing hints, items unlock actions,
  helpers appear (a whistle answered, a distraction), heat adds watchers.

## 2b. A 45-minute day [S Jessie 21 Dec]

Jessie: "I want a full game day to be 45 minutes." Today the default is 10 real minutes (`S.dayLen`, settings 5/10/20 in
001 line ~909), and Lisuna's act renders fixed hours per scene (055zzzb `todFix`, `trail.tod`) instead of a running clock.
`phaseOf` (001): tod 0–0.6 is 06:00–18:00, 0.6–1 is the night, so at 45 min daylight is 27 min (2 min 15 s a game hour)
and night 18 min (1 min 30 s a game hour). Three days hold about 2 h 15 min of play.

Proposed Day 2 [G]: 06:00–08:00 prints, fold, Dara (story, ~5 min); 08:00–11:00 shore party at the spring, family work
(~7 min); 11:00–15:00 ship watch in clear light, grinding with Ralena, pole routes (~9 min); 15:00–16:30 The Sisters
(~3 min); 16:30–18:00 Aulinai's traces, tide pools with Ivo (~3 min); 18:10–19:15 Asha's walk if kept (~2 min);
19:15–06:00 night danger or sleep (~16 min).

Decided with Jessie, 21 Dec [S]:
- **The whole game** runs on a 45-minute day, Álvaro included. Check town building, crops and the 32-day year (24 h of
  play a year at 45 min) still feel right.
- **Beats wait.** A beat's marker shows from its hour; outside its hours she is asked to wait or sleep until they come
  round (GTA-style). The story day moves on only when its beats are done; sleeping past a day leaves them waiting, and
  the ship waits with them.
- **Day 1 starts on the morning of her birthday** (section 2c).
- **Sleep or wait anywhere** (SLEEP65), with the risks of the place: cold without a fire, the Pale at night, being found
  by a shore party.

For the build:
- Audit every rate to run on game time before switching. Known real-time rate: `updateStats` in 001 drains hunger
  100/780 per real second (a full belly in 13 min), thirst 100/560. At 45 min a day that starves her three times a day.
  055zzd/055zze/055zzf/055zzj/055zzk already scale with `S.dayLen`.
- Add 45 to "Length of a day" and make it the default for new games; old saves keep theirs.
- Lisuna's act stops rendering fixed hours per scene between beats; the clock runs. Scenes inside a beat may still fix
  their light.

## 2c. Day 1: her birthday morning [S approved 21 Dec; contents G]

An ordinary day that becomes the last ordinary day: everything the supper mentions is set up in play, and the ship
arrives at its end. None of it is required: sleeping until supper still gets the supper.

| Hours | What happens | Sets up |
| --- | --- | --- |
| 06:00 | Lisuna wakes in the Reed House; Ralena is already grinding. "Eighteen today." | The house, Ralena, the grinding stone |
| Morning | Water from the spring with the jar (the jar mechanic in 055zzzc); the goats with Oren | Jar and herding, taught with nothing at stake |
| Morning | Asha plaits something behind her back and hides it if Lisuna looks | "Nen rote?" (For me?) at supper |
| Midday | Ivo recruits her for the bread plan | The bread in her fist and Ivo's scheme at supper |
| Afternoon | Their tree: Lisuna knocks twice for Aulinai. No answer. | The two knocks, the empty bowl |
| About 16:00 | A sail far out; nobody is sure what it is | The ship, the unease at the table |
| 17:24 | The supper (055zzzk) | |

Open: is a sail on the horizon before supper all right for canon? Is about 20 real minutes before supper right?

## 3. Activities (all approved)

Each row: how it plays, the systems it must hook (no parallel systems), what it saves, what it gives on Day 3.
Controls: only existing ones (stick, Y via YPICK16, sharp tongue on D-pad right, crouch B, Eagle Eye L3+R3 from 055zjx,
the D-pad Speak/whistle slot from BODYPAD16 in 055zzz1).

### 3.1 Watch the ship
- **Plays:** climb lookouts (the cliff watch, ridges); Eagle Eye marks men, boats and weapons on the ship and the beach;
  each counted thing adds to intel. Night shows lamps; day shows numbers.
- **Risk:** standing on a skyline in daylight gets her seen (reuse the ridge exposure logic in 055zzzb `follow`:
  crouch and slow movement lower it). Seen: heat +1 and the crew watches the cliffs on Day 3.
- **Hooks:** 055zjx Eagle Eye, cinema117 ship (`c117ShipAt`), lawLOS.
- **Saves:** `prep16.intel.{men, boats, weapons, mateoBerth, watchChange}`.
- **Day 3:** knowing the watch change opens a quiet approach; knowing where Mateo sleeps skips a search.

### 3.2 Shadow the shore parties
- **Plays:** Castilian water parties come ashore to the spring on a schedule (Day 2 and Day 3 mornings). Tail them in
  stealth; get close enough to overhear (Lisuna knows little Castilian: captions show fragments; tell Ralena later and
  she translates the rest); steal a knife, a flint or a cord from a resting man; or spoil the water.
- **Risk:** caught: chased (they are faster on open ground, slower on rock), or a hostage scene that fails forward.
- **Hooks:** crew people (CREW112/campaignPerson70), witnesses (remember68/event71), MORTAL16 for injuries, Ralena's
  Castilian (story/cast.json: she interprets).
- **Saves:** `prep16.items[]`, `prep16.intel.words[]`, `prep16.flags.waterSpoiled`, heat.
- **Day 3:** items unlock actions (cut a rope, light a signal); spoiled water weakens the crew.
- **Research first:** Castilian shore parties of the 1490s (water and wood, numbers ashore, routine).

### 3.3 Move like an islander: the shepherd's pole
- **Plays:** a long pole carried on the back; vault across ravines and drop down steep slopes, fast and risky.
- **Risk:** a misjudged landing injures through MORTAL16 (twisted ankle, bruises); the pole can break.
- **Hooks:** movement (001 updatePlayer via wrappers, never an edit), MORTAL16, sound (pole on rock, landing).
- **Saves:** nothing required; known routes can be remembered as `prep16.flags.routes`.
- **Day 3:** routes nobody else can take; an escape line from the attempt.
- **Research first (from memory, not sourced):** the Canarian shepherd's pole jump: how far back it is attested, and
  whether the 1490s are supported. If not supported for 1495, say so and ask Jessie before building.

### 3.4 Whistle across the valleys
- **Plays:** whistle to Ivo or Asha across a ravine: warnings and meeting calls travel faster than walking.
- **Risk:** the Castilians hear whistles too: a whistle near a shore party adds heat.
- **Hooks:** the D-pad whistle slot (BODYPAD16), the island sound mix (`islandMix16`), villager AI.
- **Saves:** `prep16.helpers.{ivo, asha}` warned or briefed.
- **Day 3:** briefed helpers answer a whistle (a distraction, a second pair of eyes).
- **Research first (from memory, not sourced):** whistled speech in the Canaries (the La Gomera tradition; other
  islands; the conquest era).

### 3.5 Work with the family
- **Plays:** short activities that are also conversations:
  - the goat round-up with Oren on the cliffs (docs/LISUNA-DAYS.md already sources the apañada and gambuesa);
  - limpets with Ivo at the tide pools;
  - grinding grain with Ralena.
  The sharp tongue (docs/briefs/current/GAMEPLAY-BRIEF.md) lands here: kind or sharp lines change trust.
- **Risk:** a tired, hungry body (MORTAL16); sharp words cost trust.
- **Hooks:** LISUNA_TALK (055zzze), the sharp tongue, MORTAL16 hunger and fatigue, food from the work.
- **Saves:** `prep16.helpers.{oren, ivo, ralena}` trust.
- **Day 3:** who stands with her, and what Ralena says at breakfast.

### 3.6 Aulinai's traces
- **Plays:** her hiding tree, marks she left, the two-knock signal answered from the dark. The strand where she lies
  stays unmarked (canon: no marker, no reveal, no living reunion).
- **Risk:** grief; time away from prep.
- **Hooks:** 055zzza (first strand), the knocks, Lisuna's thoughts (055zzze), her recorded Keilan lines (055zzzj).
- **Saves:** `prep16.flags.traces[]`.
- **Day 3:** Lisuna's own reason; a quieter, harder attempt and different thoughts.
- **Canon:** never reveal Aulinai's fate early; no names spoken aloud.

### 3.7 Night danger
- **Plays:** voices of the turned call at doors (033, "voices at the door"). Help a household say a true name and send
  a loved one on, or stay in and hide.
- **Risk:** the Pale; being out after dark (PALEBITE16 rules in 055zzzd).
- **Hooks:** 033 voices, 055zj Pale encounters, PALEBITE16, remember68.
- **Saves:** `prep16.flags.nights[]`, village trust.
- **Day 3:** the village's trust; knowing how the Pale move at night.

## 4. A village that changes [approved, design G]

| Day | Mood | What changes |
| --- | --- | --- |
| 1 | Normal life | Work, meals, children at the spring, goats on the slopes. |
| 2 | Tense | Goats moved to the caves, food hidden, fewer people out, talk of the ship. |
| 3 | Fear | Doors shut, lookouts on the ridges, families ready to run. |

- Villagers keep routines (villager AI + HEED16); the mood picks routines and lines per day.
- Small optional events: a lost goat kid on a ledge; a Castilian deserter hiding in the trees; a turned person at the
  spring at dusk. Each is remembered.
- Word gets around: what Lisuna says, steals or sees spreads through remember68 and event71; people greet, avoid or
  question her because of it.

## 5. Other improvements on the list

- Free time on every day (section 2).
- Meeting Aulinai after the chase: the camera frames Lisuna's leg at the left edge and Aulinai small (055zzzb, the
  `mode==='friend'` camera). Reframe.
- The chase rubber band (055zzzb `follow`, tests/aulinai-lead.cjs) passed on desktop; run it with DEVICE=iphone.
- Ralena's flashback and whisper: see docs/plans/RALENA-FLASHBACK.md.

## 6. Build order [G]

1. Research (3.2, 3.3, 3.4) into docs/ with [S]/[G] tags and named gaps.
2. Open the days and the `prep16` save; 055zzzg reads it.
3. Watch the ship, then the shore parties (the core of the prep).
4. Family work and the whistle (helpers).
5. The village moods and small events.
6. The pole vault (after research).
7. Aulinai's traces and night danger.

## 7. Tests

One controller test per activity in tests/, on the virtual Xbox pad (tests/xbox-pad.cjs), with shots in qa/ and no
page errors: desktop and DEVICE=iphone. Check real outcomes in the right direction (intel counted, item taken, heat
raised when seen, helpers answering on Day 3, old save without `prep16` loads). Regression per wave: story.cjs,
eagle-eye.cjs, smooth-frame.cjs, dragon-tree.cjs, lisuna-days.cjs, sisters-wood-play.cjs, aulinai-lead.cjs.
Run heavy browser tests one at a time.
