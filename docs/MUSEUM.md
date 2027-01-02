# The museum of 2026 and the lab under it: handoff

Row 102 of [the work sheet](unfinished-work.md). Work branch: `claude/dreamy-gates-fnm7yu`. **Unfinished: nothing of it is in the players' game.**

## Jessie's words (the newest wins)
- "Begin making this museum for the time cave" (with six pictures and six plan sheets, A-01 to A-06).
- "No, I don't want just design. I want you to actually start building the building based off of everything that I sent you."
- "I want realism. I want the whole building to look amazing and realistic [...] you should in the script. You should see what you need. Along with the photos that I sent."
- "The idea is that the porch that you walk into when you walk through the time cave is still going to be there, obviously updated. It should be part of the blueprint and the plan. But when you turn back around, the time cave is gone and you have to walk to the museum."
- "Don't make an entirely new island. Use the same island, just remove the buildings, obviously, like kind of even out the terrain so that the buildings can fit. But the museum should be on an island. Check the which region would it best fit in."
- The brief that came with it: real designs only (her clothes, the time cave, the 2026 city), no meter or timer on screen, English without captions, nothing bloody, nothing explained.

All 2 January 2027. What decides: Jessie's newest word; then the scripts U32 and U33 (`claude/five-chimneys-scripts`, `docs/scripts/five-chimneys/`); then the plan sheets for where things are; then the pictures for how it looks. The pictures show the look and never go into the game.

- 2 Jan, 09:24, with page 01 of the exhibition guide (`docs/concepts/museum/exhibition-guide-01.png`): "Make sure the people are randomly made from character customization, not the old make human, also add this too the museum somewhere". So: everybody in the museum and the lab is thrown by MADE16 (the scientist with Lisuna's face is the story's own exception), and the page hangs on the wall and lies on the desks as it is.

## Where it stands
Part 2 of [the map](place-map/README.md): the headland of her own bay, porch doors at island 62, 224, turned 30°, looking out over the cove to her rock at 83, 236. That bay is the same on every story island (`HH.herShore16`). Only in 2026: today's ground is not touched. The ground was evened out and the buildings of today left away in `tools/museum/outside.py`, not in the game's own terrain.

## What is built
| | |
|---|---|
| The building | three floors, 48 by 32 m, the court, the stair, both galleries, reading room, lounge, shop, porch with its rail, planters and two flags |
| Her things | cape, two cups, two dresses, boundary stone, child's necklace, bone piece, a Keilan house with the mill, a model of the island, every sign of the script in Spanish and English |
| Outside | the real bay in 2026: hotels, crane, road, beach, her rock, breakwater, sea and sky |
| The way in | the cave goes white, her feet are on tiles, the sea is before her; when she turns round there are two glass doors and they open by themselves |
| Walking | rails, stairs, cases and walls are solid; `tests/museum.cjs` plays it on the controller |

**Missing:** the lab (B1 to B3), the visitors, the men in suits, the script's moments and captions, the phone version's look.

## How it is made
```bash
S=somewhere outside the repo; export MUSEUM_TEX=$S/tex          # needs Blender as a module (pip install bpy), numpy, Pillow, and CC0 textures
python tools/museum/pictures.py $S/tex $S/cc0                   # stone, cloth, signs, books, flags
python tools/museum/bake.py $S/bake 36                          # the light, in Cycles. About half an hour
python tools/museum/export.py $S/bake $S/tex source/unfinished/museum
python tools/museum/outside.py source/unfinished/museum 1 64 shell   # what is seen outside; a place's two panoramas and the sky come from the same file
```
- `building.py` is the plan in metres (x east, y north, z up), `exhibits.py` what stands in it, `scene.py` the materials, `mark.py` her father's mark, `geo.py` the small tools.
- **The light belongs to the points.** Change any shape in `building.py` or `exhibits.py` and the light must be baked again before `export.py`, or it lands on the wrong faces.
- `source/unfinished/055zzzzzzzzz3-museum.js` (HH.museum16) draws it and walks her through it. It is one more time of the caves: `TC112.vis` with era `museum`.

## Look at it
```bash
UNFINISHED=055zzzzzzzzz3-museum.js node tools/photo/shoot.cjs --open 8917
node tools/photo/shoot.cjs --to 8917 --ev "(async()=>{await HH.museum16.load();return HH.museum16.enter()})()"
```
`HH.museum16.shot([x, y, z, which way, up])` gives one picture: 0 looks to the city, 180 to the sea. Test: `python3 build.py --unfinished 055zzzzzzzzz3-museum.js`, then `node tests/museum.cjs` (`PLAN=1` for the plan alone, two seconds).

## For Jessie to decide
- **When it opens.** Until then `HH.museum16.way = true` opens it: the cave that would show 2026 leads here instead. U32 says any open day after Day 4, or when she thinks her people have won.
- **Her father's mark.** Three ideas in `tools/museum/mark.py`. Everything (bone piece, necklaces, boundary stone, flag) takes it from there.
- "Museo Nacional de Esmaru" (the script) or "Museo de Esmaru" (the picture). The wall over the door has the picture's, the welcome sign the script's.
- What happens to her after the tracker; the script's three suggestions (the child's necklace, hiding beside the mannequins, the number if she is caught upstairs).
