# A new scene from typed lines

Jessie, 30 Dec 2026: "You should be able to create scenes like really, really fast" · "building a scene should be easy. Like it should be, you should be able to do it like so much faster than how we've been doing it."

You type what is said and done. The scene builder places the people, moves them, chooses the shots, cuts them, lights the faces and writes the captions. Nine lines were a scene of 16 seconds in under half a second (30 Dec 2026); drawing it to look at took two to three minutes in this container.

To change a scene that is already in the game: [EDIT-A-SCENE.md](EDIT-A-SCENE.md). Before you write a word: the character briefs, the story, and [captions are only what somebody says](../CLAUDE.md#3-it-has-to-show).

## Write it
`my.txt`, a line each:
```
# sunset
* wide
[Ralena walks to Lisuna]
Ralena: You'll catch cold out here.
Lisuna (smile): Five more minutes.
Ralena (tender): Move over, then.
[Ralena sits]
= 1.5
Lisuna (tender): You came.
```
| Line | What it does |
|---|---|
| `Name: words` | says it, with a caption. `Name (sad): words` with that face; `Name (to Ivo): words` to somebody |
| `[Name does something]` | **goes**: walks, strolls, hurries, runs, sneaks, limps, staggers, or walks tired, proud, wary, gracefully; to somebody (`walks to Lisuna`), to a place of the island (`runs to 91, 233`), away, left, right, a step back. Or turns to somebody or left, right, away, looks at somebody, at the sea, down, up; or takes a pose: sits, sits on the ground, kneels, crouches, prays, digs, offers, points, reaches, cries, stands, lies down |
| `= 2` | seconds in which nobody speaks |
| `# sunset, rain` | the hour (sunrise, morning, noon, afternoon, sunset, evening, night, `# 21:30 h`), rain, storm, fog, snow, wind |
| `* close Lisuna` | your own shot: wide, both, close, eyes, shoulder, behind, ahead, low, above, hands, first person. Above everything else it is only the first picture; **one in the middle and all cuts are yours** |

Faces: afraid, horror, grief, crying, laugh, smile, tender, anger, shout, tired, wary, listening, calm.

A pose is looked for by its words in the library (`game/studio/library.json`). Twelve plain ones are there for this (`tools/photo/shots/plain-poses.json`); a pose you made and named is found the same way. A line that was not understood is named, never left out in silence.

## They walk on their own feet
Jessie, 31 Dec 2026: "it looks like instead of walking, she's like being dragged there like a ghost ... maybe add a tool where like kind of like The Sims where you like press a spot and they walk there."

Whoever goes somewhere in a scene really walks there (`HH.sceneWalk16`, [how and why](MOVEMENT.md)): round rocks, walls, trees and the others, slower at corners and uphill, every foot where it lands, steps heard and left in the sand. How long it takes is worked out from the way; you give no seconds. When there is no way on foot, the line is named in what was not understood.

**Tap a spot and they go there.** Studio, **Scene builder, Walk** (or People, somebody, **Walk to a spot**):
1. Pick who, press **Tap where they go**, tap the ground. They go at once. The dots are the way.
2. Tap again and they go on from there without stopping. Tap somebody and they walk up to them and face them.
3. **How fast** (Stroll, Walk, Hurry, Run, Sneak), **In what way** (Tired, Proud, With a limp and so on), **There they face**, **Sets off at**: change any of them and the same walk is made again.
4. **Their next walk** begins a new one after this. Pick somebody else and they walk at the same time.

By code: `HH.sceneWalk16.go('Lisuna', [x, z] or 'Ralena', { pace: 'run', way: 'limp', face: 'Mateo' })` in the open scene (x, z in the shot).

## Look at it
```
node tools/photo/shoot.cjs --open 8917
node tools/photo/scene.cjs my.txt --at 86,233,0 --to 8917                    a sheet: every line and every move, with its second
node tools/photo/scene.cjs my.txt --at 86,233,0 --to 8917 --film -w 854      a video (16 seconds took 25 minutes here: 7 s a picture; -w 640 -n 1 -fps 8 for a try)
node tools/photo/scene.cjs my.txt --at 86,233,0 --to 8917 --keep the-shore   game/studio/scenes/the-shore.json
node tools/photo/shoot.cjs --close 8917
```
`--at` is `x,z,yaw`: where on the island they stand (`P.x`, `P.z` of the running game), and which way the whole scene is turned.

**What it does by itself, so do not do it by hand:**
- The camera stays on one side of the line between two people, and takes the side from which their faces are not hidden by a tree, a rock or a wall. If something is in the way from both sides it says so: move `--at` a metre or two, or turn it.
- Who sits down, kneels or gets up is seen together with the other one, and the camera goes down or up with them.
- At low sun and at night a soft lamp stands on the side of the camera ("Soft light on the faces", in the scene's lamps like any other: change it or take it out).

## Go on by hand
In the studio: **Scene builder**. Open the kept scene, drag moments on the time line, set another shot, move somebody, give a line its voice (upload, or drop the file on it: the mouth moves with it and the cuts keep to its length).

## Into the game
1. `--keep name`, or in the studio **For the game** (that file has the voices inside), and commit `game/studio/scenes/name.json`.
2. In the mission: `await HH.studio16.play('name')`, or with `{ place: { x, z, yaw } }` to have it somewhere else. It plays for every player; the studio itself stays shut for them (`tests/new-scene.cjs`).
   - The last picture of the game stays until everybody of the scene is there in their own body, then the scene comes out of it: no black screen, no stand-ins. It waits 9 seconds at most (`wait: ms`); "in their own body" means their own face **and** the hair groomed on it, and in a scene that holds up to 22 m away, on a phone too.
   - Captions, fades, and the last picture going over into the game are done for you. Any button, key or touch shows "Skip", a second one within three seconds ends it (`skip: false`: it cannot be skipped).
   - The game stands still meanwhile and is as it was afterwards. `await` gives `true` at its end, skipped or not.
3. Poses made for it go into the library with a name, as always.

**Who is asked for by name is the person of the story,** in every kind of game: in free play, in an old save, or after their death the island has only a villager of that name or nobody, and then they are made from the story's own list (`CAST_SPEC112`). *Look at the picture a test has saved:* it said all was well while Ralena stood there as a stranger (31 Dec).

**Not yet:** nobody can choose anything inside such a scene: the mission around it does that. A line without a recording is silent and lasts as long as it takes to read.
