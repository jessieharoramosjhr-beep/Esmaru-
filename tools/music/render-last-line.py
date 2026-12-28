#!/usr/bin/env python3
"""Render "I'll Bring the Light", the song of The Last Line (docs/LAST-LINE-SONG.md).

    python3 -I tools/music/render-last-line.py <samples-dir> [out-dir]

Jessie, 28 Dec 2026: "make a song to convey the emotion, make it based off the keilan music, and the script, and
cinematic music". It starts when Lisuna lifts Aulinai off the sand. No music plays on the beach itself (the script).

Writes, in game/audio/music/lastline/ (or out-dir):
  carry.m4a        the walk home: from the lift to the place where everybody stops
  light.m4a        the grave: the last line of the song, and after it
  carry-voice.m4a, light-voice.m4a   Lisuna's own singing from the beach (Jessie's takes 16 to 19), a stem to lay over them
  manifest.json    lengths, loudness, where each section begins, and the SHA-256 of every sample used
and, for listening, <samples-dir>/listen/ : the whole song in one piece, with her voice and without.

The instruments, the room and the loudness code are render-night.py's (same CC0 samples, same Keilan sound). Read
there for the sources. Deterministic: the same samples give the same files.

What it is made of
  Her tune    the harvest song. Line 2 is what Jessie's take sings (lisuna_last_17, pitch measured with Praat: A A B
              B-flat C C B, then B A G-sharp F-sharp D-sharp, everything drifting up to six tenths of a semitone sharp).
              Put back in tune that is A B C B, falling to D: D Dorian, the scale of the game's Keilan music
              (hearth-roots.js, profiles.keilan). Lines 1, 3 and 4 are written round it; 3 rises and stops, as in the take.
  Aulinai     the Keilan hearth tune, "One Bowl Left Open" (AUL in render-night.py), on a violin and an ocarina. In the
              night score her F sharp sagged into F. Here it is true again: this is her as she was.
  The knocks  two on wood, 360 ms apart: "I'm here". They open the song and they are all that is left where it stops.
              Nothing answers them (the script).
  The gap     after line 2, where Aulinai always came in. Empty the first time. At the top of the song her own tune is in it.
  The stop    after line 3 everybody stops. All her life everybody has stopped there.
  The light   danger and grief in the Keilan cues put F over D, home puts F sharp. The harvest song is in F, and the F
              sharp belongs to Aulinai's tune, until the word "aulin" (lamp) in the last line, where it comes into hers.
"""
import importlib.util, json, math, os, subprocess, sys, wave, hashlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLES = os.path.abspath(sys.argv[1]); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(REPO, 'game', 'audio', 'music', 'lastline')
sys.argv = [sys.argv[0], SAMPLES]
_s = importlib.util.spec_from_file_location('night', os.path.join(HERE, 'render-night.py')); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
SR, note, hit, knock, Mix, FD, BD, TIMP, V, C = N.SR, N.note, N.hit, N.knock, N.Mix, N.FD, N.BD, N.TIMP, N.V, N.C
N.RNG = np.random.default_rng(20261228)
N.DEFS.update({'vnf': (V + 'Strings/Violin Section/susVib', r'_v2[_.]'), 'vaf': (V + 'Strings/Viola Section/susvib', r'_v2_'),
               'vcf': (V + 'Strings/Cello Section/susvib', r'_v3_'), 'flv': (V + 'Woodwinds/Flute/susvib', r'_v1_'),
               'hns': (V + 'Brass/F Horn/sus', r'_v1_')})

# ---------------------------------------------------------------- the clock: three to the bar, and it breathes
SECT = [('intro', 4, 56), ('line1', 5, 55), ('line2', 6, 55), ('line3', 6, 54), ('hers', 8, 59), ('both', 8, 61),
        ('top1', 4, 62), ('top2', 4, 62), ('comes', 2, 61), ('top3', 4, 58), ('stop', 3, 54), ('last', 9, 48), ('after', 6, 48)]
START, BPM, b0 = {}, [], 1
for n, k, t in SECT:
    START[n] = b0; b0 += k; BPM += [t] * k
