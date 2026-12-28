"""Rebuild the recorded SFX from reviewed, checksum-pinned sources.

Needs ffmpeg, ffprobe and Python 3. Run from any directory:
  python tools/build-sfx.py --raw-dir /path/to/download/cache
  ... --only run-grass,bare-foot   makes just these and keeps every other recording as it is
Recordings that stand in MANIFEST.json but not in tools/audio-sources.json (cut by hand: the quern, her breath) are always kept, with their credits.
"level": "together" in an asset keeps its clips as loud against each other as they were recorded.
No originals are bundled in game/. Each source retains its own license.
"""
from pathlib import Path
import argparse, array, hashlib, json, subprocess, urllib.request
B = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser(); p.add_argument('--raw-dir', type=Path, required=True); p.add_argument('--only', default=''); args = p.parse_args()
args.raw_dir.mkdir(parents=True, exist_ok=True)
spec = json.loads((B / 'tools/audio-sources.json').read_text())
out = B / 'game/audio/sfx'; out.mkdir(parents=True, exist_ok=True)
manifest = {'version': spec['version'], 'sources': spec['sources'], 'assets': {}, 'cues': spec['cues'],
            'processing': 'Reviewed cuts; mono 32 kHz, high/low-pass, per-clip peak -6 dBFS, 5 ms attack / 20 ms release, 60 ms gaps, MP3 80 kbps. No animal pitch shifts. Sources may themselves be lossy; no mastering claim.'}
only = set(filter(None, args.only.split(','))); before = json.loads((out / 'MANIFEST.json').read_text()) if (out / 'MANIFEST.json').exists() else {'sources': {}, 'assets': {}}; kept = before['assets']
byhand = [id for id in kept if id not in spec['assets'] and (out / f'{id}.mp3').exists()]; lines = (out / 'CREDITS.md').read_text().split('\n') if byhand else []
for id, asset in spec['assets'].items():
    if only and id not in only: manifest['assets'][id] = kept[id]; continue
    source = spec['sources'][asset['source']]; original = args.raw_dir / asset['raw_name']
    if not original.exists():
        request = urllib.request.Request(source['download_url'], headers={'User-Agent': 'EsmaruAudio/1.12 (licensed game audio)'})
        with urllib.request.urlopen(request, timeout=60) as response:
            if 'text/html' in response.headers.get('Content-Type', ''): raise ValueError('Expected audio, got HTML: ' + id)
            original.write_bytes(response.read())
    if hashlib.sha256(original.read_bytes()).hexdigest() != source['sha256']:
        raise ValueError('Source checksum changed; research/review before accepting: ' + id)
    sprite = array.array('f'); slices = []; cuts = []
    for start, duration in asset['clips']:
        data = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', str(original), '-t', str(duration),
            '-ac', '1', '-ar', '32000', '-af', f"highpass=f={asset['highpass_hz']},lowpass=f={asset['lowpass_hz']}", '-f', 'f32le', '-'])
        clip = array.array('f'); clip.frombytes(data)
        if not clip: raise ValueError('Empty clip: ' + id)
        peak = max(abs(v) for v in clip)
        if peak < .00001: raise ValueError('Silent clip: ' + id)
        cuts.append((clip, peak))
    for clip, peak in cuts:
        if asset.get('level') == 'together': peak = max(p for _, p in cuts)
        scale = 10 ** (asset['peak_dbfs'] / 20) / peak
        n = len(clip)
        for i in range(n): clip[i] *= scale * min(1, i / 160, (n - 1 - i) / 640)
        slices.append([round(len(sprite) / 32000, 5), round(n / 32000, 5)])
        sprite.extend(clip); sprite.extend([0] * 1920)
    dest = B / 'game' / asset['file']
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '32000', '-ac', '1', '-i', 'pipe:0',
                    '-codec:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', str(dest)], input=sprite.tobytes(), check=True)
    measured = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=sample_rate,channels', '-of', 'json', str(dest)]))
    manifest['assets'][id] = {'file': asset['file'], 'source': asset['source'], 'slices': slices,
        'source_cuts': asset['clips'], 'duration': float(measured['format']['duration']), 'sample_rate': 32000, 'channels': 1,
        'bytes': dest.stat().st_size, 'sha256': hashlib.sha256(dest.read_bytes()).hexdigest(),
        'license': source['license'], 'license_url': source['license_url'], 'changes': 'Cuts, mono conversion, filters, normalization, fades and MP3 encoding; see processing.'}
for id in byhand: manifest['assets'][id] = kept[id]; manifest['sources'][kept[id]['source']] = before['sources'][kept[id]['source']]
manifest['total_bytes'] = sum(a['bytes'] for a in manifest['assets'].values())
(out / 'MANIFEST.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n')
catalog = {'assets': {id: {'file': a['file'], 'slices': a['slices']} for id, a in manifest['assets'].items() if id not in byhand}, 'cues': spec['cues']}
(B / 'source/sfx-catalog.js').write_text('/* Generated by tools/build-sfx.py. License/research: audio/sfx/MANIFEST.json */\nglobalThis.HearthSfxCatalog=' + json.dumps(catalog, separators=(',', ':')) + ';\n')
credits = ['# Recorded effects credits', '', 'Every recording remains under the license shown below. CC BY-SA applies to the adapted audio files, not to unrelated game code. All source links and individual changes are also in [MANIFEST.json](MANIFEST.json).', '']
for id, a in manifest['assets'].items():
    if id in byhand: credits += [next(l for l in lines if l.startswith(f'- **{id}.mp3**'))]; continue
    s = manifest['sources'][a['source']]
    credits += [f"- **{id}.mp3** — {s['title']}, by {s['author']}. [Source]({s['source_url']}) · [{s['license']}]({s['license_url']}). Adaptation: {a['changes']}"]
(out / 'CREDITS.md').write_text('\n'.join(credits) + '\n')
print(f"Built {len(manifest['assets'])} audio sprites / {sum(len(a.get('slices', [])) for a in manifest['assets'].values())} slices / {manifest['total_bytes']} bytes")
