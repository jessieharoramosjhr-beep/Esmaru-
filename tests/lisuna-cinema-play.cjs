// The cinema layer of Lisuna's act (055zzzf, HH.lisunaCinema), played on the virtual Xbox pad. PART picks the beat:
//   PART=bite (default): run to the fold, Oswin is on Asha. The decision scene pushes in. A tap of A on "Put your arm
//     between them" does nothing; holding A commits, and the bite drops the island's sound to a ring, a heartbeat and
//     breath.
//   PART=strand: the free afternoon. Go to the first strand: the knock learned on the first night is offered, and
//     nothing answers it.
//   PART=birthday plays 240 seconds at supper plus the memory. PART=memory captures eight shots.
//   Add TABLE_ONLY=1 to PART=birthday for the seated controller interactions alone.
//   PART=wave advances only the dinner clock and plays the memory, choices and greeting at normal speed.
//   PART=village: first-person Cliff Watch, door and ground support, controller walk to Asha.
//   PART=afternoon: the free afternoon wakes up (055zzzzp): the village moves around her on the pad; Mother at the quern,
//     Oren at the fold wall, Dara at her door with the knot on her post, Asha grinding at her door, the spring heard.
//   PART=heard: whistles heard everywhere (055zzzzs): the village looks up; the ship watch hears her on the cliff.
//   PART=drink: water and wild food (055zzzzu): parched, she takes the sailors' biscuit, drinks at the spring, digs fern
//     root and picks dates (in season); the supper on the third morning has what she brought.
//   PART=bitenight: the second night after the bite (055zzzzv): asleep at home, the bite comes back in pieces (her eyes,
//     over her shoulder for the worst second); she wakes to Ralena humming at the hearth. Then asleep away from home:
//     no hum, a bigger cost. Then at home at 07:30: no second dream, the morning step.
//   PART=sway: her body in first person (055zzzzr): weak, the head rush on setting off and up from a crouch, breath and
//     sway while she gets her breath back after a run; still when rested; no rush when fed.
//   PART=hold: Dara's door. Say "He asked for you" and the camera cuts to Dara and holds on her (a reaction hold).
//   PART=name: lead Oswin to the trees on the rope. Hurrying rumbles the pad. At the trees the true name is unheard: the
//     island falls silent while Dara speaks.
// Screenshots go in qa/lisuna-cinema/.
// Run from the repository root: ISLAND_SEED=905357006 FULL=0 PART=bite node tests/lisuna-cinema-play.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/lisuna-cinema',PART=process.env.PART||'bite';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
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
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      /* the clock can be held: the first pictures build their shaders, which takes a software renderer 12 s, and the supper would run on meanwhile */{const P=performance,real=P.now.bind(P);let off=0,held=null;P.now=()=>held??real()-off;window.__hold=on=>{if(on)held??=real()-off;else if(held!==null){off=real()-held;held=null}}}
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;window.__origRender=()=>originalRender();render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
      // A pad that can rumble, so the rope's rumble is measured where the game sends it.
      const id2=setInterval(()=>{if(window.__pad){clearInterval(id2);window.__rumbles=[];window.__pad.vibrationActuator={playEffect:(t,o)=>{window.__rumbles.push(o);return Promise.resolve()}}}},10);
    });
    // Only the shot checklist freezes a cue for software screenshots. An
    // interrupted audio device by itself must let the live scene continue.
    if(PART==='memory')await ctx.addInitScript(()=>{
      const id=setInterval(()=>{
        if(!window.__fix111)return;
        clearInterval(id);
        __fix111.ev(`const startMeal=HH.birthday16.start;
          HH.birthday16.start=function(...args){
            const meal=startMeal(...args),step=meal.step;
            meal.step=(...a)=>{if(!window.__holdTable)step(...a)};
            return meal;
          };
          const originalMemory=HH.ralenaMemory.create;
          HH.ralenaMemory.create=function(island){
            const memory=originalMemory(island),step=memory.step;
            memory.step=(...a)=>{if(!window.__holdShot)step(...a)};
            return memory;
          }`);
      },10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const press=b=>pad.press(page,b,95);
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      fs.mkdirSync(OUT,{recursive:true});
      await page.screenshot({path:path.join(OUT,(DEVICE?DEVICE+'-':'')+name+'.png'),timeout:120000});
      console.log('shot',name);
    };
    const cine=()=>J('HH.lisunaCinema.debug()');
    const paint=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})};
    const title=()=>ev('[document.querySelector("#lisunaNight h2")?.textContent,document.querySelector("#lisunaNight small")?.textContent].join(" / ")');
    // Walk the leg on the stick until a scene opens. o.stick sets the pace; o.each runs every pass.
    const travel=async(o={})=>{
      const t=Date.now();let n=0;
      while(Date.now()-t<(o.ms||420000)){
        if(await page.isVisible('#lisunaNight'))break;
        await pad.trail(page,typeof o.stick==='function'?await o.stick():(o.stick??-1));
        if(o.each)await o.each();
        if(++n%20===0)console.log('  travel',JSON.stringify(await ev('[+P.x.toFixed(1),+P.z.toFixed(1),document.querySelector("#obj837 p")?.textContent,HH.lisunaDays.live()?.tension?.toFixed?.(2)]')));
        await page.waitForTimeout(150);
      }
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
      assert.ok(await page.isVisible('#lisunaNight'),'the leg reached its scene');
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    if(ios){
      await page.waitForFunction(()=>!document.querySelector('#boot110')||document.querySelector('#boot110.tap16'),null,{timeout:120000});
      if(await page.locator('#boot110.tap16').count())await page.tap('#boot110');
    }
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.match(await page.locator('#newCampaign70').innerText(),/1495/);
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A);await page.waitForSelector('#screen [data-own16]');
    const base={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true};
    const kept={...base,foldKnock:true,fold:'kept'},told={...base,foldKnock:false,fold:'told',account:'seen'};
    if(PART==='family'||PART==='open'||PART==='watch')kept.prep16={leg:'spring',tod:.10};
    if(PART==='valley'){kept.asha='safe';kept.prep16={leg:'night16',tod:.68}}
    if(PART==='hunt'&&process.env.KIT)kept.prep16={leg:'hunt16',tod:.23,items:[process.env.KIT],intel:{words:['agua','cuerda','al alba'],mateoBerth:true}};
    if(PART==='pool')kept.prep16={leg:'spring',tod:.528};
    if(PART==='goats')kept.prep16={leg:'spring',tod:.30};
    if(PART==='stones')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='dream')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='afternoon')kept.prep16={leg:'spring',tod:+(process.env.TOD||.45),focus:100};
    if(PART==='eye')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='rot')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='unravel')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='perf')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='save')kept.prep16={leg:'spring',tod:.30,focus:100};
    if(PART==='body')kept.prep16={leg:'spring',tod:.12,body16:{fuel:-1200,ate:{},day:2,said:'',spent:0}};
    if(PART==='heard')kept.prep16={leg:'spring',tod:.3};
    if(PART==='bitenight'){kept.asha='lisuna';kept.prep16={leg:'night16',tod:.68,focus:100}}
    if(PART==='drink')kept.prep16={leg:'spring',tod:.12,water:{2:{age:24,failures:0}},body16:{fuel:300,water:1.3,ate:{},day:2,said:'',spent:0}};
    if(PART==='sway')kept.prep16={leg:'spring',tod:.3,body16:{fuel:-1300,ate:{},day:2,said:'',spent:0}};
    if(PART==='whistle')kept.prep16={leg:'spring',tod:.12,water:{2:{age:24,failures:0}}};
    if(PART==='water')kept.prep16={leg:'spring',tod:.12,water:{2:{age:24,failures:0}}};
    const leg={save:'spring',perf:'spring',unravel:'spring',rot:'spring',eye:'spring',stones:'spring',dream:'spring',afternoon:'spring',sway:'spring',heard:'spring',drink:'spring',bitenight:'night16',body:'spring',whistle:'spring',goats:'spring',pool:'spring',water:'spring',valley:'night16',family:'spring',open:'spring',watch:'spring',hunt:'hunt16',village:'weaver',bite:'rescue',strand:'spring',name:'treeline',hold:'dara',ash:'search',jar:'longway'}[PART],story=PART==='name'?told:PART==='hold'?{...base,foldKnock:false,fold:'told'}:PART==='jar'?{...kept,waterLeft:100}:PART==='ash'?{...base}:kept;
    if(!['birthday','wave','memory','skip','voices'].includes(PART))await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg,story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    if(!['birthday','wave','memory','skip','voices'].includes(PART)){
    await page.waitForFunction(l=>__fix111.ev(`HH.islandNight.trace()?.stop==='${l}'`),leg,{timeout:150000});
    console.log('staged',PART,leg,await ev('SEED'));

    }
    if(DEVICE){
      await page.waitForFunction(()=>__fix111.ev('HH.islandNight.active'));
      // Drive the governor with deterministic slow and fast samples while
      // the opening is live. No claim about measured hardware frame rates.
      const state=await J(`(()=>{
        const z=SMOOTH16.Z,old=z.s,max=SMOOTH16.state().max;
        SMOOTH16.setScale(max);
        for(let i=0;i<13;i++){z.ema=31;perfTick(.05)}
        const low=z.s;
        for(let i=0;i<54;i++){z.ema=15;perfTick(.05)}
        const high=z.s;SMOOTH16.setScale(old);
        return {...SMOOTH16.state(),low,high,width:innerWidth,height:innerHeight,post:postLvl(),poll:!!lisunaOpening.poll};
      })()`);
      console.log('budget',DEVICE,state);
      assert.ok(state.phone&&state.poll&&state.low<state.max&&state.high>state.low);
      assert.ok(state.post===0&&state.max<=1.5);
      assert.ok(state.width===profile.viewport.width);
    }
    if(PART==='memory'||PART==='wave'){
      await page.waitForSelector('#table16',{timeout:100000});
      const meal=()=>J('HH.birthday16.trace()');
      if(ios){
        await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().focus')===0);
        await page.locator('#table16 > button').tap();
        await page.waitForFunction(()=>document.querySelector('#table16 span')?.textContent.includes('edge'));
        const bounds=await page.locator('#table16 > button').boundingBox();
        assert.ok(bounds.y+bounds.height<=390&&bounds.x>=0);
        await paint();
        await shot('table');
        assert.ok(await ev('C117.cast.some(a=>a.who==="Mira Vale")'));
        assert.equal(await ev('gl.getError()'),0);
      }
      await ev('HH.birthday16.advanceTo(217)');
      assert.equal(await page.locator('#table16 span').textContent(),'What did my father look like, Mama?');
      assert.equal((await meal()).who,4);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().silent'));
      const pause=await meal();
      assert.equal(pause.inside,false);
      // Her recorded question can run a moment into the silence (055zzzy, voice takes): it has to end before the memory begins.
      await page.waitForFunction(()=>{const t=__fix111.ev('HH.birthday16.trace()');return t.who===-1||t.inside},null,{timeout:60000});
      assert.equal((await meal()).inside,false,'the table falls silent before the memory begins');
      assert.equal(await page.locator('#table16 output').textContent(),'');
      await press(pad.A);
      assert.equal((await meal()).inside,false);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().memory.ready')>=2,null,{timeout:20000});
      const glance=await meal();
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().inside'));
      assert.ok((await meal()).time-pause.time>4,'room to see Ralena think');
      console.log('PASS Lisuna asks, Ralena falls silent, then the flashback begins');
      console.log('memory',await meal());
      const cut=async(t,id)=>{
        await page.waitForFunction(k=>__fix111.ev('HH.birthday16.trace().memory.clock')>=k,t,{timeout:100000});
        // Slow software screenshots must not move later captions onto an earlier shot.
        await ev('window.__holdShot=true;AC.suspend()');
        await shot('memory-'+id.split(' ')[0]);
        assert.equal((await meal()).memory.shot,id);
        const cast=await J('C117.cast.map(p=>[p.who,originalWearPerson(p.dna),p.dna.wear120Nat,p.dna.hhOriginalMarried])');
        for(const [name,island,plate] of cast){
          if(name==='Raider')assert.equal(plate,'castilian');
          else assert.ok(island,name);
        }
        if(id==='struggle')assert.equal(cast.filter(c=>c[0].startsWith('Pale ')).length,5);
        // He walks off down the waterline into the fog; he no longer vanishes at 12.8 s.
        if(id==='fall'||id==='rush')assert.ok(cast.some(c=>c[0]==='Raider'),'the raider is still walking away');
        assert.equal(await ev('gl.getError()'),0);
        await ev('AC.resume().then(()=>window.__holdShot=false)');
        console.log(id,await meal(),await ev('C117.cast.map(a=>a.who)'),await ev('gl.getError()'));
      };
      // The broken memory (055zzzl, 22 Dec): the hotspot and the present cut in for half a second each.
      const flashShot=async(kind,name)=>{
        await page.waitForFunction(k=>__fix111.ev('HH.birthday16.trace().memory.flash')===k,kind,{timeout:100000,polling:'raf'});
        await ev('window.__holdShot=true;AC.suspend()');
        const m=(await meal()).memory;assert.equal(m.flash,kind);
        await shot('memory-'+name);
        const cast=await J('C117.cast.map(a=>[a.who,!!a.eyes16])');
        if(kind==='blade'){assert.ok(cast.some(c=>c[0]==='Raider'));assert.ok(!cast.some(c=>c[0].startsWith('Pale ')),'nobody else in the hotspot')}
        if(kind==='present'){assert.ok(cast.some(c=>c[0]==='Lisuna'&&!c[1]),'her face, seen from Ralena\'s seat');assert.ok(!cast.some(c=>c[0]==='Mira Vale'))}
        assert.equal(await ev('gl.getError()'),0);
        await ev('AC.resume().then(()=>window.__holdShot=false)');
        console.log('flash',kind,JSON.stringify({clock:m.clock,level:m.level,edge:m.edge,far:m.far,heard:m.heard}));
      };
      const body=await ev('[P.x,P.y,P.z,P.yaw]');
      await pad.axis(page,0,1);await pad.axis(page,1,-1);
      await pad.axis(page,2,.78);await pad.axis(page,3,-.75);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().gaze.pan')<-.24);
      for(let i=0;i<4;i++)await pad.axis(page,i,0);
      const view=(await meal()).gaze;
      assert.ok(view.pan<-.2&&view.pitch>.09&&view.lean===0);
      assert.deepEqual(await ev('[P.x,P.y,P.z,P.yaw]'),body);
      await pad.axis(page,2,-.78);await pad.axis(page,3,.75);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().gaze.pan')>-.015);
      await pad.axis(page,2,0);await pad.axis(page,3,0);
      console.log('PASS right stick look, locked translation',view);
      if(ios){
        const cdp=await ctx.newCDPSession(page);
        const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
        const start=(await meal()).gaze.pan;
        await touch('touchStart',[{x:482,y:163}]);
        await touch('touchMove',[{x:402,y:163}]);
        await page.waitForFunction(a=>__fix111.ev('HH.birthday16.trace().gaze.pan')>a+.14,start,{timeout:4000});
        await touch('touchEnd',[]);
        assert.deepEqual(await ev('[P.x,P.y,P.z,P.yaw]'),body);
        console.log('PASS touch drag during memory, no walking');
      }
      const resist=process.env.RESIST==='1';
      await pad.axis(page,1,-1);
      // The struggle on the controller: tap A from 25 s (two frames down, four up). On the yielding route, B once at
      // 30.2 s, after the choice opens at 29 s. A finger on the pad, frame by frame, so every tap reaches the game.
      await page.evaluate(resist=>{
        let n=0,bAt=0;
        const loop=()=>{
          const t=HH.birthday16.trace(),m=t.memory;
          if(t.finished||m.index>=7&&m.clock>70){__padDown(0,false);__padDown(1,false);return}
          const c=m.clock,fight=c>=25&&c<69&&m.released<0&&!window.__holdShot;
          if(fight)__padDown(0,++n%6<2);else if(n){__padDown(0,false)}
          if(!resist&&fight&&c>=30.2&&!bAt){__padDown(1,true);bAt=performance.now()}
          if(bAt&&performance.now()-bAt>160)__padDown(1,false);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      },resist);
      // The choice is plain: two buttons, Save him and Let him go.
      const choiceShot=async()=>{
        await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().memory.clock')>=29.4,null,{timeout:100000,polling:'raf'});
        await ev('window.__holdShot=true;AC.suspend()');
        assert.deepEqual(await page.locator('#choose16 button').allInnerTexts(),['Tap A · Save him','B · Let him go']);
        assert.equal(await page.locator('#table16 > button').isHidden(),true);
        assert.ok((await meal()).memory.taps>=8,'she has been fighting them with A');
        await shot('memory-choice');
        await ev('AC.resume().then(()=>window.__holdShot=false)');
        console.log('PASS the choice: Tap A · Save him, B · Let him go');
      };
      if(PART==='memory'&&!process.env.QUICK){
        await cut(0,'canoe');
        await cut(.3,'witness');
        await cut(2.1,'freeze');
        await cut(4.04,'blade');
        await cut(7.12,'shock');
        await cut(12.4,'fall');
        await cut(21.7,'rush');
        await cut(28.45,'oars');          // the man who killed him rows away (24 Dec)
        await choiceShot();
        await cut(29.5,'catch');
        if(!resist)await pad.axis(page,1,0);
        if(!resist)await flashShot('present','present');
        // Fighting to the end: the shots from Jessie's reference board (over her shoulder, the hold, the faces).
        if(resist)await cut(33.5,'reach');
        await flashShot('blade','blade-again');
        await cut(40.33,'struggle');
        if(resist){await cut(50,'pull');await cut(58.5,'hold')}
        if(resist)await flashShot('present','present');
        await cut(70,'last look');
        await cut(78.55,'return');
      }
      if(process.env.REVIEW){
        await cut(21.4,'rush');
        await cut(28.35,'catch');
      }
      if(PART!=='memory'||process.env.QUICK){
        await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().memory.clock')>27,null,{timeout:50000});
        await choiceShot();
        if(!resist)await pad.axis(page,1,0);
        if(!resist&&process.env.REVIEW)await cut(31.7,'safe');
        if(process.env.REVIEW){if(!resist)await flashShot('present','present');await flashShot('blade','blade-again')}
      }
      await page.waitForFunction(()=>!__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:125000});
      await pad.axis(page,1,0);
      const back=await meal();
      console.log('memory ends',back);
      assert.equal(back.memory.index,7);
      assert.equal(back.memory.ready,7);assert.ok(back.memory.peak<=2);
      assert.equal(back.memory.spoken,127);
      assert.equal(back.memory.error,'');
      assert.equal(back.memory.heard&239,239,'steps, blade, fire, heart, his steps in the wash, her blows and the hide in their grip all sounded');
      assert.equal(back.memory.edge,-1,'the edge overlay left with the memory');
      assert.equal(await page.locator('#choose16').isHidden(),true,'the choice leaves with the memory');
      assert.ok(resist?back.memory.taps>60:back.memory.released>=30.2&&back.memory.released<31.5,'taps '+back.memory.taps+' released '+back.memory.released);
      assert.ok(back.memory.dolly>.3,'the strand stretched as she ran');
      assert.equal(back.pan,glance.pan);assert.equal(back.pitch,glance.pitch);
      assert.ok(back.time>=223.8&&back.time<226);
      await page.waitForFunction(()=>document.querySelector('#table16 span')?.textContent.startsWith('Enough, Lisuna.'));
      assert.equal((await meal()).who,0);
      console.log('PASS Ralena cuts her off back at the table');
      await page.waitForFunction(()=>document.querySelector('#table16 span')?.textContent.includes('He left us.'));
      if(PART==='memory'&&!process.env.QUICK){
        await page.evaluate(()=>window.__holdTable=true);
        await shot('birthday-ralena');
        await page.evaluate(()=>window.__holdTable=false);
      }
      console.log('PASS seven voices, held supper and He left us');
      assert.equal(back.ralena,resist?'fought':'yielded');
      assert.ok(back.memory.stride>15&&back.memory.runDist>8&&back.memory.beats>12&&back.memory.efforts>=1,'run '+back.memory.runDist+' stride '+back.memory.stride);
      // As she whispers, her hand goes to her stomach; watching her is kept for Lisuna's thought the next afternoon.
      await page.waitForFunction(()=>{const t=__fix111.ev('HH.birthday16.trace()');return t.whisperAt>=0&&(t.belly||t.time-t.whisperAt>1.6)},null,{timeout:30000,polling:'raf'});
      // Not before she has watched her for .8 s: the supper runs on the clock, and the picture below takes seconds of it on a slow machine. Taken at 1.1 s it cost her the rest of the whisper (28 Dec).
      await page.evaluate(()=>window.__holdTable=true);
      await paint();   // this harness renders only on request: draw the held moment before reading the cast
      const belly=await J('({t:HH.birthday16.trace().time,w:HH.birthday16.trace().whisperAt,cast:C117.cast.filter(a=>a.who==="Mira Vale").map(a=>[a.pose,a.k])})');
      console.log('belly',JSON.stringify(belly));
      assert.ok(belly.cast.some(c=>c[0]==='supperBelly16'&&c[1]>.5),'her hand at her stomach');
      if(PART==='memory'&&!process.env.QUICK)await shot('birthday-belly');
      await page.evaluate(()=>window.__holdTable=false);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().answering'));
      assert.equal((await meal()).belly,true,'she watched her mother say it');
      const m=(await meal()).memory;
      assert.equal(m.whisper,resist?'bitter':'guilty');
      const need=resist?111:191;
      assert.equal(m.played&need,need,'delivered audio on the chosen route');
      await press(resist?pad.RIGHT:pad.Y);
      assert.equal((await meal()).choice,resist?'sharp':'kind');
      console.log('PASS run, effort, heartbeat, whisper and reply',m.whisper);
    }
    if(PART==='save'||PART==='perf'||PART==='dream'||PART==='afternoon'||PART==='sway'||PART==='heard'||PART==='drink'||PART==='bitenight'||PART==='unravel'||PART==='rot'||PART==='eye'||PART==='stones'||PART==='body'||PART==='whistle'||PART==='goats'||PART==='pool'||PART==='water'||PART==='valley'||PART==='family'||PART==='open'||PART==='hunt'||PART==='watch'){
      const live='HH.lisunaDays.live()',prep=live+'.story.prep16';
      const near=async place=>ev('(()=>{const q='+place+';P.x=q.x;P.y=q.y;P.z=q.z;P.vx=P.vy=P.vz=0;return 1})()');
      await page.waitForTimeout(700);
      assert.equal(await ev('S.dayLen'),45);
      const early=await ev(prep+'.tod');
      // The first frames on software GL can stall while meshes and shaders build: wait for the clock to move (up to
      // 20 s) instead of a fixed beat, so a slow start is not reported as a stuck clock. A truly stuck clock still fails.
      await pad.axis(page,1,-.58);await page.waitForTimeout(420);await pad.axis(page,1,0);
      try{await page.waitForFunction(([e,x])=>__fix111.ev(x)>e,[early,prep+'.tod'],{timeout:20000})}catch(_){}
      const later=await ev(prep+'.tod');
      if(!(later>early))console.log('clock stuck',early,later,await title(),await J('HH.islandNight.trace()'),await J(live+'.story.prep16.body16'));
      assert.ok(later>early);
      const plan=async re=>{
        await press(pad.DOWN);await page.waitForSelector('#lisunaNight nav button');
        const chose=()=>page.locator('#lisunaNight [aria-current=true]').innerText();
        for(let i=0;i<10&&!re.test(await chose());i++)await press(pad.DOWN);
        assert.match(await chose(),re);await press(pad.A);await page.waitForTimeout(500);
      };
      if(PART==='save'){
        // Autosave (055zzzze): a kill is kept 1.5 s later; hiding the game saves her day where she stands; a plain
        // world save during her act never writes Lisuna over the founder.
        const H='HH.openHunt16',A='HH.autosave16';
        const night=`(()=>{const d=JSON.parse(localStorage.getItem(slotKey(curSlot))||'null');const seen=new Set();let hit=null;
          const walk=o=>{if(!o||typeof o!=='object'||seen.has(o)||hit)return;seen.add(o);if(o.lisuna&&o.lisuna.pending&&o.lisuna.story){hit=o.lisuna;return}for(const k in o)walk(o[k])};walk(d);
          return {P:d&&d.P,leg:hit&&hit.leg,pos:hit&&hit.story.prep16&&hit.story.prep16.pos,kills:(hit&&hit.story.prep16&&hit.story.prep16.hunt16&&hit.story.prep16.hunt16.kills||[]).map(k=>k.kind+':'+k.st)}})()`;
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        const before=await J(night);console.log('saved before',JSON.stringify(before));
        await ev(`(()=>{const q=${H}.trace().site,x=q.x+40,z=q.z;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        for(let k=0;k<4;k++){await paint();await page.waitForTimeout(150)}
        assert.ok(await J(`${A}.stats().legAge`)>=0,'the open days handed over their save');
        // 1. A kill, then 1.5 s: kept.
        const i=await J(`(()=>{const g=${H}.debug().band.goats.find(e=>!e.dead&&!e.kill16&&!e.hidden);return g?${H}.debug().kill(g,'dead'):-1})()`);
        assert.ok(i>=0,'a goat killed');
        for(let k=0;k<8;k++){await paint();await page.waitForTimeout(300)}
        const afterKill=await J(night);console.log('after the kill',JSON.stringify(afterKill),JSON.stringify(await J(A+'.stats()')));
        assert.ok(afterKill.kills.some(k=>/:dead$/.test(k)),'the kill is in the save');
        assert.deepEqual(afterKill.P,before.P,'the founder is untouched');
        // 2. Walk away, then the game is hidden: her day is saved where she stands.
        await ev('(()=>{P.x+=7;P.z+=3;P.y=c117Gy(P.x,P.z)+.02;return 1})()');
        for(let k=0;k<4;k++){await paint();await page.waitForTimeout(250)}
        const here=await J('({x:+P.x.toFixed(1),z:+P.z.toFixed(1)})');
        await page.waitForTimeout(900);
        await ev(`(()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));
          delete document.visibilityState;delete document.hidden;return 1})()`);
        const hid=await J(night),st=await J(A+'.stats()');console.log('after hiding',JSON.stringify(hid),JSON.stringify(st),here);
        assert.ok(hid.pos&&Math.hypot(hid.pos.x-here.x,hid.pos.z-here.z)<1.5,'saved where she stood');
        assert.deepEqual(hid.P,before.P,'the founder is still untouched');
        assert.ok(st.hidden>=1&&st.now>=2,'hiding saved her day');
        // 3. A plain world save during her act goes to her checkpoint.
        const r0=st.routed;await ev('saveGame(false)');const st2=await J(A+'.stats()');
        assert.ok(st2.routed===r0+1,'the world save was routed');assert.deepEqual((await J(night)).P,before.P);
        assert.equal(st2.err,'');
        console.log('PASS autosave: a kill kept, saved where she stood on hiding, founder never overwritten');
      }else
      if(PART==='perf'){
        // Frame cost on her island, with the real render loop running (no paint gate). The CPU is slowed to stand in
        // for the weak devices: THROTTLE (default 6 on the Chromebook profile, 2 on the iPhone, 1 on desktop). The
        // numbers are main-thread milliseconds per animation frame; software GL adds its own drawing time, so they
        // are a ceiling, not a device measurement.
        const cdp=await ctx.newCDPSession(page),rate=+(process.env.THROTTLE||(cr?6:ios?2:1)),secs=+(process.env.SECS||16);
        page.on('crash',()=>console.log('PAGE CRASH'));page.on('close',()=>console.log('PAGE CLOSED'));browser.on('disconnected',()=>console.log('BROWSER GONE'));
        await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:400});
        await ev(`(()=>{if(window.__fm)return 1;const raf=window.requestAnimationFrame.bind(window);
          const F=window.__fm={on:false,n:0,t:new Float64Array(16384),d:new Float32Array(16384)};
          window.requestAnimationFrame=cb=>raf(ts=>{const a=performance.now();try{cb(ts)}finally{if(F.on&&F.n<16384){F.t[F.n]=ts;F.d[F.n]=performance.now()-a;F.n++}}});
          render=window.__origRender||render;return 1})()`);
        await page.waitForTimeout(3000);   // let the loop settle on its own
        await cdp.send('Emulation.setCPUThrottlingRate',{rate});
        await page.waitForTimeout(2000);
        const s0=await J('({...SMOOTH16.state(),level:DR.level,ents:ents.length,hu:HU.cache.size,dpr:devicePixelRatio,w:cv.width,h:cv.height})');
        await ev('__fm.n=0;__fm.on=true');const w0=Date.now();
        await cdp.send('Profiler.start');
        await pad.axis(page,1,-.8);
        for(let i=0;i<secs/2;i++){await pad.axis(page,2,i%2?.55:-.55);await page.waitForTimeout(2000)}
        for(let i=0;i<4;i++)await pad.axis(page,i,0);
        const {profile}=await cdp.send('Profiler.stop');const wall=(Date.now()-w0)/1000;
        await ev('__fm.on=false');await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
        const fm=await J('(()=>{const F=__fm,by=new Map();for(let i=0;i<F.n;i++)by.set(F.t[i],(by.get(F.t[i])||0)+F.d[i]);return [...by.values()]})()');
        const s1=await J('({...SMOOTH16.state(),level:DR.level,ents:ents.length,hu:HU.cache.size})');
        const q=(a,p)=>{const b=[...a].sort((x,y)=>x-y);return +(b[Math.min(b.length-1,Math.floor(p*b.length))]||0).toFixed(1)};
        const self=new Map(),node=new Map(profile.nodes.map(n=>[n.id,n]));let total=0;
        for(let i=0;i<profile.samples.length;i++){const n=node.get(profile.samples[i]),dt=(profile.timeDeltas[i]||0)/1000,f=n.callFrame;
          if(f.functionName==='(idle)')continue;total+=dt;const k=(f.functionName||'(anon)')+' @'+(f.lineNumber+1)+(f.url&&!/hollow-hearth/.test(f.url)?' '+f.url.split('/').pop():'');self.set(k,(self.get(k)||0)+dt)}
        const top=[...self].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,v])=>[k,+v.toFixed(1),+(100*v/total).toFixed(1)]);
        const R={device:DEVICE||'desktop',throttle:rate,wall:+wall.toFixed(1),frames:fm.length,fps:+(fm.length/wall).toFixed(1),
          ms:{p50:q(fm,.5),p90:q(fm,.9),p99:q(fm,.99),max:q(fm,1)},over33:fm.filter(x=>x>33).length,over50:fm.filter(x=>x>50).length,
          before:s0,after:s1,busyMs:+total.toFixed(0),top};
        fs.mkdirSync(path.join(__dirname,'..','qa','perf'),{recursive:true});
        fs.writeFileSync(path.join(__dirname,'..','qa','perf',(DEVICE||'desktop')+'-x'+rate+'.json'),JSON.stringify(R,null,1));
        console.log('perf',JSON.stringify({...R,top:undefined}));
        for(const t of top)console.log('  ',t[1]+'ms',t[2]+'%',t[0]);
        console.log('PASS frame cost measured on',R.device,'at',rate+'x');
        // Calls that make the CPU wait for the GPU (a pipeline stall on real hardware), counted per frame with their caller.
        await ev(String.raw`(()=>{const C={};window.__glc=C;for(const g of [typeof gl!=="undefined"?gl:null].filter(Boolean))for(const m of ['getError','getUniform','getShaderParameter','getProgramParameter','getParameter','readPixels','checkFramebufferStatus','finish','getUniformLocation','getAttribLocation','getActiveUniform','getBufferSubData','clientWaitSync','getQueryParameter','getShaderInfoLog','getProgramInfoLog']){const f=g[m];if(!f||f.__w)continue;const w=function(){const st=(new Error().stack||'').split('\n').slice(2,4).map(x=>x.trim().replace(/^at /,'').replace(/\(?https?:[^)]*\/([^/?)]+)(\?[^:)]*)?:(\d+):\d+\)?/,'$1:$3')).join(' < ');const k=m+' | '+st;C[k]=(C[k]||0)+1;return f.apply(this,arguments)};w.__w=1;g[m]=w}__fm.n=0;__fm.on=true;return 1})()`);
        await pad.axis(page,1,-.8);await pad.axis(page,2,.5);await page.waitForTimeout(+(process.env.SECS2||10)*1000);for(let i=0;i<4;i++)await pad.axis(page,i,0);
        const gc=await J('(()=>{__fm.on=false;const fr=new Set();for(let i=0;i<__fm.n;i++)fr.add(__fm.t[i]);return {frames:fr.size,calls:Object.entries(__glc).sort((a,b)=>b[1]-a[1]).slice(0,30)}})()');
        console.log('sync GL calls over',gc.frames,'frames');for(const [k,n] of gc.calls)console.log('   ',(n/Math.max(1,gc.frames)).toFixed(1)+'/frame',n,k.slice(0,230));
        fs.writeFileSync(path.join(__dirname,'..','qa','perf',(DEVICE||'desktop')+'-sync-gl.json'),JSON.stringify(gc,null,1));
      }else
      if(PART==='open'){
        assert.equal(await ev('!!HH.islandNight.marker'),false);
        assert.equal(await ev('!!HH.sistersWood.trace()'),false);
        await plan(/15:00/);assert.ok(await ev('!!HH.sistersWood.trace()'));
        await plan(/18:10/);assert.ok(await ev('!!HH.islandNight.marker'));
        await shot('open-evening');
        assert.ok(await ev('HH.shore18.state().lisuna.story.prep16.tod')>.6);
        await near(live+'.L.spring');await page.waitForTimeout(500);
        assert.equal(await ev('HH.islandNight.trace().stop'),'spring');
        await press(pad.Y);await page.waitForSelector('#lisunaNight nav button');
        console.log('PASS voluntary meeting with Asha',await title());
      }else if(PART==='whistle'){
        // Jessie's whistle near the water party: they come; she fights and loses; retry from the moment heard; run.
        const W='HH.whistle16.chase',tr='HH.lisunaDays.live()&&HH.whistle16.chase&&({phase:HH.whistle16.chase.phase,fight:HH.whistle16.chase.fight,hp:HH.whistle16.chase.hp,landed:HH.whistle16.chase.landed,result:HH.whistle16.chase.result,men:HH.whistle16.chase.men.map(m=>[m.name,+Math.hypot(m.x-P.x,m.z-P.z).toFixed(1),m.hp])})';
        // In the open on the spring path, 20 to 40 steps above the water, with the spring in sight (not in a doorway).
        await near('(()=>{const L=HH.lisunaDays.live().L,r=HH.shore18.state().route;let i=r.length-1;while(i>0&&Math.hypot(r[i].x-L.spring.x,r[i].z-L.spring.z)>.8)i--;const roofed=q=>VALE63.structures.some(h=>!h.removed&&Math.hypot(q.x-h.x-MID81,q.z-h.z-MID81)<BERMR81+2);for(let k=i-22;k>i-44&&k>0;k--){const q=r[k];if(!roofed(q)&&lawLOS(q.x,q.y+1.4,q.z,L.spring.x,L.spring.y+1.2,L.spring.z))return q}return r[Math.max(0,i-30)]})()');
        await page.waitForTimeout(600);
        assert.equal(await ev('!!'+W),false);
        await pad.press(page,pad.RIGHT,520);await page.waitForTimeout(300);
        assert.ok(await ev('!!'+W),'they heard the whistle');
        const snap=await J(W+'.snap');console.log('heard at',snap,await J(tr));
        await ev('(()=>{const m='+W+'.men[0];P.yaw=c117Yaw(m.x-P.x,m.z-P.z);P.pitch=-.05;return 1})()');
        await page.waitForTimeout(1400);await shot('whistle-heard');
        // Stand and fight: face the nearest man, alternate strike and guard.
        let state=null,fightShot=false;
        for(const until=Date.now()+90000;Date.now()<until;){
          state=await J(tr);if(!state)break;
          await ev('(()=>{const c='+W+';if(!c)return 0;let b=null,d=99;for(const m of c.men){const e=Math.hypot(m.x-P.x,m.z-P.z);if(m.down<=0&&e<d){d=e;b=m}}if(b)P.yaw=c117Yaw(b.x-P.x,b.z-P.z);return 1})()');
          if(state.men.some(m=>m[1]<2.6)){
            await page.evaluate(()=>window.__padDown(6,false));await press(7);
            if(state.fight&&!fightShot&&state.landed>=1){fightShot=true;await shot('whistle-fight')}
            await page.evaluate(()=>window.__padDown(6,true));
          }
          if(await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&/Retry from when/.test(b.innerText))))break;
          await page.waitForTimeout(140);
        }
        await page.evaluate(()=>window.__padDown(6,false));
        console.log('fight',state);
        await page.waitForFunction(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&/Retry from when/.test(b.innerText)),null,{timeout:20000});
        assert.match(await title(),/Mission failed/);
        const lost=await J(W+'.result');assert.ok(['grabbed','killed'].includes(lost));
        assert.ok(state.landed>=1,'she landed at least one blow');
        await page.waitForTimeout(1200);await shot('whistle-failed');
        await press(pad.A);await page.waitForTimeout(900);
        const again=await J('({x:P.x,z:P.z,phase:'+W+'?.phase})');
        assert.ok(Math.hypot(again.x-snap.x,again.z-snap.z)<1.5&&again.phase==='search','retry from the moment heard '+JSON.stringify(again));
        // Run: back down the path the way she came, away from the water, full stick.
        await pad.axis(page,1,-1);let escaped=false,run=null;
        for(const until=Date.now()+100000;Date.now()<until;){
          run=await J(tr);if(!run){escaped=true;break}
          if(await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&/Retry from when/.test(b.innerText))))break;
          await ev('(()=>{const r=HH.shore18.state().route;let i=0,d=1e9;for(let k=0;k<r.length;k++){const e=Math.hypot(r[k].x-P.x,r[k].z-P.z);if(e<d){d=e;i=k}}const q=r[Math.max(0,i-5)];P.yaw=c117Yaw(q.x-P.x,q.z-P.z);return 1})()');
          const st=await ev('HH.islandNight.trace().stuck||0');if(st>1&&st<2.4)await press(pad.A);
          await page.waitForTimeout(140);
        }
        await pad.axis(page,1,0);
        console.log('run',escaped?'escaped':run,await J('HH.shore18.state().lisuna.story.prep16.flags'));
        assert.ok(escaped,'running down the path lost them');
        assert.ok(await ev('HH.shore18.state().lisuna.story.prep16.flags.heard16')>=1||await ev('HH.lisunaDays.live().story.prep16.flags.heard16')>=1);
        console.log('PASS whistle heard, real fight lost, retry from the moment heard, escape on foot');
      }else if(PART==='eye'){
        // The stalking eye (055zzzz): white for her people and for animals until she kills wantonly; prints; focus; too tired.
        const E='HH.lisunaDays.live().open?.eye',T=async()=>J(`HH.stalkEye16.trace()`);
        const chord=async()=>{await page.evaluate(()=>{__padDown(10,true);__padDown(11,true)});await page.waitForTimeout(250);await page.evaluate(()=>{__padDown(10,false);__padDown(11,false)});};
        await plan(/Help Oren bring the goats down/);
        const pen=await J(prep+'.goats16');assert.ok(pen,'Oren has a pen');
        await ev(`(()=>{const q=${prep}.goats16,a=q.a,x=q.x+Math.sin(a)*9,z=q.z+Math.cos(a)*9;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;P.yaw=Math.atan2(-(q.x-x),-(q.z-z));P.pitch=-.08;return 1})()`);
        await page.waitForTimeout(800);
        // The dark sheet of 055zzzzzzz lifts by being drawn, and this harness draws only when asked: draw until it is gone, or the picture is black and proves nothing about the look.
        {let n=0;for(const until=Date.now()+90000;Date.now()<until&&!await J('HH.warm16.last');n++){await paint();await page.waitForTimeout(150)}console.log('the dark lifted after',n,'pictures',await J('HH.warm16.last'));assert.ok(await J('!HH.warm16.on||!!HH.warm16.last'),'the dark sheet is gone');await paint();await page.waitForTimeout(700)}
        const f0=await ev(prep+'.focus');
        // The harness paints only on request (software GL); the eye reads the cast and draws right after a paint.
        await chord();await page.waitForTimeout(900);await paint();await paint();
        let t=await T();console.log('eye at the pen',t,await J(`HH.lisunaDays.live().story.prep16.eye16`));
        {const z=await J(`({slow:+HH.oneEye16.herSlow.toFixed(2),k:+HH.eyeSound16.k.toFixed(2),snd:HH.eyeSound16.err,clue:HH.eyeClues16.err})`);console.log('her days',z);assert.ok(z.slow<.6&&z.k>.8&&!z.snd&&!z.clue,'her days slow to half and the sound with them')}
        assert.ok(t.on,'the eye opened');assert.ok(await ev(prep+'.focus')<f0-10,'it cost focus');
        console.log('drawn at the pen',t.drawn,'canvas',t.canvas,'slots',JSON.stringify(t.slots));
        assert.ok(t.slots.some(s=>s[0]==='Oren Clay'&&s[1]==='white'),'Oren is white');
        assert.ok(t.drawn.caps>0,'an outline was drawn');
        await shot('eye-oren');
        assert.ok(await page.evaluate(()=>document.body.classList.contains('stalk16')),'the world is muted');
        for(let i=0;i<120&&(await T()).on;i++)await page.waitForTimeout(400);   /* 14 real seconds (one Eye, 28 Dec 2026) */
        t=await T();assert.equal(t.on,false,'it closes by itself');await page.waitForTimeout(1200);{const z=await J(`({slow:HH.oneEye16.herSlow,k:HH.eyeSound16.k})`);console.log('after',z);assert.ok(z.slow===1&&z.k===0,'and her days go on at their own pace')}
        // The goats on the high slope: red, with prints.
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        await ev(`(()=>{const q=HH.openHunt16.trace().site,x=q.x+40,z=q.z;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        // 22 m from the nearest goat with no trunk between, eyes on it.
        // A goat still on the slope, from downwind first (so it does not smell her and go), then round it.
        const standBy=()=>J(`(()=>{for(const g of HH.openHunt16.debug().band.goats.filter(e=>!e.dead&&!e.hidden&&!e.kill16)){
          const W=WEB16.W,a0=Math.atan2(-Math.sin(W.dirFrom),Math.cos(W.dirFrom));
          for(const R of [22,16,12])for(const da of [0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2,-2,2.4,-2.4,2.8,-2.8]){const o=a0+da,x=g.x+Math.sin(o)*R,z=g.z+Math.cos(o)*R,y=c117Gy(x,z)+.02;
            if(Math.abs(y-g.y)>5||lisunaTrunkBetween(x,z,g.x,g.z)||lisunaGrowthBetween(x,y+1.6,z,g.x,g.y+.4,g.z))continue;
            let rise=false;for(let u=.1;u<.95;u+=.1){if(c117Gy(x+(g.x-x)*u,z+(g.z-z)*u)>y+1.6+(g.y+.4-y-1.6)*u-.15){rise=true;break}}if(rise)continue;
            P.x=x;P.z=z;P.y=y;P.vx=P.vz=0;P.yaw=Math.atan2(-(g.x-x),-(g.z-z));P.pitch=Math.atan2(g.y+.3-(y+1.6),R);return [R,+o.toFixed(2)]}}return null})()`);
        console.log('stand',await standBy());
        // Let them graze a while so they leave prints, then walk her a few steps nearer to stir them.
        await page.waitForTimeout(9000);
        /* the band moves while it grazes: look on, at every goat, until one stands free of trunk, bush and rise */
        {let at=null;for(let i=0;i<20&&!(at=await standBy());i++)await page.waitForTimeout(1500);console.log('stand again',at);assert.ok(at,'a goat stands in plain sight within half a minute')}await page.waitForTimeout(300);
        await chord();await page.waitForTimeout(1500);await paint();await paint();
        t=await T();console.log('eye at the goats',JSON.stringify(t));
        console.log('why',await J('HH.stalkEye16.why()'));
        assert.ok(t.on);assert.ok(t.prints>0,'prints were left');assert.ok(t.xp>0,'seeing earns practice');
        assert.ok(t.drawn.prints>0,'prints were drawn');assert.ok(t.drawn.caps>0,'goats outlined');
        assert.equal(t.wild,0,'no wanton killing yet');assert.equal(t.beast,'rgba(244,238,226,','animals are white');
        await shot('eye-goats');
        for(let i=0;i<120&&(await T()).on;i++)await page.waitForTimeout(400);   /* 14 real seconds (one Eye, 28 Dec 2026) */
        // Need: two goats brought home in a day feed her hearth and cost nothing; a third is past need.
        const W=async()=>(await T()).wild;
        await ev(`(()=>{const p=${prep},R=p.hunt16??={kills:[],told:{}};R.kills??=[];const h=HH.openHunt16.clock(p);
          R.kills.push({kind:'goat',x:0,y:0,z:0,h:h-1,st:'home'},{kind:'goat',x:0,y:0,z:0,h,st:'home'});return 1})()`);
        assert.equal(await W(),0,'two goats for the hearth are within need');
        await ev(`(()=>{const p=${prep};p.hunt16.kills.push({kind:'goat',x:0,y:0,z:0,h:HH.openHunt16.clock(p),st:'home'});return 1})()`);
        const w3=await W();console.log('third goat',w3);assert.ok(w3>0&&w3<.5,'a third goat is past need, a little');
        // Two lame goats lost to die on the slope: the eye turns the animals red, and she notices.
        await ev(`(()=>{const p=${prep},R=p.hunt16;const h=HH.openHunt16.clock(p);
          R.kills.push({kind:'guanil',x:0,y:0,z:0,h,st:'lost'},{kind:'guanil',x:0,y:0,z:0,h,st:'lost'});p.focus=100;return 1})()`);
        console.log('stand wanton',await standBy());await page.waitForTimeout(300);
        await chord();await page.waitForTimeout(600);
        const wl=await page.locator('#obj837 p').innerText();console.log('wanton thought:',wl);
        await page.waitForTimeout(900);await paint();await paint();
        t=await T();console.log('eye wanton',JSON.stringify({wild:t.wild,beast:t.beast,drawn:t.drawn}));
        assert.ok(t.on&&t.wild>=.5,'wanton killing counted');assert.notEqual(t.beast,'rgba(244,238,226,','animals no longer white');
        assert.match(wl,/burn in my eyes/,'she notices');
        await shot('eye-goats-wanton');
        for(let i=0;i<120&&(await T()).on;i++)await page.waitForTimeout(400);   /* 14 real seconds (one Eye, 28 Dec 2026) */
        // Too tired.
        await ev(prep+'.focus=4');
        await chord();await page.waitForTimeout(400);
        const said=await page.locator('#obj837 p').innerText();console.log('tired:',said);
        assert.match(said,/won’t hold anything/);assert.equal((await T()).on,false);
        console.log('PASS stalking eye: white Oren, white goats with prints, need-based kills, red after wanton kills, focus spent, too tired refused');
      }else if(PART==='unravel'){
        // Losing herself (055zzzzc): a left goat breaks something (Kosvu); a goat traded at Dara's door and one traded to
        // the Castilians on the beach count against her; one carried home to Mother is shared and pulls her back; the
        // supper says what her people saw. Later-chapter acts go through the API: a Castilian killed (Humen, the shake,
        // the heartbeat), the betrayal (Olsamel: grounding stops healing), 600 animals (Loska).
        const H='HH.openHunt16',U='HH.unravel16',T=async()=>J(H+'.trace()'),Ut=async()=>J(U+'.trace()');
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        await ev(`(()=>{const q=${H}.trace().site,x=q.x+40,z=q.z;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        const kill=async()=>J(`(()=>{const g=${H}.debug().band.goats.find(e=>!e.dead&&!e.kill16&&!e.hidden);return g?${H}.debug().kill(g,'dead'):-1})()`);
        const settle=async(test,n=10)=>{for(let k=0;k<n;k++){await paint();await page.waitForTimeout(350);if(await J(test))return true}return false};
        const lift=async i=>{await ev(`(()=>{const e=${H}.debug().live[${i}];P.x=e.x+1.2;P.z=e.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);
          await page.waitForTimeout(400);await press(pad.Y);await page.waitForTimeout(700);const t=await T();assert.equal(t.carry,i,'carrying kill '+i);};
        assert.equal(await Ut(),null,'nothing inside her yet');
        // 1. A goat left where it fell.
        let i=await kill();assert.ok(i>=0);
        await ev(`(()=>{const e=${H}.debug().live[${i}];P.x=e.x+50;P.z=e.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);
        assert.ok(await settle(U+'.trace()?.stage>=1'),'the left goat counts');
        let u=await Ut();console.log('left',JSON.stringify(u));
        assert.equal(u.stage,1);assert.deepEqual(u.cards,[1]);assert.match(u.card,/Kosvu.*The Break/);assert.equal(u.n.animals,1);
        await shot('unravel-kosvu');
        // The trade screens (055zzzzd, after the design Jessie sent): press with the pad, read the panel, look at it.
        const Tt=async()=>J('HH.trade16.trace()');
        const tap=async b=>{await press(b);await page.waitForTimeout(250);await paint();};
        const look16=async()=>{const c=await J(`(()=>{const e=document.getElementById('trade16');if(!e)return null;const c=getComputedStyle(e),r=e.getBoundingClientRect(),b=e.querySelector('.box');return {d:c.display,v:c.visibility,o:c.opacity,z:c.zIndex,r:[r.width,r.height],box:b?getComputedStyle(b).visibility+' '+b.getBoundingClientRect().top:null,top:(document.elementFromPoint(innerWidth*.15,innerHeight*.75)||{}).id||document.elementFromPoint(innerWidth*.15,innerHeight*.75)?.tagName,on:HH.trade16.open}})()`);if(!c||c.d!=='block'||c.v!=='visible'||!c.on)throw new Error('trade screen not drawn '+JSON.stringify(c));};
        // 2. Traded at Dara's door, for cord: the whole kill.
        i=await kill();await lift(i);await near(live+'.L.dara');await page.waitForTimeout(500);await paint();await paint();
        assert.match(await page.locator('#obj837 p').innerText(),/Trade it to Dara/);
        await tap(pad.Y);let tr=await Tt();console.log('dara panel',JSON.stringify(tr));assert.ok(tr.on);assert.equal(tr.kind,'dara');
        assert.match(tr.text,/Trade at Dara’s hearth/i);
        await tap(pad.X);tr=await Tt();assert.match(tr.say,/We are not Castilians/,'Dara does not haggle');
        await look16();await shot('trade-dara');
        await tap(pad.A);await page.waitForTimeout(500);
        let t=await T();console.log('dara',t.kills[i],t.items);assert.match(t.kills[i],/:sold$/);assert.ok(t.items.includes('cord'));
        // 3. Traded to the Castilians at their landing: haggle, sell all but one bundle for coin.
        i=await kill();await lift(i);
        await ev(`(()=>{const q=${H}.trace().shore;P.x=q.x+2.5;P.z=q.z+1.5;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;P.yaw=Math.atan2(-(q.x-P.x),-(q.z-P.z));P.pitch=-.12;return 1})()`);await page.waitForTimeout(500);await paint();await paint();
        assert.match(await page.locator('#obj837 p').innerText(),/Trade it to the Castilians/);
        await tap(pad.Y);tr=await Tt();assert.equal(tr.kind,'castilian');assert.match(tr.text,/Castilian trade/i);assert.match(tr.text,/Cuánto/);
        await tap(pad.LEFT);tr=await Tt();assert.equal(tr.n,tr.max-1,'one bundle kept back');
        await tap(pad.X);tr=await Tt();console.log('haggle',tr.say,tr.price);
        await shot('trade-castilian');
        await tap(pad.A);await page.waitForTimeout(500);
        t=await T();console.log('castilian',t.kills[i],t.coin,t.carry);assert.ok(t.coin>0,'paid in coin');assert.equal(t.carry,i,'the last bundle is still on her shoulders');
        assert.ok(await settle(U+'.trace()?.n.sold>=2'));u=await Ut();console.log('sold',JSON.stringify(u.n),u.d);assert.equal(u.n.animals,3);
        const wild=await J(U+'.wild('+prep+')');console.log('eye wild',wild);assert.ok(wild>=.9,'the eye sees it');
        // 4. The rest carried home: Keilan sharing; she asks for supplies (her right), and giving it up pulls her back.
        const d0=u.d,it0=(await T()).items.length;await near(live+'.L.start');await page.waitForTimeout(500);await paint();await paint();
        assert.match(await page.locator('#obj837 p').innerText(),/Give it to Mother/);
        await tap(pad.Y);tr=await Tt();assert.equal(tr.kind,'hearth');assert.match(tr.text,/Keilan sharing/i);assert.match(tr.text,/Shared by Ralena & Willa/i);
        await shot('trade-hearth');
        await tap(pad.X);await page.waitForTimeout(500);
        t=await T();assert.match(t.kills[i],/:home$/);assert.ok(t.items.length>it0,'Mother gave supplies');
        assert.ok(await settle(U+'.trace()?.n.shared>=1'));u=await Ut();console.log('shared',u.d,'<',d0);assert.ok(u.d<d0,'sharing pulls her back');
        // 5. The supper: what her people saw.
        const sup=await J(H+'.supper('+prep+')');console.log('supper:',sup);
        assert.match(sup,/Dara came by/);assert.match(sup,/The island isn’t ours to sell/);
        // 6. Later chapters, through the API: a Castilian killed.
        await ev(U+'.killed({who:"castilian",fleeing:true})');await page.waitForTimeout(600);
        u=await Ut();console.log('castilian',JSON.stringify(u));assert.equal(u.stage,2);assert.match(u.card,/Humen.*The Dark/);assert.ok(u.aim>0,'her hand shakes');
        await paint();await paint();u=await Ut();assert.ok(u.stats.shakes>0,'the shake is on her rig');
        await shot('unravel-humen');
        // 7. The betrayal: Olsamel; grounding no longer heals.
        await ev(U+'.betray()');await page.waitForTimeout(600);u=await Ut();assert.equal(u.stage,4);assert.match(u.card,/Olsamel/);
        const d1=u.d;await ev(U+'.tell()');u=await Ut();assert.equal(u.d,d1,'nothing heals after the betrayal');
        await shot('unravel-olsamel');
        // 8. Six hundred animals: Ash.
        await ev(U+'.raid("goat",600)');await page.waitForTimeout(600);u=await Ut();console.log('ash',JSON.stringify(u));
        assert.equal(u.stage,5);assert.match(u.card,/Loska.*Ash/);
        await shot('unravel-loska');
        assert.ok(!await J(U+'.kinRed()'));await ev(U+'.killed({who:"kin"})');assert.ok(await J(U+'.kinRed()'),'her people turn red in the eye');
        assert.equal(u.stats.err,'');
        console.log('PASS unravelling: Kosvu, traded at Dara’s and on the beach, shared at home, supper, Humen, Olsamel, Loska, the eye');
      }else if(PART==='afternoon'){
        // The free afternoon wakes up (055zzzzp VILLAGE16): the village runs its own day around her on the pad, and the places
        // her thoughts name are true when she gets there: Mother at the quern, Oren at the fold wall, Dara at her door with
        // the knot on her post, Asha grinding at her door; a third of the rest keep to the house.
        const V='HH.village16',Vt=async()=>J(V+'.trace()');
        const who=`(()=>{const L=HH.lisunaDays.live().L,o=[];for(const e of ents)if(e&&e.v&&e.v.native63&&!e.dead&&Math.hypot(e.x-L.start.x,e.z-L.start.z)<90)
          o.push([e.v.name,+e.x.toFixed(1),+e.z.toFixed(1)]);return o})()`;
        await page.waitForFunction(()=>__fix111.ev('HH.village16.trace().ticks>30'),null,{timeout:20000});
        let v=await Vt();console.log('stage',JSON.stringify(v.stage),'hour',v.hour,'leg',v.leg,'kept',v.kept,'anchors',v.anchors);
        assert.equal(v.leg,'spring');assert.equal(v.kept,true);assert.equal(v.anchors,4,'Mother, Oren, Dara and Asha have their places');
        const a=await J(who);
        // Walk her down the path on the pad while the village runs: left stick forward for a few seconds.
        await pad.axis(page,1,-1);await page.waitForTimeout(4000);await pad.axis(page,1,0);
        for(let k=0;k<5;k++){await page.waitForTimeout(6000);v=await Vt();console.log('village',k,v.hour,'near',v.near,'home',v.home,'sound',JSON.stringify(v.sound),v.err||'');
          for(const q of v.people)if(['Mira Vale','Oren Clay','Dara Wren','Asha Wren'].includes(q[0])||k===4)console.log('  ',JSON.stringify(q))}
        assert.equal(v.err,'',v.err);
        const b=await J(who);let moved=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(Math.hypot(a[i][1]-b[i][1],a[i][2]-b[i][2])>.5)moved++;
        console.log('moved',moved,'of',a.length);assert.ok(moved>=a.length/2,'most of the village moves around her');
        const P4=Object.fromEntries(v.people.map(q=>[q[0],q]));
        const at=(n,task)=>{const q=P4[n],s=v.stage.people[n];return q&&q[9]===task&&Math.hypot(q[1]-s[1],q[2]-s[2])<1.3};
        assert.ok(at('Mira Vale','quern')&&P4['Mira Vale'][7]&&/^i_(quern|pour)$/.test(P4['Mira Vale'][7]),'Mother kneels at her quern: '+JSON.stringify(P4['Mira Vale']));
        assert.ok(at('Oren Clay','watch16'),'Oren keeps watch at the fold wall: '+JSON.stringify(P4['Oren Clay']));
        assert.ok(at('Dara Wren','net'),'Dara is at her door: '+JSON.stringify(P4['Dara Wren']));
        assert.ok(at('Asha Wren','quern'),'Asha grinds at her door: '+JSON.stringify(P4['Asha Wren']));
        assert.ok(v.home>0,'some keep to the house on the tense day');
        assert.ok(v.sound&&v.sound.spring,'the spring is heard');
        // Look at each place from a few metres off, as she would walking past, then aim from the real camera.
        const look=async(name,file,dist=3.6,lift=1.1,side=false)=>{
          const r=await J(`(()=>{const e=ents.find(x=>x&&x.v&&x.v.name===${JSON.stringify(name)});if(!e)return null;
            const a0=${side?'(e.yaw||0)+Math.PI/2':'0'};for(let i=0;i<16;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8,x=e.x+${dist}*Math.sin(a),z=e.z+${dist}*Math.cos(a),y=c117Gy(x,z);
              if(Math.abs(y-e.y)>1.2||!standOK(Math.floor(x),Math.floor(y+.5),Math.floor(z))||coll(x,y+.05,z,P.hw,P.h)||waterAt(x,y,z)||!lawLOS(x,y+1.5,z,e.x,e.y+1.2,e.z))continue;
              P.x=x;P.y=y+.02;P.z=z;P.vx=P.vz=0;P.yaw=c117Yaw(e.x-x,e.z-z);P.pitch=Math.atan2(e.y+${lift}-(y+1.4),${dist});return [i,e.v.act,e.v.pose68||'']}
            return 'no clear bearing'})()`);
          await page.waitForTimeout(1500);
          const seen=await J(`(()=>{const e=ents.find(x=>x&&x.v&&x.v.name===${JSON.stringify(name)});
            return {d:+Math.hypot(e.x-P.x,e.z-P.z).toFixed(2),yaw:+P.yaw.toFixed(2),want:+c117Yaw(e.x-P.x,e.z-P.z).toFixed(2),P:[+P.x.toFixed(1),+P.z.toFixed(1)],e:[+e.x.toFixed(1),+e.z.toFixed(1)],
              hidden:!!e.hidden,act:e.v.act,pose:e.v.pose68||'',drawn:HH.village16.M.drawn,eyaw:+(e.yaw||0).toFixed(2),ryaw:e.ryaw!=null?+e.ryaw.toFixed(2):null,q:C117.q.filter(o=>/quern16|mill16|door/.test(o.m)).map(o=>o.m)}})()`);
          console.log('look',name,JSON.stringify(r),JSON.stringify(seen));await shot(file);
        };
        await look('Mira Vale','afternoon-mother',2.6,.6);
        await look('Mira Vale','afternoon-mother-side',2.2,.5,true);
        await look('Oren Clay','afternoon-oren');
        await look('Dara Wren','afternoon-dara',3.2,.9);
        await look('Asha Wren','afternoon-asha',2.6,.5,true);
        const errs=await J('HH.village16.M.err');assert.equal(errs,'');
        console.log('PASS free afternoon: the village moves, Mother grinds, Oren at his wall, Dara at her door, Asha at hers, the spring');
      }else if(PART==='drink'){
        // Water and wild food (055zzzzu). She starts parched (1.3 L short) and fed. The water party's bundle: the biscuit.
        // The spring: kneel and drink. A bracken root dug, once per plant. Dates if they are in season. The supper.
        const Wt=async()=>J('HH.waterFood16.trace()'),hint=()=>page.locator('#obj837 p').innerText();
        await page.waitForFunction(()=>__fix111.ev('HH.waterFood16.trace().plants>0'),null,{timeout:30000});
        let w=await Wt();console.log('start',JSON.stringify(w));
        assert.equal(w.err,'');assert.equal(w.stage,'parched');
        await ev('P.stam=100');await page.waitForTimeout(500);
        const low=await ev('P.stam');console.log('parched stamina',low);assert.ok(low<=85.01,'parched: the stamina ceiling falls');
        // The bundle, as PART=water reaches it.
        await plan(/Shadow the men/);
        if(!await ev('CB.crouch'))await press(pad.B);
        await near('(()=>{const L=HH.lisunaDays.live().L,r=HH.shore18.state().route;let i=r.length-1;while(i>0&&Math.hypot(r[i].x-L.spring.x,r[i].z-L.spring.z)>.8)i--;return r[i-4]})()');
        await page.waitForTimeout(8500);
        await press(pad.Y);await page.waitForSelector('#lisunaNight nav button',{timeout:7000});
        assert.match(await title(),/One hand free/);
        const chose=()=>page.locator('#lisunaNight [aria-current=true]').innerText();
        for(let i=0;i<7&&!/biscuit/.test(await chose());i++)await press(pad.DOWN);
        assert.match(await chose(),/biscuit/,'the biscuit is in the bundle');await shot('drink-bundle');await press(pad.A);
        await page.waitForTimeout(800);
        w=await Wt();console.log('took',w.biscuit,JSON.stringify(w.food));
        assert.equal(w.food.biscuit,1);assert.equal(w.biscuit,'kept','fed, she keeps it for home');
        if(await ev('CB.crouch'))await press(pad.B);
        // The spring.
        await near(live+'.L.spring');await page.waitForTimeout(700);console.log('well',await J('(()=>{const w=HH.shore18.state().route.at(-1),L=HH.lisunaDays.live().L;return [+Math.hypot(w.x-L.spring.x,w.z-L.spring.z).toFixed(1)]})()'));
        let said=await hint();console.log('at the spring:',said);assert.match(said,/Drink at the spring/);
        await press(pad.Y);await page.waitForTimeout(1300);
        w=await Wt();console.log('drinking',w.act,w.lens,w.scoops);
        assert.equal(w.act,'drink');assert.ok(w.lens>.5,'she kneels: the view goes down to the water');
        await shot('drink-spring');
        await page.waitForFunction(()=>__fix111.ev('HH.waterFood16.trace().drinks>=1'),null,{timeout:9000});
        w=await Wt();console.log('drank',JSON.stringify({water:w.water,stage:w.stage,scoops:w.scoops,sound:w.sound}));
        assert.ok(w.water<=.06,'she drank her fill');assert.ok(w.scoops>=2);assert.equal(w.stage,'');
        await ev('P.stam=100');await page.waitForTimeout(500);
        assert.ok(await ev('P.stam')>95,'watered, her full stamina comes back');
        // Fern root: the nearest bracken in the field, from 1.1 m, facing it.
        const by=kind=>`(()=>{let b=null,bd=1e9;const L=HH.lisunaDays.live().L;
          for(const q of floraPlan90()){if(${kind==='palm'?"q.kind!=='palm'":"q.kind!=='bracken'"}||Math.hypot(q.x-L.start.x,q.z-L.start.z)>250)continue;
            const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<bd){bd=d;b=q}}
          ${kind==='palm'?"for(const t of treeCanopies){if(t.felled||t._fell||t.sp!=='palm119'||Math.hypot(t.x-L.start.x,t.z-L.start.z)>250)continue;const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<bd){bd=d;b=t}}":''}
          if(!b)return null;const gy0=c117Gy(b.x,b.z);
          for(const r of [1.1,1.4,.9])for(let k=0;k<12;k++){const a=k*Math.PI/6,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r,y=c117Gy(x,z);
            if(Math.abs(y-gy0)<1&&!coll(x,y+.05,z,P.hw,P.h)&&!waterAt(x,y,z)){P.x=x;P.y=y;P.z=z;P.vx=P.vz=0;P.yaw=c117Yaw(b.x-x,b.z-z);P.pitch=-.45;return [+bd.toFixed(1),r,k,b.sp||b.kind]}}return null})()`;
        console.log('bracken',await J(by('bracken')));await page.waitForTimeout(700);
        said=await hint();console.log('at the bracken:',said);assert.match(said,/Dig the bracken root/);
        await press(pad.Y);await page.waitForTimeout(1600);
        w=await Wt();assert.equal(w.act,'dig');await ev('P.pitch=-.18');await shot('dig-fern');
        await page.waitForFunction(()=>__fix111.ev('HH.waterFood16.trace().food.fern>=1'),null,{timeout:8000});
        await page.waitForTimeout(600);said=await hint();console.log('after digging:',said);
        assert.match(said,/Raw it would make me sick|dug this one already/);
        // Dates, if they are ripe.
        console.log('palm',await J(by('palm')));await page.waitForTimeout(700);
        w=await Wt();said=await hint();console.log('at the palm:',said,'ripe',w.ripe,'season',await J('WEB16.state().season'));
        if(w.ripe){assert.match(said,/Pick dates|fallen dates/);await press(pad.Y);await page.waitForTimeout(500);assert.equal((await Wt()).food.dates,1)}
        else assert.match(said,/green and hard/);
        // Work makes her thirsty again.
        const before=(await Wt()).water;
        await page.keyboard.down('ShiftLeft');await pad.axis(page,1,-1);await pad.axis(page,0,.35);await page.waitForTimeout(7000);
        await pad.axis(page,1,0);await pad.axis(page,0,0);await page.keyboard.up('ShiftLeft');
        w=await Wt();console.log('after running',before,'->',w.water,'temp',w.temp);
        assert.ok(w.water>before,'running costs water');
        // The supper on the third morning (055zzzy), with what she brought home.
        const morning=await ev('HH.openHunt16.supper('+prep+')');console.log('third morning:',morning);
        assert.match(morning,/fern root/);assert.match(morning,/Castilian biscuit/);
        console.log('PASS water and wild food: parched, the biscuit, the spring, fern root, the supper');
      }else if(PART==='bitenight'){
        const N='HH.biteNight16',Bt=()=>J(N+'.trace()');
        assert.equal(await ev(live+'.story.asha'),'lisuna');assert.equal(await ev(prep+'.leg'),'night16');
        // 1. Asleep at home: Plans, "Sleep until morning", beside the door stone.
        await near(live+'.L.start');await page.waitForTimeout(500);
        const f0=await ev(prep+'.focus');
        await plan(/Sleep until morning/);
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().phase')==='dream',N,{timeout:20000});
        let b=await Bt();console.log('dream',JSON.stringify(b));
        assert.equal(b.home,1);assert.equal(b.who,'lisuna');assert.equal(b.band,0);assert.equal(b.segs,6,'three pieces, then the worst second three times');
        assert.equal(await title(),'Asleep / Lisuna');
        assert.equal(await ev('document.body.classList.contains("mem16on")'),true,'the text box is hidden while she dreams');
        await paint();await shot('bite-dream-gap');
        const cast=await J('C117.cast.map(a=>a.who+":"+a.pose)');console.log('cast',JSON.stringify(cast),'view',(await Bt()).view);
        assert.ok(cast.some(c=>/^Oswin Reed:bite16/.test(c)),'Oswin is in the dream');assert.ok(cast.some(c=>/^Asha Wren:/.test(c)),'Asha is in the dream');
        assert.equal((await Bt()).view,'eyes','through her eyes');
        b=await Bt();assert.ok(b.muffled,'the world is muffled');
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().piece')==='turn',N,{timeout:20000});
        await page.waitForTimeout(900);await paint();await shot('bite-dream-turn');
        assert.ok((await J('C117.cast.map(a=>a.pose)')).includes('face16'),'he turns to her');
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().piece')==='worst',N,{timeout:20000});
        await page.waitForTimeout(700);await paint();await shot('bite-dream-worst');
        b=await Bt();console.log('worst',JSON.stringify(b),'cast',JSON.stringify(await J('C117.cast.map(a=>a.who+":"+a.pose)')));
        assert.equal(b.view,'shoulder','over her shoulder for the bite');
        assert.ok((await J('C117.cast.map(a=>a.who+":"+a.pose)')).includes('Lisuna:reach'),'her arm between them');
        await page.waitForFunction(()=>/Awake/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:60000});
        await paint();b=await Bt();console.log('awake',JSON.stringify(b));
        assert.equal(b.phase,'wake');assert.equal(b.view,'hearth');assert.equal(b.cost,12);assert.equal(b.dreams,1);
        assert.ok(b.screams>=1,'her scream got past the muffle');
        assert.match(await ev('document.querySelector("#lisunaNight p").textContent'),/arm held tight[\s\S]*Mother is at the hearth[\s\S]*humming/);
        assert.deepEqual(await J(live+'.story.bite16'),{who:'lisuna',home:1,cost:12});
        assert.equal(f0,100);assert.equal(await ev(prep+'.focus'),88,'rested to 100 by the night, less 12 for the broken sleep');
        // The hum starts a breath after she wakes; the muffle and the drained colour lift with it.
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().lifted')===1,N,{timeout:8000});
        // The muffle opens over 2.2 s (a page timer, late under software GL): wait for it, up to 10 s.
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().muffled')===false,N,{timeout:10000}).catch(()=>{});
        b=await Bt();console.log('hum',JSON.stringify(b));
        assert.ok(b.hums>=1,'Ralena is humming');assert.equal(b.muffled,false,'the world comes back with the hum');
        const hc=await J('C117.cast.map(a=>a.who+":"+a.pose)');
        assert.ok(hc.includes('Mira Vale:feed16'),'Ralena at the hearth, feeding the embers');
        const lens=await J('[camEy-c117Gy(camEx,camEz)]');console.log('lens above the ground',lens);assert.ok(lens[0]<.7,'through her eyes from the mat');
        await paint();await shot('bite-hearth');
        await press(pad.A);
        await page.waitForFunction(n=>!__fix111.ev(n+'.trace().playing'),N,{timeout:8000});
        await page.waitForTimeout(600);
        assert.equal(await ev('document.body.classList.contains("mem16on")'),false);
        const t1=await ev(prep+'.tod');console.log('back in the leg at',t1,await title());
        // 2. The same night slept away from home (reached in play by sleeping out): reset for the test.
        await ev(`(()=>{delete ${live}.story.bite16;${prep}.tod=.68;return 1})()`);
        await near(live+'.L.spring');await page.waitForTimeout(500);
        assert.ok(await ev(`Math.hypot(P.x-${live}.L.start.x,P.z-${live}.L.start.z)`)>12,'the spring is away from home');
        await plan(/Sleep until morning/);
        await page.waitForFunction(n=>__fix111.ev(n+'.trace().phase')==='dream',N,{timeout:20000});
        assert.equal((await Bt()).home,0);
        await page.waitForFunction(()=>/Awake/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:60000});
        await paint();b=await Bt();console.log('awake alone',JSON.stringify(b));
        assert.equal(b.view,'alone');assert.equal(b.cost,25);assert.equal(b.muffled,false);
        assert.match(await ev('document.querySelector("#lisunaNight p").textContent'),/no fire here and nobody awake/);
        await page.waitForTimeout(1500);
        b=await Bt();assert.equal(b.hums,1,'no hum away from home');
        await paint();await shot('bite-alone');
        await press(pad.A);
        await page.waitForFunction(n=>!__fix111.ev(n+'.trace().playing'),N,{timeout:8000});
        await page.waitForTimeout(600);
        // 3. Home at 07:30: Y at the door. One dream a night: no second dream, then the step at first light.
        assert.ok(await ev('HH.killMemory16.trace().dreams')===0,'no kill was dreamt in its place');
        await near(live+'.L.start');await page.waitForTimeout(900);
        console.log('hint',await ev('document.querySelector("#obj837 p")?.textContent'));
        await press(pad.Y);
        await page.waitForFunction(()=>/Morning|The third morning/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:30000});
        b=await Bt();console.log('morning',await title(),JSON.stringify(b));
        assert.equal(b.dreams,2);assert.equal(b.playing,false,'no second dream that night');
        console.log('PASS the bite dream at home with the hum, away without it, and one dream a night');
      }else if(PART==='heard'){
        // Whistles heard everywhere (055zzzzs). By the houses at noon: the Keilan in the open look up toward her. On the
        // cliff watch: low, the man at the rail looks up and she keeps still; standing, he sees her.
        const H='HH.whistleHeard16',Ht=async()=>J(H+'.trace()'),blow=()=>pad.press(page,15,350);
        await page.waitForFunction(()=>__fix111.ev('HH.village16.trace().ticks>20'),null,{timeout:30000});
        await blow();await page.waitForTimeout(700);
        let h=await Ht();const said=await page.locator('#obj837 p').innerText();
        console.log('by the houses',JSON.stringify(h),'thought:',said);
        assert.equal(h.err,'');assert.ok(h.heard>=2,'Keilan in range hear her');assert.ok(h.looking.length>=2,'they look up');
        assert.match(said,/people stop and look up|heads come up/);
        // See it: Ralena (Mira Vale) kneeling at her quern. Lisuna stands about 6 m off her right side and whistles again;
        // Ralena's head turns to the sound. (Setup only places her; the whistle is the pad.)
        await page.waitForFunction(()=>__fix111.ev('HH.village16.trace().people.find(r=>r[0]==="Mira Vale")?.[8]'),null,{timeout:60000});
        console.log('beside Ralena',await J(`(()=>{const e=ents.find(q=>q.v&&q.v.name==='Mira Vale');
          for(const da of [1.25,1.05,1.45,.85,1.65])for(const r of [6,5,7]){const a=e.yaw+da,x=e.x-Math.sin(a)*r,z=e.z-Math.cos(a)*r,y=c117Gy(x,z);
            if(Math.abs(y-e.y)<1.2&&!coll(x,y+.05,z,P.hw,P.h)&&!waterAt(x,y,z)&&lawLOS(x,y+1.4,z,e.x,e.y+1,e.z)){
              P.x=x;P.y=y;P.z=z;P.vx=P.vz=0;P.yaw=c117Yaw(e.x-x,e.z-z);P.pitch=Math.atan2(e.y+.8-y-1.4,r);return [da,r]}}return null})()`));
        await page.waitForTimeout(4200);   // the whistle rests 4 s
        await blow();await page.waitForTimeout(900);
        h=await Ht();console.log('beside Ralena, looking',h.looking.includes('Mira Vale'));
        assert.ok(h.looking.includes('Mira Vale'),'Ralena looks up');
        await shot('heard-village');
        // The cliff watch, low.
        await near(prep+'.watch');await press(pad.B);await page.waitForTimeout(4500);
        assert.ok(await ev('CB.crouch'));
        await blow();await page.waitForTimeout(300);
        h=await Ht();const hint=await page.locator('#obj837 p').innerText();console.log('on the watch, low',h.ship,'hint:',hint);
        assert.equal(h.ship,'looked','in view of the deck, the watch looks up');
        await page.waitForTimeout(3500);
        assert.notEqual(await page.locator('#lisunaNight h2').textContent().catch(()=>''),'Mission failed','low and still, he looks away again');
        assert.ok(!(await ev(prep+'.flags.seen')),'not seen');
        // Standing: he sees her.
        await press(pad.B);await page.waitForTimeout(4200);
        assert.ok(!(await ev('CB.crouch')));
        await blow();
        await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='Mission failed',null,{timeout:6000});
        assert.equal(await ev(prep+'.flags.watchFails'),1);
        await shot('heard-watch-seen');
        console.log('PASS whistles heard: the village looks up; the ship watch looks up, low she is missed, standing she is seen');
      }else if(PART==='sway'){
        // Her body in first person (055zzzzr FIRSTBODY16), weak from a day without food. Rested, the view is still (hunger
        // alone is no sway). Setting off at a run after standing, the ground tilts. After the run, standing, the view rises
        // and falls with her breath and sways while she gets it back. Up from a crouch, the ground tilts again; fed, not.
        const F='HH.firstBody16',Ft=async()=>J(F+'.trace()');
        // Reduce Motion off: this harness turns it on, and with it on the view stays still by design.
        await ev('(S.reduce=false,1)');
        assert.equal(await ev('HH.openBody16.stage('+prep+')'),'weak');
        await page.waitForFunction(()=>__fix111.ev('HH.firstBody16.M.steps>30'),null,{timeout:20000});
        // Face the longest clear run of ground from here (the pad drives; this only chooses where she looks).
        const open=()=>J(`(()=>{let best=0,yaw=P.yaw;for(let k=0;k<16;k++){const a=k*Math.PI/8;let d=0;
          for(;d<30;d+=1){const x=P.x-Math.sin(a)*d,z=P.z-Math.cos(a)*d,y=c117Gy(x,z);if(Math.abs(y-P.y)>d*.35+1||coll(x,y+.05,z,P.hw,P.h)||waterAt(x,y,z))break}
          if(d>best){best=d;yaw=a}}P.yaw=yaw;P.pitch=-.05;return [best,+yaw.toFixed(2)]})()`);
        console.log('facing',await open());
        await ev('(AFTER16.exert=0,HH.firstBody16.reset(),1)');await page.waitForTimeout(5000);
        let f=await Ft();console.log('rested',JSON.stringify(f));
        assert.equal(f.err,'');assert.ok(f.maxBreath<.0005&&f.maxSway<.001,'rested and weak, the view is still');
        assert.equal(f.heard,0,'rested, no breathing heard');
        const r0=f.rushes;
        await ev('(P.stam=65,1)');await pad.axis(page,1,-1);await page.waitForTimeout(900);
        f=await Ft();console.log('setting off',JSON.stringify(f));
        assert.ok(f.rushes>r0,'weak, setting off at a run after standing: the ground tilts');
        await shot('sway-rush');
        // Run in a wide circle (right stick a little to the side) so she stays on the open ground she started on.
        await pad.axis(page,2,.4);await page.waitForTimeout(9000);
        const run=await J('({exert:+AFTER16.exert.toFixed(2),v:+Math.hypot(P.vx,P.vz).toFixed(2),stam:+P.stam.toFixed(1)})');console.log('ran',JSON.stringify(run));
        await pad.axis(page,1,0);await pad.axis(page,2,0);
        assert.ok(run.exert>.3,'the run left her blown');
        await page.waitForTimeout(500);console.log('facing',await open());
        await ev('(HH.firstBody16.reset(),1)');await page.waitForTimeout(3500);
        f=await Ft();console.log('blown, standing',JSON.stringify(f));
        assert.ok(f.maxBreath>.003,'blown: the view rises and falls with each breath');
        assert.ok(f.maxSway>.004,'tired: the view sways while she gets her breath back');
        assert.equal(f.sound,'ok','the breaths loaded');assert.ok(f.heard>=2,'blown: her breathing is heard, a breath at a time');
        await shot('sway-blown');
        // The rush rests 25 s between. Then down (B) and up (B): the ground tilts again.
        await page.waitForTimeout(12000);
        const r1=(await Ft()).rushes;
        await press(pad.B);await page.waitForTimeout(1500);await press(pad.B);await page.waitForTimeout(500);
        f=await Ft();console.log('up from a crouch',JSON.stringify(f),'crouch',await ev('CB.crouch'));
        assert.ok(f.rushes>r1,'weak, up from a crouch: the ground tilts');
        // Fed: up from a crouch is just standing up.
        await ev(`(${prep}.body16.fuel=300,1)`);await page.waitForTimeout(26000);
        const r2=(await Ft()).rushes;
        await press(pad.B);await page.waitForTimeout(1500);await press(pad.B);await page.waitForTimeout(500);
        f=await Ft();console.log('fed, up from a crouch',JSON.stringify(f));
        assert.equal(f.stage,'');assert.equal(f.rushes,r2,'fed, no head rush');
        assert.equal(f.err,'');
        console.log('PASS first-person body: still at rest, the head rush, breath and sway after the run, fed no rush');
      }else if(PART==='dream'){
        // Kill memories (055zzzzn): a goat stoned and finished on the pad is recorded; "Sleep until morning" plays it
        // back as a dream through her eyes, the worst second three times; she wakes with focus gone. By day at the place,
        // a flash. Colder later (UNRAVEL16 Silvu): a person's death is dreamt from outside and above.
        const H='HH.openHunt16',K='HH.killMemory16',U='HH.unravel16',T=async()=>J(H+'.trace()'),Kt=async()=>J(K+'.trace()');
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        await ev(`(()=>{const q=${H}.trace().site,W=WEB16.W,bx=-Math.sin(W.dirFrom),bz=Math.cos(W.dirFrom),x=q.x+bx*40,z=q.z+bz*40;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vy=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        let k=await Kt();console.log('recorder',JSON.stringify({ticks:k.ticks,slots:k.slots,err:k.err}));
        assert.ok(k.ticks>0,'the recorder runs in her days');assert.equal(k.list.length,0,'nothing to remember yet');
        let hit=null;
        for(let i=0;i<10&&!hit;i++){
          await J(`(()=>{const g=${H}.debug().band.goats.find(e=>!e.dead&&!e.kill16);const W=WEB16.W,a0=Math.atan2(-Math.sin(W.dirFrom),Math.cos(W.dirFrom));
            for(const o of [0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6]){const x=g.x+Math.sin(a0+o)*15,z=g.z+Math.cos(a0+o)*15,y=c117Gy(x,z)+.02;
              if(Math.abs(y-g.y)>4||lisunaTrunkBetween(x,z,g.x,g.z))continue;
              P.x=x;P.z=z;P.y=y;P.vx=P.vz=0;P.yaw=Math.atan2(-(g.x-x),-(g.z-z));P.pitch=Math.atan2(g.y+.4-(y+1.6),15);g.hp16=1;return o}
            return null})()`);
          await page.waitForTimeout(500);
          await page.evaluate(()=>__padDown(6,true));await page.waitForTimeout(450);
          await press(7);await page.waitForTimeout(1600);
          await page.evaluate(()=>__padDown(6,false));
          const t=await T();hit=t.band.goats.find(g=>g[1]==='stun');console.log('throw',i+1,JSON.stringify(t.band),'shot',JSON.stringify(t.shot));
          if(t.band.gone){await page.waitForTimeout(4000);if((await T()).band.gone)break}
        }
        // The throw is chance (055zzzy: a third of hits stun). If every stone missed, stun the nearest goat the way a hit
        // does (055zzzy hit()); the finish below is still on the pad, and the recorder has watched it all along.
        if(!hit){
          console.log('every stone missed: stunning one as a hit would');
          await ev(`(()=>{const g=${H}.debug().band.goats.filter(e=>!e.kill16).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
            Object.assign(g,{mode16:'stun',t16:22,vx:0,vz:0,down72:true,state:'dead'});return 1})()`);
          await page.waitForTimeout(300);hit=(await T()).band.goats.find(g=>g[1]==='stun');
        }
        assert.ok(hit,'a goat is down');
        // Walk up to it on the stick, then finish it with Y: the recorder has her approach.
        await ev(`(()=>{const g=${H}.debug().band.goats.find(e=>e.mode16==='stun'),a=Math.atan2(-(g.x-P.x),-(g.z-P.z));P.x=g.x+Math.sin(a)*3.2;P.z=g.z+Math.cos(a)*3.2;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;P.yaw=a;P.pitch=-.35;return 1})()`);
        await pad.axis(page,1,-.6);await page.waitForTimeout(900);await pad.axis(page,1,0);
        await ev(`(()=>{const g=${H}.debug().band.goats.find(e=>e.mode16==='stun');P.x=g.x+1.2;P.z=g.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;P.yaw=Math.atan2(-(g.x-P.x),-(g.z-P.z));P.pitch=-.6;return 1})()`);
        await page.waitForFunction(()=>/Finish it/.test(document.querySelector('#obj837 p')?.innerText||''),null,{timeout:8000,polling:100});   // .3 s was less than one picture on a busy machine
        await press(pad.Y);
        await page.waitForFunction(k=>__fix111.ev(k+'.trace().made')>=1,K,{timeout:40000});
        k=await Kt();console.log('memory',JSON.stringify(k.list));
        const m0=k.list[0];assert.equal(m0.kind,hit[0]);assert.ok(m0.F>=20&&m0.K>=10,'frames before and after the kill');assert.equal(m0.stage,0);
        // The night: Plans, "Sleep until morning".
        await plan(/Sleep until morning/);
        await page.waitForFunction(k=>!!__fix111.ev(k+'.trace().play'),K,{timeout:20000});
        k=await Kt();console.log('dream',JSON.stringify(k.play));assert.equal(k.play.band,0);assert.equal(k.play.segs,4,'the run, then the worst second three times');
        await page.waitForTimeout(1200);await paint();await shot('dream-eyes');
        k=await Kt();console.log('look',JSON.stringify({her:k.her,them:k.them,cam:k.cam,edge:k.edge,filter:k.filter,phone:k.phone,grade:k.grade,q:k.queued}),
          'memory',JSON.stringify(await J(`(()=>{const m=${live}.story.mem16.list[0];return {K:m.K,F:m.F,x:m.x,z:m.z,her0:m.her.slice(0,6),herK:m.her.slice(m.K*6,m.K*6+6),them0:m.them.slice(0,5),themK:m.them.slice(m.K*5,m.K*5+5)}})()`)));
        assert.equal(k.play.view,'eyes','through her own eyes');
        assert.equal(await ev('document.body.classList.contains("mem16on")'),true);
        await page.waitForFunction(k=>__fix111.ev(k+'.trace().play?.seg')>=2,K,{timeout:90000});await paint();await shot('dream-hotspot');
        k=await Kt();console.log('hotspot',JSON.stringify(k.play),'filter',await ev('(document.getElementById("gl")||{style:{}}).style.filter'));
        await page.waitForFunction(()=>/Awake/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:120000});
        k=await Kt();console.log('woke',k.woke,'cost',k.cost,'sounds',k.sounds);
        assert.match(k.woke,/I woke up with my hands shut tight/);assert.equal(k.cost,25);assert.equal(k.dreams,1);assert.equal(k.list[0].n,1);
        assert.ok(await J(prep+'.focus')<=75,'a broken night costs focus');
        assert.equal(await ev('document.body.classList.contains("mem16on")'),false,'the dream is over');
        await shot('dream-awake');
        await press(pad.A);await page.waitForTimeout(800);
        // By day, at the place: a flash.
        await ev(`(()=>{const m=${live}.story.mem16.list[0];P.x=m.x+1.5;P.z=m.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(k=>__fix111.ev(k+'.trace().flashes')>=1,K,{timeout:30000});
        k=await Kt();console.log('flash',k.flash);assert.match(k.flash,/Here\. I held it down here\.|Here\. The little one\./);
        // Colder: Silvu (stage 3) through the unravelling's own API, then a person killed (through the recorder's API).
        for(let i=0;i<4&&(await J(U+'.trace()'))?.stage<3;i++)await ev(U+'.killed({who:"castilian"})');
        const u=await J(U+'.trace()');console.log('stage',u.stage,u.d);assert.ok(u.stage>=3);
        const who=await J(`(()=>{const e=ents.find(q=>q.v&&!q.dead&&!q.hidden&&q.v.name&&Math.hypot(q.x-P.x,q.z-P.z)<60)||ents.find(q=>q.v&&!q.dead&&q.v.name);
          e.x=P.x-2;e.z=P.z;e.y=c117Gy(e.x,e.z);${K}.take(e,'person',{who:e.v.name,sex:sexOf(e),how:'fight'});return e.v.name})()`);
        await page.waitForFunction(k=>__fix111.ev(k+'.trace().made')>=2,K,{timeout:40000});
        await plan(/Sleep until morning/);
        await page.waitForFunction(k=>!!__fix111.ev(k+'.trace().play'),K,{timeout:20000});
        k=await Kt();console.log('dream 2',who,JSON.stringify(k.play));assert.equal(k.play.band,2);assert.equal(k.play.id,2,'the one not dreamt yet');
        await page.waitForTimeout(1200);await paint();await shot('dream-outside');
        k=await Kt();assert.equal(k.play.view,'outside','from outside, the way a guirre sees it');
        await page.waitForFunction(()=>/Awake/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:120000});
        k=await Kt();console.log('woke 2',k.woke,k.cost);assert.match(k.woke,/I watched it from above/);assert.equal(k.cost,8);
        assert.equal(k.err,'');
        console.log('PASS kill memories: recorded, dreamt through her eyes on the pad, focus lost, the day flash, colder from outside');
      }else if(PART==='rot'){
        // Animals rot (055zzzzb): a goat she kills and walks away from goes through ROT16's stages; she sees it change and
        // says so as she passes. Days are stepped with ROT16's own decay (one call is one game day at the spot).
        const H='HH.openHunt16',A='HH.animalRot16';
        if(process.env.NOMARKS)await ev('S.rot16aMarks=false');
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        await ev(`(()=>{const q=${H}.trace().site,x=q.x+40,z=q.z;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        const i=await J(`(()=>{const g=${H}.debug().band.goats.find(e=>!e.dead&&!e.kill16&&!e.hidden);return ${H}.debug().kill(g,'dead')})()`);
        assert.ok(i>=0,'a goat killed');
        const G=`${H}.debug().live[${i}]`;
        // Walk away: the left kill is recorded, then its rot starts with the first pass.
        await ev(`(()=>{const e=${G};P.x=e.x+50;P.z=e.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);await page.waitForTimeout(1500);
        assert.ok(await J(`!!${prep}.hunt16.told['left${i}']`),'left on record');
        // The harness paints only on request, and in her island the rot runs from the draw: paint a few frames.
        for(let k=0;k<6&&!(await J(G+'.rot16a?.add16>=0'));k++){await paint();await page.waitForTimeout(400)}
        assert.ok(await J(G+'.rot16a?.add16>=0'),'the rot has started on the left goat');
        // Come back to it before the days are laid on it: 50 m off the body is put away, and the one that lies there when she is back is made anew from its record (30 Dec 2026).
        await ev(`(()=>{const e=${G},k=${prep}.hunt16.kills[${i}];P.x=(e||k).x+2.2;P.z=(e||k).z+1.6;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);
        for(let k=0;k<12&&!(await J(G+'?.rot16a?.add16>=0'));k++){await paint();await page.waitForTimeout(400)}
        const look=async(stage,days)=>{
          // Day by day until it has come that far: a cool day (13 °C) leaves a goat fresh that a warm one has swollen. `days` is the most it may take.
          const took=await ev(`(()=>{const e=${G},r=e.rot16a,O=['fresh','bloat','active','advanced','remains','leather'],w=O.indexOf('${stage}');let d=0;while(d<${days}&&O.indexOf(ROT16.stageOf(r))<w){ROT16.decay(r,24);d++}r.L=ROT16.lookOf(r);return d})()`);
          // Stand 2.7 m off (past the 2.4 m pick-up reach) and look down at it.
          await ev(`(()=>{const e=${G};P.x=e.x+2.2;P.z=e.z+1.6;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));P.pitch=Math.atan2(e.y+.2-(P.y+1.6),2.7);return 1})()`);
          await page.waitForTimeout(1500);
          const said=await page.locator('#obj837 p').innerText().catch(()=>'');
          const st=await J(`${A}.stageOf(${G})`),f0=await J(`${A}.STATS.flies`),d0=await J(`${A}.STATS.drawn`);
          for(let k=0;k<8;k++){await paint();if(k>1&&(await J(`${prep}.hunt16.kills[${i}].rot16?.[0]||0`))>1)break;await page.waitForTimeout(200)}
          const tr=await J(`${A}.trace()`),f1=tr.flies,d1=tr.drawn,rec=await J(`${prep}.hunt16.kills[${i}].rot16`);
          if(process.env.DEBUG)console.log(JSON.stringify(await J(`(()=>{const e=${G};return {r:e.rot16a,dead:e.dead,skin:!!e.skin111,car:!!e.carcass72,st:${prep}.hunt16.kills[${i}].st,err:${A}.STATS.err,d:HH.openHunt16.debug().live.length}})()`)));
          console.log('rot',stage,st,'after',took,'days, add',rec,'said:',said,'drawn',d1-d0,'flies',f1-f0);
          await shot('rot-'+stage);
          return {st,said,flies:f1-f0,drawn:d1-d0,rec};
        };
        let r=await look('bloat',3);
        assert.ok(['bloat','active'].includes(r.st),'within three days it has turned');assert.ok(r.drawn>0,'drawn with the rot look');
        assert.ok(r.rec&&r.rec[0]>0,'the rot is on its record (survives a reload)');
        r=await look('active',5);assert.ok(['active','advanced'].includes(r.st));
        // 055zzzzzb draws the ground and the flies of animals too now; it counts them anew in every picture.
        const f16=await J('typeof BODY16!=="undefined"&&BODY16.on?[BODY16.flies,BODY16.err]:null');console.log('flies',f16);assert.ok(f16?f16[0]>0&&!f16[1]:r.flies>0,'flies over it');
        assert.match(r.said,/flies|smell|swelling|stiff/,'she says so as she passes');
        r=await look('remains',24);assert.ok(['remains','leather'].includes(r.st),'bones or leather in the end');
        console.log('PASS animals rot: stages, look, flies, her thoughts, kept on the record');
      }else if(PART==='stones'){
        // Hunting (055zzzy): stone a guanil, finish it, shoulder it home to Mother; leave a lizard; the third morning.
        const H='HH.openHunt16',T=async()=>J(H+'.trace()');
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.site'),null,{timeout:20000});
        let t=await T();console.log('site',t.site,'rocks',t.rocks,'clock',await ev('(phaseOf('+prep+'.tod)*24+6)%24'));
        // Stand 15 m from the slope, downwind of it, so the goats look up but neither bolt nor smell her.
        const stand=async(r)=>ev(`(()=>{const q=${H}.trace().site,W=WEB16.W,bx=-Math.sin(W.dirFrom),bz=Math.cos(W.dirFrom);
          const x=q.x+bx*${r},z=q.z+bz*${r};P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(q.x-x),-(q.z-z));return 1})()`);
        await stand(40);
        await page.waitForFunction(()=>__fix111.ev('!!HH.openHunt16.trace()?.band'),null,{timeout:10000});
        let hit=null;
        for(let i=0;i<6&&!hit;i++){
          // Face the nearest goat from 15 m and make it a young one (one stone drops it).
          // Downwind if the line is clear of trunks, else round the goat until it is; eyes level on the goat.
          const at=await J(`(()=>{const g=${H}.debug().band.goats.find(e=>!e.dead&&!e.kill16);const W=WEB16.W,a0=Math.atan2(-Math.sin(W.dirFrom),Math.cos(W.dirFrom));
            for(const o of [0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6]){const x=g.x+Math.sin(a0+o)*15,z=g.z+Math.cos(a0+o)*15,y=c117Gy(x,z)+.02;
              if(Math.abs(y-g.y)>4||lisunaTrunkBetween(x,z,g.x,g.z))continue;
              P.x=x;P.z=z;P.y=y;P.vx=P.vz=0;P.yaw=Math.atan2(-(g.x-x),-(g.z-z));P.pitch=Math.atan2(g.y+.4-(y+1.6),15);g.hp16=1;return o}
            return null})()`);
          console.log('stand offset',at);
          await page.waitForTimeout(500);
          await page.evaluate(()=>__padDown(6,true));await page.waitForTimeout(450);
          if(i===0)await shot('stones-aim');
          await press(7);await page.waitForTimeout(1600);
          await page.evaluate(()=>__padDown(6,false));
          t=await T();console.log('throw',i+1,JSON.stringify(t.band),t.kills,'shot',JSON.stringify(t.shot));
          hit=t.band.goats.find(g=>g[1]==='stun');
          if(t.band.gone)break;
        }
        assert.ok(hit,'a stone dropped a goat');
        await ev(`(()=>{const g=${H}.debug().band.goats.find(e=>e.mode16==='stun');P.x=g.x+1.2;P.z=g.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);
        await page.waitForFunction(()=>/Finish it/.test(document.querySelector('#obj837 p')?.innerText||''),null,{timeout:8000,polling:100});   // .3 s was less than one picture on a busy machine
        await press(pad.Y);await page.waitForTimeout(1600);
        t=await T();assert.equal(t.kills[0],(hit[0])+':dead');
        await shot('stones-kill');
        await page.waitForTimeout(200);await press(pad.Y);await page.waitForTimeout(600);
        t=await T();console.log('carrying',t.carry,t.pose,t.kills);assert.equal(t.carry,0);assert.equal(t.pose,'shoulder');
        await pad.axis(page,1,-1);await page.waitForTimeout(1500);
        const v=await J('({v:Math.hypot(P.vx,P.vz),sprint:P.sprint})');await pad.axis(page,1,0);console.log('walking loaded',v);
        await shot('stones-carry');
        await near(live+'.L.start');await page.waitForTimeout(500);
        assert.match(await page.locator('#obj837 p').innerText(),/Give it to Mother/);
        await press(pad.Y);await page.waitForTimeout(600);
        const share=await J('HH.trade16?.trace()');console.log('sharing',share&&share.kind);
        if(share&&share.on){assert.equal(share.kind,'hearth');await press(pad.A);await page.waitForTimeout(600);}   // Keilan sharing: A gives it to the hearth
        const said=await page.locator('#obj837 p').innerText();console.log('delivered:',said);
        assert.match(said,/Keremi thunsiltha/);
        t=await T();assert.equal(t.kills[0],(hit[0])+':home');assert.ok(t.op.ralena[2]>=1,'Mother respects it');
        // A lizard killed and left: hide-proof from 8 m, then she walks away.
        const lz=await J(`(()=>{const L=${H}.debug().lizards||[];const e=L.find(e=>!e.kill16);if(!e)return null;
          const x=e.x+6,z=e.z;P.x=x;P.z=z;P.y=c117Gy(x,z)+.02;P.vx=P.vz=0;P.yaw=Math.atan2(-(e.x-x),-(e.z-z));e.mode16='bask';e.hidden=false;e.hid16=0;return [e.x,e.z]})()`);
        console.log('lizard',lz);
        let gotL=false;
        for(let i=0;lz&&i<6&&!gotL;i++){
          await page.evaluate(()=>__padDown(6,true));await page.waitForTimeout(400);await press(7);await page.waitForTimeout(1300);
          await page.evaluate(()=>__padDown(6,false));
          t=await T();gotL=t.kills.some(k=>k==='lizard:dead');console.log('lizard throw',i+1,JSON.stringify(t.lizards),'shot',JSON.stringify(t.shot),'aim',t.aimAt);
          console.log('lizard dist',await J(`(()=>{const e=${H}.debug().lizards.find(e=>!e.kill16);if(!e)return null;e.mode16='bask';e.hidden=false;e.hid16=0;
            // 6 m off, on a side where the ground does not rise between her hand and the lizard (a rock lip stops the stone).
            for(let o=0;o<6.28;o+=.35){const x=e.x+Math.sin(o)*6,z=e.z+Math.cos(o)*6,y=c117Gy(x,z)+.02;let ok=Math.abs(y-e.y)<2.5;
              for(let u=.1;ok&&u<.92;u+=.06){const px=x+(e.x-x)*u,pz=z+(e.z-z)*u,py=y+1.62+(e.y+.06-y-1.62)*u;if(c117Gy(px,pz)>py-.05)ok=false}
              if(!ok||lisunaTrunkBetween(x,z,e.x,e.z))continue;
              P.x=x;P.z=z;P.y=y;P.vx=P.vz=0;P.yaw=Math.atan2(-(e.x-x),-(e.z-z));P.pitch=Math.atan2(e.y-(P.y+1.6),6);return [+o.toFixed(2),+Math.hypot(e.x-P.x,e.z-P.z).toFixed(1)]}
            return 'no clear stand'})()`));
        }
        if(gotL){
          await ev(`(()=>{const e=${H}.debug().lizards.find(e=>e.kill16);P.x=e.x+50;P.z=e.z;P.y=c117Gy(P.x,P.z)+.02;P.vx=P.vz=0;return 1})()`);await page.waitForTimeout(900);
          const left=await page.locator('#obj837 p').innerText();console.log('left:',left);
          assert.match(left,/someone always finds it/);
          // Three hours on: the guirres are down on it.
          await ev(`(()=>{const R=${prep}.hunt16,k=R.kills.find(k=>k.kind==='lizard');k.h-=3;P.x=k.x+9;P.z=k.z+3;P.y=c117Gy(P.x,P.z)+.02;P.yaw=Math.atan2(-(k.x-P.x),-(k.z-P.z));P.pitch=-.25;return 1})()`);
          await page.waitForTimeout(900);await shot('stones-guirres');
        }else console.log('NOTE no lizard hit in six throws');
        const fuel0=await ev(prep+'.body16.fuel');
        const morning=await ev(H+'.supper('+prep+')');console.log('third morning:',morning);
        assert.match(morning,/Willa’s hearth/);
        if(gotL){assert.match(morning,/Tesumal thunsilsen/);t=await T();assert.ok(t.op.tobin[2]<0,'Tobin thinks less of her')}
        const fuel1=await ev(prep+'.body16.fuel');console.log('fuel',fuel0,'→',fuel1);
        assert.ok(fuel1>=Math.min(fuel0+800,899),'the goat fed her (her store holds at most 900 kcal)');
        console.log('PASS hunting: stone, finish, shoulder, deliver, supper'+(gotL?', a lizard left and found':''));
      }else if(PART==='body'){
        // A Day 2 with nothing eaten: weak. Her wind goes (stamina ceiling and refill), and Mother sees it.
        const B='HH.openBody16';
        assert.equal(await ev(B+'.stage('+prep+')'),'weak');
        const said=await page.locator('#obj837 p').innerText();console.log('thought:',said);
        assert.match(said,/legs shake/,'her thought at the weak stage');
        await ev('(P.stam=100,1)');
        await pad.axis(page,1,-1);await page.waitForTimeout(2600);
        const run=await J('({stam:P.stam,sprint:P.sprint,v:Math.hypot(P.vx,P.vz)})');console.log('running weak',run);
        await pad.axis(page,1,0);
        assert.ok(run.stam<=65.5,'the ceiling holds her stamina at 65');
        await page.waitForTimeout(1500);const rest=await ev('P.stam');console.log('stamina after 1.5 s still',rest);
        const fuel0=await ev(prep+'.body16.fuel');
        await plan(/Grind grain/);
        await near(live+'.L.start');await page.waitForTimeout(400);await press(pad.Y);
        await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='The worn handle');
        await page.waitForTimeout(900);
        const line=await page.locator('#lisunaNight p').first().innerText();console.log('Ralena:',line);
        assert.match(line,/Si thusantha, kivo/);
        await shot('body-mill');
        await page.evaluate(()=>__padDown(3,true));
        await page.waitForFunction(()=>document.querySelector('#lisunaNight nav')?.innerText.includes('Show me'),null,{timeout:50000});
        await page.evaluate(()=>__padDown(3,false));await page.waitForTimeout(300);
        await press(pad.Y);
        await page.waitForFunction(()=>__fix111.ev('HH.shore18.state().lisuna.story?.prep16?.flags.ground'),null,{timeout:14000});
        await page.waitForTimeout(6500);
        const after=await J(prep+'.body16');console.log('after the stone',after);
        assert.equal(after.ate.mill,1);assert.ok(after.fuel>fuel0+300,'Mother fed her');
        assert.equal(await ev(B+'.stage('+prep+')'),'empty','gofio lifts her one stage');
        console.log('PASS hungry body: weak wind, Ralena in Keilan, fed at the stone');
      }else if(PART==='goats'){
        // Oren's round-up: go round wide, then walk in behind the furthest goat, on the stick, never sprinting.
        await plan(/goats down/);
        await ev('HH.gait16.cfg.always=false,0');   // the pad helper runs on the stick alone (tests/xbox-pad.cjs); here she has to walk, as a player does, or they split
        const q=await J(prep+'.goats16');console.log('pen',q);assert.ok(q,'a pen under the rock was found');
        await near('(()=>{const q='+prep+'.goats16;return {x:q.x+Math.sin(q.a)*2,y:q.y,z:q.z+Math.cos(q.a)*2}})()');
        await ev('(()=>{const q='+prep+'.goats16;P.yaw=c117Yaw(q.x-P.x,q.z-P.z);return 1})()');
        await page.waitForTimeout(600);for(let k=0;k<6;k++)await paint();await shot('goats-oren');
        for(let k=0;k<6&&!/high goats/.test(await title());k++){await press(pad.Y);await page.waitForTimeout(1200)}
        // The talk is acted now: the answer comes when he has said his piece (30 Dec 2026).
        const answer=()=>page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&b.innerText));
        for(const until=Date.now()+60000;Date.now()<until&&!(await answer());)await page.waitForTimeout(150);   // no pictures meanwhile: each one here holds the page for seconds and the talk stands still
        assert.ok(await answer(),'Oren has said his piece');
        assert.match(await title(),/high goats/);await page.waitForTimeout(1500);await shot('goats-talk');
        await press(pad.A);await page.waitForTimeout(900);
        const H='HH.roundUp16.trace()';
        assert.equal(await ev(H+'?.goats.length'),4,'four goats on the slope');
        const herd=()=>J('(()=>{const h='+H+';if(!h)return null;return {t:+h.t.toFixed(1),penned:h.penned,lost:h.lost,scatter:h.scatter,free:h.goats.filter(e=>!e.h16).map(e=>[+e.x.toFixed(1),+e.z.toFixed(1)])}})()');
        const ox=Math.sin(q.a),oz=Math.cos(q.a);
        const way=[[q.x+oz*9+ox*4,q.z-ox*9+oz*4],[q.x+oz*9+ox*19,q.z-ox*9+oz*19],[q.x+ox*19,q.z+oz*19]];
        let w=0,h=await herd(),shotHerd=false,maxV=0;
        await pad.axis(page,1,-1);
        for(const until=Date.now()+170000;Date.now()<until&&h;){
          let tx,tz;
          if(w<way.length){[tx,tz]=way[w]}
          else{let far=null,best=-1;for(const g of h.free){const s=Math.hypot(g[0]-q.x,g[1]-q.z);if(s>best){best=s;far=g}}
            if(!far)break;tx=far[0]+(far[0]-q.x)/best*3.6;tz=far[1]+(far[1]-q.z)/best*3.6}
          const d=await ev(`(()=>{P.yaw=c117Yaw(${tx}-P.x,${tz}-P.z);return Math.hypot(${tx}-P.x,${tz}-P.z)})()`);
          if(w<way.length&&d<1.2)w++;
          const st=await ev('HH.islandNight.trace().stuck||0');if(st>1&&st<2.4)await press(pad.A);
          maxV=Math.max(maxV,await ev('Math.hypot(P.vx,P.vz)'));
          if(!shotHerd&&w>=way.length){
            shotHerd=true;await ev('(()=>{const h='+H+',f=h.goats.filter(e=>!e.h16);let x=0,z=0;for(const e of f){x+=e.x;z+=e.z}P.yaw=c117Yaw(x/f.length-P.x,z/f.length-P.z);P.pitch=-.22;return 1})()');
            await pad.axis(page,1,0);await page.waitForTimeout(500);await shot('goats-herd');await pad.axis(page,1,-1);
          }
          if(await page.evaluate(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&/alone|path/.test(b.innerText))))break;
          h=await herd();await page.waitForTimeout(110);
        }
        await pad.axis(page,1,0);
        const last=await herd();console.log('herd',last,'walk',+maxV.toFixed(2),'m/s');
        await page.waitForFunction(()=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>b.offsetParent&&/alone/.test(b.innerText)),null,{timeout:20000});
        assert.match(await title(),/high goats/);
        const flags=await J(prep+'.flags');console.log('result',flags.goats,'penned');
        assert.ok(flags.goats>=2,'walking behind them brought most of the herd in');
        await page.waitForTimeout(1500);await shot('goats-pen');
        if(process.env.SHARP)await press(pad.DOWN);
        await press(pad.A);await page.waitForTimeout(900);await press(pad.A);await page.waitForTimeout(600);
        assert.equal(await ev('HH.shore18.state().lisuna.story.prep16.family.oren'),process.env.SHARP?-1:1);
        assert.equal(await ev('ents.filter(e=>e.lisuna16&&e.h16!==undefined).length'),0,'the goats leave with the round-up');   // the wild band up the slope stays: it is lisuna16 too
        console.log('PASS brought Oren’s goats down under the rock and saved the reply');
      }else if(PART==='pool'){
        console.log('shore',await ev('SEA119.gath.length'));
        await plan(/Gather limpets/);
        console.log('pool',await J(prep+'.pool'));
        await near(prep+'.pool');await page.waitForTimeout(400);await press(pad.Y);
        await page.waitForSelector('#lisunaNight nav button',{timeout:6000});
        assert.match(await title(),/smallest shell/);
        for(let i=0;i<3;i++){
          await page.waitForFunction(()=>document.querySelector('#lisunaNight nav button:enabled')?.innerText.includes('Lift a limpet'),null,{timeout:14500});
          await press(pad.Y);await page.waitForTimeout(500);
          if(!i)await shot('open-pool');
        }
        await page.waitForFunction(()=>document.querySelector('#lisunaNight nav button')?.innerText.includes('thread'),null,{timeout:11000});
        if(process.env.SHARP)await press(pad.DOWN);
        await press(pad.A);await page.waitForTimeout(500);
        assert.equal(await ev('HH.shore18.state().lisuna.story.prep16.family.ivo'),process.env.SHARP?-1:1);
        console.log('PASS lifted three limpets in the wash and saved the reply');
      }else if(PART==='water'){
        await plan(/Shadow the men/);
        if(!await ev('CB.crouch'))await press(pad.B);
        assert.ok(await ev('CB.crouch'));
        await near('(()=>{const L=HH.lisunaDays.live().L,r=HH.shore18.state().route;let i=r.length-1;while(i>0&&Math.hypot(r[i].x-L.spring.x,r[i].z-L.spring.z)>.8)i--;return r[i-4]})()');
        await page.waitForTimeout(8500);
        console.log('spring',await J(prep+'.water'),await J(prep+'.intel'));
        assert.ok(await ev(prep+'.intel.words?.includes("al alba")'));
        await press(pad.Y);await page.waitForSelector('#lisunaNight nav button',{timeout:7000});
        assert.match(await title(),/One hand free/);
        await page.waitForTimeout(1800);await shot('open-water');await press(pad.A);await page.waitForTimeout(500);
        assert.ok(await ev('HH.shore18.state().lisuna.story.prep16.items.includes("knife")'));
        console.log('PASS overheard the water party and took a knife');
      }else if(PART==='valley'){
        const toggle=async target=>{
          await near(target);await page.waitForTimeout(450);await press(pad.Y);
          await page.waitForSelector('#lisunaNight nav button',{timeout:6000});
        };
        const flags=prep+'.flags';
        console.log('tree',await J(prep+'.tree||null'));
        await toggle(prep+'.tree.foot');
        assert.match(await title(),/How tall/);await press(pad.A);
        await page.waitForFunction(()=>document.querySelector('#lisunaNight p')?.innerText.includes('Two taps'),null,{timeout:12000});
        await shot('open-notches');await press(pad.A);await page.waitForTimeout(400);
        assert.ok(await ev(flags+'.traces.includes("answer")'));
        assert.ok(!await ev(live+'.story.strand'));
        await toggle(live+'.L.dara');assert.match(await title(),/The lamp/);
        await shot('open-lamp');await press(pad.A);
        await page.waitForFunction(()=>document.querySelector('#lisunaNight p')?.innerText.includes('put it down'),null,{timeout:12000});
        await press(pad.A);await page.waitForTimeout(400);
        assert.equal(await ev('HH.shore18.state().lisuna.story.prep16.family.amara'),1);
        assert.ok(!await ev('S118.voice["kin:elin"]?.quiet'));
        console.log('PASS night answer, no reveal, household saved and no premature change in the founder timeline');
      }else if(PART==='family'){
        await plan(/Grind grain/);
        await near(live+'.L.start');await page.waitForTimeout(400);await press(pad.Y);
        await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='The worn handle');
        await page.evaluate(()=>__padDown(3,true));
        await page.waitForTimeout(1600);await shot('open-stone');
        await page.waitForFunction(()=>document.querySelector('#lisunaNight nav')?.innerText.includes('Show me'),null,{timeout:50000});
        await page.evaluate(()=>__padDown(3,false));await page.waitForTimeout(300);
        const sharp=!!process.env.SHARP;
        await press(sharp?pad.RIGHT:pad.Y);
        await page.waitForFunction(()=>__fix111.ev('HH.shore18.state().lisuna.story?.prep16?.flags.ground'),null,{timeout:14000});
        assert.equal(await ev(prep+'.family.ralena'),sharp?-1:1);
        console.log('PASS work with Ralena and a saved answer');
      }else if(PART==='watch'){
        await plan(/Watch the ship/);
        await near(prep+'.watch');
        await page.waitForFunction(()=>document.querySelector('#lisunaNight h2')?.textContent==='Mission failed',null,{timeout:9000});
        assert.equal(await ev(prep+'.flags.watchFails'),1);
        await press(pad.A);await page.waitForTimeout(500);
        assert.ok(await ev('CB.crouch'));
        await ev('(()=>{const s=HH.shore18.state(),q=s.aulinai||s.land,x=q.x+25*q.sea[0]-P.x,z=q.z+25*q.sea[1]-P.z;P.yaw=c117Yaw(x,z);P.pitch=Math.atan2(SEA+5-P.y,Math.hypot(x,z))})()');
        await page.evaluate(()=>{__padDown(10,true);__padDown(11,true)});
        await page.waitForTimeout(400);
        await page.evaluate(()=>{__padDown(10,false);__padDown(11,false)});
        await page.waitForFunction(()=>__fix111.ev('HH.lisunaDays.live().story.prep16.intel.boats')===1,null,{timeout:8000});
        await shot('open-watch');
        const view=await J(`(()=>{
          const M=C117.q.find(x=>x.m==='caravel')?.M;
          if(!M)return null;
          const d=Math.hypot(M[12]-P.x,M[14]-P.z);
          return {d,far:C117.stage?.deck16?.far,aim:toScreen(M[12],M[13]+5,M[14]),crew:C117.cast.map(x=>x.who)}
        })()`);
        console.log('Hull at low detail',view);
        assert.ok(view?.aim&&view.d+10<view.far&&view.crew.includes('Samuel'));
        assert.equal(await ev('HH.shore18.state().lisuna.story.prep16.intel.boats'),1);
        console.log('PASS seen, retry, Eagle Eye, boat saved');
      }else if(PART==='hunt'){
        if(process.env.KIT){
          await near(live+'.L.start');await page.waitForTimeout(400);await press(pad.Y);
          await page.waitForSelector('#lisunaNight nav button',{timeout:7000});
          assert.match(await title(),/Al alba/);await press(pad.A);await page.waitForTimeout(500);
          assert.ok(await ev(prep+'.intel.translated'));
        }
        await near(prep+'.places.approach');await page.waitForTimeout(500);
        assert.equal(await ev('HH.islandNight.trace().stop'),'hunt16');
        if(!process.env.KIT)await shot('open-approach');
        await press(pad.Y);
        await page.waitForFunction(()=>__fix111.ev('HH.islandNight.trace()?.stop')==='ambush');
        if(process.env.KIT){
          await page.waitForTimeout(350);
          const trace='HH.firstEncounter.trace()';
          if(!await ev('CB.crouch'))await press(pad.B);
          assert.equal(await ev(trace+'.diversion'),'');
          await press(pad.Y);await page.waitForTimeout(950);
          console.log('diversion',await J(trace+'.diversion'),await ev(trace+'.distracted'));
          assert.equal(await ev(trace+'.diversion'),process.env.KIT);
          assert.ok(await ev(trace+'.distracted'));
          assert.equal(await ev(trace+'.state.bone'),'Lisuna');
          await shot('open-distraction');
          const subject=await J(`(()=>{
            const q=HH.firstEncounter.trace().state.places.centre;
            return {screen:toScreen(q.x,q.y+1,q.z),size:[innerWidth,innerHeight],x:P.x,y:P.y,z:P.z,q};
          })()`);
          console.log('subject',subject);
          assert.ok(await ev(`(()=>{
            const q=HH.firstEncounter.trace().state.places.centre;
            return !cityPlant1205({kind:'cardon',s:1,x:(P.x+q.x)/2,z:(P.z+q.z)/2})
          })()`),'the staged sightline must be clear of a full-height cardón');
          assert.ok(subject.screen&&subject.screen.every((v,i)=>v>subject.size[i]*.22&&v<subject.size[i]*.78));
        }
        console.log('PASS voluntary ambush');
      }
    }else if(PART==='wave'){
      await page.waitForSelector('#table16',{timeout:100000});
      await ev('HH.birthday16.advanceTo(239)');
      console.log('advancing',await J('HH.birthday16.trace()'));
      await page.waitForSelector('#lisunaNight nav button',{timeout:40000});
      const nowOn=()=>page.evaluate(()=>({on:document.querySelector('#lisunaNight [aria-current=true]')?.textContent||'',all:[...document.querySelectorAll('#lisunaNight nav button')].map(b=>b.textContent),said:document.querySelector('#lisunaNight p')?.textContent||''}));
      for(const re of [/Wrap half/,/Pass the bowl/,/Keep the lamp/]){
        try{await page.waitForFunction(re=>new RegExp(re).test(document.querySelector('#lisunaNight [aria-current=true]')?.textContent),re.source,{timeout:30000})}   // a page turns in its own time
        catch(e){console.log('waiting for',re.source,'and seeing',await nowOn());await shot('supper-end-stuck');throw e}
        // The first A may only bring the answers up sooner (055zzzzzzl); a player presses again.
        let n=0;do{await press(pad.A);n++;await page.waitForTimeout(900)}while(n<6&&re.test((await nowOn()).on));
        console.log('PASS',re.source,'chosen,',n,n>1?'presses':'press');
      }
      const tr=()=>J('HH.islandNight.trace()');
      const at=async(t,name)=>{
        await page.waitForFunction(k=>__fix111.ev('HH.islandNight.trace().reveal')>=k,t,{timeout:35000});
        await shot('wave-'+name);
        const v=await tr();console.log(name,v.reveal,v.runner,v.halt.camera);
        assert.equal(await ev('C117.cast.some(a=>a.who==="Aulinai")'),true);
      };
      await at(1.71,'trees');await at(3.49,'hand');await at(6.12,'eyes');
      const start=await ev('[P.x,P.y,P.z,P.yaw,P.pitch]');
      await page.waitForFunction(()=>!!__fix111.ev('HH.islandNight.marker'));
      assert.deepEqual(await ev('[P.x,P.y,P.z,P.yaw,P.pitch]'),start);
      await pad.axis(page,1,-1);
      await page.waitForFunction(p=>__fix111.ev('Math.hypot(P.vx,P.vz)')>1);
      await page.waitForTimeout(600);
      await pad.axis(page,1,0);
      const end=await ev('[P.x,P.z]');
      assert.ok(Math.hypot(end[0]-start[0],end[1]-start[2])>.4);
      console.log('PASS distant figure, greeting, eye line and stick movement',start,end);
      if(process.env.LEAD==='1'){
        // Jessie, 21 Dec: Lisuna must never catch Aulinai on the way. Sprint at her, cutting
        // every corner, then stand still and see that she waits and looks back.
        const lead=()=>J('HH.islandNight.trace().lead');
        // Steer along her path a few steps ahead, the way a player follows the compass.
        const aim=()=>ev('(()=>{const n=HH.islandNight.trace().near,q=n[n.length-1];if(q)P.yaw=c117Yaw(q.x-P.x,q.z-P.z);return 1})()');
        let near=Infinity,top=0,own=0,samples=0;
        const run=async ms=>{
          await pad.axis(page,1,-1);
          for(const until=Date.now()+ms;Date.now()<until;){
            await aim();const l=await lead();
            if(samples===8)console.log('running',await J('({sprint:P.sprint,crouch:CB.crouch,stam:P.stam,mz:inp.mz,v:Math.hypot(P.vx,P.vz)})'));
            if(l.lost||l.done)break;
            // Stuck on a step: jump, then the Y step-past, as a player would.
            const st=await ev('HH.islandNight.trace().stuck');
            if(st>1&&st<2.4)await press(pad.A);else if(st>2.6)await pad.press(page,pad.Y,300);
            near=Math.min(near,l.gap);top=Math.max(top,l.v);own=Math.max(own,await ev('Math.hypot(P.vx,P.vz)'));samples++;
            await page.waitForTimeout(90);
          }
          await pad.axis(page,1,0);
        };
        await run(2600);await shot('lead-sprint');
        console.log('sprint',{near:+near.toFixed(2),top:+top.toFixed(2),own:+own.toFixed(2),samples},await lead());
        console.log('sprint state',await J('({sprint:P.sprint,crouch:CB.crouch,stam:P.stam,mz:inp.mz,water:P.inWater,creative:isCreative()})'));
        for(let i=0;i<40;i++){const l=await lead();if(l.lost||l.done||l.v<.3)break;await page.waitForTimeout(250)}
        await page.waitForTimeout(1500);
        const wait=await lead();console.log('stood still',wait);
        assert.equal(wait.lost,false,'standing still does not lose her');
        if(!wait.done){assert.ok(wait.v<.5,'she waits for Lisuna');assert.ok(wait.gap<17)}
        await shot('lead-waits');
        await run(70000);
        console.log('to the end',{near:+near.toFixed(2),top:+top.toFixed(2),own:+own.toFixed(2),samples},await lead());
        assert.ok(samples>10,'the chase was sampled');
        assert.ok(near>=3.2,'Lisuna never caught Aulinai on the way: '+near.toFixed(2)+' m');
        assert.ok(own>3.5,'Lisuna ran: '+own.toFixed(2)+' m/s (hunger and body cap the sprint)');
        assert.ok(top>=own*.95,'she keeps pace with a sprint when pressed');
        await pad.axis(page,1,-1);
        for(let i=0;i<200&&!(await lead()).lost;i++){
          const l=await lead();if(l.done&&l.gap<3.1)break;await aim();
          const st=await ev('HH.islandNight.trace().stuck');
          if(st>1&&st<2.4)await press(pad.A);else if(st>2.6)await pad.press(page,pad.Y,300);
          await page.waitForTimeout(120);
        }
        await pad.axis(page,1,0);
        const last=await lead();console.log('meeting',last);
        assert.equal(last.lost,false,'she was not lost');
        assert.ok(last.done&&last.gap<3.2,'Lisuna reached her where she stopped');
        await page.waitForTimeout(1500);await shot('lead-meet');
        // Jessie, 25 Dec 2026: "I like the you cut it line add it to the script". The only words Aulinai gets out.
        const says=()=>page.locator('#lisunaNight p').textContent();
        // The page is acted, not printed (captions are only what somebody says), so it is read where the scene keeps it.
        await page.waitForFunction(()=>/rope round her other arm/.test(__fix111.ev('HH.acted16&&HH.acted16.page||""')),null,{timeout:40000});
        await page.waitForFunction(()=>[...document.querySelectorAll('#lisunaNight nav button')].map(b=>b.textContent).join()==='Hold still.',null,{timeout:40000});
        // The answer counts once the scene has been played; a press just as it comes up is let go by.
        for(let i=0;i<30&&await ev("/^Hold still|holding still|rope round her other arm/.test(HH.acted16.page||'')");i++){if(await page.isVisible('#lisunaNight nav')){await page.waitForTimeout(700);await press(pad.A)}await page.waitForTimeout(900)}
        await page.waitForFunction(()=>/“You cut it\.”/.test(document.querySelector('#lisunaNight p')?.textContent),null,{timeout:40000});
        assert.equal(await page.locator('#lisunaNight small').textContent(),'Aulinai');console.log('she says',await says());
        assert.match(await page.locator('#lisunaNight nav button').first().textContent(),/Put the bread where she can reach it/);
        await page.waitForTimeout(1200);await shot('lead-you-cut-it');
        console.log('PASS Aulinai stays ahead: closest '+near.toFixed(2)+' m, her top '+top.toFixed(2)+' m/s, Lisuna '+own.toFixed(2)+' m/s');
      }
    }else if(PART==='memory'){
      await page.waitForSelector('#lisunaNight nav button',{timeout:40000});
      const saved=await J('HH.shore18.state().lisuna');
      assert.equal(saved.leg,'supperReply16');
      assert.equal(saved.story.ralena16,process.env.RESIST==='1'?'fought':'yielded');
      assert.equal(saved.story.supperReply16,process.env.RESIST==='1'?'sharp':'kind');
      console.log('PASS the checkpoint retains both perspectives');
    }else if(PART==='voices'){
      // Jessie, 23 Dec: hook up the supper voices (055zzzzy). Each line is heard in its own recorded take, the caption
      // holds for it, mouths follow it, talking over a line fades it, a hidden tab stops it, and Ralena breathes after
      // the memory before she refuses. After the table: her line, Lisuna's two answers and the knock's question.
      await page.waitForSelector('#table16');await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().time')>0,null,{timeout:90000}); /* the first drawn frame: a slow machine takes its time */
      await page.evaluate(()=>{window.__hold(true);const g=document.querySelector('canvas#c,canvas').getContext('webgl2'),px=new Uint8Array(4);for(let k=0;k<4;k++){window.__origRender();if(g)g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}window.__hold(false)});
      const meal=()=>J('HH.birthday16.trace()'),vo=async()=>(await meal()).voice,cap=()=>page.locator('#table16 span').textContent();
      const until=async(js,ms=20000)=>page.waitForFunction(js=>!!__fix111.ev(js),js,{timeout:ms});
      assert.ok(await ev('!!HH.supperVoice16&&HH.supperVoice16.takes.filter(t=>/_supper_|_breath_|_ravine_/.test(t[1])).length===59'),'57 supper takes and 2 at the ravine');
      assert.deepEqual(await J('HH.birthday16.script.filter(l=>l[1]===4).slice(0,4).map(l=>l[0])'),[16,23,51,62.5],'Lisuna moved to 16 s and 62.5 s');
      await until('HH.birthday16.trace().voice.cur==="ivo_supper_01"&&HH.birthday16.trace().voice.playing',30000);
      console.log('PASS Ivo heard in his own take',await vo());
      // The harness draws only on request (__paint): the mouth is set as the table is drawn, so draw while he talks.
      const mouthOf=async(i,n)=>{let j=0;for(let k=0;k<n;k++){await paint();j=Math.max(j,await ev('HH.birthday16.eyes.state.eyes['+i+'].jaw||0'))}return j};
      await until('HH.birthday16.trace().voice.cur==="ivo_supper_02"&&HH.birthday16.trace().voice.playing',30000);
      // "I cut eight…" (7.16 s) holds past its old caption time (4.3 s).
      let m=await meal();
      assert.ok(m.who===2&&m.until-m.time>6.4,'caption held for the take: '+(m.until-m.time).toFixed(2));
      assert.match(await cap(),/I cut eight/);
      let j=await mouthOf(2,3);
      assert.ok(j>.15,'Ivo’s mouth follows his voice: '+j.toFixed(2)+' '+JSON.stringify(await vo()));
      await shot('voices-ivo');
      console.log('PASS Ivo’s mouth follows his take',j.toFixed(2));
      // Lisuna answers at 16 s, not over it.
      await until('HH.supperVoice16.state.said.some(x=>x.startsWith("lisuna_supper_01@"))',20000);
      const at=async n=>+(await J('HH.supperVoice16.state.said.find(x=>x.startsWith("'+n+'@"))')).split('@')[1];
      const t16=await at('lisuna_supper_01'),t9=await at('ivo_supper_02');
      // The harness paints slowly (a frame can take a second or two here), so allow for one long frame.
      assert.ok(t16>=15.95&&t16>=t9+7.1&&t16<t9+14,'Lisuna at 16 s, after Ivo’s take: '+t9+' '+t16);
      console.log('PASS the caption holds for the take; Lisuna waits to 16 s',t16.toFixed(2),await J('HH.supperVoice16.state.said'));
      // Talk over the next line on the pad: it fades and Ralena answers in her take, caption held for 6.5 s.
      // Not while everybody looks at Dara's hands: nobody can be spoken to then. The button says when she can.
      await until('(t=>t.voice.playing&&t.who!==0&&t.who!==-1&&t.focus===0)(HH.birthday16.trace())&&(b=>b&&!b.hidden&&!b.disabled)(document.querySelector("#table16 button"))',60000);
      const faded=(await vo()).faded;console.log('talking over',(await vo()).cur);
      await press(pad.A);
      await until('HH.birthday16.trace().voice.cur==="ralena_supper_11"',4000);
      m=await meal();
      assert.ok(m.voice.faded>faded,'Dara faded');assert.ok(m.until-m.time>5.9,'caption held for the take: '+(m.until-m.time).toFixed(2));
      await until('HH.birthday16.trace().voice.playing',6000);
      j=await mouthOf(0,4);
      assert.ok(j>.12,'Ralena’s mouth: '+j.toFixed(2));
      await shot('voices-ralena-reply');
      console.log('PASS talking over a line fades it; Ralena answers in her take',j.toFixed(2));
      // A hidden tab stops the voice; back, it picks up where it was.
      const cut=(await vo()).cut;
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
      assert.equal((await vo()).playing,false,'silent while hidden');
      await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
      await until('HH.birthday16.trace().voice.playing',4000);
      assert.ok((await vo()).cut>cut,'resumed from the same place');
      console.log('PASS hidden tab: stops, then resumes mid-take');
      // On to the question, the silence and the memory; hold Y to skip the memory.
      await ev('HH.birthday16.advanceTo(214.5)');
      await until('HH.birthday16.trace().voice.cur==="lisuna_supper_12"',20000);
      console.log('question',(await meal()).time);
      await until('HH.birthday16.trace().inside',30000);
      await page.waitForTimeout(400);
      assert.equal((await vo()).playing,false,'nothing plays in the memory from the table');
      assert.equal((await vo()).cur,'','and nothing is waiting to');
      await page.evaluate(()=>__padDown(3,true));
      await until('!HH.birthday16.trace().inside',30000);
      await page.evaluate(()=>__padDown(3,false));
      await until('HH.birthday16.trace().voice.breath===1',4000);
      m=await meal();
      assert.equal(m.voice.cur,'ralena_breath_after_01');assert.ok(m.voice.holding,'the room holds for her breath');
      const held0=m.time;await page.waitForTimeout(1500);
      m=await meal();assert.ok(Math.abs(m.time-held0)<.05,'supper clock held: '+held0+' '+m.time);
      await shot('voices-breath');
      await until('/Enough, Lisuna/.test(document.querySelector("#table16 span")?.textContent||"")',12000);
      m=await meal();assert.equal(m.voice.cur,'ralena_supper_08');assert.ok(m.voice.held>1.5,'held '+m.voice.held.toFixed(2));
      console.log('PASS Ralena breathes, the room waits, then "Enough, Lisuna."',m.voice.held.toFixed(2));
      await until('HH.birthday16.trace().voice.cur==="ralena_supper_07"',20000);
      await until('HH.birthday16.trace().answering',30000);
      await press(pad.Y);
      await until('HH.birthday16.trace().voice.cur==="lisuna_supper_13"',4000);
      console.log('PASS "He left us." and Lisuna’s answer, "Ena, inu."');
      // After the table.
      await page.waitForSelector('#lisunaNight nav button',{timeout:40000});
      // The page is acted and said before its answers come up, so each take is looked for among those that were started.
      let played=(await J('HH.supperVoice16.state')).played;const heard=async t=>{await until('HH.supperVoice16.state.lastAfter==="'+t+'"||HH.supperVoice16.state.said.some(x=>x.split("@")[0]==="'+t+'")',30000);await until('HH.supperVoice16.state.played>='+played,8000);console.log('heard',t,played=(await J('HH.supperVoice16.state')).played)};
      await heard('ralena_supper_09');
      await shot('voices-after');
      for(const [re,take] of [[/Wrap half/,'lisuna_supper_15'],[/Pass the bowl/,'ralena_supper_10'],[/Keep the lamp/,'lisuna_supper_17']]){
        await page.waitForFunction(r=>new RegExp(r).test(document.querySelector('#lisunaNight:not([hidden]) nav:not([hidden]) [aria-current=true]')?.textContent||''),re.source,{timeout:60000});await page.waitForTimeout(600);
        await press(pad.A);
        await heard(take);
      }
      // The ravine lines, as their pages open (recognition() in 055zzz6 passes the page text the same way).
      for(const [text,take] of [['“You remember.”\n\nTwo soft taps answer. Then she runs.','lisuna_ravine_remember_01'],
        ['“Aulinai, wait. I’m not afraid of you.”\n\nShe flinches at my voice.','lisuna_ravine_wait_01']]){
        await page.evaluate(t=>__fix111.ev('HH.supperVoice16.scene('+JSON.stringify(t)+')'),text);
        await until('HH.supperVoice16.trace().after==="'+take+'"&&HH.supperVoice16.trace().afterPlaying',6000);
        console.log('heard',take);
      }
      const K=await J('["kesamolu","mavisel","vikakaavi","theiru","temulo"].map(w=>LEX72.has(w))');
      assert.deepEqual(K,[true,true,true,true,true],'the supper words are in the Keilan dictionary');
      const V=await J('HH.supperVoice16.trace()');
      assert.equal(V.error,'');assert.ok(V.buffers<=12,'at most 12 decoded: '+V.buffers);
      console.log('PASS after the table: Ralena 09, Lisuna 15, Ralena 10, Lisuna 17; Keilan words; decoded',V.buffers,'played',V.played);
    }else if(PART==='skip'){
      // Jessie, 20 Dec: hold Y to skip the supper to the memory, and again to skip the memory; 28 Dec: four seconds, not ten.
      await page.waitForSelector('#table16');await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().time')>0,null,{timeout:90000}); /* the first drawn frame: a slow machine takes its time */
      const meal=()=>J('HH.birthday16.trace()'),hint=()=>page.locator('#table16 b').innerText();
      const hold=async ms=>{await page.evaluate(()=>__padDown(3,true));await page.waitForTimeout(ms);await page.evaluate(()=>__padDown(3,false));await page.waitForTimeout(400)};
      await page.waitForTimeout(1200);
      assert.match(await hint(),/^Hold Y · Skip supper/);
      await hold(2000);
      let m=await meal();
      assert.ok(!m.inside&&!m.asked&&!m.skipped,'a 2 s hold skips nothing');
      assert.match(await page.locator('#table16 > button').innerText(),/Listening to Ralena/);
      console.log('PASS a short hold talks to Ralena and skips nothing',m.time.toFixed(1));
      /* the longest hold the game counted before it cut, in its own seconds */
      await page.evaluate(()=>{window.held16=0;window.heldTimer16=setInterval(()=>{held16=Math.max(held16,__fix111.ev('HH.birthday16.trace().held'))},20)});
      await page.evaluate(()=>__padDown(3,true));
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().held')>1.2,null,{timeout:20000});
      await shot('skip-hold');
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:20000});
      m=await meal();
      assert.ok(m.inside&&m.asked&&m.skipped,'a 4 s hold cuts to the memory');
      const longest=await page.evaluate(()=>{clearInterval(heldTimer16);return held16});assert.ok(longest>3&&longest<4,'it cuts at four seconds: '+longest);
      console.log('PASS a 4 s hold of Y skips the supper to Ralena’s memory',m.time,'longest hold counted',longest.toFixed(2));
      await page.waitForTimeout(2500);
      assert.ok((await meal()).inside,'still holding from the supper does not also skip the memory');
      await page.evaluate(()=>__padDown(3,false));await page.waitForTimeout(500);
      assert.match(await hint(),/^Hold Y · Skip memory/);
      await shot('skip-memory');
      console.log('PASS the memory needs its own hold');
      await page.evaluate(()=>__padDown(3,true));
      await page.waitForFunction(()=>!__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:20000});
      await page.evaluate(()=>__padDown(3,false));
      m=await meal();
      assert.ok(!m.inside&&m.memory.index>=0,'back at the table');
      await page.waitForFunction(()=>/Enough, Lisuna/.test(document.querySelector('#table16 span')?.textContent||''),null,{timeout:8000});
      assert.ok(!(await page.locator('#table16 b').isVisible()),'no skip offered after the memory');
      await shot('skip-back');
      console.log('PASS a second hold skips the memory, and Ralena refuses at the table');
    }else if(PART==='birthday'){
      await page.waitForSelector('#table16');await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().time')>0,null,{timeout:90000}); /* the first drawn frame: a slow machine takes its time */
      const meal=()=>J('HH.birthday16.trace()');
      await page.evaluate(()=>{
        window.heard16=[];
        new MutationObserver(()=>{const text=document.querySelector('#table16 span')?.textContent;if(text)heard16.push(text)}).observe(document.querySelector('#table16 span'),{childList:true});
      });
      await page.waitForTimeout(1200);
      console.log('seat',await meal(),await ev('HH.shore18.state().route.length'));
      assert.equal((await meal()).focus,0);
      assert.match(await page.locator('#table16 > button').innerText(),/^Y\s*·\s*Talk to Ralena/);
      // Withhold visual polls. Tap entirely between paints, no timeline jump.
      /* the pause menu (055zzzzx) made poll an accessor that wraps whatever is set, so setting it back into itself called itself for ever: stand in for the accessor */await ev('window.originalPoll16=Object.getOwnPropertyDescriptor(lisunaOpening,"poll");{const f=lisunaOpening.poll;Object.defineProperty(lisunaOpening,"poll",{configurable:true,writable:true,value:only=>{if(only)f(true)}})}');
      const before=(await meal()).time;
      await page.evaluate(()=>__padDown(0,true));
      await page.waitForTimeout(110);
      await page.evaluate(()=>__padDown(0,false));
      await page.waitForTimeout(520);
      assert.ok((await meal()).time-before>.45,'visible supper clock during slow paint');
      assert.match(await page.locator('#table16 > button').innerText(),/Listening to Ralena/);
      await ev('Object.defineProperty(lisunaOpening,"poll",originalPoll16)');
      console.log('PASS A between paints, reply and clock');
      assert.match(await page.locator('#table16 span').textContent(),/edge/);
      await shot('birthday-table');
      if(ios){
        // PHONEFACE16: the guests at arm's length get close-up faces on the phone, not the .48 crowd mesh.
        await page.waitForFunction(()=>__fix111.ev('HH.phoneFaces16.closeKeys()')>=4,null,{timeout:60000});
        await shot('birthday-faces');
        console.log('PASS phone guests use close faces',await J('HH.phoneFaces16.closeKeys()'));
      }
      // Look at each guest and speak without waiting for another reply to expire.
      for(const [index,axis,name,line] of [[1,-.65,'Asha',/thread/],[3,.65,'Dara',/honey/],[2,.65,'Ivo',/down low/]]){
        // a slow machine draws so few frames that a full push swings past a guest between two of them: come back slower, as a player would
        for(const push of [axis,-axis*.5,axis*.35,-axis*.25]){
          await pad.axis(page,2,push);
          if(await page.waitForFunction(i=>__fix111.ev('HH.birthday16.trace().focus')===i,index,{timeout:push===axis?6000:14000}).then(()=>true,()=>false))break;
          console.log('past',name,await meal().then(m=>({focus:m.focus,pan:m.pan,time:m.time})));
        }
        assert.equal((await meal()).focus,index,'looking at '+name);
        await pad.axis(page,2,0);
        await press(pad.Y);
        assert.match(await page.locator('#table16 span').textContent(),line);
        assert.equal(await page.locator('#table16 > button').innerText(),'Listening to '+name);
        console.log('PASS Y',name);
      }
      await pad.axis(page,2,-.65);
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().pan')>-.04);
      await pad.axis(page,2,0);
      await page.evaluate(()=>__padAxis(3,1));
      await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().focus')===4);
      await page.evaluate(()=>__padAxis(3,0));
      assert.match(await page.locator('#table16 > button').innerText(),/^Y\s*·\s*Eat/);
      await press(pad.Y);
      assert.equal((await meal()).taken,1);
      await shot('birthday-bread');
      {
        // Eyes at the table: the guests' heads follow their eyes to whoever is talking.
        // Draw 12 frames (the harness paints on request): each head ends near where its eyes went (glances and new lines move the target, so most, not all).
        const eyes=await page.evaluate(async()=>{const E=HH.birthday16.eyes.state,rows=[];
          for(let k=0;k<12;k++){window.__paint=true;for(let w=0;w<900&&window.__paint;w++)await new Promise(r=>setTimeout(r,50));const t=HH.birthday16.trace();rows.push({frames:E.frames,who:t.who,time:+t.time.toFixed(2),look:[...E.look].map(v=>+v.toFixed(2)),want:[...E.want].map(v=>+v.toFixed(2))})}
          return {rows,err:E.err}});
        for(const r of eyes.rows)console.log('eyes at the table',JSON.stringify(r));
        assert.equal(eyes.err,null);
        let near=0,all=0,turned=0;
        for(const r of eyes.rows.slice(4))for(let i=0;i<4;i++){all++;if(Math.abs(r.look[i]-r.want[i])<.2)near++;if(Math.abs(r.look[i])>.15)turned++;
          assert.ok(Number.isFinite(r.look[i])&&Math.abs(r.look[i])<=.86,'head turns stay in range')}
        const first=eyes.rows[0],last=eyes.rows[eyes.rows.length-1];
        assert.ok(last.frames>=first.frames+10,'the table is drawn while we watch: '+(last.frames-first.frames)+' frames');
        const moved=first.look.some((v,i)=>Math.abs(v-last.look[i])>.02)||first.look.every((v,i)=>Math.abs(v-first.want[i])<.05);
        assert.ok(moved,'heads move toward their targets');
        assert.ok(near/all>.6&&turned>0,'heads follow the eyes: '+near+'/'+all+' near their target, '+turned+' turned');
      }
      if(!process.env.TABLE_ONLY){
        await page.evaluate(()=>__padAxis(3,-.55));
        await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().pitch')>-.08);
        await page.evaluate(()=>__padAxis(3,0));
        await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:242000});
        assert.equal((await meal()).time,223.82);
        console.log('PASS automatic memory without advancing the supper clock');
        await page.waitForFunction(()=>window.heard16.some(s=>s.includes('He left us.')),null,{timeout:115000});
        const memory=(await meal()).memory;
        assert.equal(memory.index,7);assert.equal(memory.spoken,127);assert.equal(memory.error,'');
        await shot('birthday-ralena');
        await page.waitForSelector('#lisunaNight nav button',{timeout:90000});
        const t=await meal();assert.ok(t.finished&&t.time>=240&&t.time<252);
        assert.equal(await page.isVisible('#table16'),false);
        assert.match(await page.locator('#lisunaNight nav').innerText(),/Wrap half/);
        assert.ok(await page.evaluate(()=>heard16.some(s=>s.includes('father look like'))));
        console.log('PASS birthday, interaction, Father and original choice',t);
      }
    }else if(PART==='village'){
      await page.waitForTimeout(1900);
      // Let the initial skin registration finish remeshing the old block faces.
      await paint();
      await page.waitForTimeout(800);
      await shot('cliff-watch');
      const v=await J(`(()=>{
        let gaps=0,treads=0,exposed=0;
        for(const h of VALE63.structures){
          valeSteps16(h,(x,y,z)=>{
            treads++;
            if(!skinCells.has(IDX(x,y,z))||!solidAt(x,y,z))exposed++;
          });
          for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
            if(Math.hypot(i,j)>5)continue;
            const x=h.x+MID81+i,z=h.z+MID81+j;
            if(get(x,h.y,z)===AIR||get(x,h.y-1,z)===AIR)gaps++;
          }
        }
        const eye=cinematicFrame69();
        return {gaps,treads,exposed,levels:VALE63.structures.map(h=>h.y),offset:Math.hypot(eye.x-P.x,eye.z-P.z),
          height:eye.y-P.y,body:C117.cast.find(a=>a.eyes16)?.who,gl:gl.getError()};
      })()`);
      console.log('Cliff Watch',v);
      assert.equal(v.gaps,0);
      assert.equal(v.exposed,0);
      if(process.env.ISLAND_SEED==='905357006')assert.ok(v.treads>0);
      assert.ok(new Set(v.levels).size>=2);
      assert.ok(v.offset<.25&&v.height>1.1&&v.height<1.6);
      assert.equal(v.body,'Lisuna');assert.equal(v.gl,0);
      assert.equal(await page.isVisible('#chev837'),false);
      assert.equal(await page.isVisible('#qg837'),false);
      assert.equal(await page.isVisible('#compass837'),true);
      if(process.env.BANKS){
        // Move only the inspection lens. Return to the original eye and play to Asha.
        const views=await J(`(()=>{
          const houses=VALE63.structures,frame=cinematicFrame69,shot=c117Shot(),act=shot.act117;
          window.bankView=null;cinematicFrame69=()=>window.bankView||frame();
          shot.act117=()=>({...act(),tod:.357,rain:0,fog:.04});
          window.endBanks=()=>{shot.act117=act;cinematicFrame69=frame};
          return houses.map((h,i)=>{
            const cx=h.x+MID81+.5,cz=h.z+MID81+.5;
            let score=-Infinity,cam=null;
            for(let k=-14;k<=14;k++){
              const a=k*Math.PI/16,x=cx+Math.sin(a)*14,z=cz+Math.cos(a)*14,y=c117Gy(x,z)+1.36;
              if(!Number.isFinite(y)||cameraBlocked63(x,y,z)||lisunaTrunkBetween(x,z,cx,cz))continue;
              if(houses.some(other=>h!==other&&Math.hypot(x-other.x-MID81-.5,z-other.z-MID81-.5)<7))continue;
              const drop=h.y+2.36-y;
              const grade=Math.min(drop,4)-Math.max(0,drop-4)+Math.cos(a)*2+Math.min(0,lisunaLensRoom(x,y,z))*4;
              if(grade>score){score=grade;cam={x,y,z,yaw:c117Yaw(cx-x,cz-z),pitch:Math.atan2(h.y+2-y,12)}}
            }
            return {cx,cz,g:h.y,score,cam,i,broken:h.broken81};
          });
        })()`);
        console.log('downhill',JSON.stringify(views));
        const angles=views.filter(v=>v.cam&&!v.broken).sort((a,b)=>b.score-a.score);
        assert.ok(angles.length);
        for(const v of angles.slice(0,Number(process.env.BANKS))){
          await page.evaluate(cam=>window.bankView=cam,v.cam);
          await shot('bank-'+v.i);
          assert.equal(await ev('gl.getError()'),0);
        }
        await page.evaluate(()=>window.endBanks());
      }
      // Make the player look off the path. A gentle push must keep that
      // heading past the old 450 ms weave threshold, even with stick noise.
      const start=await J('[P.x,P.z,P.yaw]');
      await pad.axis(page,2,.65);
      await page.waitForFunction(y=>Math.abs(__fix111.ev('P.yaw')-y)>.26,start[2]);
      await pad.axis(page,2,0);
      const yaw=await ev('P.yaw');
      await page.evaluate(()=>{__padAxis(0,.06);__padAxis(1,-.63)});
      let cross=0;
      for(let i=0;i<12;i++){
        await page.waitForTimeout(90);
        const [x,z,a,mx,jump]=await ev('[P.x,P.z,P.yaw,inp.mx,inp.jump]');
        assert.equal(a,yaw);assert.equal(mx,0);assert.ok(!jump);
        cross=Math.max(cross,Math.abs((x-start[0])*Math.cos(yaw)-(z-start[1])*Math.sin(yaw)));
      }
      await page.evaluate(()=>{__padAxis(0,0);__padAxis(1,0)});
      const distance=await ev('Math.hypot(P.x-'+start[0]+',P.z-'+start[1]+')');
      console.log('held heading', {yaw,cross,distance});
      assert.ok(distance>.12&&cross<.025);
      await travel();
      assert.match(await title(),/A broken thread/);
    }else if(PART==='bite'){
      await travel({stick:-1});
      console.log('scene',await title());
      assert.match(await title(),/The peg \/ Lisuna/);
      await page.waitForTimeout(1200);
      const c1=await cine();console.log('push 1',c1.push,c1.scene);
      assert.equal(c1.scene.decide,true,'the bite is a decision');
      assert.ok(c1.holds>=1,'the arm is a held choice');
      await shot('cine-peg');
      // Down to the arm. A tap starts it and the release stops it: nothing happens.
      await press(pad.DOWN);
      assert.match(await page.locator('#lisunaNight [aria-current=true]').textContent(),/Put your arm/);
      await press(pad.A);await page.waitForTimeout(400);
      assert.match(await title(),/The peg \/ Lisuna/,'a tap does not commit');
      assert.equal(await ev('HH.lisunaDays.live().story.asha'),null);
      const c2=await cine();console.log('push 2',c2.push);
      assert.ok(c2.push>c1.push,'the camera keeps pushing in while she decides');
      // Hold it: the bar fills, then the bite.
      await page.evaluate(()=>__padDown(0,true));
      await page.waitForFunction(()=>parseFloat(document.querySelector('#lisunaNight button.hold16')?.style.getPropertyValue('--hold')||0)>.3,null,{timeout:30000});
      await shot('cine-hold');
      await page.waitForFunction(()=>/The peg/.test(document.querySelector('#lisunaNight h2')?.textContent)&&/Oren/.test(document.querySelector('#lisunaNight small')?.textContent),null,{timeout:60000});
      const c3=await cine();console.log('after the hold',await title(),c3);
      assert.equal(await ev('HH.lisunaDays.live().story.asha'),'lisuna','holding A puts her arm between them');
      assert.ok(c3.inner.includes('bite'),'the bite is heard from inside');
      assert.equal(c3.ducked,true,'the island drops away');
      assert.equal(await ev('HH.islandNight.active&&!!document.querySelector("#lisunaNight")'),true);
      await page.evaluate(()=>__padDown(0,false));
      await shot('cine-bite');
      // Lisuna's body (055zzzzi): her hands shake and she holds the bitten arm; the rope yanks Oswin back (055zzzc).
      const after=await J('AFTER16.debug()');console.log('after the bite',after);
      assert.ok(after.shake>.5&&after.why==='attack','her hands shake after the attack');
      assert.equal(after.bitten,true,'she holds the bitten arm');
      assert.equal(after.err,null);
      await page.waitForTimeout(1400);await paint();await shot('cine-yank');
      // The held A must not also take the next choice.
      assert.match(await title(),/The peg \/ Oren/,'the held button does not skip the next scene');
      await page.waitForFunction(()=>!__fix111.ev('HH.lisunaCinema.debug().ducked'),null,{timeout:30000});
      console.log('PASS the bite: decision push, a tap is not enough, the hold commits, the island drops away and comes back');
    }
    if(PART==='strand'){
      const site=await J('HH.shore18.state().aulinai');console.log('strand site',site&&[site.x,site.z]);
      assert.ok(site,'the first strand has a site');
      // The walk across the island is not the subject here: stand a few metres up the sand from her, facing her.
      const placed=await J(`(()=>{const s=HH.shore18.state().aulinai,x=s.x+.5,z=s.z+.5,gy=c117Gy(x,z);let best=null,why=[];
        for(const r of [3.2,2.5,3.8])for(let i=0;i<16&&!best;i++){const a=i*Math.PI/8,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,py=c117Gy(px,pz);
          const wet=typeof waterAt==='function'&&waterAt(px,py+.1,pz),los=lawLOS(px,py+1.4,pz,x,gy+.3,z);
          if(!wet&&Math.abs(py-gy)<1.6&&los)best=[px,py,pz];else if(why.length<4)why.push([r,i,+py.toFixed(2),wet,los])}
        if(best){P.x=best[0];P.y=best[1]+.05;P.z=best[2];P.vx=P.vy=P.vz=0;P.yaw=c117Yaw(x-P.x,z-P.z)}
        return {ok:!!best,at:best&&best.map(v=>+v.toFixed(2)),site:[x,+gy.toFixed(2),z],sea:SEA,why}})()`);
      console.log('placed by her',JSON.stringify(placed));
      assert.ok(placed.ok,'a dry place by her with a clear view');
      await page.waitForTimeout(1500);
      console.log('after',JSON.stringify(await J(`(()=>{const s=HH.shore18.state().aulinai;return {d:+Math.hypot(P.x-s.x-.5,P.z-s.z-.5).toFixed(2),stop:HH.islandNight.trace()?.stop,strand:HH.lisunaDays.live()?.story?.strand}})()`)));
      await page.waitForSelector('#lisunaNight:not([hidden])',{timeout:60000});
      console.log('scene',await title());
      // Her other arm first: the braid Lisuna cut the day Aulinai went missing (Jessie, 25 Dec 2026)
      const page1=await page.locator('#lisunaNight [aria-current=true]').textContent();
      assert.match(page1,/Turn her other hand over/);await shot('cine-strand-cord');await press(pad.A);
      await page.waitForFunction(()=>/It’s mine\. I cut it in the woods/.test(document.querySelector('#lisunaNight p')?.textContent),null,{timeout:30000});
      assert.equal(await ev('HH.lisunaDays.live().story.strandBraid'),true);
      const first=await page.locator('#lisunaNight [aria-current=true]').textContent();console.log('first choice',first);
      assert.match(first,/Tap twice on the stone/,'the old signal is offered');
      await shot('cine-strand');
      const coast=await J(`(()=>{
        let pale=0,black=0,shoal=0;
        for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){
          const g=g119At(x,z),h=terrainHeights[x+z*SX];
          if(!g)continue;
          if(h<SEA&&g.shell>.5)shoal++;
          if(h>=SEA&&Math.max(g.sand,g.black)>.5){
            if(g.shell>.5)pale++;
            if(!g.shell)black++;
          }
        }
        return {pale,black,shoal,linked:G119.linked,error:G119.err,pitch:cinematicFrame69()?.pitch};
      })()`);
      console.log('1495 coast',coast);
      assert.ok(coast.linked&&!coast.error);
      // Jessie, 23 Dec 2026: "Remember it's black sand". No pale beach is left on the island.
      assert.ok(coast.black>0&&coast.pale===0,'black sand on every beach');
      assert.ok(Math.abs(coast.pitch)<.95,'the lens must see the actors across the slope');
      await press(pad.A);
      await page.waitForFunction(()=>/Nothing answers/.test(document.querySelector('#lisunaNight p')?.textContent),null,{timeout:30000});
      assert.equal(await ev('HH.lisunaDays.live().story.strandKnock'),true);
      const opts=await page.locator('#lisunaNight nav button').allTextContents();console.log('then',opts);
      assert.deepEqual(opts.map(t=>t.slice(0,9)),['Cover her','Sit with '],'and then only the cape or the tide');
      await shot('cine-no-answer');
      console.log('PASS the strand: the knock is offered once and nothing answers');
    }
    if(PART==='hold'){
      await travel({stick:-.8});
      console.log('scene',await title());
      assert.match(await title(),/The ferry knot \/ Dara/);
      await page.waitForTimeout(800);
      const c0=await cine();console.log('at the door',c0.scene);
      assert.equal(c0.scene.hold,null,'no hold on her opening line');
      await shot('cine-dara');
      await press(pad.DOWN);
      assert.match(await page.locator('#lisunaNight [aria-current=true]').textContent(),/He asked for you/);
      await press(pad.A);
      await page.waitForFunction(()=>/Did you see him say it/.test(document.querySelector('#lisunaNight p')?.textContent),null,{timeout:30000});
      await page.waitForTimeout(900);await paint();await paint();
      const c1=await cine();console.log('after the line',c1.scene,c1.cuts);
      assert.equal(c1.scene.hold?.on,'Dara Wren','the hold is on Dara');
      assert.equal(c1.scene.hold.shot,true,'a clear shot of her was found');
      assert.equal(c1.scene.hold.holding,true,'and the camera holds on her');
      const cam=await J('(()=>{const c=cinematicFrame69();return c&&{x:+c.x.toFixed(2),y:+c.y.toFixed(2),z:+c.z.toFixed(2),fov:+(camFovY(cv.width/cv.height)*180/Math.PI).toFixed(1)}})()');
      console.log('hold camera',cam);
      assert.ok(cam.fov<40,'a long lens on her face');
      await shot('cine-hold-dara');
      console.log('PASS the reaction hold: "He asked for you" cuts to Dara and holds');
    }
    // Lisuna's hands (055zzzzh): the ash on the heel print, and Asha's jar set down and the first mouthful.
    const hands=name=>require('./hands-pad.cjs')(page,ev,name);
    // Move the pad's focus down the choices to the one wanted, then A.
    const focusAndPress=async re=>{
      await page.waitForSelector('#lisunaNight nav button',{timeout:60000});
      const chose=()=>page.locator('#lisunaNight [aria-current=true]').innerText();
      for(let i=0;i<6&&!re.test(await chose());i++)await press(pad.DOWN);
      assert.match(await chose(),re);await press(pad.A);
    };
    if(PART==='ash'){
      if(!await ev('CB.crouch'))await press(pad.B);
      await page.waitForFunction(()=>/One set/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:90000});
      await page.waitForTimeout(700);await shot('hands-ash');
      await hands('ash');await page.waitForTimeout(500);await shot('hands-ash-clear');
      assert.match(await page.locator('#lisunaNight p').textContent(),/goes a thumb past it/);
      console.log('PASS the ash: brushed off the heel stroke by stroke on the right stick');
    }
    if(PART==='jar'){
      await travel({stick:-.5});
      console.log('scene',await title());
      await page.waitForTimeout(600);await shot('hands-jar');
      await hands('jar');await page.waitForTimeout(1700);await shot('hands-jar-asha');
      assert.match(await page.locator('#lisunaNight [aria-current=true]').textContent(),/Drink the first mouthful/);
      await press(pad.A);await hands('drink');await shot('hands-drink');
      assert.equal(await ev('HH.lisunaDays.live().story.mouthful16'),true);
      assert.match(await page.locator('#lisunaNight p').textContent(),/blame the hill/);
      console.log('PASS the jar: set down by her door with A held, lifted by Asha, the first mouthful drunk');
    }
    if(PART==='name'){
      // Hurry for a moment so the rope pulls and the pad rumbles, then the pace Oren needs.
      let hurried=0;
      await travel({ms:600000,stick:async()=>{
        const t=+(await ev('HH.lisunaDays.live()?.tension||0'));
        if(hurried<14&&t<.75){hurried++;return -1}
        return -.45;
      }});
      const rumbles=await J('window.__rumbles');console.log('rumbles',rumbles.length,rumbles[0]);
      assert.ok(rumbles.length>0,'the rope is felt in the pad');
      console.log('scene',await title());
      if(/Before first light|failed|sits down/i.test(await page.locator('#lisunaNight p').textContent()))throw new Error('the rope walk did not reach the trees: '+await page.locator('#lisunaNight p').textContent());
      // No name under it: Dara's words are not meant for her, and since the scene is acted a name stands only where somebody is heard (30 Dec 2026).
      assert.match(await title(),/^The treeline/);
      const c=await cine();console.log(c);
      assert.ok(c.inner.includes('name'),'the name is unheard');
      assert.equal(c.ducked,true,'the island falls silent while Dara speaks');
      for(let i=0;i<14;i++){await paint();if((await page.screenshot({type:'png'})).length>60000)break;await page.waitForTimeout(700)}   // the lens has moved: it is dark until that place is built
      await shot('cine-name');
      await page.waitForFunction(()=>!__fix111.ev('HH.lisunaCinema.debug().ducked'),null,{timeout:30000});
      console.log('PASS the treeline: the rope rumbles, the name is unheard, the island comes back');
      // The bowl on the root (055zzzzh), then the quiet morning (055zzzzk) and the card before Ralena speaks.
      await page.locator('#lisunaNight nav button').filter({hasText:/bowl/}).waitFor({timeout:30000});
      await focusAndPress(/bowl/);await hands('bowl');await shot('hands-bowl');
      await focusAndPress(/Go home to Mother/);
      await page.waitForFunction(()=>/Morning/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:60000});
      assert.equal(await page.locator('#lisunaNight nav button').count(),0,'the morning holds with no choices');
      const score=await J('SCORE16.debug()');console.log('score in the morning',score);
      assert.equal(score.silent,true,'no music in the quiet morning');
      const still=await J('HH.lisunaMorning.debug()');console.log('morning',still);
      assert.ok(still.goats>=2,'Oren\'s goats are there');
      // first the place, then she turns to them and the lens goes to the one at the thorn. What is acted goes by painted pictures, .18 s at most for each: told here to take longer steps
      {const lens=async(dt,n)=>{await ev('HH.acted16.dt='+dt);for(let i=0;i<n;i++)await paint();return ev('HH.acted16.lens')};
      await lens(.3,2);await shot('quiet-morning');const at=await lens(1.1,3);assert.equal(at,'goatHead','the lens goes to the goat');await lens(.05,2);await shot('quiet-goat');await ev('HH.acted16.dt=undefined')}
      await page.waitForFunction(()=>/tell Mother/.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:20000});
      // the words come one after the other now, as she thinks them (055zzzzzzl): read them while they do
      let card='';for(const until=Date.now()+25000;Date.now()<until&&!/Where the bowl is/.test(card);){const now=(await J('HH.lisunaMorning.debug()')).card||'';if(!card.endsWith(now)){card+=' '+now;console.log('she thinks',JSON.stringify(now),'on the page:',JSON.stringify(await page.evaluate(()=>[...document.body.querySelectorAll('*')].filter(e=>!e.children.length&&e.offsetParent&&/Where the bowl/.test(e.textContent)).map(e=>(e.id||e.className||e.tagName)))))}await page.waitForTimeout(150)}
      assert.match(card,/Where the bowl is/);
      await shot('quiet-card');
      await focusAndPress(/Go in/);
      await page.waitForFunction(()=>/third morning/i.test(document.querySelector('#lisunaNight h2')?.textContent||''),null,{timeout:30000});
      assert.equal(await ev('HH.lisunaMorning.err'),null);
      console.log('PASS the quiet morning: goats, silence, the card, then Ralena');
    }
    assert.equal(await ev('HH.lisunaCinema.err'),null);
    assert.equal(await ev('HH.lisunaTalk.err'),null);
    assert.deepEqual(errors,[]);
    console.log('PASS no page errors');
  }catch(e){failed=true;console.log('FAIL',e.stack)}
  finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
