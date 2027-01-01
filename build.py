"""Build the playable game script from the readable source.

  source/main/*.js   pieces of the main game script, joined in name order
  source/*.js        small standalone modules, copied into game/ as they are
  source/studio/*.js the studio for pictures, videos and scenes: joined into game/studio/studio.js, fetched only when it is opened
  source/unfinished/*.js  work that is not finished: on main, so that everybody can see it, and never in the game (its README)

Needs esbuild: put it on PATH (npm i -g esbuild) or set ESBUILD to its path.
Run:  python build.py
      python build.py --release 1.10.2   also gives this build its version tag: the version, and the time if the game has
                                         changed since the last tag. Do this for every change you publish, before you
                                         commit: installed copies only update when the tag changes.
      python build.py --unfinished NAME.js,OTHER.js   (or all) for your own look and tests: with these files of source/unfinished/.
                                         One named like a file of source/main/ takes its place. Never with --release.
"""
from pathlib import Path
import subprocess, os, shutil, sys, re, json, hashlib, datetime

B = Path(__file__).parent
D = B / 'game'
e = os.environ.get('ESBUILD') or shutil.which('esbuild')
if not e:
    raise SystemExit('Install esbuild on PATH or set ESBUILD to its executable.')

if '--unfinished' in sys.argv and '--release' in sys.argv:
    raise SystemExit('Unfinished work is not released: move it to source/main/ when it is finished.')

# 0. A pressed picture (tools/astc/press.py) goes to the phone's graphics chip in place of a JPG. It is used only while that
#    JPG is still the one it was made from, so an old picture is never shown on a phone after a new one was painted.
pressed = D / 'characters/pressed.json'
if pressed.exists():
    P = json.loads(pressed.read_text(encoding='utf-8'))
    same_jpg = lambda n, v: (j := D / f'characters/{n}.jpg').exists() and (D / f'characters/{n}.astz').exists() and hashlib.sha1(j.read_bytes()).hexdigest()[:16] == v[0]
    old_ones = [n for n, v in P['pictures'].items() if not same_jpg(n, v)]
    if old_ones:
        for n in old_ones:
            del P['pictures'][n]
        pressed.write_text(json.dumps(P, indent=0), encoding='utf-8')
        print('Phones get the plain JPG for ' + ', '.join(old_ones) + ': press them again with tools/astc/press.py')

# 0b. Optional: stamp a new build tag everywhere it appears (index.html, sw.js, the main source).
if '--release' in sys.argv:
    version = sys.argv[sys.argv.index('--release') + 1]
    if not re.fullmatch(r'[\d.]+', version):   # given the whole tag, it grew by one more 'esmaru-' and one more time with every build (31 Dec 2026)
        raise SystemExit('--release wants the number alone, such as 1.14.96: the name and the time are added here.')
    worker = (D / 'sw.js').read_text(encoding='utf-8')
    old = re.search(r"const BUILD = '(esmaru-[^']+)'", worker).group(1)
    # The tag is the version and the time it was made, and it changes only when the game does. Every push to main publishes
    # again, tracker notes included, and a new tag each time made phones fetch the game anew (28 Dec 2026). So a fingerprint
    # of the content is kept beside the tag (PRINT in sw.js): the same content keeps the tag, and the title screen goes on
    # telling when this game was really made.
    tagged = re.compile(r"(esmaru-v?)[\d.]+-\d{12}|(const PRINT = ')[0-9a-f]*")
    made = {D / m.name for m in (B / 'source').glob('*.js')} | {D / 'soundtrack' / m.name for m in (B / 'source/soundtrack').glob('*.js')}
    made |= {D / 'hollow-hearth.js', D / 'files.json'}   # written by this script, out of the sources
    print_ = hashlib.sha256(version.encode())
    for f in [*sorted(q for q in (B / 'source').rglob('*.js') if q.is_file()), *sorted(q for q in D.rglob('*') if q.is_file())]:
        if f in made or f.name.startswith('.') or B / 'source/unfinished' in f.parents:   # not in the game, so no reason to fetch the game again
            continue
        data = f.read_bytes()
        if f.suffix in ('.js', '.html'):
            data = tagged.sub(lambda m: (m.group(1) or m.group(2)) + 'TAG', data.decode('utf-8')).encode('utf-8')
        print_.update(f.relative_to(B).as_posix().encode() + b'\0' + hashlib.sha256(data).digest())
    print_ = print_.hexdigest()[:16]
    same = f"const PRINT = '{print_}'" in worker and old.startswith(f'esmaru-{version}-')
    new = old if same else 'esmaru-' + version + '-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M')
    news = new[len('esmaru-'):]
    for f in [D / 'index.html', D / 'sw.js', *sorted((B / 'source/main').glob('*.js'))]:
        text = f.read_text(encoding='utf-8')
        # every tag, not only the last one: after a merge two files kept an older one, and the title told another version than the worker (31 Dec 2026)
        changed = re.sub(r'esmaru-(v?)[\d.]+-\d{12}', lambda m: 'esmaru-' + m.group(1) + news, text)
        if f.name == 'sw.js':
            changed = re.sub(r"const PRINT = '[0-9a-f]*'", f"const PRINT = '{print_}'", changed)
        if changed != text:
            f.write_text(changed, encoding='utf-8', newline='')
    print(f'Build tag {old} -> {new}' if not same else f'Build tag {old} stays: nothing in the game has changed')

