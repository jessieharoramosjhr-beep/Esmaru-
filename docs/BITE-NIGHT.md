# The second night: the bite comes back, and Ralena hums at the hearth

Task #53, "Days 5". Approved by Jessie on 22 Dec as item 7 of the eight ideas for the first three days: "Night: a
broken-sleep dream after the bite, and Ralena humming at the hearth." Built 23 Dec in
`source/main/055zzzzv-bite-night.js` (`HH.biteNight16`).

Tags: **[S]** sourced, **[G]** a game inference from sourced facts. Gaps are named at the end.

## What happens in the game

| When | What Lisuna sees and hears | What it costs |
|---|---|---|
| The night after Oswin bites at the peg (`story.asha` is `lisuna` or `asha`) | Her sleep breaks. The bite comes back in pieces, in the same dream look as her kill memories: dark edges, drained colour, the world muffled. | |
| The pieces | Oswin over Asha at the gap in the wall at dusk; Asha's jar in the thorns; his head turning to her, her look pulled onto his face; then the worst second (the teeth closing) three times, longer and slower each time. | |
| The sound | Her own scream from the bite (`scream_agony` if it was her arm, `scream_terror` if it was Asha's) is the one sound that gets past the muffle. | |
| How it is seen | Through her eyes; over her shoulder for the worst second, so the arm reads. Further gone (unravelling bands 2-3) she watches it from outside, as KILLMEM16 does. | |
| She wakes at home (02:00) | Through her eyes from her mat at the family's hearth (where the birthday supper was): Ralena ("Mira Vale") kneels at the embers with her back to her, feeding them and humming. A breath after she wakes, the muffle opens and the colour comes back with the hum. | focus -12, then she sleeps again ("Lie down again.") |
| She wakes away from home | No fire and nobody awake. The world comes back at once, with no help. | focus -25; she sits up until first light ("Wait for first light.") |
| One dream a night | That night the bite comes instead of a kill. A kill she has not dreamt yet waits for a later night (KILLMEM16 picks it then). | |

The two ways her act sleeps both lead here: Plans, "Sleep until morning" in the free second night (`night16`), and going
home, where the night passes before the step at first light (`055zzzc` `quiet()`). Where she sleeps decides the hum:
home is within 12 m of the door stone (`L.start`). The hearth is the supper's: `HH.birthday16.clearing` finds the same
flat clearing by the house, and the embers sit where the supper's fire was.

Waking lines (Claude's, waiting on Jessie):
- Her arm: "I wake with my arm held tight against my chest. The cloth is wet through."
- Asha's arm: "I wake with my hand shut on nothing. I had her cloak. I had it."
- Home: "Mother is at the hearth with her back to me, feeding the embers one stick at a time. She is humming the song
  from when I was small, the one with no words. She doesn't turn round. She doesn't stop."
- Away: "There is no fire here and nobody awake. I stay kneeling in the dark with my arms held in until the sky goes
  grey."

## Research

### Nightmares in the first nights after a trauma
- **[S]** A review of sleep after trauma reports that about 35% of trauma survivors have nightmares, and about 58% have
  disturbed sleep, within 24 hours of the event (patient self-reports), and that disturbed sleep stays raised through the
  following week. [PMC9435330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9435330)
- **[S]** Sleep disturbance and nightmares are core to the aftermath of trauma and to PTSD.
  [Sleep disturbances in the aftermath of trauma and posttraumatic stress disorder (PubMed 16871127)](https://pubmed.ncbi.nlm.nih.gov/16871127/)
- **[S]** Posttraumatic nightmares are described as replicative (fairly accurate reproductions of the event or parts of
  it) or symbolic. Phelps, Forbes and Creamer (2008), "Understanding posttraumatic nightmares: An empirical and conceptual
  review", *Clinical Psychology Review* 28(2): 338-355, doi 10.1016/j.cpr.2007.06.001. Secondary accounts put
  re-experiencing nightmares at about half of people with PTSD.
  [Psychology Today, "Nightmares after trauma"](https://www.psychologytoday.com/sg/blog/dream-factory/201603/nightmares-after-trauma)
- **[S]** Distress is greatest in nightmares that replay the event directly.
  [Disturbed dreaming, posttraumatic stress disorder, and affect distress (PubMed 17469988)](https://pubmed.ncbi.nlm.nih.gov/17469988/)
- **[G]** So on the first night after the bite, the dream replays the bite itself, close to how it happened (the same
  place, the same dusk, the same three people), in pieces rather than whole, and it wakes her. That is also how
  KILLMEM16 already treats a first dream: the run up to it, then the worst second again.

### A mother's voice, and humming, after fear
- **[S]** Seltzer, Ziegler and Pollak (2010), "Social vocalizations can release oxytocin in humans", *Proceedings of the
  Royal Society B* 277: 2661-2666. Daughters given a social stressor were calmed as well by their mother's voice alone,
  over the phone, as by her being there and holding them: salivary cortisol fell and urinary oxytocin rose.
  [PMC2982050](https://pmc.ncbi.nlm.nih.gov/articles/PMC2982050),
  [Waisman Center summary](https://childemotion.waisman.wisc.edu/publications/social-vocalizations-can-release-oxytocin-in-humans/)
- **[S]** Bainbridge, Bertolo and colleagues (2021), "Infants relax in response to unfamiliar foreign lullabies",
  *Nature Human Behaviour* 5: 256-264: heart rate, pupil size and electrodermal activity all fell more for lullabies than
  for other songs. [Nature](https://www.nature.com/articles/s41562-020-00963-z),
  [Harvard Gazette](https://news.harvard.edu/gazette/story/2020/10/research-shows-lullabies-in-any-language-relax-babies)
- **[G]** So the hum is the grounding sound (as `docs/plans/LISUNA-UNRAVELING.md` §3 Sound already planned it): the
  dream's muffle and drained colour lift with it, and she sleeps again, so the broken night costs her less at home than
  alone. Ralena does not speak and does not turn round; the voice alone does it.

### The hearth at night
- **[S]** Hearths (fogones) are found in aboriginal Canarian dwellings: ULPGC archaeologists excavated one at El Tendal
  (La Palma), with sediments sampled for pollen, temperature, wood and food remains.
  [elDiario.es](https://www.eldiario.es/canariasahora/patrimonio-canarias/aborigenes-canarios-cocinaban-tecnicas-culinarias-cocineros-estrellas-michelin_1_13293208.html)
- **[S]** On Gran Canaria the prehispanic house was cross-shaped, later replaced by rectangular plans.
  [Cueva Pintada report, ULPGC](https://accedacris.ulpgc.es/handle/10553/58715)
- **[G]** Ralena keeps the fire in through the night. At the supper she already says "I'll keep the fire in" (055zzzk),
  so she is the one awake at it, feeding the embers a stick at a time (the hand-built `feed16` pose), at the same fire
  the family ate round on Lisuna's birthday.

### What we take from other games
- KILLMEM16's own rules (docs/KILL-MEMORY.md): one dream a night, pieces with hard cuts, the worst second repeated and
  pushed in, a cost in focus, and the band (how far she has unravelled) deciding whose eyes the dream is seen through.
  The bite dream uses the same look through `HH.killMemory16.look`, so there is one dream system.
- The hum as a recurring motif: the same recorded tune is heard in Ralena's memory at the supper (055zzzl, the warm
  opening). The player hears it there from Ralena at about 32; Lisuna hears it at the hearth.

## Gaps
- No source found for the original study behind the 35% / 58% figures (the review cites others).
- The oxytocin study used school-age daughters and spoken words; Lisuna is eighteen and Ralena hums. The calming effect
  is an inference.
- No source found for how aboriginal Canarian households slept (mats, skins, who kept the fire). The night staging is
  [G], placed at the hearth the birthday supper already uses.
- The hum: Jessie recorded Ralena at 50 on 23 Dec, two takes (`14-ralena-hearth-hum.mp3`, 7.3 s, and
  `14-ralena-hearth-hum-b.mp3`, 12.4 s, both about -26 LUFS). They play one after the other with a breath between, in
  place of her young hum from the memory (`08-ralena-hum`, about 32), which stays as the fallback if they cannot load.

## Code and hooks
- `source/main/055zzzzv-bite-night.js` (`HH.biteNight16`, owner `claude1` for its one `tick:after` cleanup):
  - wraps `HH.killMemory16.night` and `.morning`;
  - reads the fold's places and Oswin's DNA from `HH.lisunaDays.live()` (055zzzc now puts `oswin` there);
  - the dream look comes from `HH.killMemory16.look` (055zzzzn now exports `edges`, `drain`, `muffle`, `lift`, `sound`,
    `load`, `CRY`, `stage`, `phone`). `lift(sec)` is new: the low-pass opens over `sec`, then comes out.
- Scene titles "Asleep" and "Awake" keep the score silent (055zzzzj).
- Save: `story.bite16 = {who, home, cost}` (optional; old saves load).
- Trace: `HH.biteNight16.trace()`.

## Test
`ISLAND_SEED=905357006 FULL=0 PART=bitenight node tests/lisuna-cinema-play.cjs` starts on the second night with Lisuna
bitten, then:
1. asleep at home: the dream plays (Oswin and Asha drawn, through her eyes, he turns, over her shoulder for the bite,
   her scream past the muffle), she wakes at the hearth, the hum starts and the muffle lifts, Ralena feeds the embers,
   focus 88;
2. the same night slept at the spring: no hum, focus -25;
3. home at 07:30: no second dream, the morning step.

Shots: `qa/lisuna-cinema/bite-dream-gap.png`, `bite-dream-turn.png`, `bite-dream-worst.png`, `bite-hearth.png`,
`bite-alone.png`.
