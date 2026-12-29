// Lisuna is heard when a plant, a rock or a drop hurts her (055zzzzz6, HH.hurt16), played on the virtual Xbox pad on her
// second day. The pad walks her into a cardon, through rushes and into a young palm; then she drops from a height.
// Checks: the right recording really plays, no two cries closer than the module allows, the milk goes on burning, she is
// slowed, her health falls but never far enough to end the chapter, the founder's own marks stay as they were, she makes no
// sound in the crawl from the landing, and Mother and Ivo speak of it once. Shots in qa/lisuna-hurt: look at them.
// Run from the repository root: ISLAND_SEED=905357006 node tests/lisuna-hurt.cjs   (PART=cardon|rush|palm|fall|home for one)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/lisuna-hurt',PART=process.env.PART||'all',on=p=>PART==='all'||PART===p;
fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},900000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      // A locked pointer floods this test browser with made-up mouse moves. The pad plays, so nothing here needs the lock.
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,volume:1}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
      const id2=setInterval(()=>{if(window.__pad){clearInterval(id2);window.__rumbles=[];window.__pad.vibrationActuator={playEffect:(t,o)=>{window.__rumbles.push(o);return Promise.resolve()}}}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      await page.screenshot({path:path.join(OUT,name+'.png'),timeout:120000});console.log('shot',name);
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'&&HH.hurt16.state.on`),null,{timeout:200000});
    const T=()=>J('HH.hurt16.trace()'),prep='HH.lisunaDays.live().story.prep16';
    const founder0=await J('window.__coast113.state()');
    console.log('ready',await ev('SEED'),JSON.stringify(await T()));

    // Stand her a few steps from a plant, on ground she can walk, facing it. From there the pad does the walking.
    const stand=(test,from,lane)=>J(`(()=>{
      const list=[...(F119.plan||[]),...(PL.rec||[])].filter(f=>{const k=f.kind||f.k;return ${test}});
      for(const f of list)for(let i=0;i<24;i++){
        const a=i*Math.PI/12,sx=f.x+Math.sin(a)*${from},sz=f.z+Math.cos(a)*${from};let ok=true,last=null;
        for(let d=0;d<=${from}+${lane||0};d+=.4){const x=sx-Math.sin(a)*d,z=sz-Math.cos(a)*d,y=c117Gy(x,z);
          if(!(y>SEA+.5)||last!==null&&Math.abs(y-last)>.55||waterAt(x,y+.1,z)||(Math.hypot(x-f.x,z-f.z)>.9&&coll(x,y+.05,z,P.hw,P.h))){ok=false;break}last=y}
        if(!ok)continue;
        P.x=sx;P.z=sz;P.y=c117Gy(sx,sz)+.05;P.vx=P.vy=P.vz=0;P.yaw=a;P.pitch=-.22;P.hp=100;
        return {kind:f.kind||f.k,s:f.s,x:+f.x.toFixed(1),z:+f.z.toFixed(1)};
      }
      return null})()`);
    const until=async(test,ms,what)=>{try{await page.waitForFunction(s=>__fix111.ev(s),test,{timeout:ms})}catch(_){throw Error('waited '+ms/1000+' s for: '+what+' · '+JSON.stringify(await T()))}};
    // Every clip that sounds, with the time in play it was asked for.
    await ev(`(()=>{window.__cries=[];const v=HH.lisunaVoice,c=v.cue;v.cue=function(k,u){const r=c.apply(this,arguments);if(r)__cries.push([k,+HH.hurt16.state.t.toFixed(2)]);return r};return 1})()`);
    const cries=()=>page.evaluate(()=>window.__cries.slice()),clear=()=>page.evaluate(()=>{window.__cries.length=0;window.__rumbles.length=0});

    if(on('cardon')){
      const f=await stand("k==='cardon'",3.4);assert.ok(f,'a cardon she can walk up to');console.log('cardon',JSON.stringify(f));
      await page.waitForTimeout(1500);const played0=await ev('HH.lisunaVoice.played');await clear();
      await pad.axis(page,1,-.6);await until(`HH.hurt16.trace().log.includes('cardon')`,60000,'the spines');
      await shot('cardon-flinch');await pad.axis(page,1,0);
      const hint=await ev('document.querySelector("#obj837 p")?.textContent||""');console.log('hint',hint);
      let t=await T();console.log('after the bump',JSON.stringify(t));
      assert.ok(t.burn>10,'the milk is burning');assert.ok(await ev('P.hp')<100,'it cost a little health');
      assert.ok((await page.evaluate(()=>window.__rumbles.length))>0,'the pad gives a pulse');
      assert.equal((await cries())[0]?.[0],'hurt_stab','she cries out at the spines');
      // Step back out and let it burn.
      await pad.axis(page,1,.6);await page.waitForTimeout(900);await pad.axis(page,1,0);
      await until(`__cries.some(c=>c[0]==='pain_persistent')`,90000,'the milk going on burning');
      const heard=await cries();console.log('cries',JSON.stringify(heard));
      assert.deepEqual(heard.slice(0,3).map(c=>c[0]),['hurt_stab','hurt_plant','pain_persistent'],'a cry, then "bad" as it starts to burn, then breathing through it');
      assert.ok(await ev('HH.lisunaVoice.played')-played0>=3,'the recordings really played');
      assert.equal(await ev('HH.lisunaVoice.error'),null);
      assert.match(await ev(prep+'.hurt16.told.cardon?"told":""'),/told/);
    }
    if(on('rush')){
      const f=await stand("k==='rush'||k==='rushb'",3,3);assert.ok(f,'rushes she can walk through');console.log('rush',JSON.stringify(f));
      await ev('(HH.hurt16.state.said=HH.hurt16.state.plant=HH.hurt16.state.groan=-99,1)');await page.waitForTimeout(1200);await clear();
      const before=await T();await pad.axis(page,1,-.55);
      await until(`HH.hurt16.trace().log.slice(${before.log.length}).includes('rush')||HH.hurt16.trace().prick>0`,60000,'the rush spines');
      const t=await T(),mul=await ev('CoastHazards.moveMul(HH.hurt16.state.her)');console.log('in the rushes',JSON.stringify(t),mul);
      assert.ok(mul<1,'they slow her');await shot('rush');
      await until(`__cries.length>0`,20000,'a wince in the rushes');
      assert.equal((await cries())[0][0],'hurt_plant','she winces');
      // Turn round and round inside the same clump: she loses patience with it.
      const c=await J(`(()=>{const f=F119.plan.filter(f=>f.kind==='rush').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];return {x:f.x,z:f.z}})()`);
      const t0=Date.now();while(Date.now()-t0<150000&&!(await cries()).some(q=>q[0]==='hurt_repeated')){
        await ev(`(P.yaw=c117Yaw(${c.x}-P.x,${c.z}-P.z)+.5,1)`);await pad.axis(page,1,-.45);await page.waitForTimeout(160);
      }
      await pad.axis(page,1,0);const heard=await cries();console.log('cries',JSON.stringify(heard));
      assert.ok(heard.some(q=>q[0]==='hurt_repeated'),'she groans when she keeps wading through them');
      for(let i=1;i<heard.length;i++)assert.ok(heard[i][1]-heard[i-1][1]>=4.4,'not one cry on top of the next: '+JSON.stringify(heard));
      for(let i=1;i<heard.length;i++)assert.notEqual(heard[i][0],heard[i-1][0],'never the same clip twice running');
    }
    if(on('palm')){
      const wild="(k==='palm'||f.sp==='palm119')&&CoastHazards.youngPalm(f)";let f=await stand(wild,3.2);
      // Not every island has a young palm she can walk up to today: then one is planted for her, where a cardon can be reached.
      if(!f){
        const c=await stand("k==='cardon'",9);assert.ok(c,'open ground for a palm');
        await ev(`(()=>{const x=P.x,z=P.z;F119.plan.push({id:'test:palm',kind:'palm',x,z,y:c117Gy(x,z),s:.45,v:0,rot:.4});return 1})()`);
        f=await stand("f.id==='test:palm'",3.2);console.log('planted a young palm');
      }
      assert.ok(f,'a young palm she can walk up to');
      {
        console.log('young palm',JSON.stringify(f));await ev('(HH.hurt16.state.said=HH.hurt16.state.plant=-99,1)');await page.waitForTimeout(1200);await clear();
        await pad.axis(page,1,-.55);await until(`HH.hurt16.trace().log.includes('palm')`,60000,'the palm spines');await pad.axis(page,1,0);
        await until(`__cries.length>0`,20000,'a wince at the palm');assert.equal((await cries())[0][0],'hurt_plant');await shot('young-palm');
      }
    }
    if(on('fall')){
      await stand("k==='cardon'",8);await page.waitForTimeout(800);
      for(const [up,key] of [[6.5,/hurt_minor|hurt_stab/],[10,/hurt_stab|hurt_severe/]]){
        await ev('(HH.hurt16.state.said=-99,P.hp=100,P.hurtT=0,1)');await clear();const n=(await T()).log.length;
        await ev(`(P.y+=${up},P.vy=0,P.onGround=false,1)`);
        await until(`__cries.length>0`,60000,'a cry after dropping '+up);
        const heard=await cries(),t=await T(),hp=await ev('P.hp');console.log('dropped',up,JSON.stringify(heard),hp,t.log.slice(n).join(' '),'limp',t.limp);
        assert.match(heard[0][0],key);assert.ok(hp>=6&&hp<100,'hurt, and still on her feet: '+hp);if(up>9)assert.ok(hp<60,'a long drop takes much of it: '+hp);
        assert.ok(await ev('HH.islandNight.active&&!P.dead'),'her chapter goes on');
        if(up>9){assert.ok(t.limp>5,'she limps');await shot('after-the-drop')}
        await page.waitForTimeout(900);
      }
      // From higher still she does not get up (055zzzzzzzk, Jessie, 28 Dec: "super bad falls can kill you"). One press takes her back.
      await ev('(HH.hurt16.state.said=-99,P.hp=100,P.hurtT=0,P.y+=40,P.vy=0,P.onGround=false,1)');
      await until('HH.footing16.dead',60000,'the drop that ends her');await until(`(()=>{const q=document.querySelector('#catch16');return !!q&&q.checkVisibility({visibilityProperty:true})&&!!q.closest('dialog[open]')&&/Mission failed/.test(q.textContent)})()`,60000,'the words');await page.waitForTimeout(600);await shot('the-last-drop');
      const eye=await ev('HH.footing16.eye');console.log('her eyes over the ground',eye);assert.ok(eye>.15&&eye<.9,'her eyes lie over the ground, not in it: '+eye);
      assert.ok(await ev('HH.islandNight.active&&!P.dead'),'her chapter is still there');
      for(let i=0;i<6&&await ev('HH.footing16.dead');i++){await pad.press(page,0,120);await page.waitForTimeout(1200)}
      assert.equal(await ev('HH.footing16.dead'),false,'one press takes her back');const back=await ev('P.hp');console.log('back with',back);assert.ok(back>=45,'and she can go on: '+back);
    }
    if(on('home')){
      // In the crawl from the landing the same spines get no sound out of her.
      const q0=await T();await ev(`(()=>{const s=HH.landingCrawl16.state,was=s.phase;s.phase='crawl';HH.hurt16.state.said=-99;HH.hurt16.touch.cardon.at=-99;window.__was=was;return 1})()`);await clear();
      const f=await stand("k==='cardon'",3.2);assert.ok(f);await pad.axis(page,1,-.6);
      await until(`HH.hurt16.state.hits>${q0.hits}`,60000,'the spines again');await pad.axis(page,1,0);await page.waitForTimeout(600);
      assert.deepEqual(await cries(),[],'no sound in the crawl');await ev('(HH.landingCrawl16.state.phase=__was,1)');
      await ev(`(()=>{const p=${prep};p.hurt16??={spines:2,skin:0,told:{}};p.hurt16.spines=Math.max(1,p.hurt16.spines);return 1})()`);
      const mother=await ev(`HH.openBody16.offer('ralena',${prep})`),again=await ev(`HH.openBody16.offer('ralena',${prep})`),ivo=await ev(`HH.openBody16.offer('ivo',${prep})`);
      console.log('Mother:',mother.replace(/\n/g,' / '));console.log('Ivo:',ivo.trim().replace(/\n/g,' / '));
      assert.match(mother,/Vosa si kehelsa/);assert.doesNotMatch(again,/Vosa si kehelsa/);assert.match(ivo,/Kesumi/);
    }
    assert.deepEqual(await J('window.__coast113.state()'),founder0,'the founder’s own marks are untouched');
    assert.equal((await T()).err,null);assert.equal(await ev('gl.getError()'),0);assert.deepEqual(errors,[]);
    console.log('PASS Lisuna is heard when she is hurt',PART);
  }catch(e){failed=true;console.error(e)}
  finally{clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0)}
})();
