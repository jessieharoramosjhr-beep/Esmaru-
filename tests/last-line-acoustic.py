"""Run with the same sample and scratch output folders as render-last-line-acoustic.py."""
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import sys

import numpy as np

root = Path(__file__).resolve().parents[1]
samples, output = map(Path, sys.argv[1:])
score = runpy.run_path(str(root / 'tools/music/render-last-line-acoustic.py'))
short = set()
for pitch in score['ROOTS']:
    for layer, _ in score['LAYERS']:
        takes = score['short_takes'](pitch, layer)
        short.update(map(Path, takes))
assert short == set((samples.resolve() / 'cello/Samples/staccato').glob('*.wav'))
print('PASS', len(short), 'short bows found at their recorded pitches and dynamics')

original = json.loads((root / 'game/audio/music/lastline/manifest.json').read_text())
current = json.loads((output / 'manifest.json').read_text())
assert original['sections'] == current['sections']
assert original['split'] == current['split']
for name, cue in current['cues'].items():
    assert cue['seconds'] == original['cues'][name]['seconds']
    path = output / Path(cue['file']).name
    assert hashlib.sha256(path.read_bytes()).hexdigest() == cue['sha256']
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', '-'], check=True)
for name, digest in current['samples'].items():
    assert hashlib.sha256((samples / name).read_bytes()).hexdigest() == digest
print('PASS section timing, both encoded cues and', len(current['samples']), 'source hashes')

mp3 = samples / 'listen/Ill-Bring-the-Light.mp3'
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-xerror', '-i', str(mp3), '-ac', '2',
                               '-ar', '44100', '-f', 'f32le', '-'])
stereo = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
assert np.isfinite(stereo).all() and np.max(np.abs(stereo)) < 1
x = stereo.mean(axis=1)
assert abs(len(x) / 44100 - sum(c['seconds'] for c in current['cues'].values())) < .002
power = (x[:len(x)//4410*4410].reshape(-1, 4410)**2).mean(axis=1)
peak = np.argmax(np.convolve(power, [.25] * 4, mode='valid')) / 10
assert current['sections']['cry'] <= peak < current['sections']['spent'], peak
assert np.max(np.abs(x[-22050:])) < .001
print('PASS complete mono listen, loudest 400 ms at', peak, 'seconds, quiet tail')
