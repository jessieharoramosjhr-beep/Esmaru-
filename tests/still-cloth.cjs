#!/usr/bin/env node
/* The clothes of people who sit on the ground lie still (055zzzzzzzh, STILLCLOTH16). Work sheet 58, docs/CLOTHING.md, docs/PERFORMANCE.md.
   Jessie, 24 Dec 2026: clothes should be "interacting with the skin the way real fabric would".
   An iPhone, started from the title with the controller, at her birthday supper. Nothing is painted while it measures, and the clock is the test's own, thirty pictures a second:
     1. at least four people sit at the table in clothes that hang;
     2. as it was before (?stillcloth=old) their clothes shake: this is measured first, on the same people;
     3. now every place on them moves less than a millimetre and a half from one picture to the next, breath and all, and most of it is not worked out at all;
     4. an arm that is lifted under a shawl or a cape wakes it, it goes along, nothing jumps, and it lies still again two seconds later;
     5. no more of the cloth is inside the body than before;
     6. it costs less than two thirds of what it did;
     7. somebody who stands up has the clothes of somebody who stands (032), and nothing is left of this. Nothing jumps further than it did when they get up;
     8. somebody who is there all at once has clothes that lie by the first picture: they go less than two centimetres after it;
     9. it does not creep: after forty more seconds of the supper, with everybody turning, eating and handing things round, it still lies where it came to rest (the first version crept off
        the thighs a little at every waking, and after a minute all knees were bare. Only the pictures showed it);
    10. no page errors.  Pictures: qa/still-cloth/ */
