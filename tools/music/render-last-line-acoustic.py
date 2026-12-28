#!/usr/bin/env python3
"""Acoustic version of I’ll Bring the Light for review. See docs/LAST-LINE-SONG.md.
Use an explicit scratch output directory to keep the current game recordings intact.

    python3 -I tools/music/render-last-line-acoustic.py <samples-dir> <out-dir>      (without an out-dir it writes over the song in the game)

Jessie, 28 Dec 2026, about the first version (flutes, harp, horns, drums, a big string swell): "it sounds too much like the
Avatar soundtrack, and I also don't feel like it's sad enough ... that is literally her childhood best friend ... you should
literally feel her pain for the music". So this one shares nothing with it but the two tunes. It is one cello.

Writes, in game/audio/music/lastline/ (or out-dir):
  carry.m4a      the walk home: from the lift to the wall
  light.m4a      the grave: the last line of the song, and what comes after it
  manifest.json  lengths, loudness, where each section begins, and the SHA-256 of every sample used
and, for listening, <samples-dir>/listen/Ill-Bring-the-Light.mp3 : both parts in one piece.

What it is made of
  Lead cello  recorded close and dry, without vibrato (Karoryfer x bigcat, played by Kamila Borowiak, CC0 1.0). Everything
              heard behind it in the lament, climb and cry comes from VSCO 2 CE (CC0 1.0) string sections and double bass. No flute, harp, horn, choir, drum, gong or hall. The knocks are knuckles on the cello's own body.
  Lisuna      is the lead. It plays at the pitch Jessie's takes sing at (A3 to C4), and it does what a voice does when it
              cries: starts and can't, breaks upward, shakes, sobs, slides down instead of stepping.
  Her screams are not written. They are takes 07c, 07c again and 10 from the beach, both syllables of "Inu", Mom, pitch and loudness measured with
              Praat (SCREAM below) and played on the string. Two sobs after them are takes 05d and 06.
  Aulinai     is a second cello, with her hearth tune ("One Bowl Left Open", AUL in render-night.py). It plays once. It is
              cut off in the middle of a note, on her F sharp, two bars before the tune comes home. It never plays again.
  The harvest song  is a call and an answer. Every line is called and nobody answers. The gaps are left empty.
  The ground  under the lament steps down D C B B-flat A G-sharp G F: the old lament bass, with the tune's long notes
              leaning on it so that they hurt before they give way. It never comes home.
  The end     the last line, and then she plays Aulinai's tune herself, alone, and can't play its last note. Two knocks.
Deterministic: the same samples give the same files.
"""
import glob, importlib.util, json, math, os, subprocess, sys, wave, hashlib
import numpy as np
from scipy.ndimage import map_coordinates, spline_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt, oaconvolve, hilbert

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.abspath(sys.argv[1]); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(REPO, 'game', 'audio', 'music', 'lastline')
sys.argv = [sys.argv[0], SAMPLES]
_s = importlib.util.spec_from_file_location('night', os.path.join(HERE, 'render-night.py')); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
SR, midi = N.SR, N.midi
N.RNG = np.random.default_rng(20261229)
CELLO = os.path.join(SAMPLES, 'cello', 'Samples')

# ---------------------------------------------------------------- the cello, as it was recorded
# Jessie about the render before this one: "It sounds good however the sounds sounds too electronic". Measured against real players: in a real
# bowed note every overtone wavers by 3.5 to 5 dB, each on its own; in that render by 1 to 2.5 dB, together. So: the recordings keep their own bow
# (nothing is evened out), every bow starts and stops with its own start and stop, the vibrato is players' vibrato (measured, not a sine), the finger
# goes to the next note instead of gliding there, and the string sounds through wood: knuckles on this same cello, which is what its body does to a sound.
CR = 100                                          # samples per control step
LAYERS = [('p', .16), ('mp', .40), ('mf', .64), ('f', .90)]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def inst_f(x, f0):
    """The pitch from moment to moment, in Hz: the lowest overtone that is loud enough, its phase."""
    best = None
    for h in (1, 2, 3):
        z = hilbert(sosfiltfilt(butter(2, [h * f0 * .72 if h == 1 else h * f0 - .3 * f0, h * f0 + .3 * f0], 'band', fs=SR, output='sos'), x)); e = np.median(np.abs(z))
        if best is None or e > 2.2 * best[0]: best = (e, z, h)
    f = np.diff(np.unwrap(np.angle(best[1]))) * SR / 2 / np.pi / best[2]; return sosfiltfilt(butter(2, 13, 'low', fs=SR, output='sos'), f)
