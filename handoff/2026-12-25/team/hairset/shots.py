"""writes a shot file for the lab: shots.py <name> <views> <style> [style ...]   (scratch)"""
import json, sys, os
S='/tmp/claude-0/s/205418869059/scratchpad'
name, views = sys.argv[1:3]; styles = sys.argv[3:]
Z=lambda s,x=0,y=0: dict(s=s,x=x,y=y)
V=dict(
 turn=[dict(yaw=0,view='head',zoom=Z(1.15,0,.12)),dict(yaw=.75,view='head',zoom=Z(1.15,0,.12)),dict(yaw=1.55,view='head',zoom=Z(1.15,0,.12)),dict(yaw=3.1,view='head',zoom=Z(1.15,0,.12))],
 back=[dict(yaw=2.2,view='head',zoom=Z(1.1,0,.12)),dict(yaw=-2.4,view='head',zoom=Z(1.1,0,.12)),dict(yaw=-1.55,view='head',zoom=Z(1.1,0,.12)),dict(yaw=-.75,view='head',zoom=Z(1.1,0,.12))],
 near=[dict(yaw=0,view='head',zoom=Z(2.4,0,-.22)),dict(yaw=.75,view='head',zoom=Z(2.4,0,-.22)),dict(yaw=1.55,view='head',zoom=Z(2.2,0,-.15)),dict(yaw=-1.0,view='head',zoom=Z(2.4,0,-.22))],
 body=[dict(yaw=0,view='upper'),dict(yaw=.9,view='upper'),dict(yaw=1.6,view='upper'),dict(yaw=3.1,view='upper')],
)
sets=[]
for s in styles:
    js="(async()=>{window.__hs=%s;STRAND16.set('lisuna');const e=window.__hs?STRAND16.sets.get('lisuna-'+window.__hs):STRAND16.sets.get('lisuna');await e.wait;await new Promise(r=>setTimeout(r,200));return [e.name,e.state]})()"%json.dumps(None if s=='own' else s)
    sets.append(dict(who='orig.lisuna',js=js,shots=sum([V[v] for v in views.split('+')],[])))
hook="(()=>{const s0=STRAND16.set;window.__hs=null;STRAND16.set=function(n){if(n==='lisuna'&&window.__hs){const e=s0('lisuna-'+window.__hs);if(e.state===1)return e}return s0.apply(this,arguments)};return 1})()"
json.dump(dict(root=S+'/gH',name=name,w=int(os.environ.get('W',560)),h=int(os.environ.get('H',760)),cols=int(os.environ.get('COLS',4)),js=hook,sets=sets,after="JSON.stringify({l:LISUNA_BODY.error,e:LISUNA_BODY.lastErr,s:STRAND16.last,h:STRAND16.err})"),open(f'{S}/bench/{name}.json','w'))