BPM[START['stop'] - 2] = 50                       # the last bar before the stop leans back
BPM[START['both'] + 6] = 56
EDGE = np.concatenate([[0.0], np.cumsum([180.0 / b for b in BPM])])
def at(sec, bar, beat=1.0):
    """Seconds of a beat: bar and beat count from 1 inside the section."""
    i = START[sec] + bar - 2; return EDGE[i] + (beat - 1) * 60 / BPM[i]
def span(sec, bar, beat, beats):
    i = START[sec] + bar - 2; x = i * 3 + beat - 1 + beats; j = int(x // 3)
    e = EDGE[j] + (x - 3 * j) * 60 / BPM[min(j, len(BPM) - 1)] if j < len(EDGE) else EDGE[-1]
    return e - at(sec, bar, beat)
SPLIT = EDGE[START['last'] - 1] - .35             # the grave's part begins a breath before its first note
END = EDGE[-1]

# ---------------------------------------------------------------- the tunes (bar, beat, note, beats)
L1 = [(1, 1, 'A4', 1), (1, 2, 'A4', 2), (2, 1, 'A4', 1), (2, 2, 'C5', 2), (3, 1, 'B4', 1), (3, 2, 'A4', 1), (3, 3, 'G4', 1), (4, 1, 'A4', 3)]
L2 = [(1, 1, 'A4', 1), (1, 2, 'B4', 2), (2, 1, 'B4', 1), (2, 2, 'C5', 2), (3, 1, 'C5', 1), (3, 2, 'B4', 1), (3, 3, 'A4', 1), (4, 1, 'G4', 1), (4, 2, 'F4', .5), (4, 2.5, 'D4', 2.4)]
L3 = [(1, 1, 'B4', 1), (1, 2, 'B4', 2), (2, 1, 'B4', 1), (2, 2, 'C5', 2), (3, 1, 'C5', 1), (3, 2, 'D5', 2), (4, 1, 'C5', 1), (4, 2, 'D5', 1), (4, 3, 'C5', 2.6)]
L4 = [(1, 1, 'A4', 1), (1, 2, 'A4', 2), (2, 1, 'G4', 1), (2, 2, 'A4', 2), (3, 1, 'B4', 1), (3, 2, 'B4', 1), (3, 3, 'A4', 1), (4, 1, 'G4', 2.8),
      (5, 3, 'G4', 1), (6, 1, 'A4', 2), (6, 3, 'F#4', 1), (7, 1, 'G4', 1), (7, 2, 'F#4', 1), (7, 3, 'E4', 1), (8, 1, 'D4', 5)]
AUL = [(b, 1, a, 2 if s else 3) for b, a, s in N.AUL] + [(b, 3, s, 1) for b, a, s in N.AUL if s]; AUL.sort()

def sing(mx, name, tune, sec, g, pan=0.0, up=0, bar0=0, a=.09, r=.42, wet=.38, far=0.0, breath=True, **kw):
    """A tune, legato: each note runs a little into the next, long notes swell and let go, the first note of a phrase is softer."""
    for i, (b, bt, n, d) in enumerate(tune):
        t = at(sec, b + bar0, bt); s = span(sec, b + bar0, bt, d); long = d >= 2
        note(mx, name, N.midi(n) + 12 * up, t, s * (.97 if d < 1.5 else .94), g * (.86 if i == 0 else 1.0 if long else .92), pan,
             a * (1.6 if long else 1), r, wet, far, rr=i, shape=(lambda u: .74 + .34 * math.sin(math.pi * min(1, u * 1.15) ** .8)) if long and breath else None, **kw)

def pad(mx, name, notes, sec, bar, beats, g, pans=(-.35, .3, 0), a=1.1, r=1.3, up=0, **kw):
    for i, n in enumerate(notes):
        note(mx, name, N.midi(n) + 12 * up, at(sec, bar) - a * .35, span(sec, bar, 1, beats) + a * .35, g, pans[i % len(pans)], a, r, kw.get('wet', .34), kw.get('far', 0.0), hp=kw.get('hp'), rr=i, shape=kw.get('shape'))

def pluck(mx, sec, bar, notes, g=.24, pan=.28, step=.5, beat=1.0):
    """The plucked answer of the Keilan music, one string after the other."""
    for i, n in enumerate(notes): note(mx, 'harp', n, at(sec, bar, beat + i * step), None, g * (1 - .09 * i), pan - .14 * i, .003, 1.6, .42)

def step16(mx, sec, bar, g=.3, soft=False):
    """Somebody walking with a weight: the foot that lands, and the one that drags after it on the third beat."""
    k = START[sec] + bar
    hit(mx, FD + 'HDrumL_Hit_v%d_rr%d_Sum.wav' % (2 if soft else 3, 1 + k % 2), at(sec, bar), g, -.1, .34, lp=1600 if soft else None)
    hit(mx, FD + 'HDrumL_HitMuted_v2_rr%d_Sum.wav' % (1 + k % 2), at(sec, bar, 2.94), g * .42, .12, .34)

def music():
    mx = Mix(END + 8)
    # ---- she lifts her. Two knocks, the ground under them, and a string or two
    knock(mx, at('intro', 1, 1.5), .4, -.1, .1, .42)
    note(mx, 'cb', 'D2', at('intro', 1, 2), span('intro', 1, 2, 11) + 1.5, .20, -.08, 3.0, 2.0, .25, hp=40)
    note(mx, 'vc', 'D3', at('intro', 2), span('intro', 2, 1, 9) + 1.5, .20, -.35, 2.6, 2.0, .34); note(mx, 'vc', 'A3', at('intro', 3), span('intro', 3, 1, 6) + 1.5, .15, .3, 2.6, 2.0, .34)
    pluck(mx, 'intro', 3, ('D3', 'A3', 'D4'), .22); pluck(mx, 'intro', 4, ('A3', 'D4', 'F4'), .24)
    # ---- the first time through: a breath (the recorder) alone, over held fifths. The steps begin
    ground = lambda sec, bars, notes, g=.20: (pad(mx, 'cb', (notes[0],), sec, bars[0], bars[1] * 3, g * .95, (-.08,), hp=40), pad(mx, 'vc', notes[1:], sec, bars[0], bars[1] * 3, g))
    sing(mx, 'rec', L1, 'line1', .46, .04)
    ground('line1', (1, 1), ('D2', 'D3', 'A3')); ground('line1', (2, 1), ('F2', 'C3', 'A3')); ground('line1', (3, 1), ('G2', 'D3', 'B3')); ground('line1', (4, 2), ('D2', 'D3', 'A3'))
    for b in (1, 3, 5): step16(mx, 'line1', b, .22, True)
    pluck(mx, 'line1', 1, ('D3', 'A3', 'F4')); pluck(mx, 'line1', 3, ('G3', 'D4', 'B3')); pluck(mx, 'line1', 5, ('A3', 'D4', 'F4', 'A4'), .2)
    sing(mx, 'rec', L2, 'line2', .48, .04)
    ground('line2', (1, 1), ('D2', 'D3', 'G3')); ground('line2', (2, 1), ('A1', 'E3', 'C4')); ground('line2', (3, 1), ('F2', 'C3', 'A3')); ground('line2', (4, 1), ('Bb1', 'D3', 'F3')); ground('line2', (5, 2), ('D2', 'D3', 'A3'), .15)
    for b in (1, 2, 3, 4): step16(mx, 'line2', b, .24, True)
    pluck(mx, 'line2', 1, ('D3', 'G3', 'B3')); pluck(mx, 'line2', 2, ('A3', 'E4', 'C4')); pluck(mx, 'line2', 3, ('F3', 'C4', 'A3')); pluck(mx, 'line2', 4, ('Bb2', 'F3', 'D4'))
    #      two bars where Aulinai always came in. One string, and nobody
    note(mx, 'harp', 'A4', at('line2', 5, 2), None, .17, .3, .003, 2.0, .5)
    sing(mx, 'rec', L3, 'line3', .5, .04); sing(mx, 'vn', L3, 'line3', .11, -.3, wet=.5, a=.3, r=.7)
    ground('line3', (1, 1), ('G2', 'D3', 'B3'), .22); ground('line3', (2, 1), ('C2', 'E3', 'G3'), .22); ground('line3', (3, 1), ('F2', 'C3', 'A3'), .24); ground('line3', (4, 1), ('A1', 'E3', 'A3'), .24)
    for b in (1, 2, 3, 4): step16(mx, 'line3', b, .27, True)
    pluck(mx, 'line3', 1, ('G3', 'D4', 'B3')); pluck(mx, 'line3', 2, ('C3', 'G3', 'E4')); pluck(mx, 'line3', 3, ('F3', 'C4', 'A4')); pluck(mx, 'line3', 4, ('A3', 'E4', 'C5'))
    knock(mx, at('line3', 6, 1.4), .34, .05, .15, .5)              # and it stops there, as it always has
    # ---- her: the hearth tune, with its F sharp. How the two of them were
    H = [('D2', 'D3', 'A3', 'F#4'), ('G2', 'D3', 'B3', 'G4'), ('B1', 'D3', 'B3', 'F#4'), ('F#2', 'D3', 'A3', 'F#4'), ('G2', 'D3', 'B3', 'E4'), ('E2', 'E3', 'B3', 'G4'), ('A1', 'E3', 'A3', 'D4'), ('D2', 'D3', 'A3', 'F#4')]
    sing(mx, 'solo', AUL, 'hers', .56, .10, a=.12, r=.5, wet=.42)
    for i, (r0, r1, r2, r3) in enumerate(H):
        g = .17 + .008 * i
        ground('hers', (i + 1, 1), (r0, r1, r2), g); pad(mx, 'va', (r3,), 'hers', i + 1, 3, .14, (.3,), a=1.0)
        pluck(mx, 'hers', i + 1, (r1, r2, r3, N.midi(r2) + 12), .21, .3, .5); step16(mx, 'hers', i + 1, .24, True)
    # ---- both: hers on the violins and the ocarina, and under it the one who always had the heavy end
    LOW = [(1, 1, 'F#3', 2), (1, 3, 'A3', 1), (2, 1, 'B3', 2), (2, 3, 'A3', 1), (3, 1, 'F#3', 2), (3, 3, 'E3', 1), (4, 1, 'D3', 2), (4, 3, 'E3', 1), (5, 1, 'G3', 2), (5, 3, 'B3', 1), (6, 1, 'B3', 1), (6, 2, 'A3', 1), (6, 3, 'G3', 1), (7, 1, 'A3', 1), (7, 2, 'G3', 1), (7, 3, 'E3', 1), (8, 1, 'F#3', 3)]
    sing(mx, 'vn', AUL, 'both', .40, -.32, a=.16, r=.6, wet=.44); sing(mx, 'oc', AUL, 'both', .13, .38, a=.05, r=.3, wet=.5); sing(mx, 'vcf', LOW, 'both', .36, .22, a=.14, r=.55, wet=.36)
    for i, (r0, r1, r2, r3) in enumerate(H):
        g = .24 + .012 * i
        pad(mx, 'cb', (r0,), 'both', i + 1, 3, g, (-.08,), hp=38); pad(mx, 'vc', (r1,), 'both', i + 1, 3, g * .8, (-.4,)); pad(mx, 'va', (r2, r3), 'both', i + 1, 3, .19, (.1, .4), a=.9); pad(mx, 'hns', (r2,), 'both', i + 1, 3, .10 + .012 * i, (.12,), a=1.0, wet=.5, far=.15)
        pluck(mx, 'both', i + 1, (r1, r2, r3, N.midi(r2) + 12, N.midi(r3) + 12), .22, .3, .5); step16(mx, 'both', i + 1, .30 + .01 * i)
    hit(mx, TIMP + 'Rolls/Timpani1_Roll_v5_rr1_Sum.wav', at('both', 7), .34, .1, .4, cut=span('both', 7, 1, 6), fade=.25, a=3.2)
    # ---- the top: her tune on every string there is, and the F sharp gone out of it
    def full(tune, sec, g=1.0, bar0=0):
        sing(mx, 'vnf', tune, sec, .50 * g, -.36, 1, bar0, a=.08, r=.5, wet=.42); sing(mx, 'vnf', tune, sec, .46 * g, -.12, 0, bar0, a=.08, r=.5, wet=.4)
        sing(mx, 'vaf', tune, sec, .22 * g, .22, 0, bar0, a=.1, r=.5, wet=.38); sing(mx, 'hn', tune, sec, .23 * g, .14, 0, bar0, a=.07, r=.45, wet=.5, far=.12)
    def under(sec, rows, g=1.0):
        for i, (r0, r1, r2, r3) in enumerate(rows):
            pad(mx, 'cb', (r0,), sec, i + 1, 3, .42 * g, (-.08,), a=.3, r=.7, hp=34); pad(mx, 'vcf', (N.midi(r0) + 12, r1), sec, i + 1, 3, .32 * g, (.25, .42), a=.3, r=.7); pad(mx, 'va', (r2, r3), sec, i + 1, 3, .18 * g, (.05, .35), a=.4, r=.8)
            hit(mx, BD % (5 if i % 2 else 6, 1 + i % 2), at(sec, i + 1), .42 * g, 0, .4); step16(mx, sec, i + 1, .42 * g); hit(mx, FD + 'HDrumS_HitMuted_v2_rr%d_Sum.wav' % (1 + i % 2), at(sec, i + 1, 2.5), .12 * g, -.3, .3)
            for j, n in enumerate((r1, r2, r3, N.midi(r2) + 12, N.midi(r3) + 12, N.midi(r2) + 12)): note(mx, 'harp', n, at(sec, i + 1, 1 + j * .5), None, .2 * g, .4 - .12 * j, .003, 1.2, .4)
    hit(mx, V + 'Percussion/gongHit_mf.wav', at('top1', 1), .22, .25, .5, fade=3.0, lp=3200)
    full(L1, 'top1'); under('top1', [('D2', 'D3', 'A3', 'F4'), ('C2', 'F3', 'A3', 'F4'), ('B1', 'D3', 'G3', 'D4'), ('Bb1', 'D3', 'F3', 'D4')])
    full(L2, 'top2', 1.04); under('top2', [('G1', 'D3', 'G3', 'D4'), ('A1', 'E3', 'A3', 'E4'), ('F2', 'C3', 'F3', 'C4'), ('Bb1', 'D3', 'F3', 'D4')], 1.03)
    #      the two bars again. This time she comes in
    IN = [(1, 1, 'D5', 2), (1, 3, 'A5', 1), (2, 1, 'G5', 2), (2, 3, 'F#5', 1)]
    sing(mx, 'solo', IN, 'comes', .52, .08, a=.05, r=.7, wet=.5); sing(mx, 'oc', IN, 'comes', .24, .36, a=.04, r=.5, wet=.55); sing(mx, 'flv', IN, 'comes', .26, -.2, a=.05, r=.5, wet=.5)
    under('comes', [('D2', 'D3', 'A3', 'F#4'), ('G1', 'D3', 'B3', 'G4')], .78)
    hit(mx, TIMP + 'Rolls/Timpani1_Roll_v5_rr1_Sum.wav', at('comes', 2), .5, .1, .4, cut=span('comes', 2, 1, 13), fade=.12, a=5.0)
    full(L3, 'top3', 1.12); under('top3', [('G1', 'D3', 'G3', 'D4'), ('C2', 'E3', 'G3', 'E4'), ('F2', 'C3', 'A3', 'F4'), ('A1', 'E3', 'A3', 'E4')], 1.1)
    hit(mx, V + 'Percussion/gongHit_mf.wav', at('top3', 4, 3) , .2, .3, .5, cut=3.0, rev=True, fade=.2)
    # ---- everybody stops
    hit(mx, BD % (6, 2), at('stop', 1), .5, 0, .5); knock(mx, at('stop', 2, 2.4), .44, .0, .12, .5)
    # ---- the last line. One breath, a held D, and the lamp
    sing(mx, 'rec', L4, 'last', .46, .03, wet=.44)
    note(mx, 'vc', 'D3', at('last', 1) - .3, span('last', 1, 1, 14), .15, -.3, 2.2, 1.5, .4); note(mx, 'cb', 'D2', at('last', 3), span('last', 3, 1, 8), .13, -.08, 2.0, 1.5, .3, hp=42)
    pad(mx, 'vc', ('G3',), 'last', 3, 6, .12, (.3,)); pad(mx, 'vc', ('A2', 'E3'), 'last', 5, 3, .15, (-.3, .3))
    pad(mx, 'vc', ('F#2', 'D3'), 'last', 6, 3, .17, (-.3, .3), a=.9); pad(mx, 'va', ('A3', 'D4'), 'last', 6, 3, .15, (.1, .4), a=.9); pad(mx, 'vn', ('F#5',), 'last', 6, 3, .07, (-.4,), a=1.2, wet=.6)
    pad(mx, 'vc', ('G2', 'D3'), 'last', 7, 2, .17, (-.3, .3), a=.7, r=.8); pad(mx, 'va', ('B3', 'D4'), 'last', 7, 2, .14, (.1, .4), a=.7, r=.8)
    note(mx, 'vc', 'A2', at('last', 7, 3), span('last', 7, 3, 1), .17, -.3, .3, .8, .36); note(mx, 'va', 'D4', at('last', 7, 3), span('last', 7, 3, 1), .13, .3, .3, .8, .36)
    pluck(mx, 'last', 2, ('A3', 'D4'), .2); pluck(mx, 'last', 4, ('G3', 'D4', 'B3'), .2); pluck(mx, 'last', 6, ('D3', 'A3', 'F#4', 'A4'), .24)
    # ---- after it: the strings come up under the D like a door opening, a scrap of her tune, and two knocks
    rise = lambda u: .35 + .75 * math.sin(math.pi * min(1, u) ** .75)
    L = span('last', 8, 1, 18)
    for nm, n, g, p in (('cb', 'D2', .24, -.08), ('vc', 'D3', .22, -.35), ('vc', 'A3', .18, .3), ('va', 'D4', .16, .1), ('va', 'F#4', .17, .4), ('vn', 'A4', .13, -.3), ('vn', 'F#5', .11, -.45), ('vn', 'D5', .10, -.1)):
        note(mx, nm, n, at('last', 8) - .2, L, g, p, 3.2, 4.0, .5, shape=rise)
    note(mx, 'glass', 'D6', at('last', 8, 2), L * .7, .035, .4, 4.0, 4.0, .6, .3)
    pluck(mx, 'last', 8, ('D3', 'A3', 'D4', 'F#4', 'A4', 'D5'), .22, .3, .5)
    for b, n, d in ((1, 'A5', 2), (2, 'G5', 1.5), (2.5, 'F#5', 1.5), (3, 'E5', 3), (4, 'D5', 4)):
        bb, bt = int(b), 1 + (b - int(b)) * 3
        note(mx, 'solo', n, at('after', bb, bt), span('after', bb, bt, d), .25, .12, .25, 1.0 if n != 'D5' else 3.0, .55, .12)
    knock(mx, at('after', 5, 2), .30, -.05, .2, .55)
    return mx

def voice():
    """Lisuna singing on the beach, as Jessie recorded it. Each line comes in the breath before the instruments take it up;
    in the last line she is with them. Only level, a little low cut and the room are changed: no tuning."""
    mx = Mix(END + 8); D = os.path.join(REPO, 'game', 'audio', 'voice', 'lisuna', 'lisuna_last_%s.mp3')
    def say(k, t, a=0.0, b=None, g=1.0, pan=0.0):
        x = N.decode(D % k, trim=False)[int(a * SR):None if b is None else int(b * SR)]; y = N.filt(x, 'high', 130)
        want = 10 ** (-23 / 20); e = np.sqrt((y[np.abs(y).max(axis=1) > .02] ** 2).mean()); y = y * (want / e) * g * N.env(len(y), .03, .12)[:, None]
        mx.put(y, t, 1.0, pan, .30, .10)
    say('16', at('line1', 1) - 3.95)                                # Kesa, kesa. Taaren thotatha
    say('17', at('line2', 1) - 4.35)                                # Roma, roma. Ne sira evaltha
    say('18', at('line3', 1) - 4.55)                                # Hoka, hoka. Humei aikotha
    say('19', at('last', 1) - .15, 0, 2.15, 1.1)                    # Ulun ensu
    say('19', at('last', 3) - .85, 2.35, 4.75, 1.1)                 # Tamoki tole
    say('19', at('last', 5, 3) - .25, 5.45, 9.0, 1.1)               # Ne aulin rosnunontha
    return mx

def room(mx):
    if N.ROOM is None: N.ROOM, N.DISTANCE = N.impulse(2.9, 4200, 7), N.impulse(5.2, 1900, 11)
    return N.filt(mx.dry + N.conv(mx.wet, N.ROOM) * .55 + N.conv(mx.far, N.DISTANCE) * .7 + N.filt(mx.far, 'low', 2600) * .25, 'high', 30)

# how loud each part is, in dB against how it was written: small at first, everything at the top, almost nothing for the last line
RIDE = [('intro', 1, -1.0), ('line1', 1, -5.0), ('line2', 1, -4.5), ('line3', 1, -3.5), ('line3', 4, -2.0), ('hers', 1, -3.5), ('hers', 8, -1.5), ('both', 1, -1.0), ('both', 8, 1.0),
        ('top1', 1, 1.6), ('top2', 3, 2.0), ('comes', 1, .5), ('comes', 2, 1.5), ('top3', 1, 2.6), ('top3', 4, 3.0), ('stop', 1, 1.0), ('last', 1, -5.0), ('last', 5, -4.5), ('last', 6, -3.0), ('last', 8, -1.0), ('after', 1, -.5), ('after', 6, -1.0)]
def ride(n): return 10 ** (np.interp(np.arange(n) / SR, [at(s, b) for s, b, _ in RIDE], [g for _, _, g in RIDE]) / 20)[:, None]

def limiter(y, ceil=10 ** (-1.5 / 20)):
    e = np.abs(y).max(axis=1); want = np.minimum(1, ceil / np.maximum(e, 1e-9)); g = np.empty_like(want); cur = 1.0; rel = math.exp(-1 / (.25 * SR))
    for i in range(len(want) - 1, -1, -1): cur = want[i] if want[i] < cur else cur * rel + (1 - rel) * want[i]; g[i] = cur
    return g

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
    n = int((END + 1.5) * SR); m = room(music())[:n]; m *= ride(n); v = room(voice())[:n]
    gain = 10 ** ((-19.5 - N.lufs(m)) / 20); m *= gain; g = limiter(m); print('limiter: most %.1f dB, over 1 dB for %.1f s' % (-20 * math.log10(g.min()), (g < .89).sum() / SR)); m *= g[:, None]; v = v * 1.18
    cut = int(SPLIT * SR); files = {}
    files['carry'] = save(fade(m[:cut], 0, 1.2), os.path.join(OUT, 'carry.m4a'), 'I’ll Bring the Light (the way home)')
    files['light'] = save(fade(m[cut:], .25, 3.0), os.path.join(OUT, 'light.m4a'), 'I’ll Bring the Light (the last line)')
    files['carry-voice'] = save(fade(v[:cut], 0, .6), os.path.join(OUT, 'carry-voice.m4a'), 'I’ll Bring the Light (her voice, the way home)', '96k')
    files['light-voice'] = save(fade(v[cut:], .02, 3.0), os.path.join(OUT, 'light-voice.m4a'), 'I’ll Bring the Light (her voice, the last line)', '96k')
    marks = {s: round(float(EDGE[START[s] - 1]), 2) for s in START}
    json.dump({'title': 'I’ll Bring the Light', 'about': 'The song of The Last Line, rendered by tools/music/render-last-line.py. Starts when Lisuna lifts Aulinai; nothing plays on the beach.',
               'sources': {'vsco': 'https://github.com/sgossner/VSCO-2-CE (CC0 1.0)', 'vcsl': 'https://github.com/sgossner/VCSL (CC0 1.0)', 'voice': 'game/audio/voice/lisuna/lisuna_last_16 to 19 (Jessie’s recordings)'},
               'sections': marks, 'split': round(SPLIT, 3), 'cues': files, 'samples': {k: N.USED[k] for k in sorted(N.USED)}}, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    # to listen to: the whole of it, a little louder than the game plays it
    for nm, y in (('with-her-voice', m + v), ('instruments-only', m)):
        k = 10 ** ((-16.5 - N.lufs(y)) / 20); y = y * k; y *= limiter(y, 10 ** (-1 / 20))[:, None]
        print(save(fade(y, 0, 3.5), os.path.join(SAMPLES, 'listen', 'Ill-Bring-the-Light-' + nm + '.mp3'), 'I’ll Bring the Light' + (' (instruments only)' if 'only' in nm else '')))
    np.save(os.path.join(SAMPLES, 'listen', 'm.npy'), m.astype(np.float32)); np.save(os.path.join(SAMPLES, 'listen', 'v.npy'), v.astype(np.float32))
    for k, f in files.items(): print(k, f['seconds'], f['lufs'], f['peak'], f['bytes'])
    print(marks, len(N.USED), 'samples')
