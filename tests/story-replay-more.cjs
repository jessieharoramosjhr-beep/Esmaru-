process.env.CHROME||='/usr/bin/chromium';process.env.ISLAND_SEED||='905357006';process.env.SHOTS??='1';
// STORY16 (055zzzzx): the missions added to Settings → Story after the first list (task #62, Jessie: "yes all story
// missions"), each replayed on the virtual Xbox pad: opened as played, chosen in the list, staged at its own checkpoint
// on a new island, its walk ended where it would end (the pause's Skip checkpoint does the same), any scene on the way
// answered with A, then Mission complete and Leave the replay. MISSIONS=flight,homeward,escape (default: all added).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game');
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:768,height:448},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      if(!localStorage.getItem('hh_settings'))localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:true,captions:true,volume:.65}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('pageerror',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log('console',m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const press=(b,ms)=>pad.press(page,b,ms||110);
    const until=(expr,ms)=>page.waitForFunction(x=>{try{return !!(window.__fix111&&__fix111.ev(x))}catch(_){return false}},expr,{timeout:ms||240000,polling:500});
    const paint=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:180000})};
    fs.mkdirSync('qa/story-replay-more',{recursive:true});
    // fresh: paint a new frame first. While her act is paused nothing draws, so the shot keeps the last frame.
    const shot=async(name,fresh=true)=>{if(process.env.SHOTS==='0')return;if(fresh)await paint();await page.screenshot({path:'qa/story-replay-more/'+name+'.png',timeout:120000});console.log('  shot',name)};
    const title=()=>page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await title();
    const want=(process.env.MISSIONS||'flight,homeward,escape').split(',');
    const all=await J('HH.story16.missions.map(m=>({id:m.id,name:m.name,chapter:m.chapter}))');
    console.log('missions',all.length,'chapters',(await J('HH.story16.chapters.map(c=>c[0])')).join(' | '));
    for(const id of want){
      const m=all.find(x=>x.id===id);assert.ok(m,'listed: '+id);
      console.log('\n== '+m.chapter+' · '+m.name+' ('+id+')');
      await ev(`HH.story16.mark(${JSON.stringify(id)})`);
      assert.ok(await pad.choose(page,'^Settings','#m94'),'Settings on the title');
      await page.waitForSelector('#screen #story16set');
      assert.ok(await pad.choose(page,'^Story','#screen'),'Story in Settings');
      await page.waitForSelector(`#screen .story16 [data-m16=${id}]`);
      assert.ok(await pad.choose(page,'^'+m.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','#screen'),'chose '+m.name);
      await page.waitForSelector('#screen [data-a=play16]');
      assert.ok(await pad.choose(page,'^Play the mission','#screen'));
      await until(`HH.story16.trace().leg===${JSON.stringify(id)}&&curSlot===7&&!!HH.islandNight.active`,300000);
      // Leaving the village is a sneak: Ralena stands a few steps down the path, and standing up near her is seen in
      // about a second of game time ("B / C · Stay low past Ralena"). Crouch at once, as a player must.
      if(id==='escape'&&!await ev('CB.crouch'))await press(pad.B);
      await page.waitForTimeout(2500);
      let t=await J('HH.story16.trace()');console.log('  staged',JSON.stringify({leg:t.leg,slot:t.slot,cp:t.cp,restart:t.restart,walk:t.walk}));
      assert.equal(t.replay,true);assert.equal(t.cp,true);assert.equal(t.restart,true);
      const goal=await page.evaluate(()=>document.querySelector('#lisunaNight, #secondKnock')?.innerText.replace(/\s+/g,' ').slice(0,160)||'');
      console.log('  on screen:',goal);
      await shot(id+'-1-staged');
      // End the walk where it would end, then answer any scene with A until the next checkpoint ends the replay.
      let skipped=false;
      for(let i=0;i<240;i++){
        if(await page.isVisible('#pause16.done16'))break;
        if(!skipped&&await ev('!!HH.islandNight.skipLeg&&HH.islandNight.skipLeg()')){skipped=true;console.log('  walk ended at its destination');await page.waitForTimeout(1500);continue}
        if(await page.isVisible('#lisunaNight nav button')){await press(pad.A);await page.waitForTimeout(900);continue}
        await page.waitForTimeout(1000);
      }
      assert.ok(skipped,'the walk could be ended');
      await page.waitForSelector('#pause16.done16:not([hidden])',{timeout:30000});
      assert.match(await page.locator('#pause16 h2').textContent(),/Mission complete/);
      assert.match(await page.locator('#pause16').innerText(),new RegExp(m.name));
      await shot(id+'-2-complete',false);
      assert.ok(await pad.choose(page,'^Leave the replay','#pause16'));
      await title();await page.waitForTimeout(800);
      assert.notEqual(await ev('curSlot'),7);
      assert.equal(await ev('slotUsed(7)'),false,'slot 7 wiped');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS the added missions replay from Settings → Story: '+want.join(', '));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
