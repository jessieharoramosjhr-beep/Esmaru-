#!/usr/bin/env python3
"""Recordings that Jessie added on the phone page (copy_page.html) into the game's voice folder.

The page keeps each file in its own database in pieces: parts/NAME~0, NAME~1 ... with {take, k, of, rev, b64}. Read the collection "parts" of the page
as a file (one JSON object a line), then:
  python3 tools/scripts/take_in.py PARTS.txt            into game/audio/voice/WHO/NAME.mp3
Then voice_table.py for the lengths, copy_page.py for the ticks. A wav or m4a becomes a 128 kbit/s mono mp3; an mp3 stays exactly as sent.
"""
import base64, collections, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); WHO = {'ralena': 'ralena-ptsd', 'neighbour': 'neighbour', 'elder': 'elder'}
P = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for row in open(f, encoding='utf8'):
        try: d = json.loads(row).get('data')
        except ValueError: continue
        if isinstance(d, dict) and re.fullmatch(r'[a-z]+(_[a-z0-9]+)+', str(d.get('take', ''))): P[d['take'], d['rev']][d['k']] = d
newest = {}
for (name, rev), parts in P.items():
    if len(parts) == next(iter(parts.values()))['of'] and rev > newest.get(name, (0,))[0]: newest[name] = (rev, parts)
for name, (rev, parts) in sorted(newest.items()):
    b = base64.b64decode(''.join(parts[k]['b64'] for k in sorted(parts)), validate=True); who = name.split('_')[0]; to = f"{ROOT}/game/audio/voice/{WHO.get(who, who)}"; os.makedirs(to, exist_ok=True); out = f'{to}/{name}.mp3'
    mp3 = b[:3] == b'ID3' or b[0] == 255 and b[1] & 224 == 224
    if not mp3 and not (b[:4] in (b'RIFF', b'OggS') or b[4:8] == b'ftyp'): print('not a sound file, left out:', name); continue
    if os.path.exists(out) and open(out, 'rb').read() == b: continue
    if mp3: open(out, 'wb').write(b)
    else: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-map', '0:a:0', '-ac', '1', '-ar', '44100', '-b:a', '128k', out], input=b, check=True)
    print(name, len(b) // 1000, 'KB')
missing = {n for n, _ in P} - set(newest)
if missing: print('not whole yet:', ', '.join(sorted(missing)))
