# Kill memories: every kill comes back in her dreams (KILLMEM16)

Status: **built 22 Dec** in `source/main/055zzzzn-kill-memory.js` (HH.killMemory16); tested on the pad (see "As built").

## What Jessie asked for (22 Dec)
- Typed: "if she kills people, that she'll have like flashbacks of exactly how it went down. So it'll kind of be like a
  screen recording of the gameplay that she sees during her dreams. Do you think that's a good idea, or how could we make
  that better?" Then, after talking it through: "Send all of this off to be built now."
- On the voice call, as heard by the call's speech recognizer (unchecked, so Jessie should correct anything here):
  "It should start at the beginning. She's kind of innocent ... it should play for like all the kills, including the
  animals that she kills, because she can't even kill an animal. Unless the player has her do that. And yes, it should
  twist over time, and eventually, as she starts to get more insane and doesn't feel bad, the way that she dreams about it
  also changes, but she does not stop dreaming about it."
- The pieces Claude proposed and Jessie took (in the same exchange):
  1. broken, not clean: pieces, out of order, the worst second repeats;
  2. one sound stays loud (their last cry), the rest muffled; the colour drains (the look of Ralena's memory);
  3. her own eyes first, from outside later as she loses herself;
  4. not only in dreams: a short flash by day at the place;
  5. it costs her: a broken night means less rest and focus the next day.
- Not a video recording: the game saves what happened (where she and they were, what they did, the sounds) and replays
  it. That is cheap on phones and can be shown from her eyes or from outside.

## Research
- **[S] About half of posttraumatic nightmares replay the event** ("replicative"); the rest are mixed or unlike it.
  Wittmann, Schredl & Kramer (2007, review), as cited in Freese et al. 2018,
  [IJoDR](https://journals.ub.uni-heidelberg.de/index.php/IJoDR/article/view/38712). Replicative nightmares carry the
  most distress (same source). Gap: the 2007 review's full text was not read.
- **[S] Killing itself predicts these symptoms.** Veterans who reported killing were more likely to report intrusive
  nightmares (MacNair, NVVRS analysis; "perpetration-induced traumatic stress"),
  [MacNair, PennCERL PDF](https://www.penncerl.org/wp-content/uploads/2022/01/4779-macnair-perpetration-induced-traumatic-stress-in.pdf);
  intrusive imagery (dreams, flashbacks) is described as especially prominent in this form. Gap: full text of MacNair 2002
  not read; the evidence is self-report from Vietnam-era veterans. Later cohorts: Maguen and colleagues (Iraq,
  Afghanistan), cited there.
- **[S] Seeing it from outside.** People with PTSD recall the event from their own eyes (field) or from outside
  (observer); observer memories are felt as less emotional and anxious, and may be a way of lowering the anxiety
  (McIsaac & Eich 2004, *Psychological Science*,
  [APS](https://www.psychologicalscience.org/journals/psychological-science/j.0956-7976.2004.00660.x/)). A shift from
  field to observer a year after trauma went with *worse* PTSD at 12 months (Psychological Science 2009,
  [APS](https://www.psychologicalscience.org/journals/psychological-science/j.1467-9280.2009.02393.x/); authors not
  confirmed here). So the outside view is not healing: it is distance that costs.
- **[S] Hotspots and broken memory**: the worst moments return most and as sensory fragments (Ehlers & Clark 2000; Holmes,
  Grey & Young 2005), already used for Ralena's memory (docs/plans/RALENA-FLASHBACK.md).
- **[G] The arc** follows Jessie: innocent at first, so even an animal kill haunts her; as UNRAVEL16's stages climb she
  dreams colder and from outside, but the dreams never stop. Game inference from the sources: the outside view is
  distance, not peace, which fits a woman losing herself.

## Design [G unless marked]
- **Every kill is a memory**: a person (combat:kill with her as attacker) or an animal (the hunt's kills). A kill made
  by the player's choice counts the same: Jessie, "unless the player has her do that" means the player makes her kill;
  it still comes back.
- **The record**: her eyes (position, yaw, pitch) and the victim (position, facing, alive or falling) at 10 per second
  for the last 6 s before the kill and 1.5 s after, kept in typed arrays, plus what it was (name or kind), where and
  when, and the one sound that stays loud (a person's cry; for an animal its bleat or the stone's hit).
- **The dream** plays on the night after, and on later nights in turn (oldest unseen first, then the heaviest):
  - by stage (UNRAVEL16): 0 to 1 her own eyes, the hotspot (the last second) three times, wakes gasping;
    2 shorter, the lens drifts back over her shoulder, the hotspot twice; 3 (Silvu, cold) from outside and above, one
    sound only, the hotspot once, she wakes without a gasp; 4 to 5 from outside, plain colour and sound, no flinch,
    and still every night;
  - by night: the first night is the event as it was; after that the pieces come out of order, and from the third
    night the dead turn to look at her in the hotspot;
  - the colour drains and the edges darken (Ralena's memory's look; the canvas filter is off on phones, the dark edges
    stay); everything is muffled but the one sound.
- **By day**: walking back within 5 m of where a kill happened, a day or more later, cuts in 0.35 s of the hotspot,
  once per place per day.
- **The cost**: a dream takes back part of the night's rest: focus 25 / 15 / 8 by stage band, and her thought on waking.
- **Saves**: optional `prep16.mem16 = {list:[...], seenDay}`; each memory keeps its frames rounded to centimetres. An
  old save without it loads as no memories.

## Build plan
1. `source/main/055zzzzn-kill-memory.js` (KILLMEM16): the recorder (a ring of her pose; a few tracked nearby
   living things), the kill intake (combat:kill; hunt kills seen through `e.kill16`), the store, the day-flash
   trigger, the rest cost, and a `dream(h)` drawer for a scene's stage.
2. 055zzzc / 055zzzp: on sleep (`wait(..., rest)` in the open days and the story's nights), play one dream scene (as
   `quiet()` does for the morning) before the morning.
3. `tests/kill-memory.cjs` (logic) and a pad run (`PART=` in tests/lisuna-cinema-play.cjs): kill a goat, sleep, the
   dream plays from her eyes, focus drops, the day flash at the place; a later stage plays from outside.
4. Docs, INDEX row, handoff, briefs (Game Bible, Gameplay, Music, Development Notes).

## As built (22 Dec)
- **Recording**: her pose (x, y, z, yaw, pitch, speed) and up to six nearby living things (x, y, z, yaw, down) at 10 Hz in
  typed rings of 8 s; the six are picked every 0.5 s, nearest first, what is in front of her first. Her act runs on the
  island's own loop, so the open days' tick (055zzzp) drives the recorder; the game's `tick:after` drives it elsewhere.
- **Kills**: the hunt's record (055zzzy, `st:'dead'`: a finished goat or kid, a stoned lizard) and `combat:kill` with her as
  the attacker (a person, or an animal in a fight). A lamed goat that gets away (`lost`) is not dreamt: she did not see
  it die [G]. A kill in a scripted scene that does not tick the recorder is kept at once as a still memory (her where she
  is, them where they fell).
- **Dreams**: "Sleep until morning" in any open day; on the third morning (055zzzc `quiet`) if that night had no sleep.
  Which one: the oldest not yet dreamt, then people before animals, the fewest nights first [G].
- **Pieces** (plan): band 0 the run (4 s) then the worst second three times; band 1 3 s and twice; bands 2 to 3 2.5 s
  and once. From the second night (bands 0 to 2) the run is cut into three pieces out of order. The repeats run at 70%
  speed. From the third night the dead turn to her in the worst second (bands 0 to 1).
- **Look**: canvas `saturate` .25 / .2 / .12 / none (not on phones; re-applied each frame while dreaming), the dark edges
  .55 / .5 / .4 / .25 inside the act's dialog, a hard cut between pieces; the world through a 620 Hz low-pass on the
  master bus (bands 0 to 2) and the one sound past it. Score silent ("Asleep", "Awake" in 055zzzzj).
- **Views**: band 0 her eyes, the lens pulled onto them over the last 1.5 s and held in the repeats, pushing in; band 1
  drifting back over her shoulder; bands 2 to 3 from outside and above (Silvu higher).
- **Sounds**: goat or kid `audio/fauna/goat-bleat.mp3`; lizard `audio/sfx/stone-impact.mp3`; a person the first 1.8 s of
  `audio/voice/eat16/eat_m_scream_01` or `eat_f_scream_01` (wordless there); waking (band 0)
  `audio/voice/lisuna/lisuna_hurt_severe_01` (filed as the overwhelming-fear take). Gap: no take recorded for waking.
- **Cost**: focus −25 / −15 / −8 / −8 after the night's rest.
- **Day flash**: within about 4.5 m of the place, a night or more after the kill, once per place per night.
- **Save**: optional `story.mem16 {list, nights, next, leg, third}`; each memory `{id, kind, who, sex, how, x, y, z, tod, F, K,
  her[F*6], them[F*5], n, night, stage, fl}`; at most 24 keep their frames, people longest.
- **Tests**: `tests/kill-memory.cjs` (logic) and `PART=dream` in `tests/lisuna-cinema-play.cjs` (pad): PASS, no page errors.
  Screenshots: `qa/lisuna-cinema/dream-eyes.png`, `dream-hotspot.png`, `dream-outside.png`, `dream-awake.png`.
- **Not done**: sleep in the main game after her act (SLEEP65) plays no dreams. The waking thoughts and day-flash lines
  are Claude's and are [G] until Jessie approves or replaces them.
