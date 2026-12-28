#!/usr/bin/env python3
"""One mission in, one voice-over package out: the Word script, the ElevenLabs lines laid out for a phone, README.md, dialogue.md and elevenlabs.md.

Jessie, 23 Dec 2026: "get the scripts formatted for the other missions that don't have scripts yet ... don't put it all in
one document, separate it so that I can do the voiceovers on separate occasions."
Same layout as A Place at Supper, whose Word file supplies the styles. A mission is tools/scripts/missions/NAME.py; copy
one to start another. Keilan is spelled out by sound by say.py; run every line through tools/keilan/check.cjs first:
  python3 tools/scripts/voice_script.py NAME            build
  python3 tools/scripts/voice_script.py NAME --lines    print "Keilan | English", for check.cjs --sentences --file
Pictures are captures named in the mission file, read from $SHOTS (a folder outside the repo) and embedded in the Word file.
"""
import copy, io, os, re, sys
sys.dont_write_bytecode = True
import docx
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Emu, Pt, RGBColor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from say import say, syllables
import castilian_sound as castilian
import tongue_sound as tongue
TONGUES = ('Keilan', 'Saro', 'Tálo', 'Hiromb')   # the game's own languages: all are spelled by sound in the paste text
ROOT = os.path.dirname(os.path.dirname(HERE))
TEMPLATE = ROOT + '/docs/scripts/lisuna/day-01/a-place-at-supper/Esmaru_A_Place_at_Supper_Playable_Scene_and_Voice_Lines.docx'
STYLE = dict(kick='Section Kicker', title='Title', sub='Subtitle', h='Heading 1', h2='Heading 2', n='Small Note', p='Normal', d='Direction')


class Mission:
    """What a mission file talks to. M.lines holds every voice line once, by file name."""
    def __init__(self):
        self.body, self.lines, self.voices, self.keilan_notes, self.new_words, self.sec = [], {}, {}, [], [], 0
        self.act, self.takes, self.wait, self.setup, self.sounds, self.phone_sub, self.order, self.board, self.build = {}, {}, {}, [], [], '', [], [], []   # see ACTED, takes(), and copy_page.py; board: a storyboard with no pictures yet; build: word_file()

    def line(self, id, who, keilan, english, tag, how, literal='', note='', under='Free', lang='Keilan', folder=None, optional=False, recorded=False, cue='', joined=False, say=''):
        self.lines[id] = dict(id=id, who=who, keilan=keilan, english=english, tag=tag, how=how, literal=literal, note=note or tag, under=under,
                              lang=lang, folder=folder or {'ralena': 'ralena-ptsd'}.get(who.lower(), who.lower()), optional=optional, recorded=recorded, cue=cue, joined=joined,
                              say=say or tag)

    def L(self, rows, **common):
        """Lines in short form, one per row: id | who | Keilan | English | tag | how to say it | word for word | note | flags.
        The note is what the script shows beside the name. Flags: optional, recorded, joined (the game puts this sentence together from pieces), lang=..., under=..., folder=...,
        say=... (separated by ;). say is the bracketed tag that goes in the paste text, when the scene direction in `tag` is not something a voice can act."""
        for row in rows.strip().splitlines():
            if not row.strip(): continue
            c = [x.strip() for x in row.split('|')] + [''] * 9
            extra = dict(common)
            for f in filter(None, (x.strip() for x in c[8].split(';'))):
                k, eq, v = f.partition('='); extra[k] = v if eq else True
            self.line(*c[:8], **extra)

    def add(self, kind, text): self.body.append((kind, text))
    def h(self, t): self.sec += 1; self.add('h', f'{self.sec}. {t}')
    def h2(self, t): self.add('h2', t)
    def cue(self, id, t): self.last = id; self.add('n', f'GAMEPLAY CUE {id} — ||{t}')
    def shot(self, id, t): self.add('n', f'DIRECTOR {id} — ||{t}')
    def note(self, t): self.add('n', t)
    def d(self, t): self.add('d', t)
    def p(self, t): self.add('p', t)
    def say(self, *ids):
        for i in ids:
            self.lines[i]['cue'] = self.lines[i]['cue'] or getattr(self, 'last', '')
            self.add('say', i)


