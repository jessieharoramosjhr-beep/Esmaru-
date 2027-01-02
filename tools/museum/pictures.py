"""The pictures of the things in the museum: python pictures.py OUTDIR CC0TEXDIR
  dress.png    the real clothes of the game: Aulinai's dress, Lisuna's, and the palm, hide and knife she wears now
  things.png   clay, bone, shell, gold, hide, and the furniture (open models, CC0)
  signs.png    every small sign beside a case (script U32.4, X01.06 to X01.17) and the words on desks and doors
  books.png    the backs of the books
`BOX` says where each one lies: left, top, right, bottom, 0 to 1, the top of the picture is 0. Same numbers in Blender and in the game."""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, '../../game/characters'); FONTS = os.environ.get('MUSEUM_FONTS', '/tmp/claude-0/s/476766841699/scratchpad/fonts')
# Spanish, then English. Those with a number are Jessie's, word for word; the rest say no more than "ancient", as the script asks of every sign [G]
SIGNS = {
 'cape': ('Túnica ceremonial antigua. Posiblemente de un sacerdote.', 'Ancient ceremonial robe. Possibly a priest’s.'),                     # X01.06
 'cups': ('Función desconocida.', 'Purpose unknown.'),                                                                                          # X01.08
 'dresses': ('Dos prendas de una misma mujer.', 'Two garments belonging to the same woman.'),                                                   # X01.10
 'stone': ('Piedra antigua. Marcaba un límite.', 'Ancient stone. It marked a boundary.'),                                                       # X01.13
 'child': ('Collar infantil.', 'Child’s necklace.'),                                                                                            # X01.14
 'mill': ('Por favor, no tocar.', 'Please do not touch.'),                                                                                      # X01.16
 'amulet': ('Amuleto antiguo, para la suerte. Hallado en una tumba cristiana.', 'Ancient amulet, for luck. Found in a Christian grave.'),       # X01.17
 'palm': ('Vestido antiguo. Hoja de palma.', 'Ancient dress. Palm leaf.'), 'hide': ('Vestido antiguo. Piel de cabra y palma.', 'Ancient dress. Goatskin and palm.'),
 'pot': ('Vasija antigua.', 'Ancient vessel.'), 'tools': ('Herramientas antiguas de hueso.', 'Ancient bone tools.'), 'beads': ('Adornos antiguos.', 'Ancient ornaments.'), 'rock': ('Piedra antigua tallada.', 'Ancient carved stone.'), 'island': ('La isla antigua.', 'The ancient island.'),
}
WORDS = {'luck': ('Suerte', 'Luck'), 'tickets': ('Entradas', 'Tickets'), 'security': ('Seguridad', 'Security'), 'staff': ('Solo personal', 'Staff only')}
CC0 = {'chair': ('chair.lounge-midcentury.0', 512), 'coffee': ('table.coffee-round.0', 512), 'side': ('table.side-tall.0', 256), 'armchair': ('chair.arm-classic.0', 512), 'sofa': ('sofa.two-seat.0', 512)}
BOX = {}

def noise(n, f, seed, oct=5, ay=1.0):
    r = np.random.default_rng(seed); o = np.zeros((n, n)); a = 1
    fx = np.fft.fftfreq(n)[None] * n; fy = np.fft.fftfreq(n)[:, None] * n / ay
    for _ in range(oct):
        g = np.fft.fft2(r.standard_normal((n, n))) * np.exp(-((np.hypot(fx, fy) - f) / (f * .6)) ** 2); q = np.fft.ifft2(g).real; o += a * q / (q.std() or 1); a *= .55; f *= 2
    return o / o.std()

