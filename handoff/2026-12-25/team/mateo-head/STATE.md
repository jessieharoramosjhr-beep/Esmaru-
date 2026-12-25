# Mateo's head, skin and body (state, 04:05)
- Shared files person.py and faces.py: my own small edits are OUT again (not mine to change). Everything runs from my files:
  - tools/people/mateo_body.py: 1) "<mhb.json> <template-bare> <dump>" puts his body into the dump (always start from t/mateo0.json: cp to m1.json, run, cp to people2/mateo.json); 2) "make <template-bare> <dump> <npz>" runs person.py on a dump whose head joint lies at the chin and puts the true joint back.
  - person.sh mateo ... all would call person.py plainly: head 23 mm too high. Use pj.sh for the shape, then person.sh mateo bare hair / paint. Tell the lead.
  - tools/leads/base/shape/own/mateo.target.gz = the soft pull of the face fit (t/target.py from t/mateo-face.npz, which t/fit.py writes), used as 'own/mateo': 1 in cast/mateo.py FACE.
- cast/mateo.py: FACE from the fit, shape() = muscles + spine weights (heights in his own metres).
- t/fit.py + t/show.py fit the face to ref/heads.png; look: fit6.jpg. t/bodyview.py = body beside the sheet. pj.sh = shape only, through the queue (body3.jpg).
Next: look at body3.jpg, say "mateo body ready" in done.txt, NOTES.md; then skin (moles, brows, lips, stubble, body hair, linen drawers), expressions.
(04:20) New: t/fit.py now also places the brows and the fold of the upper lid (fit9.jpg is good, brought into the cast file). cast/mateo.py has SKIN, BEAUTY, marks(), body() (chest hair, nipples, tan line; t/trybody.py + t/seebody.py test it alone).
 pj.sh [picture] ["shape hair paint"] does everything of person.sh the right way for him. t/where.py: place on the sheet -> place on the painted head (hP), written to t/where.txt after each shape.

(04:40) work2/mateo.npz holds the good shape (body final, "mateo body ready" is in done.txt, notes in NOTES.md). New since: the eyes. fit.py now fits the OPENING of the eye to the sheet (curves UP/LO, .1 to .3 mm), balls 15.5 mm set under it, no lid inside its
ball; `mateo_body.py` `lids()` makes his own blink (the base's blink shut past the corner). Scratch steps: `t/go.sh` = fit, target, cast weights, shape into t/new2.npz (one minute, run directly); `t/lids.sh` = only the blink again + pictures at 0/.5/1 (blinkcmp.jpg, PASS);
`t/expr.sh npz skin.png out.jpg` = expressions without the game; copy new2.npz to work2/mateo.npz when good. Paint: `PRIO=1 $S/team/slot.sh build $S/team/mateo-head/pj.sh body4.jpg "hair paint"`. BEAUTY in cast/mateo.py holds where.py's places (3D, nearest point), good.
