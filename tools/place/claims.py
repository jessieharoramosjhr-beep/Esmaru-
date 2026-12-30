#!/usr/bin/env python3
"""Draws docs/place-map/claims.png: the island as the game paints it, with who works on which part.

Read:  docs/place-map/island.png and island.json (made by tools/place/island-map.cjs), docs/place-map/claims.json (edit this one).
Run:   python3 tools/place/claims.py            draws the picture and the table in docs/place-map/README.md
       python3 tools/place/claims.py --where X Z  says which part a spot on the island belongs to

A part with "r" is a circle. Every other part takes all the ground that is nearer to its middle than to another part's, so nothing is left over and nothing is claimed twice.
"""
import json, sys, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'place-map')
C = json.load(open(D + '/claims.json')); I = json.load(open(D + '/island.json')); P = C['parts']; N = I['sx']
def part(x, z):
    for p in P:
        if 'r' in p and math.hypot(x - p['x'], z - p['z']) <= p['r']: return p
    return min((p for p in P if 'r' not in p), key=lambda p: math.hypot(x - p['x'], z - p['z']))
if '--where' in sys.argv:
    i = sys.argv.index('--where'); p = part(float(sys.argv[i + 1]), float(sys.argv[i + 2])); print(f"{p['n']}. {p['name']}: {p['state']}" + (f", {p['who']}" if p.get('who') else '')); sys.exit()
W = 1500; k = W / N; M = 54
def font(s, b=False): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
base = Image.open(D + '/island.png').convert('RGB').resize((W, W), Image.LANCZOS); a = np.asarray(base).astype(float)
yy, xx = np.mgrid[0:W, 0:W]; X = (xx + .5) / k; Z = (yy + .5) / k; own = np.zeros((W, W), int); best = np.full((W, W), 1e9)
for i, p in enumerate(P):
    if 'r' not in p: d = np.hypot(X - p['x'], Z - p['z']); own = np.where(d < best, i, own); best = np.minimum(best, d)
for i, p in enumerate(P):
    if 'r' in p: own = np.where(np.hypot(X - p['x'], Z - p['z']) <= p['r'], i, own)
sea = (a[..., 2] > a[..., 0] * 1.22) & (a[..., 2] > a[..., 1] * 1.02); sea = np.asarray(Image.fromarray((sea * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9))) > 127
TINT = {'claimed': (255, 176, 46), 'done': (92, 205, 122)}
for i, p in enumerate(P):
    m = (own == i) & ~sea; c = TINT.get(p['state'])
    if c is None: a[m] = a[m] * .62 + np.array([34, 36, 40]) * .38
    else: a[m] = np.clip(a[m] * 1.08 + np.array(c) * .10, 0, 255)
a[sea] = a[sea] * .55
def edge(m, r): q = Image.fromarray((m * 255).astype('uint8')); return (np.asarray(q.filter(ImageFilter.MaxFilter(r))) != np.asarray(q.filter(ImageFilter.MinFilter(r))))
line = np.zeros((W, W), bool)
for i, p in enumerate(P):
    if 'r' not in p: line |= edge(own == i, 3)
a[line & ~sea] = a[line & ~sea] * .35 + np.array([245, 238, 220]) * .65
for i, p in enumerate(P):
    if p['state'] in TINT: a[edge(own == i, 9)] = TINT[p['state']]
im = Image.new('RGB', (W + M, W + M + 96), (22, 26, 31)); im.paste(Image.fromarray(a.clip(0, 255).astype('uint8')), (M, M)); g = ImageDraw.Draw(im)
at = lambda x, z: (M + x * k, M + z * k)
for v in range(0, N + 1, 40):
    x, y = at(v, v); g.line([(x, M), (x, M + W)], fill=(120, 130, 138), width=1) if 0 < v < N else None; g.line([(M, y), (M + W, y)], fill=(120, 130, 138), width=1) if 0 < v < N else None
    if v < N: g.text((x + 4, M - 30), 'x %d' % v, font=font(20), fill=(205, 210, 214)); g.text((4, y + 4), 'z', font=font(18), fill=(205, 210, 214)); g.text((4, y + 24), '%d' % v, font=font(19), fill=(205, 210, 214))
for q in I['places']:
    if q.get('k') == 'path': g.line([at(*p) for p in q['pts']], fill=(236, 214, 164), width=4, joint='curve')
def tag(x, z, s, f, fill, back=(16, 18, 22)):
    lines = s.split('\n'); ws = [g.textlength(l, font=f) for l in lines]; h = f.size * 1.22; px, py = at(x, z); w = max(ws); px = min(max(px, M + w / 2 + 14), M + W - w / 2 - 14); t = py - h * len(lines) / 2
    g.rounded_rectangle([px - w / 2 - 10, t - 5, px + w / 2 + 10, t + h * len(lines) + 5], 8, fill=back)
    for j, l in enumerate(lines): g.text((px - ws[j] / 2, t + j * h), l, font=f, fill=fill)
SHORT = {'The Reed House': "Lisuna's house", 'The sacred dragon tree': 'dragon tree'}
for q in I['places']:
    if q.get('k') in ('shore', 'himal', 'tree', 'cave') or q.get('n') == 'The Reed House':
        x, y = at(q['x'], q['z']); g.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 250, 235), outline=(20, 20, 20), width=2); n = {'shore': 'her rock', 'himal': 'Himal', 'spring': 'cave spring'}.get(q['k'], SHORT.get(q['n'], q['n'].lower())); n = {'spring': 'cave spring'}.get(n, n)
        g.text((x + 11, y - 11), n, font=font(18), fill=(255, 250, 235), stroke_width=3, stroke_fill=(18, 20, 24))
for p in P:
    s = p['name'].split(' and '); s = f"{p['n']}. " + (' and\n'.join(s) if len(p['name']) > 24 and len(s) == 2 else p['name']); live = p['state'] in TINT
    tag(*p['label'], s + (f"\n{p['who']}" if live and p.get('who') else ''), font(24 if live else 21, True), TINT.get(p['state'], (232, 232, 226)))
y = M + W + 22; x = M
for c, t in ((TINT['claimed'], 'claimed: leave it to them'), (TINT['done'], 'done'), ((92, 98, 96), 'free: take it')):
    g.rectangle([x, y, x + 34, y + 26], fill=c); g.text((x + 44, y), t, font=font(22), fill=(232, 232, 226)); x += 70 + g.textlength(t, font=font(22))
g.text((M, y + 38), 'Island %d. North is up. x and z are the game\'s own numbers; a square is 40 of them.' % I['seed'], font=font(19), fill=(170, 176, 180))
im.save(D + '/claims.jpg', quality=88)
T = '| Part | State | Who | Since | Middle |\n|---|---|---|---|---|\n' + ''.join(f"| {p['n']}. {p['name']} | {p['state']} | {p.get('who', '')} | {p.get('since', '')} | x {p['x']}, z {p['z']}" + (f", {p['r']} round it" if 'r' in p else '') + ' |\n' for p in P)
f = D + '/README.md'
if os.path.exists(f): s = open(f).read(); b, e = '<!-- claims -->\n', '<!-- /claims -->'; s = s[:s.index(b) + len(b)] + T + s[s.index(e):]; open(f, 'w').write(s)
print(T)
