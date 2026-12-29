# The heirs' character creator

Jessie, 25 Dec 2026: "Create a create a character for the heirs time that allows for the player to reuse the hair styles, and facial features of all models in the game, interchangeably." And: "Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models."

Her later answers of the same day win over older plans: look-alikes built by hand are allowed; stretching has a human range and a "No limits" switch; the first face is a mix with the parents in it; after the first sleep only hair and beard; ring and sliders side by side; Lina's features are in the rows with no name.

## What the player does

- A child heir, a new person, A Life on the Island, a free world and Creative all open the same page, once, at the water. The founder and people of the cast keep their own faces.
- The first face is a mix: two features of the mother, two of the father, the rest from others, never one whole person. "Stir the water" deals another mix. A chosen part stays when the water is stirred.
- Each part (face shape, head shape, forehead, brows, eyes, ears, cheeks, nose, mouth, jaw, chin, hair) is a row of photos. Whole-head views show an anonymous composite. The other photos isolate one feature. No photo carries a name.
- A part can be pulled with the ring beside the face, or with the same shapes as sliders. What a hand picks is never nudged.
- Skin, hair, body and voice are pages of their own; clothes are not chosen here. Nobody can be a child. Beards come from 16, and only when the beard files are in (`parts.json` `beards`).
- Until the heir's first sleep the basin at home offers the whole face again. After that, hair and beard only.

## Whose child

- [S] In families the cheekbones, the breadth of the face, the end of the nose, the lips and the inner corner of the eye run on most clearly. These are drawn first for the heir.
- [J] Since 29 Dec 2026, when both parents are known, all nine parts come from the two of them, and how many lean to which is chance (2 to 7 of nine). Jessie: "it can actually look like both parents and not look crazy", "it should be random, and sometimes kids do look more like one parent". With one parent known, two features are that parent's and the rest are their people's [G]. Growth, colours and sources: [CHILDREN.md](CHILDREN.md).
- [J] An heir who grew up in the game keeps the face of the child they were.
- [G] The first face is dealt only plain hairstyles: no cut that means mourning or punishment, no old woman's curls. Those are for the player to choose.
- [G] The face may be changed until the heir's first sleep, after that only hair and beard. An heir who was never given the page may have it once at the basin.
- [G] A mother who was held in the house: her features run on like anyone's, but no line speaks of the father as her husband.

## Every heir is somebody else than the founder

- The founder's marks are cleared whenever somebody else is played. Before 25 Dec 2026 every child heir was drawn, voiced and measured as Mateo within a second of taking over. Saves from that time are mended when they load.
- Gap: hair style, build and beard at birth were kept nowhere, so a mended heir gets those three drawn again from their own number (always the same).

## How it is built

| Piece | File | What |
|---|---|---|
| MADE16 | `055zzz7f-made-person.js` | recipe to head points; random, child, pick, pull |
| MADEDRAW16 | `055zzz7g-made-draw.js` | made face drawn as PEOPLE16 draws our people |
| CREATOR16 | `055zzz7h-creator.js` | the screen, the water, the photos, the ring |
| PAGES16 | `055zzz7i-creator-pages.js` | Skin, Hair, Body, You (no clothes page: Jessie, 27 Dec, clothes are got by playing) |
| HEIRFACE16 | `055zzz7j-heirs-face.js` | stamp, roads, first face, Done, saves, basin |
| HEIRVOICE16 | `055zzz7s-heir-voice.js` | how a made heir sounds (`055zzz7k` is WEAR16, `055zzz7q` is BODYJOINT16) |

Doors on current main: `PEOPLEHAIR16.fileOf` names a made face before the player is shut out; `PEOPLE16` never frees a made person to make room and binds their own places; `GARB16` cuts clothes to `MADEDRAW16.bodyOf`.

Saves, all optional: `dna.face16`, `dna.wear16`, `dna.voice16`, `P118.face16due`, `P118.face16`, `P118.par16`. Old saves have none of these and still load.

Switches: `S.made16 === false` shuts all of it. Spoken lines stay off until they have been read (`HEIRFACE16.lines`).

## The photographs

Tools: `tools/creator/tiles.cjs`, `tiles-lab.js`, `tiles-words.json`. Test: `tests/creator-tiles.cjs`. Files: `game/characters/parts/tiles-<row>.jpg`, `tiles.json`.

- Everybody is their young twin at 25, in nobody's skin and one middle brown, before the same doorway. [G]
- The lens stands 1.2 m away. [S] Ward and others 2018, "Nasal Distortion in Short-Distance Photographs".
- After each photograph, an eye together with a mouth, or more than 30 in a hundred of the face, and the picture is refused. Face shape and hair, and the shapes h1 to h8 of head shape, are photographed on the averaged head, which is nobody. [G]
- Forehead, cheeks, nose, jaw and chin are framed close enough that the watchman lets them pass: the forehead sits above the eyes, the cheek is the cheek alone, the jaw and chin leave the neck out. Face-shape photos are lit so the averaged head can be read, and the shoulders are left out of those pictures; hair photos leave the shoulders out as well.
- [G] Face, head and forehead views share a fixed exposure per row, with a gentle roll-off in highlights. Check both angles at selection size and keep each JPEG under 250 KB.
- Each photo has a line that tells what is seen: no names, no praise.

## Into the picture

- [S] Layer mixing of parts: Blanz and Vetter 1999. Pulling a point: Lewis and Anjyo 2010. Best turn: Horn 1987, Theobald 2005. Skin from melanin and blood: Donner and Jensen 2006. Table numbers [G].
- One shared body (`parts/one.bin`). The game's own coarse body is carried over to its fine skin. Hair of any saved style is fitted to this head.
- Hair files used by the creator that are not a living person's model on main: `hair/lina-fen` (thin curls) and `hair/oswin-reed` (heavy with salt). The models of those two stay on their own tasks.

## Gaps

- Mateo and Gil are not givers yet. Their features wait until they are added at the end of `tools/creator/kit.py` `GIVERS`, then the parts, skins and photos are made again.
- Beard styles for a made heir need `root-beard-*.jpg` and a filled `parts.beards` list. Until then the Hair page leaves the beard row out.
- People's spoken lines about a made face are written and switched off.
- No real phone has been tried.
