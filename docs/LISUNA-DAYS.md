# Lisuna's days: the fold, the long way and the treeline

Lisuna's act no longer cuts to Mateo after the first oar. She plays two more days on the same island, then the required
[first encounter and aftermath](FIRST-ENCOUNTER.md) follows. Rewind to the landing as Mateo after the refuge. Code: `source/main/055zzzc-lisuna-days.js` (with small hooks in
`055zzz6` and `055zzzb`). Tests: `tests/lisuna-days.cjs`, `tests/lisuna-night.cjs`.

Claims are tagged **[S]** (sourced: research, the briefs, story/cast.json or Jessie's direction) or **[G]** (a game
inference). Everything marked [G] is a proposal for Jessie to confirm or replace.

## 1. What Jessie asked for [S]

From docs/LISUNA-HANDOFF.md ("Story constraints from Jessie"):

- Stay with Lisuna for a full first act over several days, with exploration between missions.
- Once a mission starts, finish it or retry, with a skip after repeated failures.
- The next morning's search leads to a household secretly feeding a turned loved one. Let Lisuna conceal it at a real
  risk to someone else. Show the outcome in play and let later dialogue remember it.
- Aulinai is killed by Gil and the crew after Lisuna leaves the first strand. Only a player who goes back to the first
  strand finds her: no quest marker, no reveal, no living reunion.
- A person sharing shelter with a Pale loved one must feed them regularly. The Pale are still human, remember their
  lives and need human flesh.

## 2. Who the household is

- **[S] story/cast.json:** Oswin Reed (pale.oswin-reed) is Dara's brother; Oren loved him. Ferryman; "brought the last
  ferry home; the ledger says it came back empty. Thrown in the water." Never counted. His true name is in the cast
  file and is never shown in the game.
- **[S] 033 (voices at the door, Jessie 25 Nov 2026):** Oswin's voice calls at the Reed House door to Oren: "Oren. Did
  you keep it dry? Let me in." Hope is stronger than the Keeping when a household still thinks the person is only
  missing. Nothing quiets a voice except someone who loved them saying the true name.
- **[S] Game Bible 119.5:** flesh only; a bond starts with feeding.
- **[S] KEILAN72 / LISUNA.md:** Oren Clay is the herder (goats on the slope); his voice: "I carry what I am given. I do
  not always like what is inside."
- **[G] So the household is Oren and Oswin.** Oren kept him in the goat fold above the houses and fed him from his own
  forearm (a cloth tied with his teeth, wet through). This is the one canon pairing of a living caretaker and a turned
  partner that is not already placed in the woods or at the Quiet Hearth. **Jessie to confirm.**
- **[G] The barefoot walker** Ivo heard on the cliff path on the first night, which Lisuna hoped was Aulinai, was
  Oswin, out of the fold after the peg came loose. This fits the timeline: Aulinai was already dead on the first strand.

## 3. The fold [S] and how it is drawn [G]

