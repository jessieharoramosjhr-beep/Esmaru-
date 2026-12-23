"""Contact sheet of spectrograms of every night cue (docs/NIGHT-SCORE.md, QA).
    python3 -I tools/music/night-qa/sheet.py game/audio/music/night qa/night-score/spectrograms.png"""
import sys, os, subprocess, json, numpy as np
from PIL import Image, ImageDraw
D, out = sys.argv[1], sys.argv[2]; SR = 22050
man = json.load(open(os.path.join(D, 'manifest.json')))['cues']
def dec(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
rows = []
for f in sorted(os.listdir(D)):
    if not f.endswith('.m4a'): continue
    x = dec(os.path.join(D, f)); n = 2048; hop = SR // 20
    fr = np.fft.rfftfreq(n, 1 / SR); H = 150
    edges = np.geomspace(45, 9000, H + 1)
    cols = []
    for i in range(0, len(x) - n, hop):
        S = np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) ** 2
        idx = np.searchsorted(fr, edges); col = np.array([S[idx[k]:max(idx[k] + 1, idx[k + 1])].mean() for k in range(H)])
        cols.append(10 * np.log10(col + 1e-12))
    A = np.array(cols).T[::-1]; A = np.clip((A - np.percentile(A, 99.5) + 60) / 60, 0, 1)
    rgb = np.stack([A ** 1.2, A ** 2.2, .18 * (1 - A) + A ** 4], -1)
    img = Image.fromarray((rgb * 255).astype(np.uint8)).resize((len(cols) // 2 * 1, H))
    rows.append((f[:-4], img, len(x) / SR))
W = max(r[1].width for r in rows) + 170; Ht = sum(r[1].height + 26 for r in rows) + 10
sheet = Image.new('RGB', (W, Ht), (16, 16, 18)); d = ImageDraw.Draw(sheet); y = 6
for name, img, sec in rows:
    key = name.rsplit('-', 1)[0] if name not in man else name
    meta = man.get(name) or man.get(key) or {}
    d.text((8, y + 2), f'{name}  {sec:.1f} s  "{meta.get("title", "")}"', fill=(230, 225, 210))
    sheet.paste(img, (160, y + 18))
    for s in range(0, int(sec) + 1, 5):
        xx = 160 + int(s * 10); d.line([(xx, y + 14), (xx, y + 18)], fill=(150, 150, 150))
    y += img.height + 26
sheet.save(out); print(out, sheet.size)
