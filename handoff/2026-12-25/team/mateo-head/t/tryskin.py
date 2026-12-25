# the skin at half size, no grown roots: tryskin.py <npz> <out folder>   (about a quarter of the work of the real one)
import sys; R='/home/user/Esmaru-/tools/'; sys.path[:0]=[R+'people',R+'leads']; import skinmap; skinmap.SIZE=1024
for k in skinmap.PATCH: skinmap.PATCH[k]=tuple(v/2 for v in skinmap.PATCH[k])
import skin,time; t=time.time(); S='/tmp/claude-0/s/205418869059/scratchpad/'; skin.main(S+'work2/lisuna.npz',sys.argv[1],'mateo',sys.argv[2]); print('took',round(time.time()-t))
