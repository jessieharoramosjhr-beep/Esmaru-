#!/usr/bin/env python3
"""Measure a scene's recorded voices and write what the game needs to know about them into its module.

Jessie sends the takes a few at a time. Drop them in game/audio/voice/WHO/ under their own names, then:
  python3 tools/scripts/voice_table.py last source/main/055zzzzzzx-last-voice.js
Every WHO_last_*.mp3 gets a row between the two TAKES marks: length, where the voice begins and ends (s), loudness (LUFS), and
the places inside it where the voice rests, which are where it may be broken off. Files are never changed.
"""
import glob, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RATE, HOP = 16000, 800                                       # 50 ms steps


def measure(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:a:0', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-map', '0:a:0', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
    d = np.array([20 * np.log10(np.sqrt((x[i:i + HOP] ** 2).mean()) + 1e-6) for i in range(0, len(x) - HOP // 2, HOP)]); loud = np.percentile(d, 95); on = d > loud - 30; t = HOP / RATE
    a, b = int(np.argmax(on)), len(on) - int(np.argmax(on[::-1])); rests, i = [], a
    while i < b:                                             # a rest: a fifth of a second or more, 22 dB under her loud parts
        j = i
        while j < b and d[j] < loud - 22: j += 1
        if j - i >= 4 and i > a: rests.append(round((i + 1) * t, 2))
        i = max(j, i + 1)
    folder, name = f.split(os.sep)[-2:]
    return name[:-4], f"['{folder}', {len(x) / RATE:.2f}, {a * t:.2f}, {b * t:.2f}, {lufs:.1f}, [{', '.join(map(str, rests))}]]"


scene, module = sys.argv[1:3]
files = sorted(glob.glob(f'{ROOT}/game/audio/voice/*/*_{scene}_*.mp3'), key=lambda f: os.path.basename(f))
with ThreadPoolExecutor(4) as X: rows = list(X.map(measure, files))
s = open(module, encoding='utf8').read(); a, b = '/* TAKES */', '/* TAKES END */'; assert s.count(a) == s.count(b) == 1, 'the module has no TAKES marks'
s = s[:s.index(a) + len(a)] + '\n' + ''.join(f'    {k}: {v},\n' for k, v in rows) + '    ' + s[s.index(b):]; open(module, 'w', encoding='utf8').write(s); print(len(rows), 'takes in', module)
