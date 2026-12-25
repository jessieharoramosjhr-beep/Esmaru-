"""Everyone who has a model of their own, one file each: <name>.py holds FACE, SKIN, marks(M, K), LOOK and HAIR, with Jessie's own
words for the person at the top. The makers beside this folder (faces.py, skin.py, pack.py) and tools/hair/people.py read them here."""
import glob, importlib.util, os
ME = os.path.dirname(os.path.abspath(__file__))


def _load(f): name = os.path.basename(f)[:-3]; spec = importlib.util.spec_from_file_location('cast_' + name.replace('-', '_'), f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return name, m


CAST = dict(_load(f) for f in sorted(glob.glob(ME + '/*.py')) if not f.endswith('__init__.py'))
