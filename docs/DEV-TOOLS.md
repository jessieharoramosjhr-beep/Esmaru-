# Developer tools (DEV16, `source/main/055zzz3-dev-tools.js`)

**Maintenance — [Development Brief](briefs/current/DEVELOPMENT-BRIEF.md).** Update tool commands, safety and limits with actual source/test coverage. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

Jessie wanted a way to skip to any part of the story, play without dying, see what you need to see, and turn up at any
place and any time. It is optional and off for normal play.

## Turning it on
- **Settings → Developer tools: on.** It stays on for that browser until you switch it off.
- Or add `?dev=1` to the address.
- Once it is on:
  - **Pause → Developer tools** (the pad reaches it like any menu button);
  - **F9** on a keyboard.

## Story
- **Now:** the live stage of each track:
  - the Story's chapter (`HH.chapter19`), from cargo through neighbours;
  - the Dark Path;
  - the first campaign (`campaignStage70`);
  - plus the landing answer (`STORY1`) and the route.
- **Checkpoints:**
  - Each time the stage changes, the real save (`worldSnapshot63`) is kept in IndexedDB under that stage.
  - **Jump** replays it as a *dev run*. A dev run never saves over your worlds: its saves stay in memory.
  - **Keep this dev run in a slot** writes it to an empty world slot.
  - Checkpoints are per device. A stage shows "not reached yet" until you have played to it once there.
  - This is on purpose: a jump is always a state the game really produced, never hand-set flags.
- **Do the next step:** runs the chapter's own next action (`HH.chapter19.action()`). It opens that step's panel or,
  when the step is elsewhere, puts you where it happens.

## Body
- **Can't die:** hurt still lands and shows (pain, lines, limp), but death is refused and he stays at 1 hp.
- **No harm:** nothing can hurt him. This stops part of the simulation, so leave it off to see what really hurts.
- **No needs:** hunger and thirst stay full. This also stops part of the simulation.
- **Heal now.**
- **Fly:** the game's own flying. A rises; B sinks and lands.
- **Readout:** the corner shows the stage, position (and whether he is under rock), hp, food, water, day, season, hour
  and fps.

## Go anywhere
- **Coordinates:** type x and z.
  - Add a height to arrive inside rock, for a cave. He is put in the nearest open space that has a floor.
  - Leave the height empty to land on the ground.
- **Places:**
  - the landing;
  - the current story target;
  - the household;
  - Mira, Fray Tomás and Amara;
  - every cave mouth and chamber;
  - the cave river head.
- **The map (View):** a gold crosshair marks the centre.
  - The left stick moves the map and LB / RB zoom.
  - **Y** goes to the crosshair; with a mouse, double-click a spot.

## Any time, and the world keeps living
Time never jumps. Every skip runs the game's own wait (065), which plays the whole world `tick()` in 0.1 s steps at
about 100× speed. While it runs:
- crews build;
- families have children;
- settlers arrive;
- the Pale move;
- the weather, sickness, hunger and the dead run their course.

When it ends you are standing in the changed world. Jessie wanted to "see changes like new babies, villages being built,
settlers, pale ones", and to know what works and what does not.

- **Wait until** dawn, morning, midday, dusk, night, the small hours, or any hour.
- **Pass** 1, 3, 8 or 24 hours.
- **Next morning, +7 days, a season, or a day number:** one real wait of up to a day after another. It is forward only.
- **When something asks for him during a skip:**
  - a plain notice is written down and closed, and the world goes on;
  - a story scene, his death or real danger stops the skip, so you see it.
- **The report** comes as a toast, plus the **World** tab. It lists:
  - who was born, who arrived, who left and who died, and the people count before and after;
  - finished homes and building sites;
  - Pale ones about;
  - sickness cases and deaths, and deaths to weather and land;
  - the weather before and after, and his body before and after;
  - the story events during the skip;
  - what stopped to ask for him;
  - every error.
- **After a skip, Go anywhere** lists the people born or arrived in it and the homes finished in it, so you can go and
  look.
- Only the tests use an instant hour (`DEV16.setHour`) to set up a scene; the panel never offers one.

## World tab
- the last skip's report;
- the weather now;
- the sickness and death tallies;
- the dead;
- the latest story events;
- page errors caught while the tools are on;
- the game's problem log.

## Cost
When it is off, nothing runs. When it is on, there is a 4 Hz readout and a stage check every 2 game seconds. A
checkpoint costs one save's JSON, about the same as an autosave.

## Test
`tests/dev-tools.cjs`, played on the virtual pad. Shots go in `qa/dev-tools`.