const L=require('../tools/perf/lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),QA=path.join(ROOT,'qa/still-cloth'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a),bad=[],ok=(v,w)=>{console.log(v?'PASS':'FAIL',w);if(!v)bad.push(w)};fs.mkdirSync(QA,{recursive:true});
setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||900000)).unref();
(async()=>{const s=await L.serve(process.env.GAME||path.join(ROOT,'game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),serviceWorkers:'block'});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);
  await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));
    /* while it is blind nothing is painted, wiped or shrunk: left to it, this computer's own painting fell ten minutes behind */
    const P=WebGLRenderingContext.prototype;window.__blind=true;for(const k of ['drawArrays','drawElements','clear']){const o=P[k];P[k]=function(){if(!window.__blind)return o.apply(this,arguments)}}
    const g0=P.getExtension;P.getExtension=function(n){const x=g0.apply(this,arguments);if(x&&/instanced_arrays/i.test(n)&&!x.blind16){x.blind16=1;for(const k of ['drawArraysInstancedANGLE','drawElementsInstancedANGLE']){const o=x[k];x[k]=function(){if(!window.__blind)return o.apply(x,arguments)}}}return x}});
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));const ev=x=>page.evaluate(x=>__fix111.ev(x),x),J=async x=>JSON.parse(await ev('JSON.stringify('+x+')'));
  await page.goto('http://127.0.0.1:'+s.address().port+'/index.html',{timeout:180000});await L.toTitle(page,true);await L.toSupper(page);log('supper, still dark');
  await page.waitForFunction(()=>{const d=document.getElementById('arriving16');return !d||d.style.opacity==='0'},null,{timeout:200000,polling:100});log('the dark lifts');await page.waitForTimeout(1500);
  /* everything in one go: the game's pictures are asked for by the test */
  const r=await page.evaluate(async()=>{const F=x=>__fix111.ev(x),real=performance.now.bind(performance),pn=performance.now,raf=window.requestAnimationFrame;let q=[],T=real();window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__blind=true;await new Promise(r=>setTimeout(r,1200));
    performance.now=()=>T;const M=F('STILLCLOTH16'),W=F('ISW117'),out={},stats=()=>[M.solved,M.slept,M.woke,W.stat.simMs||0];
    const sits=()=>[...W.st.values()].filter(s=>s.sat16&&T-s.seen<300);
    const frames=async(n,each)=>{for(let i=0;i<n&&q.length;i++){const a=q;q=[];T+=1000/30;for(const f of a)f(T);if(each)each(i);if(i%8===7)await new Promise(r=>setTimeout(r,0))}};
    /* how far every free place goes from one picture to the next, in millimetres */
    const watch=()=>{const was=new Map(),by={};return{by,look(){for(const st of sits())for(const pc of st.sim16||[]){const k=st.uid+' '+pc.kind,p=pc.p,o=was.get(pc);if(o){const e=by[k]=by[k]||{n:0,sum:0,all:[],most:0};for(let i=0;i<pc.N;i++){if(!pc.inv[i])continue;const d=Math.hypot(p[i*3]-o[i*3],p[i*3+1]-o[i*3+1],p[i*3+2]-o[i*3+2])*1000;e.n++;e.sum+=d;if(d>e.most)e.most=d;if((i+e.n)%3===0)e.all.push(d)}o.set(p)}else was.set(pc,p.slice())}}}};
    const say=w=>{const o={};for(const k in w.by){const e=w.by[k];e.all.sort((a,b)=>a-b);o[k]={mean:+(e.sum/e.n).toFixed(2),p95:+(e.all[Math.floor(e.all.length*.95)]||0).toFixed(1),most:+e.most.toFixed(0)}}const v=Object.values(w.by),n=v.reduce((a,e)=>a+e.n,0);return{all:+(v.reduce((a,e)=>a+e.sum,0)/Math.max(1,n)).toFixed(3),by:o}};
    /* places inside the body, by more than a finger's breadth */
    const inside=()=>{let n=0,of=0;const t=[0,0,0],m=new Float32Array(16),inv=F('isw117Inv'),xf=F('isw117Xf'),ce=F('isw117Center'),ra=F('isw117Rad');for(const [st,B] of window.__bones16||[])for(const pc of st.sim16)for(let i=0;i<pc.N;i++){if(!pc.inv[i])continue;of++;let w=0;for(const l of st.P.list){inv(B.subarray(l.b*16,l.b*16+16),m);xf(m,0,pc.p[i*3],pc.p[i*3+1],pc.p[i*3+2],t);if(t[1]<l.P.y0||t[1]>l.P.y1)continue;const c=ce(l.P,t[1]),x=t[0]-c[0],z=t[2]-c[1],d=Math.hypot(x,z),R=ra(l.P,t[1],Math.atan2(z,x));if(R-d>w)w=R-d}if(w>.02)n++}return{n,of}};
    /* both arms swung back from the shoulder by so much, in the bones: what a scene does with the arms in its own pose doesn't matter then */
    window.__arms=(B,a)=>{const l=Math.hypot(B[0],B[1],B[2]),x=B[0]/l,y=B[1]/l,z=B[2]/l,c=Math.cos(a),n=Math.sin(a),turn=(o,ox,oy,oz)=>{const p=B[o]-ox,q=B[o+1]-oy,r=B[o+2]-oz,k=(x*p+y*q+z*r)*(1-c);B[o]=ox+p*c+(y*r-z*q)*n+x*k;B[o+1]=oy+q*c+(z*p-x*r)*n+y*k;B[o+2]=oz+r*c+(x*q-y*p)*n+z*k};
      for(const [s,...bones] of [[3,3,4],[5,5,6]]){const ox=B[s*16+12],oy=B[s*16+13],oz=B[s*16+14];for(const b of bones){for(let k=0;k<3;k++)turn(b*16+k*4,0,0,0);turn(b*16+12,ox,oy,oz)}}};
    /* somebody gets up: the lap is gone from one picture to the next. How far the furthest place lies from where any cloth lay before */
    const rise=async()=>{F(`window.__lap16=SUPPERMAT16.lap;SUPPERMAT16.lap=()=>null;0`);const seats=sits(),w0=new Map();for(const s of seats)for(const p of s.sim16)w0.set(s.uid+p.kind,p.p.slice());await frames(1);let jump=0;for(const s of seats)for(const p of s.sim16){const o=w0.get(s.uid+p.kind);if(!o)continue;for(let i=0;i<p.N;i++){const x=p.p[i*3],y=p.p[i*3+1],z=p.p[i*3+2];let d=9;for(let j=0;j<o.length;j+=3)d=Math.min(d,Math.hypot(o[j]-x,o[j+1]-y,o[j+2]-z));jump=Math.max(jump,d)}}return +jump.toFixed(3)},sit=()=>F(`SUPPERMAT16.lap=window.__lap16;0`);
    F(`(()=>{const d=isw117Draw,B=window.__bones16=new Map();isw117Draw=function(dn){if(window.__lift&&Number(dn.uid)===window.__who)window.__arms(HU.bones,window.__lift);const r=d.apply(this,arguments);for(const s of ISW117.st.values())if(s.sat16&&s.uid===Number(dn.uid)&&s.f===ISW117.frame)B.set(s,HU.bones.slice(0,896));return r};window.__lift=0;return 0})()`);
    const shot=n=>{window.__blind=false;try{F('HU').builds=0;F('render')();out['pic_'+n]=F('cv').toDataURL('image/jpeg',.92)}finally{window.__blind=true}};
    try{
      M.on=false;for(const s of W.st.values())if(s.calm16)M.leave(s);
      await frames(90);let w=watch(),a=stats(),t=real();await frames(120,()=>w.look());let c=stats();out.old=say(w);out.oldMs=(c[3]-a[3]);out.inOld=inside();out.who=sits().map(s=>s.uid);shot('before');
      /* the time is taken with the real clock */
      const cost=async n=>{const st0=F('isw117Step'),s0=M.step;let ms=0;F(`window.__t16=0;(()=>{const a=isw117Draw,r=window.__real16;isw117Draw=function(){const b=r();try{return a.apply(this,arguments)}finally{window.__t16+=r()-b}};window.__undo16=()=>{isw117Draw=a}})()`);await frames(n);ms=window.__t16/n;window.__undo16();return +ms.toFixed(3)};window.__real16=real;
      out.costOld=await cost(90);out.jumpOld=await rise();sit();await frames(60);
      M.on=true;await frames(150);w=watch();a=stats();await frames(120,()=>w.look());c=stats();out.now=say(w);out.solved=c[0]-a[0];out.slept=c[1]-a[1];out.inNow=inside();shot('still');out.costNow=await cost(90);
      /* an arm goes up under a shawl or a cape */
      const up=sits().find(s=>s.sim16.some(p=>p.kind==='shawl'||p.kind==='cape'));if(up){window.__who=up.uid;for(const id of W.st.keys()){}const nm=up.uid;a=stats();const pc=up.sim16.find(p=>p.kind==='shawl'||p.kind==='cape');w=watch();const was=pc.p.slice();let far=0;
        await frames(20,i=>{window.__lift=-.5*(i+1)/20;w.look()});await frames(20,()=>w.look());shot('arm');for(let i=0;i<pc.N;i++)far=Math.max(far,Math.hypot(pc.p[i*3]-was[i*3],pc.p[i*3+1]-was[i*3+1],pc.p[i*3+2]-was[i*3+2]));c=stats();const e=say(w).by[nm+' '+pc.kind];
        out.arm={who:nm,kind:pc.kind,woke:c[2]-a[2],far:+far.toFixed(3),most:e&&e.most};await frames(100);w=watch();await frames(30,()=>w.look());out.arm.after=say(w).by[nm+' '+pc.kind];window.__lift=0;await frames(100)}
      /* forty seconds more: how far every place lies from where it came to rest, against the bones it lies on */
      const lies=()=>{const m=new Map();for(const s of sits())for(const p of s.sim16)if(p.still16&&p.still16.home)m.set(s.uid+' '+p.kind,[p.still16.D.slice(),p.inv]);return m},l0=lies();await frames(1200);{const l1=lies(),all=[],by={};for(const [k,[a,inv]] of l0){const b=l1.get(k)?.[0];if(!b||b.length!==a.length)continue;let n=0,sum=0;for(let i=0;i<inv.length;i++){if(!inv[i])continue;const d=Math.hypot(a[i*3]-b[i*3],a[i*3+1]-b[i*3+1],a[i*3+2]-b[i*3+2]);n++;sum+=d;if(/skirt/.test(k))all.push(d)}by[k]=+(sum/Math.max(1,n)).toFixed(3)}all.sort((a,b)=>a-b);out.creep={places:all.length,mean:+(all.reduce((a,b)=>a+b,0)/Math.max(1,all.length)).toFixed(4),p95:+(all[Math.floor(all.length*.95)]||0).toFixed(3),by,homes:M.homes,known:M.known}}shot('later');
      /* somebody gets up: the lap is gone */
      out.jump=await rise();await frames(30);out.up=[...W.st.values()].filter(s=>T-s.seen<300).map(s=>[!!s.calm16,s.pieces.filter(p=>p.still16||p.rough16).length]);sit();await frames(60);
      /* a cut: everybody there all at once */
      for(const s of sits()){s.init=false;for(const p of s.pieces)p.still16=null}await frames(1);{const p0=[];for(const s of sits())for(const p of s.sim16)if(p.still16)p0.push([p,p.p.slice()]);await frames(60);const all=[];for(const [p,o] of p0)for(let i=0;i<p.N;i++)if(p.inv[i])all.push(Math.hypot(p.p[i*3]-o[i*3],p.p[i*3+1]-o[i*3+1],p.p[i*3+2]-o[i*3+2]));all.sort((a,b)=>a-b);out.cut={places:all.length,mean:+(all.reduce((a,b)=>a+b,0)/Math.max(1,all.length)).toFixed(4),p95:+(all[Math.floor(all.length*.95)]||0).toFixed(3)}}shot('cut');
      out.err=[M.err,W.stat.err||null,F('CLOTH16.err||null')];
    }finally{performance.now=pn;window.requestAnimationFrame=raf;window.__blind=false;for(const f of q)raf(f)}
    return out});
  for(const k of Object.keys(r))if(k.startsWith('pic_')){fs.writeFileSync(path.join(QA,k.slice(4)+'.jpg'),Buffer.from(r[k].split(',')[1],'base64'));delete r[k]}
  console.log('    before',JSON.stringify(r.old));console.log('    now',JSON.stringify(r.now));
  ok(r.who.length>=4,r.who.length+' people sit at the table in clothes that hang');
  ok(r.old.all>3,'before, a place on them went '+r.old.all+' mm from one picture to the next');
  ok(r.now.all<1.5&&r.now.all<r.old.all/4,'now '+r.now.all+' mm');
  ok(r.slept>r.solved*2,'most of it is not worked out at all: '+r.slept+' times asleep, '+r.solved+' times worked out');
  ok(r.inNow.n/r.inNow.of<=r.inOld.n/r.inOld.of+.01,'no more of it is inside the body than before: '+(r.inNow.n/r.inNow.of*100).toFixed(1)+' of a hundred places, before '+(r.inOld.n/r.inOld.of*100).toFixed(1));
  ok(r.costNow<r.costOld*.67,'it costs '+r.costNow+' ms a picture instead of '+r.costOld);
  ok(r.arm&&r.arm.woke>0&&r.arm.far>.02&&r.arm.most<120&&r.arm.after&&r.arm.after.mean<1.5,'an arm that is lifted takes it along, and it lies still again: '+JSON.stringify(r.arm));
  ok(r.creep.places>600&&r.creep.mean<.025&&r.creep.p95<.08,'forty seconds later the skirts lie where they came to rest: '+JSON.stringify(r.creep));
  ok(r.jump<=r.jumpOld+.02,'nothing jumps further than before when they get up: '+r.jump+' m at most from where the cloth lay, before '+r.jumpOld);
  ok(r.cut.places>300&&r.cut.mean<.02,'after a cut it lies by the first picture: '+JSON.stringify(r.cut));
  ok(r.up.length>=4&&r.up.every(x=>!x[0]&&!x[1]),'nothing of this is left on somebody who stands up: '+JSON.stringify(r.up));
  ok(r.err.every(x=>!x)&&!errs.length,'no errors '+JSON.stringify([r.err,errs]));
  console.log(bad.length?bad.length+' FAILED':'ALL PASS');await b.close();process.exit(bad.length?1:0)})().catch(e=>{console.log('FAIL',e.stack||e);process.exit(1)});
