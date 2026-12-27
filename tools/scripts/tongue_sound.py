"""Saro, Tálo and Hiromb spelled out by sound, for ElevenLabs: say('Saro', 'Ndoli baa?') -> 'Ndoh-lee baah?'

The same key as say.py (Keilan), so every sheet reads alike: a ah, e eh, i ee, o oh, u oo; doubled vowels held (aah).
Hiromb's ë is a short uh. Tálo's tones cannot be written in a paste text: the sheet says which syllables are high instead.
  python3 tools/scripts/tongue_sound.py Saro "Mi ngirimbuu."
"""
import re, sys, unicodedata

ONE = {'a': 'ah', 'e': 'eh', 'i': 'ee', 'o': 'oh', 'u': 'oo', 'ë': 'uh'}
TWO = {'aa': 'aah', 'ee': 'eeh', 'ii': 'eeh', 'oo': 'ooh', 'uu': 'ooh'}
JOINED = {'Saro': 'mb|nd|ng|nj|ny', 'Tálo': 'gb|kp', 'Hiromb': 'ng'}


def flat(w):   # tone marks off, ë kept
    return ''.join(c for c in unicodedata.normalize('NFD', w.replace('ë', '\0')) if not unicodedata.combining(c)).replace('\0', 'ë')


def word(tongue, w):
    low, bits, onset = flat(w.lower()), [], ''
    for v, c in re.findall(rf"(aa|ee|ii|oo|uu|[aeiouë])|({JOINED[tongue]}|.)", low):
        if v: bits.append(onset + (TWO.get(v) or ONE[v])); onset = ''
        else: onset += c
        if c and bits and len(onset) > len(c):      # two consonants meet: the first closes the syllable before
            bits[-1] += onset[:-len(c)]; onset = c
    if onset and bits: bits[-1] += onset
    s = '-'.join(bits) or ('n' if low == 'n' else low)
    return s[0].upper() + s[1:] if w[0].isupper() else s


def say(tongue, text):
    return re.sub(r"[^\W\d_]+", lambda m: word(tongue, m[0]), unicodedata.normalize('NFC', text))


def high(text):
    """Tálo: the syllables to lift, for the note beside the line."""
    return [w for w in re.findall(r"[^\W\d_]+", unicodedata.normalize('NFC', text)) if re.search('[áéíóú]', w)]


if __name__ == '__main__':
    for t in sys.argv[2:]: print(say(sys.argv[1], t))
