#!/usr/bin/env python3
"""Render the score of the night of the second knock (docs/NIGHT-SCORE.md).

    python3 -I tools/music/render-night.py <samples-dir> [music-dir] [cue ...]

Writes AAC files to <music-dir>/night/ (default game/audio/music/night/) and night/manifest.json: length, loudness,
loop, stems and the SHA-256 of every sample used. Name cues to render only those (the manifest keeps the others).
Needs numpy, scipy, ffmpeg and ffprobe. Deterministic: the same samples give the same files.

What is read, all CC0 1.0, nothing else:
  <samples-dir>/vsco/  https://github.com/sgossner/VSCO-2-CE   VS Chamber Orchestra 2, Community Edition
  <samples-dir>/vcsl/  https://github.com/sgossner/VCSL        Versilian Community Sample Library
  game/audio/music/polished2/score-culture_keilan_danger.m4a    the game's own Keilan cue, quoted and warped

The base is the game's Keilan music (game/soundtrack/hearth-roots.js, profiles.keilan): D is home, three beats to the
bar, a breath call, low struck wood, open fifths and space. The recorded Keilan cues put F sharp over D at the hearth
(hearth, arrival, work, hope) and F over D in danger and grief (measured: chroma of game/audio/music/polished2). Every
cue here turns home into danger the same way. Three themes run through the night:
  Lisuna   her call from the opening film (tools/lisuna/score.py, the wind line: A G F E, F A C, G E D), minor at home,
           Phrygian (E flat) in fear, Dorian (B natural) when she runs for it.
  Aulinai  the Keilan hearth tune (profiles.keilan.tunes[2], "One Bowl Left Open"), the song the last two children
           grew up with, played on breath because she has no voice now; as a Pale its F sharp sags into F. Under it,
           two knocks on wood, the second 360 ms after the first: "I'm here".
  The men  the descending Iberian bass D C B-flat A in low brass, in two (an oar stroke a bar) against the Keilan three.
The samples are named an octave low in most folders (VSCO and VCSL call middle C "C3"); each instrument below carries
the offset measured with a harmonic product spectrum (the solo violin and the harp are named at pitch).
"""
import glob, hashlib, json, math, os, re, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
MUSIC = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(REPO, 'game', 'audio', 'music'))
OUT = os.path.join(MUSIC, 'night')
ONLY = set(sys.argv[3:])
RNG = np.random.default_rng(14951223)
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
USED = {}

def midi(n):
    if isinstance(n, (int, float)): return float(n)
    m = re.match(r'([A-G])([#b]?)(-?\d)$', n)
    return 12 * (int(m.group(3)) + 1) + 'C D EF G A B'.index(m.group(1)) + {'#': 1, 'b': -1, '': 0}[m.group(2)]

# ---------------------------------------------------------------- samples
_raw = {}
def decode(path, trim=True):
    if path in _raw: return _raw[path]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    if trim:   # the recorded silence before the attack, keeping 8 ms
        a = np.abs(x).max(axis=1); on = int(np.argmax(a > (a.max() or 1) * .004)); x = x[max(0, on - int(.008 * SR)):]
    USED[os.path.relpath(path, ROOT) if path.startswith(ROOT) else os.path.relpath(path, REPO)] = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    _raw[path] = x
    return x

_lev = {}
def level(path, kind):
    """A sample at a common level, so gains below mean the same for every instrument: sustains to -20 dBFS RMS over
    their first 2.5 s, hits to a 0.5 peak."""
    key = (path, kind)
    if key not in _lev:
        x = decode(path)
        if kind == 'hit': x = x * (.5 / (np.abs(x).max() or 1))
        else:
            seg = x[int(.05 * SR):int(2.5 * SR)]
            x = x * (.1 / (np.sqrt((seg ** 2).mean()) or 1))
        _lev[key] = x
    return _lev[key]

class Inst:
    """A folder of pitched samples: the nearest recorded note (and layer), then resampled."""
    def __init__(self, folder, layer=None, avoid=None, off=12):
        files = sorted(glob.glob(os.path.join(ROOT, folder, '*.wav')))
        self.map = {}
        for p in files:
            f = os.path.basename(p)
            if (layer and not re.search(layer, f)) or (avoid and re.search(avoid, f)): continue
            m = re.search(r'_([A-G]#?)(\d)(?=[_.])', f)
            if m: self.map.setdefault(12 * (int(m.group(2)) + 1) + NOTE[m.group(1)] + off, []).append(p)
        assert self.map, folder
    def get(self, m, rr=0):
        k = min(self.map, key=lambda n: (abs(n - m), n < m))
        files = self.map[k]
        return level(files[rr % len(files)], 'sus'), m - k

V, C = 'vsco/', 'vcsl/'
DEFS = {
    'cb': (V + 'Strings/Solo Contrabass/SusNV', r'_v1_'), 'cbt': (V + 'Strings/Solo Contrabass/Trem', r'_v2_'),
    'cbp': (V + 'Strings/Solo Contrabass/Pizz', None), 'cbs': (V + 'Strings/Solo Contrabass/Spic', r'_v3_'),
    'vc': (V + 'Strings/Cello Section/susvib', r'_v1_'), 'vct': (V + 'Strings/Cello Section/trem', r'_v1_'),
    'vctf': (V + 'Strings/Cello Section/trem', r'_v2_'), 'vcs': (V + 'Strings/Cello Section/spic', r'_v1_'),
    'vcsf': (V + 'Strings/Cello Section/spic', r'_v2_'), 'vcp': (V + 'Strings/Cello Section/pizzT', r'_v1_'),
    'va': (V + 'Strings/Viola Section/susvib', r'_v1_'), 'vat': (V + 'Strings/Viola Section/trem', r'_v1_'),
    'vatf': (V + 'Strings/Viola Section/trem', r'_v2_'), 'vn': (V + 'Strings/Violin Section/susVib', r'_v1[_.]'),
    'vnt': (V + 'Strings/Violin Section/Trem', r'_v1[_.]'), 'vntf': (V + 'Strings/Violin Section/Trem', r'_v2[_.]'),
    'solo': (V + 'Strings/Solo Violin/Arco Vib', r'_p\.', 0), 'harp': (V + 'Strings/Harp', None, 0),
    'fl': (V + 'Woodwinds/Flute/susNV', r'_v1_'), 'cl': (V + 'Woodwinds/Clarinet/susLong', r'_v1_'),
    'hn': (V + 'Brass/F Horn/sus', r'_v2_'), 'hnm': (V + 'Brass/F Horn/mute', r'_v1_'),
    'tb': (V + 'Brass/Tenor Trombone/sus', r'_v2_'), 'tu': (V + 'Brass/Tuba/sus', r'_v2_'),
    'tbf': (V + 'Brass/OldTrombone/Fall', None), 'tbb': (V + 'Brass/OldTrombone/Buzz', r'_v2_'),
    'rec': (C + 'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib', None),
    'oc': (C + 'Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus', None),
    'glass': (C + 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', None),
    'psal': (C + 'Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow', None),
}
_inst = {}
def inst(name):
    if name not in _inst:
        d = DEFS[name]; _inst[name] = Inst(d[0], d[1], None, d[2] if len(d) > 2 else 12)
    return _inst[name]

FD = C + 'Membranophones/Struck Membranophones/Frame Drum/'
BD = V + 'Percussion/BDrumNewhit_v%d_rr%d_Sum.wav'
LOGHI = V + 'Percussion/LogDrumHi_MedM_v%d_rr%d_Sum.wav'
LOGLO = V + 'Percussion/LogDrumLo_MedM_v%d_rr%d_Sum.wav'
PERC = V + 'Percussion/'
TIMP = V + 'Percussion/Timpani/'
MISC1 = V + 'Miscellania Raw/Misc 1/'
OCEAN = C + 'Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_%d_Mid.wav'
RATCHET = C + 'Idiophones/Struck Idiophones/Ratchet/'
KEILAN = os.path.join(REPO, 'game', 'audio', 'music', 'polished2', 'score-culture_keilan_%s.m4a')

# ---------------------------------------------------------------- signal
def shift(x, semis):
    if abs(semis) < 1e-4: return x
    r = 2 ** (semis / 12); n = int(len(x) / r); t = np.arange(n) * r
    return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], axis=1)

