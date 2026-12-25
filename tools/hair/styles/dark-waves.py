"""Mateo's own cut, in waves. Jessie, 25 Dec 2026, about the same cut in curls (dark-curls.py): "The hair is too curly in that one compared to all the other styles tone it down make it wavy",
and before that "At least wavier hair". The cut, its length and the hand that pushed it back are the same; every lock falls in a slow S instead of winding, and its neighbours swing with it, as
at the lengths before and after it (short-waves.py, collar-curls.py, shoulder-curls.py). The curls stay a style of their own.
Why this length: dark-curls.py and docs/research/CASTILIAN-FACES.md, section 4.11. A guess: that one turn of his wave takes seven to eleven centimetres of hair.
The same options as dark-curls.py; wave: 0 the curls, 1 the waves."""
import importlib.util, os
_s = importlib.util.spec_from_file_location('dark_curls', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dark-curls.py')); D_ = importlib.util.module_from_spec(_s); _s.loader.exec_module(D_)


def grow(P, look={}, wave=1., full=1.22, cut=None, **opt): D_.grow(P, look, full=full, cut={'wave': wave, **(cut or {})}, **opt)
