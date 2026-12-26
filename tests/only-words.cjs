// Only words on the picture (WORDS16, 055zzzzzu), Lisuna's scenes, on the virtual Xbox pad.
//   - She crawls from the boat, is called, and moves, for the third time: her face plays with nothing over it; then "Mission failed" stands in the middle of
//     the screen and the two options in the bottom right corner, as text: no box, no bar, no border.
//   - D-pad down and up walk through the options, A picks the one that is lit; the lit one carries the A.
//   - The pages after it: the words low on the left, the options in the corner, nothing outside the screen and nothing over anything else.
//   - The same failed page on a phone, lying and upright. No page errors, nothing in the game's own problem log. Pictures in qa/only-words.
// Run from the repository root: node tests/only-words.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const OUT='qa/only-words';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;return !!c};
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs'),root=path.resolve('game');
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');r.setHeader('Accept-Ranges','bytes');const g=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
    if(g){let a=g[1]?+g[1]:b.length-(+g[2]),z=g[1]&&g[2]?Math.min(+g[2],b.length-1):b.length-1;if(a<0||a>=b.length){r.writeHead(416);return r.end()}r.writeHead(206,{'Content-Range':'bytes '+a+'-'+z+'/'+b.length,'Content-Length':z-a+1});return r.end(b.subarray(a,z+1))}r.end(b)})});
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),errors=[],T0=Date.now();
  const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},840000);
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});await pad.install(ctx);
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,music:true,volume:.8}));
      /* software drawing is slow: a picture is drawn when the test asks for one, or for every frame while __live is set */
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__live||window.__paint){window.__paint=false;window.__drawn=(window.__drawn||0)+1;originalRender()}}')}},10)});
    const page=await ctx.newPage();page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')')??'null');
    const until=(js,ms=30000)=>page.waitForFunction(js=>{try{return !!__fix111.ev(js)}catch(_){return false}},js,{timeout:ms,polling:200});
    const paint=async n=>{for(let i=0;i<n;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
    fs.mkdirSync(OUT,{recursive:true});const shots=[],shot=async(name,n=1)=>{await paint(n);await page.screenshot({path:OUT+'/'+name+'.jpg',type:'jpeg',quality:84,timeout:120000});shots.push(name)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story:{bread:false,told:false,knocked:false,noise:0,warning:''}})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));await until('HH.landingCrawl16.trace().phase==="tide"',150000);
    console.log('    island seed',await J('HH.islandNight.trace().seed'),Math.round((Date.now()-T0)/1000)+' s');
    const look=()=>page.evaluate(()=>{const w=innerWidth,h=innerHeight,q=s=>document.querySelector('#lisunaNight '+s),r=e=>{if(!e||!e.getClientRects().length||!e.textContent.trim())return null;const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();return{x0:b.left/w,x1:b.right/w,y0:b.top/h,y1:b.bottom/h}};
      const box=[];for(const e of document.querySelectorAll('#lisunaNight article,#lisunaNight article>div,#lisunaNight h2,#lisunaNight small,#lisunaNight p,#lisunaNight nav,#lisunaNight button')){const c=getComputedStyle(e);if(!e.getClientRects().length)continue;if(!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)&&e.tagName!=='ARTICLE')box.push(e.tagName+' background '+c.backgroundColor);if(parseFloat(c.borderTopWidth)||parseFloat(c.borderLeftWidth))box.push(e.tagName+' border');if(c.boxShadow!=='none')box.push(e.tagName+' shadow')}
      const o=[...document.querySelectorAll('#lisunaNight nav button')].map(b=>({t:b.textContent,on:b.getAttribute('aria-current')==='true',op:+getComputedStyle(b).opacity,key:getComputedStyle(b,'::before').content,...r(b),x1:b.getBoundingClientRect().right/w}));
      const wrap=document.querySelector('#lisunaNight');return{cls:wrap.className,seen:+getComputedStyle(q('article')).opacity,box,h2:r(q('h2')),title:q('h2').textContent,p:r(q('p')),words:q('p').textContent,foot:r(q('footer')),o}});
    const over=(a,b)=>a&&b&&Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.004&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>.004;
    const inside=r=>!r||r.x0>=-.002&&r.x1<=1.002&&r.y0>=-.002&&r.y1<=1.002;
    const corner=(q,m)=>{ok(!q.box.length,m+': only text, no box, bar or border '+q.box.slice(0,3).join(' | '));ok(q.o.length&&q.o.every(o=>o.x1>.93)&&q.o[q.o.length-1].y1>.74,m+': the options are in the bottom right corner '+q.o.map(o=>o.x1.toFixed(2)+','+o.y1.toFixed(2)).join(' '));
      ok([q.h2,q.p,q.foot,...q.o].every(inside),m+': everything is on the screen');ok(!q.o.some(o=>over(o,q.p)||over(o,q.h2))&&!q.o.some((o,i)=>q.o.some((e,j)=>j>i&&over(o,e))),m+': nothing lies over anything else')};
    ok(await J('WORDS16.on&&!WORDS16.err'),'the module is loaded '+JSON.stringify(await J('WORDS16.err')));await ev('S.autoPerf=false;perfApply&&perfApply();1');

    /* ---------- the real failure, for the third time ---------- */
    await until('HH.landingCrawl16.trace().offered',45000);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',60000);await page.waitForTimeout(500);
    await ev('HH.landingCrawl16.state.fails=2;{const m=HH.islandNight.marker;if(m)P.yaw=c117Yaw(m.x-P.x,m.z-P.z)}HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');await until('HH.landingCrawl16.trace().phase==="held"',60000);
    await page.evaluate(()=>window.__padAxis(1,-1));await until('HH.landingCrawl16.trace().phase==="caught"',60000);await page.evaluate(()=>window.__padAxis(1,0));await page.waitForSelector('#lisunaNight nav button',{state:'attached',timeout:10000});
    await until('!!MOMENT16.live',4000);await ev('MOMENT16.live.wait+=30;1');await paint(3);let q=await look();
    ok(q.seen<.2,'her reaction plays first, with no words over her face');await shot('1-her-face-first');
    await ev('window.__live=true');await until('MOMENT16.live.real>.8',150000);await ev('window.__live=false');   /* her clock runs on drawn frames only */
    await pad.press(page,pad.A,95);await page.waitForTimeout(1300);await shot('2-mission-failed',2);q=await look();console.log('    ',JSON.stringify(q));
    ok(q.title==='Mission failed'&&q.h2&&Math.abs((q.h2.x0+q.h2.x1)/2-.5)<.02&&Math.abs((q.h2.y0+q.h2.y1)/2-.5)<.14,'“Mission failed” stands in the middle of the screen: '+(q.h2?((q.h2.x0+q.h2.x1)/2).toFixed(2)+','+((q.h2.y0+q.h2.y1)/2).toFixed(2):'-'));
    ok(q.p&&q.p.y0>q.h2.y1,'what happened is written under it');corner(q,'failed');ok(q.o.length===2,'two options after the third time: '+q.o.map(o=>o.t).join(' / '));
    ok(q.o[0].on&&q.o[0].op>.95&&/A/.test(q.o[0].key)&&!/A/.test(q.o[1].key)&&q.o[1].op<.8,'the first is lit and carries the A, the other is dim');
    await pad.press(page,pad.DOWN,95);await page.waitForTimeout(350);await shot('3-down');q=await look();ok(q.o[1].on&&!q.o[0].on&&q.o[1].op>.95,'D-pad down lights the second');
    await pad.press(page,pad.UP,95);await page.waitForTimeout(350);q=await look();ok(q.o[0].on&&!q.o[1].on,'D-pad up goes back');
    /* the same page on a phone */
    for(const [w,h,name] of [[844,390,'4-phone-lying'],[390,844,'5-phone-upright']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(400);await shot(name,2);const s=await look();corner(s,name.slice(2));ok(Math.abs((s.h2.x0+s.h2.x1)/2-.5)<.03,name.slice(2)+': “Mission failed” is in the middle')}
    await page.setViewportSize({width:1040,height:620});await page.waitForTimeout(400);
    /* ---------- on: the second option, and the pages after it ---------- */
    await pad.press(page,pad.DOWN,95);await page.waitForTimeout(300);await pad.press(page,pad.A,95);await until('!MOMENT16.live&&HH.landingCrawl16.trace().phase!=="caught"',30000);ok(true,'A picks the one that is lit: the crawl is skipped');
    let n=6,last='';const T1=Date.now();while(n<11&&Date.now()-T1<70000){await page.waitForTimeout(700);const s=await look().catch(()=>null);if(!s||!s.o.length||s.seen<.9||await page.evaluate(()=>document.querySelector('#lisunaNight').hidden)){await pad.press(page,pad.A,95);continue}
      if(s.words===last){await pad.press(page,pad.A,95);continue}last=s.words;const name=n+'-page';await shot(name,2);const s2=await look();if(!s2.o.length)continue;console.log('    '+name+' '+s2.title+' · '+s2.words.slice(0,70).replace(/\n/g,' ')+' · '+s2.o.map(o=>o.t).join(' / '));corner(s2,name);ok(!s2.cls.includes('fail16'),name+': no failure is left on it');n++;await pad.press(page,pad.A,95)}
    ok(n>6,'pages looked at after it: '+(n-6));
    const log=await J("typeof ERRLOG==='undefined'?[]:ERRLOG.map(e=>e.m+' @ '+e.w)");for(const e of log)console.log('    problem log: '+e);ok(!log.length&&!await J('WORDS16.err||MOMENT16.err'),'nothing in the problem log '+JSON.stringify(await J('WORDS16.err')));
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));
    clearTimeout(T);console.log(fails?fails+' FAILED':'ALL PASS',Math.round((Date.now()-T0)/1000)+' s')
  }finally{await browser.close().catch(()=>{});server.close()}
  process.exit(fails?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