def glide(x, semis):
    """Resample with a pitch that moves: semis holds the offset in semitones at every output sample."""
    pos = np.concatenate([[0.], np.cumsum(2 ** (semis[:-1] / 12))])
    pos = pos[pos < len(x) - 1]
    return np.stack([np.interp(pos, np.arange(len(x)), x[:, c]) for c in (0, 1)], axis=1)

def stretch(x, factor, grain=.11, seed=5):
    """Granular time-stretch (pitch kept): the smear is wanted, a memory heard through water."""
    rng = np.random.default_rng(seed); g = int(grain * SR); hs = g // 4; ha = hs / factor
    n = int((len(x) - g) * factor); y = np.zeros((n + g, 2)); ws = np.zeros(n + g); w = np.hanning(g)
    for k in range(n // hs):
        i = int(min(max(0, k * ha + rng.integers(-g // 6, g // 6 + 1)), len(x) - g - 1)); o = k * hs
        y[o:o + g] += x[i:i + g] * w[:, None]; ws[o:o + g] += w
    return y[:n] / np.maximum(ws[:n], .25)[:, None]

def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)

def env(n, a, r, curve=1.0, out=1.5):
    e = np.ones(n); a = min(n, max(1, int(a * SR))); r = min(n - a, max(1, int(r * SR)))
    e[:a] = np.linspace(0, 1, a) ** curve
    if r > 0: e[n - r:] *= np.linspace(1, 0, r) ** out
    return e

class Mix:
    def __init__(self, seconds):
        n = int(seconds * SR) + SR * 14
        self.dry = np.zeros((n, 2)); self.wet = np.zeros((n, 2)); self.far = np.zeros((n, 2))
    def put(self, x, t, g=1.0, pan=0.0, wet=.25, far=0.0):
        i = int(round(t * SR))
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), len(self.dry) - i)
        if n <= 0: return
        l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        y = x[:n] * g * np.array([l, r]) * math.sqrt(2)
        self.dry[i:i + n] += y * (1 - far); self.wet[i:i + n] += y * wet; self.far[i:i + n] += y * far

def note(mx, name, n, t, dur=None, g=1.0, pan=0.0, a=.02, r=.3, wet=.25, far=0.0, rr=0,
         bend=None, cents=0.0, hp=None, lp=None, shape=None):
    """One note. dur=None plays the whole sample; a held note longer than the sample chains overlapping copies.
    bend(t) gives a pitch offset in semitones at t seconds into the note; shape(u) a gain over the held part."""
    x, s = inst(name).get(midi(n) + cents / 100, rr)
    t += RNG.normal(0, .004); g *= 1 + RNG.normal(0, .035)
    if dur is not None and bend is None and (dur + r + .7) * 2 ** (s / 12) * SR < len(x):
        x = x[:int((dur + r + .7) * 2 ** (s / 12) * SR)]           # a short note needs only the start of the sample
    if bend is not None:
        k = int(((dur or len(x) / SR) + r) * SR); tt = np.arange(k) / SR
        y = glide(x, s + np.vectorize(bend)(tt) if callable(bend) else s + np.full(k, bend))
        y = y[:k]; segs = [(t, y, a, r, 1.0, 1.5)]
    elif dur is None:
        y = shift(x, s); segs = [(t, y, a, min(r, len(y) / SR * .5), 1.0, 1.5)]
    else:
        y = shift(x, s); usable = len(y) / SR - .6
        if dur + r <= usable or usable < 3.4:
            segs = [(t, y[:int(min(dur + r, len(y) / SR) * SR)], a, r, 1.0, 1.5)]
        else:
            # A held note past the recording: the first copy keeps the bow's attack; the rest start past it and
            # cross-fade at equal power, so the sustain does not swell every few seconds.
            xf = 1.4; skip = min(.9, usable * .2); body = y[int(skip * SR):int(usable * SR)]; blen = len(body) / SR
            segs = [(t, y[:int(usable * SR)], a, xf, 1.0, .5)]; start = t + usable - xf
            while start < t + dur + r - xf:
                rem = t + dur + r - start; last = rem <= blen
                segs.append((start, body[:int(min(blen, rem) * SR)], xf, r if last else xf, .5, 1.5 if last else .5))
                start += blen - xf
    for (t0, y, a0, r0, c0, o0) in segs:
        y = y * env(len(y), a0, r0, c0, o0)[:, None]
        if shape is not None and dur:
            u = np.clip((t0 - t + np.arange(len(y)) / SR) / dur, 0, 1); y = y * np.vectorize(shape)(u)[:, None]
        if hp: y = filt(y, 'high', hp)
        if lp: y = filt(y, 'low', lp)
        mx.put(y, t0, g, pan, wet, far)

def hit(mx, rel, t, g=1.0, pan=0.0, wet=.3, far=0.0, cut=None, fade=.4, semis=0.0, start=0.0, rev=False, hp=None, lp=None, a=.003):
    x = level(os.path.join(ROOT, rel), 'hit')[int(start * SR):]
    if semis: x = shift(x, semis)
    if cut: x = x[:int(cut * SR)]
    x = x * env(len(x), a, min(fade, len(x) / SR * .5))[:, None]
    if rev: x = x[::-1]
    if hp: x = filt(x, 'high', hp)
    if lp: x = filt(x, 'low', lp)
    mx.put(x, t - (len(x) / SR if rev else 0), g * (1 + RNG.normal(0, .03)), pan, wet, far)

def knock(mx, t, g=.5, pan=0.0, far=0.0, wet=.3):
    """Aulinai's two knocks on wood: "I'm here". The second falls 360 ms after the first, a little softer."""
    hit(mx, LOGHI % (2, 1), t, g, pan, wet, far, fade=.3)
    hit(mx, LOGHI % (1, 2), t + .36, g * .78, pan * .9, wet, far, fade=.3)

def keilan(mx, cue, start, length, t, factor=2.0, g=1.0, pan=0.0, wet=.4, far=.6, semis=0.0, lp=1500, hp=110, rev=False):
    """The game's own Keilan recording, stretched, shifted and filtered: the village's music, far off and wrong."""
    x = decode(KEILAN % cue, trim=False)[int(start * SR):int((start + length) * SR)]
    y = stretch(x, factor)
    if semis: y = shift(y, semis)
    y = filt(filt(y, 'low', lp), 'high', hp) * env(len(y), 1.5, 2.5)[:, None]
    if rev: y = y[::-1]
    mx.put(y * .9, t, g, pan, wet, far)

# Lisuna's call: the opening film's wind line (tools/lisuna/score.py), eight bars of three. (bar, beat, note, beats)
LIS = [(1, 1, 'A4', 1.5), (1, 2.5, 'G4', .5), (1, 3, 'F4', 1), (2, 1, 'E4', 3),
       (3, 1, 'F4', 1), (3, 2, 'A4', 1), (3, 3, 'C5', 1), (4, 1, 'D5', 2), (4, 3, 'C5', 1),
       (5, 1, 'Bb4', 1.5), (5, 2.5, 'A4', .5), (5, 3, 'G4', 1), (6, 1, 'A4', 3),
       (7, 1, 'G4', 1), (7, 2, 'E4', 1), (7, 3, 'F4', 1), (8, 1, 'D4', 3)]
def modal(n, kind, octave=0):
    m = midi(n) + 12 * octave; pc = int(m) % 12
    if kind == 'dorian' and pc == 10: m += 1          # B natural: she runs for it
    if kind == 'phrygian' and pc in (4, 11): m -= 1   # E flat (and B flat): fear
    return m
# Aulinai: the Keilan hearth tune, a long note and a short one to the bar. (bar, long, short)
AUL = [(1, 'D5', 'A5'), (2, 'G5', 'F#5'), (3, 'D5', None), (4, 'F#5', 'E5'),
       (5, 'A5', 'B5'), (6, 'G5', 'F#5'), (7, 'E5', None), (8, 'D5', None)]
def sag(n, depth=1.0, at=.35):
    """The Pale's F sharp: it starts true and sinks towards F."""
    if int(midi(n)) % 12 != 6: return None
    return lambda t: -depth * min(1.0, max(0.0, (t - at) / .9))

def grid(o, bpm, beats=3):
    q = 60 / bpm
    return (lambda b, beat=1: o + ((b - 1) * beats + (beat - 1)) * q), q

# ---------------------------------------------------------------- loudness and output
def kweight(y):
    G, Q, f0 = 3.999843853973347, .7071752369554196, 1681.974450955533
    A = 10 ** (G / 40); w0 = 2 * math.pi * f0 / SR; al = math.sin(w0) / (2 * Q); cw = math.cos(w0); sA = math.sqrt(A)
    b = [A * ((A + 1) + (A - 1) * cw + 2 * sA * al), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - 2 * sA * al)]
    a = [(A + 1) - (A - 1) * cw + 2 * sA * al, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - 2 * sA * al]
    y = lfilter([v / a[0] for v in b], [v / a[0] for v in a], y, axis=0)
    Q, f0 = .5003270373238773, 38.13547087602444; w0 = 2 * math.pi * f0 / SR; al = math.sin(w0) / (2 * Q); cw = math.cos(w0)
    b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]; a = [1 + al, -2 * cw, 1 - al]
    return lfilter([v / a[0] for v in b], [v / a[0] for v in a], y, axis=0)