def nname(r): return {0: 'C', 3: 'Eb', 6: 'Gb', 9: 'A'}[r % 12] + str(r // 12 - 2)
_note = {}
def bow(root, layer, way):
    """One recorded bow stroke, whole: a spline of it, where the bow is on the string, where it leaves, and how far from in tune it is."""
    key = (root, layer, way)
    if key not in _note:
        x = N.decode(os.path.join(CELLO, 'sus', '%s_%s_%s.wav' % (nname(root), layer, way))).mean(axis=1); w = int(.05 * SR); e = np.sqrt(np.maximum(0, uniform_filter1d(x * x, w, mode='constant'))); mid = np.median(e[int(.3 * SR):int(.7 * len(e))]); on = np.where(e > mid * .55)[0]; lift = int(on[-1]) - int(.05 * SR)
        w = int(.8 * SR); slow_e = np.sqrt(np.maximum(0, uniform_filter1d(x * x, w, mode='nearest'))); k = np.ones(len(x)); k[:lift] = np.clip(mid / np.maximum(slow_e[:lift], 1e-9), .5, 2) ** .55; k[lift:] = k[lift - 1]   # only the slow swell of the stroke is half levelled
        f = inst_f(x[int(.5 * SR):max(int(1.6 * SR), int(lift * .8))], hz(root)); fine = 12 * math.log2(np.median(f) / hz(root)); fine = fine if abs(fine) < .2 else .02
        _note[key] = (spline_filter1d(x * k * (.1 / mid)), lift, len(x), fine)
    return _note[key]
def read(sp, pos): return map_coordinates(sp, [pos], order=3, prefilter=False, mode='constant')
ROOTS = [r for r in range(36, 85, 3)]
near = lambda m: min(ROOTS, key=lambda r: abs(r - m))

def slow(n, f, seed):
    """A wandering line around 0, about f turns a second: hands are never still."""
    r = np.random.default_rng(seed); k = max(4, int(n * CR / SR * f) + 4); q = np.linspace(0, k - 1, n); return map_coordinates(r.standard_normal(k), [q], order=3, mode='nearest')

_vib = []
def vibrato(n, seed):
    """Somebody's real vibrato: the pitch of notes played by the solo violinist of VSCO 2, in semitones, one unit wide."""
    if not _vib:
        V = os.path.join(SAMPLES, 'vsco', 'Strings')
        for f, m in (('Solo Violin/Arco Vib/LLVln_ArcoVib_A3_p.wav', 57), ('Solo Violin/Arco Vib/LLVln_ArcoVib_E4_f.wav', 64), ('Solo Violin/Arco Vib/LLVln_ArcoVib_C5_f.wav', 72), ('Solo Violin/Arco Vib/LLVln_ArcoVib_G4_p.wav', 67), ('Solo Violin/Arco Vib/LLVln_ArcoVib_A4_f.wav', 69), ('Solo Violin/Arco Vib/LLVln_ArcoVib_C4_p.wav', 60)):
            f = 12 * np.log2(np.maximum(inst_f(N.decode(os.path.join(V, f)).mean(axis=1), hz(m)), 1) / hz(m))[int(.8 * SR):int(8.5 * SR):CR]; w = 201; f = f - np.convolve(np.pad(f, w // 2, mode='edge'), np.ones(w) / w, 'valid'); r = np.std(f); f = np.clip(f, -2.6 * r, 2.6 * r); _vib.append(f / np.std(f) / 1.41)
    r = np.random.default_rng(seed); c = _vib[r.integers(len(_vib))]; o = int(r.integers(0, max(1, len(c) - n - 1))) if len(c) > n else 0; return np.resize(c[o:], n)

def play(p, d, way, soft=.0, end='lift', seed=0):
    """One stroke. p pitch (MIDI) and d how hard (0 to 1), on the control clock, for as long as the bow is on the string; what rings on after it comes out as it was
    recorded. Where a nearer recorded note takes over, or the recorded stroke runs out, it goes over in 50 ms with the waves lined up."""
    n = len(p) * CR; tail = int(.75 * SR); out = np.zeros(n + tail); t = np.arange(n); P = np.interp(t, np.arange(len(p)) * CR, p); want = float(np.quantile(d, .75)); lay, nom = min(LAYERS, key=lambda l: abs(l[1] - want)); rg = np.random.default_rng(seed)
    X = min(int(.05 * SR), n // 4); i = 0; first = True; root = near(np.median(P[:max(1, min(n, int(.3 * SR)))])); prev = None
    def line_up(sp, s, ref, m, fine):                                  # where in the new wave the old one fits
        per = SR / hz(m) * 2 ** ((m - root - fine) / 12); inc = 2 ** ((m - root - fine) / 12); q = np.arange(0, len(ref), 3); best, bs = 0, -1e9
        for o in np.linspace(0, per, 40, endpoint=False):
            y = read(sp, s + o + q * inc); c = float((y * ref[::3]).sum() / math.sqrt((y * y).sum() + 1e-12))
            if c > bs: best, bs = o, c
        return s + best
    while True:
        sp, lift, ln, fine = bow(root, lay, way); s = 0.0 if first else rg.uniform(.34, .8) * SR
        if not first: s = line_up(sp, s, prev, P[min(i, n - 1)], fine)
        inc = 2 ** ((P[i:] - root - fine) / 12); pos = s + np.concatenate([[0.], np.cumsum(inc[:-1])])
        away = np.where(np.abs(P[i:] - root) > 2.1)[0]; over = np.where(pos > lift - X * 1.3)[0]; j = min(int(away[0]) if len(away) else len(inc), int(over[0]) if len(over) else len(inc)); j = max(j, min(2 * X, n - i)); last = i + j >= n - X; j = n - i if last else j
        m = j if last else j + X; pos = np.concatenate([pos[:m], pos[min(m, len(pos)) - 1] + inc[-1] * np.arange(1, X + 2 + m - min(m, len(pos)))]); seg = read(sp, pos[:j + X]); w = np.ones(j + X)
        if not first: w[:X] = np.sin(np.linspace(0, math.pi / 2, X)) ** 2
        w[j:] = np.cos(np.linspace(0, math.pi / 2, X)) ** 2; out[i:i + j + X] += seg * w; prev = seg[j:]; i += j
        if last: break
        r2 = near(P[min(i, n - 1)]); way = {'d': 'g', 'g': 'd'}[way] if r2 == root else way; root = r2; first = False
    # the bow leaves the string (or stops on it), the way it did when this was recorded
    s = line_up(sp, lift, prev, P[-1], fine); f = max(int(.03 * SR), min(tail, int((ln - s) / inc[-1]) - 2, int((.06 if end == 'cut' else .65) * SR))); y = read(sp, s + np.arange(f) * inc[-1]); y[:X] *= (np.sin(np.linspace(0, math.pi / 2, X)) ** 2)[:len(y)]; q = min(int(f * .75), int(.28 * SR)); y[f - q:] *= np.cos(np.linspace(0, math.pi / 2, q)) ** 2; out[n:n + f] += y
    D = np.interp(np.arange(len(out)), np.arange(len(d)) * CR, d); low = sosfilt(butter(1, 1500, 'low', fs=SR, output='sos'), out); y = low + (out - low) * 10 ** (np.clip(D - nom, -.3, .3) * 13 / 20); y *= 10 ** (-33 * (1 - D) / 20)
    if soft: a = int(soft * SR); y[:a] *= np.linspace(0, 1, a) ** 1.5
    return y

_st = {}
def short_takes(r, layer):
    # The library uses both C2_p_1.wav and Eb2_p1.wav. Keep the true quiet
    # recordings and match the dynamic exactly, including mp versus mf.
    prefix = os.path.join(CELLO, 'staccato', '%s_%s' % (nname(r), layer))
    takes = sorted(glob.glob(prefix + '_[0-9].wav') + glob.glob(prefix + '[0-9].wav'))
    if not takes:
        raise FileNotFoundError('No short bow takes for ' + prefix)
    return takes

def touch(m, hard, k):
    """One recorded short stroke, rotating through the available takes."""
    layer = min(LAYERS, key=lambda l: abs(l[1] - hard))[0]
    r = near(m)
    takes = short_takes(r, layer)
    key = takes[k % len(takes)]
    if key not in _st: x = N.decode(key).mean(axis=1); _st[key] = spline_filter1d(x * (.22 / np.abs(x).max()))
    sp = _st[key]; inc = 2 ** ((m - r) / 12); return read(sp, np.arange(int((len(sp) - 2) / inc)) * inc) * 10 ** (-33 * (1 - hard) / 20)

class Line:
    """Somebody playing a phrase. A note is (seconds, length, pitch, how hard, {how}):
      sl   .3 or more: the finger slides in from the note before. Less: it simply goes there
      fr   lean in from this many semitones away (a sigh falls into its note from above)
      vib  how wide the vibrato gets, in semitones; none unless asked for
      brk  she can't hold it: at this fraction of the note the bow comes off, and what follows is a weaker stroke
      cut  stop dead at the end instead of lifting off
      sob  this many short strokes a second instead of one long one, each weaker
      sag  sink by this many semitones by the end
      soft seconds the bow takes to find the string
    Notes that touch are under one bow, but the same note said again is a new bow."""
    def __init__(self, seed, shake=.0): self.seed, self.shake, self.k = seed, shake, 0
    def phrase(self, notes, release=None):
        t0 = notes[0][0]; end = notes[-1][0] + notes[-1][1]; out = np.zeros(int((end - t0 + 1.3) * SR)); runs, run = [], []
        def put(y, t): i = int((t - t0) * SR); y = y[:len(out) - i]; out[i:i + len(y)] += y
        for i, (at_, ln, nt, h, *kw) in enumerate(notes):
            kw = dict(kw[0]) if kw else {}; m = midi(nt)
            if kw.get('sob'):
                if run: runs.append(run); run = []
                f = kw['sob']; t = 0; j = 0
                while t < ln: put(touch(m + (.12 if j == 0 else 0) - .10 * t / ln, h * (1.10 - .45 * t / ln) + (.05 if j % 2 == 0 else 0), self.k + j), at_ + t + (.02 * ((self.seed * 7 + j * 5) % 3 - 1))); t += (1 + .55 * t / ln) / f; j += 1
                continue
            if run and (abs(run[-1][2] - m) < .01 or kw.get('new')): runs.append(run); run = []
            if kw.get('brk'):
                b = kw.pop('brk'); after = kw.pop('after', .6); run.append((at_, ln * b, m, h, kw)); runs.append(run); run = [(at_ + ln * b + .10, max(.25, ln * (1 - b) - .10), m - .08, max(.08, h * after), dict(soft=.05, vib=kw.get('vib', 0) * .5))]
            else: run.append((at_, ln, m, h, kw))
        if run: runs.append(run)
        for r in runs: y = self.stroke(r); put(y, r[0][0])
        return out
    def stroke(self, notes):
        self.k += 1; sd = self.seed * 1000 + self.k * 17; rg = np.random.default_rng(sd); t0 = notes[0][0]; T = notes[-1][0] + notes[-1][1] - t0; n = max(8, int(T * SR / CR)); t = np.arange(n) * CR / SR; p = np.zeros(n); d = np.zeros(n); dip = np.zeros(n)
        for i, (at_, ln, m, hard, kw) in enumerate(notes):
            a = at_ - t0; u = np.clip((t - a) / ln, 0, 1.2); off = rg.normal(0, .035); find = rg.uniform(-.16, .08) * np.exp(-np.maximum(0, t - a) / .055)      # the finger lands a little off and finds it
            q = m + off + find
            if kw.get('fr') is not None: q = q + kw['fr'] * (1 - np.clip((t - a - .07) / (kw.get('sl', .3) * .8), 0, 1) ** 1.3) ** 1.5
            if kw.get('sag'): q = q - kw['sag'] * np.clip((u - kw.get('at', .35)) / .45, 0, 1) ** 1.3
            if kw.get('vib'): q = q + (t > a) * kw['vib'] * .95 * vibrato(n, sd + i * 3) * np.clip((t - a - .18) / .5, 0, 1) * (1 - .45 * np.clip((u - .78) / .22, 0, 1))
            h = hard + (kw['grow'] - hard) * np.clip(u, 0, 1) ** 1.2 if kw.get('grow') is not None else hard * (1 + .10 * np.sin(np.pi * np.clip(u, 0, 1) ** .8) - .16 * np.clip(u - .6, 0, 1)) if ln > .9 else np.full(n, float(hard))
            if i == 0: p[:] = q; d[:] = h
            else:
                sl = kw.get('sl', .1); sl = .04 if kw.get('fr') is not None or sl < .3 else .07 + (sl - .3) * .6; k = np.clip((t - (a - sl * .8)) / sl, 0, 1) ** 1.6; k = k * k * (3 - 2 * k); p = p * (1 - k) + q * k; dip += np.exp(-((t - a + sl * .3) / (.022 + sl * .35)) ** 2)
                k = np.clip((t - a + .05) / .1, 0, 1); d = d * (1 - k) + h * k
        d = d * (1 + .035 * slow(n, 1.7, sd + 2) + .03 * slow(n, 6, sd + 5)) - .07 * np.clip(dip, 0, 1); p = p + .018 * slow(n, 2.5, sd + 1)
        if self.shake: d = d - self.shake * .30 * np.clip(1.05 - d, 0, 1) * np.clip(slow(n, 9, sd + 3), -.3, 1.6)   # the bow arm shaking: worst when she plays softest, never in time
        kw0, kw1 = notes[0][4], notes[-1][4]; return play(p, np.clip(d, .02, 1), 'dg'[self.k % 2], kw0.get('soft', 0), 'cut' if kw1.get('cut') else 'lift', sd)
    def curve(self, c, T, lift, lo, hi, end='lift', vib=.0):
        """A cry, as it was cried: [pitch, loudness] every so often, stretched to T seconds and moved by lift semitones. Two syllables, "I-nu": two bows."""
        c = np.array(c); x = np.arange(len(c)); mouth = [i for i in range(3, len(c) - 3) if c[i, 1] < 67]; parts = [(0, mouth[0]), (mouth[-1] + 1, len(c) - 1)] if mouth else [(0, len(c) - 1)]; out = np.zeros(int((T + 1.3) * SR)); top = np.max(c[:, 0])
        for a, b in parts:
            self.k += 1; sd = self.seed * 1000 + self.k * 17; n = max(20, int((b - a) / (len(c) - 1) * T * SR / CR)); u = np.linspace(a, b, n); p = np.interp(u, x, c[:, 0]); l = np.interp(u, x, c[:, 1]); d = lo + (hi - lo) * np.clip((l - 60) / 20, 0, 1)
            if len(parts) > 1 and a == 0: p = np.maximum(p, np.median(p) - 1.2)
            t = np.arange(n) * CR / SR; p = p + lift + .06 * slow(n, 6, sd) + vib * vibrato(n, sd) * np.clip((t - .25) / .8, 0, 1); d = np.clip(d * (1 + .05 * slow(n, 7, sd + 1)), .05, 1); y = play(p, d, 'dg'[self.k % 2], 0, end if b == len(c) - 1 else 'lift', sd); i = int(a / (len(c) - 1) * T * SR); y = y[:len(out) - i]; out[i:i + len(y)] += y
        return out

def section(name, layer, m, dur, g, take=0, grow=None, rel=.5):
    """A real section, several players with their own vibrato, one bow: as recorded, moved to the note, let go at the end."""
    I = N.Inst('vsco/Strings/' + name, layer); k = min(I.map, key=lambda n: (abs(n - m), n < m)); f = I.map[k]; x = N.level(f[take % len(f)], 'sus'); inc = 2 ** ((m - k) / 12); n = min(int((dur + rel) * SR), int((len(x) - 3) / inc)); y = np.stack([map_coordinates(x[:, c], [np.arange(n) * inc], order=3) for c in (0, 1)], 1) * g
    q = int(rel * SR); y[-q:] *= (np.cos(np.linspace(0, math.pi / 2, q)) ** 2)[:, None]; a = int(.12 * SR); y[:a] *= (np.linspace(.2, 1, a))[:, None]
    if grow: y *= (np.linspace(grow[0] ** .5, grow[1] ** .5, n) ** 2)[:, None]
    return y

# her cries on the beach: [pitch in MIDI, dB], evenly spaced, measured with Praat (5 ms steps thinned, octave slips taken out)
SCREAM = {
 'inu1': [[68.2,62],[69.1,72],[70.4,70],[71.3,74],[71.7,72],[71.7,61],[71.9,64],[71.3,76],[71.6,75],[71.9,76],[72.3,76],[72.4,76],[72.6,76],[72.6,76],[72.7,76],[72.7,75],[72.7,76],[72.7,75],[72.7,75],[72.7,75],[72.6,76],[72.5,74],[71.5,77],[70.0,77],[67.2,66],[63.5,62],[61.4,52]],
 'inu2': [[71.5,55],[68.9,64],[70.1,72],[71.8,74],[72.9,74],[73.6,73],[74.0,74],[74.8,60],[74.3,65],[73.6,80],[74.0,78],[74.3,79],[74.5,79],[74.8,79],[75.2,80],[75.3,79],[75.6,80],[75.9,80],[75.9,79],[75.9,78],[75.9,79],[75.9,78],[75.5,77],[74.8,78],[73.4,78],[71.3,74],[68.7,72],[67.0,66],[65.2,58]],
 'inu3': [[68.3,77],[68.8,77],[69.7,77],[70.6,77],[71.1,76],[71.4,75],[72.1,60],[72.7,59],[72.7,60],[72.7,61],[72.3,76],[71.8,77],[71.6,77],[71.5,77],[71.3,77],[71.6,80],[71.2,80],[71.2,80],[71.0,79],[71.0,79],[70.9,79],[70.9,80],[70.7,79],[70.6,79],[70.6,79],[70.6,78],[70.3,77]],
 'sob1': [[72.5,54],[72.3,62],[71.9,69],[72.2,71],[71.5,73],[71.5,74],[71.7,75],[71.8,74],[72.0,76],[71.9,77],[71.1,75],[70.2,70],[69.4,65],[68.8,59]],
 'sob2': [[60.5,74],[59.5,79],[58.5,80],[57.4,80],[57.0,79],[56.3,79],[56.1,80],[56.3,81],[57.1,80],[56.7,79],[56.3,79],[55.8,78],[55.0,77],[54.7,76],[54.9,76],[54.3,75],[53.5,73],[52.7,70],[53.1,70],[52.6,67],[52.5,65],[52.4,61]]}

# ---------------------------------------------------------------- the clock: three to the bar, never strict
SECT = [('lift', 3, 68), ('line1', 5, 62), ('line2', 6, 60), ('two', 6, 63), ('gone', 3, 52), ('lament', 10, 53), ('climb', 6, 57), ('cry', 5, 60), ('spent', 5, 48), ('last', 9, 51), ('after', 7, 50)]
START, BPM, b0 = {}, [], 1
for nm, k, t in SECT: START[nm] = b0; b0 += k; BPM += [t] * k
for s, b, v in (('line1', 4, 54), ('line1', 5, 72), ('line2', 3, 57), ('line2', 4, 51), ('line2', 6, 78), ('two', 5, 60), ('two', 6, 57), ('lament', 4, 48), ('lament', 7, 50), ('lament', 8, 47), ('lament', 9, 45), ('climb', 3, 60), ('climb', 4, 62), ('climb', 5, 60), ('climb', 6, 52), ('last', 4, 47), ('last', 7, 46), ('last', 8, 44)): BPM[START[s] + b - 2] = v
EDGE = np.concatenate([[0.0], np.cumsum([180.0 / b for b in BPM])])
def at(sec, bar, beat=1.0): i = START[sec] + bar - 2; return EDGE[i] + (beat - 1) * 60 / BPM[i]
def upto(sec, bar, beat, beats):
    i = START[sec] + bar - 2; x = i * 3 + beat - 1 + beats; j = int(x // 3); return EDGE[j] + (x - 3 * j) * 60 / BPM[min(j, len(BPM) - 1)] - at(sec, bar, beat)
SPLIT = EDGE[START['last'] - 1]; END = EDGE[-1]

def wood(k, seconds=.42):
    """What the body of the cello and the room it was recorded in do to a sound: a knuckle on its wood, made even in colour, so that only its hundreds of
    small resonances are left. A vibrato moves every overtone up and down across them, each on its own. That is what makes a string sound like a string."""
    x = N.decode(os.path.join(CELLO, 'noises', 'stuk%02d.wav' % k)).mean(axis=1); i = max(0, int(np.abs(x).argmax()) - 12); x = x[i:i + int(seconds * SR)]; x = x * np.exp(-np.arange(len(x)) / (.16 * SR)); M = 65536; H = np.fft.rfft(x, M); f = np.fft.rfftfreq(M, 1 / SR); a = np.abs(H) ** 2; c = np.concatenate([[0], np.cumsum(a)])
    lo = np.searchsorted(f, f / 1.24); hi = np.maximum(np.searchsorted(f, f * 1.24), lo + 24); hi = np.minimum(hi, len(a)); lo = np.minimum(lo, hi - 24); even = np.sqrt((c[hi] - c[lo]) / (hi - lo)); G = H / np.maximum(even, even.max() * 10 ** (-46 / 20)); G *= 1 / (1 + (60 / np.maximum(f, 1)) ** 4); y = np.fft.irfft(G, M); y = np.roll(y, 40)[:int(seconds * SR)]; return y / np.sqrt((np.abs(G[(f > 150) & (f < 5000)]) ** 2).mean())
def hut(seed=5):
    """A small stone room: the first reflections off six walls (6.4 by 4.7 by 2.8 m), then the rest, dying sooner the higher it is."""
    rg = np.random.default_rng(seed); n = int(1.7 * SR); ir = np.zeros((n, 2)); L = np.array([6.4, 4.7, 2.8]); src = np.array([2.3, 1.9, .75]); t = np.arange(n) / SR
    for c, ear in enumerate((np.array([3.95, 2.75, 1.2]), np.array([3.72, 2.98, 1.2]))):
        for x in range(-3, 4):
            for y in range(-3, 4):
                for z in range(-3, 4):
                    o = abs(x) + abs(y) + abs(z)
                    if not 0 < o < 6: continue
                    q = np.array([x, y, z]); im = np.where(q % 2 == 0, q * L + src, q * L + L - src); d = np.linalg.norm(im - ear) * (1 + rg.normal(0, .004)); i = int((d - 1.7) / 343 * SR); g = 1.7 / d * .74 ** o * (.55 if z < 0 else 1)
                    if 0 < i < n - 60: m = min(56, 2 + 5 * o); w = np.exp(-np.arange(m) / (.25 + .55 * o)); ir[i:i + m, c] += g * w / w.sum()
    late = np.zeros((n, 2)); x = rg.standard_normal((n, 2))
    for lo, hi, rt in ((40, 180, 1.25), (180, 350, 1.3), (350, 700, 1.2), (700, 1400, 1.05), (1400, 2800, .85), (2800, 5600, .6), (5600, 11000, .36)): late += sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0) * np.exp(-6.9 * t / rt)[:, None]
    late *= np.clip((t - .012) / .05, 0, 1)[:, None] ** 2; late *= np.sqrt((ir ** 2).sum() / (late ** 2).sum()) * .85; return ir + late

class Desk:
    """Where everybody sits. Three cellos, each with its own wood, and behind them the sections."""
    WOOD = {'her': (8, 7), 'friend': (12, 11), 'ground': (3, 4)}
    def __init__(self): self.n = int((END + 6) * SR); self.bus = {k: np.zeros((self.n, 2)) for k in ('her', 'friend', 'ground', 'far', 'knock')}
    def put(self, y, t, g=1.0, pan=0.0, who='her'):
        if y.ndim == 1: y = np.repeat(y[:, None], 2, 1)
        i = int(round(t * SR)); y = y[-i:] if i < 0 else y; i = max(0, i); y = y[:self.n - i]; self.bus[who][i:i + len(y)] += y * g * np.array([math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)]) * math.sqrt(2)
    def mix(self):
        room = hut()
        out = np.zeros((self.n, 2))
        def convolve(x, left, right):
            return np.stack([oaconvolve(x[:, c], ir)[:self.n] for c, ir in enumerate((left, right))], axis=1)
        for k, x in self.bus.items():
            if k in self.WOOD:
                a, b = (wood(q) for q in self.WOOD[k])
                x = .70 * x + .50 * convolve(x, a, b)
            if k == 'knock':
                x = x * .43  # leave headroom for the cries, even on the first and last knocks
            if k == 'friend':
                # Aulinai sits just to the right. Keep her tone round, her release close.
                x = .62 * x + .38 * N.filt(x, 'low', 3200)
            send = {'far': .55, 'friend': .18, 'knock': .28}.get(k, .30)
            out += x + convolve(x, room[:, 0], room[:, 1]) * send
        return N.filt(out, 'high', 32)

def tune(desk, who, sec, strokes, g=1.0, pan=0.0, body='her'):
    """strokes: one list per bow. (bar, beat, note, beats, hard, {how})"""
    for st in strokes:
        ns = [(at(sec, b, bt), upto(sec, b, bt, n), nt, h, *(k or [])) for b, bt, nt, n, h, *k in st]; desk.put(who.phrase(ns), ns[0][0], g, pan, body)
def knuckles(desk, t, g=.5, pan=-.06):
    """Two knocks: "I'm here". On the wood of the cello."""
    for n, dt, k in ((8, 0, 1), (7, .37, .74)):
        x = N.decode(os.path.join(CELLO, 'noises', 'stuk%02d.wav' % n)).mean(axis=1); desk.put(x / np.abs(x).max(), t + dt, g * k, pan, 'knock')

def pluck(desk, t, n, g=.2, pan=.1, take=1):
    r = near(midi(n)); nm = {0: 'C', 3: 'Eb', 6: 'Gb', 9: 'A'}[r % 12] + str(r // 12 - 2); x = N.decode(os.path.join(CELLO, 'pizzcato', '%s_%d.wav' % (nm, take))).mean(axis=1); sp = spline_filter1d(x / np.abs(x).max()); inc = 2 ** ((midi(n) - r) / 12); desk.put(read(sp, np.arange(int((len(sp) - 2) / inc)) * inc), t, g, pan, 'ground')

def music():
    k = Desk(); her = Line(1, shake=.42); friend = Line(2, shake=0); A, B, Cc = Line(3), Line(4), Line(5)   # the last three are the ground under her
    def held(who, sec, rows, hard, g, pan, vib=.05, cut=0):
        """A slow string under her: a bow for every note, each let ring into the next."""
        for i, (b, nt, l) in enumerate(rows): T = upto(sec, b, 1, l) + (.10 if i < len(rows) - 1 else 0); k.put(who.phrase([(0, T, nt, hard[i] if isinstance(hard, list) else hard, dict(vib=vib, soft=.16, cut=cut and i == len(rows) - 1))]), at(sec, b) - (.05 if i else 0), g, pan, 'ground')
    def players(name, sec, rows, hard, g, pan, cut=0):
        """The same, by a section: real players, a bow to the bar."""
        # Keep the lead about 6 dB above the other players through the rising line.
        g *= 10 ** ((-4.8 if sec == 'lament' else -3.1) / 20)
        for i, (b, nt, l) in enumerate(rows): h = hard[i]; lay = {'Cello Section/susvib': (r'_v1_', r'_v3_'), 'Viola Section/susvib': (r'_v1_', r'_v2_'), 'Solo Contrabass/SusVib': (r'_v1_', r'_v3_')}[name][h > .55]; last = i == len(rows) - 1; k.put(section(name, lay, midi(nt), upto(sec, b, 1, l) + (0 if last and cut else .12), g * 10 ** (-33 * (1 - h) / 20), i, None, .06 if last and cut else .45), at(sec, b) - .12, 1.0, pan, 'far')
    VC, VA, CB = 'Cello Section/susvib', 'Viola Section/susvib', 'Solo Contrabass/SusVib'
    # ---- she lifts her. Two knocks, nobody. She starts, and can't. She starts again
    knuckles(k, .5, .17)
    y = her.phrase([(0, 1.25, 'A3', .30, dict(brk=.62, after=.45, soft=.10))]); k.put(y, 2.3, .95, -.05)
    y = her.phrase([(0, .62, 'A3', .33, dict(soft=.10)), (.62, 1.5, 'A3', .34, dict(fr=1.0, sl=.35, brk=.62, after=.5))]); k.put(y, 4.65, .95, -.05)
    # ---- "Cut, cut. The sun's still up." No vibrato, hardly any bow. Then the place where Aulinai comes in, and it is empty
    tune(k, her, 'line1', [[(1, 1, 'A3', 1, .30), (1, 2, 'A3', 1.8, .34)], [(2, 1, 'A3', 1, .33), (2, 2, 'C4', 2, .42, dict(sl=.2, vib=.10))], [(3, 1, 'B3', 1, .38, dict(fr=1, sl=.32)), (3, 2, 'A3', 1, .35), (3, 3, 'G3', 1, .32, dict(sl=.18)), (4, 1, 'A3', 2.5, .30, dict(sl=.26, brk=.72, after=.5))]])
    # ---- "Tie, tie. I'm right beside you." One low string under it. Two knocks: she waits. Nobody
    tune(k, her, 'line2', [[(1, 1, 'A3', 1, .36), (1, 2, 'B3', 1.9, .42, dict(sl=.2, vib=.12))], [(2, 1, 'B3', 1, .40), (2, 2, 'C4', 2, .50, dict(sl=.18, vib=.16))], [(3, 1, 'C4', 1, .47), (3, 2, 'B3', 1, .43, dict(sl=.2)), (3, 3, 'A3', 1, .40, dict(sl=.2))], [(4, 1, 'G3', 1, .37, dict(sl=.2)), (4, 2, 'F3', .6, .34, dict(sl=.2)), (4, 2.6, 'D3', 2.3, .31, dict(sl=.34))]])
    held(A, 'line2', [(1, 'D2', 6), (3, 'F2', 3), (4, 'Bb2', 1.5)], [.24, .26, .22], .55, -.2); held(B, 'line2', [(1, 'D3', 3), (2, 'E3', 3), (3, 'D3', 3), (4, 'D3', 1.2)], .22, .42, .25)
    knuckles(k, at('line2', 5, 2.2), .14)
    # ---- the two of them, as it was. Her tune above, Lisuna's under it; the only warm minute there is
    F = [(1, 1, 'D4', 2, .44, dict(vib=.13, soft=.14)), (1, 3, 'A4', 1, .50, dict(sl=.14, vib=.12))], [(2, 1, 'G4', 2, .50, dict(vib=.2)), (2, 3, 'F#4', 1, .47, dict(vib=.12))], [(3, 1, 'D4', 2.8, .43, dict(vib=.18))], [(4, 1, 'F#4', 2, .48, dict(vib=.2)), (4, 3, 'E4', 1, .45, dict(vib=.12))], [(5, 1, 'A4', 2, .54, dict(vib=.22)), (5, 3, 'B4', 1, .56, dict(sl=.12, vib=.14))], [(6, 1, 'G4', 2, .53, dict(vib=.2)), (6, 3, 'F#4', .52, .54, dict(vib=.14, cut=1))]
    tune(k, friend, 'two', F, .95, .30, 'friend')
    her.shake = .10
    tune(k, her, 'two', [[(1, 1, 'F#3', 2, .42, dict(vib=.14, soft=.16)), (1, 3, 'A3', 1, .43)], [(2, 1, 'B3', 2, .46, dict(vib=.18)), (2, 3, 'A3', 1, .43)], [(3, 1, 'F#3', 2, .42, dict(vib=.16)), (3, 3, 'E3', 1, .40)], [(4, 1, 'D3', 2, .42, dict(vib=.16)), (4, 3, 'E3', 1, .43)], [(5, 1, 'G3', 2, .47, dict(vib=.18)), (5, 3, 'B3', 1, .49)], [(6, 1, 'B3', 1, .48, dict(vib=.12)), (6, 2, 'A3', 1, .46), (6, 3, 'G3', 1, .43)]], .92, -.16)
    held(A, 'two', [(1, 'D2', 3), (2, 'G2', 3), (3, 'B2', 3), (4, 'F#2', 3), (5, 'G2', 3), (6, 'E2', 2.5)], [.24, .27, .26, .27, .31, .30], .55, -.3, .08, 1); held(B, 'two', [(1, 'A2', 3), (2, 'D3', 3), (3, 'D3', 3), (4, 'A2', 3), (5, 'D3', 3), (6, 'G2', 2.5)], [.22, .25, .25, .25, .29, .28], .40, .15, .08, 1)
    for b, (r, q) in enumerate((('D2', 'A3'), ('G2', 'B3'), ('B2', 'F#3'), ('F#2', 'A3'), ('G2', 'B3'), ('E2', 'B3'))): pluck(k, at('two', b + 1), r, .10, .22, 1 + b % 4); pluck(k, at('two', b + 1, 2), q, .055, .34, 1 + (b + 1) % 4)
    # ---- she has stopped in the middle of a note. Lisuna goes on for a bar before she hears it: her E, her F sharp, and it sinks
    her.shake = .5
    tune(k, her, 'gone', [[(1, 1, 'A3', 1, .40), (1, 2, 'G3', .9, .35, dict(sl=.2))], [(1, 3, 'F#3', 3.9, .31, dict(sl=.22, sag=1.0, at=.30, soft=.2))]], .92, -.06)
    # ---- the lament. The harvest song an octave up, where it hurts to sing, and the ground stepping down under it
    her.shake = .16
    tune(k, her, 'lament', [
        [(1, 1, 'A4', 1, .50, dict(fr=1.0, sl=.34, soft=.12)), (1, 2, 'A4', 1.9, .56, dict(vib=.24))], [(2, 1, 'A4', 1, .54), (2, 2, 'C5', 1.95, .66, dict(sl=.24, vib=.30, brk=.86, after=.55))],
        [(3, 1, 'B4', 1, .60, dict(fr=1, sl=.36)), (3, 2, 'A4', 1, .56, dict(sl=.2)), (3, 3, 'G4', 1, .52, dict(sl=.2)), (4, 1, 'A4', 1.55, .54, dict(sl=.22, vib=.26)), (4, 2.55, 'G4', 1.1, .44, dict(sl=.34, vib=.1))],
        [(5, 1, 'A4', 1, .56, dict(fr=1.0, sl=.28)), (5, 2, 'B4', 1.9, .66, dict(sl=.2, vib=.28))], [(6, 1, 'B4', 1, .64), (6, 2, 'C5', 2, .74, dict(sl=.2, vib=.32)), (7, 1, 'C5', 1, .72, dict(vib=.26)), (7, 2, 'B4', 1, .64, dict(sl=.3)), (7, 3, 'A4', 1, .58, dict(sl=.24))],
        [(8, 1, 'G4', 1, .54, dict(fr=1, sl=.3)), (8, 2, 'F4', .8, .50, dict(sl=.26)), (8, 2.8, 'D4', 1.2, .48, dict(sl=.36, vib=.12)), (9, 1, 'D4', 2.3, .44, dict(sob=3.4))]], 1.0, -.05)
    G = [(1, 'D3', 3), (2, 'C3', 3), (3, 'B2', 3), (4, 'Bb2', 3), (5, 'A2', 3), (6, 'G#2', 3), (7, 'G2', 3), (8, 'F2', 3), (9, 'G2', 3), (10, 'A2', 2.6)]; U = [.30, .32, .33, .34, .38, .43, .44, .40, .36, .33]
    players(VC, 'lament', G, U, .80, -.30); players(VC, 'lament', [(1, 'A3', 3), (2, 'A3', 3), (3, 'G3', 3), (4, 'F3', 3), (5, 'G3', 3), (6, 'E3', 3), (7, 'D3', 3), (8, 'D3', 3), (9, 'Bb3', 3), (10, 'G3', 2.6)], [u - .04 for u in U], .60, .18); players(VA, 'lament', [(1, 'F4', 3), (2, 'E4', 3), (3, 'D4', 3), (4, 'D4', 3), (5, 'C4', 3), (6, 'B3', 3), (7, 'F4', 3), (8, 'A3', 3), (9, 'Eb4', 3), (10, 'D4', 2.6)], [u - .05 for u in U], .52, .40)
    players(CB, 'lament', [(5, 'A1', 3), (6, 'G#1', 3), (7, 'G1', 3), (8, 'F1', 3), (9, 'G1', 3)], [.40, .44, .46, .42, .36], .62, .06)
    # ---- "Carry, carry. The dark's coming." The line that rises and stops, over a ground that climbs with it. It does not arrive
    her.shake = .06
    tune(k, her, 'climb', [
        [(1, 1, 'B4', 1, .62, dict(fr=-1.5, sl=.25)), (1, 2, 'B4', 1.9, .68, dict(vib=.26))], [(2, 1, 'B4', 1, .70), (2, 2, 'C5', 1.95, .76, dict(sl=.2, vib=.32))], [(3, 1, 'C5', 1, .74, dict(fr=1.0, sl=.2)), (3, 2, 'D5', 1.95, .82, dict(sl=.18, vib=.34))],
        [(4, 1, 'C5', 1, .80), (4, 2, 'D5', 1, .84, dict(sl=.16, vib=.2)), (4, 3, 'C5', 1, .82, dict(sl=.16))], [(5, 1, 'C5', 1, .84, dict(fr=1.5, sl=.2)), (5, 2, 'Eb5', 2, .90, dict(sl=.2, vib=.36))], [(6, 1, 'D5', 1, .90, dict(fr=1, sl=.2)), (6, 2, 'E5', 1.75, .93, dict(sl=.26, vib=.40, cut=1))]], 1.0, -.05)
    U = [.44, .50, .56, .62, .68, .76]
    players(VC, 'climb', [(1, 'G2', 3), (2, 'G#2', 3), (3, 'A2', 3), (4, 'Bb2', 3), (5, 'C3', 3), (6, 'C#3', 2.75)], U, .85, -.30, 1); players(VC, 'climb', [(1, 'D3', 3), (2, 'E3', 3), (3, 'E3', 3), (4, 'F3', 3), (5, 'G3', 3), (6, 'G3', 2.75)], [u - .04 for u in U], .66, .18, 1); players(VA, 'climb', [(1, 'G3', 3), (2, 'D4', 3), (3, 'C4', 3), (4, 'D4', 3), (5, 'Eb4', 3), (6, 'Bb3', 2.75)], [u - .04 for u in U], .62, .40, 1)
    players(CB, 'climb', [(1, 'G1', 3), (2, 'G#1', 3), (3, 'A1', 3), (4, 'Bb1', 3), (5, 'C2', 3), (6, 'C#2', 2.75)], [u + .02 for u in U], .62, .06, 1)
    # ---- she screams for her mother. Twice alone; the third time, higher than she can hold, everything under her grinds, and all of it stops when her breath does
    c = at('cry', 1) + .55; her.shake = 0
    k.put(her.curve(SCREAM['inu1'], 1.75, 1.3, .55, .92), c, 1.5, -.05); k.put(her.curve(SCREAM['inu2'], 1.65, 1.1, .6, .97, vib=.10), c + 2.55, 1.6, -.05)
    t3 = c + 4.95; T3 = 3.3; k.put(her.curve(SCREAM['inu3'], T3, 8.4, .62, 1.0, 'cut', .40), t3, 1.65, -.05)
    for nm, lay, n, pan, g in ((VC, r'_v3_', 'D2', -.3, .75), (VC, r'_v3_', 'A2', -.44, .58), (VC, r'_v3_', 'Eb3', .2, .58), (VA, r'_v2_', 'Bb3', .4, .52), (VA, r'_v2_', 'C#4', .5, .40), (CB, r'_v3_', 'D1', .05, .62)):
        k.put(section(nm, lay, midi(n), T3 - .9, g * .50, 0, (.16, 1.0), .06), t3 + .9, 1.0, pan, 'far')
    #      nothing. Then what is left in her comes out by itself
    k.put(her.curve(SCREAM['sob1'], .85, -7, .30, .52), t3 + T3 + 1.7, .9, -.05); k.put(her.curve(SCREAM['sob2'], 1.05, 0, .28, .50), t3 + T3 + 3.0, .9, -.05)
    # ---- spent. Falling by the smallest step there is, each one shorter of breath
    her.shake = .55
    tune(k, her, 'spent', [[(1, 1.6, 'Bb3', .9, .36, dict(soft=.12)), (1, 2.5, 'A3', 1.9, .32, dict(sl=.42, brk=.7, after=.5))], [(2, 2.2, 'G3', .8, .31), (3, 1, 'F3', 1.8, .28, dict(sl=.42, sob=3.0))], [(4, 1, 'Eb3', 1.2, .26, dict(soft=.2)), (4, 2.2, 'D3', 3.2, .22, dict(sl=.55))]], .95, -.05)
    held(A, 'spent', [(1, 'D2', 6), (3, 'D2', 6.5)], .16, .45, -.24, .03); held(B, 'spent', [(1, 'A2', 6), (3, 'Bb2', 3), (4, 'A2', 4)], .14, .3, .24, .03)
    # ================ the grave ================
    # ---- "The field's empty. Go home. I'll bring the light." One string, almost no bow. Others only at the lamp: her F sharp comes, and will not stay
    her.shake = .46
    tune(k, her, 'last', [[(1, 1, 'A3', 1, .26, dict(soft=.2)), (1, 2, 'A3', 1.8, .29)], [(2, 1, 'G3', 1, .28), (2, 2, 'A3', 1.8, .31, dict(sl=.2, vib=.06))], [(3, 1, 'B3', 1, .35, dict(sl=.2)), (3, 2, 'B3', 1, .36), (3, 3, 'A3', 1, .33, dict(sl=.22)), (4, 1, 'G3', 2.3, .30, dict(sl=.26, brk=.78, after=.5))],
        [(5, 3, 'G3', 1, .32, dict(soft=.18)), (6, 1, 'A3', 1.9, .40, dict(sl=.22, vib=.14)), (6, 2.9, 'F#3', 1.1, .38, dict(sl=.26, vib=.10))], [(7, 1, 'G3', 1, .37), (7, 2, 'F#3', 1, .34, dict(sl=.2)), (7, 3, 'E3', 1, .31, dict(sl=.24)), (8, 1, 'D3', 3.6, .27, dict(sl=.42))]], 1.0, -.05)
    held(A, 'last', [(1, 'D2', 6), (3, 'G2', 6), (5, 'A2', 3), (6, 'D2', 3), (7, 'G2', 2), (8, 'D2', 5)], [.17, .18, .19, .26, .25, .23], .62, -.26, .02); held(B, 'last', [(6, 'A2', 3), (7, 'B2', 3), (8, 'A2', 4)], .23, .5, .24, .04)
    k.put(Cc.phrase([(0, upto('last', 6, 1, 3), 'D3', .20, dict(soft=.8)), (upto('last', 6, 1, 3), upto('last', 7, 1, 3), 'D3', .22), (upto('last', 6, 1, 6), upto('last', 8, 1, 4.4), 'F#3', .27, dict(sl=.5, sag=1.0, at=.36))]), at('last', 6), .62, .42, 'ground')
    # ---- nobody. So she plays Aulinai's tune for her, by herself. She can't play the last note of it
    her.shake = .6
    tune(k, her, 'after', [[(1, 1.5, 'D4', 1.5, .28, dict(soft=.22)), (1, 3, 'A4', 1, .33, dict(sl=.24))], [(2, 1, 'G4', 2, .33, dict(vib=.08)), (2, 3, 'F#4', 1.4, .30, dict(sl=.26))], [(3, 2, 'G4', .8, .29, dict(soft=.16)), (3, 2.8, 'F#4', .9, .27, dict(sl=.24)), (3, 3.7, 'E4', 2.3, .25, dict(sl=.34, brk=.62, after=.45))]], .92, .02)
    knuckles(k, at('after', 5, 1.5), .11)
    return k

RIDE = [('lift', 1, 8.5), ('line1', 1, 8.0), ('line2', 1, 6.5), ('line2', 5, 6.5), ('two', 1, 3.0), ('two', 6, 3.5), ('gone', 1, 7.0), ('gone', 3, 5.0), ('lament', 1, 2.0), ('lament', 7, 1.0), ('lament', 10, 2.0), ('climb', 1, -1.5), ('climb', 6, -3.5), ('cry', 1, 0), ('cry', 4, 1), ('cry', 5, 6.0), ('spent', 1, 8.0), ('last', 1, 10.0), ('last', 6, 8.0), ('after', 1, 11.5), ('after', 7, 10.5)]
def ride(n): return 10 ** (np.interp(np.arange(n) / SR, [at(s, b) for s, b, _ in RIDE], [g for _, _, g in RIDE]) / 20)[:, None]

def limiter(y, ceil=10 ** (-1.5 / 20), B=32):
    """Looks ahead: the gain comes down before the peak, over about a tenth of a second. In steps of B samples."""
    e = np.abs(y).max(axis=1); k = -(-len(e) // B); e = np.pad(e, (0, k * B - len(e))).reshape(k, B).max(axis=1); want = np.minimum(1, ceil / np.maximum(e, 1e-9)); g = np.empty_like(want); cur = 1.0; rel = math.exp(-B / (.12 * SR))
    for i in range(k - 1, -1, -1): cur = want[i] if want[i] < cur else cur * rel + (1 - rel) * want[i]; g[i] = cur
    g = np.minimum(g, np.minimum(np.roll(g, 1), np.roll(g, -1))); return np.interp(np.arange(len(y)), np.arange(k) * B + B / 2, g)

def save(y, path, title, rate='160k'):
    os.makedirs(os.path.dirname(path), exist_ok=True); w0 = path + '.tmp.wav'
    with wave.open(w0, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    enc = ['-c:a', 'libmp3lame', '-b:a', '256k'] if path.endswith('.mp3') else ['-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart']
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', w0] + enc + ['-metadata', 'title=' + title, '-metadata', 'album=Esmaru · The Last Line', path], check=True); os.remove(w0)
    return {'file': os.path.relpath(path, os.path.join(REPO, 'game')) if path.startswith(REPO) else os.path.basename(path), 'seconds': round(len(y) / SR, 3), 'lufs': round(N.lufs(y), 2),
            'peak': round(20 * math.log10(np.abs(y).max() + 1e-9), 2), 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()}

def fade(y, a, b):
    y = y.copy(); n = int(a * SR); m = int(b * SR)
    if n: y[:n] *= np.linspace(0, 1, n)[:, None] ** 2
    if m: y[-m:] *= np.linspace(1, 0, m)[:, None] ** 2
    return y

if __name__ == '__main__':
    n = int((END + 1.0) * SR); m = music().mix()[:n]; m *= ride(n)
    gain = 10 ** ((-19.0 - N.lufs(m)) / 20); m *= gain; g = limiter(m); print('limiter: most %.1f dB, over 1 dB for %.1f s' % (-20 * math.log10(g.min()), (g < .89).sum() / SR)); m *= g[:, None]
    cut = int(SPLIT * SR); files = {}
    files['carry'] = save(fade(m[:cut], 0, 1.0), os.path.join(OUT, 'carry.m4a'), 'I’ll Bring the Light (the way home)')
    files['light'] = save(fade(m[cut:], .05, 1.5), os.path.join(OUT, 'light.m4a'), 'I’ll Bring the Light (the last line)')
    marks = {s: round(float(EDGE[START[s] - 1]), 2) for s in START}
    marks.update({'lament5': round(float(at('lament', 5)), 2), 'lament9': round(float(at('lament', 9)), 2)})
    json.dump({'title': 'I’ll Bring the Light', 'about': 'The song of The Last Line, acoustic arrangement rendered by tools/music/render-last-line-acoustic.py for review.',
               'sources': {'cello': 'https://github.com/sfzinstruments/karoryfer-bigcat.cello (Karoryfer x bigcat, played by Kamila Borowiak, CC0 1.0)', 'vsco': 'https://github.com/sgossner/VSCO-2-CE (violin vibrato, cello and viola sections, double bass, CC0 1.0)', 'cries': 'pitch and loudness of game/audio/voice/lisuna/lisuna_last_07c, 10, 05d and 06, played on the cello'},
               'sections': marks, 'split': round(SPLIT, 3), 'cues': files, 'samples': {k: N.USED[k] for k in sorted(N.USED)}}, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    # to listen to: both parts in one piece, a little louder than the game plays it
    k = 10 ** ((-16.5 - N.lufs(m)) / 20); y = m * k; y *= limiter(y, 10 ** (-1.8 / 20))[:, None]
    print(save(fade(y, 0, 1.5), os.path.join(SAMPLES, 'listen', 'Ill-Bring-the-Light.mp3'), 'I’ll Bring the Light')); np.save(os.path.join(SAMPLES, 'listen', 'm.npy'), m.astype(np.float32))
    for k, f in files.items(): print(k, f['seconds'], f['lufs'], f['peak'], f['bytes'])
    print(marks, len(N.USED), 'samples')
