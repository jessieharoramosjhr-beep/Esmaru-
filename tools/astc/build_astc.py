#!/usr/bin/env python3
"""GPU-compressed character maps (ASTC 6x6, about 3.6 bits a pixel instead of 32).

For every PNG/JPG map in game/characters/*/ this writes a sibling NAME.astc that the game uploads straight to the
graphics card where WEBGL_compressed_texture_astc exists (iPhone, iPad, most Android phones, Apple-silicon Macs):
no decode, no resize on the main thread, and about a ninth of the graphics memory. Other devices keep the PNG/JPG.

The image is flipped vertically first (compressed uploads cannot use UNPACK_FLIP_Y), and every mip level down to 1x1 is
encoded, so a phone can start from the 1024 level and skip the 2048 one.

NAME.astc holds the 1024 level and below (all a phone downloads); NAME.2k.astc holds any larger levels.
File layout (little-endian): b'HHA1', uint32 levels, uint32 blockW, uint32 blockH,
then per level: uint32 width, uint32 height, uint32 bytes, bytes of ASTC blocks.

Usage: ASTCENC=/path/to/astcenc python3 tools/astc/build_astc.py [--force]
astcenc: https://github.com/ARM-software/astc-encoder (Apache-2.0), release binaries.
"""
import os, sys, struct, subprocess, tempfile, glob
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'characters')
ENC = os.environ.get('ASTCENC', 'astcenc')
BLOCK = (6, 6)
CAP = 1024   # phones draw at most this (texFit1411); larger levels go to NAME.2k.astc, fetched only where they are drawn
force = '--force' in sys.argv


def encode(img, tmp):
    src, out = os.path.join(tmp, 'l.png'), os.path.join(tmp, 'l.astc')
    img.save(src)
    subprocess.run([ENC, '-cl', src, out, '%dx%d' % BLOCK, '-medium', '-silent'], check=True)
    data = open(out, 'rb').read()
    assert struct.unpack('<I', data[:4])[0] == 0x5CA1AB13, 'not an astc file'
    return data[16:]


def build(path):
    dst = os.path.splitext(path)[0] + '.astc'
    if not force and os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(path):
        return dst, 'kept'
    im = Image.open(path).convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM)
    if im.width < 64:
        return None, 'tiny'
    levels = []
    with tempfile.TemporaryDirectory() as tmp:
        cur = im
        while True:
            levels.append((cur.width, cur.height, encode(cur, tmp)))
            if cur.width == 1 and cur.height == 1:
                break
            cur = cur.resize((max(1, cur.width // 2), max(1, cur.height // 2)), Image.LANCZOS)
    def write(path, lv):
        with open(path, 'wb') as f:
            f.write(b'HHA1' + struct.pack('<III', len(lv), *BLOCK))
            for w, h, d in lv:
                f.write(struct.pack('<III', w, h, len(d)) + d)
    small = [l for l in levels if max(l[0], l[1]) <= CAP]
    big = [l for l in levels if max(l[0], l[1]) > CAP]
    write(dst, small)
    big_path = os.path.splitext(path)[0] + '.2k.astc'
    if big:
        write(big_path, big)
    elif os.path.exists(big_path):
        os.remove(big_path)
    return dst, 'built'


if __name__ == '__main__':
    total_in = total_out = 0
    manifest = {}
    for p in sorted(glob.glob(os.path.join(ROOT, '*', '*.png')) + glob.glob(os.path.join(ROOT, '*', '*.jpg'))):
        dst, how = build(p)
        if not dst:
            continue
        a, b = os.path.getsize(p), os.path.getsize(dst)
        big = os.path.splitext(p)[0] + '.2k.astc'
        total_in += a; total_out += b
        manifest[os.path.relpath(os.path.splitext(p)[0], os.path.join(ROOT, '..')).replace(os.sep, '/')] = 2 if os.path.exists(big) else 1
        w, h = Image.open(p).size
        print('%-46s %5dx%-5d %6.2f MB -> %5.2f MB  GPU %5.1f MB -> %4.1f MB  %s' % (os.path.relpath(p, ROOT), w, h, a / 2**20, b / 2**20, w * h * 4 * 4 / 3 / 2**20, b / 2**20, how))
    import json
    json.dump({'v': 1, 'block': '%dx%d' % BLOCK, 'maps': manifest}, open(os.path.join(ROOT, 'astc.json'), 'w'), indent=0, sort_keys=True)
    print('phone download %.1f MB (png/jpg) -> %.1f MB (astc to 1024)' % (total_in / 2**20, total_out / 2**20))