def lufs(y):
    """Integrated loudness, ITU-R BS.1770-4 (400 ms blocks, 75% overlap, absolute and relative gates)."""
    z = (kweight(y) ** 2).sum(axis=1); c = np.concatenate([[0], np.cumsum(z)]); n = int(.4 * SR); h = int(.1 * SR)
    i = np.arange(0, len(z) - n, h); p = (c[i + n] - c[i]) / n
    p = p[-.691 + 10 * np.log10(p + 1e-15) > -70]
    if not len(p): return -99.0
    rel = -.691 + 10 * np.log10(p.mean()) - 10
    p = p[-.691 + 10 * np.log10(p) > rel]
    return float(-.691 + 10 * np.log10(p.mean()))

def impulse(seconds, bright, seed):
    rng = np.random.default_rng(seed); n = int(seconds * SR); t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / seconds)[:, None]
    ir = sosfilt(butter(2, bright, 'low', fs=SR, output='sos'), ir, axis=0)
    for d, g in ((.019, .5), (.031, .34), (.047, .26), (.071, .18)):
        ir[int(d * SR), 0] += g; ir[int(d * SR * 1.13), 1] += g
    return ir / np.sqrt((ir ** 2).sum() / 2)
ROOM, DISTANCE = None, None
def conv(x, ir): return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], axis=1)

MANIFEST = {}
def finish(name, title, stems, seconds, loop, target, cut=None, tail=1.2, about='', duck=(), over=None):
    """stems: {stem: Mix}. One room, one far hall; one gain and one limiter for every stem, so layers keep their balance
    however the game mixes them. A loop is rendered three times and the middle pass kept: it carries the tails of the pass before and the lead-ins of
    the pass after, as the endless loop will. duck: (from, to, level) after the reverbs, for a bar that must go dead;
    over: a Mix added to the first stem after the duck (what is heard in that dead bar)."""
    global ROOM, DISTANCE
    if ROOM is None: ROOM, DISTANCE = impulse(2.6, 4200, 7), impulse(4.8, 1900, 11)
    n = int(seconds * SR); outs = {}
    def render(mx):
        y = mx.dry + conv(mx.wet, ROOM) * .55 + conv(mx.far, DISTANCE) * .7 + filt(mx.far, 'low', 2600) * .25
        y = filt(y, 'high', 30)
        return y[n:2 * n].copy() if loop else y[:n].copy()
    for k, mx in stems.items():
        y = render(mx)
        if cut is not None:
            c0 = int(cut * SR); f = int(.012 * SR); y[c0:c0 + f] *= np.linspace(1, 0, f)[:, None] ** 2; y[c0 + f:] = 0
        elif not loop:
            f = int(tail * SR); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
        for (d0, d1, lv) in duck:
            gk = np.ones(len(y)); i0, i1 = int(d0 * SR), int(d1 * SR); f = int(.04 * SR)
            gk[i0:i1] = lv; gk[i0:i0 + f] = np.linspace(1, lv, f); gk[i1 - f:i1] = np.linspace(lv, 1, f)
            y *= gk[:, None]
        outs[k] = y
    if over is not None: outs[next(iter(outs))] += render(over)
    total = sum(outs.values()); gain = 10 ** ((target - lufs(total)) / 20)
    # One limiter for all: a fast-attack, slow-release envelope of the sum, ceiling -1.5 dBFS.
    e = np.abs(total * gain).max(axis=1); ceil = 10 ** (-1.5 / 20)
    want = np.minimum(1, ceil / np.maximum(e, 1e-9)); g = np.empty_like(want); cur = 1.0; rel = math.exp(-1 / (.25 * SR))
    for i in range(len(want) - 1, -1, -1):          # backwards, so the gain is already down when a hit arrives
        cur = want[i] if want[i] < cur else cur * rel + (1 - rel) * want[i]; g[i] = cur
    os.makedirs(OUT, exist_ok=True); files = {}
    for k, y in outs.items():
        y = y * gain * g[:, None]
        base = name if len(outs) == 1 else name + '-' + k
        wav = os.path.join(OUT, base + '.tmp.wav'); out = os.path.join(OUT, base + '.m4a')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
                        '-metadata', 'title=' + title + ('' if len(outs) == 1 else ' (' + k + ')'), '-metadata', 'album=Esmaru · The Second Knock', out], check=True)
        os.remove(wav)
        dec = decode(out, trim=False); USED.pop(os.path.relpath(out, REPO), None); _raw.pop(out, None)
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
        files[k] = {'file': 'audio/music/night/' + base + '.m4a', 'seconds': round(dur, 3), 'lufs': round(lufs(dec), 2),
                    'peak': round(20 * math.log10(np.abs(dec).max() + 1e-9), 2), 'bytes': os.path.getsize(out),
                    'sha256': hashlib.sha256(open(out, 'rb').read()).hexdigest()}
        print(f"{base:22s} {dur:6.2f} s {files[k]['lufs']:7.2f} LUFS peak {files[k]['peak']:6.2f} dBFS")
    MANIFEST[name] = {'title': title, 'loop': loop, 'seconds': round(seconds, 3), 'target': target, 'about': about,
                      'sum_lufs': round(target, 2), **({'file': files[next(iter(files))]['file']} if len(files) == 1 else {'stems': files})}
    if len(files) == 1: MANIFEST[name].update(files[next(iter(files))])

