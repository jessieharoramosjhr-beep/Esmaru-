# Story replay and the mission pause (STORY16, `055zzzzx-story-replay.js`)

Jessie, 23 Dec 2026:

> "I also want for the chapter to be playable at anytime again if you go to the settings then to story, it'll have the
> chapters and missions, it'll be a way for player to replay the missions for fun (it won't give them new stats if they
> already surpassed that part of the game) but also to test the missions easier as we get farther along"

> "Also in mission I want there to be an option to restart checkpoint or skip checkpoint if you've failed multiple
> times, you just press the pause menu as well and it should also show but only during missions should those specific
> buttons shows in the pause menu"

Tags: **[S]** sourced, **[G]** a game decision drawn from the sourced facts.

## How other games do it

**Red Dead Redemption 2: Progress → Story.**
- [S] Pause, open the Progress tab, choose Story, pick a chapter, then a mission, and replay it
  ([Shacknews](https://shacknews.com/article/108125/how-to-replay-missions-in-red-dead-redemption-2),
  [GameRevolution](https://www.gamerevolution.com/guides/450619-red-dead-redemption-2-replay-missions-guide),
  [Push Square](https://pushsquare.com/guides/red-dead-redemption-2-how-to-replay-missions)).
- [S] A replay is kept apart from the main save. Choices made in it do not change the story, and it can be played as
  often as you like (same guides; [Twinfinite](https://twinfinite.net/guides/can-you-replay-missions-red-dead-redemption-2-rdr2-answered/)).
- [G] What we take: chapters, then missions, in story order, under Settings → Story (Jessie named the place). Every
  replay runs on its own island, so the player's save never changes.

**GTA V: Replay Mission, and the skip after three fails.**
- [S] Pause → Game → Replay Mission. A restore point brings you back to your save when the replay ends. A replay does
  not change campaign progress and pays no money; only medals count
  ([Gamer Journalist](https://gamerjournalist.com/can-you-replay-missions-in-gta-5/),
  [Push Square](https://www.pushsquare.com/guides/gta-5-all-missions)).
- [S] Once you have failed the same part of a mission at least three times, the game offers to skip it
  ([GTA Wiki, Missions](https://gta.wiki/w/Missions),
  [Gurugamer](https://gurugamer.com/pc-console/how-to-skip-missions-in-gta-5-15362)). Some story missions do not allow
  it ([Cyberpost](https://cyberpost.co/how-do-you-skip-all-missions-in-gta/)).
- [G] What we take: the skip appears after three tries at the same checkpoint, and only on the stretches where
  skipping keeps the story whole. Her act already did this inside some failed scenes ("Let Ivo lead you under cover",
  "Leave the watch", "Let Oren set the pace", the first encounter's Skip). Those stay.

**Restart checkpoint.**
- [S] GTA 6 previews describe a pause-menu option to go back to the last checkpoint while a mission is running
  ([Dot Esports](https://dotesports.com/gta/guides/gta-6-pause-retry-cancel-mission)).
- [G] Lisuna's act already saves a checkpoint at the start of every leg (`island.checkpoint` → `HH.shore18.nightSave`).
  STORY16 keeps a copy of that save and puts it back on Restart.

## What was there before
- Her act owned the frame (`lisunaOpening.poll`). Start and Escape did nothing in it: there was no pause at all
  (probed 23 Dec: hub closed, `inMenu` false, nothing drawn).
- Settings had no story list. The only way to jump in the story was the hidden developer tools (055zzz3), and that
  jump cannot start a new act.

## What STORY16 does
- **Settings → Story** (on the title, in the founder's pause and in her act's pause) lists her act's chapters and
  missions. Each mission is named by the game's own goal text.
- **A replay** runs in a hidden seventh slot on a new island, staged at the mission's checkpoint the way the tests
  stage it (`HH.firstNight.stage`). The player's six slots, `hh_last` and save points are never written. Leaving
  deletes the seventh slot and returns to the player's world, or to the title if the replay started there.
- [G] "It won't give them new stats": nothing from a replay reaches the player's save, because the replay is a
  different world. There is no global stat store to protect (checked: the only global keys are settings, hints and the
  pad guide).
- **The pause in her act:** Start (pad) or Escape (keyboard); a small pause button on touch screens.
  - Resume.
  - Restart checkpoint: only in a mission. It puts back the save from the start of this checkpoint and reloads.
  - Skip checkpoint: only after 3 tries at this checkpoint. A try is a "Mission failed" scene or a Restart. Only on the
    walks whose arrival is their own ending: the night's lamp, home, weaver and ridge legs, and the days' search, dara,
    spring, dusk, escort, longway, rescue, night16, treeline and hunt16. The walk ends where it would end, and that
    leg's own scene and choices still play.
  - Settings, then Save and go to title (in a replay: Leave the replay).
  - The act is frozen while the pause is open: its poll is not called, the audio context is suspended, and the audio
    elements her act started (the score plays straight to the speakers; the island's beds run on through a suspended
    context) are paused and played again on Resume.
- **Mission complete:** a replay ends at the next mission's checkpoint or at the act's end, with Play it again and
  Leave the replay.

## Locked until played (23 Dec)
- Jessie, 23 Dec, answering the open question below: "Locked until you've played".
- A mission opens in the list once her own story has reached it: the supper when her act starts, every other mission
  at its checkpoint (`HH.shore18.nightSave`). A replay opens nothing, and her later days open nothing new.
- [G] A locked mission shows as a greyed button that reads "Locked", with no name, so the list spoils nothing (a name
  such as "Survive the Pale One" would). The pad skips it.
- Stories played before the lock: the first time the list is needed, each of the player's own slots is read once.
  - A slot in the middle of her act opens every mission up to its leg, in list order.
  - A slot whose act is over opens them all.
  - [G] Gap: a slot only says where the story stands, not which branch it took, so a branch it never took may open too
    (for example Meet Asha at the spring for a story that told).
- Kept in `localStorage` `hh_story16_played` (`{missionId: 1}`), apart from the world saves; nothing is added to them.
- Tests: `tests/story-replay.cjs` (a slot at the lamp opens the supper to the lamp, 17 of 21 locked, a replay opens nothing),
  `tests/lisuna-night.cjs` (her own story opens each mission it reaches).

## Gaps and what is not in it yet
- Mateo's story (the First Light landing), Two Steps Out and Lisuna's later days are not in the list, and the
  checkpoint buttons do not show there. Their missions start in other ways (`HH.whoWakes16`, the founder's world).
  They need their own staging before they can be listed.
- Listed since 23 Dec (task #62, Jessie: "yes all story missions"): the first encounter's own walks after the fight,
  Find somewhere safe (flight, under The Third Day), and a new chapter, The Third Night: Return to Ralena (homeward)
  and Leave the village unseen (escape). 055zzzg resumes each from its checkpoint; its defaults stand in for the
  fight's outcome (she has the knife, one wound). Leaving the village is a sneak: standing up near Ralena is seen in
  about a second, so a player crouches at once. `tests/story-replay-more.cjs` replays all three on the pad (each walk
  ended where it would end, then Mission complete): PASS.
- Still not listed: Mateo's chapter (A Place at the Fire), Two Steps Out and her later days. They start in other ways
  (the act's result into the landing, `HH.whoWakes16`); see the plan below.
- No source says how many tries a skip should wait for in a story game like this one. Three is GTA V's number.
- A replay uses a new random island, like a new Story does. A seed with no reachable landing fails the same way a new
  Story would.
- Locking (asked, answered): see "Locked until played" above. Testing a mission no story has reached now needs a
  story that reaches it (or `HH.story16.mark(id)` in a test).
