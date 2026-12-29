#!/usr/bin/env node
/* Plays the supper or a mission with the controller, as an iPhone 13 or a Chromebook, and says which pictures took long and what they were doing.
   Run it before and after a change that touches anything people see in play (docs/PERFORMANCE-MISTAKES.md, docs/PERFORMANCE.md; work sheet 58).
     node tools/perf/play.cjs                                   the first five minutes from the birthday supper on (SECS=372: with Ralena's whole memory of the raid)
     FROM=homeward SECS=70 WALK=1 node tools/perf/play.cjs      a mission of Settings, Story (names: tools/perf/tour.cjs), walking and turning
     MEMORY=1 SECS=135 node tools/perf/play.cjs                 the supper from Ralena's memory on (holds Y: Skip supper), to the run after it
     DEVICE=chromebook GAME=../other/game OUT=/tmp/before node tools/perf/play.cjs
     INIT=/path/script.js  a script of yours put into the page before the game; what it leaves in window.__say is printed at the end
     PROF=1  keeps the profile (open it in Chrome's developer tools, Performance)     HEAP=1  who asks for memory     SLOW=40  from how many ms on a picture is told of
   What to read: the line AFTER THE DARK, above all the longest picture and how many took over 100 ms; then the long pictures one by one, and "bodies built": each with its time, how fine it is and why.
   Drawing itself is left out and pictures come thirty a second by the clock (HZ), for a computer without a graphics chip would otherwise make the page wait for its painting.
   Alone on the machine, or the times mean nothing. They are this computer's, not a phone's. */
