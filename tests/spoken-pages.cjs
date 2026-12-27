// Pages of Lisuna's first act spoken take by take (055zzzzy PAGES), read on the virtual Xbox pad: "A Light to Come Home To"
// (the lamp, home to Ralena) and "A Broken Thread" (Asha and the cord). For each page: every take plays, in order, one at a
// time; a paragraph shows when its voice starts; only the speaker's mouth moves; a quoted choice is said before the answer.
// The walks between them are skipped (tests/lisuna-night.cjs walks them); tests/cliff-watch.cjs plays what comes after.
// ROUTE=0..4 picks what happened that night. Run: CHROMIUM_PATH=/opt/pw-browsers/chromium ROUTE=0 node tests/spoken-pages.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.SITE||'game'),OUT='qa/spoken-pages',R=+(process.env.ROUTE||0),SHOTS=process.env.SHOTS!=='0';
const base={bread:true,told:true,knocked:true,noise:1,warning:'boat'};
// [what happened, the picks (0 first choice, 1 second), the takes that must be heard]
const [had,picks,want]=[
  [{offered:true},[0,0,0],['ralena_home_01','ralena_home_03','ralena_home_05','lisuna_home_04','asha_thread_02','lisuna_thread_thought_01','asha_thread_03','asha_thread_05']],
  [{warning:'silent',told:false,lost:true,knocked:false},[1,0,0],['ralena_home_01','lisuna_home_01','ralena_home_02','ralena_home_04','lisuna_home_03','asha_thread_01','lisuna_thread_thought_01','asha_thread_03','asha_thread_05']],
  [{},[0,1,1],['ralena_home_01','ralena_home_03','lisuna_home_02','ralena_home_06','lisuna_home_07','asha_thread_02','lisuna_thread_thought_01','asha_thread_04','asha_thread_05']],
  [{},[0,0,1],['ralena_home_01','ralena_home_03','ralena_home_05','lisuna_home_05','asha_thread_02','lisuna_thread_thought_01','asha_thread_03','asha_thread_05']],
  [{knocked:false},[0,0,1],['ralena_home_01','ralena_home_03','ralena_home_05','lisuna_home_06','asha_thread_02','lisuna_thread_thought_01','asha_thread_03','asha_thread_05']]][R];
