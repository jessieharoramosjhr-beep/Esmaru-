process.env.ISLAND_SEED||='905357006';process.env.SHOTS??='1';
// Launch the real pending chapter at the ravine checkpoint on a generated island.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('/opt/node-tools/node_modules/playwright/index.js'), pad=require('/home/user/Esmaru-/tests/xbox-pad.cjs');
const pin=process.env.PIN==='1',strike=process.env.STRIKE==='1',whistle=process.env.WHISTLE==='1';
const lost=process.env.LOST==='1',secret=lost||process.env.SECRET==='1';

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
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:process.env.FULL!=='0'?{channel:'chromium'}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:768,height:448},serviceWorkers:'block'});
    await pad.install(ctx);
    const seed=Number(process.env.ISLAND_SEED);
    if(process.env.ISLAND_SEED){
      assert.ok(Number.isInteger(seed)&&seed>0&&seed<=2147483647,'ISLAND_SEED must be a positive 32-bit seed');
      await ctx.addInitScript(value=>{window.__seed=value},seed);
    }
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      window.__thoughts=new Set();window.__reactions=new Set();
      new MutationObserver(()=>{
        const k=document.querySelector('#encounter16 output i');
        if(k&&k.nextElementSibling)window.__thoughts.add(k.textContent+' | '+k.nextElementSibling.textContent);
        const r=document.querySelector('#lisunaReaction:not([hidden])');
        if(r)window.__reactions.add(r.textContent);
      }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
      window.__pulses=[];window.__pad.vibrationActuator={playEffect:(type,opts)=>{__pulses.push(opts);return Promise.resolve()}};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:true,captions:true,volume:.65}));
      // Avoid rendering the unrelated title background in software. Keep portrait rendering on.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      if(process.env.SHOTS==='0'||process.env.SHOTS==='woods'&&name!=='encounter-woods'||process.env.SHOTS==='thought'&&name!=='encounter-night')return;
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:180000});
      fs.mkdirSync('qa/lisuna',{recursive:true});
      await page.screenshot({path:'qa/lisuna/'+name+'.png',timeout:120000});console.log('SHOT',name,JSON.stringify(await ev('({err:MATEO16.err,draws:MATEO16.draws,far:MATEO16.far,old:MATEO16.oldDraws,last:MATEO16.last,hair:MATEO16.hair,state:MATEO16.entry&&MATEO16.entry.state})')));if(process.env.UNTIL===name){await browser.close();process.exit(0)}
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{timeout:300000});
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story=secret?{...(lost?{lost:true}:{}),told:false,bread:false,knocked:false,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard'}
        :{told:true,bread:true,offered:true,knocked:true,noise:0,warning:'boat',lamp:'shielded',trust:true,cord:'home',post:'alone'};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:pin||strike?'paleFight':'ambush',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:240000});
    await page.waitForTimeout(1600);
    const generated=await ev('SEED');
    console.log('Island seed',generated);
    if(process.env.ISLAND_SEED)assert.equal(generated,seed);
    if(pin)await require('/home/user/Esmaru-/tests/ravine-pad.cjs')(page,ev,press,shot);
    if(strike)await require('/home/user/Esmaru-/tests/strike-pad.cjs')(page,ev,press,shot);
    if(whistle)await require('/home/user/Esmaru-/tests/encounter-whistle.cjs')(page,ev,press,shot);
    if(!pin&&!strike&&!whistle)await require('/home/user/Esmaru-/tests/encounter-pad.cjs')(page,ev,press,shot);
    if(!pin&&!strike&&!whistle){
      const proof=await page.evaluate(()=>({thoughts:[...__thoughts],spoken:[...__reactions],
        played:__fix111.ev('HH.lisunaVoice.played'),error:__fix111.ev('HH.lisunaVoice.error')}));
      console.log('recorded voice and captions',proof);
      assert.equal(proof.thoughts.length,4);
      assert.ok(proof.thoughts.some(t=>t.includes('Ne kosa thotiltha.')&&t.includes('I wanted the Pale')));
      assert.ok(proof.played>=3&&proof.spoken.length>=3);
      assert.equal(proof.error,null);
      assert.equal(await page.isVisible('#lisunaReaction'),false);
      const decoded=await page.evaluate(async()=>{
        const v=__fix111.ev('HH.lisunaVoice');let count=0;
        for(const k of Object.keys(v.lines)){const b=await v.load(k);if(b&&b.duration>0)count++}
        return count;
      });
      assert.equal(decoded,30);
    }
    console.log('MATEO',JSON.stringify(await ev('({err:MATEO16.err,draws:MATEO16.draws,far:MATEO16.far,old:MATEO16.oldDraws,last:MATEO16.last,hair:MATEO16.hair,state:MATEO16.entry&&MATEO16.entry.state})')));assert.deepEqual(errors,[]);
    console.log(whistle?'PASS whistle in the approach, no page errors':strike?'PASS armed fight and return to Lisuna':pin?'PASS ravine ground combat':'PASS ambush through refuge, founder restored');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
