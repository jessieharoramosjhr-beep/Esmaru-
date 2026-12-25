"""lab shots of Lisuna's styles: python3 shots2.py <name> <set of views> <w> <h> <cols> <style> ..."""
import json, sys
S = '/tmp/claude-0/s/205418869059/scratchpad'
Z = lambda s, x=0, y=0: dict(s=s, x=x, y=y)
V = dict(
    turn=[dict(yaw=a, view='head', zoom=Z(z, 0, -.02)) for a, z in ((0, 1.7), (.8, 1.7), (1.55, 1.7), (3.1, 1.5))],
    ears=[dict(yaw=a, view='head', zoom=Z(z, x, y)) for a, z, x, y in ((1.35, 3.6, 0, .02), (-1.45, 3.6, 0, .02), (2.35, 2.6, 0, 0), (-2.35, 2.6, 0, 0))],
    brow=[dict(yaw=a, view='head', zoom=Z(z, 0, y)) for a, z, y in ((0, 3.2, .16), (.7, 3.2, .14), (-.75, 3.2, .14), (0, 2.2, .1))],
    body=[dict(yaw=a, view='upper', zoom=Z(1.25, 0, 0)) for a in (0, .9, 2.4, 3.1)],
    front=[dict(yaw=0, view='head', zoom=Z(1.7, 0, -.02))], tq=[dict(yaw=.8, view='head', zoom=Z(1.7, 0, -.02))], side=[dict(yaw=1.55, view='head', zoom=Z(1.7, 0, -.02))], back=[dict(yaw=3.1, view='head', zoom=Z(1.5, 0, 0))])
name, views, w, h, cols = sys.argv[1:6]
def js(s): return "(async()=>{window.__hs=%s;STRAND16.set('lisuna');const e=STRAND16.sets.get(window.__hs?'lisuna-'+window.__hs:'lisuna');await e.wait;await new Promise(r=>setTimeout(r,250));return [e.name,e.state]})()" % json.dumps(None if s == 'own' else s)
hook = "(()=>{const s0=STRAND16.set;window.__hs=null;STRAND16.set=function(n){if(n==='lisuna'&&window.__hs){const e=s0('lisuna-'+window.__hs);if(e.state===1)return e}return s0.apply(this,arguments)};return 1})()"
shots = [v for k in views.split('+') for v in V[k]]
json.dump(dict(root=S + '/gH', name=name, w=int(w), h=int(h), cols=int(cols), js=hook, sets=[dict(who='orig.lisuna', js=js(s), shots=shots) for s in sys.argv[6:]], after="JSON.stringify({e:LISUNA_BODY.lastErr||null,h:STRAND16.err})"), open(f'{S}/bench/{name}.json', 'w'))
