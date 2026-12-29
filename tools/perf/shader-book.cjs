#!/usr/bin/env node
/* Makes game/story/shader-book.json (SHADE16, 000-b) out of what tools/perf/tour.cjs saw:
     node tools/perf/shader-book.cjs /path/to/tour-output
   Shaders the most missions need come first, then in the order they were asked for. Each text is stored once.
   Run the tour again after changing a shader: one that is missing still works, it is just built in the middle of play.
     node tools/perf/shader-book.cjs --add /path/to/used.json…
   puts in what a single visit used and the book lacks (a scene the tour never reaches), after everything else. The file is {used:[[vertex,fragment],…]}.
     node tools/perf/shader-book.cjs --check /path/to/used.json…
   only says what is missing.
     node tools/perf/shader-book.cjs --renew /path/to/used.json…
   first, after a shader was changed in one place: its old words in the book become the new ones, in every variant of it (a stronger device's too). Then --add what is really new.
   used.json is what tools/perf/play.cjs leaves in OUT (*-used.json). */
const fs=require('node:fs'),path=require('node:path'),dir=process.argv[2],by=new Map();if(!dir){console.log('usage: shader-book.cjs <tour output folder> | --add <used.json…> | --renew <used.json…> | --check <used.json…>');process.exit(2)}
if(dir==='--add'||dir==='--check'){const f=path.resolve(__dirname,'../../game/story/shader-book.json'),b=JSON.parse(fs.readFileSync(f)),at=new Map(b.text.map((t,i)=>[t,i])),num=t=>{if(!at.has(t)){at.set(t,b.text.length);b.text.push(t)}return at.get(t)},have=new Set(b.pairs.map(p=>p.join()));let n=0,of=0;
  for(const u of process.argv.slice(3))for(const [v,g] of JSON.parse(fs.readFileSync(u)).used){of++;if(at.has(v)&&at.has(g)&&have.has(at.get(v)+','+at.get(g)))continue;n++;console.log('missing:',v.length,g.length,g.replace(/\s+/g,' ').slice(-90));if(dir==='--add'){const p=[num(v),num(g)];have.add(p.join());b.pairs.push(p)}}
  if(n&&dir==='--add')fs.writeFileSync(f,JSON.stringify(b));console.log(n,'of',of,'were missing;',b.pairs.length,'shaders in the book');process.exit(0)}
if(dir==='--renew'){   /* a shader that was changed stands in the book with its old words, in every variant: each device builds it for nothing, and the new one in the middle of play. One change in one place is carried over to all of them */
  const f=path.resolve(__dirname,'../../game/story/shader-book.json'),b=JSON.parse(fs.readFileSync(f)),used=new Set(),S='\u0001';let n=0;for(const u of process.argv.slice(3))for(const p of JSON.parse(fs.readFileSync(u)).used)used.add(p.join(S));
  const has=()=>new Set(b.pairs.map(([i,j])=>b.text[i]+S+b.text[j]));
  for(const k of used){if(has().has(k))continue;const [v,g]=k.split(S);for(const [i,j] of b.pairs){const o=b.text[j];if(b.text[i]!==v||used.has(v+S+o))continue;let s=0,e=0;while(s<o.length&&o[s]===g[s])s++;while(e<o.length-s&&o[o.length-1-e]===g[g.length-1-e])e++;
    const was=o.slice(s,o.length-e),now=g.slice(s,g.length-e);if(was.length>400||now.length>1200||s<200||e<200)continue;const from=o.slice(s-80,s)+was+o.slice(o.length-e,o.length-e+80),to=o.slice(s-80,s)+now+o.slice(o.length-e,o.length-e+80);
    b.text=b.text.map(t=>t.includes(from)?(n++,t.split(from).join(to)):t);console.log('renewed:',JSON.stringify(now.slice(0,90)));break}}
  if(n)fs.writeFileSync(f,JSON.stringify(b));console.log(n,'texts renewed;',b.pairs.length,'shaders in the book');process.exit(0)}
const order=['supper','supperReply16','crawl16','lamp','home'];const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>{const k=f=>{const i=order.indexOf(f.replace(/^\w+-|\.json$/g,''));return i<0?99:i};return k(a)-k(b)||a.localeCompare(b)});let seq=0;
for(const f of files)for(const [v,g] of JSON.parse(fs.readFileSync(path.join(dir,f))).used){const k=v+'\u0001'+g,e=by.get(k);if(e)e.n.add(f);else by.set(k,{v,g,n:new Set([f]),i:seq++})}
const L=[...by.values()].sort((a,b)=>(b.n.size>files.length*.6)-(a.n.size>files.length*.6)||a.i-b.i),text=[],at=new Map(),num=t=>{if(!at.has(t)){at.set(t,text.length);text.push(t)}return at.get(t)};
const pairs=L.map(e=>[num(e.v),num(e.g)]),out=path.resolve(__dirname,'../../game/story/shader-book.json');fs.writeFileSync(out,JSON.stringify({v:1,pairs,text}));
console.log(pairs.length,'shaders from',files.length,'visits,',(fs.statSync(out).size/1024).toFixed(0)+' KB →',path.relative(process.cwd(),out));
