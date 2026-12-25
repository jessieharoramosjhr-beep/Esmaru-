"""Mateo's own cut. Jessie, 25 Dec 2026: "make a hairstyle that looks good, specifically for Mateo [...] it does have to look amazing in its own regard", "Level that hair up", and
"Give him dark hair actually". Thick, dark curls pushed off the forehead with a hand: high in front, over to his right, two locks fallen back on the brow, close at the
temples, over the tops of the ears and down to the collar.
Why this length: about 1495 a Castilian of his age was neither cropped nor long-maned (docs/research/CASTILIAN-FACES.md, section 4.11). Columbus in 1498 calls long smooth
hair cut to a shape "cut in the manner of Castile" and says others wore theirs very long, "others like us"; hair rounded to the middle of the ear was what the synod of the
Canaries ordered for clergy in 1497. So: no bare ears, no shaved nape, no short sides; and cut with shears, so no two ends are level.
Grown by full-curls.py (the same curls, uncut, with a parting), so it fits anyone; the same options can be set."""
import importlib.util, os
_s = importlib.util.spec_from_file_location('full_curls', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'full-curls.py')); F_ = importlib.util.module_from_spec(_s); _s.loader.exec_module(F_)
DARK = dict(root=[.0036, .0027, .0023], tip=[.0105, .0068, .0050])                   # nearly black, brown only where the sun goes through it
LOCKS = ((-8, 4, .112, -.20), (-17, 4, .100, .10), (24, 4, .080, .30), (-62, 4, .055, .05), (63, 5, .055, -.05))      # two on the brow, one at the other temple, one before each ear
CUT = dict(flank=.50, crest=.016, sweep=-.30, trim=.28, lift=.9, top=.32, tail=.010, fine=1.4)


def grow(P, look={}, tall=.84, long=.78, loose=.82, full=.90, fringe=LOCKS, cut=None, **opt): F_.grow(P, {**DARK, **look}, tall=tall, long=long, loose=loose, full=full, fringe=fringe, cut={**CUT, **(cut or {})}, **opt)
