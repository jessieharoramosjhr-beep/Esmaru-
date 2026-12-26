/* Only words on the picture (WORDS16, 055zzzzzu) at Lisuna's birthday supper (055zzzk), on the virtual Xbox controller: looking round the table, her mother's question with
   its three replies, and the skip hint. Each is words alone, inside the screen, and nothing is written over anything else; a reply list the scene has put away is not
   seen (25 Dec: it stood on top of "Talk to Ralena"). Pictures in qa/only-words. Run from the repository root: node tests/only-words-supper.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const ROOT=path.join(__dirname,'../game'),OUT=path.join(__dirname,'../qa/only-words');fs.mkdirSync(OUT,{recursive:true});
const TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(ROOT,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(ROOT+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},400000);let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({channel:'chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),errors=[];
  try{
    const ctx=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});await pad.install(ctx);
    await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=905357006;Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,volume:0}))});
    const page=await ctx.newPage(),ev=s=>page.evaluate(s=>__fix111.ev(s),s);page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{timeout:120000});
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#table16',{state:'attached',timeout:150000});await page.waitForFunction(()=>!document.querySelector('#arriving16'),null,{timeout:90000});
    const shot=n=>page.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:84,timeout:120000});
    const look=()=>page.evaluate(()=>{const w=innerWidth,h=innerHeight,out=[],box=[];
      for(const e of document.querySelectorAll('#table16 output,#table16>button,#table16>b,#table16 #reply16 button,#table16 #choose16 button')){const c=getComputedStyle(e);if(!e.getClientRects().length||c.visibility==='hidden'||!e.textContent.trim())continue;
        const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();out.push({k:e.closest('#reply16')?'reply':e.closest('#choose16')?'choose':e.tagName.toLowerCase(),t:e.textContent.trim().slice(0,48),x0:+(b.left/w).toFixed(3),x1:+(b.right/w).toFixed(3),y0:+(b.top/h).toFixed(3),y1:+(b.bottom/h).toFixed(3)});
        if(!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)||parseFloat(c.borderTopWidth)||c.boxShadow!=='none')box.push(e.textContent.trim().slice(0,30)+' '+c.backgroundColor+' '+c.borderTopWidth)}
      return {out,box}});
    const over=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.004&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>.004;
    const good=(q,m)=>{console.log('    ',JSON.stringify(q.out));ok(!q.box.length,m+': only words '+q.box.join(' | '));ok(q.out.every(r=>r.x0>-.002&&r.x1<1.002&&r.y0>-.002&&r.y1<1.002),m+': all on the screen');
      const hit=q.out.flatMap((a,i)=>q.out.slice(i+1).filter(b=>over(a,b)).map(b=>a.t+' / '+b.t));ok(!hit.length,m+': nothing over anything else '+hit.join(', '))};
    const sizes=async(name,m,f)=>{for(const [w,h,n] of [[1280,720,''],[844,390,'-phone-lying'],[390,844,'-phone-upright']]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(1500);const q=await look();good(q,m+n.replace(/-/g,' '));if(f)f(q);await shot(name+n)}await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(800)};

    /* looking round the table: what Y does, in the corner, and no replies yet */
    await ev('HH.birthday16.advanceTo(95)');await page.waitForTimeout(1500);
    await sizes('s1-table','at the table',q=>ok(!q.out.some(o=>o.k==='reply'||o.k==='choose'),'no reply is shown before she is asked'));
    { const q=await look(),b=q.out.find(o=>o.k==='button');ok(b&&b.x1>.93&&b.y1>.74,'what Y does is in the bottom right corner: '+(b&&b.t)); }
    /* her mother asks */
    /* Ralena's memory comes first: hold Y past it, as a player can */
    const B='HH.birthday16.trace()',till=async(js,ms)=>{for(const T1=Date.now();Date.now()-T1<ms;){if(await ev(js))return true;await page.waitForTimeout(100)}return false};
    await ev('HH.birthday16.advanceTo(217)');ok(await till(B+'.inside',90000),'the memory opens');await page.waitForTimeout(1500);{const q=await look();good(q,'in the memory')}await shot('s3-memory');
    await page.evaluate(()=>window.__padDown(3,true));ok(await till('!'+B+'.inside',120000),'holding Y skips it');await page.evaluate(()=>window.__padDown(3,false));
    await till(B+'.answering||'+B+'.time>246',90000);   /* on the supper's own clock, however slowly this machine draws */
    ok(await ev('HH.birthday16.trace().answering'),'her mother asks');
    const q=await look();good(q,'the replies');ok(q.out.filter(o=>o.k==='reply').length===3&&q.out.filter(o=>o.k==='reply').every(o=>o.x1>.93&&o.y1>.6)&&!q.out.some(o=>o.k==='button'),'the three replies have the corner to themselves');
    /* the question waits 9.5 s, and then her silence is the answer; a picture can take that long here, so the pad answers when it is taken, or just before time runs out */
    let taken=false;await Promise.all([shot('s2-her-answer').then(()=>{taken=true}),(async()=>{for(const T1=Date.now();!taken&&Date.now()-T1<60000&&await ev(B+'.time')<243.5;)await page.waitForTimeout(60);await page.evaluate(()=>window.__padDown(3,true));await till('!'+B+'.answering',20000);await page.evaluate(()=>window.__padDown(3,false))})()]);
    const t=await ev('({c:HH.birthday16.trace().choice,a:HH.birthday16.trace().answering})');ok(t.c==='kind'&&!t.a,'Y says yes, Mama: '+JSON.stringify(t));ok(!(await look()).out.some(o=>o.k==='reply'),'and the replies are gone');
    ok(!await ev('WORDS16.err'),'the module has no error');
  }catch(e){fails++;console.log('FAIL',e.stack||e)}
  ok(!errors.length,'no page errors '+errors.slice(0,2).join(' | '));console.log(fails?fails+' FAILED':'ALL PASS');clearTimeout(T);await browser.close().catch(()=>{});server.close();process.exit(fails?1:0)})();
