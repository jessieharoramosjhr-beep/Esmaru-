#!/usr/bin/env python3
"""Castilian spelled out by sound, for ElevenLabs, with the same key as the Keilan sheets (ah eh ee oh oo).

    python3 tools/scripts/castilian_sound.py "¿Y a ti qué te importa?"     one line
    python3 tools/scripts/castilian_sound.py --sheets                      a castilian-sounds.md beside every script that
                                                                           has Castilian in its dialogue.md but no sheet

Jessie, 23 Dec 2026: "For the Castilian lines, can you also sound them out phonetically?" The sound is the Spanish of
Castile that Mateo's recorded takes already have: c before e/i and z are "th" as in thin, j is a rough h, ll is y, v is b
[G: 1400s Castilian still said z closer to "ts" and x as "sh"; the game keeps one voice for him]. CAPITALS are the syllable
that is leaned on. Spanish spelling is regular, so the rules below cover it: accents, diphthongs, gue/gui/que/qui, silent h.
"""
import os, re, sys

V = {'a': 'ah', 'e': 'eh', 'i': 'ee', 'o': 'oh', 'u': 'oo'}
ACC = dict(zip('áéíóú', 'aeiou'))
FALL = {'ai': 'eye', 'ei': 'ay', 'oi': 'oy', 'au': 'ow'}
WEAK = set('el la los las lo le les de del al a y e o u que me te se nos os en un una con por para si mi tu su mis tus sus no ni pues es ya'.split())
# Names the Spanish spelling rules get wrong. Arkaitz is Basque: tz is ts, and ai with a consonant after it read as "KYETTH".
NAMES = {'arkaitz': 'ahr-KITES'}
ONSET = {a + b for a in 'pbkgf' for b in 'rl'} | {'tr', 'dr'}


def phones(w):
    """A word as sounds: vowels as (letter, stressed), consonants as strings."""
    out, i = [], 0
    while i < len(w):
        c, n = w[i], w[i + 1:i + 2]
        plain = ACC.get(n, n)
        if c in ACC: out.append((ACC[c], True))
        elif c == 'ü': out.append(('u', False))
        elif c in V: out.append((c, False))
        elif c == 'y': out.append(('i', False) if i == len(w) - 1 else 'y')
        elif w[i:i + 2] == 'ch': out.append('ch'); i += 1
        elif w[i:i + 2] == 'll': out.append('y'); i += 1
        elif w[i:i + 2] == 'rr': out.append('rr'); i += 1
        elif c == 'q': out.append('k'); i += 1
        elif c == 'g' and n == 'u' and ACC.get(w[i + 2:i + 3], w[i + 2:i + 3]) in ('e', 'i'): out.append('g'); i += 1
        elif c == 'c': out.append('th' if plain in ('e', 'i') else 'k')
        elif c == 'g': out.append('h' if plain in ('e', 'i') else 'g')
        elif c == 'h': pass
        elif c == 'r': out.append('rr' if i == 0 else 'r')
        else: out.append({'z': 'th', 'j': 'h', 'v': 'b', 'ñ': 'ny', 'x': 'ks'}.get(c, c))
        i += 1
    return out


def syllables(w):
    ph = phones(w); cores, i = [], 0                       # the vowels first: strong ones alone, weak ones lean on a neighbour
    while i < len(ph):
        if isinstance(ph[i], str): i += 1; continue
        j = i; group = [ph[i]]
        while j + 1 < len(ph) and not isinstance(ph[j + 1], str) and len(group) < 3:
            a, b = ph[j], ph[j + 1]
            weak = lambda v: v[0] in 'iu' and not v[1]
            if not (weak(a) or weak(b)) or (weak(b) and len(group) == 2 and not weak(group[0])): break
            group.append(b); j += 1
        cores.append((i, j, group)); i = j + 1
    out = []
    for k, (i, j, g) in enumerate(cores):
        start = 0 if k == 0 else out[-1]['next']
        end = cores[k + 1][0] if k + 1 < len(cores) else len(ph)
        between = ph[j + 1:end]
        if k + 1 == len(cores): cut = len(between)
        elif len(between) >= 2: cut = len(between) - (2 if between[-2] + between[-1] in ONSET else 1)
        else: cut = 0
        out.append({'on': ''.join(ph[start:i]), 'v': g, 'coda': between[:cut], 'next': j + 1 + cut, 'st': any(v[1] for v in g)})
    return out


