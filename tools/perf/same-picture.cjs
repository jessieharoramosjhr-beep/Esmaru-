#!/usr/bin/env node
/* Does a change that should not be seen stay unseen? One moment of the supper is frozen and drawn over and over by calling the game's
   render() itself, and each picture is read back at once:
     - as shipped, several times: what differs there moves by itself (hanging cloth swings a little in every picture) and is left out;
     - the people's pressed pictures (tools/astc/press.py) against the JPGs they were made from;
     - the graphics memory layer (000-a) on against off;
     - a control in which something is changed on purpose, and which therefore must differ.
     node tools/perf/same-picture.cjs            GAME=<folder> OUT=<picture.png>
   Two earlier versions of this read the picture after any screen callback, so they could read the same picture twice (28 Dec 2026). */
const L=require('./lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
(async()=>{const s=await L.serve(process.env.GAME||path.resolve(__dirname,'../../game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),serviceWorkers:'block'});
 await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true}))});
 const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.goto('http://127.0.0.1:'+s.address().port+'/index.html');await L.toTitle(page,true);await L.toSupper(page);log('supper');
 await page.waitForFunction(()=>!document.getElementById('arriving16'),null,{timeout:120000,polling:300});await page.waitForTimeout(2000);log('lit');
 const r=await page.evaluate(async()=>{let S0;const F=x=>__fix111.ev(x),gl=F('gl'),plain=async u=>{const im=new Image();im.src=u;await im.decode();return im},tex=F('MATEO16.texture'),Q=F('PEOPLE16'),jobs=[],need=[];
  for(const [n,e] of Q.sets)if(e.state===1)for(const [i,k] of ['skin','bend','body'].entries())need.push(plain('characters/people/'+n+'-'+k+'.jpg').then(im=>jobs.push([n+'-'+k,()=>{const was=e.tex[i];e.tex[i]=tex(im);return()=>{e.tex[i]=was}}])));
  {const M=F('BHANDS').mapState();for(const x in M)if(M[x].tex)need.push(plain('characters/hands/'+x+'.jpg').then(im=>jobs.push(['hand '+x,()=>{const was=M[x].tex;M[x].tex=tex(im);return()=>{M[x].tex=was}}])))}
  await Promise.all(need);
  const pn=performance.now,dn=Date.now,mr=Math.random,h=performance.now(),d=Date.now();let seed=1,n=0;performance.now=()=>h;Date.now=()=>d;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const P=WebGLRenderingContext.prototype,dA=P.drawArrays,dE=P.drawElements;const draws=[];
  P.drawArrays=function(){n++;return dA.apply(this,arguments)};P.drawElements=function(){n++;return dE.apply(this,arguments)};
  S0=F('S');const ap=S0.autoPerf;S0.autoPerf=false;F('resize')();const render=F('render'),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
  const take=()=>{seed=12345;n=0;render();draws.push(n);const q=new Uint8Array(W*H*4);P.readPixels.call(gl,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,q);return q};
  const cmp=(a,b)=>{let n=0,m=0,s=0,big=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d){n++;s+=d;if(d>m)m=d;if(d>8)big++}}return {differ:n,of:a.length/4,most:m,over8:big,mean:+(s/(a.length/4)).toFixed(4)}};
  const mask=new Uint8Array(W*H),mark=(a,b,mask_)=>{for(let i=0,k=0;i<a.length;i+=4,k++)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])mask[k]=1};
  const still=(a,b)=>{let n=0,m=0,s=0,big=0,of=0;const h=[0,0,0,0,0];for(let i=0,k=0;i<a.length;i+=4,k++){if(mask[k])continue;of++;const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d){n++;s+=d;if(d>m)m=d;if(d>8)big++;h[d<2?0:d<4?1:d<8?2:d<16?3:4]++}}return {differ:n,of,most:m,over8:big,mean:+(s/of).toFixed(5),steps_1_2to3_4to7_8to15_16up:h}};
  let out;try{for(let i=0;i<5;i++)take();const A=take(),A2=take(),A3=take();const back=jobs.map(([,f])=>f());const B=take(),B2=take();for(const f of back)f();const A4=take();
  const own=Object.getOwnPropertyNames(gl).filter(k=>typeof gl[k]==='function'&&k in P),kept={};for(const k of own){kept[k]=gl[k];delete gl[k]}const C=take(),C2=take();for(const k of own)gl[k]=kept[k];const A5=take();
  Q.on=false;const D=take();Q.on=true;for(const [a,b] of [[A,A2],[A2,A3],[B,B2],[C,C2],[A3,A4],[A4,A5]])mark(a,b);const E6=take(),E7=take(),E8=take();mark(E6,E7);mark(E7,E8);const same=[[A,A2],[A2,A3],[B,B2],[C,C2],[A3,A4],[A4,A5],[E6,E7],[E7,E8]],left=[];for(let i=0;i<same.length;i++){mask.fill(0);same.forEach(([a,b],j)=>{if(j!==i)mark(a,b)});const q=still(...same[i]);left.push([q.differ,q.most,q.over8])}mask.fill(0);for(const [a,b] of same)mark(a,b);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H*4;const x=cv.getContext('2d'),Z=new Uint8Array(A.length);for(let i=0;i<A.length;i++)Z[i]=Math.min(255,Math.abs(A4[i]-B[i])*8);
  for(const [i,q] of [A4,B,Z,D].entries()){const dd=x.createImageData(W,H),w=W*4;for(let y=0;y<H;y++)dd.data.set(q.subarray((H-1-y)*w,(H-y)*w),y*w);for(let k=3;k<dd.data.length;k+=4)dd.data[k]=255;x.putImageData(dd,0,i*H)}
  out={w:W,h:H,swapped:jobs.map(j=>j[0]),layer:own.length,pressed:F('ASTC1500.pressed'),draws,twice:cmp(A,A2),thrice:cmp(A2,A3),pressedAgainstPlain:cmp(A3,B),plainTwice:cmp(B,B2),backAgain:cmp(A3,A4),layerOnAgainstOff:cmp(A4,C),offTwice:cmp(C,C2),onAgain:cmp(C2,A5),control:cmp(A5,D),sameStateLeft:left,masked:mask.reduce((a,b)=>a+b,0),STILL_pressedAgainstPlain:still(A3,B),STILL_layerOnAgainstOff:still(A4,C),STILL_control:still(A5,D),STILL_same:still(A5,E6),url:cv.toDataURL('image/png')}}
  finally{S0.autoPerf=ap;performance.now=pn;Date.now=dn;Math.random=mr;P.drawArrays=dA;P.drawElements=dE}return out});
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,Buffer.from(r.url.split(',')[1],'base64'));delete r.url;for(const k in r)log(k,JSON.stringify(r[k]));
 const ok=!errs.length&&r.STILL_control.differ>1000&&r.STILL_layerOnAgainstOff.differ<=Math.max(20,...r.sameStateLeft.map(x=>x[0]))&&r.STILL_pressedAgainstPlain.over8<r.STILL_pressedAgainstPlain.of*.0005;
 log(ok?'PASS':'FAIL',errs.join(' / '));process.exit(ok?0:1)})().catch(e=>{console.log('FAIL',e.message.split('\n')[0]);process.exit(1)});