# ================================================================ the cues
def woods():
    """The last two children: the chase after Aulinai through the trees. 3/4 at 94 (the Keilan danger tempo), 24 bars.
    The meter stumbles (odd bars in three, even bars in two big beats), her knocks come from either side, the hearth
    tune comes back out of tune and far off, everything stops for one bar, and the village's own danger music is heard
    smeared behind the trees."""
    L = 24 * 3 * 60 / 94; mx, over = Mix(3 * L), Mix(3 * L)
    for o in (0, L, 2 * L):
        bar, q = grid(o, 94)
        for b in range(1, 25):
            if b == 12: continue                       # the bar where everything stops
            odd = b % 2 == 1
            hit(mx, FD + 'HDrumL_Hit_v3_rr%d_Sum.wav' % (1 + b % 2), bar(b), .5, -.1, .25)
            if odd:
                hit(mx, FD + 'HDrumL_HitMuted_v2_rr1_Sum.wav', bar(b, 2), .22, .1, .25)
                hit(mx, FD + 'HDrumL_HitMuted_v3_rr2_Sum.wav', bar(b, 3), .3, -.05, .25)
            else:
                hit(mx, FD + 'HDrumL_Hit_v2_rr2_Sum.wav', bar(b, 2.5), .38, .08, .25)
            if b >= 9:
                hit(mx, FD + 'HDrumS_HitMuted_v2_rr%d_Sum.wav' % (1 + b % 2), bar(b, 1.5), .12, -.3, .25)
                hit(mx, FD + 'HDrumS_HitMuted_v2_rr%d_Sum.wav' % (2 - b % 2), bar(b, 3.5), .1, .3, .25)
        hit(mx, BD % (6, 1), bar(13), .7, 0, .35)
        # The ground: bass and cellos trembling on D; the cellos rub against E flat in the middle.
        for (b0, b1) in ((1, 12), (13, 25)):
            note(mx, 'cbt', 'D2', bar(b0), (b1 - b0) * 3 * q - .2, .55, -.1, .4, .25, .2, hp=38)
            note(mx, 'vct', 'D3', bar(b0), (b1 - b0) * 3 * q - .2, .3, -.35, .5, .25, .3)
        note(mx, 'vct', 'Eb3', bar(9), 3 * 3 * q - .2, .22, .35, .6, .25, .3)
        note(mx, 'vct', 'Eb3', bar(13), 4 * 3 * q, .26, .35, .3, 1.2, .3)
        # Her knocks, from either side of the path; the one in the silence is close.
        for b, pan, g, far in ((1, -.6, .4, .3), (4, .6, .38, .35), (7, -.3, .42, .2), (11, .45, .5, .1),
                               (17, -.7, .3, .6), (21, .7, .3, .65)):
            knock(mx, bar(b, 1.6), g, pan, far)
        knock(over, bar(12, 1.2), .62, .05, 0, .2)
        # The hearth tune, on breath, far off in the trees: its F sharp sinks.
        for (bb, frags) in ((2, AUL[0:2]), (6, AUL[3:5]), (18, AUL[5:8])):
            for j, (_, a, s) in enumerate(frags):
                note(mx, 'fl', a, bar(bb + j, 1.08), 1.5 * q, .32, -.25 + .5 * (j % 2), .25, .5, .6, .45, bend=sag(a))
                if s: note(mx, 'fl', s, bar(bb + j, 2.72), .8 * q, .26, .2, .12, .4, .6, .45, bend=sag(s, .9, .15))
        # A child's ocarina: the same tune, a third of a tone flat, wavering.
        for j, (_, a, s) in enumerate(AUL[:4]):
            wob = lambda t, j=j: -.35 + .12 * math.sin(t * 3.7 + j)
            note(mx, 'oc', a, bar(13 + j, 1.08), 1.4 * q, .2, .5, .2, .5, .55, .6, bend=wob)
            if s: note(mx, 'oc', s, bar(13 + j, 2.72), .75 * q, .16, .5, .1, .4, .55, .6, bend=wob)
        # The Pale: glass rubbed high, and the bowed psaltery sliding a half step up.
        note(mx, 'glass', 'D6', bar(1), 8 * 3 * q, .1, .4, 2.5, 2.0, .5, .3)
        note(mx, 'glass', 'A#5', bar(9), 3 * 3 * q, .1, -.4, 2.0, 1.5, .5, .3, bend=-1.0)
        note(mx, 'psal', 'D5', bar(17), 4 * 3 * q, .28, -.45, 1.5, 1.2, .5, .3, bend=lambda t: min(1.0, t / 6.0))
        # Rising: violas and then violins trembling in a cluster; cut dead at the loop.
        note(mx, 'vat', 'D5', bar(9), 3 * 3 * q - .1, .12, -.4, 2.5, .3, .45, shape=lambda u: .5 + .8 * u)
        note(mx, 'vat', 'Eb5', bar(9), 3 * 3 * q - .1, .11, .4, 2.5, .3, .45, shape=lambda u: .5 + .8 * u)
        note(mx, 'vat', 'D5', bar(13), 4 * 3 * q, .18, -.4, .3, .5, .45)
        note(mx, 'vat', 'Eb5', bar(13), 4 * 3 * q, .17, .4, .3, .5, .45)
        note(mx, 'vnt', 'A5', bar(17), 7 * 3 * q - .05, .1, -.3, 3.0, .08, .5, shape=lambda u: .3 + 1.3 * u * u)
        note(mx, 'vnt', 'Bb5', bar(17), 7 * 3 * q - .05, .1, .3, 3.0, .08, .5, shape=lambda u: .3 + 1.3 * u * u)
        hit(mx, TIMP + 'Rolls/Timpani1_Roll_v5_rr1_Sum.wav', bar(22), .4, .1, .3, cut=3 * 3 * q, fade=.05, a=2.0)
        hit(mx, PERC + 'gongHit_mf.wav', bar(25), .35, .3, .4, cut=2.6, rev=True, fade=.2)
        # The village's own danger music, behind the trees: stretched twice as long, a tone lower, muffled.
        keilan(mx, 'danger', 3.0, 8.5, bar(17), 2.0, .55, .2, .4, .7, semis=-2, lp=1400)
    q = 60 / 94
    finish('woods', 'The Last Two Children', {'main': mx}, L, True, -20, duck=[(11 * 3 * q + .05, 12 * 3 * q - .02, .08)], over=over,
           about='The chase after Aulinai in the woods: her knocks, the hearth tune out of tune, the stumbling three.')