def clay(n, col, seed, band=False, smoke=False):
    """burnished clay: brown to red, clouds of the open fire, strokes of the pebble that smoothed it"""
    a = noise(n, 2, seed); b = noise(n, 8, seed + 1, ay=.2); c = noise(n, 50, seed + 2, 2); v = 1 + a * .05 + b * .035 + c * .03; im = np.array(col)[None, None] * v[..., None]; im[..., 0] += a * 3
    if smoke: t = ((a - .6) / 1.6).clip(0, 1); im = im * (1 - .5 * t * t * (3 - 2 * t))[..., None]
    p = Image.fromarray(im.clip(0, 255).astype(np.uint8))
    if band:
        d = ImageDraw.Draw(p); k = n // 16
        for row, (y0, y1) in enumerate(((n * .62, n * .74), (n * .76, n * .80))):
            for i in range(16):
                x = i * k
                if row == 0:
                    for t in range(4): q = t * k / 9; d.line([(x + q, y1 - q * .9), (x + k / 2, y0 + q * 1.6), (x + k - q, y1 - q * .9)], fill=(58, 30, 20), width=2)
                else: d.line([(x + k * .2, y0), (x + k * .2, y1)], fill=(58, 30, 20), width=3); d.line([(x + k * .6, y0), (x + k * .6, y1)], fill=(58, 30, 20), width=3)
    return p

def basalt(n, seed, col=(92, 86, 80), holes=.5, lichen=.5):
    """grey-brown basalt: full of small gas holes, rust in the cracks, a little pale lichen"""
    a, b, c, d = noise(n, 3, seed), noise(n, 14, seed + 1), noise(n, 60, seed + 2, 2), noise(n, 5, seed + 3); im = np.array(col, float)[None, None] * (1 + a * .09 + b * .07 + c * .06)[..., None]; h = (c * .7 + noise(n, 34, seed + 4, 2) * .7 - 1.15).clip(0, .6) * holes; im *= (1 - h * 1.3)[..., None]; r = (b - 1.1).clip(0, 1)[..., None] * .35; im = im * (1 - r) + np.array((112, 74, 48)) * r; l = ((d * .6 + b * .6 - 1.35) * 2).clip(0, 1)[..., None] * lichen; im = im * (1 - l) + np.array((150, 148, 128)) * l; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
def rush(n, seed):
    """a plaited mat: flat strands over and under, two by two"""
    r = np.random.default_rng(seed); k = 16; c = n // k; y, x = np.mgrid[0:n, 0:n]; i, j = x // c, y // c; over = (i + j) % 2 == 0; u = np.where(over, (y % c) / c, (x % c) / c); v = np.where(over, (x % c) / c, (y % c) / c); t = np.where(over, r.random((k + 1, 1))[j, 0], r.random((1, k + 1))[0, i]); s = (np.sin(u * math.pi) ** .45) * (.62 + .38 * np.sin(v * math.pi) ** .5) * (1 + .10 * np.sin(u * 40 + t * 9)) * (.82 + .3 * t) * (1 + .05 * noise(n, 30, seed, 2)); return Image.fromarray((np.array((150, 122, 80))[None, None] * s[..., None]).clip(0, 255).astype(np.uint8))
def earth(n, seed, col=(112, 84, 60)):
    a, b, c = noise(n, 3, seed), noise(n, 18, seed + 1), noise(n, 80, seed + 2, 1); im = np.array(col, float)[None, None] * (1 + a * .08 + b * .07 + c * .07)[..., None]; p = (c - 1.9).clip(0, 1)[..., None] * .5; im = im * (1 - p) + np.array((150, 130, 104)) * p; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
def goat(n, seed):
    """a goat's coat: short hair all one way, white with brown"""
    h = noise(n, 60, seed, 2, ay=.12); a = noise(n, 2, seed + 1); t = (a * 1.6 + h * .25).clip(0, 1)[..., None]; im = np.array((206, 190, 162)) * (1 - t) + np.array((104, 64, 40)) * t; return Image.fromarray((im * (1 + h * .10)[..., None]).clip(0, 255).astype(np.uint8))
