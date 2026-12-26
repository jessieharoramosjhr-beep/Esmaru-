# The Hungry Men: Lisuna can feed the crew

Jessie's optional mission, proposed and decided on 24 December 2026. **The mission is started and unfinished: see `docs/HUNGRY-MEN-HANDOFF.md`.** The mechanics under it
are. This is the design record: her decisions in her words, what is settled, what it costs, and what is still open.

Script package: `docs/scripts/lisuna/open/the-hungry-men/`.
Mechanics: `source/main/055zzzzzn-shepherds-pole.js`, `055zzzzzo-bone-blade.js`, `055zzzzzp-dosed-food.js`.
Research: `docs/SHEPHERDS-POLE.md`, `docs/COOKING.md`, `docs/PALE-BITE.md`.

## 1. The idea, in Jessie's words

> "I want to make an optional mission where lisuna can poison the crew, either with poison to kill someone or using
> uncooked pale meat to turn the people. I want it to be like in the days where she's stalking them she over hears how
> hungry they are and takes advantage, she does down to the caves when she knows she can find a feral pale one, chops it
> up to cook (not fully lol)."

And then, on the shape of it:

> "Make it one mission where she can choose to poison them in different ways, either poison water, add raw pale meat to
> water, cook for them etc."

> "I want lisuna to have multiple routes of poisoning and depending on where she chooses will decide on which crew
> member gets infected."

> "Yes it makes the gameplay more dynamic and based on players choices."

One mission with several doors, which is the pattern `piece05ApplyMethod` already uses in `020-piece-04.js` for the
founder's death (poison, pale, quiet, trap, landing, each with its own witness weight and its own memory).

## 2. The rules this mission may not break

These came out of her answers on 24 December and they are the whole frame.

1. **One mouthful, one man.** Jessie: *"95 percent but only one person ingest it and turns (canon)."* The sickness still
   kills about nineteen in twenty (`PALEBITE16`, `docs/PALE-BITE.md`) — that number does not move. But a dosed vessel
   infects exactly one person, the first to swallow it, and is spent. `DOSE16` enforces this: `taste` finds the first
   untaken mark, uses it, and removes it. The mission is not a massacre and must never read as one.
2. **In water or in food, it is flesh.** Jessie: *"yes if it's put in water or food it's flesh so."* So it travels by
   med71's **existing flesh route** — `applyExposure71(..., 'flesh', ...)`, one of the four routes med71 already has.
   Nothing new is invented, and crucially **nothing changes island-wide**: a Pale body lying in a river still infects
   nobody. Only swallowing the flesh does.
