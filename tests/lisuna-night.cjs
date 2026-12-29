// Run from the repository root. CHROME=/usr/bin/chromium node tests/lisuna-night.cjs
// SECRET=1 takes the noisy, silent route. SHOTS=1 refreshes the warning route screenshots.
// RETURN_SHOTS=1 refreshes the lamp, warning, lookout and first-oar shots (the walk home before dawn); DAYS_SHOTS=1 the days-* shots.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'), pad=require('./xbox-pad.cjs');
const lost=process.env.LOST==='1',secret=lost||process.env.SECRET==='1';
const track=process.env.TRACK==='1';
const root=path.resolve('game');
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:process.env.FULL!=='0'?{channel:'chromium'}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    const seed=Number(process.env.ISLAND_SEED);
    if(process.env.ISLAND_SEED){
      assert.ok(Number.isInteger(seed)&&seed>0&&seed<=2147483647,'ISLAND_SEED must be a positive 32-bit seed');
      await ctx.addInitScript(value=>{window.__seed=value},seed);
    }
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      // Avoid rendering the unrelated title background in software. Keep portrait rendering on.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      if(!(process.env.JAR&&name==='days-water')&&!(track&&['days-heel','days-hands'].includes(name))&&!(process.env.RETURN_SHOTS&&['lamp','warning','lookout','first-oar'].includes(name))&&!process.env.SHOTS&&!(process.env.DAYS_SHOTS&&/^days-/.test(name))&&!(process.env.GAIT&&name==='low-run'))return;
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      fs.mkdirSync('qa/lisuna',{recursive:true});
      await page.screenshot({path:'qa/lisuna/'+name+'.png',timeout:120000});
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:90000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story=secret?{...(lost?{lost:true}:{}),told:false,bread:false,knocked:false,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard'}
        :{told:true,bread:true,offered:true,knocked:true,noise:0,warning:'boat',lamp:'shielded',trust:true,cord:'home',post:'alone'};
    // Optional fixture for faster scene work. DAYS_FROM still does the independent disk reload.
    const fixture=process.env.DAYS_FIXTURE==='1';
    if(fixture)await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'search',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForTimeout(1600);
    const generated=await ev('SEED');
    console.log('Island seed',generated);
    if(process.env.ISLAND_SEED)assert.equal(generated,seed);
    const pursue=async()=>{
      await page.waitForFunction(()=>window.__fix111.ev('!!HH.islandNight.marker'));
      assert.equal(await ev('playerDNA().castId'),'orig.lisuna');
      if(process.env.GAIT){
        await ev(`HH.on('poseBones:pose',(a,d,dn,o)=>{if(o.chase16)window.__stride=[a.legs,a.T1[0],o.spd]}, {id:'test/island-gait',owner:'codex',order:1196})`);
        await press(pad.B);
        await page.evaluate(()=>__padAxis(1,-.45));
        await page.waitForTimeout(420);
        const slow=await ev('Math.hypot(P.vx,P.vz)');
        await page.evaluate(()=>__padAxis(1,-1));
        console.log('low',slow,await ev('[CB.crouch,P.inWater,P.onGround,inp.mz]'));
        await page.waitForFunction(()=>__fix111.ev('P.onGround&&Math.hypot(P.vx,P.vz)>2.7'),null,{timeout:12000}).catch(async e=>{console.log(await ev('[CB.crouch,P.inWater,P.onGround,inp.mz,P.vx,P.vz,P.x,P.z]'));throw e});
        await shot('low-run');
        const pose=await page.evaluate(()=>window.__stride);
        console.log('Crouch walk speed',slow,'Low run pose',pose);
        assert.ok(slow<1.7&&pose?.[0]?.length===4&&pose[1]<-.62&&pose[2]>2.6);
        await press(pad.B);
        assert.equal(await ev('CB.crouch'),false);
      }
      if(lost)await page.waitForFunction(()=>window.__fix111.ev('NAV69.target?.title')==='Last sight of Aulinai');
      for(let i=0;i<20&&!await page.isVisible('#lisunaNight');i++){
        await pad.trail(page);await page.waitForTimeout(105);
      }
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
      await shot('pursuit');
      await page.waitForTimeout(450);
      assert.ok(await ev('HH.islandNight.active'));
      await page.evaluate(()=>__padAxis(1,-1));
      for(let i=0;i<1200&&!await page.isVisible('#lisunaNight');i++){   // slow pictures take more of them
        if(await ev('NAV69.target'))await pad.trail(page);
        else {
          // After the last sighting there is no guide. Steer the stick toward the sound source.
          const turn=await ev(`(()=>{if(!HH.islandNight.active||NAV69.target)return 0;
            const a=HH.shore18.state().aulinai,d=c117Yaw(a.x+.5-P.x,a.z+.5-P.z)-P.yaw;
            return Math.atan2(Math.sin(d),Math.cos(d))})()`);
          await page.evaluate(t=>__padAxis(2,Math.abs(t)<.09?0:-Math.sign(t)*Math.min(1,.17+Math.abs(t))),turn);
        }
        await page.waitForTimeout(105);
        if(await ev('!NAV69.target&&HH.islandNight.trace()?.stuck>2.5'))await press(pad.Y);
        if(i%10===0||process.env.CHASE_LOG)console.log(await ev('[P.x,P.y,P.z, NAV69.target?.title,P.hitX,P.hitZ]'),process.env.CHASE_LOG?JSON.stringify(await ev('(()=>{const t=HH.islandNight.trace();return t&&{lead:t.lead,blind:t.blind,vis:t.vis,stuck:t.stuck,progress:t.progress}})()')):'');
      }
      await page.evaluate(()=>__padAxis(2,0));
      assert.ok(await page.isVisible('#lisunaNight'));
      await page.evaluate(()=>__padAxis(1,0));
    };
    const step=async(label,b=pad.A)=>{
      // Some choices are said out loud before the answer comes (055zzzzy ASK, 24 Dec): the old page stays up, its buttons put
      // away, until she has said it. Wait for the next one as a player does.
      await page.waitForFunction(([src,fl])=>{return [...document.querySelectorAll('#lisunaNight nav button')].some(b=>!b.closest('[hidden]')&&new RegExp(src,fl).test(b.textContent))},[label.source,label.flags],{timeout:40000}).catch(()=>{});
      // Another answer than the first: down to it, once it is on offer (a scene is played before its answers come).
      const at=()=>page.locator('#lisunaNight [aria-current=true]').textContent();
      if(!label.test(await at())){await page.waitForTimeout(400);for(let i=0;i<4&&!label.test(await at());i++){await press(pad.DOWN);await page.waitForTimeout(300)}}
      const current=await page.locator('#lisunaNight [aria-current=true]').textContent();
      const face=()=>page.evaluate(()=>{const w=document.querySelector('#lisunaNight');return w?w.hidden+[...w.querySelectorAll('h2,nav')].map(x=>x.textContent+x.hidden).join():'gone'});
      const was=await face();console.log(current);assert.match(current,label);await press(b);
      // A 95 ms tap can fall between two slow software frames: like a player, press again if nothing happened.
      // The words of the page may still be coming up (055zzzzzzl), so only the title and the answers say whether it went on.
      for(let i=0;i<3;i++){await page.waitForTimeout(900);if(await face()!==was)break;console.log('pressed again');await press(b)}
    };
    // What a page says, where the scene keeps it: a spoken line comes up when it is spoken, not at once, and what is acted is not printed (055zzzzzzl; captions are only what somebody says).
    const reads=re=>page.waitForFunction(([src,fl])=>new RegExp(src,fl).test((document.querySelector('#lisunaNight p')?.textContent||'')+' '+(__fix111.ev('HH.acted16&&HH.acted16.page||""')||'')),[re.source,re.flags],{timeout:40000,polling:250}),
      hears=re=>page.waitForFunction(([src,fl])=>new RegExp(src,fl).test(document.querySelector('#lisunaNight p')?.textContent||''),[re.source,re.flags],{timeout:40000,polling:250});
    // The landing is a crawl now (055zzzzz, tests/landing-crawl.cjs plays it on the stick): get down on A, then the pause
    // menu's Skip checkpoint ends the leg at the trees. watched: she lay still and saw where they will take the boat.
    const crawlAway=async watched=>{
      await page.waitForFunction(()=>__fix111.ev('HH.landingCrawl16.trace().offered'),null,{timeout:60000,polling:250});
      await step(/Get down/);
      await page.waitForFunction(()=>__fix111.ev('HH.landingCrawl16.trace().phase==="crawl"'),null,{timeout:20000,polling:250});
      if(watched)await ev('HH.landingCrawl16.state.observed=4');
      assert.ok(await ev('HH.islandNight.skipLeg()'));
      await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='The way home',null,{timeout:20000});
      await page.waitForSelector('#lisunaNight nav button');
    };
    // Lisuna's hands (055zzzzh, HANDS16), played on the pad: tests/hands-pad.cjs.
    const hands=name=>require('./hands-pad.cjs')(page,ev,name);
    if(!fixture)await page.waitForSelector('#lisunaNight nav button',{timeout:360000});
    console.log(fixture?'Search fixture loaded':'Supper loaded');if(!fixture)await shot('supper');assert.equal(await ev('HH.lisuna.error'),null);
    if(!fixture)assert.equal(await ev("HH.story16.played('supper')"),true,'the supper opens in Settings → Story once her story starts');
    // Quiet near the watch. Half stick for a companion, full stick to leave them behind.
    const travel=async (id,quiet=false,o={})=>{
      await page.waitForFunction(id=>__fix111.ev('HH.shore18.state().lisuna.leg')===id,id,{timeout:90000,polling:250}).catch(()=>{});   // an answer is said aloud before it counts
      assert.equal(await ev('HH.shore18.state().lisuna.leg'),id);
      // Her own story opens each mission it reaches in Settings → Story (055zzzzx; Jessie: "Locked until you've played").
      const mid=await ev(`(HH.story16.missions.find(m=>m.leg===${JSON.stringify(id)}||m.also.includes(${JSON.stringify(id)}))||{}).id||''`);
      if(mid)assert.equal(await ev(`HH.story16.played(${JSON.stringify(mid)})`),true,'her own story opens '+mid+' in Settings → Story');
      assert.equal(await ev('playerDNA().castId'),'orig.lisuna');
      const low=quiet||o.slow;
      if(low&&!await ev('CB.crouch'))await press(pad.B);
      if(!low&&await ev('CB.crouch'))await press(pad.B);
      await page.evaluate(v=>__padAxis(1,v),o.slow?-.5:-1);
      for(let i=0;i<1100;i++){
        if(await page.isVisible('#lisunaNight'))break;
        const state=await ev('[P.x,P.y,P.z,NAV69.target?.title,document.querySelector("#obj837 p")?.textContent,P.hitX,P.hitZ,CB.crouch,Math.hypot(P.vx,P.vz)]');
        if(i%10===0)console.log(id,JSON.stringify(state),JSON.stringify(await ev('HH.islandNight.trace()')));
        // Open days (055zzzp): arriving before the meeting hour, Lisuna waits there with Y, then begins with Y.
        if(/^Y \/ E · (Wait here until|Begin)/.test(state[4]||'')){await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});await press(pad.Y);await page.waitForTimeout(400);continue}
        const soft=quiet&&/Ivo signals|below the skyline/.test(state[4]);
        await pad.trail(page,soft?-.72:o.slow?-.5:-1);
        await page.waitForTimeout(105);
      }
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
      assert.ok(await page.isVisible('#lisunaNight'),id+' timed out');
    };
    // DAYS_FROM=search: a real reload into Lisuna's days. Save that checkpoint at supper with the route's night story,
    // reload the page, Continue on the pad, and play the days from there. The night itself is not replayed.
    const from=process.env.DAYS_FROM||'';let lookout;
    if(fixture){
      await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.stop==='search'"));
      lookout=await ev('HH.shore18.state().route[HH.shore18.lookoutIndex()]');
    }else if(from){
      assert.equal(from,'search','DAYS_FROM supports the first days leg');
      const mark=await ev('HH.shore18.state().route[HH.shore18.lookoutIndex()]');
      assert.ok(await ev(`HH.shore18.nightSave(${JSON.stringify({leg:from,story})})`));
      await page.waitForTimeout(2500);
      await page.reload({timeout:120000});
      await page.waitForFunction(()=>window.__fix111&&!document.querySelector('#boot110')&&/Continue/.test(document.body.innerText),null,{timeout:120000});
      console.log('Continue available',await page.locator('.padfocus').first().textContent({timeout:5000}).catch(()=>'?'));
      assert.ok(await pad.choose(page,'^Continue'));
      await page.waitForTimeout(2500);
      console.log('After Continue',await page.evaluate(()=>document.body.innerText.slice(-230)));
      await page.waitForFunction(l=>window.__fix111?.ev(`HH.islandNight.active&&HH.islandNight.trace()?.stop===${JSON.stringify(l)}`),from,{timeout:150000});
      console.log('Initial resume',await ev('JSON.stringify([P.x,P.y,P.z,HH.islandNight.trace().near,HH.shore18.lookoutIndex(),playerDNA().castId])'));
      await page.waitForTimeout(1200);
      console.log('Reloaded into',from,await ev('SEED'));
      lookout=await ev('HH.shore18.state().route[HH.shore18.lookoutIndex()]');
      assert.deepEqual(lookout,mark,'Continue changed which print Mateo will find');
    }else{
    if(secret){
      const second=step;
      await second(/Give Mother/);await step(/Pass/);await second(/branch/);await pursue();
      if(!lost){await step(/Hold still/);await second(/Whisper/);await step(/tracks/)}
      await crawlAway(false);
      await second(/Keep the trail/);
    }else{
      await step(/Wrap/);await step(/Pass/);await step(/lamp/);await pursue();
      await step(/Hold still/);await hears(/“You cut it\.”/);
      await step(/bread/);await step(/Tap/);await step(/tracks/);
      await crawlAway(true);
      await reads(/moving the boat/);
      await shot('watch');await step(/Warn/);
    }
    await travel('lamp');await shot('lamp');console.log('lamp staging',await ev('JSON.stringify(HH.islandNight.trace()?.halt)'));
    
    await step(secret?/Pinch/:/Shield/);await travel('home');await shot('warning');
    await step(/Sit beside/);
    await step(secret?/still think/:/Tell her/);await step(/Find Asha/);
    await travel('weaver');await step(/which way/);
    await step(secret?/Tie it/:/Give Asha/);
    await travel('ridge',true);
    lookout=await ev('HH.shore18.state().route[HH.shore18.lookoutIndex()]');
    assert.ok(lookout&&lookout.y>await ev('SEA+1.5'));
    assert.equal(await ev('waterAt(P.x,P.y,P.z)'),false);
    await shot('lookout');console.log('lookout staging',await ev('JSON.stringify(HH.islandNight.trace()?.halt)'));await step(/girl pass/);
    // She asks out loud and Ivo's answer waits for her voice (055zzzzy pages).
    await page.waitForFunction(()=>/I heard someone/.test(document.querySelector("#lisunaNight p").textContent),null,{timeout:20000});
    
    await step(secret?/Ask him/:/Take his/);await step(/Listen/);
    assert.ok(await page.locator('#lisunaNight nav').isHidden());
    await page.waitForSelector('#lisunaNight nav:not([hidden])',{timeout:60000});
    await shot('first-oar');await step(/Stay until first light/);
    await step(/prints/);
    }
    // Lisuna's days (055zzzc): the warning route tells Dara, the secret route keeps the fold and walks Asha home,
    // the lost route keeps it and leaves Asha behind.
    if(fixture||from){
      const pos=await ev('[P.x,P.z]');
      console.log('Position vs lookout',pos,lookout,await ev('[HH.shore18.lookoutIndex(),playerDNA().castId,HH.islandNight.trace().near[0]]'));
      assert.ok(Math.hypot(pos[0]-lookout.x,pos[1]-lookout.z)<1,'Search must resume at the lookout, not the well');
    }
    if(track){
      if(!await ev('CB.crouch'))await press(pad.B);
      await page.waitForSelector('#lisunaNight:not([hidden])',{timeout:30000});
      assert.match(await page.locator('#lisunaNight h2').innerText(),/One set/);
      await page.waitForTimeout(800);
      await shot('days-heel');await hands('ash');await shot('days-heel-clear');
      console.log('Reading the print',await ev(`JSON.stringify({lens:HH.lisunaDays.debug().views,cast:C117.cast.map(c=>[c.who,c.x,c.y,c.z]),pos:[P.x,P.y,P.z]})`));
      await step(/Tap our/);await step(/Follow the sound/);
      assert.equal(await ev('HH.shore18.state().lisuna.story.track'),'call');
    }
    await travel('search');await shot('days-fold');
    
    await step(secret?/Knock/:/over the wall/);
    const observer=()=>ev('HH.islandNight.trace().observer');
    const feet=await ev('[P.x,P.y,P.z]');
    await page.evaluate(()=>__padAxis(2,.8));await page.waitForTimeout(410);
    await page.evaluate(()=>__padAxis(2,0));assert.ok((await observer()).pan<-.08);
    await page.evaluate(()=>__padAxis(2,-.8));await page.waitForTimeout(410);await page.evaluate(()=>__padAxis(2,0));
    await press(pad.B);assert.equal((await observer()).low,true);
    await page.evaluate(()=>__padAxis(0,.75));await page.waitForTimeout(440);
    assert.ok((await observer()).lean>.3);await page.evaluate(()=>__padAxis(0,0));
    assert.deepEqual(await ev('[P.x,P.y,P.z]'),feet);
    await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.observer?.shot==='hands'"));
    if(track&&!process.env.CALL){
      await page.waitForFunction(()=>__fix111.ev("HH.islandNight.trace()?.observer?.seen"));
    }
    await shot('days-hands');
    if(process.env.CALL)await press(pad.X);
    await page.waitForFunction(()=>!__fix111.ev('HH.islandNight.trace()?.observer'),null,{timeout:75000});
    await reads(/peg came out/);
    if(!secret){
      await press(pad.DOWN);await step(/Dara has to know/);await step(/Potter/);
      await travel('dara');await shot('days-dara');
      console.log('dara staging',await ev(`JSON.stringify((()=>{const d=HH.lisunaDays.debug(),r=v=>+v.toFixed(1),dara=C117.cast.find(c=>c.who==='Dara Wren');
        return {P:[r(P.x),r(P.z)],dara:dara&&[r(dara.x),r(dara.z)],view:(d.views.find(v=>v[0]==='dara')||[])[1],
          houses:d.houses.filter(h=>Math.hypot(h.x-P.x,h.z-P.z)<16).map(h=>[r(h.x),r(h.z),h.r])}})())`));await step(/-tha/);await step(/Leave her/);
      await travel('dusk');await shot('days-dawn');await hands('cord');await shot('days-knot');await step(/lamp/);
      await travel('treeline',false,{slow:true});await shot('days-treeline');await step(/bowl/);await hands('bowl');await shot('days-bowl');await step(/Mother/);
    }else{
      await step(/Keep his secret/);await shot('days-peg');await step(/Promise/);
      await travel('spring');await shot('days-spring');if(process.env.JAR)await press(pad.DOWN);await step(process.env.JAR?/Take the jar/:/long way/);
      if(lost){
        await travel('escort',false,{abandon:true});await step(/Run/);
        await travel('rescue');await shot('days-attack');
        if(track){
          await press(pad.DOWN);await press(pad.DOWN);await step(/Risk the ferry/);
          await page.waitForFunction(()=>document.querySelector('#lisunaNight p').innerText.includes('One back'));
          await step(/Pull Asha/);await step(/Yes/);
        }else{await step(/Pull Asha/);await step(/Bind/)}
      }else{
        await travel('escort',false,{slow:true});await shot(process.env.JAR?'days-water':'days-home');
        if(process.env.JAR){
          await hands('jar');await shot('days-jar-down');
          if(/Drink/.test(await page.locator('#lisunaNight [aria-current=true]').textContent())){await step(/Drink/);await hands('drink');await shot('days-drink')}
        }
        await step(/Mother/);
        // Asha home safe and the fold kept: the second night is Lisuna's own (055zzzp). She walks home to her mother and begins with Y.
        if(await page.waitForFunction(()=>__fix111.ev("HH.shore18.state().lisuna.leg")==='night16',null,{timeout:60000,polling:250}).then(()=>true,()=>false))await travel('night16');
      }
    }
    // The quiet morning before Ralena speaks (055zzzzk): eight silent seconds, then the card and "Go in.".
    if(await ev('!!HH.lisunaMorning?.on')){
      await page.waitForFunction(()=>/Go in/.test(document.querySelector('#lisunaNight [aria-current=true]')?.textContent||''),null,{timeout:90000}).catch(async e=>{console.log('on screen',await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight h2,#lisunaNight p,#lisunaNight nav button,#lisunaNight footer')].map(x=>x.textContent.slice(0,80))),await ev('JSON.stringify([HH.islandNight.trace()?.stop,HH.lisunaMorning.debug()])'));throw e});
      console.log('morning',await ev('JSON.stringify(HH.lisunaMorning.debug())'));
      await shot('days-quiet-card');await step(/Go in/);
      await page.waitForFunction(()=>/third morning/i.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:30000});
      await page.waitForSelector('#lisunaNight nav button',{timeout:30000});
    }
    await shot('days-three-nights');
    if(await ev('!!HH.openDays16')){
      // Open days (055zzzp): the third day is hers. She walks to the approach above the first landing and begins with Y.
      await step(/Step outside/);
      console.log('third day leg',await ev('HH.shore18.state().lisuna.leg'));
      await page.evaluate(()=>__padAxis(1,-1));
      for(let i=0;i<1400&&await ev("HH.islandNight.trace()?.stop")!=='ambush';i++){
        const hint=await ev('document.querySelector("#obj837 p")?.textContent||""');
        if(i%10===0)console.log('hunt16',JSON.stringify(await ev('[P.x,P.y,P.z,NAV69.target?.title]')),hint);
        if(/^Y \/ E · Begin/.test(hint)){await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});await press(pad.Y);await page.waitForTimeout(500);continue}
        await pad.trail(page,-1);await page.waitForTimeout(105);
      }
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
      assert.equal(await ev("HH.islandNight.trace()?.stop"),'ambush','Lisuna reached the first landing on her third day');
    }else await step(/first landing/);
    await require('./encounter-pad.cjs')(page,ev,press,shot);

    await page.waitForFunction(()=>document.querySelector('#secondKnock video')?.dataset.story==='alvaro');
    assert.equal(await page.locator('#secondKnock video').evaluate(v=>v.playbackRate),.8);
    await press(pad.B);
    await page.waitForFunction(()=>window.__fix111?.ev('HH.shore18.early()'),null,{timeout:120000});
    const result=await ev('HH.shore18.state().lisuna');console.log(result);
    assert.equal(result.track,track?'call':undefined);
    assert.equal(result.listen,process.env.CALL?'called':'heard');
    if(process.env.JAR)assert.ok(result.waterLeft>=0&&result.waterLeft<=100);
    // Later systems keep their own records on the same story (the encounter, open days, the unravelling, Ralena's
    // memory and the ravine spot); the night's own choices are compared below without them.
    const {pathLine,talk16,waterLeft,listen,sawCloth,track:trace,lamp,trust,cord,post,foldKnock,fold,account,treeline,asha,pace,strand,
      encounter,prep16,unravel16,ralena16,supperReply16,ravine16,knot16,mouthful16,belly16,crawl16,...first}=result;   // belly16: what she saw at supper (055zzzk)
    // crawl16: how she got away from the landing and where she reached cover (055zzzzz)
    if(crawl16){assert.ok(['trees','rock','sea','dark'].includes(crawl16.way),'she got away: '+crawl16.way);assert.ok(Number.isFinite(crawl16.at?.x)&&Number.isFinite(crawl16.at?.z),'and where to is kept')}
    if(!secret)assert.equal(knot16,true,'Lisuna tied the cord on Oren\'s wrist');
    if(encounter)assert.equal(encounter.complete,true,'the first landing encounter finished');
    assert.deepEqual([lamp,trust,cord,post],secret?['dark',false,'wrist','guard']:['shielded',true,'home','alone']);
    assert.deepEqual({foldKnock,fold,account,treeline,asha},secret?{foldKnock:true,fold:'kept',account:undefined,treeline:undefined,asha:lost?(track?'clear':'asha'):'safe'}:{foldKnock:false,fold:'told',account:'seen',treeline:'bowl',asha:undefined});
    // The crawl ends as an unseen arrival (crawlAway): nobody heard her, so no noise is kept (055zzzzz safe()).
    assert.deepEqual(first,secret?{...(lost?{lost:true}:{}),told:false,bread:false,knocked:false,noise:fixture||from?1:0,warning:'silent'}:{told:true,bread:true,offered:true,knocked:true,noise:0,warning:'boat'});
    const site=await ev('HH.shore18.state().aulinai');
    console.log('First strand',site?.x,site?.z);assert.ok(site&&!site.placed&&!site.found);
    assert.equal(await ev('HH.islandNight.active'),false);
    assert.equal(await ev('HH.chapter19.stage()'),'lookout');
    assert.deepEqual(await ev('HH.shore18.state().watch16'),lookout);
    assert.equal(await ev('HH.shore18.unload()'),false);
    // Position fixture for the second perspective. Use the controller to decide what to tell Gil.
    await ev('void Object.assign(P,HH.shore18.state().watch16,{vx:0,vy:0,vz:0})');
    await page.waitForSelector('#scene69 [data-choice69=hide]',{timeout:45000});
    await press(pad.B);assert.ok(await page.isVisible('#scene69'));
    assert.ok(await pad.choose(page,secret?'Nobody goes':'Brush away','#scene69'));
    assert.equal(await ev('HH.shore18.state().order16'),secret?'show':'hide');
    assert.equal(await ev('HH.chapter19.stage()'),'cargo');
    assert.deepEqual(await ev('HH.shore18.state().memories16'),['lookout']);
    await page.waitForSelector('#secondKnock video',{state:'attached'});
    await press(pad.B);
    if(lost){
      // Position fixture: unloading needs Mateo within 23 m of the landing, and on some seeds the lookout is further out.
      await ev(`void (()=>{const {land:l,route}=HH.shore18.state();if(Math.hypot(P.x-l.x,P.z-l.z)<22)return;
        let q=null;for(const c of route){const d=Math.hypot(c.x-l.x,c.z-l.z);if(d<20&&(!q||d>Math.hypot(q.x-l.x,q.z-l.z)))q=c}
        q||=l;Object.assign(P,{x:q.x,y:Math.max(q.y,groundY(Math.floor(q.x),Math.floor(q.z))+1)+.05,z:q.z,vx:0,vy:0,vz:0})})()`);
      const why=await ev(`JSON.stringify((()=>{const r=HH.shore18.state();return {watch16:!!r.watch16,unloaded:r.unloaded,act:ACT.cur?.name||null,
        active:HH.shore18.active(),d:Math.round(Math.hypot(P.x-r.land.x,P.z-r.land.z)),inMenu,dead:P.dead}})())`);
      assert.ok(await ev('HH.shore18.unload()'),'unload refused '+why);
      for(let n=1;n<=3;n++){
        await ev('stopAct(false)');
        await page.waitForSelector('#scene69 [data-choice69=retry]');
        assert.equal(await ev('HH.shore18.state().assignment.failures'),n);
        await press(pad.B);assert.ok(await page.isVisible('#scene69'));
        assert.equal(await page.locator('#scene69 [data-choice69=skip]').count(),n<3?0:1);
        await page.click(n<3?'#scene69 [data-choice69=retry]':'#scene69 [data-choice69=skip]');
      }
      assert.ok(await ev('HH.shore18.state().unloaded'));
      assert.deepEqual(await ev('HH.shore18.state().memories16'),['lookout','cargo']);
      await press(pad.B);
    }
    // Teleport only for the optional shore encounter after the controller run.
    const discovery=await ev(`(()=>{
      const a=HH.shore18.state().aulinai;
      Object.assign(P,{x:a.x+.5,y:a.y,z:a.z+.5});
      HH.shore18.checkStrand();HH.shore18.checkStrand();
      const bodiesHere=props.filter(p=>p.tid==='body'&&p.victim==='Aulinai');
      return [HH.shore18.state().aulinai.found,bodiesHere.length,bodiesHere[0]?.bodyAge63,bodiesHere[0]?.byPlayer];
    })()`);
    assert.deepEqual(discovery,[true,1,19,false]);
    assert.deepEqual(errors,[]);
    console.log('PASS Xbox supper to canoe');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
