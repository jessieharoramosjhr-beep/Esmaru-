"""Retarget Holistic landmark JSON to Esmaru's Y-X-Z rig; no video is shipped.

python retarget.py /private/capture-dir source/main/055zh-pale-performance-data.js
Requires numpy, scipy. The selected takes exclude camera setup/outros.
"""
import json
import sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from scipy.ndimage import median_filter, gaussian_filter1d

BODY = ['lean', 'turn', 'roll', 'headPitch', 'headYaw', 'headRoll',
        'la', 'lf', 'lz', 'ly', 'ra', 'rf', 'rz', 'ry', 'wristL', 'wristR', 'hipRoll',
        'thighL', 'shinL', 'thighR', 'shinR', 'splay']
FACE = ['brow', 'browIn', 'smile', 'jaw', 'grin', 'squint', 'press',
        'browUpL', 'browUpR', 'browDnL', 'browDnR', 'eyeCloseL', 'eyeCloseR',
        'squintL', 'squintR', 'cheekUp', 'part', 'lipUp', 'snarlL', 'snarlR', 'flare', 'wide']
KEYS = BODY + FACE + ['left' + str(i) for i in range(20)] + ['right' + str(i) for i in range(20)]
TAKES = {
    'watch': ('2510', 10.6, 20.6, True),
    'stalk': ('2511', 2.4, 10.2, True),
    'backstep': ('2511', 3.4, 9.4, True),
    'grin': ('2511', 13.5, 21.5, True),
    'rakeLeft': ('2512', 11.25, 12.85, False),
    'rakeRight': ('2512', 13.25, 14.85, False),
    'surge': ('2512', 16.25, 18.65, False),
    'beckon': ('2511', 21.8, 25.4, False),
}
REST = np.array([[.12,.14,.10,0], [.12,.34,.22,-.05], [.18,.42,.27,0], [.23,.49,.32,.04], [.28,.55,.36,.08]]).flatten()


def norm(v):
    return v / max(np.linalg.norm(v), 1e-8)


def angle(a, b):
    return np.arccos(np.clip(np.dot(norm(a), norm(b)), -1, 1))


def coords(points):
    return np.array(points)[:, :3] * [-1, -1, 1]


def rotation(x, y, z):
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx],
                     [cx*sz,cx*cz,-sx],[-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx]])


def basis(right, up):
    x=norm(right); y=norm(up-x*np.dot(x,up)); z=norm(np.cross(x,y))
    return np.column_stack([x,y,z])


def hand(points):
    if points is None:
        return None
    p=coords(points); p[:,1] *= 910/512
    out=[]
    for f in range(5):
        a=1+4*f
        bones=[p[a]-p[0],p[a+1]-p[a],p[a+2]-p[a+1],p[a+3]-p[a+2]]
        bend=[float(np.clip(angle(bones[i],bones[i+1]),0,1.65)) for i in range(3)]
        if f == 0:
            spread=float(np.clip(angle(p[2]-p[0],p[5]-p[0]),0,1.1))
            out.extend([bend[0]*.7, spread*.65, bend[1],bend[2]])
        else:
            spread=angle(p[a]-p[0],p[9]-p[0])*(1 if f>2 else -1)
            out.extend(bend+[float(np.clip(spread,-.32,.32))])
    return np.array(out)


def face_metrics(points):
    if points is None:
        return None
    p=np.array(points)*[512,910,512]
    if np.linalg.norm(p[33]-p[263]) < 22:
        return None
    B=basis(p[33]*[-1,-1,1]-p[263]*[-1,-1,1], ((p[33]+p[263])*.5-p[152])*[-1,-1,1])
    # Distances in a head-local frame remove head tilt from expressions.
    q=(p*[-1,-1,1])@B
    d=lambda a,b: np.linalg.norm(q[a]-q[b])
    ew=d(33,263); mw=d(61,291); mouth=(q[13]+q[14])*.5
    metrics=[d(13,14)/mw,mw/ew,((q[61,1]+q[291,1])*.5-mouth[1])/mw,
             d(386,374)/d(362,263),d(159,145)/d(33,133),
             (q[334,1]-q[386,1])/ew,(q[105,1]-q[159,1])/ew,d(107,336)/ew,
             (q[270,1]-q[2,1])/mw,(q[40,1]-q[2,1])/mw,d(98,327)/ew]
    # Pitch, yaw and roll in the same convention as hTRS, before neutral subtraction.
    head=[np.arctan2(B[2,1],B[1,1]),np.arctan2(-B[2,0],B[0,0]),np.arctan2(-B[0,1],B[1,1])]
    return np.array(metrics+head)


