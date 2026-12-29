"""Her people's hair, groomed one by one on their own heads, bodies and clothes (the mesh the game builds for each, written out
by the character lab). Every style is a file in styles/ and fits any head, because it is grown on whichever head it is given. Jessie,
24 Dec 2026: "Keep multiple hairstyles though, so that it could be reused with different characters", and "save any hairstyle, like,
even if I don't end up using it": a style nobody wears any more stays in styles/.
Who wears which is in ../people/cast/<name>.py (HAIR), from the briefs, never from chance:
  "Hair tells your story" (Reference Art Brief): long or braided hair marks rank and keepers wear braids; walkers tie theirs back;
  hair cut short is mourning, or a punishment.
name-beard: the head of hair alone, for the creator's hairstyles, where the beard is chosen by itself and anybody may wear the hair.
A beard that comes and goes is a set of files of its own, so it goes with any head of hair or cap: <name>-beard-<length or shape> (BEARD in the cast file).
  python tools/hair/people.py <folder of dumped people> <out folder> <folder of heads, tools/people/person.py> [name | name="style" | name+beard | name+beard:short,full | name-beard ...]   (numpy, scipy)"""
import glob, importlib.util, inspect, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'people'))
from groom import *
from cast import CAST


def style(name, whole=False):
    """a style by its name: slick-braid (or "slick braid")"""
    name = name.replace(' ', '-'); spec = importlib.util.spec_from_file_location('style_' + name.replace('-', '_'), f'{HERE}/styles/{name}.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m if whole else m.grow


STYLES = sorted(os.path.basename(f)[:-3] for f in glob.glob(HERE + '/styles/*.py'))
LINES = dict(F=LINE_F, M=LINE_M)


def person(folder, slug, heads, out):
    """someone's head, ready to work on, and what they wear: style, colours, options"""
    h = dict(CAST[slug].HAIR); line = h.pop('line', 'F'); P = Person(folder, slug, LINES.get(line, line) if isinstance(line, str) else line, heads, h.pop('gown', None)); P.out = out; return P, h.pop('style'), h.pop('look', {}), h


if __name__ == '__main__':
    folder, OUT, heads = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
    for k in sys.argv[4:] or CAST:                             # a person, or a person in another style to try it: asha-wren="slick braid"
        t = time.time(); k, own, kinds = k.partition('+beard')
        if own:
            b = dict(CAST[k].BEARD); m = style(b.pop('style'), True); look = b.pop('look', {})
            for kind in kinds.strip(':').split(',') if kinds else m.KINDS: P = person(folder, k, heads, OUT)[0]; m.grow(P, look, kind, **b)
            m.picture(P.face, P.face['UV'], f'{OUT}/beard-roots.jpg'); print(k, 'beard', round(time.time() - t, 1), 's'); continue      # the picture is everybody's: characters/people/beard-roots.jpg
        k, bare, _x = k.partition('-beard'); k, _, other = (k + _x).partition('='); P, name, look, opt = person(folder, k, heads, OUT); opt = {**opt, 'beard': None} if bare and 'beard' in opt else opt; grow = style(other or name); grow(P, look, **({k_: v for k_, v in opt.items() if k_ == 'cap' and 'cap' in inspect.signature(grow).parameters} if other else opt)); print(k, other or name, round(time.time() - t, 1), 's')
