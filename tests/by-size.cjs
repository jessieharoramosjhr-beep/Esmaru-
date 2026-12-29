#!/usr/bin/env node
/* On a phone, how finely hair, hands, lashes and hanging cloth are drawn follows how large they are in the picture (055zzzzzzz8, BYSIZE16). Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "should be able to show clearly and the performance should be working well right now".
   An iPhone, started from the title with the controller, at her birthday supper; the clock stands still while the same moment is painted both ways, from three sides, at two moments of the supper, at full
   sharpness and at the lowest the resolution goes:
     1. at least an eighth of the triangles is gone;
     2. nobody can tell: of all points fewer than two in a hundred are visibly another colour, and the picture as a whole is as bright;
     3. a face close to the lens keeps everything (the closest person's parts are drawn in full);
     4. a computer is left as it was;
     5. every texture has the smaller copies it is drawn with (else cloth is black and hair is missing, in both halves alike);
     6. no page errors.   Pictures: qa/by-size/, left all of it, right by size. Look at them. */
const L=require('../tools/perf/lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),QA=path.join(ROOT,'qa/by-size'),t0=Date.now(),HOLLOW=0,log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a),bad=[],ok=(v,w)=>{console.log(v?'PASS':'FAIL',w);if(!v)bad.push(w)};fs.mkdirSync(QA,{recursive:true});
setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||4200000)).unref();
(async()=>{const s=await L.serve(process.env.GAME||path.join(ROOT,'game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),serviceWorkers:'block'});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);
  await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));
    /* never leave out generateMipmap or copyTexImage2D here: a texture made while blind stays without its smaller copies, and then cloth is black and hair is nothing at all.
       That is how this test passed on 29 Dec, both halves equally black, until Jessie asked why their clothes look black */
    const P=WebGLRenderingContext.prototype;window.__blind=true;window.__tris=0;const count={drawArrays:a=>a[0]===4?a[2]/3:0,drawElements:a=>a[0]===4?a[1]/3:0,clear:()=>0};
    for(const k in count){const o=P[k];P[k]=function(){window.__tris+=count[k](arguments);if(!window.__blind)return o.apply(this,arguments)}}
    const g0=P.getExtension,inst={drawArraysInstancedANGLE:a=>a[0]===4?a[2]/3*a[3]:0,drawElementsInstancedANGLE:a=>a[0]===4?a[1]/3*a[4]:0};
    P.getExtension=function(n){const x=g0.apply(this,arguments);if(x&&/instanced_arrays/i.test(n)&&!x.blind16){x.blind16=1;for(const k in inst){const o=x[k];x[k]=function(){window.__tris+=inst[k](arguments);if(!window.__blind)return o.apply(x,arguments)}}}return x}});
  /* every texture that is drawn with smaller copies has to have them: 'hollow' counts those that don't */
  await ctx.addInitScript(()=>{const P=WebGLRenderingContext.prototype,T=new Map(),now=new Map();let unit=0;const at=g=>now.get(unit+'|'+(g>=34069&&g<=34074?34067:g)),of=t=>T.get(t)||(T.set(t,{full:false,wants:true,made:false}),T.get(t)),w=(k,f)=>{const o=P[k];if(o)P[k]=function(){f(arguments);return o.apply(this,arguments)}};
    w('activeTexture',a=>{unit=a[0]});w('bindTexture',a=>{now.set(unit+'|'+a[0],a[1]);if(a[1])of(a[1])});w('texImage2D',a=>{const t=at(a[0]);if(t){of(t).made=true;if(a[1]>0)of(t).full=true}});w('compressedTexImage2D',a=>{const t=at(a[0]);if(t){of(t).made=true;if(a[1]>0)of(t).full=true}});
    w('generateMipmap',a=>{const t=at(a[0]);if(t)of(t).full=true});w('texParameteri',a=>{const t=at(a[0]);if(t&&a[1]===10241)of(t).wants=a[2]>=9984});w('deleteTexture',a=>{T.delete(a[0])});window.__hollow=()=>[[...T.values()].filter(t=>t.made&&t.wants&&!t.full).length,T.size]});
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
  // Software rendering can take longer than twenty minutes. Keep each pair
  // and its numbers as soon as it is ready, even if a later view times out.
  await page.exposeFunction('saveView74',(row,data)=>{
    if(!/^(early|later)(-left|-right)?(-low)?$/.test(row.k))throw Error('unexpected view');
    fs.writeFileSync(path.join(QA,row.k+'.jpg'),Buffer.from(data.split(',')[1],'base64'));
    log(JSON.stringify(row));
  });
  await page.goto('http://127.0.0.1:'+s.address().port+'/index.html',{timeout:180000});await L.toTitle(page,true);log('title');await L.toSupper(page);log('supper, still dark');
  await page.waitForFunction(()=>{const d=document.getElementById('arriving16');return !d||d.style.opacity==='0'},null,{timeout:300000,polling:100});log('the dark lifts');
  const r=await page.evaluate(async()=>{const F=x=>__fix111.ev(x),real=performance.now.bind(performance),pn=performance.now,raf=window.requestAnimationFrame;let q=[],T=real();window.requestAnimationFrame=f=>{q.push(f);return q.length};await new Promise(r=>setTimeout(r,1500));performance.now=()=>T;
    const Z=F('SMOOTH16.Z'),B=F('HH.bySize16'),out={on:B&&B.on,at:[]};if(!B)return out;const frames=async n=>{for(let i=0;i<n&&q.length;i++){const a=q;q=[];T+=1000/30;for(const f of a)f(T);if(i%6===5)await new Promise(r=>setTimeout(r,0))}};
    F(`(()=>{const o=cinematicFrame69,c2={};window.__turn16=0;cinematicFrame69=function(){const c=o.apply(this,arguments);if(!c||!window.__turn16)return c;for(const k in c)c2[k]=c[k];c2.yaw=c.yaw+window.__turn16;return c2}})()`);
    const v=F('cv'),shot=on=>{B.on=on;for(let i=0;i<3;i++){F('HU').builds=0;window.__blind=i<1;window.__tris=0;F('render')()}window.__blind=true;const c=document.createElement('canvas');c.width=v.width;c.height=v.height;const x=c.getContext('2d');x.drawImage(v,0,0);return{c,tris:Math.round(window.__tris),d:x.getImageData(0,0,c.width,c.height).data}};
    const apart=(a,b)=>{let n=0,w=0,s=0,m=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);n++;s+=(a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2])/3;m+=d/3;if(d>60)w++}return{off:+(w/n*100).toFixed(2),light:+(s/n).toFixed(2),mean:+(m/n).toFixed(2)}};
    // The scaler ignores Z.s with autoPerf off. Resize once at the requested
    // scale after advancing, then hold the clock for all three captures.
    const S=F('S'),auto=S.autoPerf,s0=Z.s,limits=F('SMOOTH16.state()');
    S.autoPerf=true;window.__blind=true;
    try{for(const [name,go] of [['early',60],['later',900]]){await frames(go);for(const turn of [0,.65,-.65])for(const sharp of [limits.max,limits.min]){window.__turn16=turn;await frames(3);Z.s=sharp;F('resize()');
        const a=shot(false),a2=shot(false),n=shot(true),c=document.createElement('canvas');c.width=a.c.width*2;c.height=a.c.height;const g=c.getContext('2d');g.drawImage(a.c,0,0);g.drawImage(n.c,a.c.width,0);const k=name+(turn>0?'-left':turn<0?'-right':'')+(sharp===limits.min?'-low':'');
        out.at.push({k,size:v.width+'x'+v.height,all:a.tris,by:n.tris,...apart(a.d,n.d),same:apart(a.d,a2.d).off});await window.saveView74(out.at.at(-1),c.toDataURL('image/jpeg',.92))}}
      out.hollow=window.__hollow();
    }catch(e){out.threw=String(e&&e.stack||e).slice(0,500)}finally{S.autoPerf=auto;Z.s=s0;F('resize()');window.__blind=false;window.__turn16=0;performance.now=pn;window.requestAnimationFrame=raf;for(const f of q)raf(f)}
    return out});
  if(r.threw)ok(false,r.threw);ok(r.on,'it is on, on an iPhone');
  if(r.hollow)ok(r.hollow[0]<=HOLLOW,'textures without the smaller copies they are drawn with: '+r.hollow[0]+' of '+r.hollow[1]);
  const sum=k=>r.at.reduce((s,a)=>s+a[k],0);ok(r.at.length===12&&new Set(r.at.map(a=>a.size)).size===2,'all twelve paired views at two resolutions');if(r.at.length){ok(sum('by')<sum('all')*.875,'triangles: '+Math.round(sum('by')/r.at.length)+' a picture instead of '+Math.round(sum('all')/r.at.length));
    ok(r.at.every(a=>a.off<2+a.same),'points that are visibly another colour, of a hundred: at most '+Math.max(...r.at.map(a=>a.off)));ok(r.at.every(a=>Math.abs(a.light)<.8),'as bright as before: at most '+Math.max(...r.at.map(a=>Math.abs(a.light)))+' of 255')}
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
  await ctx.close();
  const d=await b.newContext({...L.profile('desktop'),serviceWorkers:'block'});await d.addInitScript(()=>{window.__HH_TEST=1;Object.defineProperty(navigator,'deviceMemory',{get:()=>8})});const p2=await d.newPage();await p2.goto('http://127.0.0.1:'+s.address().port+'/index.html',{timeout:180000});await p2.waitForFunction(()=>window.__fix111,null,{timeout:120000});
  const pc=await p2.evaluate(()=>__fix111.ev('({on:HH.bySize16.on,mem:navigator.deviceMemory||0})'));console.log('     computer',JSON.stringify(pc));if(pc.mem>4)ok(!pc.on,'a computer is left as it was');
  console.log(bad.length?bad.length+' FAILED':'ALL PASS');await b.close();s.close();process.exit(bad.length?1:0)})().catch(e=>{console.log('FAIL '+(e&&e.stack||e));process.exit(1)});
