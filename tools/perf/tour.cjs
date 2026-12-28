#!/usr/bin/env node
/* Visits missions the way a phone or a Chromebook would and says what each costs (docs/PERFORMANCE.md, work sheet 58).
     node tools/perf/tour.cjs                         every mission of Settings → Story, as an iPhone
     DEVICE=chromebook MISSIONS=supper,lamp node tools/perf/tour.cjs
   Writes OUT/<device>-<mission>.json (numbers, and the text of every shader asked for) and a picture next to it.
   tools/perf/shader-book.cjs makes the shipped shader book out of those files.
   The numbers: main-thread milliseconds a frame here; draws, triangles, uploads, graphics memory; "asked" = questions that
   make the page wait for the graphics chip. This machine draws in software, so its frame rate says nothing about a phone. */
const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'../..'),D=process.env.DEVICE||'iphone',OUT=process.env.OUT||path.join(require('node:os').tmpdir(),'esmaru-tour');fs.mkdirSync(OUT,{recursive:true});
const ALL='supper,supperReply16,crawl16,lamp,home,weaver,ridge,search,dara,spring,dusk,escort,rescue,night16,treeline,hunt16,ambush,paleFight,flight,homeward,escape'.split(',');
const want=(process.env.MISSIONS||ALL.join(',')).split(','),t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
(async()=>{const s=await L.serve(process.env.GAME||path.join(ROOT,'game'));let bad=0;
  for(const id of want){let b;try{b=await chromium.launch({args:L.ARGS});const ctx=await b.newContext({...L.profile(D),serviceWorkers:'block'});
    if(D==='chromebook')await ctx.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>4}));if(D==='iphone')await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));
    await L.pad.install(ctx);await ctx.addInitScript(id=>{window.__seed=905357006;window.__HH_TEST=1;if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}));
      /* start at the mission: what the Story list writes before it reloads (055zzzzx go()) */
      if(!sessionStorage.getItem('tour16')){sessionStorage.setItem('tour16','1');if(id!=='supper')sessionStorage.setItem('story16',JSON.stringify({go:id,from:{slot:null,last:null}}))}},id);
    await ctx.addInitScript(L.meter);await ctx.addInitScript(()=>{const T=window.__tl=[];const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(ts=>{const a=performance.now();try{cb(ts)}finally{const d=performance.now()-a;if(d>1)T.push([a,d])}})});
    const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));const ev=x=>page.evaluate(x=>__fix111.ev(x),x),J=async x=>JSON.parse(await ev('JSON.stringify('+x+')')),cdp=await ctx.newCDPSession(page);
    const a0=Date.now();await page.goto('http://127.0.0.1:'+s.address().port+'/index.html');
    if(id==='supper'){await L.toTitle(page,D==='iphone');await L.toSupper(page)}
    else{if(D==='iphone'){await page.waitForFunction(()=>!document.querySelector('#boot110')||document.querySelector('#boot110.tap16'),null,{timeout:200000});if(await page.locator('#boot110.tap16').count())await page.tap('#boot110')}
      await page.waitForFunction(id=>{try{return __fix111.ev(`HH.story16.trace().leg===${JSON.stringify(id)}&&!!HH.islandNight.active`)}catch(_){return false}},id,{timeout:240000,polling:300})}
    const at=await page.evaluate(()=>performance.now()),load=Date.now()-a0;
    /* the first seconds, as the player gets them: the longest stalls */
    await page.waitForFunction(a=>__tl.filter(x=>x[0]>a).length>=5,at,{timeout:150000,polling:300}).catch(()=>{});
    const first=(await page.evaluate(a=>__tl.filter(x=>x[0]>a).map(x=>Math.round(x[1])),at)).slice(0,40);
    await page.waitForTimeout(+(process.env.SETTLE||4000));await page.evaluate(L.reset);await page.evaluate('__gm.on=true');await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');
    for(let i=0;i<4;i++){await L.pad.axis(page,2,i%2?.7:-.7);await page.waitForTimeout(2500)}await L.pad.axis(page,2,0);
    const {profile}=await cdp.send('Profiler.stop');await page.evaluate('__gm.on=false');const r=await page.evaluate(L.report),t=L.top(profile,40),used=await J('SHADE16.used'),book=await J('SHADE16.state()'),h=await cdp.send('Runtime.getHeapUsage');
    const st=await J('({scale:SMOOTH16.state().scale,level:DR.level,ents:ents.length,cast:C117.cast.length})');
    const out={device:D,id,load,first,...r,cpu:+(t.total/Math.max(1,r.frames)).toFixed(1),jsMB:Math.round(h.usedSize/1048576),backMB:Math.round((h.backingStorageSize||0)/1048576),...st,book,errs,top:t.self,inc:t.inc,used};
    fs.writeFileSync(path.join(OUT,D+'-'+id+'.json'),JSON.stringify(out));
    await page.screenshot({path:path.join(OUT,D+'-'+id+'.jpg'),type:'jpeg',quality:80,timeout:90000}).catch(e=>errs.push('shot '+e.message.slice(0,60)));
    log(id.padEnd(14),'load',(load/1000).toFixed(0)+'s','first',first.slice(0,6).join('/'),'| cpu',out.cpu,'ms | draws',r.draws[0],'tris',(r.tris[0]/1000|0)+'k','asked',r.sync[0],'| tex',r.texMB,'buf',r.bufMB,'js',out.jsMB,'+',out.backMB,'MB | shaders',book.asked,'late',book.misses,errs.length?'ERRORS '+errs.slice(0,2).join(' / '):'');if(errs.length)bad++;
  }catch(e){bad++;log(id,'FAIL',e.message.split('\n')[0])}finally{await b?.close().catch(()=>{})}}
  log('done, trouble in',bad);process.exit(0)})();
