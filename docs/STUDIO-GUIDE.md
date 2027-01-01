# The studio: how every agent uses it

Jessie, 30 Dec 2026: "it's gonna be an essential tool that is gonna be used to create, make the game, catch photos, all of that", "give instructions to all the agents to use it with instructions on how to use it as well".

**Use it for:** seeing what you built (from any side, at any hour, in any weather) · before and after pictures · finding a bug from a moment that was kept · poses and new scenes · pictures and concepts for Jessie. It is the game's own people, places and light, so what it shows is what the game shows. Everything it can do, page by page and field by field: [PHOTO-MODE.md](PHOTO-MODE.md).

## 1. Look at something
```
node tools/photo/shoot.cjs --open 8917                 a studio that stays open: a minute to load; then a try is about half a minute, the first at a new place a minute
node tools/photo/shoot.cjs my.json --to 8917 -w 836 -n 3 -o /tmp/look
node tools/photo/shoot.cjs --close 8917                always close it: it uses a whole processor
```
`my.json`, the least that is needed. `place` is where on the island (metres; `yaw` which way it faces), everything else is measured from there: right, up, back.
```json
{ "name": "well", "place": { "x": 168, "z": 176, "yaw": 0 }, "hour": 16.5,
  "cam": { "p": [0, 1.6, 4], "at": [0, 1, 0], "fov": 40 },
  "people": [{ "who": "Lisuna", "p": [0, 0, 0], "yaw": 155 }] }
```
`yaw` 0 of a person looks away from the camera, 180 at it. A nameless Pale One is `"who": "Pale One 7"`: made by the character customization, and the same number is always the same one; `"Pale One 7 speaking"` for one who still speaks, `"Pale One 7 castilian f 60"` for a people, a sex and an age. Start from a finished one in `tools/photo/shots/`. Take the place of what you built from the running game (`P.x`, `P.z`). Try with `-w 836 -n 3`; the real picture without `-w` and with `-n 14`. **Look at every picture yourself before you send it.**

## 1b. Change the code and see it at once
**Never close and open the studio, and never build, just to see a change** (Jessie, 31 Dec 2026: "the tool takes nearly a minute to reopen after every change, so cutting that out so updates show straight away would be the biggest win"). `--open` runs straight from `source/`. Save the file, ask for the next picture: the change is in it, a second at most is added. It says what it laid in; what cannot be laid into a running game makes it start again by itself, with the same shot. All of it: [Changes show at once](LIVE-CHANGES.md).

## 1c. One thing alone, and one view in every light
```
node tools/photo/workbench.cjs "table" --to 8917                          one thing on an empty stage, eight lights on one sheet
node tools/photo/workbench.cjs "table" --to 8917 --light side --watch     one light, and a new picture after every change you save
node tools/photo/workbench.cjs x --to 8917 --find chair                   what it is called
node tools/photo/sheet.cjs my.json --to 8917                              one view: dawn to night, fog, rain, storm, snow, and as a phone draws it
```
In the studio: World, **Workbench** and **One sheet**. Look at what you made on the bench first, under `side` (every dent shows) and `behind`; then where it stands, on the one sheet. **Before you say that something is finished, look at its sheet:** what is right at noon is often wrong at dusk, in the rain or on a phone.

## 1d. What is this, and which file is it in?
In the studio: World, **What is this?**, and tap. It says what the thing is, the file its model is built in, the file that draws it, and where it stands. From outside: `node tools/photo/shoot.cjs --to 8917 --ev "HH.what16.words(HH.what16.look(.5,.6))"` (across and down, 0 to 1).
**Flag it on the tracker** puts it into "Seen in the game" on [the work sheet](unfinished-work.md), with a picture. Flags that Jessie sends from the live game: `node tools/photo/flags.cjs` brings them onto the sheet. **At the start of a task run it, and look whether one of them is in the part you work on.** Done: `node tools/photo/flags.cjs --done F3 "what was done"`.

## 1e. Is anything wrong here?
```
node tools/photo/check-place.cjs --to 8917 --at 168,168 -r 14        a list, and a picture with a numbered ring round each
```
In the studio: World, **Check this place**. It marks what floats, where no ground is drawn or one looks in under a house, where the feet do not meet the ground one sees, and what is solid to look at but is walked straight through. It asks the same question that stops the player. **After you changed a place, or put anything down in it, run it there** before you say it is finished. It does not know everything: look at each ring before you change something.