const story={...base,...had};
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)})});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:960,height:540},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v;window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:false,captions:true,volume:.6}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10)},Number(process.env.ISLAND_SEED||905357006));
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('pageerror',e.message);errors.push(e.message)});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const until=(s,ms=30000)=>page.waitForFunction(x=>{try{return !!__fix111.ev(x)}catch(_){return false}},s,{timeout:ms,polling:60});
    const paint=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:120000})};
    // Watch the voices inside the page: a slow software frame can outlast a short take.
    const spy=()=>ev("(()=>{window.__heard=[];window.__lips=0;setInterval(()=>{const V=HH.supperVoice16,p=V.trace().page;if(!p||p.t<0)return;if(p.take!==window.__heard.at(-1))window.__heard.push(p.take);window.__lips=Math.max(window.__lips,V.pages.lips())},40);return 1})()");
    let n=0;const shot=async name=>{if(!SHOTS)return;fs.mkdirSync(OUT,{recursive:true});await paint();await page.screenshot({path:OUT+'/'+R+'-'+(++n)+'-'+name+'.png'})};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');
    await pad.press(page,pad.A);await page.waitForSelector('#screen [data-own16]');
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'lamp',story})})`);
    await pad.choose(page,'^No','#screen');await page.waitForSelector('#lisunaNight',{state:'attached',timeout:240000});
    await spy();
    // The walk ends the way the pause menu's Skip checkpoint ends it, so the leg's own arrival opens the page.
    const arrive=async leg=>{await until(`HH.islandNight.active&&HH.islandNight.trace()?.stop==='${leg}'`,240000);await page.waitForTimeout(500);
      assert.equal(await ev('HH.islandNight.skipLeg()'),true);await page.waitForSelector('#lisunaNight:not([hidden])',{timeout:20000})};
    // Listen to a page to its end, checking who moves their mouth.
    const listen=async(name,by)=>{
      let top=0,last='';await page.evaluate(()=>window.__lips=0);const t0=Date.now();
      for(;;){const p=(await J('HH.supperVoice16.trace()')).page;if(!p||Date.now()-t0>120000)break;
        if(p.take!==last&&p.t>=0){last=p.take;await page.waitForTimeout(500);await shot(name+'-'+p.take);
          const spans=await page.$$eval('#lisunaNight p span',b=>b.map(x=>+x.style.opacity));assert.ok(spans.length===0||spans[0]===1);}
        if(p.done)break;
        /* the sound stands still while the picture is made: on a slow machine one picture takes longer than a whole line */await ev('(AC.suspend(),1)');const was=(await J('HH.supperVoice16.trace()')).page?.who;await paint();
        const s=await J("(()=>{const v=HH.supperVoice16.trace().page,o={who:v&&v.who,lips:HH.supperVoice16.pages.lips(),m:{}};for(const c of C117.cast)o.m[c.who]=c.face?c.face.jaw||0:c.talk?-1:0;return o})()");
        const full={Ralena:'Mira Vale',Asha:'Asha Wren',Lisuna:'Lisuna'}[s.who];
        for(const k in s.m)if(k!==full&&was===s.who)assert.ok(!s.m[k],k+' is silent while '+(s.who||'nobody')+' speaks: '+JSON.stringify(s));
        if(full&&s.m[full]>top)top=s.m[full];await ev('(AC.resume(),1)');await page.waitForTimeout(160)}
      const lips=await page.evaluate(()=>window.__lips),heard=await page.evaluate(()=>window.__heard);
      if(by)assert.ok(lips>.15,name+': the take moves a mouth ('+lips+')');if(by===true)assert.ok(top>.02,name+': the mouth is drawn moving ('+top+')');
      const spans=await page.$$eval('#lisunaNight p span',b=>b.map(x=>+x.style.opacity));assert.ok(spans.every(v=>v===1),'every paragraph is up at the end');
      console.log(' ',name,'jaw',top.toFixed(2),'heard',heard.slice(-3).join(', '))};
    const go=async down=>{/* once the answers are on offer: a press in the half second they come up is let go by */await page.waitForSelector('#lisunaNight nav:not([hidden])',{state:'visible',timeout:40000});await page.waitForTimeout(700);if(down)await pad.press(page,pad.DOWN);await page.waitForTimeout(120);await pad.press(page,pad.A)};
    // what a page tells is acted now and not written (27 Dec): the page is known by HH.acted16.page, and listened to from its beginning: its answers come only when it has been seen (`go` waits for them)
    const words=re=>until(`${re}.test(HH.acted16.page||'')||${re}.test(document.querySelector('#lisunaNight p').textContent)`,90000);
    console.log('1. the lamp');await arrive('lamp');await words(/holding the lamp/);await listen('lamp',false);await go(picks[0]);
    console.log('2. home');await arrive('home');await page.waitForTimeout(200);if(await J('!!HH.supperVoice16.trace().page'))await listen('hearth','first frame');await go(0);
    await words(/turned the lamp|light go out/);await listen('missing',true);await go(picks[1]);
    if(picks[1]){await until("HH.supperVoice16.trace().page?.take==='lisuna_home_02'");assert.ok(await page.locator('#lisunaNight nav').isHidden(),'the answer waits for her')}
    await words(/know you|Then tell me/);await listen('answer',true);await go(0);
    console.log('3. Asha');await arrive('weaver');await words(/ochre cord/);await listen('cord',true);await go(0);
    await words(/Go low when/);await listen('warning',true);
    const heard=await page.evaluate(()=>window.__heard);
    assert.deepEqual(heard.filter((v,i)=>heard.indexOf(v)===i),want);
    assert.equal((await J('HH.supperVoice16.trace()')).error,'');assert.deepEqual(errors,[]);console.log('ALL PASS route',R);
  }catch(e){console.log('FAIL',e.stack);process.exitCode=1}finally{await browser.close();server.close()}
})();
