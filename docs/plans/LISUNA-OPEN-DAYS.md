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

- Open the island between story beats on Day 2 and Day 3 (Day 1 is the supper and its night). Story beats keep their clock; between them the player roams,
  and the next beat's start shows as a marker only (as the free interval does now).
- Everything Lisuna does feeds her attempt on Mateo on Day 3, like GTA heist setup missions:
  - **knows:** intel from the ship watch and the shore parties;
  - **carries:** items taken from the shore parties;
  - **family:** how she treated Ivo, Asha, Oren and Ralena, and who she warned, changes what they say to her on Day 3.
    They do not join the attempt [S Jessie 21 Dec].
- **Getting caught is mission failed** [S Jessie 21 Dec]: caught by the Castilians while watching the ship, shadowing a
  shore party or whistling near one, the activity fails and retries from the moment she was seen [S Jessie
  21 Dec], with a skip after repeated
  failures (the existing mission rule in docs/LISUNA-DAYS.md section 1).
- No prep is required. Nothing done still leads to the attempt, with less to work with (fail forward).
- **Jessie, voice call 21 Dec: the attempt on Mateo is THE big planned mission of the three days.** The three days
  are her prep window, planned "kind of like GTA". Her other missions should feel like that too, and so should her
  approach to killing him. [G, proposed on the call, not confirmed] What planning means here: scout the ship, learn
  the crew's routines, choose her tools and her route, and the plan holds or falls apart on Day 3. The same shape is
  planned later for Mateo's mission to take her (docs/plans/LATE-STORY-ROUTES.md §3).
- Save shape [G]: one optional object on the story save, e.g. `story.prep16 = {intel:{}, items:[], family:{},
  flags:{}}`. Every field optional; old saves load with none of it.
- 055zzzg reads `prep16` at the attempt: intel unlocks approach routes and timing hints, items unlock actions. Family
  values change Day 3 dialogue only (Ralena at sunrise, villagers on the way).

## 2b. A 45-minute day [S Jessie 21 Dec]

Jessie: "I want a full game day to be 45 minutes." Today the default is 10 real minutes (`S.dayLen`, settings 5/10/20 in
001 line ~909), and Lisuna's act renders fixed hours per scene (055zzzb `todFix`, `trail.tod`) instead of a running clock.
`phaseOf` (001): tod 0–0.6 is 06:00–18:00, 0.6–1 is the night, so at 45 min daylight is 27 min (2 min 15 s a game hour)
and night 18 min (1 min 30 s a game hour). Day 2 alone is 45 minutes of open play.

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
- **Day 1 starts at the supper** (section 2c): the open days are Day 2 and Day 3.
- **Sleep or wait anywhere** (SLEEP65), with the risks of the place: cold without a fire, the Pale at night, being found
  by a shore party.

For the build:
- Audit every rate to run on game time before switching. Known real-time rate: `updateStats` in 001 drains hunger
  100/780 per real second (a full belly in 13 min), thirst 100/560. At 45 min a day that starves her three times a day.
  055zzd/055zze/055zzf/055zzj/055zzk already scale with `S.dayLen`.
- Add 45 to "Length of a day" and make it the default for new games; old saves keep theirs.
- Lisuna's act stops rendering fixed hours per scene between beats; the clock runs. Scenes inside a beat may still fix
  their light.

## 2c. Day 1 starts at the supper [S Jessie 21 Dec]

The game opens on the birthday supper (17:24, 055zzzk), as it does now. Day 1 is only that evening and night: the
supper and Ralena's memory, the knocks, following Aulinai, the ship and the first landing. There is no morning on Day
1: the game opens at night and the player never sees the day before it. The open days are Day 2, a
full 45-minute day, and Day 3 until the attempt on Mateo. (An earlier draft opened Day 1 on her birthday morning;
Jessie replaced it the same day.)

Day 3 is open from breakfast with Ralena until Lisuna chooses to go after Mateo [S Jessie 21 Dec].

## 2e. Names of the parts [S Jessie 21 Dec]

- **Part One · Kaisola.** Lisuna's three days, from the supper to the attempt on Mateo. *Kaisola* is KEILAN72's word
  for the night light kept for someone coming home: the lamp left lit or dark for Aulinai.
  - [G] Card: "Kaisola · The Kept Light".
