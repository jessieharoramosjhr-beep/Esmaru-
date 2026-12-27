// The night's look (NIGHTLOOK16, 055zzzzz3b; docs/NIGHT-LOOK.md), played on the virtual Xbox pad from the landing:
//   the tide line (the fog comes in, colour drains), the boat (the dark drops in, the heart jumps), the crawl at its
//   height (darker and greyer, the picture measurably less colourful), caught (the heart pulses the edges, never past
//   150 a minute), Reduce Motion (no pulse), the chase (enough sight to run by), and the look letting go. No page errors.
// Run from the repository root: CHROME=/usr/bin/chromium ISLAND_SEED=905357006 node tests/night-look.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/night-look';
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
    const NL=()=>J('HH.nightLook16.trace()');
    const phase=p=>until('HH.landingCrawl16.trace().phase==="'+p+'"',60000);
    const live=async on=>ev('window.__live='+(on?'true':'false'));
    const drawUntil=async(js,ms=60000)=>{await live(true);try{await until(js,ms)}finally{await live(false)}};
    // How much colour a picture has (mean chroma) and how bright it is, read from the canvas after a shot.
    const tone=name=>page.evaluate(async u=>{const im=new Image();im.src=u;await im.decode();const w=160,h=96,o=document.createElement('canvas');o.width=w;o.height=h;
      const x=o.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h*.75|0).data;let ch=0,l=0,n=0;
      for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],M=Math.max(r,g,b),m=Math.min(r,g,b);ch+=M-m;l+=.3*r+.59*g+.11*b;n++}return{chroma:+(ch/n).toFixed(2),light:+(l/n).toFixed(2)}},
      'data:image/png;base64,'+fs.readFileSync(OUT+'/'+name+'.png').toString('base64'));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    // "Crawl to the trees": the checkpoint at the tide line.
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story:{bread:false,told:false,knocked:false,noise:0,warning:''}})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await until('HH.landingCrawl16.trace().phase==="tide"',150000);
    await page.keyboard.press('Shift');
    console.log('island seed',await J('HH.islandNight.trace().seed'));
    let n=await NL();
    assert.ok(!n.err,'the night look runs: '+n.err);

    // 1. The tide line: the look has come in; the fog is nearer than the game's own, the colour partly drained.
    await drawUntil('HH.nightLook16.trace().part==="tide"&&HH.nightLook16.trace().p>.6&&HH.nightLook16.trace().writes>3',60000);
    await shot('1-tide');const t1=await tone('1-tide');
    n=await NL();assert.ok(n.ticks>0,'it follows the night');console.log('tide',JSON.stringify(n),'tone',JSON.stringify(t1));
    assert.ok(n.drain>.15&&n.drain<.7,'colour drained, never grey: '+n.drain);
    assert.ok(n.terrain.near>0&&n.terrain.near<=9&&n.terrain.far<=48,'the fog comes in: '+JSON.stringify(n.terrain));
    assert.ok(n.terrain.sat<1,'the ground drawn with less colour: '+n.terrain.sat);
    console.log('PASS the tide line: fog in, colour draining');

    // 2. The boat shows: the dark drops in and her heart jumps.
    await until('HH.landingCrawl16.trace().offered',45000);
    await drawUntil('HH.nightLook16.trace().part==="boat"',30000);
    await drawUntil('HH.nightLook16.trace().bpm>110',30000);
    n=await NL();console.log('boat',JSON.stringify(n));
    assert.ok(n.dark>=.15,'the dark drops in at the boat: '+n.dark);
    console.log('PASS the boat: darker, the heart up');

    // 3. The crawl: as the dread climbs the world past the light goes darker and greyer, the fog closer.
    await pad.press(page,pad.A,95);
    await phase('crawl');
    // A light finds her and she goes still (held): the crawl's own dread is at its height (.3 + .5 exposure + .15).
    // The hold runs 4.5 s on the game's clock; the test holds it open while frames are drawn, as tests/night-eyes.cjs does.
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    await ev('HH.landingCrawl16.state.cT=-40');
    await drawUntil('HH.nightLook16.trace().part==="crawl"&&HH.nightLook16.trace().drain>.38&&HH.nightLook16.trace().near<4.8',60000);
    await shot('2-crawl-dread');const t2=await tone('2-crawl-dread');
    n=await NL();console.log('crawl',JSON.stringify(n),'tone',JSON.stringify(t2));
    assert.ok(n.drain>.38&&n.drain<=.5,'greyer, not grey: '+n.drain);
    console.log('PASS the crawl: darker, greyer, the fog closer');
    // The same moment without the night look, to see what it adds to the game's own night.
    await ev('HH.nightLook16.L.on=false');await drawUntil('HH.nightLook16.trace().p===0',20000);
    await live(true);await page.waitForTimeout(2500);await live(false);
    await shot('2b-crawl-without-the-look');const t2b=await tone('2b-crawl-without-the-look');
    console.log('without the look',JSON.stringify(t2b));
    assert.ok(t2b.chroma>t2.chroma,'the look takes colour: '+t2b.chroma+' → '+t2.chroma);
    // …but never so much that the sand can't be read: at least 60 % of the light and a third of the colour stay.
    assert.ok(t2.light>=.6*t2b.light,'still light enough to crawl by: '+t2.light+' of '+t2b.light);
    assert.ok(t2.chroma>=t2b.chroma/3,'colour stays: '+t2.chroma+' of '+t2b.chroma);
    await ev('HH.nightLook16.L.on=true');
    await ev('HH.landingCrawl16.state.cT=4.4');
    await until('HH.landingCrawl16.trace().phase==="crawl"',12000);
    await page.waitForTimeout(400);

    // 4. Caught: the dark shuts in round the lantern, her heart races.
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    await page.evaluate(()=>{__padAxis(1,-1)});
    await phase('caught');
    await page.evaluate(()=>{__padAxis(1,0)});
    await drawUntil('HH.nightLook16.trace().part==="caught"&&HH.nightLook16.trace().bpm>130',40000);
    n=await NL();const b0=n.beats;
    await drawUntil('HH.nightLook16.trace().beats>='+(b0+2),40000);
    await shot('3-caught');
    n=await NL();console.log('caught',JSON.stringify(n));
    assert.ok(n.bpm<=150,'never past 150 a minute (2.5 pulses a second): '+n.bpm);
    assert.ok(n.kicks>=2,'her heart pulses the edges: '+n.kicks);
    console.log('PASS caught: the dark in, the heart pulsing the edges');

    // 5. Reduce Motion: the edges hold steady (no pulse), the beat is still counted.
    await ev('S.reduce=true');
    const s0=(await NL()).steady;
    await drawUntil('HH.nightLook16.trace().steady>'+s0,40000);
    console.log('PASS Reduce Motion: no pulse at the edges');
    await ev('S.reduce=false');

    // 6. The chase (she was seen and ran): enough sight to run by, the heart at its top.
    await ev('HH.landingCrawl16.state.phase="chase"');
    // The view opens out slowly (eyes are slow to adjust): wait for it.
    await drawUntil('HH.nightLook16.trace().part==="chase"&&HH.nightLook16.trace().bpm>135&&HH.nightLook16.trace().near>=4',60000);
    n=await NL();console.log('chase',JSON.stringify(n));
    assert.ok(n.near>=4&&n.near>(await J('HH.nightLook16.PART.caught.hi[3]')),'she can see further than when caught, to run: '+n.near);
    console.log('PASS the chase');

    // 7. It lets go when the night ends.
    await ev('SCORE16.close&&SCORE16.close()');
    n=await NL();
    assert.equal(n.part,'','the look lets go');assert.ok(n.p<.01,'nothing left of it: '+n.p);
    assert.deepEqual(errors,[],'no page errors');
    console.log('PASS');
  }catch(e){console.log(e);process.exitCode=1}
  finally{await browser.close();server.close()}
})();
