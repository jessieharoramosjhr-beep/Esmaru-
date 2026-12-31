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
`yaw` 0 of a person looks away from the camera, 180 at it. Start from a finished one in `tools/photo/shots/`. Take the place of what you built from the running game (`P.x`, `P.z`). Try with `-w 836 -n 3`; the real picture without `-w` and with `-n 14`. **Look at every picture yourself before you send it.**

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
