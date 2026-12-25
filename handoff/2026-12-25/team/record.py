"""What the maker before you did, from their own record.
  python3 record.py <name>               the list of steps (number, time, what it was for)
  python3 record.py <name> 300 340       steps 300 to 340 in full: the command or edit, and what came back (long ones cut at 2500 characters)
  python3 record.py <name> find "words"  the steps whose text has these words
names: see records/ (without .jsonl)"""
import json,sys,os
D=os.path.dirname(os.path.abspath(__file__))+'/records/'
if len(sys.argv)<2: print(__doc__,'\n',sorted(f[:-6] for f in os.listdir(D))); sys.exit()
L=[json.loads(l) for l in open(D+sys.argv[1]+'.jsonl')]
def text(c):
    if isinstance(c,str): return c
    return '\n'.join(x.get('text') or ('[picture]' if x.get('type')=='image' else '') for x in c or [] if isinstance(x,dict))
S=[]; at={}
for e in L:
    m=e.get('message') or {}; c=m.get('content'); t=(e.get('timestamp') or '')[11:19]
    if not isinstance(c,list): continue
    for x in c:
        if x.get('type')=='text' and e['type']=='assistant': S.append([t,'says',x['text'],''])
        if x.get('type')=='thinking' and x.get('thinking'): S.append([t,'thinks',x['thinking'],''])
        if x.get('type')=='tool_use': at[x['id']]=len(S); i=x['input']; S.append([t,x['name'],i.get('command') or json.dumps(i,ensure_ascii=False),'',i.get('description') or i.get('file_path') or ''])
        if x.get('type')=='tool_result' and x.get('tool_use_id') in at: S[at[x['tool_use_id']]][3]=text(x.get('content'))
a=sys.argv[2:]
if not a:
    for n,s in enumerate(S): print(n,s[0],s[1],(s[4] if len(s)>4 and s[4] else s[2])[:170].replace('\n',' '))
elif a[0]=='find':
    for n,s in enumerate(S):
        if a[1].lower() in (s[2]+s[3]).lower(): print(n,s[0],s[1],(s[4] if len(s)>4 and s[4] else s[2])[:150].replace('\n',' '))
else:
    for n in range(int(a[0]),min(len(S),int(a[-1])+1)):
        s=S[n]; print(f'\n=== {n} {s[0]} {s[1]}',s[4] if len(s)>4 else ''); print(s[2][:2500]); 
        if s[3]: print('--- came back:\n'+s[3][:2500])