# Where each file begins is marked while they are joined, and the marks are taken out again after the pressing: what is left is the game to the letter, and we know which stretch of it came from which file.
def mark(q):
    return f'\n"@@{q.relative_to(B).as_posix()}";\n'
def unmark(text):
    out, at, marks, n = [], 0, [], 0
    for m in re.finditer(r'"@@(source/[\w./-]+)";?\n?', text):
        out.append(text[at:m.start()])
        n += m.start() - at
        marks.append([n, m.group(1)])
        at = m.end()
    out.append(text[at:])
    return ''.join(out), marks

# 1. Join the main pieces in order into one readable script.
parts = sorted((B / 'source/main').glob('*.js'))
if not parts:
    raise SystemExit('No files in source/main/.')
# Jessie, 1 Jan 2027: "if it's unfinished, to push to main, just so that other agents can see, but not to the actual game". Every push to main is published, so what is not finished
# lies in source/unfinished/ and gets in only when it is asked for by name, on one's own machine.
tried = []
if '--unfinished' in sys.argv:
    U, i = B / 'source/unfinished', sys.argv.index('--unfinished') + 1
    asked = sys.argv[i] if i < len(sys.argv) else ''
    tried = sorted(U.glob('*.js')) if asked == 'all' else [U / n for n in asked.split(',') if n]
    if not tried or any(not p.exists() for p in tried):
        raise SystemExit('--unfinished wants names of files in source/unfinished/, with commas between, or all.')
    names = {p.name for p in tried}
    parts = sorted([p for p in parts if p.name not in names] + tried, key=lambda p: p.name)
joined = D / '.joined.tmp.js'
with open(joined, 'w', encoding='utf-8', newline='') as out:
    for p in parts:
        text = p.read_text(encoding='utf-8')
        if '/*SOLIDS16*/' in text:   # the shapes laid round things by hand in the studio (055zzzzzzzy-solids.js)
            kept = D / 'studio/solids.json'
            text = re.sub(r'/\*SOLIDS16\*/.*?/\*END\*/', lambda m: json.dumps(json.loads(kept.read_text(encoding='utf-8')), separators=(',', ':')) if kept.exists() else '[]', text, count=1)
        if '/*EDITS16*/' in text:   # what was changed in a scene without its code (055zzzzzzzy-scene-edits.js, docs/EDIT-A-SCENE.md)
            kept = D / 'studio/edits.json'
            text = re.sub(r'/\*EDITS16\*/.*?/\*END\*/', lambda m: json.dumps(json.loads(kept.read_text(encoding='utf-8')).get('edits', []), separators=(',', ':'), ensure_ascii=False) if kept.exists() else '[]', text, count=1)
        out.write(mark(p) + text)

# 2. Compress whitespace only. Names are kept because hooks and QA look functions up by name.
t = D / '.build.tmp'
try:
    subprocess.run([e, str(joined), '--minify-whitespace', '--legal-comments=none', '--charset=utf8',
                    '--log-level=error', '--log-override:assign-to-constant=error',   # it would throw in play, where a guard then quietly switches a whole module off (28 Dec 2026)
                    '--banner:js=/* Esmaru 1.10 · Neighbours and Common Ground. Names preserved. */',
                    '--outfile=' + str(t)], check=True)
finally:
    joined.unlink(missing_ok=True)
s, main_marks = unmark(t.read_text(encoding='utf-8'))
def broken(s, i, was, new):   # a line break or two put in, and the marks behind them moved along
    if i < 0:
        return s
    for m in main_marks:
        if m[0] > i:
            m[0] += len(new) - len(was)
    return s[:i] + new + s[i + len(was):]
s = broken(s, s.rfind('})();if('), '})();if(', '\n})();\n\nif(')
s = broken(s, s.find(';const $='), ';const $=', ';\nconst $=')
t.write_text(s, encoding='utf-8')
os.replace(t, D / 'hollow-hearth.js')
print(f'Built game/hollow-hearth.js from {len(parts)} files in source/main/.')
if tried:
    print('WITH UNFINISHED WORK: ' + ', '.join(p.name for p in tried) + '. Only to look and to test: build again without it before you commit.')

# 3. Copy the standalone modules.
for module in (B / 'source').glob('*.js'):
    shutil.copy2(module, D / module.name)

# 4. Keep the readable soundscape canonical, just like the main game.
for module in (B / 'source/soundtrack').glob('*.js'):
    subprocess.run([e, str(module), '--minify-whitespace', '--legal-comments=none',
                    '--charset=utf8', '--log-level=error',
                    '--outfile=' + str(D / 'soundtrack' / module.name)], check=True)

