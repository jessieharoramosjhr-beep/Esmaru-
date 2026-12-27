"""What a head shows under hair that is worn at many lengths (HAIRGROW16, 055zzz7o): the shade each length throws on the skin, and a skin of its own for the shorn head.
The shade is one byte a point (byte 42 of each 48 in the skin's block, tools/people/pack.py), so all lengths lie in one small file and the game writes them over the body it has:
  characters/people/<name>-heads.bin   the lengths one after another, in the order of <name>-heads.json
  characters/people/<name>-shorn-skin.jpg, -bend.jpg (and -2k)   the shorn head: single dark stubs with skin between them, which no longer hair would let show
  python tools/people/heads.py <lisuna work.npz> <template.npz> <folder of bodies> <dumped people> <folder with one folder for each length> <folder with the shorn skin.png and skin-n.png> <name>
  python tools/people/heads.py carry <his mateo.npz> <name>         his body has got more points (anatomy.py): the shades that are there, carried over to them. Nothing is reckoned again; doing it twice changes nothing
A folder for a length is what `tools/hair/people.py ... <name>=<style>` wrote (<name>-shade.npy). The shorn skin: `tools/people/skin.py ... <name> <out> <dumps> <grooms> shorn` (SCALPS in the cast file)."""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
import pack as K_
from pack import *

LENGTHS = ['shorn', 'shear-crop', 'short-waves', '', 'collar-curls', 'shoulder-curls', 'tied-curls']      # '': the hair he is seen with first


def main(work, template, folder, dumps, lengths, shorn, slug):
    t = dict(np.load(template, allow_pickle=True)); J = json.load(open(f'{dumps}/{slug}.json')); mine = CAST[slug].HAIR['style']; out, js = b'', dict(version=1, who=slug, order=LENGTHS)
    for n in LENGTHS:
        z = dict(np.load(f'{folder}/{slug}.npz', allow_pickle=True)); nh, O = int(z['nh']), z['O'].astype(float); W = z['W'].copy(); W[:, 19] += W[:, 26:41].sum(1); W[:, 21] += W[:, 41:56].sum(1); z['W'] = W[:, :26]
        shade = spread_over(z['P'], np.load(f'{lengths}/{n or mine}/{slug}-shade.npy')) * mouth_dark(z); under_clothes(z, J) if 'WH' not in z else None; z['x_teeth_at'], z['x_tongue_at'] = t['x_teeth_P'], t['x_tongue_P']; high = lambda b: (0, O[b][1], 0)
        V = skin_block(z, None, shade, dict(elbow=high(4), wrist=high(19)), O[19][1] + float(z['cut']), np.concatenate([t['hP'], z['P'][nh:]]))[0]; b = V.view(np.uint8).reshape(len(V), -1)[:, 42]; js['points'] = len(b); out += b.tobytes(); print(' ', n or mine, 'mean shade', round(float(b.mean()), 1))
    body = open(f'{K_.OUT_}{slug}.bin', 'rb').read(); at, size = json.load(open(f'{K_.OUT_}{slug}.json'))['blocks']['skin']; have = np.frombuffer(body, np.uint8, size, at).reshape(-1, 48)[:, 42]; i = LENGTHS.index('') * js['points']
    print('  the body in the game has', 'the shade of ' + mine if len(have) == js['points'] and np.array_equal(have, np.frombuffer(out[i:i + js['points']], np.uint8)) else 'ANOTHER shade: pack it again')
    for nm, src in (('skin', 'skin.png'), ('bend', 'skin-n.png')):
        im = Image.open(f'{shorn}/{src}').convert('RGB'); im.save(f'{K_.OUT_}{slug}-shorn-{nm}-2k.jpg', quality=88, subsampling=0, optimize=True); im.resize((1024, 1024), Image.LANCZOS).save(f'{K_.OUT_}{slug}-shorn-{nm}.jpg', quality=91, subsampling=0, optimize=True)
    js['pics'] = hashlib.sha1(b''.join(open(f'{K_.OUT_}{slug}-shorn-{nm}.jpg', 'rb').read() for nm in ('skin', 'bend'))).hexdigest()[:8]; open(f'{K_.OUT_}{slug}-heads.bin', 'wb').write(out); json.dump(js, open(f'{K_.OUT_}{slug}-heads.json', 'w'), separators=(',', ':')); print(slug, len(LENGTHS), 'lengths', len(out) // 1024, 'KB')


def carry(npz, slug):
    P = np.load(npz, allow_pickle=True)['P']; f = f'{K_.OUT_}{slug}-heads'; js = json.load(open(f + '.json')); n = js['points']; new = json.load(open(f'{K_.OUT_}{slug}.json'))['blocks']['skin'][1] // 48
    if n == new: print('the shades fit already'); return
    rest = new - len(P); old = n - rest; b = np.fromfile(f + '.bin', 'u1').reshape(len(js['order']), n); out = np.stack([np.r_[np.round(spread_over(P, q[:old].astype(float))).astype('u1'), q[old:]] for q in b]); out.tofile(f + '.bin'); js['points'] = new; js['pics'] = hashlib.sha1(js['pics'].encode() + out.tobytes()).hexdigest()[:8]; json.dump(js, open(f + '.json', 'w'), separators=(',', ':')); print(slug, 'shades carried from', n, 'points to', new)


if __name__ == '__main__': carry(*sys.argv[2:4]) if sys.argv[1] == 'carry' else main(*sys.argv[1:8])
