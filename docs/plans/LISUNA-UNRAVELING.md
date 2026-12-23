# Lisuna unraveling: losing herself, and her people watching · design doc, being built (section 6b)

Status: decided in outline by Jessie, 21 Dec 2026 (by voice). Only the seeds exist in the game (section 6). Everything
else here is a proposal for Jessie to check. Claims are tagged [S] (sourced: Jessie, the repo, or the research links in
section 7) or [G] (game inference). Gaps are named. Follow CLAUDE.md throughout.

Related: docs/plans/LISUNA-OPEN-DAYS.md §2d (her toolkit; she can hurt her own people with words, a thrown thing or a
shove, never kill them, in the three days) and §2e (Part One · Kaisola · The Kept Light); docs/plans/ISLAND-PEOPLE.md
(warmth, trust, respect); source/main/055zzzy-open-hunt.js (the left kill); 055zzi-the-company.js (approval).

## 1. Jessie's words and decisions [S Jessie, 21 Dec 2026]

1. A system about Lisuna losing herself, **and** her people watching it happen: both at once. Not a classic "insanity
   meter" stat to manage; it shows in her body, her thoughts and how people treat her.
2. It does not apply in the first three days in any real way. Only seeds are planted there: an animal she kills and does
   not eat, or leaves to rot, is the first small crack. Killing for food and eating it costs nothing.
3. It progresses through the story, and properly starts once she begins killing Castilians. Later chapters let her kill
   her own people too (not built yet).
4. It is reversible (eating what she kills, keeping the lamp lit, kindness to family ground her), **except** after the
   story beat where she betrays her people. From then on there is no going back: grounding acts still exist but no longer
   heal her, and the island's memory turns on her; even those who loved her treat her differently.

## 2. The shape [G]

Two halves, always read together:
- **Inside:** how far she has drifted from herself. Hidden; never a bar, a number or a HUD icon (Jessie's rule 1 and the
  "no bars" screen rule in LISUNA-OPEN-DAYS §2d).
- **Outside:** what her people have seen, heard and been told. They cannot see inside her. They only know acts that
  reach them through witnesses and word of mouth (remember68, event71, people16). So the outside lags behind the inside,
  and can be wrong in both directions: a hidden kill costs her inside but no one knows; a rumour costs her outside
  though she did nothing.

### Stages (inside)

| Stage | When | What it feels like |
| --- | --- | --- |
| **Kept** | the start; Kaisola | herself: sharp-tongued, frightened, loving |
| **Cracked** | seeds only: a kill left to rot, a lame goat lost | one cold thought she does not follow up |
| **Fraying** | from her first Castilian kill | hands shake after; sleep broken; she checks on family more, or avoids them |
| **Cold** | many kills, or kills that go against her (unarmed, fleeing, asleep, seen by a child) | hands steady; thoughts flat; food has no taste |
| **Unkept** | only after a point of no return | Cold, and it can never come back up |
| **Ash** (hidden, fifth) | very hard to reach: she kills her mother, or 300 people, or 600 animals (Jessie, 21 Dec; see "Named on screen") | nothing left to keep |

[G] Name for the last stage: the Keilan *olsamel*, "pale smoke; the smoke from a hearth no one keeps" (lexicon.json). It
fits Part One's name: Kaisola is the light kept for someone coming home; olsamel is the hearth no one keeps.

### Named on screen [S Jessie, 21 Dec: "Add 4 stages, a fifth if you're like actually insane but have it hard to unlock"]

