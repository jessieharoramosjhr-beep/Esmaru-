// The night's score (NIGHT16 and MUSICPOOL16, 055zzzzz1; docs/NIGHT-SCORE.md), played on the virtual Xbox pad.
//   Part 1, Ralena's memory at supper (055zzzl):
//     - the memory's stems play on its own clock;
//     - the Keilan cue gives way;
//     - the fight layer rises as the stick drives her run;
//     - from 29 s, B lets him go: the held note rises and the fight layer drops;
//     - when the memory ends its stems are let go.
//   Part 2, the chase after Aulinai in the woods: the woods cue replaces the Keilan cue and the dark edge builds while
//     she runs on the stick.
// Run from the repository root: CHROME=/usr/bin/chromium node tests/night-score.cjs   (PART=memory or PART=woods for one)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/night-score',PART=process.env.PART||'all';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
    // Byte ranges, as any real host serves them: a media element seeks with them.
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
    const open=async()=>{
      const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
      await pad.install(ctx);
      await ctx.addInitScript(()=>{
        window.__HH_TEST=1;
        localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,music:true,volume:.8}));
        // Draw only when a shot asks (software rendering is slow); the game's own clocks run on.
        const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
      });
      const page=await ctx.newPage();
      page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
      page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
      const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
      const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
      const until=(js,ms=30000)=>page.waitForFunction(js=>!!__fix111.ev(js),js,{timeout:ms,polling:250});
      const shot=async name=>{
        await page.evaluate(()=>window.__paint=true);
        await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
        fs.mkdirSync(OUT,{recursive:true});
        await page.screenshot({path:OUT+'/'+name+'.png',timeout:120000});
      };
      await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
      await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
      assert.ok(await pad.choose(page,'The Story','#screen'));
      await page.waitForSelector('#secondKnock');
      await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
      // A new island loads the page again (hhResize), and the pool starts empty. One key press, as the player's tap
      // on "Tap to begin" would be on a phone, unlocks it.
      const unlock=async()=>{await page.keyboard.press('Shift');await until('MUSICPOOL16.size===12&&MUSICPOOL16.unlocked>=8',8000)};
      return {ctx,page,ev,J,until,shot,unlock};
    };
    const level=(d,name)=>d.levels[name]?parseFloat(d.levels[name]):0;
    const playing=(d,name)=>!!d.levels[name]&&!/paused/.test(d.levels[name]);
    const at=(d,name)=>d.levels[name]?parseFloat(d.levels[name].split(' ')[1]):NaN;
    const keilan=async ev=>{const v=(await ev('JSON.stringify(SCORE16.debug().volumes)'));return Math.max(0,...Object.values(JSON.parse(v)).map(parseFloat))};

    if(PART==='all'||PART==='memory'){
      const {ctx,page,ev,J,until,shot,unlock}=await open();
      assert.ok(await pad.choose(page,'^No','#screen'));
      await page.waitForSelector('#table16',{timeout:150000});
      await unlock();
      await until('SCORE16.debug().volumes.hearth>0',30000);
      console.log('supper',await J('SCORE16.debug()'));
      await ev('HH.birthday16.advanceTo(214.5)');
      await until('HH.birthday16.trace().inside',60000);
      await until('NIGHT16.debug().memory&&NIGHT16.debug().clock>1.5',60000);
      let d=await J('NIGHT16.debug()');
      console.log('memory',d);
      assert.ok(playing(d,'ralena-main')&&level(d,'ralena-main')>.05,'the memory’s stem plays: '+JSON.stringify(d.levels));
      // Software rendering makes a frame slow, so the stem may still be loading: give it a moment to join the clock.
      await until('(d=>Math.abs(parseFloat(d.levels["ralena-main"].split(" ")[1])-d.clock)<.8)(NIGHT16.debug())',15000);
      d=await J('NIGHT16.debug()');
      assert.ok(d.seeks<=6,'re-seeked only to join the clock: '+d.seeks);
      assert.ok(d.pool[2]>=8,'played on unlocked elements: '+d.pool);
      assert.ok(d.pool[0]>=3,'three stems taken from the pool');
      await until('NIGHT16.debug().clock>5',30000);
      assert.ok(await keilan(ev)<.03,'the Keilan cue gave way: '+await keilan(ev));
      await shot('memory-hearth');
      console.log('PASS the memory’s stems play on its clock; the Keilan cue gives way');
      // The run (11.65 to 25.4 s): the stick drives her, and the fight layer rides her push.
      await until('NIGHT16.debug().clock>12.5',40000);
      await page.evaluate(()=>__padAxis(1,-1));
      await until('NIGHT16.debug().force>.4',20000);
      await until('parseFloat(NIGHT16.debug().levels["ralena-fight"])>.08',12000);
      d=await J('NIGHT16.debug()');
      console.log('run',d.clock,d.force,d.levels,'seeks',d.seeks);
      assert.ok(Math.abs(at(d,'ralena-fight')-d.clock)<.8,'the fight stem on the same clock');
      await page.evaluate(()=>__padAxis(1,0));
      console.log('PASS the fight layer rises with her run',level(d,'ralena-fight'));
      // The choice (from 29 s): B lets him go.
      await until('NIGHT16.debug().clock>30',60000);
      await pad.press(page,pad.B,140);
      await until('NIGHT16.debug().released>=0',8000);
      await until('NIGHT16.debug().letgo&&parseFloat(NIGHT16.debug().levels["ralena-letgo"])>.05',10000);
      d=await J('NIGHT16.debug()');
      console.log('let go',d);
      await page.waitForTimeout(2500);
      const d2=await J('NIGHT16.debug()');
      assert.ok(level(d2,'ralena-fight')<Math.max(.02,level(d,'ralena-fight')),'the fight layer drops: '+d.levels['ralena-fight']+' → '+d2.levels['ralena-fight']);
      await shot('memory-letgo');
      console.log('PASS B lets him go: the held note rises, the fight drops');
      // Hold Y to skip the rest: the memory ends and its stems are let go.
      await page.evaluate(()=>__padDown(3,true));
      await until('!HH.birthday16.trace().inside',30000);
      await page.evaluate(()=>__padDown(3,false));
      await until('!NIGHT16.debug().memory',30000);
      console.log('PASS the memory ends and lets its stems go',await J('NIGHT16.debug()'));
      await ctx.close();
    }

    if(PART==='all'||PART==='woods'){
      const {ctx,page,ev,J,until,shot,unlock}=await open();
      // "Follow Aulinai" (055zzzzx's mission): staged after the table; three choices on A, then the chase.
      const story={bread:false,told:false,knocked:false,noise:0,warning:''};
      await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'supperReply16',story})})`);
      assert.ok(await pad.choose(page,'^No','#screen'));
      await page.waitForSelector('#lisunaNight nav button',{timeout:150000});
      await unlock();
      for(let i=0;i<12&&(await J('NIGHT16.debug().mode'))!=='chase';i++){
        if(await page.locator('#lisunaNight nav button').first().isVisible().catch(()=>false)){
          console.log('choose',await page.locator('#lisunaNight [aria-current=true]').textContent().catch(()=>'?'));
          await pad.press(page,pad.A,95);
        }
        await page.waitForTimeout(1800);
      }
      await until('!!HH.islandNight.marker',150000);
      await until('NIGHT16.debug().bed==="woods"',30000);
      // Run after her on the stick.
      await page.evaluate(()=>__padAxis(1,-1));
      const x0=await J('[P.x,P.z]');
      await until('parseFloat(NIGHT16.debug().levels.woods)>.1',30000);
      await page.waitForTimeout(3000);
      const d=await J('NIGHT16.debug()'),x1=await J('[P.x,P.z]');
      await page.waitForTimeout(1500);
      const d2=await J('NIGHT16.debug()');
      await page.evaluate(()=>__padAxis(1,0));
      console.log('woods',d,'moved',Math.hypot(x1[0]-x0[0],x1[1]-x0[1]).toFixed(2));
      assert.equal(d.mode,'chase');
      assert.ok(playing(d,'woods')&&at(d2,'woods')>at(d,'woods'),'the woods cue plays on: '+d.levels.woods+' → '+d2.levels.woods);
      assert.ok(await keilan(ev)<.05,'the Keilan cue gave way: '+await keilan(ev));
      assert.ok(d.edge>=.2,'the dark edge builds with the chase: '+d.edge);
      assert.ok(Math.hypot(x1[0]-x0[0],x1[1]-x0[1])>.5,'she ran on the stick');
      await shot('woods-edge');
      console.log('PASS the woods cue replaces the Keilan cue; the edge builds',d.edge);
      await ctx.close();
    }
    assert.deepEqual(errors,[],'no page errors');
    console.log('PASS no page errors');
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