## 2. A bug: open the moment, do not make it happen again
Jessie can send you a file `moment-….json` (in the studio: Replay, **Save for an agent**; after the game threw them out: **Save that minute for an agent**). It holds the whole last minute.
```
node tools/photo/moment.cjs FILE                       what went wrong and when, where the player was, frame waits, buttons
node tools/photo/moment.cjs FILE --sheet 12            the minute on one sheet
node tools/photo/moment.cjs FILE --at 41.5 --around    one moment from the front, both sides, behind and above
```
**In your own tests** keep the moment too, so a fault that comes once in ten runs is caught the first time:
```js
const moment = require('../tools/photo/keep-moment.cjs');
await moment.start(page);                              // once the game runs
if (failed) await moment.save(page, 'fell-through');   // then open it as above
```

## 3. Before and after
```
git worktree add --detach /somewhere/old COMMIT        and in it: python3 build.py
node tools/photo/moment.cjs FILE --at 41.5 --against /somewhere/old/game
```
The same second, the same camera, the same light in both. For a place instead of a moment take the same shot file in both trees. Send Jessie the pair, not only the after.

## 3b. Change a scene that is already in the game

Do not go looking for the line in the code. `node tools/photo/edit-scene.cjs walk PART` writes down what a scene holds, `try` shows your change before and after, `put` puts it into the game as an entry of its own. In the studio: Replay,
"Edit this scene". All of it: [Change a scene](EDIT-A-SCENE.md). **Before you change how a page of the story looks in its code, look in `game/studio/edits.json`:** somebody may have laid something over it.

## 3c. Make a new scene

Type what is said and done, nine lines are enough. `node tools/photo/scene.cjs my.txt --at x,z,yaw` places the people, moves them, chooses and cuts the shots, lights the faces and shows you every line of it on one sheet; `--film` makes the video, `--keep NAME`
puts it where a mission can play it. All of it, with every word it understands: [A new scene](NEW-SCENE.md).

**To send somebody somewhere, tap the spot** (Scene builder, Walk; Jessie, 31 Dec 2026: "like The Sims where you like press a spot and they walk there"). They walk there on their own feet, round what stands in the way; stroll, walk, hurry, run or sneak, tired, proud or with a limp. Never slide a person along in a scene: a move of more than half a metre is a walk by itself.

## 4. In the game itself
**Not for players** (Jessie, 30 Dec 2026: "Make sure players can't access the dev tool"). A game served from your own machine: `S.studio16 = true`, then F8 or Studio in the pause menu. The live game: only on a device that was given Jessie's key. Never write the key anywhere, never add another way in; `node tests/studio-lock.cjs` tries them all. It opens in the middle of play, of a mission or a film, and everything stands still. **Camera, Light** (lamps, paint light or shade, throw a shadow, **Shine**), **People** (body, hands joint by joint, face muscle by muscle, clothes, wounds), **World** (anything that has a name, the ground, eraser), **Freeze, Scene** (Replay and the scene builder), **Library**. A new scene: Scene, Scene builder, "For the game" gives one file with the voices inside; put it into `game/studio/scenes/` and it plays with `HH.studio16.play('NAME')`.

## 5. What goes with it
- **A new tool for the studio: is it for makers only?** Players have Photo mode, cut from the same source ([how](PHOTO-MODE.md#photo-mode-for-players)). Whatever can change land, people, scenes, the story or a file stands behind `if (MAKER)`. Then `node tests/photo-player.cjs`.
- **Poses go into the library.** Real pictures file theirs in `game/studio/library.json` by themselves: give each a name (`poseName`), commit the file, and look there before you make a new one.
- **Reference pictures and moment files stay out of the repository.** A moment is somebody's game.
- **Light one thing, light all:** lamps shine on everything and throw shadows. Do not set `shadow: false` or `who` on a lamp, or a thing looks pasted in.
- Hands: read "Every joint by itself" in [HANDS.md](HANDS.md) first. Touching ground, or another body: use reach, "lay it down" and "close on it", not guessed angles.
- Something missing or broken in the tool: write it in row 93 of [the work sheet](unfinished-work.md); do not build a second one.