def ravine():
    """The smaller piece: Aulinai in the ravine. 3/4 at 50 (the Keilan grief tempo), 16 bars. The hearth tune whole, in
    tune, once on the flute over an open fifth; then the bowed psaltery takes it, and its F sharp sinks."""
    L = 16 * 3 * 60 / 50; mx = Mix(3 * L)
    for o in (0, L, 2 * L):
        bar, q = grid(o, 50)
        note(mx, 'cb', 'D2', bar(1) - 2.0, 16 * 3 * q + 2.0, .24, -.1, 2.0, 2.0, .2, hp=42)
        note(mx, 'vc', 'D3', bar(1) - 2.0, 12 * 3 * q + 2.0, .3, -.35, 2.0, 2.0, .3)
        note(mx, 'vc', 'A3', bar(1), 8 * 3 * q, .22, .35, 3.0, 2.5, .3)
        note(mx, 'vc', 'Eb3', bar(13), 2 * 3 * q, .26, -.35, 1.5, 1.5, .3)
        note(mx, 'vc', 'D3', bar(15), 2 * 3 * q + 2.0, .28, -.35, 1.5, 2.0, .3)
        note(mx, 'vc', 'F3', bar(9), 8 * 3 * q, .16, .35, 3.0, 2.5, .3)
        for (b, a, s) in AUL:   # the flute, close: the song
            note(mx, 'fl', a, bar(b, 1.08), 1.5 * q, .5, .05, .18, .7, .35)
            if s: note(mx, 'fl', s, bar(b, 2.72), .8 * q, .4, .05, .1, .5, .35)
        for (b, a, s) in AUL:   # the psaltery: the same tune from her, wrong
            note(mx, 'psal', a, bar(8 + b, 1.08), 1.5 * q, .34, -.2, .25, .8, .5, cents=-18, bend=sag(a, 1.0, .4))
            if s: note(mx, 'psal', s, bar(8 + b, 2.72), .8 * q, .28, -.2, .15, .6, .5, cents=-18, bend=sag(s, 1.0, .2))
        for b in range(1, 17, 2):   # the plucked answer (the opening film's gut strings)
            third = 'F#4' if b < 9 else 'F4'
            for k, n in enumerate(('A3', 'D4', third)):
                note(mx, 'harp', n, bar(b, 1 + k * .34), None, .3 - .04 * k, .3 - .2 * k, .003, 1.5, .4)
        knock(mx, bar(4, 3), .26, .3, .15, .4)
        knock(mx, bar(12, 3), .24, -.3, .3, .4)
        note(mx, 'glass', 'D6', bar(13), 4 * 3 * q, .06, .45, 3.0, 2.0, .5, .3)
    finish('ravine', 'The Smaller Piece', {'main': mx}, L, True, -22,
           about='Aulinai in the ravine: the hearth tune whole once, then from her, its F sharp sinking.')

def tide():
    """Her tracks end at the water: 13 s of rising dread, cut dead the instant before the lamps appear."""
    S = 13.0; mx = Mix(S)
    knock(mx, .2, .3, -.2, .8, .4)
    note(mx, 'cbt', 'D2', .6, 11.9, .7, -.1, 1.0, .1, .2, hp=36, shape=lambda u: .05 + .95 * u ** 1.6)
    note(mx, 'vct', 'D3', 2.5, 10.0, .4, -.35, .8, .1, .3, shape=lambda u: .05 + .95 * u ** 1.6)
    for n, p in (('D5', -.4), ('Eb5', .1), ('E5', .45)):
        note(mx, 'vat', n, 4.0, 8.5, .2, p, .8, .1, .45, shape=lambda u: .03 + u ** 2)
    for n, p in (('A5', -.3), ('Bb5', .3)):
        note(mx, 'vnt', n, 6.0, 6.5, .16, p, .8, .1, .5, shape=lambda u: .03 + u ** 2.2, bend=lambda t: max(0.0, (t - 3.5) / 3.0))
    hit(mx, TIMP + 'Rolls/Timpani1_Roll_v5_rr1_Sum.wav', 9.0, .55, .1, .3, cut=3.6, fade=.05, a=3.0)
    hit(mx, PERC + 'gongHit_f.wav', 12.55, .45, .25, .4, cut=2.2, rev=True, fade=.15)
    finish('tide', 'Her Tracks End at the Water', {'main': mx}, S, False, -21, cut=12.55,
           about='The tide line, before the lamps: rising, then cut dead.')

def boat():
    """The lamps on the water: the hit, the men's descent in low brass rowing in two, Lisuna's call crushed to E flat."""
    S = 18.0; mx = Mix(S)
    hit(mx, BD % (7, 1), 0.0, 1.0, 0, .35); hit(mx, TIMP + 'Timpani1_Hit_v3_rr1_Sum.wav', 0.0, .8, -.1, .3)
    hit(mx, PERC + 'gongHit_f.wav', .02, .45, .35, .5, fade=3)
    note(mx, 'cbt', 'D2', 0.0, 5.0, .9, -.15, .01, 2.5, .3)
    note(mx, 'vctf', 'D3', .02, 4.5, .55, -.35, .01, 2.4, .35)
    note(mx, 'vatf', 'Eb4', .04, 4.0, .38, .3, .01, 2.2, .4)
    note(mx, 'vatf', 'D4', .06, 4.0, .32, .45, .01, 2.2, .4)
    for n, p in (('D6', -.3), ('Eb6', .3)):   # the violins torn upward
        note(mx, 'vntf', n, .05, 2.6, .2, p, .01, .5, .45, bend=lambda t: 1.6 * min(1.0, t / 2.4))
    # The men: D C B-flat A, a stroke every two seconds, from the water.
    for k, (lo, hi) in enumerate((('D2', 'D3'), ('C2', 'C3'), ('Bb1', 'Bb2'), ('A1', 'A2'))):
        t = .6 + 2 * k; d = 2.0 if k < 3 else 4.6
        note(mx, 'tu', lo, t, d, .5, -.05, .15, .6, .25, .45)
        note(mx, 'tb', hi, t + .01, d, .42, .15, .15, .6, .25, .45)
        hit(mx, LOGLO % (2, 1 + k % 2), t, .45, .55, .3, .5)
        if k in (1, 3): hit(mx, MISC1 + 'chain_grind.wav', t + .9, .3, .65, .3, .45, cut=2.0, fade=.8)
    note(mx, 'hnm', 'C#4', 6.62, 4.4, .3, -.3, .6, 1.5, .35, .5)
    note(mx, 'hnm', 'E4', 6.64, 4.4, .26, .35, .6, 1.5, .35, .5)
    hit(mx, LOGLO % (3, 1), 8.6, .5, .55, .3, .5)
    hit(mx, MISC1 + 'chaingrindLoop.wav', 7.4, .25, .75, .3, .5, cut=3.6, fade=1.4)
    # Her call, broken off on E flat.
    for t, n, d in ((9.2, 'A4', .9), (10.1, 'G4', .3), (10.4, 'F4', .9), (11.3, 'Eb4', 2.6)):
        note(mx, 'fl', n, t, d, .42, -.15, .06, .5 if n != 'Eb4' else 1.6, .45, bend=(lambda t: -.5 * min(1.0, t / 2.6)) if n == 'Eb4' else None)
    note(mx, 'cb', 'D2', 10.6, 7.0, .55, -.1, 1.5, 3.0, .25, hp=38)
    note(mx, 'vat', 'Eb5', 11.0, 6.5, .14, .4, 2.5, 3.0, .5)
    finish('boat', 'The Lamps on the Water', {'main': mx}, S, False, -19, tail=2.5,
           about='The boat reveal: hit, the men rowing in, her call crushed.')

