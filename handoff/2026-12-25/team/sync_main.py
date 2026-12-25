# bring the shared main checkout up to a commit without touching what the makers are changing: sync_main.py <commit>
import subprocess,sys,os
M='/home/user/Esmaru-'; g=lambda *a:subprocess.run(['git','-C',M,*a],capture_output=True,check=True).stdout
new=g('rev-parse',sys.argv[1]).decode().strip(); old=g('rev-parse','HEAD').decode().strip()
kept=[]; done=0
for p in g('diff','--no-renames','--name-only','-z',old,new).decode().split('\0'):
    if not p: continue
    f=os.path.join(M,p)
    def blob(c):
        r=subprocess.run(['git','-C',M,'show',c+':'+p],capture_output=True); return r.stdout if r.returncode==0 else None
    a,b=blob(old),blob(new); cur=open(f,'rb').read() if os.path.exists(f) else None
    if cur==b: done+=1; continue
    if cur==a:
        if b is None: os.remove(f)
        else: os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'wb').write(b)
        done+=1
    else: kept.append(p)
g('reset','-q',new); print('main checkout at',new[:7],done,'files brought up; kept as the makers have them:',kept)
