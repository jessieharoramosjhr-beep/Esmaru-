"""How near a finished body comes to the sheet it was made after: its outline laid over the picture's own, in millimetres. Mateo: docs/concepts/mateo/body-sheet.png, four views.

  python tools/people/outline.py <mateo.npz> [picture out.jpg]        (numpy, scipy, Pillow)

Prints, for each view and each part of the body, how far his edge lies from the sheet's (+ he is wider), at the middle and how near nine tenths of it are. Each arm and leg is first swung to where that view has it (up to
4 degrees), for nobody stands twice the same. Not counted: what the sheet covers (hair, linen from the waist to below the knee, hands)."""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PX = 1.72 / 1177 / .71372; SOLE = 860.; G = np.array([-1., 1, -1]); BACK = np.array([38, 30, 27.])
VIEW = dict(front=(182.3, 40, 325, 0), side=(463.5, 395, 535, -90), back=(747.8, 605, 890, 180), three=(1066, 930, 1195, -35)); K = 3
PARTS = [('neck', 1.46, 1.50), ('shoulders', 1.34, 1.46), ('chest and upper arms', 1.20, 1.34), ('waist and forearms', 1.06, 1.20), ('calves', .14, .405), ('feet', .02, .14)]


def posed(P, W, O, swing):
    """swing: degrees for his left arm, right arm, left leg, right leg, outwards"""
    Q = P.copy()
    for b, j, t in zip(((3, 4, 18, 19, *range(26, 41)), (5, 6, 20, 21, *range(41, 56)), (7, 8, 22, 23), (9, 10, 24, 25)), (3, 5, 7, 9), (swing[0], -swing[1], swing[2], -swing[3])): t = np.radians(t) * W[:, [i for i in b if i < W.shape[1]]].sum(1); d = Q - O[j]; c, s = np.cos(t), np.sin(t); Q = O[j] + np.stack([d[:, 0] * c - d[:, 1] * s, d[:, 0] * s + d[:, 1] * c, d[:, 2]], 1)
    return Q


def filled(Q, T, w, h):
    im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); [d.polygon([tuple(p) for p in t], fill=255) for t in Q[T].tolist()]; return np.asarray(im) > 0


def main(f, out=None):
    z = np.load(f, allow_pickle=True); O = z['O'] * G; P0, W0, I = z['P'], z['W'], z['I']; sh = np.asarray(Image.open(ROOT + '/docs/concepts/mateo/body-sheet.png').convert('RGB')); pics, all_ = [], []
    for v, (cx, x0, x1, az) in VIEW.items():
        a = np.radians(az); r = np.array([np.cos(a), 0, -np.sin(a)]); w, h = (x1 - x0) * K, 870 * K; s = Image.fromarray(sh[:870, x0:x1]).resize((w, h), Image.BICUBIC); A = nd.binary_opening(np.abs(np.asarray(s).astype(float) - BACK).sum(2) > 42, iterations=2); lab, n = nd.label(A); A = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1; A = nd.binary_closing(A, iterations=3)
        def cast(dx, sw, K): P = posed(P0, W0, O, sw); return filled(np.stack([(cx + dx - x0 + P @ r / PX) * K, (SOLE - P[:, 1] / PX) * K], 1), I, (x1 - x0) * K, 870 * K)
        A1 = A[K // 2::K, K // 2::K]; y = (SOLE - np.arange(870)) * PX; look = ((y > 1.06) & (y < 1.42) | (y > .12) & (y < .40))[:, None]; miss = lambda q: ((cast(q[0], q[1:], 1) ^ A1) & look).sum(); q = [0., 2.6, 2.6, -.5, -.5]; e = miss(q)
        for step in (2., 1., .5):
            for i in ([0, 1, 2, 3, 4] if az % 180 == 0 else [0]):
                for d in (-step, step):
                    while True:
                        t = list(q); t[i] += d; e2 = miss(t)
                        if e2 >= e or abs(t[i]) > 6.7: break
                        q, e = t, e2
        best = (e, q[0], cast(q[0], q[1:], K)); print('   ', v, 'stands with', np.round(q, 1))
        M = best[2]; edge = lambda m: m ^ nd.binary_erosion(m); eA, eM = edge(A), edge(M); d = nd.distance_transform_edt(~eA) * np.where(A, -1, 1) * PX / K * 1000; Y = (SOLE - np.nonzero(eM)[0] / K) * PX; D = d[eM]; line = []
        for nm, lo, hi in PARTS:
            q = D[(Y > lo) & (Y < hi) & (np.abs(D) < 40)]
            if len(q): line.append(f'{nm} {np.median(q):+.0f} / {np.percentile(np.abs(q), 90):.0f}'); all_.append(q)
        print(f'{v:6s} mm (middle / nine tenths within):', ', '.join(line))
        if out: c = np.asarray(s).copy(); c[nd.binary_dilation(eM)] = [60, 255, 90]; pics.append(c)
    q = np.abs(np.concatenate(all_)); print('all views: half within %.1f mm, nine tenths within %.1f, within 6 mm %.0f %%' % (np.median(q), np.percentile(q, 90), (q < 6).mean() * 100))
    if out: Image.fromarray(np.concatenate(pics, 1)).resize((sum(p.shape[1] for p in pics) // 2, 870 * K // 2), Image.LANCZOS).save(out, quality=88)


if __name__ == '__main__': main(*sys.argv[1:3])
