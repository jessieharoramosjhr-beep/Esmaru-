"""Build a navigable file inventory from the Git index, including sparse checkouts."""
from collections import defaultdict
from pathlib import Path
from subprocess import check_output
from urllib.parse import quote
import os

base = Path('docs/scripts/catalog')
base.mkdir(exist_ok=True)
sections = defaultdict(list)
for name in check_output(['git', 'ls-files', '-z']).decode().split('\0'):
    if not name or name.startswith(str(base)+'/'):
        continue
    parts = name.split('/')
    depth = 3 if name.startswith('game/audio/') else 2 if parts[0] in ('source','game','docs') else 1
    key = '/'.join(parts[:min(depth,len(parts)-1)]) or 'Root'
    sections[key].append(name)
index = ['# Repository catalog', '', 'Every tracked path on this branch except these generated catalog pages. Links preserve the working layout.', '', '| Folder | Files |', '|---|---:|']
for section, files in sorted(sections.items()):
    slug = section.replace('/', '-')+'.md'
    index.append(f'| [{section}]({slug}) | {len(files)} |')
    lines = ['# '+section, '', '[All folders](README.md)', '']
    for name in files:
        lines.append(f'- [{name}]({quote(os.path.relpath(name,base))})')
    (base / slug).write_text('\n'.join(lines)+'\n')
index.append(f'| **Total** | **{sum(map(len,sections.values()))}** |')
(base / 'README.md').write_text('\n'.join(index)+'\n')
