"""Per-second loudness of the night cues, the low/mid balance and the loop seam (docs/NIGHT-SCORE.md, QA).
    python3 -I tools/music/night-qa/levels.py game/audio/music/night [cue ...]"""
import sys, os, subprocess, json, numpy as np
D=sys.argv[1]; SR=22050
P=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']
def dec(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).astype(float)
names=sys.argv[2:] or sorted(f[:-4] for f in os.listdir(D) if f.endswith('.m4a'))
for n in names:
    x=dec(os.path.join(D,n+'.m4a')); w=SR
    rms=[20*np.log10(np.sqrt(np.mean(x[i:i+w]**2))+1e-9) for i in range(0,len(x)-w+1,w)]
    # low band share per 4 s
    lows=[]
    for i in range(0,len(x)-4*SR+1,4*SR):
        S=np.abs(np.fft.rfft(x[i:i+4*SR]))**2;f=np.fft.rfftfreq(4*SR,1/SR)
        lows.append(10*np.log10(S[(f>25)&(f<90)].sum()/S[(f>90)&(f<6000)].sum()+1e-12))
    seam=20*np.log10((np.sqrt(np.mean(x[-SR//4:]**2))+1e-9)/(np.sqrt(np.mean(x[:SR//4]**2))+1e-9))
    print(f'== {n} {len(x)/SR:.1f}s seam(end/start) {seam:+.1f} dB')
    print(' rms/s:',' '.join(f'{v:.0f}' for v in rms))
    print(' low/mid per 4s:',' '.join(f'{v:.0f}' for v in lows))
