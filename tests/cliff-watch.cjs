// The Cliff Watch with its voices (055zzzzy PAGES, 055zzz6 lookout() and vigil()), played on the virtual Xbox pad from the
// ridge leg: Ivo speaks when the page opens, Lisuna asks out loud and the answer waits for her, her thought comes after his
// line while she catches his wrist, then the cord, "Ne silotha", the oar, and Gil's call before the picture cuts to the shore.
// WARNING=boat|ship|silent picks Ivo's first line, CORD=wrist|home her thought. MUTE=1: volume 0, the old timings hold.
// Run from the repository root: CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/cliff-watch.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.SITE||'game'),OUT='qa/cliff-watch',MUTE=process.env.MUTE==='1',SHOTS=process.env.SHOTS!=='0'&&!MUTE;
const warning=process.env.WARNING||'boat',cord=process.env.CORD||'wrist';
const story={bread:true,told:true,knocked:true,noise:1,warning,lamp:'shielded',trust:true,cord};
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.end(b)})});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:960,height:540},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(([v,vol])=>{window.__seed=v;window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:false,captions:true,volume:vol}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10)},[Number(process.env.ISLAND_SEED||905357006),MUTE?0:.6]);
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('pageerror',e.message);errors.push(e.message)});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const text=()=>page.locator('#lisunaNight p').textContent(),who=()=>page.locator('#lisunaNight small').textContent();
    const until=(s,ms=30000)=>page.waitForFunction(x=>{try{return !!__fix111.ev(x)}catch(_){return false}},s,{timeout:ms,polling:60});
    const V='HH.supperVoice16.trace()';
    const shot=async n=>{if(!SHOTS)return;fs.mkdirSync(OUT,{recursive:true});await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:170000});await page.screenshot({path:OUT+'/'+n+'.png'});console.log('  shot',n,JSON.stringify((await J(V)).page))};
    const talking=()=>J("(()=>{const o={};for(const c of C117.cast)o[c.who]={talk:!!c.talk,jaw:c.face?+(c.face.jaw||0).toFixed(3):null,pose:c.pose,k:c.k||0};return o})()");
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:180000});
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');
    await pad.press(page,pad.A);await page.waitForSelector('#screen [data-own16]');
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'ridge',story})})`);
    await pad.choose(page,'^No','#screen');
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:240000});
    await until("HH.islandNight.active&&HH.islandNight.trace()?.stop==='ridge'",240000);await page.waitForTimeout(800);
    const D=()=>ev(`(()=>{const r=HH.shore18.state().route,q=r[HH.shore18.lookoutIndex()];return Math.hypot(P.x-q.x,P.z-q.z)})()`);
    for(let i=0;i<1500&&!await page.isVisible('#lisunaNight');i++){const d=await D();if(d<22&&i%12===0){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:120000})}if(d<14&&!await ev('CB.crouch'))await pad.press(page,pad.B);await pad.trail(page,d<14?-.72:-1);await page.waitForTimeout(105)}
    await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});assert.ok(await page.isVisible('#lisunaNight'),'reached Ivo');
    const first={boat:'ivo_watch_01',ship:'ivo_watch_02',silent:'ivo_watch_03'}[warning];
    console.log('1. Ivo speaks',(await text()).slice(0,60));
    if(!MUTE){await until(`${V}.page?.take==='${first}'&&${V}.page.playing`);await page.waitForTimeout(900);
      let top=0;for(let i=0;i<12;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:60000});const t=await talking();top=Math.max(top,t['Ivo Reed']?.jaw||0);if(process.env.LOG)console.log(JSON.stringify([(await J(V)).page,await ev('HH.supperVoice16.pages.lips()'),t['Ivo Reed']]));assert.ok(!(t.Lisuna?.jaw>0),'only Ivo moves his mouth')}
      console.log('  Ivo jaw peak',top);assert.ok(top>.02,'his mouth follows the take');await shot('01-ivo')}
    /* an answer is given once it is on offer: the scene is played first, and a press in the half second it comes up is let go by */
    const offer=async()=>{await page.waitForSelector('#lisunaNight nav:not([hidden])',{state:'visible',timeout:40000});await page.waitForTimeout(700)};
    console.log('2. She asks out loud');await offer();await pad.press(page,pad.A);
    if(!MUTE){await until(`${V}.page?.take==='lisuna_watch_01'`);assert.match(await text(),/Did a girl pass you/);assert.equal(await who(),'Lisuna');assert.ok(await page.locator('#lisunaNight nav').isHidden(),'the answer waits');await page.waitForTimeout(500);await shot('02-she-asks')}
    await page.waitForFunction(()=>/I heard someone/.test(document.querySelector('#lisunaNight p').textContent),null,{timeout:8000});
    if(!MUTE){await until(`${V}.page?.take==='ivo_watch_04'&&${V}.page.playing`);
      /* only what is being said is on the screen: his words, then her thought in its own turn (Jessie, 26 Dec) */const his=await text();assert.match(his,/I heard someone/,'his words while he says them');
      await until("HH.supperVoice16.pages.at('lisuna_watch_thought_01')>=0",12000);await page.waitForTimeout(300);const hers=await text();console.log('  he:',his,'| she thinks:',hers);assert.ok(hers&&hers!==his&&!/I heard someone/.test(hers),'then her thought, and his words are gone');
      await until("HH.supperVoice16.pages.at('lisuna_watch_thought_01')>=1.1",9000);await shot('03-his-hand');
      await until("HH.supperVoice16.pages.at('lisuna_watch_thought_01')>=1.9",9000);await shot('04-she-catches-it');
      await until("HH.supperVoice16.pages.at('lisuna_watch_thought_01')>=3.2",9000);await shot('05-down');
      await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint);const t=await talking();assert.equal(t.Lisuna.pose,'catch16');assert.equal(t['Ivo Reed'].pose,'handUp16');assert.ok(!t.Lisuna.talk&&!(t.Lisuna.jaw>0),'a thought moves no mouth')}
    console.log('3. She takes his place');await offer();await pad.press(page,pad.A);
    await page.waitForFunction(()=>/first oar/i.test(document.querySelector('#lisunaNight h2').textContent));
    if(!MUTE){await until(`${V}.page?.take==='${cord==='wrist'?'lisuna_watch_thought_02':'lisuna_watch_thought_03'}'&&${V}.page.playing`);await page.waitForTimeout(1200);await shot('06-the-cord')}
    console.log('4. The first oar');await offer();const t0=Date.now();await pad.press(page,pad.A);
    /* the caption is the words she is heard to say, which were recorded in English */await page.waitForFunction(()=>/^\s*“I hear it\.”/.test(document.querySelector('#lisunaNight p').textContent)).catch(async e=>{console.log('  on screen',await page.evaluate(()=>document.querySelector('#lisunaNight').innerText.replace(/\s+/g,' ')),'| the page',await ev('HH.acted16.page'),JSON.stringify(await J(V)));throw e});
    /* the picture is down at the water when the ship's boat is drawn, with Gil in it (055zzzzzzu, 27 Dec): on her face neither is there.
       The sound stands still while a picture is made: on a slow machine one takes longer than a whole line. */
    const far=()=>ev("C117.cast.some(c=>c.who==='Gil')"),still=async f=>{await ev('(AC.suspend(),1)');try{return await f()}finally{await ev('(AC.resume(),1)')}},look=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:120000})};
    if(!MUTE){const order=[];
      for(const n of ['lisuna_watch_02','lisuna_watch_thought_04']){await until(`HH.supperVoice16.pages.at('${n}')>=.4`,15000);order.push([n,Date.now()-t0]);await still(async()=>{await look();assert.equal(await far(),false,'still on her face')})}
      await still(()=>shot('07-i-hear-it'));await until("HH.supperVoice16.pages.at('lisuna_watch_thought_04')>=4.6",15000);await still(async()=>{await shot('08-the-oar');assert.equal(await far(),true,'the blade is a picture, not words')});
      await until("HH.supperVoice16.pages.at('gil_watch_01')>=.05",15000);order.push(['gil_watch_01',Date.now()-t0]);
      await until("HH.supperVoice16.pages.at('gil_watch_01')>=.6",15000);await still(async()=>{await shot('09-don-alvaro');await look();assert.equal(await far(),true,'the picture is down at the shore')});console.log('  heard at (ms)',JSON.stringify(order))}
    else{assert.equal(await ev('HH.supperVoice16.pages.at("gil_watch_01")'),null)}
    await page.waitForSelector('#lisunaNight nav:not([hidden])',{timeout:20000});const took=Date.now()-t0;console.log('  choice back after',took,'ms');if(MUTE)assert.ok(took<9000);
    if(!MUTE){const v=await J(V);assert.equal(v.error,'');assert.ok(v.page.done||!v.page.playing);await shot('10-mateo-turns')}
    assert.match(await page.locator('#lisunaNight [aria-current=true]').textContent(),/Stay until first light/);
    assert.deepEqual(errors,[]);console.log('ALL PASS',warning,cord,MUTE?'muted':'');
  }catch(e){console.log('FAIL',e.stack);process.exitCode=1}finally{await browser.close();server.close()}
})();
