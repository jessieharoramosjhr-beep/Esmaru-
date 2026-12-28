#!/usr/bin/env python3
"""A mission's voice lines as one page for a phone: one tap copies the text for ElevenLabs, one more copies the file name.

Jessie, 28 Dec 2026: "can you give me a script for 11 Labs, the way that the other ones are made? Actually, make it even
better so that it's easier for me to copy and paste because I am using an iPhone 13", then "sound out phonetically the
way that anyone is talking, whether they are Castilian or whether they are from the original people".
Same mission file as voice_script.py; nothing is typed twice. Castilian is spelled by sound in the box, with the real
spelling on a second button. The look is copy_page.html beside this file.
  python3 tools/scripts/copy_page.py NAME OUT.html
"""
import html, json, re, sys
sys.dont_write_bytecode = True
sys.argv, args = [sys.argv[0], sys.argv[1], '--lines'], sys.argv[1:]
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()): import voice_script as V      # its main() only lists the lines with --lines
name, out = args
M = V.Mission(); M.name = name; M.how = []; M.tongue_notes = {}; M.frames = []; M.optional_title = 'her thoughts'; M.optional_note = ''; 
from say import ipa
exec(compile(open(f'{V.HERE}/missions/{name}.py', encoding='utf8').read(), name, 'exec'), {'M': M})
esc = lambda t: html.escape(t)
V.acted(M)


def exact(l, text=''):
    """The same acted line with every word in IPA between slashes, which Eleven v4 reads as exact sounds. Only the game's own language has it here."""
    if l['lang'] != 'Keilan': return ''
    want = re.findall(r"[A-Za-z]+", l['keilan']); n = [0]
    def one(m):
        if m.group(0)[0] == '[': return m.group(0)
        n[0] += 1; return ipa(want[n[0] - 1])
    t = re.sub(r"\[[^\]]*\]|[A-Za-z][A-Za-z-]*", one, text or V.paste(l)); assert n[0] == len(want), l['id']; return t
people, lines = [], []
for title, about, ls in V.groups(M)[0]:
    opt = ls[0]['optional']
    for who in dict.fromkeys(l['who'] for l in ls):
        people.append(dict(who=who, part=int(opt), title=who + (', only if you want them' if opt else ''), about=V.plain(about)))
        for l in ls:
            if l['who'] != who: continue
            T = V.takes(M, l); how = V.plain(l['how']).replace('[S Jessie] ', '').replace('[P words] ', '').replace('[P] ', '')
            for k, (f, take, text, note) in enumerate(T, 1):          # each take is a recording of its own, with its own acting
                lines.append(dict(id=f, base=l['id'], who=who, part=int(opt), eng='“' + l['english'].strip('“”') + '”', paste=text, es='', ipa=exact(l, text), how=note + (' ' + how if k == 1 else ''),
                                  take=f'Take {k} of {len(T)}: {take}', warn=M.wait.get(l['id'], '')))
            if T: continue
            snd = V.sounded(l)
            lines.append(dict(id=l['id'], base=l['id'], who=who, part=int(opt), eng='“' + l['english'].strip('“”') + '”', paste=snd or V.paste(l), es=V.spanish(l) if snd else '', ipa=exact(l),
                              how=how, take='', warn=M.wait.get(l['id'], '')))
order = {k: i for i, k in enumerate(getattr(M, 'order', []))}                 # the order to record in, where the mission gives one
lines = [l for p in people for l in sorted((x for x in lines if x['who'] == p['who'] and x['part'] == p['part']), key=lambda l: order.get(l['base'], 0))]
setup = '<table>' + ''.join(f'<tr><td>{esc(a)}</td><td>{esc(b)}</td></tr>' for a, b in M.setup) + '</table>'
more = ''
if M.sounds:
    more += '<h2>Sounds with no words</h2><p class="dim">Same voice as the person. Where there are two or three of one kind, each is written to come out different.</p><ol>' + ''.join(
        f'<li><button data-copy="{esc(t)}">{esc(what)}<small>{esc(f)}</small></button><button data-copy="{esc(t)}">Copy</button></li>' for f, what, t in M.sounds) + '</ol>'
if M.how: more += '<h2>Before you start</h2><ul>' + ''.join(f'<li>{esc(V.plain(t).replace("||", ""))}</li>' for t in M.how) + '</ul>'
more += '<h2>How the spelling reads</h2><p>' + esc(V.HOW[1].replace('How it reads. ||', '')) + '</p>'
if any(l['es'] for l in lines): more += '<p>' + esc(V.castilian.KEY.replace('How it reads. ', 'Castilian: ')) + '</p>'
import os
for l in lines: l['got'] = int(os.path.exists(f"{V.ROOT}/game/audio/voice/{M.lines[l['base']]['folder']}/{l['id']}.mp3"))   # already sent and in the game: ticked from the start
data = json.dumps(dict(id=name, sub=M.phone_sub or f'{len(lines)} recordings', people=people, lines=lines, sounds=[[f, what] for f, what, _ in M.sounds]), ensure_ascii=False).replace('<', '\\u003c')
page = open(V.HERE + '/copy_page.html', encoding='utf8').read()
for k, v in (('__TITLE__', esc(M.title)), ('__SETUP__', setup), ('__MORE__', more), ('__DATA__', data)): page = page.replace(k, v)
open(out, 'w', encoding='utf8').write(page); print(M.title, len(lines), 'lines', out)
