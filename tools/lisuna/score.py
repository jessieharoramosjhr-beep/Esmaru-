"""The Lamp Stays Lit. Original 66-second score to the cuts in film.js.
Render from the repository root with Python, NumPy, SciPy and FFmpeg.
"""
import subprocess
import wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

rate = 32000
tau = 2*np.pi
rng = np.random.default_rng(18)
seconds = 66
mix = np.zeros((seconds*rate, 2))
clock = np.arange(len(mix))/rate

def recording(name):
    buf = subprocess.check_output(['ffmpeg','-v','error','-i','game/audio/'+name+'.mp3',
                                   '-ac','1','-ar',str(rate),'-f','f32le','-'])
    x = np.frombuffer(buf, dtype='<f4')
    return x / max(1e-6, np.max(np.abs(x)))

def put(start,x,pan=0):
    i = round(start*rate)
    n = min(len(x),len(mix)-i)
    mix[i:i+n] += x[:n,None]*np.sqrt([.5-.5*pan,.5+.5*pan])

def note(at,midi,dur,level,voice='gut',pan=0):
    t = np.arange(round(dur*rate))/rate
    f = 440*2**((midi-69)/12)
    phase = tau*f*t
    noise = rng.normal(size=len(t))
    if voice=='gut':
        # Inharmonic upper partials, with a much shorter life than the soundboard.
        x = sum(np.sin(phase*j*(1+.00018*j*j))*np.sin(j*.71)*np.exp(-t*(.87+.18*j*j))/j**.86
                for j in range(1,10))
        x += .08*noise*np.exp(-t*96)
        env = 1-np.exp(-t*480)
    elif voice=='wind':
        breath = sosfilt(butter(2,[900,2600],fs=rate,btype='bandpass',output='sos'),noise)
        p = phase + .23*np.sin(32*t)*np.minimum(1,t*2) + .44*np.exp(-t*13)
        x = np.sin(p)+.15*np.sin(2*p)+.13*np.sin(3*p)+.076*breath
        env = np.sin(np.pi*t/dur)**.68*(1-.08*np.sin(7*t))
    elif voice=='bow':
        x = np.zeros_like(t)
        for offset in (-.33,.23):
            p = phase+tau*offset*t+.09*np.sin(t*22+offset)
            x += .48*np.sin(p)+.26*np.sin(2*p)+.12*np.sin(3*p)+.06*np.sin(5*p)
        env = np.sin(np.pi*t/dur)**1.25
    else:
        x = np.sin(phase+2.1*(1-np.exp(-t*38)))+.34*np.sin(phase*1.59)+.09*noise
        env = (1-np.exp(-t*350))*np.exp(-t*9)
    put(at,x*level*env*np.minimum(1,(dur-t)*9),pan)

# Five seconds to a card. Paired plucks ask the question, the reed takes the answering voice.
for at,root,fifth,third,level in [
    (0,38,45,53,.12),(4.7,34,41,50,.155),(9.7,41,48,57,.12),
    (14.6,36,43,52,.14),(19.8,31,38,46,.125),(24.6,38,45,53,.085),
    (30,34,41,50,.075),(34.6,41,48,57,.105),(44.9,38,45,51,.095),
    (49.6,34,41,50,.13),(54.5,31,38,46,.17),(59.3,38,45,52,.125)]:
    note(at,root,6.4,level,'bow',-.24)
    note(at+.23,fifth,5.4,.62*level,'bow',.36)
    note(at+.64,third,3.9,level,'gut',-.25)
    note(at+1,third+7,3.2,level*.72,'gut',.23)

for at,n,d,v in [
    (1.28,69,1.4,.069),(2.83,67,.62,.056),(3.44,65,1.42,.067),(5.16,64,2.61,.056),
    (10.8,65,.78,.069),(11.59,69,1.26,.07),(12.86,72,2.17,.065),
    (16.83,67,1.15,.058),(18.01,64,1.68,.055),(21.1,62,2.8,.052),
    (25.34,69,1.28,.047),(28.1,67,.72,.05),(28.83,65,1.35,.046),
    (31.32,69,2.1,.04),(36.15,65,.84,.056),(37.04,69,1.22,.06),(38.31,72,1.39,.045),
    (45.4,69,1.25,.06),(46.73,68,.75,.05),(47.6,65,1.85,.054),
    (51.2,62,1.26,.065),(52.56,65,.9,.052),(53.42,64,1.6,.058),(55.1,58,3.3,.075),
    (60.45,69,1.45,.054),(62.03,67,.66,.043),(62.75,62,2.67,.057)]:
    note(at,n,d,v,'wind',.09)

for at in (5.3,15.38,20.3,49.97,51.24,52.48,53.65,54.77,55.84,57.0,58.4,60):
    note(at,37,.95,.23,'skin')
    note(at+.36,44,.6,.087,'skin',.17)
for j,n in enumerate([62,69,65,64,62,57,53,57]):
    note(50.1+j*.62,n,2,.13,'gut',(-1)**j*.27)

# The hearth goes quiet. Use the game's wood and shingle recordings for the diegetic answer.
tap = recording('sfx/wood-tap')
for at,pan,gain in [(27,-.32,.29),(41.1,.4,.45),(44,-.21,.36)]:
    put(at,tap*gain,pan)
    put(at+.36,tap*gain*.8,pan*.8)
sea = recording('amb/surf-shingle')
for at in (14,53.6):
    x = np.resize(sea,10*rate)
    put(at,.08*x*np.sin(np.pi*np.arange(len(x))/len(x))**2,.25)

# A small reflection on each side, with room for a future vocal stem.
for side in range(2):
    t = np.arange(rate*2)/rate
    ir = rng.normal(size=len(t))*np.exp(-4*t)*(t>.035)
    ir *= .22/np.linalg.norm(ir)
    mix[:,side] += fftconvolve(mix[:,side],ir)[:len(mix)]
mix *= np.minimum(1,np.minimum(clock*3,(seconds-clock)*.5))[:,None]
mix = np.tanh(mix*1.65)
with wave.open('/tmp/score.wav','wb') as w:
    w.setparams((2,2,rate,0,'NONE','NONE'))
    w.writeframes((mix*29000).astype('<i2').tobytes())
