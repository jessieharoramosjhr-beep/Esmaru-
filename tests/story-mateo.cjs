process.env.CHROME||='/usr/bin/chromium';process.env.ISLAND_SEED||='905357006';process.env.SHOTS??='1';
// STORY16 (055zzzzx): Mateo's chapter, A Place at the Fire, in Settings → Story (task #62, Jessie: "yes all story
// missions"). His steps run in the open world, driven by its state, so each replays from a copy of the player's own
// world kept when their story reached it. Played on the virtual Xbox pad:
//   a Story begins at the landing (her act staged as finished, as the landing tests stage it), the lookout is kept;
//   the order to Gil is given with the pad, and the next step (the supplies) is kept at the world's own save;
//   Start → Settings → Story lists both open and his other steps locked;
//   Check the tracks above the canoe replays in the seventh slot from its copy (his pause there: Start the mission
//   again and Leave the replay, no saves); the order again, then Mission complete;
//   Leave the replay goes back to the player's own world, as it was, and the seventh slot is wiped. No page errors.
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
    page.on('framenavigated',f=>{if(f===page.mainFrame())console.log('  (page loaded '+new Date().toISOString().slice(11,19)+')')});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const press=(b,ms)=>pad.press(page,b,ms||110);
    const until=(expr,ms)=>page.waitForFunction(x=>{try{return !!(window.__fix111&&__fix111.ev(x))}catch(_){return false}},expr,{timeout:ms||240000,polling:500});
    const paint=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:180000})};
    fs.mkdirSync('qa/story-mateo',{recursive:true});
    const shot=async(name,fresh=true)=>{if(process.env.SHOTS==='0')return;if(fresh)await paint();await page.screenshot({path:'qa/story-mateo/'+name+'.png',timeout:120000});console.log('  shot',name)};
    const title=()=>page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    // The order to Gil at the lookout: stand where Mateo looks over the landing (the landing tests' fixture), then the pad.
    // A reload in the middle (the island resized, or lost graphics reopened, 055q) shows "Building the landscape" over
    // the scene: wait for the world to be running again before the pad chooses.
    const settled=()=>page.waitForFunction(()=>!document.querySelector('#loadmsg')&&!document.querySelector('#boot110'),null,{timeout:300000});
    // Menu opens the pause once the world is running and no film or scene holds the screen; a press that lands while
    // one does is missed, so look at what is on screen and press again.
    async function menu(sel){
      for(let i=0;i<4;i++){
        await until('running&&!inMenu',120000).catch(()=>{});
        await press(pad.MENU);
        // Menu opens the shortcuts hub (048); its "Game menu and island notebook" opens the pause.
        if(await page.getByText('Game menu and island notebook').first().waitFor({state:'visible',timeout:8000}).then(()=>true,()=>false))await pad.choose(page,'^Game menu');
        if(await page.waitForSelector(sel,{timeout:15000}).then(()=>true,()=>false))return;
        console.log('  Menu missed; on screen:',JSON.stringify(await J('({running,inMenu,paused,screen:document.querySelector("#screen")?.className,film:!!document.querySelector("#secondKnock video"),scene:!!document.querySelector("#scene69"),text:document.body.innerText.replace(/\\s+/g," ").slice(0,160)})')));
      }
      throw new Error('Menu never opened '+sel);
    }
    async function lookout(tag){
      await settled();
      await ev('void Object.assign(P,HH.shore18.state().watch16,{vx:0,vy:0,vz:0})');
      await page.waitForSelector('#scene69 [data-choice69]',{timeout:90000});
      await settled();await until('running',300000);await page.waitForTimeout(800);
      if(tag)await shot(tag);
      // The order is two buttons shown on the scene (X: brush the prints away, RB: nobody goes inland), not a list.
      const picked=()=>page.waitForFunction(()=>!document.querySelector('#scene69 [data-choice69]'),null,{timeout:30000}).then(()=>true,()=>false);
      await pad.press(page,pad.X);let ok=await picked();
      if(!ok){console.log('  the pad missed the order once; on screen:',await page.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,300)));
        await settled();await page.waitForSelector('#scene69 [data-choice69]',{timeout:90000});await pad.press(page,pad.X);ok=await picked()}
      assert.ok(ok,'the order to Gil, on the pad');
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await title();
    const steps=await J('HH.story16.missions.filter(m=>m.who==="Mateo").map(m=>({id:m.id,name:m.name,step:m.step}))');
    console.log('his steps',steps.length,steps.map(m=>m.step).join(' '));
    assert.equal(steps.length,15);
    assert.equal(await ev('HH.story16.chapters.length'),12);
    // Her act, finished (the secret route's result, tests/lisuna-night.cjs SECRET=1): the Story begins at the landing.
    const R0={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept'};
    await ev(`void (HH.firstNight.stage(${JSON.stringify(R0)}),window.SISTERS16&&(SISTERS16.pending='freed'),sessionStorage.setItem('sisters16','freed'),setTimeout(()=>startCampaign70('firstLight'),50))`);
    await until(`running&&HH.chapter19.stage()==='lookout'`,480000);
    const own=await ev('curSlot');console.log('own slot',own);
    await until(`HH.story16.kept().includes('m19_lookout')`,60000);
    assert.deepEqual(await J('HH.story16.kept()'),['m19_lookout'],'the landing kept the lookout, nothing else');
    assert.equal(await ev('HH.story16.played("m19_lookout")'),true);
    // Play the step: the order to Gil, then the film after it (B skips).
    await lookout('1-lookout');
    await until(`HH.chapter19.stage()==='cargo'`,90000);
    console.log('order',await ev('HH.shore18.state().order16'));
    for(let i=0;i<30;i++){if(await page.locator('#secondKnock video').count()){await press(pad.B);break}await page.waitForTimeout(1000)}
    // The world saves itself every 25 s (007 bgSave): that save keeps the supplies step.
    await until(`HH.story16.kept().includes('m19_cargo')`,180000);
    console.log('kept',JSON.stringify(await J('HH.story16.kept()')));
    // Start → Settings → Story.
    await page.waitForFunction(()=>document.querySelector('#screen')?.classList.contains('hidden'),null,{timeout:60000}).catch(()=>{});
    await menu('#screen [data-a=resume]');
    assert.ok(await pad.choose(page,'^Settings','#screen'));
    await page.waitForSelector('#screen #story16set');
    assert.ok(await pad.choose(page,'^Story','#screen'));
    await page.waitForSelector('#screen .story16 [data-m16=m19_lookout]');
    const list=await page.evaluate(()=>({open:[...document.querySelectorAll('#screen [data-m16]')].map(b=>b.dataset.m16),
      locked:[...document.querySelectorAll('#screen [data-lock16]')].map(b=>b.dataset.lock16),
      heads:[...document.querySelectorAll('#screen .story16 h3')].map(h=>h.textContent)}));
    console.log('open',list.open.join(' '));
    assert.ok(list.heads.some(h=>/A Place at the Fire/.test(h)&&/Mateo/.test(h)),'his chapter is listed');
    assert.ok(list.open.includes('m19_lookout')&&list.open.includes('m19_cargo'));
    assert.equal(list.locked.filter(id=>id.startsWith('m19_')).length,13,'his other steps are locked');
    await page.locator('#screen [data-m16=m19_lookout]').scrollIntoViewIfNeeded();
    await shot('2-story-list',false);
    assert.ok(await pad.choose(page,'^Check the tracks above the canoe$','#screen'));
    await page.waitForSelector('#screen [data-a=play16]');
    assert.match(await page.locator('#screen .story16').innerText(),/copy of your world/);
    const before=await ev(`JSON.parse(localStorage.getItem(slotKey(${own}))).day`).catch(()=>null);
    assert.ok(await pad.choose(page,'^Play the mission','#screen'));
    // The page reloads into the seventh slot, from the kept copy.
    await page.waitForTimeout(3000);
    await until(`running&&curSlot===7&&HH.chapter19.stage()==='lookout'`,480000);
    let t=await J('HH.story16.trace()');
    console.log('replay',JSON.stringify({slot:t.slot,replay:t.replay,run:t.state?.run,from:t.state?.from}));
    assert.equal(t.replay,true);assert.equal(t.state.run,'m19_lookout');assert.equal(t.state.from.slot,own);
    // His pause in the replay: no saves; Start the mission again and Leave the replay.
    await page.waitForTimeout(1500);
    await menu('#screen [data-a=leave19]');
    assert.equal(await page.locator('#screen [data-a=save], #screen [data-a=title]').count(),0,'no saves in a replay');
    assert.equal(await page.locator('#screen [data-a=again19]').count(),1);
    // With Resume on the pause's left page (036's layout), not under "More"; Resume first.
    const prim=await page.evaluate(()=>[...document.querySelectorAll('#screen .p1187prim [data-a],#screen .p1187prim #controllerSetup71')].map(b=>b.dataset.a||b.id));
    console.log('pause left page',prim.join(' '));
    assert.equal(prim[0],'resume');assert.ok(prim.includes('again19')&&prim.includes('leave19'),'the replay buttons are with Resume');
    assert.equal(await ev('saveGame(true)'),false,'a save by hand is refused in a replay');
    await shot('3-replay-pause',false);
    assert.ok(await pad.choose(page,'^Resume','#screen'));
    // Played again: the order, then Mission complete as soon as his chapter moves on.
    await lookout('4-replay-lookout');
    for(let i=0;i<90;i++){
      if(await page.isVisible('#screen .done19'))break;
      if(await page.locator('#secondKnock video').count()){await press(pad.B);await page.waitForTimeout(1500);continue}
      await page.waitForTimeout(1000);
    }
    await page.waitForSelector('#screen .done19',{timeout:30000});
    assert.equal(await ev('HH.chapter19.stage()'),'cargo');
    assert.match(await page.locator('#screen .done19').innerText(),/Mission complete[\s\S]*Check the tracks above the canoe/);
    await shot('5-complete');
    assert.equal(await ev('HH.story16.trace().kept.m19_cargo')>0,true);
    const keptBefore=await J('HH.story16.trace().kept');
    assert.ok(await pad.choose(page,'^Leave the replay','#screen .done19'));
    // Back in the player's own world, as it was: the supplies step, the seventh slot gone.
    await page.waitForTimeout(3000);
    await until(`running&&curSlot===${own}`,480000);
    await page.waitForTimeout(1500);
    assert.equal(await ev('HH.chapter19.stage()'),'cargo');
    assert.equal(await ev('slotUsed(7)'),false,'slot 7 wiped');
    t=await J('HH.story16.trace()');
    assert.equal(t.replay,false);assert.equal(t.state,null);
    assert.deepEqual(t.kept,keptBefore,'a replay keeps nothing');
    if(before!=null)assert.equal(await ev('dayCount'),before);
    await settled();await until('running',120000);await page.waitForTimeout(1500);
    await shot('6-own-world');
    assert.deepEqual(errors,[]);
    console.log('PASS Mateo\'s chapter in Settings → Story: kept at each step, replayed from its copy, Mission complete, own world untouched');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
