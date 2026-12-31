"""Everything the game reads of the turnstone: python3 -B export.py ../../../game/characters/animals  (about a minute; --shape: only the models)"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesh, shape
out = sys.argv[1]
if '--shape' not in sys.argv:
    import paint; paint.main(out)
V, I, L = mesh.build(); b = b''; at = []
for v, i, l in zip(V, I, L):
    a = len(b); b += v.tobytes(); b += b'\0' * (-len(b) % 4); c = len(b); b += i.tobytes(); b += b'\0' * (-len(b) % 4); at.append(dict(v=a, n=l['v'], i=c, m=l['i'], cut=l['cut']))
r = lambda q: [round(float(x), 5) for x in q]
json.dump(dict(bytes=20, lod=at, hip=r(shape.HIP), skull=r(shape.SKULL), leg=[shape.L1, shape.L2], arm=r(mesh.ARM), sho=r(mesh.SHO), tail=r(mesh.TAIL), gape=r(mesh.GAPE), tip=r(mesh.TIP)), open(out + '/turnstone.json', 'w'), separators=(',', ':'))
open(out + '/turnstone.bin', 'wb').write(b); print(len(b), [(a['n'], a['m'] // 3) for a in at])
