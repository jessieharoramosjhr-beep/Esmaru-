// Two Steps Out in Settings → Story (055zzzzx, work sheet 17), on the virtual Xbox pad: her night falls due, Mateo
// sleeps, B; the save as she wakes keeps a copy of the world; the title, Settings → Story → Two Steps Out (The Goat
// Cliffs); the replay starts at the bar in slot 7 from that copy; her act's pause → Leave the replay; slot 7 gone and her
// own story as she left it. Pictures in qa/story-steps/. No page errors.
// Run from the repository root: CHROMIUM_PATH=/usr/bin/chromium node tests/story-steps.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/story-steps';fs.mkdirSync(OUT,{recursive:true});
const PARTS=['steps'];
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)});
});
const T0=Date.now(),mark=(...n)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...n);
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},1800000);
async function run(part){
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];let dump=null;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    // The picture is taken by the game itself and shown as a still while the page is photographed: the software browser
    // runs out of memory photographing the live canvas.
    // What the replay writes (a world written over and over would show here), and what it makes on the GPU.
    await ctx.addInitScript(()=>{window.__gl={};for(const C of [window.WebGL2RenderingContext,window.WebGLRenderingContext])if(C)for(const n of ['createTexture','deleteTexture','createBuffer','deleteBuffer','createFramebuffer','deleteFramebuffer','createRenderbuffer','deleteRenderbuffer','createProgram','deleteProgram','createVertexArray','deleteVertexArray','texImage2D','bufferData','texStorage2D','texImage3D']){const o=C.prototype[n];if(o)C.prototype[n]=function(){window.__gl[n]=(window.__gl[n]||0)+1;return o.apply(this,arguments)}}});
    await ctx.addInitScript(()=>{const P=Storage.prototype,o=P.setItem;window.__w={};P.setItem=function(k,v){if(this===window.localStorage){const e=window.__w[k]||(window.__w[k]=[0,0]);e[0]++;e[1]+=String(v).length}return o.apply(this,arguments)}});
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;window.__seed=905357006;
      const raf=requestAnimationFrame.bind(window),q=[];window.requestAnimationFrame=f=>window.__hold?(q.push(f),0):raf(f);window.__go=()=>{window.__hold=0;for(const f of q.splice(0))raf(f)};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(L116.refl)return originalRender();if(window.__paint){window.__paint--;originalRender();if(!window.__paint){window.__cv=gl.canvas;window.__png=gl.canvas.toDataURL("image/jpeg",.92)}}}')}},10);
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.stack||e.message));
    const G=c=>page.evaluate(s=>__fix111.ev(s),c),J=async c=>JSON.parse(await G(`JSON.stringify(${c})`)),wait=ms=>page.waitForTimeout(ms),url='http://127.0.0.1:'+server.address().port+'/index.html?qa';
    dump=()=>G(`JSON.stringify({story16:HH.story16.trace(),slot:curSlot,screen:(document.querySelector('#screen:not(.hidden)')?.innerText||'').slice(0,300),sleep:SLEEP65.phase,e:SLEEP65.elapsed,tot:SLEEP65.total,wakes:HH.whoWakes16.stats(),live:CAMP70.wakes16&&CAMP70.wakes16.live&&CAMP70.wakes16.live.leg,island:HH.islandNight.active,night:HH.twoSteps16.stats(),after:HH.stepsAfter16.STATS,day:dayCount,paused,inMenu,card:(document.querySelector('#lisunaNight')||{}).innerText,goal:document.getElementById('obj837')?.innerText,tod,steps:CAMP70.twoSteps16&&{...CAMP70.twoSteps16,bodies:0,night:0},trees:HH.stepsAfter16.state()?.trees,P:[P.x,P.y,P.z].map(v=>+v.toFixed(1)),soren:(q=>q&&[q.v?.x,q.v?.z,q.x,q.z,q.dead])(HH.two1125.person('Soren Moss'))})`);
    const until=(c,ms=30000)=>page.waitForFunction(s=>window.__fix111&&__fix111.ev(s),c,{timeout:ms});
    let rate=1;const fast=n=>G(`HH.twoSteps16.fast(${rate=n})`);
    const shot=async n=>{
      await G('HH.twoSteps16.fast(1e-6)');   // the night waits for the photograph: standing still in the open gets her seen
      await page.evaluate(()=>{window.__png=null;window.__paint=2});await page.waitForFunction(()=>window.__png,null,{timeout:170000});
      await page.evaluate(()=>new Promise(ok=>{window.__hold=1;const c=window.__cv,r=c.getBoundingClientRect(),i=new Image();i.id='__im';i.style.cssText=`position:absolute;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:${+getComputedStyle(c).zIndex||0}`;i.onload=()=>{c.after(i);c.style.visibility='hidden';ok()};i.src=window.__png}));
      await page.screenshot({path:`${OUT}/${n}.png`,timeout:120000});
      await page.evaluate(()=>{document.getElementById('__im').remove();window.__cv.style.visibility='';window.__png=null;window.__go()});
      await fast(rate);
    };
    const clear=`try{endStoryScene69(false)}catch(_){}CINE84.on=false;closePanel();paused=inMenu=false;sleepThreat65=()=>null;P.hp=100;P.hunger=P.thirst=85;P.energy=30;S.dayLen=8;`;
    const text=()=>page.evaluate(()=>{const a=document.querySelector('#lisunaNight');return a&&!a.hidden?a.querySelector('article').innerText:''});
    const pick=async re=>{   // a choice on the card, with the pad
      await page.waitForFunction(s=>[...document.querySelectorAll('#lisunaNight nav button')].some(b=>new RegExp(s).test(b.textContent)),re,{timeout:20000});
      const t=await text();let on=false;await wait(350);
      for(let i=0;i<8&&!on;i++){on=await page.evaluate(s=>new RegExp(s).test(document.querySelector('#lisunaNight nav button[aria-current=true]')?.textContent||''),re);if(!on)await pad.press(page,pad.DOWN)}
      assert(on,'the pad could not reach '+re+' in: '+t);await pad.press(page,pad.A);await wait(500);return t};
    const down=(b,on)=>page.evaluate(([i,o])=>__padDown(i,o),[b,on]);
    const S=()=>J('HH.twoSteps16.state()'),T=()=>J('CAMP70.twoSteps16&&{...CAMP70.twoSteps16,bodies:CAMP70.twoSteps16.bodies.map(b=>({key:b.key,st:b.st,add:b.add,eaten:b.eaten}))}');
    const title=async first=>{
      await page.goto(url,{timeout:120000});
      await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110'),null,{timeout:180000});
      if(first){
        await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.asMateo(page);
        await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^Yes','#screen');
      }else await pad.choose(page,'Continue','#screen');
    };
    // Walk along the night's own route with both sticks, the way a player would, until the state says so.
    const walk=async(stop,ms=90000,speed=1,to)=>{
      const t=Date.now();let s;
      for(;Date.now()-t<ms;){s=await S();if(!s||stop(s))break;const aim=to?to(s):s.aim;
        const turn=await G(`(()=>{const d=c117Yaw(${aim[0]}-P.x,${aim[1]}-P.z)-P.yaw;return Math.atan2(Math.sin(d),Math.cos(d))})()`),a=Math.abs(turn);
        await pad.axis(page,2,a<.05?0:-Math.sign(turn)*Math.min(1,.16+a*1.5));await pad.axis(page,1,a>1.15?0:-speed*(a>.6?.6:1));await wait(90)}
      await pad.axis(page,1,0);await pad.axis(page,2,0);return s};
    const see=async(f,ms=40000)=>{const t=Date.now();let s;for(;Date.now()-t<ms;){s=await S();if(!s||f(s))return s;await wait(150)}throw new Error('waited for '+f+' at '+JSON.stringify(s).slice(0,300))};
    await title(true);await until('running&&HH.two1125.find().length===2',180000);await wait(1200);await G(`(()=>{${clear}})()`);
    // Lisuna's day n days after the night, at hour h.
    const after=(R,n=0)=>G(`(()=>{${clear}HH.twoSteps16.locate();dayCount=12;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:6};HH.stepsAfter16.settle({steps16:Object.assign(HH.twoSteps16.fresh(),${JSON.stringify(R)})});dayCount+=${n};HH.stepsAfter16.daily();return HH.stepsAfter16.STATS.err})()`);
    const todOf=h=>{const f=(((h-6)/24)%1+1)%1;return f<.5?f*1.2:.6+(f-.5)*.8};
    const hour=h=>G(`HH.stepsAfter16.prep().tod=${todOf(h)}`);
    const wake=async h=>{await G('HH.whoWakes16.stage();HH.whoWakes16.enter()');await until('HH.islandNight.active&&!!HH.stepsAfter16.prep()');await wait(700);await hour(h);await wait(400)};
    const at=(q,dx,dz)=>G(`(()=>{const x=${q.x+dx},z=${q.z+dz};P.x=x;P.z=z;P.y=c117Gy(x,z)+.03;P.vy=0;P.yaw=c117Yaw(${q.x}-x,${q.z}-z)})()`);
    const use=async()=>{await pad.press(page,pad.Y);await wait(700)};
    const pass=n=>G(`(()=>{dayCount+=${n};for(let i=0;i<4;i++)ROT16.pass(1.1);HH.stepsAfter16.daily();return JSON.stringify(props.filter(p=>p.own16).map(p=>[p.own16,ROT16.stageOf(p),!!p.eaten72,p.mission16]))})()`).then(JSON.parse);

    // 1. Her night is due: Mateo sleeps, the game asks, B. The save made as she wakes keeps a copy for Settings → Story.
    await G('dayCount=9;CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0,open:9}');
    await until('!!CAMP70.goatCliffs16',90000);await G('dayCount=12');assert.equal(await G('HH.twoSteps16.due()'),true,'not due');
    assert.equal(await G('HH.story16.kept().includes("steps16")'),false,'nothing kept before the night');
    const bed=await G(`(()=>{tod=sleepTod65(((22+18)%24)/24);openSleep65('bed',{wakes16:true});SLEEP65.hours=8;return startSleep65()||'refused'})()`);assert.equal(bed,true);
    await until('HH.whoWakes16.asking');await wait(900);await pad.press(page,pad.B);
    for(let i=0;i<300;i++)if(await G(`(()=>{const t=performance.now();while(SLEEP65.phase==='running'&&performance.now()-t<250){const e=SLEEP65.elapsed;sleepStep65(.1);if(SLEEP65.elapsed===e)break}return SLEEP65.phase!=='running'})()`))break;
    await until('!!HH.twoSteps16.state()',60000);let s=await S();assert.equal(s.beat,'bar16','she did not wake on the night that was due');
    await until('HH.story16.kept().includes("steps16")',60000);mark('kept',JSON.stringify(await J('HH.story16.kept()')));
    assert.equal(await G('HH.story16.played("steps16")'),true,'Two Steps Out opens in the list');
    const own=await G('curSlot');let mine;
    if(process.env.MEMCHECK)for(let i=0;i<4;i++){await wait(5000);console.log('mem (own game)',JSON.stringify(await J('({heap:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),beat:HH.twoSteps16.state()?.beat,running,paused,gl:__gl})')))}
    // 2. Back to the title (a reload: the night is saved where it was), then Settings → Story on the pad.
    await page.goto(url,{timeout:120000});
    await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110'),null,{timeout:180000});
    mine=await G(`localStorage.getItem(slotKey(${own}))`);assert.ok(mine&&mine.length>100,'her own story is saved');
    assert.ok(await pad.choose(page,'^Settings','#m94'),'Settings on the title');
    await page.waitForSelector('#screen #story16set');
    assert.ok(await pad.choose(page,'^Story','#screen'));
    await page.waitForSelector('#screen .story16 [data-m16=steps16]');
    const h=await page.$$eval('#screen .story16 h3',a=>a.map(x=>x.textContent));mark('chapters',h.join(' | '));
    assert.ok(h.some(x=>/^The Goat Cliffs/.test(x)));
    await page.evaluate(()=>document.querySelector('#screen [data-m16=steps16]').scrollIntoView({block:'center'}));
    await page.screenshot({path:OUT+'/1-story-list.png',timeout:120000});   // a menu: a plain screenshot
    assert.ok(await pad.choose(page,'^Two Steps Out','#screen'));
    await page.waitForSelector('#screen [data-a=play16]');
    assert.match(await page.locator('#screen').innerText(),/copy of your world/);
    // 3. Play: the copy becomes slot 7 and her night starts at the bar, as it did.
    assert.ok(await pad.choose(page,'^Play the mission','#screen'));
    page.on('framenavigated',f=>{if(f===page.mainFrame())mark('(page loaded)')});
    page.on('console',m=>{if(/store|story16|replay/i.test(m.text()))mark('console',m.type(),m.text().slice(0,200))});
    for(let i=0;i<3;i++){await page.waitForTimeout(2000);
      mark('poll',JSON.stringify(await J('({slot:typeof curSlot!=="undefined"?curSlot:null,running:typeof running!=="undefined"&&running,ready:window.EsmaruStore?.isReady?.(),s7:localStorage.getItem(slotKey(7))?.length||0,start:localStorage.getItem(slotKey(7)+"_start16")?.length||0,raw7:Storage.prototype.hasOwnProperty.call(localStorage,slotKey(7)),auto:sessionStorage.getItem("hh_auto"),st:sessionStorage.getItem("story16"),load:document.querySelector("#loadmsg")?.textContent||"",heap:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),big:Object.entries(__w).filter(e=>e[1][1]>1e5).map(e=>e[0]+":"+e[1][0])})').catch(e=>'('+e.message.slice(0,60)+')')));}
    await page.waitForTimeout(1000);mark('after Play',JSON.stringify(await J('({slot:curSlot,running,trace:HH.story16.trace(),screen:(document.querySelector("#screen:not(.hidden)")?.innerText||"").slice(0,200)})')).slice(0,900));
    await until('curSlot===7&&!!HH.twoSteps16.state()',240000);
    s=await S();assert.equal(s.beat,'bar16','the replay starts at the bar');
    let t=await J('HH.story16.trace()');mark('replay',JSON.stringify({slot:t.slot,run:t.state?.run,from:t.state?.from}));
    assert.equal(t.replay,true);assert.equal(t.state.run,'steps16');
    assert.equal(await G(`localStorage.getItem(slotKey(${own}))`)===mine,true,'her own story is not touched by the replay');
    // Memory over twenty seconds of the replayed night, once it has loaded (it stays near its first figure; a world written over and over, or
    // a GPU leak, would climb).
    await wait(20000);   // the world finishes loading (about 60 textures in all, as in her own game)
    const m0=await J('({heap:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),gl:__gl})');await wait(20000);
    const m1=await J('({heap:Math.round((performance.memory?.usedJSHeapSize||0)/1e6),gl:__gl,writes:Object.entries(__w).filter(e=>e[1][1]>1e5).map(e=>e[0]+":"+e[1][0])})');
    mark('memory',JSON.stringify({heap:[m0.heap,m1.heap],buffers:[m0.gl.createBuffer,m1.gl.createBuffer],textures:[m0.gl.createTexture,m1.gl.createTexture],writes:m1.writes}));
    assert.ok(m1.heap<m0.heap*1.25+40,'the replay does not grow its memory');
    assert.ok((m1.gl.createTexture||0)-(m0.gl.createTexture||0)<8,'no textures made frame after frame');
    // A picture of the world itself only on request: the software browser can run out of memory drawing a still of a
    // freshly loaded world (WORLDSHOT=1).
    if(process.env.WORLDSHOT){await wait(1200);await shot('2-the-bar-in-the-replay')}
    // 4. Leave the replay from her act's pause: back to the title, slot 7 gone, her own story as it was.
    await pad.press(page,pad.MENU);
    await page.waitForSelector('#pause16:not([hidden]) nav button',{timeout:30000});
    const b=await page.$$eval('#pause16 nav button',a=>a.map(x=>x.textContent));mark('pause',b.join(' | '));
    assert.ok(b.some(x=>/^Leave the replay/.test(x)));
    // Her act's pause in the replay, the world hidden behind it (a menu: a plain screenshot).
    await page.evaluate(()=>{for(const c of document.querySelectorAll('canvas'))c.style.visibility='hidden'});
    await page.screenshot({path:OUT+'/2-replay-pause.png',timeout:120000});
    await page.evaluate(()=>{for(const c of document.querySelectorAll('canvas'))c.style.visibility=''});
    assert.ok(await pad.choose(page,'^Leave the replay','#pause16'));
    await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110')&&document.querySelector('#m94'),null,{timeout:180000});
    await wait(1500);
    assert.equal(await G('slotUsed(7)'),false,'slot 7 wiped');
    assert.equal(await G(`localStorage.getItem(slotKey(${own}))`)===mine,true,'her own story as she left it');
    assert.deepEqual(await J('HH.story16.kept()').then(k=>k.includes('steps16')),true);
    assert.deepEqual(errors,[]);mark('PASS',part);return true;
  }catch(e){console.error('FAIL',part,e);if(errors.length)console.error('PAGE',errors.slice(0,4));try{console.error('STATE',await dump())}catch(_){}return false}
  finally{await browser.close()}
}
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let ok=true;
  for(const p of PARTS)ok=await run(p)&&ok;
  clearTimeout(kill);server.close();console.log(ok?'PASS Two Steps Out in Settings → Story':'FAIL story-steps');process.exit(ok?0:1);
})();

