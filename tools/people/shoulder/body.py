"""his body, welded, in the tools' own axes (x to his left, y up, z to the front), for everything done here"""
import os, sys; sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
from lk import *; import anatomy as A
from scipy.spatial import cKDTree
z=load(); nh=int(z['nh']); P_=z['P'][nh:]; T_own=z['I'][(z['I']>=nh).all(1)]-nh; f,inv=A.weld(P_); Q=P_[f]; T=inv[T_own]; W0=z['W'][nh:][f]; WH0=z['WH'][nh:][f]; O=z['O']*G
arm=W0[:,A.ARM[1]].sum(1); armR=W0[:,A.ARM[-1]].sum(1)
def edges(T): return np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