def grains(n, seed):
    """roasted barley, seen from above"""
    r = np.random.default_rng(seed); p = Image.new('RGB', (n, n), (70, 44, 24)); d = ImageDraw.Draw(p)
    for _ in range(n * 5): x, y, a = r.random() * n, r.random() * n, r.random() * 3.14; l = n / 26; k = r.uniform(.7, 1.15); dx, dy = math.cos(a) * l / 2, math.sin(a) * l / 2; d.line([(x - dx, y - dy), (x + dx, y + dy)], fill=tuple(int(q * k) for q in (168, 116, 64)), width=max(2, int(l * .42))); d.line([(x - dx * .7, y - dy * .7), (x + dx * .7, y + dy * .7)], fill=tuple(int(q * k) for q in (122, 78, 40)), width=1)
    return p
def flags(out):
    """the two flags over the porch. The upper one is bigger. The lower one is the country's own, faded by the sun: her people's colours and her people's band along the pole, and in the middle
    her father's mark, upside down. Nobody who drew it knew what it was (script U32.2)"""
    k = 2; W, H = 1024 * k, 540 * k; a = Image.new('RGB', (W, H), (226, 220, 208)); d = ImageDraw.Draw(a); s = H / 13
    for i in range(0, 13, 2): d.rectangle((0, i * s, W, (i + 1) * s), fill=(164, 40, 48))
    d.rectangle((0, 0, W * .4, s * 7), fill=(44, 50, 92))
    for row in range(9):
        for c in range(6 if row % 2 == 0 else 5): x = W * .4 * ((c * 2 + 1 + row % 2) / 12); y = s * 7 * (row + 1) / 10; q = s * .31; d.polygon([(x + math.sin(t * math.pi / 5) * q * (1 if t % 2 == 0 else .382), y - math.cos(t * math.pi / 5) * q * (1 if t % 2 == 0 else .382)) for t in range(10)], fill=(226, 220, 208))
    W2, H2 = 1024 * k, 614 * k; b = Image.new('RGB', (W2, H2), (70, 104, 80)); d = ImageDraw.Draw(b); bone, black = (212, 202, 176), (52, 50, 46); h = W2 * .115
    d.rectangle((0, 0, h, H2), fill=black); n = 6
    for t in (.30, .62): d.line([(h * (t + (.22 if i % 2 else -.14)), H2 * (i - .5) / (2 * n) * 1.02) for i in range(2 * n + 3)], fill=bone, width=int(7 * k), joint='curve')
    d.rectangle((h, 0, h + 7 * k, H2), fill=bone); cx, cy, r0 = (W2 + h) / 2, H2 / 2, H2 * .285; d.ellipse((cx - r0, cy - r0, cx + r0, cy + r0), outline=bone, width=int(r0 * .115)); import mark
    for l in mark.strokes(r0 * .80): d.line([(cx + x, cy - y) for x, y in l], fill=bone, width=int(r0 * .125), joint='curve'); [d.ellipse((cx + x - r0 * .062, cy - y - r0 * .062, cx + x + r0 * .062, cy - y + r0 * .062), fill=bone) for x, y in l]
    im = Image.new('RGB', (1024, 1024)); im.paste(a.resize((1024, 512), Image.LANCZOS), (0, 0)); im.paste(b.resize((1024, 512), Image.LANCZOS), (0, 512)); v = np.asarray(im).astype(float)
    wv = 1 + .025 * np.sin(np.arange(1024)[:, None] * 2.1) + .025 * np.sin(np.arange(1024)[None] * 2.1); v *= wv[..., None]; x = np.linspace(0, 1, 1024)[None, :, None]; m = np.zeros((1024, 1, 1)); m[512:] = 1; g = v.mean(2, keepdims=True); f = (.10 + .20 * m) + (.10 + .16 * m) * x; v = v * (1 - f) + (g * .55 + 92) * f; Image.fromarray(v.clip(0, 255).astype(np.uint8)).save(f'{out}/flags.png')
