#!/usr/bin/env node
/* The body somebody had before their model is neither drawn nor kept on the graphics chip once nothing of it shows (055zzzzzzx),
   and nobody sits down to supper in half their old clothes (055zzz7d hurry, 055zzzzzzz). Work sheet 58, docs/PERFORMANCE.md.
   An iPhone, started from the title with the controller, at her birthday supper:
     1. when the dark lifts, everybody within fourteen metres has their own clothes on;
     2. a few pictures later none of them has an old body on the chip any more, and nobody is built again while the scene goes on;
     3. one frozen moment looks the same with the old bodies sent as before and with them left out (cloth that swings is left out);
     4. without their models (a phone that could not load them) the old bodies are back in the next pictures, and go again after;
     5. no page errors.  Pictures: qa/unseen-bodies/ */
const L=require('../tools/perf/lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..'),QA=path.join(ROOT,'qa/unseen-bodies'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);fs.mkdirSync(QA,{recursive:true});
(async()=>{const s=await L.serve(process.env.GAME||path.join(ROOT,'game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),serviceWorkers:'block'});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);
  await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}))});
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));const ev=x=>page.evaluate(x=>__fix111.ev(x),x),J=async x=>JSON.parse(await ev('JSON.stringify('+x+')'));
  await page.goto('http://127.0.0.1:'+s.address().port+'/index.html');await L.toTitle(page,true);await L.toSupper(page);log('supper, still dark');
  const near='[...GARB16.sets.values()].filter(e=>e.d<14&&e.model).map(e=>[e.look&&e.look.name,e.state])';
  await page.waitForFunction(()=>{const d=document.getElementById('arriving16');return !d||d.style.opacity==='0'},null,{timeout:200000,polling:100});const lit=await J(near);log('the dark lifts',JSON.stringify(lit));
  assert.ok(lit.length>=4,'her family is at the table: '+lit.length);assert.deepEqual(lit.filter(x=>x[1]!==1),[],'everybody near is dressed when the dark lifts');
  await ev(`(()=>{const Q=window.__made=[];const b0=buildHuman;buildHuman=function(dn){Q.push(dn&&dn.uid);return b0.apply(this,arguments)}})()`);
  await page.waitForFunction(()=>{const s=__fix111.ev('HH.unseen16.state()');return s.kept>=4&&s.bodiesMB<12},null,{timeout:60000,polling:300});const built0=await J('window.__made.length');await page.waitForTimeout(8000);
  const st=await J('HH.unseen16.state()'),built=await J('window.__made');log(JSON.stringify(st),'built meanwhile',built.length-built0);
  assert.equal(st.err,null);assert.deepEqual(st.left,[],'nobody had to be left alone');assert.ok(st.freedMB>20,'the old bodies are let go: '+st.freedMB+' MB');assert.ok(built.length-built0<=1,'nobody is built over and over: '+built.slice(built0));
  /* one frozen moment, both ways, read back at once */
  const r=await page.evaluate(async()=>{const F=x=>__fix111.ev(x),gl=F('gl'),U=F('HH.unseen16'),P=WebGLRenderingContext.prototype,S0=F('S'),ap=S0.autoPerf;S0.autoPerf=false;F('resize')();
    const pn=performance.now,dn=Date.now,mr=Math.random,h=performance.now(),d=Date.now();let seed=1;performance.now=()=>h;Date.now=()=>d;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,render=F('render'),take=()=>{seed=12345;F('HU').builds=0;render();const q=new Uint8Array(W*H*4);P.readPixels.call(gl,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,q);return q},mask=new Uint8Array(W*H);
    const mark=(a,b)=>{for(let i=0,k=0;i<a.length;i+=4,k++)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])mask[k]=1},cmp=(a,b)=>{let n=0,of=0,most=0;for(let i=0,k=0;i<a.length;i+=4,k++){if(mask[k])continue;of++;const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(e){n++;most=Math.max(most,e)}}return {differ:n,of,most}};
    const pic=q=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),m=x.createImageData(W,H),w=W*4;for(let y=0;y<H;y++)m.data.set(q.subarray((H-1-y)*w,(H-y)*w),y*w);for(let k=3;k<m.data.length;k+=4)m.data[k]=255;x.putImageData(m,0,0);return c.toDataURL('image/jpeg',.9)};
    const big=()=>[...F('HU').cache.values()].filter(m=>(m.n||0)>20000).length,Q=F('PEOPLE16');let o;
    try{for(let i=0;i<4;i++)take();const A=[take(),take(),take()],b0=big();U.on=false;for(let i=0;i<8;i++)take();const B=[take(),take(),take()],b1=big();U.on=true;for(let i=0;i<4;i++)take();const C=[take(),take()],b2=big();
      for(const X of [A,B,C])for(let i=1;i<X.length;i++)mark(X[i-1],X[i]);const away=cmp(A[2],B[0]),back=cmp(B[2],C[0]);
      Q.on=false;for(let i=0;i<8;i++)take();const D=take(),b3=big();Q.on=true;for(let i=0;i<4;i++)take();const E=take(),b4=big();
      o={moving:mask.reduce((a,b)=>a+b,0),away,back,old:cmp(C[1],D),again:cmp(C[1],E),bodies:[b0,b1,b2,b3,b4],pics:[pic(C[1]),pic(B[2]),pic(D)]}}
    finally{performance.now=pn;Date.now=dn;Math.random=mr;S0.autoPerf=ap}return o});
  ['left-out','sent-as-before','without-models'].forEach((n,i)=>fs.writeFileSync(path.join(QA,n+'.jpg'),Buffer.from(r.pics[i].split(',')[1],'base64')));delete r.pics;log(JSON.stringify(r));
  assert.equal(r.bodies[0],0,'no old body of anybody covered is on the chip');assert.ok(r.bodies[1]>=4,'sent as before: '+r.bodies[1]);assert.equal(r.bodies[2],0);
  for(const k of ['away','back'])assert.ok(r[k].differ<r[k].of*.0004,'the picture is the same '+k+': '+JSON.stringify(r[k]));
  assert.ok(r.bodies[3]>=4,'without their models the old bodies are there: '+r.bodies[3]);assert.ok(r.old.differ>2000,'and they show');assert.ok(r.bodies[4]<=1,'and they go again');assert.ok(r.again.differ<r.again.of*.002,'the same people as before: '+JSON.stringify(r.again));
  assert.deepEqual(errs,[]);log('ALL PASS unseen-bodies');process.exit(0)})().catch(e=>{console.error('FAIL',String(e&&e.message||e).slice(0,900));process.exit(1)});
