"""Where each saved hairstyle grows out of the skin, as a picture of its own, so that any style can be put on any face and tone.

Why: "everyone's hairstyles" (Jessie, 25 Dec 2026). Until now the roots of a style (the scalp showing dark between the locks, the hairline that
thins out hair by hair, the parting) were painted into the skin of the one who wears it. On a bare skin a style without its roots is a wig.
  parts/root-<style>.jpg, 1024 square, in the head's picture layout:
     R  0 skin .. 255 hair: colour = mix(skin, root colour, .985 * R); roughness = mix(own, .62, R)
     G  how much light the hair lets through to the skin under it: 255 in the open
     B  empty
It is painted on the head the style was grown on (`ref` in parts.json). The layout is one for everybody, so it lies right on every head.

  python tools/creator/roots.py <lisuna.npz> <work> <heads: work2> <dumps> <grooms folder>[,<grooms folder> ...] [style ...]
Grooms are what tools/hair leaves behind: <slug>-groom.npy, <slug>-shade.npy (lisuna.py: groom.npy, shade.npy). The first folder that has one wins."""
import sys; sys.dont_write_bytecode = True
import time
from kit import *
sys.path.insert(0, ROOT + '/tools/hair'); CAST = cast()
from lisuna_skin import noise3
import groom as G_, lisuna, lisuna_styles, people as salon
from importlib.machinery import SourceFileLoader
grown = SourceFileLoader('hair_roots', ROOT + '/tools/hair/roots.py').load_module().roots
from PIL import Image
from scipy.ndimage import gaussian_filter as GF
from parts import STYLES
W = 2048; N = 1024
UNDER = {'short-curls': 2., 'cropped': 2.4, 'close-curls': 2.4, 'thin-crop': 1.}      # how closely short hair stands, so how little skin shows between (cast files: SKIN under)


def find(folders, *names):
    for d in folders:
        for n in names:
            if os.path.exists(f'{d}/{n}'): return f'{d}/{n}'
    return None


def one(style, file, who, lis, heads, dumps, folders):
    z = np.load(lis, allow_pickle=True)
    if who == 'lisuna':
        P, UV, I = z['P'], z['UV'], z['I']; keep = (z['part'][I] == 0).all(1); I = I[keep]
        if file == 'lisuna': H = lisuna.head(lis); lisuna.groom(H, log=lambda *a: None); o = lisuna.groom.o; sh = find(folders, 'shade.npy')
        else: H = lisuna_styles.Lisuna(lis, style).H; f = find(folders, file + '-groom.npy'); sh = find(folders, file + '-shade.npy'); assert f, 'no groom for ' + file; o = np.load(f, allow_pickle=True).item()
    else:
        p = np.load(f'{heads}/{who}.npz', allow_pickle=True); f = find(folders, file + '-groom.npy', who + '-groom.npy'); sh = find(folders, file + '-shade.npy', who + '-shade.npy'); assert f, 'no groom for ' + who
        o = np.load(f, allow_pickle=True).item(); H = salon.person(dumps, who, heads, os.path.dirname(f))[0].H; nh = int(p['nh']); P, UV, I = p['P'][:nh], p['UV'][:nh], p['I'][(p['I'] < nh).all(1)]; I = I[(p['part'][:nh][I] == 0).all(1)]
    s = np.load(sh)[:len(P)].astype(float) if sh else np.ones(len(P)); im, m = raster(UV, I, W, W, np.c_[P, s[:len(P)]]); Q = im[m][:, :3].astype(float); R = np.zeros((W, W)); r = np.zeros(len(Q)); q = Q[:, 1] > 1.37 if who == 'lisuna' else np.ones(len(Q), bool)
    r[q] = grown(H, o, Q[q], noise3).clip(0, 1); r = 1 - (1 - r) ** (UNDER.get(style, SKINS(who).get('under', 1.))); R[m] = r; R = grow(R, m); L = np.ones((W, W))      # both go on past the edge of the picture's islands: cut off there, a pale line of bare skin ran over the crown and down behind the ear
    ; L[m] = im[m][:, 3].clip(0, 1); L = grow(L, m)
    a = np.stack([R, L], 2).reshape(N, 2, N, 2, 2).mean((1, 3)); a = np.dstack([a, np.zeros((N, N))]); f = OUT + f'root-{style}.jpg'; Image.fromarray((a.clip(0, 1) * 255 + .5).astype('u1')).save(f, quality=80, optimize=True, subsampling=0); return os.path.getsize(f) // 1024, r, Q, sh


def SKINS(who): return CAST[who].SKIN if who in CAST else {}


if __name__ == '__main__':
    lis, wk, heads, dumps, gr, *want = sys.argv[1:]; folders = gr.split(',')
    for k, f, who in STYLES:
        if want and k not in want: continue
        t = time.time()
        try: kb, r, Q, sh = one(k, f, who, lis, heads, dumps, folders)
        except (AssertionError, FileNotFoundError, KeyError) as e: print('!', k, 'left out:', e); continue
        print('%-14s %4d KB, hair on %.0f%% of the skin, half grown at the forehead %.0f mm above the eyes, shade %s, %.0f s' % (k, kb, 100 * (r > .5).mean(), 1000 * (Q[(np.abs(Q[:, 0]) < .004) & (r > .4)][:, 1].min() - (Q[:, 1].max() - .118)) if ((np.abs(Q[:, 0]) < .004) & (r > .4)).any() else -1, bool(sh), time.time() - t), flush=True)