- **[S]** Pre-Hispanic Canarian livestock was kept at least partly in corrals, sometimes in the caves people lived in;
  herds also moved across the land (Gobierno de Canarias, *La ganadería canario-amazigh*,
  [docx](https://www3.gobiernodecanarias.org/medusa/ecoescuela/eeducacion/files/formidable/5/cd-34-0000147-articulo-enciclopedico-complejo-historia-ganaderia.docx)).
  Gran Canaria is the island where farming outweighed herding.
- **[S]** *Gambuesa*: a large corral of dry stone where goats are shut in once rounded up, possibly a pre-Hispanic word;
  Bethencourt Alfonso describes double dry-stone walls about a metre high
  ([RAE, Diccionario histórico del español de Canarias: gambuesa](https://www.rae.es/tdhle/gambuesa)). The *apañada*
  round-up with dogs ([RAE: apañada](https://www.rae.es/tdhle/apanada)) is still held on Fuerteventura and is
  described as going back to the majos ([ULPGC](https://accedacris.ulpgc.es/bitstream/10553/119103/1/ApanadaJaney.pdf)).
- **[S]** Animal pens are identified in Gran Canarian sites by dung micromorphology and biomarkers (La Fortaleza,
  [PMC10897890](https://pmc.ncbi.nlm.nih.gov/articles/PMC10897890)); indigenous goats show continuity from Roman times
  with North African lineages ([iScience 2025, ULPGC](https://accedacris.ulpgc.es/bitstream/10553/156318/1/1-s2.0-S2589004225020322-main.pdf)).
  Overview: [Mitchell 2024, Journal of Archaeological Research](https://link.springer.com/article/10.1007/s10814-023-09186-y).
- **[S, excerpt]** Canarian dry stone (*albarrada*, *pared seca*) is laid without mortar or any binder; small stones and
  flakes (*ripio*) are wedged between the stones to steady them, and the width depends on the wall's use (Acosta
  Trujillo, *El arte de la piedra seca en Canarias*, UPV). The biggest stones go at the bottom (Consumer.es), and the
  upper courses rise while the back is filled with rubble (Gremi de Margers). These come from search excerpts on 18 Dec
  2026; the article pages were blocked by the network allowlist and were not read in full.
- **[G]** The game's fold is a small round dry-stone wall (about a metre high, radius 2.3 m), its gap facing the houses,
  with a tethering post. Since 18 Dec it is built as a coursed wall, not blobs (`stoneRing16`): two faces of flat basalt
  in four courses that get lower and thinner as they rise; joints broken from course to course, with wedges in some
  joints; an occasional red scoria stone; a cope of through-stones across the top; and long through-stones at the ends
  of the gap. It is one baked mesh (about 3,800 triangles); top 1.02 m, gap 1.6 m. The fold is chosen from the terrain: dry, uphill of the Reed House, near trees, away from doors (10 m),
  house centres (12 m) and the spring, level to a block out to 3.6 m (so no built wall or terrace hides it), clear of
  shrubs, and reachable by the pathfinder, so a reload finds the same place. The treeline for day three is a standing
  tree well away from doors; the group stops 3 m short of it on ground level enough for four people.
- **How it looks since 26 Dec (`055zzzzzzq-fold.js`):** broken basalt laid dry in two faces, the biggest stones low, each across the joint under it, wedges in the gaps, rubble between the faces, flat stones in two rows on top,
  and bare trodden earth with droppings and straw inside [G]. Before, it was smooth boxes with grey and orange faces. The bowl is dark burnished clay [G].
- **Gap:** no source found for the size of a single household's goat pen, or for tethering posts.

## 4. The days, as played [G]

Day two, first light. From the cliff watch, Lisuna follows the bare prints uphill (a guided leg). At the fold she looks
over the wall or knocks twice. Oren is feeding Oswin. She keeps the secret or tells Dara.

- **Kept:** she helps drive the peg back in (wood on wood, the knocks again). Oren asks her to walk Asha the long way at
  dusk, because Asha's water path runs under the wall. The risk is Asha's, not Lisuna's.
- **Told:** Oren makes her be the one to tell Dara. Dara wants it told her way, with -tha: only what Lisuna saw. Lisuna
  can do that, or tell her "He asked for you", which nobody saw.

The free interval. The day is hers: no steering, no exposure, the marker only shows where the next objective starts.
If she walks back to the first strand she can find Aulinai there: no marker and no hint. She turns her other hand over, and what
passed for rope in the ravine is her own braid (25 Dec 2026, [HAIR-AND-LOSS.md](HAIR-AND-LOSS.md)). She covers her face with her cape, or sits with her until the tide turns.

[S] On either route the Day 2 afternoon also holds [The Sisters](THE-SISTERS.md). Approach Lisuna’s dragon tree to hear them. This is independent of the first strand. Walking past is a lasting choice. The freedom route belongs to Álvaro.

[G] The consequences of the fold choice play out at dusk or the next dawn.

- **Kept, Day 2 at dusk.** Asha carries a full jar at 1.5 m/s and will not be rushed. The leg does not end at her door
  until Asha has caught up. Leave her more than 9 m behind for 4 s and she takes the short way under the fold. Lisuna
  runs back to find Oswin loose and on her, and chooses who takes the bite: Asha, or her own arm. Oren gets the rope
  round him. If Lisuna stays with her, Asha gets home and says she will want the reason tomorrow.
- **Told, Day 3.** at dawn Lisuna carries the lamp and leads. Oswin follows on a rope, with Oren and Dara behind.
  Hurrying tightens the rope until he sits down in the path: mission failed, retry from the fold, and after three
  failures "Let Oren set the pace". At the trees Dara says his true name (Lisuna does not hear it, so neither does the
  player) and he walks into the woods. Lisuna leaves Oren's bowl on a root or takes Oren home.

On the third morning Ralena answers what happened. Her response depends on Asha, Lina and Dara. If Lisuna found Aulinai, Ralena will move her name. If Lisuna heard the crew call for the sisters, she privately remembers them. Her attempt on Mateo follows. The rewind to the first landing comes after the [first encounter and aftermath](FIRST-ENCOUNTER.md).

## 5. The time shift and later dialogue [G]

- Lisuna's act runs up to three days ahead of Mateo's landing. First contact (055h) still reads only her first night,
  which Mateo's timeline has reached.
- Everything from her days waits for his clock. From `firstArrival + 2`, Oren, Asha and Dara each speak once a day when
  he is near them, in Keilan through KEILAN72 (bubble, first-time gloss, word learning):
  - Oren, kept: *Tami romatha. Si ma tole.* "The rope holds. I saw it. Do not go there."
  - Oren, told: *Nuvetan olvunsa toliltha.* "The Pale one went to the woods. I saw it."
  - Asha, walked home: *Lisuna tano tolmira evaliltha.* "Lisuna walked the long way. I saw it."
  - Asha, bitten: *Nen nute vosa aatha.* "There is blood on my hand. I saw it."
  - Dara, told with -tha: *Lisuna aano leniltha.* "Lisuna told it true. I heard it myself."
  All five passed `tools/keilan/check.cjs` (lexicon, endings, sound rules). They still need Jessie's check.
- At the end of her act each witness gets a memory (remember68) and the island an event (event71).
- If Lisuna covered Aulinai's face, Mateo finds the body with "a goatskin cape over her face, weighted at the corners
  with stones".

## 6. Show it in all four [G]

- **Gameplay:** keep or tell; a free day; the escort and the rope are real movement checks with a fail-forward branch
  (Asha left behind) and a retry-with-skip mission (the treeline).
- **Animation:** new pose layers on the shared rig through the cinema pose hook (`poseBones:pose`): `feed16` (Oren
  kneeling, holding out the bowl), `gnaw16` (Oswin hunched over his hands), `tied16` (sitting at the post, arms back,
  head turning), `bite16` (the lunge), `clutch16` (holding a bitten arm), `lamp16` (carrying the lamp). Companions walk
  in Lisuna's own footsteps. Small meshes, built once: the stone ring, the post, the stained arm cloth, the bowl. All
  hand-built until Jessie's mocap arrives.
- **Dialogue:** every beat has its lines; Keilan lines are listed above; English stands in for Keilan in the chapter.
- **Sound and look:** the knocks (the peg, the gatepost), the goats in the fold (`audio/amb/goats.mp3`, louder as Lisuna
  nears the wall) and a bleat when the peg comes out, a carried lamp light before dawn, and the hour of each beat.
- **The clock:** the game's hour is `phaseOf(tod)*24+6` (001 `phaseOf`, 002 `gameHour`): tod 0 is 06:00, 0.6 is 18:00,
  and night runs from 0.6 to 1. Day two: first light 06:40, the fold 07:15, Dara 08:00. The free afternoon 15:00 to
  16:30. On Day 2 the spring is at 18:10 and Asha arrives home or comes under attack at 19:15. On the other route Day 3 starts before first light at 05:35, the
  rope walk 05:45, the treeline 06:05. Both routes meet Ralena after sunrise. [G] An earlier draft read tod 0.25 as 06:00, which put
  "before first light" at 10:26 in the morning. The night chapter (055zzzb) had the same mismatch: "Before dawn", the
  walks to Asha and Ivo, the lookout and the first oar rendered between 10:00 and 17:30. They now run 04:45 to 05:30,
  so "Stay until first light" leads into a real dawn. Supper (17:24), the pursuit (16:54) and the lamp walks (20:24)
  are unchanged.
- **Staging:** each scene's camera is searched once and then holds still. The lens stays clear of terrain, tree trunks
  and crowns, tall plants (palm fronds, cardón, juniper) and crop plots, measured as room outside each by species
  (`lisunaLensRoom`, 055zzzb), and shrubs (drawn meshes the terrain test cannot see), stands outside every round house's turf berm (`BERMR81`, 5.35 m
  from the centre, plus a metre for the thatch), and looks over the fold wall, never through it. It aims a
  little below the actors, so they stand above the dialogue panel. A villager frozen by the paused day who stands where
  a scene is staged is hidden for that scene only.

## 7. Gaps and questions for Jessie

- ~~Is Oren and Oswin the right household?~~ Checked against canon on 18 Dec: it holds (section 11).
- ~~Does a Pale bite infect?~~ Jessie decided on 18 Dec (section 11). The original question, kept for the record: does a Pale bite infect? The game draws no sickness from it yet. Canon so far: the Game Bible (119.5) says "when you
  die infected" you may wake Pale, and `death63(turned)` in 044 offers that choice after a death marked as turned. It
  never says a bite alone infects, or how fast. So Asha's or Lisuna's bite is recorded (`story.asha`) and remembered,
  but feeds nothing into SICK16 until Jessie decides (cold hands, sleepless nights, voices, as the art brief describes
  turning).
- What does Dara do about the ledger once she knows her brother came home? (Her goal is the true ferry account.)
- ~~Should Oswin's voice at the Reed House door stop after the treeline?~~ Yes, at both doors: Jessie, 18 Dec. Wired
  (section 11).
- The free interval runs while the daytime simulation is paused, so villagers stand still. A living afternoon needs the
  day simulation to run under Lisuna without autosaving her as the founder.
- No mocap for any of the new poses.

## 8. One set of feet

[S] Jessie asked for clues tied to Aulinai's habits, personal thoughts shaped by play, and a chance to risk something for a friend. The two taps are the girls' existing signal. Oswin is the ferryman in story/cast.json. Only a return to the strand reveals what happened to Aulinai.

[G] The girls used to walk in one set of tracks to fool Ralena. A long heel breaks the illusion. The extra knock is Oswin's reply to a ferry passenger. This is a fictional detail of his working life. The search mesh uses two reusable soles culled beyond nine metres. Stop by the marks, crouch to inspect faster or inspect at the gate. The hand, torso and gaze move together during inspection. The player can leave the impression untouched or call out with the two knocks. Ralena's answer at the end recalls the same memory.

## 9. Watching the fold

[S] Jessie wants acted scenes on the island with camera cuts, free look, room to lean, crouch, interrupt or leave, and automatic pacing until a choice. See MISSION-CRAFT.md for development interviews and mission examples.

[G] Oren offers the bowl. Oswin notices his trembling hand. Lisuna remembers carrying a stone for Oswin's grave. The camera changes with the speaker. There is time to see the bandage before the next cut. Looking away or interrupting can leave Lisuna without that evidence at Dara’s door. Leaving early gives her a choice to tell Dara directly or turn back. Being seen or calling to Oren changes his response and his memory. The live dialogue is subtitled in English pending recordings.

[G] If Lisuna kept the fold secret and abandoned Asha on the long way, the ferry response from section 8 opens a third way to intervene. An early move risks Lisuna’s arm. A late one costs Asha hers. Moving during Oswin’s turn spares both, but Asha knows Lisuna kept the danger from her. No assumption about infection.

## 10. The first mouthful

[G] At the spring Lisuna can carry Asha's jar. The companion can then keep 2.15 m/s instead of 1.5. Above 2.65 m/s water spills. The rig keeps the jar on Lisuna's right hand and a spill gives audible and written feedback. At least three quarters left earns a shared drink and a memory of Aulinai. Otherwise Asha asks for help again tomorrow. This is a conversation and saved personal memory, not a promised new quest. Asha can still be left behind. Each line on the path plays once, including across the bend checkpoint.

## 11. Jessie's decisions, 18 Dec 2026

Asked in the session that continued Codex's work on `gameplay/first-light-landing`.

**[S] The household: "Make sure it make sense story wise but yea if not we'll rethink."** Checked against canon. It
holds:
- [S] `CAST_JSON112` (029): Dara Wren is Oswin's sister ("brother · Pale; the ferryman") and "will not hear Oswin called
  a monster". Oren Clay "loved him" and "helped Dara carry Oswin home". Oren herds on the upper slope, which places the
  fold above the Reed House.
- [S] Game Bible, cast pages: Oren, "Oswin needed help coming home. Some lessons stay in the arms after there is nobody
  left to carry." In the kept branch that public line is a cover. Dara: "Ask what I saw", which is why the told branch
  asks Lisuna for evidence endings.
- [S] Game Bible, the Hollows: flesh only, and bread "does nothing". Oren feeds Oswin from his own forearm. Aulinai
  breaks the bread and "can't eat hers": the gesture is hers, the bread is theatre, as canon says.
- [S] 033 (S118, 25 Nov): Oswin's door line to Oren is "Oren. Did you keep it dry? Let me in." At the fold Oswin says
  "Oren. Did you keep it dry?" to his face. The two agree.
- [G] Lisuna put "the first stone on his grave" at nine. cast.json says he was thrown in the water and never counted, so
  that is a grave without a body. It fits, but nobody has written it down before now.
- [G] The one contradiction was the door voice: nothing linked the treeline to S118, so after Dara named him his voice
  still called at both doors. The kept branch needed no change: Oren says the peg comes out after moonrise, so Oswin
  still reaches the doors on some nights.

**[S] The treeline counts as the door: "Yes, both doors."** Dara faces Oswin close enough to smell and says the true
name. Once Mateo's clock has passed that morning (first arrival + 2 days), `quietOswin` in 055zzzc marks
`S118.voice['kin:oswin']` (Potter's House) and `['kin:oswin2']` (Reed House) quiet, by `orig.dara-wren`, where
`treeline`. The record is saved by 033 with the rest of S118, so older saves simply lack it until that morning passes.

**[S] The Pale bite: "Infects; turn only at death"**, and the infection is **"a fever that can kill"**. Later the same
day Jessie made it harder:
- [S] "When you turn pale, that means that you did die." Turning is dying, never a change in a living person.
- [S] "The infection should kill about 95 percent of the time."
- [S] The cure (Jessie, 22 Dec): "They have to eat the whole person … not just drink a little bit of blood." A bearer,
  eaten whole and alive, before you turn (med71's own cure). An 18 Dec line recorded here as a blood cure was misread;
  Jessie never said it, and the blood cure was removed (docs/PALE-BITE.md §1).
- [S] "Dying with the infection should make you pale." Dying infected of anything (a fall, a blade, hunger) wakes Pale.

The research, the rules and the open questions are in `docs/PALE-BITE.md`. **Status, 18 Dec 2026:** `PALEBITE16`
(`055zzzd-the-bite.js`) is built and played on the virtual pad (`tests/pale-bite-play.cjs`), and it is on the side
branches. The treeline night's bite under the fold now starts a real course.
[G] Island care (cleaning, sameli smoke, cautery, *Nurse*) slows the fever and buys time to reach a bearer. It does not
change the 95% roll.

**[S] If Lisuna takes the bite: "Hides it; it can kill her."** She lives on in Mateo's world with the wound going
through its stages. Ralena knows (she smells the cloth), and others may find out. Lisuna can die and turn, and the
player can help or fail to. [G] In the build: when the treeline night ends with Asha or Lisuna under the fold, 055zzzc
calls `PALEBITE16.bite` on her ("Oswin Reed", "the path under the fold"). Lisuna's bite line hides it ("It's nothing. A goat
caught me on the wall."). Her only way through is to eat a bearer, the whole person, alive, before she turns. [S] Jessie,
22 Dec: one bearer is set for the story, Lina Fen the healer, plus two drawn at random (docs/PALE-BITE.md §2). [G] Open: an Original who rolled immune at landfall (30%) shrugs the bite off, so on some seeds
Lisuna's bite stays a wound. Asked in `docs/PALE-BITE.md` §6.

**[S] Who a bite infects: "Everyone, player too."** Villagers, crew, family and the player. A player who dies infected
gets the canon choice (`death63(turned)` in 044); an NPC who dies infected turns.

**[G] A fix found while checking:** `remember68` keeps one memory per person, kind and day. Every Lisuna note used the
kind `lisunaDays`, so Oren's or Asha's second memory of the same day was dropped (for example "called out to me" and
"told Dara about Oswin"). Each note now has its own kind. `tests/lisuna-days.cjs` checks it on the stepped-away, called,
told branch; the old code fails that check.

## 12. Talk on the way (18 Dec 2026)

[G] Every walk in her act now carries talk and her thoughts, built in `055zzze-lisuna-talk.js`. The long way is where the
detail is. Asha talks while she walks level with Lisuna. She is cut off when Lisuna runs ahead, and says why when Lisuna
comes back. She asks why they go round by the stones, and Lisuna can lie ("The path under the fold is washed out") or say
nothing. If Lisuna lies, Asha's door line catches it ("I filled this jar from that side this morning") and Ralena hears
of it. On the rope walk Oren talks to Oswin the whole way and ends with "I kept it dry, Osi", which answers Oswin's door
line. In the free afternoon, places speak, but the first strand stays silent so Aulinai's body is not hinted. The lines,
rules and next waves are in [LISUNA-MISSION-PASS.md](LISUNA-MISSION-PASS.md), and the research is in
[ROCKSTAR-STANDARD.md](ROCKSTAR-STANDARD.md). The new lines are English stand-ins, and they need Jessie's check.

## 13. What reaches the dead is what matters in their culture (Jessie, 22 Dec 2026)

> **23 Dec 2026:** the rule that ties the caves, the names, the first Pale One and the scientists together is in [THE-CALLING.md](THE-CALLING.md): the cave gives everyone back, but someone who loves you has to call you home.
>
> **25 Dec 2026, Jessie:** the name is not a cure. "it kind of reminds them of their humanity but they are still pale and will just avoid you out of guilt or other emotions". And nobody already dead can turn: you have to die with the infection in you.

- [S] Jessie: "the reason that saying their names brings them back is because their names and their culture has so much
  significance. Once the Castilians or other people start to come into the mix, saying their name isn't going to mean
  shit because it might not have the same significance that it does in this culture."
- [S] Jessie, after: "what's bringing them back is the significance... for the Castilians, that wouldn't have the same
  significance. It doesn't mean that they can't still be woken up. It's just gonna look different."
- [S] The Keilan: every Keilan has an *esen*, a true name given at their first hearth and kept inside the family. "To say
  it aloud is to call that person home" (KEILAN72, 011). This is why Dara saying Oswin's true name at the treeline works,
  and a loved one naming a voice at the door (033).
- [S] Castilians of the 1400s:
  - Wills paid for masses and prayers for the testator's soul, often many of them.
    - Vivanco, *Death in Fifteenth-Century Castile* (2004):
      https://cambridge.org/core/books/death-in-fifteenthcentury-castile-ideologies-of-the-elites/bereaved/B02817C789DDA36EF9463E35BEDBE805
    - Portilla González (2016), the Sigüenza wills: https://revistas.uned.es/index.php/ETFIII/article/download/14046/14384/30740
  - Spanish folk belief: the *ánimas en pena* are souls not yet at rest. They need the prayers and alms of the living,
    and rest once they get them.
    - https://folklorethursday.com/?p=1587
    - https://www.ugr.es/universidad/noticias/experto-ugr-repasa-leyendas-tradiciones-noche-difuntos
  - What carries weight for a Castilian is the soul and the prayers owed it, not the name.
- [S] The English and French of the 1490s were Latin Christians too, with the same purgatory and masses for the dead.
- [G] In the build (`055zzzzl-names-belong.js`, NAMES16):
  - **Keilan dead and the Pale kin in the cast:** 033's naming, unchanged.
  - **A dead Castilian, English or French settler:**
    - At the bar, the choice is "Pray for X's soul with her" instead of the name.
    - The one who loved them kneels with a hand on the bar and says the Paternóster for the soul. On the amen the tapping
      stops. With the player there: "I'll have the masses said for you. All of them. Rest."
    - The next morning's promise reads "I will pray for X's soul", not "I will say the name".
    - Same odds and risks as 033's naming. With the player, most of the time it works; if not, something gets an arm
      through: "It didn't want prayers. It wanted the door." Alone, half the time; if not, the bar comes up.
    - The first time, a hint: "A true name reaches only one of the Keilan. The settlers' dead are reached by prayer
      for the soul."
  - Each dead person's people is written into 033's record of the death (`S118.dead[].folk`, optional). Older saves without
    it read as Keilan when the dead were islanders, Castilian otherwise.
  - Test: `tests/names-belong.cjs` PASS (logic). Not yet played on the pad at a door.
- Gaps:
  - No source on Guanche (Canarian aboriginal) naming beliefs was used. The *esen* is the game's own Keilan culture.
  - The Paternóster as the prayer said at a door is a game choice [G]. No source shows people praying at a door against a
    returning dead.
- Open for Jessie:
  - A settler who has married into a hearth, or a child born on the island to settlers, could be given an *esen*. The
    build goes by the dead person's own record for now.
  - The Keilan who were baptised: name or prayer, or both?

## 14. Finding Aulinai on the first strand (Jessie, 25 Dec 2026)

The script is `docs/scripts/lisuna/open/the-last-line/` (a draft to discuss; built from
`tools/scripts/missions/the-last-line.py`). In the game to try: the run, the tapping and who hears (`055zzzzzze-last-line.js`, LAST16, `HH.lastLine16`), and everything
on the sand after it (`055zzzzzzk-last-line-acted.js`), test `tests/last-line.cjs`. The short scene in `strand` (055zzzc) is what plays if that is switched off or fails.

**Nothing in it is narrated** (Jessie, 26 Dec 2026: "The only thing I don't like is that you have to read the caption to understand the story. You should be able to see it from what
they're doing, and then the caption should only be what they're saying."). Where a page used to say it, somebody now does it:

| What the page said | What you see |
|---|---|
| She has flour to her elbows; she doesn't say anything | Ralena goes down behind her and shuts both arms round her; Lisuna fights them, and stops |
| She closes her eyes for her | Ralena comes forward on her knees and does it. Alone, Lisuna does, they open again, and she holds them shut |
| The boat has gone | from above, boot prints and the groove of a keel going down into the water |
| It is my hair | the arm is lifted into the light, the braid five times round it, and Lisuna's fingers go from the braid to her own hair |
| Everybody stops here | in the song, both of them stop rocking, and Ralena looks up |
| It is a sleeve, from the ship | the shut hand opens, the red strip hangs from her fingers in front of her face: "Castilian cloth." |
| I can't leave her | "I'm not going." Ralena turns her face into her hair and waits; the player presses "Get up." |

How it is built: each hand is sent to a real place on a body or a thing (`055zzzzzzj-reach.js`) and the test measures how far off it is. `HH.lastLine16.beat` names the beat; `acted.hold`
and `acted.step(seconds, beat)` let a test or a picture stand still in one. The hour is chosen so that the sun reaches the place where they are (`sunny`).

**[S] Jessie's decisions, in their words where they typed them:**

- "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down". The player
  runs her: the stick stays theirs until she drops to her knees.
- She screams the name "and then just be like no no no, mom, mom I need help it's alunai, nooooo please wake up don't do
  this to me". Her word for Mom is *Inu*; *Mana* is no.
- "I want the gameplay to have you tap, depending on how much you tap the bigger the reaction, if you're not loud enough
  ralena will not come, the crew will hear but they will already be far away." And: "she's not supposed to be close to her
  village so she has to yell to be heard".
- If Ralena comes she holds her and says nothing. The body is shown with nothing held back. Why Aulinai ran at the men is
  never answered. She is found by signs, with no marker.
- "Player chooses to take her home, cover her face and leave, or to bury her there on the shore where she died." Carried
  home, the village argues and then says yes. In her closed hand there is a clue Lisuna keeps.
- Lisuna finishes the harvest song. This replaces "it stops one line short" (docs/CINEMATIC-EMOTION.md 3.5).

**The second half is in the game (28 Dec 2026):** taking her home, the wall, the stones, a grave on the beach, Asha that evening, the third answer on the long way, and what the third morning and Mateo's
days keep of it. How it plays, what it saves and its sources: [GOING-HOME.md](GOING-HOME.md). Jessie left two questions to us ("You pick what you think is best for both, and begin"): the song keeps its last
line, and Asha lets it go. The strip of red wool has its other half now: Gil's sleeve, sewn up with the wrong thread (`055zzzzzzz5`). **Still open:** the new song, which waits for Jessie to hear it ([LAST-LINE-SONG.md](LAST-LINE-SONG.md)).

**Measured on the story's island (seed 905357006):** the strand is about (118, 274) and the meeting hall (174, 179): about 110
metres in a straight line.

**Research (found by search on 25 Dec 2026, read as excerpts and not opened: this machine can't reach the pages):**

- [S] A scream is told from speech by a fast roughness, 30 to 150 beats a second; rougher ones are more frightening
  ([Arnal and others 2015, Current Biology](https://pmc.ncbi.nlm.nih.gov/articles/PMC4562283)).
- [S, a newspaper column] A man's shout can be understood at about 180 m in good conditions and heard at about twice that
  ([Canberra Times](https://www.canberratimes.com.au/story/6014124/ask-fuzzy-listen-and-learn/)).
- [S] Shouting into the wind isn't harder to hear for others, it is harder to hear yourself
  ([Aalto University](https://www.aalto.fi/en/news/its-not-as-difficult-as-you-think-to-shout-upwind)).
- [S] Whether a hand can lock on something at the moment of death is argued over
  ([Forensic Science, Medicine and Pathology 2013](https://link.springer.com/article/10.1007/s12024-013-9414-x)).
- [S] Kelp gulls go for the eyes of seal pups
  ([National Geographic](https://www.nationalgeographic.com/animals/article/150817-seals-seagulls-animals-science-predators-prey)).
- **No source found:** how far a scream carries over surf; crabs and skin in the first two days on a beach; a Canarian
  harvest song from the 1490s. All three are [G] in the script.


## 15. Seen, not told (Jessie, 26 Dec 2026)

> "It's looking really good. The only thing I don't like is that you have to read the caption to understand the story.
> You should be able to see it from what they're doing, and then the caption should only be what they're saying."

That was said of the beach, and it holds for the whole act.

- **How many there were:** 246 passages in the scene pages of Lisuna's act told the player what to see or feel. The
  pages keep those words in the source, because a page is known by them (voices, tests, old saves). They are not shown.
- **What does the telling now** (`055zzzzzzl` to `o`): each of them is a stage direction. Somebody scrubs a bowl too
  hard, turns a chipped rim away, can't find the word for water and opens and shuts a hand, looks at a foot that has
  left a print. The lens comes close enough to see it and finds its own clear spot.
- **What a caption may be:** words somebody says out loud, under that person's name. Words in Keilan keep their meaning
  beside them.
- **Light a hand carries, 27 Dec:** in the two pages before dawn Dara and Lisuna hold the clay lamp, and the light comes from
  its flame. Before, there was light and no lamp. In every scene she stands on the ground as it is drawn; she was 20 cm
  in it in many of them, and her legs folded up under her.
- **The morning after, 27 Dec:** she sits on a broken boulder where the first sun reaches her, not in the shade of the house,
  looks at what she has in her hand, closes it when the door moves, and lifts her face to the light. [G] the place and the hour
  are chosen by the way to the sun: hills, houses and the crowns of the trees are in it or not.
- **The first oar, 27 Dec** (`055zzzzzzu-first-oar.js`): the page said an oar's blade came out of the water and then showed two men who already stood on
  the shore, beside seven beds. Now the ship's boat comes in under the cliff: first the blade by itself, then Gil rowing with his back to the land and
  Mateo in the stern with his face to it, looking up at the cliff. Gil rests on his oars and says his name, and he turns. [S] People who row with
  proper oars sit facing aft ([Wikipedia, "Galley"](https://en.wikipedia.org/wiki/Galley), on paddled hulls against rowed ones). [G] One man with a pair of oars, the boat's
  build, and the stroke: no source was found for the boats of a caravel.
- **The crew's camp is not there before the crew, 27 Dec:** seven beds, Gil's timber and the canoe's cargo are laid by the landing when the world is made. They are
  kept out of her whole act, like the settlers' barrel and torch (`055zzzzz8`).
- **Asha's cord, 27 Dec:** she brings it with a lamp of her own in her hand if Lisuna's lamp was lit, and by feel if it was not. The two stand within reach, on level ground.
- **What stays written:** "Mission failed" pages, and the three pages of cover on the ship watch, because they tell the
  player what to do. Goals and button hints too.
- **Her small thoughts stay.** Jessie, later on 26 Dec: "her thoughts can be said with captions and voice but never her
  describing the whole scene like the player isnt playing it, just like small thoughts to bring the scene further". So the
  five recorded takes in which she thinks (`lisuna_watch_thought_01` to `04`, `lisuna_thread_thought_01`) play and are
  captioned. Short thoughts elsewhere (the ship watch, the hunt, water and food) are still text with no voice.
- **Test:** `tests/acted-pages.cjs` plays the pages on the pad and fails if a caption is anything but speech, if a page
  that tells something has no actions, or if a hand misses what it reaches for.
- **The print on the second morning (27 Dec):** a bare foot pressed in a spill of ash lies beside Lisuna's own foot, and her hand comes down over it. `sole` in `055zzzc` is one skin of ash that dips at the heel, the outer edge, the ball and the toes [G: how ash takes a foot; the outer edge is deepest because Ivo says so].
- **The quiet morning (27 Dec):** the place first, with a goat in the thorn at the edge of it; when it calls she turns her head, and then the lens is on her face. The herd's goats hold up from about six metres and no nearer (work sheet 46).