- **Part Two · The First Landing.** Mateo's part, from his boat on the black sand where hers ends.
- [G] Not yet on screen: the scene labels ("THE SECOND DAY · YOUR TIME", "Mateo · First encounter") stay as they are,
  and a part card is still to be designed.

## 2d. Free like Jason at the start of GTA 6 [S Jessie 21 Dec]

- **Selling a kill [S Jessie, 21 Dec: "Both"]** (built 21 Dec in 055zzzy):
  - **Two buyers:** another Keilan hearth (Dara's, for cord) or the Castilians at their landing (coin, or a knife).
  - **The screens** (HH.trade16, 055zzzzd, from docs/reference/trade-ui-codex.png): Castilian trade, Dara's hearth
    and Keilan sharing at home. Script and branches: docs/scripts/lisuna/day-02/the-trade/.
  - **It counts against her.** Either sale counts against her, whoever buys it: the island is not hers to sell
    (docs/plans/LISUNA-UNRAVELING.md).
  - **The cost:** the meat goes around Mother and Willa, who cut a kill for the house.

Jessie: "I want it to show activities that she can generally do throughout gameplay, but I want it to be like in gta 6
how Jason starts off, you can do most of the things the game offers, but there's certain task that are part of the
story." Decided in answers the same day:

- **Her toolkit is most of the game:**
  - food and fire: gather, forage, fish, cook at any fire, eat and drink (her hunger is 055zzzx);
  - satchel and crafting: carry things, simple tools (cord, staff, torch);
  - hunting and fighting: hunt, spar, the close combat she uses in the whistle fight;
  - climbing, swimming, caves, sleeping anywhere, all with real risk to her body.
- **Off-limits:**
  - building and town (the Build Book, plots and town management are the founder's);
  - horses and Castilian goods: nothing that hasn't reached the island in 1495, coin included.
- **Story tasks show up in all three ways,** a little of each: a map marker with a time window, people coming to find
  her or calling her, and her own thoughts and the Plans list.
- **Daily life with her people is both:**
  - the first time with each person is a scene with dialogue that can change Day 3;
  - after that it is repeatable work, for food, trust and small rewards.
  - The people are the village: the four houses and their residents in game/story/cast.json. Each has their trade and
    routine, and they go home at dark.
- **Trade:** the Keilan have their own way of trading, not coin. Research needed before building: how pre-conquest
  islanders exchanged (goats as wealth, gifts and obligation between hearths), plus KEILAN72's words for it.
- **The Castilians, before Day 3:** she can go after them in free play (the anchorage, the shore parties, the ship),
  with real danger: caught or killed is mission failed and a retry.
  - [S Jessie] Coming within 10 feet (about 3 m) of him starts the mission. [G] "Him" is read as Mateo, the Day 3
    target. To confirm.
- **Her screen:** minimal, on demand. No bars. Her body shows through breath, posture and thoughts. Satchel and status
  open on a button.
- **Her own people: she can wound them with words, not fight them** [S Jessie 21 Dec]. This holds for the three days played as her.
  - She can talk badly to them (the sharp tongue), throw things at them, and at most shove them.
  - She cannot fight them: no strikes, kicks or combat with an islander, and she never kills one.
  - [S Jessie 21 Dec] Other ways to be harsh, none of them violent, all remembered:
    - refuse to help when asked;
    - spread something she overheard (it travels through remember68 and event71 and can reach the person it is about);
    - walk out in the middle of a conversation.
  - [S Jessie 21 Dec] Her character should be malleable: the player shapes who she is through these small kind or cruel
    choices.
  - Combat stays for the Castilians (and the Pale where the story puts them).
  - [S Jessie] What she does to them changes how her people see her: trust, greetings, who avoids her, what the family
    says on Day 3 (remember68 and event71). This is the point of it.
  - [S Jessie] Later in the story she will be able to kill them. Not in this part. Not built now; don't plan for it yet.
  - Islanders can still die of weather, sickness, the Pale and the Castilians, permanently.
- **Open:**
  - who "him" is in the 10-feet rule (read as Mateo);
  - Keilan trade, after research;
  - the build order for all of this.

## 3. Activities (all approved)

Each row: how it plays, the systems it must hook (no parallel systems), what it saves, what it gives on Day 3.
Controls: only existing ones (stick, Y via YPICK16, sharp tongue on D-pad right, crouch B, Eagle Eye L3+R3 from 055zjx,
the D-pad Speak/whistle slot from BODYPAD16 in 055zzz1).

### 3.1 Watch the ship
- **Plays:** climb lookouts (the cliff watch, ridges); Eagle Eye marks men, boats and weapons on the ship and the beach;
  each counted thing adds to intel. Night shows lamps; day shows numbers.
- **Risk:** standing on a skyline in daylight gets her seen (reuse the ridge exposure logic in 055zzzb `follow`:
  crouch and slow movement lower it). Seen: mission failed, retry.
- **Hooks:** 055zjx Eagle Eye, cinema117 ship (`c117ShipAt`), lawLOS.
- **Saves:** `prep16.intel.{men, boats, weapons, mateoBerth, watchChange}`.
- **Day 3:** knowing the watch change opens a quiet approach; knowing where Mateo sleeps skips a search.

### 3.2 Shadow the shore parties
- **Plays:** Castilian water parties come ashore to the spring on a schedule (Day 2 and Day 3 mornings). Tail them in
  stealth; get close enough to overhear (Lisuna knows little Castilian: captions show fragments; tell Ralena later and
  she translates the rest); steal a knife, a flint or a cord from a resting man; or spoil the water.
- **Risk:** caught: mission failed, retry from the moment she was seen.
- **Hooks:** crew people (CREW112/campaignPerson70), witnesses (remember68/event71), MORTAL16 for injuries, Ralena's
  Castilian (story/cast.json: she interprets).
- **Saves:** `prep16.items[]`, `prep16.intel.words[]`, `prep16.flags.waterSpoiled`.
- **Day 3:** items unlock actions (cut a rope, light a signal); spoiled water weakens the crew.
- **Research first:** Castilian shore parties of the 1490s (water and wood, numbers ashore, routine).

### 3.3 Move like an islander: the shepherd's pole
- **Plays:** a long pole carried on the back; vault across ravines and drop down steep slopes, fast and risky.
- **Risk:** a misjudged landing injures through MORTAL16 (twisted ankle, bruises); the pole can break.
- **Hooks:** movement (001 updatePlayer via wrappers, never an edit), MORTAL16, sound (pole on rock, landing).
- **Saves:** nothing required; known routes can be remembered as `prep16.flags.routes`.
- **Day 3:** routes nobody else can take; an escape line from the attempt.
- **Research done, 24 Dec 2026: `docs/SHEPHERDS-POLE.md`.** The answer to the question this section asked is **no**: the
  *salto del pastor* is **not attested for the 1490s**. The Guanche origin is the usual claim and the sources themselves
  say it is unproven; the earliest descriptions are 19th-century travellers'. The iron *regatón* is post-conquest too.
  Jessie asked for the pole anyway on 24 Dec, so it is built with the gap named rather than papered over, and without
  iron: fire-hardened pine with a bone point. What the sources do support is the functional account — herders working
  ground with no path — which is why the mechanic earns its place.
- **Built, 24 Dec 2026: POLE16, `source/main/055zzzzzn-shepherds-pole.js`.** `pole16`, carried on the back, 3.1 m [S].
  Two **PK119** moves rather than a parallel movement system: `polecross` over a barranco up to 4.3 m, and `poledrop`
  riding the shaft down a drop of 1.6–6.2 m, which is what the real *salto* is mostly for [S]. Breath per metre; past
  72% of the limit the shaft splits, she loses it and lands on it, as this section asked. In a fight it has the longest
  reach in the game (3.4 m) and, unlike 034's club and palo, the point kills — Jessie, 24 Dec: "she stabs enemies with
  the sharp part of it". Her bone knife came with it (BONE16, `055zzzzzo-bone-blade.js`). Test
  `node tests/pole-and-flesh.cjs`; the controller run is still to do.

### 3.3b Feed the hungry men (optional, 24 Dec 2026)
- **Plays:** she overhears on the spring path that the crew are starving, her mother translates it at breakfast, and from
  there she may go down into the caves, cut flesh off a Pale One and give it to them half cooked. One mission, three
  doors: the water jug on the spring path, a cooked bowl traded at the landing, or the camp pot at night.
- **Rules:** one mouthful, one man; in water or food it is flesh; turning is dying; cooking it through ruins it.
- **Design:** `docs/plans/LISUNA-POISON.md`. **Script:** `docs/scripts/lisuna/open/the-hungry-men/`.
- **Built:** the mechanics only (POLE16, BONE16, DOSE16). **The mission itself is not built** — Jessie, 24 Dec: "don't
  build the mission but just mechanics needed that we don't have yet".
- **Opens:** only after she has shadowed the water party at least once (3.2). Nothing marks it.

### 3.4 Whistle across the valleys
- **Plays:** whistle to Ivo or Asha across a ravine: warnings and meeting calls travel faster than walking.
- **Risk [S Jessie 21 Dec]:** the Castilians hear whistles too. Whistling near a shore party brings a chase:
  - she can escape: break line of sight, drop into a ravine, vault away on the pole, hide;
  - she can turn and really fight them with the normal combat (close combat 055zzzh, damage through MORTAL16). It is
    NOT an automatic fail and there is no scripted loss: she can land blows, but they are armed, bigger and stronger
    and she is small and hungry, so the fight goes against her on its own terms. Tune their strength so she loses;
    the mission fails only when she actually dies;
  - grabbed or killed: mission failed, retry from the moment she was heard.
  [G] Whether being seen elsewhere (ship watch, shadowing) should also start an escapable chase instead of an
  instant fail is not decided; keep it an instant fail unless Jessie says otherwise.
- **Hooks:** the D-pad whistle slot (BODYPAD16), the island sound mix (`islandMix16`), villager AI.
- **Saves:** `prep16.family.{ivo, asha}` warned.
- **Day 3:** warned family talk differently (they know; they are afraid for her).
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
- **Saves:** `prep16.family.{oren, ivo, ralena}` trust.
- **Day 3:** what each says to her, and what Ralena says at sunrise.

### 3.6 Aulinai's traces
- **Plays:** her hiding tree, marks she left, the two-knock signal answered from the dark. The strand where she lies
  stays unmarked (canon: no marker, no reveal, no living reunion).
- **Risk:** grief; time away from prep.
- **Hooks:** 055zzza (first strand), the knocks, Lisuna's thoughts (055zzze), her recorded Keilan lines (055zzzj).
- **Saves:** `prep16.flags.traces[]`.
- **Day 3:** Lisuna's own reason; a quieter, harder attempt and different thoughts.
- **Canon:** never reveal Aulinai's fate early; no names spoken aloud before she is found.
- **Changed by Jessie, 25 Dec 2026:** the strand still has no marker, but it has signs: gulls going round over it, one of
  Lisuna's knots caught on a rock, bare prints that only go down. When she is found Lisuna screams her name. The script:
  `docs/scripts/lisuna/open/the-last-line/`.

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
- Every evening people go home when it gets dark [S Jessie 21 Dec]; at night the paths are empty but for the lookouts
and the Pale. Small optional events: a lost goat kid on a ledge; a Castilian deserter hiding in the trees; a turned person at the
  spring at dusk. Each is remembered.
- Word gets around: what Lisuna says, steals or sees spreads through remember68 and event71; people greet, avoid or
  question her because of it.

## 5. Other improvements on the list

- Free time on Day 2 and Day 3 (section 2).
- Meeting Aulinai after the chase: the camera frames Lisuna's leg at the left edge and Aulinai small (055zzzb, the
  `mode==='friend'` camera). Reframe.
- The chase rubber band (055zzzb `follow`, tests/aulinai-lead.cjs) passed on desktop; run it with DEVICE=iphone.
- Ralena's flashback and whisper: see docs/plans/RALENA-FLASHBACK.md.

## 6. Build order [G]

1. Research (3.2, 3.3, 3.4) into docs/ with [S]/[G] tags and named gaps.
2. Open the days and the `prep16` save; 055zzzg reads it.
3. Watch the ship, then the shore parties (the core of the prep).
4. Family work and the whistle (what the family says on Day 3).
5. The village moods and small events.
6. The pole vault (after research).
7. Aulinai's traces and night danger.

## 7. Tests

One controller test per activity in tests/, on the virtual Xbox pad (tests/xbox-pad.cjs), with shots in qa/ and no
page errors: desktop and DEVICE=iphone. Check real outcomes in the right direction (intel counted, item taken,
mission failed when caught, family lines changed on Day 3, old save without `prep16` loads). Regression per wave: story.cjs,
eagle-eye.cjs, smooth-frame.cjs, dragon-tree.cjs, lisuna-days.cjs, sisters-wood-play.cjs, aulinai-lead.cjs.
Run heavy browser tests one at a time.
