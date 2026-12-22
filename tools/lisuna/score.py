"""The Lamp Stays Lit, with Lisuna's voice. Original score to the cards in film.js.
Render from the repository root with Python, NumPy, SciPy and FFmpeg.

Her voice is Jessie's ElevenLabs v3 takes in Keilan (tools/lisuna/voice, cue sheet
docs/scripts/lisuna/day-01/the-second-knock/elevenlabs.md). The score was written to twelve
5-second cards. Each card now lasts as long as its line, at least 5 seconds; the score keeps
its place on each card through a time map. The cards are written to tools/lisuna/opening-cuts.json
for film.js and the test.
"""
import json
import subprocess
import wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

rate = 32000
tau = 2*np.pi
rng = np.random.default_rng(18)

def decode(path):
    buf = subprocess.check_output(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(rate),'-f','f32le','-'])
    return np.frombuffer(buf, dtype='<f4').copy()

def spoken(x):
    """The take without its leading and trailing silence (10 ms frames above -45 dBFS)."""
    n = len(x)//320
    rms = np.sqrt(np.mean(x[:n*320].reshape(n,320)**2, axis=1))
    on = np.nonzero(rms > 10**(-45/20))[0]
    a = max(0, on[0]*320-1280); b = min(len(x), (on[-1]+1)*320+3840)
    return x[a:b]

# One row per card, in film order. 'knock' is two taps on wood: two knocks mean "I'm here".
CARDS = [['01'],['02a','02b','02c'],['03a','03b'],['04a','04b'],['05a','05b'],['06a','knock','06b'],
         ['07a','07b'],['08a','08b'],['09','knock','knock'],['10'],['11'],['12']]
tap = decode('game/audio/sfx/wood-tap.mp3'); tap /= max(1e-6, np.max(np.abs(tap)))
takes, knocks, cuts, at = [], [], [], 0.0
for i,row in enumerate(CARDS):
    cuts.append(round(at,3)); t = at + (.9 if i==0 else .45)     # the first card fades in
    for j,item in enumerate(row):
        if item == 'knock':
            knocks.append(round(t+.25,3)); t += 1.25
        else:
            x = spoken(decode('tools/lisuna/voice/lisuna_opening_'+item+'.mp3'))
            takes.append({'take':'lisuna_opening_'+item,'card':i,'at':round(t,3),'len':round(len(x)/rate,3),'x':x})
            t += len(x)/rate + .3
    at = max(at+5, t-.3+.75)
cuts.append(round(at,3))
duration = np.ceil((at+6)*12)/12           # the title card, on a whole video frame
seconds = duration
mix = np.zeros((round(seconds*rate), 2))
clock = np.arange(len(mix))/rate

def T(old):
    """Where a moment of the old 5-second score falls now."""
    if old >= 60: return cuts[12]+old-60
    i = int(old//5); return cuts[i]+(old-5*i)*(cuts[i+1]-cuts[i])/5
def S(old):
    """How much the card around that moment was stretched."""
    i = min(11, int(old//5)); return 1 if old >= 60 else (cuts[i+1]-cuts[i])/5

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
    if voice in ('bow','wind'): dur *= S(at)    # held voices sustain over a longer card; plucks and drums do not
    at = T(at)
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

# The hearth goes quiet. Use the game's wood and shingle recordings for the diegetic answer:
# the knock she describes, between her lines, and the knock she hears at supper.
for at,pan,gain in zip(knocks,(-.32,.4,-.21),(.29,.45,.36)):
    put(at,tap*gain,pan)
    put(at+.36,tap*gain*.8,pan*.8)
sea = recording('amb/surf-shingle')
for at in (14,53.6):
    x = np.resize(sea,10*rate)
    put(T(at),.08*x*np.sin(np.pi*np.arange(len(x))/len(x))**2,.25)

# A small reflection on each side, with room for a future vocal stem.
for side in range(2):
    t = np.arange(rate*2)/rate
    ir = rng.normal(size=len(t))*np.exp(-4*t)*(t>.035)
    ir *= .22/np.linalg.norm(ir)
    mix[:,side] += fftconvolve(mix[:,side],ir)[:len(mix)]
mix *= np.minimum(1,np.minimum(clock*3,(seconds-clock)*.5))[:,None]
mix = np.tanh(mix*1.65)

# Her voice, in the middle and close, with a little of the room. The score steps back
# about 5 dB while she speaks and returns between lines.
voice = np.zeros(len(mix))
for k in takes:
    i = round(k['at']*rate); voice[i:i+len(k['x'])] += k['x']
fr = len(voice)//320
talk = np.sqrt(np.mean(voice[:fr*320].reshape(fr,320)**2, axis=1)) > 10**(-45/20)
talk = np.convolve(talk.astype(float), np.ones(40), 'same') > 0                 # held 0.2 s either side
duck = np.repeat(np.convolve(talk.astype(float), np.hanning(50)/np.hanning(50).sum(), 'same'), 320)
duck = np.pad(duck, (0, len(voice)-len(duck)), 'edge')
mix *= (1-.45*duck)[:,None]
level = np.sqrt(np.mean(mix[:,0]**2))
said = np.sqrt(np.mean(voice[np.pad(np.repeat(talk,320),(0,len(voice)-fr*320))]**2))
voice *= 3.2*level/said                                                         # about 10 dB over the ducked score
t = np.arange(rate)/rate
room = rng.normal(size=len(t))*np.exp(-7*t)*(t>.02); room *= .12/np.linalg.norm(room)
wet = fftconvolve(voice, room)[:len(voice)]
mix += (voice+wet)[:,None]*np.sqrt(.5)
mix *= .9/max(.9, np.max(np.abs(mix)))
with wave.open('/tmp/score.wav','wb') as w:
    w.setparams((2,2,rate,0,'NONE','NONE'))
    w.writeframes((mix*32767).astype('<i2').tobytes())
with open('tools/lisuna/opening-cuts.json','w') as f:
    json.dump({'about':'Written by tools/lisuna/score.py. Card i runs from cuts[i] to cuts[i+1]; the title card from cuts[12] to duration.',
               'cuts':cuts,'duration':round(float(duration),4),'knocks':knocks,
               'takes':[{k:v for k,v in t.items() if k!='x'} for t in takes]}, f, indent=1)
print('cards', cuts, 'duration', duration)
