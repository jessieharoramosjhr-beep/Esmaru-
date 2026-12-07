"""Build the playable game script from the readable source.

  source/main/*.js   pieces of the main game script, joined in name order
  source/*.js        small standalone modules, copied into game/ as they are

Needs esbuild: put it on PATH (npm i -g esbuild) or set ESBUILD to its path.
Run:  python build.py
"""
from pathlib import Path
import subprocess, os, shutil

B = Path(__file__).parent
D = B / 'game'
e = os.environ.get('ESBUILD') or shutil.which('esbuild')
if not e:
    raise SystemExit('Install esbuild on PATH or set ESBUILD to its executable.')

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
