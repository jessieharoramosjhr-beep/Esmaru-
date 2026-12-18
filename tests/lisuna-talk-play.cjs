// Talk on the way (055zzze) in the game, on the virtual Xbox pad: the long way home with Asha.
// The night is staged (a kept fold, the escort leg). Walk beside her and she talks; X answers her question with the lie;
// run ahead and she calls, then is cut off; come back and she says why she stopped and starts again; her door scene
// remembers the lie. Screenshots in qa/lisuna-talk/. JAR=1 carries the jar instead.
// Run from the repository root: ISLAND_SEED=905357006 FULL=0 node tests/lisuna-talk-play.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/lisuna-talk',jar=process.env.JAR==='1';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},1500000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      fs.mkdirSync(OUT,{recursive:true});
      await page.screenshot({path:path.join(OUT,name+'.png'),timeout:120000});
      console.log('shot',name);
    };
    const talk=()=>J('HH.lisunaTalk.debug()');
    const gap=()=>ev('(()=>{const p=HH.lisunaDays.live().pal;return Math.hypot(p.x-P.x,p.z-P.z)})()');
    // Steer along the route cells the island's trace reports (the leg has an assist, but bends need the stick).
    const steer=async()=>{
      const turn=await ev(`(()=>{const t=HH.islandNight.trace(),q=t?.near?.[Math.min(2,(t.near.length||1)-1)];if(!q)return 0;
        const d=c117Yaw(q.x-P.x,q.z-P.z)-P.yaw;return Math.atan2(Math.sin(d),Math.cos(d))})()`);
      await page.evaluate(t=>__padAxis(2,Math.abs(t)<.12?0:-Math.sign(t)*Math.min(1,.2+Math.abs(t))),turn);
      if(/Path blocked/.test(await ev('document.querySelector("#obj837 p")?.textContent||""')))await press(pad.Y);
    };
    // Walk at Asha's pace (half stick), until the predicate holds or the leg ends.
    let logT=0;
    const walk=async(pred,ms=120000,stick=-.42)=>{
      const t=Date.now();
      while(Date.now()-t<ms){
        if(await page.isVisible('#lisunaNight'))break;
        await page.evaluate(v=>__padAxis(1,v),stick);await steer();
        if(pred&&await pred())break;
        if(Date.now()-logT>3000){logT=Date.now();console.log('  walk',JSON.stringify(await J('(()=>{const d=HH.lisunaTalk.debug(),p=HH.lisunaDays.live()?.pal;return d&&{id:d.id,cur:d.cur&&d.cur[1].slice(0,40),ask:d.ask,prog:d.progress,close:d.close,gap:p?+Math.hypot(p.x-P.x,p.z-P.z).toFixed(1):null,v:+Math.hypot(P.vx,P.vz).toFixed(2)}})()')))}
        await page.waitForTimeout(150);
      }
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:false,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',
      foldKnock:true,listen:'heard',sawCloth:true,fold:'kept',...(jar?{waterLeft:100}:{})};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'escort',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.stop==='escort'&&HH.lisunaTalk.on"),null,{timeout:150000});
    console.log('Escort staged',await ev('SEED'),await J('HH.lisunaTalk.debug()'));
    // 1. Her first line, then the question and the prompt.
    await walk(async()=>(await talk())?.cur?.[0]==='Asha',60000);
    let t=await talk();console.log('first line',t.cur);
    assert.equal(t.cur?.[0],'Asha');
    assert.ok(await page.isVisible('#lisunaTalk.on'),'the subtitle is on screen');
    await shot('talk-line');
    await walk(async()=>(await talk())?.ask==='why',60000);
    assert.equal((await talk()).ask,'why');
    assert.match(await page.locator('#lisunaTalk i').innerText(),/X\s+Lie/);
    await shot('talk-prompt');
    await press(pad.X);
    assert.equal(await ev('HH.lisunaTalk.debug().talk16.asks.why'),'yes','X answered');
    await walk(async()=>(await talk())?.cur?.[0]==='Lisuna',20000);
    assert.match((await talk()).cur[1],/washed out/);
    // 2. Level with her: she falls in beside Lisuna when Lisuna keeps her pace.
    await walk(async()=>await ev('HH.lisunaDays.live().pal.side>.8'),40000);
    const side=await J('(()=>{const p=HH.lisunaDays.live().pal;return {side:+p.side.toFixed(2),lat:p.lat,speed:+Math.hypot(P.vx,P.vz).toFixed(2),gap:+Math.hypot(p.x-P.x,p.z-P.z).toFixed(2)}})()');
    console.log('beside',side);
    assert.ok(side.side>.8,'Asha walks level with Lisuna');
    await walk(async()=>(await talk())?.cur?.[0]==='Asha',30000);
    await shot('talk-beside');
    // 3. Run ahead: she calls, then the line is cut; come back and she says why.
    let cutSeen=false;
    for(let i=0;i<80;i++){
      await page.evaluate(()=>__padAxis(1,-1));await steer();
      const d=await gap(),c=await talk();
      if(c?.cut){cutSeen=true;console.log('cut at',d.toFixed(1),c.cut,c.cur);break}
      if(d>10.5)break;
      await page.waitForTimeout(120);
    }
    await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
    await shot('talk-calling');
    await page.waitForFunction(()=>__fix111.ev('Math.hypot(HH.lisunaDays.live().pal.x-P.x,HH.lisunaDays.live().pal.z-P.z)<4'),null,{timeout:30000});
    const shown=async()=>J('HH.lisunaTalk.shown.map(l=>l[2])');
    // The game clock runs slower than the wall clock here; the answers she is owed come first, then why she stopped.
    await page.waitForFunction(()=>__fix111.ev('HH.lisunaTalk.shown.some(l=>/As I was saying|hear a word|halfway up the hill|I was talking|Never mind/.test(l[2]))'),null,{timeout:75000}).catch(()=>{});
    const said=await shown();console.log('said so far',said.slice(-8));
    assert.ok(cutSeen||said.some(l=>/short way|Wait for me/.test(l)),'leaving her is heard');
    if(cutSeen)assert.ok(said.some(l=>/As I was saying|hear a word|halfway up the hill|I was talking|Never mind/.test(l)),'she says why she stopped');
    // Standing about never talks over an answer she is owed.
    const iw=said.findIndex(l=>/Oren’s wall/.test(l)),ia=said.findIndex(l=>/^…All right\.|Goats always scream/.test(l)),is=said.findIndex(l=>/waiting for something|My arms|holding my water/.test(l));
    if(iw>=0&&ia>=0&&is>=0)assert.ok(is<iw||is>ia,'no idle line between her question and its answer');
    await shot('talk-resume');
    // 4. On to her door: the scene remembers the lie.
    for(let leg=0;leg<2&&!(await page.isVisible('#lisunaNight'));leg++){
      await walk(null,240000);
    }
    await page.waitForSelector('#lisunaNight nav button',{timeout:60000});
    const door=await page.locator('#lisunaNight p').innerText();console.log('door',door);
    assert.match(door,/isn’t washed out/,'the door scene remembers the lie');
    assert.equal(await ev('HH.lisunaTalk.on'),false,'talk is off in the scene');
    await shot('talk-door');
    const final=await J('HH.shore18.state().lisuna.story?.talk16||null');console.log('saved talk16',final);
    console.log('talk16',await J('(HH.lisunaDays.live()?.story||{}).talk16'));
    assert.equal(await ev('HH.lisunaTalk.err'),null);
    assert.deepEqual(errors,[]);
    console.log('PASS the long way on the pad: line, prompt, lie, beside, calling and cut, resume, door coda, no errors');
  }catch(e){failed=true;console.log('FAIL',e.message)}
  finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