# An audio tag has to describe something you can HEAR. ElevenLabs' v3 prompting guide has an "enhance" prompt whose rule
# is that a tag must describe something auditory, and it rules out things like [standing] or [music] (found by search,
# 24 Dec 2026; elevenlabs.io could not be opened from here). A tag that names what a person is doing or where they are
# gets read as words or ignored, and that staging belongs in the screenplay instead. These are the words that gave the
# game away in the first pass.
NOT_HEARD = re.compile(r'\b(walk\w*|look\w*|turn\w*|stand\w*|sit\w*|reach\w*|sniff\w*|cutting|working|hands?|arms?|shoulder|behind|'
                       r'chamber|distance|daylight|path|mission|scene|man|woman|girl|salesman|italian|time)\b')


def spoken_tag(l):
    """The bracketed direction that goes in front of the paste text, and nothing a voice cannot act."""
    return ' '.join(l['say'].split())


def check_tags(M):
    """Warn about a paste tag that is long or that describes something nobody can hear."""
    bad = []
    for l in M.lines.values():
        if l['recorded'] or l.get('act'): continue
        t = spoken_tag(l)
        why = []
        if len(t.split()) > 6: why.append('%d words' % len(t.split()))
        m = NOT_HEARD.search(t.lower())
        if m: why.append('"%s" is not a sound' % m.group(0))
        if why: bad.append('  %-22s [%s] - %s' % (l['id'], t, ', '.join(why)))
    if bad: print('audio tags to tighten (say=... in the mission file):\n' + '\n'.join(bad))
    return len(bad)


def by_sound(lang, text): return say(text) if lang == 'Keilan' else tongue.say(lang, text)


def bare(t):
    """A line without its marks: {braces} and the {Saro:...} inside them are for the spelling only."""
    return re.sub(r'\{(?:(?:' + '|'.join(TONGUES) + r'):)?(.+?)\}', r'\1', t)


def inside(t, f):
    """In a Castilian line, {braces} mark a word of another language: Keilan, or {Saro:...} and so on. It is spelled by sound too."""
    return re.sub(r'\{(?:(' + '|'.join(TONGUES) + r'):)?(.+?)\}', lambda m: f(by_sound(m[1] or 'Keilan', m[2])), t)


# ACTED. ElevenLabs' own guide for Eleven v4 and v3 (docs/scripts/README.md, "Writing for ElevenLabs") puts tags where the delivery
# changes, not only at the front, and uses dots for weight and CAPITALS for emphasis. M.act[id] is such a text, already spelled by
# sound; it may add tags, dots, marks, capitals and held letters and nothing else.
bones = lambda t: re.sub(r'(.)\1+', r'\1', re.sub(r'[^a-z ]', '', re.sub(r'\[[^\]]*\]', ' ', t).lower().replace('-', ''))).split()


def acted(M):
    for id, t in M.act.items():
        l = M.lines[id]; want = by_sound(l['lang'], l['keilan']) if l['lang'] in TONGUES else castilian.sound(l['keilan'])
        if bones(t) != bones(want): sys.exit(f'{id}: the acted text is not the line.\n  {t}\n  {want}')
        l['act'] = t
        leans(id, t, l)


def leans(id, t, l):
    if l['lang'] in TONGUES:                                       # one leaned-on syllable has to be the one the language leans on
        for w, kw in zip(re.sub(r'\[[^\]]*\]', ' ', t).split(), re.findall(r'[A-Za-z]+', l['keilan'])):
            up = [i for i, x in enumerate(re.sub(r"[^A-Za-z-]", '', w).split('-')) if len(x) > 1 and x.isupper()]
            ss = syllables(kw.lower())
            k = len(ss) - 1 if len(ss[-1][1]) == 2 or len(ss) == 1 else len(ss) - 2
            if len(up) == 1 and len(ss) > 1 and up[0] != k: print(f'{id}: "{w}" leans on the wrong syllable')


def takes(M, l):
    """[(file, take's name, text, what is different)] for a line that needs more than one recording, else []. Jessie, 28 Dec 2026: "can you make the
    takes differently or describe them differently so that it doesn't come out the same?" So a take is never "the same again": it has its own acting."""
    out = []; T = M.takes.get(l['id'], [])
    for k, (name, text, how, *end) in enumerate(T):
        text = text or paste(l); f = l['id'] + (end[0] if end else ['', 'b', 'c', 'd', 'e', 'f'][k])
        want = by_sound(l['lang'], l['keilan'])
        if bones(text) != bones(want): sys.exit(f'{f}: the take is not the line.\n  {text}\n  {want}')
        leans(f, text, l); out.append((f, name, text, how))
    tag = [re.match(r'\[([^\]]*)\]', t[2]).group(1) for t in out]
    if len(set(tag)) != len(tag): sys.exit(f"{l['id']}: two takes open with the same direction")
    return out