def sheet(out, name, size, items):
    """items: [(key, picture)] laid out as they come, row by row, the tall ones first"""
    im = Image.new('RGB', size, (90, 80, 70)); x = y = h = 0
    for k, p in sorted(items, key=lambda q: -q[1].height):
        if x + p.width > size[0]: x = 0; y += h; h = 0
        assert y + p.height <= size[1], (name, k); im.paste(p, (x, y)); e = .6; BOX[k] = ((x + e) / size[0], (y + e) / size[1], (x + p.width - e) / size[0], (y + p.height - e) / size[1]); x += p.width; h = max(h, p.height)
    im.save(f'{out}/{name}.png')

def font(k, n): return ImageFont.truetype(f'{FONTS}/{k}.ttf', n)
def wrap(d, t, f, w):
    L, c = [], ''
    for q in t.split(' '):
        if d.textlength((c + ' ' + q).strip(), font=f) > w: L.append(c); c = q
        else: c = (c + ' ' + q).strip()
    return L + [c]

def sign(es, en):
    p = Image.new('RGB', (1024, 512), (226, 221, 210)); d = ImageDraw.Draw(p); d.rectangle((0, 0, 1023, 511), outline=(196, 190, 178), width=6); y = 74
    for t, f, c, s in ((es, font('inter-latin-600-normal', 62), (38, 34, 30), 76), (en, font('inter-latin-400-normal', 50), (92, 84, 76), 62)):
        for l in wrap(d, t, f, 880): d.text((72, y), l, font=f, fill=c); y += s
        y += 34
    return p.resize((512, 256), Image.LANCZOS)

def word(es, en):
    p = Image.new('RGB', (512, 128), (44, 37, 31)); d = ImageDraw.Draw(p); f = font('inter-latin-500-normal', 44); g = font('inter-latin-400-normal', 34); a = d.textlength(es, font=f); d.text((30, 36), es, font=f, fill=(226, 205, 168)); d.text((30 + a + 26, 45), en, font=g, fill=(168, 150, 124)); return p

