#!/usr/bin/env node
/* Makes game/story/shader-book.json (SHADE16, 000-b) out of what tools/perf/tour.cjs saw:
     CHROME=/usr/bin/chromium node tools/perf/shader-book.cjs --link   compile and link the entire book in WebGL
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
if (dir === '--link') {
  // --renew also edits related variants that the latest tour never used.
  // Compile them too before shipping. CHROME selects the system browser.
  (async () => {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined,
      args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
    try {
      const page = await browser.newPage();
      const result = await page.evaluate(({ text, pairs }) => {
        const gl = document.createElement('canvas').getContext('webgl');
        if (!gl) throw Error('WebGL unavailable');
        for (const ext of ['OES_standard_derivatives','EXT_shader_texture_lod','WEBGL_draw_buffers','EXT_frag_depth']) gl.getExtension(ext);
        const errors = [], shaders = new Map();
        function compile(type, index) {
          const key = type + ':' + index;
          if (shaders.has(key)) return shaders.get(key);
          const shader = gl.createShader(type);
          gl.shaderSource(shader,text[index]);
          gl.compileShader(shader);
          shaders.set(key,shader);
          return shader;
        }
        for (const [v,f] of pairs) {
          const program = gl.createProgram(), vs = compile(gl.VERTEX_SHADER,v), fs = compile(gl.FRAGMENT_SHADER,f);
          gl.attachShader(program,vs);
          gl.attachShader(program,fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program,gl.LINK_STATUS)) errors.push({v,f,link:gl.getProgramInfoLog(program),
            vertex:gl.getShaderInfoLog(vs),fragment:gl.getShaderInfoLog(fs)});
          gl.deleteProgram(program);
        }
        if (gl.isContextLost()) throw Error('WebGL context lost');
        return {total:pairs.length,errors};
      }, require('../../game/story/shader-book.json'));
      console.log(JSON.stringify(result));
      if (!result.total || result.errors.length) process.exitCode = 1;
    } finally { await browser.close(); }
  })().catch(e => { console.error(e); process.exitCode = 1; });
  return;
}
if(dir==='--add'||dir==='--check'){const f=path.resolve(__dirname,'../../game/story/shader-book.json'),b=JSON.parse(fs.readFileSync(f)),at=new Map(b.text.map((t,i)=>[t,i])),num=t=>{if(!at.has(t)){at.set(t,b.text.length);b.text.push(t)}return at.get(t)},have=new Set(b.pairs.map(p=>p.join()));let n=0,of=0;
  for(const u of process.argv.slice(3))for(const [v,g] of JSON.parse(fs.readFileSync(u)).used){of++;if(at.has(v)&&at.has(g)&&have.has(at.get(v)+','+at.get(g)))continue;n++;console.log('missing:',v.length,g.length,g.replace(/\s+/g,' ').slice(-90));if(dir==='--add'){const p=[num(v),num(g)];have.add(p.join());b.pairs.push(p)}}
  if(n&&dir==='--add')fs.writeFileSync(f,JSON.stringify(b));console.log(n,'of',of,'were missing;',b.pairs.length,'shaders in the book');process.exit(0)}
if(dir==='--renew'){   /* a shader that was changed stands in the book with its old words, in every variant: each device builds it for nothing, and the new one in the middle of play. So every change is carried over to all of them.
     Until 29 Dec 2026 only one change in one place of the picture's half was found; 1.14.61 changed the light in several places of sixteen shaders, and the book kept the old ones. Now the two are laid side by side, statement by statement */
  const f=path.resolve(__dirname,'../../game/story/shader-book.json'),b=JSON.parse(fs.readFileSync(f)),U=[];for(const u of process.argv.slice(3))U.push(...JSON.parse(fs.readFileSync(u)).used);
  const S='\u0001',used=new Set(U.map(p=>p.join(S))),words=new Set(U.flat()),cut=s=>s.match(/[^;{}\n]*[;{}\n]|[^;{}\n]+$/g)||[],P=b.pairs.map(([i,j])=>[b.text[i],b.text[j]]),have=new Set(P.map(p=>p.join(S)));
  const like=(x,y)=>{if(x===y)return 1;const n=new Map(),A=cut(x),B=cut(y);let c=0;for(const t of A)n.set(t,(n.get(t)||0)+t.length);for(const t of B){const q=n.get(t)||0;if(q>0){c+=t.length;n.set(t,q-t.length)}}return 2*c/(x.length+y.length)};
  const hunks=(x,y)=>{const A=cut(x),B=cut(y),n=A.length,m=B.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1)),H=[];for(let i=n;i--;)for(let j=m;j--;)D[i][j]=A[i]===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
    for(let i=0,j=0;i<n||j<m;){if(i<n&&j<m&&A[i]===B[j]){i++;j++;continue}const i0=i,j0=j;while((i<n||j<m)&&!(i<n&&j<m&&A[i]===B[j]))if(j>=m||i<n&&D[i+1][j]>=D[i][j+1])i++;else j++;
      const pre=B.slice(Math.max(0,j0-3),j0).join(''),post=A.slice(i,i+3).join('');H.push([pre+A.slice(i0,i).join('')+post,pre+B.slice(j0,j).join('')+post])}return H};   /* worked through from the top: what stands before a change has its new words already, what follows still has the old ones */
  const apply=(t,H)=>{let n=0;for(const [o,w] of H){const i=t.indexOf(o);if(i<0||t.indexOf(o,i+1)>=0)continue;t=t.slice(0,i)+w+t.slice(i+o.length);n++}return [t,n]};
  const now=new Map(),carry=[];let left=0;
  for(const k of used){if(have.has(k))continue;const [v,g]=k.split(S);let r=.8,q=null;for(const p of P){if(used.has(p.join(S))||p[0]!==v&&p[1]!==g&&p[0].slice(0,60)!==v.slice(0,60))continue;const s=Math.min(like(p[0],v),like(p[1],g));if(s>r){r=s;q=p}}
    if(!q){left++;continue}if(process.env.SAY)console.log(r.toFixed(3),q[0].length,q[1].length,"->",v.length,g.length);for(const [o,w] of [[q[0],v],[q[1],g]])if(o!==w&&!words.has(o)&&!now.has(o)){now.set(o,w);carry.push(hunks(o,w))}}
  let n=0,also=0;const seen=new Set();b.text=b.text.map(t=>{if(now.has(t)){n++;return now.get(t)}if(words.has(t))return t;let k=0;for(const H of carry){const [s,c]=apply(t,H.filter(h=>{const id=t.length+S+h[0];return !seen.has(id)&&t.includes(h[0])}));if(c){for(const h of H)seen.add(t.length+S+h[0]);t=s;k+=c}}seen.clear();if(k)also++;return t});
  const at=new Map(),text=[],num=t=>{if(!at.has(t)){at.set(t,text.length);text.push(t)}return at.get(t)},one=new Set(),pairs=[];for(const [i,j] of b.pairs){const p=[num(b.text[i]),num(b.text[j])],k=p.join();if(one.has(k))continue;one.add(k);pairs.push(p)}
  const was=b.pairs.length;b.text=text;b.pairs=pairs;if(n||also)fs.writeFileSync(f,JSON.stringify(b));console.log(n,'texts renewed,',also,'variants of them that this device does not use as well;',was-pairs.length,'pairs had become the same;',left,'of the used ones are new (--add);',pairs.length,'shaders in the book');process.exit(0)}
const order=['supper','supperReply16','crawl16','lamp','home'];const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort((a,b)=>{const k=f=>{const i=order.indexOf(f.replace(/^\w+-|\.json$/g,''));return i<0?99:i};return k(a)-k(b)||a.localeCompare(b)});let seq=0;
for(const f of files)for(const [v,g] of JSON.parse(fs.readFileSync(path.join(dir,f))).used){const k=v+'\u0001'+g,e=by.get(k);if(e)e.n.add(f);else by.set(k,{v,g,n:new Set([f]),i:seq++})}
const L=[...by.values()].sort((a,b)=>(b.n.size>files.length*.6)-(a.n.size>files.length*.6)||a.i-b.i),text=[],at=new Map(),num=t=>{if(!at.has(t)){at.set(t,text.length);text.push(t)}return at.get(t)};
const pairs=L.map(e=>[num(e.v),num(e.g)]),out=path.resolve(__dirname,'../../game/story/shader-book.json');fs.writeFileSync(out,JSON.stringify({v:1,pairs,text}));
console.log(pairs.length,'shaders from',files.length,'visits,',(fs.statSync(out).size/1024).toFixed(0)+' KB →',path.relative(process.cwd(),out));
