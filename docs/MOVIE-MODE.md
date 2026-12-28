# Movie mode: watching Esmaru instead of playing it

Research and task handoff. Started 28 Dec 2026, task 56. Branch: `claude/inspiring-faraday-lvk3il`. **Nothing is built.**

Jessie, 28 Dec: "Would it be possible to create a movie mode of this game? Where somebody could just watch the game being
played", then, about The Quarry (Supermassive Games, 2022): "Research that and see how they did it."

**How the sources were read.** The sites are blocked from this environment, so the findings come from search results that quote
or summarise the pages, not from the opened pages. They are tagged **[S, excerpt]**. Much of the coverage is from April 2022,
before release. **[G]** marks our own reading or a decision for our game.

## 1. How The Quarry's movie mode works [S, excerpt]

**What you pick before it starts**
- It sits under New Game on the main menu, and the whole story plays without a button pressed
  ([Push Square](https://www.pushsquare.com/news/2022/04/the-quarrys-movie-mode-lets-you-beat-the-game-without-pressing-a-button)).
- **Everyone Lives** and **Everyone Dies** play a set version of the story
  ([GamesRadar](https://www.gamesradar.com/the-quarry-has-a-movie-mode-so-you-can-watch-the-entire-game-without-having-to-play-it-yourself/)).
- **Director's Chair:** you set how each of the nine playable characters behaves, then watch what comes of it. There are four
  situations: under pressure, in conversation, in fight or flight, and looking around. Examples given are Erratic, Clumsy or Adept
  under pressure. A randomiser can set them for you
  ([PC Gamer](https://www.pcgamer.com/the-quarry-has-a-movie-mode-so-you-can-watch-it-instead-of-playing-it/),
  [Push Square](https://www.pushsquare.com/news/2022/04/the-quarrys-movie-mode-lets-you-beat-the-game-without-pressing-a-button)).
- **Gorefest**, in the Deluxe Edition, is described as the bloodiest version
  ([Business Wire](https://www.businesswire.com/news/home/20220610005008/en)). Players dispute it: one says the deaths are the same
  as in the main game ([GameFAQs](https://gamefaqs.gamespot.com/boards/361618-the-quarry/80059693)).
- It opens after the game has been finished once; the Deluxe Edition has it from the start
  ([TheGamer](https://www.thegamer.com/the-quarry-movie-mode-guide/)).

**What happens while you watch**
- The choice prompts are gone, and the game does the timed button presses itself
  ([The Quarry wiki](https://thequarry.fandom.com/wiki/Movie_Mode)). Button mashing and shooting are off
  ([Pro Game Guides](https://progameguides.com/the-quarry/what-is-movie-mode-in-the-quarry/)).
- **Sources disagree on the exploring.** A player on Metacritic calls it the whole game "without the walking around"
  ([Metacritic](https://www.metacritic.com/game/the-quarry/)). A playtime guide says it still picks up most of the collectibles.
  Not settled.
- Reports of its length run from about 6 to 10 hours. No official figure was found.

## 2. How they made it

- **No source was found that explains the code.** Nobody from the studio, in anything the searches returned, says how the game
  decides or moves by itself. This is the biggest gap.
- **The normal game can already play its own hard parts [S, excerpt].** Its settings let the timed presses, the aiming and the
  Don't Breathe moments succeed by themselves ([Can I Play That?](https://caniplaythat.com/2022/08/11/the-quarry-accessibility-review-can-i-play-that/),
  [SpecialEffect GameAccess](https://gameaccess.info/the-quarry-motor-accessibility-related-options/)).
- **The director describes it as the same dial turned all the way [S, excerpt].** Will Byles: gamers can play, or grandparents can,
  and "by turning all of the extra settings off, you've ultimately got a movie"
  ([ComicBook.com](https://comicbook.com/gaming/news/the-quarry-movie-options-playstation-ps4-ps5-xbox-series-x/), quoting GamesRadar).
- **[G] So movie mode looks like the normal game with every input answered by a rule,** not a separate film. The traits are
  the rules. This is our inference from the two points above.
- **It was written as a film first [S, excerpt].** The team writes a screenplay, then breaks it into a playable storyboard in their
  own software ([TechRadar](https://www.techradar.com/news/the-quarry-interview-chatting-horror-and-relationships-with-the-games-director)),
  then grows the branches, past a thousand pages
  ([Bloody Disgusting](https://bloody-disgusting.com/video-games/3712839/supermassive-explains-script-process-for-the-quarry-and-its-186-endings/)).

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
| Hard parts can succeed by themselves | Build these first, as settings anybody can turn on: walk by itself, the holds, the hands, the fights. All on is the movie |
| Traits for nine characters | One person, Lisuna, so traits are about her: does she tell or keep it, trust or not, run or hide |
| Everyone Lives, Everyone Dies | Doesn't fit: her act turns on what she tells and who she trusts |
| All choices removed | The main complaint. Offer **watch, but you choose** first, and hands-off second |
| Opens after one finish | Open question. Story missions here are locked until played |

**Already in the game:** film shots for twelve of her walks (`055zzzzzz4-shots.js`), acted scenes with their own cameras
(`055zzzzzzl-acted.js`), 21 missions that start from a checkpoint without touching the save (`055zzzzx-story-replay.js`), and a
test player that walks her routes (`trail` in `tests/xbox-pad.cjs`).

**Missing:** natural walking (the test player steers bend by bend), shots for the crawl, the free stretches and the fights, a rule for
every choice, and shorter free afternoons. The route code says never to steer the player (`055zzzb-island-night.js`), so movie mode
has to be a clear exception that is off in normal play.

**Watch out for:** moments built on the player's own hands lose force when watched, above all offering the arm at the bite.

## 5. Next step

Waits for Jessie: build "A Light to Come Home To" (two walks with planned shots, no fight) as a watch-but-you-choose test on the side
branch, or leave it as a plan.