def crawl():
    """Belly to the sand: three layers in one 48 s loop (3/4 at 60) that the game mixes. bed: always; tension: as
    close as she is to being seen. And the one-shot rage when she says they won't take her."""
    L = 16 * 3.0; bed, ten = Mix(3 * L), Mix(3 * L)
    for o in (0, L, 2 * L):
        bar, q = grid(o, 60)
        note(bed, 'cb', 'D2', bar(1) - 1.5, 16 * 3 + 1.5, .3, -.1, 1.5, 1.5, .2, hp=42, lp=1400)
        note(bed, 'vc', 'D3', bar(1) - 1.5, 8 * 3 + 1.5, .27, -.35, 1.5, 1.5, .3)
        note(bed, 'vc', 'Eb3', bar(9), 4 * 3, .25, -.35, 2.0, 1.5, .3)
        note(bed, 'vc', 'D3', bar(13), 4 * 3 + 1.5, .27, -.35, 2.0, 1.5, .3)
        for b in range(1, 17, 2):    # the breathing second, high
            note(bed, 'va', 'D5' if b % 4 == 1 else 'Eb5', bar(b), 2 * 3 + .8, .17, -.4 if b % 4 == 1 else .4, 2.2, 2.0, .55)
        for b in (5, 13):            # the men, far down the beach: a muted horn grinding A to B flat
            note(bed, 'hnm', 'A2', bar(b), 4.0, .26, .6, 1.0, 1.0, .3, .8)
            note(bed, 'hnm', 'Bb2', bar(b, 2) + 3, 3.0, .24, .6, .6, 1.4, .3, .8)
        knock(bed, bar(9, 2), .2, -.5, .9, .4)   # from the trees, where she has to go
        for b in (1, 9): hit(bed, OCEAN % (1 + b % 3), bar(b), .16, .2, .3, .5, fade=2.0, a=1.5)
        # Tension: violins in a cluster swelling in waves, glass, thin cellos near the bridge, a roll, a crossbow wound.
        for b in range(1, 17, 2):
            k = .55 + .45 * math.sin(math.pi * ((b - 1) % 8) / 8)
            for n, p in (('A5', -.35), ('Bb5', .35)):
                note(ten, 'vnt', n, bar(b), 2 * 3 + .6, .13 * k, p, 1.6, 1.6, .5)
        note(ten, 'glass', 'D6', bar(1) - 1.5, 16 * 3 + 1.5, .1, .45, 1.5, 1.5, .5, .3)
        note(ten, 'glass', 'A#5', bar(5), 8 * 3, .08, -.45, 3.0, 2.0, .5, .3, bend=-1.0)
        note(ten, 'vct', 'D3', bar(1) - 1.5, 16 * 3 + 1.5, .28, -.25, 1.5, 1.5, .3, hp=320)
        hit(ten, TIMP + 'Rolls/Timpani1_Roll_v3_rr1_Sum.wav', bar(13), .3, .1, .3, cut=4 * 3 - .2, fade=1.5, a=4.0)
        hit(ten, RATCHET + 'Ratchet1_Slow_rr1_Mid.wav', bar(11, 2), .16, .5, .3, .35, fade=.5)
    finish('crawl', 'Belly to the Sand', {'bed': bed, 'tension': ten}, L, True, -20,
           about='The crawl, in layers: bed always, tension with how close she is to being seen.')

