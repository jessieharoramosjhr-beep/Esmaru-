# Making her people: faces, skin, bodies

**Read who they are first** (Jessie, 24 Dec 2026: "look at the character briefs so you don't make mistakes like this again"): their row in
"The fifteen" in the Reference Art Brief and their card in `game/story/cast.json` (age, hair, build, what they always wear). Check the
finished model against both.

Offline tools. They turn who someone is in the story into the model the game loads from `game/characters/people/`. The hair is
grown by `tools/hair/people.py`. Everything rests on the public-domain base head and body in `tools/leads/base` (CC0) and on the
layout of Lisuna's own body, so one shader, one set of expressions and one set of hands fits everyone.

They need numpy, scipy, Pillow and Blender's `bpy`.

    node   tools/people/dump.cjs   dumps/ [slug ...]            # what the game itself makes of each person: size, bones, clothes
    python tools/people/template.py lisuna.npz dumps/mesh.json work/template.npz        # the shared body; a fourth word, `bare`, for a bare chest
    python tools/people/person.py   work/template.npz dumps/<slug>.json work/<slug>.npz # their head on it, their size, their bones
    python tools/hair/people.py     dumps/ hair/ work/ <slug>                           # their hair, and the shade it throws on their skin
    python tools/people/skin.py     lisuna.npz work/<slug>.npz <slug> work/<slug> dumps/ hair/   # the head's colour and relief
    python tools/people/body.py     work/<slug>.npz <slug> work/<slug>                  # the skin below it, and what they wear under their clothes
    python tools/people/pack.py     lisuna.npz work/template.npz work/ dumps/ hair/ <slug>       # writes game/characters/people/<slug>.*
    cp hair/<slug>.json hair/<slug>.bin game/characters/hair/

`lisuna.npz` comes from `tools/leads/lisuna_body.py`. `pack.py` needs `MESHOPT` set to an installed `meshoptimizer` (npm).

Change the hair and `pack.py` has to run again (the hair's shade is stored with the skin). Change the face and all of it does.

| File | What it holds |
| --- | --- |
| `cast/<name>.py` | **one file for each person**, with Jessie's words for them at the top: `FACE` (shape), `SKIN` and `marks` (tone, sun, age, freckles, brows, stubble, scars), `LOOK` (eyes, lashes), `HAIR` (a style from `tools/hair/styles`, the hairline, the colours) |
| `faces.py` | shapes the head: a mix of the base's grown heads and their own features |
| `skin.py` | paints the head: the painters for lines, spots, stubble and scars |
| `body.py` | sun and dust, elbows, knees, feet, and the undyed goatskin everyone has on under their clothes, so nobody is ever undressed |
| `pack.py` | eyes, lids and gaze; draws skin in under the game's clothes; two levels of detail; writes the files |
| `lod.mjs` | the lighter list of triangles for a few metres off (meshoptimizer) |
| `dump.cjs` | opens the game's character lab and writes out each person as the game builds them |

To put someone in the game: their file in `cast/` with a hairstyle from the set, then their slug in `OWN`
of `055zzz6zb-people-hair.js` and `055zzz7b-people.js` (and in `CAST` there if they are in Lisuna's first days).

Looks follow, in this order: what Jessie says, their pictures (`docs/concepts`), `game/story/cast.json`, the briefs. Ages and
clothes are never changed here.

Pictures are kept by address on players' devices (`game/sw.js`). `pack.py` writes a mark of the pictures (`pics`) into the person's `.json` and
the game asks for `<name>-skin.jpg?v=<pics>`, so a repainted person reaches everyone at once.
