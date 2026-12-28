"""Keilan spelled out by sound, for ElevenLabs: say('Ne silotha.') -> 'Neh see-loh-thah.'

The same spelling Jessie's recorded takes were made with (docs/scripts/lisuna/day-01/a-place-at-supper/elevenlabs.md):
a ah, e eh, i ee, o oh, u oo; doubled vowels held (aah, eeh, ooh); ai eye, ei ay, au ow, oi oy; th as in thin.
Run it alone to check it against every pair already in that sheet:  python3 tools/scripts/say.py
"""
import re, sys

ONE = {'a': 'ah', 'e': 'eh', 'i': 'ee', 'o': 'oh', 'u': 'oo'}
TWO = {'aa': 'aah', 'ee': 'eeh', 'ii': 'eeh', 'oo': 'ooh', 'uu': 'ooh', 'ai': 'eye', 'ei': 'ay', 'au': 'ow', 'oi': 'oy'}
WHOLE = {'hain': 'hine', 'mauhas': 'mau-hahs'}   # spellings the voice gets right only this way
NUC = '|'.join(TWO) + '|[aeiou]'


def syllables(w):
    parts = [('v', m.group(1)) if m.group(1) else ('c', m.group(2)) for m in re.finditer(f'({NUC})|(th|.)', w)]
    out, onset, i = [], '', 0
    while i < len(parts):
        if parts[i][0] == 'c':
            onset += parts[i][1]; i += 1; continue
        nucleus, j = parts[i][1], i + 1
        while j < len(parts) and parts[j][0] == 'c':
            j += 1
        run = [p[1] for p in parts[i + 1:j]]
        coda = run if j == len(parts) else run[:-1]        # the last consonant opens the next syllable
        out.append((onset, nucleus, ''.join(coda)))
        onset = '' if j == len(parts) or not run else run[-1]
        i = j
    return out


def word(w):
    low = w.lower()
    if low in WHOLE:
        s = WHOLE[low]
    else:
        bits = []
        for onset, n, coda in syllables(low):
            v = TWO.get(n) or ONE[n]
            if n == 'ai' and onset:
                v = 'ye'
            if n in ONE and coda:                          # seen, thool: ee and oo stay whole before a consonant
                v = ONE[n]
            bits.append(onset + v + coda)
        s = '-'.join(bits)
    return s[0].upper() + s[1:] if w[0].isupper() else s


def say(text):
    return re.sub(r"[A-Za-z]+", lambda m: word(m.group(0)), text)


IPA = {'aa': 'aː', 'ee': 'eː', 'ii': 'iː', 'oo': 'oː', 'uu': 'uː', 'th': 'θ', 'r': 'ɾ', 'y': 'j', 'sh': 'ʃ', 'ch': 'tʃ'}


def ipa(w):
    """One word in the sounds of the International Phonetic Alphabet, between slashes, as Eleven v4 reads them. The weight falls where
    voice_script.py says it does: second to last, or last when that one is held or is ai, ei, au or oi."""
    ss = syllables(w.lower()); k = len(ss) - 1 if len(ss[-1][1]) == 2 or len(ss) == 1 else len(ss) - 2
    put = lambda t: re.sub('aa|ee|ii|oo|uu|th|sh|ch|[ry]', lambda m: IPA[m.group(0)], t)
    return '/' + ''.join(('ˈ' if i == k and len(ss) > 1 else '') + put(o) + put(n) + put(c) for i, (o, n, c) in enumerate(ss)) + '/'


if __name__ == '__main__':
    bad = n = 0
    norm = lambda t: re.sub(r'\[[^\]]*\]|[^a-z ]', '', t.lower().replace('-', '')).split()
    for f in sys.argv[1:] or ['docs/scripts/lisuna/day-01/a-place-at-supper/elevenlabs.md']:
        for row in open(f, encoding='utf8'):
            c = [x.strip() for x in row.split('|')]
            if len(c) > 7 and c[1].startswith('`') and c[5]:
                n += 1
                a, b = norm(say(c[5])), norm(c[2])
                if a != b:
                    bad += 1; print(c[1], [(x, y) for x, y in zip(a, b) if x != y])
    print(n, 'lines,', bad, 'spelled differently')
