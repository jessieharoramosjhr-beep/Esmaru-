"""Plain pictures of what the givers' tools made, to look at before the game does: qa/creator/twins.jpg (everyone as they are beside their young twin,
front and side), skins.jpg (the bare skins at five tones), brows and beards when they are there. A plain renderer, no game: shapes and pictures, not the look.

  python tools/creator/look.py <work: twins.py's folder> <people folder> [twins | skins | beards]"""
import sys; sys.dont_write_bytecode = True
from kit import *
from PIL import Image, ImageDraw
QA = ROOT + '/qa/creator/'
TONES = [(214, 170, 138), (186, 138, 104), (140, 97, 68), (104, 68, 46), (72, 46, 32)]
pic = lambda f: np.asarray(Image.open(f).convert('RGB')) / 255.


def skin(base, tone, fine=None):
    """the head's picture as the game puts it together: the bare skin, a tone, a giver's creases"""
    a, h = lin(pic(OUT + f'skin-{base}.jpg')), np.asarray(Image.open(OUT + f'hold-{base}.png').convert('RGB').resize((1024, 1024)))[..., :1] / 255.; c = a * (2 * lin(np.array(tone) / 255.) * (1 - h) + h)
    if fine and os.path.exists(OUT + f'{fine}-fine.jpg'): c = c * (np.asarray(Image.open(OUT + f'{fine}-fine.jpg').convert('L'))[..., None] / 128.)
    b = OUT + f'{fine}-brow.jpg' if fine else ''
    if b and os.path.exists(b):
        J = json.load(open(OUT + 'parts.json')); u0, v0, u1, v1 = [int(round(q * 1024)) for q in J['browBox']]; q = np.asarray(Image.open(b).convert('RGB').resize((u1 - u0, v1 - v0))) / 255.; k = c[v0:v1, u0:u1]; k = k * np.exp(q[..., 1:2] * [-1.0, -1.24, -1.28]); c[v0:v1, u0:u1] = k * (1 - q[..., :1]) + np.array([.02, .013, .010]) * q[..., :1]
    return c


def label(a, t): im = Image.fromarray(a); ImageDraw.Draw(im).text((8, 6), t, fill=(235, 235, 230)); return np.asarray(im)


def twins(wk, folder):
    f = np.load(f'{wk}/frame.npz'); M, I, part, uv = f['M'], f['I'], f['part'], f['UV']; uv = np.c_[uv[:, 0], 1 - uv[:, 1]] if uv[:, 1].mean() < .5 else uv; rows_ = []; T = I[(part[I] != 9).all(1)]
    for g, n, s in GIVERS:
        old = packed(folder, n) if os.path.exists(f'{folder}/{n}.json') else None; row = []; c = skin('s1' if s == 'f' else 's2', (128, 86, 58), g)
        if old is not None:
            F, k, _ = sim(old['P'], M, (part == 0) * 1.); P = F(old['P']); E = np.c_[F(old['E'][:, :3]), old['E'][:, 3] * k]; pk = lin(pic(f'{folder}/{n}-skin.jpg')); row += [draw(P, T, None, 300, 372, 1330., y, ball=E, uv=uv, img=pk) for y in (0, 78)]
        else: row += [np.full((372, 300, 3), 30, 'u1')] * 2
        row += [draw(f[g], T, None, 300, 372, 1330., y, ball=f['e_' + g], uv=uv, img=c) for y in (0, 78)]; rows_.append(np.hstack([label(row[0], g + '  now'), row[1], label(row[2], 'at 25'), row[3]]))
    h = (len(rows_) + 1) // 2; rows_ += [np.full_like(rows_[0], 20)] * (2 * h - len(rows_)); Image.fromarray(np.vstack([np.hstack([rows_[i], rows_[i + h]]) for i in range(h)])).save(QA + 'twins.jpg', quality=88); print('twins.jpg')


def skins(wk):
    f = np.load(f'{wk}/frame.npz'); T = f['I']; uv = f['UV']; uv = np.c_[uv[:, 0], 1 - uv[:, 1]] if uv[:, 1].mean() < .5 else uv; out = []
    for b in ('s1', 's2'): out.append(np.hstack([draw(f['M'], T, None, 330, 410, 1470., y, ball=f['E'], uv=uv, img=skin(b, t)) for t in TONES for y in (18,)]))
    Image.fromarray(np.vstack(out)).save(QA + 'skins.jpg', quality=90); print('skins.jpg')


if __name__ == '__main__':
    wk, folder, *what = sys.argv[1:]; os.makedirs(QA, exist_ok=True); what = what or ['twins', 'skins']
    if 'twins' in what: twins(wk, folder)
    if 'skins' in what: skins(wk)