# 4b. The studio (HH.photo16 and what belongs to it, docs/PHOTO-MODE.md): the makers' tool for pictures, videos and scenes. It is a
#     file of its own that is fetched only when somebody opens it, so nobody who just plays pays for it (30 Dec 2026).
studio = sorted((B / 'source/studio').glob('*.js'))
if studio:
    (D / 'studio').mkdir(exist_ok=True)
    # Two files from the one source. studio.js is the makers' (only on a device with the key). photo.js is the players' Photo mode (Jessie, 30 Dec 2026: "don't add the stuff that can actually
    # change the game, just the photo stuff"): whole files are left out, and whatever stands behind `if (MAKER)` is cut out of the others, so it is not in what players are sent.
    MAKERS = {'05d-last-minute.js', '06b-people.js', '07a-walk.js', '07b-stage.js', '11-scenes.js', '12-mission.js', '14-solid.js', '18-edit-scene.js', '19-what.js', '20-sheet.js', '21-bench.js', '22-floats.js', '23-check.js'}
    assert MAKERS <= {p.name for p in studio}, 'a file of the studio has another name now: see to it that players do not get it'
    whole = D / '.studio.tmp.js'
    for out, parts, more in (('studio.js', studio, ['--define:MAKER=true']), ('photo.js', [p for p in studio if p.name not in MAKERS], ['--define:MAKER=false', '--minify-syntax'])):
        whole.write_text(''.join(mark(p) + p.read_text(encoding='utf-8') for p in parts), encoding='utf-8', newline='')
        try:
            subprocess.run([e, str(whole), '--minify-whitespace', '--legal-comments=none', '--charset=utf8', '--log-level=error', '--log-override:assign-to-constant=error', *more, '--outfile=' + str(D / 'studio' / out)], check=True)
        finally:
            whole.unlink(missing_ok=True)
        pressed_text, marks = unmark((D / 'studio' / out).read_text(encoding='utf-8'))
        (D / 'studio' / out).write_text(pressed_text, encoding='utf-8', newline='')
        if out == 'studio.js':
            studio_marks = (pressed_text, marks)
        print(f'Built game/studio/{out} from {len(parts)} files in source/studio/.')

# 4c. Which stretch of the built game came from which file (game/studio/where.json): "What is this?" in the studio tells it with this (source/studio/19-what.js).
def places(text, marks):
    out, line, at = [], 1, 0
    for i, name in marks:
        line += text.count('\n', at, i)
        at = i
        out.append([line, i - (text.rfind('\n', 0, i) + 1) + 1, name])
    return out
if studio:
    (D / 'studio/where.json').write_text(json.dumps({'main': places(s, main_marks), 'studio': places(*studio_marks)}, separators=(',', ':')), encoding='utf-8')

# 5. The list the offline copy goes by (game/sw.js): every file of this build, a fingerprint of its content and its size.
#    After everything else is written: a file whose fingerprint is not the listed one is never kept.
build = re.search(r"const BUILD = '(esmaru-[^']+)'", (D / 'sw.js').read_text(encoding='utf-8')).group(1)
files = {}
for q in sorted(D.rglob('*')):
    rel = q.relative_to(D).as_posix()
    if q.is_file() and rel not in ('sw.js', 'files.json') and not q.name.startswith('.'):
        data = q.read_bytes()
        files[rel] = [hashlib.sha1(data).hexdigest()[:16], len(data)]
(D / 'files.json').write_text(json.dumps({'build': build, 'files': files}, separators=(',', ':')), encoding='utf-8')
print(f'Listed {len(files)} files, {sum(f[1] for f in files.values()) / 1048576:.0f} MB, in game/files.json.')

# 3. Story poses live in one shared table (C117_POSE), so a second one of the same name silently replaces the first, in the
#    older scene too. That happened eight times before 23 Dec 2026. Say so; give the newer pose another name.
owners = {}
for p in parts:
    text, names = p.read_text(encoding='utf-8'), set()
    names.update(re.findall(r'C117_POSE\.(\w+)\s*=[^=]', text))
    for m in re.finditer(r'Object\.assign\(C117_POSE,\s*\{', text):
        depth, i = 1, m.end()
        while depth and i < len(text):
            if depth == 1 and (n := re.compile(r'(\w+)\s*\(A\b[^)]*\)\s*\{').match(text, i)) and not re.match(r'[\w.]', text[i - 1]):
                names.add(n.group(1))
                i = n.end()
                depth += 1
                continue
            depth += {'{': 1, '}': -1}.get(text[i], 0)
            i += 1
    for n in names:
        owners.setdefault(n, []).append(p.name)
for n, files in sorted(owners.items()):
    if len(files) > 1:
        print(f'WARNING: the pose {n} is defined in {" and ".join(files)}; the last one replaces the others everywhere.')
# 4. The things put into scenes share one table too (C117_BUILD): twice a new prop took an old one's name and both changed.
props = {}
for p in parts:
    for n in set(re.findall(r'C117_BUILD\.(\w+)\s*=[^=]', p.read_text(encoding='utf-8'))):
        props.setdefault(n, []).append(p.name)
for n, files in sorted(props.items()):
    if len(files) > 1:
        print(f'WARNING: the prop {n} is defined in {" and ".join(files)}; the last one replaces the others everywhere.')
