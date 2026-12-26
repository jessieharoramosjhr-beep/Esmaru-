# The six heads (26 Dec 2026, from the lead)

Read in this order: this file; `$S/crew/COMPANY.md` (parts 1 to 4, 5, 5b); the sheet of each person you make (`$S/crew/<slug>.md`, part 4 above all); `tools/people/README.md` in the tree. S = $S.

**What Jessie asked (say "they"):** new models for the crew at the level of Lisuna's people; the old ones give only features ("use like the features and stuff like that", never the mesh). "photorealism, not just realism": a still should be taken for a photograph. "Everybody should be a main character in their own way."
What they turned down on Mateo, so it isn't repeated: a face that looked "deformed", a nose that looked "operated", "too feminine" on a man, hair like "a bad tv wig" or a helmet, lip colour only on the inside of the lips, a woman of the islands who looked like somebody else "with brown skin". Faces have asymmetry, pores, real lids that lie on the eyeball, a neck that belongs to the head.

**The tree:** `$S/wCrew` (main f9081ef with the sisters' newer tools merged; nothing committed; do not commit). `. $S/crew/env.sh` sets everything (B = python with numpy, scipy, Pillow, bpy) and goes there.
**Steps:** `$S/crew/person.sh <slug> [shape hair skin body pack]` (one heavy step at a time for the whole crew, low priority, because Mateo's body and the sisters are being tested on the same four cores: never go round it, never start a browser except where your task says so, and then only through `exec 9>$S/tmpjs/qC.lock; flock 9; ...; 9>&-`).
**Looking, without the game:** `$B $S/crew/view/face.py <out.jpg> <slug>` = the bare face in clay in 2 s, from `tools/people/cast/<slug>.py` (FACE and `bend`): use it for every small change. `view/prev.py <npz> <out.jpg> [head|body] [skin folder]` = the built shape. `view/view.py <slug> <out.jpg> [yaws] [span m] [dy] [px]` = skin and hair together. Put pictures in `$S/crew/look/<slug>-*.jpg` and LOOK at each one with Read before you go on.
Old models: `$S/crew/old-<slug>.jpg`. Finished neighbours: `$S/crew/look/try-gil.jpg`, `qa/mateo`, `qa/gil`, `qa/people-look`.

**Who may write what.** Sculptors: `tools/people/cast/<their slugs>.py` and nothing else in the tree. The hairdresser: `tools/hair/styles/<new>.py`, `tools/hair/people.py`/`groom.py` only if a style can't be made without it (nobody else's hair may change by a byte: check two finished people), `tools/people/beards.py` (new, shared). If you need another shared tool changed, put a function in your own file and write in `$S/crew/NOTES.md` what the tool should learn.
**Heights** stay those of the old dumps in this round; the crew's own heights come with the bodies. Judge faces at their true width (not the 7 % narrower of the open world).
**Diego:** make his FACE at 25 first, keep it as `FACE_YOUNG` in his file (his father walks out of the cave with that face), then age it.
**Fray Tomás:** bearded (28 mm) is the default because it is in Jessie's picture; the bare face under it has to be finished too, for the shaved one.

Notes for the next one along go into `$S/crew/NOTES.md`, a few lines each, with the time.
