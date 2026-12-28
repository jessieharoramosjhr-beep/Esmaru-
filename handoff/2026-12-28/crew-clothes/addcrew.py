# addcrew.py <slug> ...: puts one of the six into the game copy S/tomas (files, cast entry, lists). Run from anywhere.
import json,subprocess,re,sys,shutil
S='/tmp/claude-0/s/986414910618/scratchpad'; G=S+'/tomas'
SKIN={'battista':[.62,.425,.302],'ines':[.653,.441,.324],'arkaitz':[.7,.498,.396],'samuel':[.673,.504,.388],'diego':[.653,.424,.32],'fray-tomas':[.747,.531,.429]}
HT={'fray-tomas':1.64,'battista':1.70,'ines':1.63,'arkaitz':1.80,'samuel':1.71,'diego':1.66}
crew=json.loads(subprocess.check_output(['git','-C','/home/user/Esmaru-','show','a48a2228:game/story/cast.json']))
def walk(o,f):
    if isinstance(o,list): [walk(q,f) for q in o]
    elif isinstance(o,dict):
        if isinstance(o.get('id'),str) and 'dna' in o: f(o)
        [walk(q,f) for q in o.values()]
new={}; walk(crew,lambda o:new.setdefault(o['id'],o['dna']))
p=G+'/game/story/cast.json'; raw=open(p).read(); C=json.loads(raw)
for s in sys.argv[1:]:
    ids='crew.'+s; n=[0]
    def put(o):
        if o['id']==ids: o['dna']=new[ids]; n[0]+=1
    walk(C,put); assert n[0]==1,(s,n)
    for a,b in (('people',['.json','.bin','-bend.jpg','-bend-2k.jpg','-body.jpg','-skin.jpg','-skin-2k.jpg']),('hair',['.json','.bin']),('wear',['-day.json','-day.bin','-day-fold.jpg'])):
        for e in b: shutil.copy(f'{S}/crewtree/game/characters/{a}/{s}{e}',f'{G}/game/characters/{a}/{s}{e}')
    W=json.load(open(G+'/game/characters/wear/sets.json')); W[s+'-day']=json.load(open(S+'/crewtree/game/characters/wear/sets.json'))[s+'-day']; json.dump(W,open(G+'/game/characters/wear/sets.json','w'),indent=1)
    def sub(f,a,b,k=1):
        q=G+'/source/main/'+f; t=open(q).read(); 
        if b in t: return
        assert t.count(a)>=1,(f,a); open(q,'w').write(t.replace(a,b))
    def add(f,a,x):      # x after a, on every line that has a and not yet this one
        q=G+'/source/main/'+f; L=open(q).read().split('\n'); open(q,'w').write('\n'.join(l.replace(a,a+x,1) if a in l and "'%s'"%s not in l else l for l in L))
    if "'crew.%s'"%s not in open(G+'/source/main/055k-peoples-looks.js').read(): sub('055k-peoples-looks.js',"const CREW = { ","const CREW = { 'crew.%s': [%s], "%(s,', '.join(('%.3f'%v).lstrip('0') for v in SKIN[s])))
    for f in ('055zzz6zb-people-hair.js','055zzz7b-people.js'): add(f,"'aulinai-before', 'gil'",", '%s'"%s)
    add('055zzz7b-people.js',"const BROAD = new Set([","'%s', "%s)
    f=G+'/source/main/055zzz7k-wear.js'; t=open(f).read()
    if "%s-day'"%s not in t.split('LINEN =')[0]: t=t.replace("const WHO = { gil: 'gil-day', ","const WHO = { gil: 'gil-day', %s: '%s-day', "%(s if '-' not in s else repr(s),s),1); t=t.replace("const ONLY = new Set(['gil', ","const ONLY = new Set(['gil', '%s', "%s,1); open(f,'w').write(t)
    f=G+'/tests/crew-look.cjs'; t=open(f).read()
    if "'%s':"%s not in t: open(f,'w').write(t.replace('const HEIGHT={',"const HEIGHT={'%s':%.2f,"%(s,HT[s]),1))
ind=re.match(r'\{\n( +)',raw); open(p,'w').write(json.dumps(C,ensure_ascii=False,indent=len(ind.group(1)))+('\n' if raw.endswith('\n') else ''))
q=G+'/source/main/029-city-law-v112.js'; t=open(q).read(); i=t.index('const CAST_JSON112 = ')+len('const CAST_JSON112 = '); d,e=json.JSONDecoder().raw_decode(t[i:]); t=t[:i]+json.dumps(C,ensure_ascii=False,separators=(',',':'))+t[i+e:]; open(q,'w').write(t); print('in:',sys.argv[1:])
