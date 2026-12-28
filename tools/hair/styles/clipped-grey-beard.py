"""Clipped grey beard: nine millimetres at the chin, six on the cheeks, five on the lip, kept with scissors and no mirror; white at the chin, still black at the corners of the jaw.
Made for Samuel, the physician of the company (docs/research/CREW.md): it climbs high on the cheek and thins out there hair by hair, and goes down the throat into two or three millimetres of stubble. Fits
any man of fifty and more. So short that every hair stands by itself at its own slant, and nothing hangs or gathers.
Made with round-beard.py's kit; worn like it, as a file of its own (BEARD, kind 'clipped') or inside the hair's file (beard=dict(style='clipped-grey-beard')). The skin under it has to be painted with the
same `where` (tools/people/beards.py, long .005 or so): at this length half of what one sees is that.
where, long (chin, jaw, side, lip, sideburn, throat), grey, spots, full, look as in round-beard.py"""
import importlib.util, os
_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'round-beard.py'); _s = importlib.util.spec_from_file_location('kit_round_beard_clipped', _f); R = importlib.util.module_from_spec(_s); _s.loader.exec_module(R)
KINDS = dict(clipped=dict(most=10., least=3.)); SET = dict(clipped=dict(cards=1500, crows=3, wires=2100, wrows=2, width=.0040, wild=.32, off=(.0003, .0022), wave=(.0001, .012)))
LOOK = dict(root=[.0300, .0255, .0215], tip=[.0560, .0490, .0410], cord=[.440, .410, .365], sheen=[.60, .57, .53]); LONG = (9., 8., 6., 5., 5., 2.6)
WHERE = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4580, 1.4590, 1.4655, 1.4790, 1.4960, 1.5150, 1.5180], soft=(.0030, .0180), low=1.374, bare=.40)
SPOTS = [(0., 1.4120, .0220, .0200, .96), (.0235, 1.4300, .0100, .0110, .72), (.0520, 1.4560, .0150, .0170, .62), (0., 1.4540, .0300, .0070, .60), (.0350, 1.4350, .0110, .0120, .50), (.0650, 1.4900, .0100, .0200, .70), (.0480, 1.4230, .0120, .0100, .16)]      # the last: the corners of the jaw keep their black


def grow(P, look={}, kind='clipped', where={}, long=LONG, grey=1., spots=SPOTS, seed=371, **opt): R.grow(P, look, kind, where={**WHERE, **where}, long=long, grey=grey, spots=spots, gather=0., seed=seed, kinds=KINDS, set_=SET, base=LOOK, **opt)


def attach(P, b): b = dict(b); w = b.pop('where', {}); R.attach(P, {**dict(kind='clipped', where={**WHERE, **w}, long=LONG, grey=1., spots=SPOTS, gather=0., share=.62, seed=371, grey_hairs=2), **b}, base=LOOK, kinds=KINDS, set_=SET)


picture = R.picture
