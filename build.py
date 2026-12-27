"""Build the playable game script from the readable source.

  source/main/*.js   pieces of the main game script, joined in name order
  source/*.js        small standalone modules, copied into game/ as they are

Needs esbuild: put it on PATH (npm i -g esbuild) or set ESBUILD to its path.
Run:  python build.py
      python build.py --release 1.10.2   also gives this build a new version tag. Do this for every change you
                                         publish: installed copies only update when the tag changes.
"""
from pathlib import Path
import subprocess, os, shutil, sys, re, time

B = Path(__file__).parent
D = B / 'game'
e = os.environ.get('ESBUILD') or shutil.which('esbuild')
if not e:
    raise SystemExit('Install esbuild on PATH or set ESBUILD to its executable.')

# 0. Optional: stamp a new build tag everywhere it appears (index.html, sw.js, the main source).
if '--release' in sys.argv:
    version = sys.argv[sys.argv.index('--release') + 1]
    old = re.search(r"const BUILD = '(esmaru-[^']+)'", (D / 'sw.js').read_text(encoding='utf-8')).group(1)
    new = 'esmaru-' + version + '-' + time.strftime('%Y%m%d%H%M')
    olds, news = old[len('esmaru-'):], new[len('esmaru-'):]
    for f in [D / 'index.html', D / 'sw.js', *sorted((B / 'source/main').glob('*.js'))]:
        text = f.read_text(encoding='utf-8')
        changed = text.replace('esmaru-v' + olds, 'esmaru-v' + news).replace('esmaru-' + olds, 'esmaru-' + news)
        if changed != text:
            f.write_text(changed, encoding='utf-8', newline='')
    print(f'Build tag {old} -> {new}')

# 1. Join the main pieces in order into one readable script.
parts = sorted((B / 'source/main').glob('*.js'))
if not parts:
    raise SystemExit('No files in source/main/.')
joined = D / '.joined.tmp.js'
with open(joined, 'w', encoding='utf-8', newline='') as out:
    for p in parts:
        out.write(p.read_text(encoding='utf-8'))

# 2. Compress whitespace only. Names are kept because hooks and QA look functions up by name.
t = D / '.build.tmp'
try:
    subprocess.run([e, str(joined), '--minify-whitespace', '--legal-comments=none', '--charset=utf8',
                    '--log-level=error',
                    '--banner:js=/* Esmaru 1.10 · Neighbours and Common Ground. Names preserved. */',
                    '--outfile=' + str(t)], check=True)
finally:
    joined.unlink(missing_ok=True)
s = t.read_text(encoding='utf-8')
i = s.rfind('})();if(')
if i >= 0:
    s = s[:i] + '\n})();\n\nif(' + s[i + len('})();if('):]
i = s.find(';const $=')
if i >= 0:
    s = s[:i] + ';\nconst $=' + s[i + len(';const $='):]
t.write_text(s, encoding='utf-8')
os.replace(t, D / 'hollow-hearth.js')
print(f'Built game/hollow-hearth.js from {len(parts)} files in source/main/.')

# 3. Copy the standalone modules.
for module in (B / 'source').glob('*.js'):
    shutil.copy2(module, D / module.name)

# 4. Keep the readable soundscape canonical, just like the main game.
for module in (B / 'source/soundtrack').glob('*.js'):
    subprocess.run([e, str(module), '--minify-whitespace', '--legal-comments=none',
                    '--charset=utf8', '--log-level=error',
                    '--outfile=' + str(D / 'soundtrack' / module.name)], check=True)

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