def paste(l):
    if l.get('act') and l['lang'] in TONGUES: return l['act']
    words = by_sound(l['lang'], l['keilan']) if l['lang'] in TONGUES else inside(l['keilan'], str)
    return f"[{spoken_tag(l)}] {words}".strip()


def spanish(l): return f"[{spoken_tag(l)}] {inside(l['keilan'], str)}"


def sounded(l):
    """A Castilian line spelled by sound, or '' (tools/scripts/castilian_sound.py; Jessie, 23 Dec)."""
    if l['lang'] != 'Castilian' or not l['keilan']: return ''
    if l.get('act'): return l['act']
    return f"[{spoken_tag(l)}] " + castilian.sound(inside(l['keilan'], lambda t: '{' + t + '}'))


def plain(t):
    """Mission notes are written with markdown marks and pointers into docs/. A Word page shows those as litter."""
    t = re.sub(r'\s*\((?:docs/|see docs/)[^)]*\)', '', t.replace('`', ''))
    return re.sub(r'\*+([^\s*](?:[^*]*[^\s*])?)\*+', r'\1', t)


def table(D, T0, widths, rows):
    T = copy.deepcopy(T0); trs = T.findall(qn('w:tr')); H, R = trs[0], trs[1]
    g = T.find(qn('w:tblGrid'))
    for x in list(g): g.remove(x)
    for w in widths:
        x = OxmlElement('w:gridCol'); x.set(qn('w:w'), str(w)); g.append(x)
    for x in trs: T.remove(x)
    for i, row in enumerate(rows):
        tr = copy.deepcopy(H if i == 0 else R); tcs = tr.findall(qn('w:tc'))
        while len(tcs) < len(row):
            c = copy.deepcopy(tcs[-1]); tcs[-1].addnext(c); tcs.append(c)
        for x in tcs[len(row):]: tr.remove(x)
        for tc, w, text in zip(tcs, widths, row):
            tc.find(qn('w:tcPr')).find(qn('w:tcW')).set(qn('w:w'), str(w))
            ps = tc.findall(qn('w:p'))
            for p in ps[1:]: tc.remove(p)
            rs = ps[0].findall(qn('w:r'))
            for r in rs[1:]: ps[0].remove(r)
            r0 = rs[0]
            for x in list(r0):
                if x.tag != qn('w:rPr'): r0.remove(x)
            for j, part in enumerate(plain(text).split('\n')):
                r = r0 if j == 0 else copy.deepcopy(r0)
                if j:
                    for x in list(r):
                        if x.tag != qn('w:rPr'): r.remove(x)
                    r.append(OxmlElement('w:br'))
                    ps[0].append(r)
                t = OxmlElement('w:t'); t.set(qn('xml:space'), 'preserve'); t.text = part; r.append(t)
        T.append(tr)
    b = D.element.body; b.insert(len(b) - 1, T); D.add_paragraph()


