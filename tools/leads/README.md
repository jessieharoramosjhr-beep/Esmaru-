# Making a lead's head, skin and body

Offline tools. They read Jessie's supplied model and reference picture and write what the game loads from
`game/characters/lisuna/`. They need numpy, scipy, Pillow and Blender's `bpy` (for the supplied model only).

    python tools/leads/lisuna_body.py  work.npz          # the head shaped and joined to her neck, arms lengthened, weights
    python tools/hair/lisuna.py        work.npz hair/    # her hair, and shade.npy: the shade it throws on her skin
    cp hair/shade.npy out/
    python tools/leads/lisuna_skin.py  work.npz out/     # her head's colour and relief, painted at 6 to 9 pixels a millimetre
    python tools/leads/body_skin.py    work.npz out/     # her body's colour, and the base layer of top and briefs
    python tools/leads/export.py       work.npz out/     # lead.json, lead.bin and the pictures the game loads

**Her body since 26 Dec 2026** (docs/LISUNA-BODY.md) is made after these, from the shared public-domain body, and her clothes are cut on it:
`body_shape.py` (shape, then into `lead.bin`), `body_paint.py` (skin), `old_dress_fit.py` (the old outfit taken in), then `tools/people/lisuna_outfits.py`.
`body_skin.py` above is the older skin, no longer loaded.

The hair comes before the skin because the painter darkens the scalp under her roots (`tools/hair/roots.py`) and the export
stores the hair's shade.

| File | What it is |
| --- | --- |
| `base/` | the MakeHuman-type head and body (CC0) with its shape and expression targets |
| `lisuna/head-fit.npz` | the base head as fitted to the reference |
| `lisuna/ref_alb.npz` | the reference's face with its light taken out. Only the face is kept, not the picture |
| `leadkit.py`, `meshkit.py` | targets, subdivision, welding, rasterising, nearest points |
| `skinmap.py` | how the head is laid out flat in its picture |
| `shape_arms.py` | the arms' lengths and thickness |
| `colour_fit.py` | prints what the game's last colour step does to a colour, so painted skin comes out as painted |

`lead.bin` holds 48 bytes a point: place, normal and openness, picture place, four bones and weights, twelve expression
numbers, then how curved, how thin, how much hair shades it, what it is, and its cone of open sky. The reader is
`055zzz7-lisuna-body.js`; the light is `055zzz7a-lead-skin.js`.

A picture that has already been pushed must get a new name when it changes: `game/sw.js` keeps pictures for good.
