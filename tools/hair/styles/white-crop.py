"""White crop: an old soldier's hair, still thick for his years, fifteen to twenty millimetres, stiff as a brush: it stands at the crown, white on top with a cast of yellow, iron grey behind the ears
and in the nape.
Made for Diego, the oldest of the company (docs/research/CREW.md). Hair goes white from the temples up and last in the nape, and white hair is coarser and stands more than the dark hair it was. He
cuts it with shears when it itches, and had the nape scraped bare a week ago. The bare corners are the line in his cast file.
The hair is made by square-crop.py's crop(); here it stands more, each hair more its own way, the front softer. On a white head every dark gap counts, so more of it is single hairs.
Options as in square-crop.py. The colours: root, tip in look are the few dark hairs left (iron), white the white ones, grey (.86) how many of all are white; cord the iron grey of the nape, and pale where
that begins and is full, degrees down from the crown, and how much of the hair there it takes: None for a head white all over."""
from growth import *
import importlib.util
def _beside(name): s = importlib.util.spec_from_file_location('kit_' + name.replace('-', '_'), os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


LOOK = dict(root=[.120, .108, .090], tip=[.190, .172, .142], white=[.430, .388, .318], grey=.84, cord=[.150, .138, .118], sheen=[.80, .77, .70], least=.012)


def grow(P, look={}, long=(18., 15., 12., 6.), stand=(1.30, .90, .26), own=.22, square=.8, sit=.22, full=1., ring=1.15, pale=(70., 124., .85), beard=None, cap=None, bare=7., fine=1.3, calm=.22, coats=(.85, .85, .75), seed=6100, **opt):
    twice(P, lambda c: _beside('square-crop').crop(P, {**LOOK, **look}, long, stand, own, square, sit, full, ring, pale, beard, c, seed, whorl=(158, 31), bare=bare, fine=fine, calm=calm, coats=coats), cap)
