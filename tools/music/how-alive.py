#!/usr/bin/env python3
"""How alive is a bowed note? A measure for "it sounds electronic" (Jessie, 28 Dec 2026, about the song of The Last Line).

    python3 tools/music/how-alive.py <file> <MIDI note> <from seconds> <to seconds>      one held note, 2 seconds or more, nothing else sounding

Prints how much the loudness flickers, how far each of the first eight overtones wavers, and whether they waver together (0: each on its own).
Real players and what the two versions of the song measure: docs/LAST-LINE-SONG.md, "Take over here".
"""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, hilbert
SR = 44100

def read(path, a, b):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)[int(a * SR):int(b * SR)]

def fast(y):
    """What moves faster than about half a second: the slow swell of the bow is not flicker."""
    return y - np.convolve(np.pad(y, 30, mode='edge'), np.ones(61) / 61, 'valid')

def measure(x, f0):
    n = int(.15 * SR); A = []
    for h in range(1, 9):
        if h * f0 * 1.42 > SR / 2.2: break
        z = hilbert(sosfiltfilt(butter(2, [(h - .42) * f0, (h + .42) * f0], 'band', fs=SR, output='sos'), x)); A.append(fast(20 * np.log10(np.abs(z)[n:-n][::441] + 1e-9)))
    loud = fast(20 * np.log10(np.sqrt(np.convolve(x * x, np.ones(882) / 882, 'same')) + 1e-9)[n:-n][::441]); R = np.corrcoef(np.array(A))
    return np.std(loud), np.mean([np.std(a) for a in A]), R[np.triu_indices(len(R), 1)].mean()

if __name__ == '__main__':
    f, e, t = measure(read(sys.argv[1], float(sys.argv[3]), float(sys.argv[4])), 440 * 2 ** ((float(sys.argv[2]) - 69) / 12))
    print('loudness flickers %.2f dB | each overtone wavers %.1f dB | together %.2f' % (f, e, t))
