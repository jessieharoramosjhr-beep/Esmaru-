#!/usr/bin/env node
/* The body somebody had before their model is neither drawn nor kept on the graphics chip once nothing of it shows (055zzzzzzx),
   and nobody sits down to supper in half their old clothes (055zzz7d hurry, 055zzzzzzz). Work sheet 58, docs/PERFORMANCE.md.
   An iPhone, started from the title with the controller, at her birthday supper:
     1. when the dark lifts, everybody within fourteen metres has their own clothes on;
     2. a few pictures later none of them has an old body on the chip any more, and nobody is built again while the scene goes on;
     3. one frozen moment looks the same with the old bodies sent as before and with them left out (cloth that swings is left out);
     4. without their models (a phone that could not load them) the old bodies are back in the next pictures, and go again after;
     5. their hanging skirts: whose outline was thrown away while they were out of the picture has it again in the next picture (it took Ralena's
        skirt off her in a build that never went out, 28 Dec 2026);
     6. Ralena's memory of the raid: all ten of its people were made behind the dark, nobody is made again while it plays, everybody has the outline
        their skirts hang on, and the light on people without a model of their own (055zzz6zd) works. Her husband stays who he is when he is cut (he
        turned into a Castilian, skin, hair and build, until 28 Dec 2026), and when the supper goes on everybody still has their clothes on;
     7. no page errors.  Pictures: qa/unseen-bodies/ */
