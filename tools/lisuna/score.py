import sys
alvaro="--alvaro" in sys.argv
import numpy as np,wave
r=24000;t=np.arange((78 if alvaro else 66)*r)/r; rng=np.random.default_rng(9)
a=np.convolve(rng.normal(size=len(t)),np.ones(40)/40,'same')*(.14+.08*np.sin(t*1.38))
for n,k in enumerate([146.83,220,293.66,164.81,196,220,146.83,293.66,196,146.83,110,164.81,146.83]):
 u=t-n*(6 if alvaro else 5)
 a+=np.where(u>=0,(np.sin(k*6.283185*t)+.45*np.sin(k*9.425*t))*.079*np.exp(-np.abs(u)*.41)*np.minimum(1,abs(u)*3),0)
for x in [3.5,3.86,12.7,19.7,20.06,24.7,35.7,36.06] if alvaro else [27,27.36,41.1,41.46,44,44.36]:
 u=t-x*(1.5 if alvaro else 1);a+=np.where(u>=0,.5*np.sin(1050*u)*np.exp(-abs(u)*32),0)
with wave.open("/tmp/alvaro.wav" if alvaro else "/tmp/score.wav",'wb') as w:
 w.setparams((1,2,r,0,'NONE','NONE'));w.writeframes((a*30000*np.clip((78 if alvaro else 66)-t,0,1)).astype('<i2').tobytes())
