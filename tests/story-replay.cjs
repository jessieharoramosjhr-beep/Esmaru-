process.env.CHROME||='/usr/bin/chromium';process.env.ISLAND_SEED||='905357006';process.env.SHOTS??='1';
// STORY16 (055zzzzx): Settings → Story → replay a mission in the hidden seventh slot, pause her act on the pad,
// Restart checkpoint, Skip checkpoint after three tries, Mission complete, Leave the replay. The player's own save,
// hh_last and world list must come out exactly as they went in.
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
    fs.mkdirSync('qa/story-replay',{recursive:true});
    // fresh: paint a new frame first. While her act is paused nothing draws, so the shot keeps the last frame.
    const shot=async(name,fresh=true)=>{if(process.env.SHOTS==='0')return;if(fresh)await paint();await page.screenshot({path:'qa/story-replay/'+name+'.png',timeout:120000});console.log('  shot',name)};
    const labels=sel=>page.$$eval(sel,b=>b.filter(x=>x.getClientRects().length).map(x=>x.textContent.replace(/\s+/g,' ').trim()));
    const title=()=>page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await title();
    // The player's own world, as it stands before the replay.
    await page.evaluate(()=>{
      localStorage.setItem('hh_save',JSON.stringify({mode:'survival',dayCount:4,mine16:'untouched'}));
      localStorage.setItem('hh_last','1');
      const m=JSON.parse(localStorage.getItem('hh_meta')||'{}');m[1]={name:'My island',mode:'survival',day:4};localStorage.setItem('hh_meta',JSON.stringify(m));
    });
    // Another story of hers, in its own slot, that has reached the lamp: the list opens the missions up to it (Jessie, 23
    // Dec: "Locked until you've played"), read once from the player's slots as no mission was marked before the lock.
    await page.evaluate(()=>localStorage.setItem('hh_save_2',JSON.stringify({mode:'survival',dayCount:1,shore18:{on:true,lisuna:{pending:true,leg:'lamp'}}})));
    const before=await page.evaluate(()=>({save:localStorage.getItem('hh_save'),last:localStorage.getItem('hh_last'),meta1:JSON.parse(localStorage.getItem('hh_meta')||'{}')[1]}));

    console.log('1. Title → Settings → Story on the pad');
    assert.ok(await pad.choose(page,'^Settings','#m94'),'Settings on the title');
    await page.waitForSelector('#screen #story16set');
    assert.ok(await pad.choose(page,'^Story','#screen'),'Story in Settings');
    await page.waitForSelector('#screen .story16 [data-m16]');
    const list=await page.$$eval('#screen .story16',p=>({chapters:[...p[0].querySelectorAll('h3')].map(h=>h.textContent),missions:[...p[0].querySelectorAll('[data-m16]')].map(b=>b.textContent),
      locked:[...p[0].querySelectorAll('[data-lock16]')].map(b=>({id:b.dataset.lock16,text:b.textContent,off:b.disabled}))}));
    console.log('  chapters',list.chapters.join(' | '));
    console.log('  open',list.missions.join(' | '),'· locked',list.locked.length);
    assert.equal(list.chapters.length,12);assert.equal(list.chapters[0],'The Second Knock');
    assert.match(list.chapters[10],/^A Place at the Fire · Mateo/);
    assert.deepEqual(list.missions,['The birthday supper','Follow Aulinai','Crawl to the trees','Reach the homecoming light'],'open up to the lamp her story reached');
    assert.equal(list.locked.length,33,"37 missions (22 hers, 15 his), 4 open");assert.ok(list.locked.some(l=>l.id==="home"));
    assert.ok(list.locked.every(l=>l.off&&/^Locked/.test(l.text)&&!/Go home|Pale/.test(l.text)),'locked: disabled, no name');
    assert.deepEqual((await J('HH.story16.trace().played')).sort(),['crawl16','lamp','supper','supperReply16']);
    await shot('story-list',false);
    await page.evaluate(()=>document.querySelector('#screen [data-lock16]')?.scrollIntoView({block:'center'}));
    await shot('story-list-locked',false);
    await page.evaluate(()=>document.querySelector('#screen .story16')?.scrollIntoView({block:'start'}));
    assert.ok(await pad.choose(page,'^Reach the homecoming light','#screen'));
    await page.waitForSelector('#screen [data-a=play16]');
    await shot('story-ask',false);

    console.log('2. Play the mission: a replay in slot 7, staged at the lamp');
    assert.ok(await pad.choose(page,'^Play the mission','#screen'));
    await until("HH.islandNight.trace()?.stop==='lamp'&&HH.story16.trace().leg==='lamp'");
    await page.waitForTimeout(1500);
    let t=await J('HH.story16.trace()');console.log('  trace',JSON.stringify(t));
    assert.equal(t.slot,7);assert.equal(t.replay,true);assert.equal(t.cp,true);assert.equal(t.start,true);
    assert.equal(t.restart,true);assert.equal(t.skip,false);assert.equal(t.state.run,'lamp');
    const mine=await page.evaluate(()=>({save:localStorage.getItem('hh_save'),last:localStorage.getItem('hh_last'),meta1:JSON.parse(localStorage.getItem('hh_meta')||'{}')[1]}));
    assert.deepEqual(mine,before,'the player save, hh_last and world entry stay as they were during the replay');
    assert.ok(await ev('slotUsed(7)'));
    await shot('replay-lamp');

    console.log('3. Start pauses her act: Restart, no Skip yet; the act is frozen');
    await paint();
    await press(pad.MENU);
    await page.waitForSelector('#pause16:not([hidden]) [data-p=resume]');
    let b=await labels('#pause16 nav button');console.log('  pause',b.join(' | '));
    assert.ok(b.some(x=>/^Restart checkpoint/.test(x)));assert.ok(!b.some(x=>/^Skip checkpoint/.test(x)));
    assert.ok(b.some(x=>/^Leave the replay/.test(x)));assert.ok(b.some(x=>/^Settings/.test(x)));
    assert.equal(await page.locator('#pause16btn').count(),0,'no touch button with a mouse');
    const p0=await J('[P.x,P.z]');
    await pad.axis(page,1,-1);await page.waitForTimeout(1500);await pad.axis(page,1,0);
    assert.deepEqual(await J('[P.x,P.z]'),p0,'she does not move while paused');
    if(await ev('!!AC'))await until("AC.state==='suspended'",5000);
    t=await J('HH.story16.trace()');console.log('  sounds',t.sounds,'playing',t.playing,'held',t.held);
    assert.equal(t.playing,0,'the score and the island beds stop under the pause');
    await shot('replay-pause',false);

    console.log('4. Settings and Story inside her act, then back to the pause');
    assert.ok(await pad.choose(page,'^Settings$','#pause16'));
    await page.waitForSelector('#secondKnock #screen #story16set');
    assert.equal(await page.locator('#secondKnock #worldMode1205').count(),0);
    await shot('act-settings',false);
    assert.ok(await pad.choose(page,'^Story','#screen'));
    await page.waitForSelector('#secondKnock #screen .story16');
    assert.match(await page.locator('#screen [data-m16=lamp]').textContent(),/Replaying now/);
    await shot('act-story',false);
    await press(pad.B);await page.waitForSelector('#secondKnock #screen #story16set');
    await press(pad.B);await page.waitForSelector('#pause16:not([hidden])');
    assert.equal(await page.evaluate(()=>document.querySelector('#screen').parentElement===document.body),true,'Settings goes back where it lives');

    console.log('5. Restart checkpoint: the lamp again, one try counted');
    assert.ok(await pad.choose(page,'^Restart checkpoint','#pause16'));
    await until("HH.islandNight.trace()?.stop==='lamp'&&HH.story16.trace().leg==='lamp'&&curSlot===7");
    await page.waitForTimeout(1500);
    t=await J('HH.story16.trace()');console.log('  trace',JSON.stringify(t));
    assert.equal(t.tries,1);assert.equal(t.skip,false);assert.equal(t.replay,true);

    console.log('6. Two more tries: Skip checkpoint shows');
    await ev('HH.story16.fail(),HH.story16.fail()');
    await paint();
    await press(pad.MENU);
    await page.waitForSelector('#pause16:not([hidden]) [data-p=skip]');
    b=await labels('#pause16 nav button');console.log('  pause',b.join(' | '));
    await shot('replay-skip-offer',false);
    assert.ok(await pad.choose(page,'^Skip checkpoint','#pause16'));

    console.log('7. The walk ends where it would: the lamp scene and its choices are hers');
    await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='Kaisola'&&!!document.querySelector('#lisunaNight nav button'),null,{timeout:60000});
    assert.equal(await page.isVisible('#pause16'),false);
    t=await J('HH.story16.trace()');console.log('  after resume: sounds',t.sounds,'playing',t.playing,'held',t.held);
    assert.equal(t.held,0,'Resume plays again what the pause stopped');
    await page.waitForTimeout(1200);
    await shot('replay-skip-scene');
    for(let i=0;i<6&&!/Pinch out/.test(await page.locator('#lisunaNight [aria-current=true]').innerText().catch(()=>''));i++)await press(pad.DOWN);
    assert.match(await page.locator('#lisunaNight [aria-current=true]').innerText(),/Pinch out/);
    await press(pad.A);

    console.log('8. The next checkpoint ends the replay: Mission complete');
    await page.waitForSelector('#pause16.done16:not([hidden])',{timeout:60000});
    assert.match(await page.locator('#pause16 h2').textContent(),/Mission complete/);
    assert.equal(await ev("JSON.parse(localStorage.getItem('hh_story16')||'{}')[7].leg"),'lamp','the replay keeps its own checkpoint');
    await shot('replay-complete',false);

    console.log('9. Leave the replay: back to the title, slot 7 gone, the player save as it was');
    assert.ok(await pad.choose(page,'^Leave the replay','#pause16'));
    await title();await page.waitForTimeout(800);
    const after=await page.evaluate(()=>({save:localStorage.getItem('hh_save'),last:localStorage.getItem('hh_last'),meta1:JSON.parse(localStorage.getItem('hh_meta')||'{}')[1]}));
    assert.deepEqual(after,before);
    const left=await page.evaluate(()=>{const k=[];for(let i=0;i<localStorage.length;i++)k.push(localStorage.key(i));
      return {keys:k.filter(x=>/^hh_save_7|^hh_shot_7_/.test(x)),meta7:JSON.parse(localStorage.getItem('hh_meta')||'{}')[7]||null,ix:JSON.parse(localStorage.getItem('hh_story16')||'{}')[7]||null,ss:sessionStorage.getItem('story16')}});
    console.log('  left',JSON.stringify(left));
    assert.deepEqual(left,{keys:[],meta7:null,ix:null,ss:null});
    assert.deepEqual((await J('HH.story16.trace().played')).sort(),['crawl16','lamp','supper','supperReply16'],'a replay opens nothing: home stays locked');
    assert.notEqual(await ev('curSlot'),7);
    await shot('title-after',false);
    assert.deepEqual(errors,[]);
    console.log('PASS story replay: list, replay slot 7, pause frozen, settings in the act, restart, skip after 3, complete, leave');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