def board(names, shots):
    w, h = 640, 360; rows = (len(names) + 2) // 3
    B = Image.new('RGB', (w * 3 + 16, h * rows + 8 * (rows - 1)), '#111')
    for i, f in enumerate(names):
        m = Image.open(os.path.join(shots, f)).convert('RGB'); s = max(w / m.width, h / m.height)
        m = m.resize((round(m.width * s), round(m.height * s))); x, y = (m.width - w) // 2, (m.height - h) // 2
        B.paste(m.crop((x, y, x + w, y + h)), ((i % 3) * (w + 8), (i // 3) * (h + 8)))
    out = io.BytesIO(); B.save(out, 'JPEG', quality=88); out.seek(0); return out


def groups(M):
    """Lines to record, by person, in the order the mission file declares its voices; optional ones last."""
    out = []
    for who, about in M.voices.items():
        ls = [l for l in M.lines.values() if l['who'] == who and not l['optional'] and not l['recorded']]
        if ls: out.append((f"{who} ({len(ls)} take{'s' if len(ls) > 1 else ''})", about, ls))
    opt = [l for l in M.lines.values() if l['optional'] and not l['recorded']]
    if opt: out.append((f"Only if you want them: {M.optional_title} ({len(opt)} take{'s' if len(opt) > 1 else ''})", M.optional_note, opt))
    done = [l for l in M.lines.values() if l['recorded']]
    return out, done


HOW = [
    'Copy the “Paste this” text exactly, one line per generation, and save it under the file name. It is the Keilan spelled out by sound, the same way as your other takes, so the voice does not read it as English. The words in square brackets are direction and are not spoken.',
    'How it reads. ||ah as in father, eh as in bed, ee as in see, oh as in go, oo as in moon, eye as in eye, ay as in day, ow as in cow, oy as in boy, th as in thin. A doubled sound such as aah is held longer. Stress the second-to-last syllable, unless the last one is held or has eye, ay, ow or oy.',
    'The notes. ||“How to say it” is for you, not for pasting. Use it to pick the best take, and if a take comes out wrong, move a word or two from the note into the square brackets.',
    'Use Eleven v4, which ElevenLabs now recommends over v3; the same text works in both. The takes already in the game were made in v3, so make one line first and hold it against an old take. Save as 44.1 kHz mono MP3.']


def word_file(M, path, shots):
    D = docx.Document(TEMPLATE); b = D.element.body; T0 = copy.deepcopy(b.find(qn('w:tbl')))
    for e in list(b):
        if e.tag != qn('w:sectPr'): b.remove(e)
    for rid, r in list(D.part.rels.items()):
        if 'image' in r.reltype or 'hyperlink' in r.reltype: D.part.rels.pop(rid)
    parts = [0]

    def P(kind, text):
        text = plain(text)
        p = D.add_paragraph(style=STYLE[kind])
        if kind in ('kick', 'h', 'h2'): p.paragraph_format.keep_with_next = True
        a, sep, c = text.partition('||')
        if sep: p.add_run(a).bold = True; p.add_run(c)
        else: p.add_run(text)
        return p

    def part(text):
        P('kick', text).paragraph_format.page_break_before = True
    P('kick', 'ESMARU  /  INTERACTIVE SCREENPLAY'); P('title', M.title); P('sub', M.sub)
    for t in M.intro: P('p', t)
    if M.frames:
        p = D.add_paragraph(); p.alignment = 1; p.paragraph_format.keep_with_next = True
        p.add_run().add_picture(board([f for f, _ in M.frames], shots), width=Emu(4937760)); P('n', re.sub(r'section \d+', f'section {M.sec + 1}', M.frame_note))
    part('PART I — PLAYABLE SCREENPLAY')
    for kind, v in M.body:
        if kind != 'say': P(kind, v); continue
        l = M.lines[v]; p = D.add_paragraph(style='Dialogue'); p.paragraph_format.keep_together = True
        r = p.add_run(f"{l['who'].upper()} — {l['lang']}" + (f" ({l['note']})" if l['note'] else '')); r.bold = True
        if l['keilan']: r.add_break(); p.add_run(bare(l['keilan']))
        r = p.add_run(); r.italic = True; r.font.size = Pt(11); r.add_break(); r.add_text(l['english'])
        r = p.add_run(); r.font.size = Pt(9); r.add_break()
        r.add_text(f"Voice: {l['id']}.mp3" + (', recorded' if l['recorded'] or M.all_in else ', optional' if l['optional'] else ', to record'))
    part('PART II — GAMEPLAY DIRECTION')
    n = M.sec + 1; P('h', f'{n}. What the player experiences'); P('p', M.experience)
    table(D, T0, [1224, 4464, 3671], [['Beat', 'What the player perceives', 'Player control']] + M.beats)
    if M.frames:
        P('h2', 'Storyboard'); table(D, T0, [1584, 7776], [['Frame', 'Composition']] + [[f'{i}', c] for i, (_, c) in enumerate(M.frames, 1)])
    elif M.board: P('h2', 'Storyboard'); table(D, T0, [1584, 7776], [['Frame', 'Composition']] + M.board)
    P('h', f'{n + 1}. What the game remembers'); table(D, T0, [3600, 5760], [['Saved', 'What it changes']] + M.remembers)
    P('h', f'{n + 2}. Keep these true')
    for t in M.true: P('p', t)
    for i, (title, items) in enumerate(M.build):                   # a brief for whoever builds it, for a mission that isn't in the game: (section, [('p' or 'h2', text) or ('t', widths, rows)])
        if not i: part('PART III — BUILD BRIEF')
        P('h', f'{n + 3}. {title}'); n += 1
        for it in items: table(D, T0, *it[1:]) if it[0] == 't' else P(*it)
    part(f"PART {'IV' if M.build else 'III'} — VOICE LINES BY PERSON")
    P('h', f'{n + 3}. Lines for ElevenLabs')
    for t in HOW + M.how: P('p', t)
    if any(sounded(l) for l in M.lines.values() if not l['recorded']):
        P('p', 'The Castilian. ||' + castilian.TRY); P('p', 'Castilian sounds. ||' + castilian.KEY.replace('How it reads. ', ''))
    gs, done = groups(M)
    for title, about, ls in gs:
        P('h2', title); P('p', 'Voice. ||' + about)
        table(D, T0, [2232, 3672, 3456], [['File and time', 'Paste this, and what it means', 'How to say it']] + [x for l in ls for x in ([[f"{f}\ntake {k} of {len(takes(M, l))}: {name}\n{l['under']}", f"{t}\n{l['english']}", (l['how'] + ' ' if k == 1 else '') + how] for k, (f, name, t, how) in enumerate(takes(M, l), 1)] or
            [[f"{l['id']}\n{l['under']}", f"{paste(l)}\n" + (f"Sounded out: {sounded(l)}\n" if sounded(l) else '') + l['english'], l['how']]])])
    if done:
        P('h2', 'Already recorded. Do not make these again')
        table(D, T0, [3000, 1500, 4860], [['File', 'Speaker', 'Words']] + [[l['id'], l['who'], l['english']] for l in done])
    for k, lang in enumerate(t for t in TONGUES if any(l['lang'] == t and l['keilan'] for l in M.lines.values())):
        kei = [l for l in M.lines.values() if l['lang'] == lang and l['keilan']]
        P('h', f'{n + 4 + k}. The {lang}'); D.paragraphs[-1].paragraph_format.page_break_before = True
        for t in (M.keilan_notes if lang == 'Keilan' else M.tongue_notes.get(lang, [])): P('p', t)
        table(D, T0, [1007, 2736, 2880, 2736], [['Who', 'English', lang, 'Word for word']] + [[l['who'], l['english'], l['keilan'], l['literal']] for l in kei])
    for s in D.sections:
        ts = [x for x in s.footer._element.iter(qn('w:t')) if x.text]
        for x in ts:
            if 'A PLACE AT SUPPER' in x.text: x.text = M.title.upper() + '  —  Playable scene and voice lines'
    D.core_properties.title = f'Esmaru: {M.title} — Playable Scene and Voice Lines'
    D.save(path)


PHONE = [
    'Copy. ||Tap a box three times, fast. That selects the whole box and nothing else. Then tap Copy.',
    'Paste. ||Use Eleven v4, or v3: the same text works in both. The words in square brackets tell the voice how to say it. They are not spoken, so leave them in.',
    'Save. ||Save it as a 44.1 kHz mono MP3 under the name above the box. Three taps on the name copies that too.']


def phone_file(M, path):
    """The lines again, laid out to be copied off a phone: one screen wide, and every text to paste is a paragraph of its own.

    Jessie, 24 Dec 2026: "make sure it's easy to copy and paste from my iPhone 13, directly from doc, also that any Castilian is
    also sounded out phonetically". The tables in the main script are too fiddly for a thumb: a triple-tap on an iPhone selects
    one paragraph (Apple, iPhone User Guide, "Select, cut, copy, and paste text"), so a paragraph is the unit here. The page is
    390 points wide because that is the iPhone 13's screen, so nothing is shrunk to fit."""
    D = docx.Document(); s = D.sections[0]
    s.page_width, s.page_height = Pt(390), Pt(844)
    s.left_margin = s.right_margin = Pt(20); s.top_margin = Pt(26); s.bottom_margin = Pt(30); s.header_distance = s.footer_distance = Pt(12)
    N = D.styles['Normal']; N.font.name = 'Arial'; N.font.size = Pt(15); N.paragraph_format.space_after = Pt(8); N.paragraph_format.line_spacing = 1.15
    N.element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')
    for k, size, before in (('Title', 28, 0), ('Heading 1', 24, 0)):
        h = D.styles[k]; h.font.name = 'Arial'; h.font.size = Pt(size); h.font.bold = True; h.font.color.rgb = RGBColor(0x1c, 0x1a, 0x17)
        rf = h.element.get_or_add_rPr().find(qn('w:rFonts'))
        for a in ('asciiTheme', 'hAnsiTheme', 'eastAsiaTheme', 'cstheme'):
            if rf is not None and rf.get(qn('w:' + a)) is not None: del rf.attrib[qn('w:' + a)]
        h.paragraph_format.space_before = Pt(before); h.paragraph_format.space_after = Pt(6); h.paragraph_format.keep_with_next = True
        b = h.element.get_or_add_pPr().find(qn('w:pBdr'))
        if b is not None: h.element.pPr.remove(b)
    grey = RGBColor(0x6b, 0x66, 0x5e)

    def put(text, size=15, colour=None, bold=False, italic=False, font=None, after=6, keep=True, before=0):
        p = D.add_paragraph(); f = p.paragraph_format; f.space_after = Pt(after); f.space_before = Pt(before); f.keep_with_next = keep; f.keep_together = True
        a, sep, c = text.partition('||')
        for t, b in (((a, True), (c, bold)) if sep else ((text, bold),)):
            r = p.add_run(t); r.bold = b; r.italic = italic; r.font.size = Pt(size)
            if colour is not None: r.font.color.rgb = colour
            if font: r.font.name = font
        return p

    def box(text, size, fill, bar):
        """A text to copy: one paragraph, shaded, with a bar down its side so the thumb can find it."""
        p = put(text, size, after=8); pr = p._p.get_or_add_pPr(); f = p.paragraph_format; f.left_indent = f.right_indent = Pt(9); f.line_spacing = 1.2
        bd = OxmlElement('w:pBdr')
        for side, c, w in (('top', fill, 40), ('left', bar, 36), ('bottom', fill, 40), ('right', fill, 40)):
            e = OxmlElement('w:' + side); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), str(w if side == 'left' else 24)); e.set(qn('w:space'), '4'); e.set(qn('w:color'), c); bd.append(e)
        sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:color'), 'auto'); sh.set(qn('w:fill'), fill)
        # the schema wants keepNext, keepLines, then the borders, then the shading, then spacing and indents
        at = next((i for i, e in enumerate(pr) if e.tag in (qn('w:spacing'), qn('w:ind'), qn('w:jc'))), len(pr)); pr.insert(at, bd); pr.insert(at + 1, sh)
        return p

    def mark(p, name, n):
        a = OxmlElement('w:bookmarkStart'); a.set(qn('w:id'), str(n)); a.set(qn('w:name'), name); z = OxmlElement('w:bookmarkEnd'); z.set(qn('w:id'), str(n))
        p._p.insert(1 if p._p.pPr is not None else 0, a); p._p.append(z)

    def link(p, name):
        h = OxmlElement('w:hyperlink'); h.set(qn('w:anchor'), name)
        for r in list(p._p.findall(qn('w:r'))): h.append(r)
        p._p.append(h)
    gs, done = groups(M); total = sum(len(ls) for _, _, ls in gs if not ls[0]['optional'])
    put('ESMARU  /  ELEVENLABS LINES', 11, grey, bold=True, after=4)
    D.add_paragraph(M.title, style='Title')
    put(f'{total} lines to record, by voice, so you can keep one voice picked and go straight down.', 15, grey, after=14)
    for t in PHONE: put(t, 15, after=8, keep=False)
    if any(sounded(l) for l in M.lines.values() if not l['recorded']):
        put('Castilian. ||Set the language to Spanish and use the brown box. If a word comes out wrong, use the blue one: the same line, spelled by sound.', 15, after=8, keep=False)
    own = [t for t in TONGUES if any(l['lang'] == t for l in M.lines.values())]
    put((', '.join(own[:-1]) + ' and ' + own[-1] if len(own) > 1 else (own or ['Keilan'])[0]) + '. ||Already spelled by sound in the box.', 15, after=12, keep=False)
    put('Tap a name to jump to it', 11, grey, bold=True, after=4)
    for i, (title, about, ls) in enumerate(gs):
        p = put(('Lisuna’s thoughts, if you want them' if ls[0]['optional'] and M.optional_title.startswith('her thoughts') else title.partition(' (')[0]) + f'  ·  {len(ls)}', 16, RGBColor(0x1d, 0x4e, 0x89), after=4); link(p, f'v{i}')
    for i, (title, about, ls) in enumerate(gs):
        opt = ls[0]['optional']
        h = D.add_paragraph(M.optional_title[:1].upper() + M.optional_title[1:] if opt else title.partition(' (')[0], style='Heading 1'); h.paragraph_format.page_break_before = True; mark(h, f'v{i}', i + 1)
        put(('Only if you want them. ' if opt else '') + plain(about), 14, grey, after=16, keep=False)
        for n, l in enumerate(ls, 1):
            time = '' if l['under'] == 'Free' else f"  ·  under {l['under']}" if l['under'][:1].isdigit() else f"  ·  {l['under']}"
            put(f'{n} of {len(ls)}{time}', 11, grey, bold=True, after=1, before=10 if n > 1 else 0)
            T = takes(M, l)
            for k, (f, name, t, how) in enumerate(T, 1):
                put(f'Take {k} of {len(T)}: {name}', 14, bold=True, after=1); put(f, 15, bold=True, font='Courier New', after=7); box(t, 18, 'EFEBE3', 'B0793A'); put(how, 13, grey, after=12)
            if not T: put(l['id'], 15, bold=True, font='Courier New', after=7); box(paste(l), 18, 'EFEBE3', 'B0793A')
            if sounded(l): put('The same line, spelled by sound', 11, grey, bold=True, after=5); box(sounded(l), 17, 'E7EDF2', '4A7896')
            put('“' + l['english'].strip('“”') + '”', 14, italic=True, after=3)
            put(plain(l['how']), 13, grey, after=14, keep=False)
    h = D.add_paragraph('How the spelling reads', style='Heading 1'); h.paragraph_format.page_break_before = True
    put(HOW[1], 15, after=10, keep=False)
    if any(sounded(l) for l in M.lines.values()): put('Castilian sounds. ||' + castilian.KEY.replace('How it reads. ', ''), 15, after=10, keep=False)
    for t in M.how: put(t.replace('`', ''), 15, after=10, keep=False)
    if done: put('Already recorded, so not in here: ||' + ', '.join(l['id'] for l in done), 13, grey, keep=False)
    D.core_properties.title = f'Esmaru: {M.title} — ElevenLabs lines for your phone'; D.core_properties.author = 'Esmaru'
    D.save(path)


def markdown(M, out, doc, phone):
    cell = lambda t: t.replace('|', '/').replace('\n', ' '); gs, done = groups(M); e = [f'# {M.title} · ElevenLabs lines', '']
    e += ['Copy the “Paste this” text, one line per generation (Eleven v4, or v3: the same text works in both). Keilan is spelled out by sound, the same way as your other takes. The words in square brackets are direction, not spoken. Save as 44.1 kHz mono MP3 under the file name shown.', '',
          '**How to say it** is for picking the best take; don’t paste it. If a take comes out wrong, move a word or two from the note into the square brackets.', '']
    e += [x for t in M.how for x in (t.replace('||', ''), '')]
    for title, about, ls in gs:
        e += [f'## {title}', '', f'**Voice.** {about}', '', '| File | Paste this | What it means | How to say it | Keilan spelling | Keep under |', '|---|---|---|---|---|---|']
        e += [f"| `{f}` | {cell(t)} | {cell(l['english'])} | **Take {k}, {name}.** {cell((plain(l['how']) + ' ' if k == 1 else '') + how)} | {l['keilan']} | {l['under']} |" for l in ls for k, (f, name, t, how) in enumerate(takes(M, l), 1)]
        e += [f"| `{l['id']}` | {cell(paste(l))} | {cell(l['english'])} | {cell(l['how'])} | {l['keilan'] if l['lang'] == 'Keilan' else l['lang'] + ': ' + l['keilan'] if l['lang'] in TONGUES else '(' + l['lang'] + ')'} | {l['under']} |" for l in ls if not M.takes.get(l['id'])] + ['']
        sp = [l for l in ls if sounded(l)]
        if sp: e += ['**The Castilian, sounded out.** ' + castilian.TRY, '', '| File | Sounded out: paste this instead |', '|---|---|'] + [f"| `{l['id']}` | {cell(sounded(l))} |" for l in sp] + ['', castilian.KEY, '']
    if M.sounds: e += ['## Sounds with no words', '', '| File | What it is | Paste this |', '|---|---|---|'] + [f'| `{f}` | {w} | {t} |' for f, w, t in M.sounds] + ['']
    if done: e += ['## Already recorded', '', '| File | Speaker | Words |', '|---|---|---|'] + [f"| `{l['id']}` | {l['who']} | {cell(l['english'])} |" for l in done] + ['']
    for lang in TONGUES:
        kei = [l for l in M.lines.values() if l['lang'] == lang and l['keilan']]
        if kei: e += [f'## Check the {lang}', '', f'| Who | English | {lang} | Word for word |', '|---|---|---|---|'] + [f"| {l['who']} | {cell(l['english'])} | {l['keilan']} | {l['literal']} |" for l in kei] + ['']
    open(out + '/elevenlabs.md', 'w', encoding='utf8').write('\n'.join(e))
    d = [f'# {M.title} · dialogue and voice sheet', '', 'In the order the player meets them. The English is the caption, word for word from the game.', '',
         '| Cue | Speaker | Keilan (or Castilian) | English | Direction | Voice file |', '|---|---|---|---|---|---|']
    for k, v in M.body:
        if k == 'say':
            l = M.lines[v]; d.append(f"| {l['cue']} | {l['who']} | {bare(l['keilan']) or '(no words)'} | {cell(l['english'])} | {cell(l['note'])} | `game/audio/voice/{l['folder']}/{l['id']}.mp3`{' (recorded)' if l['recorded'] else ', optional' if l['optional'] else ''} |")
    open(out + '/dialogue.md', 'w', encoding='utf8').write('\n'.join(d) + '\n')
    need = sum(len(ls) for _, _, ls in gs if ls[0]['optional'] is False); opt = sum(l['optional'] and not l['recorded'] for l in M.lines.values())
    r = [f'# {M.title}', '', f'[Word script]({doc}) · [ElevenLabs lines, laid out for a phone]({phone}) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)', '', M.status, '',
         f"**Voices:** " + (M.all_in or f'{need} to record') + (f', {opt} optional' if opt else '') + (f', {len(done)} already recorded' if done else '') + '.', '', M.readme.strip(), '',
         'Made with `python3 tools/scripts/voice_script.py ' + M.name + '`. Change the mission file in `tools/scripts/missions/`, not these pages.', '']
    open(out + '/README.md', 'w', encoding='utf8').write('\n'.join(r))
    return need, opt, len(done)


def main():
    name = sys.argv[1]; M = Mission(); M.name = name; M.how = []; M.tongue_notes = {}; M.frames = []; M.optional_title = 'her thoughts'; M.optional_note = ''
    M.all_in = ''  # every recording has come in: what the README says instead of a count. The sheets stay as they are, for a line somebody wants to do again
    M.unbuilt = False  # a script written before the mission is made: the English is not in the game yet
    exec(compile(open(f'{HERE}/missions/{name}.py', encoding='utf8').read(), name, 'exec'), {'M': M})
    acted(M)
    if '--lines' in sys.argv:
        for l in M.lines.values():
            if l['lang'] == 'Keilan' and l['keilan']: print(l['keilan'], '|', l['english'])
        return
    # The English is the game's own, word for word: every line must be found in the game's source. A mission written
    # before it is built has no lines in the game yet (Jessie, 24 Dec 2026: "write the script first"), so M.unbuilt
    # turns the check into a count and the script says on its own first page that nothing is made.
    import glob
    src = ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob(ROOT + '/source/main/*.js'))).replace("\\'", "'").replace('\\n', ' ')
    lost = [l['english'] for l in M.lines.values() if not l['joined'] and l['english'] not in src and not l['english'].startswith('(')]
    if M.unbuilt: print('not in the game yet: %d of %d lines (M.unbuilt)' % (len(lost), len(M.lines)))
    else:
        for t in lost: print('NOT IN THE GAME:', t)
        if lost: sys.exit(1)
    out = f'{ROOT}/docs/scripts/{M.folder}'; os.makedirs(out, exist_ok=True)
    unused = set(M.lines) - {v for k, v in M.body if k == 'say'}
    mute = {l['who'] for l in M.lines.values() if not l['optional'] and not l['recorded']} - set(M.voices)  # groups() goes by voice, so a speaker with no voice note would be left off the sheet
    if mute: sys.exit('no voice note in M.voices for: ' + ', '.join(sorted(mute)))
    if unused: sys.exit('never placed in the script: ' + ', '.join(sorted(unused)))
    doc = 'Esmaru_' + re.sub(r'[^A-Za-z0-9]+', '_', M.title.replace('’', '')) + '_Playable_Scene_and_Voice_Lines.docx'
    phone = 'Esmaru_' + re.sub(r'[^A-Za-z0-9]+', '_', M.title.replace('’', '')) + '_ElevenLabs_for_iPhone.docx'
    check_tags(M); phone_file(M, f'{out}/{phone}')
    word_file(M, f'{out}/{doc}', os.environ.get('SHOTS', '')); print(M.title, '· to record %d, optional %d, recorded %d' % markdown(M, out, doc, phone), '·', f'{out}/{doc}')


main()