def arm(p, B, s, previous):
    shoulder,elbow,wrist=(11,13,15) if s==0 else (12,14,16)
    u=norm(B.T@(p[elbow]-p[shoulder])); f=norm(B.T@(p[wrist]-p[elbow]))
    bend=float(np.clip(angle(u,f),.02,2.5))
    def residual(v):
        R=rotation(*v)
        return np.r_[R@np.array([0,-1,0])-u,
                     R@np.array([0,-np.cos(bend),-np.sin(bend)])-f,
                     (v-previous)*.025]
    a=least_squares(residual,np.clip(previous,[-.8,-1.6,-1.8],[3,1.6,1.8]),
                    bounds=([-.8,-1.6,-1.8],[3,1.6,1.8]),max_nfev=24).x
    return a,bend


def fill_small_gaps(values, times, rest, max_gap=.25):
    """Interpolate short gaps, fade longer/unseen intervals to a documented rest."""
    arr=np.array(values,dtype=float)
    for j in range(arr.shape[1]):
        ids=np.flatnonzero(np.isfinite(arr[:,j]))
        if not len(ids):
            arr[:,j]=rest[j]
            continue
        interp=np.interp(times,times[ids],arr[ids,j])
        nearest=np.min(np.abs(times[:,None]-times[ids][None,:]),axis=1)
        w=np.clip((max_gap+.2-nearest)/.2,0,1)
        arr[:,j]=interp*w+rest[j]*(1-w)
    return gaussian_filter1d(median_filter(arr,size=(3,1)),sigma=.6,axis=0)


