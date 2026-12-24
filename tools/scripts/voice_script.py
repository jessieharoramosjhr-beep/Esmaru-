#!/usr/bin/env python3
"""One mission in, one voice-over package out: the Word script, README.md, dialogue.md and elevenlabs.md.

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
from docx.shared import Emu, Pt
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from say import say
import castilian_sound as castilian
ROOT = os.path.dirname(os.path.dirname(HERE))
TEMPLATE = ROOT + '/docs/scripts/lisuna/day-01/a-place-at-supper/Esmaru_A_Place_at_Supper_Playable_Scene_and_Voice_Lines.docx'
STYLE = dict(kick='Section Kicker', title='Title', sub='Subtitle', h='Heading 1', h2='Heading 2', n='Small Note', p='Normal', d='Direction')


class Mission:
    """What a mission file talks to. M.lines holds every voice line once, by file name."""
    def __init__(self):
        self.body, self.lines, self.voices, self.keilan_notes, self.new_words, self.sec = [], {}, {}, [], [], 0

    def line(self, id, who, keilan, english, tag, how, literal='', note='', under='Free', lang='Keilan', folder=None, optional=False, recorded=False, cue='', joined=False):
        self.lines[id] = dict(id=id, who=who, keilan=keilan, english=english, tag=tag, how=how, literal=literal, note=note or tag, under=under,
                              lang=lang, folder=folder or {'ralena': 'ralena-ptsd'}.get(who.lower(), who.lower()), optional=optional, recorded=recorded, cue=cue, joined=joined)

    def L(self, rows, **common):
        """Lines in short form, one per row: id | who | Keilan | English | tag | how to say it | word for word | note | flags.
        The note is what the script shows beside the name. Flags: optional, recorded, joined (the game puts this sentence together from pieces), lang=..., under=..., folder=... (separated by ;)."""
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


def paste(l):
    # In a Castilian line, {braces} mark a Keilan word: it is spelled by sound too.
    words = say(l['keilan']) if l['lang'] == 'Keilan' else re.sub(r'\{(.+?)\}', lambda m: say(m[1]), l['keilan'])
    return f"[{l['tag']}] {words}".strip()


def sounded(l):
    """A Castilian line spelled by sound, or '' (tools/scripts/castilian_sound.py; Jessie, 23 Dec)."""
    if l['lang'] != 'Castilian' or not l['keilan']: return ''
    return f"[{l['tag']}] " + castilian.sound(re.sub(r'\{(.+?)\}', lambda m: '{' + say(m[1]) + '}', l['keilan']))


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
            for j, part in enumerate(text.split('\n')):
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
    'Use Eleven v3 and save as 44.1 kHz mono MP3, like the other takes.']


def word_file(M, path, shots):
    D = docx.Document(TEMPLATE); b = D.element.body; T0 = copy.deepcopy(b.find(qn('w:tbl')))
    for e in list(b):
        if e.tag != qn('w:sectPr'): b.remove(e)
    for rid, r in list(D.part.rels.items()):
        if 'image' in r.reltype or 'hyperlink' in r.reltype: D.part.rels.pop(rid)
    parts = [0]

    def P(kind, text):
        text = text.replace('`', '')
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
        r = p.add_run(f"{l['who'].upper()} — {l['lang']} ({l['note']})"); r.bold = True
        if l['keilan']: r.add_break(); p.add_run(re.sub('[{}]', '', l['keilan']))
        r = p.add_run(); r.italic = True; r.font.size = Pt(11); r.add_break(); r.add_text(l['english'])
        r = p.add_run(); r.font.size = Pt(9); r.add_break()
        r.add_text(f"Voice: {l['id']}.mp3" + (', recorded' if l['recorded'] else ', optional' if l['optional'] else ', to record'))
    part('PART II — GAMEPLAY DIRECTION')
    n = M.sec + 1; P('h', f'{n}. What the player experiences'); P('p', M.experience)
    table(D, T0, [1224, 4464, 3671], [['Beat', 'What the player perceives', 'Player control']] + M.beats)
    if M.frames:
        P('h2', 'Storyboard'); table(D, T0, [1584, 7776], [['Frame', 'Composition']] + [[f'{i}', c] for i, (_, c) in enumerate(M.frames, 1)])
    P('h', f'{n + 1}. What the game remembers'); table(D, T0, [3600, 5760], [['Saved', 'What it changes']] + M.remembers)
    P('h', f'{n + 2}. Keep these true')
    for t in M.true: P('p', t)
    part('PART III — VOICE LINES BY PERSON')
    P('h', f'{n + 3}. Lines for ElevenLabs')
    for t in HOW + M.how: P('p', t)
    if any(sounded(l) for l in M.lines.values() if not l['recorded']):
        P('p', 'The Castilian. ||' + castilian.TRY); P('p', 'Castilian sounds. ||' + castilian.KEY.replace('How it reads. ', ''))
    gs, done = groups(M)
    for title, about, ls in gs:
        P('h2', title); P('p', 'Voice. ||' + about)
        table(D, T0, [2232, 3672, 3456], [['File and time', 'Paste this, and what it means', 'How to say it']] + [[f"{l['id']}\n{l['under']}", f"{paste(l)}\n" + (f"Sounded out: {sounded(l)}\n" if sounded(l) else '') + l['english'], l['how']] for l in ls])
    if done:
        P('h2', 'Already recorded. Do not make these again')
        table(D, T0, [3000, 1500, 4860], [['File', 'Speaker', 'Words']] + [[l['id'], l['who'], l['english']] for l in done])
    kei = [l for l in M.lines.values() if l['lang'] == 'Keilan' and l['keilan']]
    if kei:
        P('h', f'{n + 4}. The Keilan'); D.paragraphs[-1].paragraph_format.page_break_before = True
        for t in M.keilan_notes: P('p', t)
        table(D, T0, [1007, 2736, 2880, 2736], [['Who', 'English', 'Keilan', 'Word for word']] + [[l['who'], l['english'], l['keilan'], l['literal']] for l in kei])
    for s in D.sections:
        ts = [x for x in s.footer._element.iter(qn('w:t')) if x.text]
        for x in ts:
            if 'A PLACE AT SUPPER' in x.text: x.text = M.title.upper() + '  —  Playable scene and voice lines'
    D.core_properties.title = f'Esmaru: {M.title} — Playable Scene and Voice Lines'
    D.save(path)


def markdown(M, out, doc):
    cell = lambda t: t.replace('|', '/').replace('\n', ' '); gs, done = groups(M); e = [f'# {M.title} · ElevenLabs lines', '']
    e += ['Copy the “Paste this” text, one line per generation (Eleven v3). Keilan is spelled out by sound, the same way as your other takes. The words in square brackets are direction, not spoken. Save as 44.1 kHz mono MP3 under the file name shown.', '',
          '**How to say it** is for picking the best take; don’t paste it. If a take comes out wrong, move a word or two from the note into the square brackets.', '']
    e += [x for t in M.how for x in (t.replace('||', ''), '')]
    for title, about, ls in gs:
        e += [f'## {title}', '', f'**Voice.** {about}', '', '| File | Paste this | What it means | How to say it | Keilan spelling | Keep under |', '|---|---|---|---|---|---|']
        e += [f"| `{l['id']}` | {cell(paste(l))} | {cell(l['english'])} | {cell(l['how'])} | {l['keilan'] if l['lang'] == 'Keilan' else '(' + l['lang'] + ')'} | {l['under']} |" for l in ls] + ['']
        sp = [l for l in ls if sounded(l)]
        if sp: e += ['**The Castilian, sounded out.** ' + castilian.TRY, '', '| File | Sounded out: paste this instead |', '|---|---|'] + [f"| `{l['id']}` | {cell(sounded(l))} |" for l in sp] + ['', castilian.KEY, '']
    if done: e += ['## Already recorded', '', '| File | Speaker | Words |', '|---|---|---|'] + [f"| `{l['id']}` | {l['who']} | {cell(l['english'])} |" for l in done] + ['']
    kei = [l for l in M.lines.values() if l['lang'] == 'Keilan' and l['keilan']]
    if kei: e += ['## Check the Keilan', '', '| Who | English | Keilan | Word for word |', '|---|---|---|---|'] + [f"| {l['who']} | {cell(l['english'])} | {l['keilan']} | {l['literal']} |" for l in kei] + ['']
    open(out + '/elevenlabs.md', 'w', encoding='utf8').write('\n'.join(e))
    d = [f'# {M.title} · dialogue and voice sheet', '', 'In the order the player meets them. The English is the caption, word for word from the game.', '',
         '| Cue | Speaker | Keilan (or Castilian) | English | Direction | Voice file |', '|---|---|---|---|---|---|']
    for k, v in M.body:
        if k == 'say':
            l = M.lines[v]; d.append(f"| {l['cue']} | {l['who']} | {l['keilan'] or '(no words)'} | {cell(l['english'])} | {cell(l['note'])} | `game/audio/voice/{l['folder']}/{l['id']}.mp3`{' (recorded)' if l['recorded'] else ', optional' if l['optional'] else ''} |")
    open(out + '/dialogue.md', 'w', encoding='utf8').write('\n'.join(d) + '\n')
    need = sum(len(ls) for _, _, ls in gs if ls[0]['optional'] is False); opt = sum(l['optional'] and not l['recorded'] for l in M.lines.values())
    r = [f'# {M.title}', '', f'[Word script]({doc}) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)', '', M.status, '',
         f"**Voices:** {need} to record" + (f', {opt} optional' if opt else '') + (f', {len(done)} already recorded' if done else '') + '.', '', M.readme.strip(), '',
         'Made with `python3 tools/scripts/voice_script.py ' + M.name + '`. Change the mission file in `tools/scripts/missions/`, not these pages.', '']
    open(out + '/README.md', 'w', encoding='utf8').write('\n'.join(r))
    return need, opt, len(done)


def main():
    name = sys.argv[1]; M = Mission(); M.name = name; M.how = []; M.frames = []; M.optional_title = 'her thoughts'; M.optional_note = ''
    M.unbuilt = False  # a script written before the mission is made: the English is not in the game yet
    exec(compile(open(f'{HERE}/missions/{name}.py', encoding='utf8').read(), name, 'exec'), {'M': M})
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
    if unused: sys.exit('never placed in the script: ' + ', '.join(sorted(unused)))
    doc = 'Esmaru_' + re.sub(r'[^A-Za-z0-9]+', '_', M.title.replace('’', '')) + '_Playable_Scene_and_Voice_Lines.docx'
    word_file(M, f'{out}/{doc}', os.environ.get('SHOTS', '')); print(M.title, '· to record %d, optional %d, recorded %d' % markdown(M, out, doc), '·', f'{out}/{doc}')


main()
