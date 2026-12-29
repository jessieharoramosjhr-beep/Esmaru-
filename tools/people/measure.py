"""A face held against studies: the distances anthropologists take, taken on one of ours, in millimetres. Nobody has to be the average of their people; they should lie among them.
What falls far outside (beyond two spreads) is more likely an error of ours than somebody's likeness.
  python tools/people/measure.py <work/slug.npz> <lisuna.npz> <study> [<study> ...]          studies: dakar-f dakar-m granada-f granada-m morocco
Points as in Soumboundou and others 2023: alal width of the nose, nsn its height, nprn its bridge, snprn how far the tip stands out, enen and exex between the inner and the outer corners of the eyes,
chch width of the mouth, snls skin of the upper lip, lssto and stoli the upper and the lower lip, ngn face from the root of the nose to the chin, sngn its lower part. The breadth at the cheekbones is
given but not judged: the studies take it at a point farther forward than ours. Where the numbers come from: docs/research/NDAMBI-AND-YUSUF.md."""
import sys
import numpy as np

STUDY = {      # mean and spread
    'dakar-f': dict(alal=(37.2, 3.3), nsn=(48.6, 3.2), enen=(32.7, 2.8), exex=(87.9, 3.2), nprn=(39.1, 3.5), snprn=(16.6, 2.3), chch=(46.9, 4.0), snls=(7.5, 1.5), lssto=(10.1, 1.9), stoli=(13.5, 1.6), ngn=(107.1, 8.1), sngn=(60.2, 5.4)),
    'dakar-m': dict(alal=(41.0, 3.2), nsn=(50.2, 3.9), enen=(33.5, 5.1), exex=(89.4, 4.1), nprn=(40.6, 3.5), snprn=(17.8, 2.6), chch=(49.9, 5.3), snls=(8.3, 2.5), lssto=(11.0, 2.5), stoli=(14.3, 1.8), ngn=(111.7, 6.9), sngn=(63.3, 6.5)),
    'granada-f': dict(alal=(31.2, 2.2), nsn=(56.2, 2.8), enen=(31.4, 2.8), exex=(86.6, 3.2), nprn=(47.6, 3.0), chch=(47.3, 3.7), lips=(11.8, 2.5), ngn=(119.7, 4.3), sngn=(66.0, 4.2)),
    'granada-m': dict(alal=(36.6, 3.3), nsn=(56.9, 4.5), enen=(32.5, 4.5), exex=(90.4, 4.7), nprn=(48.4, 4.8), chch=(51.1, 4.8), lips=(13.1, 3.8), ngn=(120.4, 8.2), sngn=(66.8, 8.1)),
    'morocco': dict(alal=(33.8, 4.4), nsn=(49.6, 4.9)),
}
# every head has the same mesh, so the same points are everybody's: found once on the shared head by its shape (left ones; the right one is their mirror)
MID = dict(n=132, prn=297, sn=5160, ls=5204, sto=494, li=1758, gn=6439)
SIDE = dict(al=9183, en=3213, ex=7470, ch=2626, zy=None)


def measure(z, shared):
    """z: the person (person.py). shared: the head every face is made on, to find the right side's points"""
    P, Q = z['P'] * 1000., shared * 1000.; two = {}
    for k, i in SIDE.items():
        if i is None: continue
        two[k] = (i, int(np.argmin(((Q - Q[i] * [-1, 1, 1]) ** 2).sum(1))))
    d = lambda a, b: float(np.linalg.norm(P[a] - P[b])); m = MID; w = lambda k: d(*two[k]); f = (np.abs(P[:len(Q), 1] - P[m['prn'], 1] - 12) < 9) & (P[:len(Q), 2] > P[m['prn'], 2] - 85) & (z['part'][:len(Q)] == 0)
    return dict(alal=w('al'), nsn=d(m['n'], m['sn']), enen=w('en'), exex=w('ex'), nprn=d(m['n'], m['prn']), snprn=d(m['sn'], m['prn']), chch=w('ch'), snls=d(m['sn'], m['ls']), lssto=d(m['ls'], m['sto']), stoli=d(m['sto'], m['li']), lips=d(m['ls'], m['li']),
                ngn=d(m['n'], m['gn']), sngn=d(m['sn'], m['gn']), zyzy=float(np.ptp(P[:len(Q)][f, 0])))


if __name__ == '__main__':
    z = np.load(sys.argv[1], allow_pickle=True); L = np.load(sys.argv[2]); v = measure(z, L['P'][:int(z['nh'])]); print(' ' * 8 + 'ours' + ''.join(f'{s:>22}' for s in sys.argv[3:]))
    for k, x in v.items():
        row = f'{k:6}{x:7.1f}'
        for s in sys.argv[3:]:
            q = STUDY[s].get(k); row += ' ' * 22 if q is None else f'{q[0]:9.1f} +-{q[1]:4.1f} {(x - q[0]) / q[1]:+5.1f}' + ('!' if abs(x - q[0]) > 2 * q[1] else ' ')
        print(row)
    print(f"nose, width to height {100 * v['alal'] / v['nsn']:.0f} (Dakar women 77, men 82; Granada men 64; Morocco 68)")