def books():
    r = np.random.default_rng(7); im = Image.new('RGB', (1024, 1024), (30, 24, 20)); cols = [(96, 38, 30), (38, 58, 52), (33, 46, 72), (120, 92, 52), (64, 48, 38), (150, 138, 112), (28, 28, 30), (92, 72, 40), (108, 60, 34), (70, 80, 84), (196, 184, 158), (56, 26, 34)]; k = 0
    for row in range(4):
        x = 0
        while x < 1000 and k < 400:
            w = int(r.integers(14, 36)); 
            if x + w > 1024: break
            c = np.array(cols[r.integers(len(cols))]) * r.uniform(.75, 1.15); a = noise(64, 6, k + 10, 3)[:64, :max(w, 1)]; a = np.kron(a, np.ones((4, 1)))[:256, :w]; q = (c[None, None] * (1 + a[..., None] * .07)); e = np.linspace(-1, 1, w)[None, :, None]; q = q * (1 - .35 * e ** 4); p = Image.fromarray(q.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(p); ink = (214, 184, 120) if sum(c) < 330 else (52, 36, 26); s = r.integers(4)
            for y in ((16, 20, 232, 236), (24, 200), (40, 44, 96, 100), (14, 238))[s]: d.line([(2, y), (w - 3, y)], fill=ink, width=1)
            # a title nobody can read: short strokes across, as letters are from two metres away
            t = Image.new('L', (150, w), 0); td = ImageDraw.Draw(t); tx = 4; f = font(('eb-garamond-latin-500-normal', 'inter-latin-500-normal', 'cinzel-latin-500-normal')[k % 3], max(9, int(w * .52)))
            td.text((4, w // 2), ('Crónicas', 'Costas', 'Viajes', 'Las islas', 'Historia', 'Atlas', 'Cartas', 'Relación', 'Botánica', 'Navegación', 'Archivo', 'Cerámica')[r.integers(12)], font=f, fill=235, anchor='lm'); t = t.rotate(-90, expand=True); p.paste(Image.new('RGB', t.size, ink), (0, 56), t); im.paste(p, (x, row * 256)); BOX[f'book{k}'] = ((x + .6) / 1024, (row * 256 + .6) / 1024, (x + w - .6) / 1024, (row * 256 + 255.4) / 1024); BOX[f'book{k}w'] = w; x += w; k += 1
    return im, k

def guide(out):
    """Jessie's page 01 of the exhibition guide (docs/concepts/museum/exhibition-guide-01.png), as it came, and under it the back of the booklet: its own paper and its own dark band, without words"""
    p = Image.open(os.path.join(HERE, '../../docs/concepts/museum/exhibition-guide-01.png')).convert('RGB').resize((1024, 1536), Image.LANCZOS); im = Image.new('RGB', (1024, 2048), p.getpixel((12, 800))); im.paste(p, (0, 0)); im.paste(p.getpixel((12, 12)), (0, 1536, 1024, 1580)); im.save(f'{out}/guide.png')

def main(out, cc0):
    G = lambda p: Image.open(f'{GAME}/{p}').convert('RGB'); d = Image.new('RGB', (2048, 2048))
    for k, p, at, size, crop in (('aulinai', G('people/aulinai-before-dress.jpg'), (0, 0), (2048, 1024), None), ('lisuna', G('lisuna/clothes.jpg'), (0, 1024), (683, 1024), None), ('wear', G('lisuna/wear.jpg'), (683, 1024), (1365, 1024), (0, 0, 2048, 1536))):
        full = p.size; p = p.crop(crop) if crop else p; d.paste(p.resize(size, Image.LANCZOS), at); f = (full[0] / p.size[0], full[1] / p.size[1]); BOX[k] = (at[0] / 2048, at[1] / 2048, (at[0] + size[0] * f[0]) / 2048, (at[1] + size[1] * f[1]) / 2048)
    d.save(f'{out}/dress.png')
    L = [(k, Image.open(f'{cc0}/{f}.col.png').convert('RGB').resize((n, n), Image.LANCZOS)) for k, (f, n) in CC0.items()]
    L += [('clay', clay(512, (132, 74, 48), 3, smoke=True)), ('clayb', clay(512, (146, 84, 52), 11, True, True)), ('bone', clay(256, (206, 190, 156), 21)), ('shell', clay(256, (222, 210, 192), 31)), ('bead', clay(128, (112, 40, 26), 41)), ('gold', Image.new('RGB', (64, 64), (196, 150, 70))), ('cord', clay(128, (74, 50, 34), 51)), ('steel', Image.new('RGB', (64, 64), (150, 150, 152))), ('green', clay(256, (28, 66, 58), 61)), ('leaf', clay(256, (58, 92, 34), 71)), ('leaf2', clay(256, (92, 118, 46), 81)), ('bark', clay(256, (98, 76, 54), 91)), ('paper', clay(64, (206, 196, 176), 101)), ('red', clay(128, (150, 34, 30), 111)), ('darkhide', clay(512, (70, 44, 31), 121)), ('skin', clay(128, (150, 104, 78), 131))]
    L += [('basalt', basalt(512, 101)), ('mill', basalt(512, 131, (104, 98, 92), .9, 0)), ('rush', rush(512, 141)), ('earth', earth(512, 151)), ('goat', goat(256, 161)), ('grain16', grains(256, 171)), ('ash', earth(256, 181, (96, 92, 88)))]
    sheet(out, 'things', (2048, 2048), L); sheet(out, 'signs', (2048, 2048), [(f'sign-{k}', sign(*v)) for k, v in SIGNS.items()] + [(f'word-{k}', word(*v)) for k, v in WORDS.items()])
    guide(out); flags(out); b, n = books(); b.save(f'{out}/books.png'); BOX['books'] = n; json.dump(BOX, open(f'{out}/box.json', 'w'))
    print(n, 'books', len(BOX), 'places')
if __name__ == '__main__': main(*sys.argv[1:])
