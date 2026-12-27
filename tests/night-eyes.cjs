// Her eyes at night (NIGHTEYES16, 055zzzzz3; docs/NIGHT-EYES.md), played on the virtual Xbox pad, Reduce Motion off.
//   - The crawl from the landing: the view breathes with her fear and dips, pulls and leans as each hand lands; the view
//     narrows with the dread, never past the crawl's own lens.
//   - The man calls out: her eyes go to his voice and come back, while her body and the stick stay put; her breath is
//     held, her pulse throbs in the still view; when the light moves off she lets the breath go.
//   - Caught: the view is dragged up to Álvaro from where her eyes were, no cut. A retries.
//   - At the trees: she sits up against the trunk from where her eyes were, no cut.
//   - The walk home: a twig breaks off to her side in the dark, the music ducks, her eyes go to it; the right stick takes
//     the view back at once. With Reduce Motion on, no glance and no narrowing (the sound still plays).
//   - No page errors.
// Run from the repository root: CHROME=/usr/bin/chromium node tests/night-eyes.cjs   (ISLAND_SEED replays an island)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/night-eyes';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
    const r=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
    if(r){
      let a=r[1]?+r[1]:b.length-(+r[2]),e=r[1]&&r[2]?Math.min(+r[2],b.length-1):b.length-1;
      if(a<0||a>=b.length){res.writeHead(416,{'Content-Range':'bytes */'+b.length});return res.end()}
      res.writeHead(206,{'Content-Range':'bytes '+a+'-'+e+'/'+b.length,'Content-Length':e-a+1});return res.end(b.subarray(a,e+1));
    }
    res.end(b);
  });
});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    // ISLAND_SEED replays an island (the seed is printed at the tide line).
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,music:true,volume:.8}));
      // Draw only when a shot asks (software rendering is slow); the game's own clocks run on.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__live||window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    // A new island loads the page again (hhResize): until the game is back, a check reads as not yet.
    const until=(js,ms=30000)=>page.waitForFunction(js=>{try{return !!__fix111.ev(js)}catch(_){return false}},js,{timeout:ms,polling:250});
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      fs.mkdirSync(OUT,{recursive:true});
      await page.screenshot({path:OUT+'/'+name+'.png',timeout:120000});
    };
    const T=()=>J('HH.landingCrawl16.trace()');
    const phase=p=>until('HH.landingCrawl16.trace().phase==="'+p+'"',60000);
    const stick=(x,y)=>page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(2,x)},[x,y]);
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    // "Crawl to the trees" (055zzzzx's mission): the checkpoint at the tide line.
    const story={bread:false,told:false,knocked:false,noise:0,warning:''};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await until('HH.landingCrawl16.trace().phase==="tide"',150000);
    await page.keyboard.press('Shift');   // the player's first tap after the island loads (unlocks the music pool)
    await until('MUSICPOOL16.size>=12',8000);
    await until('/^[0-9.]+ [0-9.]+$/.test(NIGHT16.debug().levels.tide||"")',15000);   // the tide cue plays, not blocked or paused
    if(process.env.NOLOOK)await ev('HH.nightLook16&&(HH.nightLook16.L.on=false)');
    console.log('island seed',await J('HH.islandNight.trace().seed'));

    const NE=()=>J('HH.nightEyes16.trace()');
    const live=async on=>ev('window.__live='+(on?'true':'false'));
    // Draw frame by frame until a check holds (this machine draws about one frame a second; the game's steps are 0.1 s).
    // Checked between frames from here, not polled inside the page: an in-page poll every 250 ms on this slow machine kept
    // the frames from being drawn at all, and a 0.7 s glide never finished.
    const drawUntil=async(js,ms=60000)=>{await live(true);try{const end=Date.now()+ms;for(;;){let ok=false;try{ok=!!(await J('!!('+js+')'))}catch(_){}if(ok)return;if(Date.now()>end)throw new Error("timed out drawing until "+js);await page.waitForTimeout(2000)}}finally{await live(false)}};
    await until('HH.landingCrawl16.trace().offered',45000);
    await pad.press(page,pad.A,95);
    await phase('crawl');
    let ne=await NE();
    assert.ok(!ne.err,'her eyes at night run: '+ne.err);

    // The crawl: steer for the trees on the sticks, drawing every frame.
    const toMarker='(()=>{const m=HH.islandNight.marker;let d=0;if(m){d=c117Yaw(m.x-P.x,m.z-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d))}return d})()';
    await ev('HH.nightEyes16.reset()');
    const f0=(await NE()).frames;
    await live(true);
    const t0=Date.now();
    while(Date.now()-t0<130000){
      ne=await NE();
      if(ne.strokes>=3&&ne.frames>=f0+24||Date.now()-t0>120000)break;
      if((await T()).phase!=='crawl')break;
      const d=await J(toMarker);await stick(Math.max(-1,Math.min(1,-d*2)),Math.abs(d)>1.2?-.3:-1);await page.waitForTimeout(400);
    }
    await shot('1-crawl');
    await live(false);await stick(0,0);
    ne=await NE();
    const lens=await J('[C117.stage&&C117.stage.lens16||1,HH.landingCrawl16.trace().lens]');
    console.log('crawl',JSON.stringify(ne),'stage lens',lens);
    assert.ok(ne.frames>=f0+10,'her eyes are the view while she crawls: '+ne.frames);
    assert.ok(ne.strokes>=2,'the view moves with her hands landing: '+ne.strokes);
    assert.ok(ne.maxStroke>.3,'a stroke you can see: '+ne.maxStroke);
    assert.ok(ne.breath.amp>1&&ne.breath.amp<6.5,'she breathes in the view (mm): '+ne.breath.amp);
    assert.ok(ne.breath.rate>.3&&ne.breath.rate<.6,'fast with fear (Hz): '+ne.breath.rate);
    assert.ok(ne.fovK<=1&&ne.fovK*lens[0]>=.84,'the view narrows, never past the narrower lens: '+ne.fovK+' '+lens);
    console.log('PASS the view breathes and moves with her hands as she crawls');

    // The man calls: her eyes go to his voice; her body and the stick stay; her breath held, her pulse in the still view.
    await page.waitForTimeout(600);
    const yaw0=await J('P.yaw');
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    // The hold runs on the game's clock (4.5 s) and this machine draws a frame a second: the test holds it open while
    // the frames are drawn (cT under 1 is the second she has to go still), then lets it run out.
    await ev('HH.landingCrawl16.state.cT=-40');
    await drawUntil('HH.nightEyes16.trace().glance.peak>.12',40000);
    await shot('2-called');
    ne=await NE();
    const caller=await J('(()=>{const s=HH.landingCrawl16.trace();return s.landed})()');
    console.log('called',JSON.stringify(ne),'landed',caller,'yaw',yaw0,await J('P.yaw'));
    assert.equal(ne.glance.why,'called','her eyes go to the voice');
    assert.ok(ne.glance.peak>.12&&ne.glance.peak<=.61,'a glance, not a turn: '+ne.glance.peak);
    assert.ok(Math.abs((await J('P.yaw'))-yaw0)<.02,'her body and the stick stay where the player put them');
    assert.ok(ne.held,'her breath held while called');
    await drawUntil('HH.nightEyes16.trace().pulses>=1&&HH.nightEyes16.trace().breath.amp<.6',30000);
    ne=await NE();
    assert.ok(ne.breath.amp<.6,'held breath: '+ne.breath.amp);
    await ev('HH.landingCrawl16.state.cT=4.4');
    await until('HH.landingCrawl16.trace().phase==="crawl"',12000);
    await drawUntil('HH.nightEyes16.trace().exhales>=1',20000);
    ne=await NE();
    console.log('released',JSON.stringify(ne));
    assert.ok(ne.pulses>=1,'her pulse in the still view: '+ne.pulses);
    assert.ok(ne.exhales>=1,'the breath let go when the light moved off');
    console.log('PASS called: her eyes to the voice, her breath held, her pulse, the breath let go');

    // Caught: from where her eyes were, the view is dragged up to Álvaro.
    await page.waitForTimeout(400);
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    await stick(0,-1);
    await phase('caught');
    await stick(0,0);
    await drawUntil('HH.landingCrawl16.trace().glide.gap>=0',30000);
    let g=(await T()).glide;
    console.log('caught glide',g);
    // This test draws only when it needs a picture, so the milliseconds since her last view (age) are mostly its own waiting. What a
    // cut would be: crawling frames drawn after the one the new scene starts from (since).
    assert.ok(g.gap<.12&&g.since===0,'no cut: the caught scene starts from the last frame of her crawl: '+g.gap+' '+g.since);
    await drawUntil('HH.landingCrawl16.trace().glide.done>=1',60000);
    await shot('3-caught');
    await page.waitForSelector('#lisunaNight nav button',{timeout:10000});
    // The scene's buttons are read on the game's frames: the D-pad to Retry, then A, while it draws.
    await live(true);assert.ok(await pad.choose(page,'^Retry','#lisunaNight'),'Retry from the tide line is offered');await live(false);
    // A retry starts on the sand at the tide line with the boat already rowing in (055zzzzz again()): down again on A.
    // (The same press can already take her down off the tide line, as the player's A does.)
    await drawUntil('HH.landingCrawl16.trace().phase!=="caught"',20000);
    if(await J('HH.landingCrawl16.trace().phase')==='tide'){await drawUntil('HH.landingCrawl16.trace().offered',30000);await pad.press(page,pad.A,95)}
    console.log('retry',await J('HH.landingCrawl16.trace().phase'));
    await drawUntil('HH.landingCrawl16.trace().phase==="crawl"',60000);
    console.log('PASS caught: the view dragged up from where her eyes were');

    // To the trees, on the sticks, still when the light is near.
    // (On the game's own clock: a steep path is about a minute's crawl, and several of a slow machine's.)
    const deadline=Date.now()+720000,began=(await T()).t;let n=0;
    while(Date.now()<deadline&&(await T()).t-began<240){
      const s=await J('(()=>{const t=HH.landingCrawl16.trace(),m=HH.islandNight.marker;let d=0;if(m){d=c117Yaw(m.x-P.x,m.z-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d))}return {ph:t.phase,d,p:t.progress,lit:t.inPool*t.inPool*t.facing,x:t.exposure,stuck:HH.islandNight.trace().stuck||0}})()');
      if(process.env.TRACE&&n++%10===0)console.log(JSON.stringify(s),await J('(()=>{const t=HH.landingCrawl16.trace(),m=HH.islandNight.marker;return JSON.stringify([t.way,+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2),+P.yaw.toFixed(2),m&&[m.x,m.z],t.slips,t.gil,t.sam,P.onGround,t.start])})()'));
      // Near the trees every frame is drawn, as on a player's screen, so the last view she had crawling is a fresh one.
      if(s.p>=.7)await live(true);
      if(s.ph==='crawl'&&s.stuck>2.5)await pad.press(page,pad.Y,95);
      else if(s.ph==='crawl'&&(s.lit>.03||s.x>.42))await stick(0,0);
      else if(s.ph==='crawl')await stick(Math.max(-1,Math.min(1,-s.d*2)),Math.abs(s.d)>1.2?-.3:-1);
      else if(s.ph==='held'){await stick(0,0);await until('HH.landingCrawl16.trace().phase!=="held"',9000)}
      else if(s.ph==='caught'){await stick(0,0);await page.waitForTimeout(600);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase!=="caught"',20000);if(await J('HH.landingCrawl16.trace().phase')==='tide'){await until('HH.landingCrawl16.trace().offered',30000);await pad.press(page,pad.A,95)}await phase('crawl')}
      else break;
      await page.waitForTimeout(200);
    }
    await stick(0,0);await live(false);
    assert.equal((await T()).phase,'safe','she reached the trees');
    await drawUntil('HH.landingCrawl16.trace().glide.gap>=0',30000);
    g=(await T()).glide;
    console.log('trees glide',g);
    assert.ok(g.gap<.12&&g.since===0,'no cut: she sits up from the last frame of her crawl: '+g.gap+' '+g.since);
    await drawUntil('HH.landingCrawl16.trace().glide.t>.7||HH.landingCrawl16.trace().glide.done>=2',30000);
    await shot('4-trees-sitting-up');
    console.log('PASS at the trees: she sits up from where her eyes were');

    // The walk home: something in the woods.
    await until('document.querySelector("#lisunaNight h2")?.textContent==="The way home"',20000);
    await page.waitForTimeout(500);
    await pad.press(page,pad.A,95);
    await until('HH.islandNight.leg?.id==="lamp"',20000);
    await until('NIGHT16.debug().bed==="run"',8000);
    await drawUntil('HH.nightEyes16.trace().twigAt>0',20000);
    ne=await NE();
    console.log('run',JSON.stringify(ne));
    assert.ok(ne.twigAt>0&&ne.twigAt<35,'a twig waits in the dark: '+ne.twigAt);
    await until('HH.nightEyes16.trace().sound==="ok"',15000);
    const yaw1=await J('P.yaw'),played=await J('HH.nightEyes16.M.twigs');
    await ev('HH.nightEyes16.twig()');
    await drawUntil('HH.nightEyes16.trace().glance.peak>.15',40000);
    await shot('5-twig');
    ne=await NE();
    console.log('twig',JSON.stringify(ne));
    assert.equal(ne.twigs,played+1);
    assert.equal(ne.glance.why,'twig');
    assert.ok(Math.abs((await J('P.yaw'))-yaw1)<.02,'her eyes go to it; she does not turn');
    await drawUntil('!HH.nightEyes16.trace().glance.active',90000);
    // The right stick takes the view back at once.
    await ev('HH.nightEyes16.twig()');
    await drawUntil('HH.nightEyes16.trace().glance.w>.05',30000);
    await page.evaluate(()=>__padAxis(2,.8));
    await drawUntil('!HH.nightEyes16.trace().glance.active',20000);
    await page.evaluate(()=>__padAxis(2,0));
    ne=await NE();
    assert.ok(ne.glance.gave,'the glance gives way to the right stick');
    console.log('PASS the walk home: a twig in the dark, her eyes to it, the right stick takes them back');

    // Reduce Motion: no glance, no narrowing.
    await ev('S.reduce=true');
    const skipped=(await NE()).skipped;
    await ev('HH.nightEyes16.twig()');
    await drawUntil('HH.nightEyes16.trace().fovK>.995',30000);
    ne=await NE();
    assert.equal(ne.skipped,skipped+1,'Reduce Motion: no glance');
    assert.ok(!ne.glance.active);
    await ev('S.reduce=false');
    console.log('PASS Reduce Motion keeps the view still');
    await ctx.close();
    assert.deepEqual(errors,[],'no page errors');
    console.log('PASS no page errors');
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