def rage():
    """They won't take me: the cellos and basses drive her call in Phrygian, the horn says it over the top. 72 bpm."""
    S = 19.0; mx = Mix(S)
    bar, q = grid(0, 72)
    cells = [['A3', 'A3', 'G3', 'G3', 'F3', 'F3'], ['Eb3', 'Eb3', 'D3', 'D3', 'D3', 'D3'], ['F3', 'F3', 'A3', 'A3', 'C4', 'C4'],
             ['Bb3', 'Bb3', 'A3', 'A3', 'G3', 'G3'], ['A3', 'A3', 'A3', 'A3', 'Eb4', 'D4'], ['D3', 'D3', 'Eb3', 'D3', 'F3', 'Eb3']]
    for b, cell in enumerate(cells, 1):
        for k, n in enumerate(cell):
            acc = 1.3 if k in (0, 3) else 1.0; g = (.3 + .06 * b) * acc
            note(mx, 'vcsf', n, bar(b, 1 + k * .5), .32, g, -.3 + .1 * (k % 2), .003, .1, .3, rr=k + b)
            note(mx, 'cbs', midi(n) - 12, bar(b, 1 + k * .5), .32, g * .7, -.1, .003, .1, .25, rr=k)
        for beat in (1, 2, 3):
            hit(mx, FD + 'HDrumL_Hit_v3_rr%d_Sum.wav' % (1 + beat % 2), bar(b, beat), (.55 if beat == 1 else .36) * (1 + .08 * b), -.1, .25)
        if b % 2 == 1: hit(mx, BD % (5 + b // 3, 1 + b % 2), bar(b), .55 + .05 * b, 0, .35)
    for b in (5, 6): hit(mx, TIMP + 'Timpani2_Hit_v4_rr%d_Sum.wav' % (b - 4), bar(b), .6, .15, .3)
    for (b, beat, n, d) in ((3, 1, 'A4', 2), (3, 3, 'G4', 1), (4, 1, 'F4', 1), (4, 2, 'Eb4', 2), (5, 1, 'D4', 1.5), (5, 2.5, 'F4', .5), (5, 3, 'A4', 1), (6, 1, 'D5', 3)):
        note(mx, 'hn', n, bar(b, beat), d * q, .55, .2, .05, .4, .35)
    for n, p, g in (('D3', -.3, .4), ('A3', .1, .32), ('F4', .3, .3)):
        note(mx, 'vc' if n != 'F4' else 'hn', n, bar(7), 1.5, g, p, .01, .35, .35)
    hit(mx, BD % (7, 2), bar(7), .7, 0, .4)
    finish('rage', 'They Won\u2019t Take Me', {'main': mx}, S, False, -19, tail=2.0,
           about='The crawl: her anger, when she says they took her brother and sister, or that they won\u2019t take her.')

def stings():
    """The lantern turns her way; the man calls out; the trees."""
    mx = Mix(4.5)
    for n, p in (('A5', -.3), ('Bb5', .3)): note(mx, 'vntf', n, 0.0, 1.55, .3, p, 1.3, .05, .45, shape=lambda u: .05 + u ** 2.5)
    note(mx, 'vatf', 'Eb5', 0.0, 1.55, .26, .1, 1.3, .05, .4, shape=lambda u: .05 + u ** 2.5)
    hit(mx, BD % (4, 1), 1.6, .8, 0, .4); hit(mx, TIMP + 'Timpani1_Hit_v3_rr2_Sum.wav', 1.6, .6, -.1, .35)
    finish('sting-light', 'The Lantern Turns', {'main': mx}, 4.5, False, -18, tail=1.5, about='Gil\u2019s lantern swings towards her.')
    mx = Mix(7.0)
    hit(mx, BD % (3, 2), 0.0, .7, 0, .3, lp=500)
    note(mx, 'tu', 'D2', 0.05, 3.5, .45, -.1, .02, 2.0, .3, bend=lambda t: -4.0 * min(1.0, t / 3.0))
    note(mx, 'glass', 'D6', .4, 5.5, .2, .3, 2.5, 1.5, .5, .2)
    note(mx, 'solo', 'D6', 1.5, 4.5, .12, -.3, 2.0, 1.5, .5)
    finish('sting-voice', 'Who Goes There', {'main': mx}, 7.0, False, -22, tail=2.0, about='\u201c\u00bfQui\u00e9n anda ah\u00ed?\u201d: the world drops.')
    mx = Mix(9.0)
    for n, p, g in (('D3', -.35, .3), ('A3', .35, .26), ('D4', 0, .2)): note(mx, 'vc' if n != 'D4' else 'va', n, 0.0, 7.0, g, p, 2.5, 2.0, .4)
    note(mx, 'fl', 'D5', 1.2, 5.5, .3, .1, 1.5, 1.8, .45, .2)
    for k, n in enumerate(('D4', 'A4', 'D5')): note(mx, 'harp', n, .6 + k * .4, None, .26, -.2 + .2 * k, .003, 1.5, .4)
    finish('sting-safe', 'The Trees', {'main': mx}, 9.0, False, -22, tail=2.5, about='She reaches the trees.')

def run():
    """Home before them: the run back through the ravine. 3/4 at 132, 32 bars, a loop. Odd bars in three, even bars in
    two (the stumble of running in the dark); her call driving in the cellos; her theme in the horn, then the whole
    string section; and in the middle the men's descent behind her."""
    L = 32 * 3 * 60 / 132; mx = Mix(3 * L)
    roots = ['D', 'D', 'Bb', 'Bb', 'C', 'C', 'D', 'D', 'D', 'D', 'Bb', 'Bb', 'F', 'F', 'C', 'A',
             'D', 'D', 'C', 'C', 'Bb', 'Bb', 'A', 'A', 'D', 'D', 'Bb', 'Bb', 'C', 'C', 'A', 'A']
    bass = {'D': 'D2', 'Bb': 'Bb1', 'C': 'C2', 'F': 'F2', 'A': 'A1'}
    figs = {'D': ['A3', 'G3', 'F3', 'E3', 'F3', 'G3'], 'Bb': ['F3', 'E3', 'D3', 'C3', 'D3', 'E3'], 'C': ['G3', 'F3', 'E3', 'D3', 'E3', 'F3'],
            'F': ['C4', 'Bb3', 'A3', 'G3', 'A3', 'Bb3'], 'A': ['E3', 'D3', 'C#3', 'B2', 'C#3', 'D3']}
    for o in (0, L, 2 * L):
        bar, q = grid(o, 132)
        for b in range(1, 33):
            r = roots[b - 1]; men = 17 <= b <= 24; odd = b % 2 == 1
            # Drums: three in odd bars, two big beats in even bars; thinner while the men are behind her.
            hit(mx, FD + 'HDrumL_Hit_v3_rr%d_Sum.wav' % (1 + b % 2), bar(b), .55, .1, .22)
            if men:
                hit(mx, FD + 'HDrumL_Hit_v2_rr1_Sum.wav', bar(b, 2.5), .4, -.1, .22)
                hit(mx, BD % (5, 1 + b % 2), bar(b), .5, 0, .3)
            elif odd:
                hit(mx, FD + 'HDrumS_HitMuted_v3_rr1_Sum.wav', bar(b, 2), .3, -.2, .22)
                hit(mx, FD + 'HDrumL_HitMuted_v3_rr2_Sum.wav', bar(b, 3), .36, .05, .22)
                hit(mx, BD % (5 if b % 4 == 1 else 3, 1 + b % 2), bar(b), .5 if b % 4 == 1 else .36, 0, .3)
            else:
                hit(mx, FD + 'HDrumL_Hit_v2_rr2_Sum.wav', bar(b, 2.5), .45, -.05, .22)
                for k in (1.5, 2, 3, 3.5): hit(mx, FD + 'HDrumS_HitMuted_v2_rr%d_Sum.wav' % (1 + int(k * 2) % 2), bar(b, k), .12, .25 - .5 * (k > 2.6), .22)
            if 9 <= b <= 16 or b >= 25:
                for k in range(6): hit(mx, LOGHI % (1, 1 + k % 2), bar(b, 1 + k * .5), .08 + .04 * (k == 0), -.5 + .2 * k, .25)
            # Bass on the beat and on the push; the men's descent in the brass in 17-24.
            if men:
                if odd:
                    lo, hi = {'D': ('D2', 'D3'), 'C': ('C2', 'C3'), 'Bb': ('Bb1', 'Bb2'), 'A': ('A1', 'A2')}[r]
                    note(mx, 'tu', lo, bar(b), 6 * q - .05, .62, -.05, .05, .3, .25)
                    note(mx, 'tb', hi, bar(b), 6 * q - .05, .52, .15, .05, .3, .25)
            else:
                note(mx, 'cbp', bass[r], bar(b), None, .55, -.05, .003, .3, .2, rr=b)
                if not odd: note(mx, 'cbp', bass[r], bar(b, 2.5), None, .5, -.05, .003, .3, .2, rr=b + 1)
            # Her call in the cellos, six quavers a bar.
            if not men:
                g = .22 if b <= 8 else .3 if b <= 16 else .34
                for k, n in enumerate(figs[r]):
                    note(mx, 'vcsf' if b > 8 else 'vcs', n, bar(b, 1 + k * .5), .26, g * (1.2 if k in (0, 3) else .9), -.25 + .08 * (k % 3), .003, .09, .25, rr=k + b)
        # The men behind her: trembling violins, a muted horn, the crossbow, a roll into the last part.
        for n, p in (('A5', -.3), ('Bb5', .3)): note(mx, 'vnt', n, bar(17), 8 * 3 * q - .1, .14, p, 1.2, .3, .5, shape=lambda u: .4 + .8 * u)
        note(mx, 'vat', 'D4', bar(17), 8 * 3 * q - .1, .2, -.4, .8, .3, .45)
        hit(mx, RATCHET + 'Ratchet1_Crank_rr1_Mid.wav', bar(21, 2), .2, .55, .3, .3, fade=.4)
        hit(mx, TIMP + 'Rolls/Timpani2_Roll_v5_rr1_Sum.wav', bar(23), .5, .1, .3, cut=2 * 3 * q, fade=.1, a=1.5)
        # Her theme: the horn (and the flute above it) in 9-16, in B flat; the whole section in 25-32, B natural.
        for (b, beat, n, d) in LIS:
            note(mx, 'hn', modal(n, 'minor'), bar(8 + b, beat), d * q * .97, .52, .15, .04, .25, .3)
            note(mx, 'fl', modal(n, 'minor', 1), bar(8 + b, beat), d * q * .97, .2, .3, .04, .25, .35)
            note(mx, 'vn', modal(n, 'dorian', 1), bar(24 + b, beat), d * q * .97, .4, -.2, .05, .25, .35)
            note(mx, 'va', modal(n, 'dorian'), bar(24 + b, beat), d * q * .97, .32, .25, .05, .25, .35)
            note(mx, 'hn', modal(n, 'dorian', -1), bar(24 + b, beat), d * q * .97, .3, .05, .05, .25, .3)
    finish('run', 'Home Before Them', {'main': mx}, L, True, -19,
           about='The run home: her call in the cellos, her theme in the horn and then the strings, the men behind her.')

def ralena():
    """Ralena's memory at supper (055zzzl), scored to its own clock (0 = the memory starts; 3.86 the blade; 11.65 to 25.4
    the run; 25.4 the grab; 29 to 69 the choice; 38.9 the blade again; 69 the struggle ends; 80 to 85 she sobs).
    main: the fixed parts. fight: one layer the game raises with her run (force) and then with her blows (energy).
    letgo: one held note, started when she lets him go (B), faded by the game at 69 s."""
    S = 92.0; main, fight = Mix(S), Mix(S)
    # 0-3.86 the hearth: the Keilan hearth tune in D with its F sharp, flute and harp, warm. From 2.15 ("No. No...")
    # it slows and sinks like a tape dying, and the blade cuts it off.
    warm = Mix(5.0); bar, q = grid(0, 68)
    for (b, a, s) in AUL[:3]:
        note(warm, 'fl', a, bar(b, 1.08) - 1.2, 1.5 * q, .45, .05, .15, .6, .0)
        if s: note(warm, 'fl', s, bar(b, 2.72) - 1.2, .8 * q, .38, .05, .1, .5, .0)
    for k, n in enumerate(('D3', 'A3', 'D4', 'F#4')): note(warm, 'harp', n, k * .3, None, .32, -.3 + .2 * k, .003, 1.0, 0)
    note(warm, 'vc', 'D3', 0, 4.0, .2, -.3, .3, .3, 0); note(warm, 'vc', 'A3', 0, 4.0, .16, .3, .3, .3, 0)
    w = warm.dry[:int(3.86 * SR)]; k0 = int(2.15 * SR)
    tail = glide(w[k0:], -np.linspace(0, 1, len(w) - k0) ** 1.4 * 9)
    w = np.concatenate([w[:k0], tail])[:int(3.86 * SR)] * env(int(3.86 * SR), .4, .9)[:, None]
    main.put(w, 0.0, 1.0, 0, .35, 0)
    # The blade.
    for t, g in ((3.86, 1.0), (38.9, .7)):
        hit(main, BD % (6, 1), t, .9 * g, 0, .3); hit(main, TIMP + 'Timpani1_Hit_v3_rr1_Sum.wav', t, .7 * g, -.1, .3)
        for n, p in (('D6', -.3), ('Eb6', .3)): note(main, 'vntf', n, t + .01, .8, .24 * g, p, .005, .3, .45, bend=lambda u: 1.4 * min(1.0, u / .7))
    # 4.2-11.65: time slows. The pedal; the hearth tune heard backwards, far; then the Pale come: glass and psaltery.
    note(main, 'cb', 'D2', 4.2, 7.6, .4, -.1, 1.5, .8, .2, hp=38)
    note(main, 'vat', 'Eb4', 4.6, 7.0, .12, .3, 2.0, .8, .4); note(main, 'vat', 'D4', 4.6, 7.0, .11, -.3, 2.0, .8, .4)
    main.put(filt(warm.dry[:int(3.5 * SR)][::-1], 'low', 1100) * env(int(3.5 * SR), 1.5, .5)[:, None], 5.2, .7, .3, .4, .7)
    note(main, 'psal', 'D5', 8.0, 3.6, .3, -.4, 1.2, .3, .5, bend=lambda t: min(1.0, t / 3.0))
    note(main, 'glass', 'D6', 7.5, 4.1, .14, .45, 2.0, .3, .5, .2)
    # 11.65-25.4 the run: the bass climbs a half step at a time under her (the drive layer swells with her push).
    for t, n, d in ((11.65, 'D2', 3.4), (15.0, 'Eb2', 3.6), (18.62, 'E2', 4.3), (22.9, 'F2', 2.5)):
        note(main, 'cbt', n, t, d, .5, -.1, .15, .2, .2, hp=36)
        note(main, 'vct', midi(n) + 12, t, d, .3, -.35, .15, .2, .3)
    # 25.4 the grab.
    hit(main, BD % (7, 1), 25.4, 1.0, 0, .35); hit(main, TIMP + 'Timpani2_Hit_v4_rr1_Sum.wav', 25.4, .8, .1, .3)
    hit(main, PERC + 'gongHit_mf.wav', 25.42, .4, .3, .5, fade=2.5)
    # 25.4-69 held: the pedal, and the men's descent far off every eight seconds (the raider is theirs).
    note(main, 'cbt', 'D2', 25.4, 43.6, .38, -.1, .05, 1.8, .2, hp=36)
    note(main, 'vct', 'D3', 25.4, 43.6, .2, -.35, .05, 1.8, .3)
    for c in range(5):
        t0 = 30.0 + 8 * c
        for k, (lo, hi) in enumerate((('D2', 'D3'), ('C2', 'C3'), ('Bb1', 'Bb2'), ('A1', 'A2'))):
            if t0 + 2 * k + 2 > 69: break
            note(main, 'tu', lo, t0 + 2 * k, 2.0, .26, -.05, .2, .5, .3, .6); note(main, 'tb', hi, t0 + 2 * k, 2.0, .2, .15, .2, .5, .3, .6)
    # 69-92 the last look: the hearth tune alone, slow, in minor (F natural), stopping on E; the D under it fades.
    note(main, 'cb', 'D2', 69.2, 17.0, .15, -.1, 2.5, 5.0, .2, hp=45)
    note(main, 'vc', 'A2', 69.4, 9.0, .13, .3, 2.5, 4.0, .3)
    bar, q = grid(70.4, 43)
    for (b, a, s) in AUL[:4]:
        a2 = 'F5' if a == 'F#5' else a; s2 = 'F5' if s == 'F#5' else s
        last = b == 4
        note(main, 'fl', a2, bar(b, 1.08), 1.5 * q, .52, .05, .25, .9, .4)
        if s2: note(main, 'fl', s2, bar(b, 2.72), (3.5 if last else .8) * q, .38, .05, .2, 2.5 if last else .6, .4)
    # The fight layer: with her run, violins and horn climbing with the bass; with her blows, a trembling cluster,
    # horn calls and a roll. Sustained, so the game can ride its level without it ever slipping out of time.
    for t, n, d in ((11.65, 'A4', 3.4), (15.0, 'Bb4', 3.6), (18.62, 'B4', 4.3), (22.9, 'C5', 2.5)):
        note(fight, 'vnt', n, t, d, .3, -.3, .2, .2, .45); note(fight, 'vnt', midi(n) + 12, t, d, .16, .3, .2, .2, .5)
        note(fight, 'hn', midi(n) - 7, t, d, .3, .1, .2, .2, .35)
    hit(fight, TIMP + 'Rolls/Timpani1_Roll_v5_rr1_Sum.wav', 18.62, .45, .1, .3, cut=6.6, fade=.1, a=3.5)
    for n, p in (('D4', -.4), ('Eb4', .1), ('A4', .4)): note(fight, 'vatf', n, 25.5, 43.4, .2, p, .3, 1.5, .4)
    for n, p in (('D5', -.3), ('Eb5', .3)): note(fight, 'vntf', n, 25.5, 43.4, .14, p, .3, 1.5, .45)
    for t in np.arange(26.0, 68.0, 2.5):
        note(fight, 'hn', 'D4' if int(t) % 5 else 'Eb4', t, .9, .3, .15, .03, .5, .35)
    for t in (30.0, 40.0, 50.0, 60.0):
        hit(fight, TIMP + 'Rolls/Timpani2_Roll_v5_rr1_Sum.wav', t, .5, .1, .3, cut=8.5, fade=1.5, a=4.0)
    finish('ralena', 'What the Strand Keeps', {'main': main, 'fight': fight}, S, False, -20, tail=4.0,
           about='Ralena\u2019s memory, scored to its own clock; fight follows her run and her blows.')
    mx = Mix(42.0)
    note(mx, 'solo', 'D6', 0.0, 38.0, .3, 0, 1.5, 3.0, .45)
    note(mx, 'vc', 'D3', 6.0, 30.0, .12, -.3, 6.0, 4.0, .35)
    finish('ralena-letgo', 'Let Him Go', {'main': mx}, 42.0, False, -24, tail=3.0, about='One held note when she lets go (B).')

CUES = {'woods': woods, 'ravine': ravine, 'tide': tide, 'boat': boat, 'crawl': crawl, 'rage': rage, 'stings': stings, 'run': run, 'ralena': ralena}
if __name__ == '__main__':
    path = os.path.join(OUT, 'manifest.json')
    old = json.load(open(path)) if os.path.exists(path) else {}
    for k, fn in CUES.items():
        if not ONLY or k in ONLY: fn()
    cues = {**old.get('cues', {}), **MANIFEST}
    samples = {**old.get('samples', {}), **{k: USED[k] for k in sorted(USED)}}
    json.dump({'title': 'The Second Knock', 'about': 'Original score for Lisuna\u2019s night and Ralena\u2019s memory, rendered by tools/music/render-night.py from CC0 recorded samples and the game\u2019s own Keilan cue.',
               'sources': {'vsco': 'https://github.com/sgossner/VSCO-2-CE (CC0 1.0)', 'vcsl': 'https://github.com/sgossner/VCSL (CC0 1.0)',
                           'keilan': 'game/audio/music/polished2/score-culture_keilan_danger.m4a (the game\u2019s own cue)'},
               'cues': cues, 'samples': dict(sorted(samples.items()))}, open(path, 'w'), indent=1)
    print(len(samples), 'samples')
