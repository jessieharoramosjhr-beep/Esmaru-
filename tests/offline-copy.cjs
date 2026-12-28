/* The offline copy (game/sw.js, 055zzzzzzy; docs/IPHONE.md "Updates and the offline copy"; Jessie, 28 Dec 2026:
   "The offline version of the game is also not up to date like at all"). Runs on an iPhone profile against a small server
   that counts what is downloaded.
     PART=update   a first visit fills the copy; the same build again downloads nothing; a new build downloads only the
                   files that changed; a half-downloaded update never costs the working copy; sound comes in pieces (206).
     PART=play     plays into the birthday supper, cuts the network, opens the game again and plays into the supper: every
                   file it asks for is there, the same people are at the table.
     PART=settings the two rows in Settings, reached with the controller: the line says the copy is complete, and "Keep the
                   whole game on this device" goes on and off.
   All of them by default. Needs `python3 build.py` first (it writes game/files.json). */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),L=require('../tools/perf/lib.cjs');
const root=path.resolve(process.env.GAME||path.join(__dirname,'../game')),QA=path.resolve(__dirname,'../qa/offline-copy'),PART=process.env.PART||'all',t0=Date.now();fs.mkdirSync(QA,{recursive:true});
const log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);let fails=0;const ok=(c,m)=>{if(!c)fails++;log((c?'ok   ':'FAIL ')+m)};
const crypto=require('node:crypto'),FILES=JSON.parse(fs.readFileSync(path.join(root,'files.json'))),MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.m4a':'audio/mp4','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const SKIP=new Function('return '+/const SKIP = (\/.*?\/\w*);/.exec(fs.readFileSync(path.join(root,'sw.js'),'utf8'))[1])();   /* what sw.js never keeps */
/* a deploy: files to change, under a new build tag */
let edit={},tag=FILES.build,refuse=null,got=[],down=false;
const body=p=>{let d=edit[p]!==undefined?Buffer.from(edit[p]):fs.readFileSync(path.join(root,p));if(tag!==FILES.build&&/^(index\.html|sw\.js|hollow-hearth\.js)$/.test(p))d=Buffer.from(String(d).split(FILES.build.slice(7)).join(tag.slice(7)));
  if(p==='files.json'){const f={...FILES.files};if(tag!==FILES.build)for(const q of [...Object.keys(edit),'index.html','hollow-hearth.js']){const b=body(q);f[q]=[crypto.createHash('sha1').update(b).digest('hex').slice(0,16),b.length]}d=Buffer.from(JSON.stringify({build:tag,files:f}))}return d};
