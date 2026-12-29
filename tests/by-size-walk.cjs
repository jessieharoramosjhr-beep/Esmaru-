#!/usr/bin/env node
/* Somebody walks away from the lens, and nothing may be seen to change (055zzzzzzz8, BYSIZE16). Work sheet 74, docs/PERFORMANCE.md.
   In the body studio, as large as an iPhone's picture (585 points high) or its smallest (HIGH=234): Lisuna, a woman in rush with a plait, a man in a cloak. From 2 to 12 m away, walking, drawn twice at the
   same moment: with everything, and by size.
     1. it is on, spares triangles over the walk, and nowhere takes more than before;
     2. of the points somebody covers fewer than LIMIT in a hundred are visibly another colour (their hair and clothes swing a little between two pictures as well: that is measured and taken into account);
     3. nobody grows, shrinks or is missing: they cover as many points both ways, within three in a hundred;
     4. no errors.   Pictures: qa/by-size/walk-NAME.jpg, above everything, below by size, each person as large in the strip as at 2 m. Look at the heads. */
const {chromium}=require('playwright'),L=require('../tools/perf/lib.cjs'),path=require('node:path'),fs=require('node:fs');
const ROOT=path.resolve(process.env.GAME||path.join(__dirname,'../game')),QA=path.resolve(__dirname,'../qa/by-size'),HIGH=+(process.env.HIGH||585),LIMIT=+(process.env.LIMIT||6),AT=[2,3,4,5,6,8,9,10,11,12],bad=[],ok=(v,w)=>{console.log(v?'PASS':'FAIL',w);if(!v)bad.push(w)};
fs.mkdirSync(QA,{recursive:true});setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},+(process.env.MAX_MS||300000)).unref();
const CAST=JSON.parse(fs.readFileSync(path.join(ROOT,'story/cast.json'))).people;
(async()=>{const server=await L.serve(ROOT),browser=await chromium.launch({args:L.ARGS});
  const page=await browser.newPage({viewport:{width:Math.round(HIGH*.9),height:HIGH},serviceWorkers:'block'}),errs=[];page.on('pageerror',e=>errs.push(e.message));
  /* a phone's own setting is 1 at most; at its lowest sharpness the game has also taken people's detail down (HU.res under .7), which the studio puts up again: quality 0 is the same to cloth */
  await page.addInitScript(q=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:q}));
    const P=WebGLRenderingContext.prototype;window.__tris=0;const a=P.drawArrays,e=P.drawElements;P.drawArrays=function(m,f,n){if(m===4)window.__tris+=n/3;return a.apply(this,arguments)};P.drawElements=function(m,n){if(m===4)window.__tris+=n/3;return e.apply(this,arguments)}},HIGH<300?0:1);
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna&bysize=1',{timeout:120000});await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});
  const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
  await page.evaluate(()=>{cancelAnimationFrame(CHARLAB.raf);window.__far=2;CHARLAB.set({state:'walk',view:'full',subject:0,hud:false});CHARLAB.people[0].yaw=Math.PI-.35;
    /* the studio's lens goes after the bones of the picture before: left to it, two drawings of the same moment were half another picture */
    Object.defineProperty(CHARLAB.people[0],'B',{get:()=>null,set(){}});
    /* they stand so far along the lens's own line, wherever it points: a floor would take them out of the picture */
    __fix111.ev(`(()=>{const o=drawHumanMesh;drawHumanMesh=function(){if(window.__gone)return;const z=camEz+window.__far,x=arguments[4],m=mVP;arguments[6]=z;arguments[5]=-(m[1]*x+m[9]*z+m[13])/m[5]-.9;return o.apply(this,arguments)}})()`)});
  const who=async id=>{if(id==='lisuna')return;const p=CAST.find(p=>p.id==='orig.'+id);await page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[p.id,p.dna,p.age||32,p.name],`(()=>{const [id,dna,age,name]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,dna.sex);Object.assign(d,dna);d.castId=id;d._v=(window.__v=(window.__v||1)+1);d.uid=91000+window.__v;
      d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole=ORIG_WEAR_ROLES[name]||'walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits();d.storyWear16=name;p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=name;p.e.v.age=age;p.e.v.native63=true;return 1})()`]);
    if(await ev(`PEOPLE16.own.has('${id}')`))await ev(`Promise.all([PEOPLE16.get('${id}').wait,STRAND16.set('${id}').wait])`)};
  for(const id of ['lisuna','asha-wren','toma-fen']){await who(id);
    for(let i=0;i<14;i++){await page.evaluate(()=>CHARLAB.capture());await ev('GARB16.finish();0');await page.waitForTimeout(30)}
    const r=await page.evaluate(async([AT])=>{const F=s=>__fix111.ev(s),B=F('HH.bySize16'),pn=performance.now;let T=pn.call(performance);performance.now=()=>T;const v=F('cv'),W=v.width,H=v.height,f=F('Math.hypot(mVP[1],mVP[5],mVP[9])');
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),CW=150,CH=300,s=document.createElement('canvas');s.width=CW*AT.length;s.height=CH*2;const g=s.getContext('2d');g.imageSmoothingQuality='high';
      const draw=async on=>{B.on=on;I.frame=held;window.__tris=0;const i=new Image();i.src=CHARLAB.capture();const n=Math.round(window.__tris);await i.decode();x.drawImage(i,0,0);return{i,n,d:x.getImageData(0,0,W,H).data}};
      let held=0;const none=async()=>{window.__gone=true;const r=await draw(true);window.__gone=false;return r.d};
      /* the cloth steps once a picture, by ISW117.frame. The studio counts those with a clock of its own, which stands still in here and ran between two drawings: skirts went without half their steps,
         and hips came through. So each step counts one, and all drawings of a moment belong to the same one */
      /* the studio lets everybody glide toward -z. She faces the other way, and gliding backward pushed her skirt through her: she goes the way she walks */
      const I=F('ISW117'),step=()=>{CHARLAB.people[0].z+=2*1.3/30;I.frame++},out=[];try{for(let j=0;j<AT.length;j++){window.__far=AT[j];B.on=true;for(let k=0;k<20;k++){T+=1000/30;step();CHARLAB.capture()}held=I.frame;
        const all=await draw(false),again=await draw(false),by=await draw(true),bare=await none(),far=(a,b,i)=>Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);let n=0,m=0,off=0,same=0;
        for(let i=0;i<bare.length;i+=4){const p=far(all.d,bare,i)>24,q=far(by.d,bare,i)>24;if(p)n++;if(q)m++;if(p||q){if(far(all.d,by.d,i)>60)off++;if(far(all.d,again.d,i)>60)same++}}
        const h=2.05*f*H/2/AT[j],w=h*CW/CH;for(const [q,row] of [[all,0],[by,1]]){g.drawImage(q.i,W/2-w/2,H/2-h/2,w,h,j*CW,row*CH,CW,CH);g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(AT[j]+' m'+(row?' by size':''),j*CW+5,row*CH+15)}
        out.push({m:AT[j],point:+B.point(F('mVP'),AT[j]).toFixed(4),all:all.n,by:by.n,covers:n,byCovers:m,off:+(off/Math.max(1,n)*100).toFixed(1),same:+(same/Math.max(1,n)*100).toFixed(1)})}}finally{performance.now=pn;B.on=true}
      return{on:B.on,out,err:F('[CHARLAB.err,CLOTH16.err,GARB16.err,PEOPLE16.err,ISW117.stat.err]').filter(Boolean),pic:s.toDataURL('image/jpeg',.93)}},[AT]);
    fs.writeFileSync(path.join(QA,'walk-'+id+(HIGH<585?'-low':'')+'.jpg'),Buffer.from(r.pic.split(',')[1],'base64'));console.log(id);for(const a of r.out)console.log('    ',JSON.stringify(a));
    const sum=(l,k)=>l.reduce((s,a)=>s+a[k],0),L0=r.out;
    ok(r.on&&L0.every(a=>a.by<=a.all)&&sum(L0,'by')<sum(L0,'all'),id+': '+Math.round(sum(L0,'by')/L0.length)+' triangles over the walk instead of '+Math.round(sum(L0,'all')/L0.length)+', nowhere more than before');
    ok(r.out.every(a=>a.off<LIMIT+a.same),id+': at most '+Math.max(...r.out.map(a=>a.off))+' of a hundred of their points are visibly another colour');
    ok(r.out.every(a=>a.covers>60&&Math.abs(a.byCovers-a.covers)<=Math.max(6,a.covers*.03)),id+': as large both ways');ok(!r.err.length,id+': nothing threw '+r.err.join(' | '))}
  ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));console.log(bad.length?bad.length+' FAILED':'ALL PASS');await browser.close();server.close();process.exit(bad.length?1:0)})().catch(e=>{console.log('FAIL '+(e&&e.stack||e));process.exit(1)});