3. **Turning is dying.** Jessie, 18 December: *"When you turn pale, that means that you did die."* Nobody changes while
   they are alive. Swallowed, the course is faster than a bite [S Jessie, 24 Dec: *"Ok yes ingestion is faster than a
   bite"*]: about sixteen hours raw, about twenty-seven seared, against the days a bite takes. He sickens, dies, and
   gets up six hours later at night (`rise72`). So the mission's outcome is a funeral, then a monster, then a camp that
   blames the village — all of it inside a day or two, not a week.
4. **Cooking it properly ruins it.** `docs/COOKING.md`: cooked through, Pale flesh heals; seared, "red at the bone", it
   does a little of both; raw it infects. "Not fully" is the whole instruction, and `DOSE16.mark` refuses a portion that
   was cooked through.
5. **She can fight, and she is still right to be afraid.** Jessie: *"she should be able to fight, she's 18, was taught to
   fight by her people"*, and *"the reason she's so scared is because she had heard the story, he father also could fight
   like crazy, and also these men are armed."* Her father is Avela, who could fight and was killed from behind and eaten.
   Being able to fight is not the same as being able to win, and the mission must not make her brave by making them weak.

## 3. The three doors, and who each one reaches

| Door | Where | Who takes it | What it costs her |
|---|---|---|---|
| **A. The jug** | The spring path, mornings 2 and 3, where the dirt already goes (`055zzzt-water-party.js`) | **Gil** or **Battista** — whoever drinks first | The least exposure. She is never in the same place as the drinking |
| **B. The bowl** | The landing, where Diego runs the Castilian trade (`055zzzzd-trade.js`) | **Diego**, unless he gives it away | She has to stand there, lie in one word of Castilian, and be thanked |
| **C. The pot** | The camp's banked fire, after dark, past the watch | **Samuel** or **Arkaitz** | The stealth. Being seen fails the mission and retries, with a skip after three |

**[S Jessie, 24 Dec 2026: "Yes the intel she picks up."]** The intel she has gathered decides whether she gets the man
she aimed at. The plan holds or falls apart, which is the same grammar as the Day 3 attempt. Built into `DOSE16`:

- One piece of intel per door, earned by the shadowing she already does: `prep16.intel.drinksFirst` (who lifts the jug
  on the spring path), `.eatsFirst` (who takes the bowl at the landing), `.potFirst` (who is first at the camp pot).
- `DOSE16.whoTakes(what, roster, aimed)` returns the man she aimed at **only** if she has that door's intel and he is
  on the roster. Otherwise she is guessing and the roster decides — Diego hands the bowl to Arkaitz, the wrong man
  lifts the jug.
- Intel for one door buys nothing at another: each wants its own watching. That is what makes the three days before the
  act worth playing, and it means a player who rushes it kills somebody they did not choose.

## 3b. The man who takes her down [S Jessie, 24 Dec 2026]

> "I also want one of the men to tell her about the caves, take her there and go in with her, he's the one that tells
> lisuna what the flesh could [do], she asks him how he knows and he looks ashamed and embarrassed."
> "And in the mission you follow him, he knows the whole cave system or at least a lot of it, then they encounter a
> pack of feral pale ones and have to fight."
> "Essentially his shame should tell you he has killed before, you just don't know who."
> "Them being down there is very frowned upon because that is their ancestors."
> "It'll be different because Lisuna and the man have experience fighting them."

**He is Oren Clay, 32, of the Reed House** — Lisuna's own house. Not invented: `cast.json` already built this man. What
he carries is *"what was really inside the coat at the church"*; his one personal goal is *"Never have to say aloud what
the coat held"*; his `gestureStyle` is **guarded**; his boundary is *"He will not carry a body for a settler"*; and
`docs/CINEMATIC-EMOTION.md` has **"Oren keeps Oswin fed from his own arm"** and *"I kept it dry, Osi. Every night."*
A man who has been feeding a Pale one he loves knows what the flesh does, and knows the caves, because of where he has
had to go. The question "how do you know the tunnels?" and the question "how do you know what the flesh does?" have the
same answer, and he will not give it.

- **The shame is the information; the name is not.** He has killed somebody. Nothing here or anywhere else says who, and
  no later scene answers it. If the player goes digging — the church, the coat, Kellan's two counts — they find people
  who will not say. That is the intended end of the thread.
- **It plays in performance, not in words.** She asks; he looks at his hands, at the coat, anywhere but at her, for four
  or five seconds with no music and no prompt; then *"I'm not going to tell you."* Flat, not defensive, not hard.
- **A caution for Jessie:** this reading commits the coat at the church to having held meat. If she already has another
  answer for the coat, the guide can move to **Soren Moss, 86** — whose sheet literally says he carries *"the inland
  paths and the hollow where the Pale shelter"* — though at 86 he cannot fight the pack, or to **Bram Vale, 50**, the
  roadman who knows the way across the island. Oren is much the best of the three and the only one the shame fits.

### Two things he has, and only one of them is hers [S Jessie, 24 Dec 2026]

> "I want this to [be] a choice tho, he also has poison, so you could ask him for poison in exchange for a favour, or
> you could go down to the caves with him."

One man, two doors, **one per playthrough**. He is not a shop.

| | **Ask him for the poison** | **Go down with him** |
|---|---|---|
| What she gets | Cardon latex | Pale flesh, cut herself |
| What it costs now | A favour owed to him | Blood, risk, and a trespass on her own dead |
| What the man dies of | Poison. One funeral, nothing to find | The sickness. He dies, and then he gets up |
| What she learns about Oren | That he has killed somebody | That he has killed somebody |

- **The poison is cardon** — *Euphorbia canariensis*, caustic latex, and per `docs/PLANTS.md` the one green thing on
  this island that goats leave **almost ungrazed**. He never names the plant. He says *Keremili ko ma molotha*, "the
  goats don't eat that", and that single line is both the poison and the whole explanation of how a herder knows it.
  Nothing was invented for this and no new Keilan word was needed.
- **He will not let her think it is the kind option:** *Ta heimes ma hentonka*, "he won't die quietly."
- **The favour is small on purpose** [S Jessie, 24 Dec: "Keeping quite or chores"]. The goats, the water, all of it —
  or just say nothing, and he never specifies what about, which means all of it. He is not extracting anything
  dramatic. He is quietly making her part of his days, and she will not notice what that means for weeks.
- **The shame happens on both routes.** Ask for the poison and she still asks how he knows, still gets four or five
  seconds of nothing, still gets *"I'm not going to tell you."* `oren_hungry_08` is one take used twice. A doorway in
  daylight instead of a cave with blood on both of them: same information, different temperature.

### Skipping the caves is a loan, not a discount [S Jessie, 24 Dec 2026]

> "If you want to be lazy and skip the caves, you're gonna have a much harder time when you have to go down again,
> combat with pale ones, you won't be as close to Oren."

This is what makes the choice honest, and it is better than paying the two routes out differently. The cave sequence is
not optional content a player misses: it is **where Lisuna learns to fight the Pale and where she and Oren become
close**, and the late story takes her underground either way (`docs/THE-CALLING.md`: the cave gives everyone back, and
someone who loves you has to call you home).

So the player who took the poison reaches the later descent having never fought a Pale beside someone who knows how —
no three rules, no second pair of hands, no idea which way a starving one breaks — and reaches it with a man who stayed
a neighbour: *Ne si ma hokonka*, "I'm not carrying you", his own boundary turned on her without cruelty.

**Lisuna then fights the Pale the way Mateo does, and for the same reason: she never learned.** Competence stops being
a trait of hers and becomes something the player earns or does not. Three profiles, one enemy: Oren-taught Lisuna,
untaught Lisuna, Mateo.

**And it does not rest on a forced descent** [S Jessie, 24 Dec: "There['re] still pale ones on the top part of the
island too lmao so it's not like it's useless"]. I had flagged this as the condition the whole idea hung on, and it
isn't one. The Pale are not only underground: night danger is already an open-days activity (section 3.7 of
`docs/plans/LISUNA-OPEN-DAYS.md` — voices at the door, `055zj` Pale encounters, PALEBITE16), and the open days already
count *knowing how the Pale move at night* as a Day 3 payoff.

So the debt comes due wherever she is. Caves by day, the slopes and the doors by night. A player who took the poison
meets their first Pale alone, in the dark, above ground, with nobody calling the three rules — which is worse than
meeting one underground with Oren, and needs no scripted descent to force it. **The tax is ambient.**

### How fast it kills [S Jessie, 24 Dec 2026]

> "Ingestion is faster than a bite."

| | Incubation | Symptoms | Total |
|---|---|---|---|
| A bitten villager (med71's own numbers) | 24 h | 72 h | 4 days |
| **Dosed raw** — wrung into the jug | 4 h | 12 h | **~16 h** |
| **Dosed seared** — the half-cooked bowl | ~7 h | ~20 h | **~27 h** |

Dosed at breakfast, dead by dark, and up before dawn (`rise72` gives him six hours). The half-cooked bowl takes a day
longer because red-at-the-bone is a smaller dose, so **the door changes the tempo as well as the man**. Everything else
holds: the same stages, the same lines, the same nineteen in twenty, and the player's own course is untouched.

Built in `DOSE16` by wrapping `courseTimes72`, the same way PALEBITE16 already wraps it for the player's bite.

### Going down is a trespass

The caves hold the island's dead, and the feral Pale sheltering in them **are the ancestors** — the ones who came home
unnamed and uncalled (`docs/CAVES.md`; the cave spine: the cave gives everyone back, and someone who loves you must call
you home by your true name). Keilan has the words for exactly this: `kero`, ancestor; `vastan`, the Keeping, the duties
between the living, the dead and the land; `aanve`, a broken Keeping, a debt to the dead. Nobody in the village would go
down there. The scene must feel wrong before a blow is struck, and killing one must land as what it is.

### The pack: the player's first real Pale combat

Not a scripted scare and not one starving Pale asleep in a shaft of sun — a pack, in the dark, in a chamber with three
ways out. **The lesson is taught by two people who are already good at it.** Oren calls the three rules across the
chamber while they are being used, and every one of them is a thing he should have no way of knowing:

| Rule | Keilan | Why it damns him |
|---|---|---|
| Watch the eyes | *Ainul theke. Ta aikonka.* | Knowing which way a feral one breaks takes practice |
| Never alone | *Aansa ma veken! Tavi veken!* | He knows the number, which means he has been outnumbered |
| Go for the bone | *Aho kesa. Mave ma kesa.* | Nobody is taught this. Somebody learned it |

**The tutorial is the evidence.** Lisuna is competent too — Ivo taught her, the pole has the longest reach in the game,
the bone knife is for afterwards. Neither of them is frightened of the fighting. They are frightened of where they are.

### Mateo's version is harder [S Jessie, 24 Dec]

> "Mateo should have difficulty in his mission it should be harder to show that he's never done it before."

Same enemy, two difficulty profiles, and **the difficulty is the characterisation**. Lisuna's cave fight reads as fluent
and awful; Mateo's first Pale reads as clumsy and much worse — slower recovery, a shorter reach, no second pair of hands
calling the rules, and no idea which way it will break. The player meets the Pale competent and then has to meet them
incompetent. This is a rule for Mateo's missions generally, not only this one; see `docs/MATEO.md`.

## 4. What killing each man costs the story

Jessie: *"Only Mateo"* is unkillable. Everyone else on the crew can die here, and some of them take a whole branch of the
game with them. This list is so she can see the price before anything is built.

- **Gil (36).** The most expensive. Killing him deletes: the marriage he forces, and so **the sisters' branch entirely** —
  Jessie's own reading, *"without Gil forcing the marriage, they choose to stay as they've always lived, they don't meet
  lisuna so have no reason to leave"*, which closes *Two Steps Out*, *What You Paid For* and Hesa's death; Gil's debt; and
  the heir's-time reveal of Mateo's real name, because the man who knows it is dead. It also produces the best beat in
  the mission: *Four Men* still fires, armed men still come up the slope, Tobin Moss is still taken — and **Mateo has
  nothing to own up to**, because he did not do it. An innocent man hangs and only the player knows why.
- **Diego (52).** The worst one to choose, and the script never says so. He came to find his father, one of the six men
  abandoned on Ash Vale fifty years ago — which is to say, one of the first Pale. He dies, rises, and the thing his son
  came looking for is what his son becomes. He is also the only Castilian who is kind to her.
- **Samuel (46).** The physician, the only man on the island trying to understand the sickness. Kill him and nobody
  works out what happened — which is safer for her and worse for everyone. Keep him alive and *"Alguien le dio de comer"*
  sends the camp up the slope.
- **Battista (42), Arkaitz.** Trade, ships and the watch. The cheapest deaths, and the least interesting.

## 5. What it costs her at home

- **Nessa Clay (32)** taught her the knife and is *Silonai*, from *silo*, to hear: the keeper of secrets and a hide maker
  who has scraped skins since she was a child. She sees what is on the blade. She says nothing and keeps it, and that is
  not a kindness: *Si aanve hokatha* — you are carrying a broken Keeping, a debt to the dead.
- **Ivo Reed (32)** taught her the pole. Arkaitz already *"respects Ivo's staff more than he admits"* (`cast.json`).
- Jessie picked neither by name — *"You pick, I want a man and woman to have taught her"* — so these two are a proposal,
  chosen because the cast file already made them the right people.
- **Ralena** hands her the idea without knowing it, translating a complaint about biscuit: *Thusan talo huse kuthetha*,
  a hungry man takes everything. She means the goats.
- **`scapegoat72` / `markMissing71`** already make the camp blame Keilan households. The village pays for this.

## 6. What is built, and tested

| Module | What it is |
|---|---|
| `055zzzzzn-shepherds-pole.js` POLE16 | The lanza: crossing a barranco, riding a drop down the shaft (both PK119 moves), 3.4 m reach, a point that kills, and it can break. Research and the named gaps: `docs/SHEPHERDS-POLE.md` |
| `055zzzzzo-bone-blade.js` BONE16 | Her carved bone knife, `ivuus16`. Tool type `dagger`, so COOK16's `cutPale` takes it. Hers, not crafted |
| `055zzzzzr-her-safe-house.js` SAFE16 | Her house is her safe house. The pole lives on one spot outside her door; Aulinai's wave turns her head to it and Y sends her up for it; she leans it back on the same spot, sleeps there, and a pole that split under her is replaced by morning. Jessie, 24 Dec: "she has to pick it up from her house as she goes for alunai", "she takes it everywhere for protection". In her hands it is a weapon like any other (POLE16's own grip, jab, sweep, guard and parry on her rig). The first version handed the kit to whoever the player was; that is gone |
| `055zzzzzp-dosed-food.js` DOSE16 | Pale flesh in water or food. `mark(what, o)` / `taste(e, what)` / `playerTaste(what)`. One mouthful, one person, flesh route, cooked-through refused, the immune and children untouched, marks stale after three days |

One change to an existing module: `055zzzd-the-bite.js`'s fever scan now reads a course taken by eating as well as one
taken from a bite, so an infected man shows the same stages, the same lines and the same 95% roll. It is the same
sickness; it should not have two sets of symptoms.

`node tests/pole-and-flesh.cjs` — 17 checks, passing. `node tests/pale-bite.cjs` and `node tests/eaten-alive.cjs` still
pass. **The controller run on the virtual pad is still to do.**

## 7. Open, for Jessie

1. **Answered, 24 Dec: yes, the intel she picks up decides it.** Built; see section 3.
2. Section 4 is the bill for killing Gil. She said yes on 24 December; this is so she can see it written down.
3. The *Four Men* variant where Mateo has nothing to confess needs writing (`docs/plans/SOMEBODY-UP-THE-SLOPE.md`).
4. Every Keilan line in the script, and a native read of the Castilian. 12 of the 13 Keilan lines check **RIGHT** against
   `tools/keilan/check.cjs`; the one **LOOK** is Ralena's existing in-game take, whose English caption is the game's own.

## Decided 26 Dec 2026: her thoughts

Lisuna's seven thought lines (`lisuna_hungry_t1` to `t7`) are heard as voice and captioned [S Jessie: "her thoughts can be said with captions and
voice but never her describing the whole scene like the player isnt playing it, just like small thoughts to bring the scene further"].
