process.env.CHROME||='/usr/bin/chromium';process.env.ISLAND_SEED||='905357006';process.env.SHOTS??='1';
// Launch the real pending chapter at the ravine checkpoint on a generated island.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'), pad=require('./xbox-pad.cjs');
const lost=process.env.LOST==='1',secret=lost||process.env.SECRET==='1';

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
    const ctx=await browser.newContext({viewport:{width:768,height:448},serviceWorkers:'block'});
    await pad.install(ctx);
    const seed=Number(process.env.ISLAND_SEED);
    if(process.env.ISLAND_SEED){
      assert.ok(Number.isInteger(seed)&&seed>0&&seed<=2147483647,'ISLAND_SEED must be a positive 32-bit seed');
      await ctx.addInitScript(value=>{window.__seed=value},seed);
    }
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:true}));
      // Avoid rendering the unrelated title background in software. Keep portrait rendering on.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      if(process.env.SHOTS==='0')return;
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:180000});
      fs.mkdirSync('qa/lisuna',{recursive:true});
      await page.screenshot({path:'qa/lisuna/'+name+'.png',timeout:120000});
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const story=secret?{...(lost?{lost:true}:{}),told:false,bread:false,knocked:false,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard'}
        :{told:true,bread:true,offered:true,knocked:true,noise:0,warning:'boat',lamp:'shielded',trust:true,cord:'home',post:'alone'};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'ambush',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:240000});
    await page.waitForTimeout(1600);
    const generated=await ev('SEED');
    console.log('Island seed',generated);
    if(process.env.ISLAND_SEED)assert.equal(generated,seed);
    const trace=()=>ev('HH.firstEncounter.trace()');
    const phase=async id=>{for(let i=0;i<100;i++){
      if((await trace())?.phase===id)return;await page.waitForTimeout(110)
    }throw Error('Expected '+id+' '+JSON.stringify(await trace()))};
    const forward=v=>pad.axis(page,1,-v);
    console.log('start',await trace(),await ev('[P.x,P.y,P.z,playerDNA().castId]'));
    await phase('ambush');
    await press(pad.B);await forward(.6);
    for(let i=0;i<130;i++){if((await trace()).armed)break;await page.waitForTimeout(100)}
    await forward(0);
    console.log('approach',await trace(),await ev('[P.x,P.y,P.z,CB.crouch,HH.islandNight.trace()]'));
    assert.ok((await trace()).armed);
    await shot('encounter-approach');
    await page.evaluate(()=>{__padDown(0,true);__padDown(7,true)});
    await phase('grapple');await page.evaluate(()=>{__padDown(0,false);__padDown(7,false)});
    await page.waitForTimeout(520);await press(pad.Y);await phase('confrontation');
    await shot('encounter-grip');
    const advance=async id=>{
      const seen=new Set();
      for(let i=0;i<300;i++){const s=await trace();if(!s||s.phase!==id)return;
        if(!seen.has(s.index)){
          seen.add(s.index);
          if(s.index==='still')await shot('encounter-ralena');
          if(s.index===19)await shot('encounter-night');
          if(s.index===70)await shot('encounter-refuge');
        }
        if(s.elapsed>.46&&typeof s.index==='number')await press(pad.A);else await page.waitForTimeout(180)}
      throw Error('Stuck at '+id)
    };
    await advance('confrontation');await phase('paleFight');
    console.log('fight',await trace(),await ev('playerDNA().castId'));
    assert.equal(await ev('playerDNA().castId'),'pc.founder');
    await press(pad.Y);assert.equal((await trace()).state.bone,'Mateo');
    await shot('encounter-fight');
    for(let i=0;i<24&&(await trace()).phase==='paleFight';i++)await pad.press(page,7,410);
    console.log('after fight',await trace());
    await phase('flight');assert.equal(await ev('playerDNA().castId'),'orig.lisuna');
    const walk=async(id,goal)=>{
      await phase(id);
      if(id==='escape')await press(pad.B);
      await forward(id==='escape'?.68:1);
      for(let i=0;i<290;i++){
        const t=await trace();if(t.phase!==id)break;
        if(i%30===0)console.log(id,i,await ev('[P.x,P.y,P.z,HH.islandNight.trace().progress,HH.islandNight.trace().stuck]'));
        if(await ev('HH.islandNight.trace().stuck>2.6'))await press(pad.Y);
        await page.waitForTimeout(310);
      }
      await forward(0);await phase(goal);
    };
    assert.equal((await trace()).state.chosePush,true);
    await walk('flight','alone');await advance('alone');
    await walk('homeward','home');await advance('home');
    assert.ok((await trace()).state.treated);
    await walk('escape','refuge');await advance('refuge');
    assert.equal(await trace(),undefined);
    assert.equal(await ev('playerDNA().castId'),'pc.founder');
    assert.deepEqual(errors,[]);
    console.log('PASS ambush through refuge, founder restored');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
