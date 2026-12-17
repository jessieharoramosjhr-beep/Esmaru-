#!/usr/bin/env python3
"""Rebuild tools/keilan/lexicon.json from the repo's own Keilan sources.

Sources (all in the repo, nothing invented here):
  - docs/briefs/Esmaru-v1.10-Language-Brief.pdf  dictionary table (Keilan column), songs, prayer, phrases
  - source/main/011-phase-2c-v54-the-face-scan.js  KEILAN72: lexicon, names, phrases, chatter, record
Needs pdftotext (poppler). Run from the repo root:  python3 tools/keilan/extract.py
"""
import json, re, subprocess, sys

BRIEF = 'docs/briefs/Esmaru-v1.10-Language-Brief.pdf'
SRC = 'source/main/011-phase-2c-v54-the-face-scan.js'

words = {}      # root -> {"gloss":..., "src":...}
attested = {}   # surface form -> source (whole forms seen in game text)

def add(w, gloss, src):
    w = w.strip().lower()
    if re.fullmatch(r"[a-z]+", w) and w not in words:
        words[w] = {"gloss": gloss, "src": src}

def toks(s):
    return re.findall(r"[A-Za-z]+", s)

# 1. Dictionary table in the brief: meaning, then the Keilan column.
text = subprocess.run(['pdftotext', '-layout', BRIEF, '-'], capture_output=True, text=True, check=True).stdout
start = text.index('Dictionary: the same 346 meanings')
for line in text[start:].split('\n'):
    parts = re.split(r'\s{2,}', line.strip())
    if len(parts) >= 4 and re.fullmatch(r"[a-z]+", parts[1]):
        add(parts[1], parts[0], 'brief dictionary')

# 2. Keilan sections of the brief (phrases, proverbs, song, prayer, insults, curses).
a = text.index('Keilan, grown'); b = a + re.search(r'\n\s*Bigbaka\s*\n\s*The creole of the quarters', text[a:]).start()
section = text[a:b]
for line in section.split('\n'):
    # In pdftotext -layout output a Keilan line has exactly one leading space; its English gloss has two or more.
    if line.startswith(' ') and not line.startswith('  '):
        for t in toks(line):
            attested.setdefault(t.lower(), 'brief phrases')

# 2b. The brief's own "Keilan" list of culture words, particles and word-builders (last page).
m = re.search(r'\nKeilan\s*\n(keila hearth.*?)(?:\n\s*\n|\nBigbaka|\nVaana)', text, re.S)
if m:
    for entry in re.sub(r'\s+', ' ', m.group(1)).split(' · '):
        bits = entry.strip().split(' ', 1)
        if bits and re.fullmatch(r"[a-z]+", bits[0]):
            add(bits[0], bits[1] if len(bits) > 1 else '', 'brief Keilan culture words')

# 3. KEILAN72 in the game source.
line = open(SRC, encoding='utf8').read().split('\n')[2593]
d = json.loads(line[line.index('{'):line.rindex('}') + 1])
for x in d['lexicon']:
    add(x['w'], x.get('gloss', ''), 'KEILAN72 lexicon')
names = {}
for k, v in d['names'].items():
    names[v['esen']] = k
for section_name in ('phrases', 'chatter', 'record'):
    for p in d[section_name]:
        for w in p['words']:
            attested.setdefault(w['f'].lower(), 'KEILAN72 ' + section_name)
            if w.get('lemma') and not w['lemma'][0].isupper():
                add(w['lemma'], '', 'KEILAN72 ' + section_name)
for t in toks(d['grammar'].get('questions', '') + ' ' + d['grammar'].get('commands', '')):
    pass

# 4. Fixed pieces of grammar.
grammar = {
    "tense": {"il": "past", "on": "future"},
    "evidence": {"tha": "I saw it myself", "sen": "I was told", "ka": "I worked it out", "ruu": "carried: custom, the dead"},
    "question": "ne",
    "case": {"n": "of", "sa": "at, in", "ki": "toward", "ve": "from", "ra": "with, by, told by"},
    "plural": "li",
    "numerals": ["aan", "tavi", "meis", "kathu", "ilma", "ilmaan", "ilmatavi", "ilmameis", "ilmakathu", "tavilma", "kathilma", "ilmilma", "ilmilmakathu", "tauvel", "meisilma"],
    "sounds": {"consonants": ["m", "n", "t", "k", "s", "h", "v", "l", "r", "th"], "vowels": ["a", "e", "i", "o", "u", "aa", "ee", "ii", "oo", "uu", "ai", "ei", "au", "oi"]},
}
out = {"generated_by": "tools/keilan/extract.py", "words": words, "attested": attested, "names": names, "grammar": grammar}
json.dump(out, open('tools/keilan/lexicon.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(words), 'words,', len(attested), 'attested forms,', len(names), 'names')
