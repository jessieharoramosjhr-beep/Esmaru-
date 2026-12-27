// smoke.cjs <root> <picture.jpg> : does this build start? The Story, B on the film, Lisuna awake, a push on the stick, no page errors.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(process.argv[2],'game'),pic=process.argv[3],pad=require(path.resolve(process.argv[2],'tests/xbox-pad.cjs'));
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)})});
const T0=Date.now(),mark=n=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',n);setTimeout(()=>{console.log('SMOKE TIMEOUT');process.exit(2)},420000);
(async()=>{let bad=0;const errors=[];await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:960,height:540}});await pad.install(ctx);
    await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=905357006;if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}))});
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.stack||e.message));const ev=c=>page.evaluate(s=>{try{return __fix111.ev(s)}catch(e){return 'ERR '+e.message}},c);
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?qa',{timeout:120000});
    await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110')&&/The Story/.test(document.body.innerText),null,{timeout:200000});mark('title');
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock',{timeout:60000});await page.waitForTimeout(800);await pad.press(page,pad.B).catch(()=>{});
    await page.waitForSelector('#screen [data-own16]',{timeout:60000});await pad.choose(page,'^No','#screen');
    await page.waitForFunction(()=>{try{return __fix111.ev("(()=>{const s=HH.shore18.state();return !!(HH.islandNight.active&&s.on&&s.lisuna?.pending)})()")}catch(_){return false}},null,{timeout:200000,polling:500});mark('Lisuna is awake');
    await page.waitForTimeout(1500);await page.evaluate(()=>window.__padAxis&&window.__padAxis(1,-1));await page.waitForTimeout(3000);await page.evaluate(()=>window.__padAxis&&window.__padAxis(1,0));
    const mods=await ev("JSON.stringify(['stride16','legcloth16','stand16','shots16','moment16','words16','people16','who16'].map(k=>[k,HH[k]?(HH[k].err?'ERR '+(HH[k].err.message||HH[k].err):'ok'):'-']))");console.log('modules',mods);if(/ERR/.test(mods))bad++;
    await page.screenshot({path:pic,type:'jpeg',quality:82,timeout:120000}).catch(()=>{});
  }catch(e){bad++;console.log('SMOKE FAIL',e.message.split('\n')[0])}
  if(errors.length){bad++;console.log('PAGE ERRORS',errors.slice(0,3).join('\n').slice(0,900))}
  console.log(bad?'SMOKE FAIL':'SMOKE PASS');await browser.close();server.close();process.exit(bad?1:0)})();