def spell(s):
    v = [x[0] for x in s['v']]; on = s['on']; body = ''
    if len(v) >= 2 and v[0] in 'iu' and not s['v'][0][1]:   # a glide: ia = yah, ue = weh
        glide = 'y' if v[0] == 'i' else 'w'
        on = on if glide == 'y' and on.endswith('y') else on + glide; v = v[1:]
    if len(v) == 2 and ''.join(v) in FALL: body = FALL[''.join(v)]
    else: body = '-'.join(V[x] for x in v)
    if body == 'eye' and on: body = 'ye'                      # kye, not keye; after a y, yye reads badly, so keep eye
    if body == 'ye' and on.endswith('y'): on, body = on, 'eye'
    if on == 'g' and body[0] in 'ea': on = 'gh' if body[0] == 'e' else on   # never the English "gee"
    coda = ''.join('ss' if c == 's' else c for c in s['coda'])
    return on + body + coda


def word(w):
    low = w.lower()
    if low in NAMES: return NAMES[low]
    syl = syllables(low)
    if not syl: return w
    if not any(s['st'] for s in syl) and low not in WEAK:
        if len(syl) == 1: pass
        elif low[-1] in 'aeiouns': syl[-2]['st'] = True
        else: syl[-1]['st'] = True
    return '-'.join(spell(s).upper() if s['st'] else spell(s) for s in syl)


def sound(text):
    """A whole line. Words in {braces} are already spelled by sound (Keilan) and stay as they are."""
    out = []
    for i, bit in enumerate(re.split(r'\{([^}]*)\}', text)):
        out.append(bit if i % 2 else re.sub(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+", lambda m: word(m[0]), re.sub('[¿¡«»]', '', bit)))
    return re.sub(r'\s+', ' ', ''.join(out)).strip()


KEY = ('How it reads. ah as in father, eh as in bed, ee as in see, oh as in go, oo as in moon, eye as in eye, ay as in day, ow as in cow, '
       'oy as in boy, th as in thin. h is rough, at the back of the throat (Scottish “loch”). rr is rolled, a single r is one quick tap. CAPITALS are the '
       'syllable to lean on, not a shout.')
TRY = ('Set the language to Spanish and try the real spelling first: the voice already knows Spanish, and sounded-out text can pull it toward an '
       'English accent. When a word comes out wrong, swap in the sounded-out version of that word, or of the whole line.')
SPANISH = re.compile(r'[¿¡áéíóúñ]|\b(el|la|los|las|de|que|no|un|una|es|se|lo|me|te|y|con|por|para|mi|tu|su|está|hay|al)\b', re.I)


def sheets(root='docs/scripts'):
    made = []
    for d, _, fs in os.walk(root):
        if 'dialogue.md' not in fs or 'elevenlabs.md' in fs: continue
        rows = []
        for l in open(d + '/dialogue.md', encoding='utf8'):
            c = [x.strip() for x in l.strip().strip('|').split('|')]
            if len(c) < 4 or c[0] in ('Cue', '') or set(c[0]) <= set('-: '): continue
            rows.append(c)
        yield d, [c for c in rows if not c[2].startswith('*(') and (SPANISH.search(c[2]) or c[2] and 'Keilan' not in c[2] and sound(c[2]).lower() != c[2].lower() and not re.search(r'pending|Music|sound', c[2], re.I))]


def sheet(d, rows):
    title = open(d + '/dialogue.md', encoding='utf8').readline().strip('# \n').split('·')[0].strip()
    out = [f'# {title} · the Castilian, sounded out', '', TRY, '', KEY, '',
           'Paste one column or the other into Eleven v3. The direction is for you; put a word or two of it in [square brackets] in front if you want it acted.', '']
    who = []
    for c in rows:
        if c[1] not in who: who.append(c[1])
    for w in who:
        out += [f'## {w}', '', '| Cue | Spanish | Sounded out | What it means | Direction |', '|---|---|---|---|---|']
        for c in rows:
            if c[1] != w: continue
            out.append(f"| {c[0]} | {c[2]} | {sound(c[2])} | {c[3]} | {c[4] if len(c) > 4 else ''} |")
        out.append('')
    out += ['Made with `python3 tools/scripts/castilian_sound.py --sheets` from `dialogue.md`. Change the words there, then run it again.', '']
    open(d + '/castilian-sounds.md', 'w', encoding='utf8').write('\n'.join(out)); return len(rows)


if __name__ == '__main__':
    if sys.argv[1:2] == ['--sheets']:
        for d, rows in sheets():
            if rows: print(d, sheet(d, rows))
    else:
        for t in sys.argv[1:]: print(sound(t))
