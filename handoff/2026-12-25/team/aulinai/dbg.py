import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/hair'); sys.path.insert(0,'/home/user/Esmaru-/tools/people')
import people as salon
from groom import *
S_='/tmp/claude-0/s/205418869059/scratchpad/'
P,name,look,opt=salon.person(S_+'people2','aulinai',S_+'work2',S_+'hair/p2')
H,K,C=P.H,P.K,P.C; print('K',K,'C',C,'o',P.o)
px=-.012; A = H.on_scalp(direction(np.array([px / .078]), np.array([48 * DEG])))[0]; Bq = H.on_scalp(unit(np.array([[px * .45, .092, -.042]])))[0]; print(A-C,Bq-C)
o = dict(part=(A, Bq), thick=np.array([[0, .0010], [.02, .0050], [.05, .0115], [.09, .0185], [.14, .0245], [.6, .0255]]), front=(.05, .85), back=1.05, side_back=.12, down=.80); side=part_side(H,o)
inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG)
more = spread(112, inside(4.6), 11, hi=1.84); sd=side(more); print('left',(sd>0).sum(),'right',(sd<0).sum())
X,d0,_=trace(H,more,sd,o,np.full(len(more),.56),96); y0 = C[1] - .036 * K
low = np.array([min(np.argmax(x[:, 1] < y0) or 95, 95) for x in X]); pe = X[np.arange(len(X)), low]; phi = np.abs(np.arctan2(pe[:, 0], pe[:, 2] - C[2])) / DEG; sg = np.where(pe[:, 0] < 0, -1., 1.)
print(np.sort(phi[sg>0]).round(0)); print(np.sort(phi[sg<0]).round(0))