The player sees each stage named when she first falls into it, as a card in the style of the part names ("Part One ·
Kaisola · The Kept Light"): the Keilan word, then the English. Kept is where she starts and gets no card.
Everything else about the stages stays indirect (body, thoughts, people, the eye, sound): no meter, no number.

| # | Card [G names; each word is in lexicon.json and passed `check.cjs --no-learn`, 21 Dec] | Reached |
| --- | --- | --- |
| 1 | **Kosvu · The Break** (*kosvu*, break) | the first seed that counts: a kill left to rot, a lame goat lost, harsh acts adding up |
| 2 | **Humen · The Dark** (*humen*, dark) | Fraying: her first Castilian kill |
| 3 | **Silvu · The Cold** (*silvu*, cold) | Cold: many kills, or kills that go against her |
| 4 | **Olsamel · The Unkept Hearth** (*olsamel*, pale smoke from a hearth no one keeps) | a point of no return |
| 5 | **Loska · Ash** (*loska*, ash), hidden | she kills her mother (never possible in the first chapters), or 300 people, or 600 animals |

- The hearth runs through them: a break, the dark, the cold, smoke from a hearth no one keeps, and then only ash.
- [G] Stages 1–3 can be climbed back out of before a point of no return. A card shows once, the first time; climbing back
  shows in her thoughts and her people, not with another card ("Mother's lamp is lit. She left it for me.").
- [G] The fifth is never hinted at. Nothing on screen suggests it exists until a player reaches it.
- **Unlocking Ash [S Jessie, 21 Dec]:** "You have to kill your mom to get loska, but you can't kill her in the first
  chapters, or kill 300 people."
  - [G, advised] **Ralena:** only by Lisuna's own hand and on purpose. Ralena dying of sickness, weather, a fire Lisuna
    did not set, or at someone else's hand does not count. She is the last one who still sees Lisuna the same (§8 item
    5), so killing her puts out the last kept hearth, and that is why it ends in ash.
  - [G, advised] **300 people:** people only, by her own hand, counted over the whole story, every people alike. [S] The
    Bible's town builds toward a census of five hundred, so 300 is more than half of a whole town: only a player who
    sets out to do it gets there.
  - [G, advised] Either way the card shows only once she is already Unkept (past a point of no return), so Ash always
    comes after Olsamel.
  - Ralena's ~50-kill threshold (§8 item 5) stays separate: that is where she gives up on her daughter, not Ash.
  - **Animals count too [S Jessie, 21 Dec]:** "Count animals too, but make it so that she can make entire species go
    extinct, or guide raids for different types of animals." Design record only; not built.
    - **Its own count [S Jessie, 21 Dec]:** "Kill 600 animals, but it's its own separate and doesn't count the same as
      human kills, and vice versa." So three separate routes to Ash: her mother; 300 people; 600 animals. People never
      add to the animal count and animals never add to the people count.
    - **Food kills, up to need [S Jessie, 21 Dec]:** "Food kills don't count, but she could only kill enough that she's
      gonna eat... only enough that her and her family would have enough to eat. If she starts to kill more than that,
      then that starts to penalize her." Later in the game she has a child, so the need grows with her household.
      - So the line is need, not kind: kills within what her household can eat cost nothing; every kill past it counts
        toward the 600, pushes her down (section 2), and turns the eye's animals toward red.
      - [G] **Need** = the people who eat at her hearth (*tamosen*, everyone who sleeps at one hearth: Lisuna, her mother,
        later her child, anyone else she feeds) times what each eats, measured over a few days, because fresh meat keeps
        only days. Drying meat to store it would stretch that window. Hook into HUNGER16 for what a body eats.
      - [G] Also counted, whatever the need: a kill left to rot, every animal of a kind she wipes out, and every animal
        killed on a raid she guides.
      - Gap: no source checked yet on how long meat kept, or how it was dried, on the islands. Research before tuning.
      - Built today (055zzzz) is a stand-in: the eye counts a fourth kill inside six hours as wanton. Bring it in line
        with need once the household's appetite is defined.
    - **Selling kills [S Jessie, 21 Dec]:** "She could sell, especially to people within her own people, or she could
      sell to Castilians. But if she starts to kill a whole bunch of the animals there for money, that's obviously not
      gonna look good either."
      - **Correction [S Jessie, 21 Dec]:** "No, it does count against her, she sells." So a kill she sells is not a food
        kill: it counts toward the 600 and pushes her down inside, whoever buys it. (An earlier advised line here said
        selling widened her need; Jessie rejected it.)
      - [G] Feeding is still separate: meat she gives to her own household, or freely to another hearth to eat, stays
        within need (*molnoma*, to feed, section 2).
      - **Why selling is wrong [S Jessie, 21 Dec]:** "The biggest thing is that animals in nature is not property. The
        island is not something that they can give. That literally says it in the game." So selling a wild animal treats
        the island's life as something owned, and that breaks the keeping (*vastan*) whoever buys it.
        **Confirmed by Jessie:** a sale to her own people counts too. "It should count because they have their own
        systems, and if she's going outside of those systems, and she's still over-killing." So the Keilan's own ways of
        sharing meat between hearths are fine; selling outside them, while killing past need, counts against her. The
        Castilian sale also adds the small-deal cost below.
        - **How the Keilan share a kill** (discussed with Jessie, 21 Dec; Keilan customs are invented for a fictional
          people, ISLAND-1495.md):
          - **[S Jessie] Who cuts Lisuna's kill in the three days: her mother and Willa.** Ralena as the keeper
            (*keilatan*) of their house, Willa as the Keeping. The built supper already has Ralena send "a leg to
            Willa's hearth before she let anyone eat" (055zzzy).
          - [G, proposed, not yet confirmed] The hunter (*esutha*) does not own the kill: she brings it home and gives
            it up. The cutters divide it while people watch and may ask for their share. Hearths in need eat first (a
            widow, *reerun*; a hearth with no hunter), then the rest. A round-up of wild goats belongs to all who came;
            goats with Oren's mark go back to Oren. The hunter is not paid: she earns standing, and the right to ask
            when she is the one in need (*horaa*, debt). Words: *kune* meat, *vaise* to share a table with, *molnoma*
            to feed.
          - [S] Grounding: among the Hadza the successful hunter does not control where his kill goes
            ([PubMed](https://pubmed.ncbi.nlm.nih.gov/11282309/)); among the Ache an older man carves the cooked meat
            while others watch and press for bigger shares, "demand sharing" in Peterson's term
            ([Utah repository](https://collections.lib.utah.edu/dl_files/75/e7/75e78435650bfafcd915169cb39a0dae3e14af94.pdf);
            [Hawkes et al.](https://collections.lib.utah.edu/dl_files/6f/80/6f80eeaaee1db864e8a998aaa32a4247c5f43f13.pdf));
            near-equal Hadza outcomes rest on social pressure and demand sharing
            ([EurekAlert, 2026](https://www.eurekalert.org/news-releases/1126959)). On the Canaries loose stock was
            gathered together in the *apañada* into a stone pen "for distribution among the owners", and unmarked
            (*guanil*) animals were sorted from marked ones ([RAE](https://www.rae.es/tdhle/apanada);
            [ULPGC, Janey](https://accedacris.ulpgc.es/bitstream/10553/119103/1/ApanadaJaney.pdf)). Gap: the Ache and
            Hadza summaries were read through abstracts and excerpts only.
          - Selling breaks it: a sale goes around Ralena and Willa and turns a kill into her property.
        - [S, the game] The claim (055i-the-claim.js): "A king who has never seen this valley cannot give it to you, and
          you cannot take it by saying so." The Keilan lexicon: *thaal*, "land held by a hearth, by use not by sale". The
          Bible on Castilian land deals: the Crown voids the bargain, "the land was the Crown's and nobody else's to
          sell" (the Batman treaty, 1835).
        - [G] Kept herds are different: Oren's goats are held by his hearth by use. Killing or selling one of those is
          taking from Oren, a wrong against a person, not only against the land.
      - [G] **To the Castilians:** it pays better (coin, goods, standing) and feeds the people taking the island. Her
        people see it, through witnesses and word of mouth, as a small deal (§8 item 1): respect and trust fall, but it
        can be come back from. Selling them where the herds are is the guided raid above, not a sale.
      - [G] **How it shows:** her people comment on the meat in Castilian pots; the herds thin and get warier; the eye
        turns them red as her kills for sale add up.
      - Not built. Gaps: no economy for meat exists yet (prices, who buys, how much a hearth or a camp eats); no source
        checked on Keilan or Canarian trade in meat. Decide with Jessie before building.
    - [G] **Extinction:** each animal kind on the island has a finite number (the guaniles, Oren's herd, the ember
      lizards, birds). If she kills the last of a kind, it is gone for good: Oren loses his herd, her people lose that
      food, the eye has nothing white to show there, and in the heir's time the island simply has none.
    - [G] **Guiding raids:** one of the paid deals with the Castilians (§8 item 1): she sells where the goats graze or the
      lizards bask, for coin or standing. To her people it betrays the land itself (*vastan*, the keeping between the
      living, the dead and the land). Willa and Ralena react.
    - [S] **It happened on the real islands.** The giant rats of Tenerife and Gran Canaria (*Canariomys bravoi*,
      *C. tamarani*) disappeared after people settled; one dating study ties *C. bravoi*'s end to European colonisation,
      while others place it after the first settlers, so the timing is disputed
      ([Tenerife giant rat](https://en.wikipedia.org/wiki/Tenerife_giant_rat), secondary;
      [HAL: survived the Holocene climate change, not human settlement](https://hal.sorbonne-universite.fr/hal-03100694/document);
      [Rando et al., Biol. Lett. 2021](https://ddd.uab.cat/pub/artpub/2021/251227/rsbl.2021.0533.pdf)). The Canary Islands
      quail went the same way, with cats a likely cause ([summary](https://www.wikipedia.org/wiki/Canary_Islands_Quail),
      secondary). Across Macaronesia large and flightless island animals were the most prone to extinction by people
      ([Macaronesian extinctions review, ULL 2025](https://www.ull.es/portal/noticias/en/2025/11/10/declive-silencioso-biodiversidad-macaronesica/);
      [Oxford repository](https://ora.ox.ac.uk/objects/uuid:476c1a91-a253-4f46-bfdc-267fe4df1ad9/files/rn870zs779)).
      Settlers changed the islands through fire, clearing, hunting and new pests and weeds
      ([Human impact, Quat. Sci. Rev. 2020](https://ui.adsabs.harvard.edu/abs/2020QSRv..23906332D)), and the Castilians
      brought cattle, rabbits, partridges and more ([Gran Canaria study](https://link.springer.com/article/10.1007/s10761-023-00708-4)).
    - Gaps: no source found that ties Castilian hunting to one particular extinction, or that measures how fast a kind
      can be wiped out; the giant lizards' fate (*Gallotia goliath*) was not confirmed in this pass. Read Patiño et al.
      (the Oxford review) in full before tuning numbers. The game's animals are its own; history informs the shape only.
    - **[S Jessie, 21 Dec]** "They will be our own creative direction." Read as: the island's animals, which kinds can
      be wiped out and how, are Esmaru's own design. The real extinctions above inform it; they do not bind it.
      (Recorded as heard; confirm the reading with Jessie.)
- Gap: what Ash changes in play beyond the card (her lines, her people, the eye, the ending) is not written. Ask Jessie.
- Not built.

### What pushes her down [G, weights to tune in play]

- A kill she does not eat or does not bring home: very small (the seed). A lizard less than a goat ([S] lizards were eaten
  only now and then, OPEN-DAYS-SOURCES "Hunting and the kill").
- A wounded animal that gets away to die: very small.
- Killing a Castilian: the real start. More when the man was unarmed, fleeing, asleep, begging, or young; more up close
  with the flake than at range with a stone; more when she leaves him where he fell.
- Killing her own people (later chapters): far more than anything else.
- Lying to family about what she did; turning family away when they come to her.
- [G] Her body makes all of it worse and slower to heal: no sleep, starving (HUNGER16 stages), cold (MORTAL16). Gap: no
  source was looked for on sleep loss and guilt; treat as design, not fact.

### What pulls her back (only before the betrayal) [S Jessie for the first three; G for the rest]

- **Eating what she kills**, and better still feeding others with it (*molnoma*, "to feed"). A kill carried home cancels
  its own cost.
- **Keeping the lamp lit** (*aulin*, the kept light): lighting the house lamp at dusk. Small, every night, like a prayer.
- **Kindness to family**: the kind word, helping with their trade, sitting with Ralena (people16 acts).
- [G] Burying and naming the dead, her own and theirs (ROT16, Ralena keeps names).
- [G] Telling someone what she did. Ralena or Willa (the Keeping) hears it. Telling is the biggest single pull back, and it
  costs her outside (trust can fall even as warmth holds). Grounded in the repair research (section 7).

Healing is slower than harm: a pull back takes days of play to undo one bad kill. Never a single "cure" item.

### The point of no return: the betrayal beat [S Jessie; what it is, open]

A story beat, not a threshold. When it fires (flag `betrayed`):
- the inside can only go down from then on; whatever she reached becomes the new floor;
- every grounding act still plays fully (she eats, lights the lamp, says the kind word) but moves nothing inside, and her
  thought after it says so;
- the island's memory turns (section 5): old memories are re-told darker, and people who loved her change how they act,
  not only what they feel.

## 3. How it shows

### Gameplay [G]

- **Hands:** Fraying, the aim wobbles for a while after a kill (the stone throw in 055zzzy, any aimed act). Cold, the aim
  is steadier than it has ever been. Getting better at killing is the horror, not a punishment.
- **Sleep:** Fraying and down, sleep (SLEEP65) can break with a dream (*losinthu*); she wakes with less rest.
- **Food:** Cold, eating fills her body as normal (HUNGER16 is untouched) but her thought says it has no taste.
- **Eagle Eye (055zjx, 055zzzz):** the colours DO follow this system (Jessie, 21 Dec, section 8 item 6). Animals are
  white, her connection with nature; killing them wantonly turns them red. Her own people turn red once she starts
  killing them. [G, needs Jessie] in Cold she also holds focus longer on people and lingers on throats and hands.
- **People:** fewer of them ask her for help; children are called inside when she comes up the path; the household's
  door is barred to her at night after the betrayal (KNOCK16 from the other side).
- Failure moves the story on: nothing here ends the game or forces a reload.

### Animation: pose layers on `poseBones:pose` [G]

Built like 055zzzy's POSE layer (same channels: `A.ra/rf/rz`, `A.la/lf/lz`, `A.T1`, `A.H1`, `A.headYaw`). Stateless: a
small noise from time and a fixed seed, nothing allocated per frame. Skipped when fighting, carried, or a corpse.

| Stage | Hands | Gaze and head | Body |
| --- | --- | --- | --- |
| Kept | normal | meets eyes | normal |
| Cracked | normal | looks back once at the kill as she walks off | normal |
| Fraying | fine shake for ~20 s after a kill; rubs hands at water | eyes down when family talks to her (`H1` pitch down, `headYaw` away) | shoulders up, arms in |
| Cold | still, no shake at all | holds gaze a beat too long; slow blinks | very still while standing; no idle fidgets |
| Unkept | as Cold | as Cold | as Cold; she stops at the door before going in |

Her people get layers too: a step back, a hand on a child's shoulder, the turned back COMP16 already draws. Prefer
Jessie's mocap for all of it when it exists.

### Dialogue [G, for Jessie to check]

Her thoughts get colder by stage. The seed lines already exist in 055zzzy ("I leave the goat where it fell. Someone will
find it. On this island, someone always finds it.").
- Fraying: "His hand was still warm. I keep looking at mine." / "I lit the lamp. My hands wouldn't hold the flint."
- Cold: "It was quicker this time. I didn't look at his face." / "Mother put meat in my bowl. I ate it. I don't know what
  it tasted of."
- After a grounding act, before the betrayal: "Mother's lamp is lit. She left it for me."
- After the betrayal: "The lamp is lit. It isn't for me." / "I said a kind thing to Asha. She thanked me like a stranger."

Family and village lines (ISLAND-PEOPLE.md voices):
- Ralena, Fraying: "You're not eating. Kivo, molo." (Child, eat.)
- Ralena, when she brings a kill home after a human death: "Thunsilsen. Moloilne?" (Killed, I was told. Did you eat?)
- Willa (the Keeping), Cold: "Aanve." (A broken Keeping; a debt to the dead.) "You carry one. I can see it on you."
- Oren, Cold: "You throw like Ivo now. I don't like it."
- Ralena, after the betrayal: "Hai aane?" (Who are you?)
- Anyone who loved her, after the betrayal, as she passes: "Veste." (Stranger.) The existing hate line "Tole." (Go.) stays.

Keilan: every word above is in tools/keilan/lexicon.json, and each phrase passed `node tools/keilan/check.cjs
--no-learn` on 21 Dec (*kivo, molo, thunsilsen, moloilne, aanve, hai, aane, veste*). The checker cannot judge word order
or meaning (docs/KEILAN-CHECKER.md), so **every phrase needs Jessie and the checker before recording.** "Keivun silvu"
(heart cold) also passes as words but is not used yet.

### Sound [G]

- Fraying: her breath and heartbeat up close after a kill; the sea and wind drop under them for a few seconds.
- Cold: the opposite. Silence where the heartbeat used to be; the guirres calling over the places she has killed.
- The village goes quieter as she comes near: children stop, talk drops to murmurs.
- Ralena's hum (game/audio/voice/ralena-ptsd/08-ralena-hum) as the grounding sound: heard at the lamp before the
  betrayal; after it, Ralena stops humming when Lisuna comes in.
- No score sting, no horror drones. Restraint (CLAUDE.md §4).

## 4. Hooks into the shared systems [G]

- **people16** (ISLAND-PEOPLE.md): the outside. Acts move warmth, trust and respect as now. Not black and white: killing
  Castilians can raise respect with Ivo (the watch) and Bram while warmth falls with Amara (the table) and Ralena.
- **remember68 / event71:** new kinds, e.g. `remember68(e,'kill16',...)` for a witness, `event71('kill16',{who,how,
  seen})`, `event71('betray16',{...})`. Word spreads a third to the house, as people16 already does.
- **COMP16 approval** (055zzi-the-company): new acts on the BASE table (`waste`, `killCast`, `killKin`, `betray`), weighed
  by temperament (feeders and table hate waste; routes and the watch may approve a kill at the shore).
- **The hunt's waste** (055zzzy): `prep16.hunt16.kills` seeds the start (section 6).
- **Body:** HUNGER16 (eating her kill is the pull back), MORTAL16 and SLEEP65 (a worn body heals slower).
- **ROT16:** bodies she leaves are found, and who finds them is told on the next morning, like the goat.
- **Animals rot too (built 21 Dec, `055zzzzb-animal-rot.js`, `HH.animalRot16`):** every carcass left on the land goes
  through ROT16's own stages (same degree days, sun and dry air, guirres speed it). The coat greys, the body swells, then
  darkens, then goes to bone or dry leather; a stain and flies show while it is wet. As she passes her own left kill
  (within 14 m) she thinks one line per stage ("The flies found it before anyone did...", "Bones and hide where I left
  it. I did that."). The kill's rot is kept on its record (`kills[i].rot16`, optional), so a reload keeps the stage.
  [S Jessie, voice call 21 Dec: "Yes" to "extending the full rotting to animals".]
- **Save** (optional; old saves load): `story.unravel16 = {d, floor, betrayed, at}`; `d` 0..1 inside, never shown.

## 5. The island's memory turns (after the betrayal) [G]

- Memories already stored (remember68, people16 `mem`) are re-read darker. The goat she left on Day 2 comes back as
  "She always threw at things she didn't want." Oren's question at the third-morning supper becomes his proof.
- Warmth may stay high in those who loved her, but trust falls to its floor and stays: the "loves her but can't trust
  her" state from ISLAND-PEOPLE.md becomes permanent for family.
- They act on it: doors barred at dark, food left on the step instead of a place at the table, children kept away.
- The village will not offer the repair rite (section 7, mato oput: both sides must be willing).

## 6. What is built now (Kaisola) and what is later

Built [S, the repo]:
- 055zzzy records each kill in `prep16.hunt16.kills` as `{kind,x,y,z,h,st}`. `st` is `'dead'` (left where it fell),
  `'lost'` (a lame goat that got away to die), `'home'`, `'carried'` or `'dressed'`. Dressing leaves the guts; that is
  not waste.
- Walking 40 m from a `'dead'` kill gives her the first-crack thought, once.
- The third-morning supper: Oren found a left goat ("Keremi thunsilsen. Tolesaali molilsen. Hensi?"); people16 moves
  (Oren trust −0.5, respect −1.5; Ralena warmth −1 for two or more; Tobin for a lizard; Oren for a lost one).
- `remember()` notes it for Mateo's time and writes `event71('hunt16',{kills,home,left,lost})`.

Later, not built:
- [G] When the unraveling properly starts (her first Castilian kill), read `hunt16`: each left goat adds about 0.02 to
  `d`, a lizard 0.01, a lost goat 0.01. A seed, not a stage. Kills she carried home add nothing.
- [S Jessie, §8 item 7] Her harsh acts in the three days seed it too, less than a left kill (about 0.005 each [G]).
- Everything else in this doc.
- Kaisola changes nothing more: Jessie's rule 2 keeps the three days as seeds only.

## 6b. The build: UNRAVEL16 (`source/main/055zzzzc-unravel.js`, `HH.unravel16`), started 21 Dec

[S Jessie, 21 Dec, after the call]: "No, do all of it." Where the rest went: selling, in the hunt
(docs/LISUNA-OPEN-HANDOFF.md, "Hunting"; the toolkit in LISUNA-OPEN-DAYS §2d); the eye's colours
(STALKING-EYE-SOURCES.md); animals rotting (CANARY-YEAR.md, "The dead"); test status and next steps
(docs/HANDOFF-LIVE.md). Open questions: section 8, item 10.

Built:
- **The hidden value** `d` 0..1 on `story.unravel16` (optional save field). Never shown.
- **Stages and cards.** Stage from `d` and the counts:
  - Kosvu at d ≥ .005;
  - Humen at d ≥ .15 after a person killed, or d ≥ .3 without one;
  - Silvu at d ≥ .45;
  - Olsamel once betrayed;
  - Loska once betrayed and (her mother, or 300 people, or 600 animals).

  The card shows once, the first time, centred in Georgia like the part names. Climbing back shows only in her thoughts.
- **Three separate Ash counts:** `n.people`, `n.animals`, `mother`. People never add to animals and the other way
  round.
- **The need rule, one rule for the game** (moved here from the eye):
  - need is her hearth (4 in the three days; +1 when `story.child16`) × 2,000 kcal × 48 h;
  - a kill past need counts toward the 600 and pushes `d`;
  - a kill left, lost or sold always counts.
- **Selling counts against her.** At Dara's door +.02; with the Castilians +.03.
  The trade screens are `HH.trade16` (055zzzzd), from Jessie's design. The scene, with branches on The Sisters (Tavi and
  Hesa at the watch by the landing), is scripted in docs/scripts/lisuna/day-02/the-trade/.
- **Keilan sharing.** A kill carried home is cut by her mother and Willa. It is food, and giving it up pulls `d` back
  a little.
- **The supper says what her people saw:**
  - a sale to Dara, and Mother sees the goat never reached the flat stone;
  - a sale to the Castilians: "The island isn't ours to sell, kivo";
  - her stage: "Kivo, molo" at Humen; no taste at Silvu; "Hai aane?" from Olsamel on.
- **Extinction on her island.** If every goat of the band, or every tesumal, dies by her hand, it is marked extinct,
  pushes `d`, and she says so.
- **Grounding:** sharing a kill; shielding the lamp for Aulinai. Nothing heals after the betrayal; the floor holds.
- **People killed.** `combat:kill` with her as the attacker sorts the dead:
  - her mother, by `orig.ralena`;
  - kin, by `native63`;
  - otherwise a Castilian, with extra weight for fleeing or asleep.
- **Shows in:**
  - her aim: it shakes at Humen for 20 s after a kill, and is steadier from Silvu;
  - her rig: she looks back once at a left kill, and her hands shake at Humen;
  - a heartbeat after a person killed, at Kosvu and Humen, and nothing from Silvu on.

API only, for chapters not built yet:
- `betray()`;
- `raid(kind,n)`;
- `harsh()`;
- `kind()`;
- `tell()`;
- `killed({who})`.

None is wired to a scene, because the scenes do not exist.

Still to build here [G]:
- Pose layers for Cold (still, gaze held) and Unkept (stops at the door).
- The dream that breaks sleep (SLEEP65) in the main game. In her act the second night after the bite now breaks with the
  bite as a dream, and at home Ralena's hum grounds her (055zzzzv, docs/BITE-NIGHT.md, 23 Dec).
- The village going quiet as she comes near.
- Ralena's hum stopping after the betrayal.

## 7. Real-world grounding

Read through abstracts, summaries and secondary pages in this pass, not the full texts (gap). The PubMed page could not
be fetched from this session.

- [S] **Moral injury.** Litz et al. 2009, "Moral injury and moral repair in war veterans: a preliminary model and
  intervention strategy", *Clinical Psychology Review* 29(8): 695–706 ([PubMed](https://pubmed.ncbi.nlm.nih.gov/19683376/),
  [PDF, Litz lab](https://sites.bu.edu/litzlab/files/2023/04/Moral-injury-and-moral-repair-in-war-veterans-Litz-2009.pdf)).
  Potentially morally injurious events are acts of perpetrating, failing to prevent, bearing witness to, or learning about
  acts that transgress deeply held moral beliefs; moral injury is their lasting psychological, biological, spiritual,
  behavioural and social impact. The paper argues PTSD treatment alone may not reach it, and proposes repair. That
  definition is still central ([2025 review, PMC10120471](https://pmc.ncbi.nlm.nih.gov/articles/PMC10120471)); later work
  has narrowed and debated it ([Litz 2019](https://sites.bu.edu/litzlab/files/2023/05/Journal-of-Traumatic-Stress-2019-Litz-Introduction-to-the-Special-Issue-on-Moral-Injury-Conceptual-Challenges-.pdf),
  [VA MIRECC](https://www.mirecc.va.gov/visn17/moralinjury/research.asp)). Gap: the model's exact parts and its repair
  steps were not read in the full text.
  - [G] Why "biological, spiritual, behavioural and social" matters here: it is the reason this shows in her body, her
    thoughts and her people, not as one stat.
- [S] **Betrayal.** Jonathan Shay (*Achilles in Vietnam*, 1994) coined the term; his narrow definition is a betrayal of
  "what's right" by someone holding legitimate authority, in a high-stakes situation
  ([summary](https://en.wikipedia.org/wiki/Jonathan_Shay), secondary; [NPR interview](https://www.npr.org/transcripts/165663154)).
  - [G] Lisuna's beat turns it around: she is the one who betrays. Her people carry Shay's kind of injury; she carries
    Litz's. Both at once is Jessie's rule 1.
- [S] **Killing and the mind.** Maguen et al.: of 2,797 soldiers back from Iraq, 40% reported killing; killing
  predicted PTSD symptoms, alcohol misuse, anger and relationship problems after controlling for combat exposure
  ([UCSF 2010](https://www.ucsf.edu/news/2010/02/98269/killing-iraq-combat-linked-ptsd-alcohol-abuse-other-problems)).
  In Vietnam veterans killing went with PTSD, dissociation, functional impairment and violent behaviour
  ([VA Research Currents](https://www.research.va.gov/currents/fall2013/fall2013-4.cfm)); a qualitative study of 26
  veterans found it can damage self-image, relationships and spirituality
  ([UCSF 2016](https://www.ucsf.edu/news/2016/12/405231/killing-war-leaves-veterans-lasting-psychological-scars-study-finds)).
  The authors say the studies were not built to show why, and need replication.
  - [G] Anger, numbness and pulling away from family are the stage signs; she is not "mad", she is hurt.
- [S] **Grossman, with care.** *On Killing* (1995) argues for an innate resistance to killing, leaning on S.L.A.
  Marshall's "ratio of fire". Spiller (1988) questioned whether Marshall did that research
  ([PDF](https://www.gwern.net/doc/history/s-l-a-marshall/1988-spiller.pdf)); Engen (2008) calls Grossman's reliance on
  it a serious shortcoming and finds the resistance "neither simple nor consistently demonstrable"
  ([Canadian Army PDF](https://www.canada.ca/content/dam/dnd-mdn/army/lineofsight/articleimages/2023/03/16-engen-eng.pdf);
  [book summary](https://en.wikipedia.org/wiki/On_Killing)).
  - [G] So we do not build a "she can't make herself do it" mechanic as if it were fact. Steady hands in Cold are a
    story choice.
- [S] **Being taken back, or not.** Betancourt et al., former child soldiers in Sierra Leone: stigma went with weaker
  family and community acceptance; family acceptance went with less hostility, community acceptance with more adaptive
  behaviour ([Soc. Sci. Med. 2010](https://econpapers.repec.org/RePEc:eee:socmed:v:70:y:2010:i:1:p:17-26)). Followed into
  adulthood, about 10% stayed highly stigmatised with worse mental health; inclusion and family support helped the rest
  ([NICHD 2019](https://www.nichd.nih.gov/newsroom/news/061819-former-child-soldiers)).
  - [G] Family kindness grounding her (Jessie's rule 4) has real support. After the betrayal she joins the group that is
    never taken back.
- [S] **A repair rite and its limits.** The Acholi *mato oput* (Uganda): the one who killed admits it, asks the victim's
  clan for forgiveness, and pays (sometimes a goat or a cow); elders set it; both clans must be willing; it ends with a
  shared bitter drink ([ReliefWeb](https://reliefweb.int/report/uganda/uganda-traditional-ritual-heals-communities-torn-apart-war)).
  Many asked for a full accounting first, and some called the forgiveness superficial
  ([The New Humanitarian](https://www.thenewhumanitarian.org/report/91019/uganda-former-lra-combatants-struggle-for-forgiveness));
  a 2023 study doubts it fits mass killing ([Cogent Soc. Sci.](https://doaj.org/article/b3a001db9eaf482e9e9916cf40da2d27)).
  - [G] A Keilan rite for *aanve* (a debt to the dead) could be the "telling" pull back: confession, a goat given, Willa
    presiding. Invented for the Keilan (a fictional people); not a claim about the Guanches.
- [S] **Cleansing after killing even an enemy.** The Navajo Enemy Way is a multi-day ceremony for warriors home from war,
  against the harm of the slain's ghosts, still held for veterans
  ([summary](https://en.wikipedia.org/wiki/Enemy_Way), secondary; [American Indian Magazine](https://americanindianmagazine.org/node/469)).
  - [G] Supports Jessie's rule 3: killing Castilians, the enemy, still costs her.
- [S] **Respect for the kill.** Rock Cree hunters keep detailed rules for butchering, eating and disposing of bones
  (Brightman, *Grateful Prey*, 1993, via [a textbook summary](https://elon.io/learn-anthropology-1e/lesson/18.2.3-a-case-study-rock-cree-hunters)).
  Gap: that waste itself was taboo was not confirmed. [G] The left-goat seed rests on Jessie's decision, not on this.
- **Gaps:** no source found on how the islanders of the Canaries treated a killer within the community (homicide,
  exile, compensation). Abreu Galindo and Espinosa need a direct read before any Keilan custom is said to echo them.
- **Games to study (not yet researched):** Spec Ops: The Line (the lead's look and lines harden), Hellblade (inner state
  without a meter), RDR2 (how town folk treat a known killer). Write up what we take before building.

## 8. Open questions for Jessie

1. **The betrayal: ANSWERED by Jessie, 21 Dec.** "It's not like a specific moment. It could happen throughout the game
   depending on how the player plays, but it should be her basically making deals with the Castilians without her
   people. Like basically her speaking for them." So the point of no return is not one scripted beat. It is
   player-driven: the first time she makes a deal with the Castilians on her people's behalf, without them. Until then
   she can be pulled back.
   **Jessie, later the same day: how big the betrayal is decides it.** "If she gives up the location and they're already
   being persecuted, then that is a point of no return. But if it's just something small, they're all gonna look down on
   her, but it's not necessarily like she can't go back from it." So:
   - **A grave betrayal** (giving up where her people are while they are being hunted, and anything of that weight) is the
     point of no return.
   - **A small deal or betrayal** costs her people's view of her (respect and trust fall across the village) but can be
     come back from.
   [G] Still to design: the list of deals by weight (a little information, trade, a truce, water, ground, a person, a
   hiding place).
   **Jessie: it is optional, and it pays.** "She doesn't have to betray the people. That's just an option depending on how
   the player plays. She could make deals with the Castilians, and she's not doing it for no reason: she's doing it for
   money and for power and all of that. But she doesn't have to be like that. That's just the way the story could go."
   So every deal offers a real reward (Castilian coin and goods, protection, standing, power over others), and the
   temptation is the point. The betrayal path is one way the story can go, never the required one.
2. **Can a player avoid it? ANSWERED by the same reply.** Yes. It depends on how the player plays, so a player who never
   speaks for her people to the Castilians stays reversible to the end.
3. **Killing her own people: ANSWERED by Jessie, 21 Dec. It is its own point of no return.** "That's literally her family,
   the people, that's her people right there. She shouldn't be killing them." So there are two separate lines she cannot
   come back from: a grave betrayal, and killing one of her own people (later chapters only; never in Kaisola).
4. **Who she can confide in: ANSWERED by Jessie, 21 Dec.** It depends on each relationship. "If the relationship is up
   high enough, then she should be able to confide in them." The player can be kind or cruel to anyone. At the start of
   her three days her people already think well of her, and it only drops if the player is cruel ("if you're a fucking
   asshole"). A player who stays at least decent keeps those doors open.
   [G] So: anyone whose view of her is high enough is someone she can tell (people16 warmth and trust over a threshold).
   Telling is what pulls her back; it costs nothing extra on its own.
5. **After a point of no return, who still loves her: ANSWERED by Jessie, 21 Dec. Only her mother.** "Her mother's the
   only one that is going to be able to see her the same. Everybody else, they're close to her because they're her
   people, but they are not necessarily related. They have no connection to her besides the fact that this is the one
   that betrayed them." So Ralena keeps her warmth (her trust may still fall; that is hers to play). Everyone else turns,
   including the people who loved her most.
   **Jessie, on the voice call later on 21 Dec: the mother has a limit too, and she says so more than once.**
   - **Several confrontation scenes, escalating.** Early: worried, asking questions. Middle: pleading, or furious. Last:
     she walks away.
   - **What fires them:** the story's milestones are the backbone (first Castilian kill, a deal, a point of no return),
     plus specific acts as extra triggers: killing someone Ralena knew, killing one of the tribe. "Yes, I love that."
   - **A hidden final threshold:** about fifty kills, which must include her own people. Past it, Ralena finally gives
     up on her. Never shown on screen. [G] Fifty is Jessie's rough number; tune in play.
   - [G] So item 5 holds until that line: after a point of no return only Ralena still sees her the same, and after the
     threshold not even Ralena does.
   - Not built. Gaps: the scenes' lines, where each happens, and what "gives up" looks like in play (the door, the
     lamp, the hum stopping) are still to write.
6. **Eagle Eye's colours: ANSWERED by Jessie on the voice call, 21 Dec.** The eye does follow her.
   - **Her own people** (family, the village): white. They shift to red if she starts killing her family. All at once,
     or person by person, is **not decided**.
   - **Animals:** "most animals should be outlined in white for now", to show her connection with nature. If she starts
     killing them like crazy, that changes and they go red.
   - [G, proposed on the call, Jessie did not confirm] The animal shift is gradual and forgiving: hunting for food does
     not count; killing for no reason (a kill left where it fell, a lame animal lost) or many kills in a short stretch
     tips it; it fades back while she only kills what she eats.
   - Castilians and other strangers stay red as now.
   - **Built (21 Dec):** the animal half, in 055zzzz-stalk-eye.js, reading the hunt's own kill record
     (`prep16.hunt16.kills`). The kin half needs her to be able to kill her own people, which only later chapters allow,
     so it is not built: the eye has nothing to read yet. See docs/HANDOFF-LIVE.md.
7. **First-three-days harsh acts: ANSWERED by Jessie, 21 Dec.** "Yes, but not as significant." Sharp words, a shove,
   the lamp left dark on night one seed it too, but each counts for less than a kill she leaves. (Her first answer was
   "Only the left kill for now"; she then changed it to this.)
   - [G] Weights when the unravelling starts reading the three days (section 6, "Later"): a harsh act about a quarter
     of a left goat (~0.005 against 0.02), from what people16 already records. Seeds only; Kaisola still changes
     nothing more (rule 2). Not built: there is nothing to read them yet.
8. **Stage names on screen: ANSWERED by Jessie, 21 Dec.** "The player should know and see the consequences of her losing
   her mind", then: "Add 4 stages, a fifth if you're like actually insane but have it hard to unlock." So four named
   stages shown as cards, and a hidden fifth (section 2, "Named on screen"). The consequences show indirectly as well.
   Open: the card names are proposals; what the fifth stage does in play.
9. **NEW from Jessie, 21 Dec: a route where Lisuna ends up with Mateo (one ending, not every ending).** Not decided yet.
   This item was rewritten after reading the Game Bible and the Mainland Peoples brief (docs/briefs/). The first
   version guessed; this one cites.

   **What the canon already has** [S, Game Bible v1.10 and Mainland Peoples brief; code as noted]
   - **Keistila** "(Jessie's word: Keilan + Kastila)": children of an island hearth and a Castilian one. Islanders say
     *tavikeila*, "of two hearths"; the friar's book writes *mestizo*. "Keistila are counted as two hearths, not half."
     They "call themselves Keistila and laugh at the friar's word when the watch is gone." Jessie typed it *Keistela*
     on 21 Dec: the spelling needs confirming.
   - **None of the new peoples exist in the founder's game.** "They take a generation to grow." Children born then "dress
     by their parent's people". On the heir's first day the Keistila wear the mixed dress and speak Tolvaana first.
   - **The heir's time already offers a Keistila heir.** On the Dark Path the heir is "a daughter or a son; settler-born
     (mother Teresa Lugo, from the ships) or of two hearths (a Keilan mother, so the heir is Keistila)". The menu text
     (041-outlaw, HR3_START) reads: "Her mother is Keilan, and married him by her own choice." The mother is not named.
     The founder is Mateo, so Lisuna could be that Keilan mother.
   - **A forced wife already exists on the Dark Path** (030-buildbook `forced116`; 036-home-arrival): "The forced wife is
     the heir's mother now: she is untied and stays as the widow of the house." The years panel says she "raised [the
     heir] in the house she was carried into". A captive who trusts him (60+) can be cut loose and asked to stay; if she
     stays, "That was mine to decide." So both of Jessie's branches have a frame already: by her own choice, and taken.
   - **The Keistila as they see themselves** (119.9): "Tavikeila centres Castilian life: church, name, law, a Castilian
     match, the Book. Keilan things are ornament ... Anxious about their standing, they are harder on the Bigbaka than
     the Castilians are." Isabel Wren goes inside when the others talk that way. This is Jessie's "worse than a
     Castilian" idea, already canon toward the Bigbaka.
   - **Mixed children's dress** (Mainland brief): "Dressed by the household that raises them; a Keilan mother's hearth
     dresses them island." A Lisuna who wears Castilian clothes would raise a child dressed Castilian.
   - **Faith:** the law book sets forced baptism; under it "the friar may come to ask". Tavikeila keeps "a cross on the
     gable and a kaisola lamp at the door, both faiths".
   - **The real name:** in the heir's time Gil can tell the heir "Mateo Arnal, not Álvaro de Lerma".
   - **How it happened in the Canaries** [S per the brief: Baucells Mesa; Miteva 2024]: "through work and marriage over
     generations, an ethnic identity turned into a class".

   **What the story files say about Lisuna and Mateo themselves.** Nothing romantic is written anywhere. See the list
   above: the landing look, the attempt on his life, the knife, the push toward the Pale One, the shared breath in the
   score.

   **Jessie's direction on the voice call, 21 Dec** (from a speech recognizer, so wording can be off; marked where she
   did not confirm). The full late-story plan now lives in docs/plans/LATE-STORY-ROUTES.md.
   - **Where it sits:** late, "when the story's about to end", in a later chapter. Not in Kaisola, not early.
   - **Opt-in only.** "She's not the killing mother unless you specifically play in that playthrough... make her evil."
     On that path "she kind of has to be evil". Only on that path, and only if the player chooses it.
   - **The route:** she is cast out after killing many, her own tribe among them. She helps Mateo and the Castilians
     take the island. He knows she is the one who tried to kill him.
   - **Converting:** she converts willingly, wears Castilian clothes, and repeats Castilian talking points ("they were
     just not civilized enough"). **Parked branch:** she is captured and forced to convert.
   - **The other late route:** she helps her own people and drives the Castilians out (resistance). Whether that is a
     full win, partial, or only a delay is **not decided**. "We could write a lot on this."
   - **The heir** can be hers with Mateo, or with someone else. A Lisuna and Mateo child is "a big introduction on the
     Keistila people". Whether the heir comes through play is "interesting, but we just don't have enough on Mateo yet".
   - **The heir reads her state:** steady and proud if she kept her culture; miserable if forced; seemingly content if
     she chose.
   - **The heir learns the truth** from other people, or by meeting people of her old tribe by chance. They show a mix of
     bitterness and curiosity.
   - **A willing convert's child is prejudiced,** "even worse than a Castilian" (canon already says the Keistila are
     harder on the Bigbaka than the Castilians are).
   - **Pretendian ground:** to avoid. [G, proposed on the call, not confirmed] The heir can earn respect from her old
     people but never gets the identity automatically.
   - [G] The canon frames above carry almost all of this. The work is to make Lisuna the named Keilan mother on this
     route, and to give each of her three states (kept her culture, chose, taken) its own look and lines in the heir's
     time.

10. **NEW, still open after the call (ask one at a time):**
   - Kin outlines: all her people turn red at once when she kills one of them, or person by person?
   - The resistance route: a full win, a partial one, or only a delay?
   - The new middle chapter (between the arrival and the heir's time): its name.
   - "So you can no longer skip the heir time. Like before." Does that mean removing the title's Heir's Time button
     (built in 041)? Unclear in the transcript; **to confirm before touching code**.
   - Is Lisuna the Keilan mother the heir's-time menu already offers?
   - The Keistila spelling (*Keistila* in the Bible; *Keistela* as typed on 21 Dec).
   - What the betrayal beat is: the scene that calls `betray()` (section 6b).
   - What Ash changes in play beyond the card.
   - Confirm the trades: cord from Dara, a knife from the Castilians (built as [G]).
