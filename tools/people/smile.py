"""A smile of their own, in place of the one everybody shares (F, column 3).

Jessie, 29 Dec 2026, of Halen Reed: "lol get the smile down", and then a sheet with him smiling in it. The shared smile lifts the corners of the mouth, the jaw and the beard by the same 8 to 9 mm and leaves the cheeks and the lower lids where they are: a mask pulled up from below.
Read off that picture (the camera found from what a smile leaves alone: corners of the eyes, root of the nose, chin, line of the jaw; everything else taken back onto his resting face), his corners go 6 mm out, 11 up and 5 back along the teeth, the middle of the
lips 6 up, the ends of the moustache 7 out and 14 up; the cheeks swell and push the lower lids 2 mm up, the upper ones come down by nearly as much. In 100 grown people the corner of the mouth goes 9 to 16 mm, further the more they smile (docs/HALEN.md, with its source); his 13 is a full one.

A person has it by SMILE_AT in cast/<name>.py: places on the resting face and where they go, mm from the middle between the eyes: (out, up, forward) and (out, up, forward), the same on both sides, or a third number for one side only (`lean`). What lies between is found by bending the skin as little
as it goes (the skin is a sheet that is slit at the mouth, so the lips are free of each other), and the lids slide on the ball. The game asks for .75 of a smile at most (055zzz7a, morph), so the field is made larger by that."""
import os, sys; import numpy as np, scipy.sparse as sp; from scipy.sparse.linalg import splu
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
MOST = .75


def own(z, at):
    """z: the person (his F is changed); at: SMILE_AT"""
    from anatomy import stiff
    n = int(z['nh']); P = z['P'][:n].astype(float); c = z['eyes'][:, :3].mean(0); I = z['I'][(z['I'] < n).all(1)]; _, one, inv = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; q = (P[one] - c) * 1000; part = z['part'][:n][one]; u, v, w = np.abs(q[:, 0]), q[:, 1], q[:, 2]; K, A = stiff(q, T); A = np.maximum(A, 1e-3); K = K + sp.diags(np.full(len(q), 1e-9)); B = (K @ sp.diags(1 / A) @ K).tocsr()
    # what a smile leaves alone: the forehead, the back of the head, ears, throat, the bridge of the nose, the ball of the chin
    ball = np.min([np.linalg.norm(q - (e[:3] - c) * 1000, axis=1) - e[3] * 1000 for e in z['eyes']], axis=0); still = (v > 40) | (w < -40) | (u > 78) | (v < -122) | ((u < 9) & (v > -30) & (v < 3) & (part == 0)) | (part == 2)
    W, D = np.zeros(len(q)), np.zeros((len(q), 3))
    for (a, b, d), (x, y, f), *lean in at['points']:
        for sg in (1, -1) if a else (1,):
            g = np.exp(-((q - [sg * a, b, d]) ** 2).sum(1) / (2 * 1.8 ** 2)) * (~still); k = 1 + sg * (lean[0] if lean else at.get('lean', 0.)); W += g; D += g[:, None] * np.array([sg * x * k, y * k, f])
    D = D / np.maximum(W, 1e-9)[:, None]; W = np.minimum(W, 1.) * at.get('hold', .10); W[still] = 0; free = np.where(~still)[0]; X = np.zeros_like(D); X[free] = splu((B[free][:, free] + sp.diags(W[free])).tocsc()).solve(W[free, None] * D[free])
    # the lids: the upper one comes down on its own way of blinking, the lower one goes up with the cheek; both keep their distance from the ball
    up, low = at['lids']; F0 = z['F'].reshape(-1, 6, 3)[:n, 0][one] * 1000
    for e in z['eyes']:
        o = (e[:3] - c) * 1000; r = e[3] * 1000; d = q - o; k = (np.linalg.norm(d, axis=1) < r + 5) & (d[:, 2] > 0) & (np.sign(q[:, 0]) == np.sign(o[0])); hi = k & (F0[:, 1] < 0); X[hi] = F0[hi] * (up / 8.); lo = k & ~hi & (d[:, 1] < 1.5)
        g = np.exp(-((d[:, 0] / 15.) ** 2) ** 1.5) * S(-19, -7, d[:, 1]); X[lo] = X[lo] * (1 - g[lo])[:, None] + np.stack([0 * g, low * g, 0 * g], 1)[lo]
        near = np.where(lo & (part != 2))[0]; to = d[near] + X[near]; far = np.linalg.norm(d[near], axis=1); t = np.linalg.norm(to, axis=1); s = S(r + 5, r + 2.6, far)[:, None]; X[near] += (to / t[:, None] * far[:, None] - to) * s
    F = z['F'].reshape(-1, 6, 3); F[:n, 2] = (X[inv] / 1000 / MOST).astype(F.dtype); z['F'] = F.reshape(z['F'].shape); return q, X


if __name__ == '__main__':      # smile.py <person.npz> <slug>: where the places of SMILE_AT end up
    from cast import CAST; z = dict(np.load(sys.argv[1], allow_pickle=True)); at = CAST[sys.argv[2]].SMILE_AT; q, X = own(z, at)
    for (a, b, d), m, *_ in at['points']: i = np.argmin(((q - [a, b, d]) ** 2).sum(1)); print((a, b, d), 'wanted', m, 'got', X[i].round(1), 'other side', X[np.argmin(((q - [-a, b, d]) ** 2).sum(1))].round(1))
