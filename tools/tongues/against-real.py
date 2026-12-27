#!/usr/bin/env python3
"""Is a word of Saro, Tálo or Hiromb also a word in a real language? The Language Brief says none may be taken from one.
Lists words with the same sound (tones, marks and long vowels left out) and the same sense, and then those one letter off.
A match on sound alone is chance, and is not listed. How to run it, and what it found: docs/LANGUAGE-CHECKERS.md

  mkdir real; for L in Wolof Fula Bambara Yoruba Gun Ewe Akan Hausa Nupe Swahili Lingala Zulu; do
    curl -o real/$L.jsonl https://kaikki.org/dictionary/$L/kaikki.org-dictionary-$L.jsonl; done
  python3 -I tools/tongues/against-real.py real
The dictionaries are Wiktionary's (CC BY-SA), read through kaikki.org. Keep them out of this repository."""
import json,glob,re,unicodedata,sys,subprocess,os
D=sys.argv[1]
def plain(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c)); s=s.translate(str.maketrans({'ɔ':'o','ɛ':'e','ə':'e','ɓ':'b','ɗ':'d','ŋ':'ng','ɲ':'ny','ƙ':'k','ɖ':'d','ƒ':'f','ɣ':'g','ʋ':'v','ñ':'n','ẹ':'e','ọ':'o','ṣ':'s','ƴ':'y','ε':'e'}))
    s=re.sub(r'[^a-z ]','',s); return re.sub(r'([a-z])\1+',r'\1',s)
STOP=set('a an the to of in on at and or be is it one some for with by from as that this used who which not something someone person thing kind type any etc sb sth his her their you i he she they we us him them me my your our do has have was are'.split())
def stem(w): return re.sub(r'(ing|ed|es|s)$','',w) if len(w)>4 else w
def words(g): return {stem(w) for w in re.findall(r'[a-z]+',re.sub(r'\([^)]*\)',' ',g.lower())) if w not in STOP}
R={}
for f in glob.glob(D+'/*.jsonl'):
    lang=os.path.basename(f)[:-6]
    for l in open(f,encoding='utf8'):
        try:o=json.loads(l)
        except Exception:continue
        if o.get('pos') in('name','character','romanization'):continue
        for s in o.get('senses',[]):
            if 'form_of' in s: continue
            for g in s.get('glosses',[]): R.setdefault(plain(o['word']),[]).append((lang,o['word'],g))
def near(a,b):
    if a==b:return 0
    if abs(len(a)-len(b))>1:return 9
    if len(a)==len(b): return 1 if sum(x!=y for x,y in zip(a,b))==1 else 9
    if len(a)>len(b):a,b=b,a
    for i in range(len(b)):
        if b[:i]+b[i+1:]==a:return 1
    return 9
HERE=os.path.dirname(os.path.abspath(__file__))
W=json.loads(subprocess.check_output(['node','-e',"const T=require('"+HERE+"/lib.cjs');const o={};for(const t of T.GROW)o[t]=T.words(t).map(w=>({word:w.word,gloss:w.gloss,from:w.from}));console.log(JSON.stringify(o))"]));keys=list(R)
from collections import defaultdict
bylen=defaultdict(list)
for k in keys:bylen[len(k)].append(k)
same=[];close=[]
for t in W:
    for w in W[t]:
        p=plain(w['word']); gw=words(w['gloss'])
        if not p or not gw: continue
        for l,o,g in R.get(p,[]):
            if gw&words(g): same.append((t,w['word'],w['gloss'],l,o,g[:70],w['from']))
        if len(p)>=4:
            for L in(len(p)-1,len(p),len(p)+1):
                for k in bylen[L]:
                    if near(p,k)==1:
                        for l,o,g in R[k]:
                            if gw&words(g): close.append((t,w['word'],w['gloss'],l,o,g[:70],w['from']))
print(len(R),'real words;',sum(map(len,W.values())),'of ours')
print('SAME SOUND AND SENSE');[print(' ',x) for x in same]
print('ONE LETTER OFF, SAME SENSE');[print(' ',x) for x in close]
