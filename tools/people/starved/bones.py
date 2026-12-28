"""the skeleton of OpenSim's Rajagopal 2016 model, put together standing, in the game's axes (x to the side, y up, the front is -z), in metres, feet at 0"""
import numpy as np, xml.etree.ElementTree as ET, re, os
R=os.environ.get('OPENSIM_MODELS','/home/user/opensim-org/opensim-models/'); G=R+'Geometry/'
def vtp(f):
    r=ET.parse(G+f).getroot(); pc=r.find('.//Piece'); P=np.array(pc.find('Points/DataArray').text.split(),float).reshape(-1,3); q={a.get('Name'):np.array(a.text.split(),int) for a in pc.find('Polys').findall('DataArray')}; c,o=q['connectivity'],q['offsets']; t=[]; s=0
    for e in o:
        p=c[s:e]; s=e; t+=[(p[0],p[i],p[i+1]) for i in range(1,len(p)-1)]
    return P,np.array(t)
def model():
    r=ET.parse(R+'Models/Rajagopal/Rajagopal2016.osim').getroot(); B={}
    for b in r.iter('Body'): B[b.get('name')]=[(m.find('mesh_file').text,np.array(m.find('scale_factors').text.split(),float)) for m in b.iter('Mesh') if m.find('mesh_file') is not None]
    J={}
    for j in r.find('.//JointSet/objects'):
        fr={f.get('name'):(f.find('socket_parent').text.split('/')[-1],np.array(f.find('translation').text.split(),float),np.array(f.find('orientation').text.split(),float)) for f in j.find('frames')}; p,c=(fr[j.find(k).text] for k in ('socket_parent_frame','socket_child_frame')); J[c[0]]=(p[0],p[1]-c[1],j.get('name'),p[2],c[2])
    return B,J
if __name__=='__main__':
    B,J=model()
    for b in B: print(b,[m[0] for m in B[b]],J.get(b))