def process(data, baseline):
    frames=data['frames']; times=np.array([f['t'] for f in frames])
    rawface=[face_metrics(f['face']) for f in frames]
    b=np.nanmedian([f for i,f in enumerate(rawface) if f is not None and baseline[0]<=times[i]<=baseline[1]],axis=0)
    bodies=[]; faces=[]; hands=[[],[]]; prev=[np.zeros(3),np.zeros(3)]
    for i,frame in enumerate(frames):
        p=frame['world']; face=rawface[i]
        if p is None or min(p[k][3] for k in [11,12,23,24])<.55:
            bodies.append(np.full(len(BODY),np.nan))
        else:
            p=coords(p); up=(p[11]+p[12]-p[23]-p[24])*.5; B=basis(p[12]-p[11],up)
            lean=np.clip(np.arctan2(up[2],up[1]),-.9,.7)
            turn=np.clip(np.arctan2(-B[2,0],B[0,0]),-.7,.7)
            roll=np.clip(np.arctan2(-up[0],up[1]),-.5,.5)
            head=np.clip(face[11:]-b[11:] if face is not None else [0,0,0],[-.65,-.9,-.55],[.65,.9,.55])
            arms=[]
            for s in range(2):
                a,bend=arm(p,B,s,prev[s]);prev[s]=a
                wrist=frame['left' if s==0 else 'right']
                wr=0
                if wrist:
                    h=coords(wrist)*[512,910,512]; q=coords(frame['pose'])*[512,910,512]
                    elbow,handroot=(13,15) if s==0 else (14,16)
                    a2=norm((q[handroot]-q[elbow])[:2]);b2=norm((h[9]-h[0])[:2])
                    wr=float(np.clip(np.arctan2(a2[0]*b2[1]-a2[1]*b2[0],np.dot(a2,b2)),-.5,.5))
                arms.append([a[0],bend,a[2],a[1],wr])
                if min(frame['world'][k][3] for k in ((11,13,15) if s==0 else (12,14,16)))<.5:
                    arms[-1]=[float('nan')]*5
            hip=p[24]-p[23]; hiproll=np.clip(np.arctan2(hip[1],hip[0]),-.15,.15)
            legs=[]
            for h,k,a in [(23,25,27),(24,26,28)]:
                if min(frame['world'][i][3] for i in [h,k,a])<.55:
                    legs.extend([0,-.08])
                else:
                    v=p[k]-p[h]; legs.extend([np.clip(np.arctan2(-v[2],-v[1]),-.5,1.2),-np.clip(angle(v,p[a]-p[k]),.04,1.8)])
            splay=float(np.clip(abs(p[27,0]-p[28,0])*.4,.02,.25)) if min(frame['world'][i][3] for i in [27,28])>.55 else .08
            bodies.append([lean,turn,roll,*head,*arms[0][:4],*arms[1][:4],arms[0][4],arms[1][4],hiproll,*legs,splay])
        if face is None:
            faces.append(np.full(len(FACE),np.nan))
        else:
            gap,width,lift,eyeL,eyeR,browL,browR,knit=face[:8]
            closeL=np.clip((1-eyeL/b[3])*1.35,0,1);closeR=np.clip((1-eyeR/b[4])*1.35,0,1)
            bl=np.clip((browL-b[5])*7,-1,1);br=np.clip((browR-b[6])*7,-1,1)
            smile=np.clip((width/b[1]-1)*2.6+(lift-b[2])*4,-.65,1)
            jaw=np.clip((gap-b[0])/.55,0,.8)
            grin=max(0,smile); squint=(closeL+closeR)*.25
            snarlL=np.clip((face[8]-b[8])*7,0,1);snarlR=np.clip((face[9]-b[9])*7,0,1)
            flare=np.clip((face[10]/b[10]-1)*3,0,1)
            wide=np.clip(((eyeL/b[3]+eyeR/b[4])*.5-1)*1.5,0,1)
            faces.append([(bl+br)*.5,np.clip((knit-b[7])*4,-1,1),smile,jaw,grin,squint,
                          np.clip(.15-gap,.0,.15),max(0,bl),max(0,br),max(0,-bl),max(0,-br),
                          closeL,closeR,closeL*.5,closeR*.5,grin*.5,jaw*.45,(snarlL+snarlR)*.4,snarlL,snarlR,flare,wide])
        for s,key in enumerate(['left','right']):
            value=hand(frame[key]);hands[s].append(value if value is not None else np.full(20,np.nan))
    body=fill_small_gaps(bodies,times,np.zeros(len(BODY)))
    facial=fill_small_gaps(faces,times,np.zeros(len(FACE)))
    h=[fill_small_gaps(v,times,REST) for v in hands]
    return times,np.column_stack([body,facial,*h])


def main():
    root=Path(sys.argv[1]);output=Path(sys.argv[2]);data={}
    for name,baseline in [('2510',(8,10)),('2511',(9,12)),('2512',(2.5,5))]:
        d=json.loads((root/(name+'.json')).read_text());data[name]=(d,*process(d,baseline))
    clips={};report={}
    for name,(source,start,end,loop) in TAKES.items():
        d,times,values=data[source]; mask=(times>=start)&(times<=end)
        samples=values[mask].copy();duration=(len(samples)-1)/d['fps']
        clips[name]=dict(source='IMG_'+source,range=[start,end],fps=d['fps'],duration=round(duration,5),loop=loop,
                         frames=np.round(samples,3).tolist())
        selected=[f for f in d['frames'] if start<=f['t']<=end]
        report[name]=dict(source=d['source'],sha256=d['sha256'],range=[start,end],frames=len(samples),
            detected={k:sum(f[k] is not None for f in selected) for k in ['pose','face','left','right']})
    payload=dict(version=1,keys=KEYS,clips=clips)
    output.write_text('/* Measured from Jessie’s Dec 12 performance. Generated by tools/mocap/retarget.py. */\nconst PALE_CAPTURE_DATA = '+json.dumps(payload,separators=(',',':'),ensure_ascii=False)+';\n')
    (root/'report.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(dict(clips=len(clips),frames=sum(len(c['frames']) for c in clips.values()),bytes=output.stat().st_size)))


if __name__=='__main__':
    main()
