"""Pitch-class share of a stretch of a cue, to check its mode (docs/NIGHT-SCORE.md, QA).
    python3 -I tools/music/night-qa/chroma.py game/audio/music/night ravine:0:28 ravine:29:57"""
import sys, os, subprocess, numpy as np
D=sys.argv[1]; SR=22050; P=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']
def dec(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).astype(float)
def chroma(x):
    n=8192; c=np.zeros(12)
    for i in range(0,len(x)-n,n//2):
        S=np.abs(np.fft.rfft(x[i:i+n]*np.hanning(n)));f=np.fft.rfftfreq(n,1/SR)
        m=(f>140)&(f<2200); pc=np.round(12*np.log2(f[m]/440)+69).astype(int)%12
        np.add.at(c,pc,S[m]**2)
    return c/c.sum()
for spec in sys.argv[2:]:
    name,a,b=(spec.split(':')+[None,None])[:3]
    x=dec(os.path.join(D,name+'.m4a')); a=float(a or 0); b=float(b or len(x)/SR)
    c=chroma(x[int(a*SR):int(b*SR)]); o=np.argsort(c)[::-1][:6]
    print(f'{name:14s} {a:5.1f}-{b:5.1f}s ','  '.join(f'{P[i]} {c[i]*100:.0f}' for i in o))
