# Movie mode: watching Esmaru instead of playing it

Research and task handoff. Started 28 Dec 2026, task 56. Branch: `claude/inspiring-faraday-lvk3il`. **A concept; nothing is built.**

Jessie, 28 Dec: "Would it be possible to create a movie mode of this game? Where somebody could just watch the game being
played", then, about The Quarry (Supermassive Games, 2022): "Research that and see how they did it."

**How the sources were read.** Three pages were opened and read, tagged **[S]**: the Quarry wiki (written by players, not the
studio), GamesRadar and TechRadar. The rest come from search results that quote or summarise the pages, tagged **[S, excerpt]**.
Much of the coverage is from April 2022, before release. **[G]** marks our own reading or a decision for our game.

## 1. How The Quarry's movie mode works

**What you pick before it starts**
- It sits under New Game on the main menu, and the whole story plays without a button pressed
  ([Push Square](https://www.pushsquare.com/news/2022/04/the-quarrys-movie-mode-lets-you-beat-the-game-without-pressing-a-button)).
- **Everyone Lives** and **Everyone Dies** play a set version of the story
  ([GamesRadar](https://www.gamesradar.com/the-quarry-has-a-movie-mode-so-you-can-watch-the-entire-game-without-having-to-play-it-yourself/)).
- **Director's Chair:** you set how each of the nine playable characters behaves, and the story follows from it. Each trait has
  three settings, and the middle one is a mix [S] ([The Quarry wiki](https://thequarry.fandom.com/wiki/Movie_Mode),
  [GamesRadar](https://www.gamesradar.com/the-quarry-has-a-movie-mode-so-you-can-watch-the-entire-game-without-having-to-play-it-yourself/)).
  A randomiser can set them for you
  ([PC Gamer](https://www.pcgamer.com/the-quarry-has-a-movie-mode-so-you-can-watch-it-instead-of-playing-it/)).

  | Trait | Settings | What it decides [S, the wiki] |
  |---|---|---|
  | Under pressure | Adept, Erratic, Clumsy | Whether the timed presses are hit: always, sometimes, almost never |
  | In conversation | Sympathetic, Inconsistent, Antagonistic | Which lines they pick: the kinder ones, a mix, the meaner ones |
  | Fight or flight | Composed, Conflicted, Flustered | Whether they get through the Don't Breathe moments: always, sometimes, usually not |
  | Looking around | Vigilant, Distracted, Oblivious | How many clues they find: almost all, some, almost none |

- **Gorefest**, in the Deluxe Edition, is described as the bloodiest version
  ([Business Wire](https://www.businesswire.com/news/home/20220610005008/en)). Players dispute it: one says the deaths are the same
  as in the main game ([GameFAQs](https://gamefaqs.gamespot.com/boards/361618-the-quarry/80059693)).
- It opens after the game has been finished once; the Deluxe Edition has it from the start
  ([TheGamer](https://www.thegamer.com/the-quarry-movie-mode-guide/)).

**What happens while you watch**
- The choice prompts are gone, and the timed presses are hit or missed for you, depending on the style you picked [S]
  ([The Quarry wiki](https://thequarry.fandom.com/wiki/Movie_Mode)). Button mashing and shooting are off
  ([Pro Game Guides](https://progameguides.com/the-quarry/what-is-movie-mode-in-the-quarry/)).
- **Sources disagree on the exploring.** A player on Metacritic calls it the whole game "without the walking around"
  ([Metacritic](https://www.metacritic.com/game/the-quarry/)). The wiki has a trait for how much they find while looking around, so
  they do still search. How much of the walking is shown is not settled.
- Reports of its length run from about 6 to 10 hours. No official figure was found.

## 2. How they made it

- **One rule for each kind of input [S, the wiki].** The four traits line up with the four things a player does in that game: hit
  the timed presses, choose what to say, keep still, and search. The trait answers in the player's place.
- **[G] So it looks like the normal game with every input answered by a rule,** not a separate film.
- **The normal game can already play its own hard parts [S, excerpt].** Its settings let the timed presses, the aiming and the
  Don't Breathe moments succeed by themselves ([Can I Play That?](https://caniplaythat.com/2022/08/11/the-quarry-accessibility-review-can-i-play-that/),
  [SpecialEffect GameAccess](https://gameaccess.info/the-quarry-motor-accessibility-related-options/)).
- **The director describes it as the same dial turned all the way [S, excerpt].** Will Byles: gamers can play, or grandparents can,
  and "by turning all of the extra settings off, you've ultimately got a movie"
  ([ComicBook.com](https://comicbook.com/gaming/news/the-quarry-movie-options-playstation-ps4-ps5-xbox-series-x/), quoting GamesRadar).
- **It carries on when somebody fails.** Byles: "Everyone can live, everyone can die, as you play them through the game. If you
  die, you stay dead." [S] ([TechRadar](https://www.techradar.com/news/the-quarry-interview-chatting-horror-and-relationships-with-the-games-director)).
  [G] That is what lets a Clumsy character still make a whole film.
- **It was written as a film first [S].** Until Dawn was written in Excel sheets. For The Quarry the team wrote a script in Final
  Draft, then broke it down into "a playable storyboard mode" with software they built over the Dark Pictures games ([TechRadar](https://www.techradar.com/news/the-quarry-interview-chatting-horror-and-relationships-with-the-games-director)),
  and grew the branches past a thousand pages
  ([Bloody Disgusting](https://bloody-disgusting.com/video-games/3712839/supermassive-explains-script-process-for-the-quarry-and-its-186-endings/)) [S, excerpt].
- **Still not found:** anybody from the studio explaining the code, or how a character walks a room by themselves.

## 3. What people thought of it [S, excerpt]

- Tom's Guide: without the choices you are better off streaming a film ([review](https://tomsguide.com/reviews/the-quarry)).
- Stuff: it takes away the choices, though shaping the characters is welcome ([review](https://www.stuff.tv/review/the-quarry-review/)).
- A Metacritic player found it more boring than playing. Some Steam players enjoy setting the characters and watching with
  friends ([thread](https://steamcommunity.com/app/1577120/discussions/0/3779119905190949320/)), and NAG enjoyed it
  ([article](https://www.nag.co.za/2022/06/22/the-quarry-movie-mode-because-sometimes-you-just-want-to-sit-back-and-watch-the-world-burn/)).

## 4. What we take from it [G]

| The Quarry | Esmaru |
|---|---|
| The same game, answered by rules | The same act, live, never a recorded video, so it keeps every later improvement |
| Hard parts can succeed by themselves | Those come first, as settings anybody can turn on. All of them on is the movie |
| Traits for nine characters | One person, Lisuna, so the traits are hers. Three settings each, the middle one a mix |
| A clumsy character fails and the film goes on | Not here yet: several failures in her act stop at "Mission failed". So her traits cover choices, not skill, until a failure leads somewhere |
| Everyone Lives, Everyone Dies | Doesn't fit: her act turns on what she tells and who she trusts |
| All choices removed | The main complaint. **Watch, but you choose** comes first (decided) |
| Opens after one finish | Only "Just watch" waits for one playthrough (decided) |

## 5. The concept [G]

Section 7 is decided. The rest here is a proposal. Jessie, 28 Dec: "I just want you to start planning the concept, I don't want you necessarily
to start working on it yet."

**What it is.** Lisuna's act, from the birthday supper to the third night, playing itself as a film. Not the open island and not
Mateo's game: gathering, building and surviving don't make a film.

**Two ways to watch**
1. **Watch, but you choose.** Built first, and open from the start. She walks, hides and fights by herself. The film waits at each decision, as plain words in the
   bottom right corner.
2. **Just watch.** Opens after the act has been played once. You set who she is first, and she decides from that.

**Who she is.** Three questions before "Just watch" starts, or "Surprise me". They must not give the story away, so the first is
reworded: "Does she tell, or keep it?" says there is a secret. The wording below is a draft until every choice is listed. Each one answers choices that are already in the act:

| Question | Choices it answers today |
|---|---|
| Is she open, or guarded? | Telling Ralena about Aulinai, warning the households, the fold kept or told |
| Does she reach out, or hold back? | Bread for Aulinai, knocking on the bark, shielding the flame or pinching it out |
| Who does she lean on? | The cord to Mother or on her own wrist, Ivo sent to the houses or asked to stay |

Each has three settings, as in The Quarry: one way, the other, or a mix. Choices outside these three need a rule of their own. The full list has not been made yet.

**What each part of the act needs**

| Part | State | What the film needs |
|---|---|---|
| Acted scenes | Have their own cameras | The pages turn when the voice ends. Lines with no recording need a set time |
| Twelve of her walks | Have planned film shots | Natural walking, with stops and looks |
| Crawl, flight, the last escape | Her own eyes, on purpose | Stay in her eyes, with her looking about like a person |
| The ambush and the Pale One | Played by hand | Staging and shots. The hardest part |
| Free afternoons | The player's own time | Cut to a few quiet moments |

**Rules it keeps**
- Captions are only what somebody says, and her small thoughts. No boxes. Whole takes stay whole.
- It runs on its own island, as mission replays do, so the player's save never changes.
- The same frame rules as the game, phones included. The phone screen stays awake while it plays.
- "Mission failed" never comes up. What the story itself does to people still happens.
- Pause, go back a chapter, and **take over**: press a button and you are playing her from there.
- The film never holds anything the game doesn't have.

**What it can lose.** Moments built on the player's own hands are weaker when watched, above all offering the arm at the
bite. So in "Watch, but you choose" the player still holds the button. Only in "Just watch" does she do it alone (decided).

**What it is also good for.** People who can't use a controller, and Jessie looking over the whole act without playing it.

**Already in the game:** film shots (`055zzzzzz4-shots.js`), acted scenes (`055zzzzzzl-acted.js`), 21 missions that start from a
checkpoint (`055zzzzx-story-replay.js`), and a test player that walks her routes (`trail` in `tests/xbox-pad.cjs`). The test
player steers bend by bend and is not good enough to film. The route code says never to steer the player
(`055zzzb-island-night.js`), so movie mode is a clear exception, off in normal play.

## 6. Order, once Jessie says to build [G]

1. After **LIGHT** and the fights: a film has nothing to do but be looked at. Suggested to Jessie on 28 Dec, before the film too:
   failures in her act that lead somewhere instead of stopping at "Mission failed". It helps the normal game either way.
2. List every choice in the act, with the rule that answers it. Then check that the three questions cover them.
3. One chapter as a test: "A Light to Come Home To", two walks with planned shots and no fight. Jessie watches it and
   decides whether to go on.
4. The settings: walk by itself, scenes that go on by themselves, the holds and hands.
5. The other walks and the shortened afternoons.
6. The crawl, the ambush and the Pale One.
7. "Just watch", with the three questions.

## 7. Decided

Jessie, 28 Dec, to the four answers Claude suggested: "I agree with all four, add them to the plan".

1. **"Watch, but you choose" comes first.** Without the choices it is only a long cutscene.
2. **It is open from the start.** Locking it would shut out people who can't use a controller. "Just watch" opens after one
   playthrough.
3. **The three questions about Lisuna stay, reworded** so they give nothing away. Every choice in the act is listed first, to
   check that three are enough.
4. **The player still holds the button when she offers her arm at the bite.** Only in "Just watch" does she do it alone.
   - [G] Still open: this clashes a little with 2, for somebody who can't hold a button. Proposed: the hold is on by default, and the
     setting that does holds for you (section 6, step 4) covers it.

Agreeing to these is not a go-ahead to build: that still waits for Jessie's word.
