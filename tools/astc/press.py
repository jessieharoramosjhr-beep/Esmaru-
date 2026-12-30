#!/usr/bin/env python3
"""Pressed pictures for people, their clothes and hands: a twin beside each JPG that goes to the graphics chip as it is.

Why (work sheet 58, docs/PERFORMANCE.md): a 1024 JPG takes 5.3 MB on the chip and has to be unpacked on the way there. Its
twin takes a third of a MB (8x8 blocks, ASTC), needs no unpacking, and is about as large to download.
Which: every JPG under game/characters named in SETS below, if the twin is as good as the eye can tell: the largest block
that keeps the wanted likeness (PSNR against the JPG) is taken. Cloth weaves and hair pack several pictures into the three
colours and do not survive it; they stay JPGs.
How the game uses them: ASTC1500.image (000z-astc-textures.js) gives a loader the twin where the chip can read it (every iPhone,
most Android phones and Chromebooks) and the JPG everywhere else. The twins are NOT flipped, unlike those of build_astc.py.

NAME.astz is one zlib stream of the same layout build_astc.py writes: b'HHA1', uint32 levels, blockW, blockH, then per level
uint32 width, height, bytes, and the blocks. game/characters/pressed.json lists them with the fingerprint of the JPG each was
made from; build.py leaves out any whose JPG has changed since, so an old twin is never shown.

Usage: python3 tools/astc/press.py [--force] [name part ...]      (needs: pip install astc-encoder-py numpy pillow)
"""
import glob, hashlib, json, os, struct, sys, zlib
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'characters'))
LIST = os.path.join(ROOT, 'pressed.json')
SETS = ['animals/*.jpg', 'people/*.jpg', 'lisuna/*-1k.jpg', 'hands/*.jpg', 'wear/*-fold.jpg']
RULES = [(8, 40.0), (6, 37.5), (5, 36.0)]      # block size, the likeness it has to reach
# The horse's two pictures are hair beside hair, data in three colours; what differs is single hairs. Twin and JPG side by side, eye, muzzle and coat, look the same (30 Dec 2026, work sheet 91): 42 MB on the chip become 7.
# The goat's and the bull's pictures are 2048 across; a phone would get the JPG at half size, 21 to 26 dB, so 30 is far nearer to it (work sheets 46, 92).
HAIR = {'animals/horse-': [(5, 31.0)], 'animals/goat-': [(6, 30.0), (5, 30.0)], 'animals/bull-': [(6, 30.0), (5, 30.0)], 'animals/rabbit-': [(6, 30.0), (5, 29.0)], 'animals/deer-': [(6, 30.0), (5, 29.0)], 'animals/wolf-': [(6, 30.0), (5, 29.0)]}


def fingerprint(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:16]


def press(name):
    import astc_encoder as A, numpy as np
    from PIL import Image
    src = os.path.join(ROOT, name + '.jpg')
    im = Image.open(src).convert('RGB')
    if min(im.size) < 64 or any(n & (n - 1) for n in im.size):
        return name, None, 'size %dx%d' % im.size
    want = np.asarray(im).astype(np.float32); swz = A.ASTCSwizzle.from_str('RGBA'); why = ''
    for block, least in next((r for k, r in HAIR.items() if name.startswith(k)), RULES):
        ctx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR, block, block, 1, 60, 0))
        enc = lambda p: ctx.compress(A.ASTCImage(A.ASTCType.U8, p.width, p.height, 1, p.convert('RGBA').tobytes()), swz)
        top = enc(im); out = A.ASTCImage(A.ASTCType.U8, im.width, im.height, 1); ctx.decompress(top, out, swz)
        got = np.frombuffer(out.data, np.uint8).reshape(im.height, im.width, 4)[..., :3].astype(np.float32)
        like = float(10 * np.log10(255 ** 2 / max(1e-9, ((got - want) ** 2).mean()))); why += '%dx%d %.1f dB  ' % (block, block, like)
        if like < least:
            continue
        levels = [(im.width, im.height, top)]; p = im
        while max(p.size) > 1:                                      # the same halving as generateMipmap: every four points become one
            p = p.resize((max(1, p.width // 2), max(1, p.height // 2)), Image.BOX); levels.append((p.width, p.height, enc(p)))
        raw = b'HHA1' + struct.pack('<III', len(levels), block, block) + b''.join(struct.pack('<III', w, h, len(d)) + d for w, h, d in levels)
        packed = zlib.compress(raw, 9); open(os.path.join(ROOT, name + '.astz'), 'wb').write(packed)
        return name, [fingerprint(src), block, len(raw)], why + '-> %d KB (JPG %d KB)' % (len(packed) // 1024, os.path.getsize(src) // 1024)
    return name, None, why + 'stays a JPG'


def main():
    args = sys.argv[1:]; force = '--force' in args; only = [a for a in args if not a.startswith('-')]
    old = json.load(open(LIST))['pictures'] if os.path.exists(LIST) else {}
    names = sorted({os.path.relpath(p, ROOT)[:-4].replace(os.sep, '/') for s in SETS for p in glob.glob(os.path.join(ROOT, s))})
    todo = [n for n in names if (not only or any(o in n for o in only)) and (force or n not in old or old[n][0] != fingerprint(os.path.join(ROOT, n + '.jpg')) or not os.path.exists(os.path.join(ROOT, n + '.astz')))]
    keep = {n: v for n, v in old.items() if n in names and n not in todo}
    with ProcessPoolExecutor(int(os.environ.get('JOBS', '2'))) as pool:
        for name, entry, note in pool.map(press, todo):
            print(name, note, flush=True)
            if entry:
                keep[name] = entry
            elif os.path.exists(os.path.join(ROOT, name + '.astz')):
                os.remove(os.path.join(ROOT, name + '.astz'))
            json.dump({'about': 'made by tools/astc/press.py: the fingerprint of the JPG, block size, bytes on the graphics chip', 'pictures': dict(sorted(keep.items()))}, open(LIST, 'w'), indent=0)
    print(len(keep), 'pressed pictures,', sum(os.path.getsize(os.path.join(ROOT, n + '.astz')) for n in keep) // 1048576, 'MB to download in all,', sum(v[2] for v in keep.values()) // 1048576, 'MB on the chip')


if __name__ == '__main__':
    main()
