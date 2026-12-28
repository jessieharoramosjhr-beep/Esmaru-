"""Give the hair that lies under her locks ends of its own (28 Dec 2026).

Under Lisuna's long locks 120 short ones lie flat on her head. They were cut from the middle of the picture of a lock (six
tenths of the way down it), so each stopped in a straight line two centimetres wide, and at her neck, where nothing covers
them, one saw a square curtain. Here the last half of each runs on to the end of the picture, where the hairs part into
points of different lengths. The strip of the picture that has no ends (4, combed hair that repeats) is changed for one that has.
lisuna.py makes them like this from the start; this does the same to a head of hair that is already packed, without the body
it was combed on. Positions, light and movement stay as they are. Running it twice changes nothing.
  python tools/hair/tips.py lisuna [more names]                                                          (from the repository root)"""
import sys, json
import numpy as np


def locks(u, n):
    i = 0
    while i < n:
        w = 1
        while i + w < n and u[i + w, 1] == u[i, 1] and w < 17: w += 1
        rows, last = 1, u[i, 1]
        while i + (rows + 1) * w <= n and rows < 256:
            a = u[i + rows * w, 1]
            if a <= last or u[i + rows * w + w - 1, 1] != a: break
            last = a; rows += 1
        if 2 < w < 17 and rows > 2: yield i, w, rows
        i += w * rows


for name in sys.argv[1:]:
    f = 'game/characters/hair/' + name; J = json.load(open(f + '.json')); raw = np.fromfile(f + '.bin', np.uint8); at = 0
    for lod in ('near', 'far'):
        n, m = J[lod]; part = raw[at:at + n * 24].reshape(-1, 24); u = part[:, 16:20].copy().view('<u2').astype(float); k = 0; at += n * 24 + m * 2
        for i, w, rows in locks(u, n):
            s = slice(i, i + w * rows); v = u[s, 1] / 65535 * 4; col = int((u[s, 0].min() + u[s, 0].max()) / 2 / 65535 * 8)
            if col > 4 or v[0] > .02 or not .5 < v[-1] < .7: continue
            t = v / v[-1]; t3 = np.clip((t - .5) / .5, 0, 1); new = v[-1] * t * (1 - t3) + (.30 + .69 * t3) * t3; u[s, 1] = np.maximum.accumulate(new.reshape(rows, w)[:, 0]).repeat(w) / 4 * 65535
            if col == 4: u[s, 0] -= (3 + k % 2) / 8 * 65535
            k += 1
        part[:, 16:20] = np.round(u).clip(0, 65535).astype('<u2').view(np.uint8).reshape(-1, 4); print(name, lod, 'locks given ends:', k)
    raw.tofile(f + '.bin')
