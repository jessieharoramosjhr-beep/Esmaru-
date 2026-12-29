"""The last hand on a finished head as a whole: skull, cheeks, jaw, ears, without making the person again (a minute instead of an hour). touch.py is for the small things on the face, this for the outline.

  python tools/people/last.py <slug> <head.npz> <out.npz> [more pairs: the bare head]

The cast file gives last(P, eyes) -> new places, metres: a smooth shift that depends on the place alone (cast/halen-reed.py, shaped to the lines Jessie drew on his portraits). Everything goes with it: the skin with its slopes, every move of the face, teeth and tongue; the light
baked into the skin is made anew where it moved. Always start from the head without it. Afterwards the hair (it grows on the skull), skin.py, body.py, pack.py, tools/hair/body.py, tools/astc/press.py."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np


def main(slug, pairs):
    from cast import CAST; import mateo_body
    c = CAST[slug]; s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    for src, out in pairs:
        z = dict(np.load(src, allow_pickle=True)); e = z['eyes'].astype(float); mid = e[:, 1:3].mean(0); T = lambda P: c.last(P.astype(float).reshape(-1, 3), e).reshape(P.shape); P0 = z['P'].astype(float); head = (P0[:, 1] > mid[0] - .175) & (np.abs(P0[:, 0]) < .14); n = dict(z)
        for p, m in (('P', 'N'), ('P_raw', 'N_raw')):
            if p not in z: continue
            X = z[p][head].astype(float); Q = z[p].astype(float).copy(); Q[head] = T(X); n[p] = Q.astype(z[p].dtype); h = 2e-4; J = np.stack([(T(X + h * v) - T(X - h * v)) / (2 * h) for v in np.eye(3)], 2)          # how the shift turns the skin there
            N = z[m].astype(float).copy(); N[head] = np.linalg.solve(np.transpose(J, (0, 2, 1)), N[head][:, :, None])[:, :, 0]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; n[m] = N.astype(z[m].dtype)
        F = z['F'].reshape(len(z['F']), -1, 3).astype(float); k = np.flatnonzero(head[:len(F)]); G = F.copy()
        for j in range(F.shape[1]):
            if np.abs(F[k, j]).max() > 1e-6: G[k, j] = T(P0[k] + F[k, j]) - T(P0[k])
        n['F'] = G.reshape(z['F'].shape).astype(z['F'].dtype)
        for q in ('teeth', 'tongue'):
            if f'x_{q}_P' in z: p = z[f'x_{q}_P'].astype(float); g = z[f'x_{q}_F'].reshape(len(p), -1, 3).astype(float); n[f'x_{q}_P'] = T(p).astype(z[f'x_{q}_P'].dtype); n[f'x_{q}_F'] = np.stack([T(p + g[:, j]) - T(p) for j in range(g.shape[1])], 1).reshape(z[f'x_{q}_F'].shape).astype(z[f'x_{q}_F'].dtype)
        far = np.linalg.norm(n['P'].astype(float) - P0, axis=1) * 1000
        if 'ao' not in z: np.savez_compressed(out, **n); print(slug, 'moved by at most %.1f mm, no light in it,' % far.max(), out, 'written'); continue          # a young twin for the creator's parts (tools/creator/twins.py)
        lit = dict(n); mateo_body.light(lit); y, zz = (P0[:, 1] - mid[0]) * 1000, (P0[:, 2] - mid[1]) * 1000; w = s(.3, 2., far) * np.maximum(s(-30, -56, zz), s(-88, -98, y))          # where it moved, but not on the front of the face: its light has been seen to by hand (touch.py), and a border between old and new light on a cheek looks like a bruise
        n['ao'] = (z['ao'] + w * (lit['ao'] - z['ao'])).astype(z['ao'].dtype); n['cone'] = (z['cone'] + w[:, None] * (lit['cone'] - z['cone'])).astype(z['cone'].dtype); np.savez_compressed(out, **n); print(slug, 'moved by at most %.1f mm,' % far.max(), out, 'written')


if __name__ == '__main__': a = sys.argv[2:]; main(sys.argv[1], list(zip(a[::2], a[1::2])))
