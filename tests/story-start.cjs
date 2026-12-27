// Who a new Story starts as (055zzz4, HH.firstNight). Jessie, 23 Dec 2026: "when I start the game, it starts as Mateo again
// ... we literally have the whole first 3 days as Lisuna." Skipping her film used to drop her whole act.
//   1. On the virtual Xbox pad: The Story, B on the film. Lisuna is awake on her first night.
//   2. The game is closed and opened again: Continue brings her back.
//   3. By touch on a phone-sized screen: The Story, a tap on Skip film. Lisuna again, on an island where the coastal start used
//      to be given up and left Mateo in the village (055zzzzzz5; many more of them in tests/every-landing.cjs).
// Pictures go in qa/story-start/. Run from the repository root: CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/story-start.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const LOST=292410118,root=path.resolve('game'),OUT='qa/story-start';fs.mkdirSync(OUT,{recursive:true});
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)});
});
const T0=Date.now(),mark=n=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',n);
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},900000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[],url='http://127.0.0.1:'+server.address().port+'/index.html?qa';let failed=false;
  // Her night puts herself in P and Mateo's landing leaves the founder there, so ask the act, the save and the screen.
  const her=`(()=>{const s=HH.shore18.state();return !!(HH.islandNight.active&&s.on&&s.lisuna?.pending&&document.querySelector('#lisunaNight')&&!document.querySelector('#screen:not(.hidden) [data-own16]'))})()`;
  const open=async(name,o,usePad,seed=905357006)=>{
    const ctx=await browser.newContext({serviceWorkers:'block',...o});if(usePad)await pad.install(ctx);
    await ctx.addInitScript(seed=>{window.__HH_TEST=1;window.__seed=seed;
      // On software graphics, draw the island on demand as in hair-length.cjs.
      // The island, user input, clock and save system still run normally.
      const timer=setInterval(()=>{if(window.__fix111){
        clearInterval(timer);
        __fix111.ev('const draw=render;render=function(){if(window.__paint){window.__paint=false;draw()}}');
      }},10);
      if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}))},seed);
    const page=await ctx.newPage();
    // A frame can take 20 seconds in this software renderer, and meanwhile the test browser sends itself made-up mouse moves without
    // end: gigabytes of them, until the page dies. The controller needs no mouse, so the page takes none.
    if(usePad)await(await ctx.newCDPSession(page)).send('Input.setIgnoreInputEvents',{ignore:true});page.on('pageerror',e=>errors.push(name+': '+(e.stack||e.message)));
    const until=(c,ms=180000)=>page.waitForFunction(s=>{try{return !!window.__fix111&&!!__fix111.ev(s)}catch(_){return false}},c,{timeout:ms,polling:500});
    const title=async()=>{await page.goto(url,{timeout:120000});
      await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110')&&/The Story/.test(document.body.innerText),null,{timeout:180000})};
    return{page,until,title,shot:async n=>{
      if(n!=='1-film') for(let i=0;i<3;i++){
        await page.evaluate(()=>{window.__paint=true});
        await page.waitForFunction(()=>!window.__paint,null,{timeout:180000});
      }
      await page.screenshot({path:`${OUT}/${n}.jpg`,type:'jpeg',quality:80,timeout:180000})}};
  };
  try{
    {
      const {page,until,title,shot}=await open('pad',{viewport:{width:1040,height:620}},true);
      await title();await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');
      const label=await page.locator('#secondKnock button').allTextContents();
      assert.deepEqual(label,['Skip film · A / B'],'the film says what a skip does');
      await page.waitForTimeout(1200);await shot('1-film');
      await pad.press(page,pad.B).catch(()=>{});
      await page.waitForSelector('#screen [data-own16]',{timeout:60000});await pad.choose(page,'^No','#screen');
      await until(her);await page.waitForTimeout(2500);await shot('2-b-skips-the-film');mark('B on the film: Lisuna is awake');
      assert.equal(await page.evaluate(()=>__fix111.ev('HH.shore18.state().memories16')),undefined,'Mateo has not landed');
      // The world is packed and written to IndexedDB in the background. On a graphics card that takes a moment; this software
      // renderer draws so slowly that it can take half a minute, so wait for it before closing, and say how long it took.
      const t0=Date.now();await page.evaluate(()=>window.EsmaruStore?.flushStrict(['hh_save'],90000));mark('her night is on disk after '+((Date.now()-t0)/1000).toFixed(1)+'s more; closing the game');
      await title();mark('back at the title');assert.equal(await pad.choose(page,'^Continue','#screen'),true,'the title offers Continue');mark('Continue pressed');
      await until('running&&'+her);await page.waitForTimeout(2500);await shot('3-continue');mark('closed and opened again: still Lisuna');
      await page.context().close();
    }
    {
      const {page,until,title,shot}=await open('touch',{viewport:{width:844,height:390},hasTouch:true,isMobile:true},false,LOST);
      await title();await page.evaluate(()=>document.getElementById('newCampaign70').click());
      await page.waitForSelector('#secondKnock');await page.waitForTimeout(1200);
      await page.locator('#secondKnock button').tap();
      await page.waitForSelector('#screen [data-own16="freed"]',{timeout:60000});await page.evaluate(()=>document.querySelector('#screen [data-own16="freed"]').click());
      // After the island reload a phone needs one more touch before it may play sound.
      const t=setInterval(()=>page.evaluate(()=>{const b=document.getElementById('boot110');if(b?.classList.contains('tap16'))b.click()}).catch(()=>{}),1500);
      try{await until(her)}finally{clearInterval(t)}
      assert.equal(await page.evaluate(()=>__fix111.ev('HH.landing16.last?.step')),'list','an island the old rule gave up');
      await page.waitForTimeout(2500);await shot('4-touch');mark('a tap on Skip film, on an island that used to give no landing: Lisuna is awake');await page.close();
    }
    assert.deepEqual(errors,[],'page errors');console.log('PASS a new Story starts as Lisuna, and stays with her');
  }catch(e){failed=true;console.log('FAIL',e&&e.stack||e);console.log(errors.slice(0,4))}
  finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
