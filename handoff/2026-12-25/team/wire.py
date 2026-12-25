# wire.py <checkout> <slug> ...: put finished people into the game: their files from the shared checkout, their names in the two modules and the test, their row in the document
import sys,re,json,shutil,glob,os
A='/home/user/Esmaru-/'; T='/tmp/claude-0/s/205418869059/scratchpad/team/'; R=sys.argv[1].rstrip('/')+'/'; W=sys.argv[2:]; rows=json.load(open(T+'rows.json'))
def cp(p):
    if os.path.isdir(A+p): return
    os.makedirs(os.path.dirname(R+p),exist_ok=True); shutil.copy2(A+p,R+p); print('  ',p,os.path.getsize(A+p)//1024,'KB')
for s in W:
    print(s); assert os.path.exists(A+f'tools/people/cast/{s}.py'),s
    for p in [f'tools/people/cast/{s}.py']+[q[len(A):] for q in sorted(glob.glob(A+f'game/characters/people/{s}*')+glob.glob(A+f'game/characters/hair/{s}.*'))]: cp(p)
    m=re.search(r"HAIR *= *dict\(style='([a-z0-9-]+)'",open(A+f'tools/people/cast/{s}.py').read()); assert m,'no style '+s
    if not os.path.exists(R+f'tools/hair/styles/{m[1]}.py') or open(R+f'tools/hair/styles/{m[1]}.py').read()!=open(A+f'tools/hair/styles/{m[1]}.py').read(): cp(f'tools/hair/styles/{m[1]}.py')
    for f in ('055zzz6zb-people-hair.js','055zzz7b-people.js'):
        t=open(R+'source/main/'+f).read(); L=re.search(r"const OWN = new Set\(\[([^\]]*)\]\)",t); assert L,f
        if f"'{s}'" not in L[1]: t=t[:L.end(1)]+f", '{s}'"+t[L.end(1):]; open(R+'source/main/'+f,'w').write(t)
    t=open(R+'tests/people-look.cjs').read(); L=re.search(r"WHO=\[([^\]]*)\]",t); assert L
    if f"'{s}'" not in L[1]: t=t[:L.end(1)]+f",'{s}'"+t[L.end(1):]; open(R+'tests/people-look.cjs','w').write(t)
    t=open(R+'docs/research/PEOPLE-LOOK.md').read(); r=rows[s]; assert 'To be written' not in r[2],'write the row for '+s; line='| '+' | '.join(r)+' |\n'
    if '| '+r[0] not in t: i=t.index('\n## Gaps'); t=t[:i].rstrip('\n')+'\n'+line+t[i:]; open(R+'docs/research/PEOPLE-LOOK.md','w').write(t)
for f in ('055zzz6zb-people-hair.js','055zzz7b-people.js'): print(re.search(r"const OWN[^\n]*?\]\)",open(R+'source/main/'+f).read())[0])
