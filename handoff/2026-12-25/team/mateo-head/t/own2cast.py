# own.json (t/fit.py) -> the FACE of tools/people/cast/mateo.py
import json
own=json.load(open('own.json')); p='/home/user/Esmaru-/tools/people/cast/mateo.py'; s=open(p).read(); a="sex=1., age=25, own={\n"; i=s.index(a)+len(a); j=s.index("'own/mateo': 1.",i)
it=[f"'{k}': {v:g}" for k,v in own.items()]; s=s[:i]+'    '+',\n    '.join(', '.join(it[n:n+6]) for n in range(0,len(it),6))+",\n    "+s[j:]; open(p,'w').write(s)
