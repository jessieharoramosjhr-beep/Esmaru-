# Change a scene that is already in the game

Jessie, 30 Dec 2026: "Can the photo dev tool be used to edit existing scenes?" and "Yes I want it to be so that the agents can easily make changes to the game".

A scene of the story (the birthday supper, a page of her act, a shot of a film) is written in code. To move a hand, a lamp or the camera in it, nobody has to find that line any more. The change is kept by itself, as a small
entry in `game/studio/edits.json`, and laid over the scene each time it plays. The code stays as it is. Taken out again, the scene is what it was.

| Part | What it is |
|---|---|
| `source/main/055zzzzzzzy-scene-edits.js` (`HH.edits16`) | Lays the entries over the scenes. In the game, for everybody |
| `game/studio/edits.json` | The entries that are in the game. `build.py` writes them into the game's own file, so players load nothing extra: **build after `put` and `drop`** |
| `source/studio/18-edit-scene.js` (`HH.editScene16`) | "Edit this scene", on the Replay page of the studio. For the makers only, never in the players' Photo mode |
| `tools/photo/edit-scene.cjs` | The same from the command line, for agents |
| `tests/scene-edits.cjs`, `tests/scene-edit-page.cjs` | The tests |

## By hand, in the studio

1. Play the scene. Open the studio in the middle of it (F8, or Pause and Studio), and go to **Replay**.
2. Drag the bar to the moment.
3. Change what you like, on any page: the camera, a lamp, the hour, somebody's place, their body, hands or face, a thing. Or write other words under "What is said here".
4. Choose how long it holds (2, 5 or 15 seconds, from here on, or all of it) and tap **Save into the scene**. The studio says what it saved, and what it had to leave out.
5. Close the studio: the scene goes on with the change in it.

Every change stands in a list on the same page. Two taps take one away. A change is first only on that device; **Send the changes to an agent** makes a file, and an agent puts it into the game with `put` (below).

## From the command line

```
node tools/photo/edit-scene.cjs list                            the parts of the story, and the changes there are
node tools/photo/edit-scene.cjs walk lamp                       every page of that part: its name (at), its lines, who and what stands where, a picture
node tools/photo/edit-scene.cjs see lamp -p "When I was" -t 2   one moment
node tools/photo/edit-scene.cjs try my.json lamp                before and after, side by side
node tools/photo/edit-scene.cjs do my.js supper -t 40           a script of yours with the studio's own tools (reach, fingers, face), at that moment; writes the entry
node tools/photo/edit-scene.cjs put my.json                     into the game: then python3 build.py, and commit
node tools/photo/edit-scene.cjs drop ID                         out again
```

Order of work: `walk` or `see` to know what is there, write the entry, `try` it and **look at both pictures**, `put` it, commit.

An example, tried and not put into the game: the supper at second 135 from the grass behind Lisuna, with a little more light from the fire. One entry with `cam`, `lights` and Ralena's `face`:
[before and after](../qa/scene-edits/example-supper-before-after.jpg).

## An entry

```json
{ "id": "lamp-closer", "name": "the camera nearer, her head up", "at": "page:When I was small, I asked Mother how Father would know me if", "in": "Lisuna",
  "from": 1, "to": 6, "ease": 0.4,
  "cam": { "p": [0.7, 1.5, -1.9], "yaw": 160, "pitch": -4, "fov": 34 },
  "people": { "Lisuna": { "move": [0.1, 0], "turn": 12, "face": { "smile": 0.3 }, "bones": { "head": [-10, 0, 0] } } },
  "lights": [{ "p": [0.6, 1.7, -0.6], "c": [1, 0.75, 0.5], "i": 1.2, "r": 4 }],
  "say": [{ "was": "Which one?", "now": "Which hand?" }] }
```

| Field | What it says |
|---|---|
| `at` | Which part: `supper`, `page:` and the first 60 letters of a page, or `shot:` and the tag of a film's shot. `walk` prints it |
| `in` | Who everything is measured from: metres from where the scene puts them, turned as they are turned. Left out: the first person who is not Lisuna or Mateo |
| `from`, `to`, `ease` | Seconds into that part. No `to`: until its end. `ease`: how many seconds it takes to come and to go |
| `cam` | `p` in metres, `yaw`, `pitch` and `fov` in degrees. It cuts there; with `glide: 2` it takes two seconds |
| `hour` or `tod`, `rain`, `fog` | The hour (18.5) and the weather |
| `dim` | How much of the scene's own lamps is left, 0 to 1 |
| `lights` | More lamps. In a scene a lamp shines every way |
| `people` | `move` [x, z], `up`, `turn` (degrees), `off: true`, `face` (lid, jaw, smile, brow, browIn, wide, pucker), `bones` |
| `bones` | How much **further** each is turned than the scene turns it, in degrees about its own axes. So somebody who breathes or stirs goes on doing it. The names are those of the studio (docs/PHOTO-MODE.md) |
| `add` | New things, from the scenes' own store: `m`, `p`, `yaw`, `s` |
| `things` | What the scene already has: the `n`-th thing of kind `m`: `by` [x, y, z], `turn`, `s`, `off: true` |
| `say` | A line in other words: `was`, `now` |

## What to know

- **A line with a recorded voice is silent when its words are changed.** The recording still says the old ones. Tell Jessie which line needs a new take.
- **A new camera can stand behind a bush or inside a wall.** The scene was only ever cleared for its own cameras. The picture after `try` shows it.
- Captions stay what somebody says, never a description (CLAUDE.md, section 3).
- A leg that is bent further is no longer pulled to the ground by the game: look at the feet.
- Not in an entry: houses, plants, animals, the ground, blood and wounds, clothes, new people, a tilted camera, the beam of a lamp, the darkroom. The studio says so when it leaves something out. These still belong in the scene's code.
- Ralena's memory in the middle of the supper has no name of its own yet, and cannot be changed this way.
- With nothing saved for the page that is up, it costs one comparison a picture.
