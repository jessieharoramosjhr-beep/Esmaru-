#!/usr/bin/env node
/* Do two builds of the game make the same people? Builds about twenty of them (eleven villagers, six of a cast, two islanders, one of the Pale)
   at the three details, some in several outfits, and prints a fingerprint of everything a build leaves behind: the points, the body, its measures,
   the outline a skirt hangs on. With the same fingerprints a change to how bodies are made has changed nothing but its speed.
     GAME=/copy/before/game OUT=/tmp/a.json DNA=/tmp/who.json node tools/perf/same-bodies.cjs       (the first run writes who the villagers are)
     GAME=/copy/after/game  OUT=/tmp/b.json DNA=/tmp/who.json AGAINST=/tmp/a.json node tools/perf/same-bodies.cjs
   HEAD=1 also tells how many of the points, and how much of the time, are the head. docs/PERFORMANCE.md */
const L=require('./lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
(async()=>{const s=await L.serve(process.env.GAME||path.join(__dirname,'../../game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),deviceScaleFactor:1,serviceWorkers:'block'});
 await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);
 await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));const P=WebGLRenderingContext.prototype,sk=()=>sessionStorage.getItem('skip')==='1';let q=sk();setInterval(()=>q=sk(),300);for(const k of ['drawArrays','drawElements']){const o=P[k];P[k]=function(){if(!q)return o.apply(this,arguments)}}});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>{errs.push(e.message);log('ERR',e.message)});const ev=x=>p.evaluate(x=>__fix111.ev(x),x),cdp=await ctx.newCDPSession(p);
 await p.goto('http://127.0.0.1:'+s.address().port+'/index.html');await L.toTitle(p,true);await p.evaluate(()=>sessionStorage.setItem('skip','1'));await L.toSupper(p);log('supper');await p.waitForFunction(()=>!document.getElementById('arriving16'),null,{timeout:120000,polling:200});log('dark gone');
 await p.waitForTimeout(3000);await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(400);
 const DF=process.env.DNA,DN=DF&&fs.existsSync(DF)?JSON.parse(fs.readFileSync(DF)):null;
 const r=await ev(`(()=>{
  const u=new Uint32Array(1),fl=new Float32Array(u.buffer);
  const H=a=>{if(!a)return 0;let h=2166136261;if(ArrayBuffer.isView(a)){const w=a.byteLength%4===0?new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4):new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}}else for(let i=0;i<a.length;i++){fl[0]=a[i];h^=u[0];h=Math.imul(h,16777619)}return h>>>0};
  const D=(o,d=0)=>{if(o==null)return 'n';if(typeof o==='number')return Number.isFinite(o)?o.toPrecision(12):String(o);if(typeof o!=='object')return String(o).slice(0,40);if(ArrayBuffer.isView(o))return 'T'+o.length+':'+H(o);if(d>5)return '..';if(o instanceof Map)return 'M{'+[...o].map(([k,v])=>k+'='+D(v,d+1)).join(',')+'}';if(o instanceof Set)return 'S'+o.size;if(Array.isArray(o))return o.length>60?'A'+o.length+':'+H(o):'['+o.map(v=>D(v,d+1)).join(',')+']';return '{'+Object.keys(o).filter(k=>k!=='made').sort().map(k=>k+':'+D(o[k],d+1)).join(',')+'}'};
  const S=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)};
  const DN=${JSON.stringify(DN||null)};
  const seen=new Set(),P=[];for(const e of DN?[]:ents){if(e&&e.v&&e.v.dna&&!seen.has(e.v.dna.uid)){seen.add(e.v.dna.uid);P.push([e.v.name,e.v.dna,e.v.age])}if(P.length>=11)break}
  if(DN)for(const q of DN)P.push(q);else P.forEach((q,i)=>{q[1]=JSON.parse(JSON.stringify(q[1]));q[1].uid=880001+i});
  const seed=x=>{let q=x;return()=>{q=(q*16807)%2147483647;return q/2147483647}},mr=Math.random,rng=seed(77);
  for(const [id,sex,age] of [['a','m',34],['b','f',25],['c','m',61],['d','f',70],['e','m',9],['f','f',6]]){const d=castDNA112('hash.'+id,sex,{});P.push(['cast '+id,d,age])}
  {const d=castDNA112('hash.isl','m',{});Object.assign(d,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:true,hhOriginalRole:'walker',hhOriginalAge:28,mix118:0,out:originalWearPlainOutfits()});P.push(['islander',d,28]);const g=castDNA112('hash.isl2','f',{});Object.assign(g,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:true,hhOriginalRole:'walker',hhOriginalAge:28,mix118:0,out:originalWearPlainOutfits()});P.push(['islander f',g,28]);Math.random=seed(99);const t=turnedDNA({dna:castDNA112('hash.pale','f',{}),uid:991799,paint:[.54,.15,.11]});Math.random=mr;P.push(['pale',t,33])}
  const KEEP=P.slice(0,11).map(q=>[q[0],JSON.parse(JSON.stringify(q[1])),q[2]]);
  const out=[],r0=HU.res,one=HU.singleActorDetail,ms={};
  try{HU.singleActorDetail=0;for(const l of [.48,.9,1.3])for(const [n,d,a] of P)for(const ok of n==='cast a'||n==='cast b'?['everyday','work','cold','feast','sleep']:['everyday']){
   HU.res=l;Math.random=seed(4711);const t=performance.now();let m;try{m=buildHuman(d,ageBucket(a),ok)}catch(e){out.push([n,ok,l,'ERR '+e.message]);continue}const q=performance.now()-t;(ms[l]=ms[l]||[]).push(q);const pr=ISW117.prof.get(Number(d.uid));
   out.push([n,ok,l,m.n,H(m.v),S(D(m.D)),pr?S(D(Object.assign({},pr,{D:0,O:pr.O}))):'-',S(D(Object.keys(m).filter(k=>!['v','D','n'].includes(k)).map(k=>[k,m[k]]))),+q.toFixed(0)])}
   }finally{HU.res=r0;HU.singleActorDetail=one;Math.random=mr}
  const head=[];if(${process.env.HEAD?1:0})for(const [n,d,a] of P){const row=[n];for(const l of [.48,.9,1.3]){HU.res=l;const h0=hHead;let hm=0;hHead=function(){const t=performance.now();try{return h0.apply(this,arguments)}finally{hm+=performance.now()-t}};const t=performance.now();let m;try{m=buildHuman(d,ageBucket(a),'everyday')}finally{hHead=h0}const q=performance.now()-t;let c=0,hd=0;for(let i=0;i<m.n;i++){const b=Math.floor(m.v[i*16+9]+.02);if(b===2)c++;else if(b>=20)hd++}row.push([l,m.n,c,hd,+hm.toFixed(0),+q.toFixed(0)])}head.push(row)}
  HU.res=r0;return JSON.stringify({head,dna:KEEP,out,ms:Object.fromEntries(Object.entries(ms).map(([k,v])=>[k,{n:v.length,sum:Math.round(v.reduce((a,b)=>a+b,0)),median:Math.round(v.sort((a,b)=>a-b)[v.length>>1])}]))})})()`);
 const o=JSON.parse(r);if(DF&&!DN)fs.writeFileSync(DF,JSON.stringify(o.dna));for(const h of o.head)log(JSON.stringify(h));delete o.dna;if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(o));
 if(process.env.AGAINST){const q=JSON.parse(fs.readFileSync(process.env.AGAINST)).out;let bad=q.length!==o.out.length?1:0;q.forEach((x,i)=>{const y=o.out[i]||[];const d=[];for(let k=0;k<x.length-1;k++)if(x[k]!==y[k])d.push(k);if(d.length){bad++;log('DIFFERENT',x.slice(0,3).join(' '),d.map(k=>['name','outfit','detail','points','body','measures','outline','rest'][k]).join(', '))}});log(bad?'NOT the same people: '+bad:'the same people, all '+q.length);if(bad)process.exitCode=1}
 log('builds',o.out.length,JSON.stringify(o.ms));
 if(process.env.PROF){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
  await ev(`(()=>{const seen=new Set(),P=[];for(const e of ents){if(e&&e.v&&e.v.dna&&!seen.has(e.v.dna.uid)){seen.add(e.v.dna.uid);P.push([e.v.name,e.v.dna,e.v.age])}if(P.length>=9)break}const r0=HU.res;try{for(let k=0;k<2;k++)for(const l of [.9,1.3])for(const [n,d,a] of P){HU.res=l;buildHuman(d,ageBucket(a),'everyday')}}finally{HU.res=r0}})()`);
  const {profile}=await cdp.send('Profiler.stop');const r=L.top(profile,60);log('self');for(const x of r.self.slice(0,34))console.log('  ',x);log('inc');for(const x of r.inc.slice(0,60))console.log('  ',x)}
 log('errors',errs.length);log('done');process.exit(process.exitCode||0)})().catch(e=>{console.log('FAIL',e.message.split('\n').slice(0,3).join(' | '));process.exit(1)});