const server=http.createServer((q,r)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname).slice(1)||'index.html';if(down||refuse&&refuse.test(p)){q.socket.destroy();return}let d;try{d=body(p)}catch(_){r.writeHead(404);return r.end()}
  got.push(p);const h={'Content-Type':MIME[path.extname(p)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'max-age=600',ETag:'"'+crypto.createHash('sha1').update(d).digest('hex').slice(0,12)+'"'};
  if(q.headers['if-none-match']===h.ETag){got.pop();r.writeHead(304,h);return r.end()}
  const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(m){const a=+m[1],z=m[2]?Math.min(+m[2],d.length-1):d.length-1;r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${z}/${d.length}`,'Content-Length':z-a+1});return r.end(d.subarray(a,z+1))}r.writeHead(200,{...h,'Content-Length':d.length});r.end(d)});
(async()=>{await new Promise(k=>server.listen(0,'127.0.0.1',k));const url='http://127.0.0.1:'+server.address().port+'/index.html';const b=await chromium.launch({args:L.ARGS});
  const open=async()=>{const ctx=await b.newContext(L.profile('iphone'));await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await L.pad.install(ctx);await ctx.addInitScript(()=>{window.__seed=905357006;window.__HH_TEST=1;if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false}))});return ctx};
  const visit=async(ctx,errs)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});return p};
  const st=(p,more)=>p.evaluate(more=>new Promise(done=>{const h=e=>{if(e.data&&e.data.offline16){navigator.serviceWorker.removeEventListener('message',h);done(e.data.offline16)}};navigator.serviceWorker.addEventListener('message',h);navigator.serviceWorker.ready.then(r=>(navigator.serviceWorker.controller||r.active).postMessage({offline16:1,...more}))}),more||{});
  const tagOf=p=>p.evaluate(()=>/hh_build=(esmaru-[\w.-]+)/.exec(document.querySelector('link[rel=manifest]').href)[1]);
  /* the page's own half (HH.offline16) reports what it has read, as it does for a player */
  const told=p=>p.evaluate(()=>window.__fix111&&__fix111.ev('HH.offline16.send&&HH.offline16.send({})')).catch(()=>{});
  const filled=async(p,build)=>{let s;await told(p);for(let i=0;i<12;i++){s=await st(p,{build,fill:20000});if(s.have>=s.need&&s.now===(build||s.build)||s.full)break}return s};
  /* the title has finished loading: nothing asked for in the last two seconds */
  const still=async p=>{let n=-1;for(let i=0;i<20;i++){const m=got.length;if(m===n)return;n=m;await p.waitForTimeout(2000)}};
  if(PART==='all'||PART==='update'){const errs=[],ctx=await open();let p=await visit(ctx,errs);await L.toTitle(p,true);await p.evaluate(()=>navigator.serviceWorker.ready);await still(p);let s=await filled(p,tag);
    ok(s.now===tag&&s.have===s.need&&s.need>60,`first visit: the copy is complete (${s.have} of ${s.need} files, ${s.haveMB.toFixed(0)} MB)`);
    const names=await p.evaluate(async()=>(await caches.keys()));ok(names.length===1&&names[0]==='esmaru-files','one store only: '+names.join(' '));
    await p.evaluate(()=>caches.open('esmaru-v1.14.24-202612280513').then(c=>c.put('./old.txt',new Response('old'))));
    await p.close();got=[];p=await visit(ctx,errs);await L.toTitle(p,true);await still(p);s=await filled(p,tag);ok(got.filter(f=>!/^(index\.html|sw\.js|files\.json)$/.test(f)).length===0,'the same build again downloads nothing ('+(got.join(' ')||'nothing')+')');
    /* sound asked for in pieces */
    const part=await p.evaluate(async()=>{const r=await fetch('./audio/sfx/water-hand.mp3',{headers:{Range:'bytes=100-299'}});return{s:r.status,n:(await r.arrayBuffer()).byteLength,h:r.headers.get('content-range')}});ok(part.s===206&&part.n===200&&/^bytes 100-299\//.test(part.h),'a kept sound is served in pieces: '+JSON.stringify(part));
    /* a deploy where the big script cannot be fetched: the old copy still opens */
    const b1=tag;tag='esmaru-9.9.9-000000000001';edit={'audio/sfx/water-hand.mp3':'new sound'};refuse=/^hollow-hearth\.js$/;got=[];await p.close();p=await visit(ctx,errs);await p.waitForTimeout(1500);s=await st(p,{build:tag,fill:8000});ok(s.now===b1,'half an update: the working copy is still '+s.now);
    await p.close();down=true;p=await visit(ctx,errs);ok(await tagOf(p)===b1,'and it opens without a signal');await L.toTitle(p,true).then(()=>ok(true,'offline, the title comes up'),e=>ok(false,'offline title: '+e.message.split('\n')[0]));await p.screenshot({path:path.join(QA,'title-offline.jpg'),type:'jpeg',quality:80});
    await p.close();down=false;refuse=null;p=await visit(ctx,errs);await p.waitForTimeout(1500);s=await filled(p,tag);const big=[...new Set(got)].filter(f=>!/^(sw\.js|files\.json|index\.html)$/.test(f)).sort();ok(s.now===tag&&s.have===s.need,'the update completes');ok(big.join()==='audio/sfx/water-hand.mp3,hollow-hearth.js','it downloaded only what changed: '+big.join(' '));
    ok((await p.evaluate(async()=>(await caches.keys()).join()))==='esmaru-files','the old kind of copy is gone');ok(await p.evaluate(()=>fetch('./audio/sfx/water-hand.mp3').then(r=>r.text()))==='new sound','the new file is the one served');
    ok(!errs.length,'no page errors '+errs.slice(0,3).join(' / '));tag=FILES.build;edit={};await ctx.close()}
  if(PART==='all'||PART==='settings'){const errs=[],ctx=await open(),p=await visit(ctx,errs);await L.toTitle(p,true);await p.evaluate(()=>navigator.serviceWorker.ready);await still(p);await filled(p,tag);
    await L.pad.choose(p,'^Settings','#screen');await p.waitForSelector('#offline16line',{state:'attached',timeout:20000});await p.waitForFunction(()=>/Up to date/.test(document.getElementById('offline16line').textContent),null,{timeout:30000}).catch(()=>{});
    const line=()=>p.evaluate(()=>document.getElementById('offline16line').textContent),on=()=>p.evaluate(()=>document.getElementById('offline16whole').getAttribute('aria-pressed'));ok(/^Up to date\. What you have played so far opens without a signal \(\d+ MB\)\.$/.test(await line()),'Settings says: '+await line());
    ok(await on()==='false','the whole game is not kept unless asked for');await L.pad.choose(p,'^Keep the whole game','#screen');await p.waitForTimeout(1500);let s=await st(p,{build:tag});ok(await on()==='true'&&s.whole&&s.need===Object.keys(FILES.files).filter(f=>!SKIP.test(f)).length,`the controller turns it on: ${s.need} files are wanted (${s.allMB.toFixed(0)} MB)`);log('     '+await line());
    await p.screenshot({path:path.join(QA,'settings.jpg'),type:'jpeg',quality:85,timeout:90000});await L.pad.press(p,L.pad.A);await p.waitForTimeout(1500);s=await st(p,{build:tag});ok(await on()==='false'&&!s.whole,'and off again');ok(!errs.length,'no page errors '+errs.slice(0,3).join(' / '));await ctx.close()}
  if(PART==='all'||PART==='play'){const errs=[],ctx=await open();let p=await visit(ctx,errs);await L.toTitle(p,true);await p.evaluate(()=>navigator.serviceWorker.ready);await L.toSupper(p);log('online supper');await p.waitForTimeout(8000);const who=()=>p.evaluate(()=>__fix111.ev('C117.cast.map(a=>String(a.who||a.dna?.name||"?")).sort().join(", ")'));const w1=await who().catch(()=>'');
    let s=await filled(p,tag);ok(s.have===s.need,`what was played is kept (${s.have} of ${s.need} files, ${s.haveMB.toFixed(0)} MB)`);await p.screenshot({path:path.join(QA,'supper-online.jpg'),type:'jpeg',quality:80,timeout:90000});await p.close();
    down=true;server.closeAllConnections?.();const miss=new Set();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>miss.add(new URL(r.url()).pathname));await p.goto(url,{waitUntil:'domcontentloaded'});await L.toTitle(p,true);ok(true,'offline title');await L.toSupper(p);ok(true,'offline supper');await p.waitForTimeout(8000);
    for(const m of ['/sw.js','/files.json'])miss.delete(m);ok(!miss.size,'nothing is missing offline: '+([...miss].slice(0,12).join(' ')||'nothing'));const w2=await who().catch(()=>'');ok(w1===w2,'the same people: '+w2);await p.screenshot({path:path.join(QA,'supper-offline.jpg'),type:'jpeg',quality:80,timeout:90000});ok(!errs.length,'no page errors '+errs.slice(0,3).join(' / '))}
  log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
