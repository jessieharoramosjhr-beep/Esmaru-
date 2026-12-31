// Browser fixture. Use real Story, controller and renderer on seed 905357006.
// Stage the free afternoon as in lisuna-cinema-play. Only skip travel to the
// test marks, accelerate dialogue waits and sample expensive WebGL paints.
// DEVICE=iphone takes the other fold branch with reduced motion and no grab.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),freed=process.env.SISTERS!=='held',OUT=freed?'qa/sisters-free':'qa/sisters-wood';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
// Landscape iPhone 13 and 14 share the same CSS size. Chromium emulation
// exercises responsive layout and budgets, not GPU throughput on the devices.
const DEVICE=process.env.DEVICE,ios=DEVICE==='iphone',cr=DEVICE==='chromebook';
const profile=ios?{viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'}
  :cr?{viewport:{width:1366,height:768},deviceScaleFactor:1,
    userAgent:'Mozilla/5.0 (X11; CrOS x86_64 15917.71.0) AppleWebKit/537.36 Chrome/129.0.0.0 Safari/537.36'}
    :{viewport:{width:1040,height:620}};
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},1500000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
    if(cr)await ctx.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{get:()=>4}));
    if(ios)await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:false,music:true,captions:true}));
      // Failure cinematics advance inside the stage pass. Keep them alive
      // when the fixture skips a GPU paint or the retry card cannot appear.
      const id=setInterval(()=>{if(window.__fix111){
        clearInterval(id);
        __fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}else if(MOMENT16.live){c117Begin();c117End()}}');
      }},10);
      const hook=setInterval(()=>{
        if(!window.__fix111)return;
        clearInterval(hook);
        __fix111.ev(`(()=>{
      const start=HH.sistersWood.start;
      HH.sistersWood.start=function(...args){
        const result=start(...args);if(!result)return result;
        const tick=result.tick;
        result.tick=(dt,...rest)=>tick(window.__hold?0:dt*(window.__rate||1),...rest);
        return result;
      };
        })()`);
      },10);
      // A pad that can rumble, so the rope's rumble is measured where the game sends it.
      const id2=setInterval(()=>{if(window.__pad){clearInterval(id2);window.__rumbles=[];window.__pad.vibrationActuator={playEffect:(t,o)=>{window.__rumbles.push(o);return Promise.resolve()}}}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      if(process.env.SHOTS&&!process.env.SHOTS.split(',').includes(name))return;
      await page.evaluate(()=>window.__hold=true);
      // Observe the real draw calls. Loading a mesh does not prove it reached the scene.
      if(name==='paper'||name==='S06'||name==='S04-tavi')await ev(`(()=>{
        window.__castDraw={body:[],hair:[],dress:[]};
        if(window.__castHook)return;
        window.__castHook=true;
        for(const [api,k] of [[PEOPLE16,'body'],[PEOPLEHAIR16,'hair']]){
          let last=api.last;
          Object.defineProperty(api,'last',{get(){return last},set(n){last=n;__castDraw[k].push(n)}});
        }
        const draw=WEAR16.draw;
        WEAR16.draw=function(e,...a){const shown=draw.call(this,e,...a);if(shown)__castDraw.dress.push(e.key);return shown};
      })()`);
      // The first paint also primes the island behind the loading cover.
      for(let pass=0;pass<(name==='S01'?2:1);pass++){
        await page.evaluate(()=>window.__paint=true);
        await page.waitForFunction(()=>!window.__paint,null,{timeout:150000});
      }
      fs.mkdirSync(OUT,{recursive:true});
      await page.screenshot({path:path.join(OUT,(DEVICE?DEVICE+'-':'')+name+'.png'),timeout:120000});
      if(name==='paper'||name==='S06'||name==='S04-tavi'){
        const drawn=await J('window.__castDraw');
        console.log('cast on camera',name,drawn);
        const who=name==='S04-tavi'?'tavi':'hesa';
        assert.ok(drawn.body.includes(who)&&drawn.hair.includes(who)&&drawn.dress.includes(who+'-day@'+who),who+' wears her own model on camera');
      }
      console.log('shot',name,await J('[HH.sistersWood.trace(), S.reduce,CB.crouch,P.y,C117.cast.map(a=>[a.who,a.eyes16])]'));await page.evaluate(()=>window.__hold=false);
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    if(ios){
      await page.waitForFunction(()=>!document.querySelector('#boot110')||document.querySelector('#boot110.tap16'),null,{timeout:120000});
      if(await page.locator('#boot110.tap16').count())await page.tap('#boot110');
    }
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.match(await page.locator('#newCampaign70').innerText(),/1495/);
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock',{timeout:150000});
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const base={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true};
    const kept={...base,foldKnock:true,fold:'kept'},told={...base,foldKnock:false,fold:'told',account:'seen'};
    const leg=ios?'dusk':'spring',story=ios?told:kept;
    story.prep16={leg,tod:.46};
    await ev(`(()=>{
      HH.firstNight.stage(${JSON.stringify({pending:true,leg,story})});
    })()`);
    assert.ok(await pad.choose(page,freed?'^No':'^Yes','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev('!!HH.sistersWood.trace()'),null,{timeout:150000});
    console.log('playing',await ev('HH.sistersWood.trace().version'));
    const wood='HH.lisunaDays.live().story.wood';
    const state=()=>J('HH.sistersWood.trace()||null');
    const wait=async(test,rate=6)=>{
      await page.evaluate(n=>window.__rate=n,rate);
      await page.waitForFunction(test=>__fix111.ev('(()=>{const s=HH.sistersWood.trace();return s&&('+test+')})()'),test,{timeout:35000})
        .catch(async e=>{console.log('stalled',test,await state(),await J('[P.x,P.y,P.z,P.yaw,document.querySelector("#wood16")?.innerText,document.querySelector("#lisunaNight")?.innerText]'));throw e});
      await page.evaluate(()=>window.__rate=1);
    };
    await ev('S.reduce='+!!ios);
    const mark=async(dx,dz)=>ev(`(()=>{
      const a=${wood}.site.hand,x=a.x+${dx},z=a.z+${dz};
      Object.assign(P,{x,z,y:groundY(x|0,z|0)+1.02,vx:0,vy:0,vz:0,pitch:-.18,yaw:c117Yaw(a.x-x,a.z-z)});
    })()`);
    console.log('site',await J(wood+'.site'));
    assert.equal((await state()).version,freed?'freed':'held');
    await mark(-3,0);
    await wait('s.line===0',1);
    if(freed)await wait('s.line===0&&s.voice>0',1);
    else assert.equal((await state()).voice,undefined);
    await shot('S01');
    await wait('s.phase==="AMBIENT"&&s.line===-1');
    await mark(-1,0);
    await page.waitForTimeout(350);
    console.log('speak',await page.locator('#wood16').innerText());
    await press(pad.Y);
    await wait('s.line===6&&s.elapsed>.65',1);await shot('S03');
    await wait('s.line===7&&s.elapsed>.57');await shot('S04-hesa');
    await wait('s.line===12&&s.elapsed>1.1');await shot('S04-tree');
    await wait('s.line===17&&s.elapsed>.68');await shot('S04-tavi');
    if(freed){
      await wait('s.line===18&&s.elapsed>.65');await shot('paper');
      await wait('s.line===21&&s.elapsed>1');await shot('home');
    }
    await wait('s.phase==="WARNING"');
    if(!ios){
      await press(pad.Y);
      await wait('s.grab&&s.age>1.26',1);await shot('S06');
      await press(pad.Y);
    }
    await wait(freed?'s.line===29':'s.line===26');
    assert.equal(!!await ev(wood+(freed?'.handTaken':'.grabAttempted')),!ios);
    if(!ios)assert.equal(!!await ev(wood+'.struck'),!freed);
    await mark(-6,0);await press(pad.B);
    await wait('s.phase==="ARRIVAL"');
    await shot('S07');
    await wait('s.phase==="ESCORT"',freed?8:2);
    // Follow the departing line on the open side of the tree. Walking
    // directly into the trunk rightly breaks sight and loses this trail.
    await press(pad.B);
    await mark(-5,1.65);
    await ev('P.yaw=-Math.PI/2');
    await pad.axis(page,1,-.66);
    await wait('s.phase==="FOLLOWING"||s.phase==="SPOTTED"',1);
    await pad.axis(page,1,0);
    await shot('S10');
    await ev(`(()=>{const [x,y,z]=HH.sistersWood.trace().guard;
      for(let k=0;k<24;k++){
        const a=k*Math.PI/12,u=x+Math.sin(a)*2.8,v=z+Math.cos(a)*2.8,h=groundY(u|0,v|0)+1;
        if(Math.abs(h-y)>1.1||coll(u,h+.05,v,P.hw,P.h)||lisunaTrunkBetween(u,v,x,z)
            ||!lawLOS(u,h+1.32,v,x,y+1.2,z)||lisunaLensRoom(u,h+1.3,v)<0)continue;
        Object.assign(P,{x:u,y:h+.02,z:v,yaw:c117Yaw(x-u,z-v),pitch:-.1,vx:0,vy:0,vz:0});
        return;
      }
      throw Error('No challenge mark in sight of the guard');
    })()`);
    console.log('challenge',await state(),await page.locator('#wood16').innerText());
    await page.evaluate(()=>__padDown(7,true));
    await wait('s.phase==="CONFRONT"',1);await page.evaluate(()=>__padDown(7,false));
    await wait(freed?'s.line===61&&s.elapsed>.82':'s.line===40&&s.elapsed>.82',1);await shot('S12');
    if(!ios)await press(7);
    await page.evaluate(()=>window.__rate=5);
    await page.waitForSelector('#lisunaNight:not([hidden])',{timeout:24000});
    assert.equal(await ev(wood+'.defeat'),ios?'capture':'death');
    await page.waitForSelector('#lisunaNight nav:not([hidden]) button[aria-current=true]');
    await page.evaluate(()=>window.__rate=1);
    await page.waitForFunction(()=>__fix111.ev('!!MOMENT16.live?.card'));
    await page.waitForTimeout(650);
    await press(pad.A);
    await wait('s.phase==="NAMES"',1);
    assert.equal(await ev(wood+'.failures'),1);
    assert.equal((await state()).hesa[0],await ev(wood+'.site.hand.x'));
    assert.equal(await page.locator('#wood16').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS',leg,ios?'no contact + capture':'contact + death','retry',await state());
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{clearTimeout(kill);server.close()});