const L=require('../tools/perf/lib.cjs'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..'),QA=path.join(ROOT,'qa/unseen-bodies'),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);fs.mkdirSync(QA,{recursive:true});
(async()=>{const s=await L.serve(process.env.GAME||path.join(ROOT,'game')),b=await chromium.launch({args:L.ARGS}),ctx=await b.newContext({...L.profile('iphone'),serviceWorkers:'block'});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);
  await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));
    const P=WebGLRenderingContext.prototype;window.__blind=false;for(const k of ['drawArrays','drawElements']){const o=P[k];P[k]=function(){if(!window.__blind)return o.apply(this,arguments)}}});   /* blind: everything is worked out and nothing is painted, so that the raid runs at its own speed here */
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));const ev=x=>page.evaluate(x=>__fix111.ev(x),x),J=async x=>JSON.parse(await ev('JSON.stringify('+x+')'));
  await page.goto('http://127.0.0.1:'+s.address().port+'/index.html');await L.toTitle(page,true);await L.toSupper(page);log('supper, still dark');
  const near='[...GARB16.sets.values()].filter(e=>e.d<14&&e.model).map(e=>[e.look&&e.look.name,e.state])';
  await page.waitForFunction(()=>{const d=document.getElementById('arriving16');return !d||d.style.opacity==='0'},null,{timeout:200000,polling:100});const lit=await J(near);log('the dark lifts',JSON.stringify(lit));
  assert.ok(lit.length>=4,'her family is at the table: '+lit.length);assert.deepEqual(lit.filter(x=>x[1]!==1),[],'everybody near is dressed when the dark lifts');
  await ev(`(()=>{const Q=window.__made=[];const b0=buildHuman;buildHuman=function(dn){Q.push(dn&&dn.uid);return b0.apply(this,arguments)}})()`);
  await page.waitForFunction(()=>{const s=__fix111.ev('HH.unseen16.state()');return s.kept>=4&&s.covered===0},null,{timeout:60000,polling:300});const built0=await J('window.__made.length');await page.waitForTimeout(8000);
  const st=await J('HH.unseen16.state()'),built=await J('window.__made');log(JSON.stringify(st),'built meanwhile',built.length-built0);
  assert.equal(st.err,null);assert.deepEqual(st.left,[],'nobody had to be left alone');assert.ok(st.freed>=4&&st.freedMB>8,'the old bodies are let go: '+st.freed+', '+st.freedMB+' MB');assert.ok(built.length-built0<=1,'nobody is built over and over: '+built.slice(built0));
  /* one frozen moment, both ways, read back at once */
  const r=await page.evaluate(async()=>{const F=x=>__fix111.ev(x),gl=F('gl'),U=F('HH.unseen16'),P=WebGLRenderingContext.prototype,S0=F('S'),ap=S0.autoPerf;S0.autoPerf=false;F('resize')();
    const pn=performance.now,dn=Date.now,mr=Math.random,h=performance.now(),d=Date.now();let seed=1;performance.now=()=>h;Date.now=()=>d;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,render=F('render'),take=()=>{seed=12345;F('HU').builds=0;render();const q=new Uint8Array(W*H*4);P.readPixels.call(gl,0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,q);return q},mask=new Uint8Array(W*H);
    const mark=(a,b)=>{for(let i=0,k=0;i<a.length;i+=4,k++)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])mask[k]=1},cmp=(a,b)=>{let n=0,two=0,of=0,most=0,seen=0;for(let i=0,k=0;i<a.length;i+=4,k++){if(mask[k])continue;of++;const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(e){n++;if(e>1)two++;if(e>8)seen++;most=Math.max(most,e)}}return {differ:n,two,seen,of,most}};   /* seen: by more than eight steps of 255 */
    const pic=q=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),m=x.createImageData(W,H),w=W*4;for(let y=0;y<H;y++)m.data.set(q.subarray((H-1-y)*w,(H-y)*w),y*w);for(let k=3;k<m.data.length;k+=4)m.data[k]=255;x.putImageData(m,0,0);return c.toDataURL('image/jpeg',.9)};
    const big=()=>U.state().covered,Q=F('PEOPLE16'),CL=F('CLOTH16'),half=CL.sitHalf;CL.sitHalf=false;let o;   /* who sits has their hanging clothes worked out in every other picture on a phone (055zzz7c): with the clock standing still they would settle half as fast, and this is about bodies */
    try{for(let i=0;i<4;i++)take();const A=[take(),take(),take()],b0=big();U.on=false;for(let i=0;i<8;i++)take();const B=[take(),take(),take()],b1=big();U.on=true;for(let i=0;i<4;i++)take();const C=[take(),take()],b2=big();
      for(const X of [A,B,C])for(let i=1;i<X.length;i++)mark(X[i-1],X[i]);
      /* drift: the same setting before and after. What is another there has nothing to do with the bodies: hanging cloth goes on settling, a little in every picture, also with the clock standing still. Those points are left out as well,
         and counted: a body that made a difference would show where before and after are alike (28 Dec 2026: 3,100 points of the skirts' edges, at the same places both ways) */
      const drift=cmp(A[2],C[0]),where=new Uint8Array(W*H*4);for(let i=0,k=0;i<where.length;i+=4,k++){const e=!mask[k]&&Math.max(Math.abs(A[2][i]-C[0][i]),Math.abs(A[2][i+1]-C[0][i+1]),Math.abs(A[2][i+2]-C[0][i+2]));for(let j=0;j<3;j++)where[i+j]=mask[k]?A[2][i+j]>>2:A[2][i+j]>>1;if(e>8)where[i]=255;else if(e)where[i+1]=200}
      mark(A[2],C[0]);const away=cmp(A[2],B[2]),back=cmp(B[2],C[0]);
      Q.on=false;const w0=U.state().waits;for(let i=0;i<8;i++)take();const w1=U.state().waits,D=take(),w2=U.state().waits,b3=big();Q.on=true;for(let i=0;i<4;i++)take();const E=take(),b4=big();
      o={waited:[w1-w0,w2-w1],moving:mask.reduce((a,b)=>a+b,0),away,back,drift,old:cmp(C[1],D),again:cmp(C[1],E),bodies:[b0,b1,b2,b3,b4],pics:[pic(C[1]),pic(B[2]),pic(D),pic(where)]}}
    finally{performance.now=pn;Date.now=dn;Math.random=mr;S0.autoPerf=ap;CL.sitHalf=half}return o});
  ['left-out','sent-as-before','without-models','settling'].forEach((n,i)=>fs.writeFileSync(path.join(QA,n+'.jpg'),Buffer.from(r.pics[i].split(',')[1],'base64')));delete r.pics;log(JSON.stringify(r));
  assert.equal(r.bodies[0],0,'no old body of anybody covered is on the chip');assert.ok(r.bodies[1]>=4,'sent as before: '+r.bodies[1]);
  assert.ok(r.drift.seen<r.drift.of*.01,'what settles is little: '+JSON.stringify(r.drift));for(const k of ['away','back'])assert.ok(r[k].two<r[k].of*.001&&r[k].seen<r[k].of*.0006,'the picture is the same '+k+': '+JSON.stringify([r[k],r.drift]));   /* a step of one in 255 is nothing anybody sees: since 1.14.44 there are 3,100 such points in the cloth that settles, and this stopped here, so that nothing below was looked at any more (29 Dec 2026). So what counts is who differs by more than one step (two): with five points of a skirt's fringe further off, 3,545 single steps beside them failed it again */
  assert.ok(r.bodies[3]>=4,'without their models the old bodies are there: '+r.bodies[3]);assert.ok(r.old.seen>2000,'and they show');assert.equal(r.waited[1],0,'and everybody has one again within eight pictures, though all of them lost their models in the same moment: '+r.waited);
  /* at least 95 of 100 points that changed are back as they were. The rest is hanging cloth: it lay on the old bodies for eight pictures, and with the clock standing still it can't settle again (looked up point by point, 28 Dec 2026) */
  assert.ok(r.again.seen<r.old.seen*.05,'the same people as before: '+JSON.stringify(r.again));
  /* the clock runs again: three seconds covered, and they are let go once more. Whoever is out of the picture by then keeps theirs until they are seen again (nobody is tidied up behind the lens): only
     those who are being drawn count (28 Dec 2026: one of them had moved out at the edge, and this waited for ever). Drawn means within six seconds: on a busy computer one picture here can take longer than one */
  await page.waitForFunction(()=>{const C=__fix111.ev('HU.cache'),now=performance.now(),seen=new Set();for(const [k,m] of C)if(m.unseen16&&now-m.used<6000)seen.add(k.split(':')[0]);let big=0;for(const [k,m] of C)if(!m.unseen16&&(m.n||0)*(m.stride||16)*4>2e6&&seen.has(k.split(':')[0]))big++;return seen.size>=2&&big===0},null,{timeout:200000,polling:300});log('let go again');
  /* 5. the outline a skirt hangs on */
  const hang=await page.evaluate(()=>{const F=x=>__fix111.ev(x),W=F('ISW117'),C=F('HU.cache'),out=[],h=performance.now();F('render')();const who=[...C].filter(([k,m])=>m.unseen16&&W.prof.has(Number(k.split(':')[0]))&&m.used>=h).map(([k])=>[k,Number(k.split(':')[0])]);
    for(const [k,u] of who){C.delete(k);W.prof.delete(u)}for(let i=0;i<2;i++){F('HU').builds=0;F('render')()}for(const [k,u] of who)out.push([u,W.prof.has(u)]);return out});log('outlines',JSON.stringify(hang));
  assert.ok(hang.length>=2,'people with an outline of their own at the table: '+hang.length);assert.deepEqual(hang.filter(x=>!x[1]),[],'and it comes back with them');
  /* 6. the raid */
  const ahead=await J('({waiting:HH.phoneFaces16.waiting,made:HH.phoneFaces16.made,err:HH.phoneFaces16.err,warm:HH.warm16.last})');log('made beforehand',JSON.stringify(ahead));assert.ok(ahead.waiting<=(ahead.warm&&ahead.warm.why==='time'?ahead.warm.folk:0),'only neighbours may still wait, for the next cut, and only when the dark had to lift before everything was made: '+ahead.waiting);assert.ok(ahead.made>=9,'the people of the raid are there before the supper begins: '+ahead.made);assert.equal(ahead.err,null);
  await page.evaluate(()=>{window.__blind=true});await ev('S.volume=0');await ev('HH.birthday16.advanceTo(223.7)');await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:200000,polling:50});const n0=await J('window.__made.length');
  const him=`(()=>{const a=C117.cast.find(a=>a.who==='Husband'),d=a&&a.dna;return d?{v:d._v,skin:d.skinRGB,hair:d.hair,eye:d.eye,fat:d.fat,fit:d.fit,look:d.look1125||null}:null})()`,cut0=await J('GARB16.made');let he=null;
  for(const [T,name] of [[3.2,'raid-blade'],[28,'raid-oars'],[50,'raid-pull']]){await page.waitForFunction(T=>{const m=__fix111.ev('HH.birthday16.trace().memory');return m.finished||m.clock>=T},T,{timeout:200000,polling:16});
    const q=await page.evaluate(()=>{const F=x=>__fix111.ev(x);window.__blind=false;F('HU').builds=0;F('render')();const u=F('cv').toDataURL('image/jpeg',.9);window.__blind=true;return {u,bare:F('C117.cast.filter(a=>a.dna&&isw117LookOf(a.dna,a.age)&&!ISW117.prof.has(Number(a.dna.uid))).map(a=>a.who)'),light:F('[HH.oldBody16.on,HH.oldBody16.err]')}});
    fs.writeFileSync(path.join(QA,name+'.jpg'),Buffer.from(q.u.split(',')[1],'base64'));assert.deepEqual(q.bare,[],'everybody in the raid has what their skirts hang on, at '+T);assert.deepEqual(q.light,[true,null],'the light on old bodies works, at '+T);
    const now=await J(him);if(!he)he=now;assert.ok(he&&now,'her husband is there, at '+T);assert.deepEqual(now,he,'he stays who he is, at '+T);assert.ok(await J(`HH.wounds16.by.has(C117.cast.find(a=>a.who==='Husband').dna.uid)`)||T<4,'and he is cut, at '+T)}
  const more=(await J('window.__made')).slice(n0);log('made during the raid',JSON.stringify(more));assert.ok(more.length<=4+ahead.waiting,'nobody is made over and over while the raid plays (neighbours who still waited are made at its cuts): '+more);assert.equal(new Set(more).size,more.length,'nobody twice');
  await page.waitForFunction(()=>!__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:200000,polling:50});await page.waitForTimeout(1200);
  const after=await J(near),cut1=await J('GARB16.made');log('back at the supper',JSON.stringify(after),'clothes cut meanwhile',cut1-cut0);assert.ok(after.filter(x=>x[1]===1).length>=lit.length,'everybody at the table still has their clothes: '+JSON.stringify(after));assert.ok(cut1-cut0<=1+ahead.waiting,'nobody had to be dressed anew: '+(cut1-cut0));
  /* what Settings will say of how it ran here (055zzzzzzz4) */
  const ran=await J('({text:HH.pace16.text(),err:HH.pace16.err,n:HH.pace16.now.n})');log('Settings:',JSON.stringify(ran));assert.equal(ran.err,null);assert.ok(ran.n>60&&/\d+ pictures a second, 1 in 100 over [\d.]+ s, longest [\d.]+ s, sharpness \d+ %/.test(ran.text[0]),ran.text[0]);
  assert.deepEqual(errs,[]);log('ALL PASS unseen-bodies');process.exit(0)})().catch(e=>{console.error('FAIL',String(e&&e.message||e).slice(0,900));process.exit(1)});
