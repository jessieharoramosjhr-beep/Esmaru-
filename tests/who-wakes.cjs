// Who wakes up (055zzzzo, HH.whoWakes16), played on the virtual Xbox pad.
//   1. Day 3: a night's sleep never asks. Mateo has not been played for long enough.
//   2. Day 7: the clock runs, the question comes up over it, morning waits for an answer. B wakes Lisuna in the Valle.
//   3. The game is closed and opened again: she is still the one awake.
//   4. Her evening: she goes to bed, the same question comes up over the same night, X wakes Mateo on the next day.
// The night itself is stepped faster than it plays (ff). Screenshots go in qa/who-wakes/.
// Run from the repository root: CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/who-wakes.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/who-wakes';fs.mkdirSync(OUT,{recursive:true});
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)});
});
const T0=Date.now(),mark=n=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',n);
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},300000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;window.__seed=905357006;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.stack||e.message));
    const G=c=>page.evaluate(s=>__fix111.ev(s),c),url='http://127.0.0.1:'+server.address().port+'/index.html?qa';
    const until=(c,ms=30000)=>page.waitForFunction(s=>window.__fix111&&__fix111.ev(s),c,{timeout:ms});
    const shot=async n=>{await page.evaluate(()=>{window.__paint=true});await page.waitForTimeout(1500);await page.screenshot({path:`${OUT}/${n}.png`,timeout:120000})};
    const clear=`try{endStoryScene69(false)}catch(_){}CINE84.on=false;closePanel();paused=inMenu=false;sleepThreat65=()=>null;P.hp=100;P.hunger=P.thirst=85;P.energy=30;S.dayLen=8;`;
    // Mateo lies down at h0 for h hours.
    const bed=(h0,h)=>G(`(()=>{${clear}tod=sleepTod65(((${h0}+18)%24)/24);openSleep65('bed',{wakes16:true});SLEEP65.hours=${h};return startSleep65()||'refused: '+(sleepSafety65()||SLEEP65.phase)})()`);
    const ff=async()=>{for(let i=0;i<300;i++)if(await G(`(()=>{const t=performance.now();while(SLEEP65.phase==='running'&&performance.now()-t<250){const e=SLEEP65.elapsed;sleepStep65(.1);if(SLEEP65.elapsed===e)break}return SLEEP65.phase!=='running'||SLEEP65.elapsed>=SLEEP65.total-1e-6})()`))return};
    const pick=async re=>{assert(await page.evaluate(s=>{const b=[...document.querySelectorAll('#lisunaNight nav button')].find(b=>new RegExp(s).test(b.textContent));b?.click();return !!b},re),'no choice '+re);await page.waitForTimeout(500)};
    // D-pad down opens her card. On a slow machine the first press can fall before she's up.
    const card=async()=>{const open=()=>page.evaluate(()=>!!document.querySelector('#lisunaNight nav button')?.offsetParent);for(let i=0;i<8&&!await open();i++){await pad.press(page,pad.DOWN);for(let k=0;k<12&&!await open();k++)await page.waitForTimeout(150)}};
    const title=async first=>{
      await page.goto(url,{timeout:120000});
      await page.waitForFunction(()=>window.__fix111&&!document.getElementById('boot110'),null,{timeout:180000});
      if(first){
        await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.asMateo(page);
        await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^Yes','#screen');
      }else await pad.choose(page,'Continue','#screen');
    };
    await title(true);await until('running&&!!LISUNA_HOME.entity()',180000);
    await page.waitForTimeout(1500);await G(`(()=>{${clear}})()`);await until('P.onGround!==false&&!P.inWater');
    mark('landed');
    // 1
    await G('dayCount=3');assert.equal(await bed(22,8),true);await page.waitForTimeout(1800);
    assert.equal(await G('HH.whoWakes16.asking'),false,'asked before Mateo had been played a while');
    await ff();await page.waitForTimeout(300);assert.equal(await G('SLEEP65.phase'),'');
    mark('early night: not asked');
    // 2
    await G('dayCount=7');assert.equal(await bed(22,8),true);await until('HH.whoWakes16.asking');await page.waitForTimeout(900);await page.screenshot({path:`${OUT}/01-who-wakes.png`});
    await ff();await page.waitForTimeout(600);
    assert.equal(await G('SLEEP65.phase'),'running','morning did not wait for the answer');assert(await G('HH.whoWakes16.stats().held')===1);
    await pad.press(page,pad.B);await until('HH.whoWakes16.awake&&HH.islandNight.active');
    assert.equal(await G('dayCount'),8);assert.equal(await page.isVisible('#wakes16'),false);
    await page.waitForTimeout(1200);await shot('02-lisuna-awake');
    const from=await G('[P.x,P.z]');await pad.axis(page,1,-1);await page.waitForTimeout(2200);await pad.axis(page,1,0);
    const to=await G('[P.x,P.z]');assert(Math.hypot(to[0]-from[0],to[1]-from[1])>1.5,'she does not walk');
    mark('B: Lisuna wakes and walks');
    // 3
    await card();await pick('evening');await page.waitForTimeout(900);
    assert.equal(await G('CAMP70.wakes16.live.leg'),'later16');
    await title(false);await until('running&&HH.whoWakes16.awake&&HH.islandNight.active',180000);await page.waitForTimeout(1500);
    mark('reopened: still her, day '+await G('dayCount'));
    // 4
    await G('sleepThreat65=()=>null');
    await card();mark('evening card');await shot('03-her-evening');await pick('sleep');
    // Some of her people starve in this quick week. If she knows of one, somebody asks about her hair before she sleeps (055zzz7f).
    if(await page.evaluate(()=>/The blade/.test(document.querySelector('#lisunaNight article')?.innerText||''))){await pick('Not yet');await pick('…');await card();await pick('sleep');mark('asked about her hair first')}
    mark('to bed');
    await until('HH.whoWakes16.asking');await page.waitForTimeout(500);await pad.press(page,pad.X);await page.waitForTimeout(300);mark('her night, X');
    await ff();mark('night run');await until(`SLEEP65.phase===''&&!HH.whoWakes16.awake`);
    const end=await G('({last:SLEEP65.last&&SLEEP65.last.reason,slept:SLEEP65.last&&SLEEP65.last.hours,day:dayCount,h:gameHour(),live:CAMP70.wakes16.live,paused,inMenu,err:HH.whoWakes16.stats().err})');
    mark(JSON.stringify(end));
    assert.equal(end.day,9);assert(end.h>6&&end.h<7.2,'woke at '+end.h);assert.equal(end.live,null);assert.equal(end.paused,false);assert.equal(end.err,'');
    assert.deepEqual(errors,[]);
    console.log('PASS who wakes',JSON.stringify(end));
  }catch(e){failed=true;console.error(e);if(errors.length)console.error('PAGE',errors.slice(0,4));
    try{console.error('STATE',await page.evaluate(()=>__fix111.ev(`JSON.stringify({day:dayCount,running,awake:HH.whoWakes16.awake,her:!!LISUNA_HOME.entity(),live:CAMP70.wakes16?.live?.leg||null,screen:document.querySelector('#screen')?.innerText.slice(0,200),dead:villagers().filter(e=>e.dead).map(e=>e.v.name)})`)))}catch(_){}}
  finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
