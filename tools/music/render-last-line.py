#!/usr/bin/env python3
"""Render "I'll Bring the Light", the song of The Last Line (docs/LAST-LINE-SONG.md). Second version.

    python3 -I tools/music/render-last-line.py <samples-dir> [out-dir]

Jessie, 28 Dec 2026, about the first version (flutes, harp, horns, drums, a big string swell): "it sounds too much like the
Avatar soundtrack, and I also don't feel like it's sad enough ... that is literally her childhood best friend ... you should
literally feel her pain for the music". So this one shares nothing with it but the two tunes. It is one cello.

Writes, in game/audio/music/lastline/ (or out-dir):
  carry.m4a      the walk home: from the lift to the wall
  light.m4a      the grave: the last line of the song, and what comes after it
  manifest.json  lengths, loudness, where each section begins, and the SHA-256 of every sample used
and, for listening, <samples-dir>/listen/Ill-Bring-the-Light.mp3 : both parts in one piece.

What it is made of
  One cello   recorded close and dry, without vibrato (Karoryfer x bigcat, played by Kamila Borowiak, CC0 1.0). Everything
              here is that cello, its strings and its wood, with a double bass (VSCO 2 CE, CC0 1.0) under the two worst
              minutes. No flute, harp, horn, choir, drum, gong or hall. The knocks are knuckles on the cello's own body.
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
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.abspath(sys.argv[1]); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(REPO, 'game', 'audio', 'music', 'lastline')
sys.argv = [sys.argv[0], SAMPLES]
_s = importlib.util.spec_from_file_location('night', os.path.join(HERE, 'render-night.py')); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
SR, midi = N.SR, N.midi
N.RNG = np.random.default_rng(20261229)
CELLO = os.path.join(SAMPLES, 'cello', 'Samples')

# ---------------------------------------------------------------- the cello
CR = 100                                          # samples per control step
LAYERS = [('p', .16), ('mp', .40), ('mf', .64), ('f', .90)]
_note = {}
def bow(root, layer, way):
    """One recorded bow stroke: mono, from its first sound, evened out so that only the performance below shapes it."""
    key = (root, layer, way)
    if key not in _note:
        nm = {0: 'C', 3: 'Eb', 6: 'Gb', 9: 'A'}[root % 12] + str(root // 12 - 2)
        x = N.decode(os.path.join(CELLO, 'sus', '%s_%s_%s.wav' % (nm, layer, way))).mean(axis=1)
        w = int(.12 * SR); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same')); mid = np.median(e[int(.3 * SR):int(.75 * len(e))]); body = np.where(e > mid * .45)[0]; end = body[-1] if len(body) else len(x)
        # the start keeps its own bite; the body is held level; the player's own lift at the end is left out
        lev = np.maximum(e, mid * .5); y = x / lev; on = int(.10 * SR); y[:on] = x[:on] / max(mid, 1e-6) * np.linspace(1, 1, on)
        low = sosfilt(butter(2, 1100, 'low', fs=SR, output='sos'), y); fine = {('C', 0): .07, ('Gb', 1): -.06}.get((nm[:-1], root // 12 - 3), .02)
        _note[key] = (np.stack([low, y - low], 1) * .1, min(end, len(x) - 1) - int(.12 * SR), fine)
    return _note[key]
ROOTS = [r for r in range(36, 85, 3)]
near = lambda m: min(ROOTS, key=lambda r: abs(r - m))

def slow(n, hz, seed):
    """A wandering line around 0, about hz turns a second: hands are never still."""
    r = np.random.default_rng(seed); k = max(4, int(n * CR / SR * hz) + 4); return np.interp(np.linspace(0, k - 1, n), np.arange(k), r.standard_normal(k))

def play(p, d, gate, way='d', attack=.05, start_in=0.0, dark=0.0):
    """One stroke. p pitch (MIDI), d how hard (0 to 1), gate an extra gain, all on the control clock. Follows any pitch curve: whenever
    another recorded note is nearer, or the recorded stroke runs out, it moves over to it in the middle of the sound with the waves lined up."""
    n = len(p) * CR; out = np.zeros((n + SR // 10, 2)); t = np.arange(n); P = np.interp(t, np.arange(len(p)) * CR, p); want = float(np.quantile(d, .8)); lay, nom = min(LAYERS, key=lambda l: abs(l[1] - want))
    i = 0; first = True; root = near(P[0]); prev = None; X = int(.055 * SR)
    while i < n:
        y, end, fine = bow(root, lay, way); s0 = start_in * SR if first else .42 * SR
        inc = 2 ** ((P[i:] - root - fine) / 12); pos = np.concatenate([[0.], np.cumsum(inc[:-1])]); room = end - s0
        far = np.where(np.abs(P[i:] - root) > 2.1)[0]; j1 = int(far[0]) if len(far) else len(inc); over = np.where(pos > room - X)[0]; j2 = int(over[0]) if len(over) else len(inc); j = max(X * 2, min(j1, j2)); j = min(j, n - i); last = i + j >= n
        if not first:                              # line the new wave up with the one that is sounding
            ref = prev; per = SR / (440 * 2 ** ((P[i] - 69) / 12)) * 2 ** ((P[i] - root) / 12); best, bs = 0, -1e9
            for o in np.linspace(0, per, 48, endpoint=False):
                q = np.interp(s0 + o + pos[:len(ref)], np.arange(len(y)), y[:, 0]); c = float((q * ref).sum() / math.sqrt((q * q).sum() + 1e-12))
                if c > bs: best, bs = o, c
            s0 += best
        m = min(j + (0 if last else X), n - i); u = s0 + pos[:m]; seg = np.stack([np.interp(u, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1)
        w = np.ones(m)
        if not first: w[:X] = np.linspace(0, 1, X)
        if not last: k = m - j; w[j:] = np.linspace(1, 0, k) if k else w[j:]; prev = seg[j:, 0].copy()
        out[i:i + m] += seg * w[:, None]
        if last: break
        i += j; r2 = near(P[i]); way = {'d': 'g', 'g': 'd'}[way] if r2 == root else way; root = r2; first = False
    out = out[:n]; D = np.interp(t, np.arange(len(d)) * CR, d); G = np.interp(t, np.arange(len(gate)) * CR, gate)
    tilt = 10 ** ((D - nom) * 15 / 20) * 10 ** (-dark / 20); y = out[:, 0] + out[:, 1] * tilt; y *= 10 ** (-33 * (1 - D) / 20) * G
    a = int(attack * SR); y[:a] *= np.sin(np.linspace(0, math.pi / 2, a)) ** 1.5
    return y

class Line:
    """Somebody playing a phrase. A note is (seconds, length, pitch, how hard, {how}):
      sl   seconds the finger takes to slide in from the note before (the hand is never quick here)
      fr   slide in from this many semitones away (a sigh falls into its note from above)
      vib  how wide the vibrato gets, in semitones; none unless asked for
      brk  the voice breaking: at this fraction of the note the pitch flips up and the sound tears, then goes on weaker
      cut  stop dead at the end instead of letting go
      sob  this many sobs a second, laid over the note
      sag  sink by this many semitones by the end
      new  take a new bow (otherwise notes that touch are under one bow)"""
    def __init__(self, seed, shake=.0, dark=0.0): self.seed, self.shake, self.dark, self.k = seed, shake, dark, 0
    def phrase(self, notes, release=.22):
        self.k += 1; sd = self.seed * 1000 + self.k * 17; t0 = notes[0][0]; T = notes[-1][0] + notes[-1][1] - t0 + release; n = int(T * SR / CR); t = np.arange(n) * CR / SR
        p = np.zeros(n); d = np.zeros(n); g = np.ones(n); vb = np.zeros(n)
        for i, (at, ln, nt, hard, *kw) in enumerate(notes):
            kw = kw[0] if kw else {}; m = midi(nt); a = at - t0; on = t >= (a if i else -1); u = np.clip((t - a) / ln, 0, 1.6)
            q = np.full(n, float(m))
            if kw.get('fr') is not None: q += kw['fr'] * (1 - np.clip((t - a - kw.get('wait', .05)) / kw.get('sl', .3), 0, 1) ** .7) ** 1.6
            if kw.get('sag'): q -= kw['sag'] * np.clip((u - kw.get('at', .35)) / .5, 0, 1) ** 1.4
            if kw.get('brk'):
                b = a + kw['brk'] * ln; z = np.exp(-((t - b) / .021) ** 2); q += kw.get('up', 4.5) * z; g *= 1 - .86 * np.exp(-((t - b - .030) / .024) ** 2); g *= np.where((t > b + .03) & on & (t < a + ln + 9), kw.get('after', .62), 1)
            if kw.get('sob'):
                f = kw['sob']; ph = np.cumsum(f * (1 - .38 * u)) * CR / SR; f1 = ph % 1; on2 = (u > 0) & (u <= 1.2); w = np.clip(np.minimum(f1 / .10, (1 - f1) / .55), 0, 1) ** 1.3
                g *= np.where(on2, .06 + .94 * w, 1); q += np.where(on2, .9 * np.exp(-f1 / .10) - .35 * f1, 0)
            if i == 0: p[:] = q
            else:
                sl = kw.get('sl', .11) if kw.get('fr') is None else .02; k = np.clip((t - (a - sl * .75)) / sl, 0, 1); k = k * k * (3 - 2 * k); p = p * (1 - k) + q * k
                if midi(notes[i - 1][2]) == m and not kw.get('tie'): g *= 1 - .72 * np.exp(-((t - a) / .040) ** 2)   # the same note said again: the bow nearly stops
            h = hard * (1 + .10 * np.sin(np.pi * np.clip(u, 0, 1) ** .8) - .20 * np.clip(u - .55, 0, 1)) if ln > .9 else np.full(n, hard)
            if kw.get('grow') is not None: h = hard + (kw['grow'] - hard) * np.clip(u, 0, 1) ** 1.2
            if i == 0: d[:] = h
            else: k = np.clip((t - a + .06) / .14, 0, 1); d = d * (1 - k) + h * k
            if kw.get('vib'): vb = np.where(on, kw['vib'] * np.clip((t - a - .22) / .55, 0, 1) * (1 - .5 * np.clip((u - .8) / .3, 0, 1)), vb)
            elif i: vb = np.where(on, vb * np.exp(-np.maximum(0, t - a) / .08), vb)
        rate = 5.5 + .5 * slow(n, 1.1, sd); ph = 2 * np.pi * np.cumsum(rate) * CR / SR; p = p + vb * np.sin(ph) + .045 * slow(n, 2.2, sd + 1); g = g * (1 + np.minimum(.13, vb * .4) * np.sin(ph + .6)) * (1 + .055 * slow(n, 3.0, sd + 2))
        if self.shake:                             # the bow arm shaking: worst when she plays softest
            kn = np.arange(0, n + 9, 9); q = np.interp(np.arange(n), kn, np.random.default_rng(sd + 3).standard_normal(len(kn))); s = np.sin(2 * np.pi * np.cumsum(7.2 + 1.6 * slow(n, 2.0, sd + 4)) * CR / SR); g *= 1 - self.shake * np.clip(1.15 - d, 0, 1) * (.5 + .5 * s) * np.clip(.7 + .5 * q, 0, 1.4)
        kw = notes[-1][4] if len(notes[-1]) > 4 else {}; r = .012 if kw.get('cut') else release; e = T - release; g = g * np.clip(1 - (t - e) / r, 0, 1) ** 1.7
        k0 = notes[0][4] if len(notes[0]) > 4 else {}
        return play(p, np.clip(d, .02, 1), np.maximum(g, 0), 'dg'[self.k % 2], k0.get('soft', .09), k0.get('in', .03), self.dark)
    def curve(self, c, t0, T, lift, lo=.42, hi=1.0, tail=.05, vib=0.0):
        """A cry, as it was cried: [pitch, loudness] every so often, stretched to T seconds and moved by lift semitones."""
        self.k += 1; c = np.array(c); n = int(T * SR / CR); u = np.linspace(0, len(c) - 1, n); p = np.interp(u, np.arange(len(c)), c[:, 0]) + lift; l = np.interp(u, np.arange(len(c)), c[:, 1]); t = np.arange(n) * CR / SR
        d = lo + (hi - lo) * np.clip((l - 60) / 20, 0, 1); g = np.clip((l - 48) / 14, .03, 1); g *= np.clip((T - t) / tail, 0, 1); sd = self.seed * 1000 + self.k * 17; p = p + .10 * slow(n, 9, sd) + vib * np.linspace(0, 1, n) * np.sin(2 * np.pi * np.cumsum(6.1 + .7 * slow(n, 2, sd + 2)) * CR / SR); g *= 1 + .10 * slow(n, 14, sd + 1)
        return play(p, d, g, 'dg'[self.k % 2], .012, .0, self.dark)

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

class Desk:
    """Where everybody sits: one small stone room, close."""
    def __init__(self): self.mx = N.Mix(END + 6)
    def put(self, y, t, g=1.0, pan=0.0, wet=.20): self.mx.put(np.repeat(y[:, None], 2, 1), t, g, pan, wet)
def tune(desk, who, sec, strokes, g=1.0, pan=0.0, wet=.20, release=.22):
    """strokes: one list per bow. (bar, beat, note, beats, hard, {how})"""
    for st in strokes:
        ns = [(at(sec, b, bt), upto(sec, b, bt, n), nt, h, *(k or [])) for b, bt, nt, n, h, *k in st]; desk.put(who.phrase(ns, release), ns[0][0], g, pan, wet)
def knuckles(desk, t, g=.5, pan=-.06):
    """Two knocks: "I'm here". On the wood of the cello."""
    for n, dt, k in ((8, 0, 1), (7, .37, .74)):
        x = N.decode(os.path.join(CELLO, 'noises', 'stuk%02d.wav' % n)).mean(axis=1); desk.put(sosfilt(butter(2, 2600, 'low', fs=SR, output='sos'), x) / np.abs(x).max(), t + dt, g * k, pan, .30)

def pluck(desk, t, n, g=.2, pan=.1, take=1):
    r = near(midi(n)); nm = {0: 'C', 3: 'Eb', 6: 'Gb', 9: 'A'}[r % 12] + str(r // 12 - 2); x = N.decode(os.path.join(CELLO, 'pizzcato', '%s_%d.wav' % (nm, take))).mean(axis=1); x = N.shift(np.repeat((x / np.abs(x).max())[:, None], 2, 1), midi(n) - r)[:, 0]; desk.put(x, t, g, pan, .22)

def music():
    k = Desk(); her = Line(1, shake=.42); friend = Line(2, shake=0); A, B, Cc = Line(3, dark=3), Line(4, dark=3), Line(5, dark=2)   # the last three are the ground under her
    def held(who, sec, rows, hard, g, pan, sl=.16, vib=.06, **kw):
        """A slow voice under her: (bar, note, beats) in one breath, sliding from each to the next."""
        st = [(b, 1, n, l, hard[i] if isinstance(hard, list) else hard, dict(sl=sl, vib=vib, soft=.5, tie=1, **({'in': .3} if not i else {}), **(kw if i == len(rows) - 1 else {}))) for i, (b, n, l) in enumerate(rows)]; tune(k, who, sec, [st], g, pan, .24, .7)
    # ---- she lifts her. Two knocks, nobody. She starts, and can't. She starts again
    knuckles(k, .5, .17)
    y = her.phrase([(0, 1.25, 'A3', .30, dict(brk=.80, up=5, after=.35, soft=.16))], .10); k.put(y, 2.3)
    y = her.phrase([(0, .62, 'A3', .33, dict(soft=.10)), (.62, 1.5, 'A3', .34, dict(new=1, fr=1.0, sl=.35, brk=.62, up=3.5, after=.4))], .16); k.put(y, 4.65)
    # ---- "Cut, cut. The sun's still up." No vibrato, hardly any bow. Then the place where Aulinai comes in, and it is empty
    tune(k, her, 'line1', [[(1, 1, 'A3', 1, .30), (1, 2, 'A3', 1.8, .34)], [(2, 1, 'A3', 1, .33), (2, 2, 'C4', 2, .42, dict(sl=.2, vib=.10))], [(3, 1, 'B3', 1, .38, dict(fr=1, sl=.32)), (3, 2, 'A3', 1, .35), (3, 3, 'G3', 1, .32, dict(sl=.18)), (4, 1, 'A3', 2.5, .30, dict(sl=.26, brk=.72, up=2.5, after=.5))]])
    # ---- "Tie, tie. I'm right beside you." One low string under it. Two knocks: she waits. Nobody
    tune(k, her, 'line2', [[(1, 1, 'A3', 1, .36), (1, 2, 'B3', 1.9, .42, dict(sl=.2, vib=.12))], [(2, 1, 'B3', 1, .40), (2, 2, 'C4', 2, .50, dict(sl=.18, vib=.16))], [(3, 1, 'C4', 1, .47), (3, 2, 'B3', 1, .43, dict(sl=.2)), (3, 3, 'A3', 1, .40, dict(sl=.2))], [(4, 1, 'G3', 1, .37, dict(sl=.2)), (4, 2, 'F3', .6, .34, dict(sl=.2)), (4, 2.6, 'D3', 2.3, .31, dict(sl=.34))]])
    held(A, 'line2', [(1, 'D2', 6), (3, 'F2', 3), (4, 'Bb2', 1.5)], [.24, .26, .22], .55, -.2); held(B, 'line2', [(1, 'D3', 3), (2, 'E3', 3), (3, 'D3', 3), (4, 'D3', 1.2)], .22, .42, .25)
    knuckles(k, at('line2', 5, 2.2), .14)
    # ---- the two of them, as it was. Her tune above, Lisuna's under it; the only warm minute there is
    F = [(1, 1, 'D4', 2, .44, dict(vib=.13, soft=.14)), (1, 3, 'A4', 1, .50, dict(sl=.14, vib=.12))], [(2, 1, 'G4', 2, .50, dict(vib=.2)), (2, 3, 'F#4', 1, .47, dict(vib=.12))], [(3, 1, 'D4', 2.8, .43, dict(vib=.18))], [(4, 1, 'F#4', 2, .48, dict(vib=.2)), (4, 3, 'E4', 1, .45, dict(vib=.12))], [(5, 1, 'A4', 2, .54, dict(vib=.22)), (5, 3, 'B4', 1, .56, dict(sl=.12, vib=.14))], [(6, 1, 'G4', 2, .53, dict(vib=.2)), (6, 3, 'F#4', .52, .54, dict(vib=.14, cut=1))]
    tune(k, friend, 'two', F, .95, .30, .20)
    her.shake = .10
    tune(k, her, 'two', [[(1, 1, 'F#3', 2, .42, dict(vib=.14, soft=.16)), (1, 3, 'A3', 1, .43)], [(2, 1, 'B3', 2, .46, dict(vib=.18)), (2, 3, 'A3', 1, .43)], [(3, 1, 'F#3', 2, .42, dict(vib=.16)), (3, 3, 'E3', 1, .40)], [(4, 1, 'D3', 2, .42, dict(vib=.16)), (4, 3, 'E3', 1, .43)], [(5, 1, 'G3', 2, .47, dict(vib=.18)), (5, 3, 'B3', 1, .49)], [(6, 1, 'B3', 1, .48, dict(vib=.12)), (6, 2, 'A3', 1, .46), (6, 3, 'G3', 1, .43)]], .92, -.16)
    held(A, 'two', [(1, 'D2', 3), (2, 'G2', 3), (3, 'B2', 3), (4, 'F#2', 3), (5, 'G2', 3), (6, 'E2', 2.5)], [.24, .27, .26, .27, .31, .30], .55, -.3, .14, .08, cut=1); held(B, 'two', [(1, 'A2', 3), (2, 'D3', 3), (3, 'D3', 3), (4, 'A2', 3), (5, 'D3', 3), (6, 'G2', 2.5)], [.22, .25, .25, .25, .29, .28], .40, .15, .14, .08, cut=1)
    for b, (r, q) in enumerate((('D2', 'A3'), ('G2', 'B3'), ('B2', 'F#3'), ('F#2', 'A3'), ('G2', 'B3'), ('E2', 'B3'))): pluck(k, at('two', b + 1), r, .10, .22, 1 + b % 4); pluck(k, at('two', b + 1, 2), q, .055, .34, 1 + (b + 1) % 4)
    # ---- she has stopped in the middle of a note. Lisuna goes on for a bar before she hears it: her E, her F sharp, and it sinks
    her.shake = .5
    tune(k, her, 'gone', [[(1, 1, 'A3', 1, .40), (1, 2, 'G3', .9, .35, dict(sl=.2))], [(1, 3, 'F#3', 3.9, .31, dict(sl=.22, sag=1.0, at=.30, soft=.2))]], .92, -.06)
    # ---- the lament. The harvest song an octave up, where it hurts to sing, and the ground stepping down under it
    her.shake = .16
    tune(k, her, 'lament', [
        [(1, 1, 'A4', 1, .50, dict(fr=1.0, sl=.34, soft=.12)), (1, 2, 'A4', 1.9, .56, dict(vib=.24))], [(2, 1, 'A4', 1, .54), (2, 2, 'C5', 1.95, .66, dict(sl=.24, vib=.30, brk=.86, up=2.5, after=.55))],
        [(3, 1, 'B4', 1, .60, dict(fr=1, sl=.36)), (3, 2, 'A4', 1, .56, dict(sl=.2)), (3, 3, 'G4', 1, .52, dict(sl=.2)), (4, 1, 'A4', 1.55, .54, dict(sl=.22, vib=.26)), (4, 2.55, 'G4', 1.1, .44, dict(sl=.34, vib=.1))],
        [(5, 1, 'A4', 1, .56, dict(fr=1.0, sl=.28)), (5, 2, 'B4', 1.9, .66, dict(sl=.2, vib=.28))], [(6, 1, 'B4', 1, .64), (6, 2, 'C5', 2, .74, dict(sl=.2, vib=.32)), (7, 1, 'C5', 1, .72, dict(vib=.26)), (7, 2, 'B4', 1, .64, dict(sl=.3)), (7, 3, 'A4', 1, .58, dict(sl=.24))],
        [(8, 1, 'G4', 1, .54, dict(fr=1, sl=.3)), (8, 2, 'F4', .8, .50, dict(sl=.26)), (8, 2.8, 'D4', 1.2, .48, dict(sl=.36, vib=.12)), (9, 1, 'D4', 2.3, .44, dict(sob=3.4))]], 1.0, -.05)
    G = [(1, 'D3', 3), (2, 'C3', 3), (3, 'B2', 3), (4, 'Bb2', 3), (5, 'A2', 3), (6, 'G#2', 3), (7, 'G2', 3), (8, 'F2', 3), (9, 'G2', 3), (10, 'A2', 2.6)]; U = [.30, .32, .33, .34, .38, .43, .44, .40, .36, .33]
    held(A, 'lament', G, U, .85, -.28, .26, .10); held(B, 'lament', [(1, 'A3', 3), (2, 'A3', 3), (3, 'G3', 3), (4, 'F3', 3), (5, 'G3', 3), (6, 'E3', 3), (7, 'D3', 3), (8, 'D3', 3), (9, 'Bb3', 3), (10, 'G3', 2.6)], [u - .04 for u in U], .62, .26, .3, .10); held(Cc, 'lament', [(1, 'F4', 3), (2, 'E4', 3), (3, 'D4', 3), (4, 'D4', 3), (5, 'C4', 3), (6, 'B3', 3), (7, 'F4', 3), (8, 'A3', 3), (9, 'Eb4', 3), (10, 'D4', 2.6)], [u - .05 for u in U], .50, .44, .3, .12)
    for b, n in ((5, 'A1'), (6, 'G#1'), (7, 'G1'), (8, 'F1'), (9, 'G1')): N.note(k.mx, 'cb', n, at('lament', b) - .25, upto('lament', b, 1, 3) + .25, .26, .04, .6, .7, .2, hp=32)
    # ---- "Carry, carry. The dark's coming." The line that rises and stops, over a ground that climbs with it. It does not arrive
    her.shake = .06
    tune(k, her, 'climb', [
        [(1, 1, 'B4', 1, .62, dict(fr=-1.5, sl=.25)), (1, 2, 'B4', 1.9, .68, dict(vib=.26))], [(2, 1, 'B4', 1, .70), (2, 2, 'C5', 1.95, .76, dict(sl=.2, vib=.32))], [(3, 1, 'C5', 1, .74, dict(fr=1.0, sl=.2)), (3, 2, 'D5', 1.95, .82, dict(sl=.18, vib=.34))],
        [(4, 1, 'C5', 1, .80), (4, 2, 'D5', 1, .84, dict(sl=.16, vib=.2)), (4, 3, 'C5', 1, .82, dict(sl=.16))], [(5, 1, 'C5', 1, .84, dict(fr=1.5, sl=.2)), (5, 2, 'Eb5', 2, .90, dict(sl=.2, vib=.36))], [(6, 1, 'D5', 1, .90, dict(fr=1, sl=.2)), (6, 2, 'E5', 1.75, .93, dict(sl=.26, vib=.40, cut=1))]], 1.0, -.05)
    U = [.44, .50, .56, .62, .68, .76]
    held(A, 'climb', [(1, 'G2', 3), (2, 'G#2', 3), (3, 'A2', 3), (4, 'Bb2', 3), (5, 'C3', 3), (6, 'C#3', 2.75)], U, .92, -.28, .2, .12, cut=1); held(B, 'climb', [(1, 'D3', 3), (2, 'E3', 3), (3, 'E3', 3), (4, 'F3', 3), (5, 'G3', 3), (6, 'G3', 2.75)], [u - .04 for u in U], .70, .26, .2, .12, cut=1); held(Cc, 'climb', [(1, 'G3', 3), (2, 'D4', 3), (3, 'C4', 3), (4, 'D4', 3), (5, 'Eb4', 3), (6, 'Bb3', 2.75)], [u - .04 for u in U], .62, .44, .2, .14, cut=1)
    for i, (b, n) in enumerate(((1, 'G1'), (2, 'G#1'), (3, 'A1'), (4, 'Bb1'), (5, 'C2'), (6, 'C#2'))): N.note(k.mx, 'cb', n, at('climb', b) - .1, upto('climb', b, 1, 3 if b < 6 else 2.75) + .1, .30 + .05 * i, .04, .25, .4 if b < 6 else .03, .2, hp=32)
    # ---- she screams for her mother. Twice alone; the third time, higher than she can hold, everything under her grinds, and all of it stops when her breath does
    c = at('cry', 1) + .55; her.shake = 0
    k.put(her.curve(SCREAM['inu1'], 0, 1.75, 1.3, .55, .92, .12), c, 1.5, -.05, .26); k.put(her.curve(SCREAM['inu2'], 0, 1.65, 1.1, .6, .97, .12), c + 2.55, 1.6, -.05, .26)
    t3 = c + 4.95; T3 = 3.3; k.put(her.curve(SCREAM['inu3'], 0, T3, 8.4, .62, 1.0, .014, .42), t3, 1.65, -.05, .26)
    for who, n, pan, g in ((A, 'D2', -.3, .80), (B, 'Eb3', .28, .62), (Cc, 'Bb3', .46, .50), (Line(6), 'A2', -.44, .62), (Line(7), 'C#4', .12, .36)):
        k.put(who.phrase([(0, T3 - .9, n, .40, dict(grow=.96, cut=1, soft=.5, vib=.10))], .02), t3 + .9, g, pan, .24)
    N.note(k.mx, 'cb', 'D1', t3 + .9, T3 - .9, .55, .04, 1.2, .02, .2, hp=30, shape=lambda u: .35 + .65 * u)
    #      nothing. Then what is left in her comes out by itself
    k.put(her.curve(SCREAM['sob1'], 0, .85, -7, .30, .52, .2), t3 + T3 + 1.7, .9, -.05); k.put(her.curve(SCREAM['sob2'], 0, 1.05, 0, .28, .50, .3), t3 + T3 + 3.0, .9, -.05)
    # ---- spent. Falling by the smallest step there is, each one shorter of breath
    her.shake = .55
    tune(k, her, 'spent', [[(1, 1.6, 'Bb3', .9, .36, dict(soft=.12)), (1, 2.5, 'A3', 1.9, .32, dict(sl=.42, brk=.7, up=2, after=.5))], [(2, 2.2, 'G3', .8, .31), (3, 1, 'F3', 1.8, .28, dict(sl=.42, sob=3.0))], [(4, 1, 'Eb3', 1.2, .26, dict(soft=.2)), (4, 2.2, 'D3', 3.2, .22, dict(sl=.55))]], .95, -.05, .22, .8)
    held(A, 'spent', [(1, 'D2', 6), (3, 'D2', 6.5)], .16, .45, -.24, .2, 0); held(B, 'spent', [(1, 'A2', 6), (3, 'Bb2', 3), (4, 'A2', 4)], .14, .3, .24, .5, 0)
    # ================ the grave ================
    # ---- "The field's empty. Go home. I'll bring the light." One string, almost no bow. Others only at the lamp: her F sharp comes, and will not stay
    her.shake = .46
    tune(k, her, 'last', [[(1, 1, 'A3', 1, .26, dict(soft=.2)), (1, 2, 'A3', 1.8, .29)], [(2, 1, 'G3', 1, .28), (2, 2, 'A3', 1.8, .31, dict(sl=.2, vib=.06))], [(3, 1, 'B3', 1, .35, dict(sl=.2)), (3, 2, 'B3', 1, .36), (3, 3, 'A3', 1, .33, dict(sl=.22)), (4, 1, 'G3', 2.3, .30, dict(sl=.26, brk=.78, up=2, after=.5))],
        [(5, 3, 'G3', 1, .32, dict(soft=.18)), (6, 1, 'A3', 1.9, .40, dict(sl=.22, vib=.14)), (6, 2.9, 'F#3', 1.1, .38, dict(sl=.26, vib=.10))], [(7, 1, 'G3', 1, .37), (7, 2, 'F#3', 1, .34, dict(sl=.2)), (7, 3, 'E3', 1, .31, dict(sl=.24)), (8, 1, 'D3', 3.6, .27, dict(sl=.42))]], 1.0, -.05, .22, .6)
    held(A, 'last', [(1, 'D2', 6), (3, 'G2', 6), (5, 'A2', 3), (6, 'D2', 3), (7, 'G2', 2), (8, 'D2', 5)], [.17, .18, .19, .26, .25, .23], .62, -.26, .3, 0); held(B, 'last', [(6, 'A2', 3), (7, 'B2', 3), (8, 'A2', 4)], .23, .5, .24, .3, .04)
    k.put(Cc.phrase([(0, upto('last', 6, 1, 3), 'D3', .20, dict(soft=.8)), (upto('last', 6, 1, 3), upto('last', 7, 1, 3), 'D3', .22), (upto('last', 6, 1, 6), upto('last', 8, 1, 4.4), 'F#3', .27, dict(sl=.5, sag=1.0, at=.36))], 1.2), at('last', 6), .62, .42, .24)
    # ---- nobody. So she plays Aulinai's tune for her, by herself. She can't play the last note of it
    her.shake = .6
    tune(k, her, 'after', [[(1, 1.5, 'D4', 1.5, .28, dict(soft=.22)), (1, 3, 'A4', 1, .33, dict(sl=.24))], [(2, 1, 'G4', 2, .33, dict(vib=.08)), (2, 3, 'F#4', 1.4, .30, dict(sl=.26))], [(3, 2, 'G4', .8, .29, dict(soft=.16)), (3, 2.8, 'F#4', .9, .27, dict(sl=.24)), (3, 3.7, 'E4', 2.3, .25, dict(sl=.34, brk=.62, up=2.5, after=.45))]], .92, .02, .24, .35)
    knuckles(k, at('after', 5, 1.5), .11)
    return k.mx

def room(mx):
    """A small stone room, a second or so. The bow is in front of you."""
    ir = N.impulse(1.35, 3600, 21); return N.filt(mx.dry + N.conv(mx.wet, ir) * .8, 'high', 30)

RIDE = [('lift', 1, 7.5), ('line1', 1, 8.0), ('line2', 1, 6.5), ('line2', 5, 6.5), ('two', 1, 3.0), ('two', 6, 3.5), ('gone', 1, 7.0), ('gone', 3, 5.0), ('lament', 1, 2.0), ('lament', 7, 1.0), ('lament', 10, 2.0), ('climb', 1, -1.0), ('climb', 6, -2.0), ('cry', 1, 0), ('cry', 4, 0), ('cry', 5, 6.0), ('spent', 1, 8.0), ('last', 1, 10.0), ('last', 6, 8.0), ('after', 1, 10.5), ('after', 7, 10.5)]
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
    n = int((END + 1.0) * SR); m = room(music())[:n]; m *= ride(n)
    gain = 10 ** ((-19.0 - N.lufs(m)) / 20); m *= gain; g = limiter(m); print('limiter: most %.1f dB, over 1 dB for %.1f s' % (-20 * math.log10(g.min()), (g < .89).sum() / SR)); m *= g[:, None]
    cut = int(SPLIT * SR); files = {}
    files['carry'] = save(fade(m[:cut], 0, 1.0), os.path.join(OUT, 'carry.m4a'), 'I’ll Bring the Light (the way home)')
    files['light'] = save(fade(m[cut:], .05, 1.5), os.path.join(OUT, 'light.m4a'), 'I’ll Bring the Light (the last line)')
    marks = {s: round(float(EDGE[START[s] - 1]), 2) for s in START}
    marks.update({'lament5': round(float(at('lament', 5)), 2), 'lament9': round(float(at('lament', 9)), 2)})
    json.dump({'title': 'I’ll Bring the Light', 'about': 'The song of The Last Line, rendered by tools/music/render-last-line.py. One cello. Starts when Lisuna lifts Aulinai; nothing plays on the beach.',
               'sources': {'cello': 'https://github.com/sfzinstruments/karoryfer-bigcat.cello (Karoryfer x bigcat, played by Kamila Borowiak, CC0 1.0)', 'vsco': 'https://github.com/sgossner/VSCO-2-CE (double bass, CC0 1.0)', 'cries': 'pitch and loudness of game/audio/voice/lisuna/lisuna_last_07c, 10, 05d and 06, played on the cello'},
               'sections': marks, 'split': round(SPLIT, 3), 'cues': files, 'samples': {k: N.USED[k] for k in sorted(N.USED)}}, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    # to listen to: both parts in one piece, a little louder than the game plays it
    k = 10 ** ((-16.5 - N.lufs(m)) / 20); y = m * k; y *= limiter(y, 10 ** (-1 / 20))[:, None]
    print(save(fade(y, 0, 1.5), os.path.join(SAMPLES, 'listen', 'Ill-Bring-the-Light.mp3'), 'I’ll Bring the Light')); np.save(os.path.join(SAMPLES, 'listen', 'm.npy'), m.astype(np.float32))
    for k, f in files.items(): print(k, f['seconds'], f['lufs'], f['peak'], f['bytes'])
    print(marks, len(N.USED), 'samples')