'use strict';
const L=require('./lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
const D=process.env.DEVICE||'iphone',SECS=+(process.env.SECS||300),FROM=process.env.FROM||'supper',SLOW=+(process.env.SLOW||40),OUT=process.env.OUT||path.join(os.tmpdir(),'esmaru-play');fs.mkdirSync(OUT,{recursive:true});
const NAME=path.join(OUT,D+'-'+FROM),busy=os.loadavg()[0];if(busy>1.5)log('THE MACHINE IS BUSY (load '+busy.toFixed(1)+'): the times below are too long and can not be compared. Counts are right.');
(async()=>{const s=await L.serve(process.env.GAME||path.resolve(__dirname,'../../game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile(D),deviceScaleFactor:1,serviceWorkers:'block'});
 if(D==='chromebook')await ctx.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>4}));if(D==='iphone')await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));
 await L.pad.install(ctx);
 await ctx.addInitScript(h=>{window.__hz=h},+(process.env.HZ??30));
 if(process.env.INIT)await ctx.addInitScript({path:path.resolve(process.env.INIT)});
 await ctx.addInitScript(id=>{window.__seed=905357006;window.__HH_TEST=1;if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));
  if(!sessionStorage.getItem('tour16')){sessionStorage.setItem('tour16','1');if(id!=='supper')sessionStorage.setItem('story16',JSON.stringify({go:id,from:{slot:null,last:null}}))}
  const skip=()=>sessionStorage.getItem('skip')==='1'||id!=='supper',P=WebGLRenderingContext.prototype,Q=window.__q={list:[],tex:0,buf:0,link:0,n:0,on:false};let sk=skip();setInterval(()=>{sk=skip()},500);
  for(const k of ['drawArrays','drawElements']){const o=P[k];P[k]=function(){Q.n++;if(!sk)return o.apply(this,arguments)}}
  {const g0=P.getExtension;P.getExtension=function(n){const x=g0.apply(this,arguments);if(x&&/instanced_arrays/i.test(n)&&!x.__sk){x.__sk=1;const q=Object.getPrototypeOf(x);for(const k of ['drawArraysInstancedANGLE','drawElementsInstancedANGLE']){const o=x[k];x[k]=function(){Q.n++;if(!sk)return o.apply(x,arguments)}}}return x}}
  for(const k of ['clear','generateMipmap','copyTexImage2D','copyTexSubImage2D']){const o=P[k];P[k]=function(){if(!sk)return o.apply(this,arguments)}}
  {const o=P.texImage2D;P.texImage2D=function(){Q.tex++;return o.apply(this,arguments)}}{const o=P.bufferData;P.bufferData=function(t,d){Q.buf+=typeof d==='number'?d:d?d.byteLength:0;return o.apply(this,arguments)}}{const o=P.linkProgram;P.linkProgram=function(){Q.link++;return o.apply(this,arguments)}}
  const raf0=requestAnimationFrame.bind(window),caf0=cancelAnimationFrame.bind(window),HZ=+window.__hz||0;let rq=[],rt=0,rk=0,rn=1e6;
  // HZ=30: pictures come at that pace whatever the browser needs to put them on the screen (in software: 300 ms), so what goes by time (blood, the small map, rooms) has the share of a picture it has on a phone
  const run=()=>{rt=0;const a=rq;rq=[];const ts=performance.now();for(const [,f] of a){try{f(ts)}catch(e){setTimeout(()=>{throw e})}}},raf=cb=>{if(!HZ||!sk)return raf0(cb);const id=++rn;rq.push([id,cb]);if(!rt){const now=performance.now();rk=Math.max(now,rk+1000/HZ);rt=setTimeout(run,Math.max(0,rk-now))}return id};
  if(HZ){const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k){const g=o.apply(this,arguments);if(g&&/webgl/.test(k)&&sk)this.style.visibility='hidden';return g}}   // else the page waits five sixths of its time for a picture nobody looks at
  window.cancelAnimationFrame=id=>{if(id>1e6)rq=rq.filter(x=>x[0]!==id);else caf0(id)};
  window.requestAnimationFrame=cb=>raf(ts=>{const a=performance.now(),x=Q.tex,y=Q.buf,z=Q.link,n=Q.n,w=!!(window.HH&&HH.warm16&&HH.warm16.busy);try{cb(ts)}finally{const d=performance.now()-a;if(Q.on&&(Q.n>n||d>4))Q.list.push([a,d,Q.tex-x,Q.buf-y,Q.link-z,Q.n-n,w||!!(window.HH&&HH.warm16&&HH.warm16.busy)?1:0])}})},FROM);
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>{errs.push(e.message);log('ERR',e.message)});const ev=x=>p.evaluate(x=>__fix111.ev(x),x),J=async x=>JSON.parse(await ev('JSON.stringify('+x+')')),cdp=await ctx.newCDPSession(p);
 await p.goto('http://127.0.0.1:'+s.address().port+'/index.html',{timeout:180000});
 if(FROM==='supper'){await L.toTitle(p,D==='iphone');log('title');await p.evaluate(()=>sessionStorage.setItem('skip','1'));await L.toSupper(p);log('supper');await p.waitForFunction(()=>!document.getElementById('arriving16'),null,{timeout:120000,polling:200});log('dark gone',JSON.stringify(await J('HH.warm16.last')))}
 else{if(D==='iphone'){await p.waitForFunction(()=>!document.querySelector('#boot110')||document.querySelector('#boot110.tap16'),null,{timeout:200000});if(await p.locator('#boot110.tap16').count())await p.tap('#boot110')}
  await p.waitForFunction(id=>{try{return __fix111.ev(`HH.story16.trace().leg===${JSON.stringify(id)}&&!!HH.islandNight.active`)}catch(_){return false}},FROM,{timeout:240000,polling:300});log('there')}
 await ev(`(()=>{const B=window.__b=[],b0=buildHuman;buildHuman=function(dn,age){const a=performance.now(),r=b0.apply(this,arguments);let w='';try{const e=ents.find(e=>e&&e.v&&e.v.dna&&e.v.dna.uid===dn.uid);const c=C117.cast.find(q=>q.dna&&q.dna.uid===dn.uid);w=(c&&'cast '+c.who)||(e&&e.v.name)||dn.castId||''}catch(_){}B.push([a,performance.now()-a,dn.uid,w,HU.res,r&&r.n,'v'+dn._v+' age '+age+' '+arguments[2]+' fat '+dn.fat+' fit '+dn.fit+' '+JSON.stringify(arguments[3]||null)]);return r}})()`);
 // V8 may inline the busy-loop marker. In Chromium NavigationStart uses the
 // profiler's monotonic clock and is the origin of performance.now().
 await cdp.send('Performance.enable');
 const origin=(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='NavigationStart')?.value;
 await cdp.send('Performance.disable');
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:+(process.env.EVERY||1000)});await cdp.send('Profiler.start');if(process.env.HEAP){await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startSampling',{samplingInterval:16384,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})}
 const m0=await p.evaluate(()=>{window.__q.on=true;const a=performance.now();(function __mark16(){const e=performance.now()+25;while(performance.now()<e);})();return a});
 const detail=await J('({bySize:HH.bySize16?.on,steps:HH.bodySteps16?.on})');log('detail',detail);
 if(process.env.MEMORY&&FROM==='supper'){await L.pad.press(p,L.pad.Y,5200);log('Skip supper held',JSON.stringify(await J('({mem:!!HH.birthday16?.trace?.().inside,t:HH.birthday16?.trace?.().time})')))}
 const T1=Date.now();let i=0;const where=()=>J(`({at:[+P.x.toFixed(1),+P.z.toFixed(1)],who:ents.length,cast:C117.cast.length,t:HH.birthday16?.trace?HH.birthday16.trace().time:null,leg:HH.story16?.trace?.().leg,mem:!!(HH.birthday16?.trace&&HH.birthday16.trace().inside)})`).catch(()=>null);const marks=[];
 while(Date.now()-T1<SECS*1000){i++;if(process.env.WALK){await L.pad.axis(p,1,i%7===6?0:-1);await L.pad.axis(p,2,[0,.4,0,0,-.4,.4,0,-.4][i%8])}else await L.pad.axis(p,2,[0,.5,0,-.5][i%4]);await p.waitForTimeout(1300);if(i%3===0)await L.pad.press(p,L.pad.A,90).catch(()=>{});if(i%8===0){const w=await where();marks.push([await p.evaluate(()=>performance.now()),w]);if(i%24===0)log(JSON.stringify(w))}}
 if(process.env.HEAP){const {profile:h}=await cdp.send('HeapProfiler.stopSampling'),M=new Map();let all=0;const go=(n,up)=>{const k=(n.callFrame.functionName||'(anon)')+'@'+(n.callFrame.lineNumber+1)+':'+n.callFrame.columnNumber;if(n.selfSize){const q=M.get(k)||{b:0,by:new Map()};q.b+=n.selfSize;q.by.set(up,(q.by.get(up)||0)+n.selfSize);M.set(k,q);all+=n.selfSize}for(const c of n.children||[])go(c,k)};go(h.head,'');log('memory asked for',(all/1e6).toFixed(0)+' MB in',SECS+'s');for(const [k,q] of [...M].sort((x,y)=>y[1].b-x[1].b).slice(0,34))console.log('   ',(q.b/1e6).toFixed(1)+'MB',k,'<',[...q.by].sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>x[0]).join(' | '))}
 const {profile}=await cdp.send('Profiler.stop'),list=await p.evaluate(()=>window.__q.list);if(process.env.PROF)fs.writeFileSync(NAME+'.cpuprofile',JSON.stringify(profile));
 // when the profile's clock said the mark
 const node=new Map(profile.nodes.map(n=>[n.id,n])),par=new Map();for(const n of profile.nodes)for(const c of n.children||[])par.set(c,n.id);
 const nm=n=>(n.callFrame.functionName||'(anon)')+'@'+(n.callFrame.lineNumber+1)+':'+n.callFrame.columnNumber;let t=profile.startTime,mark=null;const at=[];for(let k=0;k<profile.samples.length;k++){t+=profile.timeDeltas[k];at.push(t);if(mark===null&&/__mark16/.test(node.get(profile.samples[k]).callFrame.functionName))mark=t}
 const originUs=origin*1e6, expected=originUs+m0*1000;
 if(mark===null && !(expected>=profile.startTime-10000 && expected<=profile.endTime))log('Missing CPU clock alignment, ignore per-frame causes');
 log('CPU clock',mark===null?'NavigationStart':'sampled marker');
 const map=x=>mark===null?originUs+x*1000:(x-m0)*1000+mark-1000,dull=/^(\(anon\)|\(root\)|\(program\)|frame|render|outer|invoke|poll|draw|paint|\(idle\)|o\.paint|lisunaOpening\.poll|frame2|h|wrapper|fn|cb|chapter\.frame|scene)@/;
 const ds=list.map(x=>x[1]).sort((a,b)=>a-b),q=f=>+(ds[Math.min(ds.length-1,Math.floor(f*ds.length))]||0).toFixed(1);
 log('pictures',list.length,'median',q(.5),'p90',q(.9),'p99',q(.99),'most',q(1),'over '+SLOW+':',ds.filter(x=>x>SLOW).length,'over 100:',ds.filter(x=>x>100).length);
 const causes=new Map(),rows=[];for(const [a,d,tx,bf,ln,n] of list.filter(x=>x[1]>SLOW)){const A=map(a),B=map(a+d),inc=new Map(),self=new Map();let tot=0,lo=0,hi=at.length;while(lo<hi){const m=lo+hi>>1;if(at[m]<A)lo=m+1;else hi=m}for(let k=lo;k<at.length&&at[k]<=B;k++){const n0=node.get(profile.samples[k]);tot++;self.set(nm(n0),(self.get(nm(n0))||0)+1);const seen=new Set();let id=n0.id;while(id!==undefined){const w=nm(node.get(id));if(!seen.has(w)){seen.add(w);inc.set(w,(inc.get(w)||0)+1)}id=par.get(id)}}
  const top=[...inc].filter(([k,v])=>!dull.test(k)&&v>tot*.18).sort((x,y)=>y[1]-x[1]).slice(0,7).map(([k,v])=>k+' '+Math.round(v/tot*100)+'%'),se=[...self].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([k,v])=>k+' '+Math.round(v/tot*100)+'%');
  const key=(top.find(x=>!/render|draw/i.test(x))||top[0]||se[0]||'?').replace(/ \d+%$/,'');const c=causes.get(key)||{n:0,ms:0,most:0};c.n++;c.ms+=d;c.most=Math.max(c.most,d);causes.set(key,c);rows.push({at:+((a-m0)/1000).toFixed(1),ms:Math.round(d),tex:tx,bufKB:Math.round(bf/1024),links:ln,draws:n,top,self:se})}
 for(const [k,c] of [...causes].sort((x,y)=>y[1].ms-x[1].ms).slice(0,16))log('  cause',k,'x'+c.n,Math.round(c.ms)+'ms','most',Math.round(c.most));
 for(const r of rows.sort((x,y)=>y.ms-x.ms).slice(0,26))log(' ',JSON.stringify(r).slice(0,560));
 {const B=await p.evaluate(()=>window.__b);log('bodies built',B.length,Math.round(B.reduce((a,x)=>a+x[1],0))+'ms');for(const x of B)console.log('   ',((x[0]-m0)/1000).toFixed(1)+'s',Math.round(x[1])+'ms',x[2],x[3],'detail',x[4],'points',x[5],x[6])}
 {const r=L.top(profile,45);log('whole run, inside functions');for(const x of r.self.slice(0,26))console.log('   ',x);log('with what they call');for(const x of r.inc.slice(14,60))console.log('   ',x)}
 const checks=await J('({cloth:CLOTH16.err,steps:HH.bodySteps16?.err,solver:ISW117.stat.err,save:HH.quickSave16?.err})');
 for(const [k,v] of Object.entries(checks))if(v)errs.push(k+': '+v);
 fs.writeFileSync(NAME+'.json',JSON.stringify({list,rows,marks,errs,m0,device:D,mission:FROM,detail,checks}));fs.writeFileSync(NAME+'-used.json',await ev('JSON.stringify({used:SHADE16.used,stats:SHADE16.stats})').catch(()=>'{}'));
 /* what counts: from the moment the dark before the scene has lifted (the last picture during which the warm-up still worked: it says so itself, a picture's list of the dearest can leave it out) */
 let dark=0;for(const x of list)if(x[6])dark=Math.max(dark,(x[0]+x[1]-m0)/1000);const A=list.filter(x=>(x[0]-m0)/1000>dark).map(x=>x[1]).sort((a,b)=>a-b),qq=x=>A.length?A[Math.min(A.length-1,Math.floor(A.length*x))].toFixed(1):'-';
 log('AFTER THE DARK ('+dark.toFixed(1)+' s): pictures',A.length,'half under',qq(.5),'9 of 10 under',qq(.9),'99 of 100 under',qq(.99),'longest',qq(1),'over 40 ms:',A.filter(x=>x>40).length,'over 100 ms:',A.filter(x=>x>100).length,'page errors',errs.length);
 {const say=await p.evaluate(()=>window.__say||null).catch(()=>null);if(say)log('SAYS',say)}
 const load=os.loadavg()[0];if(load>2.5)log('the machine was busy (load '+load.toFixed(1)+'): not to be compared with a quiet run');log('written to',NAME+'.json');process.exit(errs.length?1:0)})().catch(e=>{console.log('FAIL',e.message.split('\n')[0]);process.exit(1)});
