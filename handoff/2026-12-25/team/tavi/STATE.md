# tavi, state (03:50)
- FACE settled in tools/people/cast/tavi.py (longer oval, short concave broad nose, wide-set eyes, full wide mouth); person.sh tavi dressed all queued/built (log b.log). "tavi body ready" in done.txt.
- Quick tools here (no queue): fp.py out.jpg tavi hesa (faces in grey, 4 s); hgrow.py tavi <style> + hprev.py out.jpg tavi (hair on the skin with the game's own hair light; V="yaw,pxperm,dx,dy;...").
- Lab picture: PRIO=1 slot.sh browser node shotc.cjs @tavi-a.json in $S/bench (root $S/crew/tavi/game).
- Writing: tools/hair/styles/waves-plaited-back.py (loose waves to the chest, front strip plaited back from both temples, tied behind, own tail; moves). Then LOOK/HAIR, skin rounds, compare with hesa.
- 04:00 waves-plaited-back.py works and looks right offline (hg.sh out = grow + picture); HAIR in cast/tavi.py uses it. Next: person.sh tavi dressed hair, lab pictures, skin and eyes rounds, sisters side by side.
- 04:05 hairline, parting done; marks() (tired eyes, uneven brown, moles) written into cast/tavi.py, not yet seen. Build 'hair' + lab 'tavi-b' (HESA=1) wait in the queue (b2.log, l2.log). lab.sh out face|close|full makes the lab picture.
- 04:15 shared sister values taken over (NOTES.md). Queued: hair build -> lab tavi-b; then full build b3.log -> lab tavi-c (both sisters).
- 04:20 offline face+hair+eyes picture works: quick.sh [shape] (skin into w/), hg.sh, hv.sh (hp2.py) -> f1.jpg looks right. Hair build in game files made 04:14. Lab tavi-b, build b3, lab tavi-c in the queue. shotc-tavi.cjs has long timeouts.
