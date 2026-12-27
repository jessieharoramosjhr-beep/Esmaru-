// "Follow the Bare Prints" (the bowl: Oren, Oswin and Lisuna) and "The Ferry Knot" (Dara and Lisuna) spoken take by take (055zzzzy PAGES),
// played on the virtual Xbox pad from the fold's gate. Each take plays, in order; a reel line over the wall lasts as long as
// its voice; an interruption stops it; text after a voice waits for it; only the speaker's mouth moves; "He asked for you."
// is said out loud before Dara answers. ROUTE=0 look over the wall, keep the secret; 1 knock, call out, tell Dara the
// truth; 2 the tapped path, call out, tell Dara the kind lie; 3 lean out until he sees her. MUTE=1 plays without sound.
// Run: CHROMIUM_PATH=/opt/pw-browsers/chromium ROUTE=0 node tests/bowl-and-knot.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.SITE||'game'),OUT='qa/bowl-and-knot',R=+(process.env.ROUTE||0),SHOTS=process.env.SHOTS!=='0';
const MUTE=process.env.MUTE==='1';
const story={bread:true,told:true,knocked:true,noise:1,warning:'boat',offered:true,lamp:'shielded',cord:'wrist',trust:true,...[{},{},{track:'call'},{}][R]};
const want=[['oren_bowl_02','oswin_bowl_01','oren_bowl_03','oswin_bowl_02','oren_bowl_07','oren_bowl_08','oren_bowl_09'],
  ['oren_bowl_01','oren_bowl_05','oren_bowl_07','lisuna_bowl_01','oren_bowl_10','dara_knot_01','dara_knot_02','lisuna_knot_01','dara_knot_03'],
  ['oren_bowl_02','oren_bowl_05','oren_bowl_06','oren_bowl_07','lisuna_bowl_01','oren_bowl_10','dara_knot_01','dara_knot_02','lisuna_knot_02','dara_knot_04','dara_knot_05'],
  ['oren_bowl_02','oren_bowl_04','oren_bowl_07']][R];
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)})});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:960,height:540},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v.s;window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:false,captions:true,volume:v.m?0:.6}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10)},{s:Number(process.env.ISLAND_SEED||905357006),m:MUTE});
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
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'search',story})})`);
    await pad.choose(page,'^No','#screen');await page.waitForSelector('#lisunaNight',{state:'attached',timeout:240000});
    await spy();
    /* what the page tells is acted now (055zzzzzzl, Jessie 26 Dec: a caption is only what somebody says), so a page is known by its own text and not by what is written on the screen */
    await page.evaluate(()=>{window.__told=()=>(document.querySelector('#lisunaNight p')?.textContent||'')+' '+(__fix111.ev('HH.acted16&&HH.acted16.page||""')||'')});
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
        const was=(await J('HH.supperVoice16.trace()')).page?.who;await paint();
        const s=await J("(()=>{const v=HH.supperVoice16.trace().page,o={who:v&&v.who,lips:HH.supperVoice16.pages.lips(),m:{}};for(const c of C117.cast)o.m[c.who]=c.face?c.face.jaw||0:c.talk?-1:0;return o})()");
        const full={Oren:'Oren Clay',Dara:'Dara Wren',Lisuna:'Lisuna'}[s.who];
        for(const k in s.m)if(k!==full&&was===s.who)assert.ok(!s.m[k],k+' is silent while '+(s.who||'nobody')+' speaks: '+JSON.stringify(s));
        if(full&&s.m[full]>top)top=s.m[full];await page.waitForTimeout(60)}
      const lips=await page.evaluate(()=>window.__lips),heard=await page.evaluate(()=>window.__heard);
      if(by)assert.ok(lips>.15,name+': the take moves a mouth ('+lips+')');if(by===true)assert.ok(top>.02,name+': the mouth is drawn moving ('+top+')');
      const spans=await page.$$eval('#lisunaNight p span',b=>b.map(x=>+x.style.opacity));assert.ok(spans.every(v=>v===1),'every paragraph is up at the end');
      console.log(' ',name,'jaw',top.toFixed(2),'heard',heard.slice(-3).join(', '))};
    const go=async down=>{/* once the answers are on offer: a press in the half second they come up is let go by */await page.waitForSelector('#lisunaNight nav:not([hidden])',{state:'visible',timeout:40000});await page.waitForTimeout(700);if(down)await pad.press(page,pad.DOWN);await page.waitForTimeout(120);await pad.press(page,pad.A)};
    const words=re=>page.waitForFunction(s=>new RegExp(s).test(__told())&&!document.querySelector('#lisunaNight nav').hidden,re.source,{timeout:15000});
    const small=()=>page.locator('#lisunaNight small').textContent();
    // A page with the sound off has every paragraph up and the old timings.
    const read=async(name,by)=>{if(MUTE){assert.equal((await J('HH.supperVoice16.trace()')).page,null);return}await listen(name,by)};
    console.log('1. the fold');await arrive('search');await words(/Inside the wall someone is eating/);await go(R===1);
    await until("HH.islandNight.trace().stop&&1");await page.waitForFunction(()=>/Easy\. Here|Lisuna\. Shut/.test(__told()));
    if(!MUTE){await until("HH.supperVoice16.trace().page&&HH.supperVoice16.trace().page.playing");await shot('over-the-wall')}
    const t0=Date.now();
    if(R===0){
      const at={};while(!/peg came out/.test(await page.evaluate(()=>__told()))){const t=(await page.locator('#lisunaNight p').textContent()).slice(0,14);if(!at[t]){at[t]=Date.now()-t0;console.log('  line',(await small()),t,at[t]);
        // Oswin's mouth is drawn moving with his own voice, and Oren's stays shut.
        if(!MUTE&&/^“Your hand/.test(t)){await until("HH.supperVoice16.trace().page?.take==='oswin_bowl_01'&&HH.supperVoice16.pages.at('oswin_bowl_01')>.4");let jaw=0,oren=0;
          for(let i=0;i<9;i++){await paint();const m=await J("(()=>{const o={};if(HH.supperVoice16.pages.speaker()==='Oswin')for(const c of C117.cast)o[c.who]=c.face?c.face.jaw||0:c.talk?-1:0;return o})()");jaw=Math.max(jaw,m['Oswin Reed']||0);oren=Math.max(oren,Math.abs(m['Oren Clay']||0));if(i===1)await shot('oswin-speaks')}
          console.log('  oswin jaw',jaw.toFixed(2));assert.ok(jaw>.02,'Oswin’s mouth moves with his voice');assert.equal(oren,0,'Oren is silent while Oswin speaks')}}await page.waitForTimeout(120);if(Date.now()-t0>60000)throw Error('the reel never ended')}
    }else if(R===3){await pad.axis(page,0,1);await page.waitForFunction(()=>/I can see you/.test(__told()),null,{timeout:20000});await pad.axis(page,0,0)}
    else{await page.waitForTimeout(1200);await pad.press(page,pad.X)}
    await words(/peg came out/);console.log('2. his answer');await read('answer','first frame');
    await go(R===1||R===2);
    if(R===0||R===3){if(R===0){await words(/We drive it/);/* the hammering is seen and heard, not written (Jessie, 26 Dec) */const t=(await page.locator('#lisunaNight p').textContent()).trim();if(!MUTE)assert.equal(t,'','the hammer first, then his voice');console.log('3. the peg');await read('peg',true)}}
    else{
      await words(/long time/);console.log('3. then you tell her');await read('tell',true);await go(0);
      await arrive('dara');await words(/face people bring/);console.log('4. the ferry knot');await read('dara','first frame');
      await go(R===2);
      if(R===2&&!MUTE){await until("HH.supperVoice16.trace().page?.take==='lisuna_knot_02'");assert.ok(await page.locator('#lisunaNight nav').isHidden(),'the answer waits for her')}
      await words(/say his name/);await read('sentence',true);
    }
    if(MUTE){assert.deepEqual(errors,[]);console.log('ALL PASS muted route',R);return}
    const heard=await page.evaluate(()=>window.__heard);
    assert.deepEqual(heard.filter((v,i)=>heard.indexOf(v)===i),want);
    assert.equal((await J('HH.supperVoice16.trace()')).error,'');assert.deepEqual(errors,[]);console.log('ALL PASS route',R);
  }catch(e){console.log('FAIL',e.stack);process.exitCode=1}finally{await browser.close();server.close()}
})();
