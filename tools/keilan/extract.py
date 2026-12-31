#!/usr/bin/env python3
"""Rebuild tools/keilan/lexicon.json from the repo's own Keilan sources.

Sources (all in the repo, nothing invented here):
  - docs/briefs/Esmaru-v1.10-Language-Brief.pdf  dictionary table (Keilan column), songs, prayer, phrases
  - source/main/011-phase-2c-v54-the-face-scan.js  KEILAN72: lexicon, names, phrases, chatter, record
  - source/main/049-creator-life-v120-5.js  keilanAdd: the brief's newer words, as the game teaches them
  - any other source/main module that adds words to KEILAN72 (WORDS108 and the like)
Each word also gets a class (verb, noun, person, animal, adjective, adverb, number, question, pronoun, particle), which the
sentence check needs. The class comes from the word's place in the brief's table, which is laid out by kind, then from the
game's own "pos", then from KINDS below.
Needs pdftotext (poppler). Run from the repo root:  python3 tools/keilan/extract.py
"""
import glob, json, re, subprocess, sys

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
code = open(SRC, encoding='utf8').read()
d, _ = json.JSONDecoder().raw_decode(code[code.index('const KEILAN72=') + len('const KEILAN72='):])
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

# 3b. Newer words: the brief's 1.1 additions as the game holds them, and every module that adds to KEILAN72.
pos = {x['w'].lower(): x.get('pos') for x in d['lexicon']}
late = open('source/main/049-creator-life-v120-5.js', encoding='utf8').read()
for key in ('"keilanAdd":', '"learn":'):   # the 242 everyday words, then the crafting and update-note words
    more, _ = json.JSONDecoder().raw_decode(late[late.index(key) + len(key):])
    for x in more:
        add(x['w'], x['gloss'], 'brief 1.1 words (049)')
for f in sorted(glob.glob('source/main/*.js')):
    t = open(f, encoding='utf8').read()
    if 'KEILAN72.lexicon.push' not in t: continue
    for m in re.finditer(r"\{ ?w: ?'([a-z]+)', gloss: ?'((?:[^'\\\\]|\\\\.)*)'(?:[^{}]*?pos: ?'([a-z]+)')?", t):
        add(m.group(1), m.group(2).replace("\\'", "'"), 'game: ' + f.split('/')[-1]); pos.setdefault(m.group(1), m.group(3))

# 3c. What kind of word each one is. The brief's table runs: small words, people, body, nature, things, verbs, qualities, numbers.
order = [w for w in (re.split(r'\s{2,}', l.strip())[1:2] or [''] for l in text[start:].split('\n')) for w in w if re.fullmatch('[a-z]+', w or '')]
at = {w: i for i, w in reversed(list(enumerate(order)))}
RANGES = [('person', 'talo', 'reerun'), ('noun', 'keske', 'sise'), ('noun', 'kaavi', 'silvel'), ('animal', 'tove', 'tolesaa'),
          ('noun', 'anai', 'kenau'), ('verb', 'aa', 'vaumi'), ('adjective', 'kehi', 'vimo'), ('number', 'aan', 'tauvel')]
KINDS = {
    'pronoun': 'ne si ta nasi nera sile tale', 'question': 'hai hen voi kaun hensi kaivo',
    'number': 'aan tavi meis kathu ilma ilmaan ilmatavi ilmameis ilmakathu tavilma kathilma ilmilma ilmilmakathu tauvel meisilma',
    'adverb': 'tesa kosa kauthes leve huthin meirin teku tekaavi titoi rimankul nerethu eto ethonluu sailautho ilu tekuve olvunki venaki humeisa thara tihun thethel tutho sika',
    'particle': 'te ko le osi momau kei veiso ma ena mana huse temes olsu thinlis muvi hutha mokis thonku kura',
    'verb': 'kithanoma temi vailo vaanakaala aumi kaumi kemau selii ethun rarel thukin thosus hunsoin thamo vaise molnoma kitheke hula nelve lakesu sauli sove sunu vaana kitha elakuthe humeitole',
    'adjective': 'kaalan saulin tiru musen silvu keivu', 'animal': 'malno', 'noun': 'sela molu sanu tovel kaimoni vastan vastakitha thamei tamensu solvas lamul hisnehi thohiiri atel sesu reivohe velthe natau elakumo lisukumo samelkumo vaanalamul likikivo keremikehel keremitamo raholiki',
    'person': 'kastila keilan ruukan kulenotan'}
KIND_OF = {w: k for k, ws in KINDS.items() for w in ws.split()}
def kind(w):
    if w in KIND_OF: return KIND_OF[w]
    for k, a, b in RANGES:
        if w in at and at.get(a, 1e9) <= at[w] <= at.get(b, -1): return k
    p = pos.get(w)
    if p in ('verb', 'adjective', 'adverb', 'pronoun', 'number', 'particle'): return p
    g = words[w]['gloss']
    if re.search(r'lizard|rat$|dove|tortoise|seal|auk|goat|pig|reedhen|hare|shearwater|crane|wolf|lynx|viper|centipede|aurochs|owl|vulture|eagle|limpet|urchin|horse|turtle|deer', g): return 'animal'
    if w.endswith('tan') or re.search(r'\bone who|person|people|partner|someone|child', g): return 'person'
    if g.startswith('to ') : return 'verb'
    if p == 'adj': return 'adjective'
    return 'noun'
for w in words: words[w]['kind'] = kind(w)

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
